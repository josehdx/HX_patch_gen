# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.73, mode=sliced)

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
95a2caa sync
20bbe04 sybc
18ed847 sync
e84f4b4 sync
225b730 sync
3dc66aa sync
a390e10 sync
d1b4bd0 sync

-- VERSION.txt --
1.9.73

-- .env.local (VALUES REDACTED) --
GOOGLE_GENERATIVE_AI_API_KEY=<SET>
TAVILY_API_KEY=<SET>
DATABASE_URL=<SET>
```

## Project Tree & File Sizes
```
  app/UpdateBanner.tsx                                           2198 bytes
  app/api/catalog-meta/route.ts                                   764 bytes
  app/api/chat/route.ts                                         33004 bytes
  app/api/convert/route.ts                                       3626 bytes
  app/api/decode/route.ts                                        2701 bytes
  app/api/gp-export-rackspace/route.ts                           4157 bytes
  app/api/gp-status/route.ts                                     9960 bytes
  app/api/gp-sync/route.ts                                      14876 bytes
  app/api/local-models/route.ts                                  2817 bytes
  app/components/GpConnectionLed.tsx                             7151 bytes
  app/components/GpOscDrawer.tsx                                46097 bytes
  app/components/HspImportControl.tsx                            3555 bytes
  app/components/SettingsModal.tsx                              16674 bytes
  app/components/SignalChainCard.tsx                            56678 bytes
  app/globals.css                                               11191 bytes
  app/layout.tsx                                                 1047 bytes
  app/page.tsx                                                  42396 bytes
  lib/api.ts                                                     7145 bytes
  lib/data/hx-artist-rigs.json                                  11417 bytes
  lib/data/hx-param-knowledge.json                              25770 bytes
  lib/gp-osc-types.ts                                           32327 bytes
  lib/preset-markdown.ts                                         2585 bytes
  lib/preset-topology.ts                                        17618 bytes
  lib/server/acoustic-sim-guard.ts                              24469 bytes
  lib/server/ai-tools.ts                                       629289 bytes
  lib/server/artist-rig-seeds.ts                                 8612 bytes
  lib/server/cloud-fallback-policy.ts                            4350 bytes
  lib/server/data/03_binary_blocks_filtered.txt                 29008 bytes
  lib/server/data/04_binary_registry_slice.txt                  23776 bytes
  lib/server/data/stadium-catalog.json                        1599815 bytes
  lib/server/data/stadium-param-semantics.json                1207598 bytes
  lib/server/debug-logger.ts                                    11052 bytes
  lib/server/gp-controller-allocator.ts                         13160 bytes
  lib/server/gp-osc.ts                                          42006 bytes
  lib/server/gp-rackspace-builder.ts                            18006 bytes
  lib/server/helix-catalog.ts                                  148515 bytes
  lib/server/helix-schema.ts                                    12066 bytes
  lib/server/hsp-decoder.ts                                      4532 bytes
  lib/server/hsp-encoder.ts                                    129703 bytes
  lib/server/local-llm-helpers.ts                                8461 bytes
  lib/server/oem-amp-guards.ts                                  23810 bytes
  lib/server/playbook-engine.ts                                  8688 bytes
  lib/server/rig-search-compress.ts                             16832 bytes
  lib/server/sonic-linter.ts                                    55316 bytes
  lib/server/stereo-doc-guard.ts                                24948 bytes
  lib/server/tavily.ts                                           7200 bytes
  lib/server/tone-lookup.ts                                     10295 bytes
  lib/sonic-lint-types.ts                                         592 bytes
  lib/storage.ts                                                13613 bytes
  lib/types.ts                                                   2408 bytes
  scripts/audit-amp-coverage.sh                                  2095 bytes
  scripts/audit-amp-coverage.ts                                 23454 bytes
  scripts/audit-fx-coverage.sh                                   2017 bytes
  scripts/audit-fx-coverage.ts                                  23279 bytes
  scripts/bump_version.py                                       17169 bytes
  scripts/dev-with-logs.mjs                                     10955 bytes
  scripts/doctor.mjs                                             9736 bytes
  scripts/ensure-deps.mjs                                        3351 bytes
  scripts/eval-local-9b.ts                                      25642 bytes
  scripts/replay-chat-log.ts                                    11625 bytes
  scripts/research-missing-params.mjs                           20564 bytes
  scripts/research-missing-params.sh                             2581 bytes
  scripts/run-rock-suite.mjs                                    17804 bytes
  scripts/run_lmstudio_qwen.sh                                  14795 bytes
  scripts/sync-stadium-catalog.mjs                              13081 bytes
  scripts/verify-helix-e2e.ts                                  605214 bytes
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
### `app/api/chat/route.ts` (33004 bytes)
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
   14:   SYSTEM_PROMPT_FULL,
   15:   isToneLookupOnlyRequest,
   16: } from '@/lib/server/ai-tools'
   17: import {
   18:   getAvailableVersions,
   19:   getDefaultVersion,
   20:   getModel,
   21:   isLegacyPre350CabModelId,
   22:   userMentionsIntroLicense,
   23:   userRequestsSymmetricWhammyBar,
   24:   userRequestsWdwTopology,
   25:   normalizeStadiumVersion,
   26: } from '@/lib/server/helix-catalog'
   27: import { analyzePresetTopology } from '@/lib/preset-topology'
   28: import { lintDecodedPresetSummary } from '@/lib/server/sonic-linter'
   29: import {
   30:   summarizeToolOutputForLog,
   31:   writeChatDebugLog,
   32:   type RecordedToolCall,
   33: } from '@/lib/server/debug-logger'
   34: import type { AiProvider, DecodedBlockSummary, WebSearchMode } from '@/lib/types'
   35: import { buildPresetInfoMetadata } from '@/lib/server/hsp-encoder'
   36: import { type HspDocument } from '@/lib/server/helix-schema'
   37: 
   38: 
   39: 
   40: export const maxDuration = 300
   41: 
   42: const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
   43: 
   44: function resolveProvider(raw?: string, hasExplicitLocalUrl?: boolean): AiProvider {
   45:   const norm = (raw ?? '').trim().toLowerCase()
   46:   if (norm === 'anthropic' || norm === 'openai' || norm === 'gemini' || norm === 'local') {
   47:     return norm
   48:   }
   49:   if (hasExplicitLocalUrl) {
   50:     return 'local'
   51:   }
   52:   return 'gemini'
   53: }
   54: 
   55: function normalizeLocalBaseUrl(raw?: string): string {
   56:   const candidate = (raw || 'http://127.0.0.1:11434/v1').trim()
   57:   const parsed = new URL(candidate)
   58:   if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
   59:     throw new Error('Local LLM URL must use http:// or https://')
   60:   }
   61:   if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
   62:     throw new Error('Local LLM URL must point to localhost, 127.0.0.1, or [::1]')
   63:   }
   64:   let base = parsed.toString().replace(/\/+$/, '')
   65:   if (!base.endsWith('/v1')) base = `${base}/v1`
   66:   return base
   67: }
   68: 
   69: function resolveApiKey(provider: AiProvider, clientKey?: string): string {
   70:   const trimmed = (clientKey ?? '').trim()
   71:   if (provider === 'local') return trimmed || 'local-llm'
   72:   if (trimmed) return trimmed
   73:   if (provider === 'gemini') {
   74:     return (
   75:       process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
   76:       process.env.GEMINI_API_KEY ||
   77:       ''
   78:     ).trim()
   79:   }
   80:   if (provider === 'anthropic') {
   81:     return (process.env.ANTHROPIC_API_KEY || '').trim()
   82:   }
   83:   return (process.env.OPENAI_API_KEY || '').trim()
   84: }
   85: 
   86: function resolveModel(provider: AiProvider, clientModel?: string): string {
   87:   const trimmed = (clientModel ?? '').trim()
   88:   if (provider === 'local') return trimmed || 'qwen3.5'
   89:   const candidate =
   90:     trimmed ||
   91:     (provider === 'gemini'
   92:       ? process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
   93:       : provider === 'anthropic'
   94:         ? process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
   95:         : process.env.OPENAI_MODEL || 'gpt-5-mini')
   96:   const normalized = normalizeCloudModelForProvider(provider, candidate)
   97:   if (candidate && normalized !== candidate.replace(/^models\//i, '')) {
   98:     console.log(`[chat] upgraded retired model "${candidate}" -> "${normalized}"`)
   99:   }
  100:   return normalized
  101: }
  102: 
  103: // [hx-final-polish-s1-route-fallback]
  104: async function resolveLiveLocalTarget(
  105:   baseUrl: string,
  106:   requestedModel: string
  107: ): Promise<{ baseUrl: string; model: string; hasLoadedModels: boolean }> {
  108:   const probeModels = async (candidateBase: string): Promise<string[] | null> => {
  109:     try {
  110:       const res = await fetch(`${candidateBase}/models`, {
  111:         method: 'GET',
  112:         signal: AbortSignal.timeout(1500),
  113:       })
  114:       if (!res.ok) return null
  115:       const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
  116:       if (!Array.isArray(data?.data)) return null
  117:       // [hx-tier1-stage1-route]
  118:       return data.data
  119:         .filter((m) => {
  120:           const id = String(m?.id ?? '').trim()
  121:           const typ = String(m?.type ?? '').toLowerCase()
  122:           return Boolean(id) && typ !== 'embedding' && !/(?:embed|nomic)/i.test(id)
  123:         })
  124:         .map((m) => String(m?.id ?? '').trim())
  125:     } catch {
  126:       return null
  127:     }
  128:   }
  129: 
  130:   let activeBase = baseUrl
  131:   let loaded = await probeModels(activeBase)
  132:   if (!loaded || loaded.length === 0) {
  133:     const candidates = [
  134:       (process.env.HX_ACTIVE_LOCAL_BASE_URL || '').trim(),
  135:       'http://127.0.0.1:1234/v1',
  136:       'http://127.0.0.1:1235/v1',
  137:       'http://127.0.0.1:11434/v1',
  138:     ].filter((u) => Boolean(u) && u !== activeBase)
  139:     for (const alt of candidates) {
  140:       const altModels = await probeModels(alt)
  141:       if (altModels && altModels.length > 0) {
  142:         activeBase = alt
  143:         loaded = altModels
  144:         break
  145:       }
  146:     }
  147:   }
  148: 
  149:   if (!loaded || loaded.length === 0) {
  150:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: false }
  151:   }
  152:   if (loaded.includes(requestedModel)) {
  153:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  154:   }
  155: 
  156:   const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')
  157:   const reqLow = requestedModel.toLowerCase()
  158:   const reqNorm = norm(requestedModel)
  159:   const matched = loaded.find((id) => {
  160:     const idLow = id.toLowerCase()
  161:     const idNorm = norm(id)
  162:     if (idLow.includes(reqLow) || idNorm.includes(reqNorm)) return true
  163:     if ((reqNorm === 'qwen3.5' || reqNorm === 'qwen35') && /qwen[\s_-]*3\.5/i.test(idLow)) {
  164:       return true
  165:     }
  166:     return false
  167:   })
  168:   if (matched) {
  169:     return { baseUrl: activeBase, model: matched, hasLoadedModels: true }
  170:   }
  171:   if (loaded.length === 1) {
  172:     return { baseUrl: activeBase, model: loaded[0], hasLoadedModels: true }
  173:   }
  174:   return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  175: }
  176: 
  177: export async function POST(request: NextRequest) {
  178:   console.log('[chat] request received')
  179: 
  180:   let body: Record<string, unknown>
  181:   try {
  182:     const parsedBody = await request.json()
  183:     if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
  184:       return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
  185:     }
  186:     body = parsedBody as Record<string, unknown>
  187:   } catch {
  188:     return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  189:   }
  190:   const {
  191:     messages,
  192:     currentPresetSummary: rawCurrentPresetSummary,
  193:     currentPresetDocument: rawCurrentPresetDocument,
  194:     lockStructure,
  195:     targetVersion: rawTargetVersion,
  196:     aiConfig: rawAiConfig,
  197:   } = body as Record<string, any>
  198:   const aiConfig = {
  199:     provider: rawAiConfig?.provider ?? body.provider,
  200:     model: rawAiConfig?.model ?? body.model,
  201:     apiKey: rawAiConfig?.apiKey ?? body.apiKey,
  202:     tavilyApiKey: rawAiConfig?.tavilyApiKey ?? body.tavilyApiKey,
  203:     localBaseUrl: rawAiConfig?.localBaseUrl ?? body.localBaseUrl,
  204:     webSearchMode: rawAiConfig?.webSearchMode ?? body.webSearchMode,
  205:     searxngUrl: rawAiConfig?.searxngUrl ?? body.searxngUrl,
  206:     enableFallback: rawAiConfig?.enableFallback ?? body.enableFallback,
  207:     allowLocalFallback: rawAiConfig?.allowLocalFallback ?? body.allowLocalFallback,
  208:     fallbackTargets: rawAiConfig?.fallbackTargets ?? body.fallbackTargets,
  209:   }
  210:   // [hx-bugfix-audit-v5-7s]
  211:   // [hx-bugfix-audit-v5-7w]
  212:   const MAX_PRESET_PAYLOAD_BYTES = 2 * 1024 * 1024
  213:   if (
  214:     typeof body.currentPresetHspString === 'string' &&
  215:     Buffer.byteLength(body.currentPresetHspString, 'utf8') > MAX_PRESET_PAYLOAD_BYTES
  216:   ) {
  217:     return NextResponse.json({ error: 'Preset content exceeds 2048 KB limit' }, { status: 413 })
  218:   }
  219:   const isStructurallyValidPresetDoc = (cand: unknown): cand is HspDocument =>
  220:     Boolean(
  221:       cand &&
  222:         typeof cand === 'object' &&
  223:         !Array.isArray(cand) &&
  224:         Array.isArray((cand as Record<string, any>).preset?.flow) &&
  225:         (cand as Record<string, any>).preset.flow.length > 0 &&
  226:         (cand as Record<string, any>).preset.flow.every(
  227:           (fl: unknown) => Boolean(fl && typeof fl === 'object' && !Array.isArray(fl))
  228:         )
  229:     )
  230:   const currentPresetDocument: HspDocument | undefined = isStructurallyValidPresetDoc(
  231:     rawCurrentPresetDocument
  232:   )
  233:     ? rawCurrentPresetDocument
  234:     : typeof body.currentPresetHspString === 'string' && body.currentPresetHspString.includes('{')
  235:       ? (() => {
  236:           try {
  237:             const parsed: unknown = JSON.parse(
  238:               body.currentPresetHspString.slice(body.currentPresetHspString.indexOf('{'))
  239:             )
  240:             return isStructurallyValidPresetDoc(parsed) ? parsed : undefined
  241:           } catch {
  242:             return undefined
  243:           }
  244:         })()
  245:       : undefined
  246:   const currentPresetSummary =
  247:     rawCurrentPresetSummary ??
  248:     (currentPresetDocument &&
  249:     typeof currentPresetDocument === 'object' &&
  250:     Array.isArray(currentPresetDocument.preset?.flow)
  251:       ? (() => {
  252:           const flows = (currentPresetDocument.preset.flow as unknown as Array<Record<string, Record<string, unknown>>>).map(
  253:             (fl, flowIndex) => {
  254:               const entries = Object.entries(fl ?? {})
  255:                 .filter(([, blk]) => blk && typeof blk === 'object')
  256:                 .map(([blockKey, blk]) => {
  257:                   const rawSlots = Array.isArray(blk.slot)
  258:                     ? (blk.slot as Array<Record<string, unknown>>)
  259:                     : []
  260:                   const enObj = blk['@enabled'] as Record<string, unknown> | boolean | undefined
  261:                   const blkEnabled =
  262:                     typeof enObj === 'boolean'
  263:                       ? enObj
  264:                       : enObj && typeof enObj === 'object' && typeof enObj.value === 'boolean'
  265:                         ? enObj.value
  266:                         : true
  267:                   const blkType = String(blk.type ?? 'fx')
  268:                   const rawTrails = (
  269:                     blk.harness as { params?: { Trails?: { value?: unknown } } } | undefined
  270:                   )?.params?.Trails?.value
  271:                   return {
  272:                     flowIndex,
  273:                     blockKey,
  274:                     type: blkType,
  275:                     path: (Number(blk.path ?? 0) === 1 ? 1 : 0) as 0 | 1,
  276:                     position: Number(blk.position ?? 0),
  277:                     enabled: blkEnabled,
  278:                     ...(typeof rawTrails === 'boolean' ? { trails: rawTrails } : {}),
  279:                     ...(typeof blk.endpoint === 'string' && blk.endpoint ? { endpoint: blk.endpoint } : {}),
  280:                     ...(typeof blk.branch === 'string' && blk.branch ? { branch: blk.branch } : {}),
  281:                     slots: rawSlots.map((s) => {
  282:                       const modelId = String(s?.model ?? '')
  283:                       const catalogEntry = getModel(modelId)
  284:                       const resolvedCat =
  285:                         catalogEntry?.category ??
  286:                         (blkType === 'cab' || blkType === 'ir' || isLegacyPre350CabModelId(modelId)
  287:                           ? 'cab'
  288:                           : blkType === 'amp'
  289:                             ? 'amp'
  290:                             : blkType === 'split' || blkType === 'join' || blkType === 'input' || blkType === 'output'
  291:                               ? 'routing'
  292:                               : 'unknown')
  293:                       const rawParams =
  294:                         s && typeof s.params === 'object' && s.params
  295:                           ? (s.params as Record<string, unknown>)
  296:                           : {}
  297:                       const flatParams: Record<string, number | boolean | string> = {}
  298:                       for (const [pk, pv] of Object.entries(rawParams)) {
  299:                         const v =
  300:                           pv && typeof pv === 'object' && 'value' in (pv as Record<string, unknown>)
  301:                             ? (pv as Record<string, unknown>).value
  302:                             : pv
  303:                         if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
  304:                           flatParams[pk] = v
  305:                         }
  306:                       }
  307:                       return {
  308:                         modelId,
  309:                         category: resolvedCat,
  310:                         enabled: typeof s?.['@enabled'] === 'boolean' ? Boolean(s['@enabled']) : blkEnabled,
  311:                         params: flatParams,
  312:                       }
  313:                     }),
  314:                   }
  315:                 })
  316:                 .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))
  317:               return { flowIndex, blocks: entries }
  318:             }
  319:           )
  320:           // [hx-bugfix-audit-v5-7v]
  321:           const rawSnaps = Array.isArray(currentPresetDocument.preset?.snapshots)
  322:             ? (currentPresetDocument.preset.snapshots as unknown as Array<Record<string, unknown>>)
  323:             : []
  324:           return {
  325:             name: String(currentPresetDocument.meta?.name ?? 'Attached Preset'),
  326:             deviceId: Number(currentPresetDocument.meta?.device_id ?? 2490624),
  327:             tempo: Number(currentPresetDocument.preset?.params?.tempo ?? 120),
  328:             activeSnapshot: Number(currentPresetDocument.preset?.params?.activesnapshot ?? 0),
  329:             outputLevel:
  330:               typeof currentPresetDocument.preset?.params?.outputlevel === 'number'
  331:                 ? currentPresetDocument.preset.params.outputlevel
  332:                 : 0,
  333:             snapshots: rawSnaps.map((s, index) => ({
  334:               index,
  335:               name: String(s?.name ?? `Snapshot ${index + 1}`),
  336:               valid: typeof s?.valid === 'boolean' ? s.valid : true,
  337:             })),
  338:             flows,
  339:             topology: analyzePresetTopology(flows as unknown as Parameters<typeof analyzePresetTopology>[0]),
  340:           }
  341:         })()
  342:       : null)
  343: 
  344:   const availableVersions = getAvailableVersions()
  345:   const defaultVersion = getDefaultVersion()
  346:   const normalizedReqVersion =
  347:     typeof rawTargetVersion === 'string' ? normalizeStadiumVersion(rawTargetVersion) : ''
  348:   const targetVersion =
  349:     normalizedReqVersion && availableVersions.includes(normalizedReqVersion)
  350:       ? normalizedReqVersion
  351:       : defaultVersion
  352: 
  353:   if (!Array.isArray(messages) || messages.length === 0) {
  354:     return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  355:   }
  356: 
  357:   const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = []
  358:   for (const rawMsg of messages) {
  359:     if (
  360:       !rawMsg ||
  361:       typeof rawMsg !== 'object' ||
  362:       (rawMsg.role !== 'user' && rawMsg.role !== 'assistant') ||
  363:       typeof rawMsg.content !== 'string'
  364:     ) {
  365:       return NextResponse.json(
  366:         { error: 'Each message must have role ("user"|"assistant") and string content' },
  367:         { status: 400 }
  368:       )
  369:     }
  370:     cleanMessages.push({ role: rawMsg.role, content: rawMsg.content })
  371:   }
  372: 
  373:   const provider = resolveProvider(
  374:     aiConfig?.provider,
  375:     Boolean((rawAiConfig?.localBaseUrl ?? body.localBaseUrl) && !(rawAiConfig?.apiKey ?? body.apiKey))
  376:   )
  377:   const rawUserPrompt = stripPresetContext(
  378:     [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  379:   )
  380:   const acousticIntent = detectAcousticGuitarIntent(rawUserPrompt)
  381: 
  382:   if (currentPresetSummary && cleanMessages.length > 0) {
  383:     if (!currentPresetSummary.topology && Array.isArray(currentPresetSummary.flows)) {
  384:       currentPresetSummary.topology = analyzePresetTopology(currentPresetSummary.flows)
  385:     }
  386:     const lastIdx = cleanMessages.length - 1
  387:     if (cleanMessages[lastIdx].role === 'user') {
  388:       const resolvedClarification = resolveClarificationFollowUp(
  389:         cleanMessages,
  390:         currentPresetSummary
  391:       )
  392:       const recentUserText = cleanMessages
  393:         .filter((m) => m.role === 'user')
  394:         .slice(-2)
  395:         .map((m) => stripPresetContext(m.content))
  396:         .join('\n')
  397:       const wantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserText)
  398:       // [hx-tone-lookup-qa-v5-7m]
  399:       const latestUserOnlyForLookup = stripPresetContext(
  400:         [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  401:       )
  402:       const isToneLookupOnlyTurn = isToneLookupOnlyRequest(latestUserOnlyForLookup)
  403: 
  404:       const lockNote = isToneLookupOnlyTurn
  405:         ? ''
  406:         : lockStructure
  407:         ? '\n[lockStructure=true: Use modify_helix_template ONLY (no model field; OMIT slotIndex except 0 or 1 on dual-cab blocks). You may call search_rig_tone AT MOST ONCE (combine rig+tuning+BPM) and get_helix_model_params ONCE for <=4 models ALREADY IN THE LOCKED PRESET (never fetch unlocked replacement models; use exact schema param names like Presence/ODSwitch/ODLevel/MidSwitch/Predelay, keep HD2_AmpGSG100 Master<=0.55, and set enabled:false on inherited Wah/Tremolo/Delay blocks that do not fit the requested song). Keep structure, models, input/output, split/join bypass, and stereo pan/balance intact; update processing @enabled states, parameters (including non-structural split/join RouteTo/Frequency/Threshold/A Level/B Level when needed), and name/tempo (pass song BPM). Note: VIC_DelayPolySustain is freeze/sustain, NOT an echo delay (use HD2_DelayCrissCrossStereo for echo). Whammy pitch uses whole-integer relative semitones (0=original pitch, -1=Eb, -2=D, +24=+2oct) with ONE of Heel/Toe anchored at 0 unless symmetric floating bar was explicitly requested. Report song tuning, never silently enable pitch unless asked, note locked-amp headroom limits honestly, and report ONLY saved finalBlocks.]'
  408:         : '\n[lockStructure=false (Unlocked Preset Edit — NOTHING IS LOCKED): Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset\'s amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. HD2_AmpGSG100), SWAP the amp block (e.g. b08) by passing "model": "<exactVerifiedModelId>" inside updates[] (omitting "model" leaves the old model unchanged!). To insert or remove Split (P35_AppDSPSplitY/AB/XOver/Dyn), Merge (P35_AppDSPJoin), or parallel path: 1 (Path B) blocks directly on the active preset without regenerating from scratch, pass insertBlocks (with initial DSP params inline inside insertBlocks[].params—never put Path B Mix: 1.0 onto an existing Path A block in updates[]) and/or removeBlocks in modify_helix_template. Search by short 1-2 word real gear keyword + category (e.g. query: "JCM800", category: "amp"), NOT vendor prefixes ("Agoura_Amp"/"HD2_Amp") or models already in the preset. OMIT slotIndex except 0 or 1 on dual-cab blocks. Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo. Whammy pitch uses whole-integer relative semitones with ONE of Heel/Toe at 0 unless symmetric floating bar was explicitly requested. Workflow: (1) search_rig_tone ONCE only for artist/song tones (skip when gear/routing is explicit), (2) batch search_helix_models in ONE turn, (3) get_helix_model_params once for up to 10 models (including replacement amp), (4) modify_helix_template ONCE for 1-6 changed blocks. FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure. Report ONLY saved finalBlocks.]'
  409: 
  410:       const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
  411:       let duplicateNote = ''
  412:       if (duplicateGroups.length > 0) {
  413:         const famSummary = duplicateGroups
  414:           .map(
  415:             (g) =>
  416:               `${g.category}: ${g.blocks
  417:                 .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
  418:                 .join(', ')}`
  419:           )
  420:           .join(' | ')
  421:         if (resolvedClarification) {
  422:           const chosenDesc = resolvedClarification.selectedBlocks
  423:             .map((b) => `${b.flowIndex}:${b.blockKey} (${b.modelId})`)
  424:             .join(', ')
  425:           const pitchGuidance =
  426:             resolvedClarification.category === 'pitch'
  427:               ? wantsSymmetricWhammy
  428:                 ? ' Set equal opposite integer Heel/Toe offsets (e.g. -12/+12) with Pedal/Position=0.5 (center unison) and Mix: 1.0.'
  429:                 : ' Set Mix: 1.0 and whole-integer relative semitones with ONE of Heel/Toe at 0 (original pitch) and the other at the target shift (e.g. -1 for Eb, -2 for D Std, +24 for +2 oct), parking Pedal/Position on the shifted endpoint.'
  430:               : ''
  431:           const priorCue = resolvedClarification.priorUserRequest
  432:             ? ` ALSO apply all remaining song/name/tempo/amp/FX tweaks from the prior request: "${resolvedClarification.priorUserRequest}".`
  433:             : ''
  434:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Clarification Resolved]: User chose ${chosenDesc}. DO NOT repeat the clarification question—call modify_helix_template IMMEDIATELY enabling ONLY the chosen block(s) and keeping sibling variations untouched.${pitchGuidance}${priorCue}`
  435:         } else {
  436:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling, leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments in the same modify_helix_template call. If the user asks to enable/disable/tweak a duplicate family WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask which specific block they mean.`
  437:         }
  438:       }
  439: 
  440:       const symmetricWhammyNote = wantsSymmetricWhammy
  441:         ? '\n[Symmetric Floating Whammy Bar Requested]: User explicitly requested equally distributed symmetric Heel/Toe pitch offsets centered at original pitch (0 semitones). Set Heel/HeelShift = -N, Toe/ToeShift = +N (whole integers within model bounds), Pedal/Position = 0.5 (50% center unison), and Mix = 1.0.'
  442:         : ''
  443: 
  444:       const wantsWdw = userRequestsWdwTopology(recentUserText)
  445:       const hasExistingWdwSkeleton = Boolean(currentPresetSummary.topology?.isWdwFamily)
  446:       const f0SplitModel =
  447:         currentPresetSummary.flows?.[0]?.blocks?.find((b: DecodedBlockSummary) => b.type === 'split')?.slots?.[0]?.modelId ?? ''
  448:       const f0SplitHint =
  449:         f0SplitModel === 'P35_AppDSPSplitAB'
  450:           ? ' (plus Path 1 [flowIndex:0] Split A/B RouteTo if needed)'
  451:           : ' (leave Path 1 [flowIndex:0] Split Y untouched—it already splits evenly and has no RouteTo param)'
  452:       const wdwConversionNote = !wantsWdw
  453:         ? ''
  454:         : hasExistingWdwSkeleton
  455:           ? `\n[W/D/W Conversion Requested]: Keep Path 1 (flowIndex:0) dry-core blocks (Wah, Drive, Amp, Dual Cab) UNTOUCHED unless explicitly asked to change them—send updates ONLY for Path 2 (flowIndex:1) blocks${f0SplitHint}. On stereo dual delays (e.g. HD2_DelayCrissCrossStereo), set TempoSync1: true, TempoSync2: true, SyncSelect1 (6=1/4, 8=1/8D, 9=1/8, 12=1/16) with PanA: 0 (Left), SyncSelect2 with PanB: 1 (Right), Headroom (dB, e.g. 0), Trails: true, Mix: 1.0, and Level (dB, e.g. -6).`
  456:           : lockStructure
  457:             ? `\n[Locked Topology Boundary]: Active preset uses "${currentPresetSummary.topology?.shortBadge ?? '1-Flow Serial'}" routing without a 2-flow, 3-bus W/D/W split skeleton. Converting it to Wet/Dry/Wet requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host outputs—DO NOT call modify_helix_template; tell the user directly to uncheck Lock Structure and re-send the request.`
  458:             : '\n[Unlocked Topology Rebuild -> W/D/W]: Active preset lacks a 2-flow, 3-bus W/D/W skeleton and lockStructure=false. Call generate_helix_preset with topology: "wdw", carrying over the active preset\'s amp, cab, drives, and tempo to rebuild it into a 2-flow, 3-bus Kill-Dry W/D/W rig.'
  459: 
  460:       const serializedPresetContext =
  461:         provider === 'local'
  462:           ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
  463:           : JSON.stringify(currentPresetSummary)
  464:       cleanMessages[lastIdx] = {
  465:         ...cleanMessages[lastIdx],
  466:         content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}${symmetricWhammyNote}${wdwConversionNote}`,
  467:       }
  468:     }
  469:   }
  470:   const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  471:   let model = resolveModel(provider, aiConfig?.model)
  472:   const tavilyApiKey = (
  473:     (aiConfig?.tavilyApiKey ?? '').trim() ||
  474:     (process.env.TAVILY_API_KEY ?? '').trim()
  475:   )
  476:   const webSearchMode: WebSearchMode = aiConfig?.webSearchMode ?? 'auto'
  477:   const searxngUrl = (aiConfig?.searxngUrl ?? 'http://127.0.0.1:8080').trim()
  478: 
  479:   let localBaseUrl: string | undefined
  480:   if (provider === 'local') {
  481:     try {
  482:       localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
  483:     } catch (err) {
  484:       return NextResponse.json(
  485:         { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
  486:         { status: 400 }
  487:       )
  488:     }
  489:     const resolvedLocal = await resolveLiveLocalTarget(localBaseUrl, model)
  490:     localBaseUrl = resolvedLocal.baseUrl
  491:     model = resolvedLocal.model
  492:   }
  493: 
  494:   if (!apiKey && provider !== 'local') {
  495:     return NextResponse.json(
  496:       {
  497:         error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
  498:       },
  499:       { status: 400 }
  500:     )
  501:   }
  502: 
  503:   console.log(
  504:     `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
  505:   )
  506: 
  507:   const reqStartMs = Date.now()
  508:   const recordedTools: RecordedToolCall[] = []
  509:   const inputSummaryMeta = currentPresetSummary
  510:     ? {
  511:         name: String(currentPresetSummary.name ?? ''),
  512:         tempo: Number(currentPresetSummary.tempo ?? 120),
  513:         ...(currentPresetSummary.topology?.shortBadge
  514:           ? { topology: String(currentPresetSummary.topology.shortBadge) }
  515:           : {}),
  516:       }
  517:     : null
  518: 
  519:   const secondaryTargets: CloudFallbackTarget[] = []
  520:   if (provider !== 'local' && aiConfig.enableFallback !== false) {
  521:     if (Array.isArray(aiConfig.fallbackTargets)) {
  522:       for (const ft of aiConfig.fallbackTargets as Array<Record<string, unknown>>) {
  523:         if (!ft || typeof ft !== 'object') continue
  524:         const fp = resolveProvider(String(ft.provider ?? ''))
  525:         const fm = resolveModel(fp, typeof ft.model === 'string' ? ft.model : undefined)
  526:         const fk = resolveApiKey(fp, typeof ft.apiKey === 'string' ? ft.apiKey : undefined)
  527:         if (fp === 'local') {
  528:           try {
  529:             const fbBase = normalizeLocalBaseUrl(
  530:               typeof ft.localBaseUrl === 'string' ? ft.localBaseUrl : aiConfig.localBaseUrl
  531:             )
  532:             const live = await resolveLiveLocalTarget(fbBase, fm)
  533:             secondaryTargets.push({
  534:               provider: 'local',
  535:               model: live.model,
  536:               apiKey: 'local-llm',
  537:               localBaseUrl: live.baseUrl,
  538:             })
  539:           } catch {
  540:             // ignore invalid local fallback URL
  541:           }
  542:         } else if (fk) {
  543:           secondaryTargets.push({ provider: fp, model: fm, apiKey: fk })
  544:         }
  545:       }
  546:     }
  547:     for (const altProv of ['gemini', 'openai', 'anthropic'] as const) {
  548:       if (altProv === provider) continue
  549:       const envKey = resolveApiKey(altProv)
  550:       if (envKey) {
  551:         secondaryTargets.push({
  552:           provider: altProv,
  553:           model: resolveModel(altProv),
  554:           apiKey: envKey,
  555:         })
  556:       }
  557:     }
  558:     if (aiConfig.allowLocalFallback === true) {
  559:       try {
  560:         const candLocalBase = normalizeLocalBaseUrl(
  561:           aiConfig.localBaseUrl || 'http://127.0.0.1:1234/v1'
  562:         )
  563:         const live = await resolveLiveLocalTarget(candLocalBase, 'qwen3.5')
  564:         if (live.hasLoadedModels) {
  565:           secondaryTargets.push({
  566:             provider: 'local',
  567:             model: live.model,
  568:             apiKey: 'local-llm',
  569:             localBaseUrl: live.baseUrl,
  570:           })
  571:         }
  572:       } catch {
  573:         // ignore offline local fallback
  574:       }
  575:     }
  576:   }
  577: 
  578:   try {
  579:     const result = await runChat({
  580:       messages: cleanMessages,
  581:       provider,
  582:       model,
  583:       apiKey,
  584:       tavilyApiKey,
  585:       localBaseUrl,
  586:       webSearchMode,
  587:       searxngUrl,
  588:       enableCloudFallback: aiConfig.enableFallback !== false,
  589:       secondaryTargets,
  590:       onFallbackAttemptReset: () => {
  591:         recordedTools.length = 0
  592:       },
  593:       systemInstruction: `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.${userMentionsIntroLicense(rawUserPrompt) ? '\n- **Helix Stadium Native Intro License Active**: Omit all Pitch/Synth, Wah/Filter, and Volume/Pan (HD2_VolPan*) models—those categories are disabled in the free Intro version.' : ''}${selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary))}${buildAcousticSimSystemPromptDirective(acousticIntent, Boolean(currentPresetSummary), Boolean(lockStructure))}`,
  594:       currentPresetDocument: currentPresetDocument ?? undefined,
  595:       lockStructure: Boolean(lockStructure),
  596:       targetVersion,
  597:       onToolExecuted: ({ name, input, output, durationMs }) => {
  598:         const { ok, summary } = summarizeToolOutputForLog(name, output)
  599:         recordedTools.push({
  600:           seq: recordedTools.length + 1,
  601:           name,
  602:           input,
  603:           durationMs,
  604:           ok,
  605:           outputSummary: summary,
  606:         })
  607:       },
  608:     })
  609: 
  610:     const effectiveProvider = result.activeProvider ?? provider
  611:     const effectiveModel = result.activeModel ?? model
  612: 
  613:     if (result.hsp?.summary) {
  614:       result.hsp.sonicLint = lintDecodedPresetSummary(result.hsp.summary, {
  615:         userPrompt: rawUserPrompt,
  616:       })
  617:       // [hx-hardening-v5-7r-s4]
  618:       if (!result.hsp.presetInfo && result.hsp.document) {
  619:         result.hsp.presetInfo = buildPresetInfoMetadata(result.hsp.document, {
  620:           userPrompt: rawUserPrompt,
  621:         })
  622:       }
  623:     }
  624: 
  625:     writeChatDebugLog({
  626:       provider: effectiveProvider,
  627:       model: effectiveModel,
  628:       ...(result.fallbackUsed
  629:         ? {
  630:             requestedProvider: provider,
  631:             requestedModel: model,
  632:             fallbackUsed: true,
  633:             fallbackEvents: (result.fallbackEvents ?? []) as unknown as Array<Record<string, unknown>>,
  634:           }
  635:         : {}),
  636:       targetVersion,
  637:       lockStructure: Boolean(lockStructure),
  638:       webSearchMode,
  639:       ...(localBaseUrl ? { localBaseUrl } : {}),
  640:       ...(webSearchMode === 'searxng' ? { searxngUrl } : {}),
  641:       userPrompt: rawUserPrompt,
  642:       messageCount: cleanMessages.length,
  643:       inputPresetSummary: inputSummaryMeta,
  644:       inputPresetDocument: currentPresetDocument ?? null,
  645:       toolCalls: recordedTools,
  646:       outputPreset: result.hsp
  647:         ? {
  648:             filename: result.hsp.filename,
  649:             name: result.hsp.summary.name,
  650:             tempo: result.hsp.summary.tempo,
  651:             ...(result.hsp.summary.topology?.shortBadge
  652:               ? { topology: result.hsp.summary.topology.shortBadge }
  653:               : {}),
  654:             blockCount: result.hsp.summary.flows.reduce((s, f) => s + f.blocks.length, 0),
  655:             ...(result.hsp.sonicLint
  656:               ? {
  657:                   sonicLint: {
  658:                     score: result.hsp.sonicLint.score,
  659:                     grade: result.hsp.sonicLint.grade,
  660:                     categoryScores: result.hsp.sonicLint.categoryScores,
  661:                     findingsCount: result.hsp.sonicLint.findings.length,
  662:                     findings: result.hsp.sonicLint.findings.map((fn) => ({
  663:                       id: fn.id,
  664:                       severity: fn.severity,
  665:                       category: fn.category,
  666:                       ...(fn.blockRef ? { blockRef: fn.blockRef } : {}),
  667:                       message: fn.message,
  668:                     })),
  669:                   },
  670:                 }
  671:               : {}),
  672:           }
  673:         : null,
  674:       assistantMessage: result.message,
  675:       sourcesCount: result.sources?.length ?? 0,
  676:       totalDurationMs: Date.now() - reqStartMs,
  677:     })
  678: 
  679:     console.log('[chat] done')
  680:     return NextResponse.json(result)
  681:   } catch (err) {
  682:     console.error('[chat] error:', err)
  683:     const message = err instanceof Error ? err.message : 'Internal server error'
  684:     writeChatDebugLog({
  685:       provider,
  686:       model,
  687:       targetVersion,
  688:       lockStructure: Boolean(lockStructure),
  689:       webSearchMode,
  690:       ...(localBaseUrl ? { localBaseUrl } : {}),
  691:       userPrompt: rawUserPrompt,
  692:       messageCount: cleanMessages.length,
  693:       inputPresetSummary: inputSummaryMeta,
  694:       inputPresetDocument: currentPresetDocument ?? null,
  695:       toolCalls: recordedTools,
  696:       error: message,
  697:       totalDurationMs: Date.now() - reqStartMs,
  698:     })
  699:     return NextResponse.json({ error: message }, { status: 500 })
  700:   }
  701: }
