# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.59, mode=sliced)

## Automated Blocks Readiness & Preset Build Confidence

- **Catalog Parameter Verification:** `758/764` verified models (99.2%)
- **Compiler & Safety Guard Suite:** `11/11` active deterministic guards | `78` Stage 6 E2E `[PASS]` milestones | `39` Playbook recipes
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
| `local` | `serial_dual_cab` | 7 | 7/7 (100%) | 7/7 | n/a | 2.9 | 116.7s |
| `local` | `split_xover` | 2 | 1/2 (50%) | 1/2 | n/a | 1.0 | 227.2s |
| `local` | `wdw_3bus` | 2 | 2/2 (100%) | 2/2 | n/a | 1.5 | 113.5s |

## Git Status, Commits, Version & Redacted Env
```

-- git log -n 8 --oneline --
59e70a4 sync
e47a8eb sync
bfd037e sync
b6a4af3 sync
20f0eae sync
6444bbc sync
8926f46 sync
e237b42 sync

-- VERSION.txt --
1.9.59

-- .env.local (VALUES REDACTED) --
GOOGLE_GENERATIVE_AI_API_KEY=<SET>
TAVILY_API_KEY=<SET>
DATABASE_URL=<SET>
```

## Project Tree & File Sizes
```
  app/UpdateBanner.tsx                                           2198 bytes
  app/api/catalog-meta/route.ts                                   764 bytes
  app/api/chat/route.ts                                         29739 bytes
  app/api/convert/route.ts                                       2555 bytes
  app/api/decode/route.ts                                        2461 bytes
  app/api/gp-export-rackspace/route.ts                           3262 bytes
  app/api/gp-status/route.ts                                     8684 bytes
  app/api/gp-sync/route.ts                                       8147 bytes
  app/api/local-models/route.ts                                  2817 bytes
  app/components/GpConnectionLed.tsx                             7151 bytes
  app/components/GpOscDrawer.tsx                                20172 bytes
  app/components/HspImportControl.tsx                            3555 bytes
  app/components/SettingsModal.tsx                              16676 bytes
  app/components/SignalChainCard.tsx                            47324 bytes
  app/globals.css                                               11191 bytes
  app/layout.tsx                                                 1047 bytes
  app/page.tsx                                                  42396 bytes
  lib/api.ts                                                     6379 bytes
  lib/data/hx-param-knowledge.json                              25770 bytes
  lib/gp-osc-types.ts                                           18001 bytes
  lib/preset-topology.ts                                        17618 bytes
  lib/server/acoustic-sim-guard.ts                              20924 bytes
  lib/server/ai-tools.ts                                       627708 bytes
  lib/server/data/03_binary_blocks_filtered.txt                 29008 bytes
  lib/server/data/04_binary_registry_slice.txt                  23776 bytes
  lib/server/data/stadium-catalog.json                        1599815 bytes
  lib/server/data/stadium-param-semantics.json                1207598 bytes
  lib/server/debug-logger.ts                                    10665 bytes
  lib/server/gp-controller-allocator.ts                         12819 bytes
  lib/server/gp-osc.ts                                          12217 bytes
  lib/server/gp-rackspace-builder.ts                            17917 bytes
  lib/server/helix-catalog.ts                                  148032 bytes
  lib/server/helix-schema.ts                                    11955 bytes
  lib/server/hsp-decoder.ts                                      4403 bytes
  lib/server/hsp-encoder.ts                                     75792 bytes
  lib/server/oem-amp-guards.ts                                  23810 bytes
  lib/server/sonic-linter.ts                                    40848 bytes
  lib/server/tavily.ts                                           6643 bytes
  lib/sonic-lint-types.ts                                         592 bytes
  lib/storage.ts                                                11206 bytes
  lib/types.ts                                                   1865 bytes
  scripts/audit-amp-coverage.sh                                  2095 bytes
  scripts/audit-amp-coverage.ts                                 23454 bytes
  scripts/audit-fx-coverage.sh                                   2017 bytes
  scripts/audit-fx-coverage.ts                                  23279 bytes
  scripts/bump_version.py                                       17169 bytes
  scripts/dev-with-logs.mjs                                     10955 bytes
  scripts/doctor.mjs                                             9736 bytes
  scripts/ensure-deps.mjs                                        3351 bytes
  scripts/replay-chat-log.ts                                    11625 bytes
  scripts/research-missing-params.mjs                           20564 bytes
  scripts/research-missing-params.sh                             2581 bytes
  scripts/run-rock-suite.mjs                                    17804 bytes
  scripts/run_lmstudio_qwen.sh                                  14795 bytes
  scripts/sync-stadium-catalog.mjs                              13081 bytes
  scripts/verify-helix-e2e.ts                                  468298 bytes
  docs/000_Like a Stone.hsp                                     62083 bytes
  docs/README.md                                                 3250 bytes
  docs/helix_native_preset_configuration_000_like_a_stone.md    10072 bytes
  docs/jinha_template_for_LM_studio                              7856 bytes
  docs/physics_layer_override_user_prompts.md                    3867 bytes
  docs/preset_effect_couplings_and_recipes.md                  109505 bytes
  docs/test-presets/01_Agoura_Rock_SinglePath.hsp               12548 bytes
  docs/test-presets/02_DualCab_Ambient_Stereo.hsp               13370 bytes
  docs/test-presets/03_Parallel_Split_Rig.hsp                   12891 bytes
```

## Core Route, Storage, Settings, Logger & Suite Runner
### `app/api/chat/route.ts` (29739 bytes)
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
   27: import { lintDecodedPresetSummary } from '@/lib/server/sonic-linter'
   28: import {
   29:   summarizeToolOutputForLog,
   30:   writeChatDebugLog,
   31:   type RecordedToolCall,
   32: } from '@/lib/server/debug-logger'
   33: import type { AiProvider, DecodedBlockSummary, WebSearchMode } from '@/lib/types'
   34: 
   35: export const maxDuration = 300
   36: 
   37: const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
   38: 
   39: function resolveProvider(raw?: string, hasExplicitLocalUrl?: boolean): AiProvider {
   40:   const norm = (raw ?? '').trim().toLowerCase()
   41:   if (norm === 'anthropic' || norm === 'openai' || norm === 'gemini' || norm === 'local') {
   42:     return norm
   43:   }
   44:   if (hasExplicitLocalUrl) {
   45:     return 'local'
   46:   }
   47:   return 'gemini'
   48: }
   49: 
   50: function normalizeLocalBaseUrl(raw?: string): string {
   51:   const candidate = (raw || 'http://127.0.0.1:11434/v1').trim()
   52:   const parsed = new URL(candidate)
   53:   if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
   54:     throw new Error('Local LLM URL must use http:// or https://')
   55:   }
   56:   if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
   57:     throw new Error('Local LLM URL must point to localhost, 127.0.0.1, or [::1]')
   58:   }
   59:   let base = parsed.toString().replace(/\/+$/, '')
   60:   if (!base.endsWith('/v1')) base = `${base}/v1`
   61:   return base
   62: }
   63: 
   64: function resolveApiKey(provider: AiProvider, clientKey?: string): string {
   65:   const trimmed = (clientKey ?? '').trim()
   66:   if (provider === 'local') return trimmed || 'local-llm'
   67:   if (trimmed) return trimmed
   68:   if (provider === 'gemini') {
   69:     return (
   70:       process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
   71:       process.env.GEMINI_API_KEY ||
   72:       ''
   73:     ).trim()
   74:   }
   75:   if (provider === 'anthropic') {
   76:     return (process.env.ANTHROPIC_API_KEY || '').trim()
   77:   }
   78:   return (process.env.OPENAI_API_KEY || '').trim()
   79: }
   80: 
   81: function resolveModel(provider: AiProvider, clientModel?: string): string {
   82:   const trimmed = (clientModel ?? '').trim()
   83:   if (provider === 'local') return trimmed || 'qwen3.5'
   84:   const candidate =
   85:     trimmed ||
   86:     (provider === 'gemini'
   87:       ? process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
   88:       : provider === 'anthropic'
   89:         ? process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
   90:         : process.env.OPENAI_MODEL || 'gpt-5-mini')
   91:   const normalized = normalizeCloudModelForProvider(provider, candidate)
   92:   if (candidate && normalized !== candidate.replace(/^models\//i, '')) {
   93:     console.log(`[chat] upgraded retired model "${candidate}" -> "${normalized}"`)
   94:   }
   95:   return normalized
   96: }
   97: 
   98: // [hx-final-polish-s1-route-fallback]
   99: async function resolveLiveLocalTarget(
  100:   baseUrl: string,
  101:   requestedModel: string
  102: ): Promise<{ baseUrl: string; model: string; hasLoadedModels: boolean }> {
  103:   const probeModels = async (candidateBase: string): Promise<string[] | null> => {
  104:     try {
  105:       const res = await fetch(`${candidateBase}/models`, {
  106:         method: 'GET',
  107:         signal: AbortSignal.timeout(1500),
  108:       })
  109:       if (!res.ok) return null
  110:       const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
  111:       if (!Array.isArray(data?.data)) return null
  112:       // [hx-tier1-stage1-route]
  113:       return data.data
  114:         .filter((m) => {
  115:           const id = String(m?.id ?? '').trim()
  116:           const typ = String(m?.type ?? '').toLowerCase()
  117:           return Boolean(id) && typ !== 'embedding' && !/(?:embed|nomic)/i.test(id)
  118:         })
  119:         .map((m) => String(m?.id ?? '').trim())
  120:     } catch {
  121:       return null
  122:     }
  123:   }
  124: 
  125:   let activeBase = baseUrl
  126:   let loaded = await probeModels(activeBase)
  127:   if (!loaded || loaded.length === 0) {
  128:     const candidates = [
  129:       (process.env.HX_ACTIVE_LOCAL_BASE_URL || '').trim(),
  130:       'http://127.0.0.1:1234/v1',
  131:       'http://127.0.0.1:1235/v1',
  132:       'http://127.0.0.1:11434/v1',
  133:     ].filter((u) => Boolean(u) && u !== activeBase)
  134:     for (const alt of candidates) {
  135:       const altModels = await probeModels(alt)
  136:       if (altModels && altModels.length > 0) {
  137:         activeBase = alt
  138:         loaded = altModels
  139:         break
  140:       }
  141:     }
  142:   }
  143: 
  144:   if (!loaded || loaded.length === 0) {
  145:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: false }
  146:   }
  147:   if (loaded.includes(requestedModel)) {
  148:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  149:   }
  150: 
  151:   const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')
  152:   const reqLow = requestedModel.toLowerCase()
  153:   const reqNorm = norm(requestedModel)
  154:   const matched = loaded.find((id) => {
  155:     const idLow = id.toLowerCase()
  156:     const idNorm = norm(id)
  157:     if (idLow.includes(reqLow) || idNorm.includes(reqNorm)) return true
  158:     if ((reqNorm === 'qwen3.5' || reqNorm === 'qwen35') && /qwen[\s_-]*3\.5/i.test(idLow)) {
  159:       return true
  160:     }
  161:     return false
  162:   })
  163:   if (matched) {
  164:     return { baseUrl: activeBase, model: matched, hasLoadedModels: true }
  165:   }
  166:   if (loaded.length === 1) {
  167:     return { baseUrl: activeBase, model: loaded[0], hasLoadedModels: true }
  168:   }
  169:   return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  170: }
  171: 
  172: export async function POST(request: NextRequest) {
  173:   console.log('[chat] request received')
  174: 
  175:   let body: Record<string, unknown>
  176:   try {
  177:     const parsedBody = await request.json()
  178:     if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
  179:       return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
  180:     }
  181:     body = parsedBody as Record<string, unknown>
  182:   } catch {
  183:     return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  184:   }
  185:   const {
  186:     messages,
  187:     currentPresetSummary: rawCurrentPresetSummary,
  188:     currentPresetDocument,
  189:     lockStructure,
  190:     targetVersion: rawTargetVersion,
  191:     aiConfig: rawAiConfig,
  192:   } = body as Record<string, any>
  193:   const aiConfig = {
  194:     provider: rawAiConfig?.provider ?? body.provider,
  195:     model: rawAiConfig?.model ?? body.model,
  196:     apiKey: rawAiConfig?.apiKey ?? body.apiKey,
  197:     tavilyApiKey: rawAiConfig?.tavilyApiKey ?? body.tavilyApiKey,
  198:     localBaseUrl: rawAiConfig?.localBaseUrl ?? body.localBaseUrl,
  199:     webSearchMode: rawAiConfig?.webSearchMode ?? body.webSearchMode,
  200:     searxngUrl: rawAiConfig?.searxngUrl ?? body.searxngUrl,
  201:     enableFallback: rawAiConfig?.enableFallback ?? body.enableFallback,
  202:     allowLocalFallback: rawAiConfig?.allowLocalFallback ?? body.allowLocalFallback,
  203:     fallbackTargets: rawAiConfig?.fallbackTargets ?? body.fallbackTargets,
  204:   }
  205:   const currentPresetSummary =
  206:     rawCurrentPresetSummary ??
  207:     (currentPresetDocument &&
  208:     typeof currentPresetDocument === 'object' &&
  209:     Array.isArray(currentPresetDocument.preset?.flow)
  210:       ? (() => {
  211:           const flows = (currentPresetDocument.preset.flow as Array<Record<string, Record<string, unknown>>>).map(
  212:             (fl, flowIndex) => {
  213:               const entries = Object.entries(fl ?? {})
  214:                 .filter(([, blk]) => blk && typeof blk === 'object')
  215:                 .map(([blockKey, blk]) => {
  216:                   const rawSlots = Array.isArray(blk.slot)
  217:                     ? (blk.slot as Array<Record<string, unknown>>)
  218:                     : []
  219:                   const enObj = blk['@enabled'] as Record<string, unknown> | boolean | undefined
  220:                   const blkEnabled =
  221:                     typeof enObj === 'boolean'
  222:                       ? enObj
  223:                       : enObj && typeof enObj === 'object' && typeof enObj.value === 'boolean'
  224:                         ? enObj.value
  225:                         : true
  226:                   const blkType = String(blk.type ?? 'fx')
  227:                   const rawTrails = (
  228:                     blk.harness as { params?: { Trails?: { value?: unknown } } } | undefined
  229:                   )?.params?.Trails?.value
  230:                   return {
  231:                     flowIndex,
  232:                     blockKey,
  233:                     type: blkType,
  234:                     path: (Number(blk.path ?? 0) === 1 ? 1 : 0) as 0 | 1,
  235:                     position: Number(blk.position ?? 0),
  236:                     enabled: blkEnabled,
  237:                     ...(typeof rawTrails === 'boolean' ? { trails: rawTrails } : {}),
  238:                     ...(typeof blk.endpoint === 'string' && blk.endpoint ? { endpoint: blk.endpoint } : {}),
  239:                     ...(typeof blk.branch === 'string' && blk.branch ? { branch: blk.branch } : {}),
  240:                     slots: rawSlots.map((s) => {
  241:                       const modelId = String(s?.model ?? '')
  242:                       const catalogEntry = getModel(modelId)
  243:                       const resolvedCat =
  244:                         catalogEntry?.category ??
  245:                         (blkType === 'cab' || blkType === 'ir' || isLegacyPre350CabModelId(modelId)
  246:                           ? 'cab'
  247:                           : blkType === 'amp'
  248:                             ? 'amp'
  249:                             : blkType === 'split' || blkType === 'join' || blkType === 'input' || blkType === 'output'
  250:                               ? 'routing'
  251:                               : 'unknown')
  252:                       const rawParams =
  253:                         s && typeof s.params === 'object' && s.params
  254:                           ? (s.params as Record<string, unknown>)
  255:                           : {}
  256:                       const flatParams: Record<string, number | boolean | string> = {}
  257:                       for (const [pk, pv] of Object.entries(rawParams)) {
  258:                         const v =
  259:                           pv && typeof pv === 'object' && 'value' in (pv as Record<string, unknown>)
  260:                             ? (pv as Record<string, unknown>).value
  261:                             : pv
  262:                         if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
  263:                           flatParams[pk] = v
  264:                         }
  265:                       }
  266:                       return {
  267:                         modelId,
  268:                         category: resolvedCat,
  269:                         enabled: typeof s?.['@enabled'] === 'boolean' ? Boolean(s['@enabled']) : blkEnabled,
  270:                         params: flatParams,
  271:                       }
  272:                     }),
  273:                   }
  274:                 })
  275:                 .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))
  276:               return { flowIndex, blocks: entries }
  277:             }
  278:           )
  279:           return {
  280:             name: String(currentPresetDocument.meta?.name ?? 'Attached Preset'),
  281:             tempo: Number(currentPresetDocument.preset?.params?.tempo ?? 120),
  282:             flows,
  283:             topology: analyzePresetTopology(flows as unknown as Parameters<typeof analyzePresetTopology>[0]),
  284:           }
  285:         })()
  286:       : null)
  287: 
  288:   const availableVersions = getAvailableVersions()
  289:   const defaultVersion = getDefaultVersion()
  290:   const targetVersion =
  291:     typeof rawTargetVersion === 'string' && availableVersions.includes(rawTargetVersion)
  292:       ? rawTargetVersion
  293:       : defaultVersion
  294: 
  295:   if (!Array.isArray(messages) || messages.length === 0) {
  296:     return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  297:   }
  298: 
  299:   const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = []
  300:   for (const rawMsg of messages) {
  301:     if (
  302:       !rawMsg ||
  303:       typeof rawMsg !== 'object' ||
  304:       (rawMsg.role !== 'user' && rawMsg.role !== 'assistant') ||
  305:       typeof rawMsg.content !== 'string'
  306:     ) {
  307:       return NextResponse.json(
  308:         { error: 'Each message must have role ("user"|"assistant") and string content' },
  309:         { status: 400 }
  310:       )
  311:     }
  312:     cleanMessages.push({ role: rawMsg.role, content: rawMsg.content })
  313:   }
  314: 
  315:   const provider = resolveProvider(
  316:     aiConfig?.provider,
  317:     Boolean((rawAiConfig?.localBaseUrl ?? body.localBaseUrl) && !(rawAiConfig?.apiKey ?? body.apiKey))
  318:   )
  319:   const rawUserPrompt = stripPresetContext(
  320:     [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  321:   )
  322:   setActiveAcousticAuditContext({ userText: rawUserPrompt, researchText: '' })
  323:   const acousticIntent = detectAcousticGuitarIntent(rawUserPrompt)
  324: 
  325:   if (currentPresetSummary && cleanMessages.length > 0) {
  326:     if (!currentPresetSummary.topology && Array.isArray(currentPresetSummary.flows)) {
  327:       currentPresetSummary.topology = analyzePresetTopology(currentPresetSummary.flows)
  328:     }
  329:     const lastIdx = cleanMessages.length - 1
  330:     if (cleanMessages[lastIdx].role === 'user') {
  331:       const resolvedClarification = resolveClarificationFollowUp(
  332:         cleanMessages,
  333:         currentPresetSummary
  334:       )
  335:       const recentUserText = cleanMessages
  336:         .filter((m) => m.role === 'user')
  337:         .slice(-2)
  338:         .map((m) => stripPresetContext(m.content))
  339:         .join('\n')
  340:       const wantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserText)
  341: 
  342:       const lockNote = lockStructure
  343:         ? '\n[lockStructure=true: Use modify_helix_template ONLY (no model field; OMIT slotIndex except 0 or 1 on dual-cab blocks). You may call search_rig_tone AT MOST ONCE (combine rig+tuning+BPM) and get_helix_model_params ONCE for <=4 models (never re-fetch models already inspected). Keep structure, models, input/output, split/join bypass, and stereo pan/balance intact; update processing @enabled states, parameters (including non-structural split/join RouteTo/Frequency/Threshold/A Level/B Level when needed), and name/tempo (pass song BPM). Note: VIC_DelayPolySustain is freeze/sustain, NOT an echo delay (use HD2_DelayCrissCrossStereo for echo). Whammy pitch uses whole-integer relative semitones (0=original pitch, -1=Eb, -2=D, +24=+2oct) with ONE of Heel/Toe anchored at 0 unless symmetric floating bar was explicitly requested. Report song tuning, never silently enable pitch unless asked, note locked-amp headroom limits honestly, and report ONLY saved finalBlocks.]'
  344:         : '\n[lockStructure=false (Unlocked Preset Edit — NOTHING IS LOCKED): Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset\'s amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. HD2_AmpGSG100), SWAP the amp block (e.g. b08) by passing "model": "<exactVerifiedModelId>" inside updates[] (omitting "model" leaves the old model unchanged!). To insert or remove Split (P35_AppDSPSplitY/AB/XOver/Dyn), Merge (P35_AppDSPJoin), or parallel path: 1 (Path B) blocks directly on the active preset without regenerating from scratch, pass insertBlocks (with initial DSP params inline inside insertBlocks[].params—never put Path B Mix: 1.0 onto an existing Path A block in updates[]) and/or removeBlocks in modify_helix_template. Search by short 1-2 word real gear keyword + category (e.g. query: "JCM800", category: "amp"), NOT vendor prefixes ("Agoura_Amp"/"HD2_Amp") or models already in the preset. OMIT slotIndex except 0 or 1 on dual-cab blocks. Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo. Whammy pitch uses whole-integer relative semitones with ONE of Heel/Toe at 0 unless symmetric floating bar was explicitly requested. Workflow: (1) search_rig_tone ONCE only for artist/song tones (skip when gear/routing is explicit), (2) batch search_helix_models in ONE turn, (3) get_helix_model_params once for up to 10 models (including replacement amp), (4) modify_helix_template ONCE for 1-6 changed blocks. FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure. Report ONLY saved finalBlocks.]'
  345: 
  346:       const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
  347:       let duplicateNote = ''
  348:       if (duplicateGroups.length > 0) {
  349:         const famSummary = duplicateGroups
  350:           .map(
  351:             (g) =>
  352:               `${g.category}: ${g.blocks
  353:                 .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
  354:                 .join(', ')}`
  355:           )
  356:           .join(' | ')
  357:         if (resolvedClarification) {
  358:           const chosenDesc = resolvedClarification.selectedBlocks
  359:             .map((b) => `${b.flowIndex}:${b.blockKey} (${b.modelId})`)
  360:             .join(', ')
  361:           const pitchGuidance =
  362:             resolvedClarification.category === 'pitch'
  363:               ? wantsSymmetricWhammy
  364:                 ? ' Set equal opposite integer Heel/Toe offsets (e.g. -12/+12) with Pedal/Position=0.5 (center unison) and Mix: 1.0.'
  365:                 : ' Set Mix: 1.0 and whole-integer relative semitones with ONE of Heel/Toe at 0 (original pitch) and the other at the target shift (e.g. -1 for Eb, -2 for D Std, +24 for +2 oct), parking Pedal/Position on the shifted endpoint.'
  366:               : ''
  367:           const priorCue = resolvedClarification.priorUserRequest
  368:             ? ` ALSO apply all remaining song/name/tempo/amp/FX tweaks from the prior request: "${resolvedClarification.priorUserRequest}".`
  369:             : ''
  370:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Clarification Resolved]: User chose ${chosenDesc}. DO NOT repeat the clarification question—call modify_helix_template IMMEDIATELY enabling ONLY the chosen block(s) and keeping sibling variations untouched.${pitchGuidance}${priorCue}`
  371:         } else {
  372:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling, leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments in the same modify_helix_template call. If the user asks to enable/disable/tweak a duplicate family WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask which specific block they mean.`
  373:         }
  374:       }
  375: 
  376:       const symmetricWhammyNote = wantsSymmetricWhammy
  377:         ? '\n[Symmetric Floating Whammy Bar Requested]: User explicitly requested equally distributed symmetric Heel/Toe pitch offsets centered at original pitch (0 semitones). Set Heel/HeelShift = -N, Toe/ToeShift = +N (whole integers within model bounds), Pedal/Position = 0.5 (50% center unison), and Mix = 1.0.'
  378:         : ''
  379: 
  380:       const wantsWdw = userRequestsWdwTopology(recentUserText)
  381:       const hasExistingWdwSkeleton = Boolean(currentPresetSummary.topology?.isWdwFamily)
  382:       const f0SplitModel =
  383:         currentPresetSummary.flows?.[0]?.blocks?.find((b: DecodedBlockSummary) => b.type === 'split')?.slots?.[0]?.modelId ?? ''
  384:       const f0SplitHint =
  385:         f0SplitModel === 'P35_AppDSPSplitAB'
  386:           ? ' (plus Path 1 [flowIndex:0] Split A/B RouteTo if needed)'
  387:           : ' (leave Path 1 [flowIndex:0] Split Y untouched—it already splits evenly and has no RouteTo param)'
  388:       const wdwConversionNote = !wantsWdw
  389:         ? ''
  390:         : hasExistingWdwSkeleton
  391:           ? `\n[W/D/W Conversion Requested]: Keep Path 1 (flowIndex:0) dry-core blocks (Wah, Drive, Amp, Dual Cab) UNTOUCHED unless explicitly asked to change them—send updates ONLY for Path 2 (flowIndex:1) blocks${f0SplitHint}. On stereo dual delays (e.g. HD2_DelayCrissCrossStereo), set TempoSync1: true, TempoSync2: true, SyncSelect1 (6=1/4, 8=1/8D, 9=1/8, 12=1/16) with PanA: 0 (Left), SyncSelect2 with PanB: 1 (Right), Headroom (dB, e.g. 0), Trails: true, Mix: 1.0, and Level (dB, e.g. -6).`
  392:           : lockStructure
  393:             ? `\n[Locked Topology Boundary]: Active preset uses "${currentPresetSummary.topology?.shortBadge ?? '1-Flow Serial'}" routing without a 2-flow, 3-bus W/D/W split skeleton. Converting it to Wet/Dry/Wet requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host outputs—DO NOT call modify_helix_template; tell the user directly to uncheck Lock Structure and re-send the request.`
  394:             : '\n[Unlocked Topology Rebuild -> W/D/W]: Active preset lacks a 2-flow, 3-bus W/D/W skeleton and lockStructure=false. Call generate_helix_preset with topology: "wdw", carrying over the active preset\'s amp, cab, drives, and tempo to rebuild it into a 2-flow, 3-bus Kill-Dry W/D/W rig.'
  395: 
  396:       const serializedPresetContext =
  397:         provider === 'local'
  398:           ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
  399:           : JSON.stringify(currentPresetSummary)
  400:       cleanMessages[lastIdx] = {
  401:         ...cleanMessages[lastIdx],
  402:         content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}${symmetricWhammyNote}${wdwConversionNote}`,
  403:       }
  404:     }
  405:   }
  406:   const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  407:   let model = resolveModel(provider, aiConfig?.model)
  408:   const tavilyApiKey = (
  409:     (aiConfig?.tavilyApiKey ?? '').trim() ||
  410:     (process.env.TAVILY_API_KEY ?? '').trim()
  411:   )
  412:   const webSearchMode: WebSearchMode = aiConfig?.webSearchMode ?? 'auto'
  413:   const searxngUrl = (aiConfig?.searxngUrl ?? 'http://127.0.0.1:8080').trim()
  414: 
  415:   let localBaseUrl: string | undefined
  416:   if (provider === 'local') {
  417:     try {
  418:       localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
  419:     } catch (err) {
  420:       return NextResponse.json(
  421:         { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
  422:         { status: 400 }
  423:       )
  424:     }
  425:     const resolvedLocal = await resolveLiveLocalTarget(localBaseUrl, model)
  426:     localBaseUrl = resolvedLocal.baseUrl
  427:     model = resolvedLocal.model
  428:   }
  429: 
  430:   if (!apiKey && provider !== 'local') {
  431:     return NextResponse.json(
  432:       {
  433:         error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
  434:       },
  435:       { status: 400 }
  436:     )
  437:   }
  438: 
  439:   console.log(
  440:     `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
  441:   )
  442: 
  443:   const reqStartMs = Date.now()
  444:   const recordedTools: RecordedToolCall[] = []
  445:   const inputSummaryMeta = currentPresetSummary
  446:     ? {
  447:         name: String(currentPresetSummary.name ?? ''),
  448:         tempo: Number(currentPresetSummary.tempo ?? 120),
  449:         ...(currentPresetSummary.topology?.shortBadge
  450:           ? { topology: String(currentPresetSummary.topology.shortBadge) }
  451:           : {}),
  452:       }
  453:     : null
  454: 
  455:   const secondaryTargets: CloudFallbackTarget[] = []
  456:   if (provider !== 'local' && aiConfig.enableFallback !== false) {
  457:     if (Array.isArray(aiConfig.fallbackTargets)) {
  458:       for (const ft of aiConfig.fallbackTargets as Array<Record<string, unknown>>) {
  459:         if (!ft || typeof ft !== 'object') continue
  460:         const fp = resolveProvider(String(ft.provider ?? ''))
  461:         const fm = resolveModel(fp, typeof ft.model === 'string' ? ft.model : undefined)
  462:         const fk = resolveApiKey(fp, typeof ft.apiKey === 'string' ? ft.apiKey : undefined)
  463:         if (fp === 'local') {
  464:           try {
  465:             const fbBase = normalizeLocalBaseUrl(
  466:               typeof ft.localBaseUrl === 'string' ? ft.localBaseUrl : aiConfig.localBaseUrl
  467:             )
  468:             const live = await resolveLiveLocalTarget(fbBase, fm)
  469:             secondaryTargets.push({
  470:               provider: 'local',
  471:               model: live.model,
  472:               apiKey: 'local-llm',
  473:               localBaseUrl: live.baseUrl,
  474:             })
  475:           } catch {
  476:             // ignore invalid local fallback URL
  477:           }
  478:         } else if (fk) {
  479:           secondaryTargets.push({ provider: fp, model: fm, apiKey: fk })
  480:         }
  481:       }
  482:     }
  483:     for (const altProv of ['gemini', 'openai', 'anthropic'] as const) {
  484:       if (altProv === provider) continue
  485:       const envKey = resolveApiKey(altProv)
  486:       if (envKey) {
  487:         secondaryTargets.push({
  488:           provider: altProv,
  489:           model: resolveModel(altProv),
  490:           apiKey: envKey,
  491:         })
  492:       }
  493:     }
  494:     if (aiConfig.allowLocalFallback === true) {
  495:       try {
  496:         const candLocalBase = normalizeLocalBaseUrl(
  497:           aiConfig.localBaseUrl || 'http://127.0.0.1:1234/v1'
  498:         )
  499:         const live = await resolveLiveLocalTarget(candLocalBase, 'qwen3.5')
  500:         if (live.hasLoadedModels) {
  501:           secondaryTargets.push({
  502:             provider: 'local',
  503:             model: live.model,
  504:             apiKey: 'local-llm',
  505:             localBaseUrl: live.baseUrl,
  506:           })
  507:         }
  508:       } catch {
  509:         // ignore offline local fallback
  510:       }
  511:     }
  512:   }
  513: 
  514:   try {
  515:     const result = await runChat({
  516:       messages: cleanMessages,
  517:       provider,
  518:       model,
  519:       apiKey,
  520:       tavilyApiKey,
  521:       localBaseUrl,
  522:       webSearchMode,
  523:       searxngUrl,
  524:       enableCloudFallback: aiConfig.enableFallback !== false,
  525:       secondaryTargets,
  526:       onFallbackAttemptReset: () => {
  527:         recordedTools.length = 0
  528:       },
  529:       systemInstruction: `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.${userMentionsIntroLicense(rawUserPrompt) ? '\n- **Helix Stadium Native Intro License Active**: Omit all Pitch/Synth, Wah/Filter, and Volume/Pan (HD2_VolPan*) models—those categories are disabled in the free Intro version.' : ''}${selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary))}${buildAcousticSimSystemPromptDirective(acousticIntent, Boolean(currentPresetSummary), Boolean(lockStructure))}`,
  530:       currentPresetDocument: currentPresetDocument ?? undefined,
  531:       lockStructure: Boolean(lockStructure),
  532:       targetVersion,
  533:       onToolExecuted: ({ name, input, output, durationMs }) => {
  534:         const { ok, summary } = summarizeToolOutputForLog(name, output)
  535:         recordedTools.push({
  536:           seq: recordedTools.length + 1,
  537:           name,
  538:           input,
  539:           durationMs,
  540:           ok,
  541:           outputSummary: summary,
  542:         })
  543:       },
  544:     })
  545: 
  546:     const effectiveProvider = result.activeProvider ?? provider
  547:     const effectiveModel = result.activeModel ?? model
  548: 
  549:     if (result.hsp?.summary) {
  550:       result.hsp.sonicLint = lintDecodedPresetSummary(result.hsp.summary, {
  551:         userPrompt: rawUserPrompt,
  552:       })
  553:     }
  554: 
  555:     writeChatDebugLog({
  556:       provider: effectiveProvider,
  557:       model: effectiveModel,
  558:       ...(result.fallbackUsed
  559:         ? {
  560:             requestedProvider: provider,
  561:             requestedModel: model,
  562:             fallbackUsed: true,
  563:             fallbackEvents: (result.fallbackEvents ?? []) as unknown as Array<Record<string, unknown>>,
  564:           }
  565:         : {}),
  566:       targetVersion,
  567:       lockStructure: Boolean(lockStructure),
  568:       webSearchMode,
  569:       ...(localBaseUrl ? { localBaseUrl } : {}),
  570:       ...(webSearchMode === 'searxng' ? { searxngUrl } : {}),
  571:       userPrompt: rawUserPrompt,
  572:       messageCount: cleanMessages.length,
  573:       inputPresetSummary: inputSummaryMeta,
  574:       inputPresetDocument: currentPresetDocument ?? null,
  575:       toolCalls: recordedTools,
  576:       outputPreset: result.hsp
  577:         ? {
  578:             filename: result.hsp.filename,
  579:             name: result.hsp.summary.name,
  580:             tempo: result.hsp.summary.tempo,
  581:             ...(result.hsp.summary.topology?.shortBadge
  582:               ? { topology: result.hsp.summary.topology.shortBadge }
  583:               : {}),
  584:             blockCount: result.hsp.summary.flows.reduce((s, f) => s + f.blocks.length, 0),
  585:             ...(result.hsp.sonicLint
  586:               ? {
  587:                   sonicLint: {
  588:                     score: result.hsp.sonicLint.score,
  589:                     grade: result.hsp.sonicLint.grade,
  590:                     categoryScores: result.hsp.sonicLint.categoryScores,
  591:                     findingsCount: result.hsp.sonicLint.findings.length,
  592:                     findings: result.hsp.sonicLint.findings.map((fn) => ({
  593:                       id: fn.id,
  594:                       severity: fn.severity,
  595:                       category: fn.category,
  596:                       ...(fn.blockRef ? { blockRef: fn.blockRef } : {}),
  597:                       message: fn.message,
  598:                     })),
  599:                   },
  600:                 }
  601:               : {}),
  602:           }
  603:         : null,
  604:       assistantMessage: result.message,
  605:       sourcesCount: result.sources?.length ?? 0,
  606:       totalDurationMs: Date.now() - reqStartMs,
  607:     })
  608: 
  609:     console.log('[chat] done')
  610:     return NextResponse.json(result)
  611:   } catch (err) {
  612:     console.error('[chat] error:', err)
  613:     const message = err instanceof Error ? err.message : 'Internal server error'
  614:     writeChatDebugLog({
  615:       provider,
  616:       model,
  617:       targetVersion,
  618:       lockStructure: Boolean(lockStructure),
  619:       webSearchMode,
  620:       ...(localBaseUrl ? { localBaseUrl } : {}),
  621:       userPrompt: rawUserPrompt,
  622:       messageCount: cleanMessages.length,
  623:       inputPresetSummary: inputSummaryMeta,
  624:       inputPresetDocument: currentPresetDocument ?? null,
  625:       toolCalls: recordedTools,
  626:       error: message,
  627:       totalDurationMs: Date.now() - reqStartMs,
  628:     })
  629:     return NextResponse.json({ error: message }, { status: 500 })
  630:   }
  631: }
