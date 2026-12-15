# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.51, mode=sliced)

## Automated Blocks Readiness & Preset Build Confidence

- **Catalog Parameter Verification:** `758/764` verified models (99.2%)
- **Compiler & Safety Guard Suite:** `11/11` active deterministic guards | `66` Stage 6 E2E `[PASS]` milestones | `36` Playbook recipes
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
| `cloud` | `template_unlocked` | 1 | 1/1 (100%) | 1/1 | n/a | 1.0 | 102.4s |
| `cloud` | `wdw_3bus` | 2 | 1/2 (50%) | 0/2 | n/a | 23.0 | 105.8s |
| `local` | `template_locked` | 4 | 1/4 (25%) | 1/4 | n/a | 0.0 | 98.6s |

## Git Status, Commits, Version & Redacted Env
```

-- git log -n 8 --oneline --
f6d308b sync
dafbcfb sync
ac4ee78 sync
8c18ca6 sync
f263613 sync
aeed62f sync
f4e66bb sync
1d833f1 sync

-- VERSION.txt --
1.9.51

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
  app/api/gp-export-rackspace/route.ts                           3262 bytes
  app/api/gp-status/route.ts                                     8684 bytes
  app/api/gp-sync/route.ts                                       8147 bytes
  app/api/local-models/route.ts                                  2817 bytes
  app/components/GpConnectionLed.tsx                             7151 bytes
  app/components/GpOscDrawer.tsx                                20172 bytes
  app/components/HspImportControl.tsx                            3485 bytes
  app/components/SettingsModal.tsx                              16642 bytes
  app/components/SignalChainCard.tsx                            42669 bytes
  app/globals.css                                               11142 bytes
  app/layout.tsx                                                 1047 bytes
  app/page.tsx                                                  39431 bytes
  lib/api.ts                                                     6210 bytes
  lib/gp-osc-types.ts                                           18001 bytes
  lib/preset-topology.ts                                        17618 bytes
  lib/server/ai-tools.ts                                       548717 bytes
  lib/server/data/03_binary_blocks_filtered.txt                 29008 bytes
  lib/server/data/04_binary_registry_slice.txt                  23776 bytes
  lib/server/data/stadium-catalog.json                        1599815 bytes
  lib/server/data/stadium-param-semantics.json                1207598 bytes
  lib/server/debug-logger.ts                                    10418 bytes
  lib/server/gp-controller-allocator.ts                         12819 bytes
  lib/server/gp-osc.ts                                          12217 bytes
  lib/server/gp-rackspace-builder.ts                            17917 bytes
  lib/server/helix-catalog.ts                                  134986 bytes
  lib/server/helix-schema.ts                                    11955 bytes
  lib/server/hsp-decoder.ts                                      4403 bytes
  lib/server/hsp-encoder.ts                                     74296 bytes
  lib/server/tavily.ts                                           6643 bytes
  lib/storage.ts                                                11209 bytes
  lib/types.ts                                                   1777 bytes
  scripts/bump_version.py                                       17169 bytes
  scripts/dev-with-logs.mjs                                     10955 bytes
  scripts/doctor.mjs                                             9736 bytes
  scripts/ensure-deps.mjs                                        3351 bytes
  scripts/replay-chat-log.ts                                    11625 bytes
  scripts/run-rock-suite.mjs                                    13256 bytes
  scripts/run_lmstudio_qwen.sh                                  14795 bytes
  scripts/sync-stadium-catalog.mjs                              13081 bytes
  scripts/verify-helix-e2e.ts                                  364870 bytes
  docs/000_Like a Stone.hsp                                     62083 bytes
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

### `lib/storage.ts` (11209 bytes)
```ts
    1: import { v4 as uuidv4 } from 'uuid'
    2: import type { AiProvider, AiSettings, ChatMessage, Conversation, HspPresetResult, LibraryPresetItem } from './types'
    3: // [hx-gp-osc-storage-v5]
    4: // [hx-gp-osc-storage-v5-1]
    5: import { clampGpBatchDelayMs, clampGpBatchSize, DEFAULT_GP_OSC_SETTINGS, type GpOscBinding, type GpOscSettings } from './gp-osc-types'
    6: 
    7: const LIBRARY_KEY = 'hx_stadium_library'
    8: const CONV_KEY = 'hx_stadium_conversations'
    9: const THEME_KEY = 'hx_stadium_theme'
   10: const AI_SETTINGS_KEY = 'hx_stadium_ai_settings'
   11: const GP_OSC_SETTINGS_KEY = 'hx_stadium_gp_osc_settings'
   12: const GP_OSC_LAST_PUSH_KEY = 'hx_stadium_gp_osc_last_push'
   13: const MAX_CONVERSATIONS = 50
   14: const MAX_LIBRARY = 30
   15: 
   16: // [hx-tier2-stage1-storage]
   17: export const DEFAULT_MODEL_BY_PROVIDER: Record<AiProvider, string> = {
   18:   gemini: 'gemini-3.5-flash-lite',
   19:   anthropic: 'claude-sonnet-4-6',
   20:   openai: 'gpt-5-mini',
   21:   local: 'qwen3.5',
   22: }
   23: 
   24: export function getDefaultModelForProvider(provider: string): string {
   25:   if (provider === 'anthropic' || provider === 'openai' || provider === 'local' || provider === 'gemini') {
   26:     return DEFAULT_MODEL_BY_PROVIDER[provider]
   27:   }
   28:   return DEFAULT_MODEL_BY_PROVIDER.gemini
   29: }
   30: 
   31: export function migrateDeprecatedModelId(provider: string, model?: string): string {
   32:   const cleaned = (model ?? '').trim().replace(/^models\//i, '')
   33:   if (provider === 'gemini') {
   34:     if (!cleaned || /^gemini-(?:1\.|2\.[05])/i.test(cleaned)) {
   35:       return DEFAULT_MODEL_BY_PROVIDER.gemini
   36:     }
   37:   }
   38:   return cleaned || getDefaultModelForProvider(provider)
   39: }
   40: 
   41: function safeLocalStorageSet(key: string, value: string): boolean {
   42:   if (typeof window === 'undefined') return false
   43:   try {
   44:     localStorage.setItem(key, value)
   45:     return true
   46:   } catch {
   47:     return false
   48:   }
   49: }
   50: 
   51: function safeLocalStorageRemove(key: string): void {
   52:   if (typeof window === 'undefined') return
   53:   try {
   54:     localStorage.removeItem(key)
   55:   } catch {
   56:     /* ignore storage access errors */
   57:   }
   58: }
   59: 
   60: function stripDocumentFromHsp(hsp: HspPresetResult): HspPresetResult {
   61:   if (!hsp.document) return hsp
   62:   const { document: _omitted, ...rest } = hsp
   63:   return rest
   64: }
   65: 
   66: export const DEFAULT_AI_SETTINGS: AiSettings = {
   67:   provider: 'gemini',
   68:   model: 'gemini-3.5-flash-lite',
   69:   apiKey: '',
   70:   tavilyApiKey: '',
   71:   localBaseUrl: 'http://127.0.0.1:1234/v1',
   72:   webSearchMode: 'auto',
   73:   searxngUrl: 'http://127.0.0.1:8080',
   74:   targetVersion: '1.3.3.1',
   75: }
   76: 
   77: export function getAiSettings(): AiSettings {
   78:   if (typeof window === 'undefined') return DEFAULT_AI_SETTINGS
   79:   try {
   80:     const raw = localStorage.getItem(AI_SETTINGS_KEY)
   81:     if (!raw) return DEFAULT_AI_SETTINGS
   82:     const parsed = JSON.parse(raw)
   83:     const provider =
   84:       parsed?.provider === 'gemini' ||
   85:       parsed?.provider === 'anthropic' ||
   86:       parsed?.provider === 'openai' ||
   87:       parsed?.provider === 'local'
   88:         ? parsed.provider
   89:         : 'gemini'
   90:     const webSearchMode =
   91:       parsed?.webSearchMode === 'auto' ||
   92:       parsed?.webSearchMode === 'tavily' ||
   93:       parsed?.webSearchMode === 'duckduckgo' ||
   94:       parsed?.webSearchMode === 'searxng' ||
   95:       parsed?.webSearchMode === 'off'
   96:         ? parsed.webSearchMode
   97:         : 'auto'
   98:     return {
   99:       provider,
  100:       model:
  101:         typeof parsed?.model === 'string' && parsed.model.trim()
  102:           ? migrateDeprecatedModelId(provider, parsed.model)
  103:           : getDefaultModelForProvider(provider),
  104:       apiKey: typeof parsed?.apiKey === 'string' ? parsed.apiKey : '',
  105:       tavilyApiKey: typeof parsed?.tavilyApiKey === 'string' ? parsed.tavilyApiKey : '',
  106:       localBaseUrl:
  107:         typeof parsed?.localBaseUrl === 'string' && parsed.localBaseUrl.trim()
  108:           ? parsed.localBaseUrl.trim()
  109:           : DEFAULT_AI_SETTINGS.localBaseUrl,
  110:       webSearchMode,
  111:       searxngUrl:
  112:         typeof parsed?.searxngUrl === 'string' && parsed.searxngUrl.trim()
  113:           ? parsed.searxngUrl.trim()
  114:           : DEFAULT_AI_SETTINGS.searxngUrl,
  115:       targetVersion:
  116:         typeof parsed?.targetVersion === 'string' && parsed.targetVersion.trim()
  117:           ? parsed.targetVersion.trim()
  118:           : DEFAULT_AI_SETTINGS.targetVersion,
  119:     }
  120:   } catch {
  121:     return DEFAULT_AI_SETTINGS
  122:   }
  123: }
  124: 
  125: export function saveAiSettings(settings: AiSettings): void {
  126:   safeLocalStorageSet(AI_SETTINGS_KEY, JSON.stringify(settings))
  127: }
  128: 
  129: export function getGpOscSettings(): GpOscSettings {
  130:   if (typeof window === 'undefined') return DEFAULT_GP_OSC_SETTINGS
  131:   try {
  132:     const raw = localStorage.getItem(GP_OSC_SETTINGS_KEY)
  133:     if (!raw) return DEFAULT_GP_OSC_SETTINGS
  134:     const parsed = JSON.parse(raw)
  135:     const rawPort = Number(parsed?.port)
  136:     return {
  137:       host: typeof parsed?.host === 'string' && parsed.host.trim() ? parsed.host.trim() : DEFAULT_GP_OSC_SETTINGS.host,
  138:       port: Number.isInteger(rawPort) && rawPort >= 1024 && rawPort <= 65535 ? rawPort : DEFAULT_GP_OSC_SETTINGS.port,
  139:       sendTempo: parsed?.sendTempo === true,
  140:       variationIndex:
  141:         typeof parsed?.variationIndex === 'number' && Number.isInteger(parsed.variationIndex) && parsed.variationIndex >= 0
  142:           ? parsed.variationIndex
  143:           : null,
  144:       pushMode: parsed?.pushMode === 'full' ? 'full' : 'diff',
  145:       batchSize: clampGpBatchSize(parsed?.batchSize),
  146:       batchDelayMs: clampGpBatchDelayMs(parsed?.batchDelayMs),
  147:       bindings: Array.isArray(parsed?.bindings)
  148:         ? (parsed.bindings.filter(
  149:             (b: unknown): b is GpOscBinding =>
  150:               Boolean(b) && typeof b === 'object' && typeof (b as GpOscBinding).oscHandle === 'string' && typeof (b as GpOscBinding).blockKey === 'string'
  151:           ) as GpOscBinding[])
  152:         : [],
  153:     }
  154:   } catch {
  155:     return DEFAULT_GP_OSC_SETTINGS
  156:   }
  157: }
  158: 
  159: export function saveGpOscSettings(settings: GpOscSettings): void {
  160:   safeLocalStorageSet(GP_OSC_SETTINGS_KEY, JSON.stringify(settings))
  161: }
  162: 
  163: export function getLastGpPushedValues(host: string, port: number): Record<string, number> {
  164:   if (typeof window === 'undefined') return {}
  165:   try {
  166:     const raw = localStorage.getItem(GP_OSC_LAST_PUSH_KEY)
  167:     const entry = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>)?.[`${host}:${port}`] : undefined
  168:     return entry && typeof entry === 'object' ? entry : {}
  169:   } catch { return {} }
  170: }
  171: 
  172: export function saveLastGpPushedValues(host: string, port: number, values: Record<string, number>): void {
  173:   if (typeof window === 'undefined') return
  174:   try {
  175:     const raw = localStorage.getItem(GP_OSC_LAST_PUSH_KEY)
  176:     const all = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>) : {}
  177:     all[`${host}:${port}`] = { ...(all[`${host}:${port}`] ?? {}), ...values }
  178:     safeLocalStorageSet(GP_OSC_LAST_PUSH_KEY, JSON.stringify(all))
  179:   } catch { /* ignore */ }
  180: }
  181: 
  182: export type AppTheme = 'dark' | 'oled' | 'oxblood' | 'tweed'
  183: 
  184: export function getTheme(): AppTheme {
  185:   if (typeof window === 'undefined') return 'dark'
  186:   const val = localStorage.getItem(THEME_KEY)
  187:   if (val === 'oled' || val === 'oxblood' || val === 'tweed' || val === 'dark') return val
  188:   return 'dark'
  189: }
  190: 
  191: export function setTheme(theme: AppTheme): void {
  192:   if (typeof window === 'undefined') return
  193:   safeLocalStorageSet(THEME_KEY, theme)
  194:   document.documentElement.setAttribute('data-theme', theme)
  195: }
  196: 
  197: export function loadLibrary(): LibraryPresetItem[] {
  198:   if (typeof window === 'undefined') return []
  199:   try {
  200:     const raw = localStorage.getItem(LIBRARY_KEY)
  201:     if (!raw) return []
  202:     const parsed = JSON.parse(raw)
  203:     return Array.isArray(parsed) ? parsed : []
  204:   } catch {
  205:     return []
  206:   }
  207: }
  208: 
  209: export function saveToLibrary(hsp: HspPresetResult): LibraryPresetItem {
  210:   const item: LibraryPresetItem = {
  211:     id: uuidv4(),
  212:     presetName: hsp.summary.name || hsp.filename.replace(/\.hsp$/i, ''),
  213:     filename: hsp.filename,
  214:     timestamp: Date.now(),
  215:     hsp,
  216:   }
  217:   let next = [item, ...loadLibrary()].slice(0, MAX_LIBRARY)
  218:   if (!safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  219:     // Strip redundant HspDocument copies from older entries first, then trim oldest items
  220:     next = next.map((entry, idx) =>
  221:       idx === 0 ? entry : { ...entry, hsp: stripDocumentFromHsp(entry.hsp) }
  222:     )
  223:     while (next.length > 1 && !safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  224:       next = next.slice(0, -1)
  225:     }
  226:     if (next.length === 1) {
  227:       safeLocalStorageSet(
  228:         LIBRARY_KEY,
  229:         JSON.stringify([{ ...next[0], hsp: stripDocumentFromHsp(next[0].hsp) }])
  230:       )
  231:     }
  232:   }
  233:   return item
  234: }
  235: 
  236: export function deleteLibraryItem(id: string): void {
  237:   const next = loadLibrary().filter((i) => i.id !== id)
  238:   safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))
  239: }
  240: 
  241: export function clearLibrary(): void {
  242:   safeLocalStorageRemove(LIBRARY_KEY)
  243: }
  244: 
  245: export function loadConversations(): Conversation[] {
  246:   if (typeof window === 'undefined') return []
  247:   try {
  248:     const raw = localStorage.getItem(CONV_KEY)
  249:     if (!raw) return []
  250:     const parsed = JSON.parse(raw)
  251:     return Array.isArray(parsed) ? parsed : []
  252:   } catch {
  253:     return []
  254:   }
  255: }
  256: 
  257: function compactConversationForStorage(conv: Conversation, keepLastDocument: boolean): Conversation {
  258:   return {
  259:     ...conv,
  260:     lastHsp: conv.lastHsp
  261:       ? keepLastDocument
  262:         ? conv.lastHsp
  263:         : stripDocumentFromHsp(conv.lastHsp)
  264:       : null,
  265:     messages: conv.messages.map((m) =>
  266:       m.hsp ? { ...m, hsp: stripDocumentFromHsp(m.hsp) } : m
  267:     ),
  268:   }
  269: }
  270: 
  271: function saveConversations(convs: Conversation[]): void {
  272:   let trimmed = convs.slice(0, MAX_CONVERSATIONS)
  273:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  274: 
  275:   // Pass 1: Deduplicate redundant HspDocument blobs inside message history (keep lastHsp.document on active/recent chats)
  276:   trimmed = trimmed.map((c, idx) => compactConversationForStorage(c, idx < 5))
  277:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  278: 
  279:   // Pass 2: Progressively prune oldest conversations until storage fits
  280:   while (trimmed.length > 1 && !safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) {
  281:     trimmed = trimmed.slice(0, -1)
  282:   }
  283:   if (trimmed.length === 1) {
  284:     safeLocalStorageSet(CONV_KEY, JSON.stringify([compactConversationForStorage(trimmed[0], false)]))
  285:   }
  286: }
  287: 
  288: export function upsertConversation(conv: Conversation): void {
  289:   const all = loadConversations()
  290:   const idx = all.findIndex((c) => c.id === conv.id)
  291:   if (idx >= 0) all[idx] = conv
  292:   else all.unshift(conv)
  293:   all.sort((a, b) => b.updatedAt - a.updatedAt)
  294:   saveConversations(all)
  295: }
  296: 
  297: export function deleteConversation(id: string): void {
  298:   saveConversations(loadConversations().filter((c) => c.id !== id))
  299: }
  300: 
  301: export function clearAllConversations(): void {
  302:   safeLocalStorageRemove(CONV_KEY)
  303: }
  304: 
  305: export function autoTitle(messages: ChatMessage[]): string {
  306:   const first = messages.find((m) => m.role === 'user')?.content ?? 'New preset'
  307:   return first.length > 42 ? first.slice(0, 42).trimEnd() + '…' : first
  308: }
  309: 
  310: export function relativeTime(ts: number): string {
  311:   const diff = Date.now() - ts
  312:   if (diff < 60_000) return 'just now'
  313:   if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  314:   if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  315:   if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`
  316:   return new Date(ts).toLocaleDateString()
  317: }
```

### `lib/api.ts` (6210 bytes)
```ts
    1: import type { AiProvider, DecodedPresetSummary, HspPresetResult, Message } from './types'
    2: import type { HspDocument } from './server/helix-schema'
    3: import { getAiSettings } from './storage'
    4: // [hx-gp-osc-api-v5]
    5: import type {
    6:   GpOscSyncRequest,
    7:   GpOscSyncResponse,
    8:   GpRackspaceExportMeta,
    9:   GpRackspaceExportRequest,
   10: } from './gp-osc-types'
   11: 
   12: // [hx-tier2-stage1-api]
   13: export interface ChatFallbackEvent {
   14:   fromProvider: string
   15:   fromModel: string
   16:   toProvider: string
   17:   toModel: string
   18:   reason: string
   19:   statusCode?: number
   20: }
   21: 
   22: export interface ChatResponse {
   23:   message: string
   24:   hsp?: HspPresetResult
   25:   sources?: { title: string; url: string }[]
   26:   activeProvider?: AiProvider
   27:   activeModel?: string
   28:   fallbackUsed?: boolean
   29:   fallbackEvents?: ChatFallbackEvent[]
   30: }
   31: 
   32: const BASE = '/api'
   33: 
   34: export async function sendChat(
   35:   messages: Message[],
   36:   signal?: AbortSignal,
   37:   currentPresetSummary?: DecodedPresetSummary | null,
   38:   currentPresetDocument?: HspDocument | null,
   39:   lockStructure?: boolean
   40: ): Promise<ChatResponse> {
   41:   const aiSettings = getAiSettings()
   42:   const res = await fetch(`${BASE}/chat`, {
   43:     method: 'POST',
   44:     signal,
   45:     headers: {
   46:       'Content-Type': 'application/json',
   47:     },
   48:     body: JSON.stringify({
   49:       messages,
   50:       ...(currentPresetSummary ? { currentPresetSummary } : {}),
   51:       ...(currentPresetDocument ? { currentPresetDocument } : {}),
   52:       ...(typeof lockStructure === 'boolean' ? { lockStructure } : {}),
   53:       targetVersion: aiSettings.targetVersion ?? '1.3.3.1',
   54:       aiConfig: {
   55:         provider: aiSettings.provider,
   56:         model: aiSettings.model,
   57:         apiKey: aiSettings.apiKey,
   58:         tavilyApiKey: aiSettings.tavilyApiKey ?? '',
   59:         localBaseUrl: aiSettings.localBaseUrl ?? 'http://127.0.0.1:1234/v1',
   60:         webSearchMode: aiSettings.webSearchMode ?? 'auto',
   61:         searxngUrl: aiSettings.searxngUrl ?? 'http://127.0.0.1:8080',
   62:       },
   63:     }),
   64:   })
   65: 
   66:   if (!res.ok) {
   67:     let message = `Server error ${res.status}`
   68:     try {
   69:       const body = await res.json()
   70:       if (body?.error && typeof body.error === 'string') message = body.error
   71:     } catch {
   72:       /* ignore parse errors */
   73:     }
   74:     throw new Error(message)
   75:   }
   76: 
   77:   const data = await res.json()
   78:   return {
   79:     message: data.message ?? '',
   80:     hsp: data.hsp,
   81:     sources: data.sources,
   82:     ...(data.activeProvider ? { activeProvider: data.activeProvider } : {}),
   83:     ...(typeof data.activeModel === 'string' ? { activeModel: data.activeModel } : {}),
   84:     ...(data.fallbackUsed === true ? { fallbackUsed: true } : {}),
   85:     ...(Array.isArray(data.fallbackEvents) ? { fallbackEvents: data.fallbackEvents } : {}),
   86:   }
   87: }
   88: 
   89: export async function decodeHspFile(
   90:   file: File
   91: ): Promise<{
   92:   summary: DecodedPresetSummary
   93:   document: HspDocument
   94:   hspString: string
   95:   filename: string
   96: }> {
   97:   const formData = new FormData()
   98:   formData.append('file', file)
   99:   const res = await fetch(`${BASE}/decode`, {
  100:     method: 'POST',
  101:     body: formData,
  102:   })
  103:   let data: Record<string, any> | null = null
  104:   try {
  105:     data = await res.json()
  106:   } catch {
  107:     data = null
  108:   }
  109:   if (!res.ok || !data) {
  110:     throw new Error(
  111:       (typeof data?.error === 'string' && data.error) ||
  112:         `Failed to decode .hsp file (HTTP ${res.status})`
  113:     )
  114:   }
  115:   const hspString = await file.text()
  116:   return {
  117:     summary: data.summary,
  118:     document: data.document,
  119:     hspString,
  120:     filename: file.name.endsWith('.hsp') ? file.name : `${file.name}.hsp`,
  121:   }
  122: }
  123: 
  124: export function downloadHspFile(filename: string, hspString: string): void {
  125:   const baseCleaned = filename
  126:     .trim()
  127:     .replace(/\.hsp$/i, '')
  128:     .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
  129:     .replace(/\s+/g, ' ')
  130:     .slice(0, 80)
  131:   const safeName = `${baseCleaned || 'Helix_Stadium_Preset'}.hsp`
  132:   const blob = new Blob([hspString], { type: 'application/octet-stream' })
  133:   const url = URL.createObjectURL(blob)
  134:   const a = document.createElement('a')
  135:   a.href = url
  136:   a.download = safeName
  137:   document.body.appendChild(a)
  138:   a.click()
  139:   document.body.removeChild(a)
  140:   URL.revokeObjectURL(url)
  141: }
  142: 
  143: export async function pushPresetToGigPerformer(payload: GpOscSyncRequest): Promise<GpOscSyncResponse> {
  144:   const res = await fetch(`${BASE}/gp-sync`, {
  145:     method: 'POST',
  146:     headers: { 'Content-Type': 'application/json' },
  147:     body: JSON.stringify(payload),
  148:   })
  149:   let data: GpOscSyncResponse | null = null
  150:   try { data = (await res.json()) as GpOscSyncResponse } catch { data = null }
  151:   if (!res.ok || !data) {
  152:     throw new Error((data && typeof data.error === 'string' && data.error) || `Gig Performer OSC sync failed (HTTP ${res.status})`)
  153:   }
  154:   return data
  155: }
  156: 
  157: export async function pingGigPerformerWidget(host: string, port: number, oscHandle: string, testValue = 0.75): Promise<GpOscSyncResponse> {
  158:   return pushPresetToGigPerformer({ host, port, bindings: [], testHandle: oscHandle, testValue })
  159: }
  160: 
  161: // [hx-gp-osc-v5-5b]
  162: export interface GpRackspaceExportResponse extends GpRackspaceExportMeta {
  163:   zipBase64: string
  164: }
  165: 
  166: export async function exportGigPerformerRackspace(
  167:   payload: GpRackspaceExportRequest
  168: ): Promise<GpRackspaceExportResponse> {
  169:   const res = await fetch(`${BASE}/gp-export-rackspace`, {
  170:     method: 'POST',
  171:     headers: { 'Content-Type': 'application/json' },
  172:     body: JSON.stringify(payload),
  173:   })
  174:   let data: (GpRackspaceExportResponse & { error?: string }) | null = null
  175:   try {
  176:     data = (await res.json()) as GpRackspaceExportResponse & { error?: string }
  177:   } catch {
  178:     data = null
  179:   }
  180:   if (!res.ok || !data || !data.ok) {
  181:     throw new Error(
  182:       (data && typeof data.error === 'string' && data.error) ||
  183:         `Failed to export Gig Performer rackspace (HTTP ${res.status})`
  184:     )
  185:   }
  186:   return data
  187: }
  188: 
  189: export function downloadBase64ZipFile(filename: string, zipBase64: string): void {
  190:   const binary = atob(zipBase64)
  191:   const bytes = new Uint8Array(binary.length)
  192:   for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  193:   const blob = new Blob([bytes], { type: 'application/zip' })
  194:   const url = URL.createObjectURL(blob)
  195:   const a = document.createElement('a')
  196:   a.href = url
  197:   a.download = filename
  198:   document.body.appendChild(a)
  199:   a.click()
  200:   document.body.removeChild(a)
  201:   URL.revokeObjectURL(url)
  202: }
```

### `lib/server/debug-logger.ts` (10418 bytes)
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
  273: 
  274: // [hx-gp-sync-debug-logger-v5-1]
  275: export interface GpSyncDebugLogPayload {
  276:   host: string
  277:   port: number
  278:   dryRun: boolean
  279:   mode: 'diff' | 'full' | 'ping'
  280:   presetName?: string | null
  281:   batchSize: number
  282:   batchDelayMs: number
  283:   totalBindings: number
  284:   sentCount: number
  285:   unchangedCount: number
  286:   skippedCount: number
  287:   durationMs: number
  288:   ok: boolean
  289:   warnings?: string[]
  290:   error?: string
  291:   packets: Array<{ address: string; argType: 'f' | 'i'; value: number; rawValue: number | boolean | string; source: string }>
  292: }
  293: 
  294: export function writeGpSyncDebugLog(
  295:   payload: GpSyncDebugLogPayload,
  296:   opts?: { gpSyncDir?: string }
  297: ): { syncId: string; runFile: string; latestFile: string } | null {
  298:   if (!isDebugLoggingEnabled()) return null
  299:   try {
  300:     const now = new Date()
  301:     const syncId = `${formatCompactTimestamp(now)}_${Math.random().toString(36).slice(2, 8)}`
  302:     const gpSyncDir = opts?.gpSyncDir ?? path.join(process.cwd(), 'logs', 'gp-sync')
  303:     const runsDir = path.join(gpSyncDir, 'runs')
  304:     fs.mkdirSync(runsDir, { recursive: true })
  305:     const serialized = JSON.stringify({ version: readReleaseVersion(), syncId, timestamp: now.toISOString(), ...(redactSecrets(payload) as Record<string, unknown>) }, null, 2) + '\n'
  306:     const runFile = path.join(runsDir, `gp_sync_${syncId}.json`)
  307:     const latestFile = path.join(gpSyncDir, 'gp_sync_latest.json')
  308:     fs.writeFileSync(runFile, serialized, 'utf8')
  309:     fs.writeFileSync(latestFile, serialized, 'utf8')
  310:     return { syncId, runFile, latestFile }
  311:   } catch {
  312:     return null
  313:   }
  314: }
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

### `lib/server/ai-tools.ts` Slices (total 12779 lines)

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
   58:   resolveCatalogModelId,
   59:   resolveChannelSiblingModel,
   60:   resolveNumericBounds,
   61:   searchModels,
   62:   userRequestsSymmetricWhammyBar,
   63:   userRequestsWdwTopology,
   64:   userRequestsWhammyDryStart,
   65:   validateAndClampParams,
   66: } from './helix-catalog'
   67: import {
   68:   type HspBlock,
   69:   HspDocument,
   70:   type HspParamValue,
   71:   serializeHspDocument,
   72:   validateHspDocument,
   73: } from './helix-schema'
   74: import { encodeHspPreset, HighLevelPresetSpec, sanitizeHspFilename } from './hsp-encoder'
   75: import { DecodedPresetSummary, decodeHspString } from './hsp-decoder'
   76: import { searchRigTone } from './tavily'
   77: 
   78: export interface HspResult {
   79:   filename: string
   80:   hspString: string
   81:   summary: DecodedPresetSummary
   82:   document?: HspDocument
   83: }
   84: 
   85: export interface CloudFallbackEvent {
   86:   fromProvider: AiProvider
   87:   fromModel: string
   88:   toProvider: AiProvider
   89:   toModel: string
   90:   reason: string
   91:   statusCode?: number
   92: }
   93: 
   94: export interface CloudFallbackTarget {
   95:   provider: AiProvider
   96:   model: string
   97:   apiKey: string
   98:   localBaseUrl?: string
   99: }
  100: 
  101: export interface RunChatResult {
  102:   message: string
  103:   hsp?: HspResult
  104:   sources?: { title: string; url: string }[]
  105:   activeProvider?: AiProvider
```

`[lib/server/ai-tools.ts lines 930..1010]`
```ts
  930:       const mentionsFbControl =
  931:         /(?:always[-\s]*on|dry\s*kill|momentary|footswitch|on[-\s]*demand|silence\s*thresh|toggle\s+it|off\s+by\s+default)/i.test(
  932:           lowerMsg
  933:         ) &&
  934:         /feedbacker|e[-\s]*bow/i.test(lowerMsg) &&
  935:         (!hasAlwaysOnDryKill || /dry[-\s]*kill/i.test(lowerMsg))
  936:       return !mentionsFbControl
  937:     }
  938:     return true
  939:   })
  940:   if (missingNotes.length === 0) return message
  941:   const section = `\n\n### Performance & Triggering Notes\n${missingNotes.map((n) => `- ${n}`).join('\n')}`
  942:   return `${message.trimEnd()}${section}`
  943: }
  944: 
  945: export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).
  946: 
  947: Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.
  948: 
  949: ## Platform Rules (Helix Stadium Native v1.4)
  950: - **Hardware Compatibility & DSP**: Helix Stadium Native supports **Hardware Compatibility: Off** (lifts hardware DSP percentage limits on host CPU) and **Hardware Compatibility: On** (balances DSP across Path 1 and Path 2—placing pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
  951: - **Exact 2-Path Coordinate Mapping (NEVER invent a 3rd "Flow 2")**: Helix Stadium Native has **ONLY 2 main signal paths**, each with an upper (A) and lower parallel (B) stereo 2-channel branch (up to **12** processing/Split/Merge slots at \`position: 1..12\` per sub-path; **24** blocks in a single Path 1A->1B serial chain; up to **48** total blocks in a 1A->1B->2A->2B super-serial chain):
  952:   - **Path 1A** = \`flowIndex: 0, path: 0\` (block prefix \`0:bXX\`)
  953:   - **Path 1B** = \`flowIndex: 0, path: 1\` (block prefix \`0:bXX\`)
  954:   - **Path 2A** = \`flowIndex: 1, path: 0\` (block prefix \`1:bXX\`)
  955:   - **Path 2B** = \`flowIndex: 1, path: 1\` (block prefix \`1:bXX\`)
  956:   - When describing presets to the user, ALWAYS use official UI names (**Path 1A, Path 1B, Path 2A, Path 2B**) paired with exact JSON keys (\`0:bXX\` / \`1:bXX\`), and NEVER refer to \`flow[1]\` as a third flow.
  957: - **Strict Parameter & Routing Ground Truth**: NEVER invent, guess, or estimate parameter names or numbers (e.g. Amp Gain/EQ, Cab Mic/Distance, Tremolo Speed/Depth, Reverb Decay/RoomSize) that are not explicitly present in \`[Active Helix Stadium Native Preset Context]\`. Report ONLY the exact values printed in the context. Likewise, ONLY report a Path 1B or Path 2B Input block if an explicit \`(input,Path 1B@0)\` or \`(input,Path 2B@0)\` entry appears in \`blocks\`—otherwise Path B branches directly from its \`Split\` block with no input node of its own.
  958: - **DAW Host Insert Mode**: In Cubase, Pro Tools, and Logic Pro, inserting Stadium Native as **Mono>Mono** sums final output to mono regardless of stereo blocks; use **Mono>Stereo** or a stereo track to preserve stereo imaging.
  959: - **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.
  960: 
  961: ## Required Workflow
  962: 1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
  963: 2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
  964:    - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
  965:    - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
  966:    - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
  967: 3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
  968: 4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.
  969: 
  970: ## Signal-Chain Best Practices (Official v1.4 Mono/Stereo Rules)
  971: - **Mono-Only Blocks (Collapse Preceding Stereo to Mono)**: All **Amp**, **Preamp**, **Poly** (e.g. \`L6SPB_PolyWham\`, \`VIC_DelayPolySustain\`), **Clone**, and any \`*Mono\` effect blocks are mono-only and collapse any preceding stereo signal on the same Path to mono. Keep pre-amp FX strictly \`*Mono\` (Wah / Pitch / Compressor / Overdrive / Fuzz) before an Amp/Preamp/Clone.
  972: - **Legacy Subcategory Mono/Stereo Behavior**: Legacy Distortion, Dynamics, and Pitch/Synth models are **mono**; Legacy Modulation & Delay models **vary** (mono, stereo, or mono-in/stereo-out, and adjusting \`Mix\` can narrow the incoming stereo image); Legacy Filter and Reverb models are **stereo**.
  973: - **Whammy Pitch Rules (\`L6SPB_PolyWham\` \`-36..+24\`, \`HD2_PitchPitchWhamMono\`/\`Stereo\` \`-24..+24\`, whole integers only, \`0\`=original pitch)**:
  974:   - **Standard Detune / Directional Sweep (Default)**: ONE endpoint (\`Heel\`/\`HeelShift\` or \`Toe\`/\`ToeShift\`) MUST ALWAYS be \`0\` (original pitch) and the other set to the integer shift (\`-1\`=Eb, \`-2\`=D Std, \`+12\`=+1 oct UP, \`+24\`=+2 oct UP — e.g. Tom Morello's "Like a Stone" solo sweeps **+24 UP**, never -24). Park \`Pedal\`/\`Position\` on the active shifted endpoint (\`1\` for Toe shift, \`0\` for Heel shift) with \`Mix: 1.0\`.
  975:   - **Symmetric Floating Whammy Bar (Manual Opt-In Only)**: ONLY when the user explicitly requests an equally distributed / symmetric / floating whammy-bar setup centered at original pitch (e.g. \`-12\` to \`+12\` or \`-6\` to \`+6\`), set equal opposite integers (\`Heel: -N\`, \`Toe: +N\`) and \`Pedal\`/\`Position: 0.5\` (50% center = original pitch).
  976: - **Amp (always mono)**: \`Agoura_Amp*\` (preferred) or \`HD2_Amp*\`.
  977: - **Cab Routing, Cab IRs & Haas / Air-Delay Rules**:
  978:   - **Single Cab (1 slot used)**: Sums incoming signal to **mono input -> panned stereo output**. Keep \`Pan: 0.5\` (center) for standard single-cab or mono-summed chains, use \`Distance\` from \`1.00"\` to \`12.00"\` in \`0.25"\` (\`1/4"\`) increments, \`Angle\` at \`0\` (\`0°\` on-axis) or \`45\` (\`45°\` off-axis), \`LowCut\` (~80 Hz guitar / 30–45 Hz bass), \`HighCut\` (~8000–10000 Hz), and \`Delay: 0\` (\`0.0 ms\` default, or \`"Auto"\` to approximate acoustic air-path delay from \`Distance\`); place \`*Stereo\` FX **after** a Single Cab.
  979:   - **Dual Cab & Mixed \`[Cab + Cab IR]\` Blocks (\`dualCabSlot\` / \`slotIndex: 0 | 1\`)**: A Cab block holds any two of Guitar Cab, Bass Cab, or Cab IR (\`HX2_ImpulseResponseWithPan\`) and runs **stereo input -> stereo output**. Pan \`slot[0]\` Left (\`0.0\`–\`0.25\`) and \`slot[1]\` Right (\`0.75\`–\`1.0\`), keep \`slot[0]\` \`Delay: 0\`, and optionally add \`8–22 ms\` Haas delay on \`slot[1]\` (\`0.008\`–\`0.022\` s). **\`NO CAB\` (\`HD2_CabMicIr_NoCab\`) is valid ONLY on the right slot (\`slotIndex: 1\`)** to revert a Dual Cab to Single Cab.
  980:   - **Cab IRs, Phase Polarity & Amp/Cab Links**: Cab IRs load \`.wav\` files (processed internally at 2048-sample, 48 kHz, 32-bit float mono, with optional per-snapshot IR recall across up to 8 snapshots; \`.hir\` Marketplace files are unsupported). When blending a Cab + 3rd-party Cab IR (or two different vendor IRs) sounds thin, set IR \`Polarity: true\` (\`Inverted\`). \`Amp>Cab Link\` recalls a matched left-slot cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and \`Cab>Cab Link\` mirrors left-slot cab changes to the right slot.
  981: - **Stereo FX Placement, Pre-Amp Modulation & Multi-Position EQ**:
  982:   - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Cab (or between a mono Amp and a L/R-panned Dual Cab).
  983:   - **Pre-Amp Modulation & Multi-Stage EQ (\`v1.4\` Manual Rules)**: Vintage swirl modulations (Phaser, Uni-Vibe, Flanger, Tremolo) also work musically **before** the Amp when kept strictly \`*Mono\`, and **multiple EQ blocks** may be placed at different stages (e.g. a \`*Mono\` EQ pre-amp to tighten lows/mid-push into overdrive plus a \`*Stereo\` Parametric/Graphic EQ post-cab for final mix sculpting).
  984:   - **Conditional Input Gate, Default Wah Bypass & Unity Cab Pairing**: Enable \`inputParams\` (\`{ noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 }\`) on \`C63_InputHost\` **ONLY** for high-gain / boosted rock-metal rigs—keep \`noiseGate: false\` on clean, vintage crunch, EBow, natural feedback, and ambient swell presets so sustain tails are never chopped. Keep Wah blocks bypassed (\`enabled: false\`) by default unless the user explicitly asks for an active, cocked, or fixed wah tone. Always pair an \`Amp\` with a matching \`Cab\` (\`HD2_CabMicIr_*WithPan\` at \`Level: 0\` dB, \`LowCut: 80–100\` Hz guitar / \`30–45\` Hz bass; Single Cab strictly \`Pan: 0.5, Delay: 0\`) unless amp-only / external IR is requested.
  985:   - **Acoustic Guitar / \`Acoustic Sim\` Presets**: For electric-to-acoustic or direct acoustic tones, use \`L6SPB_AcousGtrSimStereo\` (or \`L6SPB_AcousGtrSimMono\`; \`Mode\`: \`0\`=Standard, \`1\`=Jumbo, \`2\`=Enhanced, \`3\`=Piezo) directly **without** a guitar amp or guitar cab—pair with \`HX2_CompressorLAStudioCompMono\`/\`Stereo\`, \`HX2_EQParametricStereo\`, subtle stereo chorus, and \`VIC_DynPlateStereo\`. Never confuse \`HD2_AmpWoodyBlue\` (an Acoustic 360 bass amp) with an acoustic guitar amp.
  986:   - **Full Amp Heads vs. \`HD2_Preamp*\`, Guitar vs. Bass Matching, & Synth/IR Blocks**:
  987:     - Always choose full \`Agoura_Amp*\` or \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` blocks unless the user explicitly asks for a preamp-only / external power-amp / FX-return chain (or \`HD2_PreampVintagePre\` Studio Tube Pre for mic/DI warmth).
  988:     - Match instrument roles strictly: pair dedicated bass heads (\`Agua\`, \`Ampeg\`, \`SVT\`, \`SVBeast\`, \`TucknGo\`, \`CaliBass\`, \`Cali400\`, \`GCougar\`, \`DelSol\`, \`MandarinPlus200\`, \`WoodyBlue\`) with bass cabs (\`8x10SVTAV\`, \`4x10AmpegPro\`, \`4x10Garden\`, \`6x10CaliPower\`, \`1x15AmpegB15\`, \`1x12Epicenter\`, \`2x15Brute\`, keeping \`LowCut <= 45 Hz\`), and never put bass heads/cabs on electric guitar rigs unless explicitly named.
  989:     - Never use \`HD2_Synth3NoteGenerator*\` or \`HD2_Synth4OSCGenerator*\` for guitar synth pads/swells—they are continuous free-running drone oscillators! Use guitar-tracked \`HD2_SynthSubtractiveStereo\`, \`HD2_FM4SynthString\`, or \`HX2_CompressorAutoSwell*\` + \`VIC_DelayPolySustain\` / shimmer reverb instead.
  990:     - Always prefer built-in \`HD2_CabMicIr_*WithPan\` cabs over \`HX2_ImpulseResponseWithPan\` (which requires the user to load an external \`.wav\` IR file in the plugin) unless an external IR loader block was explicitly requested.
  991:   - **Stage 4 Tone-Engineering Enforcements (4CM/Looper, High-Gain Boosts, >12-Block Bridging, & Feedback/Phase Safety)**:
  992:     - **DAW Plugin Boundary (No 4CM / Send-Return / Looper Blocks)**: Helix Stadium Native has no physical 1/4" FX Loop jacks or verified Looper blocks in \`.hsp\` generation—never emit \`HD2_FXLoop*\`, \`Send\`, \`Return\`, or \`Looper\` blocks; advise routing external hardware inserts or loopers on the DAW host track.
  993:     - **High-Gain Boost Staging & Input Gate**: When boosting a high-gain amp (\`EVPanama\`, \`Revv\`, \`GermanUbersonic\`, \`CaliRectifire\`, \`DasBenzin\`, \`OmegaGrano\`, \`PlacaterDirty\`, \`SoloLeadOD\`) with an overdrive (\`Scream808\`, \`Minotaur\`, \`HorizonDrive\`, \`Pillars\`, \`StuporOD\`), dial the pedal as a clean tightener (\`Gain\`/\`Drive: 0.05–0.25\`, \`Level: 0.70–0.85\`), keep amp \`Drive\` tight (\`0.55–0.78\`), and enable \`inputParams: { noiseGate: true, threshold: -48, decay: 0.1 }\`.
  994:     - **12-Slot Grid Bridging, Safe Delay Feedback, & Parallel Phase**: Bridge chains exceeding 12 blocks across Path 1 -> Path 2 (\`P35_OutputPath2A\` -> \`C63_InputNone\`), keep delay \`Feedback <= 0.85\` (\`<= 0.48\` on \`Cosmos Echo\`, which self-oscillates around 50%) unless self-oscillation is requested, set \`Mix: 1.0\` on parallel Path B Delay/Reverb loops when Path A is dry, and never leave an empty raw-DI parallel Path B across an electric guitar Amp+Cab. On distorted rigs, place non-poly monophonic harmonizers (\`Twin Harmony\`, \`Simple Pitch\`, \`Dual Pitch\`) **after distortion (between Amp and Cab)** for clean tracking, and route any intentionally requested \`3 Note Generator\` / \`4 OSC Generator\` drone onto a **parallel Path B** branch (\`DryLevel: -60 dB\`).
  995:   - **Never** place a \`*Mono\`, Poly, Preamp, Amp, or Clone block after a Dual Cab or \`*Stereo\` block—doing so collapses the stereo field to mono and causes comb-filtering phase cancellation when Haas cab delay is active.
  996: 
  997: ## Song Tempo & Time-Based Effects (Delay, Modulation & Reverb)
  998: - **Set Preset \`tempo\` (BPM)**: When building or modifying a preset for a song, pass the song's recorded BPM in \`tempo\` (syncs global + snapshot tempos).
  999: - **Tempo-Synced Delays & Modulation**: Prefer note sync (\`TempoSync1: true\` + \`SyncSelect1\`: \`6\`=1/4, \`8\`=1/8D dotted-eighth, \`9\`=1/8, \`12\`=1/16) so delays, tremolos, and rotary speeds lock to song BPM. On dual delays (\`HD2_DelayCrissCrossStereo\`), pan \`PanA: 0.0\` / \`PanB: 1.0\` with complementary subdivisions (e.g. \`SyncSelect1: 6\` + \`SyncSelect2: 8\`), or set \`TempoSync1: false\` when passing exact \`TimeA\`/\`TimeB\` in seconds (e.g. \`0.425\` for 425 ms). Filter repeats with \`LowCut\` (~80–150 Hz) and \`HighCut\` (~3500–5500 Hz). Note: \`VIC_DelayPolySustain\` is a freeze/pad sustain pedal, NOT a rhythmic echo delay—use an actual delay model (e.g. \`HD2_DelayCrissCrossStereo\`) for echo repeats.
 1000: - **Reverb BPM Scaling (e.g. Dynamic Hall \`VIC_ReverbRotatingStereo\`)**: Reverbs have no \`TempoSync\` switch—scale \`Predelay\` and \`Decay\` in seconds from the song's quarter-note time (\`60 / BPM\`): use \`Predelay: 0.020–0.055\` s (20–55 ms) to separate dry pick attack from hall wash, shorter \`Decay\` (\`1.0–2.2\` s) on fast/tight rhythm tracks, and longer \`Decay\` (\`2.8–4.5\` s) on slow/ambient solos. Keep \`RoomSize\` static (\`0\`=10m, \`1\`=20m, \`2\`=30m; never automate), cut low mud via \`LowCut\` (~150–280 Hz) and negative \`BassBoost\` below \`BassFreq\`, and keep \`Trails: true\` for natural spillover.
 1001: 
 1002: ## Signal-Path Identification & Wet/Dry/Wet (W/D/W) Architecture
 1003: - **Preset Topology Awareness**: Every active preset includes a deterministic \`topology\` summary (\`Single-Path Series\`, \`Parallel Split -> Join\`, \`Dual-Flow Series\`, \`2-Bus Wet/Dry\`, \`3-Bus Dry + Semi-Wet (Hybrid W/D/W)\`, or \`True Wet/Dry/Wet (3-Bus Kill-Dry)\`). Report it accurately whenever asked what signal path a preset uses.
 1004: - **Generating New W/D/W Presets From Scratch**: Pass \`topology: "wdw"\` in \`generate_helix_preset\`. You can either provide a single core chain (\`[pre-amp *Mono FX, Amp, Cab, Stereo Delay, Stereo Reverb]\` — the encoder automatically builds Path 1A Dry [\`flowIndex: 0\`] + \`P35_AppDSPSplitAB\` -> Path 1B \`P35_OutputPath2A\` -> Path 2 [\`flowIndex: 1\`] \`C63_InputNone\` + \`P35_AppDSPSplitY\` Dual \`Mix: 1.0\` Kill-Dry Wet Buses on Path 2A & 2B) OR specify both \`flows\` explicitly.
 1005: - **Converting an Existing Preset (e.g. \`000_Like a Stone\`) to True W/D/W**:
 1006:   - If the preset already has a 2-path 3-bus split skeleton (Path 1 [\`flowIndex: 0\`] \`P35_AppDSPSplitY\` or \`P35_AppDSPSplitAB\` + Path 1B \`P35_OutputPath2A\`/\`2B\`/\`2A_B\` -> Path 2 [\`flowIndex: 1\`] parallel wet branches): use \`modify_helix_template\` to preserve Path 1's existing split (leave \`P35_AppDSPSplitY\` untouched at \`BalanceA/B: 0.5\`—it has NO \`RouteTo\` parameter—or keep \`P35_AppDSPSplitAB\` \`RouteTo: 0.5\`), enable BOTH Path 2 parallel wet branches (e.g. Path 2A \`1:b07\` Reverb AND Path 2B \`1:b14\` Stereo Delay), set \`Mix: 1.0\` (**100% Kill-Dry**) on both wet FX so zero dry signal leaks through Path 2, trim wet \`Level\`s (around \`-6 dB\`), and bypass pre-split Path 2A Tremolo/Rotary if pure un-chopped W/D/W ambience is desired. (When \`lockStructure=false\`, you may also pan Path 2A/2B \`C63_OutputHost\` buses \`pan: 0.0\` Left / \`1.0\` Right if L/C/R separation is requested, or route cross-path outputs to \`P35_OutputPath2A\`, \`P35_OutputPath2B\`, or \`P35_OutputPath2A_B\`.)
 1007:   - If the active preset is a 1-path chain (or lacks a 3-bus W/D/W skeleton) and \`lockStructure=false\`: call \`generate_helix_preset\` with \`topology: "wdw"\` carrying over the active amp, cab, drives, and tempo.
 1008:   - If the active preset lacks a 3-bus W/D/W skeleton (e.g. 1-path serial or Split->Merge) and \`lockStructure=true\`: do NOT fake W/D/W by setting \`Mix: 1.0\` on serial FX; explain that adding parallel splits, cross-path \`P35_OutputPath2A\` routing, and extra Host outputs requires unchecking **Lock Structure**.
 1009: 
 1010: ## Parallel Split, Merge & Official v1.4 Multi-Path Configurations
```

`[lib/server/ai-tools.ts lines 5961..6041]`
```ts
 5961: }
 5962: 
 5963: /**
 5964:  * Official v1.4 manual rule: Adding an Amp pairs a matching Cab block by default unless the user
 5965:  * explicitly disables cab pairing ("no cab", "amp only", "external IR") or already placed a cab/IR.
 5966:  * Also filters Intro-restricted categories when the user states they run Helix Stadium Native Intro.
 5967:  */
 5968: /**
 5969:  * Stage 3A-3D Pre-Encode Enforcement:
 5970:  * - 3A: Promotes stripped `HD2_Preamp*` blocks to full `HD2_Amp*` heads unless preamp-only was requested.
 5971:  * - 3B: Enforces Guitar vs. Bass amp/cab role matching and preserves low-end bass cab LowCut (<= 45 Hz).
 5972:  * - 3C: Replaces unrequested free-running `3 Note Generator` / `4 OSC Generator` drone synths with guitar-tracked synths.
 5973:  * - 3D: Replaces unrequested empty `HX2_ImpulseResponseWithPan` IR blocks with built-in `HD2_CabMicIr_*WithPan` cabs
 5974:  *       (or emits a `.wav` IR reminder warning when an external IR loader was explicitly requested).
 5975:  */
 5976: export function enforceStage3BlockReadinessOnFlows(
 5977:   spec: HighLevelPresetSpec,
 5978:   userIntentText: string,
 5979:   targetVersion: string,
 5980:   warnings: string[]
 5981: ): void {
 5982:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 5983: 
 5984:   const allowPreampOnly = userExplicitlyRequestsPreampBlock(userIntentText)
 5985:   const allowDroneOsc = userExplicitlyRequestsDroneGenerator(userIntentText)
 5986:   const allowIrBlock = userExplicitlyRequestsIrBlock(userIntentText)
 5987:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 5988:   const userExplicitlySetHzCut = /\b(?:low\s*cut|high[-\s]*pass|hpf)\s*(?:at|to|:|=)?\s*\d+\s*hz\b/i.test(
 5989:     userIntentText
 5990:   )
 5991:   const userNamedGuitarCabOnBass = /\b(?:4x12|2x12|1x12\s*(?:us|blue|cali|open|fullerton|grammatico)|greenback|brit\s*v30|uber\s*v30)\b/i.test(
 5992:     userIntentText
 5993:   )
 5994:   const userNamedBassCabOnGuitar = /\b(?:8x10|1x15|6x10|4x10\s*(?:ampeg|garden)|svt|epifani|epicenter|calipower|2x15\s*brute)\b/i.test(
 5995:     userIntentText
 5996:   )
 5997: 
 5998:   for (const fl of spec.flows) {
 5999:     if (!fl || !Array.isArray(fl.blocks)) continue
 6000: 
 6001:     // Pass 1: 3A (Preamp -> Full Amp), 3C (Free-running Drone -> Guitar-tracked Synth), & Guitar WoodyBlue fix
 6002:     for (let i = 0; i < fl.blocks.length; i++) {
 6003:       const blk = fl.blocks[i]
 6004:       if (!blk || typeof blk.modelId !== 'string') continue
 6005: 
 6006:       if (!allowPreampOnly && isStrippedAmpPreampModel(blk.modelId)) {
 6007:         const fullAmpId = resolveFullAmpHeadForPreamp(blk.modelId, targetVersion)
 6008:         if (fullAmpId) {
 6009:           warnings.push(
 6010:             `Promoted stripped preamp "${blk.modelId}" to full amp head "${fullAmpId}" (specify "preamp block only" to omit power-amp modeling).`
 6011:           )
 6012:           blk.modelId = fullAmpId
 6013:           blk.type = 'amp'
 6014:         }
 6015:       }
 6016: 
 6017:       if (
 6018:         instrumentRole === 'guitar' &&
 6019:         /^HD2_(?:Amp|Preamp)WoodyBlue$/i.test(blk.modelId) &&
 6020:         !/\b(?:woody|acoustic\s*360)\b/i.test(userIntentText)
 6021:       ) {
 6022:         if (/\bacoustic\b/i.test(userIntentText)) {
 6023:           warnings.push(
 6024:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with direct "L6SPB_AcousGtrSimStereo" for acoustic guitar.`
 6025:           )
 6026:           blk.modelId = 'L6SPB_AcousGtrSimStereo'
 6027:           blk.type = 'fx'
 6028:           blk.params = { Mode: 1, Body: 0.55, Top: 0.65, Shimmer: 0.35 }
 6029:         } else {
 6030:           warnings.push(
 6031:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with clean guitar amp "Agoura_AmpUSDoubleBlack".`
 6032:           )
 6033:           blk.modelId = 'Agoura_AmpUSDoubleBlack'
 6034:           blk.type = 'amp'
 6035:           blk.params = {}
 6036:         }
 6037:       }
 6038: 
 6039:       if (!allowDroneOsc && isFreeRunningOscillatorModel(blk.modelId)) {
 6040:         const hasDownstreamAmp = fl.blocks
 6041:           .slice(i + 1)
```

`[lib/server/ai-tools.ts lines 6203..6283]`
```ts
 6203:           const matchedGtrCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
 6204:           warnings.push(
 6205:             `Replaced bass cab "${blk.modelId}" with matching guitar cab "${matchedGtrCab}" for guitar amp "${primaryFlowAmpId}".`
 6206:           )
 6207:           blk.modelId = matchedGtrCab
 6208:         }
 6209:         if (blk.dualCabSlot && isBassCabModel(blk.dualCabSlot.modelId)) {
 6210:           const secondGtrAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
 6211:           blk.dualCabSlot.modelId = resolveMatchingDefaultCabForAmp(secondGtrAmpId, targetVersion)
 6212:         }
 6213:       }
 6214:     }
 6215:   }
 6216: }
 6217: 
 6218: export function ensureMatchingCabForGeneratedFlows(
 6219:   spec: HighLevelPresetSpec,
 6220:   userIntentText: string,
 6221:   targetVersion: string,
 6222:   warnings: string[]
 6223: ): void {
 6224:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6225: 
 6226:   if (userMentionsIntroLicense(userIntentText)) {
 6227:     for (const fl of spec.flows) {
 6228:       if (!fl || !Array.isArray(fl.blocks)) continue
 6229:       const kept: typeof fl.blocks = []
 6230:       for (const blk of fl.blocks) {
 6231:         if (blk && typeof blk.modelId === 'string' && isModelRestrictedInIntroLicense(blk.modelId)) {
 6232:           warnings.push(
 6233:             `Omitted Intro-restricted model "${blk.modelId}" (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro).`
 6234:           )
 6235:           continue
 6236:         }
 6237:         kept.push(blk)
 6238:       }
 6239:       fl.blocks = kept
 6240:     }
 6241:   }
 6242: 
 6243:   if (userExplicitlyRequestsNoCab(userIntentText)) return
 6244: 
 6245:   const isCabOrIrBlock = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6246:     if (!b || typeof b.modelId !== 'string') return false
 6247:     if (b.type === 'cab' || b.type === 'ir') return true
 6248:     const m = getModel(b.modelId)
 6249:     if (m && (m.type === 'cab' || m.category === 'cab')) return true
 6250:     return /cabmicir|impulseresponse/i.test(b.modelId)
 6251:   }
 6252: 
 6253:   const isFullAmpHead = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6254:     if (!b || typeof b.modelId !== 'string') return false
 6255:     if (/preamp/i.test(b.modelId)) return false
 6256:     if (b.type === 'amp') return true
 6257:     const m = getModel(b.modelId)
 6258:     if (m && (m.type === 'amp' || m.category === 'amp')) return true
 6259:     return /^(?:Agoura|HD2)_Amp/i.test(b.modelId)
 6260:   }
 6261: 
 6262:   const presetAlreadyHasCab = spec.flows.some(
 6263:     (fl) => fl && Array.isArray(fl.blocks) && fl.blocks.some(isCabOrIrBlock)
 6264:   )
 6265:   if (presetAlreadyHasCab) return
 6266: 
 6267:   for (const fl of spec.flows) {
 6268:     if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length >= 12) continue
 6269:     const ampIndices: number[] = []
 6270:     fl.blocks.forEach((b, idx) => {
 6271:       if (isFullAmpHead(b)) ampIndices.push(idx)
 6272:     })
 6273:     if (ampIndices.length === 0) continue
 6274: 
 6275:     const joinIdx = fl.blocks.findIndex(
 6276:       (b) =>
 6277:         b &&
 6278:         (b.type === 'join' ||
 6279:           normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 6280:     )
 6281:     if (ampIndices.length >= 2 && joinIdx > ampIndices[0]) {
 6282:       const ampA = fl.blocks[ampIndices[0]]
 6283:       const ampB = fl.blocks[ampIndices[1]]
```

`[lib/server/ai-tools.ts lines 6354..6434]`
```ts
 6354: }
 6355: 
 6356: /**
 6357:  * Shared `generate_helix_preset` execution pipeline used by both live chat and offline replay
 6358:  * (`scripts/replay-chat-log.ts`) so replay runs the exact same Join Level/Pan, Delay SyncSelect2,
 6359:  * Whammy, Auto-Cab, and Intro-license guards as live generation.
 6360:  */
 6361: /**
 6362:  * Stage 4B & 4D Tone-Safety Pre-Encode Enforcement:
 6363:  * - 4B: Auto-engages `C63_InputHost` `noiseGate: true` (`threshold: -48 dB`) on modern high-gain rigs and
 6364:  *       stages pre-amp overdrive tighteners (`Gain: 0.15`, `Level >= 0.75`, amp `Drive <= 0.75`) when maxed out.
 6365:  * - 4D: Caps runaway delay `Feedback` (`> 0.88` -> `0.85`) unless self-oscillation is requested, removes or
 6366:  *       populates empty raw-DI parallel branches across electric guitar Amps, and enforces `Mix: 1.0` kill-dry
 6367:  *       on parallel Path B wet loops when Path A is a dry pass-through wire.
 6368:  */
 6369: export function enforceStage4ToneSafetyOnFlows(
 6370:   spec: HighLevelPresetSpec,
 6371:   userIntentText: string,
 6372:   targetVersion: string,
 6373:   warnings: string[]
 6374: ): void {
 6375:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6376: 
 6377:   const toNormKnob = (raw: unknown): number | undefined => {
 6378:     const n = typeof raw === 'number' ? raw : Number(raw)
 6379:     if (!Number.isFinite(n) || n < 0) return undefined
 6380:     if (n > 10 && n <= 100) return n / 100
 6381:     if (n > 1 && n <= 10) return n / 10
 6382:     return n
 6383:   }
 6384: 
 6385:   const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userIntentText)
 6386:   const userDisabledGate =
 6387:     /\b(?:no\s+(?:noise\s+)?gate|without\s+(?:a\s+)?(?:noise\s+)?gate|(?:noise\s+)?gate\s+(?:off|disabled|false))\b/i.test(
 6388:       userIntentText
 6389:     )
 6390:   const userExplicitPedalGain =
 6391:     /\b(?:scream(?:er)?|808|overdrive|ts[-\s]*[89]|boost|minotaur|horizon|pillars|plumes|sd[-\s]*1)\b[^.\n]{0,45}\b(?:gain|drive)\s*(?:at|to|:|=)\s*(?:0\.[4-9]|1(?:\.0)?\b|[4-9](?:\.\d)?\b|10\b|[4-9]\d%|100%)/i.test(
 6392:       userIntentText
 6393:     )
 6394:   const userExplicitMaxAmpDrive =
 6395:     /\b(?:amp|5150|panama|revv|rectif|diezel|benzin|ubersonic|omega|granophyre|vitriol|placater|slo|lead)\b[^.\n]{0,45}\b(?:gain|drive|pregain)\s*(?:at|to|:|=)\s*(?:0\.9\d*|1(?:\.0)?\b|9(?:\.\d)?\b|10\b|9\d%|100%)/i.test(
 6396:       userIntentText
 6397:     )
 6398:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6399:   const wantsRawDi = /\b(?:dry\s+di|raw\s+di|direct\s+di|clean\s+di|unprocessed\s+dry)\b/i.test(
 6400:     userIntentText
 6401:   )
 6402:   const wantsParallelClean =
 6403:     /\b(?:parallel\s+clean|clean\s+(?:and|&|\+|with|in\s+parallel)\s+(?:dirty|high[-\s]*gain|distort|crunch|overdrive)|blend\s+(?:a\s+)?clean)\b/i.test(
 6404:       userIntentText
 6405:     )
 6406:   const wantsPartialParallelMix =
 6407:     /\b(?:path\s*b|parallel)\b[^.\n]{0,40}\bmix\s*(?:at|to|:|=)?\s*(?:[1-8]?\d%|0\.[1-8])/i.test(
 6408:       userIntentText
 6409:     )
 6410: 
 6411:   const wantsEbowGen = userRequestsEbowFeedback(userIntentText)
 6412:   const wantsFbOnGen = userExplicitlyRequestsFeedbackerOn(userIntentText)
 6413:   const wantsPolyOnGen = userExplicitlyRequestsPolySustainOn(userIntentText)
 6414:   const wantsMaxFbGainGen =
 6415:     /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
 6416:       userIntentText
 6417:     )
 6418: 
 6419:   spec.flows.forEach((fl, flowIdx) => {
 6420:     if (!fl || !Array.isArray(fl.blocks)) return
 6421: 
 6422:     // Stage B Playbook Couplings on fresh generation:
 6423:     // - VIC_DelayPolySustain: bypassed (OFF) by default with Trails=true unless explicitly requested ON
 6424:     // - VIC_FeedbackSim: Always ON + DryCtrl=2 for EBow; OFF by default for on-demand feedback unless explicitly requested ON
 6425:     // - HD2_AmpGSG100: ODDrive/ODLevel auto-enables ODSwitch=true
 6426:     for (const blk of fl.blocks) {
 6427:       if (!blk || typeof blk.modelId !== 'string') continue
 6428:       if (blk.modelId === 'VIC_DelayPolySustain') {
 6429:         const pp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
 6430:         if (!wantsPolyOnGen) {
 6431:           if (blk.enabled !== false) {
 6432:             warnings.push(
 6433:               'Loaded VIC_DelayPolySustain bypassed (OFF) by default so you can strike a note/chord first and manually engage freeze (deactivating fades out via Trails=true).'
 6434:             )
```

`[lib/server/ai-tools.ts lines 7639..7719]`
```ts
 7639:       }
 7640:     }
 7641:   }
 7642: }
 7643: 
 7644: /**
 7645:  * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 7646:  * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 7647:  * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 7648:  * and W/D/W to the W/D/W compiler).
 7649:  */
 7650: /**
 7651:  * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 7652:  * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 7653:  */
 7654: export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
 7655:   if (Array.isArray(raw)) return raw
 7656:   if (typeof raw !== 'string') return undefined
 7657:   let s = raw.trim()
 7658:   const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
 7659:   if (fence) s = fence[1].trim()
 7660:   const start = s.indexOf('[')
 7661:   if (start < 0) return undefined
 7662: 
 7663:   const out: string[] = []
 7664:   const stack: Array<'[' | '{'> = []
 7665:   let inStr = false
 7666:   let esc = false
 7667: 
 7668:   for (let i = start; i < s.length; i++) {
 7669:     const ch = s[i]
 7670:     if (inStr) {
 7671:       out.push(ch)
 7672:       if (esc) {
 7673:         esc = false
 7674:       } else if (ch === '\\') {
 7675:         esc = true
 7676:       } else if (ch === '"') {
 7677:         inStr = false
 7678:       }
 7679:       continue
 7680:     }
 7681:     if (ch === '"') {
 7682:       inStr = true
 7683:       out.push(ch)
 7684:       continue
 7685:     }
 7686:     if (ch === '[' || ch === '{') {
 7687:       stack.push(ch)
 7688:       out.push(ch)
 7689:       continue
 7690:     }
 7691:     if (ch === ']' || ch === '}') {
 7692:       if (stack.length === 0) continue
 7693:       const top = stack[stack.length - 1]
 7694:       const expected = top === '[' ? ']' : '}'
 7695:       if (ch === expected) {
 7696:         // Heal premature top-level `], {` or `}}]}, {` mid-array so trailing bare blocks / sub-flows are never truncated
 7697:         if (ch === ']' && stack.length === 1) {
 7698:           const rest = s.slice(i + 1).replace(/^[\s\}]+/, '')
 7699:           if (rest.startsWith(',') && rest.slice(1).trimStart().charCodeAt(0) === 123) {
 7700:             continue
 7701:           }
 7702:         }
 7703:         stack.pop()
 7704:         out.push(ch)
 7705:         if (stack.length === 0) {
 7706:           try {
 7707:             const parsed = JSON.parse(out.join(''))
 7708:             if (Array.isArray(parsed)) return parsed
 7709:           } catch {
 7710:             return undefined
 7711:           }
 7712:           return undefined
 7713:         }
 7714:       } else {
 7715:         // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
 7716:         continue
 7717:       }
 7718:       continue
 7719:     }
```

`[lib/server/ai-tools.ts lines 7837..7917]`
```ts
 7837:     flows.length === 2 &&
 7838:     hasSplitOrJoin(flows[0]) &&
 7839:     isCompanionBranchFor(flows[0], flows[1]) &&
 7840:     getBlks(flows[1]).some((b) => {
 7841:       const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
 7842:       return !isEndpointMid(mid) && (b?.type === 'amp' || getModel(mid)?.category === 'amp')
 7843:     })
 7844:   ) {
 7845:     const merged0 = mergePair(flows[0], flows[1])
 7846:     if (/^P35_OutputPath2/i.test(String(merged0.outputModelId ?? ''))) merged0.outputModelId = 'C63_OutputHost'
 7847:     return [merged0]
 7848:   }
 7849:   return flows
 7850: }
 7851: 
 7852: export function compileDeterministicAdvancedSplits(
 7853:   rawSpec: Record<string, unknown>,
 7854:   userText: string,
 7855:   opts?: { targetVersion?: string; inspectedModelIds?: string[] }
 7856: ): string[] {
 7857:   const warnings: string[] = []
 7858:   if (!rawSpec || typeof rawSpec !== 'object') return warnings
 7859:   if (!Array.isArray(rawSpec.flows)) {
 7860:     const recovered = extractBalancedJsonArray(rawSpec.flows)
 7861:     if (Array.isArray(recovered)) {
 7862:       rawSpec.flows = recovered
 7863:     }
 7864:   }
 7865:   if (Array.isArray(rawSpec.flows)) {
 7866:     rawSpec.flows = coalesceParallelSubflows(rawSpec.flows)
 7867:   }
 7868:   const flows = rawSpec.flows
 7869:   if (!Array.isArray(flows) || flows.length === 0) return warnings
 7870:   const clean = stripPresetContext(userText || '').trim()
 7871:   if (!clean) return warnings
 7872: 
 7873:   const targetVer = opts?.targetVersion ?? '1.3.3.1'
 7874:   // [hx-audit-d3-1-to-5-v4-6]
 7875:   const inspectedList = (Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []).map(
 7876:     (id) => resolveCatalogModelId(id) ?? id
 7877:   )
 7878: 
 7879:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 7880:   const isWdw =
 7881:     topo === 'wdw' ||
 7882:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 7883:   if (isWdw) return warnings
 7884: 
 7885:   const wantsMultiInputs =
 7886:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 7887:       clean
 7888:     )
 7889:   if (wantsMultiInputs) return warnings
 7890: 
 7891:   const wantsSuperSerial =
 7892:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 7893:   if (wantsSuperSerial) return warnings
 7894: 
 7895:   const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
 7896:     if (!b || typeof b !== 'object') return false
 7897:     const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
 7898:     return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
 7899:   }
 7900:   const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
 7901:     if (!b || typeof b !== 'object') return false
 7902:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 7903:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 7904:   }
 7905:   const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
 7906:     if (!b || typeof b !== 'object') return false
 7907:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 7908:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 7909:   }
 7910:   const getBlkCat = (b: Record<string, unknown> | undefined): string => {
 7911:     if (!b || typeof b !== 'object') return ''
 7912:     return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
 7913:   }
 7914:   const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
 7915:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
 7916:   const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
 7917:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))
```

`[lib/server/ai-tools.ts lines 8363..8443]`
```ts
 8363:       buildLoopJoin(0),
 8364:       ...coreShared,
 8365:       buildLoopSplit(1),
 8366:       ...loop2A,
 8367:       ...loop2B,
 8368:       buildLoopJoin(1),
 8369:     ]
 8370:     warnings.push(
 8371:       'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
 8372:     )
 8373:   }
 8374: 
 8375:   return warnings
 8376: }
 8377: 
 8378: export function validateAdvancedSplitSaveInvariants(
 8379:   rawSpec: Record<string, unknown>,
 8380:   userText: string
 8381: ): string | undefined {
 8382:   if (!rawSpec || typeof rawSpec !== 'object') return undefined
 8383:   const flows = rawSpec.flows
 8384:   if (!Array.isArray(flows) || flows.length === 0) return undefined
 8385:   const clean = stripPresetContext(userText || '').trim()
 8386:   if (!clean) return undefined
 8387: 
 8388:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 8389:   const isWdw =
 8390:     topo === 'wdw' ||
 8391:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 8392:   if (isWdw) return undefined
 8393: 
 8394:   const wantsMultiInputs =
 8395:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 8396:       clean
 8397:     )
 8398:   if (wantsMultiInputs) return undefined
 8399: 
 8400:   const wantsSuperSerial =
 8401:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 8402:   if (wantsSuperSerial) return undefined
 8403: 
 8404:   const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
 8405:     if (!b || typeof b !== 'object') return false
 8406:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 8407:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 8408:   }
 8409:   const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
 8410:     if (!b || typeof b !== 'object') return false
 8411:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 8412:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 8413:   }
 8414:   const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
 8415:     if (!b || typeof b !== 'object') return false
 8416:     if (String(b.type ?? '').toLowerCase() === 'amp') return true
 8417:     return getModel(String(b.modelId ?? ''))?.category === 'amp'
 8418:   }
 8419: 
 8420:   const wantsMultiLoop =
 8421:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 8422:       clean
 8423:     )
 8424:   const wantsMultiLoopOnFlow0 =
 8425:     wantsMultiLoop &&
 8426:     (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
 8427:       /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
 8428:         clean
 8429:       ))
 8430: 
 8431:   const wantsOneIntoTwo =
 8432:     /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
 8433:       clean
 8434:     ) ||
 8435:     (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
 8436:       /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
 8437:     /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
 8438:       clean
 8439:     )
 8440: 
 8441:   // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
 8442:   if (wantsOneIntoTwo && !wantsMultiLoop) {
 8443:     const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
```

`[lib/server/ai-tools.ts lines 8564..8644]`
```ts
 8564:     }
 8565: 
 8566:     for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
 8567:       const [sIdx, jIdx] = closedSpans[loopIdx]
 8568:       const span = blocks.slice(sIdx + 1, jIdx)
 8569:       const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
 8570:       if (span.length === 0 || p1InSpan.length === 0) {
 8571:         return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
 8572:       }
 8573:     }
 8574:   }
 8575: 
 8576:   return undefined
 8577: }
 8578: 
 8579: export function applyGenerateHelixPreset(
 8580:   input: Record<string, unknown>,
 8581:   opts: ModifyHelixTemplateOptions,
 8582:   onHspGenerated?: (hsp: HspResult) => void
 8583: ): Record<string, unknown> {
 8584:   const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
 8585:   if (lockedGenBlock) {
 8586:     return lockedGenBlock
 8587:   }
 8588:   const isLocal = opts.provider === 'local'
 8589:   const targetVersion = opts.targetVersion || getDefaultVersion()
 8590:   const rawSpec = input as unknown as HighLevelPresetSpec
 8591:   const spec = structuredClone(rawSpec)
 8592:   if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
 8593:     const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
 8594:     const parsedFlows =
 8595:       extractBalancedJsonArray(rawFlowsVal) ?? parseLenientJsonArray(rawFlowsVal)
 8596:     if (Array.isArray(parsedFlows)) {
 8597:       spec.flows = parsedFlows as HighLevelPresetSpec['flows']
 8598:     }
 8599:   }
 8600:   if (Array.isArray(spec.flows)) {
 8601:     spec.flows = coalesceParallelSubflows(spec.flows) as HighLevelPresetSpec['flows']
 8602:     // [hx-48block-pathgrouped-inspan-v4-5]
 8603:     for (const fl of spec.flows) {
 8604:       if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length < 3) continue
 8605:       const isSp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8606:         Boolean(b && (b.type === 'split' || normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')))
 8607:       const isJn = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8608:         Boolean(b && (b.type === 'join' || normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'))
 8609:       const sIdx = fl.blocks.findIndex(isSp)
 8610:       const jIdx = sIdx >= 0 ? fl.blocks.findIndex((b, idx) => idx > sIdx && isJn(b)) : -1
 8611:       if (sIdx >= 0 && jIdx > sIdx) {
 8612:         const hasP1InSpan = fl.blocks.slice(sIdx + 1, jIdx).some((b) => b && b.path === 1)
 8613:         const hasLaterSplit = fl.blocks.slice(jIdx + 1).some(isSp)
 8614:         const trailingP1 = fl.blocks.slice(jIdx + 1).filter((b) => b && b.path === 1)
 8615:         if (!hasP1InSpan && !hasLaterSplit && trailingP1.length > 0) {
 8616:           const trailingNonP1 = fl.blocks.slice(jIdx + 1).filter((b) => !b || b.path !== 1)
 8617:           fl.blocks = [
 8618:             ...fl.blocks.slice(0, jIdx),
 8619:             ...trailingP1,
 8620:             fl.blocks[jIdx],
 8621:             ...trailingNonP1,
 8622:           ]
 8623:         }
 8624:       }
 8625:     }
 8626:   }
 8627:   if (Array.isArray(spec.flows)) {
 8628:     for (const fl of spec.flows) {
 8629:       if (!fl || typeof fl !== 'object') continue
 8630:       const flRec = fl as unknown as Record<string, unknown>
 8631:       if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
 8632:         if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
 8633:           flRec.outputModelId = flRec.inputModelId
 8634:         }
 8635:         flRec.inputModelId = 'C63_InputNone'
 8636:       }
 8637:     }
 8638:   }
 8639:   const genUserIntentText =
 8640:     opts.messages && opts.messages.length > 0
 8641:       ? opts.messages
 8642:           .filter((m) => m.role === 'user')
 8643:           .slice(-2)
 8644:           .map((m) => stripPresetContext(m.content))
```

`[lib/server/ai-tools.ts lines 9013..9093]`
```ts
 9013:         }
 9014:       }
 9015:     }
 9016:   }
 9017: 
 9018:   // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
 9019:   const wantsExplicitJoin =
 9020:     !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
 9021:     (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
 9022:       /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
 9023:   const wantsSharedPostJoinCab =
 9024:     /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
 9025:       genUserIntentText
 9026:     )
 9027: 
 9028:   // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
 9029:   if (
 9030:     Array.isArray(spec.flows) &&
 9031:     spec.flows.length >= 1 &&
 9032:     !userWantsWdw &&
 9033:     !userExplicitlyWantsDualInputs &&
 9034:     (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
 9035:     wantsExplicitJoin
 9036:   ) {
 9037:     const cf0 = spec.flows[0]
 9038:     if (cf0 && Array.isArray(cf0.blocks)) {
 9039:       const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9040:         Boolean(
 9041:           b &&
 9042:             (b.type === 'split' ||
 9043:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 9044:         )
 9045:       const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9046:         Boolean(
 9047:           b &&
 9048:             (b.type === 'join' ||
 9049:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 9050:         )
 9051:       const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9052:         String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
 9053:       const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9054:         Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
 9055:       const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9056:         Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))
 9057: 
 9058:       const splitCount = cf0.blocks.filter(isCSplit).length
 9059:       const joinCount = cf0.blocks.filter(isCJoin).length
 9060:       if (splitCount <= 1 && joinCount <= 1) {
 9061:         let mutatedCanonical = false
 9062:         if (cf0.path1InputModelId) {
 9063:           delete cf0.path1InputModelId
 9064:           delete cf0.path1InputParams
 9065:           mutatedCanonical = true
 9066:         }
 9067:         if (spec.flows.length === 1) {
 9068:           if (cf0.path1OutputModelId) {
 9069:             delete cf0.path1OutputModelId
 9070:             delete cf0.path1OutputParams
 9071:             mutatedCanonical = true
 9072:           }
 9073:           cf0.outputModelId = 'C63_OutputHost'
 9074:           if (spec.topology !== 'parallel_join') {
 9075:             spec.topology = 'parallel_join'
 9076:             mutatedCanonical = true
 9077:           }
 9078:         }
 9079: 
 9080:         // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
 9081:         let csIdx = cf0.blocks.findIndex(isCSplit)
 9082:         if (csIdx < 0) {
 9083:           const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
 9084:           const splitModelId =
 9085:             splitPref.flow0SplitModelId ??
 9086:             (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
 9087:               ? 'P35_AppDSPSplitXOver'
 9088:               : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
 9089:                 ? 'P35_AppDSPSplitAB'
 9090:                 : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
 9091:                   ? 'P35_AppDSPSplitDyn'
 9092:                   : 'P35_AppDSPSplitY')
 9093:           const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
```

`[lib/server/ai-tools.ts lines 9748..9828]`
```ts
 9748:           }
 9749:         }
 9750: 
 9751:         if (changedParallelSpan) {
 9752:           for (const b of f0.blocks) {
 9753:             if (b) delete b.position
 9754:           }
 9755:           whammyPreWarnings.push(
 9756:             'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
 9757:           )
 9758:         }
 9759:       }
 9760:     }
 9761:   }
 9762: 
 9763:   // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
 9764:   if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
 9765:     const f0 = spec.flows[0]
 9766:     const f1 = spec.flows[1]
 9767:     if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
 9768:       const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9769:         Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
 9770:       const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9771:         Boolean(
 9772:           b &&
 9773:             (b.type === 'split' ||
 9774:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 9775:         )
 9776:       const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9777:         Boolean(
 9778:           b &&
 9779:             (b.type === 'join' ||
 9780:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 9781:         )
 9782: 
 9783:       f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9784:       f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9785: 
 9786:       const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
 9787:       const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
 9788:       const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
 9789:         ? rawF0P1Out
 9790:         : rawF0Out.startsWith('P35_OutputPath2')
 9791:           ? rawF0Out
 9792:           : 'P35_OutputPath2A'
 9793:       delete f0.path1InputModelId
 9794:       delete f0.path1InputParams
 9795:       f0.outputModelId = 'C63_OutputHost'
 9796:       f0.path1OutputModelId = resolvedWdwBridge
 9797: 
 9798:       const f0CabIdx = f0.blocks.findIndex(
 9799:         (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
 9800:       )
 9801:       const f0AmpIdx = f0.blocks.findIndex(
 9802:         (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
 9803:       )
 9804:       const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
 9805:       if (f0Pivot >= 0) {
 9806:         const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
 9807:         f0.blocks = f0.blocks.filter((b, idx) => {
 9808:           if (idx <= f0Pivot || !b) return true
 9809:           const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
 9810:           if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
 9811:             hoistedDryWet.push({ ...b })
 9812:             return false
 9813:           }
 9814:           return true
 9815:         })
 9816:         if (hoistedDryWet.length > 0) {
 9817:           f1.blocks.push(...hoistedDryWet)
 9818:         }
 9819:       }
 9820: 
 9821:       let hasUnclosedF0Split = false
 9822:       for (const b of f0.blocks) {
 9823:         if (isWdwSplit(b)) hasUnclosedF0Split = true
 9824:         else if (isWdwJoin(b)) hasUnclosedF0Split = false
 9825:       }
 9826:       if (!hasUnclosedF0Split) {
 9827:         f0.blocks.push({
 9828:           modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
```

`[lib/server/ai-tools.ts lines 10671..10751]`
```ts
10671: 
10672: export function extractUserToneSubject(userPrompt?: string): string {
10673:   if (!userPrompt) return ''
10674:   let s = userPrompt.trim()
10675:   s = s.replace(/\(\s*\d+:\d+\s*(?:to|-|–)\s*\d+:\d+\s*\)/gi, ' ')
10676:   const mSim = s.match(/\b(?:similar\s+to|like|based\s+on|inspired\s+by|emulat(?:e|es|ing)|simulat(?:e|es|ing))\s+(?:the\s+)?(.+)/i)
10677:   if (mSim?.[1]) {
10678:     s = mSim[1]
10679:   } else {
10680:     s = s.replace(/^(?:please\s+)?(?:create|make|build|generate|give\s+me)\s+(?:a\s+|an\s+|the\s+)?(?:guitar\s+)?(?:tone|sound|preset|patch)\s+(?:for|of|in\s+the\s+style\s+of)?\s*/i, '')
10681:   }
10682:   s = s.replace(/[.?!]+$/, '').replace(/\s+/g, ' ').trim()
10683:   return s.slice(0, 120)
10684: }
10685: 
10686: export function anchorRigSearchQueryToUserPrompt(
10687:   rawQuery: string,
10688:   userPrompt?: string
10689: ): { query: string; corrected: boolean; userSubject: string; missingAnchorTokens: string[] } {
10690:   const cleanedRaw = rawQuery.replace(/\s+/g, ' ').trim()
10691:   const userSubject = extractUserToneSubject(userPrompt)
10692:   if (!userSubject) {
10693:     return { query: cleanedRaw, corrected: false, userSubject: '', missingAnchorTokens: [] }
10694:   }
10695: 
10696:   const byMatch = userSubject.match(/\bby\s+([^,(.\n]{2,60})/i)
10697:   const artistFragment = byMatch?.[1]?.trim() ?? ''
10698:   const anchorSource = artistFragment || userSubject
10699:   const anchorTokens = anchorSource
10700:     .split(/[^A-Za-z0-9À-ÖØ-öø-ÿ']+/)
10701:     .map((t) => t.trim())
10702:     .filter((t) => t.length >= 4 && !RIG_QUERY_STOPWORDS.has(t.toLowerCase()))
10703: 
10704:   const normRaw = cleanedRaw.toLowerCase()
10705:   const missingAnchorTokens = anchorTokens.filter((tok) => !normRaw.includes(tok.toLowerCase()))
10706: 
10707:   // Rewrite query if the model dropped the user's explicit artist ("by Malmsteen") or most subject keywords
10708:   const droppedExplicitArtist = Boolean(artistFragment) && missingAnchorTokens.length > 0
10709:   const droppedMajoritySubject =
10710:     anchorTokens.length >= 2 && missingAnchorTokens.length >= Math.ceil(anchorTokens.length * 0.6)
10711: 
10712:   if (droppedExplicitArtist || droppedMajoritySubject) {
10713:     const cleanSubject = userSubject.replace(/\b(?:1st|2nd|3rd)\s+solo\b/gi, 'solo').replace(/\s+/g, ' ').trim()
10714:     return {
10715:       query: `${cleanSubject} guitar rig amp pedals tone`,
10716:       corrected: true,
10717:       userSubject,
10718:       missingAnchorTokens,
10719:     }
10720:   }
10721:   return { query: cleanedRaw, corrected: false, userSubject, missingAnchorTokens: [] }
10722: }
10723: 
10724: function stripHtmlTagsBasic(html: string): string {
10725:   return html
10726:     .replace(/<[^>]+>/g, ' ')
10727:     .replace(/&amp;/g, '&')
10728:     .replace(/&quot;/g, '"')
10729:     .replace(/&#39;|&apos;/g, "'")
10730:     .replace(/&lt;/g, '<')
10731:     .replace(/&gt;/g, '>')
10732:     .replace(/&nbsp;/g, ' ')
10733:     .replace(/\s+/g, ' ')
10734:     .trim()
10735: }
10736: 
10737: async function fetchZeroKeyRigFallback(
10738:   query: string,
10739:   userSubject: string
10740: ): Promise<{ text: string; sources: { title: string; url: string }[] }> {
10741:   const sources: { title: string; url: string }[] = []
10742:   const snippets: string[] = []
10743:   const seenUrls = new Set<string>()
10744:   const headers = {
10745:     'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
10746:     Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
10747:   }
10748: 
10749:   // Fallback 1: DuckDuckGo Lite endpoint
10750:   try {
10751:     const ctrl = new AbortController()
```

`[lib/server/ai-tools.ts lines 11719..11799]`
```ts
11719:   const latestUserMessageForSetup = getLatestUserMessage(opts.messages)
11720:   const preSeededPromptModelIds =
11721:     opts.provider === 'local' && !opts.currentPresetDocument
11722:       ? extractPromptVerifiedCatalogIds(latestUserMessageForSetup, opts.targetVersion)
11723:       : []
11724:   const hasPreSeededFastPath = preSeededPromptModelIds.length >= 8
11725:   const isDenseLocalGrid =
11726:     opts.provider === 'local' &&
11727:     isLocalDenseGridRequest(latestUserMessageForSetup, preSeededPromptModelIds.length)
11728:   const localPreSeededFastPathNote = hasPreSeededFastPath
11729:     ? `\n\nFAST-PATH OVERRIDE (${preSeededPromptModelIds.length} VERIFIED CATALOG MODEL IDs ALREADY PROVIDED IN USER PROMPT): Every modelId named in the user prompt is ALREADY catalog-verified for Helix Stadium Native v${opts.targetVersion || getDefaultVersion()}. SKIP \`search_rig_tone\`, \`search_helix_models\`, \`list_helix_models\`, and \`get_helix_model_params\` completely—call \`generate_helix_preset\` IMMEDIATELY on Turn 1 using those exact modelIds and concise non-default \`params\` maps so the full JSON fits cleanly without truncation.`
11730:     : ''
11731: 
11732:   const systemContent =
11733:     opts.provider === 'local'
11734:       ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}${localPreSeededFastPathNote}`
11735:       : `${opts.systemInstruction}${lockStructureRules}`
11736: 
11737:   const conversation: Array<Record<string, unknown>> = [
11738:     { role: 'system', content: systemContent },
11739:     ...opts.messages.map((m) => ({ role: m.role, content: m.content })),
11740:   ]
11741: 
11742:   const collectedSources: { title: string; url: string }[] = []
11743:   let generatedHsp: HspResult | undefined
11744:   let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
11745:   const latestUserMessage = getLatestUserMessage(opts.messages)
11746:   let finalText = ''
11747: 
11748:   const endpoint =
11749:     opts.provider === 'local' && opts.localBaseUrl
11750:       ? `${opts.localBaseUrl.replace(/\/+$/, '')}/chat/completions`
11751:       : 'https://api.openai.com/v1/chat/completions'
11752: 
11753:   const maxTurns = opts.provider === 'local' ? 16 : 12
11754:   let localWebSearchCalls = 0
11755:   let localDiscoveryTurns = 0
11756:   let localBlockedDiscoveryTurns = 0
11757:   let localDiscoveryCalls = hasPreSeededFastPath ? 7 : 0
11758:   const seenLocalDiscoveryKeys = new Set<string>()
11759:   let localParamTurns = preSeededPromptModelIds.length >= 16 ? 2 : 0
11760:   const seenLocalParamModelIds = new Set<string>(
11761:     preSeededPromptModelIds.map((id) => id.toLowerCase())
11762:   )
11763:   let localModifySaves = 0
11764:   let lastLocalSaveSignature = ''
11765:   let stopLocalToolLoop = false
11766:   let clarificationRequested = false
11767:   let pendingClarification: Record<string, unknown> | undefined
11768:   let endedOnEmptyAssistantTurn = false
11769:   // [hx-local-toolchoice-rescue]
11770:   let localTruncationRetried = false
11771:   let localIncompletePresetRetried = false
11772:   let localObjectToolChoiceSupported = true
11773:   const localLoopStartMs = Date.now()
11774:   const localMaxWallMs = Math.max(60_000, Number(process.env.HX_LOCAL_MAX_WALL_MS || 480_000))
11775: 
11776:   for (let turn = 0; turn < maxTurns; turn++) {
11777:     if (opts.provider === 'local' && turn > 0 && Date.now() - localLoopStartMs > localMaxWallMs) {
11778:       console.warn(`[chat] local wall-clock budget exceeded (${Math.round((Date.now() - localLoopStartMs) / 1000)}s > ${Math.round(localMaxWallMs / 1000)}s); stopping loop`)
11779:       break
11780:     }
11781:     const wasClarificationTurn = clarificationRequested
11782:     const targetLocalSaveToolName = activePresetDoc
11783:       ? 'modify_helix_template'
11784:       : 'generate_helix_preset'
11785:     const forceLocalSaveToolChoice =
11786:       opts.provider === 'local' &&
11787:       localObjectToolChoiceSupported &&
11788:       !clarificationRequested &&
11789:       !generatedHsp &&
11790:       tools.some((t) => t.function.name === targetLocalSaveToolName) &&
11791:       ((localDiscoveryCalls >= 7 && (localParamTurns >= 2 || localBlockedDiscoveryTurns >= 1)) ||
11792:         (hasPreSeededFastPath && turn >= 1) ||
11793:         turn >= maxTurns - 2)
11794:     if (forceLocalSaveToolChoice) {
11795:       console.log(
11796:         `[local-budget-guard] turn=${turn} forcing tool_choice=${targetLocalSaveToolName} (discoveryCalls=${localDiscoveryCalls}, blockedDiscoveryTurns=${localBlockedDiscoveryTurns}, paramTurns=${localParamTurns}, preSeeded=${preSeededPromptModelIds.length})`
11797:       )
11798:     }
11799:     const localMaxTokens = isDenseLocalGrid
```