```

### `lib/types.ts` (2408 bytes)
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
   51:   outputLevel?: number
   52:   snapshots: Array<{ index: number; name: string; valid: boolean }>
   53:   flows: DecodedFlowSummary[]
   54:   topology?: PresetTopologySummary
   55: }
   56: 
   57: 
   58: // [hx-hardening-v5-7r-s4]
   59: export interface HspPresetFocusBlock {
   60:   flow: number
   61:   path: 0 | 1
   62:   position: number
   63:   blockKey: string
   64:   modelId: string
   65: }
   66: 
   67: export interface HspPresetInfoMetadata {
   68:   presetName: string
   69:   tempo: number
   70:   tuning: string
   71:   recommendedGuitar: string
   72:   stereoMode: 'True Stereo' | 'Wet/Dry/Wet (3-Bus Stereo)' | 'Mono'
   73:   dawInsert: 'Mono -> Stereo (recommended)' | 'Mono -> Mono'
   74:   focusBlock: HspPresetFocusBlock | null
   75:   performanceControls: string[]
   76: }
   77: 
   78: export interface HspPresetResult {
   79:   filename: string
   80:   hspString: string
   81:   summary: DecodedPresetSummary
   82:   document?: HspDocument
   83:   sonicLint?: SonicLintReport
   84:   presetInfo?: HspPresetInfoMetadata
   85: }
   86: 
   87: export interface ChatMessage extends Message {
   88:   id: string
   89:   hsp?: HspPresetResult
   90:   sources?: { title: string; url: string }[]
   91: }
   92: 
   93: export interface LibraryPresetItem {
   94:   id: string
   95:   presetName: string
   96:   filename: string
   97:   timestamp: number
   98:   hsp: HspPresetResult
   99: }
  100: 
  101: export interface Conversation {
  102:   id: string
  103:   title: string
  104:   messages: ChatMessage[]
  105:   lastHsp: HspPresetResult | null
  106:   createdAt: number
  107:   updatedAt: number
  108: }
```

