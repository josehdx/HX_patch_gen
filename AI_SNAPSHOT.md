# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.45, mode=sliced)

## Automated Blocks Readiness & Preset Build Confidence

- **Catalog Parameter Verification:** `758/764` verified models (99.2%)
- **Compiler & Safety Guard Suite:** `11/11` active deterministic guards | `59` Stage 6 E2E `[PASS]` milestones | `36` Playbook recipes
- **Cloud Loop Parity Check:** `inspectedModelIds` passed in Gemini/Claude = `True` | pre-save split retry gate in Gemini/Claude = `True`

### Blocks Readiness by Category
| Category | Total | Param-Verified | Readiness | v1.3.3.1 | v1.4.0 |
|---|---:|---:|---:|---:|---:|
| `amp` | 144 | 144 | 100.0% | 141 | 144 |
| `cab` | 31 | 30 | 96.8% | 31 | 31 |
| `fx` | 577 | 573 | 99.3% | 563 | 577 |
| `input` | 2 | 2 | 100.0% | 2 | 2 |
| `join` | 1 | 1 | 100.0% | 1 | 1 |
| `output` | 5 | 4 | 80.0% | 5 | 5 |
| `split` | 4 | 4 | 100.0% | 4 | 4 |

### Empirical Build Telemetry from Repo Logs (`logs/chat/runs` & `logs/replay/runs`)
| Provider | Topology / Workflow | Runs | Save OK | Turn-1 Save | Replay Pass | Avg Heals | Avg Time |
|---|---|---:|---:|---:|---:|---:|---:|
| (none) | No preset mutation runs found in logs/chat/runs | 0 | 0/0 | 0/0 | n/a | 0.0 | 0.0s |

## Git Status, Commits, Version & Redacted Env
```

-- git log -n 8 --oneline --
f4e66bb sync
1d833f1 sync
e31557b sync
7dc480b sync
6eef143 sync
36c79e4 sync
dff9e5a sync
127f64b sync

-- VERSION.txt --
1.9.45

-- .env.local (VALUES REDACTED) --
GOOGLE_GENERATIVE_AI_API_KEY=<SET>
TAVILY_API_KEY=<SET>
DATABASE_URL=<SET>
```

## Project Tree & File Sizes
```
  app/UpdateBanner.tsx                                           2198 bytes
  app/api/catalog-meta/route.ts                                   764 bytes
  app/api/chat/route.ts                                         28385 bytes
  app/api/convert/route.ts                                       2555 bytes
  app/api/decode/route.ts                                        2254 bytes
  app/api/local-models/route.ts                                  2817 bytes
  app/components/HspImportControl.tsx                            3485 bytes
  app/components/SettingsModal.tsx                              16642 bytes
  app/components/SignalChainCard.tsx                            27474 bytes
  app/globals.css                                               11142 bytes
  app/layout.tsx                                                 1047 bytes
  app/page.tsx                                                  38886 bytes
  lib/api.ts                                                     3893 bytes
  lib/preset-topology.ts                                        17618 bytes
  lib/server/ai-tools.ts                                       544422 bytes
  lib/server/data/03_binary_blocks_filtered.txt                 29008 bytes
  lib/server/data/04_binary_registry_slice.txt                  23776 bytes
  lib/server/data/stadium-catalog.json                        1599815 bytes
  lib/server/data/stadium-param-semantics.json                1207598 bytes
  lib/server/debug-logger.ts                                     8874 bytes
  lib/server/helix-catalog.ts                                  134422 bytes
  lib/server/helix-schema.ts                                    11955 bytes
  lib/server/hsp-decoder.ts                                      4403 bytes
  lib/server/hsp-encoder.ts                                     73745 bytes
  lib/server/tavily.ts                                           6643 bytes
  lib/storage.ts                                                 8504 bytes
  lib/types.ts                                                   1777 bytes
  scripts/bump_version.py                                       17169 bytes
  scripts/dev-with-logs.mjs                                     10955 bytes
  scripts/doctor.mjs                                             9736 bytes
  scripts/ensure-deps.mjs                                        3351 bytes
  scripts/replay-chat-log.ts                                    11625 bytes
  scripts/run-rock-suite.mjs                                    13256 bytes
  scripts/run_lmstudio_qwen.sh                                  14795 bytes
  scripts/sync-stadium-catalog.mjs                              13081 bytes
  scripts/verify-helix-e2e.ts                                  338037 bytes
  docs/000_Like a Stone.hsp                                     62090 bytes
  docs/README.md                                                 3250 bytes
  docs/helix_native_preset_configuration_000_like_a_stone.md    10072 bytes
  docs/jinha_template_for_LM_studio                              7856 bytes
  docs/physics_layer_override_user_prompts.md                    3867 bytes
  docs/preset_effect_couplings_and_recipes.md                   92705 bytes
  docs/test-presets/01_Agoura_Rock_SinglePath.hsp               12548 bytes
  docs/test-presets/02_DualCab_Ambient_Stereo.hsp               13370 bytes
  docs/test-presets/03_Parallel_Split_Rig.hsp                   12891 bytes
```

## Core Route, Storage, Settings, Logger & Suite Runner
### `app/api/chat/route.ts` (28385 bytes)
```ts
    1: import { NextRequest, NextResponse } from 'next/server'
    2: import {
    3:   type CloudFallbackTarget,
    4:   findDuplicateCategoryGroups,
    5:   formatCompactPresetContextForLocal,
    6:   normalizeCloudModelForProvider,
    7:   resolveClarificationFollowUp,
    8:   runChat,
    9:   selectRelevantPlaybookGuidance,
   10:   stripPresetContext,
   11:   SYSTEM_PROMPT_FULL,
   12: } from '@/lib/server/ai-tools'
   13: import {
   14:   getAvailableVersions,
   15:   getDefaultVersion,
   16:   getModel,
   17:   isLegacyPre350CabModelId,
   18:   userMentionsIntroLicense,
   19:   userRequestsSymmetricWhammyBar,
   20:   userRequestsWdwTopology,
   21: } from '@/lib/server/helix-catalog'
   22: import { analyzePresetTopology } from '@/lib/preset-topology'
   23: import {
   24:   summarizeToolOutputForLog,
   25:   writeChatDebugLog,
   26:   type RecordedToolCall,
   27: } from '@/lib/server/debug-logger'
   28: import type { AiProvider, DecodedBlockSummary, WebSearchMode } from '@/lib/types'
   29: 
   30: export const maxDuration = 300
   31: 
   32: const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
   33: 
   34: function resolveProvider(raw?: string, hasExplicitLocalUrl?: boolean): AiProvider {
   35:   const norm = (raw ?? '').trim().toLowerCase()
   36:   if (norm === 'anthropic' || norm === 'openai' || norm === 'gemini' || norm === 'local') {
   37:     return norm
   38:   }
   39:   if (hasExplicitLocalUrl) {
   40:     return 'local'
   41:   }
   42:   return 'gemini'
   43: }
   44: 
   45: function normalizeLocalBaseUrl(raw?: string): string {
   46:   const candidate = (raw || 'http://127.0.0.1:11434/v1').trim()
   47:   const parsed = new URL(candidate)
   48:   if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
   49:     throw new Error('Local LLM URL must use http:// or https://')
   50:   }
   51:   if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
   52:     throw new Error('Local LLM URL must point to localhost, 127.0.0.1, or [::1]')
   53:   }
   54:   let base = parsed.toString().replace(/\/+$/, '')
   55:   if (!base.endsWith('/v1')) base = `${base}/v1`
   56:   return base
   57: }
   58: 
   59: function resolveApiKey(provider: AiProvider, clientKey?: string): string {
   60:   const trimmed = (clientKey ?? '').trim()
   61:   if (provider === 'local') return trimmed || 'local-llm'
   62:   if (trimmed) return trimmed
   63:   if (provider === 'gemini') {
   64:     return (
   65:       process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
   66:       process.env.GEMINI_API_KEY ||
   67:       ''
   68:     ).trim()
   69:   }
   70:   if (provider === 'anthropic') {
   71:     return (process.env.ANTHROPIC_API_KEY || '').trim()
   72:   }
   73:   return (process.env.OPENAI_API_KEY || '').trim()
   74: }
   75: 
   76: function resolveModel(provider: AiProvider, clientModel?: string): string {
   77:   const trimmed = (clientModel ?? '').trim()
   78:   if (provider === 'local') return trimmed || 'qwen3.5'
   79:   const candidate =
   80:     trimmed ||
   81:     (provider === 'gemini'
   82:       ? process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
   83:       : provider === 'anthropic'
   84:         ? process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
   85:         : process.env.OPENAI_MODEL || 'gpt-5-mini')
   86:   const normalized = normalizeCloudModelForProvider(provider, candidate)
   87:   if (candidate && normalized !== candidate.replace(/^models\//i, '')) {
   88:     console.log(`[chat] upgraded retired model "${candidate}" -> "${normalized}"`)
   89:   }
   90:   return normalized
   91: }
   92: 
   93: // [hx-final-polish-s1-route-fallback]
   94: async function resolveLiveLocalTarget(
   95:   baseUrl: string,
   96:   requestedModel: string
   97: ): Promise<{ baseUrl: string; model: string; hasLoadedModels: boolean }> {
   98:   const probeModels = async (candidateBase: string): Promise<string[] | null> => {
   99:     try {
  100:       const res = await fetch(`${candidateBase}/models`, {
  101:         method: 'GET',
  102:         signal: AbortSignal.timeout(1500),
  103:       })
  104:       if (!res.ok) return null
  105:       const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
  106:       if (!Array.isArray(data?.data)) return null
  107:       // [hx-tier1-stage1-route]
  108:       return data.data
  109:         .filter((m) => {
  110:           const id = String(m?.id ?? '').trim()
  111:           const typ = String(m?.type ?? '').toLowerCase()
  112:           return Boolean(id) && typ !== 'embedding' && !/(?:embed|nomic)/i.test(id)
  113:         })
  114:         .map((m) => String(m?.id ?? '').trim())
  115:     } catch {
  116:       return null
  117:     }
  118:   }
  119: 
  120:   let activeBase = baseUrl
  121:   let loaded = await probeModels(activeBase)
  122:   if (!loaded || loaded.length === 0) {
  123:     const candidates = [
  124:       (process.env.HX_ACTIVE_LOCAL_BASE_URL || '').trim(),
  125:       'http://127.0.0.1:1234/v1',
  126:       'http://127.0.0.1:1235/v1',
  127:       'http://127.0.0.1:11434/v1',
  128:     ].filter((u) => Boolean(u) && u !== activeBase)
  129:     for (const alt of candidates) {
  130:       const altModels = await probeModels(alt)
  131:       if (altModels && altModels.length > 0) {
  132:         activeBase = alt
  133:         loaded = altModels
  134:         break
  135:       }
  136:     }
  137:   }
  138: 
  139:   if (!loaded || loaded.length === 0) {
  140:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: false }
  141:   }
  142:   if (loaded.includes(requestedModel)) {
  143:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  144:   }
  145: 
  146:   const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')
  147:   const reqLow = requestedModel.toLowerCase()
  148:   const reqNorm = norm(requestedModel)
  149:   const matched = loaded.find((id) => {
  150:     const idLow = id.toLowerCase()
  151:     const idNorm = norm(id)
  152:     if (idLow.includes(reqLow) || idNorm.includes(reqNorm)) return true
  153:     if ((reqNorm === 'qwen3.5' || reqNorm === 'qwen35') && /qwen[\s_-]*3\.5/i.test(idLow)) {
  154:       return true
  155:     }
  156:     return false
  157:   })
  158:   if (matched) {
  159:     return { baseUrl: activeBase, model: matched, hasLoadedModels: true }
  160:   }
  161:   if (loaded.length === 1) {
  162:     return { baseUrl: activeBase, model: loaded[0], hasLoadedModels: true }
  163:   }
  164:   return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  165: }
  166: 
  167: export async function POST(request: NextRequest) {
  168:   console.log('[chat] request received')
  169: 
  170:   let body: Record<string, unknown>
  171:   try {
  172:     const parsedBody = await request.json()
  173:     if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
  174:       return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
  175:     }
  176:     body = parsedBody as Record<string, unknown>
  177:   } catch {
  178:     return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  179:   }
  180:   const {
  181:     messages,
  182:     currentPresetSummary: rawCurrentPresetSummary,
  183:     currentPresetDocument,
  184:     lockStructure,
  185:     targetVersion: rawTargetVersion,
  186:     aiConfig: rawAiConfig,
  187:   } = body as Record<string, any>
  188:   const aiConfig = {
  189:     provider: rawAiConfig?.provider ?? body.provider,
  190:     model: rawAiConfig?.model ?? body.model,
  191:     apiKey: rawAiConfig?.apiKey ?? body.apiKey,
  192:     tavilyApiKey: rawAiConfig?.tavilyApiKey ?? body.tavilyApiKey,
  193:     localBaseUrl: rawAiConfig?.localBaseUrl ?? body.localBaseUrl,
  194:     webSearchMode: rawAiConfig?.webSearchMode ?? body.webSearchMode,
  195:     searxngUrl: rawAiConfig?.searxngUrl ?? body.searxngUrl,
  196:     enableFallback: rawAiConfig?.enableFallback ?? body.enableFallback,
  197:     allowLocalFallback: rawAiConfig?.allowLocalFallback ?? body.allowLocalFallback,
  198:     fallbackTargets: rawAiConfig?.fallbackTargets ?? body.fallbackTargets,
  199:   }
  200:   const currentPresetSummary =
  201:     rawCurrentPresetSummary ??
  202:     (currentPresetDocument &&
  203:     typeof currentPresetDocument === 'object' &&
  204:     Array.isArray(currentPresetDocument.preset?.flow)
  205:       ? (() => {
  206:           const flows = (currentPresetDocument.preset.flow as Array<Record<string, Record<string, unknown>>>).map(
  207:             (fl, flowIndex) => {
  208:               const entries = Object.entries(fl ?? {})
  209:                 .filter(([, blk]) => blk && typeof blk === 'object')
  210:                 .map(([blockKey, blk]) => {
  211:                   const rawSlots = Array.isArray(blk.slot)
  212:                     ? (blk.slot as Array<Record<string, unknown>>)
  213:                     : []
  214:                   const enObj = blk['@enabled'] as Record<string, unknown> | boolean | undefined
  215:                   const blkEnabled =
  216:                     typeof enObj === 'boolean'
  217:                       ? enObj
  218:                       : enObj && typeof enObj === 'object' && typeof enObj.value === 'boolean'
  219:                         ? enObj.value
  220:                         : true
  221:                   const blkType = String(blk.type ?? 'fx')
  222:                   const rawTrails = (
  223:                     blk.harness as { params?: { Trails?: { value?: unknown } } } | undefined
  224:                   )?.params?.Trails?.value
  225:                   return {
  226:                     flowIndex,
  227:                     blockKey,
  228:                     type: blkType,
  229:                     path: (Number(blk.path ?? 0) === 1 ? 1 : 0) as 0 | 1,
  230:                     position: Number(blk.position ?? 0),
  231:                     enabled: blkEnabled,
  232:                     ...(typeof rawTrails === 'boolean' ? { trails: rawTrails } : {}),
  233:                     ...(typeof blk.endpoint === 'string' && blk.endpoint ? { endpoint: blk.endpoint } : {}),
  234:                     ...(typeof blk.branch === 'string' && blk.branch ? { branch: blk.branch } : {}),
  235:                     slots: rawSlots.map((s) => {
  236:                       const modelId = String(s?.model ?? '')
  237:                       const catalogEntry = getModel(modelId)
  238:                       const resolvedCat =
  239:                         catalogEntry?.category ??
  240:                         (blkType === 'cab' || blkType === 'ir' || isLegacyPre350CabModelId(modelId)
  241:                           ? 'cab'
  242:                           : blkType === 'amp'
  243:                             ? 'amp'
  244:                             : blkType === 'split' || blkType === 'join' || blkType === 'input' || blkType === 'output'
  245:                               ? 'routing'
  246:                               : 'unknown')
  247:                       const rawParams =
  248:                         s && typeof s.params === 'object' && s.params
  249:                           ? (s.params as Record<string, unknown>)
  250:                           : {}
  251:                       const flatParams: Record<string, number | boolean | string> = {}
  252:                       for (const [pk, pv] of Object.entries(rawParams)) {
  253:                         const v =
  254:                           pv && typeof pv === 'object' && 'value' in (pv as Record<string, unknown>)
  255:                             ? (pv as Record<string, unknown>).value
  256:                             : pv
  257:                         if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
  258:                           flatParams[pk] = v
  259:                         }
  260:                       }
  261:                       return {
  262:                         modelId,
  263:                         category: resolvedCat,
  264:                         enabled: typeof s?.['@enabled'] === 'boolean' ? Boolean(s['@enabled']) : blkEnabled,
  265:                         params: flatParams,
  266:                       }
  267:                     }),
  268:                   }
  269:                 })
  270:                 .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))
  271:               return { flowIndex, blocks: entries }
  272:             }
  273:           )
  274:           return {
  275:             name: String(currentPresetDocument.meta?.name ?? 'Attached Preset'),
  276:             tempo: Number(currentPresetDocument.preset?.params?.tempo ?? 120),
  277:             flows,
  278:             topology: analyzePresetTopology(flows as unknown as Parameters<typeof analyzePresetTopology>[0]),
  279:           }
  280:         })()
  281:       : null)
  282: 
  283:   const availableVersions = getAvailableVersions()
  284:   const defaultVersion = getDefaultVersion()
  285:   const targetVersion =
  286:     typeof rawTargetVersion === 'string' && availableVersions.includes(rawTargetVersion)
  287:       ? rawTargetVersion
  288:       : defaultVersion
  289: 
  290:   if (!Array.isArray(messages) || messages.length === 0) {
  291:     return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  292:   }
  293: 
  294:   const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = []
  295:   for (const rawMsg of messages) {
  296:     if (
  297:       !rawMsg ||
  298:       typeof rawMsg !== 'object' ||
  299:       (rawMsg.role !== 'user' && rawMsg.role !== 'assistant') ||
  300:       typeof rawMsg.content !== 'string'
  301:     ) {
  302:       return NextResponse.json(
  303:         { error: 'Each message must have role ("user"|"assistant") and string content' },
  304:         { status: 400 }
  305:       )
  306:     }
  307:     cleanMessages.push({ role: rawMsg.role, content: rawMsg.content })
  308:   }
  309: 
  310:   const provider = resolveProvider(
  311:     aiConfig?.provider,
  312:     Boolean((rawAiConfig?.localBaseUrl ?? body.localBaseUrl) && !(rawAiConfig?.apiKey ?? body.apiKey))
  313:   )
  314:   const rawUserPrompt = stripPresetContext(
  315:     [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  316:   )
  317: 
  318:   if (currentPresetSummary && cleanMessages.length > 0) {
  319:     if (!currentPresetSummary.topology && Array.isArray(currentPresetSummary.flows)) {
  320:       currentPresetSummary.topology = analyzePresetTopology(currentPresetSummary.flows)
  321:     }
  322:     const lastIdx = cleanMessages.length - 1
  323:     if (cleanMessages[lastIdx].role === 'user') {
  324:       const resolvedClarification = resolveClarificationFollowUp(
  325:         cleanMessages,
  326:         currentPresetSummary
  327:       )
  328:       const recentUserText = cleanMessages
  329:         .filter((m) => m.role === 'user')
  330:         .slice(-2)
  331:         .map((m) => stripPresetContext(m.content))
  332:         .join('\n')
  333:       const wantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserText)
  334: 
  335:       const lockNote = lockStructure
  336:         ? '\n[lockStructure=true: Use modify_helix_template ONLY (no model field; OMIT slotIndex except 0 or 1 on dual-cab blocks). You may call search_rig_tone AT MOST ONCE (combine rig+tuning+BPM) and get_helix_model_params ONCE for <=4 models (never re-fetch models already inspected). Keep structure, models, input/output, split/join bypass, and stereo pan/balance intact; update processing @enabled states, parameters (including non-structural split/join RouteTo/Frequency/Threshold/A Level/B Level when needed), and name/tempo (pass song BPM). Note: VIC_DelayPolySustain is freeze/sustain, NOT an echo delay (use HD2_DelayCrissCrossStereo for echo). Whammy pitch uses whole-integer relative semitones (0=original pitch, -1=Eb, -2=D, +24=+2oct) with ONE of Heel/Toe anchored at 0 unless symmetric floating bar was explicitly requested. Report song tuning, never silently enable pitch unless asked, note locked-amp headroom limits honestly, and report ONLY saved finalBlocks.]'
  337:         : '\n[lockStructure=false (Unlocked Preset Edit — NOTHING IS LOCKED): Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset\'s amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. HD2_AmpGSG100), SWAP the amp block (e.g. b08) by passing "model": "<exactVerifiedModelId>" inside updates[] (omitting "model" leaves the old model unchanged!). To insert or remove Split (P35_AppDSPSplitY/AB/XOver/Dyn), Merge (P35_AppDSPJoin), or parallel path: 1 (Path B) blocks directly on the active preset without regenerating from scratch, pass insertBlocks (with initial DSP params inline inside insertBlocks[].params—never put Path B Mix: 1.0 onto an existing Path A block in updates[]) and/or removeBlocks in modify_helix_template. Search by short 1-2 word real gear keyword + category (e.g. query: "JCM800", category: "amp"), NOT vendor prefixes ("Agoura_Amp"/"HD2_Amp") or models already in the preset. OMIT slotIndex except 0 or 1 on dual-cab blocks. Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo. Whammy pitch uses whole-integer relative semitones with ONE of Heel/Toe at 0 unless symmetric floating bar was explicitly requested. Workflow: (1) search_rig_tone ONCE only for artist/song tones (skip when gear/routing is explicit), (2) batch search_helix_models in ONE turn, (3) get_helix_model_params once for up to 10 models (including replacement amp), (4) modify_helix_template ONCE for 1-6 changed blocks. FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure. Report ONLY saved finalBlocks.]'
  338: 
  339:       const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
  340:       let duplicateNote = ''
  341:       if (duplicateGroups.length > 0) {
  342:         const famSummary = duplicateGroups
  343:           .map(
  344:             (g) =>
  345:               `${g.category}: ${g.blocks
  346:                 .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
  347:                 .join(', ')}`
  348:           )
  349:           .join(' | ')
  350:         if (resolvedClarification) {
  351:           const chosenDesc = resolvedClarification.selectedBlocks
  352:             .map((b) => `${b.flowIndex}:${b.blockKey} (${b.modelId})`)
  353:             .join(', ')
  354:           const pitchGuidance =
  355:             resolvedClarification.category === 'pitch'
  356:               ? wantsSymmetricWhammy
  357:                 ? ' Set equal opposite integer Heel/Toe offsets (e.g. -12/+12) with Pedal/Position=0.5 (center unison) and Mix: 1.0.'
  358:                 : ' Set Mix: 1.0 and whole-integer relative semitones with ONE of Heel/Toe at 0 (original pitch) and the other at the target shift (e.g. -1 for Eb, -2 for D Std, +24 for +2 oct), parking Pedal/Position on the shifted endpoint.'
  359:               : ''
  360:           const priorCue = resolvedClarification.priorUserRequest
  361:             ? ` ALSO apply all remaining song/name/tempo/amp/FX tweaks from the prior request: "${resolvedClarification.priorUserRequest}".`
  362:             : ''
  363:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Clarification Resolved]: User chose ${chosenDesc}. DO NOT repeat the clarification question—call modify_helix_template IMMEDIATELY enabling ONLY the chosen block(s) and keeping sibling variations untouched.${pitchGuidance}${priorCue}`
  364:         } else {
  365:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling, leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments in the same modify_helix_template call. If the user asks to enable/disable/tweak a duplicate family WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask which specific block they mean.`
  366:         }
  367:       }
  368: 
  369:       const symmetricWhammyNote = wantsSymmetricWhammy
  370:         ? '\n[Symmetric Floating Whammy Bar Requested]: User explicitly requested equally distributed symmetric Heel/Toe pitch offsets centered at original pitch (0 semitones). Set Heel/HeelShift = -N, Toe/ToeShift = +N (whole integers within model bounds), Pedal/Position = 0.5 (50% center unison), and Mix = 1.0.'
  371:         : ''
  372: 
  373:       const wantsWdw = userRequestsWdwTopology(recentUserText)
  374:       const hasExistingWdwSkeleton = Boolean(currentPresetSummary.topology?.isWdwFamily)
  375:       const f0SplitModel =
  376:         currentPresetSummary.flows?.[0]?.blocks?.find((b: DecodedBlockSummary) => b.type === 'split')?.slots?.[0]?.modelId ?? ''
  377:       const f0SplitHint =
  378:         f0SplitModel === 'P35_AppDSPSplitAB'
  379:           ? ' (plus Path 1 [flowIndex:0] Split A/B RouteTo if needed)'
  380:           : ' (leave Path 1 [flowIndex:0] Split Y untouched—it already splits evenly and has no RouteTo param)'
  381:       const wdwConversionNote = !wantsWdw
  382:         ? ''
  383:         : hasExistingWdwSkeleton
  384:           ? `\n[W/D/W Conversion Requested]: Keep Path 1 (flowIndex:0) dry-core blocks (Wah, Drive, Amp, Dual Cab) UNTOUCHED unless explicitly asked to change them—send updates ONLY for Path 2 (flowIndex:1) blocks${f0SplitHint}. On stereo dual delays (e.g. HD2_DelayCrissCrossStereo), set TempoSync1: true, TempoSync2: true, SyncSelect1 (6=1/4, 8=1/8D, 9=1/8, 12=1/16) with PanA: 0 (Left), SyncSelect2 with PanB: 1 (Right), Headroom (dB, e.g. 0), Trails: true, Mix: 1.0, and Level (dB, e.g. -6).`
  385:           : lockStructure
  386:             ? `\n[Locked Topology Boundary]: Active preset uses "${currentPresetSummary.topology?.shortBadge ?? '1-Flow Serial'}" routing without a 2-flow, 3-bus W/D/W split skeleton. Converting it to Wet/Dry/Wet requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host outputs—DO NOT call modify_helix_template; tell the user directly to uncheck Lock Structure and re-send the request.`
  387:             : '\n[Unlocked Topology Rebuild -> W/D/W]: Active preset lacks a 2-flow, 3-bus W/D/W skeleton and lockStructure=false. Call generate_helix_preset with topology: "wdw", carrying over the active preset\'s amp, cab, drives, and tempo to rebuild it into a 2-flow, 3-bus Kill-Dry W/D/W rig.'
  388: 
  389:       const serializedPresetContext =
  390:         provider === 'local'
  391:           ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
  392:           : JSON.stringify(currentPresetSummary)
  393:       cleanMessages[lastIdx] = {
  394:         ...cleanMessages[lastIdx],
  395:         content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}${symmetricWhammyNote}${wdwConversionNote}`,
  396:       }
  397:     }
  398:   }
  399:   const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  400:   let model = resolveModel(provider, aiConfig?.model)
  401:   const tavilyApiKey = (
  402:     (aiConfig?.tavilyApiKey ?? '').trim() ||
  403:     (process.env.TAVILY_API_KEY ?? '').trim()
  404:   )
  405:   const webSearchMode: WebSearchMode = aiConfig?.webSearchMode ?? 'auto'
  406:   const searxngUrl = (aiConfig?.searxngUrl ?? 'http://127.0.0.1:8080').trim()
  407: 
  408:   let localBaseUrl: string | undefined
  409:   if (provider === 'local') {
  410:     try {
  411:       localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
  412:     } catch (err) {
  413:       return NextResponse.json(
  414:         { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
  415:         { status: 400 }
  416:       )
  417:     }
  418:     const resolvedLocal = await resolveLiveLocalTarget(localBaseUrl, model)
  419:     localBaseUrl = resolvedLocal.baseUrl
  420:     model = resolvedLocal.model
  421:   }
  422: 
  423:   if (!apiKey && provider !== 'local') {
  424:     return NextResponse.json(
  425:       {
  426:         error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
  427:       },
  428:       { status: 400 }
  429:     )
  430:   }
  431: 
  432:   console.log(
  433:     `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
  434:   )
  435: 
  436:   const reqStartMs = Date.now()
  437:   const recordedTools: RecordedToolCall[] = []
  438:   const inputSummaryMeta = currentPresetSummary
  439:     ? {
  440:         name: String(currentPresetSummary.name ?? ''),
  441:         tempo: Number(currentPresetSummary.tempo ?? 120),
  442:         ...(currentPresetSummary.topology?.shortBadge
  443:           ? { topology: String(currentPresetSummary.topology.shortBadge) }
  444:           : {}),
  445:       }
  446:     : null
  447: 
  448:   const secondaryTargets: CloudFallbackTarget[] = []
  449:   if (provider !== 'local' && aiConfig.enableFallback !== false) {
  450:     if (Array.isArray(aiConfig.fallbackTargets)) {
  451:       for (const ft of aiConfig.fallbackTargets as Array<Record<string, unknown>>) {
  452:         if (!ft || typeof ft !== 'object') continue
  453:         const fp = resolveProvider(String(ft.provider ?? ''))
  454:         const fm = resolveModel(fp, typeof ft.model === 'string' ? ft.model : undefined)
  455:         const fk = resolveApiKey(fp, typeof ft.apiKey === 'string' ? ft.apiKey : undefined)
  456:         if (fp === 'local') {
  457:           try {
  458:             const fbBase = normalizeLocalBaseUrl(
  459:               typeof ft.localBaseUrl === 'string' ? ft.localBaseUrl : aiConfig.localBaseUrl
  460:             )
  461:             const live = await resolveLiveLocalTarget(fbBase, fm)
  462:             secondaryTargets.push({
  463:               provider: 'local',
  464:               model: live.model,
  465:               apiKey: 'local-llm',
  466:               localBaseUrl: live.baseUrl,
  467:             })
  468:           } catch {
  469:             // ignore invalid local fallback URL
  470:           }
  471:         } else if (fk) {
  472:           secondaryTargets.push({ provider: fp, model: fm, apiKey: fk })
  473:         }
  474:       }
  475:     }
  476:     for (const altProv of ['gemini', 'openai', 'anthropic'] as const) {
  477:       if (altProv === provider) continue
  478:       const envKey = resolveApiKey(altProv)
  479:       if (envKey) {
  480:         secondaryTargets.push({
  481:           provider: altProv,
  482:           model: resolveModel(altProv),
  483:           apiKey: envKey,
  484:         })
  485:       }
  486:     }
  487:     if (aiConfig.allowLocalFallback === true) {
  488:       try {
  489:         const candLocalBase = normalizeLocalBaseUrl(
  490:           aiConfig.localBaseUrl || 'http://127.0.0.1:1234/v1'
  491:         )
  492:         const live = await resolveLiveLocalTarget(candLocalBase, 'qwen3.5')
  493:         if (live.hasLoadedModels) {
  494:           secondaryTargets.push({
  495:             provider: 'local',
  496:             model: live.model,
  497:             apiKey: 'local-llm',
  498:             localBaseUrl: live.baseUrl,
  499:           })
  500:         }
  501:       } catch {
  502:         // ignore offline local fallback
  503:       }
  504:     }
  505:   }
  506: 
  507:   try {
  508:     const result = await runChat({
  509:       messages: cleanMessages,
  510:       provider,
  511:       model,
  512:       apiKey,
  513:       tavilyApiKey,
  514:       localBaseUrl,
  515:       webSearchMode,
  516:       searxngUrl,
  517:       enableCloudFallback: aiConfig.enableFallback !== false,
  518:       secondaryTargets,
  519:       onFallbackAttemptReset: () => {
  520:         recordedTools.length = 0
  521:       },
  522:       systemInstruction: `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.${userMentionsIntroLicense(rawUserPrompt) ? '\n- **Helix Stadium Native Intro License Active**: Omit all Pitch/Synth, Wah/Filter, and Volume/Pan (HD2_VolPan*) models—those categories are disabled in the free Intro version.' : ''}${selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary))}`,
  523:       currentPresetDocument: currentPresetDocument ?? undefined,
  524:       lockStructure: Boolean(lockStructure),
  525:       targetVersion,
  526:       onToolExecuted: ({ name, input, output, durationMs }) => {
  527:         const { ok, summary } = summarizeToolOutputForLog(name, output)
  528:         recordedTools.push({
  529:           seq: recordedTools.length + 1,
  530:           name,
  531:           input,
  532:           durationMs,
  533:           ok,
  534:           outputSummary: summary,
  535:         })
  536:       },
  537:     })
  538: 
  539:     const effectiveProvider = result.activeProvider ?? provider
  540:     const effectiveModel = result.activeModel ?? model
  541: 
  542:     writeChatDebugLog({
  543:       provider: effectiveProvider,
  544:       model: effectiveModel,
  545:       ...(result.fallbackUsed
  546:         ? {
  547:             requestedProvider: provider,
  548:             requestedModel: model,
  549:             fallbackUsed: true,
  550:             fallbackEvents: (result.fallbackEvents ?? []) as unknown as Array<Record<string, unknown>>,
  551:           }
  552:         : {}),
  553:       targetVersion,
  554:       lockStructure: Boolean(lockStructure),
  555:       webSearchMode,
  556:       ...(localBaseUrl ? { localBaseUrl } : {}),
  557:       ...(webSearchMode === 'searxng' ? { searxngUrl } : {}),
  558:       userPrompt: rawUserPrompt,
  559:       messageCount: cleanMessages.length,
  560:       inputPresetSummary: inputSummaryMeta,
  561:       inputPresetDocument: currentPresetDocument ?? null,
  562:       toolCalls: recordedTools,
  563:       outputPreset: result.hsp
  564:         ? {
  565:             filename: result.hsp.filename,
  566:             name: result.hsp.summary.name,
  567:             tempo: result.hsp.summary.tempo,
  568:             ...(result.hsp.summary.topology?.shortBadge
  569:               ? { topology: result.hsp.summary.topology.shortBadge }
  570:               : {}),
  571:             blockCount: result.hsp.summary.flows.reduce((s, f) => s + f.blocks.length, 0),
  572:           }
  573:         : null,
  574:       assistantMessage: result.message,
  575:       sourcesCount: result.sources?.length ?? 0,
  576:       totalDurationMs: Date.now() - reqStartMs,
  577:     })
  578: 
  579:     console.log('[chat] done')
  580:     return NextResponse.json(result)
  581:   } catch (err) {
  582:     console.error('[chat] error:', err)
  583:     const message = err instanceof Error ? err.message : 'Internal server error'
  584:     writeChatDebugLog({
  585:       provider,
  586:       model,
  587:       targetVersion,
  588:       lockStructure: Boolean(lockStructure),
  589:       webSearchMode,
  590:       ...(localBaseUrl ? { localBaseUrl } : {}),
  591:       userPrompt: rawUserPrompt,
  592:       messageCount: cleanMessages.length,
  593:       inputPresetSummary: inputSummaryMeta,
  594:       inputPresetDocument: currentPresetDocument ?? null,
  595:       toolCalls: recordedTools,
  596:       error: message,
  597:       totalDurationMs: Date.now() - reqStartMs,
  598:     })
  599:     return NextResponse.json({ error: message }, { status: 500 })
  600:   }
  601: }
```

