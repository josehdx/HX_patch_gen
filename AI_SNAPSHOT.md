# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.61, mode=sliced)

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
493227f sync
e129f4f sync
59e70a4 sync
e47a8eb sync
bfd037e sync
b6a4af3 sync
20f0eae sync
6444bbc sync

-- VERSION.txt --
1.9.61

-- .env.local (VALUES REDACTED) --
GOOGLE_GENERATIVE_AI_API_KEY=<SET>
TAVILY_API_KEY=<SET>
DATABASE_URL=<SET>
```

## Project Tree & File Sizes
```
  app/UpdateBanner.tsx                                           2198 bytes
  app/api/catalog-meta/route.ts                                   764 bytes
  app/api/chat/route.ts                                         30078 bytes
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
  lib/data/hx-artist-rigs.json                                  11417 bytes
  lib/data/hx-param-knowledge.json                              25770 bytes
  lib/gp-osc-types.ts                                           18001 bytes
  lib/preset-topology.ts                                        17618 bytes
  lib/server/acoustic-sim-guard.ts                              20924 bytes
  lib/server/ai-tools.ts                                       620003 bytes
  lib/server/artist-rig-seeds.ts                                 6562 bytes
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
  lib/server/hsp-encoder.ts                                    107737 bytes
  lib/server/local-llm-helpers.ts                                8461 bytes
  lib/server/oem-amp-guards.ts                                  23810 bytes
  lib/server/rig-search-compress.ts                             16832 bytes
  lib/server/sonic-linter.ts                                    51602 bytes
  lib/server/stereo-doc-guard.ts                                13895 bytes
  lib/server/tavily.ts                                           6643 bytes
  lib/server/tone-lookup.ts                                      5800 bytes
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
  scripts/eval-local-9b.ts                                      23164 bytes
  scripts/replay-chat-log.ts                                    11625 bytes
  scripts/research-missing-params.mjs                           20564 bytes
  scripts/research-missing-params.sh                             2581 bytes
  scripts/run-rock-suite.mjs                                    17804 bytes
  scripts/run_lmstudio_qwen.sh                                  14795 bytes
  scripts/sync-stadium-catalog.mjs                              13081 bytes
  scripts/verify-helix-e2e.ts                                  510020 bytes
  docs/000_Like a Stone.hsp                                     62083 bytes
  docs/README.md                                                 3250 bytes
  docs/helix_native_preset_configuration_000_like_a_stone.md    10072 bytes
  docs/jinha_template_for_LM_studio                              7856 bytes
  docs/physics_layer_override_user_prompts.md                    3867 bytes
  docs/preset_effect_couplings_and_recipes.md                  109505 bytes
  docs/test-presets/01_Agoura_Rock_SinglePath.hsp               12609 bytes
  docs/test-presets/02_DualCab_Ambient_Stereo.hsp               13431 bytes
  docs/test-presets/03_Parallel_Split_Rig.hsp                   12952 bytes
