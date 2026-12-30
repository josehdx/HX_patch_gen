import { NextRequest, NextResponse } from 'next/server'
import {
  type CloudFallbackTarget,
  findDuplicateCategoryGroups,
  formatCompactPresetContextForLocal,
  normalizeCloudModelForProvider,
  resolveClarificationFollowUp,
  runChat,
  selectRelevantPlaybookGuidance,
  stripPresetContext,
  // [hx-acoustic-sim-v5-6a]
  buildAcousticSimSystemPromptDirective,
  detectAcousticGuitarIntent,
  SYSTEM_PROMPT_FULL,
  isToneLookupOnlyRequest,
  // [hx-local-diet-critic-v6-0a-s2]
  buildLocalSystemPromptProfile,
  extractLockedPresetProcessingModels,
} from '@/lib/server/ai-tools'
import {
  getAvailableVersions,
  getDefaultVersion,
  getModel,
  isLegacyPre350CabModelId,
  userMentionsIntroLicense,
  userRequestsSymmetricWhammyBar,
  userRequestsWdwTopology,
  normalizeStadiumVersion,
} from '@/lib/server/helix-catalog'
import { analyzePresetTopology } from '@/lib/preset-topology'
import { lintDecodedPresetSummary } from '@/lib/server/sonic-linter'
import {
  summarizeToolOutputForLog,
  writeChatDebugLog,
  type RecordedToolCall,
} from '@/lib/server/debug-logger'
import type { AiProvider, DecodedBlockSummary, DecodedPresetSummary, WebSearchMode } from '@/lib/types'
import { buildPresetInfoMetadata } from '@/lib/server/hsp-encoder'
import { type HspDocument } from '@/lib/server/helix-schema'



export const maxDuration = 300

const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

// [hx-audit-hardening-v6-0b]
function resolveProvider(raw?: unknown, hasExplicitLocalUrl?: boolean): AiProvider {
  const norm = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
  if (norm === 'anthropic' || norm === 'openai' || norm === 'gemini' || norm === 'local') {
    return norm
  }
  if (hasExplicitLocalUrl) {
    return 'local'
  }
  return 'gemini'
}

function normalizeLocalBaseUrl(raw?: unknown): string {
  const candidate = (typeof raw === 'string' && raw.trim() ? raw : 'http://127.0.0.1:11434/v1').trim()
  const parsed = new URL(candidate)
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Local LLM URL must use http:// or https://')
  }
  if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
    throw new Error('Local LLM URL must point to localhost, 127.0.0.1, or [::1]')
  }
  let base = parsed.toString().replace(/\/+$/, '')
  if (!base.endsWith('/v1')) base = `${base}/v1`
  return base
}

function resolveApiKey(provider: AiProvider, clientKey?: unknown): string {
  const trimmed = typeof clientKey === 'string' ? clientKey.trim() : ''
  if (provider === 'local') return trimmed || 'local-llm'
  if (trimmed) return trimmed
  if (provider === 'gemini') {
    return (
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
      process.env.GEMINI_API_KEY ||
      ''
    ).trim()
  }
  if (provider === 'anthropic') {
    return (process.env.ANTHROPIC_API_KEY || '').trim()
  }
  return (process.env.OPENAI_API_KEY || '').trim()
}