### `lib/types.ts` (1777 bytes)
```ts
    1: import type { HspDocument } from './server/helix-schema'
    2: import type { PresetTopologySummary } from './preset-topology'
    3: 
    4: export type AiProvider = 'gemini' | 'anthropic' | 'openai' | 'local'
    5: 
    6: export type WebSearchMode = 'auto' | 'tavily' | 'duckduckgo' | 'searxng' | 'off'
    7: 
    8: export interface AiSettings {
    9:   provider: AiProvider
   10:   model: string
   11:   apiKey: string
   12:   tavilyApiKey?: string
   13:   localBaseUrl?: string
   14:   webSearchMode?: WebSearchMode
   15:   searxngUrl?: string
   16:   targetVersion?: string
   17: }
   18: 
   19: export interface Message {
   20:   role: 'user' | 'assistant'
   21:   content: string
   22: }
   23: 
   24: export interface DecodedBlockSummary {
   25:   blockKey: string
   26:   type: string
   27:   path: 0 | 1
   28:   position: number
   29:   enabled: boolean
   30:   trails?: boolean
   31:   endpoint?: string
   32:   branch?: string
   33:   slots: Array<{
   34:     modelId: string
   35:     category: string
   36:     params: Record<string, number | boolean | string>
   37:   }>
   38: }
   39: 
   40: export interface DecodedFlowSummary {
   41:   flowIndex: number
   42:   blocks: DecodedBlockSummary[]
   43: }
   44: 
   45: export interface DecodedPresetSummary {
   46:   name: string
   47:   deviceId: number
   48:   tempo: number
   49:   activeSnapshot: number
   50:   snapshots: Array<{ index: number; name: string; valid: boolean }>
   51:   flows: DecodedFlowSummary[]
   52:   topology?: PresetTopologySummary
   53: }
   54: 
   55: export interface HspPresetResult {
   56:   filename: string
   57:   hspString: string
   58:   summary: DecodedPresetSummary
   59:   document?: HspDocument
   60: }
   61: 
   62: export interface ChatMessage extends Message {
   63:   id: string
   64:   hsp?: HspPresetResult
   65:   sources?: { title: string; url: string }[]
   66: }
   67: 
   68: export interface LibraryPresetItem {
   69:   id: string
   70:   presetName: string
   71:   filename: string
   72:   timestamp: number
   73:   hsp: HspPresetResult
   74: }
   75: 
   76: export interface Conversation {
   77:   id: string
   78:   title: string
   79:   messages: ChatMessage[]
   80:   lastHsp: HspPresetResult | null
   81:   createdAt: number
   82:   updatedAt: number
   83: }
```

### `lib/storage.ts` (8504 bytes)
```ts
    1: import { v4 as uuidv4 } from 'uuid'
    2: import type { AiProvider, AiSettings, ChatMessage, Conversation, HspPresetResult, LibraryPresetItem } from './types'
    3: 
    4: const LIBRARY_KEY = 'hx_stadium_library'
    5: const CONV_KEY = 'hx_stadium_conversations'
    6: const THEME_KEY = 'hx_stadium_theme'
    7: const AI_SETTINGS_KEY = 'hx_stadium_ai_settings'
    8: const MAX_CONVERSATIONS = 50
    9: const MAX_LIBRARY = 30
   10: 
   11: // [hx-tier2-stage1-storage]
   12: export const DEFAULT_MODEL_BY_PROVIDER: Record<AiProvider, string> = {
   13:   gemini: 'gemini-3.5-flash-lite',
   14:   anthropic: 'claude-sonnet-4-6',
   15:   openai: 'gpt-5-mini',
   16:   local: 'qwen3.5',
   17: }
   18: 
   19: export function getDefaultModelForProvider(provider: string): string {
   20:   if (provider === 'anthropic' || provider === 'openai' || provider === 'local' || provider === 'gemini') {
   21:     return DEFAULT_MODEL_BY_PROVIDER[provider]
   22:   }
   23:   return DEFAULT_MODEL_BY_PROVIDER.gemini
   24: }
   25: 
   26: export function migrateDeprecatedModelId(provider: string, model?: string): string {
   27:   const cleaned = (model ?? '').trim().replace(/^models\//i, '')
   28:   if (provider === 'gemini') {
   29:     if (!cleaned || /^gemini-(?:1\.|2\.[05])/i.test(cleaned)) {
   30:       return DEFAULT_MODEL_BY_PROVIDER.gemini
   31:     }
   32:   }
   33:   return cleaned || getDefaultModelForProvider(provider)
   34: }
   35: 
   36: function safeLocalStorageSet(key: string, value: string): boolean {
   37:   if (typeof window === 'undefined') return false
   38:   try {
   39:     localStorage.setItem(key, value)
   40:     return true
   41:   } catch {
   42:     return false
   43:   }
   44: }
   45: 
   46: function safeLocalStorageRemove(key: string): void {
   47:   if (typeof window === 'undefined') return
   48:   try {
   49:     localStorage.removeItem(key)
   50:   } catch {
   51:     /* ignore storage access errors */
   52:   }
   53: }
   54: 
   55: function stripDocumentFromHsp(hsp: HspPresetResult): HspPresetResult {
   56:   if (!hsp.document) return hsp
   57:   const { document: _omitted, ...rest } = hsp
   58:   return rest
   59: }
   60: 
   61: export const DEFAULT_AI_SETTINGS: AiSettings = {
   62:   provider: 'gemini',
   63:   model: 'gemini-3.5-flash-lite',
   64:   apiKey: '',
   65:   tavilyApiKey: '',
   66:   localBaseUrl: 'http://127.0.0.1:1234/v1',
   67:   webSearchMode: 'auto',
   68:   searxngUrl: 'http://127.0.0.1:8080',
   69:   targetVersion: '1.3.3.1',
   70: }
   71: 
   72: export function getAiSettings(): AiSettings {
   73:   if (typeof window === 'undefined') return DEFAULT_AI_SETTINGS
   74:   try {
   75:     const raw = localStorage.getItem(AI_SETTINGS_KEY)
   76:     if (!raw) return DEFAULT_AI_SETTINGS
   77:     const parsed = JSON.parse(raw)
   78:     const provider =
   79:       parsed?.provider === 'gemini' ||
   80:       parsed?.provider === 'anthropic' ||
   81:       parsed?.provider === 'openai' ||
   82:       parsed?.provider === 'local'
   83:         ? parsed.provider
   84:         : 'gemini'
   85:     const webSearchMode =
   86:       parsed?.webSearchMode === 'auto' ||
   87:       parsed?.webSearchMode === 'tavily' ||
   88:       parsed?.webSearchMode === 'duckduckgo' ||
   89:       parsed?.webSearchMode === 'searxng' ||
   90:       parsed?.webSearchMode === 'off'
   91:         ? parsed.webSearchMode
   92:         : 'auto'
   93:     return {
   94:       provider,
   95:       model:
   96:         typeof parsed?.model === 'string' && parsed.model.trim()
   97:           ? migrateDeprecatedModelId(provider, parsed.model)
   98:           : getDefaultModelForProvider(provider),
   99:       apiKey: typeof parsed?.apiKey === 'string' ? parsed.apiKey : '',
  100:       tavilyApiKey: typeof parsed?.tavilyApiKey === 'string' ? parsed.tavilyApiKey : '',
  101:       localBaseUrl:
  102:         typeof parsed?.localBaseUrl === 'string' && parsed.localBaseUrl.trim()
  103:           ? parsed.localBaseUrl.trim()
  104:           : DEFAULT_AI_SETTINGS.localBaseUrl,
  105:       webSearchMode,
  106:       searxngUrl:
  107:         typeof parsed?.searxngUrl === 'string' && parsed.searxngUrl.trim()
  108:           ? parsed.searxngUrl.trim()
  109:           : DEFAULT_AI_SETTINGS.searxngUrl,
  110:       targetVersion:
  111:         typeof parsed?.targetVersion === 'string' && parsed.targetVersion.trim()
  112:           ? parsed.targetVersion.trim()
  113:           : DEFAULT_AI_SETTINGS.targetVersion,
  114:     }
  115:   } catch {
  116:     return DEFAULT_AI_SETTINGS
  117:   }
  118: }
  119: 
  120: export function saveAiSettings(settings: AiSettings): void {
  121:   safeLocalStorageSet(AI_SETTINGS_KEY, JSON.stringify(settings))
  122: }
  123: 
  124: export type AppTheme = 'dark' | 'oled' | 'oxblood' | 'tweed'
  125: 
  126: export function getTheme(): AppTheme {
  127:   if (typeof window === 'undefined') return 'dark'
  128:   const val = localStorage.getItem(THEME_KEY)
  129:   if (val === 'oled' || val === 'oxblood' || val === 'tweed' || val === 'dark') return val
  130:   return 'dark'
  131: }
  132: 
  133: export function setTheme(theme: AppTheme): void {
  134:   if (typeof window === 'undefined') return
  135:   safeLocalStorageSet(THEME_KEY, theme)
  136:   document.documentElement.setAttribute('data-theme', theme)
  137: }
  138: 
  139: export function loadLibrary(): LibraryPresetItem[] {
  140:   if (typeof window === 'undefined') return []
  141:   try {
  142:     const raw = localStorage.getItem(LIBRARY_KEY)
  143:     if (!raw) return []
  144:     const parsed = JSON.parse(raw)
  145:     return Array.isArray(parsed) ? parsed : []
  146:   } catch {
  147:     return []
  148:   }
  149: }
  150: 
  151: export function saveToLibrary(hsp: HspPresetResult): LibraryPresetItem {
  152:   const item: LibraryPresetItem = {
  153:     id: uuidv4(),
  154:     presetName: hsp.summary.name || hsp.filename.replace(/\.hsp$/i, ''),
  155:     filename: hsp.filename,
  156:     timestamp: Date.now(),
  157:     hsp,
  158:   }
  159:   let next = [item, ...loadLibrary()].slice(0, MAX_LIBRARY)
  160:   if (!safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  161:     // Strip redundant HspDocument copies from older entries first, then trim oldest items
  162:     next = next.map((entry, idx) =>
  163:       idx === 0 ? entry : { ...entry, hsp: stripDocumentFromHsp(entry.hsp) }
  164:     )
  165:     while (next.length > 1 && !safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  166:       next = next.slice(0, -1)
  167:     }
  168:     if (next.length === 1) {
  169:       safeLocalStorageSet(
  170:         LIBRARY_KEY,
  171:         JSON.stringify([{ ...next[0], hsp: stripDocumentFromHsp(next[0].hsp) }])
  172:       )
  173:     }
  174:   }
  175:   return item
  176: }
  177: 
  178: export function deleteLibraryItem(id: string): void {
  179:   const next = loadLibrary().filter((i) => i.id !== id)
  180:   safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))
  181: }
  182: 
  183: export function clearLibrary(): void {
  184:   safeLocalStorageRemove(LIBRARY_KEY)
  185: }
  186: 
  187: export function loadConversations(): Conversation[] {
  188:   if (typeof window === 'undefined') return []
  189:   try {
  190:     const raw = localStorage.getItem(CONV_KEY)
  191:     if (!raw) return []
  192:     const parsed = JSON.parse(raw)
  193:     return Array.isArray(parsed) ? parsed : []
  194:   } catch {
  195:     return []
  196:   }
  197: }
  198: 
  199: function compactConversationForStorage(conv: Conversation, keepLastDocument: boolean): Conversation {
  200:   return {
  201:     ...conv,
  202:     lastHsp: conv.lastHsp
  203:       ? keepLastDocument
  204:         ? conv.lastHsp
  205:         : stripDocumentFromHsp(conv.lastHsp)
  206:       : null,
  207:     messages: conv.messages.map((m) =>
  208:       m.hsp ? { ...m, hsp: stripDocumentFromHsp(m.hsp) } : m
  209:     ),
  210:   }
  211: }
  212: 
  213: function saveConversations(convs: Conversation[]): void {
  214:   let trimmed = convs.slice(0, MAX_CONVERSATIONS)
  215:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  216: 
  217:   // Pass 1: Deduplicate redundant HspDocument blobs inside message history (keep lastHsp.document on active/recent chats)
  218:   trimmed = trimmed.map((c, idx) => compactConversationForStorage(c, idx < 5))
  219:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  220: 
  221:   // Pass 2: Progressively prune oldest conversations until storage fits
  222:   while (trimmed.length > 1 && !safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) {
  223:     trimmed = trimmed.slice(0, -1)
  224:   }
  225:   if (trimmed.length === 1) {
  226:     safeLocalStorageSet(CONV_KEY, JSON.stringify([compactConversationForStorage(trimmed[0], false)]))
  227:   }
  228: }
  229: 
  230: export function upsertConversation(conv: Conversation): void {
  231:   const all = loadConversations()
  232:   const idx = all.findIndex((c) => c.id === conv.id)
  233:   if (idx >= 0) all[idx] = conv
  234:   else all.unshift(conv)
  235:   all.sort((a, b) => b.updatedAt - a.updatedAt)
  236:   saveConversations(all)
  237: }
  238: 
  239: export function deleteConversation(id: string): void {
  240:   saveConversations(loadConversations().filter((c) => c.id !== id))
  241: }
  242: 
  243: export function clearAllConversations(): void {
  244:   safeLocalStorageRemove(CONV_KEY)
  245: }
  246: 
  247: export function autoTitle(messages: ChatMessage[]): string {
  248:   const first = messages.find((m) => m.role === 'user')?.content ?? 'New preset'
  249:   return first.length > 42 ? first.slice(0, 42).trimEnd() + '…' : first
  250: }
  251: 
  252: export function relativeTime(ts: number): string {
  253:   const diff = Date.now() - ts
  254:   if (diff < 60_000) return 'just now'
  255:   if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  256:   if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  257:   if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`
  258:   return new Date(ts).toLocaleDateString()
  259: }
```

### `lib/api.ts` (3893 bytes)
```ts
    1: import type { AiProvider, DecodedPresetSummary, HspPresetResult, Message } from './types'
    2: import type { HspDocument } from './server/helix-schema'
    3: import { getAiSettings } from './storage'
    4: 
    5: // [hx-tier2-stage1-api]
    6: export interface ChatFallbackEvent {
    7:   fromProvider: string
    8:   fromModel: string
    9:   toProvider: string
   10:   toModel: string
   11:   reason: string
   12:   statusCode?: number
   13: }
   14: 
   15: export interface ChatResponse {
   16:   message: string
   17:   hsp?: HspPresetResult
   18:   sources?: { title: string; url: string }[]
   19:   activeProvider?: AiProvider
   20:   activeModel?: string
   21:   fallbackUsed?: boolean
   22:   fallbackEvents?: ChatFallbackEvent[]
   23: }
   24: 
   25: const BASE = '/api'
   26: 
   27: export async function sendChat(
   28:   messages: Message[],
   29:   signal?: AbortSignal,
   30:   currentPresetSummary?: DecodedPresetSummary | null,
   31:   currentPresetDocument?: HspDocument | null,
   32:   lockStructure?: boolean
   33: ): Promise<ChatResponse> {
   34:   const aiSettings = getAiSettings()
   35:   const res = await fetch(`${BASE}/chat`, {
   36:     method: 'POST',
   37:     signal,
   38:     headers: {
   39:       'Content-Type': 'application/json',
   40:     },
   41:     body: JSON.stringify({
   42:       messages,
   43:       ...(currentPresetSummary ? { currentPresetSummary } : {}),
   44:       ...(currentPresetDocument ? { currentPresetDocument } : {}),
   45:       ...(typeof lockStructure === 'boolean' ? { lockStructure } : {}),
   46:       targetVersion: aiSettings.targetVersion ?? '1.3.3.1',
   47:       aiConfig: {
   48:         provider: aiSettings.provider,
   49:         model: aiSettings.model,
   50:         apiKey: aiSettings.apiKey,
   51:         tavilyApiKey: aiSettings.tavilyApiKey ?? '',
   52:         localBaseUrl: aiSettings.localBaseUrl ?? 'http://127.0.0.1:1234/v1',
   53:         webSearchMode: aiSettings.webSearchMode ?? 'auto',
   54:         searxngUrl: aiSettings.searxngUrl ?? 'http://127.0.0.1:8080',
   55:       },
   56:     }),
   57:   })
   58: 
   59:   if (!res.ok) {
   60:     let message = `Server error ${res.status}`
   61:     try {
   62:       const body = await res.json()
   63:       if (body?.error && typeof body.error === 'string') message = body.error
   64:     } catch {
   65:       /* ignore parse errors */
   66:     }
   67:     throw new Error(message)
   68:   }
   69: 
   70:   const data = await res.json()
   71:   return {
   72:     message: data.message ?? '',
   73:     hsp: data.hsp,
   74:     sources: data.sources,
   75:     ...(data.activeProvider ? { activeProvider: data.activeProvider } : {}),
   76:     ...(typeof data.activeModel === 'string' ? { activeModel: data.activeModel } : {}),
   77:     ...(data.fallbackUsed === true ? { fallbackUsed: true } : {}),
   78:     ...(Array.isArray(data.fallbackEvents) ? { fallbackEvents: data.fallbackEvents } : {}),
   79:   }
   80: }
   81: 
   82: export async function decodeHspFile(
   83:   file: File
   84: ): Promise<{
   85:   summary: DecodedPresetSummary
   86:   document: HspDocument
   87:   hspString: string
   88:   filename: string
   89: }> {
   90:   const formData = new FormData()
   91:   formData.append('file', file)
   92:   const res = await fetch(`${BASE}/decode`, {
   93:     method: 'POST',
   94:     body: formData,
   95:   })
   96:   let data: Record<string, any> | null = null
   97:   try {
   98:     data = await res.json()
   99:   } catch {
  100:     data = null
  101:   }
  102:   if (!res.ok || !data) {
  103:     throw new Error(
  104:       (typeof data?.error === 'string' && data.error) ||
  105:         `Failed to decode .hsp file (HTTP ${res.status})`
  106:     )
  107:   }
  108:   const hspString = await file.text()
  109:   return {
  110:     summary: data.summary,
  111:     document: data.document,
  112:     hspString,
  113:     filename: file.name.endsWith('.hsp') ? file.name : `${file.name}.hsp`,
  114:   }
  115: }
  116: 
  117: export function downloadHspFile(filename: string, hspString: string): void {
  118:   const baseCleaned = filename
  119:     .trim()
  120:     .replace(/\.hsp$/i, '')
  121:     .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
  122:     .replace(/\s+/g, ' ')
  123:     .slice(0, 80)
  124:   const safeName = `${baseCleaned || 'Helix_Stadium_Preset'}.hsp`
  125:   const blob = new Blob([hspString], { type: 'application/octet-stream' })
  126:   const url = URL.createObjectURL(blob)
  127:   const a = document.createElement('a')
  128:   a.href = url
  129:   a.download = safeName
  130:   document.body.appendChild(a)
  131:   a.click()
  132:   document.body.removeChild(a)
  133:   URL.revokeObjectURL(url)
  134: }