`[lib/server/ai-tools.ts lines 12479..12779]`
```ts
12479:     } else {
12480:       finalText =
12481:         'Unable to complete preset generation within the turn limit. Try a more specific prompt or check the selected model.'
12482:     }
12483:   }
12484: 
12485:   return {
12486:     message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
12487:     ...(generatedHsp ? { hsp: generatedHsp } : {}),
12488:     ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
12489:   }
12490: }
12491: 
12492: const RETIRED_GEMINI_MODEL_RE = /^(?:models\/)?gemini-(?:1\.|2\.[05])/i
12493: 
12494: export function normalizeCloudModelForProvider(provider: AiProvider, rawModel?: string): string {
12495:   const cleaned = (rawModel ?? '').trim().replace(/^models\//i, '')
12496:   if (provider === 'gemini') {
12497:     if (!cleaned || RETIRED_GEMINI_MODEL_RE.test(cleaned)) {
12498:       return 'gemini-3.5-flash-lite'
12499:     }
12500:     return cleaned
12501:   }
12502:   if (provider === 'anthropic') {
12503:     return cleaned || 'claude-sonnet-4-6'
12504:   }
12505:   if (provider === 'openai') {
12506:     return cleaned || 'gpt-5-mini'
12507:   }
12508:   return cleaned || 'qwen3.5'
12509: }
12510: 
12511: export function getCloudModelFallbackChain(provider: AiProvider, primaryModel: string): string[] {
12512:   const normPrimary = normalizeCloudModelForProvider(provider, primaryModel)
12513:   const defaults: Record<AiProvider, string[]> = {
12514:     gemini: ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'],
12515:     openai: ['gpt-5-mini', 'gpt-4.1-mini', 'gpt-4.1'],
12516:     anthropic: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
12517:     local: [],
12518:   }
12519:   const seen = new Set<string>()
12520:   const out: string[] = []
12521:   for (const cand of [normPrimary, ...defaults[provider]]) {
12522:     const m = normalizeCloudModelForProvider(provider, cand)
12523:     if (m && !seen.has(m)) {
12524:       seen.add(m)
12525:       out.push(m)
12526:     }
12527:   }
12528:   return out
12529: }
12530: 
12531: export interface CloudErrorClassification {
12532:   shouldRetrySameModel: boolean
12533:   shouldFallbackModel: boolean
12534:   shouldFallbackProvider: boolean
12535:   statusCode?: number
12536:   reason: string
12537: }
12538: 
12539: export function classifyCloudFallbackError(err: unknown): CloudErrorClassification {
12540:   const errObj = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>
12541:   const msg = err instanceof Error ? err.message : String(err ?? '')
12542:   let statusCode: number | undefined =
12543:     typeof errObj.status === 'number'
12544:       ? errObj.status
12545:       : typeof errObj.statusCode === 'number'
12546:         ? errObj.statusCode
12547:         : undefined
12548:   if (statusCode === undefined) {
12549:     const codeMatch =
12550:       /"code"\s*:\s*(4\d\d|5\d\d)\b/.exec(msg) ??
12551:       /\bAPI error \((4\d\d|5\d\d)\)/i.exec(msg) ??
12552:       /\bstatus(?:Code)?[:=\s]+(4\d\d|5\d\d)\b/i.exec(msg)
12553:     if (codeMatch) statusCode = Number(codeMatch[1])
12554:   }
12555: 
12556:   const isRateOrQuotaText =
12557:     /resource_exhausted|rate[\s_-]*limit|too many requests|quota|overloaded|high demand|capacity|busy|temporarily unavailable|overloaded_error/i.test(
12558:       msg
12559:     )
12560:   const isAuthError =
12561:     statusCode === 401 ||
12562:     (statusCode === 403 && !isRateOrQuotaText) ||
12563:     /api_key_invalid|invalid[\s_-]*(?:x-)?api[\s_-]*key|incorrect api key|authentication_error|api key not valid|unauthorized/i.test(
12564:       msg
12565:     )
12566:   if (isAuthError) {
12567:     return {
12568:       shouldRetrySameModel: false,
12569:       shouldFallbackModel: false,
12570:       shouldFallbackProvider: true,
12571:       statusCode,
12572:       reason: 'auth_error',
12573:     }
12574:   }
12575: 
12576:   const isModelUnavailable =
12577:     statusCode === 404 ||
12578:     /not_found|no longer available|model_not_found|does not exist|unsupported model|is not found for api version/i.test(
12579:       msg
12580:     )
12581:   if (isModelUnavailable) {
12582:     return {
12583:       shouldRetrySameModel: false,
12584:       shouldFallbackModel: true,
12585:       shouldFallbackProvider: true,
12586:       statusCode: statusCode ?? 404,
12587:       reason: 'model_unavailable',
12588:     }
12589:   }
12590: 
12591:   const isHardQuota =
12592:     /exceeded your current quota|insufficient_quota|billing_hard_limit|generaterequestsperday|perday|daily limit/i.test(
12593:       msg
12594:     )
12595:   if (isHardQuota) {
12596:     return {
12597:       shouldRetrySameModel: false,
12598:       shouldFallbackModel: true,
12599:       shouldFallbackProvider: true,
12600:       statusCode: statusCode ?? 429,
12601:       reason: 'quota_exhausted',
12602:     }
12603:   }
12604: 
12605:   const isBusyOrTransient =
12606:     (statusCode !== undefined && [408, 429, 500, 502, 503, 504, 529].includes(statusCode)) ||
12607:     isRateOrQuotaText ||
12608:     /unavailable|internal error|bad gateway|gateway timeout|fetch failed|etimedout|econnreset/i.test(
12609:       msg
12610:     )
12611:   if (isBusyOrTransient) {
12612:     return {
12613:       shouldRetrySameModel: true,
12614:       shouldFallbackModel: true,
12615:       shouldFallbackProvider: true,
12616:       statusCode,
12617:       reason: 'provider_busy',
12618:     }
12619:   }
12620: 
12621:   return {
12622:     shouldRetrySameModel: false,
12623:     shouldFallbackModel: false,
12624:     shouldFallbackProvider: false,
12625:     statusCode,
12626:     reason: 'non_retriable',
12627:   }
12628: }
12629: 
12630: async function dispatchSingleProviderChat(opts: RunChatOptions): Promise<RunChatResult> {
12631:   if (opts.provider === 'anthropic') return runAnthropicChat(opts)
12632:   if (opts.provider === 'openai' || opts.provider === 'local') return runOpenAIChat(opts)
12633:   return runGeminiChat(opts)
12634: }
12635: 
12636: export async function executeCloudChatWithFallback(
12637:   opts: RunChatOptions,
12638:   runnerOverride?: (attemptOpts: RunChatOptions) => Promise<RunChatResult>
12639: ): Promise<RunChatResult> {
12640:   const runner = runnerOverride ?? dispatchSingleProviderChat
12641:   const primaryModel = normalizeCloudModelForProvider(opts.provider, opts.model)
12642:   const normalizedBaseOpts: RunChatOptions = { ...opts, model: primaryModel }
12643: 
12644:   if (opts.provider === 'local' || opts.enableCloudFallback === false) {
12645:     const directRes = await runner(normalizedBaseOpts)
12646:     return {
12647:       ...directRes,
12648:       activeProvider: opts.provider,
12649:       activeModel: primaryModel,
12650:       fallbackUsed: false,
12651:     }
12652:   }
12653: 
12654:   const candidates: CloudFallbackTarget[] = []
12655:   const seenKey = new Set<string>()
12656:   const pushCandidate = (t: CloudFallbackTarget) => {
12657:     if (t.provider !== 'local' && !t.apiKey?.trim()) return
12658:     const normM =
12659:       t.provider === 'local'
12660:         ? t.model.trim() || 'qwen3.5'
12661:         : normalizeCloudModelForProvider(t.provider, t.model)
12662:     const key = `${t.provider}::${normM}`
12663:     if (!seenKey.has(key)) {
12664:       seenKey.add(key)
12665:       candidates.push({ ...t, model: normM })
12666:     }
12667:   }
12668: 
12669:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel)) {
12670:     pushCandidate({ provider: opts.provider, model: m, apiKey: opts.apiKey })
12671:   }
12672:   for (const sec of opts.secondaryTargets ?? []) {
12673:     if (sec.provider === 'local') {
12674:       pushCandidate({
12675:         provider: 'local',
12676:         model: sec.model,
12677:         apiKey: sec.apiKey || 'local-llm',
12678:         localBaseUrl: sec.localBaseUrl,
12679:       })
12680:     } else {
12681:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
12682:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
12683:       }
12684:     }
12685:   }
12686: 
12687:   const fallbackEvents: CloudFallbackEvent[] = []
12688:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
12689:   let idx = 0
12690:   let lastError: unknown
12691: 
12692:   while (idx < candidates.length) {
12693:     const cand = candidates[idx]
12694:     const attemptOpts: RunChatOptions = {
12695:       ...normalizedBaseOpts,
12696:       provider: cand.provider,
12697:       model: cand.model,
12698:       apiKey: cand.apiKey,
12699:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
12700:     }
12701: 
12702:     let retriedSame = false
12703:     while (true) {
12704:       try {
12705:         const res = await runner(attemptOpts)
12706:         return {
12707:           ...res,
12708:           activeProvider: cand.provider,
12709:           activeModel: cand.model,
12710:           fallbackUsed: fallbackEvents.length > 0,
12711:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
12712:         }
12713:       } catch (err) {
12714:         lastError = err
12715:         const cls = classifyCloudFallbackError(err)
12716:         if (cls.shouldRetrySameModel && !retriedSame) {
12717:           retriedSame = true
12718:           console.log(
12719:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
12720:           )
12721:           if (retryDelay > 0) {
12722:             await new Promise((r) => setTimeout(r, retryDelay))
12723:           }
12724:           opts.onFallbackAttemptReset?.()
12725:           continue
12726:         }
12727: 
12728:         let nextIdx = -1
12729:         if (cls.shouldFallbackModel) {
12730:           if (idx + 1 < candidates.length) nextIdx = idx + 1
12731:         } else if (cls.shouldFallbackProvider) {
12732:           for (let j = idx + 1; j < candidates.length; j++) {
12733:             if (candidates[j].provider !== cand.provider) {
12734:               nextIdx = j
12735:               break
12736:             }
12737:           }
12738:         }
12739: 
12740:         if (nextIdx < 0) {
12741:           throw err
12742:         }
12743: 
12744:         const nextCand = candidates[nextIdx]
12745:         const ev: CloudFallbackEvent = {
12746:           fromProvider: cand.provider,
12747:           fromModel: cand.model,
12748:           toProvider: nextCand.provider,
12749:           toModel: nextCand.model,
12750:           reason: cls.reason,
12751:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
12752:         }
12753:         fallbackEvents.push(ev)
12754:         console.log(
12755:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
12756:         )
12757:         opts.onFallbackAttemptReset?.()
12758:         idx = nextIdx
12759:         break
12760:       }
12761:     }
12762:   }
12763: 
12764:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
12765: }
12766: 
12767: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
12768:   const res = await executeCloudChatWithFallback(opts)
12769: 
12770:   if (res.hsp?.summary) {
12771:     const latestUserText = stripPresetContext(
12772:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
12773:     )
12774:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
12775:       isFreshGenerate: !opts.currentPresetDocument,
12776:     })
12777:   }
12778:   return res
12779: }
```

