# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.53, mode=sliced)

## Automated Blocks Readiness & Preset Build Confidence

- **Catalog Parameter Verification:** `758/764` verified models (99.2%)
- **Compiler & Safety Guard Suite:** `11/11` active deterministic guards | `69` Stage 6 E2E `[PASS]` milestones | `36` Playbook recipes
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
| `cloud` | `serial_dual_cab` | 1 | 1/1 (100%) | 1/1 | n/a | 1.0 | 11.5s |
| `cloud` | `wdw_3bus` | 1 | 1/1 (100%) | 1/1 | n/a | 0.0 | 126.3s |
| `local` | `serial_dual_cab` | 1 | 1/1 (100%) | 1/1 | n/a | 2.0 | 129.3s |

## Git Status, Commits, Version & Redacted Env
```

-- git log -n 8 --oneline --
8926f46 sync
e237b42 sync
f6d308b sync
dafbcfb sync
ac4ee78 sync
8c18ca6 sync
f263613 sync
aeed62f sync

-- VERSION.txt --
1.9.53

-- .env.local (VALUES REDACTED) --
GOOGLE_GENERATIVE_AI_API_KEY=<SET>
TAVILY_API_KEY=<SET>
DATABASE_URL=<SET>
```

## Project Tree & File Sizes
```
  app/UpdateBanner.tsx                                           2198 bytes
  app/api/catalog-meta/route.ts                                   764 bytes
  app/api/chat/route.ts                                         28771 bytes
  app/api/convert/route.ts                                       2555 bytes
  app/api/decode/route.ts                                        2254 bytes
  app/api/gp-export-rackspace/route.ts                           3262 bytes
  app/api/gp-status/route.ts                                     8684 bytes
  app/api/gp-sync/route.ts                                       8147 bytes
  app/api/local-models/route.ts                                  2817 bytes
  app/components/GpConnectionLed.tsx                             7151 bytes
  app/components/GpOscDrawer.tsx                                20172 bytes
  app/components/HspImportControl.tsx                            3485 bytes
  app/components/SettingsModal.tsx                              16676 bytes
  app/components/SignalChainCard.tsx                            43037 bytes
  app/globals.css                                               11191 bytes
  app/layout.tsx                                                 1047 bytes
  app/page.tsx                                                  42396 bytes
  lib/api.ts                                                     6210 bytes
  lib/gp-osc-types.ts                                           18001 bytes
  lib/preset-topology.ts                                        17618 bytes
  lib/server/acoustic-sim-guard.ts                              20924 bytes
  lib/server/ai-tools.ts                                       556521 bytes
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
  lib/storage.ts                                                11206 bytes
  lib/types.ts                                                   1777 bytes
  scripts/bump_version.py                                       17169 bytes
  scripts/dev-with-logs.mjs                                     10955 bytes
  scripts/doctor.mjs                                             9736 bytes
  scripts/ensure-deps.mjs                                        3351 bytes
  scripts/replay-chat-log.ts                                    11625 bytes
  scripts/run-rock-suite.mjs                                    13252 bytes
  scripts/run_lmstudio_qwen.sh                                  14795 bytes
  scripts/sync-stadium-catalog.mjs                              13081 bytes
  scripts/verify-helix-e2e.ts                                  383349 bytes
  docs/000_Like a Stone.hsp                                     62083 bytes
  docs/README.md                                                 3250 bytes
  docs/helix_native_preset_configuration_000_like_a_stone.md    10072 bytes
  docs/jinha_template_for_LM_studio                              7856 bytes
  docs/physics_layer_override_user_prompts.md                    3867 bytes
  docs/preset_effect_couplings_and_recipes.md                   94118 bytes
  docs/test-presets/01_Agoura_Rock_SinglePath.hsp               12548 bytes
  docs/test-presets/02_DualCab_Ambient_Stereo.hsp               13370 bytes
  docs/test-presets/03_Parallel_Split_Rig.hsp                   12891 bytes
```