// [hx-custom-cloud-models-v5-9a]
function resolveModel(
  provider: AiProvider,
  clientModel?: unknown,
  allowExplicitCustom = false
): string {
  const trimmed = typeof clientModel === 'string' ? clientModel.trim() : ''
  if (provider === 'local') return trimmed || 'qwen3.5'
  const candidate =
    trimmed ||
    (provider === 'gemini'
      ? process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
      : provider === 'anthropic'
        ? process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
        : process.env.OPENAI_MODEL || 'gpt-5-mini')
  const normalized = normalizeCloudModelForProvider(
    provider,
    candidate,
    allowExplicitCustom ? { allowExplicitCustom: true } : undefined
  )
  if (candidate && normalized !== candidate.replace(/^models\//i, '')) {
    console.log(`[chat] upgraded retired model "${candidate}" -> "${normalized}"`)
  }
  return normalized
}

// [hx-final-polish-s1-route-fallback]
async function resolveLiveLocalTarget(
  baseUrl: string,
  requestedModel: string
): Promise<{ baseUrl: string; model: string; hasLoadedModels: boolean }> {
  const probeModels = async (candidateBase: string): Promise<string[] | null> => {
    try {
      const res = await fetch(`${candidateBase}/models`, {
        method: 'GET',
        signal: AbortSignal.timeout(1500),
      })
      if (!res.ok) return null
      const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
      if (!Array.isArray(data?.data)) return null
      // [hx-tier1-stage1-route]
      return data.data
        .filter((m) => {
          const id = String(m?.id ?? '').trim()
          const typ = String(m?.type ?? '').toLowerCase()
          return Boolean(id) && typ !== 'embedding' && !/(?:embed|nomic)/i.test(id)
        })
        .map((m) => String(m?.id ?? '').trim())
    } catch {
      return null
    }
  }

  let activeBase = baseUrl
  let loaded = await probeModels(activeBase)
  if (!loaded || loaded.length === 0) {
    const candidates = [
      (process.env.HX_ACTIVE_LOCAL_BASE_URL || '').trim(),
      'http://127.0.0.1:1234/v1',
      'http://127.0.0.1:1235/v1',
      'http://127.0.0.1:11434/v1',
    ].filter((u) => Boolean(u) && u !== activeBase)
    for (const alt of candidates) {
      const altModels = await probeModels(alt)
      if (altModels && altModels.length > 0) {
        activeBase = alt
        loaded = altModels
        break
      }
    }
  }

  if (!loaded || loaded.length === 0) {
    return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: false }
  }
  if (loaded.includes(requestedModel)) {
    return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  }

  const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')
  const reqLow = requestedModel.toLowerCase()
  const reqNorm = norm(requestedModel)
  const matched = loaded.find((id) => {
    const idLow = id.toLowerCase()
    const idNorm = norm(id)
    if (idLow.includes(reqLow) || idNorm.includes(reqNorm)) return true
    if ((reqNorm === 'qwen3.5' || reqNorm === 'qwen35') && /qwen[\s_-]*3\.5/i.test(idLow)) {
      return true
    }
    return false
  })
  if (matched) {
    return { baseUrl: activeBase, model: matched, hasLoadedModels: true }
  }
  if (loaded.length === 1) {
    return { baseUrl: activeBase, model: loaded[0], hasLoadedModels: true }
  }
  return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
}