```

### `lib/types.ts` (1865 bytes)
```ts
    1: import type { HspDocument } from './server/helix-schema'
    2: import type { PresetTopologySummary } from './preset-topology'
    3: import type { SonicLintReport } from './sonic-lint-types'
    4: 
    5: export type AiProvider = 'gemini' | 'anthropic' | 'openai' | 'local'
    6: 
    7: export type WebSearchMode = 'auto' | 'tavily' | 'duckduckgo' | 'searxng' | 'off'
    8: 
    9: export interface AiSettings {
   10:   provider: AiProvider
   11:   model: string
   12:   apiKey: string
   13:   tavilyApiKey?: string
   14:   localBaseUrl?: string
   15:   webSearchMode?: WebSearchMode
   16:   searxngUrl?: string
   17:   targetVersion?: string
   18: }
   19: 
   20: export interface Message {
   21:   role: 'user' | 'assistant'
   22:   content: string
   23: }
   24: 
   25: export interface DecodedBlockSummary {
   26:   blockKey: string
   27:   type: string
   28:   path: 0 | 1
   29:   position: number
   30:   enabled: boolean
   31:   trails?: boolean
   32:   endpoint?: string
   33:   branch?: string
   34:   slots: Array<{
   35:     modelId: string
   36:     category: string
   37:     params: Record<string, number | boolean | string>
   38:   }>
   39: }
   40: 
   41: export interface DecodedFlowSummary {
   42:   flowIndex: number
   43:   blocks: DecodedBlockSummary[]
   44: }
   45: 
   46: export interface DecodedPresetSummary {
   47:   name: string
   48:   deviceId: number
   49:   tempo: number
   50:   activeSnapshot: number
   51:   snapshots: Array<{ index: number; name: string; valid: boolean }>
   52:   flows: DecodedFlowSummary[]
   53:   topology?: PresetTopologySummary
   54: }
   55: 
   56: export interface HspPresetResult {
   57:   filename: string
   58:   hspString: string
   59:   summary: DecodedPresetSummary
   60:   document?: HspDocument
   61:   sonicLint?: SonicLintReport
   62: }
   63: 
   64: export interface ChatMessage extends Message {
   65:   id: string
   66:   hsp?: HspPresetResult
   67:   sources?: { title: string; url: string }[]
   68: }
   69: 
   70: export interface LibraryPresetItem {
   71:   id: string
   72:   presetName: string
   73:   filename: string
   74:   timestamp: number
   75:   hsp: HspPresetResult
   76: }
   77: 
   78: export interface Conversation {
   79:   id: string
   80:   title: string
   81:   messages: ChatMessage[]
   82:   lastHsp: HspPresetResult | null
   83:   createdAt: number
   84:   updatedAt: number
   85: }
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

### `lib/api.ts` (6379 bytes)
```ts
    1: import type { AiProvider, DecodedPresetSummary, HspPresetResult, Message } from './types'
    2: import type { SonicLintReport } from './sonic-lint-types'
    3: import type { HspDocument } from './server/helix-schema'
    4: import { getAiSettings } from './storage'
    5: // [hx-gp-osc-api-v5]
    6: import type {
    7:   GpOscSyncRequest,
    8:   GpOscSyncResponse,
    9:   GpRackspaceExportMeta,
   10:   GpRackspaceExportRequest,
   11: } from './gp-osc-types'
   12: 
   13: // [hx-tier2-stage1-api]
   14: export interface ChatFallbackEvent {
   15:   fromProvider: string
   16:   fromModel: string
   17:   toProvider: string
   18:   toModel: string
   19:   reason: string
   20:   statusCode?: number
   21: }
   22: 
   23: export interface ChatResponse {
   24:   message: string
   25:   hsp?: HspPresetResult
   26:   sources?: { title: string; url: string }[]
   27:   activeProvider?: AiProvider
   28:   activeModel?: string
   29:   fallbackUsed?: boolean
   30:   fallbackEvents?: ChatFallbackEvent[]
   31: }
   32: 
   33: const BASE = '/api'
   34: 
   35: export async function sendChat(
   36:   messages: Message[],
   37:   signal?: AbortSignal,
   38:   currentPresetSummary?: DecodedPresetSummary | null,
   39:   currentPresetDocument?: HspDocument | null,
   40:   lockStructure?: boolean
   41: ): Promise<ChatResponse> {
   42:   const aiSettings = getAiSettings()
   43:   const res = await fetch(`${BASE}/chat`, {
   44:     method: 'POST',
   45:     signal,
   46:     headers: {
   47:       'Content-Type': 'application/json',
   48:     },
   49:     body: JSON.stringify({
   50:       messages,
   51:       ...(currentPresetSummary ? { currentPresetSummary } : {}),
   52:       ...(currentPresetDocument ? { currentPresetDocument } : {}),
   53:       ...(typeof lockStructure === 'boolean' ? { lockStructure } : {}),
   54:       targetVersion: aiSettings.targetVersion ?? '1.3.3.1',
   55:       aiConfig: {
   56:         provider: aiSettings.provider,
   57:         model: aiSettings.model,
   58:         apiKey: aiSettings.apiKey,
   59:         tavilyApiKey: aiSettings.tavilyApiKey ?? '',
   60:         localBaseUrl: aiSettings.localBaseUrl ?? 'http://127.0.0.1:1234/v1',
   61:         webSearchMode: aiSettings.webSearchMode ?? 'auto',
   62:         searxngUrl: aiSettings.searxngUrl ?? 'http://127.0.0.1:8080',
   63:       },
   64:     }),
   65:   })
   66: 
   67:   if (!res.ok) {
   68:     let message = `Server error ${res.status}`
   69:     try {
   70:       const body = await res.json()
   71:       if (body?.error && typeof body.error === 'string') message = body.error
   72:     } catch {
   73:       /* ignore parse errors */
   74:     }
   75:     throw new Error(message)
   76:   }
   77: 
   78:   const data = await res.json()
   79:   return {
   80:     message: data.message ?? '',
   81:     hsp: data.hsp,
   82:     sources: data.sources,
   83:     ...(data.activeProvider ? { activeProvider: data.activeProvider } : {}),
   84:     ...(typeof data.activeModel === 'string' ? { activeModel: data.activeModel } : {}),
   85:     ...(data.fallbackUsed === true ? { fallbackUsed: true } : {}),
   86:     ...(Array.isArray(data.fallbackEvents) ? { fallbackEvents: data.fallbackEvents } : {}),
   87:   }
   88: }
   89: 
   90: export async function decodeHspFile(
   91:   file: File
   92: ): Promise<{
   93:   summary: DecodedPresetSummary
   94:   document: HspDocument
   95:   hspString: string
   96:   filename: string
   97:   sonicLint?: SonicLintReport
   98: }> {
   99:   const formData = new FormData()
  100:   formData.append('file', file)
  101:   const res = await fetch(`${BASE}/decode`, {
  102:     method: 'POST',
  103:     body: formData,
  104:   })
  105:   let data: Record<string, any> | null = null
  106:   try {
  107:     data = await res.json()
  108:   } catch {
  109:     data = null
  110:   }
  111:   if (!res.ok || !data) {
  112:     throw new Error(
  113:       (typeof data?.error === 'string' && data.error) ||
  114:         `Failed to decode .hsp file (HTTP ${res.status})`
  115:     )
  116:   }
  117:   const hspString = await file.text()
  118:   return {
  119:     summary: data.summary,
  120:     document: data.document,
  121:     hspString,
  122:     filename: file.name.endsWith('.hsp') ? file.name : `${file.name}.hsp`,
  123:     ...(data.sonicLint ? { sonicLint: data.sonicLint as SonicLintReport } : {}),
  124:   }
  125: }
  126: 
  127: export function downloadHspFile(filename: string, hspString: string): void {
  128:   const baseCleaned = filename
  129:     .trim()
  130:     .replace(/\.hsp$/i, '')
  131:     .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
  132:     .replace(/\s+/g, ' ')
  133:     .slice(0, 80)
  134:   const safeName = `${baseCleaned || 'Helix_Stadium_Preset'}.hsp`
  135:   const blob = new Blob([hspString], { type: 'application/octet-stream' })
  136:   const url = URL.createObjectURL(blob)
  137:   const a = document.createElement('a')
  138:   a.href = url
  139:   a.download = safeName
  140:   document.body.appendChild(a)
  141:   a.click()
  142:   document.body.removeChild(a)
  143:   URL.revokeObjectURL(url)
  144: }
  145: 
  146: export async function pushPresetToGigPerformer(payload: GpOscSyncRequest): Promise<GpOscSyncResponse> {
  147:   const res = await fetch(`${BASE}/gp-sync`, {
  148:     method: 'POST',
  149:     headers: { 'Content-Type': 'application/json' },
  150:     body: JSON.stringify(payload),
  151:   })
  152:   let data: GpOscSyncResponse | null = null
  153:   try { data = (await res.json()) as GpOscSyncResponse } catch { data = null }
  154:   if (!res.ok || !data) {
  155:     throw new Error((data && typeof data.error === 'string' && data.error) || `Gig Performer OSC sync failed (HTTP ${res.status})`)
  156:   }
  157:   return data
  158: }
  159: 
  160: export async function pingGigPerformerWidget(host: string, port: number, oscHandle: string, testValue = 0.75): Promise<GpOscSyncResponse> {
  161:   return pushPresetToGigPerformer({ host, port, bindings: [], testHandle: oscHandle, testValue })
  162: }
  163: 
  164: // [hx-gp-osc-v5-5b]
  165: export interface GpRackspaceExportResponse extends GpRackspaceExportMeta {
  166:   zipBase64: string
  167: }
  168: 
  169: export async function exportGigPerformerRackspace(
  170:   payload: GpRackspaceExportRequest
  171: ): Promise<GpRackspaceExportResponse> {
  172:   const res = await fetch(`${BASE}/gp-export-rackspace`, {
  173:     method: 'POST',
  174:     headers: { 'Content-Type': 'application/json' },
  175:     body: JSON.stringify(payload),
  176:   })
  177:   let data: (GpRackspaceExportResponse & { error?: string }) | null = null
  178:   try {
  179:     data = (await res.json()) as GpRackspaceExportResponse & { error?: string }
  180:   } catch {
  181:     data = null
  182:   }
  183:   if (!res.ok || !data || !data.ok) {
  184:     throw new Error(
  185:       (data && typeof data.error === 'string' && data.error) ||
  186:         `Failed to export Gig Performer rackspace (HTTP ${res.status})`
  187:     )
  188:   }
  189:   return data
  190: }
  191: 
  192: export function downloadBase64ZipFile(filename: string, zipBase64: string): void {
  193:   const binary = atob(zipBase64)
  194:   const bytes = new Uint8Array(binary.length)
  195:   for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  196:   const blob = new Blob([bytes], { type: 'application/zip' })
  197:   const url = URL.createObjectURL(blob)
  198:   const a = document.createElement('a')
  199:   a.href = url
  200:   a.download = filename
  201:   document.body.appendChild(a)
  202:   a.click()
  203:   document.body.removeChild(a)
  204:   URL.revokeObjectURL(url)
  205: }
```