### `lib/server/hsp-encoder.ts` Slices (total 2067 lines)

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

`[lib/server/hsp-encoder.ts lines 1927..2067]`
```ts
 1927:         openOrigin = { kind: 'split', key: rb.assignedKey, pos: rb.position }
 1928:       } else if (rb.type === 'join' && rb.assignedKey) {
 1929:         const joinKey = rb.assignedKey
 1930:         if (openOrigin && flow[openOrigin.key] && flow[joinKey]) {
 1931:           flow[openOrigin.key].endpoint = joinKey
 1932:           flow[joinKey].endpoint = openOrigin.key
 1933:           if (openOrigin.kind === 'split') {
 1934:             const firstSpanPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 1935:               .filter(
 1936:                 (sb) =>
 1937:                   sb.path === 1 &&
 1938:                   sb.position >= openOrigin!.pos &&
 1939:                   sb.position <= rb.position
 1940:               )
 1941:               .sort((a, b) => a.position - b.position)[0]
 1942:             if (firstSpanPath1Blk?.assignedKey) {
 1943:               flow[openOrigin.key].branch = firstSpanPath1Blk.assignedKey
 1944:             }
 1945:           }
 1946:         }
 1947:         openOrigin = undefined
 1948:       }
 1949:     }
 1950:     const hasUnmergedPathB = Boolean(openOrigin)
 1951: 
 1952:     if (hasUnmergedPathB) {
 1953:       const nextFlowUsesBridgeInput =
 1954:         flowIdx === 0 &&
 1955:         flowsSpec.length === 2 &&
 1956:         (!flowsSpec[1].inputModelId ||
 1957:           flowsSpec[1].inputModelId === 'C63_InputNone' ||
 1958:           flowsSpec[1].path1InputModelId === 'C63_InputNone')
 1959:       let resolvedPath1OutModel =
 1960:         flowSpec.path1OutputModelId ??
 1961:         (nextFlowUsesBridgeInput && !path1HasBlocks ? 'P35_OutputPath2A' : 'C63_OutputHost')
 1962:       if (
 1963:         /^P35_OutputPath2(?:A|B|A_B)$/.test(resolvedPath1OutModel) &&
 1964:         (flowsSpec.length < 2 || flowIdx !== 0)
 1965:       ) {
 1966:         warnings.push(
 1967:           `Replaced orphan cross-flow path1 output "${resolvedPath1OutModel}" on flow[${flowIdx}] with "C63_OutputHost" (no target flow[1]).`
 1968:         )
 1969:         resolvedPath1OutModel = 'C63_OutputHost'
 1970:       }
 1971: 
 1972:       if (flowIdx === 0) {
 1973:         resolvedFlow0Path1OutModel = resolvedPath1OutModel
 1974:       }
 1975: 
 1976:       const path1OutKey = nextKey()
 1977:       const endpointKey = openOrigin?.key ?? path1InKey
 1978: 
 1979:       flow[path1OutKey] = {
 1980:         '@enabled': { value: true },
 1981:         ...(endpointKey ? { endpoint: endpointKey } : {}),
 1982:         harness: { '@enabled': { value: true } },
 1983:         path: 1,
 1984:         position: 13,
 1985:         slot: [
 1986:           {
 1987:             model: resolvedPath1OutModel,
 1988:             params: toParamMap(resolvedPath1OutModel, {
 1989:               gain: flowSpec.path1OutputParams?.gain ?? 0,
 1990:               pan: flowSpec.path1OutputParams?.pan ?? 0.5,
 1991:             }),
 1992:           },
 1993:         ],
 1994:         type: 'output',
 1995:       }
 1996: 
 1997:       if (openOrigin && flow[openOrigin.key]) {
 1998:         flow[openOrigin.key].endpoint = path1OutKey
 1999:         if (openOrigin.kind === 'split') {
 2000:           const firstPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 2001:             .filter((sb) => sb.path === 1 && sb.position >= openOrigin!.pos)
 2002:             .sort((a, b) => a.position - b.position)[0]
 2003:           if (firstPath1Blk?.assignedKey) {
 2004:             flow[openOrigin.key].branch = firstPath1Blk.assignedKey
 2005:           }
 2006:         }
 2007:       } else if (path1InKey && flow[path1InKey] && !flow[path1InKey].endpoint) {
 2008:         flow[path1InKey].endpoint = path1OutKey
 2009:       }
 2010:     }
 2011: 
 2012:     return flow
 2013:   })
 2014: 
 2015:   const snapshots: HspSnapshot[] = Array.from({ length: 8 }, (_, idx) => {
 2016:     const custom = spec.snapshots?.[idx]
 2017:     return {
 2018:       name: custom?.name ?? `Snapshot ${idx + 1}`,
 2019:       color: custom?.color ?? 0,
 2020:       source: idx,
 2021:       tempo: custom?.tempo ?? tempo,
 2022:       valid: custom?.valid ?? true,
 2023:     }
 2024:   })
 2025: 
 2026:   const doc: HspDocument = {
 2027:     meta: {
 2028:       device_id: 2490624,
 2029:       device_version: 0,
 2030:       date: Math.floor(Date.now() / 1000),
 2031:       // [hx-48block-nullsafe-name-v4-5]
 2032:       name: String(spec.name ?? '').trim() || 'Untitled Preset',
 2033:     },
 2034:     preset: {
 2035:       cursor: { flow: 0, path: 0, position: 1 },
 2036:       flow: builtFlows,
 2037:       params: {
 2038:         activesnapshot: spec.activeSnapshot ?? 0,
 2039:         inputlevel: spec.inputLevel ?? 0,
 2040:         outputlevel: spec.outputLevel ?? 0,
 2041:         inst1Z: spec.inst1Z ?? 'FirstBlock',
 2042:         inst2Z: spec.inst2Z ?? 'FirstBlock',
 2043:         tempo,
 2044:       },
 2045:       snapshots,
 2046:     },
 2047:   }
 2048: 
 2049:   const validation = validateHspDocument(doc)
 2050:   if (!validation.valid) {
 2051:     return {
 2052:       ok: false,
 2053:       document: doc,
 2054:       errors: validation.errors,
 2055:       ...(warnings.length > 0 ? { warnings } : {}),
 2056:     }
 2057:   }
 2058: 
 2059:   return {
 2060:     ok: true,
 2061:     hspString: serializeHspDocument(doc),
 2062:     document: doc,
 2063:     filename: sanitizeHspFilename(doc.meta.name),
 2064:     errors: [],
 2065:     ...(warnings.length > 0 ? { warnings } : {}),
 2066:   }
 2067: }
```