export async function POST(request: NextRequest) {
  console.log('[chat] request received')

  let body: Record<string, unknown>
  try {
    const parsedBody = await request.json()
    if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
      return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
    }
    body = parsedBody as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  }
  // [hx-audit-hardening-v6-0b] Outer try/catch protects all request preparation & validation
  const reqStartMs = Date.now()
  const recordedTools: RecordedToolCall[] = []
  let logProvider: AiProvider = 'gemini'
  let logModel = ''
  let logTargetVersion = getDefaultVersion()
  let logLockStructure = false
  let logWebSearchMode: WebSearchMode = 'auto'
  let logLocalBaseUrl: string | undefined
  let logUserPrompt = ''
  let logMessageCount = 0
  let logInputSummaryMeta: { name: string; tempo: number; topology?: string } | null = null
  let logInputDoc: HspDocument | null = null

  try {
  const {
    messages,
    currentPresetSummary: rawCurrentPresetSummary,
    currentPresetDocument: rawCurrentPresetDocument,
    lockStructure,
    targetVersion: rawTargetVersion,
    aiConfig: rawAiConfig,
  } = body as Record<string, any>
  logLockStructure = Boolean(lockStructure)
  const aiConfig = {
    provider: rawAiConfig?.provider ?? body.provider,
    model: rawAiConfig?.model ?? body.model,
    apiKey: rawAiConfig?.apiKey ?? body.apiKey,
    tavilyApiKey: rawAiConfig?.tavilyApiKey ?? body.tavilyApiKey,
    localBaseUrl: rawAiConfig?.localBaseUrl ?? body.localBaseUrl,
    webSearchMode: rawAiConfig?.webSearchMode ?? body.webSearchMode,
    searxngUrl: rawAiConfig?.searxngUrl ?? body.searxngUrl,
    enableFallback: rawAiConfig?.enableFallback ?? body.enableFallback,
    allowLocalFallback: rawAiConfig?.allowLocalFallback ?? body.allowLocalFallback,
    fallbackTargets: rawAiConfig?.fallbackTargets ?? body.fallbackTargets,
    customModelsByProvider: rawAiConfig?.customModelsByProvider ?? body.customModelsByProvider,
  }
  // [hx-bugfix-audit-v5-7s]
  // [hx-bugfix-audit-v5-7w]
  const MAX_PRESET_PAYLOAD_BYTES = 2 * 1024 * 1024
  if (
    typeof body.currentPresetHspString === 'string' &&
    Buffer.byteLength(body.currentPresetHspString, 'utf8') > MAX_PRESET_PAYLOAD_BYTES
  ) {
    return NextResponse.json({ error: 'Preset content exceeds 2048 KB limit' }, { status: 413 })
  }
  const isStructurallyValidPresetDoc = (cand: unknown): cand is HspDocument =>
    Boolean(
      cand &&
        typeof cand === 'object' &&
        !Array.isArray(cand) &&
        Array.isArray((cand as Record<string, any>).preset?.flow) &&
        (cand as Record<string, any>).preset.flow.length > 0 &&
        (cand as Record<string, any>).preset.flow.every(
          (fl: unknown) => Boolean(fl && typeof fl === 'object' && !Array.isArray(fl))
        )
    )
  const currentPresetDocument: HspDocument | undefined = isStructurallyValidPresetDoc(
    rawCurrentPresetDocument
  )
    ? rawCurrentPresetDocument
    : typeof body.currentPresetHspString === 'string' && body.currentPresetHspString.includes('{')
      ? (() => {
          try {
            const parsed: unknown = JSON.parse(
              body.currentPresetHspString.slice(body.currentPresetHspString.indexOf('{'))
            )
            return isStructurallyValidPresetDoc(parsed) ? parsed : undefined
          } catch {
            return undefined
          }
        })()
      : undefined
  const isStructurallyValidPresetSummary = (cand: unknown): cand is DecodedPresetSummary =>
    Boolean(
      cand &&
        typeof cand === 'object' &&
        !Array.isArray(cand) &&
        Array.isArray((cand as Record<string, any>).flows) &&
        (cand as Record<string, any>).flows.every(
          (fl: unknown) =>
            Boolean(
              fl &&
                typeof fl === 'object' &&
                !Array.isArray(fl) &&
                Array.isArray((fl as Record<string, any>).blocks)
            )
        )
    )
  const currentPresetSummary =
    (isStructurallyValidPresetSummary(rawCurrentPresetSummary)
      ? rawCurrentPresetSummary
      : null) ??
    (currentPresetDocument &&
    typeof currentPresetDocument === 'object' &&
    Array.isArray(currentPresetDocument.preset?.flow)
      ? (() => {
          const flows = (currentPresetDocument.preset.flow as unknown as Array<Record<string, Record<string, unknown>>>).map(
            (fl, flowIndex) => {
              const entries = Object.entries(fl ?? {})
                .filter(([, blk]) => blk && typeof blk === 'object')
                .map(([blockKey, blk]) => {
                  const rawSlots = Array.isArray(blk.slot)
                    ? (blk.slot as Array<Record<string, unknown>>)
                    : []
                  const enObj = blk['@enabled'] as Record<string, unknown> | boolean | undefined
                  const blkEnabled =
                    typeof enObj === 'boolean'
                      ? enObj
                      : enObj && typeof enObj === 'object' && typeof enObj.value === 'boolean'
                        ? enObj.value
                        : true
                  const blkType = String(blk.type ?? 'fx')
                  const rawTrails = (
                    blk.harness as { params?: { Trails?: { value?: unknown } } } | undefined
                  )?.params?.Trails?.value
                  return {
                    flowIndex,
                    blockKey,
                    type: blkType,
                    path: (Number(blk.path ?? 0) === 1 ? 1 : 0) as 0 | 1,
                    position: Number(blk.position ?? 0),
                    enabled: blkEnabled,
                    ...(typeof rawTrails === 'boolean' ? { trails: rawTrails } : {}),
                    ...(typeof blk.endpoint === 'string' && blk.endpoint ? { endpoint: blk.endpoint } : {}),
                    ...(typeof blk.branch === 'string' && blk.branch ? { branch: blk.branch } : {}),
                    slots: rawSlots.map((s) => {
                      const modelId = String(s?.model ?? '')
                      const catalogEntry = getModel(modelId)
                      const resolvedCat =
                        catalogEntry?.category ??
                        (blkType === 'cab' || blkType === 'ir' || isLegacyPre350CabModelId(modelId)
                          ? 'cab'
                          : blkType === 'amp'
                            ? 'amp'
                            : blkType === 'split' || blkType === 'join' || blkType === 'input' || blkType === 'output'
                              ? 'routing'
                              : 'unknown')
                      const rawParams =
                        s && typeof s.params === 'object' && s.params
                          ? (s.params as Record<string, unknown>)
                          : {}
                      const flatParams: Record<string, number | boolean | string> = {}
                      for (const [pk, pv] of Object.entries(rawParams)) {
                        const v =
                          pv && typeof pv === 'object' && 'value' in (pv as Record<string, unknown>)
                            ? (pv as Record<string, unknown>).value
                            : pv
                        if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
                          flatParams[pk] = v
                        }
                      }
                      return {
                        modelId,
                        category: resolvedCat,
                        enabled: typeof s?.['@enabled'] === 'boolean' ? Boolean(s['@enabled']) : blkEnabled,
                        params: flatParams,
                      }
                    }),
                  }
                })
                .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))
              return { flowIndex, blocks: entries }
            }
          )
          // [hx-bugfix-audit-v5-7v]
          const rawSnaps = Array.isArray(currentPresetDocument.preset?.snapshots)
            ? (currentPresetDocument.preset.snapshots as unknown as Array<Record<string, unknown>>)
            : []
          return {
            name: String(currentPresetDocument.meta?.name ?? 'Attached Preset'),
            deviceId: Number(currentPresetDocument.meta?.device_id ?? 2490624),
            tempo: Number(currentPresetDocument.preset?.params?.tempo ?? 120),
            activeSnapshot: Number(currentPresetDocument.preset?.params?.activesnapshot ?? 0),
            outputLevel:
              typeof currentPresetDocument.preset?.params?.outputlevel === 'number'
                ? currentPresetDocument.preset.params.outputlevel
                : 0,
            snapshots: rawSnaps.map((s, index) => ({
              index,
              name: String(s?.name ?? `Snapshot ${index + 1}`),
              valid: typeof s?.valid === 'boolean' ? s.valid : true,
            })),
            flows,
            topology: analyzePresetTopology(flows as unknown as Parameters<typeof analyzePresetTopology>[0]),
          }
        })()
      : null)

  const availableVersions = getAvailableVersions()
  const defaultVersion = getDefaultVersion()
  const normalizedReqVersion =
    typeof rawTargetVersion === 'string' ? normalizeStadiumVersion(rawTargetVersion) : ''
  const targetVersion =
    normalizedReqVersion && availableVersions.includes(normalizedReqVersion)
      ? normalizedReqVersion
      : defaultVersion

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  }

  const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = []
  for (const rawMsg of messages) {
    if (
      !rawMsg ||
      typeof rawMsg !== 'object' ||
      (rawMsg.role !== 'user' && rawMsg.role !== 'assistant') ||
      typeof rawMsg.content !== 'string'
    ) {
      return NextResponse.json(
        { error: 'Each message must have role ("user"|"assistant") and string content' },
        { status: 400 }
      )
    }
    cleanMessages.push({ role: rawMsg.role, content: rawMsg.content })
  }

  const provider = resolveProvider(
    aiConfig?.provider,
    Boolean((rawAiConfig?.localBaseUrl ?? body.localBaseUrl) && !(rawAiConfig?.apiKey ?? body.apiKey))
  )
  const rawUserPrompt = stripPresetContext(
    [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  )
  const acousticIntent = detectAcousticGuitarIntent(rawUserPrompt)

  if (currentPresetSummary && cleanMessages.length > 0) {
    if (!currentPresetSummary.topology && Array.isArray(currentPresetSummary.flows)) {
      currentPresetSummary.topology = analyzePresetTopology(currentPresetSummary.flows)
    }
    const lastIdx = cleanMessages.length - 1
    if (cleanMessages[lastIdx].role === 'user') {
      const resolvedClarification = resolveClarificationFollowUp(
        cleanMessages,
        currentPresetSummary
      )
      const recentUserText = cleanMessages
        .filter((m) => m.role === 'user')
        .slice(-2)
        .map((m) => stripPresetContext(m.content))
        .join('\n')
      const wantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserText)
      // [hx-tone-lookup-qa-v5-7m]
      const latestUserOnlyForLookup = stripPresetContext(
        [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
      )
      const isToneLookupOnlyTurn = isToneLookupOnlyRequest(latestUserOnlyForLookup)

      // [hx-local-diet-critic-v6-0a-s2]
      const lockNote = isToneLookupOnlyTurn
        ? ''
        : provider === 'local'
          ? lockStructure
            ? '\n[Mode: lockStructure=true — edit existing preset blocks in place via modify_helix_template ONLY; no model swaps or block inserts.]'
            : '\n[Mode: lockStructure=false — unlocked edit: swap models via updates[].model or use insertBlocks/removeBlocks freely.]'
          : lockStructure
            ? '\n[lockStructure=true: Use modify_helix_template ONLY (no model field; OMIT slotIndex except 0 or 1 on dual-cab blocks). You may call search_rig_tone AT MOST ONCE (combine rig+tuning+BPM) and get_helix_model_params ONCE for <=6 models ALREADY IN THE LOCKED PRESET (never fetch unlocked replacement models; use exact schema param names like Presence/ODSwitch/ODLevel/MidSwitch/Predelay, keep HD2_AmpGSG100 Master<=0.55, set enabled:false on inherited Wah/Tremolo/Delay blocks that do not fit the requested song, and for out-of-phase or pickup-voicing tones enable a bypassed EQ block like HX2_EQParametricStereo instead of leaving an inherited Wah ON). Keep structure, models, input/output, join bypass, and stereo pan/balance intact (exception: when the user requests a dry-only signal / turning off wet signals, Split blocks feeding time-based delay/reverb paths with no active non-time-based blocks may be turned off along with those time-based FX, whereas splits with active non-time-based blocks stay ON); update processing @enabled states, parameters (including non-structural split/join RouteTo/Frequency/Threshold/A Level/B Level when needed), and name/tempo (pass song BPM). Note: VIC_DelayPolySustain is freeze/sustain, NOT an echo delay (use HD2_DelayCrissCrossStereo for echo). Whammy pitch uses whole-integer relative semitones (0=original pitch, -1=Eb, -2=D, +24=+2oct) with ONE of Heel/Toe anchored at 0 unless symmetric floating bar was explicitly requested. Report song tuning, never silently enable pitch unless asked, note locked-amp headroom limits honestly, and report ONLY saved finalBlocks.]'
            : '\n[lockStructure=false (Unlocked Preset Edit — NOTHING IS LOCKED): Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset\'s amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. HD2_AmpGSG100), SWAP the amp block (e.g. b08) by passing "model": "<exactVerifiedModelId>" inside updates[] (omitting "model" leaves the old model unchanged!). To insert or remove Split (P35_AppDSPSplitY/AB/XOver/Dyn), Merge (P35_AppDSPJoin), or parallel path: 1 (Path B) blocks directly on the active preset without regenerating from scratch, pass insertBlocks (with initial DSP params inline inside insertBlocks[].params—never put Path B Mix: 1.0 onto an existing Path A block in updates[]) and/or removeBlocks in modify_helix_template. Search by short 1-2 word real gear keyword + category (e.g. query: "JCM800", category: "amp"), NOT vendor prefixes ("Agoura_Amp"/"HD2_Amp") or models already in the preset. OMIT slotIndex except 0 or 1 on dual-cab blocks. Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo. Whammy pitch uses whole-integer relative semitones with ONE of Heel/Toe at 0 unless symmetric floating bar was explicitly requested. Workflow: (1) search_rig_tone ONCE only for artist/song tones (skip when gear/routing is explicit), (2) batch search_helix_models in ONE turn, (3) get_helix_model_params once for up to 10 models (including replacement amp), (4) modify_helix_template ONCE for 1-6 changed blocks. FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure. Report ONLY saved finalBlocks.]'

      const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
      let duplicateNote = ''
      if (duplicateGroups.length > 0) {
        const famSummary = duplicateGroups
          .map(
            (g) =>
              `${g.category}: ${g.blocks
                .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
                .join(', ')}`
          )
          .join(' | ')
        if (resolvedClarification) {
          const chosenDesc = resolvedClarification.selectedBlocks
            .map((b) => `${b.flowIndex}:${b.blockKey} (${b.modelId})`)
            .join(', ')
          const pitchGuidance =
            resolvedClarification.category === 'pitch'
              ? wantsSymmetricWhammy
                ? ' Set equal opposite integer Heel/Toe offsets (e.g. -12/+12) with Pedal/Position=0.5 (center unison) and Mix: 1.0.'
                : ' Set Mix: 1.0 and whole-integer relative semitones with ONE of Heel/Toe at 0 (original pitch) and the other at the target shift (e.g. -1 for Eb, -2 for D Std, +24 for +2 oct), parking Pedal/Position on the shifted endpoint.'
              : ''
          const priorCue = resolvedClarification.priorUserRequest
            ? ` ALSO apply all remaining song/name/tempo/amp/FX tweaks from the prior request: "${resolvedClarification.priorUserRequest}".`
            : ''
          duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Clarification Resolved]: User chose ${chosenDesc}. DO NOT repeat the clarification question—call modify_helix_template IMMEDIATELY enabling ONLY the chosen block(s) and keeping sibling variations untouched.${pitchGuidance}${priorCue}`
        } else {
          duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling, leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments in the same modify_helix_template call. If the user asks to enable/disable/tweak a duplicate family WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask which specific block they mean.`
        }
      }

      const symmetricWhammyNote = wantsSymmetricWhammy
        ? '\n[Symmetric Floating Whammy Bar Requested]: User explicitly requested equally distributed symmetric Heel/Toe pitch offsets centered at original pitch (0 semitones). Set Heel/HeelShift = -N, Toe/ToeShift = +N (whole integers within model bounds), Pedal/Position = 0.5 (50% center unison), and Mix = 1.0.'
        : ''

      const wantsWdw = userRequestsWdwTopology(recentUserText)
      const hasExistingWdwSkeleton = Boolean(currentPresetSummary.topology?.isWdwFamily)
      const f0SplitModel =
        currentPresetSummary.flows?.[0]?.blocks?.find((b: DecodedBlockSummary) => b.type === 'split')?.slots?.[0]?.modelId ?? ''
      const f0SplitHint =
        f0SplitModel === 'P35_AppDSPSplitAB'
          ? ' (plus Path 1 [flowIndex:0] Split A/B RouteTo if needed)'
          : ' (leave Path 1 [flowIndex:0] Split Y untouched—it already splits evenly and has no RouteTo param)'
      const wdwConversionNote = !wantsWdw
        ? ''
        : hasExistingWdwSkeleton
          ? `\n[W/D/W Conversion Requested]: Keep Path 1 (flowIndex:0) dry-core blocks (Wah, Drive, Amp, Dual Cab) UNTOUCHED unless explicitly asked to change them—send updates ONLY for Path 2 (flowIndex:1) blocks${f0SplitHint}. On stereo dual delays (e.g. HD2_DelayCrissCrossStereo), set TempoSync1: true, TempoSync2: true, SyncSelect1 (6=1/4, 8=1/8D, 9=1/8, 12=1/16) with PanA: 0 (Left), SyncSelect2 with PanB: 1 (Right), Headroom (dB, e.g. 0), Trails: true, Mix: 1.0, and Level (dB, e.g. -6).`
          : lockStructure
            ? `\n[Locked Topology Boundary]: Active preset uses "${currentPresetSummary.topology?.shortBadge ?? '1-Flow Serial'}" routing without a 2-flow, 3-bus W/D/W split skeleton. Converting it to Wet/Dry/Wet requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host outputs—DO NOT call modify_helix_template; tell the user directly to uncheck Lock Structure and re-send the request.`
            : '\n[Unlocked Topology Rebuild -> W/D/W]: Active preset lacks a 2-flow, 3-bus W/D/W skeleton and lockStructure=false. Call generate_helix_preset with topology: "wdw", carrying over the active preset\'s amp, cab, drives, and tempo to rebuild it into a 2-flow, 3-bus Kill-Dry W/D/W rig.'

      const serializedPresetContext =
        provider === 'local'
          ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
          : JSON.stringify(currentPresetSummary)
      cleanMessages[lastIdx] = {
        ...cleanMessages[lastIdx],
        content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}${symmetricWhammyNote}${wdwConversionNote}`,
      }
    }
  }
  const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  const rawCustomMap =
    aiConfig?.customModelsByProvider && typeof aiConfig.customModelsByProvider === 'object'
      ? (aiConfig.customModelsByProvider as Record<string, unknown>)
      : undefined
  const rawCustomForProv = rawCustomMap ? rawCustomMap[provider] : undefined
  const isExplicitCustomModel = Boolean(
    typeof aiConfig?.model === 'string' &&
      aiConfig.model.trim() &&
      Array.isArray(rawCustomForProv) &&
      (rawCustomForProv as unknown[]).some(
        (m: unknown) =>
          typeof m === 'string' &&
          m.trim().replace(/^models\//i, '').toLowerCase() ===
            String(aiConfig.model).trim().replace(/^models\//i, '').toLowerCase()
      )
  )
  let model = resolveModel(provider, aiConfig?.model, isExplicitCustomModel)
  const tavilyApiKey = (
    (typeof aiConfig?.tavilyApiKey === 'string' ? aiConfig.tavilyApiKey.trim() : '') ||
    (process.env.TAVILY_API_KEY ?? '').trim()
  )
  const validWebSearchModes = new Set<WebSearchMode>(['auto', 'tavily', 'duckduckgo', 'searxng', 'off'])
  const webSearchMode: WebSearchMode =
    typeof aiConfig?.webSearchMode === 'string' &&
    validWebSearchModes.has(aiConfig.webSearchMode as WebSearchMode)
      ? (aiConfig.webSearchMode as WebSearchMode)
      : 'auto'
  const searxngUrl =
    typeof aiConfig?.searxngUrl === 'string' && aiConfig.searxngUrl.trim()
      ? aiConfig.searxngUrl.trim()
      : 'http://127.0.0.1:8080'

  let localBaseUrl: string | undefined
  if (provider === 'local') {
    try {
      localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
        { status: 400 }
      )
    }
    const resolvedLocal = await resolveLiveLocalTarget(localBaseUrl, model)
    localBaseUrl = resolvedLocal.baseUrl
    model = resolvedLocal.model
  }

  if (!apiKey && provider !== 'local') {
    return NextResponse.json(
      {
        error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
      },
      { status: 400 }
    )
  }

  console.log(
    `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
  )

  const inputSummaryMeta = currentPresetSummary
    ? {
        name: String(currentPresetSummary.name ?? ''),
        tempo: Number(currentPresetSummary.tempo ?? 120),
        ...(currentPresetSummary.topology?.shortBadge
          ? { topology: String(currentPresetSummary.topology.shortBadge) }
          : {}),
      }
    : null

  const secondaryTargets: CloudFallbackTarget[] = []
  if (provider !== 'local' && aiConfig.enableFallback !== false) {
    if (Array.isArray(aiConfig.fallbackTargets)) {
      for (const ft of aiConfig.fallbackTargets as Array<Record<string, unknown>>) {
        if (!ft || typeof ft !== 'object') continue
        const fp = resolveProvider(String(ft.provider ?? ''))
        const fm = resolveModel(fp, typeof ft.model === 'string' ? ft.model : undefined)
        const fk = resolveApiKey(fp, typeof ft.apiKey === 'string' ? ft.apiKey : undefined)
        if (fp === 'local') {
          try {
            const fbBase = normalizeLocalBaseUrl(
              typeof ft.localBaseUrl === 'string' ? ft.localBaseUrl : aiConfig.localBaseUrl
            )
            const live = await resolveLiveLocalTarget(fbBase, fm)
            if (live.hasLoadedModels) {
              secondaryTargets.push({
                provider: 'local',
                model: live.model,
                apiKey: 'local-llm',
                localBaseUrl: live.baseUrl,
              })
            }
          } catch {
            // ignore invalid local fallback URL
          }
        } else if (fk) {
          secondaryTargets.push({ provider: fp, model: fm, apiKey: fk })
        }
      }
    }
    for (const altProv of ['gemini', 'openai', 'anthropic'] as const) {
      if (altProv === provider) continue
      const envKey = resolveApiKey(altProv)
      if (envKey) {
        secondaryTargets.push({
          provider: altProv,
          model: resolveModel(altProv),
          apiKey: envKey,
        })
      }
    }
    if (aiConfig.allowLocalFallback === true) {
      try {
        const candLocalBase = normalizeLocalBaseUrl(
          aiConfig.localBaseUrl || 'http://127.0.0.1:1234/v1'
        )
        const live = await resolveLiveLocalTarget(candLocalBase, 'qwen3.5')
        if (live.hasLoadedModels) {
          secondaryTargets.push({
            provider: 'local',
            model: live.model,
            apiKey: 'local-llm',
            localBaseUrl: live.baseUrl,
          })
        }
      } catch {
        // ignore offline local fallback
      }
    }
  }

  logProvider = provider
  logModel = model
  logTargetVersion = targetVersion
  logLockStructure = Boolean(lockStructure)
  logWebSearchMode = webSearchMode
  logLocalBaseUrl = localBaseUrl
  logUserPrompt = rawUserPrompt
  logMessageCount = cleanMessages.length
  logInputSummaryMeta = inputSummaryMeta
  logInputDoc = currentPresetDocument ?? null

    const result = await runChat({
      messages: cleanMessages,
      provider,
      model,
      allowExplicitCustomModel: isExplicitCustomModel,
      apiKey,
      tavilyApiKey,
      localBaseUrl,
      webSearchMode,
      searxngUrl,
      enableCloudFallback: aiConfig.enableFallback !== false,
      secondaryTargets,
      onFallbackAttemptReset: () => {
        recordedTools.length = 0
      },
      // [hx-local-diet-critic-v6-0a-s2]
      systemInstruction:
        provider === 'local'
          ? (() => {
              const isLookupLocal = isToneLookupOnlyRequest(rawUserPrompt)
              const localMode = isLookupLocal
                ? 'tone_lookup'
                : currentPresetDocument
                  ? lockStructure
                    ? 'locked_edit'
                    : 'unlocked_edit'
                  : 'fresh_generate'
              const lockedModelIds =
                !isLookupLocal && lockStructure && currentPresetDocument
                  ? extractLockedPresetProcessingModels(currentPresetDocument)
                  : undefined
              const localPlaybook = isLookupLocal
                ? ''
                : selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary), {
                    lockStructure: Boolean(lockStructure && currentPresetDocument),
                    maxBlockSections: lockStructure ? 1 : 2,
                    maxRecipeSections: 1,
                    maxTotalChars: lockStructure ? 2000 : 3200,
                    lockedModelIds,
                  })
              const localProfilePrompt = buildLocalSystemPromptProfile({
                mode: localMode,
                targetVersion,
                userPrompt: rawUserPrompt,
                isIntroLicense: userMentionsIntroLicense(rawUserPrompt),
              })
              return `${localProfilePrompt}${localPlaybook}${buildAcousticSimSystemPromptDirective(acousticIntent, Boolean(currentPresetSummary), Boolean(lockStructure))}`
            })()
          : `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.${userMentionsIntroLicense(rawUserPrompt) ? '\n- **Helix Stadium Native Intro License Active**: Omit all Pitch/Synth, Wah/Filter, and Volume/Pan (HD2_VolPan*) models—those categories are disabled in the free Intro version.' : ''}${selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary))}${buildAcousticSimSystemPromptDirective(acousticIntent, Boolean(currentPresetSummary), Boolean(lockStructure))}`,
      currentPresetDocument: currentPresetDocument ?? undefined,
      lockStructure: Boolean(lockStructure),
      targetVersion,
      onToolExecuted: ({ name, input, output, durationMs }) => {
        const { ok, summary } = summarizeToolOutputForLog(name, output)
        recordedTools.push({
          seq: recordedTools.length + 1,
          name,
          input,
          durationMs,
          ok,
          outputSummary: summary,
        })
      },
    })

    const effectiveProvider = result.activeProvider ?? provider
    const effectiveModel = result.activeModel ?? model

    if (result.hsp?.summary) {
      result.hsp.sonicLint = lintDecodedPresetSummary(result.hsp.summary, {
        userPrompt: rawUserPrompt,
      })
      // [hx-hardening-v5-7r-s4]
      if (!result.hsp.presetInfo && result.hsp.document) {
        result.hsp.presetInfo = buildPresetInfoMetadata(result.hsp.document, {
          userPrompt: rawUserPrompt,
        })
      }
    }

    writeChatDebugLog({
      provider: effectiveProvider,
      model: effectiveModel,
      ...(result.fallbackUsed
        ? {
            requestedProvider: provider,
            requestedModel: model,
            fallbackUsed: true,
            fallbackEvents: (result.fallbackEvents ?? []) as unknown as Array<Record<string, unknown>>,
          }
        : {}),
      targetVersion,
      lockStructure: Boolean(lockStructure),
      webSearchMode,
      ...(localBaseUrl ? { localBaseUrl } : {}),
      ...(webSearchMode === 'searxng' ? { searxngUrl } : {}),
      userPrompt: rawUserPrompt,
      messageCount: cleanMessages.length,
      inputPresetSummary: inputSummaryMeta,
      inputPresetDocument: currentPresetDocument ?? null,
      toolCalls: recordedTools,
      outputPreset: result.hsp
        ? {
            filename: result.hsp.filename,
            name: result.hsp.summary.name,
            tempo: result.hsp.summary.tempo,
            ...(result.hsp.summary.topology?.shortBadge
              ? { topology: result.hsp.summary.topology.shortBadge }
              : {}),
            blockCount: result.hsp.summary.flows.reduce((s, f) => s + f.blocks.length, 0),
            ...(result.hsp.sonicLint
              ? {
                  sonicLint: {
                    score: result.hsp.sonicLint.score,
                    grade: result.hsp.sonicLint.grade,
                    categoryScores: result.hsp.sonicLint.categoryScores,
                    findingsCount: result.hsp.sonicLint.findings.length,
                    findings: result.hsp.sonicLint.findings.map((fn) => ({
                      id: fn.id,
                      severity: fn.severity,
                      category: fn.category,
                      ...(fn.blockRef ? { blockRef: fn.blockRef } : {}),
                      message: fn.message,
                    })),
                  },
                }
              : {}),
          }
        : null,
      assistantMessage: result.message,
      sourcesCount: result.sources?.length ?? 0,
      totalDurationMs: Date.now() - reqStartMs,
    })

    console.log('[chat] done')
    return NextResponse.json(result)
  } catch (err) {
    console.error('[chat] error:', err)
    const message = err instanceof Error ? err.message : 'Internal server error'
    writeChatDebugLog({
      provider: logProvider,
      model: logModel,
      targetVersion: logTargetVersion,
      lockStructure: logLockStructure,
      webSearchMode: logWebSearchMode,
      ...(logLocalBaseUrl ? { localBaseUrl: logLocalBaseUrl } : {}),
      userPrompt: logUserPrompt,
      messageCount: logMessageCount,
      inputPresetSummary: logInputSummaryMeta,
      inputPresetDocument: logInputDoc,
      toolCalls: recordedTools,
      error: message,
      totalDurationMs: Date.now() - reqStartMs,
    })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