## Core Route, Storage, Settings, Logger & Suite Runner
### `app/api/chat/route.ts` (28771 bytes)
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
   11:   // [hx-acoustic-sim-v5-6a]
   12:   buildAcousticSimSystemPromptDirective,
   13:   detectAcousticGuitarIntent,
   14:   setActiveAcousticAuditContext,
   15:   SYSTEM_PROMPT_FULL,
   16: } from '@/lib/server/ai-tools'
   17: import {
   18:   getAvailableVersions,
   19:   getDefaultVersion,
   20:   getModel,
   21:   isLegacyPre350CabModelId,
   22:   userMentionsIntroLicense,
   23:   userRequestsSymmetricWhammyBar,
   24:   userRequestsWdwTopology,
   25: } from '@/lib/server/helix-catalog'
   26: import { analyzePresetTopology } from '@/lib/preset-topology'
   27: import {
   28:   summarizeToolOutputForLog,
   29:   writeChatDebugLog,
   30:   type RecordedToolCall,
   31: } from '@/lib/server/debug-logger'
   32: import type { AiProvider, DecodedBlockSummary, WebSearchMode } from '@/lib/types'
   33: 
   34: export const maxDuration = 300
   35: 
   36: const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
   37: 
   38: function resolveProvider(raw?: string, hasExplicitLocalUrl?: boolean): AiProvider {
   39:   const norm = (raw ?? '').trim().toLowerCase()
   40:   if (norm === 'anthropic' || norm === 'openai' || norm === 'gemini' || norm === 'local') {
   41:     return norm
   42:   }
   43:   if (hasExplicitLocalUrl) {
   44:     return 'local'
   45:   }
   46:   return 'gemini'
   47: }
   48: 
   49: function normalizeLocalBaseUrl(raw?: string): string {
   50:   const candidate = (raw || 'http://127.0.0.1:11434/v1').trim()
   51:   const parsed = new URL(candidate)
   52:   if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
   53:     throw new Error('Local LLM URL must use http:// or https://')
   54:   }
   55:   if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
   56:     throw new Error('Local LLM URL must point to localhost, 127.0.0.1, or [::1]')
   57:   }
   58:   let base = parsed.toString().replace(/\/+$/, '')
   59:   if (!base.endsWith('/v1')) base = `${base}/v1`
   60:   return base
   61: }
   62: 
   63: function resolveApiKey(provider: AiProvider, clientKey?: string): string {
   64:   const trimmed = (clientKey ?? '').trim()
   65:   if (provider === 'local') return trimmed || 'local-llm'
   66:   if (trimmed) return trimmed
   67:   if (provider === 'gemini') {
   68:     return (
   69:       process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
   70:       process.env.GEMINI_API_KEY ||
   71:       ''
   72:     ).trim()
   73:   }
   74:   if (provider === 'anthropic') {
   75:     return (process.env.ANTHROPIC_API_KEY || '').trim()
   76:   }
   77:   return (process.env.OPENAI_API_KEY || '').trim()
   78: }
   79: 
   80: function resolveModel(provider: AiProvider, clientModel?: string): string {
   81:   const trimmed = (clientModel ?? '').trim()
   82:   if (provider === 'local') return trimmed || 'qwen3.5'
   83:   const candidate =
   84:     trimmed ||
   85:     (provider === 'gemini'
   86:       ? process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
   87:       : provider === 'anthropic'
   88:         ? process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
   89:         : process.env.OPENAI_MODEL || 'gpt-5-mini')
   90:   const normalized = normalizeCloudModelForProvider(provider, candidate)
   91:   if (candidate && normalized !== candidate.replace(/^models\//i, '')) {
   92:     console.log(`[chat] upgraded retired model "${candidate}" -> "${normalized}"`)
   93:   }
   94:   return normalized
   95: }
   96: 
   97: // [hx-final-polish-s1-route-fallback]
   98: async function resolveLiveLocalTarget(
   99:   baseUrl: string,
  100:   requestedModel: string
  101: ): Promise<{ baseUrl: string; model: string; hasLoadedModels: boolean }> {
  102:   const probeModels = async (candidateBase: string): Promise<string[] | null> => {
  103:     try {
  104:       const res = await fetch(`${candidateBase}/models`, {
  105:         method: 'GET',
  106:         signal: AbortSignal.timeout(1500),
  107:       })
  108:       if (!res.ok) return null
  109:       const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
  110:       if (!Array.isArray(data?.data)) return null
  111:       // [hx-tier1-stage1-route]
  112:       return data.data
  113:         .filter((m) => {
  114:           const id = String(m?.id ?? '').trim()
  115:           const typ = String(m?.type ?? '').toLowerCase()
  116:           return Boolean(id) && typ !== 'embedding' && !/(?:embed|nomic)/i.test(id)
  117:         })
  118:         .map((m) => String(m?.id ?? '').trim())
  119:     } catch {
  120:       return null
  121:     }
  122:   }
  123: 
  124:   let activeBase = baseUrl
  125:   let loaded = await probeModels(activeBase)
  126:   if (!loaded || loaded.length === 0) {
  127:     const candidates = [
  128:       (process.env.HX_ACTIVE_LOCAL_BASE_URL || '').trim(),
  129:       'http://127.0.0.1:1234/v1',
  130:       'http://127.0.0.1:1235/v1',
  131:       'http://127.0.0.1:11434/v1',
  132:     ].filter((u) => Boolean(u) && u !== activeBase)
  133:     for (const alt of candidates) {
  134:       const altModels = await probeModels(alt)
  135:       if (altModels && altModels.length > 0) {
  136:         activeBase = alt
  137:         loaded = altModels
  138:         break
  139:       }
  140:     }
  141:   }
  142: 
  143:   if (!loaded || loaded.length === 0) {
  144:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: false }
  145:   }
  146:   if (loaded.includes(requestedModel)) {
  147:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  148:   }
  149: 
  150:   const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')
  151:   const reqLow = requestedModel.toLowerCase()
  152:   const reqNorm = norm(requestedModel)
  153:   const matched = loaded.find((id) => {
  154:     const idLow = id.toLowerCase()
  155:     const idNorm = norm(id)
  156:     if (idLow.includes(reqLow) || idNorm.includes(reqNorm)) return true
  157:     if ((reqNorm === 'qwen3.5' || reqNorm === 'qwen35') && /qwen[\s_-]*3\.5/i.test(idLow)) {
  158:       return true
  159:     }
  160:     return false
  161:   })
  162:   if (matched) {
  163:     return { baseUrl: activeBase, model: matched, hasLoadedModels: true }
  164:   }
  165:   if (loaded.length === 1) {
  166:     return { baseUrl: activeBase, model: loaded[0], hasLoadedModels: true }
  167:   }
  168:   return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  169: }
  170: 
  171: export async function POST(request: NextRequest) {
  172:   console.log('[chat] request received')
  173: 
  174:   let body: Record<string, unknown>
  175:   try {
  176:     const parsedBody = await request.json()
  177:     if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
  178:       return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
  179:     }
  180:     body = parsedBody as Record<string, unknown>
  181:   } catch {
  182:     return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  183:   }
  184:   const {
  185:     messages,
  186:     currentPresetSummary: rawCurrentPresetSummary,
  187:     currentPresetDocument,
  188:     lockStructure,
  189:     targetVersion: rawTargetVersion,
  190:     aiConfig: rawAiConfig,
  191:   } = body as Record<string, any>
  192:   const aiConfig = {
  193:     provider: rawAiConfig?.provider ?? body.provider,
  194:     model: rawAiConfig?.model ?? body.model,
  195:     apiKey: rawAiConfig?.apiKey ?? body.apiKey,
  196:     tavilyApiKey: rawAiConfig?.tavilyApiKey ?? body.tavilyApiKey,
  197:     localBaseUrl: rawAiConfig?.localBaseUrl ?? body.localBaseUrl,
  198:     webSearchMode: rawAiConfig?.webSearchMode ?? body.webSearchMode,
  199:     searxngUrl: rawAiConfig?.searxngUrl ?? body.searxngUrl,
  200:     enableFallback: rawAiConfig?.enableFallback ?? body.enableFallback,
  201:     allowLocalFallback: rawAiConfig?.allowLocalFallback ?? body.allowLocalFallback,
  202:     fallbackTargets: rawAiConfig?.fallbackTargets ?? body.fallbackTargets,
  203:   }
  204:   const currentPresetSummary =
  205:     rawCurrentPresetSummary ??
  206:     (currentPresetDocument &&
  207:     typeof currentPresetDocument === 'object' &&
  208:     Array.isArray(currentPresetDocument.preset?.flow)
  209:       ? (() => {
  210:           const flows = (currentPresetDocument.preset.flow as Array<Record<string, Record<string, unknown>>>).map(
  211:             (fl, flowIndex) => {
  212:               const entries = Object.entries(fl ?? {})
  213:                 .filter(([, blk]) => blk && typeof blk === 'object')
  214:                 .map(([blockKey, blk]) => {
  215:                   const rawSlots = Array.isArray(blk.slot)
  216:                     ? (blk.slot as Array<Record<string, unknown>>)
  217:                     : []
  218:                   const enObj = blk['@enabled'] as Record<string, unknown> | boolean | undefined
  219:                   const blkEnabled =
  220:                     typeof enObj === 'boolean'
  221:                       ? enObj
  222:                       : enObj && typeof enObj === 'object' && typeof enObj.value === 'boolean'
  223:                         ? enObj.value
  224:                         : true
  225:                   const blkType = String(blk.type ?? 'fx')
  226:                   const rawTrails = (
  227:                     blk.harness as { params?: { Trails?: { value?: unknown } } } | undefined
  228:                   )?.params?.Trails?.value
  229:                   return {
  230:                     flowIndex,
  231:                     blockKey,
  232:                     type: blkType,
  233:                     path: (Number(blk.path ?? 0) === 1 ? 1 : 0) as 0 | 1,
  234:                     position: Number(blk.position ?? 0),
  235:                     enabled: blkEnabled,
  236:                     ...(typeof rawTrails === 'boolean' ? { trails: rawTrails } : {}),
  237:                     ...(typeof blk.endpoint === 'string' && blk.endpoint ? { endpoint: blk.endpoint } : {}),
  238:                     ...(typeof blk.branch === 'string' && blk.branch ? { branch: blk.branch } : {}),
  239:                     slots: rawSlots.map((s) => {
  240:                       const modelId = String(s?.model ?? '')
  241:                       const catalogEntry = getModel(modelId)
  242:                       const resolvedCat =
  243:                         catalogEntry?.category ??
  244:                         (blkType === 'cab' || blkType === 'ir' || isLegacyPre350CabModelId(modelId)
  245:                           ? 'cab'
  246:                           : blkType === 'amp'
  247:                             ? 'amp'
  248:                             : blkType === 'split' || blkType === 'join' || blkType === 'input' || blkType === 'output'
  249:                               ? 'routing'
  250:                               : 'unknown')
  251:                       const rawParams =
  252:                         s && typeof s.params === 'object' && s.params
  253:                           ? (s.params as Record<string, unknown>)
  254:                           : {}
  255:                       const flatParams: Record<string, number | boolean | string> = {}
  256:                       for (const [pk, pv] of Object.entries(rawParams)) {
  257:                         const v =
  258:                           pv && typeof pv === 'object' && 'value' in (pv as Record<string, unknown>)
  259:                             ? (pv as Record<string, unknown>).value
  260:                             : pv
  261:                         if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
  262:                           flatParams[pk] = v
  263:                         }
  264:                       }
  265:                       return {
  266:                         modelId,
  267:                         category: resolvedCat,
  268:                         enabled: typeof s?.['@enabled'] === 'boolean' ? Boolean(s['@enabled']) : blkEnabled,
  269:                         params: flatParams,
  270:                       }
  271:                     }),
  272:                   }
  273:                 })
  274:                 .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))
  275:               return { flowIndex, blocks: entries }
  276:             }
  277:           )
  278:           return {
  279:             name: String(currentPresetDocument.meta?.name ?? 'Attached Preset'),
  280:             tempo: Number(currentPresetDocument.preset?.params?.tempo ?? 120),
  281:             flows,
  282:             topology: analyzePresetTopology(flows as unknown as Parameters<typeof analyzePresetTopology>[0]),
  283:           }
  284:         })()
  285:       : null)
  286: 
  287:   const availableVersions = getAvailableVersions()
  288:   const defaultVersion = getDefaultVersion()
  289:   const targetVersion =
  290:     typeof rawTargetVersion === 'string' && availableVersions.includes(rawTargetVersion)
  291:       ? rawTargetVersion
  292:       : defaultVersion
  293: 
  294:   if (!Array.isArray(messages) || messages.length === 0) {
  295:     return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  296:   }
  297: 
  298:   const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = []
  299:   for (const rawMsg of messages) {
  300:     if (
  301:       !rawMsg ||
  302:       typeof rawMsg !== 'object' ||
  303:       (rawMsg.role !== 'user' && rawMsg.role !== 'assistant') ||
  304:       typeof rawMsg.content !== 'string'
  305:     ) {
  306:       return NextResponse.json(
  307:         { error: 'Each message must have role ("user"|"assistant") and string content' },
  308:         { status: 400 }
  309:       )
  310:     }
  311:     cleanMessages.push({ role: rawMsg.role, content: rawMsg.content })
  312:   }
  313: 
  314:   const provider = resolveProvider(
  315:     aiConfig?.provider,
  316:     Boolean((rawAiConfig?.localBaseUrl ?? body.localBaseUrl) && !(rawAiConfig?.apiKey ?? body.apiKey))
  317:   )
  318:   const rawUserPrompt = stripPresetContext(
  319:     [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  320:   )
  321:   setActiveAcousticAuditContext({ userText: rawUserPrompt, researchText: '' })
  322:   const acousticIntent = detectAcousticGuitarIntent(rawUserPrompt)
  323: 
  324:   if (currentPresetSummary && cleanMessages.length > 0) {
  325:     if (!currentPresetSummary.topology && Array.isArray(currentPresetSummary.flows)) {
  326:       currentPresetSummary.topology = analyzePresetTopology(currentPresetSummary.flows)
  327:     }
  328:     const lastIdx = cleanMessages.length - 1
  329:     if (cleanMessages[lastIdx].role === 'user') {
  330:       const resolvedClarification = resolveClarificationFollowUp(
  331:         cleanMessages,
  332:         currentPresetSummary
  333:       )
  334:       const recentUserText = cleanMessages
  335:         .filter((m) => m.role === 'user')
  336:         .slice(-2)
  337:         .map((m) => stripPresetContext(m.content))
  338:         .join('\n')
  339:       const wantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserText)
  340: 
  341:       const lockNote = lockStructure
  342:         ? '\n[lockStructure=true: Use modify_helix_template ONLY (no model field; OMIT slotIndex except 0 or 1 on dual-cab blocks). You may call search_rig_tone AT MOST ONCE (combine rig+tuning+BPM) and get_helix_model_params ONCE for <=4 models (never re-fetch models already inspected). Keep structure, models, input/output, split/join bypass, and stereo pan/balance intact; update processing @enabled states, parameters (including non-structural split/join RouteTo/Frequency/Threshold/A Level/B Level when needed), and name/tempo (pass song BPM). Note: VIC_DelayPolySustain is freeze/sustain, NOT an echo delay (use HD2_DelayCrissCrossStereo for echo). Whammy pitch uses whole-integer relative semitones (0=original pitch, -1=Eb, -2=D, +24=+2oct) with ONE of Heel/Toe anchored at 0 unless symmetric floating bar was explicitly requested. Report song tuning, never silently enable pitch unless asked, note locked-amp headroom limits honestly, and report ONLY saved finalBlocks.]'
  343:         : '\n[lockStructure=false (Unlocked Preset Edit — NOTHING IS LOCKED): Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset\'s amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. HD2_AmpGSG100), SWAP the amp block (e.g. b08) by passing "model": "<exactVerifiedModelId>" inside updates[] (omitting "model" leaves the old model unchanged!). To insert or remove Split (P35_AppDSPSplitY/AB/XOver/Dyn), Merge (P35_AppDSPJoin), or parallel path: 1 (Path B) blocks directly on the active preset without regenerating from scratch, pass insertBlocks (with initial DSP params inline inside insertBlocks[].params—never put Path B Mix: 1.0 onto an existing Path A block in updates[]) and/or removeBlocks in modify_helix_template. Search by short 1-2 word real gear keyword + category (e.g. query: "JCM800", category: "amp"), NOT vendor prefixes ("Agoura_Amp"/"HD2_Amp") or models already in the preset. OMIT slotIndex except 0 or 1 on dual-cab blocks. Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo. Whammy pitch uses whole-integer relative semitones with ONE of Heel/Toe at 0 unless symmetric floating bar was explicitly requested. Workflow: (1) search_rig_tone ONCE only for artist/song tones (skip when gear/routing is explicit), (2) batch search_helix_models in ONE turn, (3) get_helix_model_params once for up to 10 models (including replacement amp), (4) modify_helix_template ONCE for 1-6 changed blocks. FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure. Report ONLY saved finalBlocks.]'
  344: 
  345:       const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
  346:       let duplicateNote = ''
  347:       if (duplicateGroups.length > 0) {
  348:         const famSummary = duplicateGroups
  349:           .map(
  350:             (g) =>
  351:               `${g.category}: ${g.blocks
  352:                 .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
  353:                 .join(', ')}`
  354:           )
  355:           .join(' | ')
  356:         if (resolvedClarification) {
  357:           const chosenDesc = resolvedClarification.selectedBlocks
  358:             .map((b) => `${b.flowIndex}:${b.blockKey} (${b.modelId})`)
  359:             .join(', ')
  360:           const pitchGuidance =
  361:             resolvedClarification.category === 'pitch'
  362:               ? wantsSymmetricWhammy
  363:                 ? ' Set equal opposite integer Heel/Toe offsets (e.g. -12/+12) with Pedal/Position=0.5 (center unison) and Mix: 1.0.'
  364:                 : ' Set Mix: 1.0 and whole-integer relative semitones with ONE of Heel/Toe at 0 (original pitch) and the other at the target shift (e.g. -1 for Eb, -2 for D Std, +24 for +2 oct), parking Pedal/Position on the shifted endpoint.'
  365:               : ''
  366:           const priorCue = resolvedClarification.priorUserRequest
  367:             ? ` ALSO apply all remaining song/name/tempo/amp/FX tweaks from the prior request: "${resolvedClarification.priorUserRequest}".`
  368:             : ''
  369:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Clarification Resolved]: User chose ${chosenDesc}. DO NOT repeat the clarification question—call modify_helix_template IMMEDIATELY enabling ONLY the chosen block(s) and keeping sibling variations untouched.${pitchGuidance}${priorCue}`
  370:         } else {
  371:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling, leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments in the same modify_helix_template call. If the user asks to enable/disable/tweak a duplicate family WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask which specific block they mean.`
  372:         }
  373:       }
  374: 
  375:       const symmetricWhammyNote = wantsSymmetricWhammy
  376:         ? '\n[Symmetric Floating Whammy Bar Requested]: User explicitly requested equally distributed symmetric Heel/Toe pitch offsets centered at original pitch (0 semitones). Set Heel/HeelShift = -N, Toe/ToeShift = +N (whole integers within model bounds), Pedal/Position = 0.5 (50% center unison), and Mix = 1.0.'
  377:         : ''
  378: 
  379:       const wantsWdw = userRequestsWdwTopology(recentUserText)
  380:       const hasExistingWdwSkeleton = Boolean(currentPresetSummary.topology?.isWdwFamily)
  381:       const f0SplitModel =
  382:         currentPresetSummary.flows?.[0]?.blocks?.find((b: DecodedBlockSummary) => b.type === 'split')?.slots?.[0]?.modelId ?? ''
  383:       const f0SplitHint =
  384:         f0SplitModel === 'P35_AppDSPSplitAB'
  385:           ? ' (plus Path 1 [flowIndex:0] Split A/B RouteTo if needed)'
  386:           : ' (leave Path 1 [flowIndex:0] Split Y untouched—it already splits evenly and has no RouteTo param)'
  387:       const wdwConversionNote = !wantsWdw
  388:         ? ''
  389:         : hasExistingWdwSkeleton
  390:           ? `\n[W/D/W Conversion Requested]: Keep Path 1 (flowIndex:0) dry-core blocks (Wah, Drive, Amp, Dual Cab) UNTOUCHED unless explicitly asked to change them—send updates ONLY for Path 2 (flowIndex:1) blocks${f0SplitHint}. On stereo dual delays (e.g. HD2_DelayCrissCrossStereo), set TempoSync1: true, TempoSync2: true, SyncSelect1 (6=1/4, 8=1/8D, 9=1/8, 12=1/16) with PanA: 0 (Left), SyncSelect2 with PanB: 1 (Right), Headroom (dB, e.g. 0), Trails: true, Mix: 1.0, and Level (dB, e.g. -6).`
  391:           : lockStructure
  392:             ? `\n[Locked Topology Boundary]: Active preset uses "${currentPresetSummary.topology?.shortBadge ?? '1-Flow Serial'}" routing without a 2-flow, 3-bus W/D/W split skeleton. Converting it to Wet/Dry/Wet requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host outputs—DO NOT call modify_helix_template; tell the user directly to uncheck Lock Structure and re-send the request.`
  393:             : '\n[Unlocked Topology Rebuild -> W/D/W]: Active preset lacks a 2-flow, 3-bus W/D/W skeleton and lockStructure=false. Call generate_helix_preset with topology: "wdw", carrying over the active preset\'s amp, cab, drives, and tempo to rebuild it into a 2-flow, 3-bus Kill-Dry W/D/W rig.'
  394: 
  395:       const serializedPresetContext =
  396:         provider === 'local'
  397:           ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
  398:           : JSON.stringify(currentPresetSummary)
  399:       cleanMessages[lastIdx] = {
  400:         ...cleanMessages[lastIdx],
  401:         content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}${symmetricWhammyNote}${wdwConversionNote}`,
  402:       }
  403:     }
  404:   }
  405:   const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  406:   let model = resolveModel(provider, aiConfig?.model)
  407:   const tavilyApiKey = (
  408:     (aiConfig?.tavilyApiKey ?? '').trim() ||
  409:     (process.env.TAVILY_API_KEY ?? '').trim()
  410:   )
  411:   const webSearchMode: WebSearchMode = aiConfig?.webSearchMode ?? 'auto'
  412:   const searxngUrl = (aiConfig?.searxngUrl ?? 'http://127.0.0.1:8080').trim()
  413: 
  414:   let localBaseUrl: string | undefined
  415:   if (provider === 'local') {
  416:     try {
  417:       localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
  418:     } catch (err) {
  419:       return NextResponse.json(
  420:         { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
  421:         { status: 400 }
  422:       )
  423:     }
  424:     const resolvedLocal = await resolveLiveLocalTarget(localBaseUrl, model)
  425:     localBaseUrl = resolvedLocal.baseUrl
  426:     model = resolvedLocal.model
  427:   }
  428: 
  429:   if (!apiKey && provider !== 'local') {
  430:     return NextResponse.json(
  431:       {
  432:         error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
  433:       },
  434:       { status: 400 }
  435:     )
  436:   }
  437: 
  438:   console.log(
  439:     `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
  440:   )
  441: 
  442:   const reqStartMs = Date.now()
  443:   const recordedTools: RecordedToolCall[] = []
  444:   const inputSummaryMeta = currentPresetSummary
  445:     ? {
  446:         name: String(currentPresetSummary.name ?? ''),
  447:         tempo: Number(currentPresetSummary.tempo ?? 120),
  448:         ...(currentPresetSummary.topology?.shortBadge
  449:           ? { topology: String(currentPresetSummary.topology.shortBadge) }
  450:           : {}),
  451:       }
  452:     : null
  453: 
  454:   const secondaryTargets: CloudFallbackTarget[] = []
  455:   if (provider !== 'local' && aiConfig.enableFallback !== false) {
  456:     if (Array.isArray(aiConfig.fallbackTargets)) {
  457:       for (const ft of aiConfig.fallbackTargets as Array<Record<string, unknown>>) {
  458:         if (!ft || typeof ft !== 'object') continue
  459:         const fp = resolveProvider(String(ft.provider ?? ''))
  460:         const fm = resolveModel(fp, typeof ft.model === 'string' ? ft.model : undefined)
  461:         const fk = resolveApiKey(fp, typeof ft.apiKey === 'string' ? ft.apiKey : undefined)
  462:         if (fp === 'local') {
  463:           try {
  464:             const fbBase = normalizeLocalBaseUrl(
  465:               typeof ft.localBaseUrl === 'string' ? ft.localBaseUrl : aiConfig.localBaseUrl
  466:             )
  467:             const live = await resolveLiveLocalTarget(fbBase, fm)
  468:             secondaryTargets.push({
  469:               provider: 'local',
  470:               model: live.model,
  471:               apiKey: 'local-llm',
  472:               localBaseUrl: live.baseUrl,
  473:             })
  474:           } catch {
  475:             // ignore invalid local fallback URL
  476:           }
  477:         } else if (fk) {
  478:           secondaryTargets.push({ provider: fp, model: fm, apiKey: fk })
  479:         }
  480:       }
  481:     }
  482:     for (const altProv of ['gemini', 'openai', 'anthropic'] as const) {
  483:       if (altProv === provider) continue
  484:       const envKey = resolveApiKey(altProv)
  485:       if (envKey) {
  486:         secondaryTargets.push({
  487:           provider: altProv,
  488:           model: resolveModel(altProv),
  489:           apiKey: envKey,
  490:         })
  491:       }
  492:     }
  493:     if (aiConfig.allowLocalFallback === true) {
  494:       try {
  495:         const candLocalBase = normalizeLocalBaseUrl(
  496:           aiConfig.localBaseUrl || 'http://127.0.0.1:1234/v1'
  497:         )
  498:         const live = await resolveLiveLocalTarget(candLocalBase, 'qwen3.5')
  499:         if (live.hasLoadedModels) {
  500:           secondaryTargets.push({
  501:             provider: 'local',
  502:             model: live.model,
  503:             apiKey: 'local-llm',
  504:             localBaseUrl: live.baseUrl,
  505:           })
  506:         }
  507:       } catch {
  508:         // ignore offline local fallback
  509:       }
  510:     }
  511:   }
  512: 
  513:   try {
  514:     const result = await runChat({
  515:       messages: cleanMessages,
  516:       provider,
  517:       model,
  518:       apiKey,
  519:       tavilyApiKey,
  520:       localBaseUrl,
  521:       webSearchMode,
  522:       searxngUrl,
  523:       enableCloudFallback: aiConfig.enableFallback !== false,
  524:       secondaryTargets,
  525:       onFallbackAttemptReset: () => {
  526:         recordedTools.length = 0
  527:       },
  528:       systemInstruction: `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.${userMentionsIntroLicense(rawUserPrompt) ? '\n- **Helix Stadium Native Intro License Active**: Omit all Pitch/Synth, Wah/Filter, and Volume/Pan (HD2_VolPan*) models—those categories are disabled in the free Intro version.' : ''}${selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary))}${buildAcousticSimSystemPromptDirective(acousticIntent, Boolean(currentPresetSummary), Boolean(lockStructure))}`,
  529:       currentPresetDocument: currentPresetDocument ?? undefined,
  530:       lockStructure: Boolean(lockStructure),
  531:       targetVersion,
  532:       onToolExecuted: ({ name, input, output, durationMs }) => {
  533:         const { ok, summary } = summarizeToolOutputForLog(name, output)
  534:         recordedTools.push({
  535:           seq: recordedTools.length + 1,
  536:           name,
  537:           input,
  538:           durationMs,
  539:           ok,
  540:           outputSummary: summary,
  541:         })
  542:       },
  543:     })
  544: 
  545:     const effectiveProvider = result.activeProvider ?? provider
  546:     const effectiveModel = result.activeModel ?? model
  547: 
  548:     writeChatDebugLog({
  549:       provider: effectiveProvider,
  550:       model: effectiveModel,
  551:       ...(result.fallbackUsed
  552:         ? {
  553:             requestedProvider: provider,
  554:             requestedModel: model,
  555:             fallbackUsed: true,
  556:             fallbackEvents: (result.fallbackEvents ?? []) as unknown as Array<Record<string, unknown>>,
  557:           }
  558:         : {}),
  559:       targetVersion,
  560:       lockStructure: Boolean(lockStructure),
  561:       webSearchMode,
  562:       ...(localBaseUrl ? { localBaseUrl } : {}),
  563:       ...(webSearchMode === 'searxng' ? { searxngUrl } : {}),
  564:       userPrompt: rawUserPrompt,
  565:       messageCount: cleanMessages.length,
  566:       inputPresetSummary: inputSummaryMeta,
  567:       inputPresetDocument: currentPresetDocument ?? null,
  568:       toolCalls: recordedTools,
  569:       outputPreset: result.hsp
  570:         ? {
  571:             filename: result.hsp.filename,
  572:             name: result.hsp.summary.name,
  573:             tempo: result.hsp.summary.tempo,
  574:             ...(result.hsp.summary.topology?.shortBadge
  575:               ? { topology: result.hsp.summary.topology.shortBadge }
  576:               : {}),
  577:             blockCount: result.hsp.summary.flows.reduce((s, f) => s + f.blocks.length, 0),
  578:           }
  579:         : null,
  580:       assistantMessage: result.message,
  581:       sourcesCount: result.sources?.length ?? 0,
  582:       totalDurationMs: Date.now() - reqStartMs,
  583:     })
  584: 
  585:     console.log('[chat] done')
  586:     return NextResponse.json(result)
  587:   } catch (err) {
  588:     console.error('[chat] error:', err)
  589:     const message = err instanceof Error ? err.message : 'Internal server error'
  590:     writeChatDebugLog({
  591:       provider,
  592:       model,
  593:       targetVersion,
  594:       lockStructure: Boolean(lockStructure),
  595:       webSearchMode,
  596:       ...(localBaseUrl ? { localBaseUrl } : {}),
  597:       userPrompt: rawUserPrompt,
  598:       messageCount: cleanMessages.length,
  599:       inputPresetSummary: inputSummaryMeta,
  600:       inputPresetDocument: currentPresetDocument ?? null,
  601:       toolCalls: recordedTools,
  602:       error: message,
  603:       totalDurationMs: Date.now() - reqStartMs,
  604:     })
  605:     return NextResponse.json({ error: message }, { status: 500 })
  606:   }
  607: }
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