### `lib/storage.ts` (13613 bytes)
```ts
    1: import { v4 as uuidv4 } from 'uuid'
    2: import type { AiProvider, AiSettings, ChatMessage, Conversation, HspPresetResult, LibraryPresetItem } from './types'
    3: // [hx-gp-osc-storage-v5]
    4: // [hx-gp-osc-storage-v5-1]
    5: import { clampGpBatchDelayMs, clampGpBatchSize, DEFAULT_GP_OSC_SETTINGS, type GpOscBinding, type GpOscSettings,
    6:   DEFAULT_GP_OSC_REPLY_PORT,
    7:   sanitizeGpTopologyFingerprint,
    8:   type GpPresetTopologyFingerprint,
    9: } from './gp-osc-types'
   10: import { type HspDocument } from './server/helix-schema'
   11: 
   12: 
   13: const LIBRARY_KEY = 'hx_stadium_library'
   14: const CONV_KEY = 'hx_stadium_conversations'
   15: const THEME_KEY = 'hx_stadium_theme'
   16: const AI_SETTINGS_KEY = 'hx_stadium_ai_settings'
   17: const GP_OSC_SETTINGS_KEY = 'hx_stadium_gp_osc_settings'
   18: const GP_OSC_LAST_PUSH_KEY = 'hx_stadium_gp_osc_last_push'
   19: // [hx-gp-osc-lock-parity-v5-8c-s2]
   20: const GP_OSC_LOCKED_TOPOLOGY_KEY = 'hx_stadium_gp_osc_locked_topology'
   21: const MAX_CONVERSATIONS = 50
   22: const MAX_LIBRARY = 30
   23: 
   24: // [hx-tier2-stage1-storage]
   25: export const DEFAULT_MODEL_BY_PROVIDER: Record<AiProvider, string> = {
   26:   gemini: 'gemini-4-hydrogen',
   27:   anthropic: 'claude-sonnet-4-6',
   28:   openai: 'gpt-5-mini',
   29:   local: 'qwen3.5',
   30: }
   31: 
   32: export function getDefaultModelForProvider(provider: string): string {
   33:   if (provider === 'anthropic' || provider === 'openai' || provider === 'local' || provider === 'gemini') {
   34:     return DEFAULT_MODEL_BY_PROVIDER[provider]
   35:   }
   36:   return DEFAULT_MODEL_BY_PROVIDER.gemini
   37: }
   38: 
   39: export function migrateDeprecatedModelId(provider: string, model?: string): string {
   40:   const cleaned = (model ?? '').trim().replace(/^models\//i, '')
   41:   if (provider === 'gemini') {
   42:     if (!cleaned || /^gemini-(?:1\.|2\.[05]|3\.5)/i.test(cleaned)) {
   43:       return DEFAULT_MODEL_BY_PROVIDER.gemini
   44:     }
   45:   }
   46:   return cleaned || getDefaultModelForProvider(provider)
   47: }
   48: 
   49: function safeLocalStorageSet(key: string, value: string): boolean {
   50:   if (typeof window === 'undefined') return false
   51:   try {
   52:     localStorage.setItem(key, value)
   53:     return true
   54:   } catch {
   55:     return false
   56:   }
   57: }
   58: 
   59: function safeLocalStorageRemove(key: string): void {
   60:   if (typeof window === 'undefined') return
   61:   try {
   62:     localStorage.removeItem(key)
   63:   } catch {
   64:     /* ignore storage access errors */
   65:   }
   66: }
   67: 
   68: function stripDocumentFromHsp(hsp: HspPresetResult): HspPresetResult {
   69:   if (!hsp.document) return hsp
   70:   const { document: _omitted, ...rest } = hsp
   71:   return rest
   72: }
   73: 
   74: // [hx-bugfix-audit-v5-7s]
   75: export function rehydrateHspDocument(hsp: HspPresetResult): HspPresetResult {
   76:   if (!hsp || hsp.document || typeof hsp.hspString !== 'string') return hsp
   77:   const braceIdx = hsp.hspString.indexOf('{')
   78:   if (braceIdx < 0) return hsp
   79:   try {
   80:     const parsedDoc = JSON.parse(hsp.hspString.slice(braceIdx)) as HspDocument
   81:     if (parsedDoc && typeof parsedDoc === 'object' && Array.isArray(parsedDoc.preset?.flow)) {
   82:       return { ...hsp, document: parsedDoc }
   83:     }
   84:   } catch {
   85:     /* ignore malformed hspString */
   86:   }
   87:   return hsp
   88: }
   89: 
   90: export const DEFAULT_AI_SETTINGS: AiSettings = {
   91:   provider: 'gemini',
   92:   model: 'gemini-4-hydrogen',
   93:   apiKey: '',
   94:   tavilyApiKey: '',
   95:   localBaseUrl: 'http://127.0.0.1:1234/v1',
   96:   webSearchMode: 'auto',
   97:   searxngUrl: 'http://127.0.0.1:8080',
   98:   // [hx-bugfix-audit-v5-7s]
   99:   targetVersion: '1.4.0',
  100: }
  101: 
  102: export function getAiSettings(): AiSettings {
  103:   if (typeof window === 'undefined') return DEFAULT_AI_SETTINGS
  104:   try {
  105:     const raw = localStorage.getItem(AI_SETTINGS_KEY)
  106:     if (!raw) return DEFAULT_AI_SETTINGS
  107:     const parsed = JSON.parse(raw)
  108:     const provider =
  109:       parsed?.provider === 'gemini' ||
  110:       parsed?.provider === 'anthropic' ||
  111:       parsed?.provider === 'openai' ||
  112:       parsed?.provider === 'local'
  113:         ? parsed.provider
  114:         : 'gemini'
  115:     const webSearchMode =
  116:       parsed?.webSearchMode === 'auto' ||
  117:       parsed?.webSearchMode === 'tavily' ||
  118:       parsed?.webSearchMode === 'duckduckgo' ||
  119:       parsed?.webSearchMode === 'searxng' ||
  120:       parsed?.webSearchMode === 'off'
  121:         ? parsed.webSearchMode
  122:         : 'auto'
  123:     return {
  124:       provider,
  125:       model:
  126:         typeof parsed?.model === 'string' && parsed.model.trim()
  127:           ? migrateDeprecatedModelId(provider, parsed.model)
  128:           : getDefaultModelForProvider(provider),
  129:       apiKey: typeof parsed?.apiKey === 'string' ? parsed.apiKey : '',
  130:       tavilyApiKey: typeof parsed?.tavilyApiKey === 'string' ? parsed.tavilyApiKey : '',
  131:       localBaseUrl:
  132:         typeof parsed?.localBaseUrl === 'string' && parsed.localBaseUrl.trim()
  133:           ? parsed.localBaseUrl.trim()
  134:           : DEFAULT_AI_SETTINGS.localBaseUrl,
  135:       webSearchMode,
  136:       searxngUrl:
  137:         typeof parsed?.searxngUrl === 'string' && parsed.searxngUrl.trim()
  138:           ? parsed.searxngUrl.trim()
  139:           : DEFAULT_AI_SETTINGS.searxngUrl,
  140:       targetVersion:
  141:         typeof parsed?.targetVersion === 'string' && parsed.targetVersion.trim()
  142:           ? parsed.targetVersion.trim()
  143:           : DEFAULT_AI_SETTINGS.targetVersion,
  144:     }
  145:   } catch {
  146:     return DEFAULT_AI_SETTINGS
  147:   }
  148: }
  149: 
  150: export function saveAiSettings(settings: AiSettings): void {
  151:   safeLocalStorageSet(AI_SETTINGS_KEY, JSON.stringify(settings))
  152: }
  153: 
  154: export function getGpOscSettings(): GpOscSettings {
  155:   if (typeof window === 'undefined') return DEFAULT_GP_OSC_SETTINGS
  156:   try {
  157:     const raw = localStorage.getItem(GP_OSC_SETTINGS_KEY)
  158:     if (!raw) return DEFAULT_GP_OSC_SETTINGS
  159:     const parsed = JSON.parse(raw)
  160:     // [hx-gp-osc-verify-v5-8a-s2]
  161:     const rawPort = Number(parsed?.port)
  162:     const rawReplyPort = Number(parsed?.replyPort)
  163:     return {
  164:       host: typeof parsed?.host === 'string' && parsed.host.trim() ? parsed.host.trim() : DEFAULT_GP_OSC_SETTINGS.host,
  165:       port: Number.isInteger(rawPort) && rawPort >= 1024 && rawPort <= 65535 ? rawPort : DEFAULT_GP_OSC_SETTINGS.port,
  166:       replyPort:
  167:         Number.isInteger(rawReplyPort) && rawReplyPort >= 1024 && rawReplyPort <= 65535
  168:           ? rawReplyPort
  169:           : (DEFAULT_GP_OSC_SETTINGS.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT),
  170:       verifyDelivery: parsed?.verifyDelivery !== false,
  171:       sendTempo: parsed?.sendTempo === true,
  172:       variationIndex:
  173:         typeof parsed?.variationIndex === 'number' && Number.isInteger(parsed.variationIndex) && parsed.variationIndex >= 0
  174:           ? parsed.variationIndex
  175:           : null,
  176:       pushMode: parsed?.pushMode === 'full' ? 'full' : 'diff',
  177:       batchSize: clampGpBatchSize(parsed?.batchSize),
  178:       batchDelayMs: clampGpBatchDelayMs(parsed?.batchDelayMs),
  179:       bindings: Array.isArray(parsed?.bindings)
  180:         ? (parsed.bindings.filter(
  181:             (b: unknown): b is GpOscBinding =>
  182:               Boolean(b) && typeof b === 'object' && typeof (b as GpOscBinding).oscHandle === 'string' && typeof (b as GpOscBinding).blockKey === 'string'
  183:           ) as GpOscBinding[])
  184:         : [],
  185:     }
  186:   } catch {
  187:     return DEFAULT_GP_OSC_SETTINGS
  188:   }
  189: }
  190: 
  191: export function saveGpOscSettings(settings: GpOscSettings): void {
  192:   safeLocalStorageSet(GP_OSC_SETTINGS_KEY, JSON.stringify(settings))
  193: }
  194: 
  195: export function getLastGpPushedValues(host: string, port: number): Record<string, number> {
  196:   if (typeof window === 'undefined') return {}
  197:   try {
  198:     const raw = localStorage.getItem(GP_OSC_LAST_PUSH_KEY)
  199:     const entry = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>)?.[`${host}:${port}`] : undefined
  200:     return entry && typeof entry === 'object' ? entry : {}
  201:   } catch { return {} }
  202: }
  203: 
  204: export function saveLastGpPushedValues(host: string, port: number, values: Record<string, number>): void {
  205:   if (typeof window === 'undefined') return
  206:   try {
  207:     const raw = localStorage.getItem(GP_OSC_LAST_PUSH_KEY)
  208:     const all = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>) : {}
  209:     all[`${host}:${port}`] = { ...(all[`${host}:${port}`] ?? {}), ...values }
  210:     safeLocalStorageSet(GP_OSC_LAST_PUSH_KEY, JSON.stringify(all))
  211:   } catch { /* ignore */ }
  212: }
  213: 
  214: export function getLockedGpTopologyBaseline(host: string, port: number): GpPresetTopologyFingerprint | null {
  215:   if (typeof window === 'undefined') return null
  216:   try {
  217:     const raw = localStorage.getItem(GP_OSC_LOCKED_TOPOLOGY_KEY)
  218:     const entry = raw ? (JSON.parse(raw) as Record<string, unknown>)?.[`${host}:${port}`] : undefined
  219:     return sanitizeGpTopologyFingerprint(entry)
  220:   } catch {
  221:     return null
  222:   }
  223: }
  224: 
  225: export function saveLockedGpTopologyBaseline(
  226:   host: string,
  227:   port: number,
  228:   baseline: GpPresetTopologyFingerprint | null
  229: ): void {
  230:   if (typeof window === 'undefined') return
  231:   try {
  232:     const raw = localStorage.getItem(GP_OSC_LOCKED_TOPOLOGY_KEY)
  233:     const all = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
  234:     if (baseline) all[`${host}:${port}`] = baseline
  235:     else delete all[`${host}:${port}`]
  236:     safeLocalStorageSet(GP_OSC_LOCKED_TOPOLOGY_KEY, JSON.stringify(all))
  237:   } catch { /* ignore */ }
  238: }
  239: 
  240: export type AppTheme = 'dark' | 'oled' | 'oxblood' | 'tweed'
  241: 
  242: export function getTheme(): AppTheme {
  243:   if (typeof window === 'undefined') return 'dark'
  244:   const val = localStorage.getItem(THEME_KEY)
  245:   if (val === 'oled' || val === 'oxblood' || val === 'tweed' || val === 'dark') return val
  246:   return 'dark'
  247: }
  248: 
  249: export function setTheme(theme: AppTheme): void {
  250:   if (typeof window === 'undefined') return
  251:   safeLocalStorageSet(THEME_KEY, theme)
  252:   document.documentElement.setAttribute('data-theme', theme)
  253: }
  254: 
  255: export function loadLibrary(): LibraryPresetItem[] {
  256:   if (typeof window === 'undefined') return []
  257:   try {
  258:     const raw = localStorage.getItem(LIBRARY_KEY)
  259:     if (!raw) return []
  260:     const parsed = JSON.parse(raw)
  261:     if (!Array.isArray(parsed)) return []
  262:     return (parsed as LibraryPresetItem[]).map((item) =>
  263:       item?.hsp ? { ...item, hsp: rehydrateHspDocument(item.hsp) } : item
  264:     )
  265:   } catch {
  266:     return []
  267:   }
  268: }
  269: 
  270: export function saveToLibrary(hsp: HspPresetResult): LibraryPresetItem {
  271:   const item: LibraryPresetItem = {
  272:     id: uuidv4(),
  273:     presetName: hsp.summary.name || hsp.filename.replace(/\.hsp$/i, ''),
  274:     filename: hsp.filename,
  275:     timestamp: Date.now(),
  276:     hsp,
  277:   }
  278:   let next = [item, ...loadLibrary()].slice(0, MAX_LIBRARY)
  279:   if (!safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  280:     // Strip redundant HspDocument copies from older entries first, then trim oldest items
  281:     next = next.map((entry, idx) =>
  282:       idx === 0 ? entry : { ...entry, hsp: stripDocumentFromHsp(entry.hsp) }
  283:     )
  284:     while (next.length > 1 && !safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  285:       next = next.slice(0, -1)
  286:     }
  287:     if (next.length === 1) {
  288:       safeLocalStorageSet(
  289:         LIBRARY_KEY,
  290:         JSON.stringify([{ ...next[0], hsp: stripDocumentFromHsp(next[0].hsp) }])
  291:       )
  292:     }
  293:   }
  294:   return item
  295: }
  296: 
  297: export function deleteLibraryItem(id: string): void {
  298:   const next = loadLibrary().filter((i) => i.id !== id)
  299:   safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))
  300: }
  301: 
  302: export function clearLibrary(): void {
  303:   safeLocalStorageRemove(LIBRARY_KEY)
  304: }
  305: 
  306: export function loadConversations(): Conversation[] {
  307:   if (typeof window === 'undefined') return []
  308:   try {
  309:     const raw = localStorage.getItem(CONV_KEY)
  310:     if (!raw) return []
  311:     const parsed = JSON.parse(raw)
  312:     if (!Array.isArray(parsed)) return []
  313:     return (parsed as Conversation[]).map((conv) =>
  314:       conv?.lastHsp ? { ...conv, lastHsp: rehydrateHspDocument(conv.lastHsp) } : conv
  315:     )
  316:   } catch {
  317:     return []
  318:   }
  319: }
  320: 
  321: function compactConversationForStorage(conv: Conversation, keepLastDocument: boolean): Conversation {
  322:   return {
  323:     ...conv,
  324:     lastHsp: conv.lastHsp
  325:       ? keepLastDocument
  326:         ? conv.lastHsp
  327:         : stripDocumentFromHsp(conv.lastHsp)
  328:       : null,
  329:     messages: conv.messages.map((m) =>
  330:       m.hsp ? { ...m, hsp: stripDocumentFromHsp(m.hsp) } : m
  331:     ),
  332:   }
  333: }
  334: 
  335: function saveConversations(convs: Conversation[]): void {
  336:   let trimmed = convs.slice(0, MAX_CONVERSATIONS)
  337:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  338: 
  339:   // Pass 1: Deduplicate redundant HspDocument blobs inside message history (keep lastHsp.document on active/recent chats)
  340:   trimmed = trimmed.map((c, idx) => compactConversationForStorage(c, idx < 5))
  341:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  342: 
  343:   // Pass 2: Progressively prune oldest conversations until storage fits
  344:   while (trimmed.length > 1 && !safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) {
  345:     trimmed = trimmed.slice(0, -1)
  346:   }
  347:   if (trimmed.length === 1) {
  348:     safeLocalStorageSet(CONV_KEY, JSON.stringify([compactConversationForStorage(trimmed[0], false)]))
  349:   }
  350: }
  351: 
  352: export function upsertConversation(conv: Conversation): void {
  353:   const all = loadConversations()
  354:   const idx = all.findIndex((c) => c.id === conv.id)
  355:   if (idx >= 0) all[idx] = conv
  356:   else all.unshift(conv)
  357:   all.sort((a, b) => b.updatedAt - a.updatedAt)
  358:   saveConversations(all)
  359: }
  360: 
  361: export function deleteConversation(id: string): void {
  362:   saveConversations(loadConversations().filter((c) => c.id !== id))
  363: }
  364: 
  365: export function clearAllConversations(): void {
  366:   safeLocalStorageRemove(CONV_KEY)
  367: }
  368: 
  369: export function autoTitle(messages: ChatMessage[]): string {
  370:   const first = messages.find((m) => m.role === 'user')?.content ?? 'New preset'
  371:   return first.length > 42 ? first.slice(0, 42).trimEnd() + '…' : first
  372: }
  373: 
  374: export function relativeTime(ts: number): string {
  375:   const diff = Date.now() - ts
  376:   if (diff < 60_000) return 'just now'
  377:   if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  378:   if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  379:   if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`
  380:   return new Date(ts).toLocaleDateString()
  381: }
```

### `lib/api.ts` (7145 bytes)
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
   12: import { type HspPresetInfoMetadata } from './types'
   13: 
   14: 
   15: // [hx-tier2-stage1-api]
   16: export interface ChatFallbackEvent {
   17:   fromProvider: string
   18:   fromModel: string
   19:   toProvider: string
   20:   toModel: string
   21:   reason: string
   22:   statusCode?: number
   23: }
   24: 
   25: export interface ChatResponse {
   26:   message: string
   27:   hsp?: HspPresetResult
   28:   sources?: { title: string; url: string }[]
   29:   activeProvider?: AiProvider
   30:   activeModel?: string
   31:   fallbackUsed?: boolean
   32:   fallbackEvents?: ChatFallbackEvent[]
   33: }
   34: 
   35: const BASE = '/api'
   36: 
   37: export async function sendChat(
   38:   messages: Message[],
   39:   signal?: AbortSignal,
   40:   currentPresetSummary?: DecodedPresetSummary | null,
   41:   currentPresetDocument?: HspDocument | null,
   42:   lockStructure?: boolean
   43: ): Promise<ChatResponse> {
   44:   const aiSettings = getAiSettings()
   45:   const res = await fetch(`${BASE}/chat`, {
   46:     method: 'POST',
   47:     signal,
   48:     headers: {
   49:       'Content-Type': 'application/json',
   50:     },
   51:     body: JSON.stringify({
   52:       messages,
   53:       ...(currentPresetSummary ? { currentPresetSummary } : {}),
   54:       ...(currentPresetDocument ? { currentPresetDocument } : {}),
   55:       ...(typeof lockStructure === 'boolean' ? { lockStructure } : {}),
   56:       targetVersion: aiSettings.targetVersion ?? '1.4.0',
   57:       aiConfig: {
   58:         provider: aiSettings.provider,
   59:         model: aiSettings.model,
   60:         apiKey: aiSettings.apiKey,
   61:         tavilyApiKey: aiSettings.tavilyApiKey ?? '',
   62:         localBaseUrl: aiSettings.localBaseUrl ?? 'http://127.0.0.1:1234/v1',
   63:         webSearchMode: aiSettings.webSearchMode ?? 'auto',
   64:         searxngUrl: aiSettings.searxngUrl ?? 'http://127.0.0.1:8080',
   65:       },
   66:     }),
   67:   })
   68: 
   69:   if (!res.ok) {
   70:     let message = `Server error ${res.status}`
   71:     try {
   72:       const body = await res.json()
   73:       if (body?.error && typeof body.error === 'string') message = body.error
   74:     } catch {
   75:       /* ignore parse errors */
   76:     }
   77:     throw new Error(message)
   78:   }
   79: 
   80:   const data = await res.json()
   81:   return {
   82:     message: data.message ?? '',
   83:     hsp: data.hsp,
   84:     sources: data.sources,
   85:     ...(data.activeProvider ? { activeProvider: data.activeProvider } : {}),
   86:     ...(typeof data.activeModel === 'string' ? { activeModel: data.activeModel } : {}),
   87:     ...(data.fallbackUsed === true ? { fallbackUsed: true } : {}),
   88:     ...(Array.isArray(data.fallbackEvents) ? { fallbackEvents: data.fallbackEvents } : {}),
   89:   }
   90: }
   91: 
   92: export async function decodeHspFile(
   93:   file: File
   94: ): Promise<{
   95:   summary: DecodedPresetSummary
   96:   document: HspDocument
   97:   hspString: string
   98:   filename: string
   99:   sonicLint?: SonicLintReport
  100:   // [hx-bugfix-audit-v5-7s]
  101:   presetInfo?: HspPresetInfoMetadata
  102: }> {
  103:   const formData = new FormData()
  104:   formData.append('file', file)
  105:   const res = await fetch(`${BASE}/decode`, {
  106:     method: 'POST',
  107:     body: formData,
  108:   })
  109:   let data: Record<string, any> | null = null
  110:   try {
  111:     data = await res.json()
  112:   } catch {
  113:     data = null
  114:   }
  115:   if (!res.ok || !data) {
  116:     throw new Error(
  117:       (typeof data?.error === 'string' && data.error) ||
  118:         `Failed to decode .hsp file (HTTP ${res.status})`
  119:     )
  120:   }
  121:   const hspString = await file.text()
  122:   return {
  123:     summary: data.summary,
  124:     document: data.document,
  125:     hspString,
  126:     filename: file.name.endsWith('.hsp') ? file.name : `${file.name}.hsp`,
  127:     ...(data.sonicLint ? { sonicLint: data.sonicLint as SonicLintReport } : {}),
  128:     ...(data.presetInfo ? { presetInfo: data.presetInfo as HspPresetInfoMetadata } : {}),
  129:   }
  130: }
  131: 
  132: export function downloadHspFile(filename: string, hspString: string): void {
  133:   const baseCleaned = filename
  134:     .trim()
  135:     .replace(/\.hsp$/i, '')
  136:     .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
  137:     .replace(/\s+/g, ' ')
  138:     .slice(0, 80)
  139:   const safeName = `${baseCleaned || 'Helix_Stadium_Preset'}.hsp`
  140:   const blob = new Blob([hspString], { type: 'application/octet-stream' })
  141:   const url = URL.createObjectURL(blob)
  142:   const a = document.createElement('a')
  143:   a.href = url
  144:   a.download = safeName
  145:   document.body.appendChild(a)
  146:   a.click()
  147:   document.body.removeChild(a)
  148:   URL.revokeObjectURL(url)
  149: }
  150: 
  151: export async function pushPresetToGigPerformer(payload: GpOscSyncRequest): Promise<GpOscSyncResponse> {
  152:   const res = await fetch(`${BASE}/gp-sync`, {
  153:     method: 'POST',
  154:     headers: { 'Content-Type': 'application/json' },
  155:     body: JSON.stringify(payload),
  156:   })
  157:   let data: GpOscSyncResponse | null = null
  158:   try { data = (await res.json()) as GpOscSyncResponse } catch { data = null }
  159:   if (!res.ok || !data) {
  160:     throw new Error((data && typeof data.error === 'string' && data.error) || `Gig Performer OSC sync failed (HTTP ${res.status})`)
  161:   }
  162:   return data
  163: }
  164: 
  165: // [hx-gp-osc-verify-v5-8a-s2]
  166: export async function pingGigPerformerWidget(
  167:   host: string,
  168:   port: number,
  169:   oscHandle: string,
  170:   testValue = 0.75,
  171:   opts?: { replyPort?: number; verifyDelivery?: boolean }
  172: ): Promise<GpOscSyncResponse> {
  173:   return pushPresetToGigPerformer({
  174:     host,
  175:     port,
  176:     ...(typeof opts?.replyPort === 'number' ? { replyPort: opts.replyPort } : {}),
  177:     verifyDelivery: opts?.verifyDelivery !== false,
  178:     bindings: [],
  179:     testHandle: oscHandle,
  180:     testValue,
  181:   })
  182: }
  183: 
  184: export async function comparePresetWithGigPerformer(
  185:   payload: Omit<GpOscSyncRequest, 'compareOnly' | 'dryRun' | 'mode'>
  186: ): Promise<GpOscSyncResponse> {
  187:   return pushPresetToGigPerformer({
  188:     ...payload,
  189:     mode: 'full',
  190:     compareOnly: true,
  191:     verifyDelivery: true,
  192:     dryRun: false,
  193:   })
  194: }
  195: 
  196: // [hx-gp-osc-v5-5b]
  197: export interface GpRackspaceExportResponse extends GpRackspaceExportMeta {
  198:   zipBase64: string
  199: }
  200: 
  201: export async function exportGigPerformerRackspace(
  202:   payload: GpRackspaceExportRequest
  203: ): Promise<GpRackspaceExportResponse> {
  204:   const res = await fetch(`${BASE}/gp-export-rackspace`, {
  205:     method: 'POST',
  206:     headers: { 'Content-Type': 'application/json' },
  207:     body: JSON.stringify(payload),
  208:   })
  209:   let data: (GpRackspaceExportResponse & { error?: string }) | null = null
  210:   try {
  211:     data = (await res.json()) as GpRackspaceExportResponse & { error?: string }
  212:   } catch {
  213:     data = null
  214:   }
  215:   if (!res.ok || !data || !data.ok) {
  216:     throw new Error(
  217:       (data && typeof data.error === 'string' && data.error) ||
  218:         `Failed to export Gig Performer rackspace (HTTP ${res.status})`
  219:     )
  220:   }
  221:   return data
  222: }
  223: 
  224: export function downloadBase64ZipFile(filename: string, zipBase64: string): void {
  225:   const binary = atob(zipBase64)
  226:   const bytes = new Uint8Array(binary.length)
  227:   for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  228:   const blob = new Blob([bytes], { type: 'application/zip' })
  229:   const url = URL.createObjectURL(blob)
  230:   const a = document.createElement('a')
  231:   a.href = url
  232:   a.download = filename
  233:   document.body.appendChild(a)
  234:   a.click()
  235:   document.body.removeChild(a)
  236:   URL.revokeObjectURL(url)
  237: }
```