### `lib/server/debug-logger.ts` (10665 bytes)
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
   42:     sonicLint?: {
   43:       score: number
   44:       grade: string
   45:       categoryScores: Record<string, number>
   46:       findingsCount: number
   47:       findings: Array<{ id: string; severity: string; category: string; blockRef?: string; message: string }>
   48:     }
   49:   } | null
   50:   assistantMessage?: string
   51:   sourcesCount?: number
   52:   error?: string
   53:   totalDurationMs: number
   54: }
   55: 
   56: export function isDebugLoggingEnabled(): boolean {
   57:   const raw = (process.env.HX_DEBUG_LOGS ?? '1').trim().toLowerCase()
   58:   return raw !== '0' && raw !== 'false' && raw !== 'off' && raw !== 'no'
   59: }
   60: 
   61: function readReleaseVersion(): string {
   62:   try {
   63:     const v = fs.readFileSync(path.join(process.cwd(), 'VERSION.txt'), 'utf8').trim()
   64:     if (v) return v
   65:   } catch {
   66:     // ignore
   67:   }
   68:   return process.env.NEXT_PUBLIC_APP_VERSION || '1.9.6'
   69: }
   70: 
   71: // [hx-final-polish-s1-debug-logger]
   72: const GET_PARAM_META_KEYS = new Set([
   73:   'note',
   74:   'error',
   75:   'budgetNotice',
   76:   'skippedAlreadyFetched',
   77:   'alreadyFetchedModelIds',
   78: ])
   79: 
   80: function redactSecretString(raw: string): string {
   81:   return raw
   82:     .replace(
   83:       /\b((?:GOOGLE_GENERATIVE_AI_API_KEY|GEMINI_API_KEY|ANTHROPIC_API_KEY|OPENAI_API_KEY|TAVILY_API_KEY|API_KEY|SECRET|TOKEN|PASSWORD|AUTHORIZATION)\s*[:=]\s*)([^\s"'`]+)/gi,
   84:       '$1[REDACTED]'
   85:     )
   86:     .replace(/\b(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}\b/gi, '$1[REDACTED]')
   87:     .replace(/\b(sk-(?:proj-|ant-)?[A-Za-z0-9_-]{10,})\b/g, '[REDACTED]')
   88:     .replace(/\b(tvly-[A-Za-z0-9_-]{8,})\b/g, '[REDACTED]')
   89:     .replace(/\b(AIza[0-9A-Za-z_-]{20,})\b/g, '[REDACTED]')
   90: }
   91: 
   92: function redactSecrets(value: unknown): unknown {
   93:   if (typeof value === 'string') {
   94:     return redactSecretString(value)
   95:   }
   96:   if (Array.isArray(value)) {
   97:     return value.map(redactSecrets)
   98:   }
   99:   if (value && typeof value === 'object') {
  100:     const out: Record<string, unknown> = {}
  101:     for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
  102:       if (/apikey|secret|token|authorization|password/i.test(k)) {
  103:         out[k] = '[REDACTED]'
  104:       } else {
  105:         out[k] = redactSecrets(v)
  106:       }
  107:     }
  108:     return out
  109:   }
  110:   return value
  111: }
  112: 
  113: export function summarizeToolOutputForLog(
  114:   toolName: string,
  115:   output: Record<string, unknown>
  116: ): { ok: boolean; summary: Record<string, unknown> } {
  117:   const hasError = typeof output.error === 'string' || output.ok === false
  118:   const ok = !hasError
  119: 
  120:   if (toolName === 'generate_helix_preset' || toolName === 'modify_helix_template') {
  121:     const summaryObj = output.summary as DecodedPresetSummary | undefined
  122:     return {
  123:       ok,
  124:       summary: {
  125:         ok: output.ok ?? ok,
  126:         ...(typeof output.filename === 'string' ? { filename: output.filename } : {}),
  127:         ...(typeof output.name === 'string'
  128:           ? { name: output.name }
  129:           : summaryObj?.name
  130:             ? { name: summaryObj.name }
  131:             : {}),
  132:         ...(typeof output.topology === 'string'
  133:           ? { topology: output.topology }
  134:           : summaryObj?.topology?.shortBadge
  135:             ? { topology: summaryObj.topology.shortBadge }
  136:             : {}),
  137:         ...(Array.isArray(output.warnings) ? { warnings: output.warnings } : {}),
  138:         ...(Array.isArray(output.skippedStructuralEdits)
  139:           ? { skippedStructuralEdits: output.skippedStructuralEdits }
  140:           : {}),
  141:         ...(Array.isArray(output.droppedParams) ? { droppedParams: output.droppedParams } : {}),
  142:         ...(Array.isArray(output.errors) ? { errors: output.errors } : {}),
  143:         ...(typeof output.error === 'string' ? { error: output.error } : {}),
  144:         ...(output.clarificationRequired ? { clarificationRequired: true } : {}),
  145:         ...(output.needsClarification ? { needsClarification: true } : {}),
  146:         ...(output.lockedTopologyBlocked ? { lockedTopologyBlocked: true } : {}),
  147:         ...(typeof output.category === 'string' ? { category: output.category } : {}),
  148:         ...(Array.isArray(output.candidates) ? { candidates: output.candidates } : {}),
  149:         ...(typeof output.instruction === 'string' ? { instruction: output.instruction } : {}),
  150:         ...(typeof output.message === 'string' ? { message: output.message } : {}),
  151:         ...(typeof output.reason === 'string' ? { reason: output.reason } : {}),
  152:       },
  153:     }
  154:   }
  155: 
  156:   if (toolName === 'search_helix_models' || toolName === 'list_helix_models') {
  157:     return {
  158:       ok,
  159:       summary: {
  160:         ...(typeof output.query === 'string' ? { query: output.query } : {}),
  161:         ...(typeof output.category === 'string' ? { category: output.category } : {}),
  162:         ...(typeof output.count === 'number' ? { count: output.count } : {}),
  163:         ...(typeof output.error === 'string' ? { error: output.error } : {}),
  164:       },
  165:     }
  166:   }
  167: 
  168:   if (toolName === 'get_helix_model_params') {
  169:     const modelKeys = Object.keys(output).filter((k) => !GET_PARAM_META_KEYS.has(k))
  170:     return {
  171:       ok,
  172:       summary: {
  173:         requestedCount: modelKeys.length,
  174:         models: modelKeys.slice(0, 12),
  175:       },
  176:     }
  177:   }
  178: 
  179:   if (toolName === 'search_rig_tone') {
  180:     const sources = Array.isArray(output.sources) ? output.sources.length : 0
  181:     const textLen = typeof output.text === 'string' ? output.text.length : 0
  182:     return {
  183:       ok,
  184:       summary: { sourcesCount: sources, textChars: textLen },
  185:     }
  186:   }
  187: 
  188:   return {
  189:     ok,
  190:     summary: redactSecrets(output) as Record<string, unknown>,
  191:   }
  192: }
  193: 
  194: function formatCompactTimestamp(d: Date): string {
  195:   const pad = (n: number) => String(n).padStart(2, '0')
  196:   return (
  197:     `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_` +
  198:     `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  199:   )
  200: }
  201: 
  202: export function writeChatDebugLog(payload: ChatDebugLogPayload): string | null {
  203:   if (!isDebugLoggingEnabled()) return null
  204:   try {
  205:     const now = new Date()
  206:     const ts = formatCompactTimestamp(now)
  207:     const runId = `${ts}_${Math.random().toString(36).slice(2, 8)}`
  208:     const chatDir = path.join(process.cwd(), 'logs', 'chat')
  209:     const runsDir = path.join(chatDir, 'runs')
  210:     fs.mkdirSync(runsDir, { recursive: true })
  211: 
  212:     const record = {
  213:       version: readReleaseVersion(),
  214:       runId,
  215:       timestamp: now.toISOString(),
  216:       ...(redactSecrets(payload) as Record<string, unknown>),
  217:     }
  218: 
  219:     const serialized = JSON.stringify(record, null, 2) + '\n'
  220:     const runFile = path.join(runsDir, `chat_${runId}.json`)
  221:     const latestFile = path.join(chatDir, 'chat_latest.json')
  222:     fs.writeFileSync(runFile, serialized, 'utf8')
  223:     fs.writeFileSync(latestFile, serialized, 'utf8')
  224:     return runFile
  225:   } catch {
  226:     return null
  227:   }
  228: }
  229: 
  230: export interface ReplayDebugLogPayload {
  231:   source: string
  232:   runId: string
  233:   selfTest: boolean
  234:   provider: string
  235:   model: string
  236:   lockStructure: boolean
  237:   targetVersion: string
  238:   userPrompt?: string | null
  239:   presetName?: string | null
  240:   wroteHspPath?: string | null
  241:   wroteHspBytes?: number | null
  242:   mutationCallsReplayed: number
  243:   allPassed: boolean
  244:   finalTopology: string | null
  245:   replayTimeMs: number
  246:   steps: Array<Record<string, unknown>>
  247:   [key: string]: unknown
  248: }
  249: 
  250: export function writeReplayDebugLog(
  251:   payload: ReplayDebugLogPayload,
  252:   opts?: { replayDir?: string }
  253: ): { replayId: string; runFile: string; latestFile: string } | null {
  254:   if (!isDebugLoggingEnabled()) return null
  255:   try {
  256:     const now = new Date()
  257:     const ts = formatCompactTimestamp(now)
  258:     const replayId = `${ts}_${Math.random().toString(36).slice(2, 8)}`
  259:     const replayDir = opts?.replayDir ?? path.join(process.cwd(), 'logs', 'replay')
  260:     const runsDir = path.join(replayDir, 'runs')
  261:     fs.mkdirSync(runsDir, { recursive: true })
  262: 
  263:     const record = {
  264:       version: readReleaseVersion(),
  265:       replayId,
  266:       timestamp: now.toISOString(),
  267:       ...(redactSecrets(payload) as Record<string, unknown>),
  268:     }
  269: 
  270:     const serialized = JSON.stringify(record, null, 2) + '\n'
  271:     const runFile = path.join(runsDir, `replay_${replayId}.json`)
  272:     const latestFile = path.join(replayDir, 'replay_latest.json')
  273:     fs.writeFileSync(runFile, serialized, 'utf8')
  274:     fs.writeFileSync(latestFile, serialized, 'utf8')
  275:     return { replayId, runFile, latestFile }
  276:   } catch {
  277:     return null
  278:   }
  279: }
  280: 
  281: // [hx-gp-sync-debug-logger-v5-1]
  282: export interface GpSyncDebugLogPayload {
  283:   host: string
  284:   port: number
  285:   dryRun: boolean
  286:   mode: 'diff' | 'full' | 'ping'
  287:   presetName?: string | null
  288:   batchSize: number
  289:   batchDelayMs: number
  290:   totalBindings: number
  291:   sentCount: number
  292:   unchangedCount: number
  293:   skippedCount: number
  294:   durationMs: number
  295:   ok: boolean
  296:   warnings?: string[]
  297:   error?: string
  298:   packets: Array<{ address: string; argType: 'f' | 'i'; value: number; rawValue: number | boolean | string; source: string }>
  299: }
  300: 
  301: export function writeGpSyncDebugLog(
  302:   payload: GpSyncDebugLogPayload,
  303:   opts?: { gpSyncDir?: string }
  304: ): { syncId: string; runFile: string; latestFile: string } | null {
  305:   if (!isDebugLoggingEnabled()) return null
  306:   try {
  307:     const now = new Date()
  308:     const syncId = `${formatCompactTimestamp(now)}_${Math.random().toString(36).slice(2, 8)}`
  309:     const gpSyncDir = opts?.gpSyncDir ?? path.join(process.cwd(), 'logs', 'gp-sync')
  310:     const runsDir = path.join(gpSyncDir, 'runs')
  311:     fs.mkdirSync(runsDir, { recursive: true })
  312:     const serialized = JSON.stringify({ version: readReleaseVersion(), syncId, timestamp: now.toISOString(), ...(redactSecrets(payload) as Record<string, unknown>) }, null, 2) + '\n'
  313:     const runFile = path.join(runsDir, `gp_sync_${syncId}.json`)
  314:     const latestFile = path.join(gpSyncDir, 'gp_sync_latest.json')
  315:     fs.writeFileSync(runFile, serialized, 'utf8')
  316:     fs.writeFileSync(latestFile, serialized, 'utf8')
  317:     return { syncId, runFile, latestFile }
  318:   } catch {
  319:     return null
  320:   }
  321: }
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

### `scripts/run-rock-suite.mjs` (17804 bytes)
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
   19: import os from "node:os";
   20: import path from "node:path";
   21: 
   22: const args = process.argv.slice(2);
   23: function getArg(flag, fallback = "") {
   24:   const idx = args.indexOf(flag);
   25:   if (idx >= 0 && idx + 1 < args.length) return args[idx + 1];
   26:   return fallback;
   27: }
   28: 
   29: // [hx-final-polish-s1-rock-suite]
   30: const APP_URL = (getArg("--url", process.env.HX_APP_URL || "http://localhost:3000")).replace(/\/$/, "");
   31: const PROVIDER = getArg("--provider", process.env.HX_PROVIDER || "local");
   32: const MODEL = getArg("--model", process.env.HX_MODEL || "");
   33: const LM_URL =
   34:   getArg("--lm-url", "") ||
   35:   getArg("--base-url", "") ||
   36:   process.env.HX_LM_URL ||
   37:   "http://127.0.0.1:1234/v1";
   38: const WEB_MODE = getArg("--web", process.env.HX_WEB_MODE || "auto");
   39: const TARGET_VERSION = getArg("--version", process.env.HX_TARGET_VERSION || "1.4.0");
   40: const CASES_FILTER =
   41:   getArg("--cases", "") ||
   42:   getArg("--case", "") ||
   43:   process.env.HX_CASES ||
   44:   "";
   45: const SUITE_MODE = (getArg("--suite", process.env.HX_SUITE || "all") || "all").toLowerCase();
   46: const rawMinLint = Number(getArg("--min-lint-score", process.env.HX_MIN_LINT_SCORE || "0"));
   47: const MIN_LINT_SCORE = Number.isFinite(rawMinLint) && rawMinLint > 0 ? rawMinLint : 0;
   48: const rawTimeoutMs = Number(getArg("--timeout-ms", process.env.HX_TIMEOUT_MS || "600000"));
   49: const TIMEOUT_MS = Number.isFinite(rawTimeoutMs) && rawTimeoutMs >= 5000 ? rawTimeoutMs : 600000;
   50: 
   51: const TEST_CASES = [
   52:   {
   53:     num: 1,
   54:     id: "routing_split_merge",
   55:     title: "Multi-Path Signal Routing (Splits & Merge)",
   56:     prompt:
   57:       "Create a guitar preset involving multiple signal paths with a Split Y and Merge block: run an overdrive and main amp+cab on Path A, a parallel ambient stereo delay and lush reverb on Path B (100% wet), and merge them cleanly back together.",
   58:     expectSplitMerge: true,
   59:     auditOutOfPhase: false,
   60:   },
   61:   {
   62:     num: 2,
   63:     id: "santana_bmw_solo",
   64:     title: "Santana — Black Magic Woman Solo",
   65:     prompt: "Create a tone similar to Black Magic Woman solo by Santana.",
   66:     expectSplitMerge: false,
   67:     auditOutOfPhase: false,
   68:   },
   69:   {
   70:     num: 3,
   71:     id: "peter_green_bmw_solo1",
   72:     title: "Peter Green / Fleetwood Mac — Black Magic Woman 1st Solo (0:59–1:20)",
   73:     prompt:
   74:       "Create a tone similar to Black Magic Woman 1st solo by Peter Green / Fleetwood Mac (0:59 to 1:20).",
   75:     expectSplitMerge: false,
   76:     auditOutOfPhase: true,
   77:   },
   78:   {
   79:     num: 4,
   80:     id: "peter_green_bmw_solo2",
   81:     title: "Peter Green / Fleetwood Mac — Black Magic Woman 2nd Solo (1:22–1:43)",
   82:     prompt:
   83:       "Create a tone similar to Black Magic Woman 2nd solo by Peter Green / Fleetwood Mac (1:22 to 1:43).",
   84:     expectSplitMerge: false,
   85:     auditOutOfPhase: true,
   86:   },
   87:   {
   88:     num: 5,
   89:     id: "steve_vai_ftlog",
   90:     title: "Steve Vai — For the Love of God",
   91:     prompt: "Create a tone similar to For the Love of God by Steve Vai.",
   92:     expectSplitMerge: false,
   93:     auditOutOfPhase: false,
   94:   },
   95:   {
   96:     num: 6,
   97:     id: "clapton_cream_woman_tone",
   98:     title: "Eric Clapton (Cream) — Woman Tone",
   99:     prompt: "Create a tone similar to the Woman Tone that Eric Clapton used on Cream.",
  100:     expectSplitMerge: false,
  101:     auditOutOfPhase: false,
  102:   },
  103:   {
  104:     num: 7,
  105:     id: "malmsteen_far_beyond_the_sun",
  106:     title: "Yngwie Malmsteen — Far Beyond the Sun",
  107:     prompt: "Create a tone similar to Far Beyond the Sun by Malmsteen.",
  108:     expectSplitMerge: false,
  109:     auditOutOfPhase: false,
  110:   },
  111:   {
  112:     num: 8,
  113:     id: "los_lobos_cancion_del_mariachi",
  114:     title: "Los Lobos — Canción del Mariachi",
  115:     prompt: "Create a tone similar to Canción del Mariachi by Los Lobos.",
  116:     expectSplitMerge: false,
  117:     auditOutOfPhase: false,
  118:   },
  119:   {
  120:     num: 9,
  121:     id: "ebow_emulation",
  122:     title: "EBow Effect Emulation",
  123:     prompt: "Create a tone that emulates an EBow effect.",
  124:     expectSplitMerge: false,
  125:     auditOutOfPhase: false,
  126:   },
  127:   {
  128:     num: 10,
  129:     id: "natural_feedback_simulation",
  130:     title: "Natural Feedback Simulation",
  131:     prompt: "Create a tone that simulates natural feedback.",
  132:     expectSplitMerge: false,
  133:     auditOutOfPhase: false,
  134:   },
  135:   {
  136:     num: 11,
  137:     id: "slash_welcome_to_the_jungle",
  138:     title: "Slash — Welcome to the Jungle",
  139:     prompt: "Create a tone similar to Slash tone in Welcome to the Jungle.",
  140:     expectSplitMerge: false,
  141:     auditOutOfPhase: false,
  142:   },
  143:   // [hx-sonic-linter-ui-golden-v5-7e-s2] Golden Tone Native-Plugin Archetypes (Cases 12..16)
  144:   {
  145:     num: 12,
  146:     id: "agoura_brit_sl100_crunch",
  147:     suite: "golden",
  148:     title: "Agoura Brit SL100 ('71 Jumped) Classic Rock Crunch",
  149:     prompt:
  150:       "Build a classic 70s rock crunch preset using Agoura_AmpBritSL100 (1971 Jumped channel), a Dual 4x12 Greenback25 cab with complementary dynamic and ribbon mics, and subtle plate reverb.",
  151:     expectSplitMerge: false,
  152:     auditOutOfPhase: false,
  153:   },
  154:   {
  155:     num: 13,
  156:     id: "modern_metal_tight_agoura",
  157:     suite: "golden",
  158:     title: "Tight Modern Metal Rhythm (Agoura High-Gain + Boost)",
  159:     prompt:
  160:       "Design a tight modern metal palm-muted rhythm preset at 140 BPM with Scream 808 clean tightener boost, Agoura_AmpEVPanamaBlue, Dual V30 cabs (80Hz low cut, 8000Hz high cut), tight Sag, and Input Gate.",
  161:     expectSplitMerge: false,
  162:     auditOutOfPhase: false,
  163:   },
  164:   {
  165:     num: 14,
  166:     id: "gsg100_dstyle_lead",
  167:     suite: "golden",
  168:     title: "Grammatico GSG100 Singing D-Style Lead",
  169:     prompt:
  170:       "Build a singing D-style blues-rock lead using HD2_AmpGSG100 (Rock voicing, ODSwitch enabled, controlled Master, PAB off), 1x12 Grammatico cab, stereo delay, and dynamic hall reverb.",
  171:     expectSplitMerge: false,
  172:     auditOutOfPhase: false,
  173:   },
  174:   {
  175:     num: 15,
  176:     id: "wdw_3bus_ambient_clean",
  177:     suite: "golden",
  178:     title: "True 3-Bus Kill-Dry W/D/W Stereo Ambient Clean",
  179:     prompt:
  180:       "Create a true Wet/Dry/Wet (W/D/W) ambient clean preset at 92 BPM using Agoura_AmpUSDoubleBlack, Dual 2x12 Double C12N cabs, and two 100% kill-dry parallel wet buses with stereo delay and hall reverb.",
  181:     expectSplitMerge: false,
  182:     auditOutOfPhase: false,
  183:   },
  184:   {
  185:     num: 16,
  186:     id: "bass_biamp_xover",
  187:     suite: "golden",
  188:     title: "Crossover Bi-Amp Rock Bass Rig",
  189:     prompt:
  190:       "Build a rock bass guitar preset using P35_AppDSPSplitXOver at 200 Hz (lows clean on Path A, highs with overdrive on Path B) into HD2_AmpSVT4Pro and 8x10 SVT AV bass cab.",
  191:     expectSplitMerge: true,
  192:     auditOutOfPhase: false,
  193:   },
  194: ];
  195: 
  196: function selectCases(filterStr) {
  197:   let pool = TEST_CASES;
  198:   if (SUITE_MODE === "rock") {
  199:     pool = TEST_CASES.filter((c) => c.suite !== "golden");
  200:   } else if (SUITE_MODE === "golden") {
  201:     pool = TEST_CASES.filter((c) => c.suite === "golden");
  202:   }
  203:   if (!filterStr.trim()) return pool;
  204:   const wanted = new Set(
  205:     filterStr
  206:       .split(",")
  207:       .map((s) => s.trim())
  208:       .filter(Boolean)
  209:   );
  210:   return TEST_CASES.filter(
  211:     (c) => wanted.has(String(c.num)) || wanted.has(c.id)
  212:   );
  213: }
  214: 
  215: function extractHsp(resJson) {
  216:   const cand =
  217:     resJson?.hsp ||
  218:     resJson?.generatedHsp ||
  219:     resJson?.preset ||
  220:     resJson?.outputPreset;
  221:   if (!cand) return { raw: null, doc: null };
  222:   if (typeof cand === "string" && cand.includes("{")) {
  223:     const raw = cand.startsWith("rpshnosj") ? cand : "rpshnosj" + cand.slice(cand.indexOf("{"));
  224:     try {
  225:       return { raw, doc: JSON.parse(raw.slice(raw.indexOf("{"))) };
  226:     } catch {
  227:       return { raw, doc: null };
  228:     }
  229:   }
  230:   if (typeof cand === "object") {
  231:     let raw = null;
  232:     for (const k of ["hspString", "content", "hsp", "raw", "hspContent", "serialized"]) {
  233:       if (typeof cand[k] === "string" && cand[k].includes("{")) {
  234:         raw = cand[k].startsWith("rpshnosj") ? cand[k] : "rpshnosj" + cand[k].slice(cand[k].indexOf("{"));
  235:         break;
  236:       }
  237:     }
  238:     const doc =
  239:       cand.document && typeof cand.document === "object"
  240:         ? cand.document
  241:         : cand.preset && cand.meta
  242:           ? cand
  243:           : raw
  244:             ? (() => {
  245:                 try {
  246:                   return JSON.parse(raw.slice(raw.indexOf("{")));
  247:                 } catch {
  248:                   return null;
  249:                 }
  250:               })()
  251:             : null;
  252:     if (doc && !raw) raw = "rpshnosj" + JSON.stringify(doc, null, 2);
  253:     return { raw, doc };
  254:   }
  255:   return { raw: null, doc: null };
  256: }
  257: 
  258: function inspectPreset(doc, replyText, tc) {
  259:   const flows = doc?.preset?.flow;
  260:   if (!Array.isArray(flows) || flows.length === 0) {
  261:     return { ok: false, reason: "Missing or empty preset.flow[]" };
  262:   }
  263:   const blocks = [];
  264:   let hasSplit = false;
  265:   let hasMerge = false;
  266:   let hasPhaseOrNotch = false;
  267: 
  268:   for (const fl of flows) {
  269:     if (!fl || typeof fl !== "object") continue;
  270:     for (const blk of Object.values(fl)) {
  271:       if (!blk || typeof blk !== "object") continue;
  272:       if (blk.type === "split") hasSplit = true;
  273:       if (blk.type === "merge" || blk.type === "join") hasMerge = true;
  274:       if (blk.type !== "input" && blk.type !== "output") {
  275:         const models = Array.isArray(blk.slot) ? blk.slot.map((s) => s?.model || "").join("+") : "";
  276:         blocks.push(`${blk.type}:${models}`);
  277:         const blob = JSON.stringify(blk).toLowerCase();
  278:         if (
  279:           blob.includes("polarity") ||
  280:           blob.includes("phase") ||
  281:           blob.includes("invert") ||
  282:           blob.includes("parametric") ||
  283:           blob.includes("notch") ||
  284:           blob.includes("10band")
  285:         ) {
  286:           hasPhaseOrNotch = true;
  287:         }
  288:       }
  289:     }
  290:   }
  291: 
  292:   if (blocks.length === 0) {
  293:     return { ok: false, reason: "Preset contains zero processing blocks" };
  294:   }
  295:   if (tc.expectSplitMerge && !(hasSplit && hasMerge)) {
  296:     return {
  297:       ok: false,
  298:       reason: `Expected Split & Merge routing (hasSplit=${hasSplit}, hasMerge=${hasMerge})`,
  299:     };
  300:   }
  301: 
  302:   let oopNote = "";
  303:   if (tc.auditOutOfPhase) {
  304:     const mentionedOop = /out[\s-]of[\s-]phase|flipped magnet|polarity|phase[\s-]cancel|hollow|nasal/i.test(
  305:       replyText || ""
  306:     );
  307:     oopNote = `outOfPhaseMentioned=${mentionedOop}, phaseOrEqBlock=${hasPhaseOrNotch}`;
  308:   }
  309: 
  310:   return {
  311:     ok: true,
  312:     flowCount: flows.length,
  313:     blockCount: blocks.length,
  314:     hasSplit,
  315:     hasMerge,
  316:     oopNote,
  317:     presetName: doc?.meta?.name || "(unnamed)",
  318:   };
  319: }
  320: 
  321: async function resolveModel() {
  322:   if (MODEL) return MODEL;
  323:   if (PROVIDER === "anthropic") return "claude-sonnet-4-6";
  324:   if (PROVIDER === "openai") return "gpt-5-mini";
  325:   if (PROVIDER !== "local") return "gemini-4-hydrogen";
  326:   try {
  327:     const r = await fetch(`${LM_URL.replace(/\/$/, "")}/models`, {
  328:       signal: AbortSignal.timeout(3000),
  329:     });
  330:     if (r.ok) {
  331:       const j = await r.json();
  332:       const ids = (j?.data || [])
  333:         .filter((m) => String(m?.type || "").toLowerCase() !== "embedding")
  334:         .map((m) => m?.id)
  335:         .filter((id) => id && !/embed|nomic|phonon/i.test(id));
  336:       if (ids.length > 0) return ids[0];
  337:     }
  338:   } catch {}
  339:   return "qwen3.5";
  340: }
  341: 
  342: async function main() {
  343:   const selected = selectCases(CASES_FILTER);
  344:   if (selected.length === 0) {
  345:     console.error(`[ERROR] No test cases matched --cases "${CASES_FILTER}"`);
  346:     process.exit(1);
  347:   }
  348: 
  349:   const activeModel = await resolveModel();
  350:   console.log("============================================================");
  351:   console.log(`  HX Patch Gen Golden Tone & Rock Suite (${selected.length}/${TEST_CASES.length} selected, suite=${SUITE_MODE})`);
  352:   console.log(`  App: ${APP_URL} | Provider: ${PROVIDER} | Model: ${activeModel} | Web: ${WEB_MODE}${MIN_LINT_SCORE ? ` | MinLint: ${MIN_LINT_SCORE}` : ""}`);
  353:   console.log("============================================================");
  354: 
  355:   const results = [];
  356:   let passed = 0;
  357: 
  358:   for (const tc of selected) {
  359:     const t0 = Date.now();
  360:     console.log(`\n[CASE ${tc.num}/${TEST_CASES.length}] ${tc.title}`);
  361:     console.log(`  Prompt: ${tc.prompt}`);
  362: 
  363:     const payload = {
  364:       provider: PROVIDER,
  365:       model: activeModel,
  366:       localBaseUrl: LM_URL,
  367:       targetVersion: TARGET_VERSION,
  368:       lockStructure: false,
  369:       webSearchMode: WEB_MODE,
  370:       aiConfig: {
  371:         provider: PROVIDER,
  372:         model: activeModel,
  373:         apiKey: PROVIDER === "local" ? "local-llm" : "",
  374:         localBaseUrl: LM_URL,
  375:         webSearchMode: WEB_MODE,
  376:       },
  377:       messages: [{ role: "user", content: tc.prompt }],
  378:     };
  379: 
  380:     const controller = new AbortController();
  381:     const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  382: 
  383:     try {
  384:       const resp = await fetch(`${APP_URL}/api/chat`, {
  385:         method: "POST",
  386:         headers: { "Content-Type": "application/json", Accept: "application/json" },
  387:         body: JSON.stringify(payload),
  388:         signal: controller.signal,
  389:       });
  390:       clearTimeout(timer);
  391: 
  392:       const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  393:       if (!resp.ok) {
  394:         const errText = await resp.text();
  395:         console.error(`  [FAIL] Case ${tc.num} HTTP ${resp.status} (${elapsedSec}s): ${errText.slice(0, 300)}`);
  396:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: `HTTP ${resp.status}` });
  397:         continue;
  398:       }
  399: 
  400:       const resJson = await resp.json();
  401:       const replyText = resJson?.message || resJson?.reply || resJson?.assistantMessage || "";
  402:       const { raw, doc } = extractHsp(resJson);
  403:       if (!raw || !doc) {
  404:         console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): No valid .hsp returned in response.`);
  405:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: "No .hsp returned" });
  406:         continue;
  407:       }
  408: 
  409:       const outFile = path.join("/tmp", `rock_suite_case_${tc.num}_${tc.id}.hsp`);
  410:       fs.writeFileSync(outFile, raw, "utf8");
  411: 
  412:       const check = inspectPreset(doc, replyText, tc);
  413:       const sonicLint = resJson?.hsp?.sonicLint || null;
  414:       if (!check.ok) {
  415:         console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): ${check.reason}`);
  416:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: check.reason, sonicLint, file: outFile });
  417:         continue;
  418:       }
  419:       if (MIN_LINT_SCORE > 0 && sonicLint && typeof sonicLint.score === "number" && sonicLint.score < MIN_LINT_SCORE) {
  420:         const msg = `Sonic Linter score ${sonicLint.score}/100 (${sonicLint.grade}) below threshold ${MIN_LINT_SCORE}`;
  421:         console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): ${msg}`);
  422:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, ...check, sonicLint, error: msg, file: outFile });
  423:         continue;
  424:       }
  425: 
  426:       passed++;
  427:       const lintTag = sonicLint ? ` | Tone ${sonicLint.score}/100 (${sonicLint.grade}, ${sonicLint.findings?.length ?? 0} findings)` : "";
  428:       console.log(
  429:         `  [PASS] Case ${tc.num} (${elapsedSec}s) -> "${check.presetName}" | flows=${check.flowCount} blocks=${check.blockCount}${lintTag} | saved=${outFile}`
  430:       );
  431:       if (check.oopNote) {
  432:         console.log(`  [OUT-OF-PHASE AUDIT] Case ${tc.num}: ${check.oopNote}`);
  433:       }
  434:       results.push({ case: tc.num, id: tc.id, ok: true, elapsedSec, ...check, sonicLint, file: outFile });
  435:     } catch (err) {
  436:       clearTimeout(timer);
  437:       const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  438:       console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): ${err?.message || err}`);
  439:       results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: String(err?.message || err) });
  440:     }
  441:   }
  442: 
  443:   const scoredLint = results.map((r) => r?.sonicLint?.score).filter((s) => typeof s === "number");
  444:   const avgSonicScore =
  445:     scoredLint.length > 0 ? Number((scoredLint.reduce((a, b) => a + b, 0) / scoredLint.length).toFixed(1)) : null;
  446: 
  447:   const summaryPayload = {
  448:     timestamp: new Date().toISOString(),
  449:     provider: PROVIDER,
  450:     model: activeModel,
  451:     suite: SUITE_MODE,
  452:     targetVersion: TARGET_VERSION,
  453:     total: selected.length,
  454:     passed,
  455:     avgSonicScore,
  456:     results,
  457:   };
  458:   const summaryPath = "/tmp/rock_suite_summary.json";
  459:   fs.writeFileSync(summaryPath, JSON.stringify(summaryPayload, null, 2), "utf8");
  460: 
  461:   let desktopReportPath = "";
  462:   try {
  463:     const deskDir = process.env.HX_DESKTOP || path.join(os.homedir(), "Desktop");
  464:     if (fs.existsSync(deskDir)) {
  465:       const safeMod = String(activeModel).replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 40);
  466:       const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
  467:       desktopReportPath = path.join(deskDir, `hx_golden_tone_report_${PROVIDER}_${safeMod}_${stamp}.json`);
  468:       fs.writeFileSync(desktopReportPath, JSON.stringify(summaryPayload, null, 2), "utf8");
  469:     }
  470:   } catch {}
  471: 
  472:   console.log("\n============================================================");
  473:   console.log(
  474:     `  SUITE SUMMARY: ${passed}/${selected.length} PASSED${avgSonicScore !== null ? ` | Avg Tone Score: ${avgSonicScore}/100` : ""} | Report: ${summaryPath}`
  475:   );
  476:   if (desktopReportPath) {
  477:     console.log(`  Desktop Report: ${desktopReportPath}`);
  478:   }
  479:   console.log("============================================================");
  480:   process.exit(passed === selected.length ? 0 : 1);
  481: }
  482: 
  483: main();
```