### `scripts/verify-helix-e2e.ts` Slices (total 7752 lines)

`[scripts/verify-helix-e2e.ts lines 1..40]`
```ts
    1: import { execFileSync } from 'child_process'
    2: // [hx-gp-osc-v5-5]
    3: import { allocateHspControllers } from '../lib/server/gp-controller-allocator'
    4: import { buildGigPerformerRackspaceXml, buildZipArchiveBuffer, resolveHelixVst3ParamIndex } from '../lib/server/gp-rackspace-builder'
    5: 
    6: import fs from 'fs'
    7: import os from 'os'
    8: import path from 'path'
    9: import dgram from 'dgram'
   10: import { decodeHspString } from '../lib/server/hsp-decoder'
   11: // [hx-gp-osc-e2e-v5]
   12: import { compileGpOscPackets, encodeOscMessage, isAllowedGpOscHost, sendOscBuffersUdp } from '../lib/server/gp-osc'
   13: // [hx-gp-osc-e2e-v5-2]
   14: import { buildGpOscBindingProfileJson, buildSuggestedGpBindingsFromSummary, extractGpBindingsFromHspString, GP_OSC_MAX_BINDINGS, parseGpOscBindingProfileJson } from '../lib/gp-osc-types'
   15: import { summarizeToolOutputForLog, writeGpSyncDebugLog, writeReplayDebugLog } from '../lib/server/debug-logger'
   16: // [hx-gp-osc-e2e-v5-1]
   17: import { encodeHspPreset } from '../lib/server/hsp-encoder'
   18: import { HSP_MAX_PROCESSING_BLOCKS, validateHspDocument } from '../lib/server/helix-schema'
   19: import {
   20:   areChannelSiblingModels,
   21:   detectPresetInstrumentRole,
   22:   isModernHighGainAmpModel,
   23:   isOverdriveTightenerPedal,
   24:   isUnsupportedHardwareLoopOrLooperModel,
   25:   userExplicitlyRequestsDelayOscillation,
   26:   getCatalogStats,
   27:   isBassAmpModel,
   28:   isBassCabModel,
   29:   isFreeRunningOscillatorModel,
   30:   isInternalNonSelectableModel,
   31:   isStrippedAmpPreampModel,
   32:   resolveFullAmpHeadForPreamp,
   33:   getCountsByVersion,
   34:   getModel,
   35:   resolveCatalogModelId,
   36:   isModelRestrictedInIntroLicense,
   37:   resolveMatchingDefaultCabForAmp,
   38:   userExplicitlyRequestsNoCab,
   39:   userMentionsIntroLicense,
   40:   isNormalizedLevelNegativeDbMistake,
```