### `lib/server/debug-logger.ts` (11052 bytes)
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
  282: // [hx-gp-osc-verify-v5-8a-s1]
  283: export interface GpSyncDebugLogPayload {
  284:   host: string
  285:   port: number
  286:   replyPort?: number
  287:   dryRun: boolean
  288:   compareOnly?: boolean
  289:   verifyDelivery?: boolean
  290:   mode: 'diff' | 'full' | 'ping' | 'compare'
  291:   presetName?: string | null
  292:   batchSize: number
  293:   batchDelayMs: number
  294:   totalBindings: number
  295:   sentCount: number
  296:   unchangedCount: number
  297:   skippedCount: number
  298:   skippedBindings?: Array<Record<string, unknown>>
  299:   // [hx-gp-osc-lock-parity-v5-8c-s1]
  300:   lockStructure?: boolean
  301:   topologyFingerprint?: Record<string, unknown> | null
  302:   topologyComparison?: Record<string, unknown> | null
  303:   verification?: Record<string, unknown> | null
  304:   durationMs: number
  305:   ok: boolean
  306:   warnings?: string[]
  307:   error?: string
  308:   packets: Array<{ address: string; argType: 'f' | 'i'; value: number; rawValue: number | boolean | string; source: string }>
  309: }
  310: 
  311: export function writeGpSyncDebugLog(
  312:   payload: GpSyncDebugLogPayload,
  313:   opts?: { gpSyncDir?: string }
  314: ): { syncId: string; runFile: string; latestFile: string } | null {
  315:   if (!isDebugLoggingEnabled()) return null
  316:   try {
  317:     const now = new Date()
  318:     const syncId = `${formatCompactTimestamp(now)}_${Math.random().toString(36).slice(2, 8)}`
  319:     const gpSyncDir = opts?.gpSyncDir ?? path.join(process.cwd(), 'logs', 'gp-sync')
  320:     const runsDir = path.join(gpSyncDir, 'runs')
  321:     fs.mkdirSync(runsDir, { recursive: true })
  322:     const serialized = JSON.stringify({ version: readReleaseVersion(), syncId, timestamp: now.toISOString(), ...(redactSecrets(payload) as Record<string, unknown>) }, null, 2) + '\n'
  323:     const runFile = path.join(runsDir, `gp_sync_${syncId}.json`)
  324:     const latestFile = path.join(gpSyncDir, 'gp_sync_latest.json')
  325:     fs.writeFileSync(runFile, serialized, 'utf8')
  326:     fs.writeFileSync(latestFile, serialized, 'utf8')
  327:     return { syncId, runFile, latestFile }
  328:   } catch {
  329:     return null
  330:   }
  331: }
```

### `app/components/SettingsModal.tsx` (16674 bytes)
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
   75:     initialSettings.targetVersion || '1.4.0'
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

### `lib/server/ai-tools.ts` Slices (total 14088 lines)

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
   87:   buildPresetInfoMetadata,
   88:   computePresetFocusCursor,
   89:   type HspPresetInfoMetadata,
   90: } from './hsp-encoder'
   91: import { DecodedPresetSummary, decodeHspString } from './hsp-decoder'
   92: import { searchRigTone as rawSearchRigTone } from './tavily'
   93: import {
   94:   appendAcousticResearchContext,
   95:   buildAcousticSimSystemPromptDirective,
   96:   detectAcousticGuitarIntent,
   97:   enforceAcousticSimOnPresetDocument,
   98:   enforceAcousticSimOnSpec,
   99:   getActiveAcousticAuditContext,
  100:   setActiveAcousticAuditContext,
  101:   runWithAcousticAuditContext,
  102: } from './acoustic-sim-guard'
  103: // [hx-decompose-v5-7q-s1]
  104: import {
  105:   TONE_LOOKUP_EXCLUDED_TOOL_NAMES,
```