### `lib/server/ai-tools.ts` Slices (total 14244 lines)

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
   11: import type { SonicLintReport } from '../sonic-lint-types'
   12: import {
   13:   areChannelSiblingModels,
   14:   detectPresetInstrumentRole,
   15:   isAgouraAmpModel,
   16:   isAmpCloneModelId,
   17:   isLegacyPre350CabModelId,
   18:   isRightSlotNoCabSpecifier,
   19:   resolveLegacyPre350CabModel,
   20:   classifyAmpGainTopology,
   21:   isAmpBlockHighGainActive,
   22:   isModernHighGainAmpModel,
   23:   isOverdriveTightenerPedal,
   24:   isUnsupportedHardwareLoopOrLooperModel,
   25:   userExplicitlyRequestsDelayOscillation,
   26:   getSafeDelayFeedbackCeiling,
   27:   userRequestsPhaseInvertedRecipe,
   28:   isBassAmpModel,
   29:   isBassCabModel,
   30:   isFreeRunningOscillatorModel,
   31:   isInternalNonSelectableModel,
   32:   isModelRestrictedInIntroLicense,
   33:   isStrippedAmpPreampModel,
   34:   resolveComplementaryCabMicIndex,
   35:   resolveFullAmpHeadForPreamp,
   36:   resolveMatchingDefaultCabForAmp,
   37:   userExplicitlyRequestsDroneGenerator,
   38:   userExplicitlyRequestsIrBlock,
   39:   userExplicitlyRequestsNoCab,
   40:   userExplicitlyRequestsPreampBlock,
   41:   userMentionsIntroLicense,
   42:   DELAY_TIME_PARAM_NAMES,
   43:   getDefaultVersion,
   44:   getModel,
   45:   getSafeDefaultParamValue,
   46:   getWhammyPitchSpec,
   47:   HELIX_NOTE_SYNC_HINT,
   48:   type HelixCatalogModel,
   49:   HelixModelCategory,
   50:   isContinuousNumericParam,
   51:   isHzFrequencyParam,
   52:   isKnownMonoCollapseFxModel,
   53:   isMsStoredAsSecondsParam,
   54:   isNormalizedHzUnitMistake,
   55:   isNormalizedLevelNegativeDbMistake,
   56:   isModelAllowedForVersion,
   57:   isStereoEffectModel,
   58:   listModelsByCategory,
   59:   normalizeRoutingModelAlias,
   60:   parseHelixNoteSyncValue,
   61:   reconcileTimeEffectParams,
   62:   reconcileWhammyPitchParams,
   63:   resolveCatalogModelId,
   64:   resolveChannelSiblingModel,
   65:   resolveNumericBounds,
   66:   searchModels,
   67:   userRequestsSymmetricWhammyBar,
   68:   userRequestsWdwTopology,
   69:   userRequestsWhammyDryStart,
   70:   validateAndClampParams,
   71: } from './helix-catalog'
   72: import { applyOemAmpSwitchGuards } from './oem-amp-guards'
   73: import {
   74:   type HspBlock,
   75:   HspDocument,
   76:   type HspParamValue,
   77:   serializeHspDocument,
   78:   validateHspDocument,
   79: } from './helix-schema'
   80: // [hx-acoustic-sim-v5-6a]
   81: import {
   82:   encodeHspPreset as rawEncodeHspPreset,
   83:   HighLevelPresetSpec,
   84:   sanitizeHspFilename,
   85: } from './hsp-encoder'
   86: import { DecodedPresetSummary, decodeHspString } from './hsp-decoder'
   87: import { searchRigTone as rawSearchRigTone } from './tavily'
   88: import {
   89:   appendAcousticResearchContext,
   90:   buildAcousticSimSystemPromptDirective,
   91:   detectAcousticGuitarIntent,
   92:   enforceAcousticSimOnPresetDocument,
   93:   enforceAcousticSimOnSpec,
   94:   getActiveAcousticAuditContext,
   95:   setActiveAcousticAuditContext,
   96: } from './acoustic-sim-guard'
   97: 
   98: export {
   99:   buildAcousticSimSystemPromptDirective,
  100:   detectAcousticGuitarIntent,
  101:   enforceAcousticSimOnPresetDocument,
  102:   enforceAcousticSimOnSpec,
  103:   setActiveAcousticAuditContext,
  104: }
  105: 