```

## Core Route, Storage, Settings, Logger & Suite Runner
### `app/api/chat/route.ts` (30078 bytes)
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
   16:   isToneLookupOnlyRequest,
   17: } from '@/lib/server/ai-tools'
   18: import {
   19:   getAvailableVersions,
   20:   getDefaultVersion,
   21:   getModel,
   22:   isLegacyPre350CabModelId,
   23:   userMentionsIntroLicense,
   24:   userRequestsSymmetricWhammyBar,
   25:   userRequestsWdwTopology,
   26: } from '@/lib/server/helix-catalog'
   27: import { analyzePresetTopology } from '@/lib/preset-topology'
   28: import { lintDecodedPresetSummary } from '@/lib/server/sonic-linter'
   29: import {
   30:   summarizeToolOutputForLog,
   31:   writeChatDebugLog,
   32:   type RecordedToolCall,
   33: } from '@/lib/server/debug-logger'
   34: import type { AiProvider, DecodedBlockSummary, WebSearchMode } from '@/lib/types'
   35: 
   36: export const maxDuration = 300
   37: 
   38: const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
   39: 
   40: function resolveProvider(raw?: string, hasExplicitLocalUrl?: boolean): AiProvider {
   41:   const norm = (raw ?? '').trim().toLowerCase()
   42:   if (norm === 'anthropic' || norm === 'openai' || norm === 'gemini' || norm === 'local') {
   43:     return norm
   44:   }
   45:   if (hasExplicitLocalUrl) {
   46:     return 'local'
   47:   }
   48:   return 'gemini'
   49: }
   50: 
   51: function normalizeLocalBaseUrl(raw?: string): string {
   52:   const candidate = (raw || 'http://127.0.0.1:11434/v1').trim()
   53:   const parsed = new URL(candidate)
   54:   if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
   55:     throw new Error('Local LLM URL must use http:// or https://')
   56:   }
   57:   if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
   58:     throw new Error('Local LLM URL must point to localhost, 127.0.0.1, or [::1]')
   59:   }
   60:   let base = parsed.toString().replace(/\/+$/, '')
   61:   if (!base.endsWith('/v1')) base = `${base}/v1`
   62:   return base
   63: }
   64: 
   65: function resolveApiKey(provider: AiProvider, clientKey?: string): string {
   66:   const trimmed = (clientKey ?? '').trim()
   67:   if (provider === 'local') return trimmed || 'local-llm'
   68:   if (trimmed) return trimmed
   69:   if (provider === 'gemini') {
   70:     return (
   71:       process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
   72:       process.env.GEMINI_API_KEY ||
   73:       ''
   74:     ).trim()
   75:   }
   76:   if (provider === 'anthropic') {
   77:     return (process.env.ANTHROPIC_API_KEY || '').trim()
   78:   }
   79:   return (process.env.OPENAI_API_KEY || '').trim()
   80: }
   81: 
   82: function resolveModel(provider: AiProvider, clientModel?: string): string {
   83:   const trimmed = (clientModel ?? '').trim()
   84:   if (provider === 'local') return trimmed || 'qwen3.5'
   85:   const candidate =
   86:     trimmed ||
   87:     (provider === 'gemini'
   88:       ? process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
   89:       : provider === 'anthropic'
   90:         ? process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
   91:         : process.env.OPENAI_MODEL || 'gpt-5-mini')
   92:   const normalized = normalizeCloudModelForProvider(provider, candidate)
   93:   if (candidate && normalized !== candidate.replace(/^models\//i, '')) {
   94:     console.log(`[chat] upgraded retired model "${candidate}" -> "${normalized}"`)
   95:   }
   96:   return normalized
   97: }
   98: 
   99: // [hx-final-polish-s1-route-fallback]
  100: async function resolveLiveLocalTarget(
  101:   baseUrl: string,
  102:   requestedModel: string
  103: ): Promise<{ baseUrl: string; model: string; hasLoadedModels: boolean }> {
  104:   const probeModels = async (candidateBase: string): Promise<string[] | null> => {
  105:     try {
  106:       const res = await fetch(`${candidateBase}/models`, {
  107:         method: 'GET',
  108:         signal: AbortSignal.timeout(1500),
  109:       })
  110:       if (!res.ok) return null
  111:       const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
  112:       if (!Array.isArray(data?.data)) return null
  113:       // [hx-tier1-stage1-route]
  114:       return data.data
  115:         .filter((m) => {
  116:           const id = String(m?.id ?? '').trim()
  117:           const typ = String(m?.type ?? '').toLowerCase()
  118:           return Boolean(id) && typ !== 'embedding' && !/(?:embed|nomic)/i.test(id)
  119:         })
  120:         .map((m) => String(m?.id ?? '').trim())
  121:     } catch {
  122:       return null
  123:     }
  124:   }
  125: 
  126:   let activeBase = baseUrl
  127:   let loaded = await probeModels(activeBase)
  128:   if (!loaded || loaded.length === 0) {
  129:     const candidates = [
  130:       (process.env.HX_ACTIVE_LOCAL_BASE_URL || '').trim(),
  131:       'http://127.0.0.1:1234/v1',
  132:       'http://127.0.0.1:1235/v1',
  133:       'http://127.0.0.1:11434/v1',
  134:     ].filter((u) => Boolean(u) && u !== activeBase)
  135:     for (const alt of candidates) {
  136:       const altModels = await probeModels(alt)
  137:       if (altModels && altModels.length > 0) {
  138:         activeBase = alt
  139:         loaded = altModels
  140:         break
  141:       }
  142:     }
  143:   }
  144: 
  145:   if (!loaded || loaded.length === 0) {
  146:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: false }
  147:   }
  148:   if (loaded.includes(requestedModel)) {
  149:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  150:   }
  151: 
  152:   const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')
  153:   const reqLow = requestedModel.toLowerCase()
  154:   const reqNorm = norm(requestedModel)
  155:   const matched = loaded.find((id) => {
  156:     const idLow = id.toLowerCase()
  157:     const idNorm = norm(id)
  158:     if (idLow.includes(reqLow) || idNorm.includes(reqNorm)) return true
  159:     if ((reqNorm === 'qwen3.5' || reqNorm === 'qwen35') && /qwen[\s_-]*3\.5/i.test(idLow)) {
  160:       return true
  161:     }
  162:     return false
  163:   })
  164:   if (matched) {
  165:     return { baseUrl: activeBase, model: matched, hasLoadedModels: true }
  166:   }
  167:   if (loaded.length === 1) {
  168:     return { baseUrl: activeBase, model: loaded[0], hasLoadedModels: true }
  169:   }
  170:   return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  171: }
  172: 
  173: export async function POST(request: NextRequest) {
  174:   console.log('[chat] request received')
  175: 
  176:   let body: Record<string, unknown>
  177:   try {
  178:     const parsedBody = await request.json()
  179:     if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
  180:       return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
  181:     }
  182:     body = parsedBody as Record<string, unknown>
  183:   } catch {
  184:     return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  185:   }
  186:   const {
  187:     messages,
  188:     currentPresetSummary: rawCurrentPresetSummary,
  189:     currentPresetDocument,
  190:     lockStructure,
  191:     targetVersion: rawTargetVersion,
  192:     aiConfig: rawAiConfig,
  193:   } = body as Record<string, any>
  194:   const aiConfig = {
  195:     provider: rawAiConfig?.provider ?? body.provider,
  196:     model: rawAiConfig?.model ?? body.model,
  197:     apiKey: rawAiConfig?.apiKey ?? body.apiKey,
  198:     tavilyApiKey: rawAiConfig?.tavilyApiKey ?? body.tavilyApiKey,
  199:     localBaseUrl: rawAiConfig?.localBaseUrl ?? body.localBaseUrl,
  200:     webSearchMode: rawAiConfig?.webSearchMode ?? body.webSearchMode,
  201:     searxngUrl: rawAiConfig?.searxngUrl ?? body.searxngUrl,
  202:     enableFallback: rawAiConfig?.enableFallback ?? body.enableFallback,
  203:     allowLocalFallback: rawAiConfig?.allowLocalFallback ?? body.allowLocalFallback,
  204:     fallbackTargets: rawAiConfig?.fallbackTargets ?? body.fallbackTargets,
  205:   }
  206:   const currentPresetSummary =
  207:     rawCurrentPresetSummary ??
  208:     (currentPresetDocument &&
  209:     typeof currentPresetDocument === 'object' &&
  210:     Array.isArray(currentPresetDocument.preset?.flow)
  211:       ? (() => {
  212:           const flows = (currentPresetDocument.preset.flow as Array<Record<string, Record<string, unknown>>>).map(
  213:             (fl, flowIndex) => {
  214:               const entries = Object.entries(fl ?? {})
  215:                 .filter(([, blk]) => blk && typeof blk === 'object')
  216:                 .map(([blockKey, blk]) => {
  217:                   const rawSlots = Array.isArray(blk.slot)
  218:                     ? (blk.slot as Array<Record<string, unknown>>)
  219:                     : []
  220:                   const enObj = blk['@enabled'] as Record<string, unknown> | boolean | undefined
  221:                   const blkEnabled =
  222:                     typeof enObj === 'boolean'
  223:                       ? enObj
  224:                       : enObj && typeof enObj === 'object' && typeof enObj.value === 'boolean'
  225:                         ? enObj.value
  226:                         : true
  227:                   const blkType = String(blk.type ?? 'fx')
  228:                   const rawTrails = (
  229:                     blk.harness as { params?: { Trails?: { value?: unknown } } } | undefined
  230:                   )?.params?.Trails?.value
  231:                   return {
  232:                     flowIndex,
  233:                     blockKey,
  234:                     type: blkType,
  235:                     path: (Number(blk.path ?? 0) === 1 ? 1 : 0) as 0 | 1,
  236:                     position: Number(blk.position ?? 0),
  237:                     enabled: blkEnabled,
  238:                     ...(typeof rawTrails === 'boolean' ? { trails: rawTrails } : {}),
  239:                     ...(typeof blk.endpoint === 'string' && blk.endpoint ? { endpoint: blk.endpoint } : {}),
  240:                     ...(typeof blk.branch === 'string' && blk.branch ? { branch: blk.branch } : {}),
  241:                     slots: rawSlots.map((s) => {
  242:                       const modelId = String(s?.model ?? '')
  243:                       const catalogEntry = getModel(modelId)
  244:                       const resolvedCat =
  245:                         catalogEntry?.category ??
  246:                         (blkType === 'cab' || blkType === 'ir' || isLegacyPre350CabModelId(modelId)
  247:                           ? 'cab'
  248:                           : blkType === 'amp'
  249:                             ? 'amp'
  250:                             : blkType === 'split' || blkType === 'join' || blkType === 'input' || blkType === 'output'
  251:                               ? 'routing'
  252:                               : 'unknown')
  253:                       const rawParams =
  254:                         s && typeof s.params === 'object' && s.params
  255:                           ? (s.params as Record<string, unknown>)
  256:                           : {}
  257:                       const flatParams: Record<string, number | boolean | string> = {}
  258:                       for (const [pk, pv] of Object.entries(rawParams)) {
  259:                         const v =
  260:                           pv && typeof pv === 'object' && 'value' in (pv as Record<string, unknown>)
  261:                             ? (pv as Record<string, unknown>).value
  262:                             : pv
  263:                         if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
  264:                           flatParams[pk] = v
  265:                         }
  266:                       }
  267:                       return {
  268:                         modelId,
  269:                         category: resolvedCat,
  270:                         enabled: typeof s?.['@enabled'] === 'boolean' ? Boolean(s['@enabled']) : blkEnabled,
  271:                         params: flatParams,
  272:                       }
  273:                     }),
  274:                   }
  275:                 })
  276:                 .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))
  277:               return { flowIndex, blocks: entries }
  278:             }
  279:           )
  280:           return {
  281:             name: String(currentPresetDocument.meta?.name ?? 'Attached Preset'),
  282:             tempo: Number(currentPresetDocument.preset?.params?.tempo ?? 120),
  283:             flows,
  284:             topology: analyzePresetTopology(flows as unknown as Parameters<typeof analyzePresetTopology>[0]),
  285:           }
  286:         })()
  287:       : null)
  288: 
  289:   const availableVersions = getAvailableVersions()
  290:   const defaultVersion = getDefaultVersion()
  291:   const targetVersion =
  292:     typeof rawTargetVersion === 'string' && availableVersions.includes(rawTargetVersion)
  293:       ? rawTargetVersion
  294:       : defaultVersion
  295: 
  296:   if (!Array.isArray(messages) || messages.length === 0) {
  297:     return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  298:   }
  299: 
  300:   const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = []
  301:   for (const rawMsg of messages) {
  302:     if (
  303:       !rawMsg ||
  304:       typeof rawMsg !== 'object' ||
  305:       (rawMsg.role !== 'user' && rawMsg.role !== 'assistant') ||
  306:       typeof rawMsg.content !== 'string'
  307:     ) {
  308:       return NextResponse.json(
  309:         { error: 'Each message must have role ("user"|"assistant") and string content' },
  310:         { status: 400 }
  311:       )
  312:     }
  313:     cleanMessages.push({ role: rawMsg.role, content: rawMsg.content })
  314:   }
  315: 
  316:   const provider = resolveProvider(
  317:     aiConfig?.provider,
  318:     Boolean((rawAiConfig?.localBaseUrl ?? body.localBaseUrl) && !(rawAiConfig?.apiKey ?? body.apiKey))
  319:   )
  320:   const rawUserPrompt = stripPresetContext(
  321:     [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  322:   )
  323:   setActiveAcousticAuditContext({ userText: rawUserPrompt, researchText: '' })
  324:   const acousticIntent = detectAcousticGuitarIntent(rawUserPrompt)
  325: 
  326:   if (currentPresetSummary && cleanMessages.length > 0) {
  327:     if (!currentPresetSummary.topology && Array.isArray(currentPresetSummary.flows)) {
  328:       currentPresetSummary.topology = analyzePresetTopology(currentPresetSummary.flows)
  329:     }
  330:     const lastIdx = cleanMessages.length - 1
  331:     if (cleanMessages[lastIdx].role === 'user') {
  332:       const resolvedClarification = resolveClarificationFollowUp(
  333:         cleanMessages,
  334:         currentPresetSummary
  335:       )
  336:       const recentUserText = cleanMessages
  337:         .filter((m) => m.role === 'user')
  338:         .slice(-2)
  339:         .map((m) => stripPresetContext(m.content))
  340:         .join('\n')
  341:       const wantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserText)
  342:       // [hx-tone-lookup-qa-v5-7m]
  343:       const latestUserOnlyForLookup = stripPresetContext(
  344:         [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  345:       )
  346:       const isToneLookupOnlyTurn = isToneLookupOnlyRequest(latestUserOnlyForLookup)
  347: 
  348:       const lockNote = isToneLookupOnlyTurn
  349:         ? ''
  350:         : lockStructure
  351:         ? '\n[lockStructure=true: Use modify_helix_template ONLY (no model field; OMIT slotIndex except 0 or 1 on dual-cab blocks). You may call search_rig_tone AT MOST ONCE (combine rig+tuning+BPM) and get_helix_model_params ONCE for <=4 models (never re-fetch models already inspected). Keep structure, models, input/output, split/join bypass, and stereo pan/balance intact; update processing @enabled states, parameters (including non-structural split/join RouteTo/Frequency/Threshold/A Level/B Level when needed), and name/tempo (pass song BPM). Note: VIC_DelayPolySustain is freeze/sustain, NOT an echo delay (use HD2_DelayCrissCrossStereo for echo). Whammy pitch uses whole-integer relative semitones (0=original pitch, -1=Eb, -2=D, +24=+2oct) with ONE of Heel/Toe anchored at 0 unless symmetric floating bar was explicitly requested. Report song tuning, never silently enable pitch unless asked, note locked-amp headroom limits honestly, and report ONLY saved finalBlocks.]'
  352:         : '\n[lockStructure=false (Unlocked Preset Edit — NOTHING IS LOCKED): Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset\'s amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. HD2_AmpGSG100), SWAP the amp block (e.g. b08) by passing "model": "<exactVerifiedModelId>" inside updates[] (omitting "model" leaves the old model unchanged!). To insert or remove Split (P35_AppDSPSplitY/AB/XOver/Dyn), Merge (P35_AppDSPJoin), or parallel path: 1 (Path B) blocks directly on the active preset without regenerating from scratch, pass insertBlocks (with initial DSP params inline inside insertBlocks[].params—never put Path B Mix: 1.0 onto an existing Path A block in updates[]) and/or removeBlocks in modify_helix_template. Search by short 1-2 word real gear keyword + category (e.g. query: "JCM800", category: "amp"), NOT vendor prefixes ("Agoura_Amp"/"HD2_Amp") or models already in the preset. OMIT slotIndex except 0 or 1 on dual-cab blocks. Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo. Whammy pitch uses whole-integer relative semitones with ONE of Heel/Toe at 0 unless symmetric floating bar was explicitly requested. Workflow: (1) search_rig_tone ONCE only for artist/song tones (skip when gear/routing is explicit), (2) batch search_helix_models in ONE turn, (3) get_helix_model_params once for up to 10 models (including replacement amp), (4) modify_helix_template ONCE for 1-6 changed blocks. FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure. Report ONLY saved finalBlocks.]'
  353: 
  354:       const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
  355:       let duplicateNote = ''
  356:       if (duplicateGroups.length > 0) {
  357:         const famSummary = duplicateGroups
  358:           .map(
  359:             (g) =>
  360:               `${g.category}: ${g.blocks
  361:                 .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
  362:                 .join(', ')}`
  363:           )
  364:           .join(' | ')
  365:         if (resolvedClarification) {
  366:           const chosenDesc = resolvedClarification.selectedBlocks
  367:             .map((b) => `${b.flowIndex}:${b.blockKey} (${b.modelId})`)
  368:             .join(', ')
  369:           const pitchGuidance =
  370:             resolvedClarification.category === 'pitch'
  371:               ? wantsSymmetricWhammy
  372:                 ? ' Set equal opposite integer Heel/Toe offsets (e.g. -12/+12) with Pedal/Position=0.5 (center unison) and Mix: 1.0.'
  373:                 : ' Set Mix: 1.0 and whole-integer relative semitones with ONE of Heel/Toe at 0 (original pitch) and the other at the target shift (e.g. -1 for Eb, -2 for D Std, +24 for +2 oct), parking Pedal/Position on the shifted endpoint.'
  374:               : ''
  375:           const priorCue = resolvedClarification.priorUserRequest
  376:             ? ` ALSO apply all remaining song/name/tempo/amp/FX tweaks from the prior request: "${resolvedClarification.priorUserRequest}".`
  377:             : ''
  378:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Clarification Resolved]: User chose ${chosenDesc}. DO NOT repeat the clarification question—call modify_helix_template IMMEDIATELY enabling ONLY the chosen block(s) and keeping sibling variations untouched.${pitchGuidance}${priorCue}`
  379:         } else {
  380:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling, leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments in the same modify_helix_template call. If the user asks to enable/disable/tweak a duplicate family WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask which specific block they mean.`
  381:         }
  382:       }
  383: 
  384:       const symmetricWhammyNote = wantsSymmetricWhammy
  385:         ? '\n[Symmetric Floating Whammy Bar Requested]: User explicitly requested equally distributed symmetric Heel/Toe pitch offsets centered at original pitch (0 semitones). Set Heel/HeelShift = -N, Toe/ToeShift = +N (whole integers within model bounds), Pedal/Position = 0.5 (50% center unison), and Mix = 1.0.'
  386:         : ''
  387: 
  388:       const wantsWdw = userRequestsWdwTopology(recentUserText)
  389:       const hasExistingWdwSkeleton = Boolean(currentPresetSummary.topology?.isWdwFamily)
  390:       const f0SplitModel =
  391:         currentPresetSummary.flows?.[0]?.blocks?.find((b: DecodedBlockSummary) => b.type === 'split')?.slots?.[0]?.modelId ?? ''
  392:       const f0SplitHint =
  393:         f0SplitModel === 'P35_AppDSPSplitAB'
  394:           ? ' (plus Path 1 [flowIndex:0] Split A/B RouteTo if needed)'
  395:           : ' (leave Path 1 [flowIndex:0] Split Y untouched—it already splits evenly and has no RouteTo param)'
  396:       const wdwConversionNote = !wantsWdw
  397:         ? ''
  398:         : hasExistingWdwSkeleton
  399:           ? `\n[W/D/W Conversion Requested]: Keep Path 1 (flowIndex:0) dry-core blocks (Wah, Drive, Amp, Dual Cab) UNTOUCHED unless explicitly asked to change them—send updates ONLY for Path 2 (flowIndex:1) blocks${f0SplitHint}. On stereo dual delays (e.g. HD2_DelayCrissCrossStereo), set TempoSync1: true, TempoSync2: true, SyncSelect1 (6=1/4, 8=1/8D, 9=1/8, 12=1/16) with PanA: 0 (Left), SyncSelect2 with PanB: 1 (Right), Headroom (dB, e.g. 0), Trails: true, Mix: 1.0, and Level (dB, e.g. -6).`
  400:           : lockStructure
  401:             ? `\n[Locked Topology Boundary]: Active preset uses "${currentPresetSummary.topology?.shortBadge ?? '1-Flow Serial'}" routing without a 2-flow, 3-bus W/D/W split skeleton. Converting it to Wet/Dry/Wet requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host outputs—DO NOT call modify_helix_template; tell the user directly to uncheck Lock Structure and re-send the request.`
  402:             : '\n[Unlocked Topology Rebuild -> W/D/W]: Active preset lacks a 2-flow, 3-bus W/D/W skeleton and lockStructure=false. Call generate_helix_preset with topology: "wdw", carrying over the active preset\'s amp, cab, drives, and tempo to rebuild it into a 2-flow, 3-bus Kill-Dry W/D/W rig.'
  403: 
  404:       const serializedPresetContext =
  405:         provider === 'local'
  406:           ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
  407:           : JSON.stringify(currentPresetSummary)
  408:       cleanMessages[lastIdx] = {
  409:         ...cleanMessages[lastIdx],
  410:         content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}${symmetricWhammyNote}${wdwConversionNote}`,
  411:       }
  412:     }
  413:   }
  414:   const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  415:   let model = resolveModel(provider, aiConfig?.model)
  416:   const tavilyApiKey = (
  417:     (aiConfig?.tavilyApiKey ?? '').trim() ||
  418:     (process.env.TAVILY_API_KEY ?? '').trim()
  419:   )
  420:   const webSearchMode: WebSearchMode = aiConfig?.webSearchMode ?? 'auto'
  421:   const searxngUrl = (aiConfig?.searxngUrl ?? 'http://127.0.0.1:8080').trim()
  422: 
  423:   let localBaseUrl: string | undefined
  424:   if (provider === 'local') {
  425:     try {
  426:       localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
  427:     } catch (err) {
  428:       return NextResponse.json(
  429:         { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
  430:         { status: 400 }
  431:       )
  432:     }
  433:     const resolvedLocal = await resolveLiveLocalTarget(localBaseUrl, model)
  434:     localBaseUrl = resolvedLocal.baseUrl
  435:     model = resolvedLocal.model
  436:   }
  437: 
  438:   if (!apiKey && provider !== 'local') {
  439:     return NextResponse.json(
  440:       {
  441:         error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
  442:       },
  443:       { status: 400 }
  444:     )
  445:   }
  446: 
  447:   console.log(
  448:     `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
  449:   )
  450: 
  451:   const reqStartMs = Date.now()
  452:   const recordedTools: RecordedToolCall[] = []
  453:   const inputSummaryMeta = currentPresetSummary
  454:     ? {
  455:         name: String(currentPresetSummary.name ?? ''),
  456:         tempo: Number(currentPresetSummary.tempo ?? 120),
  457:         ...(currentPresetSummary.topology?.shortBadge
  458:           ? { topology: String(currentPresetSummary.topology.shortBadge) }
  459:           : {}),
  460:       }
  461:     : null
  462: 
  463:   const secondaryTargets: CloudFallbackTarget[] = []
  464:   if (provider !== 'local' && aiConfig.enableFallback !== false) {
  465:     if (Array.isArray(aiConfig.fallbackTargets)) {
  466:       for (const ft of aiConfig.fallbackTargets as Array<Record<string, unknown>>) {
  467:         if (!ft || typeof ft !== 'object') continue
  468:         const fp = resolveProvider(String(ft.provider ?? ''))
  469:         const fm = resolveModel(fp, typeof ft.model === 'string' ? ft.model : undefined)
  470:         const fk = resolveApiKey(fp, typeof ft.apiKey === 'string' ? ft.apiKey : undefined)
  471:         if (fp === 'local') {
  472:           try {
  473:             const fbBase = normalizeLocalBaseUrl(
  474:               typeof ft.localBaseUrl === 'string' ? ft.localBaseUrl : aiConfig.localBaseUrl
  475:             )
  476:             const live = await resolveLiveLocalTarget(fbBase, fm)
  477:             secondaryTargets.push({
  478:               provider: 'local',
  479:               model: live.model,
  480:               apiKey: 'local-llm',
  481:               localBaseUrl: live.baseUrl,
  482:             })
  483:           } catch {
  484:             // ignore invalid local fallback URL
  485:           }
  486:         } else if (fk) {
  487:           secondaryTargets.push({ provider: fp, model: fm, apiKey: fk })
  488:         }
  489:       }
  490:     }
  491:     for (const altProv of ['gemini', 'openai', 'anthropic'] as const) {
  492:       if (altProv === provider) continue
  493:       const envKey = resolveApiKey(altProv)
  494:       if (envKey) {
  495:         secondaryTargets.push({
  496:           provider: altProv,
  497:           model: resolveModel(altProv),
  498:           apiKey: envKey,
  499:         })
  500:       }
  501:     }
  502:     if (aiConfig.allowLocalFallback === true) {
  503:       try {
  504:         const candLocalBase = normalizeLocalBaseUrl(
  505:           aiConfig.localBaseUrl || 'http://127.0.0.1:1234/v1'
  506:         )
  507:         const live = await resolveLiveLocalTarget(candLocalBase, 'qwen3.5')
  508:         if (live.hasLoadedModels) {
  509:           secondaryTargets.push({
  510:             provider: 'local',
  511:             model: live.model,
  512:             apiKey: 'local-llm',
  513:             localBaseUrl: live.baseUrl,
  514:           })
  515:         }
  516:       } catch {
  517:         // ignore offline local fallback
  518:       }
  519:     }
  520:   }
  521: 
  522:   try {
  523:     const result = await runChat({
  524:       messages: cleanMessages,
  525:       provider,
  526:       model,
  527:       apiKey,
  528:       tavilyApiKey,
  529:       localBaseUrl,
  530:       webSearchMode,
  531:       searxngUrl,
  532:       enableCloudFallback: aiConfig.enableFallback !== false,
  533:       secondaryTargets,
  534:       onFallbackAttemptReset: () => {
  535:         recordedTools.length = 0
  536:       },
  537:       systemInstruction: `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.${userMentionsIntroLicense(rawUserPrompt) ? '\n- **Helix Stadium Native Intro License Active**: Omit all Pitch/Synth, Wah/Filter, and Volume/Pan (HD2_VolPan*) models—those categories are disabled in the free Intro version.' : ''}${selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary))}${buildAcousticSimSystemPromptDirective(acousticIntent, Boolean(currentPresetSummary), Boolean(lockStructure))}`,
  538:       currentPresetDocument: currentPresetDocument ?? undefined,
  539:       lockStructure: Boolean(lockStructure),
  540:       targetVersion,
  541:       onToolExecuted: ({ name, input, output, durationMs }) => {
  542:         const { ok, summary } = summarizeToolOutputForLog(name, output)
  543:         recordedTools.push({
  544:           seq: recordedTools.length + 1,
  545:           name,
  546:           input,
  547:           durationMs,
  548:           ok,
  549:           outputSummary: summary,
  550:         })
  551:       },
  552:     })
  553: 
  554:     const effectiveProvider = result.activeProvider ?? provider
  555:     const effectiveModel = result.activeModel ?? model
  556: 
  557:     if (result.hsp?.summary) {
  558:       result.hsp.sonicLint = lintDecodedPresetSummary(result.hsp.summary, {
  559:         userPrompt: rawUserPrompt,
  560:       })
  561:     }
  562: 
  563:     writeChatDebugLog({
  564:       provider: effectiveProvider,
  565:       model: effectiveModel,
  566:       ...(result.fallbackUsed
  567:         ? {
  568:             requestedProvider: provider,
  569:             requestedModel: model,
  570:             fallbackUsed: true,
  571:             fallbackEvents: (result.fallbackEvents ?? []) as unknown as Array<Record<string, unknown>>,
  572:           }
  573:         : {}),
  574:       targetVersion,
  575:       lockStructure: Boolean(lockStructure),
  576:       webSearchMode,
  577:       ...(localBaseUrl ? { localBaseUrl } : {}),
  578:       ...(webSearchMode === 'searxng' ? { searxngUrl } : {}),
  579:       userPrompt: rawUserPrompt,
  580:       messageCount: cleanMessages.length,
  581:       inputPresetSummary: inputSummaryMeta,
  582:       inputPresetDocument: currentPresetDocument ?? null,
  583:       toolCalls: recordedTools,
  584:       outputPreset: result.hsp
  585:         ? {
  586:             filename: result.hsp.filename,
  587:             name: result.hsp.summary.name,
  588:             tempo: result.hsp.summary.tempo,
  589:             ...(result.hsp.summary.topology?.shortBadge
  590:               ? { topology: result.hsp.summary.topology.shortBadge }
  591:               : {}),
  592:             blockCount: result.hsp.summary.flows.reduce((s, f) => s + f.blocks.length, 0),
  593:             ...(result.hsp.sonicLint
  594:               ? {
  595:                   sonicLint: {
  596:                     score: result.hsp.sonicLint.score,
  597:                     grade: result.hsp.sonicLint.grade,
  598:                     categoryScores: result.hsp.sonicLint.categoryScores,
  599:                     findingsCount: result.hsp.sonicLint.findings.length,
  600:                     findings: result.hsp.sonicLint.findings.map((fn) => ({
  601:                       id: fn.id,
  602:                       severity: fn.severity,
  603:                       category: fn.category,
  604:                       ...(fn.blockRef ? { blockRef: fn.blockRef } : {}),
  605:                       message: fn.message,
  606:                     })),
  607:                   },
  608:                 }
  609:               : {}),
  610:           }
  611:         : null,
  612:       assistantMessage: result.message,
  613:       sourcesCount: result.sources?.length ?? 0,
  614:       totalDurationMs: Date.now() - reqStartMs,
  615:     })
  616: 
  617:     console.log('[chat] done')
  618:     return NextResponse.json(result)
  619:   } catch (err) {
  620:     console.error('[chat] error:', err)
  621:     const message = err instanceof Error ? err.message : 'Internal server error'
  622:     writeChatDebugLog({
  623:       provider,
  624:       model,
  625:       targetVersion,
  626:       lockStructure: Boolean(lockStructure),
  627:       webSearchMode,
  628:       ...(localBaseUrl ? { localBaseUrl } : {}),
  629:       userPrompt: rawUserPrompt,
  630:       messageCount: cleanMessages.length,
  631:       inputPresetSummary: inputSummaryMeta,
  632:       inputPresetDocument: currentPresetDocument ?? null,
  633:       toolCalls: recordedTools,
  634:       error: message,
  635:       totalDurationMs: Date.now() - reqStartMs,
  636:     })
  637:     return NextResponse.json({ error: message }, { status: 500 })
  638:   }
  639: }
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

### `lib/server/ai-tools.ts` Slices (total 13984 lines)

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
   72: import { buildArtistRigSeedPromptDirective, loadArtistRigSeeds, matchArtistRigSeed } from './artist-rig-seeds'
   73: import { applyOemAmpSwitchGuards } from './oem-amp-guards'
   74: import {
   75:   type HspBlock,
   76:   HspDocument,
   77:   type HspParamValue,
   78:   serializeHspDocument,
   79:   validateHspDocument,
   80: } from './helix-schema'
   81: // [hx-acoustic-sim-v5-6a]
   82: import {
   83:   encodeHspPreset as rawEncodeHspPreset,
   84:   HighLevelPresetSpec,
   85:   sanitizeHspFilename,
   86:   detectStereoRoutingIntent,
   87: } from './hsp-encoder'
   88: import { DecodedPresetSummary, decodeHspString } from './hsp-decoder'
   89: import { searchRigTone as rawSearchRigTone } from './tavily'
   90: import {
   91:   appendAcousticResearchContext,
   92:   buildAcousticSimSystemPromptDirective,
   93:   detectAcousticGuitarIntent,
   94:   enforceAcousticSimOnPresetDocument,
   95:   enforceAcousticSimOnSpec,
   96:   getActiveAcousticAuditContext,
   97:   setActiveAcousticAuditContext,
   98: } from './acoustic-sim-guard'
   99: // [hx-decompose-v5-7q-s1]
  100: import {
  101:   TONE_LOOKUP_EXCLUDED_TOOL_NAMES,
  102:   isToneLookupOnlyRequest,
  103:   buildToneLookupSystemDirective,
  104: } from './tone-lookup'
  105: import { enforceStereoIntegrityOnPresetDocument } from './stereo-doc-guard'
```