`[lib/server/ai-tools.ts lines 830..910]`
```ts
  830:       const mentionsFbControl =
  831:         /(?:always[-\s]*on|dry\s*kill|momentary|footswitch|on[-\s]*demand|silence\s*thresh|toggle\s+it|off\s+by\s+default)/i.test(
  832:           lowerMsg
  833:         ) &&
  834:         /feedbacker|e[-\s]*bow/i.test(lowerMsg) &&
  835:         (!hasAlwaysOnDryKill || /dry[-\s]*kill/i.test(lowerMsg))
  836:       return !mentionsFbControl
  837:     }
  838:     return true
  839:   })
  840:   if (missingNotes.length === 0) return message
  841:   const section = `\n\n### Performance & Triggering Notes\n${missingNotes.map((n) => `- ${n}`).join('\n')}`
  842:   return `${message.trimEnd()}${section}`
  843: }
  844: 
  845: export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).
  846: 
  847: Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.
  848: 
  849: ## Platform Rules (Helix Stadium Native v1.4)
  850: - **Hardware Compatibility & DSP**: Helix Stadium Native supports **Hardware Compatibility: Off** (lifts hardware DSP percentage limits on host CPU) and **Hardware Compatibility: On** (balances DSP across Path 1 and Path 2—placing pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
  851: - **Exact 2-Path Coordinate Mapping (NEVER invent a 3rd "Flow 2")**: Helix Stadium Native has **ONLY 2 main signal paths**, each with an upper (A) and lower parallel (B) stereo 2-channel branch (up to **12** processing/Split/Merge slots at \`position: 1..12\` per sub-path; **24** blocks in a single Path 1A->1B serial chain; up to **48** total blocks in a 1A->1B->2A->2B super-serial chain):
  852:   - **Path 1A** = \`flowIndex: 0, path: 0\` (block prefix \`0:bXX\`)
  853:   - **Path 1B** = \`flowIndex: 0, path: 1\` (block prefix \`0:bXX\`)
  854:   - **Path 2A** = \`flowIndex: 1, path: 0\` (block prefix \`1:bXX\`)
  855:   - **Path 2B** = \`flowIndex: 1, path: 1\` (block prefix \`1:bXX\`)
  856:   - When describing presets to the user, ALWAYS use official UI names (**Path 1A, Path 1B, Path 2A, Path 2B**) paired with exact JSON keys (\`0:bXX\` / \`1:bXX\`), and NEVER refer to \`flow[1]\` as a third flow.
  857: - **Strict Parameter & Routing Ground Truth**: NEVER invent, guess, or estimate parameter names or numbers (e.g. Amp Gain/EQ, Cab Mic/Distance, Tremolo Speed/Depth, Reverb Decay/RoomSize) that are not explicitly present in \`[Active Helix Stadium Native Preset Context]\`. Report ONLY the exact values printed in the context. Likewise, ONLY report a Path 1B or Path 2B Input block if an explicit \`(input,Path 1B@0)\` or \`(input,Path 2B@0)\` entry appears in \`blocks\`—otherwise Path B branches directly from its \`Split\` block with no input node of its own.
  858: - **DAW Host Insert Mode**: In Cubase, Pro Tools, and Logic Pro, inserting Stadium Native as **Mono>Mono** sums final output to mono regardless of stereo blocks; use **Mono>Stereo** or a stereo track to preserve stereo imaging.
  859: - **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.
  860: 
  861: ## Required Workflow
  862: 1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
  863: 2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
  864:    - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
  865:    - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
  866:    - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
  867: 3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
  868: 4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.
  869: 
  870: ## Signal-Chain Best Practices (Official v1.4 Mono/Stereo Rules)
  871: - **Mono-Only Blocks (Collapse Preceding Stereo to Mono)**: All **Amp**, **Preamp**, **Poly** (e.g. \`L6SPB_PolyWham\`, \`VIC_DelayPolySustain\`), **Clone**, and any \`*Mono\` effect blocks are mono-only and collapse any preceding stereo signal on the same Path to mono. Keep pre-amp FX strictly \`*Mono\` (Wah / Pitch / Compressor / Overdrive / Fuzz) before an Amp/Preamp/Clone.
  872: - **Legacy Subcategory Mono/Stereo Behavior**: Legacy Distortion, Dynamics, and Pitch/Synth models are **mono**; Legacy Modulation & Delay models **vary** (mono, stereo, or mono-in/stereo-out, and adjusting \`Mix\` can narrow the incoming stereo image); Legacy Filter and Reverb models are **stereo**.
  873: - **Whammy Pitch Rules (\`L6SPB_PolyWham\` \`-36..+24\`, \`HD2_PitchPitchWhamMono\`/\`Stereo\` \`-24..+24\`, whole integers only, \`0\`=original pitch)**:
  874:   - **Standard Detune / Directional Sweep (Default)**: ONE endpoint (\`Heel\`/\`HeelShift\` or \`Toe\`/\`ToeShift\`) MUST ALWAYS be \`0\` (original pitch) and the other set to the integer shift (\`-1\`=Eb, \`-2\`=D Std, \`+12\`=+1 oct UP, \`+24\`=+2 oct UP — e.g. Tom Morello's "Like a Stone" solo sweeps **+24 UP**, never -24). Park \`Pedal\`/\`Position\` on the active shifted endpoint (\`1\` for Toe shift, \`0\` for Heel shift) with \`Mix: 1.0\`.
  875:   - **Symmetric Floating Whammy Bar (Manual Opt-In Only)**: ONLY when the user explicitly requests an equally distributed / symmetric / floating whammy-bar setup centered at original pitch (e.g. \`-12\` to \`+12\` or \`-6\` to \`+6\`), set equal opposite integers (\`Heel: -N\`, \`Toe: +N\`) and \`Pedal\`/\`Position: 0.5\` (50% center = original pitch).
  876: - **Amp, Preamp & Agoura™ Deep-Feel Rules (v1.5, always mono)**:
  877:   - **Agoura vs. Legacy HX Amps & Hardware Limit**: Prefer \`Agoura_Amp*\` models for highest sonic detail and responsiveness; \`Legacy\` HX amps (\`HD2_Amp*\`) use considerably less DSP when DSP conservation or classic HX voicing is requested. Under **Hardware Compatibility: On**, keep at most **2 Amp/Preamp/Clone blocks per path** and **4 max per preset** (Hardware Compatibility: Off lifts this cap for Native-only presets). **Proxy™ Clones** support Amp, Amp+Cab, Preamp, and Distortion Clones.
  878:   - **Multi-Channel Agoura Switching (\`Channel\`)**: Many Agoura amps include 2+ amp channels baked into a single block—select \`Channel\` directly rather than stacking duplicate amps when switching voicings.
  879:   - **\`Master\` vs. \`Level\` / \`ChVol\` & Preamp Volume**: \`Master\` is highly interactive with all other amp controls and drives power-tube saturation/feel; \`Level\` (or \`ChVol\`) adjusts overall output volume cleanly with minimum coloration—use \`Level\` to balance loudness between presets. Preamp models (\`HD2_Preamp*\`) vary widely in output volume by circuit; adjust \`Drive\`/\`Volume\` accordingly.
  880:   - **Agoura & Tube Power-Amp Deep-Feel Controls**:
  881:     - **\`Hype\`** (Agoura-only): \`0.0\` = 100% authentic original amp accuracy; raising \`Hype\` (\`0.15–0.35\`) tightens lows, smooths highs, and feels fuller/more forgiving at the expense of vintage accuracy. Avoid \`Hype > 0.75\` unless the user explicitly asks for heavy/max Hype.
  882:     - **\`Sag\`**: Power-supply droop/compression under hard pick attack—set **lower** (\`0.15–0.35\`) for tight modern metal responsiveness and **higher** (\`0.55–0.75\`) for spongy vintage touch dynamics and sustain.
  883:     - **\`Bias\` & \`BiasX\` (\`Bias X\`)**: \`Bias\` shifts power-tube tonality/distortion character; \`BiasX\` (Bias Excursion, highly reactive with \`Drive\` and \`Master\`) sets low (\`0.20–0.35\`) for tighter feel and high (\`0.55–0.75\`) for more power-tube compression.
  884:     - **\`ZPrePost\` (\`Z PrePost\`)**: Places speaker-impedance negative feedback—**higher** values apply impedance interaction at the power-amp output (**Post**), **lower** values feed more interaction back to the power-amp input (**Pre**).
  885:     - **\`Hum\` & \`Ripple\`**: Inject subtle 60 Hz preamp heater hum and 120 Hz rectified AC power-supply ripple for vintage distorted tube realism; keep low (\`<= 0.15\`) on clean, ambient, and tight modern high-gain presets unless vintage grit is requested.
  886: - **Cab Routing, Cab IRs & Haas / Air-Delay Rules**:
  887:   - **Single Cab (1 slot used) & Universal Cut Rules**: Sums incoming signal to **mono input -> panned stereo output**. Keep \`Pan: 0.5\` (center) for standard single-cab chains, use \`Distance\` from \`1.00"\` to \`12.00"\` in \`0.25"\` (\`1/4"\`) increments, \`Angle\` at \`0\` (\`0°\` on-axis) or \`45\` (\`45°\` off-axis), \`LowCut\` (\`80–100 Hz\` electric guitar / \`30–45 Hz\` bass to clear rumble), \`HighCut\` (\`7500–8500 Hz\` on high-gain guitar to eliminate digital fizz / \`8500–10500 Hz\` on cleans), and \`Delay: 0\` (\`0.0 ms\` default, or \`"Auto"\` for air-path delay); place \`*Stereo\` FX **after** a Single Cab.
  888:   - **Dual Cab Complementary Mics & Mono-Safe Haas (\`dualCabSlot\` / \`slotIndex: 0 | 1\`)**: A Cab block holds any two of Guitar Cab, Bass Cab, or Cab IR (\`HX2_ImpulseResponseWithPan\`) and runs **stereo input -> stereo output**. Pan \`slot[0]\` Left (\`0.0\`–\`0.25\`) and \`slot[1]\` Right (\`0.75\`–\`1.0\`), and on same-cab Dual Cabs ALWAYS pair **complementary mics** (Guitar: Dynamic \`57/421/906\` + Ribbon \`121/160/4038\` or Condenser \`414/47/67\`, with varied \`Distance\`/\`Angle\`; Bass: Dynamic \`421/52/112/D6\` + \`4038 Ribbon\` or \`47 Cond FET\`—Bass Cabs have no 121 Ribbon). Keep \`slot[0]\` \`Delay: 0\`; only add \`8–22 ms\` (\`0.008–0.022 s\`) Haas delay on \`slot[1]\` for **stereo** playback (keep \`Delay: 0\` when targeting mono PA/FOH/single-speaker rigs to prevent comb filtering). **\`NO CAB\` (\`HD2_CabMicIr_NoCab\`) is valid ONLY on the right slot (\`slotIndex: 1\`)**.
  889:   - **Cab IRs, \`Mix: 1.0\`, Phase Polarity & Amp/Cab Links**: Cab IRs load \`.wav\` files (2048-sample, 48 kHz, 32-bit float mono; \`.hir\` unsupported). Leave Cab IR \`Mix: 1.0\` (100% wet) for electric guitar/bass cabinets—only blend \`Mix < 1.0\` for acoustic body-resonance IRs. Flip IR \`Polarity: true\` (\`Inverted\`) whenever blending a Cab + 3rd-party Cab IR (or two different vendor IRs) sounds thin. \`Amp>Cab Link\` recalls a matched left-slot cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and \`Cab>Cab Link\` mirrors left-slot cab changes to the right slot.
  890: - **Stereo FX Placement, Pre-Amp Modulation & Multi-Position EQ**:
  891:   - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Cab (or between a mono Amp and a L/R-panned Dual Cab).
  892:   - **Pre-Amp Modulation & Multi-Stage EQ (\`v1.4\` Manual Rules)**: Vintage swirl modulations (Phaser, Uni-Vibe, Flanger, Tremolo) also work musically **before** the Amp when kept strictly \`*Mono\`, and **multiple EQ blocks** may be placed at different stages (e.g. a \`*Mono\` EQ pre-amp to tighten lows/mid-push into overdrive plus a \`*Stereo\` Parametric/Graphic EQ post-cab for final mix sculpting).
  893:   - **Conditional Input Gate, Input \`Trim: 0.0 dB\` Accuracy, Default Wah Bypass & Unity Cab Pairing**: Keep \`Trim: 0\` dB on \`C63_InputHost\` unless explicitly adjusting hot/weak DAW input—per official v1.5 docs, non-zero \`Trim\` boosts/attenuates into the first block and alters modeling response. Enable \`inputParams\` (\`{ noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 }\`) on \`C63_InputHost\` **ONLY** for high-gain / boosted rock-metal rigs—keep \`noiseGate: false\` on clean, vintage crunch, EBow, natural feedback, and ambient swell presets so sustain tails are never chopped. Keep Wah blocks bypassed (\`enabled: false\`) by default unless the user explicitly asks for an active, cocked, or fixed wah tone. Always pair an \`Amp\` with a matching \`Cab\` (\`HD2_CabMicIr_*WithPan\` at \`Level: 0\` dB, \`LowCut: 80–100\` Hz guitar / \`30–45\` Hz bass; Single Cab strictly \`Pan: 0.5, Delay: 0\`) unless amp-only / external IR is requested.
  894:   - **Acoustic Guitar / \`Acoustic Sim\` Presets**: For electric-to-acoustic or direct acoustic tones, use \`L6SPB_AcousGtrSimStereo\` (or \`L6SPB_AcousGtrSimMono\`; \`Mode\`: \`0\`=Standard, \`1\`=Jumbo, \`2\`=Enhanced, \`3\`=Piezo) directly **without** a guitar amp or guitar cab—pair with \`HX2_CompressorLAStudioCompMono\`/\`Stereo\`, \`HX2_EQParametricStereo\`, subtle stereo chorus, and \`VIC_DynPlateStereo\`. Never confuse \`HD2_AmpWoodyBlue\` (an Acoustic 360 bass amp) with an acoustic guitar amp.
  895:   - **Full Amp Heads vs. \`HD2_Preamp*\`, Guitar vs. Bass Matching, & Synth/IR Blocks**:
  896:     - Always choose full \`Agoura_Amp*\` or \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` blocks unless the user explicitly asks for a preamp-only / external power-amp / FX-return chain (or \`HD2_PreampVintagePre\` Studio Tube Pre for mic/DI warmth).
  897:     - Match instrument roles strictly: pair dedicated bass heads (\`Agua\`, \`Ampeg\`, \`SVT\`, \`SVBeast\`, \`TucknGo\`, \`CaliBass\`, \`Cali400\`, \`GCougar\`, \`DelSol\`, \`MandarinPlus200\`, \`WoodyBlue\`) with bass cabs (\`8x10SVTAV\`, \`4x10AmpegPro\`, \`4x10Garden\`, \`6x10CaliPower\`, \`1x15AmpegB15\`, \`1x12Epicenter\`, \`2x15Brute\`, keeping \`LowCut <= 45 Hz\`), and never put bass heads/cabs on electric guitar rigs unless explicitly named.
  898:     - Never use \`HD2_Synth3NoteGenerator*\` or \`HD2_Synth4OSCGenerator*\` for guitar synth pads/swells—they are continuous free-running drone oscillators! Use guitar-tracked \`HD2_SynthSubtractiveStereo\`, \`HD2_FM4SynthString\`, or \`HX2_CompressorAutoSwell*\` + \`VIC_DelayPolySustain\` / shimmer reverb instead.
  899:     - Always prefer built-in \`HD2_CabMicIr_*WithPan\` cabs over \`HX2_ImpulseResponseWithPan\` (which requires the user to load an external \`.wav\` IR file in the plugin) unless an external IR loader block was explicitly requested.
  900:   - **Stage 4 Tone-Engineering Enforcements (4CM/Looper, High-Gain Boosts, >12-Block Bridging, & Feedback/Phase Safety)**:
  901:     - **DAW Plugin Boundary (No 4CM / Send-Return / Looper Blocks)**: Helix Stadium Native has no physical 1/4" FX Loop jacks or verified Looper blocks in \`.hsp\` generation—never emit \`HD2_FXLoop*\`, \`Send\`, \`Return\`, or \`Looper\` blocks; advise routing external hardware inserts or loopers on the DAW host track.
  902:     - **High-Gain Boost Staging & Input Gate**: When boosting a high-gain amp (\`EVPanama\`, \`Revv\`, \`GermanUbersonic\`, \`CaliRectifire\`, \`DasBenzin\`, \`OmegaGrano\`, \`PlacaterDirty\`, \`SoloLeadOD\`) with an overdrive (\`Scream808\`, \`Minotaur\`, \`HorizonDrive\`, \`Pillars\`, \`StuporOD\`), dial the pedal as a clean tightener (\`Gain\`/\`Drive: 0.05–0.25\`, \`Level: 0.70–0.85\`), keep amp \`Drive\` tight (\`0.55–0.78\`), and enable \`inputParams: { noiseGate: true, threshold: -48, decay: 0.1 }\`.
  903:     - **Chain Gain-Staging, 4-Class \`Master\` vs. \`ChVol\`/\`Level\`, GSG100 & v1.3/v1.4 Agoura Amp Nuances**: Keep \`Master\` controlled (\`0.35–0.55\`) on preamp-driven modern high-gain heads AND on \`HD2_AmpGSG100\` (whose 100W power stage turns harsh when cranked), while vintage non-master & boutique crunch amps (Plexi, \`Brit SL100\`, \`Matchstick 30\`, \`Prosecutor\`, Tweed, AC30) may run higher \`Master\` (\`0.65–0.85\`) for authentic power-tube saturation; use \`ChVol\`/\`Level\` for clean loudness matching.
  904:       - **\`Brit SL100\` (v1.4)**: Combines 4 Superlead eras (\`Era\`: \`'67\`, \`'68\`, \`'70\`, \`'71\`) × 3 channels (\`Normal\`, \`Bright\`, \`Jumped\`); later eras add preamp gain, tighter bass, and upper-mid crunch. \`BrightCap\` adds treble bleed on \`Brt Drive\` at lower gain (no effect on \`Normal\`); inactive \`Nrm/Brt Drive\` can subtly bleed into the active channel.
  905:       - **\`Omega Granophyre\` (v1.4)**: \`Jack\` (\`Low\`/\`High\`), \`Voice\` (lower vs. higher Mid focus), \`NFB\` (\`Open\` smoother/darker vs. \`Closed\` tighter/more aggressive), \`Depth\`, and inverse \`Volume\` vs. \`Master\` balance (low \`Volume\` + higher \`Master\` = big chunky lows; high \`Volume\` + lower \`Master\` = darker midrange grit).
  906:       - **\`Prosecutor\` (v1.4)**: Agoura evolution of the Line 6 Litigator (smooth, touch-sensitive boutique crunch/overdrive, not a metal amp).
  907:       - **\`Matchstick 30\` (v1.3)**: \`Ch 1\` (Bass/Treble), \`Ch 2\` (6-position \`Ch2 Tone\` thin-to-thick envelope), or \`Jumped\`, plus normalized \`High Cut\`.
  908:       - **\`Mandarin Rock 3\` (v1.3)**: \`Normal\` vs. \`Overdrive\` channels, \`OD Master\` (OD channel power saturation), and \`Attenuator\` (trims signal between phase inverter and power tubes).
  909:       - **\`HD2_AmpGSG100\` & Multi-Drive Stacking**: On GSG100, \`FETBoost\` (+7–9 dB), \`Drive\`, \`PAB\` (bypasses Bass/Mid/Treble), and \`ODSwitch\`/\`ODDrive\` cascade in series—avoid stacking hot pedals over all 4 stages and keep \`PAB: false\` when dialing Bass/Mid EQ. When stacking 2+ pre-amp drives, run the upstream pedal as a clean boost (\`Gain <= 0.25\`, \`Level >= 0.75\`) unless wall-of-fuzz/doom is requested, and keep cumulative post-amp/cab/EQ/output dB trims near \`0 dB\` unity.
  910:     - **12-Slot Grid Bridging, Safe Delay Feedback, & Parallel Phase**: Bridge chains exceeding 12 blocks across Path 1 -> Path 2 (\`P35_OutputPath2A\` -> \`C63_InputNone\`), keep delay \`Feedback <= 0.85\` (\`<= 0.48\` on \`Cosmos Echo\`, which self-oscillates around 50%) unless self-oscillation is requested, set \`Mix: 1.0\` on parallel Path B Delay/Reverb loops when Path A is dry, and never leave an empty raw-DI parallel Path B across an electric guitar Amp+Cab. On distorted rigs, place non-poly monophonic harmonizers (\`Twin Harmony\`, \`Simple Pitch\`, \`Dual Pitch\`) **after distortion (between Amp and Cab)** for clean tracking, and route any intentionally requested \`3 Note Generator\` / \`4 OSC Generator\` drone onto a **parallel Path B** branch (\`DryLevel: -60 dB\`).
```

`[lib/server/ai-tools.ts lines 6481..6561]`
```ts
 6481: }
 6482: 
 6483: /**
 6484:  * Official v1.4 manual rule: Adding an Amp pairs a matching Cab block by default unless the user
 6485:  * explicitly disables cab pairing ("no cab", "amp only", "external IR") or already placed a cab/IR.
 6486:  * Also filters Intro-restricted categories when the user states they run Helix Stadium Native Intro.
 6487:  */
 6488: /**
 6489:  * Stage 3A-3D Pre-Encode Enforcement:
 6490:  * - 3A: Promotes stripped `HD2_Preamp*` blocks to full `HD2_Amp*` heads unless preamp-only was requested.
 6491:  * - 3B: Enforces Guitar vs. Bass amp/cab role matching and preserves low-end bass cab LowCut (<= 45 Hz).
 6492:  * - 3C: Replaces unrequested free-running `3 Note Generator` / `4 OSC Generator` drone synths with guitar-tracked synths.
 6493:  * - 3D: Replaces unrequested empty `HX2_ImpulseResponseWithPan` IR blocks with built-in `HD2_CabMicIr_*WithPan` cabs
 6494:  *       (or emits a `.wav` IR reminder warning when an external IR loader was explicitly requested).
 6495:  */
 6496: export function enforceStage3BlockReadinessOnFlows(
 6497:   spec: HighLevelPresetSpec,
 6498:   userIntentText: string,
 6499:   targetVersion: string,
 6500:   warnings: string[]
 6501: ): void {
 6502:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6503: 
 6504:   const allowPreampOnly = userExplicitlyRequestsPreampBlock(userIntentText)
 6505:   const allowDroneOsc = userExplicitlyRequestsDroneGenerator(userIntentText)
 6506:   const allowIrBlock = userExplicitlyRequestsIrBlock(userIntentText)
 6507:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6508:   const userExplicitlySetHzCut = /\b(?:low\s*cut|high[-\s]*pass|hpf)\s*(?:at|to|:|=)?\s*\d+\s*hz\b/i.test(
 6509:     userIntentText
 6510:   )
 6511:   const userNamedGuitarCabOnBass = /\b(?:4x12|2x12|1x12\s*(?:us|blue|cali|open|fullerton|grammatico)|greenback|brit\s*v30|uber\s*v30)\b/i.test(
 6512:     userIntentText
 6513:   )
 6514:   const userNamedBassCabOnGuitar = /\b(?:8x10|1x15|6x10|4x10\s*(?:ampeg|garden)|svt|epifani|epicenter|calipower|2x15\s*brute)\b/i.test(
 6515:     userIntentText
 6516:   )
 6517: 
 6518:   for (const fl of spec.flows) {
 6519:     if (!fl || !Array.isArray(fl.blocks)) continue
 6520: 
 6521:     // Pass 1: 3A (Preamp -> Full Amp), 3C (Free-running Drone -> Guitar-tracked Synth), & Guitar WoodyBlue fix
 6522:     for (let i = 0; i < fl.blocks.length; i++) {
 6523:       const blk = fl.blocks[i]
 6524:       if (!blk || typeof blk.modelId !== 'string') continue
 6525: 
 6526:       if (!allowPreampOnly && isStrippedAmpPreampModel(blk.modelId)) {
 6527:         const fullAmpId = resolveFullAmpHeadForPreamp(blk.modelId, targetVersion)
 6528:         if (fullAmpId) {
 6529:           warnings.push(
 6530:             `Promoted stripped preamp "${blk.modelId}" to full amp head "${fullAmpId}" (specify "preamp block only" to omit power-amp modeling).`
 6531:           )
 6532:           blk.modelId = fullAmpId
 6533:           blk.type = 'amp'
 6534:         }
 6535:       }
 6536: 
 6537:       if (
 6538:         instrumentRole === 'guitar' &&
 6539:         /^HD2_(?:Amp|Preamp)WoodyBlue$/i.test(blk.modelId) &&
 6540:         !/\b(?:woody|acoustic\s*360)\b/i.test(userIntentText)
 6541:       ) {
 6542:         if (/\bacoustic\b/i.test(userIntentText)) {
 6543:           warnings.push(
 6544:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with direct "L6SPB_AcousGtrSimStereo" for acoustic guitar.`
 6545:           )
 6546:           blk.modelId = 'L6SPB_AcousGtrSimStereo'
 6547:           blk.type = 'fx'
 6548:           blk.params = { Mode: 1, Body: 0.55, Top: 0.65, Shimmer: 0.35 }
 6549:         } else {
 6550:           warnings.push(
 6551:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with clean guitar amp "Agoura_AmpUSDoubleBlack".`
 6552:           )
 6553:           blk.modelId = 'Agoura_AmpUSDoubleBlack'
 6554:           blk.type = 'amp'
 6555:           blk.params = {}
 6556:         }
 6557:       }
 6558: 
 6559:       if (!allowDroneOsc && isFreeRunningOscillatorModel(blk.modelId)) {
 6560:         const hasDownstreamAmp = fl.blocks
 6561:           .slice(i + 1)
```

`[lib/server/ai-tools.ts lines 6723..6803]`
```ts
 6723:           const matchedGtrCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
 6724:           warnings.push(
 6725:             `Replaced bass cab "${blk.modelId}" with matching guitar cab "${matchedGtrCab}" for guitar amp "${primaryFlowAmpId}".`
 6726:           )
 6727:           blk.modelId = matchedGtrCab
 6728:         }
 6729:         if (blk.dualCabSlot && isBassCabModel(blk.dualCabSlot.modelId)) {
 6730:           const secondGtrAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
 6731:           blk.dualCabSlot.modelId = resolveMatchingDefaultCabForAmp(secondGtrAmpId, targetVersion)
 6732:         }
 6733:       }
 6734:     }
 6735:   }
 6736: }
 6737: 
 6738: export function ensureMatchingCabForGeneratedFlows(
 6739:   spec: HighLevelPresetSpec,
 6740:   userIntentText: string,
 6741:   targetVersion: string,
 6742:   warnings: string[]
 6743: ): void {
 6744:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6745: 
 6746:   if (userMentionsIntroLicense(userIntentText)) {
 6747:     for (const fl of spec.flows) {
 6748:       if (!fl || !Array.isArray(fl.blocks)) continue
 6749:       const kept: typeof fl.blocks = []
 6750:       for (const blk of fl.blocks) {
 6751:         if (blk && typeof blk.modelId === 'string' && isModelRestrictedInIntroLicense(blk.modelId)) {
 6752:           warnings.push(
 6753:             `Omitted Intro-restricted model "${blk.modelId}" (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro).`
 6754:           )
 6755:           continue
 6756:         }
 6757:         kept.push(blk)
 6758:       }
 6759:       fl.blocks = kept
 6760:     }
 6761:   }
 6762: 
 6763:   if (userExplicitlyRequestsNoCab(userIntentText)) return
 6764: 
 6765:   const isCabOrIrBlock = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6766:     if (!b || typeof b.modelId !== 'string') return false
 6767:     if (b.type === 'cab' || b.type === 'ir') return true
 6768:     const m = getModel(b.modelId)
 6769:     if (m && (m.type === 'cab' || m.category === 'cab')) return true
 6770:     return /cabmicir|impulseresponse/i.test(b.modelId)
 6771:   }
 6772: 
 6773:   const isFullAmpHead = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6774:     if (!b || typeof b.modelId !== 'string') return false
 6775:     if (/preamp/i.test(b.modelId)) return false
 6776:     if (b.type === 'amp') return true
 6777:     const m = getModel(b.modelId)
 6778:     if (m && (m.type === 'amp' || m.category === 'amp')) return true
 6779:     return /^(?:Agoura|HD2)_Amp/i.test(b.modelId)
 6780:   }
 6781: 
 6782:   const presetAlreadyHasCab = spec.flows.some(
 6783:     (fl) => fl && Array.isArray(fl.blocks) && fl.blocks.some(isCabOrIrBlock)
 6784:   )
 6785:   if (presetAlreadyHasCab) return
 6786: 
 6787:   for (const fl of spec.flows) {
 6788:     if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length >= 12) continue
 6789:     const ampIndices: number[] = []
 6790:     fl.blocks.forEach((b, idx) => {
 6791:       if (isFullAmpHead(b)) ampIndices.push(idx)
 6792:     })
 6793:     if (ampIndices.length === 0) continue
 6794: 
 6795:     const joinIdx = fl.blocks.findIndex(
 6796:       (b) =>
 6797:         b &&
 6798:         (b.type === 'join' ||
 6799:           normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 6800:     )
 6801:     if (ampIndices.length >= 2 && joinIdx > ampIndices[0]) {
 6802:       const ampA = fl.blocks[ampIndices[0]]
 6803:       const ampB = fl.blocks[ampIndices[1]]
```

`[lib/server/ai-tools.ts lines 6874..6954]`
```ts
 6874: }
 6875: 
 6876: /**
 6877:  * Shared `generate_helix_preset` execution pipeline used by both live chat and offline replay
 6878:  * (`scripts/replay-chat-log.ts`) so replay runs the exact same Join Level/Pan, Delay SyncSelect2,
 6879:  * Whammy, Auto-Cab, and Intro-license guards as live generation.
 6880:  */
 6881: /**
 6882:  * Stage 4B & 4D Tone-Safety Pre-Encode Enforcement:
 6883:  * - 4B: Auto-engages `C63_InputHost` `noiseGate: true` (`threshold: -48 dB`) on modern high-gain rigs and
 6884:  *       stages pre-amp overdrive tighteners (`Gain: 0.15`, `Level >= 0.75`, amp `Drive <= 0.75`) when maxed out.
 6885:  * - 4D: Caps runaway delay `Feedback` (`> 0.88` -> `0.85`) unless self-oscillation is requested, removes or
 6886:  *       populates empty raw-DI parallel branches across electric guitar Amps, and enforces `Mix: 1.0` kill-dry
 6887:  *       on parallel Path B wet loops when Path A is a dry pass-through wire.
 6888:  */
 6889: export function enforceStage4ToneSafetyOnFlows(
 6890:   spec: HighLevelPresetSpec,
 6891:   userIntentText: string,
 6892:   targetVersion: string,
 6893:   warnings: string[]
 6894: ): void {
 6895:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6896: 
 6897:   const toNormKnob = (raw: unknown): number | undefined => {
 6898:     const n = typeof raw === 'number' ? raw : Number(raw)
 6899:     if (!Number.isFinite(n) || n < 0) return undefined
 6900:     if (n > 10 && n <= 100) return n / 100
 6901:     if (n > 1 && n <= 10) return n / 10
 6902:     return n
 6903:   }
 6904: 
 6905:   const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userIntentText)
 6906:   const userDisabledGate =
 6907:     /\b(?:no\s+(?:noise\s+)?gate|without\s+(?:a\s+)?(?:noise\s+)?gate|(?:noise\s+)?gate\s+(?:off|disabled|false))\b/i.test(
 6908:       userIntentText
 6909:     )
 6910:   const userExplicitPedalGain =
 6911:     /\b(?:scream(?:er)?|808|overdrive|ts[-\s]*[89]|boost|minotaur|horizon|pillars|plumes|sd[-\s]*1)\b[^.\n]{0,45}\b(?:gain|drive)\s*(?:at|to|:|=)\s*(?:0\.[4-9]|1(?:\.0)?\b|[4-9](?:\.\d)?\b|10\b|[4-9]\d%|100%)/i.test(
 6912:       userIntentText
 6913:     )
 6914:   const userExplicitMaxAmpDrive =
 6915:     /\b(?:amp|5150|panama|revv|rectif|diezel|benzin|ubersonic|omega|granophyre|vitriol|placater|slo|lead)\b[^.\n]{0,45}\b(?:gain|drive|pregain)\s*(?:at|to|:|=)\s*(?:0\.9\d*|1(?:\.0)?\b|9(?:\.\d)?\b|10\b|9\d%|100%)/i.test(
 6916:       userIntentText
 6917:     )
 6918:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6919:   const wantsRawDi = /\b(?:dry\s+di|raw\s+di|direct\s+di|clean\s+di|unprocessed\s+dry)\b/i.test(
 6920:     userIntentText
 6921:   )
 6922:   const wantsParallelClean =
 6923:     /\b(?:parallel\s+clean|clean\s+(?:and|&|\+|with|in\s+parallel)\s+(?:dirty|high[-\s]*gain|distort|crunch|overdrive)|blend\s+(?:a\s+)?clean)\b/i.test(
 6924:       userIntentText
 6925:     )
 6926:   const wantsPartialParallelMix =
 6927:     /\b(?:path\s*b|parallel)\b[^.\n]{0,40}\bmix\s*(?:at|to|:|=)?\s*(?:[1-8]?\d%|0\.[1-8])/i.test(
 6928:       userIntentText
 6929:     )
 6930: 
 6931:   const wantsEbowGen = userRequestsEbowFeedback(userIntentText)
 6932:   const wantsFbOnGen = userExplicitlyRequestsFeedbackerOn(userIntentText)
 6933:   const wantsPolyOnGen = userExplicitlyRequestsPolySustainOn(userIntentText)
 6934:   const wantsMaxFbGainGen =
 6935:     /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
 6936:       userIntentText
 6937:     )
 6938: 
 6939:   spec.flows.forEach((fl, flowIdx) => {
 6940:     if (!fl || !Array.isArray(fl.blocks)) return
 6941: 
 6942:     // Stage B Playbook Couplings on fresh generation:
 6943:     // - VIC_DelayPolySustain: bypassed (OFF) by default with Trails=true unless explicitly requested ON
 6944:     // - VIC_FeedbackSim: Always ON + DryCtrl=2 for EBow; OFF by default for on-demand feedback unless explicitly requested ON
 6945:     // - HD2_AmpGSG100: ODDrive/ODLevel auto-enables ODSwitch=true
 6946:     for (const blk of fl.blocks) {
 6947:       if (!blk || typeof blk.modelId !== 'string') continue
 6948:       if (blk.modelId === 'VIC_DelayPolySustain') {
 6949:         const pp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
 6950:         if (!wantsPolyOnGen) {
 6951:           if (blk.enabled !== false) {
 6952:             warnings.push(
 6953:               'Loaded VIC_DelayPolySustain bypassed (OFF) by default so you can strike a note/chord first and manually engage freeze (deactivating fades out via Trails=true).'
 6954:             )
```

`[lib/server/ai-tools.ts lines 9009..9089]`
```ts
 9009:       }
 9010:     }
 9011:   }
 9012: }
 9013: 
 9014: /**
 9015:  * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 9016:  * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 9017:  * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 9018:  * and W/D/W to the W/D/W compiler).
 9019:  */
 9020: /**
 9021:  * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 9022:  * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 9023:  */
 9024: export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
 9025:   if (Array.isArray(raw)) return raw
 9026:   if (typeof raw !== 'string') return undefined
 9027:   let s = raw.trim()
 9028:   const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
 9029:   if (fence) s = fence[1].trim()
 9030:   const start = s.indexOf('[')
 9031:   if (start < 0) return undefined
 9032: 
 9033:   const out: string[] = []
 9034:   const stack: Array<'[' | '{'> = []
 9035:   let inStr = false
 9036:   let esc = false
 9037: 
 9038:   for (let i = start; i < s.length; i++) {
 9039:     const ch = s[i]
 9040:     if (inStr) {
 9041:       out.push(ch)
 9042:       if (esc) {
 9043:         esc = false
 9044:       } else if (ch === '\\') {
 9045:         esc = true
 9046:       } else if (ch === '"') {
 9047:         inStr = false
 9048:       }
 9049:       continue
 9050:     }
 9051:     if (ch === '"') {
 9052:       inStr = true
 9053:       out.push(ch)
 9054:       continue
 9055:     }
 9056:     if (ch === '[' || ch === '{') {
 9057:       stack.push(ch)
 9058:       out.push(ch)
 9059:       continue
 9060:     }
 9061:     if (ch === ']' || ch === '}') {
 9062:       if (stack.length === 0) continue
 9063:       const top = stack[stack.length - 1]
 9064:       const expected = top === '[' ? ']' : '}'
 9065:       if (ch === expected) {
 9066:         // Heal premature top-level `], {` or `}}]}, {` mid-array so trailing bare blocks / sub-flows are never truncated
 9067:         if (ch === ']' && stack.length === 1) {
 9068:           const rest = s.slice(i + 1).replace(/^[\s\}]+/, '')
 9069:           if (rest.startsWith(',') && rest.slice(1).trimStart().charCodeAt(0) === 123) {
 9070:             continue
 9071:           }
 9072:         }
 9073:         stack.pop()
 9074:         out.push(ch)
 9075:         if (stack.length === 0) {
 9076:           try {
 9077:             const parsed = JSON.parse(out.join(''))
 9078:             if (Array.isArray(parsed)) return parsed
 9079:           } catch {
 9080:             return undefined
 9081:           }
 9082:           return undefined
 9083:         }
 9084:       } else {
 9085:         // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
 9086:         continue
 9087:       }
 9088:       continue
 9089:     }
```

`[lib/server/ai-tools.ts lines 9207..9287]`
```ts
 9207:     flows.length === 2 &&
 9208:     hasSplitOrJoin(flows[0]) &&
 9209:     isCompanionBranchFor(flows[0], flows[1]) &&
 9210:     getBlks(flows[1]).some((b) => {
 9211:       const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
 9212:       return !isEndpointMid(mid) && (b?.type === 'amp' || getModel(mid)?.category === 'amp')
 9213:     })
 9214:   ) {
 9215:     const merged0 = mergePair(flows[0], flows[1])
 9216:     if (/^P35_OutputPath2/i.test(String(merged0.outputModelId ?? ''))) merged0.outputModelId = 'C63_OutputHost'
 9217:     return [merged0]
 9218:   }
 9219:   return flows
 9220: }
 9221: 
 9222: export function compileDeterministicAdvancedSplits(
 9223:   rawSpec: Record<string, unknown>,
 9224:   userText: string,
 9225:   opts?: { targetVersion?: string; inspectedModelIds?: string[] }
 9226: ): string[] {
 9227:   const warnings: string[] = []
 9228:   if (!rawSpec || typeof rawSpec !== 'object') return warnings
 9229:   if (!Array.isArray(rawSpec.flows)) {
 9230:     const recovered = extractBalancedJsonArray(rawSpec.flows)
 9231:     if (Array.isArray(recovered)) {
 9232:       rawSpec.flows = recovered
 9233:     }
 9234:   }
 9235:   if (Array.isArray(rawSpec.flows)) {
 9236:     rawSpec.flows = coalesceParallelSubflows(rawSpec.flows)
 9237:   }
 9238:   const flows = rawSpec.flows
 9239:   if (!Array.isArray(flows) || flows.length === 0) return warnings
 9240:   const clean = stripPresetContext(userText || '').trim()
 9241:   if (!clean) return warnings
 9242: 
 9243:   const targetVer = opts?.targetVersion ?? getDefaultVersion()
 9244:   // [hx-audit-d3-1-to-5-v4-6]
 9245:   const inspectedList = (Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []).map(
 9246:     (id) => resolveCatalogModelId(id) ?? id
 9247:   )
 9248: 
 9249:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 9250:   const isWdw =
 9251:     topo === 'wdw' ||
 9252:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 9253:   if (isWdw) return warnings
 9254: 
 9255:   const wantsMultiInputs =
 9256:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 9257:       clean
 9258:     )
 9259:   if (wantsMultiInputs) return warnings
 9260: 
 9261:   const wantsSuperSerial =
 9262:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 9263:   if (wantsSuperSerial) return warnings
 9264: 
 9265:   const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
 9266:     if (!b || typeof b !== 'object') return false
 9267:     const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
 9268:     return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
 9269:   }
 9270:   const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
 9271:     if (!b || typeof b !== 'object') return false
 9272:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 9273:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 9274:   }
 9275:   const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
 9276:     if (!b || typeof b !== 'object') return false
 9277:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 9278:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 9279:   }
 9280:   const getBlkCat = (b: Record<string, unknown> | undefined): string => {
 9281:     if (!b || typeof b !== 'object') return ''
 9282:     return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
 9283:   }
 9284:   const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
 9285:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
 9286:   const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
 9287:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))
```

`[lib/server/ai-tools.ts lines 9733..9813]`
```ts
 9733:       buildLoopJoin(0),
 9734:       ...coreShared,
 9735:       buildLoopSplit(1),
 9736:       ...loop2A,
 9737:       ...loop2B,
 9738:       buildLoopJoin(1),
 9739:     ]
 9740:     warnings.push(
 9741:       'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
 9742:     )
 9743:   }
 9744: 
 9745:   return warnings
 9746: }
 9747: 
 9748: export function validateAdvancedSplitSaveInvariants(
 9749:   rawSpec: Record<string, unknown>,
 9750:   userText: string
 9751: ): string | undefined {
 9752:   if (!rawSpec || typeof rawSpec !== 'object') return undefined
 9753:   const flows = rawSpec.flows
 9754:   if (!Array.isArray(flows) || flows.length === 0) return undefined
 9755:   const clean = stripPresetContext(userText || '').trim()
 9756:   if (!clean) return undefined
 9757: 
 9758:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 9759:   const isWdw =
 9760:     topo === 'wdw' ||
 9761:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 9762:   if (isWdw) return undefined
 9763: 
 9764:   const wantsMultiInputs =
 9765:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 9766:       clean
 9767:     )
 9768:   if (wantsMultiInputs) return undefined
 9769: 
 9770:   const wantsSuperSerial =
 9771:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 9772:   if (wantsSuperSerial) return undefined
 9773: 
 9774:   const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
 9775:     if (!b || typeof b !== 'object') return false
 9776:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 9777:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 9778:   }
 9779:   const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
 9780:     if (!b || typeof b !== 'object') return false
 9781:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 9782:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 9783:   }
 9784:   const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
 9785:     if (!b || typeof b !== 'object') return false
 9786:     if (String(b.type ?? '').toLowerCase() === 'amp') return true
 9787:     return getModel(String(b.modelId ?? ''))?.category === 'amp'
 9788:   }
 9789: 
 9790:   const wantsMultiLoop =
 9791:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 9792:       clean
 9793:     )
 9794:   const wantsMultiLoopOnFlow0 =
 9795:     wantsMultiLoop &&
 9796:     (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
 9797:       /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
 9798:         clean
 9799:       ))
 9800: 
 9801:   const wantsOneIntoTwo =
 9802:     /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
 9803:       clean
 9804:     ) ||
 9805:     (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
 9806:       /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
 9807:     /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
 9808:       clean
 9809:     )
 9810: 
 9811:   // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
 9812:   if (wantsOneIntoTwo && !wantsMultiLoop) {
 9813:     const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
```

`[lib/server/ai-tools.ts lines 9934..10014]`
```ts
 9934:     }
 9935: 
 9936:     for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
 9937:       const [sIdx, jIdx] = closedSpans[loopIdx]
 9938:       const span = blocks.slice(sIdx + 1, jIdx)
 9939:       const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
 9940:       if (span.length === 0 || p1InSpan.length === 0) {
 9941:         return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
 9942:       }
 9943:     }
 9944:   }
 9945: 
 9946:   return undefined
 9947: }
 9948: 
 9949: export function applyGenerateHelixPreset(
 9950:   input: Record<string, unknown>,
 9951:   opts: ModifyHelixTemplateOptions,
 9952:   onHspGenerated?: (hsp: HspResult) => void
 9953: ): Record<string, unknown> {
 9954:   const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
 9955:   if (lockedGenBlock) {
 9956:     return lockedGenBlock
 9957:   }
 9958:   const isLocal = opts.provider === 'local'
 9959:   const targetVersion = opts.targetVersion || getDefaultVersion()
 9960:   const rawSpec = input as unknown as HighLevelPresetSpec
 9961:   const spec = structuredClone(rawSpec)
 9962:   if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
 9963:     const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
 9964:     const parsedFlows =
 9965:       extractBalancedJsonArray(rawFlowsVal) ?? parseLenientJsonArray(rawFlowsVal)
 9966:     if (Array.isArray(parsedFlows)) {
 9967:       spec.flows = parsedFlows as HighLevelPresetSpec['flows']
 9968:     }
 9969:   }
 9970:   if (Array.isArray(spec.flows)) {
 9971:     spec.flows = coalesceParallelSubflows(spec.flows) as HighLevelPresetSpec['flows']
 9972:     // [hx-48block-pathgrouped-inspan-v4-5]
 9973:     for (const fl of spec.flows) {
 9974:       if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length < 3) continue
 9975:       const isSp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9976:         Boolean(b && (b.type === 'split' || normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')))
 9977:       const isJn = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9978:         Boolean(b && (b.type === 'join' || normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'))
 9979:       const sIdx = fl.blocks.findIndex(isSp)
 9980:       const jIdx = sIdx >= 0 ? fl.blocks.findIndex((b, idx) => idx > sIdx && isJn(b)) : -1
 9981:       if (sIdx >= 0 && jIdx > sIdx) {
 9982:         const hasP1InSpan = fl.blocks.slice(sIdx + 1, jIdx).some((b) => b && b.path === 1)
 9983:         const hasLaterSplit = fl.blocks.slice(jIdx + 1).some(isSp)
 9984:         const trailingP1 = fl.blocks.slice(jIdx + 1).filter((b) => b && b.path === 1)
 9985:         if (!hasP1InSpan && !hasLaterSplit && trailingP1.length > 0) {
 9986:           const trailingNonP1 = fl.blocks.slice(jIdx + 1).filter((b) => !b || b.path !== 1)
 9987:           fl.blocks = [
 9988:             ...fl.blocks.slice(0, jIdx),
 9989:             ...trailingP1,
 9990:             fl.blocks[jIdx],
 9991:             ...trailingNonP1,
 9992:           ]
 9993:         }
 9994:       }
 9995:     }
 9996:   }
 9997:   if (Array.isArray(spec.flows)) {
 9998:     for (const fl of spec.flows) {
 9999:       if (!fl || typeof fl !== 'object') continue
10000:       const flRec = fl as unknown as Record<string, unknown>
10001:       if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
10002:         if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
10003:           flRec.outputModelId = flRec.inputModelId
10004:         }
10005:         flRec.inputModelId = 'C63_InputNone'
10006:       }
10007:     }
10008:   }
10009:   const genUserIntentText =
10010:     opts.messages && opts.messages.length > 0
10011:       ? opts.messages
10012:           .filter((m) => m.role === 'user')
10013:           .slice(-2)
10014:           .map((m) => stripPresetContext(m.content))
```

`[lib/server/ai-tools.ts lines 10383..10463]`
```ts
10383:         }
10384:       }
10385:     }
10386:   }
10387: 
10388:   // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
10389:   const wantsExplicitJoin =
10390:     !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
10391:     (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
10392:       /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
10393:   const wantsSharedPostJoinCab =
10394:     /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
10395:       genUserIntentText
10396:     )
10397: 
10398:   // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
10399:   if (
10400:     Array.isArray(spec.flows) &&
10401:     spec.flows.length >= 1 &&
10402:     !userWantsWdw &&
10403:     !userExplicitlyWantsDualInputs &&
10404:     (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
10405:     wantsExplicitJoin
10406:   ) {
10407:     const cf0 = spec.flows[0]
10408:     if (cf0 && Array.isArray(cf0.blocks)) {
10409:       const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10410:         Boolean(
10411:           b &&
10412:             (b.type === 'split' ||
10413:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
10414:         )
10415:       const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10416:         Boolean(
10417:           b &&
10418:             (b.type === 'join' ||
10419:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
10420:         )
10421:       const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10422:         String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
10423:       const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10424:         Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
10425:       const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10426:         Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))
10427: 
10428:       const splitCount = cf0.blocks.filter(isCSplit).length
10429:       const joinCount = cf0.blocks.filter(isCJoin).length
10430:       if (splitCount <= 1 && joinCount <= 1) {
10431:         let mutatedCanonical = false
10432:         if (cf0.path1InputModelId) {
10433:           delete cf0.path1InputModelId
10434:           delete cf0.path1InputParams
10435:           mutatedCanonical = true
10436:         }
10437:         if (spec.flows.length === 1) {
10438:           if (cf0.path1OutputModelId) {
10439:             delete cf0.path1OutputModelId
10440:             delete cf0.path1OutputParams
10441:             mutatedCanonical = true
10442:           }
10443:           cf0.outputModelId = 'C63_OutputHost'
10444:           if (spec.topology !== 'parallel_join') {
10445:             spec.topology = 'parallel_join'
10446:             mutatedCanonical = true
10447:           }
10448:         }
10449: 
10450:         // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
10451:         let csIdx = cf0.blocks.findIndex(isCSplit)
10452:         if (csIdx < 0) {
10453:           const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
10454:           const splitModelId =
10455:             splitPref.flow0SplitModelId ??
10456:             (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
10457:               ? 'P35_AppDSPSplitXOver'
10458:               : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
10459:                 ? 'P35_AppDSPSplitAB'
10460:                 : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
10461:                   ? 'P35_AppDSPSplitDyn'
10462:                   : 'P35_AppDSPSplitY')
10463:           const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
```

`[lib/server/ai-tools.ts lines 11118..11198]`
```ts
11118:           }
11119:         }
11120: 
11121:         if (changedParallelSpan) {
11122:           for (const b of f0.blocks) {
11123:             if (b) delete b.position
11124:           }
11125:           whammyPreWarnings.push(
11126:             'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
11127:           )
11128:         }
11129:       }
11130:     }
11131:   }
11132: 
11133:   // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
11134:   if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
11135:     const f0 = spec.flows[0]
11136:     const f1 = spec.flows[1]
11137:     if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
11138:       const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11139:         Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
11140:       const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11141:         Boolean(
11142:           b &&
11143:             (b.type === 'split' ||
11144:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
11145:         )
11146:       const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11147:         Boolean(
11148:           b &&
11149:             (b.type === 'join' ||
11150:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
11151:         )
11152: 
11153:       f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
11154:       f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
11155: 
11156:       const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
11157:       const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
11158:       const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
11159:         ? rawF0P1Out
11160:         : rawF0Out.startsWith('P35_OutputPath2')
11161:           ? rawF0Out
11162:           : 'P35_OutputPath2A'
11163:       delete f0.path1InputModelId
11164:       delete f0.path1InputParams
11165:       f0.outputModelId = 'C63_OutputHost'
11166:       f0.path1OutputModelId = resolvedWdwBridge
11167: 
11168:       const f0CabIdx = f0.blocks.findIndex(
11169:         (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
11170:       )
11171:       const f0AmpIdx = f0.blocks.findIndex(
11172:         (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
11173:       )
11174:       const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
11175:       if (f0Pivot >= 0) {
11176:         const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
11177:         f0.blocks = f0.blocks.filter((b, idx) => {
11178:           if (idx <= f0Pivot || !b) return true
11179:           const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
11180:           if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
11181:             hoistedDryWet.push({ ...b })
11182:             return false
11183:           }
11184:           return true
11185:         })
11186:         if (hoistedDryWet.length > 0) {
11187:           f1.blocks.push(...hoistedDryWet)
11188:         }
11189:       }
11190: 
11191:       let hasUnclosedF0Split = false
11192:       for (const b of f0.blocks) {
11193:         if (isWdwSplit(b)) hasUnclosedF0Split = true
11194:         else if (isWdwJoin(b)) hasUnclosedF0Split = false
11195:       }
11196:       if (!hasUnclosedF0Split) {
11197:         f0.blocks.push({
11198:           modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
```

`[lib/server/ai-tools.ts lines 12982..13062]`
```ts
12982:       : ''
12983: 
12984:   const localToneLookupExecutionRules =
12985:     '\n\nIMPORTANT FOR LOCAL TONE-LOOKUP EXECUTION:\n' +
12986:     '1. Do NOT attempt to generate or modify a preset—answer the user\'s gear/effect/parameter question directly.\n' +
12987:     '2. Call `search_rig_tone` ONCE (combining artist, song, effects, and settings) to verify the real-world hardware and song settings.\n' +
12988:     '3. Batch `search_helix_models` calls into ONE turn using short 1–2 word gear keywords + `category` to verify whether Helix has an exact match or find the nearest circuit equivalent.\n' +
12989:     '4. Call `get_helix_model_params` ONCE for the verified Helix model(s) (exact or nearest equivalent) so every parameter name and min/max range you report is exact.\n' +
12990:     '5. Then write a clear, concise Markdown answer listing: (a) real-world model + real control layout/settings, (b) whether it exists in Helix Stadium Native (or clearly state "Nearest effect in Helix:" if not modeled), and (c) approximate verified Helix parameter values for the song.'
12991: 
12992:   const systemContent = isToneLookupOnly
12993:     ? opts.provider === 'local'
12994:       ? `${opts.systemInstruction}${lookupDirectiveForOpenAi}${localToneLookupExecutionRules}${artistRigSeedNote}`
12995:       : `${opts.systemInstruction}${lookupDirectiveForOpenAi}${artistRigSeedNote}`
12996:     : opts.provider === 'local'
12997:       ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}${localPreSeededFastPathNote}${artistRigSeedNote}`
12998:       : `${opts.systemInstruction}${lockStructureRules}${artistRigSeedNote}`
12999: 
13000:   const conversation: Array<Record<string, unknown>> = [
13001:     { role: 'system', content: systemContent },
13002:     ...opts.messages.map((m) => ({ role: m.role, content: m.content })),
13003:   ]
13004: 
13005:   const collectedSources: { title: string; url: string }[] = []
13006:   let generatedHsp: HspResult | undefined
13007:   let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
13008:   const latestUserMessage = getLatestUserMessage(opts.messages)
13009:   let finalText = ''
13010: 
13011:   const endpoint =
13012:     opts.provider === 'local' && opts.localBaseUrl
13013:       ? `${opts.localBaseUrl.replace(/\/+$/, '')}/chat/completions`
13014:       : 'https://api.openai.com/v1/chat/completions'
13015: 
13016:   const maxTurns = opts.provider === 'local' ? 16 : 12
13017:   let localWebSearchCalls = 0
13018:   let localDiscoveryTurns = 0
13019:   let localBlockedDiscoveryTurns = 0
13020:   let localDiscoveryCalls = hasPreSeededFastPath ? 7 : 0
13021:   const seenLocalDiscoveryKeys = new Set<string>()
13022:   let localParamTurns = preSeededPromptModelIds.length >= 16 ? 2 : 0
13023:   const seenLocalParamModelIds = new Set<string>(
13024:     preSeededPromptModelIds.map((id) => id.toLowerCase())
13025:   )
13026:   let localModifySaves = 0
13027:   let lastLocalSaveSignature = ''
13028:   let stopLocalToolLoop = false
13029:   let clarificationRequested = false
13030:   let pendingClarification: Record<string, unknown> | undefined
13031:   let endedOnEmptyAssistantTurn = false
13032:   // [hx-local-toolchoice-rescue]
13033:   // [hx-local-save-tool-lock-v5-6d]
13034:   let localTruncationRetried = false
13035:   let localIncompletePresetRetried = false
13036:   let localObjectToolChoiceSupported = true
13037:   let localPenaltiesSupported = true
13038:   let localForceSaveAfterLoop = false
13039:   let lastLocalSentTools = tools
13040:   const localLoopStartMs = Date.now()
13041:   const localMaxWallMs = Math.max(60_000, Number(process.env.HX_LOCAL_MAX_WALL_MS || 480_000))
13042: 
13043:   for (let turn = 0; turn < maxTurns; turn++) {
13044:     if (opts.provider === 'local' && turn > 0 && Date.now() - localLoopStartMs > localMaxWallMs) {
13045:       console.warn(`[chat] local wall-clock budget exceeded (${Math.round((Date.now() - localLoopStartMs) / 1000)}s > ${Math.round(localMaxWallMs / 1000)}s); stopping loop`)
13046:       break
13047:     }
13048:     const wasClarificationTurn = clarificationRequested
13049:     const targetLocalSaveToolName = activePresetDoc
13050:       ? 'modify_helix_template'
13051:       : 'generate_helix_preset'
13052:     const localLookupAnswerReady =
13053:       opts.provider === 'local' &&
13054:       isToneLookupOnly &&
13055:       (localParamTurns >= 2 || localDiscoveryCalls >= 7 || turn >= 5)
13056:     const localSaveBudgetReached =
13057:       opts.provider === 'local' &&
13058:       !isToneLookupOnly &&
13059:       !clarificationRequested &&
13060:       !generatedHsp &&
13061:       tools.some((t) => t.function.name === targetLocalSaveToolName) &&
13062:       ((localDiscoveryCalls >= 7 && (localParamTurns >= 2 || localBlockedDiscoveryTurns >= 1)) ||
```

`[lib/server/ai-tools.ts lines 13868..14088]`
```ts
13868:       fallbackUsed: false,
13869:     }
13870:   }
13871: 
13872:   const candidates: CloudFallbackTarget[] = []
13873:   const seenKey = new Set<string>()
13874:   const pushCandidate = (t: CloudFallbackTarget) => {
13875:     if (t.provider !== 'local' && !t.apiKey?.trim()) return
13876:     const normM =
13877:       t.provider === 'local'
13878:         ? t.model.trim() || 'qwen3.5'
13879:         : normalizeCloudModelForProvider(t.provider, t.model)
13880:     const key = `${t.provider}::${normM}`
13881:     if (!seenKey.has(key)) {
13882:       seenKey.add(key)
13883:       candidates.push({ ...t, model: normM })
13884:     }
13885:   }
13886: 
13887:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel)) {
13888:     pushCandidate({ provider: opts.provider, model: m, apiKey: opts.apiKey })
13889:   }
13890:   for (const sec of opts.secondaryTargets ?? []) {
13891:     if (sec.provider === 'local') {
13892:       pushCandidate({
13893:         provider: 'local',
13894:         model: sec.model,
13895:         apiKey: sec.apiKey || 'local-llm',
13896:         localBaseUrl: sec.localBaseUrl,
13897:       })
13898:     } else {
13899:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
13900:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
13901:       }
13902:     }
13903:   }
13904: 
13905:   const fallbackEvents: CloudFallbackEvent[] = []
13906:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
13907:   let idx = 0
13908:   let lastError: unknown
13909: 
13910:   while (idx < candidates.length) {
13911:     const cand = candidates[idx]
13912:     const attemptOpts: RunChatOptions = {
13913:       ...normalizedBaseOpts,
13914:       provider: cand.provider,
13915:       model: cand.model,
13916:       apiKey: cand.apiKey,
13917:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
13918:     }
13919: 
13920:     let retriedSame = false
13921:     while (true) {
13922:       try {
13923:         const res = await runner(attemptOpts)
13924:         return {
13925:           ...res,
13926:           activeProvider: cand.provider,
13927:           activeModel: cand.model,
13928:           fallbackUsed: fallbackEvents.length > 0,
13929:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
13930:         }
13931:       } catch (err) {
13932:         lastError = err
13933:         const cls = classifyCloudFallbackError(err)
13934:         if (cls.shouldRetrySameModel && !retriedSame) {
13935:           retriedSame = true
13936:           console.log(
13937:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
13938:           )
13939:           if (retryDelay > 0) {
13940:             await new Promise((r) => setTimeout(r, retryDelay))
13941:           }
13942:           opts.onFallbackAttemptReset?.()
13943:           continue
13944:         }
13945: 
13946:         let nextIdx = -1
13947:         if (cls.shouldFallbackModel) {
13948:           if (idx + 1 < candidates.length) nextIdx = idx + 1
13949:         } else if (cls.shouldFallbackProvider) {
13950:           for (let j = idx + 1; j < candidates.length; j++) {
13951:             if (candidates[j].provider !== cand.provider) {
13952:               nextIdx = j
13953:               break
13954:             }
13955:           }
13956:         }
13957: 
13958:         if (nextIdx < 0) {
13959:           throw err
13960:         }
13961: 
13962:         const nextCand = candidates[nextIdx]
13963:         const ev: CloudFallbackEvent = {
13964:           fromProvider: cand.provider,
13965:           fromModel: cand.model,
13966:           toProvider: nextCand.provider,
13967:           toModel: nextCand.model,
13968:           reason: cls.reason,
13969:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
13970:         }
13971:         fallbackEvents.push(ev)
13972:         console.log(
13973:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
13974:         )
13975:         opts.onFallbackAttemptReset?.()
13976:         idx = nextIdx
13977:         break
13978:       }
13979:     }
13980:   }
13981: 
13982:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
13983: }
13984: 
13985: // [hx-parity-polish-v5-7o]
13986: export function buildRunChatEffectiveSystemInstruction(
13987:   opts: Pick<
13988:     RunChatOptions,
13989:     'messages' | 'provider' | 'targetVersion' | 'lockStructure' | 'currentPresetDocument' | 'systemInstruction'
13990:   >
13991: ): {
13992:   isToneLookup: boolean
13993:   systemInstruction: string
13994:   matchedArtistSeedId?: string
13995: } {
13996:   const latestUserTextForMode = getLatestUserMessage(opts.messages)
13997:   const isToneLookup = isToneLookupOnlyRequest(latestUserTextForMode)
13998:   let systemInstruction = opts.systemInstruction
13999: 
14000:   if (isToneLookup && !systemInstruction.includes('[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE')) {
14001:     systemInstruction = `${systemInstruction}${buildToneLookupSystemDirective(
14002:       latestUserTextForMode,
14003:       opts.targetVersion
14004:     )}`
14005:   }
14006: 
14007:   const preSeededCount =
14008:     opts.provider === 'local' && !opts.currentPresetDocument
14009:       ? extractPromptVerifiedCatalogIds(latestUserTextForMode, opts.targetVersion).length
14010:       : 0
14011:   const matchedArtistSeed =
14012:     preSeededCount < 8
14013:       ? matchArtistRigSeed(latestUserTextForMode, opts.targetVersion)
14014:       : null
14015: 
14016:   if (matchedArtistSeed && !systemInstruction.includes('[VERIFIED ICONIC ARTIST RIG SEED')) {
14017:     const seedDirective = buildArtistRigSeedPromptDirective(matchedArtistSeed, {
14018:       isLocal: opts.provider === 'local' && !isToneLookup,
14019:       lockStructure: !isToneLookup && Boolean(opts.lockStructure && opts.currentPresetDocument),
14020:       lockedPresetModels:
14021:         !isToneLookup && opts.lockStructure && opts.currentPresetDocument
14022:           ? extractLockedPresetProcessingModels(opts.currentPresetDocument)
14023:           : undefined,
14024:     })
14025:     systemInstruction = `${systemInstruction}${seedDirective}`
14026:   }
14027: 
14028:   return {
14029:     isToneLookup,
14030:     systemInstruction,
14031:     matchedArtistSeedId: matchedArtistSeed?.artist.id,
14032:   }
14033: }
14034: 
14035: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
14036:   // [hx-bugfix-audit-v5-7u-s2]
14037:   const reqUserText = stripPresetContext(
14038:     [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
14039:   )
14040:   return runWithAcousticAuditContext({ userText: reqUserText, researchText: '' }, async () => {
14041:   // [hx-tone-lookup-qa-v5-7m]
14042:   const resolved = buildRunChatEffectiveSystemInstruction(opts)
14043:   const effectiveOpts: RunChatOptions = {
14044:     ...opts,
14045:     lockStructure: resolved.isToneLookup ? false : opts.lockStructure,
14046:     systemInstruction: resolved.systemInstruction,
14047:   }
14048:   const res = await executeCloudChatWithFallback(effectiveOpts)
14049: 
14050:   // [hx-hardening-v5-7r-s1]
14051:   if (resolved.isToneLookup && !res.hsp && typeof res.message === 'string' && res.message.trim()) {
14052:     const validatedLookup = validateToneLookupResponseModelIds(res.message, opts.targetVersion)
14053:     if (validatedLookup.modified) {
14054:       res.message = validatedLookup.text
14055:     }
14056:   }
14057: 
14058:   if (res.hsp?.summary) {
14059:     const latestUserText = stripPresetContext(
14060:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
14061:     )
14062:     // [hx-hardening-v5-7r-s4]
14063:     if (!res.hsp.presetInfo) {
14064:       const docForInfo =
14065:         res.hsp.document ??
14066:         (() => {
14067:           if (typeof res.hsp?.hspString !== 'string') return undefined
14068:           const braceIdx = res.hsp.hspString.indexOf('{')
14069:           if (braceIdx < 0) return undefined
14070:           try {
14071:             return JSON.parse(res.hsp.hspString.slice(braceIdx)) as HspDocument
14072:           } catch {
14073:             return undefined
14074:           }
14075:         })()
14076:       if (docForInfo) {
14077:         res.hsp.presetInfo = buildPresetInfoMetadata(docForInfo, {
14078:           userPrompt: latestUserText,
14079:         })
14080:       }
14081:     }
14082:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
14083:       isFreshGenerate: !opts.currentPresetDocument,
14084:     })
14085:   }
14086:   return res
14087:   })
14088: }
```

### `lib/server/hsp-encoder.ts` Slices (total 3367 lines)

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

`[lib/server/hsp-encoder.ts lines 1012..1104]`
```ts
 1012:       }
 1013:       flows.splice(mergeIdx, 2, combined)
 1014:     }
 1015:     warnings.push(
 1016:       `Coalesced ${origCount} sub-branch flow entries into Helix Stadium Native's 2-flow (Path 1 / Path 2) grid.`
 1017:     )
 1018:   }
 1019: 
 1020:   for (const fl of flows) {
 1021:     rebalanceClosedDualAmpSpans(fl.blocks ?? [], warnings)
 1022:   }
 1023: 
 1024:   return flows.slice(0, 2)
 1025: }
 1026: 
 1027: export function encodeHspPreset(
 1028:   spec: HighLevelPresetSpec,
 1029:   targetVersion?: string
 1030: ): EncodeHspResult {
 1031:   const tempo = typeof spec.tempo === 'number' && Number.isFinite(spec.tempo) ? spec.tempo : 120
 1032:   const warnings: string[] = []
 1033:   let flowsSpec: HighLevelFlowSpec[] = normalizeIncomingFlowsSpec(
 1034:     (spec as unknown as { flows?: unknown }).flows,
 1035:     warnings
 1036:   )
 1037: 
 1038:   // Auto-promote flat 1-flow specs into a true 2-Flow 3-Bus Kill-Dry W/D/W rig when topology === 'wdw'
 1039:   if (spec.topology === 'wdw' && flowsSpec.length === 1) {
 1040:     const srcBlocks = flowsSpec[0].blocks ?? []
 1041:     const cabIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'cab')
 1042:     const ampIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'amp')
 1043:     const pivotIdx = cabIdx >= 0 ? cabIdx : ampIdx
 1044:     const coreBlocks: HighLevelBlockSpec[] = []
 1045:     const wetCandidates: HighLevelBlockSpec[] = []
 1046:     const explicitSplits: HighLevelBlockSpec[] = []
 1047: 
 1048:     srcBlocks.forEach((blk, idx) => {
 1049:       const normBlkId = normalizeRoutingModelAlias(blk.modelId)
 1050:       const m = getModel(normBlkId)
 1051:       const bType = inferBlockType(normBlkId, blk.type)
 1052:       if (bType === 'split') {
 1053:         explicitSplits.push({ ...blk, modelId: normBlkId, type: 'split' })
 1054:         return
 1055:       }
 1056:       const isPostCoreWet =
 1057:         pivotIdx >= 0 &&
 1058:         idx > pivotIdx &&
 1059:         bType === 'fx' &&
 1060:         normBlkId !== 'VIC_DelayPolySustain' &&
 1061:         (m?.category === 'delay' || m?.category === 'reverb' || m?.category === 'modulation')
 1062:       if (isPostCoreWet) {
 1063:         wetCandidates.push({ ...blk, modelId: normBlkId })
 1064:       } else {
 1065:         coreBlocks.push({ ...blk, modelId: normBlkId, path: 0, position: undefined })
 1066:       }
 1067:     })
 1068: 
 1069:     if (wetCandidates.length === 0) {
 1070:       wetCandidates.push(
 1071:         {
 1072:           modelId: 'HD2_DelayCrissCrossStereo',
 1073:           type: 'fx',
 1074:           enabled: true,
 1075:           params: {
 1076:             Mix: 1.0,
 1077:             Level: -6,
 1078:             TempoSync1: true,
 1079:             TempoSync2: true,
 1080:             SyncSelect1: 6,
 1081:             SyncSelect2: 8,
 1082:             PanA: 0,
 1083:             PanB: 1,
 1084:             Headroom: 0,
 1085:           },
 1086:         },
 1087:         {
 1088:           modelId: 'VIC_ReverbRotatingStereo',
 1089:           type: 'fx',
 1090:           enabled: true,
 1091:           params: {
 1092:             Mix: 1.0,
 1093:             Level: -6,
 1094:             Decay: 3.6,
 1095:             Predelay: 0.032,
 1096:             LowCut: 180,
 1097:             HighCut: 8500,
 1098:           },
 1099:         }
 1100:       )
 1101:     } else if (wetCandidates.length === 1) {
 1102:       const onlyCat = getModel(wetCandidates[0].modelId)?.category
 1103:       wetCandidates.push(
 1104:         onlyCat === 'reverb'
```

`[lib/server/hsp-encoder.ts lines 1198..1278]`
```ts
 1198:         blocks: coreBlocks,
 1199:       },
 1200:       {
 1201:         inputModelId: 'C63_InputNone',
 1202:         ...(usesDual2ABBridge ? { path1InputModelId: 'C63_InputNone' } : {}),
 1203:         outputModelId: 'C63_OutputHost',
 1204:         outputParams: { gain: 0, pan: 0.5 },
 1205:         path1OutputModelId: 'C63_OutputHost',
 1206:         path1OutputParams: { gain: 0, pan: 0.5 },
 1207:         blocks: flow1Blocks,
 1208:       },
 1209:     ]
 1210:     warnings.push(
 1211:       'Restructured preset into a 2-Flow 3-Bus Kill-Dry Wet/Dry/Wet rig (Flow 1 Dry Host + Path 1B->Flow 2 Dual Mix=1.0 Wet Buses).'
 1212:     )
 1213:   } else if (spec.topology === 'wdw' && flowsSpec.length === 2) {
 1214:     const f0Blocks = flowsSpec[0].blocks ?? []
 1215:     const f0SplitIdx = f0Blocks.findIndex(
 1216:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
 1217:     )
 1218:     if (f0SplitIdx >= 0 && spec.flow0SplitModelId) {
 1219:       const existingSplit = f0Blocks[f0SplitIdx]
 1220:       f0Blocks[f0SplitIdx] = buildResolvedSplitBlockSpec(
 1221:         spec.flow0SplitModelId,
 1222:         { ...(existingSplit.params ?? {}), ...(spec.flow0SplitParams ?? {}) },
 1223:         existingSplit.position ?? 12,
 1224:         'P35_AppDSPSplitAB'
 1225:       )
 1226:     } else if (
 1227:       f0SplitIdx < 0 &&
 1228:       !(flowsSpec[0].outputModelId && normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2'))
 1229:     ) {
 1230:       f0Blocks.push(
 1231:         buildResolvedSplitBlockSpec(
 1232:           spec.flow0SplitModelId,
 1233:           spec.flow0SplitParams,
 1234:           12,
 1235:           'P35_AppDSPSplitAB'
 1236:         )
 1237:       )
 1238:       flowsSpec[0].blocks = f0Blocks
 1239:     }
 1240:     const f1Blocks = flowsSpec[1].blocks ?? []
 1241:     const f1SplitIdx = f1Blocks.findIndex(
 1242:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
 1243:     )
 1244:     if (f1SplitIdx >= 0 && spec.flow1SplitModelId) {
 1245:       const existingF1Split = f1Blocks[f1SplitIdx]
 1246:       f1Blocks[f1SplitIdx] = buildResolvedSplitBlockSpec(
 1247:         spec.flow1SplitModelId,
 1248:         { ...(existingF1Split.params ?? {}), ...(spec.flow1SplitParams ?? {}) },
 1249:         existingF1Split.position ?? 2,
 1250:         'P35_AppDSPSplitY'
 1251:       )
 1252:     }
 1253:     if (!flowsSpec[0].path1OutputModelId) {
 1254:       flowsSpec[0].path1OutputModelId =
 1255:         flowsSpec[0].outputModelId &&
 1256:         normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2')
 1257:           ? normalizeRoutingModelAlias(flowsSpec[0].outputModelId)
 1258:           : 'P35_OutputPath2A'
 1259:     } else {
 1260:       flowsSpec[0].path1OutputModelId = normalizeRoutingModelAlias(flowsSpec[0].path1OutputModelId)
 1261:     }
 1262:     if (
 1263:       !flowsSpec[0].outputModelId ||
 1264:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2') ||
 1265:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId) === 'P35_OutputNone'
 1266:     ) {
 1267:       flowsSpec[0].outputModelId = 'C63_OutputHost'
 1268:     }
 1269:     const f1HasSplitNoJoin =
 1270:       (flowsSpec[1].blocks ?? []).some(
 1271:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
 1272:       ) &&
 1273:       !(flowsSpec[1].blocks ?? []).some(
 1274:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'join'
 1275:       )
 1276:     if (f1HasSplitNoJoin) {
 1277:       flowsSpec[1].outputModelId = 'C63_OutputHost'
 1278:       if (!flowsSpec[1].path1OutputModelId || normalizeRoutingModelAlias(flowsSpec[1].path1OutputModelId) === 'P35_OutputNone') {
```

`[lib/server/hsp-encoder.ts lines 3227..3367]`
```ts
 3227:                 (sb) =>
 3228:                   sb.path === 1 &&
 3229:                   sb.position >= openOrigin!.pos &&
 3230:                   sb.position <= rb.position
 3231:               )
 3232:               .sort((a, b) => a.position - b.position)[0]
 3233:             if (firstSpanPath1Blk?.assignedKey) {
 3234:               flow[openOrigin.key].branch = firstSpanPath1Blk.assignedKey
 3235:             }
 3236:           }
 3237:         }
 3238:         openOrigin = undefined
 3239:       }
 3240:     }
 3241:     const hasUnmergedPathB = Boolean(openOrigin)
 3242: 
 3243:     if (hasUnmergedPathB) {
 3244:       const nextFlowUsesBridgeInput =
 3245:         flowIdx === 0 &&
 3246:         flowsSpec.length === 2 &&
 3247:         (!flowsSpec[1].inputModelId ||
 3248:           flowsSpec[1].inputModelId === 'C63_InputNone' ||
 3249:           flowsSpec[1].path1InputModelId === 'C63_InputNone')
 3250:       let resolvedPath1OutModel =
 3251:         flowSpec.path1OutputModelId ??
 3252:         (nextFlowUsesBridgeInput && !path1HasBlocks ? 'P35_OutputPath2A' : 'C63_OutputHost')
 3253:       if (
 3254:         /^P35_OutputPath2(?:A|B|A_B)$/.test(resolvedPath1OutModel) &&
 3255:         (flowsSpec.length < 2 || flowIdx !== 0)
 3256:       ) {
 3257:         warnings.push(
 3258:           `Replaced orphan cross-flow path1 output "${resolvedPath1OutModel}" on flow[${flowIdx}] with "C63_OutputHost" (no target flow[1]).`
 3259:         )
 3260:         resolvedPath1OutModel = 'C63_OutputHost'
 3261:       }
 3262: 
 3263:       if (flowIdx === 0) {
 3264:         resolvedFlow0Path1OutModel = resolvedPath1OutModel
 3265:       }
 3266: 
 3267:       const path1OutKey = nextKey()
 3268:       const endpointKey = openOrigin?.key ?? path1InKey
 3269: 
 3270:       flow[path1OutKey] = {
 3271:         '@enabled': { value: true },
 3272:         ...(endpointKey ? { endpoint: endpointKey } : {}),
 3273:         harness: { '@enabled': { value: true } },
 3274:         path: 1,
 3275:         position: 13,
 3276:         slot: [
 3277:           {
 3278:             model: resolvedPath1OutModel,
 3279:             params: toParamMap(
 3280:               resolvedPath1OutModel,
 3281:               normalizeHighLevelOutputParams(flowSpec.path1OutputParams)
 3282:             ),
 3283:           },
 3284:         ],
 3285:         type: 'output',
 3286:       }
 3287: 
 3288:       if (openOrigin && flow[openOrigin.key]) {
 3289:         flow[openOrigin.key].endpoint = path1OutKey
 3290:         if (openOrigin.kind === 'split') {
 3291:           const firstPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 3292:             .filter((sb) => sb.path === 1 && sb.position >= openOrigin!.pos)
 3293:             .sort((a, b) => a.position - b.position)[0]
 3294:           if (firstPath1Blk?.assignedKey) {
 3295:             flow[openOrigin.key].branch = firstPath1Blk.assignedKey
 3296:           }
 3297:         }
 3298:       } else if (path1InKey && flow[path1InKey] && !flow[path1InKey].endpoint) {
 3299:         flow[path1InKey].endpoint = path1OutKey
 3300:       }
 3301:     }
 3302: 
 3303:     return flow
 3304:   })
 3305: 
 3306:   const snapshots: HspSnapshot[] = Array.from({ length: 8 }, (_, idx) => {
 3307:     const custom = spec.snapshots?.[idx]
 3308:     return {
 3309:       name: custom?.name ?? `Snapshot ${idx + 1}`,
 3310:       color: custom?.color ?? 0,
 3311:       source: idx,
 3312:       tempo: custom?.tempo ?? tempo,
 3313:       valid: custom?.valid ?? true,
 3314:     }
 3315:   })
 3316: 
 3317:   // [hx-signature-order-stereo-meta-v5-7p]
 3318:   const { cursor: focusCursor } = computePresetFocusCursor(builtFlows)
 3319:   const doc: HspDocument = {
 3320:     meta: {
 3321:       app_name: 'Helix Native',
 3322:       app_version: 58851328,
 3323:       device_id: 2490624,
 3324:       device_version: 0,
 3325:       date: Math.floor(Date.now() / 1000),
 3326:       // [hx-48block-nullsafe-name-v4-5]
 3327:       name: String(spec.name ?? '').trim() || 'Untitled Preset',
 3328:     },
 3329:     preset: {
 3330:       cursor: focusCursor,
 3331:       flow: builtFlows,
 3332:       params: {
 3333:         activesnapshot: spec.activeSnapshot ?? 0,
 3334:         inputlevel: spec.inputLevel ?? 0,
 3335:         outputlevel: spec.outputLevel ?? 0,
 3336:         inst1Z: spec.inst1Z ?? 'FirstBlock',
 3337:         inst2Z: spec.inst2Z ?? 'FirstBlock',
 3338:         tempo,
 3339:       },
 3340:       snapshots,
 3341:     },
 3342:   }
 3343: 
 3344:   const validation = validateHspDocument(doc)
 3345:   if (!validation.valid) {
 3346:     return {
 3347:       ok: false,
 3348:       document: doc,
 3349:       errors: validation.errors,
 3350:       ...(warnings.length > 0 ? { warnings } : {}),
 3351:     }
 3352:   }
 3353: 
 3354:   const presetInfo = buildPresetInfoMetadata(doc, {
 3355:     userPrompt: spec.userPrompt,
 3356:     topology: spec.topology,
 3357:   })
 3358:   return {
 3359:     ok: true,
 3360:     hspString: serializeHspDocument(doc),
 3361:     document: doc,
 3362:     filename: sanitizeHspFilename(doc.meta.name),
 3363:     presetInfo,
 3364:     errors: [],
 3365:     ...(warnings.length > 0 ? { warnings } : {}),
 3366:   }
 3367: }