```

### `lib/server/debug-logger.ts` (8874 bytes)
```ts
    1: import fs from 'fs'
    2: import path from 'path'
    3: import type { AiProvider, DecodedPresetSummary, WebSearchMode } from '../types'
    4: import type { HspDocument } from './helix-schema'
    5: 
    6: export interface RecordedToolCall {
    7:   seq: number
    8:   name: string
    9:   input: Record<string, unknown>
   10:   durationMs: number
   11:   ok: boolean
   12:   outputSummary: Record<string, unknown>
   13: }
   14: 
   15: export interface ChatDebugLogPayload {
   16:   provider: AiProvider
   17:   model: string
   18:   requestedProvider?: AiProvider
   19:   requestedModel?: string
   20:   fallbackUsed?: boolean
   21:   fallbackEvents?: Array<Record<string, unknown>>
   22:   targetVersion: string
   23:   lockStructure: boolean
   24:   webSearchMode: WebSearchMode
   25:   localBaseUrl?: string
   26:   searxngUrl?: string
   27:   userPrompt: string
   28:   messageCount: number
   29:   inputPresetSummary?: {
   30:     name: string
   31:     tempo: number
   32:     topology?: string
   33:   } | null
   34:   inputPresetDocument?: HspDocument | null
   35:   toolCalls: RecordedToolCall[]
   36:   outputPreset?: {
   37:     filename: string
   38:     name: string
   39:     tempo: number
   40:     topology?: string
   41:     blockCount: number
   42:   } | null
   43:   assistantMessage?: string
   44:   sourcesCount?: number
   45:   error?: string
   46:   totalDurationMs: number
   47: }
   48: 
   49: export function isDebugLoggingEnabled(): boolean {
   50:   const raw = (process.env.HX_DEBUG_LOGS ?? '1').trim().toLowerCase()
   51:   return raw !== '0' && raw !== 'false' && raw !== 'off' && raw !== 'no'
   52: }
   53: 
   54: function readReleaseVersion(): string {
   55:   try {
   56:     const v = fs.readFileSync(path.join(process.cwd(), 'VERSION.txt'), 'utf8').trim()
   57:     if (v) return v
   58:   } catch {
   59:     // ignore
   60:   }
   61:   return process.env.NEXT_PUBLIC_APP_VERSION || '1.9.6'
   62: }
   63: 
   64: // [hx-final-polish-s1-debug-logger]
   65: const GET_PARAM_META_KEYS = new Set([
   66:   'note',
   67:   'error',
   68:   'budgetNotice',
   69:   'skippedAlreadyFetched',
   70:   'alreadyFetchedModelIds',
   71: ])
   72: 
   73: function redactSecretString(raw: string): string {
   74:   return raw
   75:     .replace(
   76:       /\b((?:GOOGLE_GENERATIVE_AI_API_KEY|GEMINI_API_KEY|ANTHROPIC_API_KEY|OPENAI_API_KEY|TAVILY_API_KEY|API_KEY|SECRET|TOKEN|PASSWORD|AUTHORIZATION)\s*[:=]\s*)([^\s"'`]+)/gi,
   77:       '$1[REDACTED]'
   78:     )
   79:     .replace(/\b(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}\b/gi, '$1[REDACTED]')
   80:     .replace(/\b(sk-(?:proj-|ant-)?[A-Za-z0-9_-]{10,})\b/g, '[REDACTED]')
   81:     .replace(/\b(tvly-[A-Za-z0-9_-]{8,})\b/g, '[REDACTED]')
   82:     .replace(/\b(AIza[0-9A-Za-z_-]{20,})\b/g, '[REDACTED]')
   83: }
   84: 
   85: function redactSecrets(value: unknown): unknown {
   86:   if (typeof value === 'string') {
   87:     return redactSecretString(value)
   88:   }
   89:   if (Array.isArray(value)) {
   90:     return value.map(redactSecrets)
   91:   }
   92:   if (value && typeof value === 'object') {
   93:     const out: Record<string, unknown> = {}
   94:     for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
   95:       if (/apikey|secret|token|authorization|password/i.test(k)) {
   96:         out[k] = '[REDACTED]'
   97:       } else {
   98:         out[k] = redactSecrets(v)
   99:       }
  100:     }
  101:     return out
  102:   }
  103:   return value
  104: }
  105: 
  106: export function summarizeToolOutputForLog(
  107:   toolName: string,
  108:   output: Record<string, unknown>
  109: ): { ok: boolean; summary: Record<string, unknown> } {
  110:   const hasError = typeof output.error === 'string' || output.ok === false
  111:   const ok = !hasError
  112: 
  113:   if (toolName === 'generate_helix_preset' || toolName === 'modify_helix_template') {
  114:     const summaryObj = output.summary as DecodedPresetSummary | undefined
  115:     return {
  116:       ok,
  117:       summary: {
  118:         ok: output.ok ?? ok,
  119:         ...(typeof output.filename === 'string' ? { filename: output.filename } : {}),
  120:         ...(typeof output.name === 'string'
  121:           ? { name: output.name }
  122:           : summaryObj?.name
  123:             ? { name: summaryObj.name }
  124:             : {}),
  125:         ...(typeof output.topology === 'string'
  126:           ? { topology: output.topology }
  127:           : summaryObj?.topology?.shortBadge
  128:             ? { topology: summaryObj.topology.shortBadge }
  129:             : {}),
  130:         ...(Array.isArray(output.warnings) ? { warnings: output.warnings } : {}),
  131:         ...(Array.isArray(output.skippedStructuralEdits)
  132:           ? { skippedStructuralEdits: output.skippedStructuralEdits }
  133:           : {}),
  134:         ...(Array.isArray(output.droppedParams) ? { droppedParams: output.droppedParams } : {}),
  135:         ...(Array.isArray(output.errors) ? { errors: output.errors } : {}),
  136:         ...(typeof output.error === 'string' ? { error: output.error } : {}),
  137:         ...(output.clarificationRequired ? { clarificationRequired: true } : {}),
  138:         ...(output.needsClarification ? { needsClarification: true } : {}),
  139:         ...(output.lockedTopologyBlocked ? { lockedTopologyBlocked: true } : {}),
  140:         ...(typeof output.category === 'string' ? { category: output.category } : {}),
  141:         ...(Array.isArray(output.candidates) ? { candidates: output.candidates } : {}),
  142:         ...(typeof output.instruction === 'string' ? { instruction: output.instruction } : {}),
  143:         ...(typeof output.message === 'string' ? { message: output.message } : {}),
  144:         ...(typeof output.reason === 'string' ? { reason: output.reason } : {}),
  145:       },
  146:     }
  147:   }
  148: 
  149:   if (toolName === 'search_helix_models' || toolName === 'list_helix_models') {
  150:     return {
  151:       ok,
  152:       summary: {
  153:         ...(typeof output.query === 'string' ? { query: output.query } : {}),
  154:         ...(typeof output.category === 'string' ? { category: output.category } : {}),
  155:         ...(typeof output.count === 'number' ? { count: output.count } : {}),
  156:         ...(typeof output.error === 'string' ? { error: output.error } : {}),
  157:       },
  158:     }
  159:   }
  160: 
  161:   if (toolName === 'get_helix_model_params') {
  162:     const modelKeys = Object.keys(output).filter((k) => !GET_PARAM_META_KEYS.has(k))
  163:     return {
  164:       ok,
  165:       summary: {
  166:         requestedCount: modelKeys.length,
  167:         models: modelKeys.slice(0, 12),
  168:       },
  169:     }
  170:   }
  171: 
  172:   if (toolName === 'search_rig_tone') {
  173:     const sources = Array.isArray(output.sources) ? output.sources.length : 0
  174:     const textLen = typeof output.text === 'string' ? output.text.length : 0
  175:     return {
  176:       ok,
  177:       summary: { sourcesCount: sources, textChars: textLen },
  178:     }
  179:   }
  180: 
  181:   return {
  182:     ok,
  183:     summary: redactSecrets(output) as Record<string, unknown>,
  184:   }
  185: }
  186: 
  187: function formatCompactTimestamp(d: Date): string {
  188:   const pad = (n: number) => String(n).padStart(2, '0')
  189:   return (
  190:     `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_` +
  191:     `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  192:   )
  193: }
  194: 
  195: export function writeChatDebugLog(payload: ChatDebugLogPayload): string | null {
  196:   if (!isDebugLoggingEnabled()) return null
  197:   try {
  198:     const now = new Date()
  199:     const ts = formatCompactTimestamp(now)
  200:     const runId = `${ts}_${Math.random().toString(36).slice(2, 8)}`
  201:     const chatDir = path.join(process.cwd(), 'logs', 'chat')
  202:     const runsDir = path.join(chatDir, 'runs')
  203:     fs.mkdirSync(runsDir, { recursive: true })
  204: 
  205:     const record = {
  206:       version: readReleaseVersion(),
  207:       runId,
  208:       timestamp: now.toISOString(),
  209:       ...(redactSecrets(payload) as Record<string, unknown>),
  210:     }
  211: 
  212:     const serialized = JSON.stringify(record, null, 2) + '\n'
  213:     const runFile = path.join(runsDir, `chat_${runId}.json`)
  214:     const latestFile = path.join(chatDir, 'chat_latest.json')
  215:     fs.writeFileSync(runFile, serialized, 'utf8')
  216:     fs.writeFileSync(latestFile, serialized, 'utf8')
  217:     return runFile
  218:   } catch {
  219:     return null
  220:   }
  221: }
  222: 
  223: export interface ReplayDebugLogPayload {
  224:   source: string
  225:   runId: string
  226:   selfTest: boolean
  227:   provider: string
  228:   model: string
  229:   lockStructure: boolean
  230:   targetVersion: string
  231:   userPrompt?: string | null
  232:   presetName?: string | null
  233:   wroteHspPath?: string | null
  234:   wroteHspBytes?: number | null
  235:   mutationCallsReplayed: number
  236:   allPassed: boolean
  237:   finalTopology: string | null
  238:   replayTimeMs: number
  239:   steps: Array<Record<string, unknown>>
  240:   [key: string]: unknown
  241: }
  242: 
  243: export function writeReplayDebugLog(
  244:   payload: ReplayDebugLogPayload,
  245:   opts?: { replayDir?: string }
  246: ): { replayId: string; runFile: string; latestFile: string } | null {
  247:   if (!isDebugLoggingEnabled()) return null
  248:   try {
  249:     const now = new Date()
  250:     const ts = formatCompactTimestamp(now)
  251:     const replayId = `${ts}_${Math.random().toString(36).slice(2, 8)}`
  252:     const replayDir = opts?.replayDir ?? path.join(process.cwd(), 'logs', 'replay')
  253:     const runsDir = path.join(replayDir, 'runs')
  254:     fs.mkdirSync(runsDir, { recursive: true })
  255: 
  256:     const record = {
  257:       version: readReleaseVersion(),
  258:       replayId,
  259:       timestamp: now.toISOString(),
  260:       ...(redactSecrets(payload) as Record<string, unknown>),
  261:     }
  262: 
  263:     const serialized = JSON.stringify(record, null, 2) + '\n'
  264:     const runFile = path.join(runsDir, `replay_${replayId}.json`)
  265:     const latestFile = path.join(replayDir, 'replay_latest.json')
  266:     fs.writeFileSync(runFile, serialized, 'utf8')
  267:     fs.writeFileSync(latestFile, serialized, 'utf8')
  268:     return { replayId, runFile, latestFile }
  269:   } catch {
  270:     return null
  271:   }
  272: }
```

### `app/components/SettingsModal.tsx` (16642 bytes)
```ts
    1: 'use client'
    2: 
    3: import { useEffect, useState } from 'react'
    4: import type { AiProvider, AiSettings, WebSearchMode } from '@/lib/types'
    5: import { saveAiSettings } from '@/lib/storage'
    6: 
    7: interface SettingsModalProps {
    8:   initialSettings: AiSettings
    9:   onClose: () => void
   10:   onSaved: (settings: AiSettings) => void
   11: }
   12: 
   13: export const PROVIDER_MODELS: Record<AiProvider, { label: string; models: string[] }> = {
   14:   gemini: {
   15:     label: 'Google Gemini',
   16:     models: ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.5-pro', 'gemini-3.1-flash-lite'],
   17:   },
   18:   anthropic: {
   19:     label: 'Anthropic Claude',
   20:     models: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
   21:   },
   22:   openai: {
   23:     label: 'OpenAI',
   24:     models: ['gpt-5-mini', 'gpt-4.1'],
   25:   },
   26:   local: {
   27:     label: 'Local LLM (Ollama / LM Studio)',
   28:     models: ['qwen3.5', 'qwen2.5-coder-14b-instruct-mlx', 'qwen2.5:14b', 'llama3.1:8b'],
   29:   },
   30: }
   31: 
   32: const WEB_SEARCH_MODES: { id: WebSearchMode; label: string }[] = [
   33:   { id: 'auto', label: 'Auto (Tavily if key set, else DuckDuckGo)' },
   34:   { id: 'tavily', label: 'Tavily API' },
   35:   { id: 'duckduckgo', label: 'DuckDuckGo (Free, no key)' },
   36:   { id: 'searxng', label: 'Local SearXNG' },
   37:   { id: 'off', label: 'Off' },
   38: ]
   39: 
   40: export default function SettingsModal({
   41:   initialSettings,
   42:   onClose,
   43:   onSaved,
   44: }: SettingsModalProps) {
   45:   const [provider, setProvider] = useState<AiProvider>(initialSettings.provider)
   46:   const [model, setModel] = useState<string>(initialSettings.model)
   47:   const [customModel, setCustomModel] = useState<string>(() => {
   48:     const presets = PROVIDER_MODELS[initialSettings.provider].models
   49:     return presets.includes(initialSettings.model) ? '' : initialSettings.model
   50:   })
   51:   const [apiKey, setApiKey] = useState<string>(initialSettings.apiKey)
   52:   const [localBaseUrl, setLocalBaseUrl] = useState<string>(
   53:     initialSettings.localBaseUrl || 'http://127.0.0.1:1234/v1'
   54:   )
   55:   const [detectedModels, setDetectedModels] = useState<string[]>([])
   56:   const [detectStatus, setDetectStatus] = useState<{
   57:     state: 'idle' | 'loading' | 'ok' | 'error'
   58:     message?: string
   59:   }>({ state: 'idle' })
   60: 
   61:   const [webSearchMode, setWebSearchMode] = useState<WebSearchMode>(
   62:     initialSettings.webSearchMode ?? 'auto'
   63:   )
   64:   const [tavilyApiKey, setTavilyApiKey] = useState<string>(
   65:     initialSettings.tavilyApiKey ?? ''
   66:   )
   67:   const [searxngUrl, setSearxngUrl] = useState<string>(
   68:     initialSettings.searxngUrl || 'http://127.0.0.1:8080'
   69:   )
   70: 
   71:   const [showKey, setShowKey] = useState(false)
   72:   const [showTavily, setShowTavily] = useState(false)
   73:   const [targetVersion, setTargetVersion] = useState<string>(
   74:     initialSettings.targetVersion || '1.3.3.1'
   75:   )
   76:   const [catalogMeta, setCatalogMeta] = useState<{
   77:     availableVersions: string[]
   78:     countsByVersion: Record<string, number>
   79:   }>({
   80:     availableVersions: ['1.3.3.1', '1.4.0'],
   81:     countsByVersion: {},
   82:   })
   83: 
   84:   // [hx-tier2-stage2-settings]
   85:   useEffect(() => {
   86:     const onKeyDown = (ev: KeyboardEvent) => {
   87:       if (ev.key === 'Escape') onClose()
   88:     }
   89:     window.addEventListener('keydown', onKeyDown)
   90:     return () => window.removeEventListener('keydown', onKeyDown)
   91:   }, [onClose])
   92: 
   93:   useEffect(() => {
   94:     fetch('/api/catalog-meta')
   95:       .then((r) => r.json())
   96:       .then((d) => {
   97:         if (Array.isArray(d?.availableVersions) && d.availableVersions.length > 0) {
   98:           setCatalogMeta({
   99:             availableVersions: d.availableVersions,
  100:             countsByVersion: d.countsByVersion ?? {},
  101:           })
  102:         }
  103:       })
  104:       .catch(() => {})
  105:   }, [])
  106: 
  107:   const handleProviderChange = (next: AiProvider) => {
  108:     setProvider(next)
  109:     setModel(PROVIDER_MODELS[next].models[0])
  110:     setCustomModel('')
  111:     setDetectStatus({ state: 'idle' })
  112:   }
  113: 
  114:   const handleDetectModels = async () => {
  115:     setDetectStatus({ state: 'loading', message: 'Connecting…' })
  116:     try {
  117:       const res = await fetch('/api/local-models', {
  118:         method: 'POST',
  119:         headers: { 'Content-Type': 'application/json' },
  120:         body: JSON.stringify({ baseUrl: localBaseUrl }),
  121:       })
  122:       const data = (await res.json()) as { ok: boolean; models?: string[]; error?: string }
  123:       if (!data.ok || !data.models) {
  124:         setDetectStatus({
  125:           state: 'error',
  126:           message: data.error ?? 'Could not reach local server',
  127:         })
  128:         return
  129:       }
  130:       setDetectedModels(data.models)
  131:       if (data.models.length > 0) {
  132:         setModel(data.models[0])
  133:         setCustomModel('')
  134:       }
  135:       setDetectStatus({
  136:         state: 'ok',
  137:         message: `Connected (${data.models.length} model${data.models.length === 1 ? '' : 's'})`,
  138:       })
  139:     } catch {
  140:       setDetectStatus({ state: 'error', message: 'Failed to detect local models' })
  141:     }
  142:   }
  143: 
  144:   const handleSave = (e: React.FormEvent) => {
  145:     e.preventDefault()
  146:     const resolvedModel = customModel.trim() || model
  147:     const next: AiSettings = {
  148:       provider,
  149:       model: resolvedModel,
  150:       apiKey: apiKey.trim(),
  151:       tavilyApiKey: tavilyApiKey.trim(),
  152:       localBaseUrl: localBaseUrl.trim() || 'http://127.0.0.1:1234/v1',
  153:       webSearchMode,
  154:       searxngUrl: searxngUrl.trim() || 'http://127.0.0.1:8080',
  155:       targetVersion,
  156:     }
  157:     saveAiSettings(next)
  158:     onSaved(next)
  159:     onClose()
  160:   }
  161: 
  162:   const presetModels =
  163:     provider === 'local' && detectedModels.length > 0
  164:       ? detectedModels
  165:       : PROVIDER_MODELS[provider].models
  166: 
  167:   return (
  168:     <div
  169:       className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
  170:       onClick={onClose}
  171:     >
  172:       <form
  173:         onSubmit={handleSave}
  174:         onClick={(e) => e.stopPropagation()}
  175:         className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-surface-1 p-5 shadow-2xl space-y-4"
  176:       >
  177:         <div className="flex items-center justify-between">
  178:           <div>
  179:             <h2 className="text-sm font-semibold text-fg">AI Provider &amp; Settings</h2>
  180:             <p className="text-[11px] text-fg-3 mt-0.5">
  181:               Cloud BYOK or Local LLM (stored in this browser).
  182:             </p>
  183:           </div>
  184:           <button
  185:             type="button"
  186:             onClick={onClose}
  187:             className="rounded-lg px-2 py-1 text-xs text-fg-3 hover:text-fg"
  188:           >
  189:             ✕
  190:           </button>
  191:         </div>
  192: 
  193:         {/* Provider */}
  194:         <div className="space-y-1.5">
  195:           <label className="block text-xs font-medium text-fg-2">AI Provider</label>
  196:           <div className="grid grid-cols-4 gap-1.5">
  197:             {(Object.keys(PROVIDER_MODELS) as AiProvider[]).map((p) => (
  198:               <button
  199:                 key={p}
  200:                 type="button"
  201:                 onClick={() => handleProviderChange(p)}
  202:                 className={`rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
  203:                   provider === p
  204:                     ? 'border-accent bg-accent/15 text-fg'
  205:                     : 'border-white/10 bg-surface-2 text-fg-3 hover:text-fg'
  206:                 }`}
  207:               >
  208:                 {p === 'local' ? 'Local' : PROVIDER_MODELS[p].label.split(' ')[0]}
  209:               </button>
  210:             ))}
  211:           </div>
  212:         </div>
  213: 
  214:         {/* Local Server URL + Detect */}
  215:         {provider === 'local' && (
  216:           <div className="space-y-2 rounded-xl border border-white/10 bg-surface-2/60 p-3">
  217:             <div className="flex items-center justify-between">
  218:               <label className="text-xs font-medium text-fg-2">Local Server URL</label>
  219:               <div className="flex items-center gap-1.5">
  220:                 <button
  221:                   type="button"
  222:                   onClick={() => setLocalBaseUrl('http://127.0.0.1:11434/v1')}
  223:                   className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
  224:                 >
  225:                   Ollama
  226:                 </button>
  227:                 <button
  228:                   type="button"
  229:                   onClick={() => setLocalBaseUrl('http://127.0.0.1:1234/v1')}
  230:                   className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
  231:                 >
  232:                   LM Studio
  233:                 </button>
  234:               </div>
  235:             </div>
  236:             <div className="flex items-center gap-1.5">
  237:               <input
  238:                 type="text"
  239:                 value={localBaseUrl}
  240:                 onChange={(e) => setLocalBaseUrl(e.target.value)}
  241:                 placeholder="http://127.0.0.1:11434/v1"
  242:                 className="flex-1 rounded-xl border border-white/10 bg-surface-1 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  243:               />
  244:               <button
  245:                 type="button"
  246:                 onClick={handleDetectModels}
  247:                 disabled={detectStatus.state === 'loading'}
  248:                 className="rounded-xl bg-accent px-3 py-2 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
  249:               >
  250:                 {detectStatus.state === 'loading' ? '…' : 'Detect'}
  251:               </button>
  252:             </div>
  253:             {detectStatus.state !== 'idle' && (
  254:               <div
  255:                 className={`text-[11px] ${
  256:                   detectStatus.state === 'ok'
  257:                     ? 'text-emerald-400'
  258:                     : detectStatus.state === 'error'
  259:                       ? 'text-red-400'
  260:                       : 'text-fg-3'
  261:                 }`}
  262:               >
  263:                 {detectStatus.message}
  264:               </div>
  265:             )}
  266:           </div>
  267:         )}
  268: 
  269:         {/* Preset Model */}
  270:         <div className="space-y-1.5">
  271:           <label className="block text-xs font-medium text-fg-2">Model</label>
  272:           <select
  273:             value={presetModels.includes(model) ? model : presetModels[0]}
  274:             onChange={(e) => {
  275:               setModel(e.target.value)
  276:               setCustomModel('')
  277:             }}
  278:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  279:           >
  280:             {presetModels.map((m) => (
  281:               <option key={m} value={m}>
  282:                 {m}
  283:               </option>
  284:             ))}
  285:           </select>
  286:         </div>
  287: 
  288:         {/* Custom Model ID */}
  289:         <div className="space-y-1.5">
  290:           <label className="block text-xs font-medium text-fg-2">
  291:             Custom Model ID <span className="text-fg-4">(optional override)</span>
  292:           </label>
  293:           <input
  294:             type="text"
  295:             value={customModel}
  296:             onChange={(e) => setCustomModel(e.target.value)}
  297:             placeholder={
  298:               provider === 'local'
  299:                 ? 'e.g. qwen3.5, qwen2.5-coder-14b-instruct-mlx, or llama3.1:8b'
  300:                 : 'e.g. gemini-3.5-pro or claude-opus-4-6'
  301:             }
  302:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  303:           />
  304:         </div>
  305: 
  306:         {/* Personal API Key */}
  307:         <div className="space-y-1.5">
  308:           <div className="flex items-center justify-between">
  309:             <label className="block text-xs font-medium text-fg-2">
  310:               {provider === 'local' ? 'API Key (optional for local)' : 'Personal API Key'}
  311:             </label>
  312:             {apiKey && (
  313:               <button
  314:                 type="button"
  315:                 onClick={() => setApiKey('')}
  316:                 className="text-[11px] text-fg-4 hover:text-red-400"
  317:               >
  318:                 Clear
  319:               </button>
  320:             )}
  321:           </div>
  322:           <div className="flex items-center gap-1.5">
  323:             <input
  324:               type={showKey ? 'text' : 'password'}
  325:               value={apiKey}
  326:               onChange={(e) => setApiKey(e.target.value)}
  327:               placeholder={
  328:                 provider === 'local'
  329:                   ? 'Optional (leave blank for Ollama / LM Studio)'
  330:                   : 'Leave blank to use .env.local fallback'
  331:               }
  332:               className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  333:             />
  334:             <button
  335:               type="button"
  336:               onClick={() => setShowKey((v) => !v)}
  337:               className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
  338:             >
  339:               {showKey ? 'Hide' : 'Show'}
  340:             </button>
  341:           </div>
  342:         </div>
  343: 
  344:         {/* Web Search (for Rig Research) */}
  345:         <div className="space-y-2 pt-2 border-t border-white/10">
  346:           <label className="block text-xs font-medium text-fg-2">
  347:             Web Search <span className="text-fg-4">(for Rig Research)</span>
  348:           </label>
  349:           <select
  350:             value={webSearchMode}
  351:             onChange={(e) => setWebSearchMode(e.target.value as WebSearchMode)}
  352:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  353:           >
  354:             {WEB_SEARCH_MODES.map((m) => (
  355:               <option key={m.id} value={m.id}>
  356:                 {m.label}
  357:               </option>
  358:             ))}
  359:           </select>
  360: 
  361:           {(webSearchMode === 'auto' || webSearchMode === 'tavily') && (
  362:             <div className="flex items-center gap-1.5">
  363:               <input
  364:                 type={showTavily ? 'text' : 'password'}
  365:                 value={tavilyApiKey}
  366:                 onChange={(e) => setTavilyApiKey(e.target.value)}
  367:                 placeholder="Tavily API Key (tvly-... optional)"
  368:                 className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  369:               />
  370:               <button
  371:                 type="button"
  372:                 onClick={() => setShowTavily((v) => !v)}
  373:                 className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
  374:               >
  375:                 {showTavily ? 'Hide' : 'Show'}
  376:               </button>
  377:               {tavilyApiKey && (
  378:                 <button
  379:                   type="button"
  380:                   onClick={() => setTavilyApiKey('')}
  381:                   className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-4 hover:text-red-400"
  382:                 >
  383:                   Clear
  384:                 </button>
  385:               )}
  386:             </div>
  387:           )}
  388: 
  389:           {webSearchMode === 'searxng' && (
  390:             <input
  391:               type="text"
  392:               value={searxngUrl}
  393:               onChange={(e) => setSearxngUrl(e.target.value)}
  394:               placeholder="http://127.0.0.1:8080"
  395:               className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  396:             />
  397:           )}
  398:         </div>
  399: 
  400:         {/* Helix Stadium Native Version */}
  401:         <div className="space-y-1.5 pt-2 border-t border-white/10">
  402:           <label className="block text-xs font-medium text-fg-2">
  403:             Helix Stadium Native Version
  404:           </label>
  405:           <select
  406:             value={targetVersion}
  407:             onChange={(e) => setTargetVersion(e.target.value)}
  408:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  409:           >
  410:             {catalogMeta.availableVersions.map((ver) => {
  411:               const count = catalogMeta.countsByVersion[ver]
  412:               return (
  413:                 <option key={ver} value={ver}>
  414:                   v{ver}
  415:                   {typeof count === 'number' ? ` (${count} models)` : ''}
  416:                 </option>
  417:               )
  418:             })}
  419:           </select>
  420:           <p className="text-[10px] text-fg-4">
  421:             Selecting 1.3.3.1 restricts amps and FX to models compatible with v1.3.3.1; selecting 1.4.0 unlocks newer v1.4 models.
  422:           </p>
  423:         </div>
  424: 
  425:         <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
  426:           <button
  427:             type="button"
  428:             onClick={onClose}
  429:             className="rounded-xl border border-white/10 px-3.5 py-2 text-xs text-fg-2 hover:text-fg"
  430:           >
  431:             Cancel
  432:           </button>
  433:           <button
  434:             type="submit"
  435:             className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
  436:           >
  437:             Save
  438:           </button>
  439:         </div>
  440:       </form>
  441:     </div>
  442:   )
  443: }
```

### `scripts/run-rock-suite.mjs` (13256 bytes)
```ts
    1: #!/usr/bin/env node
    2: /**
    3:  * HX_patch_gen Automated 11-Case Preset Creation & Validation Suite
    4:  * Replaces the legacy 5-preset rock suite with:
    5:  *   Case  1: Multi-path Split & Merge routing preset
    6:  *   Case  2: Santana — Black Magic Woman solo
    7:  *   Case  3: Peter Green / Fleetwood Mac — Black Magic Woman 1st solo (0:59–1:20) [Out-of-Phase audit]
    8:  *   Case  4: Peter Green / Fleetwood Mac — Black Magic Woman 2nd solo (1:22–1:43) [Out-of-Phase audit]
    9:  *   Case  5: Steve Vai — For the Love of God
   10:  *   Case  6: Eric Clapton (Cream) — Woman Tone
   11:  *   Case  7: Yngwie Malmsteen — Far Beyond the Sun
   12:  *   Case  8: Los Lobos — Canción del Mariachi
   13:  *   Case  9: EBow effect emulation
   14:  *   Case 10: Natural feedback simulation
   15:  *   Case 11: Slash — Welcome to the Jungle
   16:  */
   17: 
   18: import fs from "node:fs";
   19: import path from "node:path";
   20: 
   21: const args = process.argv.slice(2);
   22: function getArg(flag, fallback = "") {
   23:   const idx = args.indexOf(flag);
   24:   if (idx >= 0 && idx + 1 < args.length) return args[idx + 1];
   25:   return fallback;
   26: }
   27: 
   28: // [hx-final-polish-s1-rock-suite]
   29: const APP_URL = (getArg("--url", process.env.HX_APP_URL || "http://localhost:3000")).replace(/\/$/, "");
   30: const PROVIDER = getArg("--provider", process.env.HX_PROVIDER || "local");
   31: const MODEL = getArg("--model", process.env.HX_MODEL || "");
   32: const LM_URL =
   33:   getArg("--lm-url", "") ||
   34:   getArg("--base-url", "") ||
   35:   process.env.HX_LM_URL ||
   36:   "http://127.0.0.1:1234/v1";
   37: const WEB_MODE = getArg("--web", process.env.HX_WEB_MODE || "auto");
   38: const TARGET_VERSION = getArg("--version", process.env.HX_TARGET_VERSION || "1.4.0");
   39: const CASES_FILTER =
   40:   getArg("--cases", "") ||
   41:   getArg("--case", "") ||
   42:   process.env.HX_CASES ||
   43:   "";
   44: const rawTimeoutMs = Number(getArg("--timeout-ms", process.env.HX_TIMEOUT_MS || "600000"));
   45: const TIMEOUT_MS = Number.isFinite(rawTimeoutMs) && rawTimeoutMs >= 5000 ? rawTimeoutMs : 600000;
   46: 
   47: const TEST_CASES = [
   48:   {
   49:     num: 1,
   50:     id: "routing_split_merge",
   51:     title: "Multi-Path Signal Routing (Splits & Merge)",
   52:     prompt:
   53:       "Create a guitar preset involving multiple signal paths with a Split Y and Merge block: run an overdrive and main amp+cab on Path A, a parallel ambient stereo delay and lush reverb on Path B (100% wet), and merge them cleanly back together.",
   54:     expectSplitMerge: true,
   55:     auditOutOfPhase: false,
   56:   },
   57:   {
   58:     num: 2,
   59:     id: "santana_bmw_solo",
   60:     title: "Santana — Black Magic Woman Solo",
   61:     prompt: "Create a tone similar to Black Magic Woman solo by Santana.",
   62:     expectSplitMerge: false,
   63:     auditOutOfPhase: false,
   64:   },
   65:   {
   66:     num: 3,
   67:     id: "peter_green_bmw_solo1",
   68:     title: "Peter Green / Fleetwood Mac — Black Magic Woman 1st Solo (0:59–1:20)",
   69:     prompt:
   70:       "Create a tone similar to Black Magic Woman 1st solo by Peter Green / Fleetwood Mac (0:59 to 1:20).",
   71:     expectSplitMerge: false,
   72:     auditOutOfPhase: true,
   73:   },
   74:   {
   75:     num: 4,
   76:     id: "peter_green_bmw_solo2",
   77:     title: "Peter Green / Fleetwood Mac — Black Magic Woman 2nd Solo (1:22–1:43)",
   78:     prompt:
   79:       "Create a tone similar to Black Magic Woman 2nd solo by Peter Green / Fleetwood Mac (1:22 to 1:43).",
   80:     expectSplitMerge: false,
   81:     auditOutOfPhase: true,
   82:   },
   83:   {
   84:     num: 5,
   85:     id: "steve_vai_ftlog",
   86:     title: "Steve Vai — For the Love of God",
   87:     prompt: "Create a tone similar to For the Love of God by Steve Vai.",
   88:     expectSplitMerge: false,
   89:     auditOutOfPhase: false,
   90:   },
   91:   {
   92:     num: 6,
   93:     id: "clapton_cream_woman_tone",
   94:     title: "Eric Clapton (Cream) — Woman Tone",
   95:     prompt: "Create a tone similar to the Woman Tone that Eric Clapton used on Cream.",
   96:     expectSplitMerge: false,
   97:     auditOutOfPhase: false,
   98:   },
   99:   {
  100:     num: 7,
  101:     id: "malmsteen_far_beyond_the_sun",
  102:     title: "Yngwie Malmsteen — Far Beyond the Sun",
  103:     prompt: "Create a tone similar to Far Beyond the Sun by Malmsteen.",
  104:     expectSplitMerge: false,
  105:     auditOutOfPhase: false,
  106:   },
  107:   {
  108:     num: 8,
  109:     id: "los_lobos_cancion_del_mariachi",
  110:     title: "Los Lobos — Canción del Mariachi",
  111:     prompt: "Create a tone similar to Canción del Mariachi by Los Lobos.",
  112:     expectSplitMerge: false,
  113:     auditOutOfPhase: false,
  114:   },
  115:   {
  116:     num: 9,
  117:     id: "ebow_emulation",
  118:     title: "EBow Effect Emulation",
  119:     prompt: "Create a tone that emulates an EBow effect.",
  120:     expectSplitMerge: false,
  121:     auditOutOfPhase: false,
  122:   },
  123:   {
  124:     num: 10,
  125:     id: "natural_feedback_simulation",
  126:     title: "Natural Feedback Simulation",
  127:     prompt: "Create a tone that simulates natural feedback.",
  128:     expectSplitMerge: false,
  129:     auditOutOfPhase: false,
  130:   },
  131:   {
  132:     num: 11,
  133:     id: "slash_welcome_to_the_jungle",
  134:     title: "Slash — Welcome to the Jungle",
  135:     prompt: "Create a tone similar to Slash tone in Welcome to the Jungle.",
  136:     expectSplitMerge: false,
  137:     auditOutOfPhase: false,
  138:   },
  139: ];
  140: 
  141: function selectCases(filterStr) {
  142:   if (!filterStr.trim()) return TEST_CASES;
  143:   const wanted = new Set(
  144:     filterStr
  145:       .split(",")
  146:       .map((s) => s.trim())
  147:       .filter(Boolean)
  148:   );
  149:   return TEST_CASES.filter(
  150:     (c) => wanted.has(String(c.num)) || wanted.has(c.id)
  151:   );
  152: }
  153: 
  154: function extractHsp(resJson) {
  155:   const cand =
  156:     resJson?.hsp ||
  157:     resJson?.generatedHsp ||
  158:     resJson?.preset ||
  159:     resJson?.outputPreset;
  160:   if (!cand) return { raw: null, doc: null };
  161:   if (typeof cand === "string" && cand.includes("{")) {
  162:     const raw = cand.startsWith("rpshnosj") ? cand : "rpshnosj" + cand.slice(cand.indexOf("{"));
  163:     try {
  164:       return { raw, doc: JSON.parse(raw.slice(raw.indexOf("{"))) };
  165:     } catch {
  166:       return { raw, doc: null };
  167:     }
  168:   }
  169:   if (typeof cand === "object") {
  170:     let raw = null;
  171:     for (const k of ["hspString", "content", "hsp", "raw", "hspContent", "serialized"]) {
  172:       if (typeof cand[k] === "string" && cand[k].includes("{")) {
  173:         raw = cand[k].startsWith("rpshnosj") ? cand[k] : "rpshnosj" + cand[k].slice(cand[k].indexOf("{"));
  174:         break;
  175:       }
  176:     }
  177:     const doc =
  178:       cand.document && typeof cand.document === "object"
  179:         ? cand.document
  180:         : cand.preset && cand.meta
  181:           ? cand
  182:           : raw
  183:             ? (() => {
  184:                 try {
  185:                   return JSON.parse(raw.slice(raw.indexOf("{")));
  186:                 } catch {
  187:                   return null;
  188:                 }
  189:               })()
  190:             : null;
  191:     if (doc && !raw) raw = "rpshnosj" + JSON.stringify(doc, null, 2);
  192:     return { raw, doc };
  193:   }
  194:   return { raw: null, doc: null };
  195: }
  196: 
  197: function inspectPreset(doc, replyText, tc) {
  198:   const flows = doc?.preset?.flow;
  199:   if (!Array.isArray(flows) || flows.length === 0) {
  200:     return { ok: false, reason: "Missing or empty preset.flow[]" };
  201:   }
  202:   const blocks = [];
  203:   let hasSplit = false;
  204:   let hasMerge = false;
  205:   let hasPhaseOrNotch = false;
  206: 
  207:   for (const fl of flows) {
  208:     if (!fl || typeof fl !== "object") continue;
  209:     for (const blk of Object.values(fl)) {
  210:       if (!blk || typeof blk !== "object") continue;
  211:       if (blk.type === "split") hasSplit = true;
  212:       if (blk.type === "merge" || blk.type === "join") hasMerge = true;
  213:       if (blk.type !== "input" && blk.type !== "output") {
  214:         const models = Array.isArray(blk.slot) ? blk.slot.map((s) => s?.model || "").join("+") : "";
  215:         blocks.push(`${blk.type}:${models}`);
  216:         const blob = JSON.stringify(blk).toLowerCase();
  217:         if (
  218:           blob.includes("polarity") ||
  219:           blob.includes("phase") ||
  220:           blob.includes("invert") ||
  221:           blob.includes("parametric") ||
  222:           blob.includes("notch") ||
  223:           blob.includes("10band")
  224:         ) {
  225:           hasPhaseOrNotch = true;
  226:         }
  227:       }
  228:     }
  229:   }
  230: 
  231:   if (blocks.length === 0) {
  232:     return { ok: false, reason: "Preset contains zero processing blocks" };
  233:   }
  234:   if (tc.expectSplitMerge && !(hasSplit && hasMerge)) {
  235:     return {
  236:       ok: false,
  237:       reason: `Expected Split & Merge routing (hasSplit=${hasSplit}, hasMerge=${hasMerge})`,
  238:     };
  239:   }
  240: 
  241:   let oopNote = "";
  242:   if (tc.auditOutOfPhase) {
  243:     const mentionedOop = /out[\s-]of[\s-]phase|flipped magnet|polarity|phase[\s-]cancel|hollow|nasal/i.test(
  244:       replyText || ""
  245:     );
  246:     oopNote = `outOfPhaseMentioned=${mentionedOop}, phaseOrEqBlock=${hasPhaseOrNotch}`;
  247:   }
  248: 
  249:   return {
  250:     ok: true,
  251:     flowCount: flows.length,
  252:     blockCount: blocks.length,
  253:     hasSplit,
  254:     hasMerge,
  255:     oopNote,
  256:     presetName: doc?.meta?.name || "(unnamed)",
  257:   };
  258: }
  259: 
  260: async function resolveModel() {
  261:   if (MODEL) return MODEL;
  262:   if (PROVIDER === "anthropic") return "claude-sonnet-4-6";
  263:   if (PROVIDER === "openai") return "gpt-5-mini";
  264:   if (PROVIDER !== "local") return "gemini-3.5-flash-lite";
  265:   try {
  266:     const r = await fetch(`${LM_URL.replace(/\/$/, "")}/models`, {
  267:       signal: AbortSignal.timeout(3000),
  268:     });
  269:     if (r.ok) {
  270:       const j = await r.json();
  271:       const ids = (j?.data || [])
  272:         .filter((m) => String(m?.type || "").toLowerCase() !== "embedding")
  273:         .map((m) => m?.id)
  274:         .filter((id) => id && !/embed|nomic|phonon/i.test(id));
  275:       if (ids.length > 0) return ids[0];
  276:     }
  277:   } catch {}
  278:   return "qwen3.5";
  279: }
  280: 
  281: async function main() {
  282:   const selected = selectCases(CASES_FILTER);
  283:   if (selected.length === 0) {
  284:     console.error(`[ERROR] No test cases matched --cases "${CASES_FILTER}"`);
  285:     process.exit(1);
  286:   }
  287: 
  288:   const activeModel = await resolveModel();
  289:   console.log("============================================================");
  290:   console.log(`  HX Patch Gen 11-Case Automated Suite (${selected.length}/${TEST_CASES.length} selected)`);
  291:   console.log(`  App: ${APP_URL} | Provider: ${PROVIDER} | Model: ${activeModel} | Web: ${WEB_MODE}`);
  292:   console.log("============================================================");
  293: 
  294:   const results = [];
  295:   let passed = 0;
  296: 
  297:   for (const tc of selected) {
  298:     const t0 = Date.now();
  299:     console.log(`\n[CASE ${tc.num}/${TEST_CASES.length}] ${tc.title}`);
  300:     console.log(`  Prompt: ${tc.prompt}`);
  301: 
  302:     const payload = {
  303:       provider: PROVIDER,
  304:       model: activeModel,
  305:       localBaseUrl: LM_URL,
  306:       targetVersion: TARGET_VERSION,
  307:       lockStructure: false,
  308:       webSearchMode: WEB_MODE,
  309:       aiConfig: {
  310:         provider: PROVIDER,
  311:         model: activeModel,
  312:         apiKey: PROVIDER === "local" ? "local-llm" : "",
  313:         localBaseUrl: LM_URL,
  314:         webSearchMode: WEB_MODE,
  315:       },
  316:       messages: [{ role: "user", content: tc.prompt }],
  317:     };
  318: 
  319:     const controller = new AbortController();
  320:     const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  321: 
  322:     try {
  323:       const resp = await fetch(`${APP_URL}/api/chat`, {
  324:         method: "POST",
  325:         headers: { "Content-Type": "application/json", Accept: "application/json" },
  326:         body: JSON.stringify(payload),
  327:         signal: controller.signal,
  328:       });
  329:       clearTimeout(timer);
  330: 
  331:       const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  332:       if (!resp.ok) {
  333:         const errText = await resp.text();
  334:         console.error(`  [FAIL] Case ${tc.num} HTTP ${resp.status} (${elapsedSec}s): ${errText.slice(0, 300)}`);
  335:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: `HTTP ${resp.status}` });
  336:         continue;
  337:       }
  338: 
  339:       const resJson = await resp.json();
  340:       const replyText = resJson?.message || resJson?.reply || resJson?.assistantMessage || "";
  341:       const { raw, doc } = extractHsp(resJson);
  342:       if (!raw || !doc) {
  343:         console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): No valid .hsp returned in response.`);
  344:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: "No .hsp returned" });
  345:         continue;
  346:       }
  347: 
  348:       const outFile = path.join("/tmp", `rock_suite_case_${tc.num}_${tc.id}.hsp`);
  349:       fs.writeFileSync(outFile, raw, "utf8");
  350: 
  351:       const check = inspectPreset(doc, replyText, tc);
  352:       if (!check.ok) {
  353:         console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): ${check.reason}`);
  354:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: check.reason, file: outFile });
  355:         continue;
  356:       }
  357: 
  358:       passed++;
  359:       console.log(
  360:         `  [PASS] Case ${tc.num} (${elapsedSec}s) -> "${check.presetName}" | flows=${check.flowCount} blocks=${check.blockCount} | saved=${outFile}`
  361:       );
  362:       if (check.oopNote) {
  363:         console.log(`  [OUT-OF-PHASE AUDIT] Case ${tc.num}: ${check.oopNote}`);
  364:       }
  365:       results.push({ case: tc.num, id: tc.id, ok: true, elapsedSec, ...check, file: outFile });
  366:     } catch (err) {
  367:       clearTimeout(timer);
  368:       const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  369:       console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): ${err?.message || err}`);
  370:       results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: String(err?.message || err) });
  371:     }
  372:   }
  373: 
  374:   const summaryPath = "/tmp/rock_suite_summary.json";
  375:   fs.writeFileSync(summaryPath, JSON.stringify({ total: selected.length, passed, results }, null, 2), "utf8");
  376:   console.log("\n============================================================");
  377:   console.log(`  SUITE SUMMARY: ${passed}/${selected.length} PASSED | Report: ${summaryPath}`);
  378:   console.log("============================================================");
  379:   process.exit(passed === selected.length ? 0 : 1);
  380: }
  381: 
  382: main();