```

`[lib/server/ai-tools.ts lines 981..1061]`
```ts
  981:       const mentionsFbControl =
  982:         /(?:always[-\s]*on|dry\s*kill|momentary|footswitch|on[-\s]*demand|silence\s*thresh|toggle\s+it|off\s+by\s+default)/i.test(
  983:           lowerMsg
  984:         ) &&
  985:         /feedbacker|e[-\s]*bow/i.test(lowerMsg) &&
  986:         (!hasAlwaysOnDryKill || /dry[-\s]*kill/i.test(lowerMsg))
  987:       return !mentionsFbControl
  988:     }
  989:     return true
  990:   })
  991:   if (missingNotes.length === 0) return message
  992:   const section = `\n\n### Performance & Triggering Notes\n${missingNotes.map((n) => `- ${n}`).join('\n')}`
  993:   return `${message.trimEnd()}${section}`
  994: }
  995: 
  996: export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).
  997: 
  998: Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.
  999: 
 1000: ## Platform Rules (Helix Stadium Native v1.4)
 1001: - **Hardware Compatibility & DSP**: Helix Stadium Native supports **Hardware Compatibility: Off** (lifts hardware DSP percentage limits on host CPU) and **Hardware Compatibility: On** (balances DSP across Path 1 and Path 2—placing pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
 1002: - **Exact 2-Path Coordinate Mapping (NEVER invent a 3rd "Flow 2")**: Helix Stadium Native has **ONLY 2 main signal paths**, each with an upper (A) and lower parallel (B) stereo 2-channel branch (up to **12** processing/Split/Merge slots at \`position: 1..12\` per sub-path; **24** blocks in a single Path 1A->1B serial chain; up to **48** total blocks in a 1A->1B->2A->2B super-serial chain):
 1003:   - **Path 1A** = \`flowIndex: 0, path: 0\` (block prefix \`0:bXX\`)
 1004:   - **Path 1B** = \`flowIndex: 0, path: 1\` (block prefix \`0:bXX\`)
 1005:   - **Path 2A** = \`flowIndex: 1, path: 0\` (block prefix \`1:bXX\`)
 1006:   - **Path 2B** = \`flowIndex: 1, path: 1\` (block prefix \`1:bXX\`)
 1007:   - When describing presets to the user, ALWAYS use official UI names (**Path 1A, Path 1B, Path 2A, Path 2B**) paired with exact JSON keys (\`0:bXX\` / \`1:bXX\`), and NEVER refer to \`flow[1]\` as a third flow.
 1008: - **Strict Parameter & Routing Ground Truth**: NEVER invent, guess, or estimate parameter names or numbers (e.g. Amp Gain/EQ, Cab Mic/Distance, Tremolo Speed/Depth, Reverb Decay/RoomSize) that are not explicitly present in \`[Active Helix Stadium Native Preset Context]\`. Report ONLY the exact values printed in the context. Likewise, ONLY report a Path 1B or Path 2B Input block if an explicit \`(input,Path 1B@0)\` or \`(input,Path 2B@0)\` entry appears in \`blocks\`—otherwise Path B branches directly from its \`Split\` block with no input node of its own.
 1009: - **DAW Host Insert Mode**: In Cubase, Pro Tools, and Logic Pro, inserting Stadium Native as **Mono>Mono** sums final output to mono regardless of stereo blocks; use **Mono>Stereo** or a stereo track to preserve stereo imaging.
 1010: - **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.
 1011: 
 1012: ## Required Workflow
 1013: 1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
 1014: 2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
 1015:    - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
 1016:    - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
 1017:    - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
 1018: 3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
 1019: 4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.
 1020: 
 1021: ## Signal-Chain Best Practices (Official v1.4 Mono/Stereo Rules)
 1022: - **Mono-Only Blocks (Collapse Preceding Stereo to Mono)**: All **Amp**, **Preamp**, **Poly** (e.g. \`L6SPB_PolyWham\`, \`VIC_DelayPolySustain\`), **Clone**, and any \`*Mono\` effect blocks are mono-only and collapse any preceding stereo signal on the same Path to mono. Keep pre-amp FX strictly \`*Mono\` (Wah / Pitch / Compressor / Overdrive / Fuzz) before an Amp/Preamp/Clone.
 1023: - **Legacy Subcategory Mono/Stereo Behavior**: Legacy Distortion, Dynamics, and Pitch/Synth models are **mono**; Legacy Modulation & Delay models **vary** (mono, stereo, or mono-in/stereo-out, and adjusting \`Mix\` can narrow the incoming stereo image); Legacy Filter and Reverb models are **stereo**.
 1024: - **Whammy Pitch Rules (\`L6SPB_PolyWham\` \`-36..+24\`, \`HD2_PitchPitchWhamMono\`/\`Stereo\` \`-24..+24\`, whole integers only, \`0\`=original pitch)**:
 1025:   - **Standard Detune / Directional Sweep (Default)**: ONE endpoint (\`Heel\`/\`HeelShift\` or \`Toe\`/\`ToeShift\`) MUST ALWAYS be \`0\` (original pitch) and the other set to the integer shift (\`-1\`=Eb, \`-2\`=D Std, \`+12\`=+1 oct UP, \`+24\`=+2 oct UP — e.g. Tom Morello's "Like a Stone" solo sweeps **+24 UP**, never -24). Park \`Pedal\`/\`Position\` on the active shifted endpoint (\`1\` for Toe shift, \`0\` for Heel shift) with \`Mix: 1.0\`.
 1026:   - **Symmetric Floating Whammy Bar (Manual Opt-In Only)**: ONLY when the user explicitly requests an equally distributed / symmetric / floating whammy-bar setup centered at original pitch (e.g. \`-12\` to \`+12\` or \`-6\` to \`+6\`), set equal opposite integers (\`Heel: -N\`, \`Toe: +N\`) and \`Pedal\`/\`Position: 0.5\` (50% center = original pitch).
 1027: - **Amp, Preamp & Agoura™ Deep-Feel Rules (v1.5, always mono)**:
 1028:   - **Agoura vs. Legacy HX Amps & Hardware Limit**: Prefer \`Agoura_Amp*\` models for highest sonic detail and responsiveness; \`Legacy\` HX amps (\`HD2_Amp*\`) use considerably less DSP when DSP conservation or classic HX voicing is requested. Under **Hardware Compatibility: On**, keep at most **2 Amp/Preamp/Clone blocks per path** and **4 max per preset** (Hardware Compatibility: Off lifts this cap for Native-only presets). **Proxy™ Clones** support Amp, Amp+Cab, Preamp, and Distortion Clones.
 1029:   - **Multi-Channel Agoura Switching (\`Channel\`)**: Many Agoura amps include 2+ amp channels baked into a single block—select \`Channel\` directly rather than stacking duplicate amps when switching voicings.
 1030:   - **\`Master\` vs. \`Level\` / \`ChVol\` & Preamp Volume**: \`Master\` is highly interactive with all other amp controls and drives power-tube saturation/feel; \`Level\` (or \`ChVol\`) adjusts overall output volume cleanly with minimum coloration—use \`Level\` to balance loudness between presets. Preamp models (\`HD2_Preamp*\`) vary widely in output volume by circuit; adjust \`Drive\`/\`Volume\` accordingly.
 1031:   - **Agoura & Tube Power-Amp Deep-Feel Controls**:
 1032:     - **\`Hype\`** (Agoura-only): \`0.0\` = 100% authentic original amp accuracy; raising \`Hype\` (\`0.15–0.35\`) tightens lows, smooths highs, and feels fuller/more forgiving at the expense of vintage accuracy. Avoid \`Hype > 0.75\` unless the user explicitly asks for heavy/max Hype.
 1033:     - **\`Sag\`**: Power-supply droop/compression under hard pick attack—set **lower** (\`0.15–0.35\`) for tight modern metal responsiveness and **higher** (\`0.55–0.75\`) for spongy vintage touch dynamics and sustain.
 1034:     - **\`Bias\` & \`BiasX\` (\`Bias X\`)**: \`Bias\` shifts power-tube tonality/distortion character; \`BiasX\` (Bias Excursion, highly reactive with \`Drive\` and \`Master\`) sets low (\`0.20–0.35\`) for tighter feel and high (\`0.55–0.75\`) for more power-tube compression.
 1035:     - **\`ZPrePost\` (\`Z PrePost\`)**: Places speaker-impedance negative feedback—**higher** values apply impedance interaction at the power-amp output (**Post**), **lower** values feed more interaction back to the power-amp input (**Pre**).
 1036:     - **\`Hum\` & \`Ripple\`**: Inject subtle 60 Hz preamp heater hum and 120 Hz rectified AC power-supply ripple for vintage distorted tube realism; keep low (\`<= 0.15\`) on clean, ambient, and tight modern high-gain presets unless vintage grit is requested.
 1037: - **Cab Routing, Cab IRs & Haas / Air-Delay Rules**:
 1038:   - **Single Cab (1 slot used) & Universal Cut Rules**: Sums incoming signal to **mono input -> panned stereo output**. Keep \`Pan: 0.5\` (center) for standard single-cab chains, use \`Distance\` from \`1.00"\` to \`12.00"\` in \`0.25"\` (\`1/4"\`) increments, \`Angle\` at \`0\` (\`0°\` on-axis) or \`45\` (\`45°\` off-axis), \`LowCut\` (\`80–100 Hz\` electric guitar / \`30–45 Hz\` bass to clear rumble), \`HighCut\` (\`7500–8500 Hz\` on high-gain guitar to eliminate digital fizz / \`8500–10500 Hz\` on cleans), and \`Delay: 0\` (\`0.0 ms\` default, or \`"Auto"\` for air-path delay); place \`*Stereo\` FX **after** a Single Cab.
 1039:   - **Dual Cab Complementary Mics & Mono-Safe Haas (\`dualCabSlot\` / \`slotIndex: 0 | 1\`)**: A Cab block holds any two of Guitar Cab, Bass Cab, or Cab IR (\`HX2_ImpulseResponseWithPan\`) and runs **stereo input -> stereo output**. Pan \`slot[0]\` Left (\`0.0\`–\`0.25\`) and \`slot[1]\` Right (\`0.75\`–\`1.0\`), and on same-cab Dual Cabs ALWAYS pair **complementary mics** (Guitar: Dynamic \`57/421/906\` + Ribbon \`121/160/4038\` or Condenser \`414/47/67\`, with varied \`Distance\`/\`Angle\`; Bass: Dynamic \`421/52/112/D6\` + \`4038 Ribbon\` or \`47 Cond FET\`—Bass Cabs have no 121 Ribbon). Keep \`slot[0]\` \`Delay: 0\`; only add \`8–22 ms\` (\`0.008–0.022 s\`) Haas delay on \`slot[1]\` for **stereo** playback (keep \`Delay: 0\` when targeting mono PA/FOH/single-speaker rigs to prevent comb filtering). **\`NO CAB\` (\`HD2_CabMicIr_NoCab\`) is valid ONLY on the right slot (\`slotIndex: 1\`)**.
 1040:   - **Cab IRs, \`Mix: 1.0\`, Phase Polarity & Amp/Cab Links**: Cab IRs load \`.wav\` files (2048-sample, 48 kHz, 32-bit float mono; \`.hir\` unsupported). Leave Cab IR \`Mix: 1.0\` (100% wet) for electric guitar/bass cabinets—only blend \`Mix < 1.0\` for acoustic body-resonance IRs. Flip IR \`Polarity: true\` (\`Inverted\`) whenever blending a Cab + 3rd-party Cab IR (or two different vendor IRs) sounds thin. \`Amp>Cab Link\` recalls a matched left-slot cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and \`Cab>Cab Link\` mirrors left-slot cab changes to the right slot.
 1041: - **Stereo FX Placement, Pre-Amp Modulation & Multi-Position EQ**:
 1042:   - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Cab (or between a mono Amp and a L/R-panned Dual Cab).
 1043:   - **Pre-Amp Modulation & Multi-Stage EQ (\`v1.4\` Manual Rules)**: Vintage swirl modulations (Phaser, Uni-Vibe, Flanger, Tremolo) also work musically **before** the Amp when kept strictly \`*Mono\`, and **multiple EQ blocks** may be placed at different stages (e.g. a \`*Mono\` EQ pre-amp to tighten lows/mid-push into overdrive plus a \`*Stereo\` Parametric/Graphic EQ post-cab for final mix sculpting).
 1044:   - **Conditional Input Gate, Input \`Trim: 0.0 dB\` Accuracy, Default Wah Bypass & Unity Cab Pairing**: Keep \`Trim: 0\` dB on \`C63_InputHost\` unless explicitly adjusting hot/weak DAW input—per official v1.5 docs, non-zero \`Trim\` boosts/attenuates into the first block and alters modeling response. Enable \`inputParams\` (\`{ noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 }\`) on \`C63_InputHost\` **ONLY** for high-gain / boosted rock-metal rigs—keep \`noiseGate: false\` on clean, vintage crunch, EBow, natural feedback, and ambient swell presets so sustain tails are never chopped. Keep Wah blocks bypassed (\`enabled: false\`) by default unless the user explicitly asks for an active, cocked, or fixed wah tone. Always pair an \`Amp\` with a matching \`Cab\` (\`HD2_CabMicIr_*WithPan\` at \`Level: 0\` dB, \`LowCut: 80–100\` Hz guitar / \`30–45\` Hz bass; Single Cab strictly \`Pan: 0.5, Delay: 0\`) unless amp-only / external IR is requested.
 1045:   - **Acoustic Guitar / \`Acoustic Sim\` Presets**: For electric-to-acoustic or direct acoustic tones, use \`L6SPB_AcousGtrSimStereo\` (or \`L6SPB_AcousGtrSimMono\`; \`Mode\`: \`0\`=Standard, \`1\`=Jumbo, \`2\`=Enhanced, \`3\`=Piezo) directly **without** a guitar amp or guitar cab—pair with \`HX2_CompressorLAStudioCompMono\`/\`Stereo\`, \`HX2_EQParametricStereo\`, subtle stereo chorus, and \`VIC_DynPlateStereo\`. Never confuse \`HD2_AmpWoodyBlue\` (an Acoustic 360 bass amp) with an acoustic guitar amp.
 1046:   - **Full Amp Heads vs. \`HD2_Preamp*\`, Guitar vs. Bass Matching, & Synth/IR Blocks**:
 1047:     - Always choose full \`Agoura_Amp*\` or \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` blocks unless the user explicitly asks for a preamp-only / external power-amp / FX-return chain (or \`HD2_PreampVintagePre\` Studio Tube Pre for mic/DI warmth).
 1048:     - Match instrument roles strictly: pair dedicated bass heads (\`Agua\`, \`Ampeg\`, \`SVT\`, \`SVBeast\`, \`TucknGo\`, \`CaliBass\`, \`Cali400\`, \`GCougar\`, \`DelSol\`, \`MandarinPlus200\`, \`WoodyBlue\`) with bass cabs (\`8x10SVTAV\`, \`4x10AmpegPro\`, \`4x10Garden\`, \`6x10CaliPower\`, \`1x15AmpegB15\`, \`1x12Epicenter\`, \`2x15Brute\`, keeping \`LowCut <= 45 Hz\`), and never put bass heads/cabs on electric guitar rigs unless explicitly named.
 1049:     - Never use \`HD2_Synth3NoteGenerator*\` or \`HD2_Synth4OSCGenerator*\` for guitar synth pads/swells—they are continuous free-running drone oscillators! Use guitar-tracked \`HD2_SynthSubtractiveStereo\`, \`HD2_FM4SynthString\`, or \`HX2_CompressorAutoSwell*\` + \`VIC_DelayPolySustain\` / shimmer reverb instead.
 1050:     - Always prefer built-in \`HD2_CabMicIr_*WithPan\` cabs over \`HX2_ImpulseResponseWithPan\` (which requires the user to load an external \`.wav\` IR file in the plugin) unless an external IR loader block was explicitly requested.
 1051:   - **Stage 4 Tone-Engineering Enforcements (4CM/Looper, High-Gain Boosts, >12-Block Bridging, & Feedback/Phase Safety)**:
 1052:     - **DAW Plugin Boundary (No 4CM / Send-Return / Looper Blocks)**: Helix Stadium Native has no physical 1/4" FX Loop jacks or verified Looper blocks in \`.hsp\` generation—never emit \`HD2_FXLoop*\`, \`Send\`, \`Return\`, or \`Looper\` blocks; advise routing external hardware inserts or loopers on the DAW host track.
 1053:     - **High-Gain Boost Staging & Input Gate**: When boosting a high-gain amp (\`EVPanama\`, \`Revv\`, \`GermanUbersonic\`, \`CaliRectifire\`, \`DasBenzin\`, \`OmegaGrano\`, \`PlacaterDirty\`, \`SoloLeadOD\`) with an overdrive (\`Scream808\`, \`Minotaur\`, \`HorizonDrive\`, \`Pillars\`, \`StuporOD\`), dial the pedal as a clean tightener (\`Gain\`/\`Drive: 0.05–0.25\`, \`Level: 0.70–0.85\`), keep amp \`Drive\` tight (\`0.55–0.78\`), and enable \`inputParams: { noiseGate: true, threshold: -48, decay: 0.1 }\`.
 1054:     - **Chain Gain-Staging, 4-Class \`Master\` vs. \`ChVol\`/\`Level\`, GSG100 & v1.3/v1.4 Agoura Amp Nuances**: Keep \`Master\` controlled (\`0.35–0.55\`) on preamp-driven modern high-gain heads AND on \`HD2_AmpGSG100\` (whose 100W power stage turns harsh when cranked), while vintage non-master & boutique crunch amps (Plexi, \`Brit SL100\`, \`Matchstick 30\`, \`Prosecutor\`, Tweed, AC30) may run higher \`Master\` (\`0.65–0.85\`) for authentic power-tube saturation; use \`ChVol\`/\`Level\` for clean loudness matching.
 1055:       - **\`Brit SL100\` (v1.4)**: Combines 4 Superlead eras (\`Era\`: \`'67\`, \`'68\`, \`'70\`, \`'71\`) × 3 channels (\`Normal\`, \`Bright\`, \`Jumped\`); later eras add preamp gain, tighter bass, and upper-mid crunch. \`BrightCap\` adds treble bleed on \`Brt Drive\` at lower gain (no effect on \`Normal\`); inactive \`Nrm/Brt Drive\` can subtly bleed into the active channel.
 1056:       - **\`Omega Granophyre\` (v1.4)**: \`Jack\` (\`Low\`/\`High\`), \`Voice\` (lower vs. higher Mid focus), \`NFB\` (\`Open\` smoother/darker vs. \`Closed\` tighter/more aggressive), \`Depth\`, and inverse \`Volume\` vs. \`Master\` balance (low \`Volume\` + higher \`Master\` = big chunky lows; high \`Volume\` + lower \`Master\` = darker midrange grit).
 1057:       - **\`Prosecutor\` (v1.4)**: Agoura evolution of the Line 6 Litigator (smooth, touch-sensitive boutique crunch/overdrive, not a metal amp).
 1058:       - **\`Matchstick 30\` (v1.3)**: \`Ch 1\` (Bass/Treble), \`Ch 2\` (6-position \`Ch2 Tone\` thin-to-thick envelope), or \`Jumped\`, plus normalized \`High Cut\`.
 1059:       - **\`Mandarin Rock 3\` (v1.3)**: \`Normal\` vs. \`Overdrive\` channels, \`OD Master\` (OD channel power saturation), and \`Attenuator\` (trims signal between phase inverter and power tubes).
 1060:       - **\`HD2_AmpGSG100\` & Multi-Drive Stacking**: On GSG100, \`FETBoost\` (+7–9 dB), \`Drive\`, \`PAB\` (bypasses Bass/Mid/Treble), and \`ODSwitch\`/\`ODDrive\` cascade in series—avoid stacking hot pedals over all 4 stages and keep \`PAB: false\` when dialing Bass/Mid EQ. When stacking 2+ pre-amp drives, run the upstream pedal as a clean boost (\`Gain <= 0.25\`, \`Level >= 0.75\`) unless wall-of-fuzz/doom is requested, and keep cumulative post-amp/cab/EQ/output dB trims near \`0 dB\` unity.
 1061:     - **12-Slot Grid Bridging, Safe Delay Feedback, & Parallel Phase**: Bridge chains exceeding 12 blocks across Path 1 -> Path 2 (\`P35_OutputPath2A\` -> \`C63_InputNone\`), keep delay \`Feedback <= 0.85\` (\`<= 0.48\` on \`Cosmos Echo\`, which self-oscillates around 50%) unless self-oscillation is requested, set \`Mix: 1.0\` on parallel Path B Delay/Reverb loops when Path A is dry, and never leave an empty raw-DI parallel Path B across an electric guitar Amp+Cab. On distorted rigs, place non-poly monophonic harmonizers (\`Twin Harmony\`, \`Simple Pitch\`, \`Dual Pitch\`) **after distortion (between Amp and Cab)** for clean tracking, and route any intentionally requested \`3 Note Generator\` / \`4 OSC Generator\` drone onto a **parallel Path B** branch (\`DryLevel: -60 dB\`).
```

`[lib/server/ai-tools.ts lines 6310..6390]`
```ts
 6310: }
 6311: 
 6312: /**
 6313:  * Official v1.4 manual rule: Adding an Amp pairs a matching Cab block by default unless the user
 6314:  * explicitly disables cab pairing ("no cab", "amp only", "external IR") or already placed a cab/IR.
 6315:  * Also filters Intro-restricted categories when the user states they run Helix Stadium Native Intro.
 6316:  */
 6317: /**
 6318:  * Stage 3A-3D Pre-Encode Enforcement:
 6319:  * - 3A: Promotes stripped `HD2_Preamp*` blocks to full `HD2_Amp*` heads unless preamp-only was requested.
 6320:  * - 3B: Enforces Guitar vs. Bass amp/cab role matching and preserves low-end bass cab LowCut (<= 45 Hz).
 6321:  * - 3C: Replaces unrequested free-running `3 Note Generator` / `4 OSC Generator` drone synths with guitar-tracked synths.
 6322:  * - 3D: Replaces unrequested empty `HX2_ImpulseResponseWithPan` IR blocks with built-in `HD2_CabMicIr_*WithPan` cabs
 6323:  *       (or emits a `.wav` IR reminder warning when an external IR loader was explicitly requested).
 6324:  */
 6325: export function enforceStage3BlockReadinessOnFlows(
 6326:   spec: HighLevelPresetSpec,
 6327:   userIntentText: string,
 6328:   targetVersion: string,
 6329:   warnings: string[]
 6330: ): void {
 6331:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6332: 
 6333:   const allowPreampOnly = userExplicitlyRequestsPreampBlock(userIntentText)
 6334:   const allowDroneOsc = userExplicitlyRequestsDroneGenerator(userIntentText)
 6335:   const allowIrBlock = userExplicitlyRequestsIrBlock(userIntentText)
 6336:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6337:   const userExplicitlySetHzCut = /\b(?:low\s*cut|high[-\s]*pass|hpf)\s*(?:at|to|:|=)?\s*\d+\s*hz\b/i.test(
 6338:     userIntentText
 6339:   )
 6340:   const userNamedGuitarCabOnBass = /\b(?:4x12|2x12|1x12\s*(?:us|blue|cali|open|fullerton|grammatico)|greenback|brit\s*v30|uber\s*v30)\b/i.test(
 6341:     userIntentText
 6342:   )
 6343:   const userNamedBassCabOnGuitar = /\b(?:8x10|1x15|6x10|4x10\s*(?:ampeg|garden)|svt|epifani|epicenter|calipower|2x15\s*brute)\b/i.test(
 6344:     userIntentText
 6345:   )
 6346: 
 6347:   for (const fl of spec.flows) {
 6348:     if (!fl || !Array.isArray(fl.blocks)) continue
 6349: 
 6350:     // Pass 1: 3A (Preamp -> Full Amp), 3C (Free-running Drone -> Guitar-tracked Synth), & Guitar WoodyBlue fix
 6351:     for (let i = 0; i < fl.blocks.length; i++) {
 6352:       const blk = fl.blocks[i]
 6353:       if (!blk || typeof blk.modelId !== 'string') continue
 6354: 
 6355:       if (!allowPreampOnly && isStrippedAmpPreampModel(blk.modelId)) {
 6356:         const fullAmpId = resolveFullAmpHeadForPreamp(blk.modelId, targetVersion)
 6357:         if (fullAmpId) {
 6358:           warnings.push(
 6359:             `Promoted stripped preamp "${blk.modelId}" to full amp head "${fullAmpId}" (specify "preamp block only" to omit power-amp modeling).`
 6360:           )
 6361:           blk.modelId = fullAmpId
 6362:           blk.type = 'amp'
 6363:         }
 6364:       }
 6365: 
 6366:       if (
 6367:         instrumentRole === 'guitar' &&
 6368:         /^HD2_(?:Amp|Preamp)WoodyBlue$/i.test(blk.modelId) &&
 6369:         !/\b(?:woody|acoustic\s*360)\b/i.test(userIntentText)
 6370:       ) {
 6371:         if (/\bacoustic\b/i.test(userIntentText)) {
 6372:           warnings.push(
 6373:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with direct "L6SPB_AcousGtrSimStereo" for acoustic guitar.`
 6374:           )
 6375:           blk.modelId = 'L6SPB_AcousGtrSimStereo'
 6376:           blk.type = 'fx'
 6377:           blk.params = { Mode: 1, Body: 0.55, Top: 0.65, Shimmer: 0.35 }
 6378:         } else {
 6379:           warnings.push(
 6380:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with clean guitar amp "Agoura_AmpUSDoubleBlack".`
 6381:           )
 6382:           blk.modelId = 'Agoura_AmpUSDoubleBlack'
 6383:           blk.type = 'amp'
 6384:           blk.params = {}
 6385:         }
 6386:       }
 6387: 
 6388:       if (!allowDroneOsc && isFreeRunningOscillatorModel(blk.modelId)) {
 6389:         const hasDownstreamAmp = fl.blocks
 6390:           .slice(i + 1)
```

`[lib/server/ai-tools.ts lines 6552..6632]`
```ts
 6552:           const matchedGtrCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
 6553:           warnings.push(
 6554:             `Replaced bass cab "${blk.modelId}" with matching guitar cab "${matchedGtrCab}" for guitar amp "${primaryFlowAmpId}".`
 6555:           )
 6556:           blk.modelId = matchedGtrCab
 6557:         }
 6558:         if (blk.dualCabSlot && isBassCabModel(blk.dualCabSlot.modelId)) {
 6559:           const secondGtrAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
 6560:           blk.dualCabSlot.modelId = resolveMatchingDefaultCabForAmp(secondGtrAmpId, targetVersion)
 6561:         }
 6562:       }
 6563:     }
 6564:   }
 6565: }
 6566: 
 6567: export function ensureMatchingCabForGeneratedFlows(
 6568:   spec: HighLevelPresetSpec,
 6569:   userIntentText: string,
 6570:   targetVersion: string,
 6571:   warnings: string[]
 6572: ): void {
 6573:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6574: 
 6575:   if (userMentionsIntroLicense(userIntentText)) {
 6576:     for (const fl of spec.flows) {
 6577:       if (!fl || !Array.isArray(fl.blocks)) continue
 6578:       const kept: typeof fl.blocks = []
 6579:       for (const blk of fl.blocks) {
 6580:         if (blk && typeof blk.modelId === 'string' && isModelRestrictedInIntroLicense(blk.modelId)) {
 6581:           warnings.push(
 6582:             `Omitted Intro-restricted model "${blk.modelId}" (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro).`
 6583:           )
 6584:           continue
 6585:         }
 6586:         kept.push(blk)
 6587:       }
 6588:       fl.blocks = kept
 6589:     }
 6590:   }
 6591: 
 6592:   if (userExplicitlyRequestsNoCab(userIntentText)) return
 6593: 
 6594:   const isCabOrIrBlock = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6595:     if (!b || typeof b.modelId !== 'string') return false
 6596:     if (b.type === 'cab' || b.type === 'ir') return true
 6597:     const m = getModel(b.modelId)
 6598:     if (m && (m.type === 'cab' || m.category === 'cab')) return true
 6599:     return /cabmicir|impulseresponse/i.test(b.modelId)
 6600:   }
 6601: 
 6602:   const isFullAmpHead = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6603:     if (!b || typeof b.modelId !== 'string') return false
 6604:     if (/preamp/i.test(b.modelId)) return false
 6605:     if (b.type === 'amp') return true
 6606:     const m = getModel(b.modelId)
 6607:     if (m && (m.type === 'amp' || m.category === 'amp')) return true
 6608:     return /^(?:Agoura|HD2)_Amp/i.test(b.modelId)
 6609:   }
 6610: 
 6611:   const presetAlreadyHasCab = spec.flows.some(
 6612:     (fl) => fl && Array.isArray(fl.blocks) && fl.blocks.some(isCabOrIrBlock)
 6613:   )
 6614:   if (presetAlreadyHasCab) return
 6615: 
 6616:   for (const fl of spec.flows) {
 6617:     if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length >= 12) continue
 6618:     const ampIndices: number[] = []
 6619:     fl.blocks.forEach((b, idx) => {
 6620:       if (isFullAmpHead(b)) ampIndices.push(idx)
 6621:     })
 6622:     if (ampIndices.length === 0) continue
 6623: 
 6624:     const joinIdx = fl.blocks.findIndex(
 6625:       (b) =>
 6626:         b &&
 6627:         (b.type === 'join' ||
 6628:           normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 6629:     )
 6630:     if (ampIndices.length >= 2 && joinIdx > ampIndices[0]) {
 6631:       const ampA = fl.blocks[ampIndices[0]]
 6632:       const ampB = fl.blocks[ampIndices[1]]
```

`[lib/server/ai-tools.ts lines 6703..6783]`
```ts
 6703: }
 6704: 
 6705: /**
 6706:  * Shared `generate_helix_preset` execution pipeline used by both live chat and offline replay
 6707:  * (`scripts/replay-chat-log.ts`) so replay runs the exact same Join Level/Pan, Delay SyncSelect2,
 6708:  * Whammy, Auto-Cab, and Intro-license guards as live generation.
 6709:  */
 6710: /**
 6711:  * Stage 4B & 4D Tone-Safety Pre-Encode Enforcement:
 6712:  * - 4B: Auto-engages `C63_InputHost` `noiseGate: true` (`threshold: -48 dB`) on modern high-gain rigs and
 6713:  *       stages pre-amp overdrive tighteners (`Gain: 0.15`, `Level >= 0.75`, amp `Drive <= 0.75`) when maxed out.
 6714:  * - 4D: Caps runaway delay `Feedback` (`> 0.88` -> `0.85`) unless self-oscillation is requested, removes or
 6715:  *       populates empty raw-DI parallel branches across electric guitar Amps, and enforces `Mix: 1.0` kill-dry
 6716:  *       on parallel Path B wet loops when Path A is a dry pass-through wire.
 6717:  */
 6718: export function enforceStage4ToneSafetyOnFlows(
 6719:   spec: HighLevelPresetSpec,
 6720:   userIntentText: string,
 6721:   targetVersion: string,
 6722:   warnings: string[]
 6723: ): void {
 6724:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6725: 
 6726:   const toNormKnob = (raw: unknown): number | undefined => {
 6727:     const n = typeof raw === 'number' ? raw : Number(raw)
 6728:     if (!Number.isFinite(n) || n < 0) return undefined
 6729:     if (n > 10 && n <= 100) return n / 100
 6730:     if (n > 1 && n <= 10) return n / 10
 6731:     return n
 6732:   }
 6733: 
 6734:   const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userIntentText)
 6735:   const userDisabledGate =
 6736:     /\b(?:no\s+(?:noise\s+)?gate|without\s+(?:a\s+)?(?:noise\s+)?gate|(?:noise\s+)?gate\s+(?:off|disabled|false))\b/i.test(
 6737:       userIntentText
 6738:     )
 6739:   const userExplicitPedalGain =
 6740:     /\b(?:scream(?:er)?|808|overdrive|ts[-\s]*[89]|boost|minotaur|horizon|pillars|plumes|sd[-\s]*1)\b[^.\n]{0,45}\b(?:gain|drive)\s*(?:at|to|:|=)\s*(?:0\.[4-9]|1(?:\.0)?\b|[4-9](?:\.\d)?\b|10\b|[4-9]\d%|100%)/i.test(
 6741:       userIntentText
 6742:     )
 6743:   const userExplicitMaxAmpDrive =
 6744:     /\b(?:amp|5150|panama|revv|rectif|diezel|benzin|ubersonic|omega|granophyre|vitriol|placater|slo|lead)\b[^.\n]{0,45}\b(?:gain|drive|pregain)\s*(?:at|to|:|=)\s*(?:0\.9\d*|1(?:\.0)?\b|9(?:\.\d)?\b|10\b|9\d%|100%)/i.test(
 6745:       userIntentText
 6746:     )
 6747:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6748:   const wantsRawDi = /\b(?:dry\s+di|raw\s+di|direct\s+di|clean\s+di|unprocessed\s+dry)\b/i.test(
 6749:     userIntentText
 6750:   )
 6751:   const wantsParallelClean =
 6752:     /\b(?:parallel\s+clean|clean\s+(?:and|&|\+|with|in\s+parallel)\s+(?:dirty|high[-\s]*gain|distort|crunch|overdrive)|blend\s+(?:a\s+)?clean)\b/i.test(
 6753:       userIntentText
 6754:     )
 6755:   const wantsPartialParallelMix =
 6756:     /\b(?:path\s*b|parallel)\b[^.\n]{0,40}\bmix\s*(?:at|to|:|=)?\s*(?:[1-8]?\d%|0\.[1-8])/i.test(
 6757:       userIntentText
 6758:     )
 6759: 
 6760:   const wantsEbowGen = userRequestsEbowFeedback(userIntentText)
 6761:   const wantsFbOnGen = userExplicitlyRequestsFeedbackerOn(userIntentText)
 6762:   const wantsPolyOnGen = userExplicitlyRequestsPolySustainOn(userIntentText)
 6763:   const wantsMaxFbGainGen =
 6764:     /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
 6765:       userIntentText
 6766:     )
 6767: 
 6768:   spec.flows.forEach((fl, flowIdx) => {
 6769:     if (!fl || !Array.isArray(fl.blocks)) return
 6770: 
 6771:     // Stage B Playbook Couplings on fresh generation:
 6772:     // - VIC_DelayPolySustain: bypassed (OFF) by default with Trails=true unless explicitly requested ON
 6773:     // - VIC_FeedbackSim: Always ON + DryCtrl=2 for EBow; OFF by default for on-demand feedback unless explicitly requested ON
 6774:     // - HD2_AmpGSG100: ODDrive/ODLevel auto-enables ODSwitch=true
 6775:     for (const blk of fl.blocks) {
 6776:       if (!blk || typeof blk.modelId !== 'string') continue
 6777:       if (blk.modelId === 'VIC_DelayPolySustain') {
 6778:         const pp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
 6779:         if (!wantsPolyOnGen) {
 6780:           if (blk.enabled !== false) {
 6781:             warnings.push(
 6782:               'Loaded VIC_DelayPolySustain bypassed (OFF) by default so you can strike a note/chord first and manually engage freeze (deactivating fades out via Trails=true).'
 6783:             )
```

`[lib/server/ai-tools.ts lines 8838..8918]`
```ts
 8838:       }
 8839:     }
 8840:   }
 8841: }
 8842: 
 8843: /**
 8844:  * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 8845:  * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 8846:  * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 8847:  * and W/D/W to the W/D/W compiler).
 8848:  */
 8849: /**
 8850:  * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 8851:  * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 8852:  */
 8853: export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
 8854:   if (Array.isArray(raw)) return raw
 8855:   if (typeof raw !== 'string') return undefined
 8856:   let s = raw.trim()
 8857:   const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
 8858:   if (fence) s = fence[1].trim()
 8859:   const start = s.indexOf('[')
 8860:   if (start < 0) return undefined
 8861: 
 8862:   const out: string[] = []
 8863:   const stack: Array<'[' | '{'> = []
 8864:   let inStr = false
 8865:   let esc = false
 8866: 
 8867:   for (let i = start; i < s.length; i++) {
 8868:     const ch = s[i]
 8869:     if (inStr) {
 8870:       out.push(ch)
 8871:       if (esc) {
 8872:         esc = false
 8873:       } else if (ch === '\\') {
 8874:         esc = true
 8875:       } else if (ch === '"') {
 8876:         inStr = false
 8877:       }
 8878:       continue
 8879:     }
 8880:     if (ch === '"') {
 8881:       inStr = true
 8882:       out.push(ch)
 8883:       continue
 8884:     }
 8885:     if (ch === '[' || ch === '{') {
 8886:       stack.push(ch)
 8887:       out.push(ch)
 8888:       continue
 8889:     }
 8890:     if (ch === ']' || ch === '}') {
 8891:       if (stack.length === 0) continue
 8892:       const top = stack[stack.length - 1]
 8893:       const expected = top === '[' ? ']' : '}'
 8894:       if (ch === expected) {
 8895:         // Heal premature top-level `], {` or `}}]}, {` mid-array so trailing bare blocks / sub-flows are never truncated
 8896:         if (ch === ']' && stack.length === 1) {
 8897:           const rest = s.slice(i + 1).replace(/^[\s\}]+/, '')
 8898:           if (rest.startsWith(',') && rest.slice(1).trimStart().charCodeAt(0) === 123) {
 8899:             continue
 8900:           }
 8901:         }
 8902:         stack.pop()
 8903:         out.push(ch)
 8904:         if (stack.length === 0) {
 8905:           try {
 8906:             const parsed = JSON.parse(out.join(''))
 8907:             if (Array.isArray(parsed)) return parsed
 8908:           } catch {
 8909:             return undefined
 8910:           }
 8911:           return undefined
 8912:         }
 8913:       } else {
 8914:         // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
 8915:         continue
 8916:       }
 8917:       continue
 8918:     }
```

`[lib/server/ai-tools.ts lines 9036..9116]`
```ts
 9036:     flows.length === 2 &&
 9037:     hasSplitOrJoin(flows[0]) &&
 9038:     isCompanionBranchFor(flows[0], flows[1]) &&
 9039:     getBlks(flows[1]).some((b) => {
 9040:       const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
 9041:       return !isEndpointMid(mid) && (b?.type === 'amp' || getModel(mid)?.category === 'amp')
 9042:     })
 9043:   ) {
 9044:     const merged0 = mergePair(flows[0], flows[1])
 9045:     if (/^P35_OutputPath2/i.test(String(merged0.outputModelId ?? ''))) merged0.outputModelId = 'C63_OutputHost'
 9046:     return [merged0]
 9047:   }
 9048:   return flows
 9049: }
 9050: 
 9051: export function compileDeterministicAdvancedSplits(
 9052:   rawSpec: Record<string, unknown>,
 9053:   userText: string,
 9054:   opts?: { targetVersion?: string; inspectedModelIds?: string[] }
 9055: ): string[] {
 9056:   const warnings: string[] = []
 9057:   if (!rawSpec || typeof rawSpec !== 'object') return warnings
 9058:   if (!Array.isArray(rawSpec.flows)) {
 9059:     const recovered = extractBalancedJsonArray(rawSpec.flows)
 9060:     if (Array.isArray(recovered)) {
 9061:       rawSpec.flows = recovered
 9062:     }
 9063:   }
 9064:   if (Array.isArray(rawSpec.flows)) {
 9065:     rawSpec.flows = coalesceParallelSubflows(rawSpec.flows)
 9066:   }
 9067:   const flows = rawSpec.flows
 9068:   if (!Array.isArray(flows) || flows.length === 0) return warnings
 9069:   const clean = stripPresetContext(userText || '').trim()
 9070:   if (!clean) return warnings
 9071: 
 9072:   const targetVer = opts?.targetVersion ?? '1.3.3.1'
 9073:   // [hx-audit-d3-1-to-5-v4-6]
 9074:   const inspectedList = (Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []).map(
 9075:     (id) => resolveCatalogModelId(id) ?? id
 9076:   )
 9077: 
 9078:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 9079:   const isWdw =
 9080:     topo === 'wdw' ||
 9081:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 9082:   if (isWdw) return warnings
 9083: 
 9084:   const wantsMultiInputs =
 9085:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 9086:       clean
 9087:     )
 9088:   if (wantsMultiInputs) return warnings
 9089: 
 9090:   const wantsSuperSerial =
 9091:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 9092:   if (wantsSuperSerial) return warnings
 9093: 
 9094:   const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
 9095:     if (!b || typeof b !== 'object') return false
 9096:     const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
 9097:     return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
 9098:   }
 9099:   const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
 9100:     if (!b || typeof b !== 'object') return false
 9101:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 9102:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 9103:   }
 9104:   const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
 9105:     if (!b || typeof b !== 'object') return false
 9106:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 9107:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 9108:   }
 9109:   const getBlkCat = (b: Record<string, unknown> | undefined): string => {
 9110:     if (!b || typeof b !== 'object') return ''
 9111:     return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
 9112:   }
 9113:   const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
 9114:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
 9115:   const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
 9116:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))
```

`[lib/server/ai-tools.ts lines 9562..9642]`
```ts
 9562:       buildLoopJoin(0),
 9563:       ...coreShared,
 9564:       buildLoopSplit(1),
 9565:       ...loop2A,
 9566:       ...loop2B,
 9567:       buildLoopJoin(1),
 9568:     ]
 9569:     warnings.push(
 9570:       'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
 9571:     )
 9572:   }
 9573: 
 9574:   return warnings
 9575: }
 9576: 
 9577: export function validateAdvancedSplitSaveInvariants(
 9578:   rawSpec: Record<string, unknown>,
 9579:   userText: string
 9580: ): string | undefined {
 9581:   if (!rawSpec || typeof rawSpec !== 'object') return undefined
 9582:   const flows = rawSpec.flows
 9583:   if (!Array.isArray(flows) || flows.length === 0) return undefined
 9584:   const clean = stripPresetContext(userText || '').trim()
 9585:   if (!clean) return undefined
 9586: 
 9587:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 9588:   const isWdw =
 9589:     topo === 'wdw' ||
 9590:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 9591:   if (isWdw) return undefined
 9592: 
 9593:   const wantsMultiInputs =
 9594:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 9595:       clean
 9596:     )
 9597:   if (wantsMultiInputs) return undefined
 9598: 
 9599:   const wantsSuperSerial =
 9600:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 9601:   if (wantsSuperSerial) return undefined
 9602: 
 9603:   const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
 9604:     if (!b || typeof b !== 'object') return false
 9605:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 9606:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 9607:   }
 9608:   const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
 9609:     if (!b || typeof b !== 'object') return false
 9610:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 9611:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 9612:   }
 9613:   const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
 9614:     if (!b || typeof b !== 'object') return false
 9615:     if (String(b.type ?? '').toLowerCase() === 'amp') return true
 9616:     return getModel(String(b.modelId ?? ''))?.category === 'amp'
 9617:   }
 9618: 
 9619:   const wantsMultiLoop =
 9620:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 9621:       clean
 9622:     )
 9623:   const wantsMultiLoopOnFlow0 =
 9624:     wantsMultiLoop &&
 9625:     (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
 9626:       /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
 9627:         clean
 9628:       ))
 9629: 
 9630:   const wantsOneIntoTwo =
 9631:     /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
 9632:       clean
 9633:     ) ||
 9634:     (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
 9635:       /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
 9636:     /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
 9637:       clean
 9638:     )
 9639: 
 9640:   // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
 9641:   if (wantsOneIntoTwo && !wantsMultiLoop) {
 9642:     const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
```

`[lib/server/ai-tools.ts lines 9763..9843]`
```ts
 9763:     }
 9764: 
 9765:     for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
 9766:       const [sIdx, jIdx] = closedSpans[loopIdx]
 9767:       const span = blocks.slice(sIdx + 1, jIdx)
 9768:       const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
 9769:       if (span.length === 0 || p1InSpan.length === 0) {
 9770:         return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
 9771:       }
 9772:     }
 9773:   }
 9774: 
 9775:   return undefined
 9776: }
 9777: 
 9778: export function applyGenerateHelixPreset(
 9779:   input: Record<string, unknown>,
 9780:   opts: ModifyHelixTemplateOptions,
 9781:   onHspGenerated?: (hsp: HspResult) => void
 9782: ): Record<string, unknown> {
 9783:   const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
 9784:   if (lockedGenBlock) {
 9785:     return lockedGenBlock
 9786:   }
 9787:   const isLocal = opts.provider === 'local'
 9788:   const targetVersion = opts.targetVersion || getDefaultVersion()
 9789:   const rawSpec = input as unknown as HighLevelPresetSpec
 9790:   const spec = structuredClone(rawSpec)
 9791:   if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
 9792:     const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
 9793:     const parsedFlows =
 9794:       extractBalancedJsonArray(rawFlowsVal) ?? parseLenientJsonArray(rawFlowsVal)
 9795:     if (Array.isArray(parsedFlows)) {
 9796:       spec.flows = parsedFlows as HighLevelPresetSpec['flows']
 9797:     }
 9798:   }
 9799:   if (Array.isArray(spec.flows)) {
 9800:     spec.flows = coalesceParallelSubflows(spec.flows) as HighLevelPresetSpec['flows']
 9801:     // [hx-48block-pathgrouped-inspan-v4-5]
 9802:     for (const fl of spec.flows) {
 9803:       if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length < 3) continue
 9804:       const isSp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9805:         Boolean(b && (b.type === 'split' || normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')))
 9806:       const isJn = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9807:         Boolean(b && (b.type === 'join' || normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'))
 9808:       const sIdx = fl.blocks.findIndex(isSp)
 9809:       const jIdx = sIdx >= 0 ? fl.blocks.findIndex((b, idx) => idx > sIdx && isJn(b)) : -1
 9810:       if (sIdx >= 0 && jIdx > sIdx) {
 9811:         const hasP1InSpan = fl.blocks.slice(sIdx + 1, jIdx).some((b) => b && b.path === 1)
 9812:         const hasLaterSplit = fl.blocks.slice(jIdx + 1).some(isSp)
 9813:         const trailingP1 = fl.blocks.slice(jIdx + 1).filter((b) => b && b.path === 1)
 9814:         if (!hasP1InSpan && !hasLaterSplit && trailingP1.length > 0) {
 9815:           const trailingNonP1 = fl.blocks.slice(jIdx + 1).filter((b) => !b || b.path !== 1)
 9816:           fl.blocks = [
 9817:             ...fl.blocks.slice(0, jIdx),
 9818:             ...trailingP1,
 9819:             fl.blocks[jIdx],
 9820:             ...trailingNonP1,
 9821:           ]
 9822:         }
 9823:       }
 9824:     }
 9825:   }
 9826:   if (Array.isArray(spec.flows)) {
 9827:     for (const fl of spec.flows) {
 9828:       if (!fl || typeof fl !== 'object') continue
 9829:       const flRec = fl as unknown as Record<string, unknown>
 9830:       if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
 9831:         if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
 9832:           flRec.outputModelId = flRec.inputModelId
 9833:         }
 9834:         flRec.inputModelId = 'C63_InputNone'
 9835:       }
 9836:     }
 9837:   }
 9838:   const genUserIntentText =
 9839:     opts.messages && opts.messages.length > 0
 9840:       ? opts.messages
 9841:           .filter((m) => m.role === 'user')
 9842:           .slice(-2)
 9843:           .map((m) => stripPresetContext(m.content))
```

`[lib/server/ai-tools.ts lines 10212..10292]`
```ts
10212:         }
10213:       }
10214:     }
10215:   }
10216: 
10217:   // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
10218:   const wantsExplicitJoin =
10219:     !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
10220:     (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
10221:       /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
10222:   const wantsSharedPostJoinCab =
10223:     /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
10224:       genUserIntentText
10225:     )
10226: 
10227:   // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
10228:   if (
10229:     Array.isArray(spec.flows) &&
10230:     spec.flows.length >= 1 &&
10231:     !userWantsWdw &&
10232:     !userExplicitlyWantsDualInputs &&
10233:     (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
10234:     wantsExplicitJoin
10235:   ) {
10236:     const cf0 = spec.flows[0]
10237:     if (cf0 && Array.isArray(cf0.blocks)) {
10238:       const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10239:         Boolean(
10240:           b &&
10241:             (b.type === 'split' ||
10242:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
10243:         )
10244:       const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10245:         Boolean(
10246:           b &&
10247:             (b.type === 'join' ||
10248:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
10249:         )
10250:       const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10251:         String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
10252:       const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10253:         Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
10254:       const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10255:         Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))
10256: 
10257:       const splitCount = cf0.blocks.filter(isCSplit).length
10258:       const joinCount = cf0.blocks.filter(isCJoin).length
10259:       if (splitCount <= 1 && joinCount <= 1) {
10260:         let mutatedCanonical = false
10261:         if (cf0.path1InputModelId) {
10262:           delete cf0.path1InputModelId
10263:           delete cf0.path1InputParams
10264:           mutatedCanonical = true
10265:         }
10266:         if (spec.flows.length === 1) {
10267:           if (cf0.path1OutputModelId) {
10268:             delete cf0.path1OutputModelId
10269:             delete cf0.path1OutputParams
10270:             mutatedCanonical = true
10271:           }
10272:           cf0.outputModelId = 'C63_OutputHost'
10273:           if (spec.topology !== 'parallel_join') {
10274:             spec.topology = 'parallel_join'
10275:             mutatedCanonical = true
10276:           }
10277:         }
10278: 
10279:         // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
10280:         let csIdx = cf0.blocks.findIndex(isCSplit)
10281:         if (csIdx < 0) {
10282:           const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
10283:           const splitModelId =
10284:             splitPref.flow0SplitModelId ??
10285:             (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
10286:               ? 'P35_AppDSPSplitXOver'
10287:               : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
10288:                 ? 'P35_AppDSPSplitAB'
10289:                 : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
10290:                   ? 'P35_AppDSPSplitDyn'
10291:                   : 'P35_AppDSPSplitY')
10292:           const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
```

`[lib/server/ai-tools.ts lines 10947..11027]`
```ts
10947:           }
10948:         }
10949: 
10950:         if (changedParallelSpan) {
10951:           for (const b of f0.blocks) {
10952:             if (b) delete b.position
10953:           }
10954:           whammyPreWarnings.push(
10955:             'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
10956:           )
10957:         }
10958:       }
10959:     }
10960:   }
10961: 
10962:   // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
10963:   if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
10964:     const f0 = spec.flows[0]
10965:     const f1 = spec.flows[1]
10966:     if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
10967:       const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10968:         Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
10969:       const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10970:         Boolean(
10971:           b &&
10972:             (b.type === 'split' ||
10973:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
10974:         )
10975:       const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10976:         Boolean(
10977:           b &&
10978:             (b.type === 'join' ||
10979:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
10980:         )
10981: 
10982:       f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
10983:       f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
10984: 
10985:       const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
10986:       const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
10987:       const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
10988:         ? rawF0P1Out
10989:         : rawF0Out.startsWith('P35_OutputPath2')
10990:           ? rawF0Out
10991:           : 'P35_OutputPath2A'
10992:       delete f0.path1InputModelId
10993:       delete f0.path1InputParams
10994:       f0.outputModelId = 'C63_OutputHost'
10995:       f0.path1OutputModelId = resolvedWdwBridge
10996: 
10997:       const f0CabIdx = f0.blocks.findIndex(
10998:         (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
10999:       )
11000:       const f0AmpIdx = f0.blocks.findIndex(
11001:         (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
11002:       )
11003:       const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
11004:       if (f0Pivot >= 0) {
11005:         const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
11006:         f0.blocks = f0.blocks.filter((b, idx) => {
11007:           if (idx <= f0Pivot || !b) return true
11008:           const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
11009:           if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
11010:             hoistedDryWet.push({ ...b })
11011:             return false
11012:           }
11013:           return true
11014:         })
11015:         if (hoistedDryWet.length > 0) {
11016:           f1.blocks.push(...hoistedDryWet)
11017:         }
11018:       }
11019: 
11020:       let hasUnclosedF0Split = false
11021:       for (const b of f0.blocks) {
11022:         if (isWdwSplit(b)) hasUnclosedF0Split = true
11023:         else if (isWdwJoin(b)) hasUnclosedF0Split = false
11024:       }
11025:       if (!hasUnclosedF0Split) {
11026:         f0.blocks.push({
11027:           modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
```

`[lib/server/ai-tools.ts lines 11870..11950]`
```ts
11870: 
11871: export function extractUserToneSubject(userPrompt?: string): string {
11872:   if (!userPrompt) return ''
11873:   let s = userPrompt.trim()
11874:   s = s.replace(/\(\s*\d+:\d+\s*(?:to|-|–)\s*\d+:\d+\s*\)/gi, ' ')
11875:   const mSim = s.match(/\b(?:similar\s+to|like|based\s+on|inspired\s+by|emulat(?:e|es|ing)|simulat(?:e|es|ing))\s+(?:the\s+)?(.+)/i)
11876:   if (mSim?.[1]) {
11877:     s = mSim[1]
11878:   } else {
11879:     s = s.replace(/^(?:please\s+)?(?:create|make|build|generate|give\s+me)\s+(?:a\s+|an\s+|the\s+)?(?:guitar\s+)?(?:tone|sound|preset|patch)\s+(?:for|of|in\s+the\s+style\s+of)?\s*/i, '')
11880:   }
11881:   s = s.replace(/[.?!]+$/, '').replace(/\s+/g, ' ').trim()
11882:   return s.slice(0, 120)
11883: }
11884: 
11885: export function anchorRigSearchQueryToUserPrompt(
11886:   rawQuery: string,
11887:   userPrompt?: string
11888: ): { query: string; corrected: boolean; userSubject: string; missingAnchorTokens: string[] } {
11889:   const cleanedRaw = rawQuery.replace(/\s+/g, ' ').trim()
11890:   const userSubject = extractUserToneSubject(userPrompt)
11891:   if (!userSubject) {
11892:     return { query: cleanedRaw, corrected: false, userSubject: '', missingAnchorTokens: [] }
11893:   }
11894: 
11895:   const byMatch = userSubject.match(/\bby\s+([^,(.\n]{2,60})/i)
11896:   const artistFragment = byMatch?.[1]?.trim() ?? ''
11897:   const anchorSource = artistFragment || userSubject
11898:   const anchorTokens = anchorSource
11899:     .split(/[^A-Za-z0-9À-ÖØ-öø-ÿ']+/)
11900:     .map((t) => t.trim())
11901:     .filter((t) => t.length >= 4 && !RIG_QUERY_STOPWORDS.has(t.toLowerCase()))
11902: 
11903:   const normRaw = cleanedRaw.toLowerCase()
11904:   const missingAnchorTokens = anchorTokens.filter((tok) => !normRaw.includes(tok.toLowerCase()))
11905: 
11906:   // Rewrite query if the model dropped the user's explicit artist ("by Malmsteen") or most subject keywords
11907:   const droppedExplicitArtist = Boolean(artistFragment) && missingAnchorTokens.length > 0
11908:   const droppedMajoritySubject =
11909:     anchorTokens.length >= 2 && missingAnchorTokens.length >= Math.ceil(anchorTokens.length * 0.6)
11910: 
11911:   if (droppedExplicitArtist || droppedMajoritySubject) {
11912:     const cleanSubject = userSubject.replace(/\b(?:1st|2nd|3rd)\s+solo\b/gi, 'solo').replace(/\s+/g, ' ').trim()
11913:     return {
11914:       query: `${cleanSubject} guitar rig amp pedals tone`,
11915:       corrected: true,
11916:       userSubject,
11917:       missingAnchorTokens,
11918:     }
11919:   }
11920:   return { query: cleanedRaw, corrected: false, userSubject, missingAnchorTokens: [] }
11921: }
11922: 
11923: function stripHtmlTagsBasic(html: string): string {
11924:   return html
11925:     .replace(/<[^>]+>/g, ' ')
11926:     .replace(/&amp;/g, '&')
11927:     .replace(/&quot;/g, '"')
11928:     .replace(/&#39;|&apos;/g, "'")
11929:     .replace(/&lt;/g, '<')
11930:     .replace(/&gt;/g, '>')
11931:     .replace(/&nbsp;/g, ' ')
11932:     .replace(/\s+/g, ' ')
11933:     .trim()
11934: }
11935: 
11936: async function fetchZeroKeyRigFallback(
11937:   query: string,
11938:   userSubject: string
11939: ): Promise<{ text: string; sources: { title: string; url: string }[] }> {
11940:   const sources: { title: string; url: string }[] = []
11941:   const snippets: string[] = []
11942:   const seenUrls = new Set<string>()
11943:   const headers = {
11944:     'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
11945:     Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
11946:   }
11947: 
11948:   // Fallback 1: DuckDuckGo Lite endpoint
11949:   try {
11950:     const ctrl = new AbortController()
```

`[lib/server/ai-tools.ts lines 13108..13188]`
```ts
13108:   const latestUserMessageForSetup = getLatestUserMessage(opts.messages)
13109:   const preSeededPromptModelIds =
13110:     opts.provider === 'local' && !opts.currentPresetDocument
13111:       ? extractPromptVerifiedCatalogIds(latestUserMessageForSetup, opts.targetVersion)
13112:       : []
13113:   const hasPreSeededFastPath = preSeededPromptModelIds.length >= 8
13114:   const isDenseLocalGrid =
13115:     opts.provider === 'local' &&
13116:     isLocalDenseGridRequest(latestUserMessageForSetup, preSeededPromptModelIds.length)
13117:   const localPreSeededFastPathNote = hasPreSeededFastPath
13118:     ? `\n\nFAST-PATH OVERRIDE (${preSeededPromptModelIds.length} VERIFIED CATALOG MODEL IDs ALREADY PROVIDED IN USER PROMPT): Every modelId named in the user prompt is ALREADY catalog-verified for Helix Stadium Native v${opts.targetVersion || getDefaultVersion()}. SKIP \`search_rig_tone\`, \`search_helix_models\`, \`list_helix_models\`, and \`get_helix_model_params\` completely—call \`generate_helix_preset\` IMMEDIATELY on Turn 1 using those exact modelIds and concise non-default \`params\` maps so the full JSON fits cleanly without truncation.`
13119:     : ''
13120: 
13121:   const systemContent =
13122:     opts.provider === 'local'
13123:       ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}${localPreSeededFastPathNote}`
13124:       : `${opts.systemInstruction}${lockStructureRules}`
13125: 
13126:   const conversation: Array<Record<string, unknown>> = [
13127:     { role: 'system', content: systemContent },
13128:     ...opts.messages.map((m) => ({ role: m.role, content: m.content })),
13129:   ]
13130: 
13131:   const collectedSources: { title: string; url: string }[] = []
13132:   let generatedHsp: HspResult | undefined
13133:   let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
13134:   const latestUserMessage = getLatestUserMessage(opts.messages)
13135:   let finalText = ''
13136: 
13137:   const endpoint =
13138:     opts.provider === 'local' && opts.localBaseUrl
13139:       ? `${opts.localBaseUrl.replace(/\/+$/, '')}/chat/completions`
13140:       : 'https://api.openai.com/v1/chat/completions'
13141: 
13142:   const maxTurns = opts.provider === 'local' ? 16 : 12
13143:   let localWebSearchCalls = 0
13144:   let localDiscoveryTurns = 0
13145:   let localBlockedDiscoveryTurns = 0
13146:   let localDiscoveryCalls = hasPreSeededFastPath ? 7 : 0
13147:   const seenLocalDiscoveryKeys = new Set<string>()
13148:   let localParamTurns = preSeededPromptModelIds.length >= 16 ? 2 : 0
13149:   const seenLocalParamModelIds = new Set<string>(
13150:     preSeededPromptModelIds.map((id) => id.toLowerCase())
13151:   )
13152:   let localModifySaves = 0
13153:   let lastLocalSaveSignature = ''
13154:   let stopLocalToolLoop = false
13155:   let clarificationRequested = false
13156:   let pendingClarification: Record<string, unknown> | undefined
13157:   let endedOnEmptyAssistantTurn = false
13158:   // [hx-local-toolchoice-rescue]
13159:   // [hx-local-save-tool-lock-v5-6d]
13160:   let localTruncationRetried = false
13161:   let localIncompletePresetRetried = false
13162:   let localObjectToolChoiceSupported = true
13163:   let localPenaltiesSupported = true
13164:   let localForceSaveAfterLoop = false
13165:   let lastLocalSentTools = tools
13166:   const localLoopStartMs = Date.now()
13167:   const localMaxWallMs = Math.max(60_000, Number(process.env.HX_LOCAL_MAX_WALL_MS || 480_000))
13168: 
13169:   for (let turn = 0; turn < maxTurns; turn++) {
13170:     if (opts.provider === 'local' && turn > 0 && Date.now() - localLoopStartMs > localMaxWallMs) {
13171:       console.warn(`[chat] local wall-clock budget exceeded (${Math.round((Date.now() - localLoopStartMs) / 1000)}s > ${Math.round(localMaxWallMs / 1000)}s); stopping loop`)
13172:       break
13173:     }
13174:     const wasClarificationTurn = clarificationRequested
13175:     const targetLocalSaveToolName = activePresetDoc
13176:       ? 'modify_helix_template'
13177:       : 'generate_helix_preset'
13178:     const localSaveBudgetReached =
13179:       opts.provider === 'local' &&
13180:       !clarificationRequested &&
13181:       !generatedHsp &&
13182:       tools.some((t) => t.function.name === targetLocalSaveToolName) &&
13183:       ((localDiscoveryCalls >= 7 && (localParamTurns >= 2 || localBlockedDiscoveryTurns >= 1)) ||
13184:         localParamTurns >= 2 ||
13185:         localForceSaveAfterLoop ||
13186:         (hasPreSeededFastPath && turn >= 1) ||
13187:         turn >= maxTurns - 2)
13188:     const forceLocalSaveToolChoice = localSaveBudgetReached && localObjectToolChoiceSupported
```