```

### `scripts/verify-helix-e2e.ts` Slices (total 13031 lines)

`[scripts/verify-helix-e2e.ts lines 1..40]`
```ts
    1: import { execFileSync } from 'child_process'
    2: // [hx-acoustic-sim-v5-6a]
    3: import {
    4:   detectAcousticGuitarIntent,
    5:   enforceAcousticSimOnPresetDocument,
    6:   enforceAcousticSimOnSpec,
    7:   appendAcousticResearchContext,
    8:   getActiveAcousticAuditContext,
    9:   runWithAcousticAuditContext,
   10: } from '../lib/server/acoustic-sim-guard'
   11: 
   12: // [hx-gp-osc-v5-5]
   13: import { allocateHspControllers } from '../lib/server/gp-controller-allocator'
   14: import { buildGigPerformerRackspaceXml, buildZipArchiveBuffer, resolveHelixVst3ParamIndex } from '../lib/server/gp-rackspace-builder'
   15: 
   16: import fs from 'fs'
   17: import os from 'os'
   18: import path from 'path'
   19: import dgram from 'dgram'
   20: import { decodeHspString, type DecodedPresetSummary } from '../lib/server/hsp-decoder'
   21: import { lintDecodedPresetSummary, lintHspString } from '../lib/server/sonic-linter'
   22: // [hx-gp-osc-e2e-v5]
   23: import { compileGpOscPackets, encodeOscMessage, isAllowedGpOscHost, sendOscBuffersUdp,
   24:   decodeOscPacketMessages,
   25:   encodeOscStringMessage,
   26:   verifyGpOscTargetsTwoWay,
   27:   computeGpTopologyFingerprintFromDocument,
   28: } from '../lib/server/gp-osc'
   29: // [hx-gp-osc-e2e-v5-2]
   30: import { buildGpOscBindingProfileJson, buildSuggestedGpBindingsFromSummary, extractGpBindingsFromHspString, GP_OSC_MAX_BINDINGS, parseGpOscBindingProfileJson,
   31:   auditGpBindingsAgainstPresetSummary,
   32:   compareGpTopologyFingerprints,
   33:   computeGpTopologyFingerprintFromHspString,
   34: } from '../lib/gp-osc-types'
   35: import { summarizeToolOutputForLog, writeGpSyncDebugLog, writeReplayDebugLog } from '../lib/server/debug-logger'
   36: // [hx-gp-osc-e2e-v5-1]
   37: import { encodeHspPreset,
   38:   detectStereoRoutingIntent,
   39:   buildPresetInfoMetadata,
   40: } from '../lib/server/hsp-encoder'