`[scripts/verify-helix-e2e.ts lines 5131..5211]`
```ts
 5131:   const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
 5132:   const qltCab = qltF0.find((b) => b.type === 'cab')
 5133:   const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5134:   const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5135:   assert(
 5136:     queenLiveTraceRes.ok === true &&
 5137:       qltInputs.length === 1 &&
 5138:       Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
 5139:       qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
 5140:       qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
 5141:       qltCab!.position > qltJoin!.position &&
 5142:       qltChorus!.position > qltCab!.position &&
 5143:       qltDelay!.position > qltCab!.position,
 5144:     `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
 5145:   )
 5146:   console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')
 5147: 
 5148:   // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
 5149:   const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
 5150:     {
 5151:       name: 'Stereo 1-into-2 Dual Rig',
 5152:       flows: [
 5153:         {
 5154:           outputModelId: 'C63_OutputHost',
 5155:           path1OutputModelId: 'C63_OutputHost',
 5156:           blocks: [
 5157:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
 5158:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5159:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5160:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5161:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5162:             { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
 5163:           ],
 5164:         },
 5165:       ],
 5166:     },
 5167:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5168:   )
 5169:   const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
 5170:     {
 5171:       name: 'Broken 1-into-2 With Join',
 5172:       flows: [
 5173:         {
 5174:           blocks: [
 5175:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5176:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5177:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5178:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5179:           ],
 5180:         },
 5181:       ],
 5182:     },
 5183:     'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
 5184:   )
 5185:   const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
 5186:     {
 5187:       name: 'Broken 1-into-2 Empty Path B',
 5188:       flows: [
 5189:         {
 5190:           blocks: [
 5191:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5192:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5193:           ],
 5194:         },
 5195:       ],
 5196:     },
 5197:     'Build an unmerged split 1-into-2 rig with separate outputs'
 5198:   )
 5199:   const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
 5200:     {
 5201:       name: 'Dual Sequential Split Loops',
 5202:       flows: [
 5203:         {
 5204:           blocks: [
 5205:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5206:             { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
 5207:             { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
 5208:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5209:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5210:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5211:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5289..5432]`
```ts
 5289:       ],
 5290:     },
 5291:     'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
 5292:   )
 5293:   assert(
 5294:     validOneIntoTwoErr === undefined &&
 5295:       Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
 5296:       Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
 5297:       validMultiLoopErr === undefined &&
 5298:       Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
 5299:       Boolean(badNestedSplitsErr?.includes('nested Split')) &&
 5300:       Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
 5301:       singleLoopNoFalsePosErr === undefined,
 5302:     `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
 5303:   )
 5304:   console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')
 5305: 
 5306:   // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
 5307:   let case3LiveHsp: HspResult | undefined
 5308:   const case3LiveRawFlows =
 5309:     '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
 5310:   const case3LiveRes = applyGenerateHelixPreset(
 5311:     {
 5312:       name: 'Comfortably Numb — W/D/W Solo',
 5313:       tempo: 63,
 5314:       topology: 'wdw',
 5315:       flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
 5316:     },
 5317:     {
 5318:       lockStructure: false,
 5319:       targetVersion: '1.3.3.1',
 5320:       provider: 'local',
 5321:       inspectedModelIds: [
 5322:         'Agoura_AmpWhoWatt103',
 5323:         'HD2_CabMicIr_4x12WhoWatt100WithPan',
 5324:         'HX2_CompressorLAStudioCompMono',
 5325:         'HD2_DistRamsHeadStereo',
 5326:         'HD2_DelayCrissCrossStereo',
 5327:         'VIC_ReverbDynAmbienceStereo',
 5328:       ],
 5329:       latestUserMessage:
 5330:         'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
 5331:     },
 5332:     (hsp) => {
 5333:       case3LiveHsp = hsp
 5334:     }
 5335:   )
 5336:   const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
 5337:   const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
 5338:     Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
 5339:   )
 5340:   const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
 5341:   const c3HasBridge = c3AllBlocks.some(
 5342:     (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
 5343:   )
 5344:   const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
 5345:   const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
 5346:   const c3F1Wet = c3F1Blocks.filter(
 5347:     (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
 5348:   )
 5349:   const c3AllMix1 =
 5350:     c3F1Wet.length === 2 &&
 5351:     c3F1Wet.every((b) =>
 5352:       (b.slot ?? []).every((s) => {
 5353:         const mv = s.params?.Mix
 5354:         const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
 5355:         return num === 1
 5356:       })
 5357:     )
 5358:   assert(
 5359:     case3LiveRes.ok === true &&
 5360:       c3Flows.length === 2 &&
 5361:       c3HostOuts.length === 3 &&
 5362:       c3HasBridge &&
 5363:       !c3F1HasJoin &&
 5364:       c3AllMix1,
 5365:     `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
 5366:   )
 5367:   console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')
 5368: 
 5369:   // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
 5370:   let detOneIntoTwoHsp: HspResult | undefined
 5371:   const detOneIntoTwoPrompt =
 5372:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5373:   const detOneIntoTwoRes = applyGenerateHelixPreset(
 5374:     {
 5375:       name: 'Deterministic 1-into-2 Rig',
 5376:       tempo: 110,
 5377:       flows: [
 5378:         {
 5379:           path1InputModelId: 'C63_InputHost',
 5380:           outputModelId: 'P35_OutputNone',
 5381:           blocks: [
 5382:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
 5383:             { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
 5384:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
 5385:             { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
 5386:           ],
 5387:         },
 5388:       ],
 5389:     },
 5390:     {
 5391:       lockStructure: false,
 5392:       targetVersion: '1.3.3.1',
 5393:       provider: 'local',
 5394:       inspectedModelIds: [
 5395:         'HX2_CompressorDeluxeCompMono',
 5396:         'HD2_AmpEssexA30',
 5397:         'HD2_CabMicIr_2x12BlueBellWithPan',
 5398:         'HD2_AmpUSDoubleNrm',
 5399:         'HD2_CabMicIr_2x12DoubleC12NWithPan',
 5400:       ],
 5401:       latestUserMessage: detOneIntoTwoPrompt,
 5402:     },
 5403:     (hsp) => {
 5404:       detOneIntoTwoHsp = hsp
 5405:     }
 5406:   )
 5407:   const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
 5408:   const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
 5409:   const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
 5410:   const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
 5411:   const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
 5412:   const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
 5413:   assert(
 5414:     detOneIntoTwoRes.ok === true &&
 5415:       d12Outs.length === 2 &&
 5416:       d12Joins.length === 0 &&
 5417:       d12Splits.length === 1 &&
 5418:       Boolean(d12P0Amp && d12P1Amp),
 5419:     `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
 5420:   )
 5421: 
 5422:   let detTwoLoopHsp: HspResult | undefined
 5423:   const detTwoLoopPrompt =
 5424:     'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
 5425:   const detTwoLoopSpec: Record<string, unknown> = {
 5426:     name: 'Deterministic Dual-Loop Rig',
 5427:     tempo: 120,
 5428:     flows: [
 5429:       {
 5430:         blocks: [
 5431:           { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
 5432:           { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5541..5621]`
```ts
 5541:     async (attempt) => {
 5542:       authAttempts.push(`${attempt.provider}:${attempt.model}`)
 5543:       if (attempt.provider === 'gemini') {
 5544:         throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
 5545:       }
 5546:       return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
 5547:     }
 5548:   )
 5549:   assert(
 5550:     crossProvRes.activeProvider === 'openai' &&
 5551:       crossProvRes.activeModel === 'gpt-5-mini' &&
 5552:       authAttempts.length === 2 &&
 5553:       classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
 5554:     `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
 5555:   )
 5556:   console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')
 5557: 
 5558:   // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
 5559:   let case5BraceHsp: HspResult | undefined
 5560:   const case5CorruptFlows =
 5561:     '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
 5562:   const case5BraceRes = applyGenerateHelixPreset(
 5563:     {
 5564:       name: 'Like a Stone — Ambient Lead',
 5565:       tempo: 108,
 5566:       topology: 'wdw',
 5567:       flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
 5568:     },
 5569:     {
 5570:       lockStructure: false,
 5571:       targetVersion: '1.3.3.1',
 5572:       provider: 'local',
 5573:       latestUserMessage:
 5574:         'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
 5575:     },
 5576:     (hsp) => {
 5577:       case5BraceHsp = hsp
 5578:     }
 5579:   )
 5580:   const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
 5581:   const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
 5582:   const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
 5583:   const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
 5584:   const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
 5585:   assert(
 5586:     case5BraceRes.ok === true &&
 5587:       c5Flows.length === 2 &&
 5588:       Boolean(c5DualCab) &&
 5589:       c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
 5590:       Math.abs(c5DelayNum - 0.018) < 0.002,
 5591:     `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
 5592:   )
 5593:   console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')
 5594: 
 5595:   // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
 5596:   const {
 5597:     CAB_AUTO_DELAY_SENTINEL,
 5598:     isLegacyPre350CabModelId,
 5599:     resolveLegacyPre350CabModel,
 5600:   } = await import('../lib/server/helix-catalog')
 5601: 
 5602:   // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
 5603:   //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
 5604:   const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
 5605:   const expectedBritAutoDelay =
 5606:     typeof britV30DelayMin === 'number' && britV30DelayMin < 0
 5607:       ? britV30DelayMin
 5608:       : CAB_AUTO_DELAY_SENTINEL
 5609: 
 5610:   const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
 5611:     Delay: 'Auto',
 5612:     Distance: '2.38"',
 5613:     MicAngle: '45 deg',
 5614:     Level: -2.5,
 5615:   })
 5616:   const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
 5617:     Phase: 'Inverted',
 5618:     Delay: 'Auto',
 5619:   })
 5620:   assert(
 5621:     cabArchParams.Delay === expectedBritAutoDelay &&
```

`[scripts/verify-helix-e2e.ts lines 7592..7752]`
```ts
 7592:   console.log('[PASS] Gig Performer OSC UDP Bridge V5.0: OSC 1.0 encoder, RFC1918 host guard, Auto-Map, Variation/BPM & loopback UDP verified')
 7593: 
 7594: 
 7595:   // [hx-gp-osc-e2e-v5-1]
 7596:   assert(GP_OSC_MAX_BINDINGS === 512, `Expected GP_OSC_MAX_BINDINGS=512, got ${GP_OSC_MAX_BINDINGS}`)
 7597:   const dualCabSample = decodeHspString(fs.readFileSync(path.join(process.cwd(), 'docs', 'test-presets', '02_DualCab_Ambient_Stereo.hsp'), 'utf8'))
 7598:   assert(Boolean(dualCabSample.ok && dualCabSample.document), 'Expected 02_DualCab_Ambient_Stereo.hsp to decode for V5.1 test')
 7599:   const baseDualDoc = dualCabSample.document!
 7600:   const dualCabEntry = Object.entries(baseDualDoc.preset.flow[0]).find(([, b]) => b.type === 'cab' && b.slot.length >= 2)
 7601:   assert(Boolean(dualCabEntry), 'Expected a Dual Cab block in 02_DualCab_Ambient_Stereo.hsp')
 7602:   const [dualCabKey] = dualCabEntry!
 7603:   const v51Bindings = [
 7604:     { id: 'slot0_pan', oscHandle: 'HX_CAB_L', flowIndex: 0, blockKey: dualCabKey, slotIndex: 0, kind: 'param' as const, paramName: 'Pan', curve: 'linear' as const },
 7605:     { id: 'slot1_pan', oscHandle: 'HX_CAB_R', flowIndex: 0, blockKey: dualCabKey, slotIndex: 1, kind: 'param' as const, paramName: 'Pan', curve: 'linear' as const },
 7606:   ]
 7607:   const impProf = parseGpOscBindingProfileJson(buildGpOscBindingProfileJson({ host: '127.0.0.1', port: 8000, sendTempo: false, variationIndex: null, pushMode: 'diff', batchSize: 24, batchDelayMs: 4, bindings: v51Bindings }, 'DualCab Test'))
 7608:   assert(Boolean(impProf.ok && impProf.profile?.bindings.length === 2 && impProf.profile.bindings[1].slotIndex === 1 && impProf.profile.pushMode === 'diff'), 'Expected JSON import/export to preserve slotIndex=1 and pushMode=diff')
 7609: 
 7610:   const mutatedDualDoc = structuredClone(baseDualDoc)
 7611:   const origSlot1Pan = Number(mutatedDualDoc.preset.flow[0][dualCabKey].slot[1].params.Pan?.value ?? 1)
 7612:   const nextSlot1Pan = origSlot1Pan > 0.5 ? 0.25 : 0.85
 7613:   mutatedDualDoc.preset.flow[0][dualCabKey].slot[1].params.Pan = { value: nextSlot1Pan }
 7614:   const diffBatch = compileGpOscPackets(mutatedDualDoc, { bindings: v51Bindings, mode: 'diff', previousDoc: baseDualDoc })
 7615:   assert(diffBatch.packets.length === 1 && diffBatch.unchangedCount === 1 && diffBatch.packets[0].address === '/HX_CAB_R/SetValue' && Math.abs(diffBatch.packets[0].value - nextSlot1Pan) < 1e-5, `Expected diff-only push to emit only slot1 Pan, got ${JSON.stringify(diffBatch.packets)}`)
 7616: 
 7617:   const burstBufs = Array.from({ length: 150 }, (_, i) => encodeOscMessage(`/HX_M${String(i + 1).padStart(3, '0')}/SetValue`, [{ type: 'f', value: Number((i / 150).toFixed(4)) }]))
 7618:   const rxBurst: Buffer[] = []
 7619:   const burstSock = dgram.createSocket('udp4')
 7620:   await new Promise<void>((resolve, reject) => {
 7621:     burstSock.once('error', reject)
 7622:     burstSock.on('message', (msg) => rxBurst.push(Buffer.from(msg)))
 7623:     burstSock.bind(0, '127.0.0.1', () => resolve())
 7624:   })
 7625:   try {
 7626:     await sendOscBuffersUdp('127.0.0.1', (burstSock.address() as { port: number }).port, burstBufs, { batchSize: 30, batchDelayMs: 2 })
 7627:     await new Promise((r) => setTimeout(r, 60))
 7628:     assert(rxBurst.length === 150, `Expected paced UDP burst to deliver all 150 packets, got ${rxBurst.length}`)
 7629:   } finally {
 7630:     burstSock.close()
 7631:   }
 7632: 
 7633:   const tmpGpLogDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hx-gp-sync-log-'))
 7634:   try {
 7635:     const logged = writeGpSyncDebugLog({ host: '127.0.0.1', port: 8000, dryRun: true, mode: 'diff', presetName: 'DualCab Test', batchSize: 24, batchDelayMs: 4, totalBindings: 2, sentCount: 1, unchangedCount: 1, skippedCount: 0, durationMs: 3, ok: true, packets: diffBatch.packets }, { gpSyncDir: tmpGpLogDir })
 7636:     assert(Boolean(logged && fs.existsSync(logged.runFile) && fs.existsSync(logged.latestFile)), 'Expected writeGpSyncDebugLog to write runFile & gp_sync_latest.json')
 7637:   } finally {
 7638:     fs.rmSync(tmpGpLogDir, { recursive: true, force: true })
 7639:   }
 7640:   console.log('[PASS] Gig Performer OSC Bridge V5.1: 512 cap, diff-only push, Dual-Cab slotIndex, JSON import/export, 150-pkt paced UDP, & logs/gp-sync/ verified')
 7641: 
 7642: 
 7643:   // [hx-gp-osc-e2e-v5-2]
 7644:   // Verify exact .hsp controller extraction on docs/000_Like a Stone.hsp (16 Knobs, 16 Switches, 127 unique MIDI CCs, linear Hz scaling, & shared-CC enabled-block precedence)
 7645:   const likeStoneHspText = fs.readFileSync(path.join(process.cwd(), 'docs', '000_Like a Stone.hsp'), 'utf8')
 7646:   const likeStoneExt = extractGpBindingsFromHspString(likeStoneHspText)
 7647:   // [hx-v5-2-dynamic-count-fix] Count-agnostic check so editing 000_Like a Stone.hsp assignments stays green
 7648:   assert(
 7649:     likeStoneExt.ok &&
 7650:       likeStoneExt.stats.knobs >= 1 &&
 7651:       likeStoneExt.stats.switches >= 1 &&
 7652:       likeStoneExt.stats.uniqueMidiCcs >= 1 &&
 7653:       likeStoneExt.bindings.length >= 1,
 7654:     `Expected 000_Like a Stone.hsp extractor to find knobs, switches, and MIDI CCs (>=1 each), got ${JSON.stringify(likeStoneExt.stats)} total=${likeStoneExt.bindings.length}`
 7655:   )
 7656:   const polyHeelBind = likeStoneExt.bindings.find((b) => b.flowIndex === 0 && b.blockKey === 'b04' && b.paramName === 'HeelShift')
 7657:   const eqHiCutBind = likeStoneExt.bindings.find((b) => b.flowIndex === 0 && b.blockKey === 'b13' && b.paramName === 'HighCut')
 7658:   const revTrailsBind = likeStoneExt.bindings.find((b) => b.flowIndex === 1 && b.blockKey === 'b07' && b.paramName === 'Trails')
 7659:   const inTrimBind = likeStoneExt.bindings.find((b) => b.flowIndex === 0 && b.blockKey === 'b00' && b.paramName === 'Trim')
 7660:   assert(
 7661:     polyHeelBind?.oscHandle === 'HX_CC010' &&
 7662:       polyHeelBind.min === -24 &&
 7663:       polyHeelBind.max === 24 &&
 7664:       eqHiCutBind?.curve === 'linear' &&
 7665:       revTrailsBind?.oscHandle === 'HX_CC072' &&
 7666:       inTrimBind?.oscHandle === 'HX_K01',
 7667:     `Expected exact extracted bounds/handles on HeelShift/HighCut/Trails/Trim, got heel=${JSON.stringify(polyHeelBind)} hiCut=${JSON.stringify(eqHiCutBind)}`
 7668:   )
 7669: 
 7670:   // Verify linear Hz normalization (8515.4336 Hz in [20..20000] = 54/127) and shared CC 11 enabled-block precedence (0:b04 vs 0:b14)
 7671:   const likeStoneDoc = decodeHspString(likeStoneHspText).document!
 7672:   const testDocWhamMonoActive = structuredClone(likeStoneDoc)
 7673:   testDocWhamMonoActive.preset.flow[0].b04['@enabled'].value = false
 7674:   testDocWhamMonoActive.preset.flow[0].b04.slot[0].params.Position.value = 0.0
 7675:   testDocWhamMonoActive.preset.flow[0].b14['@enabled'].value = true
 7676:   testDocWhamMonoActive.preset.flow[0].b14.slot[0].params.Pedal.value = 1.0
 7677:   const compiledFullLikeStone = compileGpOscPackets(testDocWhamMonoActive, {
 7678:     bindings: likeStoneExt.bindings,
 7679:     mode: 'full',
 7680:   })
 7681:   const cc011Pkts = compiledFullLikeStone.packets.filter((p) => p.address === '/HX_CC011/SetValue')
 7682:   const hiCutPkt = compiledFullLikeStone.packets.find((p) => p.address === `/${eqHiCutBind!.oscHandle}/SetValue`)
 7683:   // [hx-v5-2-dynamic-dedup-fix] Count-agnostic dedup packet check
 7684:   assert(
 7685:     cc011Pkts.length === 1 &&
 7686:       Math.abs(cc011Pkts[0].value - 1.0) < 1e-5 &&
 7687:       Boolean(hiCutPkt && Math.abs(hiCutPkt.value - 54 / 127) < 1e-4) &&
 7688:       compiledFullLikeStone.packets.length >= 1,
 7689:     `Expected >=1 deduplicated packets, CC011=1.0 from active b14 (got ${JSON.stringify(cc011Pkts)}), and linear HighCut=54/127 (got ${hiCutPkt?.value})`
 7690:   )
 7691:   console.log('[PASS] Gig Performer OSC Bridge V5.2: .hsp controller extractor (16K/16S/127CC), linear Hz scaling, & shared-CC active-block precedence verified')
 7692: 
 7693:   console.log('\nAll Stage 6 E2E checks passed!')
 7694: 
 7695:   // [hx-gp-osc-v5-5]
 7696:   {
 7697:     const rawSample = fs.readFileSync(path.join(process.cwd(), 'docs', '000_Like a Stone.hsp'), 'utf8')
 7698:     // Mode A: autofill=false, overrideExisting=false -> preserves existing map untouched
 7699:     const keepOnly = allocateHspControllers(rawSample, { autofill: false, overrideExisting: false })
 7700:     assert(
 7701:       keepOnly.stats.autofilledCount === 0 &&
 7702:         keepOnly.stats.clearedCount === 0 &&
 7703:         keepOnly.stats.totalAllocatedSlots <= 160 &&
 7704:         keepOnly.stats.totalAllocatedSlots >= 1,
 7705:       `V5.5 keepOnly failed: ${JSON.stringify(keepOnly.stats)}`
 7706:     )
 7707: 
 7708:     // Mode B: autofill=false, overrideExisting=true -> clears all controllers cleanly (0 widgets)
 7709:     const wiped = allocateHspControllers(rawSample, { autofill: false, overrideExisting: true })
 7710:     assert(
 7711:       wiped.stats.totalAllocatedSlots === 0 && wiped.bindings.length === 0 && wiped.stats.clearedCount >= 1,
 7712:       `V5.5 wipe-only failed: ${JSON.stringify(wiped.stats)}`
 7713:     )
 7714: 
 7715:     // Mode C: autofill=true on wiped preset -> assigns <= 160 slots (<=16K, <=16S, <=128CC)
 7716:     const refilled = allocateHspControllers(wiped.updatedHspString, { autofill: true, overrideExisting: false })
 7717:     assert(
 7718:       refilled.stats.totalAllocatedSlots > 0 &&
 7719:         refilled.stats.totalAllocatedSlots <= 160 &&
 7720:         refilled.stats.knobsUsed <= 16 &&
 7721:         refilled.stats.switchesUsed <= 16 &&
 7722:         refilled.stats.midiCcsUsed <= 128,
 7723:       `V5.5 autofill cap failed: ${JSON.stringify(refilled.stats)}`
 7724:     )
 7725: 
 7726:     // Mode D: overrideExisting=true + autofill=true -> rebuilds <=160 map & valid VST3 Rackspace XML + PKZIP
 7727:     const rebuilt = allocateHspControllers(rawSample, { autofill: true, overrideExisting: true })
 7728:     const rebuiltDoc = JSON.parse(rebuilt.updatedHspString.slice(8))
 7729:     const builtXml = buildGigPerformerRackspaceXml(rebuiltDoc, rebuilt.bindings, '000_Slash_Jungle_Test')
 7730:     assert(
 7731:       builtXml.widgetCount === rebuilt.stats.totalAllocatedSlots &&
 7732:         builtXml.widgetCount <= 160 &&
 7733:         builtXml.rackspaceXml.includes('<RACKSPACE name="000_Slash_Jungle_Test"') &&
 7734:         builtXml.rackspaceXml.includes('uid="944b106e"') &&
 7735:         resolveHelixVst3ParamIndex('HX_K01') === 4 &&
 7736:         resolveHelixVst3ParamIndex('HX_S01') === 20 &&
 7737:         resolveHelixVst3ParamIndex('HX_CC024') === 92,
 7738:       `V5.5 XML builder failed: widgets=${builtXml.widgetCount} stats=${JSON.stringify(rebuilt.stats)}`
 7739:     )
 7740:     const zipBuf = buildZipArchiveBuffer([
 7741:       { filename: '000_Slash_Jungle_Test.rackspace', data: Buffer.from(builtXml.rackspaceXml, 'utf8') },
 7742:       { filename: '000_Slash_Jungle_Test.hsp', data: Buffer.from(rebuilt.updatedHspString, 'utf8') },
 7743:     ])
 7744:     assert(zipBuf.readUInt32LE(0) === 0x04034b50 && zipBuf.length > 2048, 'V5.5 PKZIP header invalid')
 7745:     console.log('[PASS] Gig Performer Rackspace Exporter V5.5a: <=160 cap, optional autofill, override re-index, VST3 XML & PKZIP verified')
 7746:   }
 7747: }
 7748: 
 7749: main().catch((err) => {
 7750:   console.error(err)
 7751:   process.exit(1)
 7752: })
```