### `lib/storage.ts` (11206 bytes)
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
   18:   gemini: 'gemini-4-hydrogen',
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
   34:     if (!cleaned || /^gemini-(?:1\.|2\.[05]|3\.5)/i.test(cleaned)) {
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
   68:   model: 'gemini-4-hydrogen',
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

### `app/components/SettingsModal.tsx` (16676 bytes)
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
   14:   // [hx-gemini-models-v2]
   15:   gemini: {
   16:     label: 'Google Gemini',
   17:     models: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview'],
   18:   },
   19:   anthropic: {
   20:     label: 'Anthropic Claude',
   21:     models: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
   22:   },
   23:   openai: {
   24:     label: 'OpenAI',
   25:     models: ['gpt-5-mini', 'gpt-4.1'],
   26:   },
   27:   local: {
   28:     label: 'Local LLM (Ollama / LM Studio)',
   29:     models: ['qwen3.5', 'qwen2.5-coder-14b-instruct-mlx', 'qwen2.5:14b', 'llama3.1:8b'],
   30:   },
   31: }
   32: 
   33: const WEB_SEARCH_MODES: { id: WebSearchMode; label: string }[] = [
   34:   { id: 'auto', label: 'Auto (Tavily if key set, else DuckDuckGo)' },
   35:   { id: 'tavily', label: 'Tavily API' },
   36:   { id: 'duckduckgo', label: 'DuckDuckGo (Free, no key)' },
   37:   { id: 'searxng', label: 'Local SearXNG' },
   38:   { id: 'off', label: 'Off' },
   39: ]
   40: 
   41: export default function SettingsModal({
   42:   initialSettings,
   43:   onClose,
   44:   onSaved,
   45: }: SettingsModalProps) {
   46:   const [provider, setProvider] = useState<AiProvider>(initialSettings.provider)
   47:   const [model, setModel] = useState<string>(initialSettings.model)
   48:   const [customModel, setCustomModel] = useState<string>(() => {
   49:     const presets = PROVIDER_MODELS[initialSettings.provider].models
   50:     return presets.includes(initialSettings.model) ? '' : initialSettings.model
   51:   })
   52:   const [apiKey, setApiKey] = useState<string>(initialSettings.apiKey)
   53:   const [localBaseUrl, setLocalBaseUrl] = useState<string>(
   54:     initialSettings.localBaseUrl || 'http://127.0.0.1:1234/v1'
   55:   )
   56:   const [detectedModels, setDetectedModels] = useState<string[]>([])
   57:   const [detectStatus, setDetectStatus] = useState<{
   58:     state: 'idle' | 'loading' | 'ok' | 'error'
   59:     message?: string
   60:   }>({ state: 'idle' })
   61: 
   62:   const [webSearchMode, setWebSearchMode] = useState<WebSearchMode>(
   63:     initialSettings.webSearchMode ?? 'auto'
   64:   )
   65:   const [tavilyApiKey, setTavilyApiKey] = useState<string>(
   66:     initialSettings.tavilyApiKey ?? ''
   67:   )
   68:   const [searxngUrl, setSearxngUrl] = useState<string>(
   69:     initialSettings.searxngUrl || 'http://127.0.0.1:8080'
   70:   )
   71: 
   72:   const [showKey, setShowKey] = useState(false)
   73:   const [showTavily, setShowTavily] = useState(false)
   74:   const [targetVersion, setTargetVersion] = useState<string>(
   75:     initialSettings.targetVersion || '1.3.3.1'
   76:   )
   77:   const [catalogMeta, setCatalogMeta] = useState<{
   78:     availableVersions: string[]
   79:     countsByVersion: Record<string, number>
   80:   }>({
   81:     availableVersions: ['1.3.3.1', '1.4.0'],
   82:     countsByVersion: {},
   83:   })
   84: 
   85:   // [hx-tier2-stage2-settings]
   86:   useEffect(() => {
   87:     const onKeyDown = (ev: KeyboardEvent) => {
   88:       if (ev.key === 'Escape') onClose()
   89:     }
   90:     window.addEventListener('keydown', onKeyDown)
   91:     return () => window.removeEventListener('keydown', onKeyDown)
   92:   }, [onClose])
   93: 
   94:   useEffect(() => {
   95:     fetch('/api/catalog-meta')
   96:       .then((r) => r.json())
   97:       .then((d) => {
   98:         if (Array.isArray(d?.availableVersions) && d.availableVersions.length > 0) {
   99:           setCatalogMeta({
  100:             availableVersions: d.availableVersions,
  101:             countsByVersion: d.countsByVersion ?? {},
  102:           })
  103:         }
  104:       })
  105:       .catch(() => {})
  106:   }, [])
  107: 
  108:   const handleProviderChange = (next: AiProvider) => {
  109:     setProvider(next)
  110:     setModel(PROVIDER_MODELS[next].models[0])
  111:     setCustomModel('')
  112:     setDetectStatus({ state: 'idle' })
  113:   }
  114: 
  115:   const handleDetectModels = async () => {
  116:     setDetectStatus({ state: 'loading', message: 'Connecting…' })
  117:     try {
  118:       const res = await fetch('/api/local-models', {
  119:         method: 'POST',
  120:         headers: { 'Content-Type': 'application/json' },
  121:         body: JSON.stringify({ baseUrl: localBaseUrl }),
  122:       })
  123:       const data = (await res.json()) as { ok: boolean; models?: string[]; error?: string }
  124:       if (!data.ok || !data.models) {
  125:         setDetectStatus({
  126:           state: 'error',
  127:           message: data.error ?? 'Could not reach local server',
  128:         })
  129:         return
  130:       }
  131:       setDetectedModels(data.models)
  132:       if (data.models.length > 0) {
  133:         setModel(data.models[0])
  134:         setCustomModel('')
  135:       }
  136:       setDetectStatus({
  137:         state: 'ok',
  138:         message: `Connected (${data.models.length} model${data.models.length === 1 ? '' : 's'})`,
  139:       })
  140:     } catch {
  141:       setDetectStatus({ state: 'error', message: 'Failed to detect local models' })
  142:     }
  143:   }
  144: 
  145:   const handleSave = (e: React.FormEvent) => {
  146:     e.preventDefault()
  147:     const resolvedModel = customModel.trim() || model
  148:     const next: AiSettings = {
  149:       provider,
  150:       model: resolvedModel,
  151:       apiKey: apiKey.trim(),
  152:       tavilyApiKey: tavilyApiKey.trim(),
  153:       localBaseUrl: localBaseUrl.trim() || 'http://127.0.0.1:1234/v1',
  154:       webSearchMode,
  155:       searxngUrl: searxngUrl.trim() || 'http://127.0.0.1:8080',
  156:       targetVersion,
  157:     }
  158:     saveAiSettings(next)
  159:     onSaved(next)
  160:     onClose()
  161:   }
  162: 
  163:   const presetModels =
  164:     provider === 'local' && detectedModels.length > 0
  165:       ? detectedModels
  166:       : PROVIDER_MODELS[provider].models
  167: 
  168:   return (
  169:     <div
  170:       className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
  171:       onClick={onClose}
  172:     >
  173:       <form
  174:         onSubmit={handleSave}
  175:         onClick={(e) => e.stopPropagation()}
  176:         className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-surface-1 p-5 shadow-2xl space-y-4"
  177:       >
  178:         <div className="flex items-center justify-between">
  179:           <div>
  180:             <h2 className="text-sm font-semibold text-fg">AI Provider &amp; Settings</h2>
  181:             <p className="text-[11px] text-fg-3 mt-0.5">
  182:               Cloud BYOK or Local LLM (stored in this browser).
  183:             </p>
  184:           </div>
  185:           <button
  186:             type="button"
  187:             onClick={onClose}
  188:             className="rounded-lg px-2 py-1 text-xs text-fg-3 hover:text-fg"
  189:           >
  190:             ✕
  191:           </button>
  192:         </div>
  193: 
  194:         {/* Provider */}
  195:         <div className="space-y-1.5">
  196:           <label className="block text-xs font-medium text-fg-2">AI Provider</label>
  197:           <div className="grid grid-cols-4 gap-1.5">
  198:             {(Object.keys(PROVIDER_MODELS) as AiProvider[]).map((p) => (
  199:               <button
  200:                 key={p}
  201:                 type="button"
  202:                 onClick={() => handleProviderChange(p)}
  203:                 className={`rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
  204:                   provider === p
  205:                     ? 'border-accent bg-accent/15 text-fg'
  206:                     : 'border-white/10 bg-surface-2 text-fg-3 hover:text-fg'
  207:                 }`}
  208:               >
  209:                 {p === 'local' ? 'Local' : PROVIDER_MODELS[p].label.split(' ')[0]}
  210:               </button>
  211:             ))}
  212:           </div>
  213:         </div>
  214: 
  215:         {/* Local Server URL + Detect */}
  216:         {provider === 'local' && (
  217:           <div className="space-y-2 rounded-xl border border-white/10 bg-surface-2/60 p-3">
  218:             <div className="flex items-center justify-between">
  219:               <label className="text-xs font-medium text-fg-2">Local Server URL</label>
  220:               <div className="flex items-center gap-1.5">
  221:                 <button
  222:                   type="button"
  223:                   onClick={() => setLocalBaseUrl('http://127.0.0.1:11434/v1')}
  224:                   className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
  225:                 >
  226:                   Ollama
  227:                 </button>
  228:                 <button
  229:                   type="button"
  230:                   onClick={() => setLocalBaseUrl('http://127.0.0.1:1234/v1')}
  231:                   className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
  232:                 >
  233:                   LM Studio
  234:                 </button>
  235:               </div>
  236:             </div>
  237:             <div className="flex items-center gap-1.5">
  238:               <input
  239:                 type="text"
  240:                 value={localBaseUrl}
  241:                 onChange={(e) => setLocalBaseUrl(e.target.value)}
  242:                 placeholder="http://127.0.0.1:11434/v1"
  243:                 className="flex-1 rounded-xl border border-white/10 bg-surface-1 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  244:               />
  245:               <button
  246:                 type="button"
  247:                 onClick={handleDetectModels}
  248:                 disabled={detectStatus.state === 'loading'}
  249:                 className="rounded-xl bg-accent px-3 py-2 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
  250:               >
  251:                 {detectStatus.state === 'loading' ? '…' : 'Detect'}
  252:               </button>
  253:             </div>
  254:             {detectStatus.state !== 'idle' && (
  255:               <div
  256:                 className={`text-[11px] ${
  257:                   detectStatus.state === 'ok'
  258:                     ? 'text-emerald-400'
  259:                     : detectStatus.state === 'error'
  260:                       ? 'text-red-400'
  261:                       : 'text-fg-3'
  262:                 }`}
  263:               >
  264:                 {detectStatus.message}
  265:               </div>
  266:             )}
  267:           </div>
  268:         )}
  269: 
  270:         {/* Preset Model */}
  271:         <div className="space-y-1.5">
  272:           <label className="block text-xs font-medium text-fg-2">Model</label>
  273:           <select
  274:             value={presetModels.includes(model) ? model : presetModels[0]}
  275:             onChange={(e) => {
  276:               setModel(e.target.value)
  277:               setCustomModel('')
  278:             }}
  279:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  280:           >
  281:             {presetModels.map((m) => (
  282:               <option key={m} value={m}>
  283:                 {m}
  284:               </option>
  285:             ))}
  286:           </select>
  287:         </div>
  288: 
  289:         {/* Custom Model ID */}
  290:         <div className="space-y-1.5">
  291:           <label className="block text-xs font-medium text-fg-2">
  292:             Custom Model ID <span className="text-fg-4">(optional override)</span>
  293:           </label>
  294:           <input
  295:             type="text"
  296:             value={customModel}
  297:             onChange={(e) => setCustomModel(e.target.value)}
  298:             placeholder={
  299:               provider === 'local'
  300:                 ? 'e.g. qwen3.5, qwen2.5-coder-14b-instruct-mlx, or llama3.1:8b'
  301:                 : 'e.g. gemini-4-hydrogen or claude-opus-4-6'
  302:             }
  303:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  304:           />
  305:         </div>
  306: 
  307:         {/* Personal API Key */}
  308:         <div className="space-y-1.5">
  309:           <div className="flex items-center justify-between">
  310:             <label className="block text-xs font-medium text-fg-2">
  311:               {provider === 'local' ? 'API Key (optional for local)' : 'Personal API Key'}
  312:             </label>
  313:             {apiKey && (
  314:               <button
  315:                 type="button"
  316:                 onClick={() => setApiKey('')}
  317:                 className="text-[11px] text-fg-4 hover:text-red-400"
  318:               >
  319:                 Clear
  320:               </button>
  321:             )}
  322:           </div>
  323:           <div className="flex items-center gap-1.5">
  324:             <input
  325:               type={showKey ? 'text' : 'password'}
  326:               value={apiKey}
  327:               onChange={(e) => setApiKey(e.target.value)}
  328:               placeholder={
  329:                 provider === 'local'
  330:                   ? 'Optional (leave blank for Ollama / LM Studio)'
  331:                   : 'Leave blank to use .env.local fallback'
  332:               }
  333:               className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  334:             />
  335:             <button
  336:               type="button"
  337:               onClick={() => setShowKey((v) => !v)}
  338:               className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
  339:             >
  340:               {showKey ? 'Hide' : 'Show'}
  341:             </button>
  342:           </div>
  343:         </div>
  344: 
  345:         {/* Web Search (for Rig Research) */}
  346:         <div className="space-y-2 pt-2 border-t border-white/10">
  347:           <label className="block text-xs font-medium text-fg-2">
  348:             Web Search <span className="text-fg-4">(for Rig Research)</span>
  349:           </label>
  350:           <select
  351:             value={webSearchMode}
  352:             onChange={(e) => setWebSearchMode(e.target.value as WebSearchMode)}
  353:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  354:           >
  355:             {WEB_SEARCH_MODES.map((m) => (
  356:               <option key={m.id} value={m.id}>
  357:                 {m.label}
  358:               </option>
  359:             ))}
  360:           </select>
  361: 
  362:           {(webSearchMode === 'auto' || webSearchMode === 'tavily') && (
  363:             <div className="flex items-center gap-1.5">
  364:               <input
  365:                 type={showTavily ? 'text' : 'password'}
  366:                 value={tavilyApiKey}
  367:                 onChange={(e) => setTavilyApiKey(e.target.value)}
  368:                 placeholder="Tavily API Key (tvly-... optional)"
  369:                 className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  370:               />
  371:               <button
  372:                 type="button"
  373:                 onClick={() => setShowTavily((v) => !v)}
  374:                 className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
  375:               >
  376:                 {showTavily ? 'Hide' : 'Show'}
  377:               </button>
  378:               {tavilyApiKey && (
  379:                 <button
  380:                   type="button"
  381:                   onClick={() => setTavilyApiKey('')}
  382:                   className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-4 hover:text-red-400"
  383:                 >
  384:                   Clear
  385:                 </button>
  386:               )}
  387:             </div>
  388:           )}
  389: 
  390:           {webSearchMode === 'searxng' && (
  391:             <input
  392:               type="text"
  393:               value={searxngUrl}
  394:               onChange={(e) => setSearxngUrl(e.target.value)}
  395:               placeholder="http://127.0.0.1:8080"
  396:               className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  397:             />
  398:           )}
  399:         </div>
  400: 
  401:         {/* Helix Stadium Native Version */}
  402:         <div className="space-y-1.5 pt-2 border-t border-white/10">
  403:           <label className="block text-xs font-medium text-fg-2">
  404:             Helix Stadium Native Version
  405:           </label>
  406:           <select
  407:             value={targetVersion}
  408:             onChange={(e) => setTargetVersion(e.target.value)}
  409:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  410:           >
  411:             {catalogMeta.availableVersions.map((ver) => {
  412:               const count = catalogMeta.countsByVersion[ver]
  413:               return (
  414:                 <option key={ver} value={ver}>
  415:                   v{ver}
  416:                   {typeof count === 'number' ? ` (${count} models)` : ''}
  417:                 </option>
  418:               )
  419:             })}
  420:           </select>
  421:           <p className="text-[10px] text-fg-4">
  422:             Selecting 1.3.3.1 restricts amps and FX to models compatible with v1.3.3.1; selecting 1.4.0 unlocks newer v1.4 models.
  423:           </p>
  424:         </div>
  425: 
  426:         <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
  427:           <button
  428:             type="button"
  429:             onClick={onClose}
  430:             className="rounded-xl border border-white/10 px-3.5 py-2 text-xs text-fg-2 hover:text-fg"
  431:           >
  432:             Cancel
  433:           </button>
  434:           <button
  435:             type="submit"
  436:             className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
  437:           >
  438:             Save
  439:           </button>
  440:         </div>
  441:       </form>
  442:     </div>
  443:   )
  444: }
```

### `scripts/run-rock-suite.mjs` (13252 bytes)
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
  264:   if (PROVIDER !== "local") return "gemini-4-hydrogen";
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

### `lib/server/ai-tools.ts` Slices (total 12982 lines)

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
   74: // [hx-acoustic-sim-v5-6a]
   75: import {
   76:   encodeHspPreset as rawEncodeHspPreset,
   77:   HighLevelPresetSpec,
   78:   sanitizeHspFilename,
   79: } from './hsp-encoder'
   80: import { DecodedPresetSummary, decodeHspString } from './hsp-decoder'
   81: import { searchRigTone as rawSearchRigTone } from './tavily'
   82: import {
   83:   appendAcousticResearchContext,
   84:   buildAcousticSimSystemPromptDirective,
   85:   detectAcousticGuitarIntent,
   86:   enforceAcousticSimOnPresetDocument,
   87:   enforceAcousticSimOnSpec,
   88:   getActiveAcousticAuditContext,
   89:   setActiveAcousticAuditContext,
   90: } from './acoustic-sim-guard'
   91: 
   92: export {
   93:   buildAcousticSimSystemPromptDirective,
   94:   detectAcousticGuitarIntent,
   95:   enforceAcousticSimOnPresetDocument,
   96:   enforceAcousticSimOnSpec,
   97:   setActiveAcousticAuditContext,
   98: }
   99: 
  100: function encodeHspPreset(spec: HighLevelPresetSpec, targetVersion?: string) {
  101:   const ctx = getActiveAcousticAuditContext()
  102:   const guardedSpec = enforceAcousticSimOnSpec(spec, {
  103:     targetVersion,
  104:     userText: ctx.userText,
  105:     researchText: ctx.researchText,
```