```

### `lib/server/ai-tools.ts` Slices (total 12679 lines)

`[lib/server/ai-tools.ts lines 1..105]`
```ts
    1: import {
    2:   FunctionCallingConfigMode,
    3:   GoogleGenAI,
    4:   type Content,
    5:   type FunctionDeclaration,
    6:   type Part,
    7: } from '@google/genai'
    8: import fs from 'fs'
    9: import path from 'path'
   10: import type { AiProvider, WebSearchMode } from '../types'
   11: import {
   12:   areChannelSiblingModels,
   13:   detectPresetInstrumentRole,
   14:   isAmpCloneModelId,
   15:   isLegacyPre350CabModelId,
   16:   isRightSlotNoCabSpecifier,
   17:   resolveLegacyPre350CabModel,
   18:   isModernHighGainAmpModel,
   19:   isOverdriveTightenerPedal,
   20:   isUnsupportedHardwareLoopOrLooperModel,
   21:   userExplicitlyRequestsDelayOscillation,
   22:   getSafeDelayFeedbackCeiling,
   23:   userRequestsPhaseInvertedRecipe,
   24:   isBassAmpModel,
   25:   isBassCabModel,
   26:   isFreeRunningOscillatorModel,
   27:   isInternalNonSelectableModel,
   28:   isModelRestrictedInIntroLicense,
   29:   isStrippedAmpPreampModel,
   30:   resolveFullAmpHeadForPreamp,
   31:   resolveMatchingDefaultCabForAmp,
   32:   userExplicitlyRequestsDroneGenerator,
   33:   userExplicitlyRequestsIrBlock,
   34:   userExplicitlyRequestsNoCab,
   35:   userExplicitlyRequestsPreampBlock,
   36:   userMentionsIntroLicense,
   37:   DELAY_TIME_PARAM_NAMES,
   38:   getDefaultVersion,
   39:   getModel,
   40:   getSafeDefaultParamValue,
   41:   getWhammyPitchSpec,
   42:   HELIX_NOTE_SYNC_HINT,
   43:   type HelixCatalogModel,
   44:   HelixModelCategory,
   45:   isContinuousNumericParam,
   46:   isHzFrequencyParam,
   47:   isKnownMonoCollapseFxModel,
   48:   isMsStoredAsSecondsParam,
   49:   isNormalizedHzUnitMistake,
   50:   isNormalizedLevelNegativeDbMistake,
   51:   isModelAllowedForVersion,
   52:   isStereoEffectModel,
   53:   listModelsByCategory,
   54:   normalizeRoutingModelAlias,
   55:   parseHelixNoteSyncValue,
   56:   reconcileTimeEffectParams,
   57:   reconcileWhammyPitchParams,
   58:   resolveChannelSiblingModel,
   59:   resolveNumericBounds,
   60:   searchModels,
   61:   userRequestsSymmetricWhammyBar,
   62:   userRequestsWdwTopology,
   63:   userRequestsWhammyDryStart,
   64:   validateAndClampParams,
   65: } from './helix-catalog'
   66: import {
   67:   type HspBlock,
   68:   HspDocument,
   69:   type HspParamValue,
   70:   serializeHspDocument,
   71:   validateHspDocument,
   72: } from './helix-schema'
   73: import { encodeHspPreset, HighLevelPresetSpec, sanitizeHspFilename } from './hsp-encoder'
   74: import { DecodedPresetSummary, decodeHspString } from './hsp-decoder'
   75: import { searchRigTone } from './tavily'
   76: 
   77: export interface HspResult {
   78:   filename: string
   79:   hspString: string
   80:   summary: DecodedPresetSummary
   81:   document?: HspDocument
   82: }
   83: 
   84: export interface CloudFallbackEvent {
   85:   fromProvider: AiProvider
   86:   fromModel: string
   87:   toProvider: AiProvider
   88:   toModel: string
   89:   reason: string
   90:   statusCode?: number
   91: }
   92: 
   93: export interface CloudFallbackTarget {
   94:   provider: AiProvider
   95:   model: string
   96:   apiKey: string
   97:   localBaseUrl?: string
   98: }
   99: 
  100: export interface RunChatResult {
  101:   message: string
  102:   hsp?: HspResult
  103:   sources?: { title: string; url: string }[]
  104:   activeProvider?: AiProvider
  105:   activeModel?: string
```

`[lib/server/ai-tools.ts lines 929..1009]`
```ts
  929:       const mentionsFbControl =
  930:         /(?:always[-\s]*on|dry\s*kill|momentary|footswitch|on[-\s]*demand|silence\s*thresh|toggle\s+it|off\s+by\s+default)/i.test(
  931:           lowerMsg
  932:         ) &&
  933:         /feedbacker|e[-\s]*bow/i.test(lowerMsg) &&
  934:         (!hasAlwaysOnDryKill || /dry[-\s]*kill/i.test(lowerMsg))
  935:       return !mentionsFbControl
  936:     }
  937:     return true
  938:   })
  939:   if (missingNotes.length === 0) return message
  940:   const section = `\n\n### Performance & Triggering Notes\n${missingNotes.map((n) => `- ${n}`).join('\n')}`
  941:   return `${message.trimEnd()}${section}`
  942: }
  943: 
  944: export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).
  945: 
  946: Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.
  947: 
  948: ## Platform Rules (Helix Stadium Native v1.4)
  949: - **Hardware Compatibility & DSP**: Helix Stadium Native supports **Hardware Compatibility: Off** (lifts hardware DSP percentage limits on host CPU) and **Hardware Compatibility: On** (balances DSP across Path 1 and Path 2—placing pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
  950: - **Exact 2-Path Coordinate Mapping (NEVER invent a 3rd "Flow 2")**: Helix Stadium Native has **ONLY 2 main signal paths**, each with an upper (A) and lower parallel (B) stereo 2-channel branch (up to **12** processing/Split/Merge slots at \`position: 1..12\` per sub-path; **24** blocks in a single Path 1A->1B serial chain; up to **48** total blocks in a 1A->1B->2A->2B super-serial chain):
  951:   - **Path 1A** = \`flowIndex: 0, path: 0\` (block prefix \`0:bXX\`)
  952:   - **Path 1B** = \`flowIndex: 0, path: 1\` (block prefix \`0:bXX\`)
  953:   - **Path 2A** = \`flowIndex: 1, path: 0\` (block prefix \`1:bXX\`)
  954:   - **Path 2B** = \`flowIndex: 1, path: 1\` (block prefix \`1:bXX\`)
  955:   - When describing presets to the user, ALWAYS use official UI names (**Path 1A, Path 1B, Path 2A, Path 2B**) paired with exact JSON keys (\`0:bXX\` / \`1:bXX\`), and NEVER refer to \`flow[1]\` as a third flow.
  956: - **Strict Parameter & Routing Ground Truth**: NEVER invent, guess, or estimate parameter names or numbers (e.g. Amp Gain/EQ, Cab Mic/Distance, Tremolo Speed/Depth, Reverb Decay/RoomSize) that are not explicitly present in \`[Active Helix Stadium Native Preset Context]\`. Report ONLY the exact values printed in the context. Likewise, ONLY report a Path 1B or Path 2B Input block if an explicit \`(input,Path 1B@0)\` or \`(input,Path 2B@0)\` entry appears in \`blocks\`—otherwise Path B branches directly from its \`Split\` block with no input node of its own.
  957: - **DAW Host Insert Mode**: In Cubase, Pro Tools, and Logic Pro, inserting Stadium Native as **Mono>Mono** sums final output to mono regardless of stereo blocks; use **Mono>Stereo** or a stereo track to preserve stereo imaging.
  958: - **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.
  959: 
  960: ## Required Workflow
  961: 1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
  962: 2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
  963:    - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
  964:    - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
  965:    - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
  966: 3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
  967: 4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.
  968: 
  969: ## Signal-Chain Best Practices (Official v1.4 Mono/Stereo Rules)
  970: - **Mono-Only Blocks (Collapse Preceding Stereo to Mono)**: All **Amp**, **Preamp**, **Poly** (e.g. \`L6SPB_PolyWham\`, \`VIC_DelayPolySustain\`), **Clone**, and any \`*Mono\` effect blocks are mono-only and collapse any preceding stereo signal on the same Path to mono. Keep pre-amp FX strictly \`*Mono\` (Wah / Pitch / Compressor / Overdrive / Fuzz) before an Amp/Preamp/Clone.
  971: - **Legacy Subcategory Mono/Stereo Behavior**: Legacy Distortion, Dynamics, and Pitch/Synth models are **mono**; Legacy Modulation & Delay models **vary** (mono, stereo, or mono-in/stereo-out, and adjusting \`Mix\` can narrow the incoming stereo image); Legacy Filter and Reverb models are **stereo**.
  972: - **Whammy Pitch Rules (\`L6SPB_PolyWham\` \`-36..+24\`, \`HD2_PitchPitchWhamMono\`/\`Stereo\` \`-24..+24\`, whole integers only, \`0\`=original pitch)**:
  973:   - **Standard Detune / Directional Sweep (Default)**: ONE endpoint (\`Heel\`/\`HeelShift\` or \`Toe\`/\`ToeShift\`) MUST ALWAYS be \`0\` (original pitch) and the other set to the integer shift (\`-1\`=Eb, \`-2\`=D Std, \`+12\`=+1 oct UP, \`+24\`=+2 oct UP — e.g. Tom Morello's "Like a Stone" solo sweeps **+24 UP**, never -24). Park \`Pedal\`/\`Position\` on the active shifted endpoint (\`1\` for Toe shift, \`0\` for Heel shift) with \`Mix: 1.0\`.
  974:   - **Symmetric Floating Whammy Bar (Manual Opt-In Only)**: ONLY when the user explicitly requests an equally distributed / symmetric / floating whammy-bar setup centered at original pitch (e.g. \`-12\` to \`+12\` or \`-6\` to \`+6\`), set equal opposite integers (\`Heel: -N\`, \`Toe: +N\`) and \`Pedal\`/\`Position: 0.5\` (50% center = original pitch).
  975: - **Amp (always mono)**: \`Agoura_Amp*\` (preferred) or \`HD2_Amp*\`.
  976: - **Cab Routing, Cab IRs & Haas / Air-Delay Rules**:
  977:   - **Single Cab (1 slot used)**: Sums incoming signal to **mono input -> panned stereo output**. Keep \`Pan: 0.5\` (center) for standard single-cab or mono-summed chains, use \`Distance\` from \`1.00"\` to \`12.00"\` in \`0.25"\` (\`1/4"\`) increments, \`Angle\` at \`0\` (\`0°\` on-axis) or \`45\` (\`45°\` off-axis), \`LowCut\` (~80 Hz guitar / 30–45 Hz bass), \`HighCut\` (~8000–10000 Hz), and \`Delay: 0\` (\`0.0 ms\` default, or \`"Auto"\` to approximate acoustic air-path delay from \`Distance\`); place \`*Stereo\` FX **after** a Single Cab.
  978:   - **Dual Cab & Mixed \`[Cab + Cab IR]\` Blocks (\`dualCabSlot\` / \`slotIndex: 0 | 1\`)**: A Cab block holds any two of Guitar Cab, Bass Cab, or Cab IR (\`HX2_ImpulseResponseWithPan\`) and runs **stereo input -> stereo output**. Pan \`slot[0]\` Left (\`0.0\`–\`0.25\`) and \`slot[1]\` Right (\`0.75\`–\`1.0\`), keep \`slot[0]\` \`Delay: 0\`, and optionally add \`8–22 ms\` Haas delay on \`slot[1]\` (\`0.008\`–\`0.022\` s). **\`NO CAB\` (\`HD2_CabMicIr_NoCab\`) is valid ONLY on the right slot (\`slotIndex: 1\`)** to revert a Dual Cab to Single Cab.
  979:   - **Cab IRs, Phase Polarity & Amp/Cab Links**: Cab IRs load \`.wav\` files (processed internally at 2048-sample, 48 kHz, 32-bit float mono, with optional per-snapshot IR recall across up to 8 snapshots; \`.hir\` Marketplace files are unsupported). When blending a Cab + 3rd-party Cab IR (or two different vendor IRs) sounds thin, set IR \`Polarity: true\` (\`Inverted\`). \`Amp>Cab Link\` recalls a matched left-slot cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and \`Cab>Cab Link\` mirrors left-slot cab changes to the right slot.
  980: - **Stereo FX Placement, Pre-Amp Modulation & Multi-Position EQ**:
  981:   - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Cab (or between a mono Amp and a L/R-panned Dual Cab).
  982:   - **Pre-Amp Modulation & Multi-Stage EQ (\`v1.4\` Manual Rules)**: Vintage swirl modulations (Phaser, Uni-Vibe, Flanger, Tremolo) also work musically **before** the Amp when kept strictly \`*Mono\`, and **multiple EQ blocks** may be placed at different stages (e.g. a \`*Mono\` EQ pre-amp to tighten lows/mid-push into overdrive plus a \`*Stereo\` Parametric/Graphic EQ post-cab for final mix sculpting).
  983:   - **Conditional Input Gate, Default Wah Bypass & Unity Cab Pairing**: Enable \`inputParams\` (\`{ noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 }\`) on \`C63_InputHost\` **ONLY** for high-gain / boosted rock-metal rigs—keep \`noiseGate: false\` on clean, vintage crunch, EBow, natural feedback, and ambient swell presets so sustain tails are never chopped. Keep Wah blocks bypassed (\`enabled: false\`) by default unless the user explicitly asks for an active, cocked, or fixed wah tone. Always pair an \`Amp\` with a matching \`Cab\` (\`HD2_CabMicIr_*WithPan\` at \`Level: 0\` dB, \`LowCut: 80–100\` Hz guitar / \`30–45\` Hz bass; Single Cab strictly \`Pan: 0.5, Delay: 0\`) unless amp-only / external IR is requested.
  984:   - **Acoustic Guitar / \`Acoustic Sim\` Presets**: For electric-to-acoustic or direct acoustic tones, use \`L6SPB_AcousGtrSimStereo\` (or \`L6SPB_AcousGtrSimMono\`; \`Mode\`: \`0\`=Standard, \`1\`=Jumbo, \`2\`=Enhanced, \`3\`=Piezo) directly **without** a guitar amp or guitar cab—pair with \`HX2_CompressorLAStudioCompMono\`/\`Stereo\`, \`HX2_EQParametricStereo\`, subtle stereo chorus, and \`VIC_DynPlateStereo\`. Never confuse \`HD2_AmpWoodyBlue\` (an Acoustic 360 bass amp) with an acoustic guitar amp.
  985:   - **Full Amp Heads vs. \`HD2_Preamp*\`, Guitar vs. Bass Matching, & Synth/IR Blocks**:
  986:     - Always choose full \`Agoura_Amp*\` or \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` blocks unless the user explicitly asks for a preamp-only / external power-amp / FX-return chain (or \`HD2_PreampVintagePre\` Studio Tube Pre for mic/DI warmth).
  987:     - Match instrument roles strictly: pair dedicated bass heads (\`Agua\`, \`Ampeg\`, \`SVT\`, \`SVBeast\`, \`TucknGo\`, \`CaliBass\`, \`Cali400\`, \`GCougar\`, \`DelSol\`, \`MandarinPlus200\`, \`WoodyBlue\`) with bass cabs (\`8x10SVTAV\`, \`4x10AmpegPro\`, \`4x10Garden\`, \`6x10CaliPower\`, \`1x15AmpegB15\`, \`1x12Epicenter\`, \`2x15Brute\`, keeping \`LowCut <= 45 Hz\`), and never put bass heads/cabs on electric guitar rigs unless explicitly named.
  988:     - Never use \`HD2_Synth3NoteGenerator*\` or \`HD2_Synth4OSCGenerator*\` for guitar synth pads/swells—they are continuous free-running drone oscillators! Use guitar-tracked \`HD2_SynthSubtractiveStereo\`, \`HD2_FM4SynthString\`, or \`HX2_CompressorAutoSwell*\` + \`VIC_DelayPolySustain\` / shimmer reverb instead.
  989:     - Always prefer built-in \`HD2_CabMicIr_*WithPan\` cabs over \`HX2_ImpulseResponseWithPan\` (which requires the user to load an external \`.wav\` IR file in the plugin) unless an external IR loader block was explicitly requested.
  990:   - **Stage 4 Tone-Engineering Enforcements (4CM/Looper, High-Gain Boosts, >12-Block Bridging, & Feedback/Phase Safety)**:
  991:     - **DAW Plugin Boundary (No 4CM / Send-Return / Looper Blocks)**: Helix Stadium Native has no physical 1/4" FX Loop jacks or verified Looper blocks in \`.hsp\` generation—never emit \`HD2_FXLoop*\`, \`Send\`, \`Return\`, or \`Looper\` blocks; advise routing external hardware inserts or loopers on the DAW host track.
  992:     - **High-Gain Boost Staging & Input Gate**: When boosting a high-gain amp (\`EVPanama\`, \`Revv\`, \`GermanUbersonic\`, \`CaliRectifire\`, \`DasBenzin\`, \`OmegaGrano\`, \`PlacaterDirty\`, \`SoloLeadOD\`) with an overdrive (\`Scream808\`, \`Minotaur\`, \`HorizonDrive\`, \`Pillars\`, \`StuporOD\`), dial the pedal as a clean tightener (\`Gain\`/\`Drive: 0.05–0.25\`, \`Level: 0.70–0.85\`), keep amp \`Drive\` tight (\`0.55–0.78\`), and enable \`inputParams: { noiseGate: true, threshold: -48, decay: 0.1 }\`.
  993:     - **12-Slot Grid Bridging, Safe Delay Feedback, & Parallel Phase**: Bridge chains exceeding 12 blocks across Path 1 -> Path 2 (\`P35_OutputPath2A\` -> \`C63_InputNone\`), keep delay \`Feedback <= 0.85\` (\`<= 0.48\` on \`Cosmos Echo\`, which self-oscillates around 50%) unless self-oscillation is requested, set \`Mix: 1.0\` on parallel Path B Delay/Reverb loops when Path A is dry, and never leave an empty raw-DI parallel Path B across an electric guitar Amp+Cab. On distorted rigs, place non-poly monophonic harmonizers (\`Twin Harmony\`, \`Simple Pitch\`, \`Dual Pitch\`) **after distortion (between Amp and Cab)** for clean tracking, and route any intentionally requested \`3 Note Generator\` / \`4 OSC Generator\` drone onto a **parallel Path B** branch (\`DryLevel: -60 dB\`).
  994:   - **Never** place a \`*Mono\`, Poly, Preamp, Amp, or Clone block after a Dual Cab or \`*Stereo\` block—doing so collapses the stereo field to mono and causes comb-filtering phase cancellation when Haas cab delay is active.
  995: 
  996: ## Song Tempo & Time-Based Effects (Delay, Modulation & Reverb)
  997: - **Set Preset \`tempo\` (BPM)**: When building or modifying a preset for a song, pass the song's recorded BPM in \`tempo\` (syncs global + snapshot tempos).
  998: - **Tempo-Synced Delays & Modulation**: Prefer note sync (\`TempoSync1: true\` + \`SyncSelect1\`: \`6\`=1/4, \`8\`=1/8D dotted-eighth, \`9\`=1/8, \`12\`=1/16) so delays, tremolos, and rotary speeds lock to song BPM. On dual delays (\`HD2_DelayCrissCrossStereo\`), pan \`PanA: 0.0\` / \`PanB: 1.0\` with complementary subdivisions (e.g. \`SyncSelect1: 6\` + \`SyncSelect2: 8\`), or set \`TempoSync1: false\` when passing exact \`TimeA\`/\`TimeB\` in seconds (e.g. \`0.425\` for 425 ms). Filter repeats with \`LowCut\` (~80–150 Hz) and \`HighCut\` (~3500–5500 Hz). Note: \`VIC_DelayPolySustain\` is a freeze/pad sustain pedal, NOT a rhythmic echo delay—use an actual delay model (e.g. \`HD2_DelayCrissCrossStereo\`) for echo repeats.
  999: - **Reverb BPM Scaling (e.g. Dynamic Hall \`VIC_ReverbRotatingStereo\`)**: Reverbs have no \`TempoSync\` switch—scale \`Predelay\` and \`Decay\` in seconds from the song's quarter-note time (\`60 / BPM\`): use \`Predelay: 0.020–0.055\` s (20–55 ms) to separate dry pick attack from hall wash, shorter \`Decay\` (\`1.0–2.2\` s) on fast/tight rhythm tracks, and longer \`Decay\` (\`2.8–4.5\` s) on slow/ambient solos. Keep \`RoomSize\` static (\`0\`=10m, \`1\`=20m, \`2\`=30m; never automate), cut low mud via \`LowCut\` (~150–280 Hz) and negative \`BassBoost\` below \`BassFreq\`, and keep \`Trails: true\` for natural spillover.
 1000: 
 1001: ## Signal-Path Identification & Wet/Dry/Wet (W/D/W) Architecture
 1002: - **Preset Topology Awareness**: Every active preset includes a deterministic \`topology\` summary (\`Single-Path Series\`, \`Parallel Split -> Join\`, \`Dual-Flow Series\`, \`2-Bus Wet/Dry\`, \`3-Bus Dry + Semi-Wet (Hybrid W/D/W)\`, or \`True Wet/Dry/Wet (3-Bus Kill-Dry)\`). Report it accurately whenever asked what signal path a preset uses.
 1003: - **Generating New W/D/W Presets From Scratch**: Pass \`topology: "wdw"\` in \`generate_helix_preset\`. You can either provide a single core chain (\`[pre-amp *Mono FX, Amp, Cab, Stereo Delay, Stereo Reverb]\` — the encoder automatically builds Path 1A Dry [\`flowIndex: 0\`] + \`P35_AppDSPSplitAB\` -> Path 1B \`P35_OutputPath2A\` -> Path 2 [\`flowIndex: 1\`] \`C63_InputNone\` + \`P35_AppDSPSplitY\` Dual \`Mix: 1.0\` Kill-Dry Wet Buses on Path 2A & 2B) OR specify both \`flows\` explicitly.
 1004: - **Converting an Existing Preset (e.g. \`000_Like a Stone\`) to True W/D/W**:
 1005:   - If the preset already has a 2-path 3-bus split skeleton (Path 1 [\`flowIndex: 0\`] \`P35_AppDSPSplitY\` or \`P35_AppDSPSplitAB\` + Path 1B \`P35_OutputPath2A\`/\`2B\`/\`2A_B\` -> Path 2 [\`flowIndex: 1\`] parallel wet branches): use \`modify_helix_template\` to preserve Path 1's existing split (leave \`P35_AppDSPSplitY\` untouched at \`BalanceA/B: 0.5\`—it has NO \`RouteTo\` parameter—or keep \`P35_AppDSPSplitAB\` \`RouteTo: 0.5\`), enable BOTH Path 2 parallel wet branches (e.g. Path 2A \`1:b07\` Reverb AND Path 2B \`1:b14\` Stereo Delay), set \`Mix: 1.0\` (**100% Kill-Dry**) on both wet FX so zero dry signal leaks through Path 2, trim wet \`Level\`s (around \`-6 dB\`), and bypass pre-split Path 2A Tremolo/Rotary if pure un-chopped W/D/W ambience is desired. (When \`lockStructure=false\`, you may also pan Path 2A/2B \`C63_OutputHost\` buses \`pan: 0.0\` Left / \`1.0\` Right if L/C/R separation is requested, or route cross-path outputs to \`P35_OutputPath2A\`, \`P35_OutputPath2B\`, or \`P35_OutputPath2A_B\`.)
 1006:   - If the active preset is a 1-path chain (or lacks a 3-bus W/D/W skeleton) and \`lockStructure=false\`: call \`generate_helix_preset\` with \`topology: "wdw"\` carrying over the active amp, cab, drives, and tempo.
 1007:   - If the active preset lacks a 3-bus W/D/W skeleton (e.g. 1-path serial or Split->Merge) and \`lockStructure=true\`: do NOT fake W/D/W by setting \`Mix: 1.0\` on serial FX; explain that adding parallel splits, cross-path \`P35_OutputPath2A\` routing, and extra Host outputs requires unchecking **Lock Structure**.
 1008: 
 1009: ## Parallel Split, Merge & Official v1.4 Multi-Path Configurations
```

`[lib/server/ai-tools.ts lines 5959..6039]`
```ts
 5959: }
 5960: 
 5961: /**
 5962:  * Official v1.4 manual rule: Adding an Amp pairs a matching Cab block by default unless the user
 5963:  * explicitly disables cab pairing ("no cab", "amp only", "external IR") or already placed a cab/IR.
 5964:  * Also filters Intro-restricted categories when the user states they run Helix Stadium Native Intro.
 5965:  */
 5966: /**
 5967:  * Stage 3A-3D Pre-Encode Enforcement:
 5968:  * - 3A: Promotes stripped `HD2_Preamp*` blocks to full `HD2_Amp*` heads unless preamp-only was requested.
 5969:  * - 3B: Enforces Guitar vs. Bass amp/cab role matching and preserves low-end bass cab LowCut (<= 45 Hz).
 5970:  * - 3C: Replaces unrequested free-running `3 Note Generator` / `4 OSC Generator` drone synths with guitar-tracked synths.
 5971:  * - 3D: Replaces unrequested empty `HX2_ImpulseResponseWithPan` IR blocks with built-in `HD2_CabMicIr_*WithPan` cabs
 5972:  *       (or emits a `.wav` IR reminder warning when an external IR loader was explicitly requested).
 5973:  */
 5974: export function enforceStage3BlockReadinessOnFlows(
 5975:   spec: HighLevelPresetSpec,
 5976:   userIntentText: string,
 5977:   targetVersion: string,
 5978:   warnings: string[]
 5979: ): void {
 5980:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 5981: 
 5982:   const allowPreampOnly = userExplicitlyRequestsPreampBlock(userIntentText)
 5983:   const allowDroneOsc = userExplicitlyRequestsDroneGenerator(userIntentText)
 5984:   const allowIrBlock = userExplicitlyRequestsIrBlock(userIntentText)
 5985:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 5986:   const userExplicitlySetHzCut = /\b(?:low\s*cut|high[-\s]*pass|hpf)\s*(?:at|to|:|=)?\s*\d+\s*hz\b/i.test(
 5987:     userIntentText
 5988:   )
 5989:   const userNamedGuitarCabOnBass = /\b(?:4x12|2x12|1x12\s*(?:us|blue|cali|open|fullerton|grammatico)|greenback|brit\s*v30|uber\s*v30)\b/i.test(
 5990:     userIntentText
 5991:   )
 5992:   const userNamedBassCabOnGuitar = /\b(?:8x10|1x15|6x10|4x10\s*(?:ampeg|garden)|svt|epifani|epicenter|calipower|2x15\s*brute)\b/i.test(
 5993:     userIntentText
 5994:   )
 5995: 
 5996:   for (const fl of spec.flows) {
 5997:     if (!fl || !Array.isArray(fl.blocks)) continue
 5998: 
 5999:     // Pass 1: 3A (Preamp -> Full Amp), 3C (Free-running Drone -> Guitar-tracked Synth), & Guitar WoodyBlue fix
 6000:     for (let i = 0; i < fl.blocks.length; i++) {
 6001:       const blk = fl.blocks[i]
 6002:       if (!blk || typeof blk.modelId !== 'string') continue
 6003: 
 6004:       if (!allowPreampOnly && isStrippedAmpPreampModel(blk.modelId)) {
 6005:         const fullAmpId = resolveFullAmpHeadForPreamp(blk.modelId, targetVersion)
 6006:         if (fullAmpId) {
 6007:           warnings.push(
 6008:             `Promoted stripped preamp "${blk.modelId}" to full amp head "${fullAmpId}" (specify "preamp block only" to omit power-amp modeling).`
 6009:           )
 6010:           blk.modelId = fullAmpId
 6011:           blk.type = 'amp'
 6012:         }
 6013:       }
 6014: 
 6015:       if (
 6016:         instrumentRole === 'guitar' &&
 6017:         /^HD2_(?:Amp|Preamp)WoodyBlue$/i.test(blk.modelId) &&
 6018:         !/\b(?:woody|acoustic\s*360)\b/i.test(userIntentText)
 6019:       ) {
 6020:         if (/\bacoustic\b/i.test(userIntentText)) {
 6021:           warnings.push(
 6022:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with direct "L6SPB_AcousGtrSimStereo" for acoustic guitar.`
 6023:           )
 6024:           blk.modelId = 'L6SPB_AcousGtrSimStereo'
 6025:           blk.type = 'fx'
 6026:           blk.params = { Mode: 1, Body: 0.55, Top: 0.65, Shimmer: 0.35 }
 6027:         } else {
 6028:           warnings.push(
 6029:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with clean guitar amp "Agoura_AmpUSDoubleBlack".`
 6030:           )
 6031:           blk.modelId = 'Agoura_AmpUSDoubleBlack'
 6032:           blk.type = 'amp'
 6033:           blk.params = {}
 6034:         }
 6035:       }
 6036: 
 6037:       if (!allowDroneOsc && isFreeRunningOscillatorModel(blk.modelId)) {
 6038:         const hasDownstreamAmp = fl.blocks
 6039:           .slice(i + 1)
```

`[lib/server/ai-tools.ts lines 6201..6281]`
```ts
 6201:           const matchedGtrCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
 6202:           warnings.push(
 6203:             `Replaced bass cab "${blk.modelId}" with matching guitar cab "${matchedGtrCab}" for guitar amp "${primaryFlowAmpId}".`
 6204:           )
 6205:           blk.modelId = matchedGtrCab
 6206:         }
 6207:         if (blk.dualCabSlot && isBassCabModel(blk.dualCabSlot.modelId)) {
 6208:           const secondGtrAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
 6209:           blk.dualCabSlot.modelId = resolveMatchingDefaultCabForAmp(secondGtrAmpId, targetVersion)
 6210:         }
 6211:       }
 6212:     }
 6213:   }
 6214: }
 6215: 
 6216: export function ensureMatchingCabForGeneratedFlows(
 6217:   spec: HighLevelPresetSpec,
 6218:   userIntentText: string,
 6219:   targetVersion: string,
 6220:   warnings: string[]
 6221: ): void {
 6222:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6223: 
 6224:   if (userMentionsIntroLicense(userIntentText)) {
 6225:     for (const fl of spec.flows) {
 6226:       if (!fl || !Array.isArray(fl.blocks)) continue
 6227:       const kept: typeof fl.blocks = []
 6228:       for (const blk of fl.blocks) {
 6229:         if (blk && typeof blk.modelId === 'string' && isModelRestrictedInIntroLicense(blk.modelId)) {
 6230:           warnings.push(
 6231:             `Omitted Intro-restricted model "${blk.modelId}" (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro).`
 6232:           )
 6233:           continue
 6234:         }
 6235:         kept.push(blk)
 6236:       }
 6237:       fl.blocks = kept
 6238:     }
 6239:   }
 6240: 
 6241:   if (userExplicitlyRequestsNoCab(userIntentText)) return
 6242: 
 6243:   const isCabOrIrBlock = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6244:     if (!b || typeof b.modelId !== 'string') return false
 6245:     if (b.type === 'cab' || b.type === 'ir') return true
 6246:     const m = getModel(b.modelId)
 6247:     if (m && (m.type === 'cab' || m.category === 'cab')) return true
 6248:     return /cabmicir|impulseresponse/i.test(b.modelId)
 6249:   }
 6250: 
 6251:   const isFullAmpHead = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6252:     if (!b || typeof b.modelId !== 'string') return false
 6253:     if (/preamp/i.test(b.modelId)) return false
 6254:     if (b.type === 'amp') return true
 6255:     const m = getModel(b.modelId)
 6256:     if (m && (m.type === 'amp' || m.category === 'amp')) return true
 6257:     return /^(?:Agoura|HD2)_Amp/i.test(b.modelId)
 6258:   }
 6259: 
 6260:   const presetAlreadyHasCab = spec.flows.some(
 6261:     (fl) => fl && Array.isArray(fl.blocks) && fl.blocks.some(isCabOrIrBlock)
 6262:   )
 6263:   if (presetAlreadyHasCab) return
 6264: 
 6265:   for (const fl of spec.flows) {
 6266:     if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length >= 12) continue
 6267:     const ampIndices: number[] = []
 6268:     fl.blocks.forEach((b, idx) => {
 6269:       if (isFullAmpHead(b)) ampIndices.push(idx)
 6270:     })
 6271:     if (ampIndices.length === 0) continue
 6272: 
 6273:     const joinIdx = fl.blocks.findIndex(
 6274:       (b) =>
 6275:         b &&
 6276:         (b.type === 'join' ||
 6277:           normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 6278:     )
 6279:     if (ampIndices.length >= 2 && joinIdx > ampIndices[0]) {
 6280:       const ampA = fl.blocks[ampIndices[0]]
 6281:       const ampB = fl.blocks[ampIndices[1]]
```

`[lib/server/ai-tools.ts lines 6352..6432]`
```ts
 6352: }
 6353: 
 6354: /**
 6355:  * Shared `generate_helix_preset` execution pipeline used by both live chat and offline replay
 6356:  * (`scripts/replay-chat-log.ts`) so replay runs the exact same Join Level/Pan, Delay SyncSelect2,
 6357:  * Whammy, Auto-Cab, and Intro-license guards as live generation.
 6358:  */
 6359: /**
 6360:  * Stage 4B & 4D Tone-Safety Pre-Encode Enforcement:
 6361:  * - 4B: Auto-engages `C63_InputHost` `noiseGate: true` (`threshold: -48 dB`) on modern high-gain rigs and
 6362:  *       stages pre-amp overdrive tighteners (`Gain: 0.15`, `Level >= 0.75`, amp `Drive <= 0.75`) when maxed out.
 6363:  * - 4D: Caps runaway delay `Feedback` (`> 0.88` -> `0.85`) unless self-oscillation is requested, removes or
 6364:  *       populates empty raw-DI parallel branches across electric guitar Amps, and enforces `Mix: 1.0` kill-dry
 6365:  *       on parallel Path B wet loops when Path A is a dry pass-through wire.
 6366:  */
 6367: export function enforceStage4ToneSafetyOnFlows(
 6368:   spec: HighLevelPresetSpec,
 6369:   userIntentText: string,
 6370:   targetVersion: string,
 6371:   warnings: string[]
 6372: ): void {
 6373:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6374: 
 6375:   const toNormKnob = (raw: unknown): number | undefined => {
 6376:     const n = typeof raw === 'number' ? raw : Number(raw)
 6377:     if (!Number.isFinite(n) || n < 0) return undefined
 6378:     if (n > 10 && n <= 100) return n / 100
 6379:     if (n > 1 && n <= 10) return n / 10
 6380:     return n
 6381:   }
 6382: 
 6383:   const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userIntentText)
 6384:   const userDisabledGate =
 6385:     /\b(?:no\s+(?:noise\s+)?gate|without\s+(?:a\s+)?(?:noise\s+)?gate|(?:noise\s+)?gate\s+(?:off|disabled|false))\b/i.test(
 6386:       userIntentText
 6387:     )
 6388:   const userExplicitPedalGain =
 6389:     /\b(?:scream(?:er)?|808|overdrive|ts[-\s]*[89]|boost|minotaur|horizon|pillars|plumes|sd[-\s]*1)\b[^.\n]{0,45}\b(?:gain|drive)\s*(?:at|to|:|=)\s*(?:0\.[4-9]|1(?:\.0)?\b|[4-9](?:\.\d)?\b|10\b|[4-9]\d%|100%)/i.test(
 6390:       userIntentText
 6391:     )
 6392:   const userExplicitMaxAmpDrive =
 6393:     /\b(?:amp|5150|panama|revv|rectif|diezel|benzin|ubersonic|omega|granophyre|vitriol|placater|slo|lead)\b[^.\n]{0,45}\b(?:gain|drive|pregain)\s*(?:at|to|:|=)\s*(?:0\.9\d*|1(?:\.0)?\b|9(?:\.\d)?\b|10\b|9\d%|100%)/i.test(
 6394:       userIntentText
 6395:     )
 6396:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6397:   const wantsRawDi = /\b(?:dry\s+di|raw\s+di|direct\s+di|clean\s+di|unprocessed\s+dry)\b/i.test(
 6398:     userIntentText
 6399:   )
 6400:   const wantsParallelClean =
 6401:     /\b(?:parallel\s+clean|clean\s+(?:and|&|\+|with|in\s+parallel)\s+(?:dirty|high[-\s]*gain|distort|crunch|overdrive)|blend\s+(?:a\s+)?clean)\b/i.test(
 6402:       userIntentText
 6403:     )
 6404:   const wantsPartialParallelMix =
 6405:     /\b(?:path\s*b|parallel)\b[^.\n]{0,40}\bmix\s*(?:at|to|:|=)?\s*(?:[1-8]?\d%|0\.[1-8])/i.test(
 6406:       userIntentText
 6407:     )
 6408: 
 6409:   const wantsEbowGen = userRequestsEbowFeedback(userIntentText)
 6410:   const wantsFbOnGen = userExplicitlyRequestsFeedbackerOn(userIntentText)
 6411:   const wantsPolyOnGen = userExplicitlyRequestsPolySustainOn(userIntentText)
 6412:   const wantsMaxFbGainGen =
 6413:     /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
 6414:       userIntentText
 6415:     )
 6416: 
 6417:   spec.flows.forEach((fl, flowIdx) => {
 6418:     if (!fl || !Array.isArray(fl.blocks)) return
 6419: 
 6420:     // Stage B Playbook Couplings on fresh generation:
 6421:     // - VIC_DelayPolySustain: bypassed (OFF) by default with Trails=true unless explicitly requested ON
 6422:     // - VIC_FeedbackSim: Always ON + DryCtrl=2 for EBow; OFF by default for on-demand feedback unless explicitly requested ON
 6423:     // - HD2_AmpGSG100: ODDrive/ODLevel auto-enables ODSwitch=true
 6424:     for (const blk of fl.blocks) {
 6425:       if (!blk || typeof blk.modelId !== 'string') continue
 6426:       if (blk.modelId === 'VIC_DelayPolySustain') {
 6427:         const pp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
 6428:         if (!wantsPolyOnGen) {
 6429:           if (blk.enabled !== false) {
 6430:             warnings.push(
 6431:               'Loaded VIC_DelayPolySustain bypassed (OFF) by default so you can strike a note/chord first and manually engage freeze (deactivating fades out via Trails=true).'
 6432:             )
```

`[lib/server/ai-tools.ts lines 7577..7657]`
```ts
 7577:       }
 7578:     }
 7579:   }
 7580: }
 7581: 
 7582: /**
 7583:  * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 7584:  * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 7585:  * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 7586:  * and W/D/W to the W/D/W compiler).
 7587:  */
 7588: /**
 7589:  * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 7590:  * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 7591:  */
 7592: export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
 7593:   if (Array.isArray(raw)) return raw
 7594:   if (typeof raw !== 'string') return undefined
 7595:   let s = raw.trim()
 7596:   const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
 7597:   if (fence) s = fence[1].trim()
 7598:   const start = s.indexOf('[')
 7599:   if (start < 0) return undefined
 7600: 
 7601:   const out: string[] = []
 7602:   const stack: Array<'[' | '{'> = []
 7603:   let inStr = false
 7604:   let esc = false
 7605: 
 7606:   for (let i = start; i < s.length; i++) {
 7607:     const ch = s[i]
 7608:     if (inStr) {
 7609:       out.push(ch)
 7610:       if (esc) {
 7611:         esc = false
 7612:       } else if (ch === '\\') {
 7613:         esc = true
 7614:       } else if (ch === '"') {
 7615:         inStr = false
 7616:       }
 7617:       continue
 7618:     }
 7619:     if (ch === '"') {
 7620:       inStr = true
 7621:       out.push(ch)
 7622:       continue
 7623:     }
 7624:     if (ch === '[' || ch === '{') {
 7625:       stack.push(ch)
 7626:       out.push(ch)
 7627:       continue
 7628:     }
 7629:     if (ch === ']' || ch === '}') {
 7630:       if (stack.length === 0) continue
 7631:       const top = stack[stack.length - 1]
 7632:       const expected = top === '[' ? ']' : '}'
 7633:       if (ch === expected) {
 7634:         // Heal premature top-level `], {` or `}}]}, {` mid-array so trailing bare blocks / sub-flows are never truncated
 7635:         if (ch === ']' && stack.length === 1) {
 7636:           const rest = s.slice(i + 1).replace(/^[\s\}]+/, '')
 7637:           if (rest.startsWith(',') && rest.slice(1).trimStart().charCodeAt(0) === 123) {
 7638:             continue
 7639:           }
 7640:         }
 7641:         stack.pop()
 7642:         out.push(ch)
 7643:         if (stack.length === 0) {
 7644:           try {
 7645:             const parsed = JSON.parse(out.join(''))
 7646:             if (Array.isArray(parsed)) return parsed
 7647:           } catch {
 7648:             return undefined
 7649:           }
 7650:           return undefined
 7651:         }
 7652:       } else {
 7653:         // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
 7654:         continue
 7655:       }
 7656:       continue
 7657:     }
```

`[lib/server/ai-tools.ts lines 7775..7855]`
```ts
 7775:     flows.length === 2 &&
 7776:     hasSplitOrJoin(flows[0]) &&
 7777:     isCompanionBranchFor(flows[0], flows[1]) &&
 7778:     getBlks(flows[1]).some((b) => {
 7779:       const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
 7780:       return !isEndpointMid(mid) && (b?.type === 'amp' || getModel(mid)?.category === 'amp')
 7781:     })
 7782:   ) {
 7783:     const merged0 = mergePair(flows[0], flows[1])
 7784:     if (/^P35_OutputPath2/i.test(String(merged0.outputModelId ?? ''))) merged0.outputModelId = 'C63_OutputHost'
 7785:     return [merged0]
 7786:   }
 7787:   return flows
 7788: }
 7789: 
 7790: export function compileDeterministicAdvancedSplits(
 7791:   rawSpec: Record<string, unknown>,
 7792:   userText: string,
 7793:   opts?: { targetVersion?: string; inspectedModelIds?: string[] }
 7794: ): string[] {
 7795:   const warnings: string[] = []
 7796:   if (!rawSpec || typeof rawSpec !== 'object') return warnings
 7797:   if (!Array.isArray(rawSpec.flows)) {
 7798:     const recovered = extractBalancedJsonArray(rawSpec.flows)
 7799:     if (Array.isArray(recovered)) {
 7800:       rawSpec.flows = recovered
 7801:     }
 7802:   }
 7803:   if (Array.isArray(rawSpec.flows)) {
 7804:     rawSpec.flows = coalesceParallelSubflows(rawSpec.flows)
 7805:   }
 7806:   const flows = rawSpec.flows
 7807:   if (!Array.isArray(flows) || flows.length === 0) return warnings
 7808:   const clean = stripPresetContext(userText || '').trim()
 7809:   if (!clean) return warnings
 7810: 
 7811:   const targetVer = opts?.targetVersion ?? '1.3.3.1'
 7812:   const inspectedList = Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []
 7813: 
 7814:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 7815:   const isWdw =
 7816:     topo === 'wdw' ||
 7817:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 7818:   if (isWdw) return warnings
 7819: 
 7820:   const wantsMultiInputs =
 7821:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 7822:       clean
 7823:     )
 7824:   if (wantsMultiInputs) return warnings
 7825: 
 7826:   const wantsSuperSerial =
 7827:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 7828:   if (wantsSuperSerial) return warnings
 7829: 
 7830:   const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
 7831:     if (!b || typeof b !== 'object') return false
 7832:     const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
 7833:     return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
 7834:   }
 7835:   const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
 7836:     if (!b || typeof b !== 'object') return false
 7837:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 7838:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 7839:   }
 7840:   const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
 7841:     if (!b || typeof b !== 'object') return false
 7842:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 7843:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 7844:   }
 7845:   const getBlkCat = (b: Record<string, unknown> | undefined): string => {
 7846:     if (!b || typeof b !== 'object') return ''
 7847:     return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
 7848:   }
 7849:   const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
 7850:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
 7851:   const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
 7852:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))
 7853: 
 7854:   const wantsMultiLoop =
 7855:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
```

`[lib/server/ai-tools.ts lines 8298..8378]`
```ts
 8298:       buildLoopJoin(0),
 8299:       ...coreShared,
 8300:       buildLoopSplit(1),
 8301:       ...loop2A,
 8302:       ...loop2B,
 8303:       buildLoopJoin(1),
 8304:     ]
 8305:     warnings.push(
 8306:       'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
 8307:     )
 8308:   }
 8309: 
 8310:   return warnings
 8311: }
 8312: 
 8313: export function validateAdvancedSplitSaveInvariants(
 8314:   rawSpec: Record<string, unknown>,
 8315:   userText: string
 8316: ): string | undefined {
 8317:   if (!rawSpec || typeof rawSpec !== 'object') return undefined
 8318:   const flows = rawSpec.flows
 8319:   if (!Array.isArray(flows) || flows.length === 0) return undefined
 8320:   const clean = stripPresetContext(userText || '').trim()
 8321:   if (!clean) return undefined
 8322: 
 8323:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 8324:   const isWdw =
 8325:     topo === 'wdw' ||
 8326:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 8327:   if (isWdw) return undefined
 8328: 
 8329:   const wantsMultiInputs =
 8330:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 8331:       clean
 8332:     )
 8333:   if (wantsMultiInputs) return undefined
 8334: 
 8335:   const wantsSuperSerial =
 8336:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 8337:   if (wantsSuperSerial) return undefined
 8338: 
 8339:   const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
 8340:     if (!b || typeof b !== 'object') return false
 8341:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 8342:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 8343:   }
 8344:   const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
 8345:     if (!b || typeof b !== 'object') return false
 8346:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 8347:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 8348:   }
 8349:   const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
 8350:     if (!b || typeof b !== 'object') return false
 8351:     if (String(b.type ?? '').toLowerCase() === 'amp') return true
 8352:     return getModel(String(b.modelId ?? ''))?.category === 'amp'
 8353:   }
 8354: 
 8355:   const wantsMultiLoop =
 8356:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 8357:       clean
 8358:     )
 8359:   const wantsMultiLoopOnFlow0 =
 8360:     wantsMultiLoop &&
 8361:     (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
 8362:       /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
 8363:         clean
 8364:       ))
 8365: 
 8366:   const wantsOneIntoTwo =
 8367:     /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
 8368:       clean
 8369:     ) ||
 8370:     (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
 8371:       /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
 8372:     /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
 8373:       clean
 8374:     )
 8375: 
 8376:   // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
 8377:   if (wantsOneIntoTwo && !wantsMultiLoop) {
 8378:     const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
```

`[lib/server/ai-tools.ts lines 8499..8579]`
```ts
 8499:     }
 8500: 
 8501:     for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
 8502:       const [sIdx, jIdx] = closedSpans[loopIdx]
 8503:       const span = blocks.slice(sIdx + 1, jIdx)
 8504:       const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
 8505:       if (span.length === 0 || p1InSpan.length === 0) {
 8506:         return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
 8507:       }
 8508:     }
 8509:   }
 8510: 
 8511:   return undefined
 8512: }
 8513: 
 8514: export function applyGenerateHelixPreset(
 8515:   input: Record<string, unknown>,
 8516:   opts: ModifyHelixTemplateOptions,
 8517:   onHspGenerated?: (hsp: HspResult) => void
 8518: ): Record<string, unknown> {
 8519:   const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
 8520:   if (lockedGenBlock) {
 8521:     return lockedGenBlock
 8522:   }
 8523:   const isLocal = opts.provider === 'local'
 8524:   const targetVersion = opts.targetVersion || getDefaultVersion()
 8525:   const rawSpec = input as unknown as HighLevelPresetSpec
 8526:   const spec = structuredClone(rawSpec)
 8527:   if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
 8528:     const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
 8529:     const parsedFlows =
 8530:       extractBalancedJsonArray(rawFlowsVal) ?? parseLenientJsonArray(rawFlowsVal)
 8531:     if (Array.isArray(parsedFlows)) {
 8532:       spec.flows = parsedFlows as HighLevelPresetSpec['flows']
 8533:     }
 8534:   }
 8535:   if (Array.isArray(spec.flows)) {
 8536:     spec.flows = coalesceParallelSubflows(spec.flows) as HighLevelPresetSpec['flows']
 8537:   }
 8538:   if (Array.isArray(spec.flows)) {
 8539:     for (const fl of spec.flows) {
 8540:       if (!fl || typeof fl !== 'object') continue
 8541:       const flRec = fl as unknown as Record<string, unknown>
 8542:       if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
 8543:         if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
 8544:           flRec.outputModelId = flRec.inputModelId
 8545:         }
 8546:         flRec.inputModelId = 'C63_InputNone'
 8547:       }
 8548:     }
 8549:   }
 8550:   const genUserIntentText =
 8551:     opts.messages && opts.messages.length > 0
 8552:       ? opts.messages
 8553:           .filter((m) => m.role === 'user')
 8554:           .slice(-2)
 8555:           .map((m) => stripPresetContext(m.content))
 8556:           .join('\n')
 8557:       : stripPresetContext(opts.latestUserMessage ?? '')
 8558:   const userWantsWdw = userRequestsWdwTopology(genUserIntentText)
 8559:   if (spec.topology === 'wdw' && !userWantsWdw) {
 8560:     spec.topology = 'standard'
 8561:   }
 8562:   if (!spec.topology && userWantsWdw) {
 8563:     spec.topology = 'wdw'
 8564:   }
 8565:   const wantsPath1IntoPath2 =
 8566:     !userWantsWdw &&
 8567:     (/\b(?:path\s*1|flow\s*1)\b[\s\S]{0,60}\b(?:into|to|feeds?)\b[\s\S]{0,40}\b(?:path\s*2|flow\s*2)\b/i.test(
 8568:       genUserIntentText
 8569:     ) ||
 8570:       /\bbridged?\s+(?:onto|into|to)\s+(?:path|flow)\s*2[ab]?\b/i.test(genUserIntentText))
 8571:   if (wantsPath1IntoPath2 && Array.isArray(spec.flows) && spec.flows.length >= 2) {
 8572:     const f0Rec = spec.flows[0] as unknown as Record<string, unknown>
 8573:     const f1Rec = spec.flows[1] as unknown as Record<string, unknown>
 8574:     if (!f0Rec.outputModelId || String(f0Rec.outputModelId) === 'C63_OutputHost') {
 8575:       f0Rec.outputModelId = 'P35_OutputPath2A'
 8576:     }
 8577:     if (String(f1Rec.inputModelId ?? '') === 'C63_InputHost') {
 8578:       f1Rec.inputModelId = 'C63_InputNone'
 8579:     }
```

`[lib/server/ai-tools.ts lines 8924..9004]`
```ts
 8924:         }
 8925:       }
 8926:     }
 8927:   }
 8928: 
 8929:   // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
 8930:   const wantsExplicitJoin =
 8931:     !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
 8932:     (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
 8933:       /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
 8934:   const wantsSharedPostJoinCab =
 8935:     /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
 8936:       genUserIntentText
 8937:     )
 8938: 
 8939:   // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
 8940:   if (
 8941:     Array.isArray(spec.flows) &&
 8942:     spec.flows.length >= 1 &&
 8943:     !userWantsWdw &&
 8944:     !userExplicitlyWantsDualInputs &&
 8945:     (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
 8946:     wantsExplicitJoin
 8947:   ) {
 8948:     const cf0 = spec.flows[0]
 8949:     if (cf0 && Array.isArray(cf0.blocks)) {
 8950:       const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8951:         Boolean(
 8952:           b &&
 8953:             (b.type === 'split' ||
 8954:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 8955:         )
 8956:       const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8957:         Boolean(
 8958:           b &&
 8959:             (b.type === 'join' ||
 8960:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 8961:         )
 8962:       const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8963:         String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
 8964:       const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8965:         Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
 8966:       const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8967:         Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))
 8968: 
 8969:       const splitCount = cf0.blocks.filter(isCSplit).length
 8970:       const joinCount = cf0.blocks.filter(isCJoin).length
 8971:       if (splitCount <= 1 && joinCount <= 1) {
 8972:         let mutatedCanonical = false
 8973:         if (cf0.path1InputModelId) {
 8974:           delete cf0.path1InputModelId
 8975:           delete cf0.path1InputParams
 8976:           mutatedCanonical = true
 8977:         }
 8978:         if (spec.flows.length === 1) {
 8979:           if (cf0.path1OutputModelId) {
 8980:             delete cf0.path1OutputModelId
 8981:             delete cf0.path1OutputParams
 8982:             mutatedCanonical = true
 8983:           }
 8984:           cf0.outputModelId = 'C63_OutputHost'
 8985:           if (spec.topology !== 'parallel_join') {
 8986:             spec.topology = 'parallel_join'
 8987:             mutatedCanonical = true
 8988:           }
 8989:         }
 8990: 
 8991:         // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
 8992:         let csIdx = cf0.blocks.findIndex(isCSplit)
 8993:         if (csIdx < 0) {
 8994:           const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
 8995:           const splitModelId =
 8996:             splitPref.flow0SplitModelId ??
 8997:             (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
 8998:               ? 'P35_AppDSPSplitXOver'
 8999:               : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
 9000:                 ? 'P35_AppDSPSplitAB'
 9001:                 : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
 9002:                   ? 'P35_AppDSPSplitDyn'
 9003:                   : 'P35_AppDSPSplitY')
 9004:           const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
```

`[lib/server/ai-tools.ts lines 9657..9737]`
```ts
 9657:           }
 9658:         }
 9659: 
 9660:         if (changedParallelSpan) {
 9661:           for (const b of f0.blocks) {
 9662:             if (b) delete b.position
 9663:           }
 9664:           whammyPreWarnings.push(
 9665:             'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
 9666:           )
 9667:         }
 9668:       }
 9669:     }
 9670:   }
 9671: 
 9672:   // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
 9673:   if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
 9674:     const f0 = spec.flows[0]
 9675:     const f1 = spec.flows[1]
 9676:     if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
 9677:       const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9678:         Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
 9679:       const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9680:         Boolean(
 9681:           b &&
 9682:             (b.type === 'split' ||
 9683:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 9684:         )
 9685:       const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9686:         Boolean(
 9687:           b &&
 9688:             (b.type === 'join' ||
 9689:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 9690:         )
 9691: 
 9692:       f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9693:       f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9694: 
 9695:       const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
 9696:       const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
 9697:       const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
 9698:         ? rawF0P1Out
 9699:         : rawF0Out.startsWith('P35_OutputPath2')
 9700:           ? rawF0Out
 9701:           : 'P35_OutputPath2A'
 9702:       delete f0.path1InputModelId
 9703:       delete f0.path1InputParams
 9704:       f0.outputModelId = 'C63_OutputHost'
 9705:       f0.path1OutputModelId = resolvedWdwBridge
 9706: 
 9707:       const f0CabIdx = f0.blocks.findIndex(
 9708:         (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
 9709:       )
 9710:       const f0AmpIdx = f0.blocks.findIndex(
 9711:         (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
 9712:       )
 9713:       const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
 9714:       if (f0Pivot >= 0) {
 9715:         const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
 9716:         f0.blocks = f0.blocks.filter((b, idx) => {
 9717:           if (idx <= f0Pivot || !b) return true
 9718:           const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
 9719:           if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
 9720:             hoistedDryWet.push({ ...b })
 9721:             return false
 9722:           }
 9723:           return true
 9724:         })
 9725:         if (hoistedDryWet.length > 0) {
 9726:           f1.blocks.push(...hoistedDryWet)
 9727:         }
 9728:       }
 9729: 
 9730:       let hasUnclosedF0Split = false
 9731:       for (const b of f0.blocks) {
 9732:         if (isWdwSplit(b)) hasUnclosedF0Split = true
 9733:         else if (isWdwJoin(b)) hasUnclosedF0Split = false
 9734:       }
 9735:       if (!hasUnclosedF0Split) {
 9736:         f0.blocks.push({
 9737:           modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
```

`[lib/server/ai-tools.ts lines 10571..10651]`
```ts
10571: 
10572: export function extractUserToneSubject(userPrompt?: string): string {
10573:   if (!userPrompt) return ''
10574:   let s = userPrompt.trim()
10575:   s = s.replace(/\(\s*\d+:\d+\s*(?:to|-|–)\s*\d+:\d+\s*\)/gi, ' ')
10576:   const mSim = s.match(/\b(?:similar\s+to|like|based\s+on|inspired\s+by|emulat(?:e|es|ing)|simulat(?:e|es|ing))\s+(?:the\s+)?(.+)/i)
10577:   if (mSim?.[1]) {
10578:     s = mSim[1]
10579:   } else {
10580:     s = s.replace(/^(?:please\s+)?(?:create|make|build|generate|give\s+me)\s+(?:a\s+|an\s+|the\s+)?(?:guitar\s+)?(?:tone|sound|preset|patch)\s+(?:for|of|in\s+the\s+style\s+of)?\s*/i, '')
10581:   }
10582:   s = s.replace(/[.?!]+$/, '').replace(/\s+/g, ' ').trim()
10583:   return s.slice(0, 120)
10584: }
10585: 
10586: export function anchorRigSearchQueryToUserPrompt(
10587:   rawQuery: string,
10588:   userPrompt?: string
10589: ): { query: string; corrected: boolean; userSubject: string; missingAnchorTokens: string[] } {
10590:   const cleanedRaw = rawQuery.replace(/\s+/g, ' ').trim()
10591:   const userSubject = extractUserToneSubject(userPrompt)
10592:   if (!userSubject) {
10593:     return { query: cleanedRaw, corrected: false, userSubject: '', missingAnchorTokens: [] }
10594:   }
10595: 
10596:   const byMatch = userSubject.match(/\bby\s+([^,(.\n]{2,60})/i)
10597:   const artistFragment = byMatch?.[1]?.trim() ?? ''
10598:   const anchorSource = artistFragment || userSubject
10599:   const anchorTokens = anchorSource
10600:     .split(/[^A-Za-z0-9À-ÖØ-öø-ÿ']+/)
10601:     .map((t) => t.trim())
10602:     .filter((t) => t.length >= 4 && !RIG_QUERY_STOPWORDS.has(t.toLowerCase()))
10603: 
10604:   const normRaw = cleanedRaw.toLowerCase()
10605:   const missingAnchorTokens = anchorTokens.filter((tok) => !normRaw.includes(tok.toLowerCase()))
10606: 
10607:   // Rewrite query if the model dropped the user's explicit artist ("by Malmsteen") or most subject keywords
10608:   const droppedExplicitArtist = Boolean(artistFragment) && missingAnchorTokens.length > 0
10609:   const droppedMajoritySubject =
10610:     anchorTokens.length >= 2 && missingAnchorTokens.length >= Math.ceil(anchorTokens.length * 0.6)
10611: 
10612:   if (droppedExplicitArtist || droppedMajoritySubject) {
10613:     const cleanSubject = userSubject.replace(/\b(?:1st|2nd|3rd)\s+solo\b/gi, 'solo').replace(/\s+/g, ' ').trim()
10614:     return {
10615:       query: `${cleanSubject} guitar rig amp pedals tone`,
10616:       corrected: true,
10617:       userSubject,
10618:       missingAnchorTokens,
10619:     }
10620:   }
10621:   return { query: cleanedRaw, corrected: false, userSubject, missingAnchorTokens: [] }
10622: }
10623: 
10624: function stripHtmlTagsBasic(html: string): string {
10625:   return html
10626:     .replace(/<[^>]+>/g, ' ')
10627:     .replace(/&amp;/g, '&')
10628:     .replace(/&quot;/g, '"')
10629:     .replace(/&#39;|&apos;/g, "'")
10630:     .replace(/&lt;/g, '<')
10631:     .replace(/&gt;/g, '>')
10632:     .replace(/&nbsp;/g, ' ')
10633:     .replace(/\s+/g, ' ')
10634:     .trim()
10635: }
10636: 
10637: async function fetchZeroKeyRigFallback(
10638:   query: string,
10639:   userSubject: string
10640: ): Promise<{ text: string; sources: { title: string; url: string }[] }> {
10641:   const sources: { title: string; url: string }[] = []
10642:   const snippets: string[] = []
10643:   const seenUrls = new Set<string>()
10644:   const headers = {
10645:     'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
10646:     Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
10647:   }
10648: 
10649:   // Fallback 1: DuckDuckGo Lite endpoint
10650:   try {
10651:     const ctrl = new AbortController()
```

`[lib/server/ai-tools.ts lines 11619..11699]`
```ts
11619:   const latestUserMessageForSetup = getLatestUserMessage(opts.messages)
11620:   const preSeededPromptModelIds =
11621:     opts.provider === 'local' && !opts.currentPresetDocument
11622:       ? extractPromptVerifiedCatalogIds(latestUserMessageForSetup, opts.targetVersion)
11623:       : []
11624:   const hasPreSeededFastPath = preSeededPromptModelIds.length >= 8
11625:   const isDenseLocalGrid =
11626:     opts.provider === 'local' &&
11627:     isLocalDenseGridRequest(latestUserMessageForSetup, preSeededPromptModelIds.length)
11628:   const localPreSeededFastPathNote = hasPreSeededFastPath
11629:     ? `\n\nFAST-PATH OVERRIDE (${preSeededPromptModelIds.length} VERIFIED CATALOG MODEL IDs ALREADY PROVIDED IN USER PROMPT): Every modelId named in the user prompt is ALREADY catalog-verified for Helix Stadium Native v${opts.targetVersion || getDefaultVersion()}. SKIP \`search_rig_tone\`, \`search_helix_models\`, \`list_helix_models\`, and \`get_helix_model_params\` completely—call \`generate_helix_preset\` IMMEDIATELY on Turn 1 using those exact modelIds and concise non-default \`params\` maps so the full JSON fits cleanly without truncation.`
11630:     : ''
11631: 
11632:   const systemContent =
11633:     opts.provider === 'local'
11634:       ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}${localPreSeededFastPathNote}`
11635:       : `${opts.systemInstruction}${lockStructureRules}`
11636: 
11637:   const conversation: Array<Record<string, unknown>> = [
11638:     { role: 'system', content: systemContent },
11639:     ...opts.messages.map((m) => ({ role: m.role, content: m.content })),
11640:   ]
11641: 
11642:   const collectedSources: { title: string; url: string }[] = []
11643:   let generatedHsp: HspResult | undefined
11644:   let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
11645:   const latestUserMessage = getLatestUserMessage(opts.messages)
11646:   let finalText = ''
11647: 
11648:   const endpoint =
11649:     opts.provider === 'local' && opts.localBaseUrl
11650:       ? `${opts.localBaseUrl.replace(/\/+$/, '')}/chat/completions`
11651:       : 'https://api.openai.com/v1/chat/completions'
11652: 
11653:   const maxTurns = opts.provider === 'local' ? 16 : 12
11654:   let localWebSearchCalls = 0
11655:   let localDiscoveryTurns = 0
11656:   let localBlockedDiscoveryTurns = 0
11657:   let localDiscoveryCalls = hasPreSeededFastPath ? 7 : 0
11658:   const seenLocalDiscoveryKeys = new Set<string>()
11659:   let localParamTurns = preSeededPromptModelIds.length >= 16 ? 2 : 0
11660:   const seenLocalParamModelIds = new Set<string>(
11661:     preSeededPromptModelIds.map((id) => id.toLowerCase())
11662:   )
11663:   let localModifySaves = 0
11664:   let lastLocalSaveSignature = ''
11665:   let stopLocalToolLoop = false
11666:   let clarificationRequested = false
11667:   let pendingClarification: Record<string, unknown> | undefined
11668:   let endedOnEmptyAssistantTurn = false
11669:   // [hx-local-toolchoice-rescue]
11670:   let localTruncationRetried = false
11671:   let localIncompletePresetRetried = false
11672:   let localObjectToolChoiceSupported = true
11673:   const localLoopStartMs = Date.now()
11674:   const localMaxWallMs = Math.max(60_000, Number(process.env.HX_LOCAL_MAX_WALL_MS || 480_000))
11675: 
11676:   for (let turn = 0; turn < maxTurns; turn++) {
11677:     if (opts.provider === 'local' && turn > 0 && Date.now() - localLoopStartMs > localMaxWallMs) {
11678:       console.warn(`[chat] local wall-clock budget exceeded (${Math.round((Date.now() - localLoopStartMs) / 1000)}s > ${Math.round(localMaxWallMs / 1000)}s); stopping loop`)
11679:       break
11680:     }
11681:     const wasClarificationTurn = clarificationRequested
11682:     const targetLocalSaveToolName = activePresetDoc
11683:       ? 'modify_helix_template'
11684:       : 'generate_helix_preset'
11685:     const forceLocalSaveToolChoice =
11686:       opts.provider === 'local' &&
11687:       localObjectToolChoiceSupported &&
11688:       !clarificationRequested &&
11689:       !generatedHsp &&
11690:       tools.some((t) => t.function.name === targetLocalSaveToolName) &&
11691:       ((localDiscoveryCalls >= 7 && (localParamTurns >= 2 || localBlockedDiscoveryTurns >= 1)) ||
11692:         (hasPreSeededFastPath && turn >= 1) ||
11693:         turn >= maxTurns - 2)
11694:     if (forceLocalSaveToolChoice) {
11695:       console.log(
11696:         `[local-budget-guard] turn=${turn} forcing tool_choice=${targetLocalSaveToolName} (discoveryCalls=${localDiscoveryCalls}, blockedDiscoveryTurns=${localBlockedDiscoveryTurns}, paramTurns=${localParamTurns}, preSeeded=${preSeededPromptModelIds.length})`
11697:       )
11698:     }
11699:     const localMaxTokens = isDenseLocalGrid
```