`[lib/server/ai-tools.ts lines 13944..14244]`
```ts
13944:     } else {
13945:       finalText =
13946:         'Unable to complete preset generation within the turn limit. Try a more specific prompt or check the selected model.'
13947:     }
13948:   }
13949: 
13950:   return {
13951:     message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
13952:     ...(generatedHsp ? { hsp: generatedHsp } : {}),
13953:     ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
13954:   }
13955: }
13956: 
13957: const RETIRED_GEMINI_MODEL_RE = /^(?:models\/)?gemini-(?:1\.|2\.[05]|3\.5)/i
13958: 
13959: export function normalizeCloudModelForProvider(provider: AiProvider, rawModel?: string): string {
13960:   const cleaned = (rawModel ?? '').trim().replace(/^models\//i, '')
13961:   if (provider === 'gemini') {
13962:     if (!cleaned || RETIRED_GEMINI_MODEL_RE.test(cleaned)) {
13963:       return 'gemini-4-hydrogen'
13964:     }
13965:     return cleaned
13966:   }
13967:   if (provider === 'anthropic') {
13968:     return cleaned || 'claude-sonnet-4-6'
13969:   }
13970:   if (provider === 'openai') {
13971:     return cleaned || 'gpt-5-mini'
13972:   }
13973:   return cleaned || 'qwen3.5'
13974: }
13975: 
13976: export function getCloudModelFallbackChain(provider: AiProvider, primaryModel: string): string[] {
13977:   const normPrimary = normalizeCloudModelForProvider(provider, primaryModel)
13978:   const defaults: Record<AiProvider, string[]> = {
13979:     gemini: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview'],
13980:     openai: ['gpt-5-mini', 'gpt-4.1-mini', 'gpt-4.1'],
13981:     anthropic: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
13982:     local: [],
13983:   }
13984:   const seen = new Set<string>()
13985:   const out: string[] = []
13986:   for (const cand of [normPrimary, ...defaults[provider]]) {
13987:     const m = normalizeCloudModelForProvider(provider, cand)
13988:     if (m && !seen.has(m)) {
13989:       seen.add(m)
13990:       out.push(m)
13991:     }
13992:   }
13993:   return out
13994: }
13995: 
13996: export interface CloudErrorClassification {
13997:   shouldRetrySameModel: boolean
13998:   shouldFallbackModel: boolean
13999:   shouldFallbackProvider: boolean
14000:   statusCode?: number
14001:   reason: string
14002: }
14003: 
14004: export function classifyCloudFallbackError(err: unknown): CloudErrorClassification {
14005:   const errObj = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>
14006:   const msg = err instanceof Error ? err.message : String(err ?? '')
14007:   let statusCode: number | undefined =
14008:     typeof errObj.status === 'number'
14009:       ? errObj.status
14010:       : typeof errObj.statusCode === 'number'
14011:         ? errObj.statusCode
14012:         : undefined
14013:   if (statusCode === undefined) {
14014:     const codeMatch =
14015:       /"code"\s*:\s*(4\d\d|5\d\d)\b/.exec(msg) ??
14016:       /\bAPI error \((4\d\d|5\d\d)\)/i.exec(msg) ??
14017:       /\bstatus(?:Code)?[:=\s]+(4\d\d|5\d\d)\b/i.exec(msg)
14018:     if (codeMatch) statusCode = Number(codeMatch[1])
14019:   }
14020: 
14021:   const isRateOrQuotaText =
14022:     /resource_exhausted|rate[\s_-]*limit|too many requests|quota|overloaded|high demand|capacity|busy|temporarily unavailable|overloaded_error/i.test(
14023:       msg
14024:     )
14025:   const isAuthError =
14026:     statusCode === 401 ||
14027:     (statusCode === 403 && !isRateOrQuotaText) ||
14028:     /api_key_invalid|invalid[\s_-]*(?:x-)?api[\s_-]*key|incorrect api key|authentication_error|api key not valid|unauthorized/i.test(
14029:       msg
14030:     )
14031:   if (isAuthError) {
14032:     return {
14033:       shouldRetrySameModel: false,
14034:       shouldFallbackModel: false,
14035:       shouldFallbackProvider: true,
14036:       statusCode,
14037:       reason: 'auth_error',
14038:     }
14039:   }
14040: 
14041:   const isModelUnavailable =
14042:     statusCode === 404 ||
14043:     /not_found|no longer available|model_not_found|does not exist|unsupported model|is not found for api version/i.test(
14044:       msg
14045:     )
14046:   if (isModelUnavailable) {
14047:     return {
14048:       shouldRetrySameModel: false,
14049:       shouldFallbackModel: true,
14050:       shouldFallbackProvider: true,
14051:       statusCode: statusCode ?? 404,
14052:       reason: 'model_unavailable',
14053:     }
14054:   }
14055: 
14056:   const isHardQuota =
14057:     /exceeded your current quota|insufficient_quota|billing_hard_limit|generaterequestsperday|perday|daily limit/i.test(
14058:       msg
14059:     )
14060:   if (isHardQuota) {
14061:     return {
14062:       shouldRetrySameModel: false,
14063:       shouldFallbackModel: true,
14064:       shouldFallbackProvider: true,
14065:       statusCode: statusCode ?? 429,
14066:       reason: 'quota_exhausted',
14067:     }
14068:   }
14069: 
14070:   const isBusyOrTransient =
14071:     (statusCode !== undefined && [408, 429, 500, 502, 503, 504, 529].includes(statusCode)) ||
14072:     isRateOrQuotaText ||
14073:     /unavailable|internal error|bad gateway|gateway timeout|fetch failed|etimedout|econnreset/i.test(
14074:       msg
14075:     )
14076:   if (isBusyOrTransient) {
14077:     return {
14078:       shouldRetrySameModel: true,
14079:       shouldFallbackModel: true,
14080:       shouldFallbackProvider: true,
14081:       statusCode,
14082:       reason: 'provider_busy',
14083:     }
14084:   }
14085: 
14086:   return {
14087:     shouldRetrySameModel: false,
14088:     shouldFallbackModel: false,
14089:     shouldFallbackProvider: false,
14090:     statusCode,
14091:     reason: 'non_retriable',
14092:   }
14093: }
14094: 
14095: async function dispatchSingleProviderChat(opts: RunChatOptions): Promise<RunChatResult> {
14096:   if (opts.provider === 'anthropic') return runAnthropicChat(opts)
14097:   if (opts.provider === 'openai' || opts.provider === 'local') return runOpenAIChat(opts)
14098:   return runGeminiChat(opts)
14099: }
14100: 
14101: export async function executeCloudChatWithFallback(
14102:   opts: RunChatOptions,
14103:   runnerOverride?: (attemptOpts: RunChatOptions) => Promise<RunChatResult>
14104: ): Promise<RunChatResult> {
14105:   const runner = runnerOverride ?? dispatchSingleProviderChat
14106:   const primaryModel = normalizeCloudModelForProvider(opts.provider, opts.model)
14107:   const normalizedBaseOpts: RunChatOptions = { ...opts, model: primaryModel }
14108: 
14109:   if (opts.provider === 'local' || opts.enableCloudFallback === false) {
14110:     const directRes = await runner(normalizedBaseOpts)
14111:     return {
14112:       ...directRes,
14113:       activeProvider: opts.provider,
14114:       activeModel: primaryModel,
14115:       fallbackUsed: false,
14116:     }
14117:   }
14118: 
14119:   const candidates: CloudFallbackTarget[] = []
14120:   const seenKey = new Set<string>()
14121:   const pushCandidate = (t: CloudFallbackTarget) => {
14122:     if (t.provider !== 'local' && !t.apiKey?.trim()) return
14123:     const normM =
14124:       t.provider === 'local'
14125:         ? t.model.trim() || 'qwen3.5'
14126:         : normalizeCloudModelForProvider(t.provider, t.model)
14127:     const key = `${t.provider}::${normM}`
14128:     if (!seenKey.has(key)) {
14129:       seenKey.add(key)
14130:       candidates.push({ ...t, model: normM })
14131:     }
14132:   }
14133: 
14134:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel)) {
14135:     pushCandidate({ provider: opts.provider, model: m, apiKey: opts.apiKey })
14136:   }
14137:   for (const sec of opts.secondaryTargets ?? []) {
14138:     if (sec.provider === 'local') {
14139:       pushCandidate({
14140:         provider: 'local',
14141:         model: sec.model,
14142:         apiKey: sec.apiKey || 'local-llm',
14143:         localBaseUrl: sec.localBaseUrl,
14144:       })
14145:     } else {
14146:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
14147:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
14148:       }
14149:     }
14150:   }
14151: 
14152:   const fallbackEvents: CloudFallbackEvent[] = []
14153:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
14154:   let idx = 0
14155:   let lastError: unknown
14156: 
14157:   while (idx < candidates.length) {
14158:     const cand = candidates[idx]
14159:     const attemptOpts: RunChatOptions = {
14160:       ...normalizedBaseOpts,
14161:       provider: cand.provider,
14162:       model: cand.model,
14163:       apiKey: cand.apiKey,
14164:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
14165:     }
14166: 
14167:     let retriedSame = false
14168:     while (true) {
14169:       try {
14170:         const res = await runner(attemptOpts)
14171:         return {
14172:           ...res,
14173:           activeProvider: cand.provider,
14174:           activeModel: cand.model,
14175:           fallbackUsed: fallbackEvents.length > 0,
14176:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
14177:         }
14178:       } catch (err) {
14179:         lastError = err
14180:         const cls = classifyCloudFallbackError(err)
14181:         if (cls.shouldRetrySameModel && !retriedSame) {
14182:           retriedSame = true
14183:           console.log(
14184:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
14185:           )
14186:           if (retryDelay > 0) {
14187:             await new Promise((r) => setTimeout(r, retryDelay))
14188:           }
14189:           opts.onFallbackAttemptReset?.()
14190:           continue
14191:         }
14192: 
14193:         let nextIdx = -1
14194:         if (cls.shouldFallbackModel) {
14195:           if (idx + 1 < candidates.length) nextIdx = idx + 1
14196:         } else if (cls.shouldFallbackProvider) {
14197:           for (let j = idx + 1; j < candidates.length; j++) {
14198:             if (candidates[j].provider !== cand.provider) {
14199:               nextIdx = j
14200:               break
14201:             }
14202:           }
14203:         }
14204: 
14205:         if (nextIdx < 0) {
14206:           throw err
14207:         }
14208: 
14209:         const nextCand = candidates[nextIdx]
14210:         const ev: CloudFallbackEvent = {
14211:           fromProvider: cand.provider,
14212:           fromModel: cand.model,
14213:           toProvider: nextCand.provider,
14214:           toModel: nextCand.model,
14215:           reason: cls.reason,
14216:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
14217:         }
14218:         fallbackEvents.push(ev)
14219:         console.log(
14220:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
14221:         )
14222:         opts.onFallbackAttemptReset?.()
14223:         idx = nextIdx
14224:         break
14225:       }
14226:     }
14227:   }
14228: 
14229:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
14230: }
14231: 
14232: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
14233:   const res = await executeCloudChatWithFallback(opts)
14234: 
14235:   if (res.hsp?.summary) {
14236:     const latestUserText = stripPresetContext(
14237:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
14238:     )
14239:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
14240:       isFreshGenerate: !opts.currentPresetDocument,
14241:     })
14242:   }
14243:   return res
14244: }
```