```

`[scripts/verify-helix-e2e.ts lines 5216..5296]`
```ts
 5216:   const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
 5217:   const qltCab = qltF0.find((b) => b.type === 'cab')
 5218:   const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5219:   const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5220:   assert(
 5221:     queenLiveTraceRes.ok === true &&
 5222:       qltInputs.length === 1 &&
 5223:       Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
 5224:       qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
 5225:       qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
 5226:       qltCab!.position > qltJoin!.position &&
 5227:       qltChorus!.position > qltCab!.position &&
 5228:       qltDelay!.position > qltCab!.position,
 5229:     `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
 5230:   )
 5231:   console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')
 5232: 
 5233:   // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
 5234:   const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
 5235:     {
 5236:       name: 'Stereo 1-into-2 Dual Rig',
 5237:       flows: [
 5238:         {
 5239:           outputModelId: 'C63_OutputHost',
 5240:           path1OutputModelId: 'C63_OutputHost',
 5241:           blocks: [
 5242:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
 5243:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5244:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5245:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5246:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5247:             { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
 5248:           ],
 5249:         },
 5250:       ],
 5251:     },
 5252:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5253:   )
 5254:   const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
 5255:     {
 5256:       name: 'Broken 1-into-2 With Join',
 5257:       flows: [
 5258:         {
 5259:           blocks: [
 5260:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5261:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5262:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5263:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5264:           ],
 5265:         },
 5266:       ],
 5267:     },
 5268:     'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
 5269:   )
 5270:   const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
 5271:     {
 5272:       name: 'Broken 1-into-2 Empty Path B',
 5273:       flows: [
 5274:         {
 5275:           blocks: [
 5276:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5277:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5278:           ],
 5279:         },
 5280:       ],
 5281:     },
 5282:     'Build an unmerged split 1-into-2 rig with separate outputs'
 5283:   )
 5284:   const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
 5285:     {
 5286:       name: 'Dual Sequential Split Loops',
 5287:       flows: [
 5288:         {
 5289:           blocks: [
 5290:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5291:             { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
 5292:             { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
 5293:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5294:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5295:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5296:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5374..5517]`
```ts
 5374:       ],
 5375:     },
 5376:     'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
 5377:   )
 5378:   assert(
 5379:     validOneIntoTwoErr === undefined &&
 5380:       Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
 5381:       Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
 5382:       validMultiLoopErr === undefined &&
 5383:       Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
 5384:       Boolean(badNestedSplitsErr?.includes('nested Split')) &&
 5385:       Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
 5386:       singleLoopNoFalsePosErr === undefined,
 5387:     `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
 5388:   )
 5389:   console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')
 5390: 
 5391:   // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
 5392:   let case3LiveHsp: HspResult | undefined
 5393:   const case3LiveRawFlows =
 5394:     '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
 5395:   const case3LiveRes = applyGenerateHelixPreset(
 5396:     {
 5397:       name: 'Comfortably Numb — W/D/W Solo',
 5398:       tempo: 63,
 5399:       topology: 'wdw',
 5400:       flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
 5401:     },
 5402:     {
 5403:       lockStructure: false,
 5404:       targetVersion: '1.3.3.1',
 5405:       provider: 'local',
 5406:       inspectedModelIds: [
 5407:         'Agoura_AmpWhoWatt103',
 5408:         'HD2_CabMicIr_4x12WhoWatt100WithPan',
 5409:         'HX2_CompressorLAStudioCompMono',
 5410:         'HD2_DistRamsHeadStereo',
 5411:         'HD2_DelayCrissCrossStereo',
 5412:         'VIC_ReverbDynAmbienceStereo',
 5413:       ],
 5414:       latestUserMessage:
 5415:         'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
 5416:     },
 5417:     (hsp) => {
 5418:       case3LiveHsp = hsp
 5419:     }
 5420:   )
 5421:   const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
 5422:   const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
 5423:     Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
 5424:   )
 5425:   const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
 5426:   const c3HasBridge = c3AllBlocks.some(
 5427:     (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
 5428:   )
 5429:   const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
 5430:   const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
 5431:   const c3F1Wet = c3F1Blocks.filter(
 5432:     (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
 5433:   )
 5434:   const c3AllMix1 =
 5435:     c3F1Wet.length === 2 &&
 5436:     c3F1Wet.every((b) =>
 5437:       (b.slot ?? []).every((s) => {
 5438:         const mv = s.params?.Mix
 5439:         const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
 5440:         return num === 1
 5441:       })
 5442:     )
 5443:   assert(
 5444:     case3LiveRes.ok === true &&
 5445:       c3Flows.length === 2 &&
 5446:       c3HostOuts.length === 3 &&
 5447:       c3HasBridge &&
 5448:       !c3F1HasJoin &&
 5449:       c3AllMix1,
 5450:     `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
 5451:   )
 5452:   console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')
 5453: 
 5454:   // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
 5455:   let detOneIntoTwoHsp: HspResult | undefined
 5456:   const detOneIntoTwoPrompt =
 5457:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5458:   const detOneIntoTwoRes = applyGenerateHelixPreset(
 5459:     {
 5460:       name: 'Deterministic 1-into-2 Rig',
 5461:       tempo: 110,
 5462:       flows: [
 5463:         {
 5464:           path1InputModelId: 'C63_InputHost',
 5465:           outputModelId: 'P35_OutputNone',
 5466:           blocks: [
 5467:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
 5468:             { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
 5469:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
 5470:             { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
 5471:           ],
 5472:         },
 5473:       ],
 5474:     },
 5475:     {
 5476:       lockStructure: false,
 5477:       targetVersion: '1.3.3.1',
 5478:       provider: 'local',
 5479:       inspectedModelIds: [
 5480:         'HX2_CompressorDeluxeCompMono',
 5481:         'HD2_AmpEssexA30',
 5482:         'HD2_CabMicIr_2x12BlueBellWithPan',
 5483:         'HD2_AmpUSDoubleNrm',
 5484:         'HD2_CabMicIr_2x12DoubleC12NWithPan',
 5485:       ],
 5486:       latestUserMessage: detOneIntoTwoPrompt,
 5487:     },
 5488:     (hsp) => {
 5489:       detOneIntoTwoHsp = hsp
 5490:     }
 5491:   )
 5492:   const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
 5493:   const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
 5494:   const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
 5495:   const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
 5496:   const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
 5497:   const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
 5498:   assert(
 5499:     detOneIntoTwoRes.ok === true &&
 5500:       d12Outs.length === 2 &&
 5501:       d12Joins.length === 0 &&
 5502:       d12Splits.length === 1 &&
 5503:       Boolean(d12P0Amp && d12P1Amp),
 5504:     `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
 5505:   )
 5506: 
 5507:   let detTwoLoopHsp: HspResult | undefined
 5508:   const detTwoLoopPrompt =
 5509:     'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
 5510:   const detTwoLoopSpec: Record<string, unknown> = {
 5511:     name: 'Deterministic Dual-Loop Rig',
 5512:     tempo: 120,
 5513:     flows: [
 5514:       {
 5515:         blocks: [
 5516:           { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
 5517:           { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5628..5708]`
```ts
 5628:     async (attempt) => {
 5629:       authAttempts.push(`${attempt.provider}:${attempt.model}`)
 5630:       if (attempt.provider === 'gemini') {
 5631:         throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
 5632:       }
 5633:       return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
 5634:     }
 5635:   )
 5636:   assert(
 5637:     crossProvRes.activeProvider === 'openai' &&
 5638:       crossProvRes.activeModel === 'gpt-5-mini' &&
 5639:       authAttempts.length === 2 &&
 5640:       classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
 5641:     `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
 5642:   )
 5643:   console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')
 5644: 
 5645:   // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
 5646:   let case5BraceHsp: HspResult | undefined
 5647:   const case5CorruptFlows =
 5648:     '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
 5649:   const case5BraceRes = applyGenerateHelixPreset(
 5650:     {
 5651:       name: 'Like a Stone — Ambient Lead',
 5652:       tempo: 108,
 5653:       topology: 'wdw',
 5654:       flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
 5655:     },
 5656:     {
 5657:       lockStructure: false,
 5658:       targetVersion: '1.3.3.1',
 5659:       provider: 'local',
 5660:       latestUserMessage:
 5661:         'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
 5662:     },
 5663:     (hsp) => {
 5664:       case5BraceHsp = hsp
 5665:     }
 5666:   )
 5667:   const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
 5668:   const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
 5669:   const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
 5670:   const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
 5671:   const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
 5672:   assert(
 5673:     case5BraceRes.ok === true &&
 5674:       c5Flows.length === 2 &&
 5675:       Boolean(c5DualCab) &&
 5676:       c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
 5677:       Math.abs(c5DelayNum - 0.018) < 0.002,
 5678:     `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
 5679:   )
 5680:   console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')
 5681: 
 5682:   // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
 5683:   const {
 5684:     CAB_AUTO_DELAY_SENTINEL,
 5685:     isLegacyPre350CabModelId,
 5686:     resolveLegacyPre350CabModel,
 5687:   } = await import('../lib/server/helix-catalog')
 5688: 
 5689:   // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
 5690:   //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
 5691:   const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
 5692:   const expectedBritAutoDelay =
 5693:     typeof britV30DelayMin === 'number' && britV30DelayMin < 0
 5694:       ? britV30DelayMin
 5695:       : CAB_AUTO_DELAY_SENTINEL
 5696: 
 5697:   const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
 5698:     Delay: 'Auto',
 5699:     Distance: '2.38"',
 5700:     MicAngle: '45 deg',
 5701:     Level: -2.5,
 5702:   })
 5703:   const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
 5704:     Phase: 'Inverted',
 5705:     Delay: 'Auto',
 5706:   })
 5707:   assert(
 5708:     cabArchParams.Delay === expectedBritAutoDelay &&
```

`[scripts/verify-helix-e2e.ts lines 12871..13031]`
```ts
12871:                 Drive: 0.55,
12872:                 Bass: 0.5,
12873:                 Mid: 0.55,
12874:                 Treble: 0.55,
12875:                 Presence: 0.5,
12876:                 ChVol: 0.8,
12877:                 Master: 0.5,
12878:                 ODSwitch: false,
12879:                 ODDrive: 0.5,
12880:                 ODLevel: 0.4,
12881:                 MidSwitch: true,
12882:               },
12883:             },
12884:             { modelId: 'HD2_CabMicIr_1x12OpenCastWithPan', type: 'cab', path: 0, position: 4 },
12885:             {
12886:               modelId: 'HD2_TremoloOpticalTremStereo',
12887:               type: 'fx',
12888:               path: 0,
12889:               position: 5,
12890:               enabled: true,
12891:               params: { Speed: 0.7, Intensity: 1.0, Spread: 0.76 },
12892:             },
12893:             {
12894:               modelId: 'VIC_ReverbRotatingStereo',
12895:               type: 'fx',
12896:               path: 0,
12897:               position: 6,
12898:               enabled: true,
12899:               params: { Decay: 2.8, Predelay: 0.03, Mix: 0.45, Level: -6 },
12900:             },
12901:           ],
12902:         },
12903:       ],
12904:     })
12905:     assert(tplEnc.ok && !!tplEnc.document, 'V58d template encode failed')
12906:     const baseFlow = tplEnc.document!.preset.flow[0]
12907:     const wahKey = Object.entries(baseFlow).find(([, b]) => b.slot?.[0]?.model === 'HD2_WahFasselMono')![0]
12908:     const ampKey = Object.entries(baseFlow).find(([, b]) => b.slot?.[0]?.model === 'HD2_AmpGSG100')![0]
12909:     const tremKey = Object.entries(baseFlow).find(([, b]) => b.slot?.[0]?.model === 'HD2_TremoloOpticalTremStereo')![0]
12910:     const revKey = Object.entries(baseFlow).find(([, b]) => b.slot?.[0]?.model === 'VIC_ReverbRotatingStereo')![0]
12911: 
12912:     let srvOutHsp: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
12913:     const srvModRes = applyModifyHelixTemplate(
12914:       {
12915:         name: 'Pride and Joy - SRV',
12916:         tempo: 120,
12917:         updates: [
12918:           {
12919:             flowIndex: 0,
12920:             blockKey: ampKey,
12921:             params: {
12922:               Drive: 0.65,
12923:               Bass: 0.45,
12924:               Mid: 0.61,
12925:               Treble: 0.75,
12926:               Pres: 0.66,
12927:               Master: 1,
12928:               OD: true,
12929:               ODDrive: 0.43,
12930:               ODLvl: -6,
12931:               MidSw: false,
12932:             },
12933:           },
12934:           {
12935:             flowIndex: 0,
12936:             blockKey: revKey,
12937:             params: { Decay: 1.4, PreDly: 0.025 },
12938:           },
12939:         ],
12940:       },
12941:       {
12942:         currentPresetDocument: structuredClone(tplEnc.document!),
12943:         lockStructure: true,
12944:         targetVersion: '1.4.0',
12945:         provider: 'local',
12946:         latestUserMessage: 'Make this preset to sound like pride and joy by SRV',
12947:       },
12948:       (hsp) => {
12949:         srvOutHsp = hsp
12950:       }
12951:     )
12952:     assert(srvModRes.ok === true && !!srvOutHsp?.document && !!srvOutHsp?.summary, 'V58d SRV modify failed')
12953:     const outFlow = srvOutHsp!.document!.preset.flow[0]
12954:     const ampParams = outFlow[ampKey].slot![0].params!
12955:     const revParams = outFlow[revKey].slot![0].params!
12956:     const srvLint = lintDecodedPresetSummary(srvOutHsp!.summary!, {
12957:       userPrompt: 'Make this preset to sound like pride and joy by SRV',
12958:     })
12959:     const droppedArr = Array.isArray(srvModRes.droppedParams) ? (srvModRes.droppedParams as string[]) : []
12960:     assert(
12961:       !droppedArr.some((d) => /unknown param/i.test(d)) &&
12962:         Math.abs(Number(ampParams.Presence?.value) - 0.66) < 0.01 &&
12963:         ampParams.ODSwitch?.value === true &&
12964:         ampParams.MidSwitch?.value === false &&
12965:         Math.abs(Number(ampParams.ODLevel?.value) - 0.4) < 0.01 &&
12966:         Number(ampParams.Master?.value) <= 0.55 &&
12967:         Math.abs(Number(revParams.Predelay?.value) - 0.025) < 0.005 &&
12968:         outFlow[wahKey]['@enabled']?.value === false &&
12969:         outFlow[tremKey]['@enabled']?.value === false &&
12970:         !srvLint.findings.some((f) => f.id === 'amp-gsg-master-high' || f.id === 'wah-active-default'),
12971:       `V58d SRV locked-mode checks failed: master=${ampParams.Master?.value} pres=${ampParams.Presence?.value} od=${ampParams.ODSwitch?.value} odLvl=${ampParams.ODLevel?.value} midSw=${ampParams.MidSwitch?.value} predelay=${revParams.Predelay?.value} wahEn=${outFlow[wahKey]['@enabled']?.value} tremEn=${outFlow[tremKey]['@enabled']?.value} dropped=${JSON.stringify(droppedArr)} lint=${JSON.stringify(srvLint.findings)}`
12972:     )
12973: 
12974:     let overrideHsp: Parameters<NonNullable<Parameters<typeof applyModifyHelixTemplate>[2]>>[0] | undefined
12975:     const overrideRes = applyModifyHelixTemplate(
12976:       {
12977:         updates: [{ flowIndex: 0, blockKey: ampKey, params: { Master: 0.9 } }],
12978:       },
12979:       {
12980:         currentPresetDocument: structuredClone(tplEnc.document!),
12981:         lockStructure: true,
12982:         targetVersion: '1.4.0',
12983:         latestUserMessage: 'Make this sound like Tom Morello with cranked master at 0.9, cocked wah on, and choppy tremolo',
12984:       },
12985:       (hsp) => {
12986:         overrideHsp = hsp
12987:       }
12988:     )
12989:     const ovFlow = overrideHsp?.document?.preset.flow[0]
12990:     assert(
12991:       overrideRes.ok === true &&
12992:         ovFlow &&
12993:         Number(ovFlow[ampKey].slot![0].params!.Master?.value) >= 0.85 &&
12994:         ovFlow[wahKey]['@enabled']?.value === true &&
12995:         ovFlow[tremKey]['@enabled']?.value === true,
12996:       'Expected explicit cranked master, cocked wah, & choppy tremolo overrides to be preserved'
12997:     )
12998: 
12999:     console.log(
13000:       '[PASS] Locked-Mode Tone Quality V5.8d: lock-aware artist seeds, pre-reconcile compact alias resolution, ODLevel negative-dB guard, GSG100 Master parity cap, & inherited Wah/Tremolo cleanup verified'
13001:     )
13002:   }
13003: 
13004: 
13005: 
13006: 
13007: 
13008: 
13009: 
13010: 
13011: 
13012: 
13013: 
13014: 
13015: 
13016: 
13017: 
13018: 
13019: 
13020: 
13021: 
13022: 
13023: 
13024: 
13025: 
13026: }
13027: 
13028: main().catch((err) => {
13029:   console.error(err)
13030:   process.exit(1)
13031: })
```