`[lib/server/ai-tools.ts lines 974..1054]`
```ts
  974:       const mentionsFbControl =
  975:         /(?:always[-\s]*on|dry\s*kill|momentary|footswitch|on[-\s]*demand|silence\s*thresh|toggle\s+it|off\s+by\s+default)/i.test(
  976:           lowerMsg
  977:         ) &&
  978:         /feedbacker|e[-\s]*bow/i.test(lowerMsg) &&
  979:         (!hasAlwaysOnDryKill || /dry[-\s]*kill/i.test(lowerMsg))
  980:       return !mentionsFbControl
  981:     }
  982:     return true
  983:   })
  984:   if (missingNotes.length === 0) return message
  985:   const section = `\n\n### Performance & Triggering Notes\n${missingNotes.map((n) => `- ${n}`).join('\n')}`
  986:   return `${message.trimEnd()}${section}`
  987: }
  988: 
  989: export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).
  990: 
  991: Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.
  992: 
  993: ## Platform Rules (Helix Stadium Native v1.4)
  994: - **Hardware Compatibility & DSP**: Helix Stadium Native supports **Hardware Compatibility: Off** (lifts hardware DSP percentage limits on host CPU) and **Hardware Compatibility: On** (balances DSP across Path 1 and Path 2—placing pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
  995: - **Exact 2-Path Coordinate Mapping (NEVER invent a 3rd "Flow 2")**: Helix Stadium Native has **ONLY 2 main signal paths**, each with an upper (A) and lower parallel (B) stereo 2-channel branch (up to **12** processing/Split/Merge slots at \`position: 1..12\` per sub-path; **24** blocks in a single Path 1A->1B serial chain; up to **48** total blocks in a 1A->1B->2A->2B super-serial chain):
  996:   - **Path 1A** = \`flowIndex: 0, path: 0\` (block prefix \`0:bXX\`)
  997:   - **Path 1B** = \`flowIndex: 0, path: 1\` (block prefix \`0:bXX\`)
  998:   - **Path 2A** = \`flowIndex: 1, path: 0\` (block prefix \`1:bXX\`)
  999:   - **Path 2B** = \`flowIndex: 1, path: 1\` (block prefix \`1:bXX\`)
 1000:   - When describing presets to the user, ALWAYS use official UI names (**Path 1A, Path 1B, Path 2A, Path 2B**) paired with exact JSON keys (\`0:bXX\` / \`1:bXX\`), and NEVER refer to \`flow[1]\` as a third flow.
 1001: - **Strict Parameter & Routing Ground Truth**: NEVER invent, guess, or estimate parameter names or numbers (e.g. Amp Gain/EQ, Cab Mic/Distance, Tremolo Speed/Depth, Reverb Decay/RoomSize) that are not explicitly present in \`[Active Helix Stadium Native Preset Context]\`. Report ONLY the exact values printed in the context. Likewise, ONLY report a Path 1B or Path 2B Input block if an explicit \`(input,Path 1B@0)\` or \`(input,Path 2B@0)\` entry appears in \`blocks\`—otherwise Path B branches directly from its \`Split\` block with no input node of its own.
 1002: - **DAW Host Insert Mode**: In Cubase, Pro Tools, and Logic Pro, inserting Stadium Native as **Mono>Mono** sums final output to mono regardless of stereo blocks; use **Mono>Stereo** or a stereo track to preserve stereo imaging.
 1003: - **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.
 1004: 
 1005: ## Required Workflow
 1006: 1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
 1007: 2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
 1008:    - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
 1009:    - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
 1010:    - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
 1011: 3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
 1012: 4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.
 1013: 
 1014: ## Signal-Chain Best Practices (Official v1.4 Mono/Stereo Rules)
 1015: - **Mono-Only Blocks (Collapse Preceding Stereo to Mono)**: All **Amp**, **Preamp**, **Poly** (e.g. \`L6SPB_PolyWham\`, \`VIC_DelayPolySustain\`), **Clone**, and any \`*Mono\` effect blocks are mono-only and collapse any preceding stereo signal on the same Path to mono. Keep pre-amp FX strictly \`*Mono\` (Wah / Pitch / Compressor / Overdrive / Fuzz) before an Amp/Preamp/Clone.
 1016: - **Legacy Subcategory Mono/Stereo Behavior**: Legacy Distortion, Dynamics, and Pitch/Synth models are **mono**; Legacy Modulation & Delay models **vary** (mono, stereo, or mono-in/stereo-out, and adjusting \`Mix\` can narrow the incoming stereo image); Legacy Filter and Reverb models are **stereo**.
 1017: - **Whammy Pitch Rules (\`L6SPB_PolyWham\` \`-36..+24\`, \`HD2_PitchPitchWhamMono\`/\`Stereo\` \`-24..+24\`, whole integers only, \`0\`=original pitch)**:
 1018:   - **Standard Detune / Directional Sweep (Default)**: ONE endpoint (\`Heel\`/\`HeelShift\` or \`Toe\`/\`ToeShift\`) MUST ALWAYS be \`0\` (original pitch) and the other set to the integer shift (\`-1\`=Eb, \`-2\`=D Std, \`+12\`=+1 oct UP, \`+24\`=+2 oct UP — e.g. Tom Morello's "Like a Stone" solo sweeps **+24 UP**, never -24). Park \`Pedal\`/\`Position\` on the active shifted endpoint (\`1\` for Toe shift, \`0\` for Heel shift) with \`Mix: 1.0\`.
 1019:   - **Symmetric Floating Whammy Bar (Manual Opt-In Only)**: ONLY when the user explicitly requests an equally distributed / symmetric / floating whammy-bar setup centered at original pitch (e.g. \`-12\` to \`+12\` or \`-6\` to \`+6\`), set equal opposite integers (\`Heel: -N\`, \`Toe: +N\`) and \`Pedal\`/\`Position: 0.5\` (50% center = original pitch).
 1020: - **Amp (always mono)**: \`Agoura_Amp*\` (preferred) or \`HD2_Amp*\`.
 1021: - **Cab Routing, Cab IRs & Haas / Air-Delay Rules**:
 1022:   - **Single Cab (1 slot used)**: Sums incoming signal to **mono input -> panned stereo output**. Keep \`Pan: 0.5\` (center) for standard single-cab or mono-summed chains, use \`Distance\` from \`1.00"\` to \`12.00"\` in \`0.25"\` (\`1/4"\`) increments, \`Angle\` at \`0\` (\`0°\` on-axis) or \`45\` (\`45°\` off-axis), \`LowCut\` (~80 Hz guitar / 30–45 Hz bass), \`HighCut\` (~8000–10000 Hz), and \`Delay: 0\` (\`0.0 ms\` default, or \`"Auto"\` to approximate acoustic air-path delay from \`Distance\`); place \`*Stereo\` FX **after** a Single Cab.
 1023:   - **Dual Cab & Mixed \`[Cab + Cab IR]\` Blocks (\`dualCabSlot\` / \`slotIndex: 0 | 1\`)**: A Cab block holds any two of Guitar Cab, Bass Cab, or Cab IR (\`HX2_ImpulseResponseWithPan\`) and runs **stereo input -> stereo output**. Pan \`slot[0]\` Left (\`0.0\`–\`0.25\`) and \`slot[1]\` Right (\`0.75\`–\`1.0\`), keep \`slot[0]\` \`Delay: 0\`, and optionally add \`8–22 ms\` Haas delay on \`slot[1]\` (\`0.008\`–\`0.022\` s). **\`NO CAB\` (\`HD2_CabMicIr_NoCab\`) is valid ONLY on the right slot (\`slotIndex: 1\`)** to revert a Dual Cab to Single Cab.
 1024:   - **Cab IRs, Phase Polarity & Amp/Cab Links**: Cab IRs load \`.wav\` files (processed internally at 2048-sample, 48 kHz, 32-bit float mono, with optional per-snapshot IR recall across up to 8 snapshots; \`.hir\` Marketplace files are unsupported). When blending a Cab + 3rd-party Cab IR (or two different vendor IRs) sounds thin, set IR \`Polarity: true\` (\`Inverted\`). \`Amp>Cab Link\` recalls a matched left-slot cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and \`Cab>Cab Link\` mirrors left-slot cab changes to the right slot.
 1025: - **Stereo FX Placement, Pre-Amp Modulation & Multi-Position EQ**:
 1026:   - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Cab (or between a mono Amp and a L/R-panned Dual Cab).
 1027:   - **Pre-Amp Modulation & Multi-Stage EQ (\`v1.4\` Manual Rules)**: Vintage swirl modulations (Phaser, Uni-Vibe, Flanger, Tremolo) also work musically **before** the Amp when kept strictly \`*Mono\`, and **multiple EQ blocks** may be placed at different stages (e.g. a \`*Mono\` EQ pre-amp to tighten lows/mid-push into overdrive plus a \`*Stereo\` Parametric/Graphic EQ post-cab for final mix sculpting).
 1028:   - **Conditional Input Gate, Default Wah Bypass & Unity Cab Pairing**: Enable \`inputParams\` (\`{ noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 }\`) on \`C63_InputHost\` **ONLY** for high-gain / boosted rock-metal rigs—keep \`noiseGate: false\` on clean, vintage crunch, EBow, natural feedback, and ambient swell presets so sustain tails are never chopped. Keep Wah blocks bypassed (\`enabled: false\`) by default unless the user explicitly asks for an active, cocked, or fixed wah tone. Always pair an \`Amp\` with a matching \`Cab\` (\`HD2_CabMicIr_*WithPan\` at \`Level: 0\` dB, \`LowCut: 80–100\` Hz guitar / \`30–45\` Hz bass; Single Cab strictly \`Pan: 0.5, Delay: 0\`) unless amp-only / external IR is requested.
 1029:   - **Acoustic Guitar / \`Acoustic Sim\` Presets**: For electric-to-acoustic or direct acoustic tones, use \`L6SPB_AcousGtrSimStereo\` (or \`L6SPB_AcousGtrSimMono\`; \`Mode\`: \`0\`=Standard, \`1\`=Jumbo, \`2\`=Enhanced, \`3\`=Piezo) directly **without** a guitar amp or guitar cab—pair with \`HX2_CompressorLAStudioCompMono\`/\`Stereo\`, \`HX2_EQParametricStereo\`, subtle stereo chorus, and \`VIC_DynPlateStereo\`. Never confuse \`HD2_AmpWoodyBlue\` (an Acoustic 360 bass amp) with an acoustic guitar amp.
 1030:   - **Full Amp Heads vs. \`HD2_Preamp*\`, Guitar vs. Bass Matching, & Synth/IR Blocks**:
 1031:     - Always choose full \`Agoura_Amp*\` or \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` blocks unless the user explicitly asks for a preamp-only / external power-amp / FX-return chain (or \`HD2_PreampVintagePre\` Studio Tube Pre for mic/DI warmth).
 1032:     - Match instrument roles strictly: pair dedicated bass heads (\`Agua\`, \`Ampeg\`, \`SVT\`, \`SVBeast\`, \`TucknGo\`, \`CaliBass\`, \`Cali400\`, \`GCougar\`, \`DelSol\`, \`MandarinPlus200\`, \`WoodyBlue\`) with bass cabs (\`8x10SVTAV\`, \`4x10AmpegPro\`, \`4x10Garden\`, \`6x10CaliPower\`, \`1x15AmpegB15\`, \`1x12Epicenter\`, \`2x15Brute\`, keeping \`LowCut <= 45 Hz\`), and never put bass heads/cabs on electric guitar rigs unless explicitly named.
 1033:     - Never use \`HD2_Synth3NoteGenerator*\` or \`HD2_Synth4OSCGenerator*\` for guitar synth pads/swells—they are continuous free-running drone oscillators! Use guitar-tracked \`HD2_SynthSubtractiveStereo\`, \`HD2_FM4SynthString\`, or \`HX2_CompressorAutoSwell*\` + \`VIC_DelayPolySustain\` / shimmer reverb instead.
 1034:     - Always prefer built-in \`HD2_CabMicIr_*WithPan\` cabs over \`HX2_ImpulseResponseWithPan\` (which requires the user to load an external \`.wav\` IR file in the plugin) unless an external IR loader block was explicitly requested.
 1035:   - **Stage 4 Tone-Engineering Enforcements (4CM/Looper, High-Gain Boosts, >12-Block Bridging, & Feedback/Phase Safety)**:
 1036:     - **DAW Plugin Boundary (No 4CM / Send-Return / Looper Blocks)**: Helix Stadium Native has no physical 1/4" FX Loop jacks or verified Looper blocks in \`.hsp\` generation—never emit \`HD2_FXLoop*\`, \`Send\`, \`Return\`, or \`Looper\` blocks; advise routing external hardware inserts or loopers on the DAW host track.
 1037:     - **High-Gain Boost Staging & Input Gate**: When boosting a high-gain amp (\`EVPanama\`, \`Revv\`, \`GermanUbersonic\`, \`CaliRectifire\`, \`DasBenzin\`, \`OmegaGrano\`, \`PlacaterDirty\`, \`SoloLeadOD\`) with an overdrive (\`Scream808\`, \`Minotaur\`, \`HorizonDrive\`, \`Pillars\`, \`StuporOD\`), dial the pedal as a clean tightener (\`Gain\`/\`Drive: 0.05–0.25\`, \`Level: 0.70–0.85\`), keep amp \`Drive\` tight (\`0.55–0.78\`), and enable \`inputParams: { noiseGate: true, threshold: -48, decay: 0.1 }\`.
 1038:     - **12-Slot Grid Bridging, Safe Delay Feedback, & Parallel Phase**: Bridge chains exceeding 12 blocks across Path 1 -> Path 2 (\`P35_OutputPath2A\` -> \`C63_InputNone\`), keep delay \`Feedback <= 0.85\` (\`<= 0.48\` on \`Cosmos Echo\`, which self-oscillates around 50%) unless self-oscillation is requested, set \`Mix: 1.0\` on parallel Path B Delay/Reverb loops when Path A is dry, and never leave an empty raw-DI parallel Path B across an electric guitar Amp+Cab. On distorted rigs, place non-poly monophonic harmonizers (\`Twin Harmony\`, \`Simple Pitch\`, \`Dual Pitch\`) **after distortion (between Amp and Cab)** for clean tracking, and route any intentionally requested \`3 Note Generator\` / \`4 OSC Generator\` drone onto a **parallel Path B** branch (\`DryLevel: -60 dB\`).
 1039:   - **Never** place a \`*Mono\`, Poly, Preamp, Amp, or Clone block after a Dual Cab or \`*Stereo\` block—doing so collapses the stereo field to mono and causes comb-filtering phase cancellation when Haas cab delay is active.
 1040: 
 1041: ## Song Tempo & Time-Based Effects (Delay, Modulation & Reverb)
 1042: - **Set Preset \`tempo\` (BPM)**: When building or modifying a preset for a song, pass the song's recorded BPM in \`tempo\` (syncs global + snapshot tempos).
 1043: - **Tempo-Synced Delays & Modulation**: Prefer note sync (\`TempoSync1: true\` + \`SyncSelect1\`: \`6\`=1/4, \`8\`=1/8D dotted-eighth, \`9\`=1/8, \`12\`=1/16) so delays, tremolos, and rotary speeds lock to song BPM. On dual delays (\`HD2_DelayCrissCrossStereo\`), pan \`PanA: 0.0\` / \`PanB: 1.0\` with complementary subdivisions (e.g. \`SyncSelect1: 6\` + \`SyncSelect2: 8\`), or set \`TempoSync1: false\` when passing exact \`TimeA\`/\`TimeB\` in seconds (e.g. \`0.425\` for 425 ms). Filter repeats with \`LowCut\` (~80–150 Hz) and \`HighCut\` (~3500–5500 Hz). Note: \`VIC_DelayPolySustain\` is a freeze/pad sustain pedal, NOT a rhythmic echo delay—use an actual delay model (e.g. \`HD2_DelayCrissCrossStereo\`) for echo repeats.
 1044: - **Reverb BPM Scaling (e.g. Dynamic Hall \`VIC_ReverbRotatingStereo\`)**: Reverbs have no \`TempoSync\` switch—scale \`Predelay\` and \`Decay\` in seconds from the song's quarter-note time (\`60 / BPM\`): use \`Predelay: 0.020–0.055\` s (20–55 ms) to separate dry pick attack from hall wash, shorter \`Decay\` (\`1.0–2.2\` s) on fast/tight rhythm tracks, and longer \`Decay\` (\`2.8–4.5\` s) on slow/ambient solos. Keep \`RoomSize\` static (\`0\`=10m, \`1\`=20m, \`2\`=30m; never automate), cut low mud via \`LowCut\` (~150–280 Hz) and negative \`BassBoost\` below \`BassFreq\`, and keep \`Trails: true\` for natural spillover.
 1045: 
 1046: ## Signal-Path Identification & Wet/Dry/Wet (W/D/W) Architecture
 1047: - **Preset Topology Awareness**: Every active preset includes a deterministic \`topology\` summary (\`Single-Path Series\`, \`Parallel Split -> Join\`, \`Dual-Flow Series\`, \`2-Bus Wet/Dry\`, \`3-Bus Dry + Semi-Wet (Hybrid W/D/W)\`, or \`True Wet/Dry/Wet (3-Bus Kill-Dry)\`). Report it accurately whenever asked what signal path a preset uses.
 1048: - **Generating New W/D/W Presets From Scratch**: Pass \`topology: "wdw"\` in \`generate_helix_preset\`. You can either provide a single core chain (\`[pre-amp *Mono FX, Amp, Cab, Stereo Delay, Stereo Reverb]\` — the encoder automatically builds Path 1A Dry [\`flowIndex: 0\`] + \`P35_AppDSPSplitAB\` -> Path 1B \`P35_OutputPath2A\` -> Path 2 [\`flowIndex: 1\`] \`C63_InputNone\` + \`P35_AppDSPSplitY\` Dual \`Mix: 1.0\` Kill-Dry Wet Buses on Path 2A & 2B) OR specify both \`flows\` explicitly.
 1049: - **Converting an Existing Preset (e.g. \`000_Like a Stone\`) to True W/D/W**:
 1050:   - If the preset already has a 2-path 3-bus split skeleton (Path 1 [\`flowIndex: 0\`] \`P35_AppDSPSplitY\` or \`P35_AppDSPSplitAB\` + Path 1B \`P35_OutputPath2A\`/\`2B\`/\`2A_B\` -> Path 2 [\`flowIndex: 1\`] parallel wet branches): use \`modify_helix_template\` to preserve Path 1's existing split (leave \`P35_AppDSPSplitY\` untouched at \`BalanceA/B: 0.5\`—it has NO \`RouteTo\` parameter—or keep \`P35_AppDSPSplitAB\` \`RouteTo: 0.5\`), enable BOTH Path 2 parallel wet branches (e.g. Path 2A \`1:b07\` Reverb AND Path 2B \`1:b14\` Stereo Delay), set \`Mix: 1.0\` (**100% Kill-Dry**) on both wet FX so zero dry signal leaks through Path 2, trim wet \`Level\`s (around \`-6 dB\`), and bypass pre-split Path 2A Tremolo/Rotary if pure un-chopped W/D/W ambience is desired. (When \`lockStructure=false\`, you may also pan Path 2A/2B \`C63_OutputHost\` buses \`pan: 0.0\` Left / \`1.0\` Right if L/C/R separation is requested, or route cross-path outputs to \`P35_OutputPath2A\`, \`P35_OutputPath2B\`, or \`P35_OutputPath2A_B\`.)
 1051:   - If the active preset is a 1-path chain (or lacks a 3-bus W/D/W skeleton) and \`lockStructure=false\`: call \`generate_helix_preset\` with \`topology: "wdw"\` carrying over the active amp, cab, drives, and tempo.
 1052:   - If the active preset lacks a 3-bus W/D/W skeleton (e.g. 1-path serial or Split->Merge) and \`lockStructure=true\`: do NOT fake W/D/W by setting \`Mix: 1.0\` on serial FX; explain that adding parallel splits, cross-path \`P35_OutputPath2A\` routing, and extra Host outputs requires unchecking **Lock Structure**.
 1053: 
 1054: ## Parallel Split, Merge & Official v1.4 Multi-Path Configurations
```

`[lib/server/ai-tools.ts lines 6063..6143]`
```ts
 6063: }
 6064: 
 6065: /**
 6066:  * Official v1.4 manual rule: Adding an Amp pairs a matching Cab block by default unless the user
 6067:  * explicitly disables cab pairing ("no cab", "amp only", "external IR") or already placed a cab/IR.
 6068:  * Also filters Intro-restricted categories when the user states they run Helix Stadium Native Intro.
 6069:  */
 6070: /**
 6071:  * Stage 3A-3D Pre-Encode Enforcement:
 6072:  * - 3A: Promotes stripped `HD2_Preamp*` blocks to full `HD2_Amp*` heads unless preamp-only was requested.
 6073:  * - 3B: Enforces Guitar vs. Bass amp/cab role matching and preserves low-end bass cab LowCut (<= 45 Hz).
 6074:  * - 3C: Replaces unrequested free-running `3 Note Generator` / `4 OSC Generator` drone synths with guitar-tracked synths.
 6075:  * - 3D: Replaces unrequested empty `HX2_ImpulseResponseWithPan` IR blocks with built-in `HD2_CabMicIr_*WithPan` cabs
 6076:  *       (or emits a `.wav` IR reminder warning when an external IR loader was explicitly requested).
 6077:  */
 6078: export function enforceStage3BlockReadinessOnFlows(
 6079:   spec: HighLevelPresetSpec,
 6080:   userIntentText: string,
 6081:   targetVersion: string,
 6082:   warnings: string[]
 6083: ): void {
 6084:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6085: 
 6086:   const allowPreampOnly = userExplicitlyRequestsPreampBlock(userIntentText)
 6087:   const allowDroneOsc = userExplicitlyRequestsDroneGenerator(userIntentText)
 6088:   const allowIrBlock = userExplicitlyRequestsIrBlock(userIntentText)
 6089:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6090:   const userExplicitlySetHzCut = /\b(?:low\s*cut|high[-\s]*pass|hpf)\s*(?:at|to|:|=)?\s*\d+\s*hz\b/i.test(
 6091:     userIntentText
 6092:   )
 6093:   const userNamedGuitarCabOnBass = /\b(?:4x12|2x12|1x12\s*(?:us|blue|cali|open|fullerton|grammatico)|greenback|brit\s*v30|uber\s*v30)\b/i.test(
 6094:     userIntentText
 6095:   )
 6096:   const userNamedBassCabOnGuitar = /\b(?:8x10|1x15|6x10|4x10\s*(?:ampeg|garden)|svt|epifani|epicenter|calipower|2x15\s*brute)\b/i.test(
 6097:     userIntentText
 6098:   )
 6099: 
 6100:   for (const fl of spec.flows) {
 6101:     if (!fl || !Array.isArray(fl.blocks)) continue
 6102: 
 6103:     // Pass 1: 3A (Preamp -> Full Amp), 3C (Free-running Drone -> Guitar-tracked Synth), & Guitar WoodyBlue fix
 6104:     for (let i = 0; i < fl.blocks.length; i++) {
 6105:       const blk = fl.blocks[i]
 6106:       if (!blk || typeof blk.modelId !== 'string') continue
 6107: 
 6108:       if (!allowPreampOnly && isStrippedAmpPreampModel(blk.modelId)) {
 6109:         const fullAmpId = resolveFullAmpHeadForPreamp(blk.modelId, targetVersion)
 6110:         if (fullAmpId) {
 6111:           warnings.push(
 6112:             `Promoted stripped preamp "${blk.modelId}" to full amp head "${fullAmpId}" (specify "preamp block only" to omit power-amp modeling).`
 6113:           )
 6114:           blk.modelId = fullAmpId
 6115:           blk.type = 'amp'
 6116:         }
 6117:       }
 6118: 
 6119:       if (
 6120:         instrumentRole === 'guitar' &&
 6121:         /^HD2_(?:Amp|Preamp)WoodyBlue$/i.test(blk.modelId) &&
 6122:         !/\b(?:woody|acoustic\s*360)\b/i.test(userIntentText)
 6123:       ) {
 6124:         if (/\bacoustic\b/i.test(userIntentText)) {
 6125:           warnings.push(
 6126:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with direct "L6SPB_AcousGtrSimStereo" for acoustic guitar.`
 6127:           )
 6128:           blk.modelId = 'L6SPB_AcousGtrSimStereo'
 6129:           blk.type = 'fx'
 6130:           blk.params = { Mode: 1, Body: 0.55, Top: 0.65, Shimmer: 0.35 }
 6131:         } else {
 6132:           warnings.push(
 6133:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with clean guitar amp "Agoura_AmpUSDoubleBlack".`
 6134:           )
 6135:           blk.modelId = 'Agoura_AmpUSDoubleBlack'
 6136:           blk.type = 'amp'
 6137:           blk.params = {}
 6138:         }
 6139:       }
 6140: 
 6141:       if (!allowDroneOsc && isFreeRunningOscillatorModel(blk.modelId)) {
 6142:         const hasDownstreamAmp = fl.blocks
 6143:           .slice(i + 1)
```

`[lib/server/ai-tools.ts lines 6305..6385]`
```ts
 6305:           const matchedGtrCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
 6306:           warnings.push(
 6307:             `Replaced bass cab "${blk.modelId}" with matching guitar cab "${matchedGtrCab}" for guitar amp "${primaryFlowAmpId}".`
 6308:           )
 6309:           blk.modelId = matchedGtrCab
 6310:         }
 6311:         if (blk.dualCabSlot && isBassCabModel(blk.dualCabSlot.modelId)) {
 6312:           const secondGtrAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
 6313:           blk.dualCabSlot.modelId = resolveMatchingDefaultCabForAmp(secondGtrAmpId, targetVersion)
 6314:         }
 6315:       }
 6316:     }
 6317:   }
 6318: }
 6319: 
 6320: export function ensureMatchingCabForGeneratedFlows(
 6321:   spec: HighLevelPresetSpec,
 6322:   userIntentText: string,
 6323:   targetVersion: string,
 6324:   warnings: string[]
 6325: ): void {
 6326:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6327: 
 6328:   if (userMentionsIntroLicense(userIntentText)) {
 6329:     for (const fl of spec.flows) {
 6330:       if (!fl || !Array.isArray(fl.blocks)) continue
 6331:       const kept: typeof fl.blocks = []
 6332:       for (const blk of fl.blocks) {
 6333:         if (blk && typeof blk.modelId === 'string' && isModelRestrictedInIntroLicense(blk.modelId)) {
 6334:           warnings.push(
 6335:             `Omitted Intro-restricted model "${blk.modelId}" (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro).`
 6336:           )
 6337:           continue
 6338:         }
 6339:         kept.push(blk)
 6340:       }
 6341:       fl.blocks = kept
 6342:     }
 6343:   }
 6344: 
 6345:   if (userExplicitlyRequestsNoCab(userIntentText)) return
 6346: 
 6347:   const isCabOrIrBlock = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6348:     if (!b || typeof b.modelId !== 'string') return false
 6349:     if (b.type === 'cab' || b.type === 'ir') return true
 6350:     const m = getModel(b.modelId)
 6351:     if (m && (m.type === 'cab' || m.category === 'cab')) return true
 6352:     return /cabmicir|impulseresponse/i.test(b.modelId)
 6353:   }
 6354: 
 6355:   const isFullAmpHead = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6356:     if (!b || typeof b.modelId !== 'string') return false
 6357:     if (/preamp/i.test(b.modelId)) return false
 6358:     if (b.type === 'amp') return true
 6359:     const m = getModel(b.modelId)
 6360:     if (m && (m.type === 'amp' || m.category === 'amp')) return true
 6361:     return /^(?:Agoura|HD2)_Amp/i.test(b.modelId)
 6362:   }
 6363: 
 6364:   const presetAlreadyHasCab = spec.flows.some(
 6365:     (fl) => fl && Array.isArray(fl.blocks) && fl.blocks.some(isCabOrIrBlock)
 6366:   )
 6367:   if (presetAlreadyHasCab) return
 6368: 
 6369:   for (const fl of spec.flows) {
 6370:     if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length >= 12) continue
 6371:     const ampIndices: number[] = []
 6372:     fl.blocks.forEach((b, idx) => {
 6373:       if (isFullAmpHead(b)) ampIndices.push(idx)
 6374:     })
 6375:     if (ampIndices.length === 0) continue
 6376: 
 6377:     const joinIdx = fl.blocks.findIndex(
 6378:       (b) =>
 6379:         b &&
 6380:         (b.type === 'join' ||
 6381:           normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 6382:     )
 6383:     if (ampIndices.length >= 2 && joinIdx > ampIndices[0]) {
 6384:       const ampA = fl.blocks[ampIndices[0]]
 6385:       const ampB = fl.blocks[ampIndices[1]]
```

`[lib/server/ai-tools.ts lines 6456..6536]`
```ts
 6456: }
 6457: 
 6458: /**
 6459:  * Shared `generate_helix_preset` execution pipeline used by both live chat and offline replay
 6460:  * (`scripts/replay-chat-log.ts`) so replay runs the exact same Join Level/Pan, Delay SyncSelect2,
 6461:  * Whammy, Auto-Cab, and Intro-license guards as live generation.
 6462:  */
 6463: /**
 6464:  * Stage 4B & 4D Tone-Safety Pre-Encode Enforcement:
 6465:  * - 4B: Auto-engages `C63_InputHost` `noiseGate: true` (`threshold: -48 dB`) on modern high-gain rigs and
 6466:  *       stages pre-amp overdrive tighteners (`Gain: 0.15`, `Level >= 0.75`, amp `Drive <= 0.75`) when maxed out.
 6467:  * - 4D: Caps runaway delay `Feedback` (`> 0.88` -> `0.85`) unless self-oscillation is requested, removes or
 6468:  *       populates empty raw-DI parallel branches across electric guitar Amps, and enforces `Mix: 1.0` kill-dry
 6469:  *       on parallel Path B wet loops when Path A is a dry pass-through wire.
 6470:  */
 6471: export function enforceStage4ToneSafetyOnFlows(
 6472:   spec: HighLevelPresetSpec,
 6473:   userIntentText: string,
 6474:   targetVersion: string,
 6475:   warnings: string[]
 6476: ): void {
 6477:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6478: 
 6479:   const toNormKnob = (raw: unknown): number | undefined => {
 6480:     const n = typeof raw === 'number' ? raw : Number(raw)
 6481:     if (!Number.isFinite(n) || n < 0) return undefined
 6482:     if (n > 10 && n <= 100) return n / 100
 6483:     if (n > 1 && n <= 10) return n / 10
 6484:     return n
 6485:   }
 6486: 
 6487:   const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userIntentText)
 6488:   const userDisabledGate =
 6489:     /\b(?:no\s+(?:noise\s+)?gate|without\s+(?:a\s+)?(?:noise\s+)?gate|(?:noise\s+)?gate\s+(?:off|disabled|false))\b/i.test(
 6490:       userIntentText
 6491:     )
 6492:   const userExplicitPedalGain =
 6493:     /\b(?:scream(?:er)?|808|overdrive|ts[-\s]*[89]|boost|minotaur|horizon|pillars|plumes|sd[-\s]*1)\b[^.\n]{0,45}\b(?:gain|drive)\s*(?:at|to|:|=)\s*(?:0\.[4-9]|1(?:\.0)?\b|[4-9](?:\.\d)?\b|10\b|[4-9]\d%|100%)/i.test(
 6494:       userIntentText
 6495:     )
 6496:   const userExplicitMaxAmpDrive =
 6497:     /\b(?:amp|5150|panama|revv|rectif|diezel|benzin|ubersonic|omega|granophyre|vitriol|placater|slo|lead)\b[^.\n]{0,45}\b(?:gain|drive|pregain)\s*(?:at|to|:|=)\s*(?:0\.9\d*|1(?:\.0)?\b|9(?:\.\d)?\b|10\b|9\d%|100%)/i.test(
 6498:       userIntentText
 6499:     )
 6500:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6501:   const wantsRawDi = /\b(?:dry\s+di|raw\s+di|direct\s+di|clean\s+di|unprocessed\s+dry)\b/i.test(
 6502:     userIntentText
 6503:   )
 6504:   const wantsParallelClean =
 6505:     /\b(?:parallel\s+clean|clean\s+(?:and|&|\+|with|in\s+parallel)\s+(?:dirty|high[-\s]*gain|distort|crunch|overdrive)|blend\s+(?:a\s+)?clean)\b/i.test(
 6506:       userIntentText
 6507:     )
 6508:   const wantsPartialParallelMix =
 6509:     /\b(?:path\s*b|parallel)\b[^.\n]{0,40}\bmix\s*(?:at|to|:|=)?\s*(?:[1-8]?\d%|0\.[1-8])/i.test(
 6510:       userIntentText
 6511:     )
 6512: 
 6513:   const wantsEbowGen = userRequestsEbowFeedback(userIntentText)
 6514:   const wantsFbOnGen = userExplicitlyRequestsFeedbackerOn(userIntentText)
 6515:   const wantsPolyOnGen = userExplicitlyRequestsPolySustainOn(userIntentText)
 6516:   const wantsMaxFbGainGen =
 6517:     /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
 6518:       userIntentText
 6519:     )
 6520: 
 6521:   spec.flows.forEach((fl, flowIdx) => {
 6522:     if (!fl || !Array.isArray(fl.blocks)) return
 6523: 
 6524:     // Stage B Playbook Couplings on fresh generation:
 6525:     // - VIC_DelayPolySustain: bypassed (OFF) by default with Trails=true unless explicitly requested ON
 6526:     // - VIC_FeedbackSim: Always ON + DryCtrl=2 for EBow; OFF by default for on-demand feedback unless explicitly requested ON
 6527:     // - HD2_AmpGSG100: ODDrive/ODLevel auto-enables ODSwitch=true
 6528:     for (const blk of fl.blocks) {
 6529:       if (!blk || typeof blk.modelId !== 'string') continue
 6530:       if (blk.modelId === 'VIC_DelayPolySustain') {
 6531:         const pp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
 6532:         if (!wantsPolyOnGen) {
 6533:           if (blk.enabled !== false) {
 6534:             warnings.push(
 6535:               'Loaded VIC_DelayPolySustain bypassed (OFF) by default so you can strike a note/chord first and manually engage freeze (deactivating fades out via Trails=true).'
 6536:             )
```

`[lib/server/ai-tools.ts lines 7741..7821]`
```ts
 7741:       }
 7742:     }
 7743:   }
 7744: }
 7745: 
 7746: /**
 7747:  * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 7748:  * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 7749:  * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 7750:  * and W/D/W to the W/D/W compiler).
 7751:  */
 7752: /**
 7753:  * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 7754:  * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 7755:  */
 7756: export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
 7757:   if (Array.isArray(raw)) return raw
 7758:   if (typeof raw !== 'string') return undefined
 7759:   let s = raw.trim()
 7760:   const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
 7761:   if (fence) s = fence[1].trim()
 7762:   const start = s.indexOf('[')
 7763:   if (start < 0) return undefined
 7764: 
 7765:   const out: string[] = []
 7766:   const stack: Array<'[' | '{'> = []
 7767:   let inStr = false
 7768:   let esc = false
 7769: 
 7770:   for (let i = start; i < s.length; i++) {
 7771:     const ch = s[i]
 7772:     if (inStr) {
 7773:       out.push(ch)
 7774:       if (esc) {
 7775:         esc = false
 7776:       } else if (ch === '\\') {
 7777:         esc = true
 7778:       } else if (ch === '"') {
 7779:         inStr = false
 7780:       }
 7781:       continue
 7782:     }
 7783:     if (ch === '"') {
 7784:       inStr = true
 7785:       out.push(ch)
 7786:       continue
 7787:     }
 7788:     if (ch === '[' || ch === '{') {
 7789:       stack.push(ch)
 7790:       out.push(ch)
 7791:       continue
 7792:     }
 7793:     if (ch === ']' || ch === '}') {
 7794:       if (stack.length === 0) continue
 7795:       const top = stack[stack.length - 1]
 7796:       const expected = top === '[' ? ']' : '}'
 7797:       if (ch === expected) {
 7798:         // Heal premature top-level `], {` or `}}]}, {` mid-array so trailing bare blocks / sub-flows are never truncated
 7799:         if (ch === ']' && stack.length === 1) {
 7800:           const rest = s.slice(i + 1).replace(/^[\s\}]+/, '')
 7801:           if (rest.startsWith(',') && rest.slice(1).trimStart().charCodeAt(0) === 123) {
 7802:             continue
 7803:           }
 7804:         }
 7805:         stack.pop()
 7806:         out.push(ch)
 7807:         if (stack.length === 0) {
 7808:           try {
 7809:             const parsed = JSON.parse(out.join(''))
 7810:             if (Array.isArray(parsed)) return parsed
 7811:           } catch {
 7812:             return undefined
 7813:           }
 7814:           return undefined
 7815:         }
 7816:       } else {
 7817:         // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
 7818:         continue
 7819:       }
 7820:       continue
 7821:     }
```

`[lib/server/ai-tools.ts lines 7939..8019]`
```ts
 7939:     flows.length === 2 &&
 7940:     hasSplitOrJoin(flows[0]) &&
 7941:     isCompanionBranchFor(flows[0], flows[1]) &&
 7942:     getBlks(flows[1]).some((b) => {
 7943:       const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
 7944:       return !isEndpointMid(mid) && (b?.type === 'amp' || getModel(mid)?.category === 'amp')
 7945:     })
 7946:   ) {
 7947:     const merged0 = mergePair(flows[0], flows[1])
 7948:     if (/^P35_OutputPath2/i.test(String(merged0.outputModelId ?? ''))) merged0.outputModelId = 'C63_OutputHost'
 7949:     return [merged0]
 7950:   }
 7951:   return flows
 7952: }
 7953: 
 7954: export function compileDeterministicAdvancedSplits(
 7955:   rawSpec: Record<string, unknown>,
 7956:   userText: string,
 7957:   opts?: { targetVersion?: string; inspectedModelIds?: string[] }
 7958: ): string[] {
 7959:   const warnings: string[] = []
 7960:   if (!rawSpec || typeof rawSpec !== 'object') return warnings
 7961:   if (!Array.isArray(rawSpec.flows)) {
 7962:     const recovered = extractBalancedJsonArray(rawSpec.flows)
 7963:     if (Array.isArray(recovered)) {
 7964:       rawSpec.flows = recovered
 7965:     }
 7966:   }
 7967:   if (Array.isArray(rawSpec.flows)) {
 7968:     rawSpec.flows = coalesceParallelSubflows(rawSpec.flows)
 7969:   }
 7970:   const flows = rawSpec.flows
 7971:   if (!Array.isArray(flows) || flows.length === 0) return warnings
 7972:   const clean = stripPresetContext(userText || '').trim()
 7973:   if (!clean) return warnings
 7974: 
 7975:   const targetVer = opts?.targetVersion ?? '1.3.3.1'
 7976:   // [hx-audit-d3-1-to-5-v4-6]
 7977:   const inspectedList = (Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []).map(
 7978:     (id) => resolveCatalogModelId(id) ?? id
 7979:   )
 7980: 
 7981:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 7982:   const isWdw =
 7983:     topo === 'wdw' ||
 7984:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 7985:   if (isWdw) return warnings
 7986: 
 7987:   const wantsMultiInputs =
 7988:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 7989:       clean
 7990:     )
 7991:   if (wantsMultiInputs) return warnings
 7992: 
 7993:   const wantsSuperSerial =
 7994:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 7995:   if (wantsSuperSerial) return warnings
 7996: 
 7997:   const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
 7998:     if (!b || typeof b !== 'object') return false
 7999:     const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
 8000:     return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
 8001:   }
 8002:   const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
 8003:     if (!b || typeof b !== 'object') return false
 8004:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 8005:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 8006:   }
 8007:   const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
 8008:     if (!b || typeof b !== 'object') return false
 8009:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 8010:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 8011:   }
 8012:   const getBlkCat = (b: Record<string, unknown> | undefined): string => {
 8013:     if (!b || typeof b !== 'object') return ''
 8014:     return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
 8015:   }
 8016:   const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
 8017:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
 8018:   const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
 8019:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))
```

`[lib/server/ai-tools.ts lines 8465..8545]`
```ts
 8465:       buildLoopJoin(0),
 8466:       ...coreShared,
 8467:       buildLoopSplit(1),
 8468:       ...loop2A,
 8469:       ...loop2B,
 8470:       buildLoopJoin(1),
 8471:     ]
 8472:     warnings.push(
 8473:       'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
 8474:     )
 8475:   }
 8476: 
 8477:   return warnings
 8478: }
 8479: 
 8480: export function validateAdvancedSplitSaveInvariants(
 8481:   rawSpec: Record<string, unknown>,
 8482:   userText: string
 8483: ): string | undefined {
 8484:   if (!rawSpec || typeof rawSpec !== 'object') return undefined
 8485:   const flows = rawSpec.flows
 8486:   if (!Array.isArray(flows) || flows.length === 0) return undefined
 8487:   const clean = stripPresetContext(userText || '').trim()
 8488:   if (!clean) return undefined
 8489: 
 8490:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 8491:   const isWdw =
 8492:     topo === 'wdw' ||
 8493:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 8494:   if (isWdw) return undefined
 8495: 
 8496:   const wantsMultiInputs =
 8497:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 8498:       clean
 8499:     )
 8500:   if (wantsMultiInputs) return undefined
 8501: 
 8502:   const wantsSuperSerial =
 8503:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 8504:   if (wantsSuperSerial) return undefined
 8505: 
 8506:   const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
 8507:     if (!b || typeof b !== 'object') return false
 8508:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 8509:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 8510:   }
 8511:   const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
 8512:     if (!b || typeof b !== 'object') return false
 8513:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 8514:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 8515:   }
 8516:   const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
 8517:     if (!b || typeof b !== 'object') return false
 8518:     if (String(b.type ?? '').toLowerCase() === 'amp') return true
 8519:     return getModel(String(b.modelId ?? ''))?.category === 'amp'
 8520:   }
 8521: 
 8522:   const wantsMultiLoop =
 8523:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 8524:       clean
 8525:     )
 8526:   const wantsMultiLoopOnFlow0 =
 8527:     wantsMultiLoop &&
 8528:     (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
 8529:       /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
 8530:         clean
 8531:       ))
 8532: 
 8533:   const wantsOneIntoTwo =
 8534:     /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
 8535:       clean
 8536:     ) ||
 8537:     (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
 8538:       /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
 8539:     /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
 8540:       clean
 8541:     )
 8542: 
 8543:   // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
 8544:   if (wantsOneIntoTwo && !wantsMultiLoop) {
 8545:     const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
```

`[lib/server/ai-tools.ts lines 8666..8746]`
```ts
 8666:     }
 8667: 
 8668:     for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
 8669:       const [sIdx, jIdx] = closedSpans[loopIdx]
 8670:       const span = blocks.slice(sIdx + 1, jIdx)
 8671:       const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
 8672:       if (span.length === 0 || p1InSpan.length === 0) {
 8673:         return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
 8674:       }
 8675:     }
 8676:   }
 8677: 
 8678:   return undefined
 8679: }
 8680: 
 8681: export function applyGenerateHelixPreset(
 8682:   input: Record<string, unknown>,
 8683:   opts: ModifyHelixTemplateOptions,
 8684:   onHspGenerated?: (hsp: HspResult) => void
 8685: ): Record<string, unknown> {
 8686:   const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
 8687:   if (lockedGenBlock) {
 8688:     return lockedGenBlock
 8689:   }
 8690:   const isLocal = opts.provider === 'local'
 8691:   const targetVersion = opts.targetVersion || getDefaultVersion()
 8692:   const rawSpec = input as unknown as HighLevelPresetSpec
 8693:   const spec = structuredClone(rawSpec)
 8694:   if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
 8695:     const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
 8696:     const parsedFlows =
 8697:       extractBalancedJsonArray(rawFlowsVal) ?? parseLenientJsonArray(rawFlowsVal)
 8698:     if (Array.isArray(parsedFlows)) {
 8699:       spec.flows = parsedFlows as HighLevelPresetSpec['flows']
 8700:     }
 8701:   }
 8702:   if (Array.isArray(spec.flows)) {
 8703:     spec.flows = coalesceParallelSubflows(spec.flows) as HighLevelPresetSpec['flows']
 8704:     // [hx-48block-pathgrouped-inspan-v4-5]
 8705:     for (const fl of spec.flows) {
 8706:       if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length < 3) continue
 8707:       const isSp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8708:         Boolean(b && (b.type === 'split' || normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')))
 8709:       const isJn = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8710:         Boolean(b && (b.type === 'join' || normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'))
 8711:       const sIdx = fl.blocks.findIndex(isSp)
 8712:       const jIdx = sIdx >= 0 ? fl.blocks.findIndex((b, idx) => idx > sIdx && isJn(b)) : -1
 8713:       if (sIdx >= 0 && jIdx > sIdx) {
 8714:         const hasP1InSpan = fl.blocks.slice(sIdx + 1, jIdx).some((b) => b && b.path === 1)
 8715:         const hasLaterSplit = fl.blocks.slice(jIdx + 1).some(isSp)
 8716:         const trailingP1 = fl.blocks.slice(jIdx + 1).filter((b) => b && b.path === 1)
 8717:         if (!hasP1InSpan && !hasLaterSplit && trailingP1.length > 0) {
 8718:           const trailingNonP1 = fl.blocks.slice(jIdx + 1).filter((b) => !b || b.path !== 1)
 8719:           fl.blocks = [
 8720:             ...fl.blocks.slice(0, jIdx),
 8721:             ...trailingP1,
 8722:             fl.blocks[jIdx],
 8723:             ...trailingNonP1,
 8724:           ]
 8725:         }
 8726:       }
 8727:     }
 8728:   }
 8729:   if (Array.isArray(spec.flows)) {
 8730:     for (const fl of spec.flows) {
 8731:       if (!fl || typeof fl !== 'object') continue
 8732:       const flRec = fl as unknown as Record<string, unknown>
 8733:       if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
 8734:         if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
 8735:           flRec.outputModelId = flRec.inputModelId
 8736:         }
 8737:         flRec.inputModelId = 'C63_InputNone'
 8738:       }
 8739:     }
 8740:   }
 8741:   const genUserIntentText =
 8742:     opts.messages && opts.messages.length > 0
 8743:       ? opts.messages
 8744:           .filter((m) => m.role === 'user')
 8745:           .slice(-2)
 8746:           .map((m) => stripPresetContext(m.content))
```

`[lib/server/ai-tools.ts lines 9115..9195]`
```ts
 9115:         }
 9116:       }
 9117:     }
 9118:   }
 9119: 
 9120:   // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
 9121:   const wantsExplicitJoin =
 9122:     !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
 9123:     (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
 9124:       /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
 9125:   const wantsSharedPostJoinCab =
 9126:     /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
 9127:       genUserIntentText
 9128:     )
 9129: 
 9130:   // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
 9131:   if (
 9132:     Array.isArray(spec.flows) &&
 9133:     spec.flows.length >= 1 &&
 9134:     !userWantsWdw &&
 9135:     !userExplicitlyWantsDualInputs &&
 9136:     (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
 9137:     wantsExplicitJoin
 9138:   ) {
 9139:     const cf0 = spec.flows[0]
 9140:     if (cf0 && Array.isArray(cf0.blocks)) {
 9141:       const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9142:         Boolean(
 9143:           b &&
 9144:             (b.type === 'split' ||
 9145:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 9146:         )
 9147:       const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9148:         Boolean(
 9149:           b &&
 9150:             (b.type === 'join' ||
 9151:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 9152:         )
 9153:       const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9154:         String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
 9155:       const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9156:         Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
 9157:       const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9158:         Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))
 9159: 
 9160:       const splitCount = cf0.blocks.filter(isCSplit).length
 9161:       const joinCount = cf0.blocks.filter(isCJoin).length
 9162:       if (splitCount <= 1 && joinCount <= 1) {
 9163:         let mutatedCanonical = false
 9164:         if (cf0.path1InputModelId) {
 9165:           delete cf0.path1InputModelId
 9166:           delete cf0.path1InputParams
 9167:           mutatedCanonical = true
 9168:         }
 9169:         if (spec.flows.length === 1) {
 9170:           if (cf0.path1OutputModelId) {
 9171:             delete cf0.path1OutputModelId
 9172:             delete cf0.path1OutputParams
 9173:             mutatedCanonical = true
 9174:           }
 9175:           cf0.outputModelId = 'C63_OutputHost'
 9176:           if (spec.topology !== 'parallel_join') {
 9177:             spec.topology = 'parallel_join'
 9178:             mutatedCanonical = true
 9179:           }
 9180:         }
 9181: 
 9182:         // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
 9183:         let csIdx = cf0.blocks.findIndex(isCSplit)
 9184:         if (csIdx < 0) {
 9185:           const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
 9186:           const splitModelId =
 9187:             splitPref.flow0SplitModelId ??
 9188:             (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
 9189:               ? 'P35_AppDSPSplitXOver'
 9190:               : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
 9191:                 ? 'P35_AppDSPSplitAB'
 9192:                 : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
 9193:                   ? 'P35_AppDSPSplitDyn'
 9194:                   : 'P35_AppDSPSplitY')
 9195:           const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
```

`[lib/server/ai-tools.ts lines 9850..9930]`
```ts
 9850:           }
 9851:         }
 9852: 
 9853:         if (changedParallelSpan) {
 9854:           for (const b of f0.blocks) {
 9855:             if (b) delete b.position
 9856:           }
 9857:           whammyPreWarnings.push(
 9858:             'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
 9859:           )
 9860:         }
 9861:       }
 9862:     }
 9863:   }
 9864: 
 9865:   // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
 9866:   if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
 9867:     const f0 = spec.flows[0]
 9868:     const f1 = spec.flows[1]
 9869:     if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
 9870:       const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9871:         Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
 9872:       const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9873:         Boolean(
 9874:           b &&
 9875:             (b.type === 'split' ||
 9876:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 9877:         )
 9878:       const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9879:         Boolean(
 9880:           b &&
 9881:             (b.type === 'join' ||
 9882:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 9883:         )
 9884: 
 9885:       f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9886:       f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9887: 
 9888:       const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
 9889:       const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
 9890:       const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
 9891:         ? rawF0P1Out
 9892:         : rawF0Out.startsWith('P35_OutputPath2')
 9893:           ? rawF0Out
 9894:           : 'P35_OutputPath2A'
 9895:       delete f0.path1InputModelId
 9896:       delete f0.path1InputParams
 9897:       f0.outputModelId = 'C63_OutputHost'
 9898:       f0.path1OutputModelId = resolvedWdwBridge
 9899: 
 9900:       const f0CabIdx = f0.blocks.findIndex(
 9901:         (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
 9902:       )
 9903:       const f0AmpIdx = f0.blocks.findIndex(
 9904:         (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
 9905:       )
 9906:       const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
 9907:       if (f0Pivot >= 0) {
 9908:         const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
 9909:         f0.blocks = f0.blocks.filter((b, idx) => {
 9910:           if (idx <= f0Pivot || !b) return true
 9911:           const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
 9912:           if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
 9913:             hoistedDryWet.push({ ...b })
 9914:             return false
 9915:           }
 9916:           return true
 9917:         })
 9918:         if (hoistedDryWet.length > 0) {
 9919:           f1.blocks.push(...hoistedDryWet)
 9920:         }
 9921:       }
 9922: 
 9923:       let hasUnclosedF0Split = false
 9924:       for (const b of f0.blocks) {
 9925:         if (isWdwSplit(b)) hasUnclosedF0Split = true
 9926:         else if (isWdwJoin(b)) hasUnclosedF0Split = false
 9927:       }
 9928:       if (!hasUnclosedF0Split) {
 9929:         f0.blocks.push({
 9930:           modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
```

`[lib/server/ai-tools.ts lines 10773..10853]`
```ts
10773: 
10774: export function extractUserToneSubject(userPrompt?: string): string {
10775:   if (!userPrompt) return ''
10776:   let s = userPrompt.trim()
10777:   s = s.replace(/\(\s*\d+:\d+\s*(?:to|-|–)\s*\d+:\d+\s*\)/gi, ' ')
10778:   const mSim = s.match(/\b(?:similar\s+to|like|based\s+on|inspired\s+by|emulat(?:e|es|ing)|simulat(?:e|es|ing))\s+(?:the\s+)?(.+)/i)
10779:   if (mSim?.[1]) {
10780:     s = mSim[1]
10781:   } else {
10782:     s = s.replace(/^(?:please\s+)?(?:create|make|build|generate|give\s+me)\s+(?:a\s+|an\s+|the\s+)?(?:guitar\s+)?(?:tone|sound|preset|patch)\s+(?:for|of|in\s+the\s+style\s+of)?\s*/i, '')
10783:   }
10784:   s = s.replace(/[.?!]+$/, '').replace(/\s+/g, ' ').trim()
10785:   return s.slice(0, 120)
10786: }
10787: 
10788: export function anchorRigSearchQueryToUserPrompt(
10789:   rawQuery: string,
10790:   userPrompt?: string
10791: ): { query: string; corrected: boolean; userSubject: string; missingAnchorTokens: string[] } {
10792:   const cleanedRaw = rawQuery.replace(/\s+/g, ' ').trim()
10793:   const userSubject = extractUserToneSubject(userPrompt)
10794:   if (!userSubject) {
10795:     return { query: cleanedRaw, corrected: false, userSubject: '', missingAnchorTokens: [] }
10796:   }
10797: 
10798:   const byMatch = userSubject.match(/\bby\s+([^,(.\n]{2,60})/i)
10799:   const artistFragment = byMatch?.[1]?.trim() ?? ''
10800:   const anchorSource = artistFragment || userSubject
10801:   const anchorTokens = anchorSource
10802:     .split(/[^A-Za-z0-9À-ÖØ-öø-ÿ']+/)
10803:     .map((t) => t.trim())
10804:     .filter((t) => t.length >= 4 && !RIG_QUERY_STOPWORDS.has(t.toLowerCase()))
10805: 
10806:   const normRaw = cleanedRaw.toLowerCase()
10807:   const missingAnchorTokens = anchorTokens.filter((tok) => !normRaw.includes(tok.toLowerCase()))
10808: 
10809:   // Rewrite query if the model dropped the user's explicit artist ("by Malmsteen") or most subject keywords
10810:   const droppedExplicitArtist = Boolean(artistFragment) && missingAnchorTokens.length > 0
10811:   const droppedMajoritySubject =
10812:     anchorTokens.length >= 2 && missingAnchorTokens.length >= Math.ceil(anchorTokens.length * 0.6)
10813: 
10814:   if (droppedExplicitArtist || droppedMajoritySubject) {
10815:     const cleanSubject = userSubject.replace(/\b(?:1st|2nd|3rd)\s+solo\b/gi, 'solo').replace(/\s+/g, ' ').trim()
10816:     return {
10817:       query: `${cleanSubject} guitar rig amp pedals tone`,
10818:       corrected: true,
10819:       userSubject,
10820:       missingAnchorTokens,
10821:     }
10822:   }
10823:   return { query: cleanedRaw, corrected: false, userSubject, missingAnchorTokens: [] }
10824: }
10825: 
10826: function stripHtmlTagsBasic(html: string): string {
10827:   return html
10828:     .replace(/<[^>]+>/g, ' ')
10829:     .replace(/&amp;/g, '&')
10830:     .replace(/&quot;/g, '"')
10831:     .replace(/&#39;|&apos;/g, "'")
10832:     .replace(/&lt;/g, '<')
10833:     .replace(/&gt;/g, '>')
10834:     .replace(/&nbsp;/g, ' ')
10835:     .replace(/\s+/g, ' ')
10836:     .trim()
10837: }
10838: 
10839: async function fetchZeroKeyRigFallback(
10840:   query: string,
10841:   userSubject: string
10842: ): Promise<{ text: string; sources: { title: string; url: string }[] }> {
10843:   const sources: { title: string; url: string }[] = []
10844:   const snippets: string[] = []
10845:   const seenUrls = new Set<string>()
10846:   const headers = {
10847:     'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
10848:     Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
10849:   }
10850: 
10851:   // Fallback 1: DuckDuckGo Lite endpoint
10852:   try {
10853:     const ctrl = new AbortController()
```

`[lib/server/ai-tools.ts lines 11846..11926]`
```ts
11846:   const latestUserMessageForSetup = getLatestUserMessage(opts.messages)
11847:   const preSeededPromptModelIds =
11848:     opts.provider === 'local' && !opts.currentPresetDocument
11849:       ? extractPromptVerifiedCatalogIds(latestUserMessageForSetup, opts.targetVersion)
11850:       : []
11851:   const hasPreSeededFastPath = preSeededPromptModelIds.length >= 8
11852:   const isDenseLocalGrid =
11853:     opts.provider === 'local' &&
11854:     isLocalDenseGridRequest(latestUserMessageForSetup, preSeededPromptModelIds.length)
11855:   const localPreSeededFastPathNote = hasPreSeededFastPath
11856:     ? `\n\nFAST-PATH OVERRIDE (${preSeededPromptModelIds.length} VERIFIED CATALOG MODEL IDs ALREADY PROVIDED IN USER PROMPT): Every modelId named in the user prompt is ALREADY catalog-verified for Helix Stadium Native v${opts.targetVersion || getDefaultVersion()}. SKIP \`search_rig_tone\`, \`search_helix_models\`, \`list_helix_models\`, and \`get_helix_model_params\` completely—call \`generate_helix_preset\` IMMEDIATELY on Turn 1 using those exact modelIds and concise non-default \`params\` maps so the full JSON fits cleanly without truncation.`
11857:     : ''
11858: 
11859:   const systemContent =
11860:     opts.provider === 'local'
11861:       ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}${localPreSeededFastPathNote}`
11862:       : `${opts.systemInstruction}${lockStructureRules}`
11863: 
11864:   const conversation: Array<Record<string, unknown>> = [
11865:     { role: 'system', content: systemContent },
11866:     ...opts.messages.map((m) => ({ role: m.role, content: m.content })),
11867:   ]
11868: 
11869:   const collectedSources: { title: string; url: string }[] = []
11870:   let generatedHsp: HspResult | undefined
11871:   let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
11872:   const latestUserMessage = getLatestUserMessage(opts.messages)
11873:   let finalText = ''
11874: 
11875:   const endpoint =
11876:     opts.provider === 'local' && opts.localBaseUrl
11877:       ? `${opts.localBaseUrl.replace(/\/+$/, '')}/chat/completions`
11878:       : 'https://api.openai.com/v1/chat/completions'
11879: 
11880:   const maxTurns = opts.provider === 'local' ? 16 : 12
11881:   let localWebSearchCalls = 0
11882:   let localDiscoveryTurns = 0
11883:   let localBlockedDiscoveryTurns = 0
11884:   let localDiscoveryCalls = hasPreSeededFastPath ? 7 : 0
11885:   const seenLocalDiscoveryKeys = new Set<string>()
11886:   let localParamTurns = preSeededPromptModelIds.length >= 16 ? 2 : 0
11887:   const seenLocalParamModelIds = new Set<string>(
11888:     preSeededPromptModelIds.map((id) => id.toLowerCase())
11889:   )
11890:   let localModifySaves = 0
11891:   let lastLocalSaveSignature = ''
11892:   let stopLocalToolLoop = false
11893:   let clarificationRequested = false
11894:   let pendingClarification: Record<string, unknown> | undefined
11895:   let endedOnEmptyAssistantTurn = false
11896:   // [hx-local-toolchoice-rescue]
11897:   // [hx-local-save-tool-lock-v5-6d]
11898:   let localTruncationRetried = false
11899:   let localIncompletePresetRetried = false
11900:   let localObjectToolChoiceSupported = true
11901:   let localPenaltiesSupported = true
11902:   let localForceSaveAfterLoop = false
11903:   let lastLocalSentTools = tools
11904:   const localLoopStartMs = Date.now()
11905:   const localMaxWallMs = Math.max(60_000, Number(process.env.HX_LOCAL_MAX_WALL_MS || 480_000))
11906: 
11907:   for (let turn = 0; turn < maxTurns; turn++) {
11908:     if (opts.provider === 'local' && turn > 0 && Date.now() - localLoopStartMs > localMaxWallMs) {
11909:       console.warn(`[chat] local wall-clock budget exceeded (${Math.round((Date.now() - localLoopStartMs) / 1000)}s > ${Math.round(localMaxWallMs / 1000)}s); stopping loop`)
11910:       break
11911:     }
11912:     const wasClarificationTurn = clarificationRequested
11913:     const targetLocalSaveToolName = activePresetDoc
11914:       ? 'modify_helix_template'
11915:       : 'generate_helix_preset'
11916:     const localSaveBudgetReached =
11917:       opts.provider === 'local' &&
11918:       !clarificationRequested &&
11919:       !generatedHsp &&
11920:       tools.some((t) => t.function.name === targetLocalSaveToolName) &&
11921:       ((localDiscoveryCalls >= 7 && (localParamTurns >= 2 || localBlockedDiscoveryTurns >= 1)) ||
11922:         localParamTurns >= 2 ||
11923:         localForceSaveAfterLoop ||
11924:         (hasPreSeededFastPath && turn >= 1) ||
11925:         turn >= maxTurns - 2)
11926:     const forceLocalSaveToolChoice = localSaveBudgetReached && localObjectToolChoiceSupported
```