### `lib/server/hsp-encoder.ts` Slices (total 2107 lines)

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
   44: // [hx-io-merge-gain-staging-v5-7c-3]
   45: export interface HighLevelInputParams {
   46:   Trim?: number
   47:   trim?: number
   48:   noiseGate?: boolean
   49:   Gate?: boolean
   50:   gate?: boolean
   51:   threshold?: number
   52:   Threshold?: number
   53:   decay?: number
   54:   Decay?: number
   55: }
   56: 
   57: export interface HighLevelOutputParams {
   58:   gain?: number
   59:   Level?: number
   60:   level?: number
```

`[lib/server/hsp-encoder.ts lines 702..794]`
```ts
  702:       }
  703:       flows.splice(mergeIdx, 2, combined)
  704:     }
  705:     warnings.push(
  706:       `Coalesced ${origCount} sub-branch flow entries into Helix Stadium Native's 2-flow (Path 1 / Path 2) grid.`
  707:     )
  708:   }
  709: 
  710:   for (const fl of flows) {
  711:     rebalanceClosedDualAmpSpans(fl.blocks ?? [], warnings)
  712:   }
  713: 
  714:   return flows.slice(0, 2)
  715: }
  716: 
  717: export function encodeHspPreset(
  718:   spec: HighLevelPresetSpec,
  719:   targetVersion?: string
  720: ): EncodeHspResult {
  721:   const tempo = typeof spec.tempo === 'number' && Number.isFinite(spec.tempo) ? spec.tempo : 120
  722:   const warnings: string[] = []
  723:   let flowsSpec: HighLevelFlowSpec[] = normalizeIncomingFlowsSpec(
  724:     (spec as unknown as { flows?: unknown }).flows,
  725:     warnings
  726:   )
  727: 
  728:   // Auto-promote flat 1-flow specs into a true 2-Flow 3-Bus Kill-Dry W/D/W rig when topology === 'wdw'
  729:   if (spec.topology === 'wdw' && flowsSpec.length === 1) {
  730:     const srcBlocks = flowsSpec[0].blocks ?? []
  731:     const cabIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'cab')
  732:     const ampIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'amp')
  733:     const pivotIdx = cabIdx >= 0 ? cabIdx : ampIdx
  734:     const coreBlocks: HighLevelBlockSpec[] = []
  735:     const wetCandidates: HighLevelBlockSpec[] = []
  736:     const explicitSplits: HighLevelBlockSpec[] = []
  737: 
  738:     srcBlocks.forEach((blk, idx) => {
  739:       const normBlkId = normalizeRoutingModelAlias(blk.modelId)
  740:       const m = getModel(normBlkId)
  741:       const bType = inferBlockType(normBlkId, blk.type)
  742:       if (bType === 'split') {
  743:         explicitSplits.push({ ...blk, modelId: normBlkId, type: 'split' })
  744:         return
  745:       }
  746:       const isPostCoreWet =
  747:         pivotIdx >= 0 &&
  748:         idx > pivotIdx &&
  749:         bType === 'fx' &&
  750:         normBlkId !== 'VIC_DelayPolySustain' &&
  751:         (m?.category === 'delay' || m?.category === 'reverb' || m?.category === 'modulation')
  752:       if (isPostCoreWet) {
  753:         wetCandidates.push({ ...blk, modelId: normBlkId })
  754:       } else {
  755:         coreBlocks.push({ ...blk, modelId: normBlkId, path: 0, position: undefined })
  756:       }
  757:     })
  758: 
  759:     if (wetCandidates.length === 0) {
  760:       wetCandidates.push(
  761:         {
  762:           modelId: 'HD2_DelayCrissCrossStereo',
  763:           type: 'fx',
  764:           enabled: true,
  765:           params: {
  766:             Mix: 1.0,
  767:             Level: -6,
  768:             TempoSync1: true,
  769:             TempoSync2: true,
  770:             SyncSelect1: 6,
  771:             SyncSelect2: 8,
  772:             PanA: 0,
  773:             PanB: 1,
  774:             Headroom: 0,
  775:           },
  776:         },
  777:         {
  778:           modelId: 'VIC_ReverbRotatingStereo',
  779:           type: 'fx',
  780:           enabled: true,
  781:           params: {
  782:             Mix: 1.0,
  783:             Level: -6,
  784:             Decay: 3.6,
  785:             Predelay: 0.032,
  786:             LowCut: 180,
  787:             HighCut: 8500,
  788:           },
  789:         }
  790:       )
  791:     } else if (wetCandidates.length === 1) {
  792:       const onlyCat = getModel(wetCandidates[0].modelId)?.category
  793:       wetCandidates.push(
  794:         onlyCat === 'reverb'
```

`[lib/server/hsp-encoder.ts lines 888..968]`
```ts
  888:         blocks: coreBlocks,
  889:       },
  890:       {
  891:         inputModelId: 'C63_InputNone',
  892:         ...(usesDual2ABBridge ? { path1InputModelId: 'C63_InputNone' } : {}),
  893:         outputModelId: 'C63_OutputHost',
  894:         outputParams: { gain: 0, pan: 0.5 },
  895:         path1OutputModelId: 'C63_OutputHost',
  896:         path1OutputParams: { gain: 0, pan: 0.5 },
  897:         blocks: flow1Blocks,
  898:       },
  899:     ]
  900:     warnings.push(
  901:       'Restructured preset into a 2-Flow 3-Bus Kill-Dry Wet/Dry/Wet rig (Flow 1 Dry Host + Path 1B->Flow 2 Dual Mix=1.0 Wet Buses).'
  902:     )
  903:   } else if (spec.topology === 'wdw' && flowsSpec.length === 2) {
  904:     const f0Blocks = flowsSpec[0].blocks ?? []
  905:     const f0SplitIdx = f0Blocks.findIndex(
  906:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
  907:     )
  908:     if (f0SplitIdx >= 0 && spec.flow0SplitModelId) {
  909:       const existingSplit = f0Blocks[f0SplitIdx]
  910:       f0Blocks[f0SplitIdx] = buildResolvedSplitBlockSpec(
  911:         spec.flow0SplitModelId,
  912:         { ...(existingSplit.params ?? {}), ...(spec.flow0SplitParams ?? {}) },
  913:         existingSplit.position ?? 12,
  914:         'P35_AppDSPSplitAB'
  915:       )
  916:     } else if (
  917:       f0SplitIdx < 0 &&
  918:       !(flowsSpec[0].outputModelId && normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2'))
  919:     ) {
  920:       f0Blocks.push(
  921:         buildResolvedSplitBlockSpec(
  922:           spec.flow0SplitModelId,
  923:           spec.flow0SplitParams,
  924:           12,
  925:           'P35_AppDSPSplitAB'
  926:         )
  927:       )
  928:       flowsSpec[0].blocks = f0Blocks
  929:     }
  930:     const f1Blocks = flowsSpec[1].blocks ?? []
  931:     const f1SplitIdx = f1Blocks.findIndex(
  932:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
  933:     )
  934:     if (f1SplitIdx >= 0 && spec.flow1SplitModelId) {
  935:       const existingF1Split = f1Blocks[f1SplitIdx]
  936:       f1Blocks[f1SplitIdx] = buildResolvedSplitBlockSpec(
  937:         spec.flow1SplitModelId,
  938:         { ...(existingF1Split.params ?? {}), ...(spec.flow1SplitParams ?? {}) },
  939:         existingF1Split.position ?? 2,
  940:         'P35_AppDSPSplitY'
  941:       )
  942:     }
  943:     if (!flowsSpec[0].path1OutputModelId) {
  944:       flowsSpec[0].path1OutputModelId =
  945:         flowsSpec[0].outputModelId &&
  946:         normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2')
  947:           ? normalizeRoutingModelAlias(flowsSpec[0].outputModelId)
  948:           : 'P35_OutputPath2A'
  949:     } else {
  950:       flowsSpec[0].path1OutputModelId = normalizeRoutingModelAlias(flowsSpec[0].path1OutputModelId)
  951:     }
  952:     if (
  953:       !flowsSpec[0].outputModelId ||
  954:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2') ||
  955:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId) === 'P35_OutputNone'
  956:     ) {
  957:       flowsSpec[0].outputModelId = 'C63_OutputHost'
  958:     }
  959:     const f1HasSplitNoJoin =
  960:       (flowsSpec[1].blocks ?? []).some(
  961:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
  962:       ) &&
  963:       !(flowsSpec[1].blocks ?? []).some(
  964:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'join'
  965:       )
  966:     if (f1HasSplitNoJoin) {
  967:       flowsSpec[1].outputModelId = 'C63_OutputHost'
  968:       if (!flowsSpec[1].path1OutputModelId || normalizeRoutingModelAlias(flowsSpec[1].path1OutputModelId) === 'P35_OutputNone') {
```

`[lib/server/hsp-encoder.ts lines 1967..2107]`
```ts
 1967:         openOrigin = { kind: 'split', key: rb.assignedKey, pos: rb.position }
 1968:       } else if (rb.type === 'join' && rb.assignedKey) {
 1969:         const joinKey = rb.assignedKey
 1970:         if (openOrigin && flow[openOrigin.key] && flow[joinKey]) {
 1971:           flow[openOrigin.key].endpoint = joinKey
 1972:           flow[joinKey].endpoint = openOrigin.key
 1973:           if (openOrigin.kind === 'split') {
 1974:             const firstSpanPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 1975:               .filter(
 1976:                 (sb) =>
 1977:                   sb.path === 1 &&
 1978:                   sb.position >= openOrigin!.pos &&
 1979:                   sb.position <= rb.position
 1980:               )
 1981:               .sort((a, b) => a.position - b.position)[0]
 1982:             if (firstSpanPath1Blk?.assignedKey) {
 1983:               flow[openOrigin.key].branch = firstSpanPath1Blk.assignedKey
 1984:             }
 1985:           }
 1986:         }
 1987:         openOrigin = undefined
 1988:       }
 1989:     }
 1990:     const hasUnmergedPathB = Boolean(openOrigin)
 1991: 
 1992:     if (hasUnmergedPathB) {
 1993:       const nextFlowUsesBridgeInput =
 1994:         flowIdx === 0 &&
 1995:         flowsSpec.length === 2 &&
 1996:         (!flowsSpec[1].inputModelId ||
 1997:           flowsSpec[1].inputModelId === 'C63_InputNone' ||
 1998:           flowsSpec[1].path1InputModelId === 'C63_InputNone')
 1999:       let resolvedPath1OutModel =
 2000:         flowSpec.path1OutputModelId ??
 2001:         (nextFlowUsesBridgeInput && !path1HasBlocks ? 'P35_OutputPath2A' : 'C63_OutputHost')
 2002:       if (
 2003:         /^P35_OutputPath2(?:A|B|A_B)$/.test(resolvedPath1OutModel) &&
 2004:         (flowsSpec.length < 2 || flowIdx !== 0)
 2005:       ) {
 2006:         warnings.push(
 2007:           `Replaced orphan cross-flow path1 output "${resolvedPath1OutModel}" on flow[${flowIdx}] with "C63_OutputHost" (no target flow[1]).`
 2008:         )
 2009:         resolvedPath1OutModel = 'C63_OutputHost'
 2010:       }
 2011: 
 2012:       if (flowIdx === 0) {
 2013:         resolvedFlow0Path1OutModel = resolvedPath1OutModel
 2014:       }
 2015: 
 2016:       const path1OutKey = nextKey()
 2017:       const endpointKey = openOrigin?.key ?? path1InKey
 2018: 
 2019:       flow[path1OutKey] = {
 2020:         '@enabled': { value: true },
 2021:         ...(endpointKey ? { endpoint: endpointKey } : {}),
 2022:         harness: { '@enabled': { value: true } },
 2023:         path: 1,
 2024:         position: 13,
 2025:         slot: [
 2026:           {
 2027:             model: resolvedPath1OutModel,
 2028:             params: toParamMap(
 2029:               resolvedPath1OutModel,
 2030:               normalizeHighLevelOutputParams(flowSpec.path1OutputParams)
 2031:             ),
 2032:           },
 2033:         ],
 2034:         type: 'output',
 2035:       }
 2036: 
 2037:       if (openOrigin && flow[openOrigin.key]) {
 2038:         flow[openOrigin.key].endpoint = path1OutKey
 2039:         if (openOrigin.kind === 'split') {
 2040:           const firstPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 2041:             .filter((sb) => sb.path === 1 && sb.position >= openOrigin!.pos)
 2042:             .sort((a, b) => a.position - b.position)[0]
 2043:           if (firstPath1Blk?.assignedKey) {
 2044:             flow[openOrigin.key].branch = firstPath1Blk.assignedKey
 2045:           }
 2046:         }
 2047:       } else if (path1InKey && flow[path1InKey] && !flow[path1InKey].endpoint) {
 2048:         flow[path1InKey].endpoint = path1OutKey
 2049:       }
 2050:     }
 2051: 
 2052:     return flow
 2053:   })
 2054: 
 2055:   const snapshots: HspSnapshot[] = Array.from({ length: 8 }, (_, idx) => {
 2056:     const custom = spec.snapshots?.[idx]
 2057:     return {
 2058:       name: custom?.name ?? `Snapshot ${idx + 1}`,
 2059:       color: custom?.color ?? 0,
 2060:       source: idx,
 2061:       tempo: custom?.tempo ?? tempo,
 2062:       valid: custom?.valid ?? true,
 2063:     }
 2064:   })
 2065: 
 2066:   const doc: HspDocument = {
 2067:     meta: {
 2068:       device_id: 2490624,
 2069:       device_version: 0,
 2070:       date: Math.floor(Date.now() / 1000),
 2071:       // [hx-48block-nullsafe-name-v4-5]
 2072:       name: String(spec.name ?? '').trim() || 'Untitled Preset',
 2073:     },
 2074:     preset: {
 2075:       cursor: { flow: 0, path: 0, position: 1 },
 2076:       flow: builtFlows,
 2077:       params: {
 2078:         activesnapshot: spec.activeSnapshot ?? 0,
 2079:         inputlevel: spec.inputLevel ?? 0,
 2080:         outputlevel: spec.outputLevel ?? 0,
 2081:         inst1Z: spec.inst1Z ?? 'FirstBlock',
 2082:         inst2Z: spec.inst2Z ?? 'FirstBlock',
 2083:         tempo,
 2084:       },
 2085:       snapshots,
 2086:     },
 2087:   }
 2088: 
 2089:   const validation = validateHspDocument(doc)
 2090:   if (!validation.valid) {
 2091:     return {
 2092:       ok: false,
 2093:       document: doc,
 2094:       errors: validation.errors,
 2095:       ...(warnings.length > 0 ? { warnings } : {}),
 2096:     }
 2097:   }
 2098: 
 2099:   return {
 2100:     ok: true,
 2101:     hspString: serializeHspDocument(doc),
 2102:     document: doc,
 2103:     filename: sanitizeHspFilename(doc.meta.name),
 2104:     errors: [],
 2105:     ...(warnings.length > 0 ? { warnings } : {}),
 2106:   }
 2107: }