`[lib/server/ai-tools.ts lines 12379..12679]`
```ts
12379:     } else {
12380:       finalText =
12381:         'Unable to complete preset generation within the turn limit. Try a more specific prompt or check the selected model.'
12382:     }
12383:   }
12384: 
12385:   return {
12386:     message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
12387:     ...(generatedHsp ? { hsp: generatedHsp } : {}),
12388:     ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
12389:   }
12390: }
12391: 
12392: const RETIRED_GEMINI_MODEL_RE = /^(?:models\/)?gemini-(?:1\.|2\.[05])/i
12393: 
12394: export function normalizeCloudModelForProvider(provider: AiProvider, rawModel?: string): string {
12395:   const cleaned = (rawModel ?? '').trim().replace(/^models\//i, '')
12396:   if (provider === 'gemini') {
12397:     if (!cleaned || RETIRED_GEMINI_MODEL_RE.test(cleaned)) {
12398:       return 'gemini-3.5-flash-lite'
12399:     }
12400:     return cleaned
12401:   }
12402:   if (provider === 'anthropic') {
12403:     return cleaned || 'claude-sonnet-4-6'
12404:   }
12405:   if (provider === 'openai') {
12406:     return cleaned || 'gpt-5-mini'
12407:   }
12408:   return cleaned || 'qwen3.5'
12409: }
12410: 
12411: export function getCloudModelFallbackChain(provider: AiProvider, primaryModel: string): string[] {
12412:   const normPrimary = normalizeCloudModelForProvider(provider, primaryModel)
12413:   const defaults: Record<AiProvider, string[]> = {
12414:     gemini: ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'],
12415:     openai: ['gpt-5-mini', 'gpt-4.1-mini', 'gpt-4.1'],
12416:     anthropic: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
12417:     local: [],
12418:   }
12419:   const seen = new Set<string>()
12420:   const out: string[] = []
12421:   for (const cand of [normPrimary, ...defaults[provider]]) {
12422:     const m = normalizeCloudModelForProvider(provider, cand)
12423:     if (m && !seen.has(m)) {
12424:       seen.add(m)
12425:       out.push(m)
12426:     }
12427:   }
12428:   return out
12429: }
12430: 
12431: export interface CloudErrorClassification {
12432:   shouldRetrySameModel: boolean
12433:   shouldFallbackModel: boolean
12434:   shouldFallbackProvider: boolean
12435:   statusCode?: number
12436:   reason: string
12437: }
12438: 
12439: export function classifyCloudFallbackError(err: unknown): CloudErrorClassification {
12440:   const errObj = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>
12441:   const msg = err instanceof Error ? err.message : String(err ?? '')
12442:   let statusCode: number | undefined =
12443:     typeof errObj.status === 'number'
12444:       ? errObj.status
12445:       : typeof errObj.statusCode === 'number'
12446:         ? errObj.statusCode
12447:         : undefined
12448:   if (statusCode === undefined) {
12449:     const codeMatch =
12450:       /"code"\s*:\s*(4\d\d|5\d\d)\b/.exec(msg) ??
12451:       /\bAPI error \((4\d\d|5\d\d)\)/i.exec(msg) ??
12452:       /\bstatus(?:Code)?[:=\s]+(4\d\d|5\d\d)\b/i.exec(msg)
12453:     if (codeMatch) statusCode = Number(codeMatch[1])
12454:   }
12455: 
12456:   const isRateOrQuotaText =
12457:     /resource_exhausted|rate[\s_-]*limit|too many requests|quota|overloaded|high demand|capacity|busy|temporarily unavailable|overloaded_error/i.test(
12458:       msg
12459:     )
12460:   const isAuthError =
12461:     statusCode === 401 ||
12462:     (statusCode === 403 && !isRateOrQuotaText) ||
12463:     /api_key_invalid|invalid[\s_-]*(?:x-)?api[\s_-]*key|incorrect api key|authentication_error|api key not valid|unauthorized/i.test(
12464:       msg
12465:     )
12466:   if (isAuthError) {
12467:     return {
12468:       shouldRetrySameModel: false,
12469:       shouldFallbackModel: false,
12470:       shouldFallbackProvider: true,
12471:       statusCode,
12472:       reason: 'auth_error',
12473:     }
12474:   }
12475: 
12476:   const isModelUnavailable =
12477:     statusCode === 404 ||
12478:     /not_found|no longer available|model_not_found|does not exist|unsupported model|is not found for api version/i.test(
12479:       msg
12480:     )
12481:   if (isModelUnavailable) {
12482:     return {
12483:       shouldRetrySameModel: false,
12484:       shouldFallbackModel: true,
12485:       shouldFallbackProvider: true,
12486:       statusCode: statusCode ?? 404,
12487:       reason: 'model_unavailable',
12488:     }
12489:   }
12490: 
12491:   const isHardQuota =
12492:     /exceeded your current quota|insufficient_quota|billing_hard_limit|generaterequestsperday|perday|daily limit/i.test(
12493:       msg
12494:     )
12495:   if (isHardQuota) {
12496:     return {
12497:       shouldRetrySameModel: false,
12498:       shouldFallbackModel: true,
12499:       shouldFallbackProvider: true,
12500:       statusCode: statusCode ?? 429,
12501:       reason: 'quota_exhausted',
12502:     }
12503:   }
12504: 
12505:   const isBusyOrTransient =
12506:     (statusCode !== undefined && [408, 429, 500, 502, 503, 504, 529].includes(statusCode)) ||
12507:     isRateOrQuotaText ||
12508:     /unavailable|internal error|bad gateway|gateway timeout|fetch failed|etimedout|econnreset/i.test(
12509:       msg
12510:     )
12511:   if (isBusyOrTransient) {
12512:     return {
12513:       shouldRetrySameModel: true,
12514:       shouldFallbackModel: true,
12515:       shouldFallbackProvider: true,
12516:       statusCode,
12517:       reason: 'provider_busy',
12518:     }
12519:   }
12520: 
12521:   return {
12522:     shouldRetrySameModel: false,
12523:     shouldFallbackModel: false,
12524:     shouldFallbackProvider: false,
12525:     statusCode,
12526:     reason: 'non_retriable',
12527:   }
12528: }
12529: 
12530: async function dispatchSingleProviderChat(opts: RunChatOptions): Promise<RunChatResult> {
12531:   if (opts.provider === 'anthropic') return runAnthropicChat(opts)
12532:   if (opts.provider === 'openai' || opts.provider === 'local') return runOpenAIChat(opts)
12533:   return runGeminiChat(opts)
12534: }
12535: 
12536: export async function executeCloudChatWithFallback(
12537:   opts: RunChatOptions,
12538:   runnerOverride?: (attemptOpts: RunChatOptions) => Promise<RunChatResult>
12539: ): Promise<RunChatResult> {
12540:   const runner = runnerOverride ?? dispatchSingleProviderChat
12541:   const primaryModel = normalizeCloudModelForProvider(opts.provider, opts.model)
12542:   const normalizedBaseOpts: RunChatOptions = { ...opts, model: primaryModel }
12543: 
12544:   if (opts.provider === 'local' || opts.enableCloudFallback === false) {
12545:     const directRes = await runner(normalizedBaseOpts)
12546:     return {
12547:       ...directRes,
12548:       activeProvider: opts.provider,
12549:       activeModel: primaryModel,
12550:       fallbackUsed: false,
12551:     }
12552:   }
12553: 
12554:   const candidates: CloudFallbackTarget[] = []
12555:   const seenKey = new Set<string>()
12556:   const pushCandidate = (t: CloudFallbackTarget) => {
12557:     if (t.provider !== 'local' && !t.apiKey?.trim()) return
12558:     const normM =
12559:       t.provider === 'local'
12560:         ? t.model.trim() || 'qwen3.5'
12561:         : normalizeCloudModelForProvider(t.provider, t.model)
12562:     const key = `${t.provider}::${normM}`
12563:     if (!seenKey.has(key)) {
12564:       seenKey.add(key)
12565:       candidates.push({ ...t, model: normM })
12566:     }
12567:   }
12568: 
12569:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel)) {
12570:     pushCandidate({ provider: opts.provider, model: m, apiKey: opts.apiKey })
12571:   }
12572:   for (const sec of opts.secondaryTargets ?? []) {
12573:     if (sec.provider === 'local') {
12574:       pushCandidate({
12575:         provider: 'local',
12576:         model: sec.model,
12577:         apiKey: sec.apiKey || 'local-llm',
12578:         localBaseUrl: sec.localBaseUrl,
12579:       })
12580:     } else {
12581:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
12582:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
12583:       }
12584:     }
12585:   }
12586: 
12587:   const fallbackEvents: CloudFallbackEvent[] = []
12588:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
12589:   let idx = 0
12590:   let lastError: unknown
12591: 
12592:   while (idx < candidates.length) {
12593:     const cand = candidates[idx]
12594:     const attemptOpts: RunChatOptions = {
12595:       ...normalizedBaseOpts,
12596:       provider: cand.provider,
12597:       model: cand.model,
12598:       apiKey: cand.apiKey,
12599:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
12600:     }
12601: 
12602:     let retriedSame = false
12603:     while (true) {
12604:       try {
12605:         const res = await runner(attemptOpts)
12606:         return {
12607:           ...res,
12608:           activeProvider: cand.provider,
12609:           activeModel: cand.model,
12610:           fallbackUsed: fallbackEvents.length > 0,
12611:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
12612:         }
12613:       } catch (err) {
12614:         lastError = err
12615:         const cls = classifyCloudFallbackError(err)
12616:         if (cls.shouldRetrySameModel && !retriedSame) {
12617:           retriedSame = true
12618:           console.log(
12619:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
12620:           )
12621:           if (retryDelay > 0) {
12622:             await new Promise((r) => setTimeout(r, retryDelay))
12623:           }
12624:           opts.onFallbackAttemptReset?.()
12625:           continue
12626:         }
12627: 
12628:         let nextIdx = -1
12629:         if (cls.shouldFallbackModel) {
12630:           if (idx + 1 < candidates.length) nextIdx = idx + 1
12631:         } else if (cls.shouldFallbackProvider) {
12632:           for (let j = idx + 1; j < candidates.length; j++) {
12633:             if (candidates[j].provider !== cand.provider) {
12634:               nextIdx = j
12635:               break
12636:             }
12637:           }
12638:         }
12639: 
12640:         if (nextIdx < 0) {
12641:           throw err
12642:         }
12643: 
12644:         const nextCand = candidates[nextIdx]
12645:         const ev: CloudFallbackEvent = {
12646:           fromProvider: cand.provider,
12647:           fromModel: cand.model,
12648:           toProvider: nextCand.provider,
12649:           toModel: nextCand.model,
12650:           reason: cls.reason,
12651:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
12652:         }
12653:         fallbackEvents.push(ev)
12654:         console.log(
12655:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
12656:         )
12657:         opts.onFallbackAttemptReset?.()
12658:         idx = nextIdx
12659:         break
12660:       }
12661:     }
12662:   }
12663: 
12664:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
12665: }
12666: 
12667: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
12668:   const res = await executeCloudChatWithFallback(opts)
12669: 
12670:   if (res.hsp?.summary) {
12671:     const latestUserText = stripPresetContext(
12672:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
12673:     )
12674:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
12675:       isFreshGenerate: !opts.currentPresetDocument,
12676:     })
12677:   }
12678:   return res
12679: }
```