`[lib/server/ai-tools.ts lines 1064..1144]`
```ts
 1064:       const mentionsFbControl =
 1065:         /(?:always[-\s]*on|dry\s*kill|momentary|footswitch|on[-\s]*demand|silence\s*thresh|toggle\s+it|off\s+by\s+default)/i.test(
 1066:           lowerMsg
 1067:         ) &&
 1068:         /feedbacker|e[-\s]*bow/i.test(lowerMsg) &&
 1069:         (!hasAlwaysOnDryKill || /dry[-\s]*kill/i.test(lowerMsg))
 1070:       return !mentionsFbControl
 1071:     }
 1072:     return true
 1073:   })
 1074:   if (missingNotes.length === 0) return message
 1075:   const section = `\n\n### Performance & Triggering Notes\n${missingNotes.map((n) => `- ${n}`).join('\n')}`
 1076:   return `${message.trimEnd()}${section}`
 1077: }
 1078: 
 1079: export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).
 1080: 
 1081: Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.
 1082: 
 1083: ## Platform Rules (Helix Stadium Native v1.4)
 1084: - **Hardware Compatibility & DSP**: Helix Stadium Native supports **Hardware Compatibility: Off** (lifts hardware DSP percentage limits on host CPU) and **Hardware Compatibility: On** (balances DSP across Path 1 and Path 2—placing pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
 1085: - **Exact 2-Path Coordinate Mapping (NEVER invent a 3rd "Flow 2")**: Helix Stadium Native has **ONLY 2 main signal paths**, each with an upper (A) and lower parallel (B) stereo 2-channel branch (up to **12** processing/Split/Merge slots at \`position: 1..12\` per sub-path; **24** blocks in a single Path 1A->1B serial chain; up to **48** total blocks in a 1A->1B->2A->2B super-serial chain):
 1086:   - **Path 1A** = \`flowIndex: 0, path: 0\` (block prefix \`0:bXX\`)
 1087:   - **Path 1B** = \`flowIndex: 0, path: 1\` (block prefix \`0:bXX\`)
 1088:   - **Path 2A** = \`flowIndex: 1, path: 0\` (block prefix \`1:bXX\`)
 1089:   - **Path 2B** = \`flowIndex: 1, path: 1\` (block prefix \`1:bXX\`)
 1090:   - When describing presets to the user, ALWAYS use official UI names (**Path 1A, Path 1B, Path 2A, Path 2B**) paired with exact JSON keys (\`0:bXX\` / \`1:bXX\`), and NEVER refer to \`flow[1]\` as a third flow.
 1091: - **Strict Parameter & Routing Ground Truth**: NEVER invent, guess, or estimate parameter names or numbers (e.g. Amp Gain/EQ, Cab Mic/Distance, Tremolo Speed/Depth, Reverb Decay/RoomSize) that are not explicitly present in \`[Active Helix Stadium Native Preset Context]\`. Report ONLY the exact values printed in the context. Likewise, ONLY report a Path 1B or Path 2B Input block if an explicit \`(input,Path 1B@0)\` or \`(input,Path 2B@0)\` entry appears in \`blocks\`—otherwise Path B branches directly from its \`Split\` block with no input node of its own.
 1092: - **DAW Host Insert Mode**: In Cubase, Pro Tools, and Logic Pro, inserting Stadium Native as **Mono>Mono** sums final output to mono regardless of stereo blocks; use **Mono>Stereo** or a stereo track to preserve stereo imaging.
 1093: - **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.
 1094: 
 1095: ## Required Workflow
 1096: 1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
 1097: 2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
 1098:    - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
 1099:    - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
 1100:    - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
 1101: 3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
 1102: 4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.
 1103: 
 1104: ## Signal-Chain Best Practices (Official v1.4 Mono/Stereo Rules)
 1105: - **Mono-Only Blocks (Collapse Preceding Stereo to Mono)**: All **Amp**, **Preamp**, **Poly** (e.g. \`L6SPB_PolyWham\`, \`VIC_DelayPolySustain\`), **Clone**, and any \`*Mono\` effect blocks are mono-only and collapse any preceding stereo signal on the same Path to mono. Keep pre-amp FX strictly \`*Mono\` (Wah / Pitch / Compressor / Overdrive / Fuzz) before an Amp/Preamp/Clone.
 1106: - **Legacy Subcategory Mono/Stereo Behavior**: Legacy Distortion, Dynamics, and Pitch/Synth models are **mono**; Legacy Modulation & Delay models **vary** (mono, stereo, or mono-in/stereo-out, and adjusting \`Mix\` can narrow the incoming stereo image); Legacy Filter and Reverb models are **stereo**.
 1107: - **Whammy Pitch Rules (\`L6SPB_PolyWham\` \`-36..+24\`, \`HD2_PitchPitchWhamMono\`/\`Stereo\` \`-24..+24\`, whole integers only, \`0\`=original pitch)**:
 1108:   - **Standard Detune / Directional Sweep (Default)**: ONE endpoint (\`Heel\`/\`HeelShift\` or \`Toe\`/\`ToeShift\`) MUST ALWAYS be \`0\` (original pitch) and the other set to the integer shift (\`-1\`=Eb, \`-2\`=D Std, \`+12\`=+1 oct UP, \`+24\`=+2 oct UP — e.g. Tom Morello's "Like a Stone" solo sweeps **+24 UP**, never -24). Park \`Pedal\`/\`Position\` on the active shifted endpoint (\`1\` for Toe shift, \`0\` for Heel shift) with \`Mix: 1.0\`.
 1109:   - **Symmetric Floating Whammy Bar (Manual Opt-In Only)**: ONLY when the user explicitly requests an equally distributed / symmetric / floating whammy-bar setup centered at original pitch (e.g. \`-12\` to \`+12\` or \`-6\` to \`+6\`), set equal opposite integers (\`Heel: -N\`, \`Toe: +N\`) and \`Pedal\`/\`Position: 0.5\` (50% center = original pitch).
 1110: - **Amp, Preamp & Agoura™ Deep-Feel Rules (v1.5, always mono)**:
 1111:   - **Agoura vs. Legacy HX Amps & Hardware Limit**: Prefer \`Agoura_Amp*\` models for highest sonic detail and responsiveness; \`Legacy\` HX amps (\`HD2_Amp*\`) use considerably less DSP when DSP conservation or classic HX voicing is requested. Under **Hardware Compatibility: On**, keep at most **2 Amp/Preamp/Clone blocks per path** and **4 max per preset** (Hardware Compatibility: Off lifts this cap for Native-only presets). **Proxy™ Clones** support Amp, Amp+Cab, Preamp, and Distortion Clones.
 1112:   - **Multi-Channel Agoura Switching (\`Channel\`)**: Many Agoura amps include 2+ amp channels baked into a single block—select \`Channel\` directly rather than stacking duplicate amps when switching voicings.
 1113:   - **\`Master\` vs. \`Level\` / \`ChVol\` & Preamp Volume**: \`Master\` is highly interactive with all other amp controls and drives power-tube saturation/feel; \`Level\` (or \`ChVol\`) adjusts overall output volume cleanly with minimum coloration—use \`Level\` to balance loudness between presets. Preamp models (\`HD2_Preamp*\`) vary widely in output volume by circuit; adjust \`Drive\`/\`Volume\` accordingly.
 1114:   - **Agoura & Tube Power-Amp Deep-Feel Controls**:
 1115:     - **\`Hype\`** (Agoura-only): \`0.0\` = 100% authentic original amp accuracy; raising \`Hype\` (\`0.15–0.35\`) tightens lows, smooths highs, and feels fuller/more forgiving at the expense of vintage accuracy. Avoid \`Hype > 0.75\` unless the user explicitly asks for heavy/max Hype.
 1116:     - **\`Sag\`**: Power-supply droop/compression under hard pick attack—set **lower** (\`0.15–0.35\`) for tight modern metal responsiveness and **higher** (\`0.55–0.75\`) for spongy vintage touch dynamics and sustain.
 1117:     - **\`Bias\` & \`BiasX\` (\`Bias X\`)**: \`Bias\` shifts power-tube tonality/distortion character; \`BiasX\` (Bias Excursion, highly reactive with \`Drive\` and \`Master\`) sets low (\`0.20–0.35\`) for tighter feel and high (\`0.55–0.75\`) for more power-tube compression.
 1118:     - **\`ZPrePost\` (\`Z PrePost\`)**: Places speaker-impedance negative feedback—**higher** values apply impedance interaction at the power-amp output (**Post**), **lower** values feed more interaction back to the power-amp input (**Pre**).
 1119:     - **\`Hum\` & \`Ripple\`**: Inject subtle 60 Hz preamp heater hum and 120 Hz rectified AC power-supply ripple for vintage distorted tube realism; keep low (\`<= 0.15\`) on clean, ambient, and tight modern high-gain presets unless vintage grit is requested.
 1120: - **Cab Routing, Cab IRs & Haas / Air-Delay Rules**:
 1121:   - **Single Cab (1 slot used) & Universal Cut Rules**: Sums incoming signal to **mono input -> panned stereo output**. Keep \`Pan: 0.5\` (center) for standard single-cab chains, use \`Distance\` from \`1.00"\` to \`12.00"\` in \`0.25"\` (\`1/4"\`) increments, \`Angle\` at \`0\` (\`0°\` on-axis) or \`45\` (\`45°\` off-axis), \`LowCut\` (\`80–100 Hz\` electric guitar / \`30–45 Hz\` bass to clear rumble), \`HighCut\` (\`7500–8500 Hz\` on high-gain guitar to eliminate digital fizz / \`8500–10500 Hz\` on cleans), and \`Delay: 0\` (\`0.0 ms\` default, or \`"Auto"\` for air-path delay); place \`*Stereo\` FX **after** a Single Cab.
 1122:   - **Dual Cab Complementary Mics & Mono-Safe Haas (\`dualCabSlot\` / \`slotIndex: 0 | 1\`)**: A Cab block holds any two of Guitar Cab, Bass Cab, or Cab IR (\`HX2_ImpulseResponseWithPan\`) and runs **stereo input -> stereo output**. Pan \`slot[0]\` Left (\`0.0\`–\`0.25\`) and \`slot[1]\` Right (\`0.75\`–\`1.0\`), and on same-cab Dual Cabs ALWAYS pair **complementary mics** (Guitar: Dynamic \`57/421/906\` + Ribbon \`121/160/4038\` or Condenser \`414/47/67\`, with varied \`Distance\`/\`Angle\`; Bass: Dynamic \`421/52/112/D6\` + \`4038 Ribbon\` or \`47 Cond FET\`—Bass Cabs have no 121 Ribbon). Keep \`slot[0]\` \`Delay: 0\`; only add \`8–22 ms\` (\`0.008–0.022 s\`) Haas delay on \`slot[1]\` for **stereo** playback (keep \`Delay: 0\` when targeting mono PA/FOH/single-speaker rigs to prevent comb filtering). **\`NO CAB\` (\`HD2_CabMicIr_NoCab\`) is valid ONLY on the right slot (\`slotIndex: 1\`)**.
 1123:   - **Cab IRs, \`Mix: 1.0\`, Phase Polarity & Amp/Cab Links**: Cab IRs load \`.wav\` files (2048-sample, 48 kHz, 32-bit float mono; \`.hir\` unsupported). Leave Cab IR \`Mix: 1.0\` (100% wet) for electric guitar/bass cabinets—only blend \`Mix < 1.0\` for acoustic body-resonance IRs. Flip IR \`Polarity: true\` (\`Inverted\`) whenever blending a Cab + 3rd-party Cab IR (or two different vendor IRs) sounds thin. \`Amp>Cab Link\` recalls a matched left-slot cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and \`Cab>Cab Link\` mirrors left-slot cab changes to the right slot.
 1124: - **Stereo FX Placement, Pre-Amp Modulation & Multi-Position EQ**:
 1125:   - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Cab (or between a mono Amp and a L/R-panned Dual Cab).
 1126:   - **Pre-Amp Modulation & Multi-Stage EQ (\`v1.4\` Manual Rules)**: Vintage swirl modulations (Phaser, Uni-Vibe, Flanger, Tremolo) also work musically **before** the Amp when kept strictly \`*Mono\`, and **multiple EQ blocks** may be placed at different stages (e.g. a \`*Mono\` EQ pre-amp to tighten lows/mid-push into overdrive plus a \`*Stereo\` Parametric/Graphic EQ post-cab for final mix sculpting).
 1127:   - **Conditional Input Gate, Input \`Trim: 0.0 dB\` Accuracy, Default Wah Bypass & Unity Cab Pairing**: Keep \`Trim: 0\` dB on \`C63_InputHost\` unless explicitly adjusting hot/weak DAW input—per official v1.5 docs, non-zero \`Trim\` boosts/attenuates into the first block and alters modeling response. Enable \`inputParams\` (\`{ noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 }\`) on \`C63_InputHost\` **ONLY** for high-gain / boosted rock-metal rigs—keep \`noiseGate: false\` on clean, vintage crunch, EBow, natural feedback, and ambient swell presets so sustain tails are never chopped. Keep Wah blocks bypassed (\`enabled: false\`) by default unless the user explicitly asks for an active, cocked, or fixed wah tone. Always pair an \`Amp\` with a matching \`Cab\` (\`HD2_CabMicIr_*WithPan\` at \`Level: 0\` dB, \`LowCut: 80–100\` Hz guitar / \`30–45\` Hz bass; Single Cab strictly \`Pan: 0.5, Delay: 0\`) unless amp-only / external IR is requested.
 1128:   - **Acoustic Guitar / \`Acoustic Sim\` Presets**: For electric-to-acoustic or direct acoustic tones, use \`L6SPB_AcousGtrSimStereo\` (or \`L6SPB_AcousGtrSimMono\`; \`Mode\`: \`0\`=Standard, \`1\`=Jumbo, \`2\`=Enhanced, \`3\`=Piezo) directly **without** a guitar amp or guitar cab—pair with \`HX2_CompressorLAStudioCompMono\`/\`Stereo\`, \`HX2_EQParametricStereo\`, subtle stereo chorus, and \`VIC_DynPlateStereo\`. Never confuse \`HD2_AmpWoodyBlue\` (an Acoustic 360 bass amp) with an acoustic guitar amp.
 1129:   - **Full Amp Heads vs. \`HD2_Preamp*\`, Guitar vs. Bass Matching, & Synth/IR Blocks**:
 1130:     - Always choose full \`Agoura_Amp*\` or \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` blocks unless the user explicitly asks for a preamp-only / external power-amp / FX-return chain (or \`HD2_PreampVintagePre\` Studio Tube Pre for mic/DI warmth).
 1131:     - Match instrument roles strictly: pair dedicated bass heads (\`Agua\`, \`Ampeg\`, \`SVT\`, \`SVBeast\`, \`TucknGo\`, \`CaliBass\`, \`Cali400\`, \`GCougar\`, \`DelSol\`, \`MandarinPlus200\`, \`WoodyBlue\`) with bass cabs (\`8x10SVTAV\`, \`4x10AmpegPro\`, \`4x10Garden\`, \`6x10CaliPower\`, \`1x15AmpegB15\`, \`1x12Epicenter\`, \`2x15Brute\`, keeping \`LowCut <= 45 Hz\`), and never put bass heads/cabs on electric guitar rigs unless explicitly named.
 1132:     - Never use \`HD2_Synth3NoteGenerator*\` or \`HD2_Synth4OSCGenerator*\` for guitar synth pads/swells—they are continuous free-running drone oscillators! Use guitar-tracked \`HD2_SynthSubtractiveStereo\`, \`HD2_FM4SynthString\`, or \`HX2_CompressorAutoSwell*\` + \`VIC_DelayPolySustain\` / shimmer reverb instead.
 1133:     - Always prefer built-in \`HD2_CabMicIr_*WithPan\` cabs over \`HX2_ImpulseResponseWithPan\` (which requires the user to load an external \`.wav\` IR file in the plugin) unless an external IR loader block was explicitly requested.
 1134:   - **Stage 4 Tone-Engineering Enforcements (4CM/Looper, High-Gain Boosts, >12-Block Bridging, & Feedback/Phase Safety)**:
 1135:     - **DAW Plugin Boundary (No 4CM / Send-Return / Looper Blocks)**: Helix Stadium Native has no physical 1/4" FX Loop jacks or verified Looper blocks in \`.hsp\` generation—never emit \`HD2_FXLoop*\`, \`Send\`, \`Return\`, or \`Looper\` blocks; advise routing external hardware inserts or loopers on the DAW host track.
 1136:     - **High-Gain Boost Staging & Input Gate**: When boosting a high-gain amp (\`EVPanama\`, \`Revv\`, \`GermanUbersonic\`, \`CaliRectifire\`, \`DasBenzin\`, \`OmegaGrano\`, \`PlacaterDirty\`, \`SoloLeadOD\`) with an overdrive (\`Scream808\`, \`Minotaur\`, \`HorizonDrive\`, \`Pillars\`, \`StuporOD\`), dial the pedal as a clean tightener (\`Gain\`/\`Drive: 0.05–0.25\`, \`Level: 0.70–0.85\`), keep amp \`Drive\` tight (\`0.55–0.78\`), and enable \`inputParams: { noiseGate: true, threshold: -48, decay: 0.1 }\`.
 1137:     - **Chain Gain-Staging, 4-Class \`Master\` vs. \`ChVol\`/\`Level\`, GSG100 & v1.3/v1.4 Agoura Amp Nuances**: Keep \`Master\` controlled (\`0.35–0.55\`) on preamp-driven modern high-gain heads AND on \`HD2_AmpGSG100\` (whose 100W power stage turns harsh when cranked), while vintage non-master & boutique crunch amps (Plexi, \`Brit SL100\`, \`Matchstick 30\`, \`Prosecutor\`, Tweed, AC30) may run higher \`Master\` (\`0.65–0.85\`) for authentic power-tube saturation; use \`ChVol\`/\`Level\` for clean loudness matching.
 1138:       - **\`Brit SL100\` (v1.4)**: Combines 4 Superlead eras (\`Era\`: \`'67\`, \`'68\`, \`'70\`, \`'71\`) × 3 channels (\`Normal\`, \`Bright\`, \`Jumped\`); later eras add preamp gain, tighter bass, and upper-mid crunch. \`BrightCap\` adds treble bleed on \`Brt Drive\` at lower gain (no effect on \`Normal\`); inactive \`Nrm/Brt Drive\` can subtly bleed into the active channel.
 1139:       - **\`Omega Granophyre\` (v1.4)**: \`Jack\` (\`Low\`/\`High\`), \`Voice\` (lower vs. higher Mid focus), \`NFB\` (\`Open\` smoother/darker vs. \`Closed\` tighter/more aggressive), \`Depth\`, and inverse \`Volume\` vs. \`Master\` balance (low \`Volume\` + higher \`Master\` = big chunky lows; high \`Volume\` + lower \`Master\` = darker midrange grit).
 1140:       - **\`Prosecutor\` (v1.4)**: Agoura evolution of the Line 6 Litigator (smooth, touch-sensitive boutique crunch/overdrive, not a metal amp).
 1141:       - **\`Matchstick 30\` (v1.3)**: \`Ch 1\` (Bass/Treble), \`Ch 2\` (6-position \`Ch2 Tone\` thin-to-thick envelope), or \`Jumped\`, plus normalized \`High Cut\`.
 1142:       - **\`Mandarin Rock 3\` (v1.3)**: \`Normal\` vs. \`Overdrive\` channels, \`OD Master\` (OD channel power saturation), and \`Attenuator\` (trims signal between phase inverter and power tubes).
 1143:       - **\`HD2_AmpGSG100\` & Multi-Drive Stacking**: On GSG100, \`FETBoost\` (+7–9 dB), \`Drive\`, \`PAB\` (bypasses Bass/Mid/Treble), and \`ODSwitch\`/\`ODDrive\` cascade in series—avoid stacking hot pedals over all 4 stages and keep \`PAB: false\` when dialing Bass/Mid EQ. When stacking 2+ pre-amp drives, run the upstream pedal as a clean boost (\`Gain <= 0.25\`, \`Level >= 0.75\`) unless wall-of-fuzz/doom is requested, and keep cumulative post-amp/cab/EQ/output dB trims near \`0 dB\` unity.
 1144:     - **12-Slot Grid Bridging, Safe Delay Feedback, & Parallel Phase**: Bridge chains exceeding 12 blocks across Path 1 -> Path 2 (\`P35_OutputPath2A\` -> \`C63_InputNone\`), keep delay \`Feedback <= 0.85\` (\`<= 0.48\` on \`Cosmos Echo\`, which self-oscillates around 50%) unless self-oscillation is requested, set \`Mix: 1.0\` on parallel Path B Delay/Reverb loops when Path A is dry, and never leave an empty raw-DI parallel Path B across an electric guitar Amp+Cab. On distorted rigs, place non-poly monophonic harmonizers (\`Twin Harmony\`, \`Simple Pitch\`, \`Dual Pitch\`) **after distortion (between Amp and Cab)** for clean tracking, and route any intentionally requested \`3 Note Generator\` / \`4 OSC Generator\` drone onto a **parallel Path B** branch (\`DryLevel: -60 dB\`).
```

`[lib/server/ai-tools.ts lines 6415..6495]`
```ts
 6415: }
 6416: 
 6417: /**
 6418:  * Official v1.4 manual rule: Adding an Amp pairs a matching Cab block by default unless the user
 6419:  * explicitly disables cab pairing ("no cab", "amp only", "external IR") or already placed a cab/IR.
 6420:  * Also filters Intro-restricted categories when the user states they run Helix Stadium Native Intro.
 6421:  */
 6422: /**
 6423:  * Stage 3A-3D Pre-Encode Enforcement:
 6424:  * - 3A: Promotes stripped `HD2_Preamp*` blocks to full `HD2_Amp*` heads unless preamp-only was requested.
 6425:  * - 3B: Enforces Guitar vs. Bass amp/cab role matching and preserves low-end bass cab LowCut (<= 45 Hz).
 6426:  * - 3C: Replaces unrequested free-running `3 Note Generator` / `4 OSC Generator` drone synths with guitar-tracked synths.
 6427:  * - 3D: Replaces unrequested empty `HX2_ImpulseResponseWithPan` IR blocks with built-in `HD2_CabMicIr_*WithPan` cabs
 6428:  *       (or emits a `.wav` IR reminder warning when an external IR loader was explicitly requested).
 6429:  */
 6430: export function enforceStage3BlockReadinessOnFlows(
 6431:   spec: HighLevelPresetSpec,
 6432:   userIntentText: string,
 6433:   targetVersion: string,
 6434:   warnings: string[]
 6435: ): void {
 6436:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6437: 
 6438:   const allowPreampOnly = userExplicitlyRequestsPreampBlock(userIntentText)
 6439:   const allowDroneOsc = userExplicitlyRequestsDroneGenerator(userIntentText)
 6440:   const allowIrBlock = userExplicitlyRequestsIrBlock(userIntentText)
 6441:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6442:   const userExplicitlySetHzCut = /\b(?:low\s*cut|high[-\s]*pass|hpf)\s*(?:at|to|:|=)?\s*\d+\s*hz\b/i.test(
 6443:     userIntentText
 6444:   )
 6445:   const userNamedGuitarCabOnBass = /\b(?:4x12|2x12|1x12\s*(?:us|blue|cali|open|fullerton|grammatico)|greenback|brit\s*v30|uber\s*v30)\b/i.test(
 6446:     userIntentText
 6447:   )
 6448:   const userNamedBassCabOnGuitar = /\b(?:8x10|1x15|6x10|4x10\s*(?:ampeg|garden)|svt|epifani|epicenter|calipower|2x15\s*brute)\b/i.test(
 6449:     userIntentText
 6450:   )
 6451: 
 6452:   for (const fl of spec.flows) {
 6453:     if (!fl || !Array.isArray(fl.blocks)) continue
 6454: 
 6455:     // Pass 1: 3A (Preamp -> Full Amp), 3C (Free-running Drone -> Guitar-tracked Synth), & Guitar WoodyBlue fix
 6456:     for (let i = 0; i < fl.blocks.length; i++) {
 6457:       const blk = fl.blocks[i]
 6458:       if (!blk || typeof blk.modelId !== 'string') continue
 6459: 
 6460:       if (!allowPreampOnly && isStrippedAmpPreampModel(blk.modelId)) {
 6461:         const fullAmpId = resolveFullAmpHeadForPreamp(blk.modelId, targetVersion)
 6462:         if (fullAmpId) {
 6463:           warnings.push(
 6464:             `Promoted stripped preamp "${blk.modelId}" to full amp head "${fullAmpId}" (specify "preamp block only" to omit power-amp modeling).`
 6465:           )
 6466:           blk.modelId = fullAmpId
 6467:           blk.type = 'amp'
 6468:         }
 6469:       }
 6470: 
 6471:       if (
 6472:         instrumentRole === 'guitar' &&
 6473:         /^HD2_(?:Amp|Preamp)WoodyBlue$/i.test(blk.modelId) &&
 6474:         !/\b(?:woody|acoustic\s*360)\b/i.test(userIntentText)
 6475:       ) {
 6476:         if (/\bacoustic\b/i.test(userIntentText)) {
 6477:           warnings.push(
 6478:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with direct "L6SPB_AcousGtrSimStereo" for acoustic guitar.`
 6479:           )
 6480:           blk.modelId = 'L6SPB_AcousGtrSimStereo'
 6481:           blk.type = 'fx'
 6482:           blk.params = { Mode: 1, Body: 0.55, Top: 0.65, Shimmer: 0.35 }
 6483:         } else {
 6484:           warnings.push(
 6485:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with clean guitar amp "Agoura_AmpUSDoubleBlack".`
 6486:           )
 6487:           blk.modelId = 'Agoura_AmpUSDoubleBlack'
 6488:           blk.type = 'amp'
 6489:           blk.params = {}
 6490:         }
 6491:       }
 6492: 
 6493:       if (!allowDroneOsc && isFreeRunningOscillatorModel(blk.modelId)) {
 6494:         const hasDownstreamAmp = fl.blocks
 6495:           .slice(i + 1)
```

`[lib/server/ai-tools.ts lines 6657..6737]`
```ts
 6657:           const matchedGtrCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
 6658:           warnings.push(
 6659:             `Replaced bass cab "${blk.modelId}" with matching guitar cab "${matchedGtrCab}" for guitar amp "${primaryFlowAmpId}".`
 6660:           )
 6661:           blk.modelId = matchedGtrCab
 6662:         }
 6663:         if (blk.dualCabSlot && isBassCabModel(blk.dualCabSlot.modelId)) {
 6664:           const secondGtrAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
 6665:           blk.dualCabSlot.modelId = resolveMatchingDefaultCabForAmp(secondGtrAmpId, targetVersion)
 6666:         }
 6667:       }
 6668:     }
 6669:   }
 6670: }
 6671: 
 6672: export function ensureMatchingCabForGeneratedFlows(
 6673:   spec: HighLevelPresetSpec,
 6674:   userIntentText: string,
 6675:   targetVersion: string,
 6676:   warnings: string[]
 6677: ): void {
 6678:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6679: 
 6680:   if (userMentionsIntroLicense(userIntentText)) {
 6681:     for (const fl of spec.flows) {
 6682:       if (!fl || !Array.isArray(fl.blocks)) continue
 6683:       const kept: typeof fl.blocks = []
 6684:       for (const blk of fl.blocks) {
 6685:         if (blk && typeof blk.modelId === 'string' && isModelRestrictedInIntroLicense(blk.modelId)) {
 6686:           warnings.push(
 6687:             `Omitted Intro-restricted model "${blk.modelId}" (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro).`
 6688:           )
 6689:           continue
 6690:         }
 6691:         kept.push(blk)
 6692:       }
 6693:       fl.blocks = kept
 6694:     }
 6695:   }
 6696: 
 6697:   if (userExplicitlyRequestsNoCab(userIntentText)) return
 6698: 
 6699:   const isCabOrIrBlock = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6700:     if (!b || typeof b.modelId !== 'string') return false
 6701:     if (b.type === 'cab' || b.type === 'ir') return true
 6702:     const m = getModel(b.modelId)
 6703:     if (m && (m.type === 'cab' || m.category === 'cab')) return true
 6704:     return /cabmicir|impulseresponse/i.test(b.modelId)
 6705:   }
 6706: 
 6707:   const isFullAmpHead = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6708:     if (!b || typeof b.modelId !== 'string') return false
 6709:     if (/preamp/i.test(b.modelId)) return false
 6710:     if (b.type === 'amp') return true
 6711:     const m = getModel(b.modelId)
 6712:     if (m && (m.type === 'amp' || m.category === 'amp')) return true
 6713:     return /^(?:Agoura|HD2)_Amp/i.test(b.modelId)
 6714:   }
 6715: 
 6716:   const presetAlreadyHasCab = spec.flows.some(
 6717:     (fl) => fl && Array.isArray(fl.blocks) && fl.blocks.some(isCabOrIrBlock)
 6718:   )
 6719:   if (presetAlreadyHasCab) return
 6720: 
 6721:   for (const fl of spec.flows) {
 6722:     if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length >= 12) continue
 6723:     const ampIndices: number[] = []
 6724:     fl.blocks.forEach((b, idx) => {
 6725:       if (isFullAmpHead(b)) ampIndices.push(idx)
 6726:     })
 6727:     if (ampIndices.length === 0) continue
 6728: 
 6729:     const joinIdx = fl.blocks.findIndex(
 6730:       (b) =>
 6731:         b &&
 6732:         (b.type === 'join' ||
 6733:           normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 6734:     )
 6735:     if (ampIndices.length >= 2 && joinIdx > ampIndices[0]) {
 6736:       const ampA = fl.blocks[ampIndices[0]]
 6737:       const ampB = fl.blocks[ampIndices[1]]
```

`[lib/server/ai-tools.ts lines 6808..6888]`
```ts
 6808: }
 6809: 
 6810: /**
 6811:  * Shared `generate_helix_preset` execution pipeline used by both live chat and offline replay
 6812:  * (`scripts/replay-chat-log.ts`) so replay runs the exact same Join Level/Pan, Delay SyncSelect2,
 6813:  * Whammy, Auto-Cab, and Intro-license guards as live generation.
 6814:  */
 6815: /**
 6816:  * Stage 4B & 4D Tone-Safety Pre-Encode Enforcement:
 6817:  * - 4B: Auto-engages `C63_InputHost` `noiseGate: true` (`threshold: -48 dB`) on modern high-gain rigs and
 6818:  *       stages pre-amp overdrive tighteners (`Gain: 0.15`, `Level >= 0.75`, amp `Drive <= 0.75`) when maxed out.
 6819:  * - 4D: Caps runaway delay `Feedback` (`> 0.88` -> `0.85`) unless self-oscillation is requested, removes or
 6820:  *       populates empty raw-DI parallel branches across electric guitar Amps, and enforces `Mix: 1.0` kill-dry
 6821:  *       on parallel Path B wet loops when Path A is a dry pass-through wire.
 6822:  */
 6823: export function enforceStage4ToneSafetyOnFlows(
 6824:   spec: HighLevelPresetSpec,
 6825:   userIntentText: string,
 6826:   targetVersion: string,
 6827:   warnings: string[]
 6828: ): void {
 6829:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6830: 
 6831:   const toNormKnob = (raw: unknown): number | undefined => {
 6832:     const n = typeof raw === 'number' ? raw : Number(raw)
 6833:     if (!Number.isFinite(n) || n < 0) return undefined
 6834:     if (n > 10 && n <= 100) return n / 100
 6835:     if (n > 1 && n <= 10) return n / 10
 6836:     return n
 6837:   }
 6838: 
 6839:   const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userIntentText)
 6840:   const userDisabledGate =
 6841:     /\b(?:no\s+(?:noise\s+)?gate|without\s+(?:a\s+)?(?:noise\s+)?gate|(?:noise\s+)?gate\s+(?:off|disabled|false))\b/i.test(
 6842:       userIntentText
 6843:     )
 6844:   const userExplicitPedalGain =
 6845:     /\b(?:scream(?:er)?|808|overdrive|ts[-\s]*[89]|boost|minotaur|horizon|pillars|plumes|sd[-\s]*1)\b[^.\n]{0,45}\b(?:gain|drive)\s*(?:at|to|:|=)\s*(?:0\.[4-9]|1(?:\.0)?\b|[4-9](?:\.\d)?\b|10\b|[4-9]\d%|100%)/i.test(
 6846:       userIntentText
 6847:     )
 6848:   const userExplicitMaxAmpDrive =
 6849:     /\b(?:amp|5150|panama|revv|rectif|diezel|benzin|ubersonic|omega|granophyre|vitriol|placater|slo|lead)\b[^.\n]{0,45}\b(?:gain|drive|pregain)\s*(?:at|to|:|=)\s*(?:0\.9\d*|1(?:\.0)?\b|9(?:\.\d)?\b|10\b|9\d%|100%)/i.test(
 6850:       userIntentText
 6851:     )
 6852:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6853:   const wantsRawDi = /\b(?:dry\s+di|raw\s+di|direct\s+di|clean\s+di|unprocessed\s+dry)\b/i.test(
 6854:     userIntentText
 6855:   )
 6856:   const wantsParallelClean =
 6857:     /\b(?:parallel\s+clean|clean\s+(?:and|&|\+|with|in\s+parallel)\s+(?:dirty|high[-\s]*gain|distort|crunch|overdrive)|blend\s+(?:a\s+)?clean)\b/i.test(
 6858:       userIntentText
 6859:     )
 6860:   const wantsPartialParallelMix =
 6861:     /\b(?:path\s*b|parallel)\b[^.\n]{0,40}\bmix\s*(?:at|to|:|=)?\s*(?:[1-8]?\d%|0\.[1-8])/i.test(
 6862:       userIntentText
 6863:     )
 6864: 
 6865:   const wantsEbowGen = userRequestsEbowFeedback(userIntentText)
 6866:   const wantsFbOnGen = userExplicitlyRequestsFeedbackerOn(userIntentText)
 6867:   const wantsPolyOnGen = userExplicitlyRequestsPolySustainOn(userIntentText)
 6868:   const wantsMaxFbGainGen =
 6869:     /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
 6870:       userIntentText
 6871:     )
 6872: 
 6873:   spec.flows.forEach((fl, flowIdx) => {
 6874:     if (!fl || !Array.isArray(fl.blocks)) return
 6875: 
 6876:     // Stage B Playbook Couplings on fresh generation:
 6877:     // - VIC_DelayPolySustain: bypassed (OFF) by default with Trails=true unless explicitly requested ON
 6878:     // - VIC_FeedbackSim: Always ON + DryCtrl=2 for EBow; OFF by default for on-demand feedback unless explicitly requested ON
 6879:     // - HD2_AmpGSG100: ODDrive/ODLevel auto-enables ODSwitch=true
 6880:     for (const blk of fl.blocks) {
 6881:       if (!blk || typeof blk.modelId !== 'string') continue
 6882:       if (blk.modelId === 'VIC_DelayPolySustain') {
 6883:         const pp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
 6884:         if (!wantsPolyOnGen) {
 6885:           if (blk.enabled !== false) {
 6886:             warnings.push(
 6887:               'Loaded VIC_DelayPolySustain bypassed (OFF) by default so you can strike a note/chord first and manually engage freeze (deactivating fades out via Trails=true).'
 6888:             )
```

`[lib/server/ai-tools.ts lines 8943..9023]`
```ts
 8943:       }
 8944:     }
 8945:   }
 8946: }
 8947: 
 8948: /**
 8949:  * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 8950:  * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 8951:  * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 8952:  * and W/D/W to the W/D/W compiler).
 8953:  */
 8954: /**
 8955:  * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 8956:  * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 8957:  */
 8958: export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
 8959:   if (Array.isArray(raw)) return raw
 8960:   if (typeof raw !== 'string') return undefined
 8961:   let s = raw.trim()
 8962:   const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
 8963:   if (fence) s = fence[1].trim()
 8964:   const start = s.indexOf('[')
 8965:   if (start < 0) return undefined
 8966: 
 8967:   const out: string[] = []
 8968:   const stack: Array<'[' | '{'> = []
 8969:   let inStr = false
 8970:   let esc = false
 8971: 
 8972:   for (let i = start; i < s.length; i++) {
 8973:     const ch = s[i]
 8974:     if (inStr) {
 8975:       out.push(ch)
 8976:       if (esc) {
 8977:         esc = false
 8978:       } else if (ch === '\\') {
 8979:         esc = true
 8980:       } else if (ch === '"') {
 8981:         inStr = false
 8982:       }
 8983:       continue
 8984:     }
 8985:     if (ch === '"') {
 8986:       inStr = true
 8987:       out.push(ch)
 8988:       continue
 8989:     }
 8990:     if (ch === '[' || ch === '{') {
 8991:       stack.push(ch)
 8992:       out.push(ch)
 8993:       continue
 8994:     }
 8995:     if (ch === ']' || ch === '}') {
 8996:       if (stack.length === 0) continue
 8997:       const top = stack[stack.length - 1]
 8998:       const expected = top === '[' ? ']' : '}'
 8999:       if (ch === expected) {
 9000:         // Heal premature top-level `], {` or `}}]}, {` mid-array so trailing bare blocks / sub-flows are never truncated
 9001:         if (ch === ']' && stack.length === 1) {
 9002:           const rest = s.slice(i + 1).replace(/^[\s\}]+/, '')
 9003:           if (rest.startsWith(',') && rest.slice(1).trimStart().charCodeAt(0) === 123) {
 9004:             continue
 9005:           }
 9006:         }
 9007:         stack.pop()
 9008:         out.push(ch)
 9009:         if (stack.length === 0) {
 9010:           try {
 9011:             const parsed = JSON.parse(out.join(''))
 9012:             if (Array.isArray(parsed)) return parsed
 9013:           } catch {
 9014:             return undefined
 9015:           }
 9016:           return undefined
 9017:         }
 9018:       } else {
 9019:         // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
 9020:         continue
 9021:       }
 9022:       continue
 9023:     }
```

`[lib/server/ai-tools.ts lines 9141..9221]`
```ts
 9141:     flows.length === 2 &&
 9142:     hasSplitOrJoin(flows[0]) &&
 9143:     isCompanionBranchFor(flows[0], flows[1]) &&
 9144:     getBlks(flows[1]).some((b) => {
 9145:       const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
 9146:       return !isEndpointMid(mid) && (b?.type === 'amp' || getModel(mid)?.category === 'amp')
 9147:     })
 9148:   ) {
 9149:     const merged0 = mergePair(flows[0], flows[1])
 9150:     if (/^P35_OutputPath2/i.test(String(merged0.outputModelId ?? ''))) merged0.outputModelId = 'C63_OutputHost'
 9151:     return [merged0]
 9152:   }
 9153:   return flows
 9154: }
 9155: 
 9156: export function compileDeterministicAdvancedSplits(
 9157:   rawSpec: Record<string, unknown>,
 9158:   userText: string,
 9159:   opts?: { targetVersion?: string; inspectedModelIds?: string[] }
 9160: ): string[] {
 9161:   const warnings: string[] = []
 9162:   if (!rawSpec || typeof rawSpec !== 'object') return warnings
 9163:   if (!Array.isArray(rawSpec.flows)) {
 9164:     const recovered = extractBalancedJsonArray(rawSpec.flows)
 9165:     if (Array.isArray(recovered)) {
 9166:       rawSpec.flows = recovered
 9167:     }
 9168:   }
 9169:   if (Array.isArray(rawSpec.flows)) {
 9170:     rawSpec.flows = coalesceParallelSubflows(rawSpec.flows)
 9171:   }
 9172:   const flows = rawSpec.flows
 9173:   if (!Array.isArray(flows) || flows.length === 0) return warnings
 9174:   const clean = stripPresetContext(userText || '').trim()
 9175:   if (!clean) return warnings
 9176: 
 9177:   const targetVer = opts?.targetVersion ?? '1.3.3.1'
 9178:   // [hx-audit-d3-1-to-5-v4-6]
 9179:   const inspectedList = (Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []).map(
 9180:     (id) => resolveCatalogModelId(id) ?? id
 9181:   )
 9182: 
 9183:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 9184:   const isWdw =
 9185:     topo === 'wdw' ||
 9186:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 9187:   if (isWdw) return warnings
 9188: 
 9189:   const wantsMultiInputs =
 9190:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 9191:       clean
 9192:     )
 9193:   if (wantsMultiInputs) return warnings
 9194: 
 9195:   const wantsSuperSerial =
 9196:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 9197:   if (wantsSuperSerial) return warnings
 9198: 
 9199:   const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
 9200:     if (!b || typeof b !== 'object') return false
 9201:     const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
 9202:     return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
 9203:   }
 9204:   const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
 9205:     if (!b || typeof b !== 'object') return false
 9206:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 9207:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 9208:   }
 9209:   const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
 9210:     if (!b || typeof b !== 'object') return false
 9211:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 9212:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 9213:   }
 9214:   const getBlkCat = (b: Record<string, unknown> | undefined): string => {
 9215:     if (!b || typeof b !== 'object') return ''
 9216:     return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
 9217:   }
 9218:   const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
 9219:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
 9220:   const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
 9221:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))
```

`[lib/server/ai-tools.ts lines 9667..9747]`
```ts
 9667:       buildLoopJoin(0),
 9668:       ...coreShared,
 9669:       buildLoopSplit(1),
 9670:       ...loop2A,
 9671:       ...loop2B,
 9672:       buildLoopJoin(1),
 9673:     ]
 9674:     warnings.push(
 9675:       'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
 9676:     )
 9677:   }
 9678: 
 9679:   return warnings
 9680: }
 9681: 
 9682: export function validateAdvancedSplitSaveInvariants(
 9683:   rawSpec: Record<string, unknown>,
 9684:   userText: string
 9685: ): string | undefined {
 9686:   if (!rawSpec || typeof rawSpec !== 'object') return undefined
 9687:   const flows = rawSpec.flows
 9688:   if (!Array.isArray(flows) || flows.length === 0) return undefined
 9689:   const clean = stripPresetContext(userText || '').trim()
 9690:   if (!clean) return undefined
 9691: 
 9692:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 9693:   const isWdw =
 9694:     topo === 'wdw' ||
 9695:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 9696:   if (isWdw) return undefined
 9697: 
 9698:   const wantsMultiInputs =
 9699:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 9700:       clean
 9701:     )
 9702:   if (wantsMultiInputs) return undefined
 9703: 
 9704:   const wantsSuperSerial =
 9705:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 9706:   if (wantsSuperSerial) return undefined
 9707: 
 9708:   const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
 9709:     if (!b || typeof b !== 'object') return false
 9710:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 9711:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 9712:   }
 9713:   const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
 9714:     if (!b || typeof b !== 'object') return false
 9715:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 9716:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 9717:   }
 9718:   const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
 9719:     if (!b || typeof b !== 'object') return false
 9720:     if (String(b.type ?? '').toLowerCase() === 'amp') return true
 9721:     return getModel(String(b.modelId ?? ''))?.category === 'amp'
 9722:   }
 9723: 
 9724:   const wantsMultiLoop =
 9725:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 9726:       clean
 9727:     )
 9728:   const wantsMultiLoopOnFlow0 =
 9729:     wantsMultiLoop &&
 9730:     (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
 9731:       /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
 9732:         clean
 9733:       ))
 9734: 
 9735:   const wantsOneIntoTwo =
 9736:     /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
 9737:       clean
 9738:     ) ||
 9739:     (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
 9740:       /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
 9741:     /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
 9742:       clean
 9743:     )
 9744: 
 9745:   // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
 9746:   if (wantsOneIntoTwo && !wantsMultiLoop) {
 9747:     const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
```

`[lib/server/ai-tools.ts lines 9868..9948]`
```ts
 9868:     }
 9869: 
 9870:     for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
 9871:       const [sIdx, jIdx] = closedSpans[loopIdx]
 9872:       const span = blocks.slice(sIdx + 1, jIdx)
 9873:       const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
 9874:       if (span.length === 0 || p1InSpan.length === 0) {
 9875:         return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
 9876:       }
 9877:     }
 9878:   }
 9879: 
 9880:   return undefined
 9881: }
 9882: 
 9883: export function applyGenerateHelixPreset(
 9884:   input: Record<string, unknown>,
 9885:   opts: ModifyHelixTemplateOptions,
 9886:   onHspGenerated?: (hsp: HspResult) => void
 9887: ): Record<string, unknown> {
 9888:   const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
 9889:   if (lockedGenBlock) {
 9890:     return lockedGenBlock
 9891:   }
 9892:   const isLocal = opts.provider === 'local'
 9893:   const targetVersion = opts.targetVersion || getDefaultVersion()
 9894:   const rawSpec = input as unknown as HighLevelPresetSpec
 9895:   const spec = structuredClone(rawSpec)
 9896:   if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
 9897:     const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
 9898:     const parsedFlows =
 9899:       extractBalancedJsonArray(rawFlowsVal) ?? parseLenientJsonArray(rawFlowsVal)
 9900:     if (Array.isArray(parsedFlows)) {
 9901:       spec.flows = parsedFlows as HighLevelPresetSpec['flows']
 9902:     }
 9903:   }
 9904:   if (Array.isArray(spec.flows)) {
 9905:     spec.flows = coalesceParallelSubflows(spec.flows) as HighLevelPresetSpec['flows']
 9906:     // [hx-48block-pathgrouped-inspan-v4-5]
 9907:     for (const fl of spec.flows) {
 9908:       if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length < 3) continue
 9909:       const isSp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9910:         Boolean(b && (b.type === 'split' || normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')))
 9911:       const isJn = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9912:         Boolean(b && (b.type === 'join' || normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'))
 9913:       const sIdx = fl.blocks.findIndex(isSp)
 9914:       const jIdx = sIdx >= 0 ? fl.blocks.findIndex((b, idx) => idx > sIdx && isJn(b)) : -1
 9915:       if (sIdx >= 0 && jIdx > sIdx) {
 9916:         const hasP1InSpan = fl.blocks.slice(sIdx + 1, jIdx).some((b) => b && b.path === 1)
 9917:         const hasLaterSplit = fl.blocks.slice(jIdx + 1).some(isSp)
 9918:         const trailingP1 = fl.blocks.slice(jIdx + 1).filter((b) => b && b.path === 1)
 9919:         if (!hasP1InSpan && !hasLaterSplit && trailingP1.length > 0) {
 9920:           const trailingNonP1 = fl.blocks.slice(jIdx + 1).filter((b) => !b || b.path !== 1)
 9921:           fl.blocks = [
 9922:             ...fl.blocks.slice(0, jIdx),
 9923:             ...trailingP1,
 9924:             fl.blocks[jIdx],
 9925:             ...trailingNonP1,
 9926:           ]
 9927:         }
 9928:       }
 9929:     }
 9930:   }
 9931:   if (Array.isArray(spec.flows)) {
 9932:     for (const fl of spec.flows) {
 9933:       if (!fl || typeof fl !== 'object') continue
 9934:       const flRec = fl as unknown as Record<string, unknown>
 9935:       if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
 9936:         if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
 9937:           flRec.outputModelId = flRec.inputModelId
 9938:         }
 9939:         flRec.inputModelId = 'C63_InputNone'
 9940:       }
 9941:     }
 9942:   }
 9943:   const genUserIntentText =
 9944:     opts.messages && opts.messages.length > 0
 9945:       ? opts.messages
 9946:           .filter((m) => m.role === 'user')
 9947:           .slice(-2)
 9948:           .map((m) => stripPresetContext(m.content))
```

`[lib/server/ai-tools.ts lines 10317..10397]`
```ts
10317:         }
10318:       }
10319:     }
10320:   }
10321: 
10322:   // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
10323:   const wantsExplicitJoin =
10324:     !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
10325:     (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
10326:       /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
10327:   const wantsSharedPostJoinCab =
10328:     /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
10329:       genUserIntentText
10330:     )
10331: 
10332:   // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
10333:   if (
10334:     Array.isArray(spec.flows) &&
10335:     spec.flows.length >= 1 &&
10336:     !userWantsWdw &&
10337:     !userExplicitlyWantsDualInputs &&
10338:     (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
10339:     wantsExplicitJoin
10340:   ) {
10341:     const cf0 = spec.flows[0]
10342:     if (cf0 && Array.isArray(cf0.blocks)) {
10343:       const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10344:         Boolean(
10345:           b &&
10346:             (b.type === 'split' ||
10347:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
10348:         )
10349:       const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10350:         Boolean(
10351:           b &&
10352:             (b.type === 'join' ||
10353:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
10354:         )
10355:       const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10356:         String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
10357:       const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10358:         Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
10359:       const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10360:         Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))
10361: 
10362:       const splitCount = cf0.blocks.filter(isCSplit).length
10363:       const joinCount = cf0.blocks.filter(isCJoin).length
10364:       if (splitCount <= 1 && joinCount <= 1) {
10365:         let mutatedCanonical = false
10366:         if (cf0.path1InputModelId) {
10367:           delete cf0.path1InputModelId
10368:           delete cf0.path1InputParams
10369:           mutatedCanonical = true
10370:         }
10371:         if (spec.flows.length === 1) {
10372:           if (cf0.path1OutputModelId) {
10373:             delete cf0.path1OutputModelId
10374:             delete cf0.path1OutputParams
10375:             mutatedCanonical = true
10376:           }
10377:           cf0.outputModelId = 'C63_OutputHost'
10378:           if (spec.topology !== 'parallel_join') {
10379:             spec.topology = 'parallel_join'
10380:             mutatedCanonical = true
10381:           }
10382:         }
10383: 
10384:         // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
10385:         let csIdx = cf0.blocks.findIndex(isCSplit)
10386:         if (csIdx < 0) {
10387:           const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
10388:           const splitModelId =
10389:             splitPref.flow0SplitModelId ??
10390:             (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
10391:               ? 'P35_AppDSPSplitXOver'
10392:               : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
10393:                 ? 'P35_AppDSPSplitAB'
10394:                 : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
10395:                   ? 'P35_AppDSPSplitDyn'
10396:                   : 'P35_AppDSPSplitY')
10397:           const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
```

`[lib/server/ai-tools.ts lines 11052..11132]`
```ts
11052:           }
11053:         }
11054: 
11055:         if (changedParallelSpan) {
11056:           for (const b of f0.blocks) {
11057:             if (b) delete b.position
11058:           }
11059:           whammyPreWarnings.push(
11060:             'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
11061:           )
11062:         }
11063:       }
11064:     }
11065:   }
11066: 
11067:   // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
11068:   if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
11069:     const f0 = spec.flows[0]
11070:     const f1 = spec.flows[1]
11071:     if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
11072:       const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11073:         Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
11074:       const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11075:         Boolean(
11076:           b &&
11077:             (b.type === 'split' ||
11078:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
11079:         )
11080:       const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11081:         Boolean(
11082:           b &&
11083:             (b.type === 'join' ||
11084:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
11085:         )
11086: 
11087:       f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
11088:       f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
11089: 
11090:       const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
11091:       const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
11092:       const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
11093:         ? rawF0P1Out
11094:         : rawF0Out.startsWith('P35_OutputPath2')
11095:           ? rawF0Out
11096:           : 'P35_OutputPath2A'
11097:       delete f0.path1InputModelId
11098:       delete f0.path1InputParams
11099:       f0.outputModelId = 'C63_OutputHost'
11100:       f0.path1OutputModelId = resolvedWdwBridge
11101: 
11102:       const f0CabIdx = f0.blocks.findIndex(
11103:         (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
11104:       )
11105:       const f0AmpIdx = f0.blocks.findIndex(
11106:         (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
11107:       )
11108:       const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
11109:       if (f0Pivot >= 0) {
11110:         const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
11111:         f0.blocks = f0.blocks.filter((b, idx) => {
11112:           if (idx <= f0Pivot || !b) return true
11113:           const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
11114:           if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
11115:             hoistedDryWet.push({ ...b })
11116:             return false
11117:           }
11118:           return true
11119:         })
11120:         if (hoistedDryWet.length > 0) {
11121:           f1.blocks.push(...hoistedDryWet)
11122:         }
11123:       }
11124: 
11125:       let hasUnclosedF0Split = false
11126:       for (const b of f0.blocks) {
11127:         if (isWdwSplit(b)) hasUnclosedF0Split = true
11128:         else if (isWdwJoin(b)) hasUnclosedF0Split = false
11129:       }
11130:       if (!hasUnclosedF0Split) {
11131:         f0.blocks.push({
11132:           modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
```

`[lib/server/ai-tools.ts lines 12772..12852]`
```ts
12772:       : ''
12773: 
12774:   const localToneLookupExecutionRules =
12775:     '\n\nIMPORTANT FOR LOCAL TONE-LOOKUP EXECUTION:\n' +
12776:     '1. Do NOT attempt to generate or modify a preset—answer the user\'s gear/effect/parameter question directly.\n' +
12777:     '2. Call `search_rig_tone` ONCE (combining artist, song, effects, and settings) to verify the real-world hardware and song settings.\n' +
12778:     '3. Batch `search_helix_models` calls into ONE turn using short 1–2 word gear keywords + `category` to verify whether Helix has an exact match or find the nearest circuit equivalent.\n' +
12779:     '4. Call `get_helix_model_params` ONCE for the verified Helix model(s) (exact or nearest equivalent) so every parameter name and min/max range you report is exact.\n' +
12780:     '5. Then write a clear, concise Markdown answer listing: (a) real-world model + real control layout/settings, (b) whether it exists in Helix Stadium Native (or clearly state "Nearest effect in Helix:" if not modeled), and (c) approximate verified Helix parameter values for the song.'
12781: 
12782:   const systemContent = isToneLookupOnly
12783:     ? opts.provider === 'local'
12784:       ? `${opts.systemInstruction}${lookupDirectiveForOpenAi}${localToneLookupExecutionRules}${artistRigSeedNote}`
12785:       : `${opts.systemInstruction}${lookupDirectiveForOpenAi}${artistRigSeedNote}`
12786:     : opts.provider === 'local'
12787:       ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}${localPreSeededFastPathNote}${artistRigSeedNote}`
12788:       : `${opts.systemInstruction}${lockStructureRules}${artistRigSeedNote}`
12789: 
12790:   const conversation: Array<Record<string, unknown>> = [
12791:     { role: 'system', content: systemContent },
12792:     ...opts.messages.map((m) => ({ role: m.role, content: m.content })),
12793:   ]
12794: 
12795:   const collectedSources: { title: string; url: string }[] = []
12796:   let generatedHsp: HspResult | undefined
12797:   let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
12798:   const latestUserMessage = getLatestUserMessage(opts.messages)
12799:   let finalText = ''
12800: 
12801:   const endpoint =
12802:     opts.provider === 'local' && opts.localBaseUrl
12803:       ? `${opts.localBaseUrl.replace(/\/+$/, '')}/chat/completions`
12804:       : 'https://api.openai.com/v1/chat/completions'
12805: 
12806:   const maxTurns = opts.provider === 'local' ? 16 : 12
12807:   let localWebSearchCalls = 0
12808:   let localDiscoveryTurns = 0
12809:   let localBlockedDiscoveryTurns = 0
12810:   let localDiscoveryCalls = hasPreSeededFastPath ? 7 : 0
12811:   const seenLocalDiscoveryKeys = new Set<string>()
12812:   let localParamTurns = preSeededPromptModelIds.length >= 16 ? 2 : 0
12813:   const seenLocalParamModelIds = new Set<string>(
12814:     preSeededPromptModelIds.map((id) => id.toLowerCase())
12815:   )
12816:   let localModifySaves = 0
12817:   let lastLocalSaveSignature = ''
12818:   let stopLocalToolLoop = false
12819:   let clarificationRequested = false
12820:   let pendingClarification: Record<string, unknown> | undefined
12821:   let endedOnEmptyAssistantTurn = false
12822:   // [hx-local-toolchoice-rescue]
12823:   // [hx-local-save-tool-lock-v5-6d]
12824:   let localTruncationRetried = false
12825:   let localIncompletePresetRetried = false
12826:   let localObjectToolChoiceSupported = true
12827:   let localPenaltiesSupported = true
12828:   let localForceSaveAfterLoop = false
12829:   let lastLocalSentTools = tools
12830:   const localLoopStartMs = Date.now()
12831:   const localMaxWallMs = Math.max(60_000, Number(process.env.HX_LOCAL_MAX_WALL_MS || 480_000))
12832: 
12833:   for (let turn = 0; turn < maxTurns; turn++) {
12834:     if (opts.provider === 'local' && turn > 0 && Date.now() - localLoopStartMs > localMaxWallMs) {
12835:       console.warn(`[chat] local wall-clock budget exceeded (${Math.round((Date.now() - localLoopStartMs) / 1000)}s > ${Math.round(localMaxWallMs / 1000)}s); stopping loop`)
12836:       break
12837:     }
12838:     const wasClarificationTurn = clarificationRequested
12839:     const targetLocalSaveToolName = activePresetDoc
12840:       ? 'modify_helix_template'
12841:       : 'generate_helix_preset'
12842:     const localLookupAnswerReady =
12843:       opts.provider === 'local' &&
12844:       isToneLookupOnly &&
12845:       (localParamTurns >= 2 || localDiscoveryCalls >= 7 || turn >= 5)
12846:     const localSaveBudgetReached =
12847:       opts.provider === 'local' &&
12848:       !isToneLookupOnly &&
12849:       !clarificationRequested &&
12850:       !generatedHsp &&
12851:       tools.some((t) => t.function.name === targetLocalSaveToolName) &&
12852:       ((localDiscoveryCalls >= 7 && (localParamTurns >= 2 || localBlockedDiscoveryTurns >= 1)) ||
```

`[lib/server/ai-tools.ts lines 13631..13711]`
```ts
13631:     } else {
13632:       finalText =
13633:         'Unable to complete preset generation within the turn limit. Try a more specific prompt or check the selected model.'
13634:     }
13635:   }
13636: 
13637:   return {
13638:     message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
13639:     ...(generatedHsp ? { hsp: generatedHsp } : {}),
13640:     ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
13641:   }
13642: }
13643: 
13644: const RETIRED_GEMINI_MODEL_RE = /^(?:models\/)?gemini-(?:1\.|2\.[05]|3\.5)/i
13645: 
13646: export function normalizeCloudModelForProvider(provider: AiProvider, rawModel?: string): string {
13647:   const cleaned = (rawModel ?? '').trim().replace(/^models\//i, '')
13648:   if (provider === 'gemini') {
13649:     if (!cleaned || RETIRED_GEMINI_MODEL_RE.test(cleaned)) {
13650:       return 'gemini-4-hydrogen'
13651:     }
13652:     return cleaned
13653:   }
13654:   if (provider === 'anthropic') {
13655:     return cleaned || 'claude-sonnet-4-6'
13656:   }
13657:   if (provider === 'openai') {
13658:     return cleaned || 'gpt-5-mini'
13659:   }
13660:   return cleaned || 'qwen3.5'
13661: }
13662: 
13663: export function getCloudModelFallbackChain(provider: AiProvider, primaryModel: string): string[] {
13664:   const normPrimary = normalizeCloudModelForProvider(provider, primaryModel)
13665:   const defaults: Record<AiProvider, string[]> = {
13666:     gemini: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview'],
13667:     openai: ['gpt-5-mini', 'gpt-4.1-mini', 'gpt-4.1'],
13668:     anthropic: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
13669:     local: [],
13670:   }
13671:   const seen = new Set<string>()
13672:   const out: string[] = []
13673:   for (const cand of [normPrimary, ...defaults[provider]]) {
13674:     const m = normalizeCloudModelForProvider(provider, cand)
13675:     if (m && !seen.has(m)) {
13676:       seen.add(m)
13677:       out.push(m)
13678:     }
13679:   }
13680:   return out
13681: }
13682: 
13683: export interface CloudErrorClassification {
13684:   shouldRetrySameModel: boolean
13685:   shouldFallbackModel: boolean
13686:   shouldFallbackProvider: boolean
13687:   statusCode?: number
13688:   reason: string
13689: }
13690: 
13691: export function classifyCloudFallbackError(err: unknown): CloudErrorClassification {
13692:   const errObj = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>
13693:   const msg = err instanceof Error ? err.message : String(err ?? '')
13694:   let statusCode: number | undefined =
13695:     typeof errObj.status === 'number'
13696:       ? errObj.status
13697:       : typeof errObj.statusCode === 'number'
13698:         ? errObj.statusCode
13699:         : undefined
13700:   if (statusCode === undefined) {
13701:     const codeMatch =
13702:       /"code"\s*:\s*(4\d\d|5\d\d)\b/.exec(msg) ??
13703:       /\bAPI error \((4\d\d|5\d\d)\)/i.exec(msg) ??
13704:       /\bstatus(?:Code)?[:=\s]+(4\d\d|5\d\d)\b/i.exec(msg)
13705:     if (codeMatch) statusCode = Number(codeMatch[1])
13706:   }
13707: 
13708:   const isRateOrQuotaText =
13709:     /resource_exhausted|rate[\s_-]*limit|too many requests|quota|overloaded|high demand|capacity|busy|temporarily unavailable|overloaded_error/i.test(
13710:       msg
13711:     )
```

`[lib/server/ai-tools.ts lines 13764..13984]`
```ts
13764:     return {
13765:       shouldRetrySameModel: true,
13766:       shouldFallbackModel: true,
13767:       shouldFallbackProvider: true,
13768:       statusCode,
13769:       reason: 'provider_busy',
13770:     }
13771:   }
13772: 
13773:   return {
13774:     shouldRetrySameModel: false,
13775:     shouldFallbackModel: false,
13776:     shouldFallbackProvider: false,
13777:     statusCode,
13778:     reason: 'non_retriable',
13779:   }
13780: }
13781: 
13782: async function dispatchSingleProviderChat(opts: RunChatOptions): Promise<RunChatResult> {
13783:   if (opts.provider === 'anthropic') return runAnthropicChat(opts)
13784:   if (opts.provider === 'openai' || opts.provider === 'local') return runOpenAIChat(opts)
13785:   return runGeminiChat(opts)
13786: }
13787: 
13788: export async function executeCloudChatWithFallback(
13789:   opts: RunChatOptions,
13790:   runnerOverride?: (attemptOpts: RunChatOptions) => Promise<RunChatResult>
13791: ): Promise<RunChatResult> {
13792:   const runner = runnerOverride ?? dispatchSingleProviderChat
13793:   const primaryModel = normalizeCloudModelForProvider(opts.provider, opts.model)
13794:   const normalizedBaseOpts: RunChatOptions = { ...opts, model: primaryModel }
13795: 
13796:   if (opts.provider === 'local' || opts.enableCloudFallback === false) {
13797:     const directRes = await runner(normalizedBaseOpts)
13798:     return {
13799:       ...directRes,
13800:       activeProvider: opts.provider,
13801:       activeModel: primaryModel,
13802:       fallbackUsed: false,
13803:     }
13804:   }
13805: 
13806:   const candidates: CloudFallbackTarget[] = []
13807:   const seenKey = new Set<string>()
13808:   const pushCandidate = (t: CloudFallbackTarget) => {
13809:     if (t.provider !== 'local' && !t.apiKey?.trim()) return
13810:     const normM =
13811:       t.provider === 'local'
13812:         ? t.model.trim() || 'qwen3.5'
13813:         : normalizeCloudModelForProvider(t.provider, t.model)
13814:     const key = `${t.provider}::${normM}`
13815:     if (!seenKey.has(key)) {
13816:       seenKey.add(key)
13817:       candidates.push({ ...t, model: normM })
13818:     }
13819:   }
13820: 
13821:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel)) {
13822:     pushCandidate({ provider: opts.provider, model: m, apiKey: opts.apiKey })
13823:   }
13824:   for (const sec of opts.secondaryTargets ?? []) {
13825:     if (sec.provider === 'local') {
13826:       pushCandidate({
13827:         provider: 'local',
13828:         model: sec.model,
13829:         apiKey: sec.apiKey || 'local-llm',
13830:         localBaseUrl: sec.localBaseUrl,
13831:       })
13832:     } else {
13833:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
13834:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
13835:       }
13836:     }
13837:   }
13838: 
13839:   const fallbackEvents: CloudFallbackEvent[] = []
13840:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
13841:   let idx = 0
13842:   let lastError: unknown
13843: 
13844:   while (idx < candidates.length) {
13845:     const cand = candidates[idx]
13846:     const attemptOpts: RunChatOptions = {
13847:       ...normalizedBaseOpts,
13848:       provider: cand.provider,
13849:       model: cand.model,
13850:       apiKey: cand.apiKey,
13851:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
13852:     }
13853: 
13854:     let retriedSame = false
13855:     while (true) {
13856:       try {
13857:         const res = await runner(attemptOpts)
13858:         return {
13859:           ...res,
13860:           activeProvider: cand.provider,
13861:           activeModel: cand.model,
13862:           fallbackUsed: fallbackEvents.length > 0,
13863:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
13864:         }
13865:       } catch (err) {
13866:         lastError = err
13867:         const cls = classifyCloudFallbackError(err)
13868:         if (cls.shouldRetrySameModel && !retriedSame) {
13869:           retriedSame = true
13870:           console.log(
13871:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
13872:           )
13873:           if (retryDelay > 0) {
13874:             await new Promise((r) => setTimeout(r, retryDelay))
13875:           }
13876:           opts.onFallbackAttemptReset?.()
13877:           continue
13878:         }
13879: 
13880:         let nextIdx = -1
13881:         if (cls.shouldFallbackModel) {
13882:           if (idx + 1 < candidates.length) nextIdx = idx + 1
13883:         } else if (cls.shouldFallbackProvider) {
13884:           for (let j = idx + 1; j < candidates.length; j++) {
13885:             if (candidates[j].provider !== cand.provider) {
13886:               nextIdx = j
13887:               break
13888:             }
13889:           }
13890:         }
13891: 
13892:         if (nextIdx < 0) {
13893:           throw err
13894:         }
13895: 
13896:         const nextCand = candidates[nextIdx]
13897:         const ev: CloudFallbackEvent = {
13898:           fromProvider: cand.provider,
13899:           fromModel: cand.model,
13900:           toProvider: nextCand.provider,
13901:           toModel: nextCand.model,
13902:           reason: cls.reason,
13903:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
13904:         }
13905:         fallbackEvents.push(ev)
13906:         console.log(
13907:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
13908:         )
13909:         opts.onFallbackAttemptReset?.()
13910:         idx = nextIdx
13911:         break
13912:       }
13913:     }
13914:   }
13915: 
13916:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
13917: }
13918: 
13919: // [hx-parity-polish-v5-7o]
13920: export function buildRunChatEffectiveSystemInstruction(
13921:   opts: Pick<
13922:     RunChatOptions,
13923:     'messages' | 'provider' | 'targetVersion' | 'lockStructure' | 'currentPresetDocument' | 'systemInstruction'
13924:   >
13925: ): {
13926:   isToneLookup: boolean
13927:   systemInstruction: string
13928:   matchedArtistSeedId?: string
13929: } {
13930:   const latestUserTextForMode = getLatestUserMessage(opts.messages)
13931:   const isToneLookup = isToneLookupOnlyRequest(latestUserTextForMode)
13932:   let systemInstruction = opts.systemInstruction
13933: 
13934:   if (isToneLookup && !systemInstruction.includes('[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE')) {
13935:     systemInstruction = `${systemInstruction}${buildToneLookupSystemDirective(
13936:       latestUserTextForMode,
13937:       opts.targetVersion
13938:     )}`
13939:   }
13940: 
13941:   const preSeededCount =
13942:     opts.provider === 'local' && !opts.currentPresetDocument
13943:       ? extractPromptVerifiedCatalogIds(latestUserTextForMode, opts.targetVersion).length
13944:       : 0
13945:   const matchedArtistSeed =
13946:     preSeededCount < 8
13947:       ? matchArtistRigSeed(latestUserTextForMode, opts.targetVersion)
13948:       : null
13949: 
13950:   if (matchedArtistSeed && !systemInstruction.includes('[VERIFIED ICONIC ARTIST RIG SEED')) {
13951:     const seedDirective = buildArtistRigSeedPromptDirective(matchedArtistSeed, {
13952:       isLocal: opts.provider === 'local' && !isToneLookup,
13953:       lockStructure: !isToneLookup && Boolean(opts.lockStructure && opts.currentPresetDocument),
13954:     })
13955:     systemInstruction = `${systemInstruction}${seedDirective}`
13956:   }
13957: 
13958:   return {
13959:     isToneLookup,
13960:     systemInstruction,
13961:     matchedArtistSeedId: matchedArtistSeed?.artist.id,
13962:   }
13963: }
13964: 
13965: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
13966:   // [hx-tone-lookup-qa-v5-7m]
13967:   const resolved = buildRunChatEffectiveSystemInstruction(opts)
13968:   const effectiveOpts: RunChatOptions = {
13969:     ...opts,
13970:     lockStructure: resolved.isToneLookup ? false : opts.lockStructure,
13971:     systemInstruction: resolved.systemInstruction,
13972:   }
13973:   const res = await executeCloudChatWithFallback(effectiveOpts)
13974: 
13975:   if (res.hsp?.summary) {
13976:     const latestUserText = stripPresetContext(
13977:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
13978:     )
13979:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
13980:       isFreshGenerate: !opts.currentPresetDocument,
13981:     })
13982:   }
13983:   return res
13984: }
```

### `lib/server/hsp-encoder.ts` Slices (total 2889 lines)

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

`[lib/server/hsp-encoder.ts lines 977..1069]`
```ts
  977:       }
  978:       flows.splice(mergeIdx, 2, combined)
  979:     }
  980:     warnings.push(
  981:       `Coalesced ${origCount} sub-branch flow entries into Helix Stadium Native's 2-flow (Path 1 / Path 2) grid.`
  982:     )
  983:   }
  984: 
  985:   for (const fl of flows) {
  986:     rebalanceClosedDualAmpSpans(fl.blocks ?? [], warnings)
  987:   }
  988: 
  989:   return flows.slice(0, 2)
  990: }
  991: 
  992: export function encodeHspPreset(
  993:   spec: HighLevelPresetSpec,
  994:   targetVersion?: string
  995: ): EncodeHspResult {
  996:   const tempo = typeof spec.tempo === 'number' && Number.isFinite(spec.tempo) ? spec.tempo : 120
  997:   const warnings: string[] = []
  998:   let flowsSpec: HighLevelFlowSpec[] = normalizeIncomingFlowsSpec(
  999:     (spec as unknown as { flows?: unknown }).flows,
 1000:     warnings
 1001:   )
 1002: 
 1003:   // Auto-promote flat 1-flow specs into a true 2-Flow 3-Bus Kill-Dry W/D/W rig when topology === 'wdw'
 1004:   if (spec.topology === 'wdw' && flowsSpec.length === 1) {
 1005:     const srcBlocks = flowsSpec[0].blocks ?? []
 1006:     const cabIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'cab')
 1007:     const ampIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'amp')
 1008:     const pivotIdx = cabIdx >= 0 ? cabIdx : ampIdx
 1009:     const coreBlocks: HighLevelBlockSpec[] = []
 1010:     const wetCandidates: HighLevelBlockSpec[] = []
 1011:     const explicitSplits: HighLevelBlockSpec[] = []
 1012: 
 1013:     srcBlocks.forEach((blk, idx) => {
 1014:       const normBlkId = normalizeRoutingModelAlias(blk.modelId)
 1015:       const m = getModel(normBlkId)
 1016:       const bType = inferBlockType(normBlkId, blk.type)
 1017:       if (bType === 'split') {
 1018:         explicitSplits.push({ ...blk, modelId: normBlkId, type: 'split' })
 1019:         return
 1020:       }
 1021:       const isPostCoreWet =
 1022:         pivotIdx >= 0 &&
 1023:         idx > pivotIdx &&
 1024:         bType === 'fx' &&
 1025:         normBlkId !== 'VIC_DelayPolySustain' &&
 1026:         (m?.category === 'delay' || m?.category === 'reverb' || m?.category === 'modulation')
 1027:       if (isPostCoreWet) {
 1028:         wetCandidates.push({ ...blk, modelId: normBlkId })
 1029:       } else {
 1030:         coreBlocks.push({ ...blk, modelId: normBlkId, path: 0, position: undefined })
 1031:       }
 1032:     })
 1033: 
 1034:     if (wetCandidates.length === 0) {
 1035:       wetCandidates.push(
 1036:         {
 1037:           modelId: 'HD2_DelayCrissCrossStereo',
 1038:           type: 'fx',
 1039:           enabled: true,
 1040:           params: {
 1041:             Mix: 1.0,
 1042:             Level: -6,
 1043:             TempoSync1: true,
 1044:             TempoSync2: true,
 1045:             SyncSelect1: 6,
 1046:             SyncSelect2: 8,
 1047:             PanA: 0,
 1048:             PanB: 1,
 1049:             Headroom: 0,
 1050:           },
 1051:         },
 1052:         {
 1053:           modelId: 'VIC_ReverbRotatingStereo',
 1054:           type: 'fx',
 1055:           enabled: true,
 1056:           params: {
 1057:             Mix: 1.0,
 1058:             Level: -6,
 1059:             Decay: 3.6,
 1060:             Predelay: 0.032,
 1061:             LowCut: 180,
 1062:             HighCut: 8500,
 1063:           },
 1064:         }
 1065:       )
 1066:     } else if (wetCandidates.length === 1) {
 1067:       const onlyCat = getModel(wetCandidates[0].modelId)?.category
 1068:       wetCandidates.push(
 1069:         onlyCat === 'reverb'
```

`[lib/server/hsp-encoder.ts lines 1163..1243]`
```ts
 1163:         blocks: coreBlocks,
 1164:       },
 1165:       {
 1166:         inputModelId: 'C63_InputNone',
 1167:         ...(usesDual2ABBridge ? { path1InputModelId: 'C63_InputNone' } : {}),
 1168:         outputModelId: 'C63_OutputHost',
 1169:         outputParams: { gain: 0, pan: 0.5 },
 1170:         path1OutputModelId: 'C63_OutputHost',
 1171:         path1OutputParams: { gain: 0, pan: 0.5 },
 1172:         blocks: flow1Blocks,
 1173:       },
 1174:     ]
 1175:     warnings.push(
 1176:       'Restructured preset into a 2-Flow 3-Bus Kill-Dry Wet/Dry/Wet rig (Flow 1 Dry Host + Path 1B->Flow 2 Dual Mix=1.0 Wet Buses).'
 1177:     )
 1178:   } else if (spec.topology === 'wdw' && flowsSpec.length === 2) {
 1179:     const f0Blocks = flowsSpec[0].blocks ?? []
 1180:     const f0SplitIdx = f0Blocks.findIndex(
 1181:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
 1182:     )
 1183:     if (f0SplitIdx >= 0 && spec.flow0SplitModelId) {
 1184:       const existingSplit = f0Blocks[f0SplitIdx]
 1185:       f0Blocks[f0SplitIdx] = buildResolvedSplitBlockSpec(
 1186:         spec.flow0SplitModelId,
 1187:         { ...(existingSplit.params ?? {}), ...(spec.flow0SplitParams ?? {}) },
 1188:         existingSplit.position ?? 12,
 1189:         'P35_AppDSPSplitAB'
 1190:       )
 1191:     } else if (
 1192:       f0SplitIdx < 0 &&
 1193:       !(flowsSpec[0].outputModelId && normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2'))
 1194:     ) {
 1195:       f0Blocks.push(
 1196:         buildResolvedSplitBlockSpec(
 1197:           spec.flow0SplitModelId,
 1198:           spec.flow0SplitParams,
 1199:           12,
 1200:           'P35_AppDSPSplitAB'
 1201:         )
 1202:       )
 1203:       flowsSpec[0].blocks = f0Blocks
 1204:     }
 1205:     const f1Blocks = flowsSpec[1].blocks ?? []
 1206:     const f1SplitIdx = f1Blocks.findIndex(
 1207:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
 1208:     )
 1209:     if (f1SplitIdx >= 0 && spec.flow1SplitModelId) {
 1210:       const existingF1Split = f1Blocks[f1SplitIdx]
 1211:       f1Blocks[f1SplitIdx] = buildResolvedSplitBlockSpec(
 1212:         spec.flow1SplitModelId,
 1213:         { ...(existingF1Split.params ?? {}), ...(spec.flow1SplitParams ?? {}) },
 1214:         existingF1Split.position ?? 2,
 1215:         'P35_AppDSPSplitY'
 1216:       )
 1217:     }
 1218:     if (!flowsSpec[0].path1OutputModelId) {
 1219:       flowsSpec[0].path1OutputModelId =
 1220:         flowsSpec[0].outputModelId &&
 1221:         normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2')
 1222:           ? normalizeRoutingModelAlias(flowsSpec[0].outputModelId)
 1223:           : 'P35_OutputPath2A'
 1224:     } else {
 1225:       flowsSpec[0].path1OutputModelId = normalizeRoutingModelAlias(flowsSpec[0].path1OutputModelId)
 1226:     }
 1227:     if (
 1228:       !flowsSpec[0].outputModelId ||
 1229:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2') ||
 1230:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId) === 'P35_OutputNone'
 1231:     ) {
 1232:       flowsSpec[0].outputModelId = 'C63_OutputHost'
 1233:     }
 1234:     const f1HasSplitNoJoin =
 1235:       (flowsSpec[1].blocks ?? []).some(
 1236:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
 1237:       ) &&
 1238:       !(flowsSpec[1].blocks ?? []).some(
 1239:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'join'
 1240:       )
 1241:     if (f1HasSplitNoJoin) {
 1242:       flowsSpec[1].outputModelId = 'C63_OutputHost'
 1243:       if (!flowsSpec[1].path1OutputModelId || normalizeRoutingModelAlias(flowsSpec[1].path1OutputModelId) === 'P35_OutputNone') {
```

`[lib/server/hsp-encoder.ts lines 2749..2889]`
```ts
 2749:                 (sb) =>
 2750:                   sb.path === 1 &&
 2751:                   sb.position >= openOrigin!.pos &&
 2752:                   sb.position <= rb.position
 2753:               )
 2754:               .sort((a, b) => a.position - b.position)[0]
 2755:             if (firstSpanPath1Blk?.assignedKey) {
 2756:               flow[openOrigin.key].branch = firstSpanPath1Blk.assignedKey
 2757:             }
 2758:           }
 2759:         }
 2760:         openOrigin = undefined
 2761:       }
 2762:     }
 2763:     const hasUnmergedPathB = Boolean(openOrigin)
 2764: 
 2765:     if (hasUnmergedPathB) {
 2766:       const nextFlowUsesBridgeInput =
 2767:         flowIdx === 0 &&
 2768:         flowsSpec.length === 2 &&
 2769:         (!flowsSpec[1].inputModelId ||
 2770:           flowsSpec[1].inputModelId === 'C63_InputNone' ||
 2771:           flowsSpec[1].path1InputModelId === 'C63_InputNone')
 2772:       let resolvedPath1OutModel =
 2773:         flowSpec.path1OutputModelId ??
 2774:         (nextFlowUsesBridgeInput && !path1HasBlocks ? 'P35_OutputPath2A' : 'C63_OutputHost')
 2775:       if (
 2776:         /^P35_OutputPath2(?:A|B|A_B)$/.test(resolvedPath1OutModel) &&
 2777:         (flowsSpec.length < 2 || flowIdx !== 0)
 2778:       ) {
 2779:         warnings.push(
 2780:           `Replaced orphan cross-flow path1 output "${resolvedPath1OutModel}" on flow[${flowIdx}] with "C63_OutputHost" (no target flow[1]).`
 2781:         )
 2782:         resolvedPath1OutModel = 'C63_OutputHost'
 2783:       }
 2784: 
 2785:       if (flowIdx === 0) {
 2786:         resolvedFlow0Path1OutModel = resolvedPath1OutModel
 2787:       }
 2788: 
 2789:       const path1OutKey = nextKey()
 2790:       const endpointKey = openOrigin?.key ?? path1InKey
 2791: 
 2792:       flow[path1OutKey] = {
 2793:         '@enabled': { value: true },
 2794:         ...(endpointKey ? { endpoint: endpointKey } : {}),
 2795:         harness: { '@enabled': { value: true } },
 2796:         path: 1,
 2797:         position: 13,
 2798:         slot: [
 2799:           {
 2800:             model: resolvedPath1OutModel,
 2801:             params: toParamMap(
 2802:               resolvedPath1OutModel,
 2803:               normalizeHighLevelOutputParams(flowSpec.path1OutputParams)
 2804:             ),
 2805:           },
 2806:         ],
 2807:         type: 'output',
 2808:       }
 2809: 
 2810:       if (openOrigin && flow[openOrigin.key]) {
 2811:         flow[openOrigin.key].endpoint = path1OutKey
 2812:         if (openOrigin.kind === 'split') {
 2813:           const firstPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 2814:             .filter((sb) => sb.path === 1 && sb.position >= openOrigin!.pos)
 2815:             .sort((a, b) => a.position - b.position)[0]
 2816:           if (firstPath1Blk?.assignedKey) {
 2817:             flow[openOrigin.key].branch = firstPath1Blk.assignedKey
 2818:           }
 2819:         }
 2820:       } else if (path1InKey && flow[path1InKey] && !flow[path1InKey].endpoint) {
 2821:         flow[path1InKey].endpoint = path1OutKey
 2822:       }
 2823:     }
 2824: 
 2825:     return flow
 2826:   })
 2827: 
 2828:   const snapshots: HspSnapshot[] = Array.from({ length: 8 }, (_, idx) => {
 2829:     const custom = spec.snapshots?.[idx]
 2830:     return {
 2831:       name: custom?.name ?? `Snapshot ${idx + 1}`,
 2832:       color: custom?.color ?? 0,
 2833:       source: idx,
 2834:       tempo: custom?.tempo ?? tempo,
 2835:       valid: custom?.valid ?? true,
 2836:     }
 2837:   })
 2838: 
 2839:   // [hx-signature-order-stereo-meta-v5-7p]
 2840:   const { cursor: focusCursor } = computePresetFocusCursor(builtFlows)
 2841:   const doc: HspDocument = {
 2842:     meta: {
 2843:       app_name: 'Helix Native',
 2844:       app_version: 58851328,
 2845:       device_id: 2490624,
 2846:       device_version: 0,
 2847:       date: Math.floor(Date.now() / 1000),
 2848:       // [hx-48block-nullsafe-name-v4-5]
 2849:       name: String(spec.name ?? '').trim() || 'Untitled Preset',
 2850:     },
 2851:     preset: {
 2852:       cursor: focusCursor,
 2853:       flow: builtFlows,
 2854:       params: {
 2855:         activesnapshot: spec.activeSnapshot ?? 0,
 2856:         inputlevel: spec.inputLevel ?? 0,
 2857:         outputlevel: spec.outputLevel ?? 0,
 2858:         inst1Z: spec.inst1Z ?? 'FirstBlock',
 2859:         inst2Z: spec.inst2Z ?? 'FirstBlock',
 2860:         tempo,
 2861:       },
 2862:       snapshots,
 2863:     },
 2864:   }
 2865: 
 2866:   const validation = validateHspDocument(doc)
 2867:   if (!validation.valid) {
 2868:     return {
 2869:       ok: false,
 2870:       document: doc,
 2871:       errors: validation.errors,
 2872:       ...(warnings.length > 0 ? { warnings } : {}),
 2873:     }
 2874:   }
 2875: 
 2876:   const presetInfo = buildPresetInfoMetadata(doc, {
 2877:     userPrompt: spec.userPrompt,
 2878:     topology: spec.topology,
 2879:   })
 2880:   return {
 2881:     ok: true,
 2882:     hspString: serializeHspDocument(doc),
 2883:     document: doc,
 2884:     filename: sanitizeHspFilename(doc.meta.name),
 2885:     presetInfo,
 2886:     errors: [],
 2887:     ...(warnings.length > 0 ? { warnings } : {}),
 2888:   }
 2889: }