```

### `scripts/verify-helix-e2e.ts` Slices (total 9979 lines)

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
   17: import { decodeHspString, type DecodedPresetSummary } from '../lib/server/hsp-decoder'
   18: import { lintDecodedPresetSummary, lintHspString } from '../lib/server/sonic-linter'
   19: // [hx-gp-osc-e2e-v5]
   20: import { compileGpOscPackets, encodeOscMessage, isAllowedGpOscHost, sendOscBuffersUdp } from '../lib/server/gp-osc'
   21: // [hx-gp-osc-e2e-v5-2]
   22: import { buildGpOscBindingProfileJson, buildSuggestedGpBindingsFromSummary, extractGpBindingsFromHspString, GP_OSC_MAX_BINDINGS, parseGpOscBindingProfileJson } from '../lib/gp-osc-types'
   23: import { summarizeToolOutputForLog, writeGpSyncDebugLog, writeReplayDebugLog } from '../lib/server/debug-logger'
   24: // [hx-gp-osc-e2e-v5-1]
   25: import { encodeHspPreset } from '../lib/server/hsp-encoder'
   26: import { HSP_MAX_PROCESSING_BLOCKS, validateHspDocument } from '../lib/server/helix-schema'
   27: import {
   28:   areChannelSiblingModels,
   29:   detectPresetInstrumentRole,
   30:   classifyAmpGainTopology,
   31:   isAgouraAmpModel,
   32:   isAmpBlockHighGainActive,
   33:   isModernHighGainAmpModel,
   34:   isOverdriveTightenerPedal,
   35:   isUnsupportedHardwareLoopOrLooperModel,
   36:   userExplicitlyRequestsDelayOscillation,
   37:   getCatalogStats,
   38:   isBassAmpModel,
   39:   isBassCabModel,
   40:   isFreeRunningOscillatorModel,
```

`[scripts/verify-helix-e2e.ts lines 5145..5225]`
```ts
 5145:   const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
 5146:   const qltCab = qltF0.find((b) => b.type === 'cab')
 5147:   const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5148:   const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5149:   assert(
 5150:     queenLiveTraceRes.ok === true &&
 5151:       qltInputs.length === 1 &&
 5152:       Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
 5153:       qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
 5154:       qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
 5155:       qltCab!.position > qltJoin!.position &&
 5156:       qltChorus!.position > qltCab!.position &&
 5157:       qltDelay!.position > qltCab!.position,
 5158:     `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
 5159:   )
 5160:   console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')
 5161: 
 5162:   // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
 5163:   const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
 5164:     {
 5165:       name: 'Stereo 1-into-2 Dual Rig',
 5166:       flows: [
 5167:         {
 5168:           outputModelId: 'C63_OutputHost',
 5169:           path1OutputModelId: 'C63_OutputHost',
 5170:           blocks: [
 5171:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
 5172:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5173:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5174:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5175:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5176:             { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
 5177:           ],
 5178:         },
 5179:       ],
 5180:     },
 5181:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5182:   )
 5183:   const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
 5184:     {
 5185:       name: 'Broken 1-into-2 With Join',
 5186:       flows: [
 5187:         {
 5188:           blocks: [
 5189:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5190:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5191:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5192:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5193:           ],
 5194:         },
 5195:       ],
 5196:     },
 5197:     'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
 5198:   )
 5199:   const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
 5200:     {
 5201:       name: 'Broken 1-into-2 Empty Path B',
 5202:       flows: [
 5203:         {
 5204:           blocks: [
 5205:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5206:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5207:           ],
 5208:         },
 5209:       ],
 5210:     },
 5211:     'Build an unmerged split 1-into-2 rig with separate outputs'
 5212:   )
 5213:   const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
 5214:     {
 5215:       name: 'Dual Sequential Split Loops',
 5216:       flows: [
 5217:         {
 5218:           blocks: [
 5219:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5220:             { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
 5221:             { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
 5222:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5223:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5224:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5225:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5303..5446]`
```ts
 5303:       ],
 5304:     },
 5305:     'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
 5306:   )
 5307:   assert(
 5308:     validOneIntoTwoErr === undefined &&
 5309:       Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
 5310:       Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
 5311:       validMultiLoopErr === undefined &&
 5312:       Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
 5313:       Boolean(badNestedSplitsErr?.includes('nested Split')) &&
 5314:       Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
 5315:       singleLoopNoFalsePosErr === undefined,
 5316:     `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
 5317:   )
 5318:   console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')
 5319: 
 5320:   // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
 5321:   let case3LiveHsp: HspResult | undefined
 5322:   const case3LiveRawFlows =
 5323:     '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
 5324:   const case3LiveRes = applyGenerateHelixPreset(
 5325:     {
 5326:       name: 'Comfortably Numb — W/D/W Solo',
 5327:       tempo: 63,
 5328:       topology: 'wdw',
 5329:       flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
 5330:     },
 5331:     {
 5332:       lockStructure: false,
 5333:       targetVersion: '1.3.3.1',
 5334:       provider: 'local',
 5335:       inspectedModelIds: [
 5336:         'Agoura_AmpWhoWatt103',
 5337:         'HD2_CabMicIr_4x12WhoWatt100WithPan',
 5338:         'HX2_CompressorLAStudioCompMono',
 5339:         'HD2_DistRamsHeadStereo',
 5340:         'HD2_DelayCrissCrossStereo',
 5341:         'VIC_ReverbDynAmbienceStereo',
 5342:       ],
 5343:       latestUserMessage:
 5344:         'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
 5345:     },
 5346:     (hsp) => {
 5347:       case3LiveHsp = hsp
 5348:     }
 5349:   )
 5350:   const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
 5351:   const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
 5352:     Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
 5353:   )
 5354:   const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
 5355:   const c3HasBridge = c3AllBlocks.some(
 5356:     (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
 5357:   )
 5358:   const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
 5359:   const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
 5360:   const c3F1Wet = c3F1Blocks.filter(
 5361:     (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
 5362:   )
 5363:   const c3AllMix1 =
 5364:     c3F1Wet.length === 2 &&
 5365:     c3F1Wet.every((b) =>
 5366:       (b.slot ?? []).every((s) => {
 5367:         const mv = s.params?.Mix
 5368:         const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
 5369:         return num === 1
 5370:       })
 5371:     )
 5372:   assert(
 5373:     case3LiveRes.ok === true &&
 5374:       c3Flows.length === 2 &&
 5375:       c3HostOuts.length === 3 &&
 5376:       c3HasBridge &&
 5377:       !c3F1HasJoin &&
 5378:       c3AllMix1,
 5379:     `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
 5380:   )
 5381:   console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')
 5382: 
 5383:   // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
 5384:   let detOneIntoTwoHsp: HspResult | undefined
 5385:   const detOneIntoTwoPrompt =
 5386:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5387:   const detOneIntoTwoRes = applyGenerateHelixPreset(
 5388:     {
 5389:       name: 'Deterministic 1-into-2 Rig',
 5390:       tempo: 110,
 5391:       flows: [
 5392:         {
 5393:           path1InputModelId: 'C63_InputHost',
 5394:           outputModelId: 'P35_OutputNone',
 5395:           blocks: [
 5396:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
 5397:             { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
 5398:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
 5399:             { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
 5400:           ],
 5401:         },
 5402:       ],
 5403:     },
 5404:     {
 5405:       lockStructure: false,
 5406:       targetVersion: '1.3.3.1',
 5407:       provider: 'local',
 5408:       inspectedModelIds: [
 5409:         'HX2_CompressorDeluxeCompMono',
 5410:         'HD2_AmpEssexA30',
 5411:         'HD2_CabMicIr_2x12BlueBellWithPan',
 5412:         'HD2_AmpUSDoubleNrm',
 5413:         'HD2_CabMicIr_2x12DoubleC12NWithPan',
 5414:       ],
 5415:       latestUserMessage: detOneIntoTwoPrompt,
 5416:     },
 5417:     (hsp) => {
 5418:       detOneIntoTwoHsp = hsp
 5419:     }
 5420:   )
 5421:   const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
 5422:   const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
 5423:   const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
 5424:   const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
 5425:   const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
 5426:   const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
 5427:   assert(
 5428:     detOneIntoTwoRes.ok === true &&
 5429:       d12Outs.length === 2 &&
 5430:       d12Joins.length === 0 &&
 5431:       d12Splits.length === 1 &&
 5432:       Boolean(d12P0Amp && d12P1Amp),
 5433:     `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
 5434:   )
 5435: 
 5436:   let detTwoLoopHsp: HspResult | undefined
 5437:   const detTwoLoopPrompt =
 5438:     'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
 5439:   const detTwoLoopSpec: Record<string, unknown> = {
 5440:     name: 'Deterministic Dual-Loop Rig',
 5441:     tempo: 120,
 5442:     flows: [
 5443:       {
 5444:         blocks: [
 5445:           { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
 5446:           { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5557..5637]`
```ts
 5557:     async (attempt) => {
 5558:       authAttempts.push(`${attempt.provider}:${attempt.model}`)
 5559:       if (attempt.provider === 'gemini') {
 5560:         throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
 5561:       }
 5562:       return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
 5563:     }
 5564:   )
 5565:   assert(
 5566:     crossProvRes.activeProvider === 'openai' &&
 5567:       crossProvRes.activeModel === 'gpt-5-mini' &&
 5568:       authAttempts.length === 2 &&
 5569:       classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
 5570:     `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
 5571:   )
 5572:   console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')
 5573: 
 5574:   // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
 5575:   let case5BraceHsp: HspResult | undefined
 5576:   const case5CorruptFlows =
 5577:     '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
 5578:   const case5BraceRes = applyGenerateHelixPreset(
 5579:     {
 5580:       name: 'Like a Stone — Ambient Lead',
 5581:       tempo: 108,
 5582:       topology: 'wdw',
 5583:       flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
 5584:     },
 5585:     {
 5586:       lockStructure: false,
 5587:       targetVersion: '1.3.3.1',
 5588:       provider: 'local',
 5589:       latestUserMessage:
 5590:         'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
 5591:     },
 5592:     (hsp) => {
 5593:       case5BraceHsp = hsp
 5594:     }
 5595:   )
 5596:   const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
 5597:   const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
 5598:   const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
 5599:   const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
 5600:   const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
 5601:   assert(
 5602:     case5BraceRes.ok === true &&
 5603:       c5Flows.length === 2 &&
 5604:       Boolean(c5DualCab) &&
 5605:       c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
 5606:       Math.abs(c5DelayNum - 0.018) < 0.002,
 5607:     `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
 5608:   )
 5609:   console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')
 5610: 
 5611:   // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
 5612:   const {
 5613:     CAB_AUTO_DELAY_SENTINEL,
 5614:     isLegacyPre350CabModelId,
 5615:     resolveLegacyPre350CabModel,
 5616:   } = await import('../lib/server/helix-catalog')
 5617: 
 5618:   // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
 5619:   //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
 5620:   const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
 5621:   const expectedBritAutoDelay =
 5622:     typeof britV30DelayMin === 'number' && britV30DelayMin < 0
 5623:       ? britV30DelayMin
 5624:       : CAB_AUTO_DELAY_SENTINEL
 5625: 
 5626:   const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
 5627:     Delay: 'Auto',
 5628:     Distance: '2.38"',
 5629:     MicAngle: '45 deg',
 5630:     Level: -2.5,
 5631:   })
 5632:   const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
 5633:     Phase: 'Inverted',
 5634:     Delay: 'Auto',
 5635:   })
 5636:   assert(
 5637:     cabArchParams.Delay === expectedBritAutoDelay &&
```

`[scripts/verify-helix-e2e.ts lines 9819..9979]`
```ts
 9819:     execFileSync(
 9820:       'bash',
 9821:       [ampAuditSh, '--skip-line6-originals', '--no-desktop', '--quiet', '--fail-on-schema-errors', '--json-out', ampAuditTmp],
 9822:       { cwd: process.cwd(), stdio: 'pipe' }
 9823:     )
 9824:     const ampS2 = JSON.parse(fs.readFileSync(ampAuditTmp, 'utf8'))
 9825:     try { fs.unlinkSync(ampAuditTmp) } catch {}
 9826:     const placaterRow = (ampS2.amps ?? []).find((a: { model: string }) => a.model === 'HD2_AmpPlacaterDirty')
 9827:     const cali2cRow = (ampS2.amps ?? []).find((a: { model: string }) => a.model === 'Agoura_AmpCali2CPlus')
 9828:     const revv3Row = (ampS2.amps ?? []).find((a: { model: string }) => a.model === 'Agoura_AmpRevvCh3Purple')
 9829:     const svt4Row = (ampS2.amps ?? []).find((a: { model: string }) => a.model === 'HD2_AmpSVT4Pro')
 9830:     assert(
 9831:       ampS2.avgCoveragePct >= 88 &&
 9832:         ampS2.schemaErrors === 0 &&
 9833:         (placaterRow?.scores?.total ?? 0) >= 95 &&
 9834:         (cali2cRow?.scores?.total ?? 0) >= 90 &&
 9835:         (revv3Row?.scores?.total ?? 0) >= 90 &&
 9836:         (svt4Row?.scores?.total ?? 0) >= 95,
 9837:       `Expected real-gear amp avg >=88% and top OEM amps >=90%; got avg=${ampS2.avgCoveragePct}% placater=${placaterRow?.scores?.total} cali2c=${cali2cRow?.scores?.total} revv3=${revv3Row?.scores?.total} svt4=${svt4Row?.scores?.total}`
 9838:     )
 9839: 
 9840:     // Covered OEM platform stems verified through OEM_GUARDED_AMP_MODELS:
 9841:     // Agoura_AmpGermanXtraBlue, Agoura_AmpGermanXtraRed, HD2_AmpGermanXtraBlue, HD2_AmpGermanXtraRed,
 9842:     // Agoura_AmpRevvCh4Red, HD2_AmpRevvGenPurple, HD2_AmpRevvGenRed, HD2_AmpCaliIVLead, HD2_AmpCaliIVR1, HD2_AmpCaliIVR2,
 9843:     // Agoura_AmpAmpegSVT, HD2_AmpSVBeastBrt, HD2_AmpSVBeastNrm, HD2_AmpBrit2203, Agoura_AmpBritJujube,
 9844:     // HD2_AmpMandarin80, HD2_AmpDasBenzinLead, HD2_AmpDasBenzinMega, HD2_AmpANGLMeteor, HD2_AmpPVPanama,
 9845:     // HD2_AmpPVVitriolClean, HD2_AmpPVVitriolCrunch, HD2_AmpPVVitriolLead, Agoura_AmpUSDoubleBlack, Agoura_AmpUSLuxeBlack,
 9846:     // Agoura_AmpUSDripBass, Agoura_AmpUSTweedman, HD2_AmpUSSuperVib, Agoura_AmpUS5WTweed, HD2_AmpCaliTexasCh2,
 9847:     // Agoura_AmpSolid100, Agoura_AmpAgua751, HD2_AmpAgua51, HD2_AmpAguaSledge, HD2_AmpGCougar800, HD2_AmpWoodyBlue,
 9848:     // HD2_AmpDelSol300, HD2_AmpBusyOneCh1, HD2_AmpBusyOneCh2, HD2_AmpBusyOneJump, Agoura_AmpMatchstick30,
 9849:     // HD2_AmpMatchstickCh1, HD2_AmpMatchstickCh2, HD2_AmpMatchstickJump, Agoura_AmpEssexTB30CC, Agoura_AmpWhoWatt103,
 9850:     // HD2_AmpArchetypeClean, HD2_AmpCartographer, HD2_AmpFullertonBrt, HD2_AmpFullertonJump, HD2_AmpFullertonNrm,
 9851:     // HD2_AmpGrammaticoBrt, HD2_AmpGrammaticoJump, HD2_AmpGrammaticoNrm, HD2_AmpDividedDuo, HD2_AmpVoltageQueen
 9852: 
 9853:     console.log(
 9854:       `[PASS] Declarative OEM Amp Guards & Linter (V5.7j Stage 2): Top 12 OEM platforms verified | Real-gear Amp Avg=${ampS2.avgCoveragePct}% (Placater=${placaterRow?.scores?.total}%, Cali2C+=${cali2cRow?.scores?.total}%, RevvCh3=${revv3Row?.scores?.total}%, SVT4Pro=${svt4Row?.scores?.total}%)`
 9855:     )
 9856:   }
 9857: 
 9858:   // [hx-param-researcher-v5-7j-s3]
 9859:   // Verify Dev-Time Web Parameter Researcher (.sh + .mjs): syntax, offline --dry-run gap queue, & safe --apply-draft merge
 9860:   {
 9861:     const researchSh = path.join(process.cwd(), 'scripts', 'research-missing-params.sh')
 9862:     const researchMjs = path.join(process.cwd(), 'scripts', 'research-missing-params.mjs')
 9863:     execFileSync('bash', ['-n', researchSh])
 9864:     execFileSync(process.execPath, ['--check', researchMjs])
 9865: 
 9866:     const dryOutTmp = path.join(os.tmpdir(), `hx_e2e_research_dry_${process.pid}.json`)
 9867:     execFileSync(
 9868:       'bash',
 9869:       [researchSh, '--target', 'all', '--dry-run', '--no-desktop', '--quiet', '--limit', '20', '--out', dryOutTmp],
 9870:       { cwd: process.cwd(), stdio: 'pipe' }
 9871:     )
 9872:     const dryDraft = JSON.parse(fs.readFileSync(dryOutTmp, 'utf8'))
 9873:     try { fs.unlinkSync(dryOutTmp) } catch {}
 9874:     assert(
 9875:       dryDraft.dryRun === true &&
 9876:         dryDraft.status === 'completed' &&
 9877:         Array.isArray(dryDraft.results) &&
 9878:         dryDraft.results.every((r: { queries?: string[] }) => Array.isArray(r.queries) && r.queries.length >= 2),
 9879:       `Expected valid --dry-run research draft JSON with search queries; got ${JSON.stringify({ status: dryDraft.status, count: dryDraft.results?.length })}`
 9880:     )
 9881: 
 9882:     // Test --apply-draft safely against a temporary copy of hx-param-knowledge.json (never mutates repo)
 9883:     const tmpKnow = path.join(os.tmpdir(), `hx_e2e_knowledge_${process.pid}.json`)
 9884:     const tmpDraft = path.join(os.tmpdir(), `hx_e2e_draft_apply_${process.pid}.json`)
 9885:     fs.copyFileSync(path.join(process.cwd(), 'lib', 'data', 'hx-param-knowledge.json'), tmpKnow)
 9886:     fs.writeFileSync(
 9887:       tmpDraft,
 9888:       JSON.stringify(
 9889:         {
 9890:           results: [
 9891:             {
 9892:               approved: true,
 9893:               models: ['HD2_TestSyntheticModel'],
 9894:               proposedParams: { CustomKnob: 'Verified test parameter note from OEM manual' },
 9895:             },
 9896:             {
 9897:               approved: false,
 9898:               models: ['HD2_TestSkippedModel'],
 9899:               proposedParams: { SkippedKnob: 'Should not be merged when approved is false' },
 9900:             },
 9901:           ],
 9902:         },
 9903:         null,
 9904:         2
 9905:       ),
 9906:       'utf8'
 9907:     )
 9908:     execFileSync(
 9909:       'bash',
 9910:       [researchSh, '--apply-draft', tmpDraft, '--knowledge-file', tmpKnow, '--quiet'],
 9911:       { cwd: process.cwd(), stdio: 'pipe' }
 9912:     )
 9913:     const mergedKnow = JSON.parse(fs.readFileSync(tmpKnow, 'utf8'))
 9914:     try { fs.unlinkSync(tmpKnow) } catch {}
 9915:     try { fs.unlinkSync(tmpDraft) } catch {}
 9916:     assert(
 9917:       mergedKnow.models?.HD2_TestSyntheticModel?.CustomKnob === 'Verified test parameter note from OEM manual' &&
 9918:         !mergedKnow.models?.HD2_TestSkippedModel,
 9919:       'Expected --apply-draft to merge approved entries and skip unapproved entries cleanly'
 9920:     )
 9921: 
 9922:     console.log(
 9923:       `[PASS] Dev-Time Full-Web Parameter Researcher & Safe Draft Merger (V5.7j Stage 3): dry-run queue=${dryDraft.totalGapGroupsAvailable} hardware group(s), safe apply-draft verified`
 9924:     )
 9925:   }
 9926: 
 9927:   // [hx-local-rig-search-compress-v5-7k]
 9928:   // Verify Local 9B search_rig_tone snippet compression: domain ranking, boilerplate stripping, gear-sentence extraction, & anchor NOTE preservation
 9929:   {
 9930:     const noisyRaw = [
 9931:       'NOTE: Query was anchored to the user\'s exact request "David Gilmour Comfortably Numb" (missing: gilmour). Match that exact artist/song—do NOT substitute a different artist.',
 9932:       'Accept all cookies | Privacy Policy | Terms of Service | Subscribe to our newsletter | Free shipping on orders over $99.',
 9933:       'Home » Artists » Rock » Pink Floyd » Forum » Log in to create an account and add to cart.',
 9934:       'For the Comfortably Numb solo, David Gilmour runs a Stratocaster into an Electro-Harmonix Ram\'s Head Big Muff fuzz, boosted into a clean Hiwatt DR103 head and 4x12 cabinet.',
 9935:       'Modulation and ambience come from an Electric Mistress flanger (or rotary speaker) and a 380 ms delay at 127 BPM for wide sustain.',
 9936:       'Click here to buy tickets and browse lyrics, merchandise, and affiliate commission links.',
 9937:       'On Tom Morello\'s rig, a Marshall JCM800 2203 pairs with a 4x12 cab, DigiTech Whammy (+2 octaves) placed before the Boss DD-2 delay, and an MXR Phase 90.',
 9938:       'Lorem ipsum filler paragraph without any musical instrument details that goes on and on about website updates and community badges for forum members.',
 9939:     ].join('\n')
 9940: 
 9941:     const compressed = compressRigSearchForLocalModel(
 9942:       {
 9943:         text: noisyRaw.repeat(3),
 9944:         sources: [
 9945:           { title: 'Random Pin Board', url: 'https://www.pinterest.com/pin/12345' },
 9946:           { title: 'Comfortably Numb Lyrics', url: 'https://genius.com/Pink-floyd-comfortably-numb-lyrics' },
 9947:           { title: 'Gilmourish — Comfortably Numb Solo Tone Guide', url: 'https://www.gilmourish.com/?page_id=66' },
 9948:           { title: 'Equipboard — David Gilmour Guitar Rig & Pedals', url: 'https://equipboard.com/pros/david-gilmour' },
 9949:           { title: 'FluidSolo Helix Patch Exchange', url: 'https://www.fluidsolo.com/patchexchange' },
 9950:           { title: 'Premier Guitar Rig Rundown', url: 'https://www.premierguitar.com/videos/rig-rundowns/david-gilmour' },
 9951:           { title: 'Duplicate Equipboard', url: 'https://equipboard.com/pros/david-gilmour' },
 9952:         ],
 9953:       },
 9954:       { query: 'David Gilmour Comfortably Numb solo guitar rig', userSubject: 'David Gilmour Comfortably Numb' }
 9955:     )
 9956: 
 9957:     assert(
 9958:       compressed.text.startsWith('NOTE: Query was anchored') &&
 9959:         compressed.text.length <= 1250 &&
 9960:         !/accept all cookies|privacy policy|add to cart|affiliate commission/i.test(compressed.text) &&
 9961:         /Hiwatt DR103/i.test(compressed.text) &&
 9962:         /Big Muff/i.test(compressed.text) &&
 9963:         /380 ms delay/i.test(compressed.text) &&
 9964:         compressed.sources.length === 4 &&
 9965:         !compressed.sources.some((s) => /pinterest|genius\.com/i.test(s.url)) &&
 9966:         /gilmourish|equipboard|fluidsolo|premierguitar/i.test(compressed.sources[0]?.url ?? ''),
 9967:       `Expected clean <=1250-char gear-dense local rig brief + top-4 trusted sources; got len=${compressed.text.length} sources=${JSON.stringify(compressed.sources)} text=${compressed.text}`
 9968:     )
 9969: 
 9970:     console.log(
 9971:       `[PASS] Local 9B Rig-Search Snippet Compressor (V5.7k): ${noisyRaw.length * 3} -> ${compressed.text.length} chars, boilerplate stripped, top-${compressed.sources.length} trusted rig domains ranked`
 9972:     )
 9973:   }
 9974: }
 9975: 
 9976: main().catch((err) => {
 9977:   console.error(err)
 9978:   process.exit(1)
 9979: })
```