### `lib/server/hsp-encoder.ts` Slices (total 2050 lines)

`[lib/server/hsp-encoder.ts lines 1..60]`
```ts
    1: import {
    2:   HspBlock,
    3:   HspBlockType,
    4:   HspDocument,
    5:   HspFlow,
    6:   HspParamValue,
    7:   HspSlot,
    8:   HspSnapshot,
    9:   serializeHspDocument,
   10:   validateHspDocument,
   11: } from './helix-schema'
   12: import {
   13:   isUnsupportedHardwareLoopOrLooperModel,
   14:   isInternalNonSelectableModel,
   15:   isBassCabModel,
   16:   isLegacyPre350CabModelId,
   17:   isRightSlotNoCabSpecifier,
   18:   resolveLegacyPre350CabModel,
   19:   getModel,
   20:   isKnownMonoCollapseFxModel,
   21:   isModelAllowedForVersion,
   22:   isStereoEffectModel,
   23:   normalizeRoutingModelAlias,
   24:   resolveChannelSiblingModel,
   25:   validateAndClampParams,
   26: } from './helix-catalog'
   27: 
   28: export interface HighLevelSlotSpec {
   29:   modelId: string
   30:   params?: Record<string, number | boolean | string>
   31: }
   32: 
   33: export interface HighLevelBlockSpec {
   34:   modelId: string
   35:   type?: HspBlockType
   36:   enabled?: boolean
   37:   path?: 0 | 1
   38:   position?: number
   39:   params?: Record<string, number | boolean | string>
   40:   /** Optional second slot for dual-cab blocks */
   41:   dualCabSlot?: HighLevelSlotSpec
   42: }
   43: 
   44: export interface HighLevelInputParams {
   45:   Trim?: number
   46:   noiseGate?: boolean
   47:   threshold?: number
   48:   decay?: number
   49: }
   50: 
   51: export interface HighLevelOutputParams {
   52:   gain?: number
   53:   pan?: number
   54: }
   55: 
   56: export interface HighLevelFlowSpec {
   57:   blocks: HighLevelBlockSpec[]
   58:   inputModelId?: string
   59:   inputParams?: HighLevelInputParams
   60:   path1InputModelId?: string
```