`[lib/server/ai-tools.ts lines 12682..12982]`
```ts
12682:     } else {
12683:       finalText =
12684:         'Unable to complete preset generation within the turn limit. Try a more specific prompt or check the selected model.'
12685:     }
12686:   }
12687: 
12688:   return {
12689:     message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
12690:     ...(generatedHsp ? { hsp: generatedHsp } : {}),
12691:     ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
12692:   }
12693: }
12694: 
12695: const RETIRED_GEMINI_MODEL_RE = /^(?:models\/)?gemini-(?:1\.|2\.[05]|3\.5)/i
12696: 
12697: export function normalizeCloudModelForProvider(provider: AiProvider, rawModel?: string): string {
12698:   const cleaned = (rawModel ?? '').trim().replace(/^models\//i, '')
12699:   if (provider === 'gemini') {
12700:     if (!cleaned || RETIRED_GEMINI_MODEL_RE.test(cleaned)) {
12701:       return 'gemini-4-hydrogen'
12702:     }
12703:     return cleaned
12704:   }
12705:   if (provider === 'anthropic') {
12706:     return cleaned || 'claude-sonnet-4-6'
12707:   }
12708:   if (provider === 'openai') {
12709:     return cleaned || 'gpt-5-mini'
12710:   }
12711:   return cleaned || 'qwen3.5'
12712: }
12713: 
12714: export function getCloudModelFallbackChain(provider: AiProvider, primaryModel: string): string[] {
12715:   const normPrimary = normalizeCloudModelForProvider(provider, primaryModel)
12716:   const defaults: Record<AiProvider, string[]> = {
12717:     gemini: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview'],
12718:     openai: ['gpt-5-mini', 'gpt-4.1-mini', 'gpt-4.1'],
12719:     anthropic: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
12720:     local: [],
12721:   }
12722:   const seen = new Set<string>()
12723:   const out: string[] = []
12724:   for (const cand of [normPrimary, ...defaults[provider]]) {
12725:     const m = normalizeCloudModelForProvider(provider, cand)
12726:     if (m && !seen.has(m)) {
12727:       seen.add(m)
12728:       out.push(m)
12729:     }
12730:   }
12731:   return out
12732: }
12733: 
12734: export interface CloudErrorClassification {
12735:   shouldRetrySameModel: boolean
12736:   shouldFallbackModel: boolean
12737:   shouldFallbackProvider: boolean
12738:   statusCode?: number
12739:   reason: string
12740: }
12741: 
12742: export function classifyCloudFallbackError(err: unknown): CloudErrorClassification {
12743:   const errObj = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>
12744:   const msg = err instanceof Error ? err.message : String(err ?? '')
12745:   let statusCode: number | undefined =
12746:     typeof errObj.status === 'number'
12747:       ? errObj.status
12748:       : typeof errObj.statusCode === 'number'
12749:         ? errObj.statusCode
12750:         : undefined
12751:   if (statusCode === undefined) {
12752:     const codeMatch =
12753:       /"code"\s*:\s*(4\d\d|5\d\d)\b/.exec(msg) ??
12754:       /\bAPI error \((4\d\d|5\d\d)\)/i.exec(msg) ??
12755:       /\bstatus(?:Code)?[:=\s]+(4\d\d|5\d\d)\b/i.exec(msg)
12756:     if (codeMatch) statusCode = Number(codeMatch[1])
12757:   }
12758: 
12759:   const isRateOrQuotaText =
12760:     /resource_exhausted|rate[\s_-]*limit|too many requests|quota|overloaded|high demand|capacity|busy|temporarily unavailable|overloaded_error/i.test(
12761:       msg
12762:     )
12763:   const isAuthError =
12764:     statusCode === 401 ||
12765:     (statusCode === 403 && !isRateOrQuotaText) ||
12766:     /api_key_invalid|invalid[\s_-]*(?:x-)?api[\s_-]*key|incorrect api key|authentication_error|api key not valid|unauthorized/i.test(
12767:       msg
12768:     )
12769:   if (isAuthError) {
12770:     return {
12771:       shouldRetrySameModel: false,
12772:       shouldFallbackModel: false,
12773:       shouldFallbackProvider: true,
12774:       statusCode,
12775:       reason: 'auth_error',
12776:     }
12777:   }
12778: 
12779:   const isModelUnavailable =
12780:     statusCode === 404 ||
12781:     /not_found|no longer available|model_not_found|does not exist|unsupported model|is not found for api version/i.test(
12782:       msg
12783:     )
12784:   if (isModelUnavailable) {
12785:     return {
12786:       shouldRetrySameModel: false,
12787:       shouldFallbackModel: true,
12788:       shouldFallbackProvider: true,
12789:       statusCode: statusCode ?? 404,
12790:       reason: 'model_unavailable',
12791:     }
12792:   }
12793: 
12794:   const isHardQuota =
12795:     /exceeded your current quota|insufficient_quota|billing_hard_limit|generaterequestsperday|perday|daily limit/i.test(
12796:       msg
12797:     )
12798:   if (isHardQuota) {
12799:     return {
12800:       shouldRetrySameModel: false,
12801:       shouldFallbackModel: true,
12802:       shouldFallbackProvider: true,
12803:       statusCode: statusCode ?? 429,
12804:       reason: 'quota_exhausted',
12805:     }
12806:   }
12807: 
12808:   const isBusyOrTransient =
12809:     (statusCode !== undefined && [408, 429, 500, 502, 503, 504, 529].includes(statusCode)) ||
12810:     isRateOrQuotaText ||
12811:     /unavailable|internal error|bad gateway|gateway timeout|fetch failed|etimedout|econnreset/i.test(
12812:       msg
12813:     )
12814:   if (isBusyOrTransient) {
12815:     return {
12816:       shouldRetrySameModel: true,
12817:       shouldFallbackModel: true,
12818:       shouldFallbackProvider: true,
12819:       statusCode,
12820:       reason: 'provider_busy',
12821:     }
12822:   }
12823: 
12824:   return {
12825:     shouldRetrySameModel: false,
12826:     shouldFallbackModel: false,
12827:     shouldFallbackProvider: false,
12828:     statusCode,
12829:     reason: 'non_retriable',
12830:   }
12831: }
12832: 
12833: async function dispatchSingleProviderChat(opts: RunChatOptions): Promise<RunChatResult> {
12834:   if (opts.provider === 'anthropic') return runAnthropicChat(opts)
12835:   if (opts.provider === 'openai' || opts.provider === 'local') return runOpenAIChat(opts)
12836:   return runGeminiChat(opts)
12837: }
12838: 
12839: export async function executeCloudChatWithFallback(
12840:   opts: RunChatOptions,
12841:   runnerOverride?: (attemptOpts: RunChatOptions) => Promise<RunChatResult>
12842: ): Promise<RunChatResult> {
12843:   const runner = runnerOverride ?? dispatchSingleProviderChat
12844:   const primaryModel = normalizeCloudModelForProvider(opts.provider, opts.model)
12845:   const normalizedBaseOpts: RunChatOptions = { ...opts, model: primaryModel }
12846: 
12847:   if (opts.provider === 'local' || opts.enableCloudFallback === false) {
12848:     const directRes = await runner(normalizedBaseOpts)
12849:     return {
12850:       ...directRes,
12851:       activeProvider: opts.provider,
12852:       activeModel: primaryModel,
12853:       fallbackUsed: false,
12854:     }
12855:   }
12856: 
12857:   const candidates: CloudFallbackTarget[] = []
12858:   const seenKey = new Set<string>()
12859:   const pushCandidate = (t: CloudFallbackTarget) => {
12860:     if (t.provider !== 'local' && !t.apiKey?.trim()) return
12861:     const normM =
12862:       t.provider === 'local'
12863:         ? t.model.trim() || 'qwen3.5'
12864:         : normalizeCloudModelForProvider(t.provider, t.model)
12865:     const key = `${t.provider}::${normM}`
12866:     if (!seenKey.has(key)) {
12867:       seenKey.add(key)
12868:       candidates.push({ ...t, model: normM })
12869:     }
12870:   }
12871: 
12872:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel)) {
12873:     pushCandidate({ provider: opts.provider, model: m, apiKey: opts.apiKey })
12874:   }
12875:   for (const sec of opts.secondaryTargets ?? []) {
12876:     if (sec.provider === 'local') {
12877:       pushCandidate({
12878:         provider: 'local',
12879:         model: sec.model,
12880:         apiKey: sec.apiKey || 'local-llm',
12881:         localBaseUrl: sec.localBaseUrl,
12882:       })
12883:     } else {
12884:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
12885:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
12886:       }
12887:     }
12888:   }
12889: 
12890:   const fallbackEvents: CloudFallbackEvent[] = []
12891:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
12892:   let idx = 0
12893:   let lastError: unknown
12894: 
12895:   while (idx < candidates.length) {
12896:     const cand = candidates[idx]
12897:     const attemptOpts: RunChatOptions = {
12898:       ...normalizedBaseOpts,
12899:       provider: cand.provider,
12900:       model: cand.model,
12901:       apiKey: cand.apiKey,
12902:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
12903:     }
12904: 
12905:     let retriedSame = false
12906:     while (true) {
12907:       try {
12908:         const res = await runner(attemptOpts)
12909:         return {
12910:           ...res,
12911:           activeProvider: cand.provider,
12912:           activeModel: cand.model,
12913:           fallbackUsed: fallbackEvents.length > 0,
12914:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
12915:         }
12916:       } catch (err) {
12917:         lastError = err
12918:         const cls = classifyCloudFallbackError(err)
12919:         if (cls.shouldRetrySameModel && !retriedSame) {
12920:           retriedSame = true
12921:           console.log(
12922:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
12923:           )
12924:           if (retryDelay > 0) {
12925:             await new Promise((r) => setTimeout(r, retryDelay))
12926:           }
12927:           opts.onFallbackAttemptReset?.()
12928:           continue
12929:         }
12930: 
12931:         let nextIdx = -1
12932:         if (cls.shouldFallbackModel) {
12933:           if (idx + 1 < candidates.length) nextIdx = idx + 1
12934:         } else if (cls.shouldFallbackProvider) {
12935:           for (let j = idx + 1; j < candidates.length; j++) {
12936:             if (candidates[j].provider !== cand.provider) {
12937:               nextIdx = j
12938:               break
12939:             }
12940:           }
12941:         }
12942: 
12943:         if (nextIdx < 0) {
12944:           throw err
12945:         }
12946: 
12947:         const nextCand = candidates[nextIdx]
12948:         const ev: CloudFallbackEvent = {
12949:           fromProvider: cand.provider,
12950:           fromModel: cand.model,
12951:           toProvider: nextCand.provider,
12952:           toModel: nextCand.model,
12953:           reason: cls.reason,
12954:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
12955:         }
12956:         fallbackEvents.push(ev)
12957:         console.log(
12958:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
12959:         )
12960:         opts.onFallbackAttemptReset?.()
12961:         idx = nextIdx
12962:         break
12963:       }
12964:     }
12965:   }
12966: 
12967:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
12968: }
12969: 
12970: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
12971:   const res = await executeCloudChatWithFallback(opts)
12972: 
12973:   if (res.hsp?.summary) {
12974:     const latestUserText = stripPresetContext(
12975:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
12976:     )
12977:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
12978:       isFreshGenerate: !opts.currentPresetDocument,
12979:     })
12980:   }
12981:   return res
12982: }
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

### `scripts/verify-helix-e2e.ts` Slices (total 8140 lines)

`[scripts/verify-helix-e2e.ts lines 1..40]`
```ts
    1: import { execFileSync } from 'child_process'
    2: // [hx-acoustic-sim-v5-6a]
    3: import {
    4:   detectAcousticGuitarIntent,
    5:   enforceAcousticSimOnPresetDocument,
    6:   enforceAcousticSimOnSpec,
    7: } from '../lib/server/acoustic-sim-guard'
    8: 
    9: // [hx-gp-osc-v5-5]
   10: import { allocateHspControllers } from '../lib/server/gp-controller-allocator'
   11: import { buildGigPerformerRackspaceXml, buildZipArchiveBuffer, resolveHelixVst3ParamIndex } from '../lib/server/gp-rackspace-builder'
   12: 
   13: import fs from 'fs'
   14: import os from 'os'
   15: import path from 'path'
   16: import dgram from 'dgram'
   17: import { decodeHspString } from '../lib/server/hsp-decoder'
   18: // [hx-gp-osc-e2e-v5]
   19: import { compileGpOscPackets, encodeOscMessage, isAllowedGpOscHost, sendOscBuffersUdp } from '../lib/server/gp-osc'
   20: // [hx-gp-osc-e2e-v5-2]
   21: import { buildGpOscBindingProfileJson, buildSuggestedGpBindingsFromSummary, extractGpBindingsFromHspString, GP_OSC_MAX_BINDINGS, parseGpOscBindingProfileJson } from '../lib/gp-osc-types'
   22: import { summarizeToolOutputForLog, writeGpSyncDebugLog, writeReplayDebugLog } from '../lib/server/debug-logger'
   23: // [hx-gp-osc-e2e-v5-1]
   24: import { encodeHspPreset } from '../lib/server/hsp-encoder'
   25: import { HSP_MAX_PROCESSING_BLOCKS, validateHspDocument } from '../lib/server/helix-schema'
   26: import {
   27:   areChannelSiblingModels,
   28:   detectPresetInstrumentRole,
   29:   isModernHighGainAmpModel,
   30:   isOverdriveTightenerPedal,
   31:   isUnsupportedHardwareLoopOrLooperModel,
   32:   userExplicitlyRequestsDelayOscillation,
   33:   getCatalogStats,
   34:   isBassAmpModel,
   35:   isBassCabModel,
   36:   isFreeRunningOscillatorModel,
   37:   isInternalNonSelectableModel,
   38:   isStrippedAmpPreampModel,
   39:   resolveFullAmpHeadForPreamp,
   40:   getCountsByVersion,
```

`[scripts/verify-helix-e2e.ts lines 5139..5219]`
```ts
 5139:   const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
 5140:   const qltCab = qltF0.find((b) => b.type === 'cab')
 5141:   const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5142:   const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5143:   assert(
 5144:     queenLiveTraceRes.ok === true &&
 5145:       qltInputs.length === 1 &&
 5146:       Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
 5147:       qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
 5148:       qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
 5149:       qltCab!.position > qltJoin!.position &&
 5150:       qltChorus!.position > qltCab!.position &&
 5151:       qltDelay!.position > qltCab!.position,
 5152:     `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
 5153:   )
 5154:   console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')
 5155: 
 5156:   // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
 5157:   const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
 5158:     {
 5159:       name: 'Stereo 1-into-2 Dual Rig',
 5160:       flows: [
 5161:         {
 5162:           outputModelId: 'C63_OutputHost',
 5163:           path1OutputModelId: 'C63_OutputHost',
 5164:           blocks: [
 5165:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
 5166:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5167:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5168:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5169:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5170:             { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
 5171:           ],
 5172:         },
 5173:       ],
 5174:     },
 5175:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5176:   )
 5177:   const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
 5178:     {
 5179:       name: 'Broken 1-into-2 With Join',
 5180:       flows: [
 5181:         {
 5182:           blocks: [
 5183:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5184:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5185:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5186:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5187:           ],
 5188:         },
 5189:       ],
 5190:     },
 5191:     'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
 5192:   )
 5193:   const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
 5194:     {
 5195:       name: 'Broken 1-into-2 Empty Path B',
 5196:       flows: [
 5197:         {
 5198:           blocks: [
 5199:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5200:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5201:           ],
 5202:         },
 5203:       ],
 5204:     },
 5205:     'Build an unmerged split 1-into-2 rig with separate outputs'
 5206:   )
 5207:   const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
 5208:     {
 5209:       name: 'Dual Sequential Split Loops',
 5210:       flows: [
 5211:         {
 5212:           blocks: [
 5213:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5214:             { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
 5215:             { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
 5216:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5217:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5218:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5219:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5297..5440]`
```ts
 5297:       ],
 5298:     },
 5299:     'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
 5300:   )
 5301:   assert(
 5302:     validOneIntoTwoErr === undefined &&
 5303:       Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
 5304:       Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
 5305:       validMultiLoopErr === undefined &&
 5306:       Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
 5307:       Boolean(badNestedSplitsErr?.includes('nested Split')) &&
 5308:       Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
 5309:       singleLoopNoFalsePosErr === undefined,
 5310:     `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
 5311:   )
 5312:   console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')
 5313: 
 5314:   // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
 5315:   let case3LiveHsp: HspResult | undefined
 5316:   const case3LiveRawFlows =
 5317:     '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
 5318:   const case3LiveRes = applyGenerateHelixPreset(
 5319:     {
 5320:       name: 'Comfortably Numb — W/D/W Solo',
 5321:       tempo: 63,
 5322:       topology: 'wdw',
 5323:       flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
 5324:     },
 5325:     {
 5326:       lockStructure: false,
 5327:       targetVersion: '1.3.3.1',
 5328:       provider: 'local',
 5329:       inspectedModelIds: [
 5330:         'Agoura_AmpWhoWatt103',
 5331:         'HD2_CabMicIr_4x12WhoWatt100WithPan',
 5332:         'HX2_CompressorLAStudioCompMono',
 5333:         'HD2_DistRamsHeadStereo',
 5334:         'HD2_DelayCrissCrossStereo',
 5335:         'VIC_ReverbDynAmbienceStereo',
 5336:       ],
 5337:       latestUserMessage:
 5338:         'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
 5339:     },
 5340:     (hsp) => {
 5341:       case3LiveHsp = hsp
 5342:     }
 5343:   )
 5344:   const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
 5345:   const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
 5346:     Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
 5347:   )
 5348:   const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
 5349:   const c3HasBridge = c3AllBlocks.some(
 5350:     (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
 5351:   )
 5352:   const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
 5353:   const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
 5354:   const c3F1Wet = c3F1Blocks.filter(
 5355:     (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
 5356:   )
 5357:   const c3AllMix1 =
 5358:     c3F1Wet.length === 2 &&
 5359:     c3F1Wet.every((b) =>
 5360:       (b.slot ?? []).every((s) => {
 5361:         const mv = s.params?.Mix
 5362:         const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
 5363:         return num === 1
 5364:       })
 5365:     )
 5366:   assert(
 5367:     case3LiveRes.ok === true &&
 5368:       c3Flows.length === 2 &&
 5369:       c3HostOuts.length === 3 &&
 5370:       c3HasBridge &&
 5371:       !c3F1HasJoin &&
 5372:       c3AllMix1,
 5373:     `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
 5374:   )
 5375:   console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')
 5376: 
 5377:   // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
 5378:   let detOneIntoTwoHsp: HspResult | undefined
 5379:   const detOneIntoTwoPrompt =
 5380:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5381:   const detOneIntoTwoRes = applyGenerateHelixPreset(
 5382:     {
 5383:       name: 'Deterministic 1-into-2 Rig',
 5384:       tempo: 110,
 5385:       flows: [
 5386:         {
 5387:           path1InputModelId: 'C63_InputHost',
 5388:           outputModelId: 'P35_OutputNone',
 5389:           blocks: [
 5390:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
 5391:             { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
 5392:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
 5393:             { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
 5394:           ],
 5395:         },
 5396:       ],
 5397:     },
 5398:     {
 5399:       lockStructure: false,
 5400:       targetVersion: '1.3.3.1',
 5401:       provider: 'local',
 5402:       inspectedModelIds: [
 5403:         'HX2_CompressorDeluxeCompMono',
 5404:         'HD2_AmpEssexA30',
 5405:         'HD2_CabMicIr_2x12BlueBellWithPan',
 5406:         'HD2_AmpUSDoubleNrm',
 5407:         'HD2_CabMicIr_2x12DoubleC12NWithPan',
 5408:       ],
 5409:       latestUserMessage: detOneIntoTwoPrompt,
 5410:     },
 5411:     (hsp) => {
 5412:       detOneIntoTwoHsp = hsp
 5413:     }
 5414:   )
 5415:   const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
 5416:   const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
 5417:   const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
 5418:   const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
 5419:   const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
 5420:   const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
 5421:   assert(
 5422:     detOneIntoTwoRes.ok === true &&
 5423:       d12Outs.length === 2 &&
 5424:       d12Joins.length === 0 &&
 5425:       d12Splits.length === 1 &&
 5426:       Boolean(d12P0Amp && d12P1Amp),
 5427:     `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
 5428:   )
 5429: 
 5430:   let detTwoLoopHsp: HspResult | undefined
 5431:   const detTwoLoopPrompt =
 5432:     'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
 5433:   const detTwoLoopSpec: Record<string, unknown> = {
 5434:     name: 'Deterministic Dual-Loop Rig',
 5435:     tempo: 120,
 5436:     flows: [
 5437:       {
 5438:         blocks: [
 5439:           { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
 5440:           { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5551..5631]`
```ts
 5551:     async (attempt) => {
 5552:       authAttempts.push(`${attempt.provider}:${attempt.model}`)
 5553:       if (attempt.provider === 'gemini') {
 5554:         throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
 5555:       }
 5556:       return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
 5557:     }
 5558:   )
 5559:   assert(
 5560:     crossProvRes.activeProvider === 'openai' &&
 5561:       crossProvRes.activeModel === 'gpt-5-mini' &&
 5562:       authAttempts.length === 2 &&
 5563:       classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
 5564:     `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
 5565:   )
 5566:   console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')
 5567: 
 5568:   // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
 5569:   let case5BraceHsp: HspResult | undefined
 5570:   const case5CorruptFlows =
 5571:     '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
 5572:   const case5BraceRes = applyGenerateHelixPreset(
 5573:     {
 5574:       name: 'Like a Stone — Ambient Lead',
 5575:       tempo: 108,
 5576:       topology: 'wdw',
 5577:       flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
 5578:     },
 5579:     {
 5580:       lockStructure: false,
 5581:       targetVersion: '1.3.3.1',
 5582:       provider: 'local',
 5583:       latestUserMessage:
 5584:         'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
 5585:     },
 5586:     (hsp) => {
 5587:       case5BraceHsp = hsp
 5588:     }
 5589:   )
 5590:   const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
 5591:   const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
 5592:   const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
 5593:   const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
 5594:   const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
 5595:   assert(
 5596:     case5BraceRes.ok === true &&
 5597:       c5Flows.length === 2 &&
 5598:       Boolean(c5DualCab) &&
 5599:       c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
 5600:       Math.abs(c5DelayNum - 0.018) < 0.002,
 5601:     `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
 5602:   )
 5603:   console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')
 5604: 
 5605:   // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
 5606:   const {
 5607:     CAB_AUTO_DELAY_SENTINEL,
 5608:     isLegacyPre350CabModelId,
 5609:     resolveLegacyPre350CabModel,
 5610:   } = await import('../lib/server/helix-catalog')
 5611: 
 5612:   // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
 5613:   //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
 5614:   const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
 5615:   const expectedBritAutoDelay =
 5616:     typeof britV30DelayMin === 'number' && britV30DelayMin < 0
 5617:       ? britV30DelayMin
 5618:       : CAB_AUTO_DELAY_SENTINEL
 5619: 
 5620:   const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
 5621:     Delay: 'Auto',
 5622:     Distance: '2.38"',
 5623:     MicAngle: '45 deg',
 5624:     Level: -2.5,
 5625:   })
 5626:   const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
 5627:     Phase: 'Inverted',
 5628:     Delay: 'Auto',
 5629:   })
 5630:   assert(
 5631:     cabArchParams.Delay === expectedBritAutoDelay &&
```

`[scripts/verify-helix-e2e.ts lines 7980..8140]`
```ts
 7980:                   role: 'assistant',
 7981:                   content: null,
 7982:                   tool_calls: [{
 7983:                     id: 'm3',
 7984:                     type: 'function',
 7985:                     function: {
 7986:                       name: 'modify_helix_template',
 7987:                       arguments: JSON.stringify({
 7988:                         name: 'Template Lock Test',
 7989:                         tempo: 120,
 7990:                         updates: [{ flowIndex: 0, blockKey: 'b08', params: { Drive: 0.6 } }],
 7991:                       }),
 7992:                     },
 7993:                   }],
 7994:                 },
 7995:               }],
 7996:             }),
 7997:             { status: 200, headers: { 'Content-Type': 'application/json' } }
 7998:           )
 7999:         }
 8000:         return new Response(
 8001:           JSON.stringify({ choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Updated Template Lock Test.' } }] }),
 8002:           { status: 200, headers: { 'Content-Type': 'application/json' } }
 8003:         )
 8004:       }) as typeof fetch
 8005: 
 8006:       const modRes = await runChat({
 8007:         provider: 'local',
 8008:         model: 'qwen3.5-9b-mlx',
 8009:         apiKey: 'local-llm',
 8010:         localBaseUrl: 'http://127.0.0.1:1234/v1',
 8011:         targetVersion: '1.3.3.1',
 8012:         lockStructure: true,
 8013:         currentPresetDocument: tplDec.document,
 8014:         webSearchMode: 'off',
 8015:         systemInstruction: 'Test system prompt',
 8016:         messages: [{ role: 'user', content: 'Give this preset slightly more amp drive' }],
 8017:       })
 8018:       const modRetryTools = ((modBodies[3]?.tools as Array<{ function?: { name?: string } }>) ?? []).map((t) => t.function?.name)
 8019:       assert(
 8020:         Boolean(modRes.hsp) &&
 8021:           modRetryTools.length === 1 &&
 8022:           modRetryTools[0] === 'modify_helix_template',
 8023:         `V5.6d modify save-tool lock failed: modRetryTools=${JSON.stringify(modRetryTools)}`
 8024:       )
 8025:       console.log('[PASS] Local Save-Tool Physical Lock V5.6d: LM Studio 400 fallback restricts tools[] to generate_helix_preset / modify_helix_template')
 8026:     } finally {
 8027:       globalThis.fetch = origFetchV56d
 8028:     }
 8029:   }
 8030: 
 8031:   // [hx-local-anti-loop-v5-6e]
 8032:   {
 8033:     // 1. Unit check repetition detector (catches Run-2 verbatim loop; ignores normal summary)
 8034:     const repeatedLoopSample = Array.from(
 8035:       { length: 6 },
 8036:       () => "*   Let's try: Path 1A = HD2_DistScream808Mono -> Agoura_AmpBrit2203MV.\n*   Wait, this is not right. The cab should be after the amp on the same path or in parallel."
 8037:     ).join('\n')
 8038:     assert(hasLocalRepetitionLoop(repeatedLoopSample) === true, 'V5.6e failed to detect repeated routing loop')
 8039:     assert(
 8040:       hasLocalRepetitionLoop('### Slash Intro Tone\n1. Amp: Agoura_AmpBrit2203MV\n2. Cab: 4x12BritV30\n3. Delay: VintageDigitalStereoV2 (318 ms, Feedback 0.30)') === false,
 8041:       'V5.6e falsely flagged clean summary as repetition loop'
 8042:     )
 8043: 
 8044:     // 2. End-to-end loop rescue: local payload sends presence/frequency penalty, catches looped prose,
 8045:     // locks save tool after 400 named tool_choice rejection, and saves preset cleanly
 8046:     const origFetchV56e = globalThis.fetch
 8047:     try {
 8048:       const loopBodies: Array<Record<string, unknown>> = []
 8049:       let loopCall = 0
 8050:       globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
 8051:         const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
 8052:         loopBodies.push(body)
 8053:         loopCall++
 8054:         if (loopCall === 1) {
 8055:           return new Response(
 8056:             JSON.stringify({
 8057:               choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: repeatedLoopSample, tool_calls: [] } }],
 8058:             }),
 8059:             { status: 200, headers: { 'Content-Type': 'application/json' } }
 8060:           )
 8061:         }
 8062:         if (loopCall === 2 && body.tool_choice) {
 8063:           return new Response(
 8064:             JSON.stringify({ error: { message: "Invalid tool_choice: expected string 'auto' or 'none'" } }),
 8065:             { status: 400, headers: { 'Content-Type': 'application/json' } }
 8066:           )
 8067:         }
 8068:         if (loopCall === 3) {
 8069:           return new Response(
 8070:             JSON.stringify({
 8071:               choices: [{
 8072:                 finish_reason: 'tool_calls',
 8073:                 message: {
 8074:                   role: 'assistant',
 8075:                   content: null,
 8076:                   tool_calls: [{
 8077:                     id: 'c_loop_save',
 8078:                     type: 'function',
 8079:                     function: {
 8080:                       name: 'generate_helix_preset',
 8081:                       arguments: JSON.stringify({
 8082:                         name: 'Welcome to the Jungle Intro Delay',
 8083:                         tempo: 123,
 8084:                         flows: [{
 8085:                           blocks: [
 8086:                             { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true },
 8087:                             { modelId: 'Agoura_AmpBrit2203MV', type: 'amp', enabled: true },
 8088:                             { modelId: 'HD2_CabMicIr_4x12BritV30WithPan', type: 'cab', enabled: true },
 8089:                             { modelId: 'HD2_DelayVintageDigitalStereoV2', type: 'fx', enabled: true, params: { Time: 0.318, Feedback: 0.3, Mix: 0.35 } },
 8090:                           ],
 8091:                         }],
 8092:                       }),
 8093:                     },
 8094:                   }],
 8095:                 },
 8096:               }],
 8097:             }),
 8098:             { status: 200, headers: { 'Content-Type': 'application/json' } }
 8099:           )
 8100:         }
 8101:         return new Response(
 8102:           JSON.stringify({ choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Saved Welcome to the Jungle Intro Delay.' } }] }),
 8103:           { status: 200, headers: { 'Content-Type': 'application/json' } }
 8104:         )
 8105:       }) as typeof fetch
 8106: 
 8107:       const rescued = await runChat({
 8108:         provider: 'local',
 8109:         model: 'qwen3.5-9b-mlx',
 8110:         apiKey: 'local-llm',
 8111:         localBaseUrl: 'http://127.0.0.1:1234/v1',
 8112:         targetVersion: '1.3.3.1',
 8113:         lockStructure: false,
 8114:         webSearchMode: 'off',
 8115:         systemInstruction: 'Test system prompt',
 8116:         messages: [{ role: 'user', content: 'i need the intro tone in welcome to the jungle with delay repetitions' }],
 8117:       })
 8118:       const lockedRetryTools = ((loopBodies[2]?.tools as Array<{ function?: { name?: string } }>) ?? []).map((t) => t.function?.name)
 8119:       assert(
 8120:         Boolean(rescued.hsp) &&
 8121:           loopBodies[0]?.presence_penalty === 0.4 &&
 8122:           loopBodies[0]?.frequency_penalty === 0.15 &&
 8123:           loopBodies[0]?.max_tokens === 2560 &&
 8124:           lockedRetryTools.length === 1 &&
 8125:           lockedRetryTools[0] === 'generate_helix_preset' &&
 8126:           loopBodies[3]?.presence_penalty === 0.35 &&
 8127:           !rescued.message.includes('Wait, this is not right'),
 8128:         `V5.6e anti-loop rescue failed: b0=${JSON.stringify({ pp: loopBodies[0]?.presence_penalty, fp: loopBodies[0]?.frequency_penalty, mt: loopBodies[0]?.max_tokens })} lockedTools=${JSON.stringify(lockedRetryTools)}`
 8129:       )
 8130:       console.log('[PASS] Local Anti-Repetition & Loop Rescue V5.6e: presence/frequency penalties, 2560 non-dense cap, & loop-to-save rescue verified')
 8131:     } finally {
 8132:       globalThis.fetch = origFetchV56e
 8133:     }
 8134:   }
 8135: }
 8136: 
 8137: main().catch((err) => {
 8138:   console.error(err)
 8139:   process.exit(1)
 8140: })
```