```

### `scripts/verify-helix-e2e.ts` Slices (total 10878 lines)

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
   25: import { encodeHspPreset,
   26:   detectStereoRoutingIntent,
   27:   buildPresetInfoMetadata,
   28: } from '../lib/server/hsp-encoder'
   29: import { HSP_MAX_PROCESSING_BLOCKS, validateHspDocument } from '../lib/server/helix-schema'
   30: import {
   31:   areChannelSiblingModels,
   32:   detectPresetInstrumentRole,
   33:   classifyAmpGainTopology,
   34:   isAgouraAmpModel,
   35:   isAmpBlockHighGainActive,
   36:   isModernHighGainAmpModel,
   37:   isOverdriveTightenerPedal,
   38:   isUnsupportedHardwareLoopOrLooperModel,
   39:   userExplicitlyRequestsDelayOscillation,
   40:   getCatalogStats,
```

`[scripts/verify-helix-e2e.ts lines 5184..5264]`
```ts
 5184:   const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
 5185:   const qltCab = qltF0.find((b) => b.type === 'cab')
 5186:   const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5187:   const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5188:   assert(
 5189:     queenLiveTraceRes.ok === true &&
 5190:       qltInputs.length === 1 &&
 5191:       Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
 5192:       qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
 5193:       qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
 5194:       qltCab!.position > qltJoin!.position &&
 5195:       qltChorus!.position > qltCab!.position &&
 5196:       qltDelay!.position > qltCab!.position,
 5197:     `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
 5198:   )
 5199:   console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')
 5200: 
 5201:   // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
 5202:   const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
 5203:     {
 5204:       name: 'Stereo 1-into-2 Dual Rig',
 5205:       flows: [
 5206:         {
 5207:           outputModelId: 'C63_OutputHost',
 5208:           path1OutputModelId: 'C63_OutputHost',
 5209:           blocks: [
 5210:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
 5211:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5212:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5213:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5214:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5215:             { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
 5216:           ],
 5217:         },
 5218:       ],
 5219:     },
 5220:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5221:   )
 5222:   const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
 5223:     {
 5224:       name: 'Broken 1-into-2 With Join',
 5225:       flows: [
 5226:         {
 5227:           blocks: [
 5228:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5229:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5230:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5231:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5232:           ],
 5233:         },
 5234:       ],
 5235:     },
 5236:     'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
 5237:   )
 5238:   const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
 5239:     {
 5240:       name: 'Broken 1-into-2 Empty Path B',
 5241:       flows: [
 5242:         {
 5243:           blocks: [
 5244:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5245:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5246:           ],
 5247:         },
 5248:       ],
 5249:     },
 5250:     'Build an unmerged split 1-into-2 rig with separate outputs'
 5251:   )
 5252:   const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
 5253:     {
 5254:       name: 'Dual Sequential Split Loops',
 5255:       flows: [
 5256:         {
 5257:           blocks: [
 5258:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5259:             { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
 5260:             { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
 5261:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5262:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5263:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5264:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5342..5485]`
```ts
 5342:       ],
 5343:     },
 5344:     'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
 5345:   )
 5346:   assert(
 5347:     validOneIntoTwoErr === undefined &&
 5348:       Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
 5349:       Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
 5350:       validMultiLoopErr === undefined &&
 5351:       Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
 5352:       Boolean(badNestedSplitsErr?.includes('nested Split')) &&
 5353:       Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
 5354:       singleLoopNoFalsePosErr === undefined,
 5355:     `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
 5356:   )
 5357:   console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')
 5358: 
 5359:   // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
 5360:   let case3LiveHsp: HspResult | undefined
 5361:   const case3LiveRawFlows =
 5362:     '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
 5363:   const case3LiveRes = applyGenerateHelixPreset(
 5364:     {
 5365:       name: 'Comfortably Numb — W/D/W Solo',
 5366:       tempo: 63,
 5367:       topology: 'wdw',
 5368:       flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
 5369:     },
 5370:     {
 5371:       lockStructure: false,
 5372:       targetVersion: '1.3.3.1',
 5373:       provider: 'local',
 5374:       inspectedModelIds: [
 5375:         'Agoura_AmpWhoWatt103',
 5376:         'HD2_CabMicIr_4x12WhoWatt100WithPan',
 5377:         'HX2_CompressorLAStudioCompMono',
 5378:         'HD2_DistRamsHeadStereo',
 5379:         'HD2_DelayCrissCrossStereo',
 5380:         'VIC_ReverbDynAmbienceStereo',
 5381:       ],
 5382:       latestUserMessage:
 5383:         'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
 5384:     },
 5385:     (hsp) => {
 5386:       case3LiveHsp = hsp
 5387:     }
 5388:   )
 5389:   const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
 5390:   const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
 5391:     Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
 5392:   )
 5393:   const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
 5394:   const c3HasBridge = c3AllBlocks.some(
 5395:     (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
 5396:   )
 5397:   const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
 5398:   const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
 5399:   const c3F1Wet = c3F1Blocks.filter(
 5400:     (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
 5401:   )
 5402:   const c3AllMix1 =
 5403:     c3F1Wet.length === 2 &&
 5404:     c3F1Wet.every((b) =>
 5405:       (b.slot ?? []).every((s) => {
 5406:         const mv = s.params?.Mix
 5407:         const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
 5408:         return num === 1
 5409:       })
 5410:     )
 5411:   assert(
 5412:     case3LiveRes.ok === true &&
 5413:       c3Flows.length === 2 &&
 5414:       c3HostOuts.length === 3 &&
 5415:       c3HasBridge &&
 5416:       !c3F1HasJoin &&
 5417:       c3AllMix1,
 5418:     `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
 5419:   )
 5420:   console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')
 5421: 
 5422:   // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
 5423:   let detOneIntoTwoHsp: HspResult | undefined
 5424:   const detOneIntoTwoPrompt =
 5425:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5426:   const detOneIntoTwoRes = applyGenerateHelixPreset(
 5427:     {
 5428:       name: 'Deterministic 1-into-2 Rig',
 5429:       tempo: 110,
 5430:       flows: [
 5431:         {
 5432:           path1InputModelId: 'C63_InputHost',
 5433:           outputModelId: 'P35_OutputNone',
 5434:           blocks: [
 5435:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
 5436:             { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
 5437:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
 5438:             { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
 5439:           ],
 5440:         },
 5441:       ],
 5442:     },
 5443:     {
 5444:       lockStructure: false,
 5445:       targetVersion: '1.3.3.1',
 5446:       provider: 'local',
 5447:       inspectedModelIds: [
 5448:         'HX2_CompressorDeluxeCompMono',
 5449:         'HD2_AmpEssexA30',
 5450:         'HD2_CabMicIr_2x12BlueBellWithPan',
 5451:         'HD2_AmpUSDoubleNrm',
 5452:         'HD2_CabMicIr_2x12DoubleC12NWithPan',
 5453:       ],
 5454:       latestUserMessage: detOneIntoTwoPrompt,
 5455:     },
 5456:     (hsp) => {
 5457:       detOneIntoTwoHsp = hsp
 5458:     }
 5459:   )
 5460:   const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
 5461:   const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
 5462:   const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
 5463:   const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
 5464:   const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
 5465:   const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
 5466:   assert(
 5467:     detOneIntoTwoRes.ok === true &&
 5468:       d12Outs.length === 2 &&
 5469:       d12Joins.length === 0 &&
 5470:       d12Splits.length === 1 &&
 5471:       Boolean(d12P0Amp && d12P1Amp),
 5472:     `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
 5473:   )
 5474: 
 5475:   let detTwoLoopHsp: HspResult | undefined
 5476:   const detTwoLoopPrompt =
 5477:     'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
 5478:   const detTwoLoopSpec: Record<string, unknown> = {
 5479:     name: 'Deterministic Dual-Loop Rig',
 5480:     tempo: 120,
 5481:     flows: [
 5482:       {
 5483:         blocks: [
 5484:           { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
 5485:           { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5596..5676]`
```ts
 5596:     async (attempt) => {
 5597:       authAttempts.push(`${attempt.provider}:${attempt.model}`)
 5598:       if (attempt.provider === 'gemini') {
 5599:         throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
 5600:       }
 5601:       return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
 5602:     }
 5603:   )
 5604:   assert(
 5605:     crossProvRes.activeProvider === 'openai' &&
 5606:       crossProvRes.activeModel === 'gpt-5-mini' &&
 5607:       authAttempts.length === 2 &&
 5608:       classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
 5609:     `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
 5610:   )
 5611:   console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')
 5612: 
 5613:   // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
 5614:   let case5BraceHsp: HspResult | undefined
 5615:   const case5CorruptFlows =
 5616:     '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
 5617:   const case5BraceRes = applyGenerateHelixPreset(
 5618:     {
 5619:       name: 'Like a Stone — Ambient Lead',
 5620:       tempo: 108,
 5621:       topology: 'wdw',
 5622:       flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
 5623:     },
 5624:     {
 5625:       lockStructure: false,
 5626:       targetVersion: '1.3.3.1',
 5627:       provider: 'local',
 5628:       latestUserMessage:
 5629:         'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
 5630:     },
 5631:     (hsp) => {
 5632:       case5BraceHsp = hsp
 5633:     }
 5634:   )
 5635:   const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
 5636:   const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
 5637:   const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
 5638:   const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
 5639:   const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
 5640:   assert(
 5641:     case5BraceRes.ok === true &&
 5642:       c5Flows.length === 2 &&
 5643:       Boolean(c5DualCab) &&
 5644:       c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
 5645:       Math.abs(c5DelayNum - 0.018) < 0.002,
 5646:     `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
 5647:   )
 5648:   console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')
 5649: 
 5650:   // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
 5651:   const {
 5652:     CAB_AUTO_DELAY_SENTINEL,
 5653:     isLegacyPre350CabModelId,
 5654:     resolveLegacyPre350CabModel,
 5655:   } = await import('../lib/server/helix-catalog')
 5656: 
 5657:   // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
 5658:   //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
 5659:   const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
 5660:   const expectedBritAutoDelay =
 5661:     typeof britV30DelayMin === 'number' && britV30DelayMin < 0
 5662:       ? britV30DelayMin
 5663:       : CAB_AUTO_DELAY_SENTINEL
 5664: 
 5665:   const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
 5666:     Delay: 'Auto',
 5667:     Distance: '2.38"',
 5668:     MicAngle: '45 deg',
 5669:     Level: -2.5,
 5670:   })
 5671:   const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
 5672:     Phase: 'Inverted',
 5673:     Delay: 'Auto',
 5674:   })
 5675:   assert(
 5676:     cabArchParams.Delay === expectedBritAutoDelay &&
```

`[scripts/verify-helix-e2e.ts lines 10718..10878]`
```ts
10718: 
10719:     const ordDoc = orderEnc.document!
10720:     const focusAmpBlk = ordSummary.flows[0].blocks.find((b) => b.slots[0]?.modelId === 'Agoura_AmpBritPlexi')!
10721:     const pInfo = buildPresetInfoMetadata(ordDoc, {
10722:       userPrompt: 'Build an Eddie Van Halen Brown Sound preset in Eb Standard',
10723:     })
10724:     assert(
10725:       ordDoc.meta.app_name === 'Helix Native' &&
10726:         ordDoc.meta.app_version === 58851328 &&
10727:         ordDoc.preset.cursor?.flow === 0 &&
10728:         ordDoc.preset.cursor?.path === 0 &&
10729:         ordDoc.preset.cursor?.position === focusAmpBlk.position &&
10730:         pInfo.tuning === 'Eb Standard' &&
10731:         pInfo.stereoMode === 'True Stereo' &&
10732:         pInfo.dawInsert === 'Mono -> Stereo (recommended)' &&
10733:         pInfo.focusBlock?.modelId === 'Agoura_AmpBritPlexi',
10734:       `Expected native .hsp meta/cursor/presetInfo parity; meta=${JSON.stringify(ordDoc.meta)} cursor=${JSON.stringify(ordDoc.preset.cursor)} info=${JSON.stringify(pInfo)}`
10735:     )
10736: 
10737:     console.log(
10738:       '[PASS] Signature Ordering, Cross-Boundary Stereo, & Native .hsp Focus/Preset Info (V5.7p) verified'
10739:     )
10740:   }
10741: 
10742:   // [hx-decompose-v5-7q-s1]
10743:   // Verify extracted pure modules (lib/server/tone-lookup.ts & lib/server/stereo-doc-guard.ts) match ai-tools.ts re-exports identically
10744:   {
10745:     assert(
10746:       directIsToneLookupOnlyRequest === isToneLookupOnlyRequest &&
10747:         directBuildToneLookupSystemDirective === buildToneLookupSystemDirective &&
10748:         directEnforceStereoIntegrityOnPresetDocument === enforceStereoIntegrityOnPresetDocument,
10749:       'Expected direct module exports from tone-lookup.ts and stereo-doc-guard.ts to be referentially identical to ai-tools.ts re-exports'
10750:     )
10751:     assert(
10752:       directIsToneLookupOnlyRequest('Show me what pedals Jonny Greenwood used on Creep') &&
10753:         !directIsToneLookupOnlyRequest('Build a Creep preset'),
10754:       'Expected direct tone-lookup module behavior verified'
10755:     )
10756:     console.log(
10757:       '[PASS] ai-tools.ts Decomposition Stage 1 (V5.7q-s1): tone-lookup.ts & stereo-doc-guard.ts extracted with 100% re-export parity'
10758:     )
10759:   }
10760: 
10761:   // [hx-decompose-v5-7q-s2]
10762:   // Verify extracted pure modules (lib/server/rig-search-compress.ts & lib/server/local-llm-helpers.ts) match ai-tools.ts re-exports identically
10763:   {
10764:     assert(
10765:       directCompressRigSearchForLocalModel === compressRigSearchForLocalModel &&
10766:         directExtractRigEraSongFocus === extractRigEraSongFocus &&
10767:         directAnchorRigSearchQueryToUserPrompt === anchorRigSearchQueryToUserPrompt &&
10768:         directExtractFallbackLocalToolCalls === extractFallbackLocalToolCalls &&
10769:         directFilterLocalStageToolCalls === filterLocalStageToolCalls &&
10770:         directHasLocalRepetitionLoop === hasLocalRepetitionLoop &&
10771:         directExtractPromptVerifiedCatalogIds === extractPromptVerifiedCatalogIds,
10772:       'Expected direct exports from rig-search-compress.ts and local-llm-helpers.ts to be referentially identical to ai-tools.ts re-exports'
10773:     )
10774:     assert(
10775:       directRegisteredToolNames.has('generate_helix_preset') &&
10776:         directRegisteredToolNames.has('modify_helix_template') &&
10777:         directRegisteredToolNames.has('search_helix_models') &&
10778:         directRegisteredToolNames.has('get_helix_model_params'),
10779:       `Expected REGISTERED_TOOL_NAMES in local-llm-helpers.ts to contain core Helix tools; got ${JSON.stringify([...directRegisteredToolNames])}`
10780:     )
10781:     console.log(
10782:       '[PASS] ai-tools.ts Decomposition Stage 2 (V5.7q-s2): rig-search-compress.ts & local-llm-helpers.ts extracted with 100% re-export parity'
10783:     )
10784:   }
10785: 
10786:   // [hx-live-eval-9b-v5-7q-s3]
10787:   // Verify Live Local 9B Eval Harness case suite, Dual-Cab edit fixture, offline scorer, & Markdown report generator
10788:   {
10789:     assert(
10790:       LOCAL_9B_EVAL_CASES.length >= 10 &&
10791:         LOCAL_9B_EVAL_CASES.some((c) => c.category === 'tone_lookup' && !c.expectPreset) &&
10792:         LOCAL_9B_EVAL_CASES.some((c) => c.category === 'handoff' && c.expectPreset) &&
10793:         LOCAL_9B_EVAL_CASES.some((c) => c.category === 'template_edit' && c.usesDualCabTemplate),
10794:       'Expected LOCAL_9B_EVAL_CASES to cover artist seeds, stereo, ordering, acoustic_sim, tone_lookup, handoff, & template_edit'
10795:     )
10796:     const evalDualDoc = buildDualCabEvalTemplateDocument()
10797:     assert(evalDualDoc.preset.flow.length === 1, 'Expected valid DualCab eval template document')
10798: 
10799:     const evalPresetEnc = encodeHspPreset({
10800:       name: 'V57q-s3 Eval Scorer Fixture',
10801:       tempo: 120,
10802:       stereoIntent: 'stereo',
10803:       flows: [
10804:         {
10805:           blocks: [
10806:             { modelId: 'Agoura_AmpWhoWatt103', type: 'amp', path: 0, position: 1 },
10807:             { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', path: 0, position: 2 },
10808:             { modelId: 'HD2_DelaySimpleDelayStereo', type: 'fx', path: 0, position: 3 },
10809:           ],
10810:         },
10811:       ],
10812:     })
10813:     assert(evalPresetEnc.ok && !!evalPresetEnc.hspString, 'Eval scorer fixture encode failed')
10814:     const evalDec = decodeHspString(evalPresetEnc.hspString!)
10815:     const stereoCase = LOCAL_9B_EVAL_CASES.find((c) => c.id === 'stereo_ambient_clean')!
10816:     const lookupCase = LOCAL_9B_EVAL_CASES.find((c) => c.id === 'lookup_creep_no_preset')!
10817: 
10818:     const passPresetRep = evaluateLocalCaseResult(stereoCase, {
10819:       message: 'Built stereo ambient clean preset.',
10820:       hsp: {
10821:         hspString: evalPresetEnc.hspString!,
10822:         filename: evalPresetEnc.filename ?? 'eval.hsp',
10823:         summary: evalDec.summary!,
10824:         document: evalDec.document!,
10825:       },
10826:       durationMs: 1500,
10827:     })
10828:     const failLookupWithPresetRep = evaluateLocalCaseResult(lookupCase, {
10829:       message: 'Here is a preset.',
10830:       hsp: {
10831:         hspString: evalPresetEnc.hspString!,
10832:         filename: evalPresetEnc.filename ?? 'eval.hsp',
10833:         summary: evalDec.summary!,
10834:         document: evalDec.document!,
10835:       },
10836:       durationMs: 800,
10837:     })
10838:     const passLookupRep = evaluateLocalCaseResult(lookupCase, {
10839:       message:
10840:         'Jonny Greenwood used a Marshall ShredMaster (not modeled directly — nearest effect in Helix: Stupor OD / Compulsive Drive) into an AC30 and Fender Eighty-Five.',
10841:       durationMs: 850,
10842:     })
10843:     const evalMd = formatEvalMarkdownReport(
10844:       {
10845:         timestamp: 'e2e-test',
10846:         baseUrl: 'http://localhost:1234/v1',
10847:         model: 'qwen3.5-9b',
10848:         targetVersion: '1.4.0',
10849:         webMode: 'auto',
10850:       },
10851:       [passPresetRep, passLookupRep]
10852:     )
10853:     assert(
10854:       passPresetRep.pass &&
10855:         !failLookupWithPresetRep.pass &&
10856:         passLookupRep.pass &&
10857:         evalMd.includes('**2 / 2** (100%)') &&
10858:         evalMd.includes('`stereo_ambient_clean`') &&
10859:         evalMd.includes('`lookup_creep_no_preset`'),
10860:       `Expected eval-local-9b scorer & Markdown reporter parity; presetPass=${passPresetRep.pass}, failLookup=${failLookupWithPresetRep.pass}, passLookup=${passLookupRep.pass}`
10861:     )
10862:     console.log(
10863:       `[PASS] Live Local 9B Eval Harness (V5.7q-s3): ${LOCAL_9B_EVAL_CASES.length}-case suite, offline scorer, Tone-Lookup gate, & Markdown report generator verified`
10864:     )
10865:   }
10866: 
10867: 
10868: 
10869: 
10870: 
10871: 
10872: 
10873: }
10874: 
10875: main().catch((err) => {
10876:   console.error(err)
10877:   process.exit(1)
10878: })
```