`[lib/server/hsp-encoder.ts lines 656..748]`
```ts
  656:       }
  657:       flows.splice(mergeIdx, 2, combined)
  658:     }
  659:     warnings.push(
  660:       `Coalesced ${origCount} sub-branch flow entries into Helix Stadium Native's 2-flow (Path 1 / Path 2) grid.`
  661:     )
  662:   }
  663: 
  664:   for (const fl of flows) {
  665:     rebalanceClosedDualAmpSpans(fl.blocks ?? [], warnings)
  666:   }
  667: 
  668:   return flows.slice(0, 2)
  669: }
  670: 
  671: export function encodeHspPreset(
  672:   spec: HighLevelPresetSpec,
  673:   targetVersion?: string
  674: ): EncodeHspResult {
  675:   const tempo = typeof spec.tempo === 'number' && Number.isFinite(spec.tempo) ? spec.tempo : 120
  676:   const warnings: string[] = []
  677:   let flowsSpec: HighLevelFlowSpec[] = normalizeIncomingFlowsSpec(
  678:     (spec as unknown as { flows?: unknown }).flows,
  679:     warnings
  680:   )
  681: 
  682:   // Auto-promote flat 1-flow specs into a true 2-Flow 3-Bus Kill-Dry W/D/W rig when topology === 'wdw'
  683:   if (spec.topology === 'wdw' && flowsSpec.length === 1) {
  684:     const srcBlocks = flowsSpec[0].blocks ?? []
  685:     const cabIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'cab')
  686:     const ampIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'amp')
  687:     const pivotIdx = cabIdx >= 0 ? cabIdx : ampIdx
  688:     const coreBlocks: HighLevelBlockSpec[] = []
  689:     const wetCandidates: HighLevelBlockSpec[] = []
  690:     const explicitSplits: HighLevelBlockSpec[] = []
  691: 
  692:     srcBlocks.forEach((blk, idx) => {
  693:       const normBlkId = normalizeRoutingModelAlias(blk.modelId)
  694:       const m = getModel(normBlkId)
  695:       const bType = inferBlockType(normBlkId, blk.type)
  696:       if (bType === 'split') {
  697:         explicitSplits.push({ ...blk, modelId: normBlkId, type: 'split' })
  698:         return
  699:       }
  700:       const isPostCoreWet =
  701:         pivotIdx >= 0 &&
  702:         idx > pivotIdx &&
  703:         bType === 'fx' &&
  704:         normBlkId !== 'VIC_DelayPolySustain' &&
  705:         (m?.category === 'delay' || m?.category === 'reverb' || m?.category === 'modulation')
  706:       if (isPostCoreWet) {
  707:         wetCandidates.push({ ...blk, modelId: normBlkId })
  708:       } else {
  709:         coreBlocks.push({ ...blk, modelId: normBlkId, path: 0, position: undefined })
  710:       }
  711:     })
  712: 
  713:     if (wetCandidates.length === 0) {
  714:       wetCandidates.push(
  715:         {
  716:           modelId: 'HD2_DelayCrissCrossStereo',
  717:           type: 'fx',
  718:           enabled: true,
  719:           params: {
  720:             Mix: 1.0,
  721:             Level: -6,
  722:             TempoSync1: true,
  723:             TempoSync2: true,
  724:             SyncSelect1: 6,
  725:             SyncSelect2: 8,
  726:             PanA: 0,
  727:             PanB: 1,
  728:             Headroom: 0,
  729:           },
  730:         },
  731:         {
  732:           modelId: 'VIC_ReverbRotatingStereo',
  733:           type: 'fx',
  734:           enabled: true,
  735:           params: {
  736:             Mix: 1.0,
  737:             Level: -6,
  738:             Decay: 3.6,
  739:             Predelay: 0.032,
  740:             LowCut: 180,
  741:             HighCut: 8500,
  742:           },
  743:         }
  744:       )
  745:     } else if (wetCandidates.length === 1) {
  746:       const onlyCat = getModel(wetCandidates[0].modelId)?.category
  747:       wetCandidates.push(
  748:         onlyCat === 'reverb'
```

`[lib/server/hsp-encoder.ts lines 842..922]`
```ts
  842:         blocks: coreBlocks,
  843:       },
  844:       {
  845:         inputModelId: 'C63_InputNone',
  846:         ...(usesDual2ABBridge ? { path1InputModelId: 'C63_InputNone' } : {}),
  847:         outputModelId: 'C63_OutputHost',
  848:         outputParams: { gain: 0, pan: 0.5 },
  849:         path1OutputModelId: 'C63_OutputHost',
  850:         path1OutputParams: { gain: 0, pan: 0.5 },
  851:         blocks: flow1Blocks,
  852:       },
  853:     ]
  854:     warnings.push(
  855:       'Restructured preset into a 2-Flow 3-Bus Kill-Dry Wet/Dry/Wet rig (Flow 1 Dry Host + Path 1B->Flow 2 Dual Mix=1.0 Wet Buses).'
  856:     )
  857:   } else if (spec.topology === 'wdw' && flowsSpec.length === 2) {
  858:     const f0Blocks = flowsSpec[0].blocks ?? []
  859:     const f0SplitIdx = f0Blocks.findIndex(
  860:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
  861:     )
  862:     if (f0SplitIdx >= 0 && spec.flow0SplitModelId) {
  863:       const existingSplit = f0Blocks[f0SplitIdx]
  864:       f0Blocks[f0SplitIdx] = buildResolvedSplitBlockSpec(
  865:         spec.flow0SplitModelId,
  866:         { ...(existingSplit.params ?? {}), ...(spec.flow0SplitParams ?? {}) },
  867:         existingSplit.position ?? 12,
  868:         'P35_AppDSPSplitAB'
  869:       )
  870:     } else if (
  871:       f0SplitIdx < 0 &&
  872:       !(flowsSpec[0].outputModelId && normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2'))
  873:     ) {
  874:       f0Blocks.push(
  875:         buildResolvedSplitBlockSpec(
  876:           spec.flow0SplitModelId,
  877:           spec.flow0SplitParams,
  878:           12,
  879:           'P35_AppDSPSplitAB'
  880:         )
  881:       )
  882:       flowsSpec[0].blocks = f0Blocks
  883:     }
  884:     const f1Blocks = flowsSpec[1].blocks ?? []
  885:     const f1SplitIdx = f1Blocks.findIndex(
  886:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
  887:     )
  888:     if (f1SplitIdx >= 0 && spec.flow1SplitModelId) {
  889:       const existingF1Split = f1Blocks[f1SplitIdx]
  890:       f1Blocks[f1SplitIdx] = buildResolvedSplitBlockSpec(
  891:         spec.flow1SplitModelId,
  892:         { ...(existingF1Split.params ?? {}), ...(spec.flow1SplitParams ?? {}) },
  893:         existingF1Split.position ?? 2,
  894:         'P35_AppDSPSplitY'
  895:       )
  896:     }
  897:     if (!flowsSpec[0].path1OutputModelId) {
  898:       flowsSpec[0].path1OutputModelId =
  899:         flowsSpec[0].outputModelId &&
  900:         normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2')
  901:           ? normalizeRoutingModelAlias(flowsSpec[0].outputModelId)
  902:           : 'P35_OutputPath2A'
  903:     } else {
  904:       flowsSpec[0].path1OutputModelId = normalizeRoutingModelAlias(flowsSpec[0].path1OutputModelId)
  905:     }
  906:     if (
  907:       !flowsSpec[0].outputModelId ||
  908:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2') ||
  909:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId) === 'P35_OutputNone'
  910:     ) {
  911:       flowsSpec[0].outputModelId = 'C63_OutputHost'
  912:     }
  913:     const f1HasSplitNoJoin =
  914:       (flowsSpec[1].blocks ?? []).some(
  915:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
  916:       ) &&
  917:       !(flowsSpec[1].blocks ?? []).some(
  918:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'join'
  919:       )
  920:     if (f1HasSplitNoJoin) {
  921:       flowsSpec[1].outputModelId = 'C63_OutputHost'
  922:       if (!flowsSpec[1].path1OutputModelId || normalizeRoutingModelAlias(flowsSpec[1].path1OutputModelId) === 'P35_OutputNone') {
```

`[lib/server/hsp-encoder.ts lines 1910..2050]`
```ts
 1910:       if (rb.type === 'split' && rb.assignedKey) {
 1911:         openOrigin = { kind: 'split', key: rb.assignedKey, pos: rb.position }
 1912:       } else if (rb.type === 'join' && rb.assignedKey) {
 1913:         const joinKey = rb.assignedKey
 1914:         if (openOrigin && flow[openOrigin.key] && flow[joinKey]) {
 1915:           flow[openOrigin.key].endpoint = joinKey
 1916:           flow[joinKey].endpoint = openOrigin.key
 1917:           if (openOrigin.kind === 'split') {
 1918:             const firstSpanPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 1919:               .filter(
 1920:                 (sb) =>
 1921:                   sb.path === 1 &&
 1922:                   sb.position >= openOrigin!.pos &&
 1923:                   sb.position <= rb.position
 1924:               )
 1925:               .sort((a, b) => a.position - b.position)[0]
 1926:             if (firstSpanPath1Blk?.assignedKey) {
 1927:               flow[openOrigin.key].branch = firstSpanPath1Blk.assignedKey
 1928:             }
 1929:           }
 1930:         }
 1931:         openOrigin = undefined
 1932:       }
 1933:     }
 1934:     const hasUnmergedPathB = Boolean(openOrigin)
 1935: 
 1936:     if (hasUnmergedPathB) {
 1937:       const nextFlowUsesBridgeInput =
 1938:         flowIdx === 0 &&
 1939:         flowsSpec.length === 2 &&
 1940:         (!flowsSpec[1].inputModelId ||
 1941:           flowsSpec[1].inputModelId === 'C63_InputNone' ||
 1942:           flowsSpec[1].path1InputModelId === 'C63_InputNone')
 1943:       let resolvedPath1OutModel =
 1944:         flowSpec.path1OutputModelId ??
 1945:         (nextFlowUsesBridgeInput && !path1HasBlocks ? 'P35_OutputPath2A' : 'C63_OutputHost')
 1946:       if (
 1947:         /^P35_OutputPath2(?:A|B|A_B)$/.test(resolvedPath1OutModel) &&
 1948:         (flowsSpec.length < 2 || flowIdx !== 0)
 1949:       ) {
 1950:         warnings.push(
 1951:           `Replaced orphan cross-flow path1 output "${resolvedPath1OutModel}" on flow[${flowIdx}] with "C63_OutputHost" (no target flow[1]).`
 1952:         )
 1953:         resolvedPath1OutModel = 'C63_OutputHost'
 1954:       }
 1955: 
 1956:       if (flowIdx === 0) {
 1957:         resolvedFlow0Path1OutModel = resolvedPath1OutModel
 1958:       }
 1959: 
 1960:       const path1OutKey = nextKey()
 1961:       const endpointKey = openOrigin?.key ?? path1InKey
 1962: 
 1963:       flow[path1OutKey] = {
 1964:         '@enabled': { value: true },
 1965:         ...(endpointKey ? { endpoint: endpointKey } : {}),
 1966:         harness: { '@enabled': { value: true } },
 1967:         path: 1,
 1968:         position: 13,
 1969:         slot: [
 1970:           {
 1971:             model: resolvedPath1OutModel,
 1972:             params: toParamMap(resolvedPath1OutModel, {
 1973:               gain: flowSpec.path1OutputParams?.gain ?? 0,
 1974:               pan: flowSpec.path1OutputParams?.pan ?? 0.5,
 1975:             }),
 1976:           },
 1977:         ],
 1978:         type: 'output',
 1979:       }
 1980: 
 1981:       if (openOrigin && flow[openOrigin.key]) {
 1982:         flow[openOrigin.key].endpoint = path1OutKey
 1983:         if (openOrigin.kind === 'split') {
 1984:           const firstPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 1985:             .filter((sb) => sb.path === 1 && sb.position >= openOrigin!.pos)
 1986:             .sort((a, b) => a.position - b.position)[0]
 1987:           if (firstPath1Blk?.assignedKey) {
 1988:             flow[openOrigin.key].branch = firstPath1Blk.assignedKey
 1989:           }
 1990:         }
 1991:       } else if (path1InKey && flow[path1InKey] && !flow[path1InKey].endpoint) {
 1992:         flow[path1InKey].endpoint = path1OutKey
 1993:       }
 1994:     }
 1995: 
 1996:     return flow
 1997:   })
 1998: 
 1999:   const snapshots: HspSnapshot[] = Array.from({ length: 8 }, (_, idx) => {
 2000:     const custom = spec.snapshots?.[idx]
 2001:     return {
 2002:       name: custom?.name ?? `Snapshot ${idx + 1}`,
 2003:       color: custom?.color ?? 0,
 2004:       source: idx,
 2005:       tempo: custom?.tempo ?? tempo,
 2006:       valid: custom?.valid ?? true,
 2007:     }
 2008:   })
 2009: 
 2010:   const doc: HspDocument = {
 2011:     meta: {
 2012:       device_id: 2490624,
 2013:       device_version: 0,
 2014:       date: Math.floor(Date.now() / 1000),
 2015:       name: spec.name.trim() || 'Untitled Preset',
 2016:     },
 2017:     preset: {
 2018:       cursor: { flow: 0, path: 0, position: 1 },
 2019:       flow: builtFlows,
 2020:       params: {
 2021:         activesnapshot: spec.activeSnapshot ?? 0,
 2022:         inputlevel: spec.inputLevel ?? 0,
 2023:         outputlevel: spec.outputLevel ?? 0,
 2024:         inst1Z: spec.inst1Z ?? 'FirstBlock',
 2025:         inst2Z: spec.inst2Z ?? 'FirstBlock',
 2026:         tempo,
 2027:       },
 2028:       snapshots,
 2029:     },
 2030:   }
 2031: 
 2032:   const validation = validateHspDocument(doc)
 2033:   if (!validation.valid) {
 2034:     return {
 2035:       ok: false,
 2036:       document: doc,
 2037:       errors: validation.errors,
 2038:       ...(warnings.length > 0 ? { warnings } : {}),
 2039:     }
 2040:   }
 2041: 
 2042:   return {
 2043:     ok: true,
 2044:     hspString: serializeHspDocument(doc),
 2045:     document: doc,
 2046:     filename: sanitizeHspFilename(doc.meta.name),
 2047:     errors: [],
 2048:     ...(warnings.length > 0 ? { warnings } : {}),
 2049:   }
 2050: }
```

### `scripts/verify-helix-e2e.ts` Slices (total 7218 lines)

`[scripts/verify-helix-e2e.ts lines 1..40]`
```ts
    1: import { execFileSync } from 'child_process'
    2: import fs from 'fs'
    3: import os from 'os'
    4: import path from 'path'
    5: import { decodeHspString } from '../lib/server/hsp-decoder'
    6: import { summarizeToolOutputForLog, writeReplayDebugLog } from '../lib/server/debug-logger'
    7: import { encodeHspPreset } from '../lib/server/hsp-encoder'
    8: import { HSP_MAX_PROCESSING_BLOCKS, validateHspDocument } from '../lib/server/helix-schema'
    9: import {
   10:   areChannelSiblingModels,
   11:   detectPresetInstrumentRole,
   12:   isModernHighGainAmpModel,
   13:   isOverdriveTightenerPedal,
   14:   isUnsupportedHardwareLoopOrLooperModel,
   15:   userExplicitlyRequestsDelayOscillation,
   16:   getCatalogStats,
   17:   isBassAmpModel,
   18:   isBassCabModel,
   19:   isFreeRunningOscillatorModel,
   20:   isInternalNonSelectableModel,
   21:   isStrippedAmpPreampModel,
   22:   resolveFullAmpHeadForPreamp,
   23:   getCountsByVersion,
   24:   getModel,
   25:   isModelRestrictedInIntroLicense,
   26:   resolveMatchingDefaultCabForAmp,
   27:   userExplicitlyRequestsNoCab,
   28:   userMentionsIntroLicense,
   29:   isNormalizedLevelNegativeDbMistake,
   30:   normalizeRoutingModelAlias,
   31:   reconcileWhammyPitchParams,
   32:   searchModels,
   33:   userRequestsSymmetricWhammyBar,
   34:   userRequestsWhammyDryStart,
   35:   validateAndClampParams,
   36:   getSafeDelayFeedbackCeiling,
   37:   userRequestsPhaseInvertedRecipe,
   38:   userRequestsWdwTopology,
   39: } from '../lib/server/helix-catalog'
   40: import {
```

`[scripts/verify-helix-e2e.ts lines 5120..5200]`
```ts
 5120:   const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
 5121:   const qltCab = qltF0.find((b) => b.type === 'cab')
 5122:   const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5123:   const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5124:   assert(
 5125:     queenLiveTraceRes.ok === true &&
 5126:       qltInputs.length === 1 &&
 5127:       Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
 5128:       qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
 5129:       qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
 5130:       qltCab!.position > qltJoin!.position &&
 5131:       qltChorus!.position > qltCab!.position &&
 5132:       qltDelay!.position > qltCab!.position,
 5133:     `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
 5134:   )
 5135:   console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')
 5136: 
 5137:   // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
 5138:   const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
 5139:     {
 5140:       name: 'Stereo 1-into-2 Dual Rig',
 5141:       flows: [
 5142:         {
 5143:           outputModelId: 'C63_OutputHost',
 5144:           path1OutputModelId: 'C63_OutputHost',
 5145:           blocks: [
 5146:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
 5147:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5148:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5149:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5150:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5151:             { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
 5152:           ],
 5153:         },
 5154:       ],
 5155:     },
 5156:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5157:   )
 5158:   const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
 5159:     {
 5160:       name: 'Broken 1-into-2 With Join',
 5161:       flows: [
 5162:         {
 5163:           blocks: [
 5164:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5165:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5166:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5167:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5168:           ],
 5169:         },
 5170:       ],
 5171:     },
 5172:     'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
 5173:   )
 5174:   const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
 5175:     {
 5176:       name: 'Broken 1-into-2 Empty Path B',
 5177:       flows: [
 5178:         {
 5179:           blocks: [
 5180:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5181:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5182:           ],
 5183:         },
 5184:       ],
 5185:     },
 5186:     'Build an unmerged split 1-into-2 rig with separate outputs'
 5187:   )
 5188:   const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
 5189:     {
 5190:       name: 'Dual Sequential Split Loops',
 5191:       flows: [
 5192:         {
 5193:           blocks: [
 5194:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5195:             { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
 5196:             { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
 5197:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5198:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5199:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5200:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5278..5421]`
```ts
 5278:       ],
 5279:     },
 5280:     'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
 5281:   )
 5282:   assert(
 5283:     validOneIntoTwoErr === undefined &&
 5284:       Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
 5285:       Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
 5286:       validMultiLoopErr === undefined &&
 5287:       Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
 5288:       Boolean(badNestedSplitsErr?.includes('nested Split')) &&
 5289:       Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
 5290:       singleLoopNoFalsePosErr === undefined,
 5291:     `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
 5292:   )
 5293:   console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')
 5294: 
 5295:   // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
 5296:   let case3LiveHsp: HspResult | undefined
 5297:   const case3LiveRawFlows =
 5298:     '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
 5299:   const case3LiveRes = applyGenerateHelixPreset(
 5300:     {
 5301:       name: 'Comfortably Numb — W/D/W Solo',
 5302:       tempo: 63,
 5303:       topology: 'wdw',
 5304:       flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
 5305:     },
 5306:     {
 5307:       lockStructure: false,
 5308:       targetVersion: '1.3.3.1',
 5309:       provider: 'local',
 5310:       inspectedModelIds: [
 5311:         'Agoura_AmpWhoWatt103',
 5312:         'HD2_CabMicIr_4x12WhoWatt100WithPan',
 5313:         'HX2_CompressorLAStudioCompMono',
 5314:         'HD2_DistRamsHeadStereo',
 5315:         'HD2_DelayCrissCrossStereo',
 5316:         'VIC_ReverbDynAmbienceStereo',
 5317:       ],
 5318:       latestUserMessage:
 5319:         'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
 5320:     },
 5321:     (hsp) => {
 5322:       case3LiveHsp = hsp
 5323:     }
 5324:   )
 5325:   const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
 5326:   const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
 5327:     Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
 5328:   )
 5329:   const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
 5330:   const c3HasBridge = c3AllBlocks.some(
 5331:     (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
 5332:   )
 5333:   const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
 5334:   const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
 5335:   const c3F1Wet = c3F1Blocks.filter(
 5336:     (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
 5337:   )
 5338:   const c3AllMix1 =
 5339:     c3F1Wet.length === 2 &&
 5340:     c3F1Wet.every((b) =>
 5341:       (b.slot ?? []).every((s) => {
 5342:         const mv = s.params?.Mix
 5343:         const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
 5344:         return num === 1
 5345:       })
 5346:     )
 5347:   assert(
 5348:     case3LiveRes.ok === true &&
 5349:       c3Flows.length === 2 &&
 5350:       c3HostOuts.length === 3 &&
 5351:       c3HasBridge &&
 5352:       !c3F1HasJoin &&
 5353:       c3AllMix1,
 5354:     `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
 5355:   )
 5356:   console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')
 5357: 
 5358:   // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
 5359:   let detOneIntoTwoHsp: HspResult | undefined
 5360:   const detOneIntoTwoPrompt =
 5361:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5362:   const detOneIntoTwoRes = applyGenerateHelixPreset(
 5363:     {
 5364:       name: 'Deterministic 1-into-2 Rig',
 5365:       tempo: 110,
 5366:       flows: [
 5367:         {
 5368:           path1InputModelId: 'C63_InputHost',
 5369:           outputModelId: 'P35_OutputNone',
 5370:           blocks: [
 5371:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
 5372:             { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
 5373:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
 5374:             { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
 5375:           ],
 5376:         },
 5377:       ],
 5378:     },
 5379:     {
 5380:       lockStructure: false,
 5381:       targetVersion: '1.3.3.1',
 5382:       provider: 'local',
 5383:       inspectedModelIds: [
 5384:         'HX2_CompressorDeluxeCompMono',
 5385:         'HD2_AmpEssexA30',
 5386:         'HD2_CabMicIr_2x12BlueBellWithPan',
 5387:         'HD2_AmpUSDoubleNrm',
 5388:         'HD2_CabMicIr_2x12DoubleC12NWithPan',
 5389:       ],
 5390:       latestUserMessage: detOneIntoTwoPrompt,
 5391:     },
 5392:     (hsp) => {
 5393:       detOneIntoTwoHsp = hsp
 5394:     }
 5395:   )
 5396:   const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
 5397:   const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
 5398:   const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
 5399:   const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
 5400:   const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
 5401:   const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
 5402:   assert(
 5403:     detOneIntoTwoRes.ok === true &&
 5404:       d12Outs.length === 2 &&
 5405:       d12Joins.length === 0 &&
 5406:       d12Splits.length === 1 &&
 5407:       Boolean(d12P0Amp && d12P1Amp),
 5408:     `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
 5409:   )
 5410: 
 5411:   let detTwoLoopHsp: HspResult | undefined
 5412:   const detTwoLoopPrompt =
 5413:     'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
 5414:   const detTwoLoopSpec: Record<string, unknown> = {
 5415:     name: 'Deterministic Dual-Loop Rig',
 5416:     tempo: 120,
 5417:     flows: [
 5418:       {
 5419:         blocks: [
 5420:           { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
 5421:           { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5530..5610]`
```ts
 5530:     async (attempt) => {
 5531:       authAttempts.push(`${attempt.provider}:${attempt.model}`)
 5532:       if (attempt.provider === 'gemini') {
 5533:         throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
 5534:       }
 5535:       return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
 5536:     }
 5537:   )
 5538:   assert(
 5539:     crossProvRes.activeProvider === 'openai' &&
 5540:       crossProvRes.activeModel === 'gpt-5-mini' &&
 5541:       authAttempts.length === 2 &&
 5542:       classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
 5543:     `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
 5544:   )
 5545:   console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')
 5546: 
 5547:   // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
 5548:   let case5BraceHsp: HspResult | undefined
 5549:   const case5CorruptFlows =
 5550:     '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
 5551:   const case5BraceRes = applyGenerateHelixPreset(
 5552:     {
 5553:       name: 'Like a Stone — Ambient Lead',
 5554:       tempo: 108,
 5555:       topology: 'wdw',
 5556:       flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
 5557:     },
 5558:     {
 5559:       lockStructure: false,
 5560:       targetVersion: '1.3.3.1',
 5561:       provider: 'local',
 5562:       latestUserMessage:
 5563:         'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
 5564:     },
 5565:     (hsp) => {
 5566:       case5BraceHsp = hsp
 5567:     }
 5568:   )
 5569:   const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
 5570:   const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
 5571:   const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
 5572:   const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
 5573:   const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
 5574:   assert(
 5575:     case5BraceRes.ok === true &&
 5576:       c5Flows.length === 2 &&
 5577:       Boolean(c5DualCab) &&
 5578:       c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
 5579:       Math.abs(c5DelayNum - 0.018) < 0.002,
 5580:     `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
 5581:   )
 5582:   console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')
 5583: 
 5584:   // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
 5585:   const {
 5586:     CAB_AUTO_DELAY_SENTINEL,
 5587:     isLegacyPre350CabModelId,
 5588:     resolveLegacyPre350CabModel,
 5589:   } = await import('../lib/server/helix-catalog')
 5590: 
 5591:   // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
 5592:   //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
 5593:   const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
 5594:   const expectedBritAutoDelay =
 5595:     typeof britV30DelayMin === 'number' && britV30DelayMin < 0
 5596:       ? britV30DelayMin
 5597:       : CAB_AUTO_DELAY_SENTINEL
 5598: 
 5599:   const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
 5600:     Delay: 'Auto',
 5601:     Distance: '2.38"',
 5602:     MicAngle: '45 deg',
 5603:     Level: -2.5,
 5604:   })
 5605:   const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
 5606:     Phase: 'Inverted',
 5607:     Delay: 'Auto',
 5608:   })
 5609:   assert(
 5610:     cabArchParams.Delay === expectedBritAutoDelay &&
```

`[scripts/verify-helix-e2e.ts lines 7058..7218]`
```ts
 7058:   assert(
 7059:     full48Res.ok === true && schemaVal48.valid && procCount48 === 48,
 7060:     `Expected full 48/48 processing blocks & valid schema from malformed 4-subflow string, got ok=${full48Res.ok} proc=${procCount48} resErrors=${JSON.stringify(full48Res.errors)} warnings=${JSON.stringify(full48Res.warnings)} schemaErrors=${JSON.stringify(schemaVal48.errors)}`
 7061:   )
 7062:   console.log('[PASS] 48/48 Full-Grid Live-Trace & Catalog Category Fix: BubbleVibrato/Generator/Ampeg categories fixed, premature ], {...} healed, and all 48/48 blocks valid')
 7063: 
 7064: 
 7065:   // [hx-48block-guardrails-e2e-v4-3]
 7066:   assert(
 7067:     userRequestsWdwTopology('Build a 48-block rig using parallel split-and-merge rather than automatic W/D/W restructuring') === false &&
 7068:       userRequestsWdwTopology('Build a 3-bus Wet/Dry/Wet preset at 104 BPM') === true,
 7069:     'Expected userRequestsWdwTopology to ignore negated W/D/W phrasing while keeping positive W/D/W requests'
 7070:   )
 7071: 
 7072:   const f1aV43 = [
 7073:     { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0, position: 1, params: { BalanceA: 0.5, BalanceB: 0.5 } },
 7074:     { modelId: 'VIC_DelayPolySustain', type: 'fx', enabled: false, path: 0, position: 2 },
 7075:     { modelId: 'VIC_FeedbackSim', type: 'fx', enabled: true, path: 0, position: 3, params: { Gain: 0.85, Attack: 2.5 } },
 7076:     { modelId: 'L6SPB_PolyWham', type: 'fx', enabled: false, path: 0, position: 4 },
 7077:     { modelId: 'HD2_WahFasselMono', type: 'fx', enabled: false, path: 0, position: 5 },
 7078:     { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0, position: 6 },
 7079:     { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 0, position: 7 },
 7080:     { modelId: 'HX2_EQParametricMono', type: 'fx', enabled: true, path: 0, position: 8 },
 7081:     { modelId: 'HD2_AmpGSG100', type: 'amp', enabled: true, path: 0, position: 9 },
 7082:     {
 7083:       modelId: 'HD2_CabMicIr_4x12Greenback25WithPan',
 7084:       type: 'cab',
 7085:       enabled: true,
 7086:       path: 0,
 7087:       position: 10,
 7088:       params: { Pan: 0, Delay: 0, LowCut: 80, Level: 0 },
 7089:       dualCabSlot: { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', params: { Pan: 1, Delay: 0.015, LowCut: 80, Level: 0 } },
 7090:     },
 7091:     { modelId: 'HD2_Chorus70sChorusStereo', type: 'fx', enabled: true, path: 0, position: 11 },
 7092:     { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0, position: 12, params: { 'A Pan': 0.5, 'B Pan': 0.5 } },
 7093:   ]
 7094:   const f1bV43 = [
 7095:     { modelId: 'HX2_CompressorLAStudioCompMono', type: 'fx', enabled: true, path: 1, position: 1 },
 7096:     { modelId: 'HD2_PitchPitchWhamMono', type: 'fx', enabled: false, path: 1, position: 2 },
 7097:     { modelId: 'HD2_DistKinkyBoostMono', type: 'fx', enabled: true, path: 1, position: 3 },
 7098:     { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: false, path: 1, position: 4 },
 7099:     { modelId: 'HD2_DistTeemahMono', type: 'fx', enabled: false, path: 1, position: 5 },
 7100:     { modelId: 'HD2_EQGraphic10BandMono', type: 'fx', enabled: true, path: 1, position: 6 },
 7101:     { modelId: 'HD2_PhaserScriptModPhaseMono', type: 'fx', enabled: false, path: 1, position: 7 },
 7102:     { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 1, position: 8 },
 7103:     { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 1, position: 9, params: { Pan: 0.5, Delay: 0, LowCut: 80, Level: 0 } },
 7104:     { modelId: 'HD2_TremoloHarmonicStereo', type: 'fx', enabled: false, path: 1, position: 10 },
 7105:     { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', enabled: false, path: 1, position: 11 },
 7106:     { modelId: 'HD2_EQSimpleTiltStereo', type: 'fx', enabled: true, path: 1, position: 12 },
 7107:   ]
 7108:   const f2aV43 = [
 7109:     { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0, position: 1, params: { BalanceA: 0.5, BalanceB: 0.5 } },
 7110:     { modelId: 'HX2_Compressor3BandCompStereo', type: 'fx', enabled: true, path: 0, position: 2 },
 7111:     { modelId: 'HX2_FilterAutoFilterStereo', type: 'fx', enabled: false, path: 0, position: 3 },
 7112:     { modelId: 'HD2_PhaserUbiquitousVibeStereo', type: 'fx', enabled: false, path: 0, position: 4 },
 7113:     { modelId: 'HD2_FlangerGrayFlangerStereo', type: 'fx', enabled: false, path: 0, position: 5 },
 7114:     { modelId: 'HD2_ChorusTrinityChorusStereo', type: 'fx', enabled: true, path: 0, position: 6 },
 7115:     { modelId: 'HD2_Rotary122RotaryStereo', type: 'fx', enabled: false, path: 0, position: 7 },
 7116:     { modelId: 'HD2_DelayCrissCrossStereo', type: 'fx', enabled: true, path: 0, position: 8, params: { Mix: 0.35, Headroom: 0, Trails: true } },
 7117:     { modelId: 'HD2_DelayCosmosEchoStereo', type: 'fx', enabled: false, path: 0, position: 9, params: { Trails: true } },
 7118:     { modelId: 'HD2_ReverbGanymedeStereo', type: 'fx', enabled: true, path: 0, position: 10, params: { Mix: 0.3, Trails: true } },
 7119:     { modelId: 'HX2_EQParametricStereo', type: 'fx', enabled: true, path: 0, position: 11 },
 7120:     { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0, position: 12, params: { 'A Pan': 0, 'B Pan': 1 } },
 7121:   ]
 7122:   const f2bV43 = [
 7123:     { modelId: 'HD2_PitchTwinHarmonyStereo', type: 'fx', enabled: false, path: 1, position: 1 },
 7124:     { modelId: 'HD2_VibratoBubbleVibratoStereo', type: 'fx', enabled: false, path: 1, position: 2 },
 7125:     { modelId: 'HD2_TremoloOpticalTremStereo', type: 'fx', enabled: false, path: 1, position: 3 },
 7126:     { modelId: 'HD2_FlangerCourtesanFlangeStereo', type: 'fx', enabled: false, path: 1, position: 4 },
 7127:     { modelId: 'HD2_RetroReelStereo', type: 'fx', enabled: true, path: 1, position: 5 },
 7128:     { modelId: 'HD2_DelayDualDelayStereo', type: 'fx', enabled: true, path: 1, position: 6, params: { Mix: 1, Headroom: 0, Trails: true } },
 7129:     { modelId: 'HD2_DelayPingPongStereo', type: 'fx', enabled: false, path: 1, position: 7, params: { Mix: 1, Trails: true } },
 7130:     { modelId: 'HD2_DelayTransistorTapeStereo', type: 'fx', enabled: false, path: 1, position: 8, params: { Mix: 1, Trails: true } },
 7131:     { modelId: 'VIC_ReverbRotatingStereo', type: 'fx', enabled: true, path: 1, position: 9, params: { Decay: 3.5, LowCut: 180, Mix: 1, Trails: true } },
 7132:     { modelId: 'HD2_ReverbGlitzStereo', type: 'fx', enabled: false, path: 1, position: 10 },
 7133:     { modelId: 'HD2_ReverbSearchlightsStereo', type: 'fx', enabled: false, path: 1, position: 11 },
 7134:     { modelId: 'HD2_VolPanStereoWidthStereo', type: 'fx', enabled: true, path: 1, position: 12 },
 7135:   ]
 7136: 
 7137:   // Cloud Run 3 regression: 24+24=48-block spec with topology omitted, negated W/D/W phrasing, and no "Path 2" mention
 7138:   let cloudNegWdwHsp: HspResult | undefined
 7139:   const cloudNegWdwRes = applyGenerateHelixPreset(
 7140:     {
 7141:       name: 'Cloud 48-Block Negated WDW Test',
 7142:       tempo: 104,
 7143:       flows: [
 7144:         { inputModelId: 'C63_InputHost', outputModelId: 'P35_OutputPath2A', blocks: [...f1aV43.slice(0, 11), ...f1bV43, f1aV43[11]] },
 7145:         { inputModelId: 'C63_InputNone', outputModelId: 'C63_OutputHost', blocks: [...f2aV43.slice(0, 11), ...f2bV43, f2aV43[11]] },
 7146:       ],
 7147:     },
 7148:     {
 7149:       lockStructure: false,
 7150:       targetVersion: '1.3.3.1',
 7151:       provider: 'gemini',
 7152:       latestUserMessage:
 7153:         'Build a full 48-block (all 48/48 processing and routing blocks used) progressive rock lead guitar preset at 104 BPM using parallel split-and-merge routing rather than automatic W/D/W restructuring so no extra split is added.',
 7154:     },
 7155:     (hsp) => {
 7156:       cloudNegWdwHsp = hsp
 7157:     }
 7158:   )
 7159:   const cloudProcCount =
 7160:     cloudNegWdwHsp?.summary.flows.reduce(
 7161:       (sum, fl) => sum + fl.blocks.filter((b) => b.type !== 'input' && b.type !== 'output').length,
 7162:       0
 7163:     ) ?? 0
 7164:   assert(
 7165:     cloudNegWdwRes.ok === true && !cloudNegWdwRes.errors && cloudProcCount === 48,
 7166:     `Expected 48-block cloud run with omitted topology & negated W/D/W phrasing to succeed with 48 blocks, got proc=${cloudProcCount} errors=${JSON.stringify(cloudNegWdwRes.errors)}`
 7167:   )
 7168: 
 7169:   // Qwen 3.5-9B Run 1 regression: mis-tagged path:0 Flow-1B + 24 bare Flow-2 blocks + premature multi-brace closure
 7170:   const f1bMisTagged43 = f1bV43.map((b) => ({ ...b, path: 0 }))
 7171:   const f2aBareMisTagged43 = f2aV43.map((b) => ({ ...b, path: 1 }))
 7172:   const f2bBare43 = f2bV43.map((b) => ({ ...b, path: 1 }))
 7173:   const run1QwenRawFlowsStr43 =
 7174:     `[${JSON.stringify({ inputModelId: 'C63_InputHost', outputModelId: 'P35_OutputPath2A', blocks: f1aV43 })}, ` +
 7175:     `${JSON.stringify({ inputModelId: 'C63_InputNone', outputModelId: 'C63_OutputHost', blocks: f1bMisTagged43 })}, ` +
 7176:     `${f2aBareMisTagged43.map((b) => JSON.stringify(b)).join(', ')}]}, ` +
 7177:     `${f2bBare43.map((b) => JSON.stringify(b)).join(', ')}]}]`
 7178: 
 7179:   let run1RecoveredHsp43: HspResult | undefined
 7180:   const run1RecoveredRes43 = applyGenerateHelixPreset(
 7181:     {
 7182:       name: 'Like a Stone — 48-Block Qwen Run 1 Recovery',
 7183:       tempo: 104,
 7184:       topology: 'parallel_split_merge',
 7185:       flows: run1QwenRawFlowsStr43,
 7186:     },
 7187:     {
 7188:       lockStructure: false,
 7189:       targetVersion: '1.3.3.1',
 7190:       provider: 'local',
 7191:       latestUserMessage:
 7192:         'Build a full 48-block (all 48/48 processing and routing blocks used) progressive rock lead guitar preset at 104 BPM with EBow sustain using parallel split-and-merge routing rather than automatic W/D/W restructuring so no extra split is added.',
 7193:     },
 7194:     (hsp) => {
 7195:       run1RecoveredHsp43 = hsp
 7196:     }
 7197:   )
 7198:   const run1ProcCount43 =
 7199:     run1RecoveredHsp43?.summary.flows.reduce(
 7200:       (sum, fl) => sum + fl.blocks.filter((b) => b.type !== 'input' && b.type !== 'output').length,
 7201:       0
 7202:     ) ?? 0
 7203:   const run1SchemaVal43 = run1RecoveredHsp43?.document
 7204:     ? validateHspDocument(run1RecoveredHsp43.document)
 7205:     : { valid: false, errors: ['missing doc'] }
 7206:   assert(
 7207:     run1RecoveredRes43.ok === true && run1SchemaVal43.valid && run1ProcCount43 === 48,
 7208:     `Expected Qwen 9B Run 1 bare-block + path:0-branch + multi-brace trace to compile all 48/48 blocks cleanly, got ok=${run1RecoveredRes43.ok} proc=${run1ProcCount43} errors=${JSON.stringify(run1RecoveredRes43.errors)} schemaErrors=${JSON.stringify(run1SchemaVal43.errors)}`
 7209:   )
 7210:   console.log('[PASS] 48/48 Qwen 9B Run-1 & Cloud Run-3 Guardrails V4.3: Fix-3 24-slot cap, bare-block Flow-2 wrapping, multi-brace healing, safe path:0 branch pairing, & negated-WDW protection')
 7211: 
 7212:   console.log('\nAll Stage 6 E2E checks passed!')
 7213: }
 7214: 
 7215: main().catch((err) => {
 7216:   console.error(err)
 7217:   process.exit(1)
 7218: })
```

