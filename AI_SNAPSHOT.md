# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.79, mode=sliced)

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
| `cloud` | `template_locked` | 1 | 1/1 (100%) | 1/1 | n/a | 1.0 | 160.7s |
| `cloud` | `wdw_3bus` | 4 | 3/4 (75%) | 3/4 | n/a | 16.0 | 187.6s |
| `local` | `serial_dual_cab` | 8 | 8/8 (100%) | 8/8 | n/a | 2.8 | 132.3s |
| `local` | `split_xover` | 2 | 1/2 (50%) | 1/2 | n/a | 1.0 | 227.2s |
| `local` | `template_locked` | 5 | 5/5 (100%) | 5/5 | n/a | 1.8 | 136.9s |
| `local` | `wdw_3bus` | 2 | 2/2 (100%) | 2/2 | n/a | 1.5 | 113.5s |

## Git Status, Commits, Version & Redacted Env
```

-- git log -n 8 --oneline --
62ec0bc sync
a714cc3 sync
d0ff509 sync
b3aeaae sync
e3114a8 sync
1a674bb sync
95a2caa sync
20bbe04 sybc

-- VERSION.txt --
1.9.79

-- .env.local (VALUES REDACTED) --
GOOGLE_GENERATIVE_AI_API_KEY=<SET>
TAVILY_API_KEY=<SET>
DATABASE_URL=<SET>
```

## Project Tree & File Sizes
```
  app/UpdateBanner.tsx                                           2198 bytes
  app/api/catalog-meta/route.ts                                   764 bytes
  app/api/chat/route.ts                                         34431 bytes
  app/api/cloud-models/route.ts                                  6399 bytes
  app/api/convert/route.ts                                       3626 bytes
  app/api/decode/route.ts                                        2701 bytes
  app/api/gp-export-rackspace/route.ts                           4157 bytes
  app/api/gp-status/route.ts                                     9960 bytes
  app/api/gp-sync/route.ts                                      14876 bytes
  app/api/local-models/route.ts                                  2817 bytes
  app/components/GpConnectionLed.tsx                             7151 bytes
  app/components/GpOscDrawer.tsx                                46097 bytes
  app/components/HspImportControl.tsx                            3555 bytes
  app/components/SettingsModal.tsx                              26639 bytes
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
  lib/server/acoustic-sim-guard.ts                              26077 bytes
  lib/server/ai-tools.ts                                       661857 bytes
  lib/server/artist-rig-seeds.ts                                 8612 bytes
  lib/server/cloud-fallback-policy.ts                            4680 bytes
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
  lib/server/locked-dry-split-guard.ts                          28028 bytes
  lib/server/oem-amp-guards.ts                                  23810 bytes
  lib/server/playbook-engine.ts                                  8688 bytes
  lib/server/rig-search-compress.ts                             19149 bytes
  lib/server/sonic-linter.ts                                    55316 bytes
  lib/server/stereo-doc-guard.ts                                24948 bytes
  lib/server/tavily.ts                                           7200 bytes
  lib/server/tone-lookup.ts                                     53696 bytes
  lib/sonic-lint-types.ts                                         592 bytes
  lib/storage.ts                                                15178 bytes
  lib/types.ts                                                   2509 bytes
  scripts/audit-amp-coverage.sh                                  2095 bytes
  scripts/audit-amp-coverage.ts                                 23454 bytes
  scripts/audit-fx-coverage.sh                                   2017 bytes
  scripts/audit-fx-coverage.ts                                  23279 bytes
  scripts/bump_version.py                                       17169 bytes
  scripts/dev-with-logs.mjs                                     10955 bytes
  scripts/doctor.mjs                                             9736 bytes
  scripts/ensure-deps.mjs                                        3351 bytes
  scripts/eval-local-9b.ts                                      32459 bytes
  scripts/replay-chat-log.ts                                    12645 bytes
  scripts/research-missing-params.mjs                           20564 bytes
  scripts/research-missing-params.sh                             2581 bytes
  scripts/run-rock-suite.mjs                                    17804 bytes
  scripts/run_lmstudio_qwen.sh                                  14795 bytes
  scripts/sync-stadium-catalog.mjs                              13081 bytes
  scripts/verify-helix-e2e.ts                                  691339 bytes
  docs/000_Like a Stone.hsp                                     62651 bytes
  docs/README.md                                                 3250 bytes
  docs/helix_native_preset_configuration_000_like_a_stone.md    10547 bytes
  docs/jinha_template_for_LM_studio                              7856 bytes
  docs/physics_layer_override_user_prompts.md                    3867 bytes
  docs/preset_effect_couplings_and_recipes.md                  109505 bytes
  docs/test-presets/01_Agoura_Rock_SinglePath.hsp               12609 bytes
  docs/test-presets/02_DualCab_Ambient_Stereo.hsp               13431 bytes
  docs/test-presets/03_Parallel_Split_Rig.hsp                   12952 bytes
```

## Core Route, Storage, Settings, Logger & Suite Runner
### `app/api/chat/route.ts` (34431 bytes)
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
   86: // [hx-custom-cloud-models-v5-9a]
   87: function resolveModel(
   88:   provider: AiProvider,
   89:   clientModel?: string,
   90:   allowExplicitCustom = false
   91: ): string {
   92:   const trimmed = (clientModel ?? '').trim()
   93:   if (provider === 'local') return trimmed || 'qwen3.5'
   94:   const candidate =
   95:     trimmed ||
   96:     (provider === 'gemini'
   97:       ? process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
   98:       : provider === 'anthropic'
   99:         ? process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
  100:         : process.env.OPENAI_MODEL || 'gpt-5-mini')
  101:   const normalized = normalizeCloudModelForProvider(
  102:     provider,
  103:     candidate,
  104:     allowExplicitCustom ? { allowExplicitCustom: true } : undefined
  105:   )
  106:   if (candidate && normalized !== candidate.replace(/^models\//i, '')) {
  107:     console.log(`[chat] upgraded retired model "${candidate}" -> "${normalized}"`)
  108:   }
  109:   return normalized
  110: }
  111: 
  112: // [hx-final-polish-s1-route-fallback]
  113: async function resolveLiveLocalTarget(
  114:   baseUrl: string,
  115:   requestedModel: string
  116: ): Promise<{ baseUrl: string; model: string; hasLoadedModels: boolean }> {
  117:   const probeModels = async (candidateBase: string): Promise<string[] | null> => {
  118:     try {
  119:       const res = await fetch(`${candidateBase}/models`, {
  120:         method: 'GET',
  121:         signal: AbortSignal.timeout(1500),
  122:       })
  123:       if (!res.ok) return null
  124:       const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
  125:       if (!Array.isArray(data?.data)) return null
  126:       // [hx-tier1-stage1-route]
  127:       return data.data
  128:         .filter((m) => {
  129:           const id = String(m?.id ?? '').trim()
  130:           const typ = String(m?.type ?? '').toLowerCase()
  131:           return Boolean(id) && typ !== 'embedding' && !/(?:embed|nomic)/i.test(id)
  132:         })
  133:         .map((m) => String(m?.id ?? '').trim())
  134:     } catch {
  135:       return null
  136:     }
  137:   }
  138: 
  139:   let activeBase = baseUrl
  140:   let loaded = await probeModels(activeBase)
  141:   if (!loaded || loaded.length === 0) {
  142:     const candidates = [
  143:       (process.env.HX_ACTIVE_LOCAL_BASE_URL || '').trim(),
  144:       'http://127.0.0.1:1234/v1',
  145:       'http://127.0.0.1:1235/v1',
  146:       'http://127.0.0.1:11434/v1',
  147:     ].filter((u) => Boolean(u) && u !== activeBase)
  148:     for (const alt of candidates) {
  149:       const altModels = await probeModels(alt)
  150:       if (altModels && altModels.length > 0) {
  151:         activeBase = alt
  152:         loaded = altModels
  153:         break
  154:       }
  155:     }
  156:   }
  157: 
  158:   if (!loaded || loaded.length === 0) {
  159:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: false }
  160:   }
  161:   if (loaded.includes(requestedModel)) {
  162:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  163:   }
  164: 
  165:   const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')
  166:   const reqLow = requestedModel.toLowerCase()
  167:   const reqNorm = norm(requestedModel)
  168:   const matched = loaded.find((id) => {
  169:     const idLow = id.toLowerCase()
  170:     const idNorm = norm(id)
  171:     if (idLow.includes(reqLow) || idNorm.includes(reqNorm)) return true
  172:     if ((reqNorm === 'qwen3.5' || reqNorm === 'qwen35') && /qwen[\s_-]*3\.5/i.test(idLow)) {
  173:       return true
  174:     }
  175:     return false
  176:   })
  177:   if (matched) {
  178:     return { baseUrl: activeBase, model: matched, hasLoadedModels: true }
  179:   }
  180:   if (loaded.length === 1) {
  181:     return { baseUrl: activeBase, model: loaded[0], hasLoadedModels: true }
  182:   }
  183:   return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  184: }
  185: 
  186: export async function POST(request: NextRequest) {
  187:   console.log('[chat] request received')
  188: 
  189:   let body: Record<string, unknown>
  190:   try {
  191:     const parsedBody = await request.json()
  192:     if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
  193:       return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
  194:     }
  195:     body = parsedBody as Record<string, unknown>
  196:   } catch {
  197:     return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  198:   }
  199:   const {
  200:     messages,
  201:     currentPresetSummary: rawCurrentPresetSummary,
  202:     currentPresetDocument: rawCurrentPresetDocument,
  203:     lockStructure,
  204:     targetVersion: rawTargetVersion,
  205:     aiConfig: rawAiConfig,
  206:   } = body as Record<string, any>
  207:   const aiConfig = {
  208:     provider: rawAiConfig?.provider ?? body.provider,
  209:     model: rawAiConfig?.model ?? body.model,
  210:     apiKey: rawAiConfig?.apiKey ?? body.apiKey,
  211:     tavilyApiKey: rawAiConfig?.tavilyApiKey ?? body.tavilyApiKey,
  212:     localBaseUrl: rawAiConfig?.localBaseUrl ?? body.localBaseUrl,
  213:     webSearchMode: rawAiConfig?.webSearchMode ?? body.webSearchMode,
  214:     searxngUrl: rawAiConfig?.searxngUrl ?? body.searxngUrl,
  215:     enableFallback: rawAiConfig?.enableFallback ?? body.enableFallback,
  216:     allowLocalFallback: rawAiConfig?.allowLocalFallback ?? body.allowLocalFallback,
  217:     fallbackTargets: rawAiConfig?.fallbackTargets ?? body.fallbackTargets,
  218:     customModelsByProvider: rawAiConfig?.customModelsByProvider ?? body.customModelsByProvider,
  219:   }
  220:   // [hx-bugfix-audit-v5-7s]
  221:   // [hx-bugfix-audit-v5-7w]
  222:   const MAX_PRESET_PAYLOAD_BYTES = 2 * 1024 * 1024
  223:   if (
  224:     typeof body.currentPresetHspString === 'string' &&
  225:     Buffer.byteLength(body.currentPresetHspString, 'utf8') > MAX_PRESET_PAYLOAD_BYTES
  226:   ) {
  227:     return NextResponse.json({ error: 'Preset content exceeds 2048 KB limit' }, { status: 413 })
  228:   }
  229:   const isStructurallyValidPresetDoc = (cand: unknown): cand is HspDocument =>
  230:     Boolean(
  231:       cand &&
  232:         typeof cand === 'object' &&
  233:         !Array.isArray(cand) &&
  234:         Array.isArray((cand as Record<string, any>).preset?.flow) &&
  235:         (cand as Record<string, any>).preset.flow.length > 0 &&
  236:         (cand as Record<string, any>).preset.flow.every(
  237:           (fl: unknown) => Boolean(fl && typeof fl === 'object' && !Array.isArray(fl))
  238:         )
  239:     )
  240:   const currentPresetDocument: HspDocument | undefined = isStructurallyValidPresetDoc(
  241:     rawCurrentPresetDocument
  242:   )
  243:     ? rawCurrentPresetDocument
  244:     : typeof body.currentPresetHspString === 'string' && body.currentPresetHspString.includes('{')
  245:       ? (() => {
  246:           try {
  247:             const parsed: unknown = JSON.parse(
  248:               body.currentPresetHspString.slice(body.currentPresetHspString.indexOf('{'))
  249:             )
  250:             return isStructurallyValidPresetDoc(parsed) ? parsed : undefined
  251:           } catch {
  252:             return undefined
  253:           }
  254:         })()
  255:       : undefined
  256:   const currentPresetSummary =
  257:     rawCurrentPresetSummary ??
  258:     (currentPresetDocument &&
  259:     typeof currentPresetDocument === 'object' &&
  260:     Array.isArray(currentPresetDocument.preset?.flow)
  261:       ? (() => {
  262:           const flows = (currentPresetDocument.preset.flow as unknown as Array<Record<string, Record<string, unknown>>>).map(
  263:             (fl, flowIndex) => {
  264:               const entries = Object.entries(fl ?? {})
  265:                 .filter(([, blk]) => blk && typeof blk === 'object')
  266:                 .map(([blockKey, blk]) => {
  267:                   const rawSlots = Array.isArray(blk.slot)
  268:                     ? (blk.slot as Array<Record<string, unknown>>)
  269:                     : []
  270:                   const enObj = blk['@enabled'] as Record<string, unknown> | boolean | undefined
  271:                   const blkEnabled =
  272:                     typeof enObj === 'boolean'
  273:                       ? enObj
  274:                       : enObj && typeof enObj === 'object' && typeof enObj.value === 'boolean'
  275:                         ? enObj.value
  276:                         : true
  277:                   const blkType = String(blk.type ?? 'fx')
  278:                   const rawTrails = (
  279:                     blk.harness as { params?: { Trails?: { value?: unknown } } } | undefined
  280:                   )?.params?.Trails?.value
  281:                   return {
  282:                     flowIndex,
  283:                     blockKey,
  284:                     type: blkType,
  285:                     path: (Number(blk.path ?? 0) === 1 ? 1 : 0) as 0 | 1,
  286:                     position: Number(blk.position ?? 0),
  287:                     enabled: blkEnabled,
  288:                     ...(typeof rawTrails === 'boolean' ? { trails: rawTrails } : {}),
  289:                     ...(typeof blk.endpoint === 'string' && blk.endpoint ? { endpoint: blk.endpoint } : {}),
  290:                     ...(typeof blk.branch === 'string' && blk.branch ? { branch: blk.branch } : {}),
  291:                     slots: rawSlots.map((s) => {
  292:                       const modelId = String(s?.model ?? '')
  293:                       const catalogEntry = getModel(modelId)
  294:                       const resolvedCat =
  295:                         catalogEntry?.category ??
  296:                         (blkType === 'cab' || blkType === 'ir' || isLegacyPre350CabModelId(modelId)
  297:                           ? 'cab'
  298:                           : blkType === 'amp'
  299:                             ? 'amp'
  300:                             : blkType === 'split' || blkType === 'join' || blkType === 'input' || blkType === 'output'
  301:                               ? 'routing'
  302:                               : 'unknown')
  303:                       const rawParams =
  304:                         s && typeof s.params === 'object' && s.params
  305:                           ? (s.params as Record<string, unknown>)
  306:                           : {}
  307:                       const flatParams: Record<string, number | boolean | string> = {}
  308:                       for (const [pk, pv] of Object.entries(rawParams)) {
  309:                         const v =
  310:                           pv && typeof pv === 'object' && 'value' in (pv as Record<string, unknown>)
  311:                             ? (pv as Record<string, unknown>).value
  312:                             : pv
  313:                         if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
  314:                           flatParams[pk] = v
  315:                         }
  316:                       }
  317:                       return {
  318:                         modelId,
  319:                         category: resolvedCat,
  320:                         enabled: typeof s?.['@enabled'] === 'boolean' ? Boolean(s['@enabled']) : blkEnabled,
  321:                         params: flatParams,
  322:                       }
  323:                     }),
  324:                   }
  325:                 })
  326:                 .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))
  327:               return { flowIndex, blocks: entries }
  328:             }
  329:           )
  330:           // [hx-bugfix-audit-v5-7v]
  331:           const rawSnaps = Array.isArray(currentPresetDocument.preset?.snapshots)
  332:             ? (currentPresetDocument.preset.snapshots as unknown as Array<Record<string, unknown>>)
  333:             : []
  334:           return {
  335:             name: String(currentPresetDocument.meta?.name ?? 'Attached Preset'),
  336:             deviceId: Number(currentPresetDocument.meta?.device_id ?? 2490624),
  337:             tempo: Number(currentPresetDocument.preset?.params?.tempo ?? 120),
  338:             activeSnapshot: Number(currentPresetDocument.preset?.params?.activesnapshot ?? 0),
  339:             outputLevel:
  340:               typeof currentPresetDocument.preset?.params?.outputlevel === 'number'
  341:                 ? currentPresetDocument.preset.params.outputlevel
  342:                 : 0,
  343:             snapshots: rawSnaps.map((s, index) => ({
  344:               index,
  345:               name: String(s?.name ?? `Snapshot ${index + 1}`),
  346:               valid: typeof s?.valid === 'boolean' ? s.valid : true,
  347:             })),
  348:             flows,
  349:             topology: analyzePresetTopology(flows as unknown as Parameters<typeof analyzePresetTopology>[0]),
  350:           }
  351:         })()
  352:       : null)
  353: 
  354:   const availableVersions = getAvailableVersions()
  355:   const defaultVersion = getDefaultVersion()
  356:   const normalizedReqVersion =
  357:     typeof rawTargetVersion === 'string' ? normalizeStadiumVersion(rawTargetVersion) : ''
  358:   const targetVersion =
  359:     normalizedReqVersion && availableVersions.includes(normalizedReqVersion)
  360:       ? normalizedReqVersion
  361:       : defaultVersion
  362: 
  363:   if (!Array.isArray(messages) || messages.length === 0) {
  364:     return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  365:   }
  366: 
  367:   const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = []
  368:   for (const rawMsg of messages) {
  369:     if (
  370:       !rawMsg ||
  371:       typeof rawMsg !== 'object' ||
  372:       (rawMsg.role !== 'user' && rawMsg.role !== 'assistant') ||
  373:       typeof rawMsg.content !== 'string'
  374:     ) {
  375:       return NextResponse.json(
  376:         { error: 'Each message must have role ("user"|"assistant") and string content' },
  377:         { status: 400 }
  378:       )
  379:     }
  380:     cleanMessages.push({ role: rawMsg.role, content: rawMsg.content })
  381:   }
  382: 
  383:   const provider = resolveProvider(
  384:     aiConfig?.provider,
  385:     Boolean((rawAiConfig?.localBaseUrl ?? body.localBaseUrl) && !(rawAiConfig?.apiKey ?? body.apiKey))
  386:   )
  387:   const rawUserPrompt = stripPresetContext(
  388:     [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  389:   )
  390:   const acousticIntent = detectAcousticGuitarIntent(rawUserPrompt)
  391: 
  392:   if (currentPresetSummary && cleanMessages.length > 0) {
  393:     if (!currentPresetSummary.topology && Array.isArray(currentPresetSummary.flows)) {
  394:       currentPresetSummary.topology = analyzePresetTopology(currentPresetSummary.flows)
  395:     }
  396:     const lastIdx = cleanMessages.length - 1
  397:     if (cleanMessages[lastIdx].role === 'user') {
  398:       const resolvedClarification = resolveClarificationFollowUp(
  399:         cleanMessages,
  400:         currentPresetSummary
  401:       )
  402:       const recentUserText = cleanMessages
  403:         .filter((m) => m.role === 'user')
  404:         .slice(-2)
  405:         .map((m) => stripPresetContext(m.content))
  406:         .join('\n')
  407:       const wantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserText)
  408:       // [hx-tone-lookup-qa-v5-7m]
  409:       const latestUserOnlyForLookup = stripPresetContext(
  410:         [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  411:       )
  412:       const isToneLookupOnlyTurn = isToneLookupOnlyRequest(latestUserOnlyForLookup)
  413: 
  414:       const lockNote = isToneLookupOnlyTurn
  415:         ? ''
  416:         : lockStructure
  417:         ? '\n[lockStructure=true: Use modify_helix_template ONLY (no model field; OMIT slotIndex except 0 or 1 on dual-cab blocks). You may call search_rig_tone AT MOST ONCE (combine rig+tuning+BPM) and get_helix_model_params ONCE for <=6 models ALREADY IN THE LOCKED PRESET (never fetch unlocked replacement models; use exact schema param names like Presence/ODSwitch/ODLevel/MidSwitch/Predelay, keep HD2_AmpGSG100 Master<=0.55, set enabled:false on inherited Wah/Tremolo/Delay blocks that do not fit the requested song, and for out-of-phase or pickup-voicing tones enable a bypassed EQ block like HX2_EQParametricStereo instead of leaving an inherited Wah ON). Keep structure, models, input/output, join bypass, and stereo pan/balance intact (exception: when the user requests a dry-only signal / turning off wet signals, Split blocks feeding time-based delay/reverb paths with no active non-time-based blocks may be turned off along with those time-based FX, whereas splits with active non-time-based blocks stay ON); update processing @enabled states, parameters (including non-structural split/join RouteTo/Frequency/Threshold/A Level/B Level when needed), and name/tempo (pass song BPM). Note: VIC_DelayPolySustain is freeze/sustain, NOT an echo delay (use HD2_DelayCrissCrossStereo for echo). Whammy pitch uses whole-integer relative semitones (0=original pitch, -1=Eb, -2=D, +24=+2oct) with ONE of Heel/Toe anchored at 0 unless symmetric floating bar was explicitly requested. Report song tuning, never silently enable pitch unless asked, note locked-amp headroom limits honestly, and report ONLY saved finalBlocks.]'
  418:         : '\n[lockStructure=false (Unlocked Preset Edit — NOTHING IS LOCKED): Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset\'s amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. HD2_AmpGSG100), SWAP the amp block (e.g. b08) by passing "model": "<exactVerifiedModelId>" inside updates[] (omitting "model" leaves the old model unchanged!). To insert or remove Split (P35_AppDSPSplitY/AB/XOver/Dyn), Merge (P35_AppDSPJoin), or parallel path: 1 (Path B) blocks directly on the active preset without regenerating from scratch, pass insertBlocks (with initial DSP params inline inside insertBlocks[].params—never put Path B Mix: 1.0 onto an existing Path A block in updates[]) and/or removeBlocks in modify_helix_template. Search by short 1-2 word real gear keyword + category (e.g. query: "JCM800", category: "amp"), NOT vendor prefixes ("Agoura_Amp"/"HD2_Amp") or models already in the preset. OMIT slotIndex except 0 or 1 on dual-cab blocks. Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo. Whammy pitch uses whole-integer relative semitones with ONE of Heel/Toe at 0 unless symmetric floating bar was explicitly requested. Workflow: (1) search_rig_tone ONCE only for artist/song tones (skip when gear/routing is explicit), (2) batch search_helix_models in ONE turn, (3) get_helix_model_params once for up to 10 models (including replacement amp), (4) modify_helix_template ONCE for 1-6 changed blocks. FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure. Report ONLY saved finalBlocks.]'
  419: 
  420:       const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
  421:       let duplicateNote = ''
  422:       if (duplicateGroups.length > 0) {
  423:         const famSummary = duplicateGroups
  424:           .map(
  425:             (g) =>
  426:               `${g.category}: ${g.blocks
  427:                 .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
  428:                 .join(', ')}`
  429:           )
  430:           .join(' | ')
  431:         if (resolvedClarification) {
  432:           const chosenDesc = resolvedClarification.selectedBlocks
  433:             .map((b) => `${b.flowIndex}:${b.blockKey} (${b.modelId})`)
  434:             .join(', ')
  435:           const pitchGuidance =
  436:             resolvedClarification.category === 'pitch'
  437:               ? wantsSymmetricWhammy
  438:                 ? ' Set equal opposite integer Heel/Toe offsets (e.g. -12/+12) with Pedal/Position=0.5 (center unison) and Mix: 1.0.'
  439:                 : ' Set Mix: 1.0 and whole-integer relative semitones with ONE of Heel/Toe at 0 (original pitch) and the other at the target shift (e.g. -1 for Eb, -2 for D Std, +24 for +2 oct), parking Pedal/Position on the shifted endpoint.'
  440:               : ''
  441:           const priorCue = resolvedClarification.priorUserRequest
  442:             ? ` ALSO apply all remaining song/name/tempo/amp/FX tweaks from the prior request: "${resolvedClarification.priorUserRequest}".`
  443:             : ''
  444:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Clarification Resolved]: User chose ${chosenDesc}. DO NOT repeat the clarification question—call modify_helix_template IMMEDIATELY enabling ONLY the chosen block(s) and keeping sibling variations untouched.${pitchGuidance}${priorCue}`
  445:         } else {
  446:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling, leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments in the same modify_helix_template call. If the user asks to enable/disable/tweak a duplicate family WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask which specific block they mean.`
  447:         }
  448:       }
  449: 
  450:       const symmetricWhammyNote = wantsSymmetricWhammy
  451:         ? '\n[Symmetric Floating Whammy Bar Requested]: User explicitly requested equally distributed symmetric Heel/Toe pitch offsets centered at original pitch (0 semitones). Set Heel/HeelShift = -N, Toe/ToeShift = +N (whole integers within model bounds), Pedal/Position = 0.5 (50% center unison), and Mix = 1.0.'
  452:         : ''
  453: 
  454:       const wantsWdw = userRequestsWdwTopology(recentUserText)
  455:       const hasExistingWdwSkeleton = Boolean(currentPresetSummary.topology?.isWdwFamily)
  456:       const f0SplitModel =
  457:         currentPresetSummary.flows?.[0]?.blocks?.find((b: DecodedBlockSummary) => b.type === 'split')?.slots?.[0]?.modelId ?? ''
  458:       const f0SplitHint =
  459:         f0SplitModel === 'P35_AppDSPSplitAB'
  460:           ? ' (plus Path 1 [flowIndex:0] Split A/B RouteTo if needed)'
  461:           : ' (leave Path 1 [flowIndex:0] Split Y untouched—it already splits evenly and has no RouteTo param)'
  462:       const wdwConversionNote = !wantsWdw
  463:         ? ''
  464:         : hasExistingWdwSkeleton
  465:           ? `\n[W/D/W Conversion Requested]: Keep Path 1 (flowIndex:0) dry-core blocks (Wah, Drive, Amp, Dual Cab) UNTOUCHED unless explicitly asked to change them—send updates ONLY for Path 2 (flowIndex:1) blocks${f0SplitHint}. On stereo dual delays (e.g. HD2_DelayCrissCrossStereo), set TempoSync1: true, TempoSync2: true, SyncSelect1 (6=1/4, 8=1/8D, 9=1/8, 12=1/16) with PanA: 0 (Left), SyncSelect2 with PanB: 1 (Right), Headroom (dB, e.g. 0), Trails: true, Mix: 1.0, and Level (dB, e.g. -6).`
  466:           : lockStructure
  467:             ? `\n[Locked Topology Boundary]: Active preset uses "${currentPresetSummary.topology?.shortBadge ?? '1-Flow Serial'}" routing without a 2-flow, 3-bus W/D/W split skeleton. Converting it to Wet/Dry/Wet requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host outputs—DO NOT call modify_helix_template; tell the user directly to uncheck Lock Structure and re-send the request.`
  468:             : '\n[Unlocked Topology Rebuild -> W/D/W]: Active preset lacks a 2-flow, 3-bus W/D/W skeleton and lockStructure=false. Call generate_helix_preset with topology: "wdw", carrying over the active preset\'s amp, cab, drives, and tempo to rebuild it into a 2-flow, 3-bus Kill-Dry W/D/W rig.'
  469: 
  470:       const serializedPresetContext =
  471:         provider === 'local'
  472:           ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
  473:           : JSON.stringify(currentPresetSummary)
  474:       cleanMessages[lastIdx] = {
  475:         ...cleanMessages[lastIdx],
  476:         content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}${symmetricWhammyNote}${wdwConversionNote}`,
  477:       }
  478:     }
  479:   }
  480:   const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  481:   const rawCustomMap =
  482:     aiConfig?.customModelsByProvider && typeof aiConfig.customModelsByProvider === 'object'
  483:       ? (aiConfig.customModelsByProvider as Record<string, unknown>)
  484:       : undefined
  485:   const rawCustomForProv = rawCustomMap ? rawCustomMap[provider] : undefined
  486:   const isExplicitCustomModel = Boolean(
  487:     typeof aiConfig?.model === 'string' &&
  488:       aiConfig.model.trim() &&
  489:       Array.isArray(rawCustomForProv) &&
  490:       (rawCustomForProv as unknown[]).some(
  491:         (m: unknown) =>
  492:           typeof m === 'string' &&
  493:           m.trim().replace(/^models\//i, '').toLowerCase() ===
  494:             String(aiConfig.model).trim().replace(/^models\//i, '').toLowerCase()
  495:       )
  496:   )
  497:   let model = resolveModel(provider, aiConfig?.model, isExplicitCustomModel)
  498:   const tavilyApiKey = (
  499:     (aiConfig?.tavilyApiKey ?? '').trim() ||
  500:     (process.env.TAVILY_API_KEY ?? '').trim()
  501:   )
  502:   const webSearchMode: WebSearchMode = aiConfig?.webSearchMode ?? 'auto'
  503:   const searxngUrl = (aiConfig?.searxngUrl ?? 'http://127.0.0.1:8080').trim()
  504: 
  505:   let localBaseUrl: string | undefined
  506:   if (provider === 'local') {
  507:     try {
  508:       localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
  509:     } catch (err) {
  510:       return NextResponse.json(
  511:         { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
  512:         { status: 400 }
  513:       )
  514:     }
  515:     const resolvedLocal = await resolveLiveLocalTarget(localBaseUrl, model)
  516:     localBaseUrl = resolvedLocal.baseUrl
  517:     model = resolvedLocal.model
  518:   }
  519: 
  520:   if (!apiKey && provider !== 'local') {
  521:     return NextResponse.json(
  522:       {
  523:         error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
  524:       },
  525:       { status: 400 }
  526:     )
  527:   }
  528: 
  529:   console.log(
  530:     `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
  531:   )
  532: 
  533:   const reqStartMs = Date.now()
  534:   const recordedTools: RecordedToolCall[] = []
  535:   const inputSummaryMeta = currentPresetSummary
  536:     ? {
  537:         name: String(currentPresetSummary.name ?? ''),
  538:         tempo: Number(currentPresetSummary.tempo ?? 120),
  539:         ...(currentPresetSummary.topology?.shortBadge
  540:           ? { topology: String(currentPresetSummary.topology.shortBadge) }
  541:           : {}),
  542:       }
  543:     : null
  544: 
  545:   const secondaryTargets: CloudFallbackTarget[] = []
  546:   if (provider !== 'local' && aiConfig.enableFallback !== false) {
  547:     if (Array.isArray(aiConfig.fallbackTargets)) {
  548:       for (const ft of aiConfig.fallbackTargets as Array<Record<string, unknown>>) {
  549:         if (!ft || typeof ft !== 'object') continue
  550:         const fp = resolveProvider(String(ft.provider ?? ''))
  551:         const fm = resolveModel(fp, typeof ft.model === 'string' ? ft.model : undefined)
  552:         const fk = resolveApiKey(fp, typeof ft.apiKey === 'string' ? ft.apiKey : undefined)
  553:         if (fp === 'local') {
  554:           try {
  555:             const fbBase = normalizeLocalBaseUrl(
  556:               typeof ft.localBaseUrl === 'string' ? ft.localBaseUrl : aiConfig.localBaseUrl
  557:             )
  558:             const live = await resolveLiveLocalTarget(fbBase, fm)
  559:             secondaryTargets.push({
  560:               provider: 'local',
  561:               model: live.model,
  562:               apiKey: 'local-llm',
  563:               localBaseUrl: live.baseUrl,
  564:             })
  565:           } catch {
  566:             // ignore invalid local fallback URL
  567:           }
  568:         } else if (fk) {
  569:           secondaryTargets.push({ provider: fp, model: fm, apiKey: fk })
  570:         }
  571:       }
  572:     }
  573:     for (const altProv of ['gemini', 'openai', 'anthropic'] as const) {
  574:       if (altProv === provider) continue
  575:       const envKey = resolveApiKey(altProv)
  576:       if (envKey) {
  577:         secondaryTargets.push({
  578:           provider: altProv,
  579:           model: resolveModel(altProv),
  580:           apiKey: envKey,
  581:         })
  582:       }
  583:     }
  584:     if (aiConfig.allowLocalFallback === true) {
  585:       try {
  586:         const candLocalBase = normalizeLocalBaseUrl(
  587:           aiConfig.localBaseUrl || 'http://127.0.0.1:1234/v1'
  588:         )
  589:         const live = await resolveLiveLocalTarget(candLocalBase, 'qwen3.5')
  590:         if (live.hasLoadedModels) {
  591:           secondaryTargets.push({
  592:             provider: 'local',
  593:             model: live.model,
  594:             apiKey: 'local-llm',
  595:             localBaseUrl: live.baseUrl,
  596:           })
  597:         }
  598:       } catch {
  599:         // ignore offline local fallback
  600:       }
  601:     }
  602:   }
  603: 
  604:   try {
  605:     const result = await runChat({
  606:       messages: cleanMessages,
  607:       provider,
  608:       model,
  609:       allowExplicitCustomModel: isExplicitCustomModel,
  610:       apiKey,
  611:       tavilyApiKey,
  612:       localBaseUrl,
  613:       webSearchMode,
  614:       searxngUrl,
  615:       enableCloudFallback: aiConfig.enableFallback !== false,
  616:       secondaryTargets,
  617:       onFallbackAttemptReset: () => {
  618:         recordedTools.length = 0
  619:       },
  620:       systemInstruction: `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.${userMentionsIntroLicense(rawUserPrompt) ? '\n- **Helix Stadium Native Intro License Active**: Omit all Pitch/Synth, Wah/Filter, and Volume/Pan (HD2_VolPan*) models—those categories are disabled in the free Intro version.' : ''}${selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary))}${buildAcousticSimSystemPromptDirective(acousticIntent, Boolean(currentPresetSummary), Boolean(lockStructure))}`,
  621:       currentPresetDocument: currentPresetDocument ?? undefined,
  622:       lockStructure: Boolean(lockStructure),
  623:       targetVersion,
  624:       onToolExecuted: ({ name, input, output, durationMs }) => {
  625:         const { ok, summary } = summarizeToolOutputForLog(name, output)
  626:         recordedTools.push({
  627:           seq: recordedTools.length + 1,
  628:           name,
  629:           input,
  630:           durationMs,
  631:           ok,
  632:           outputSummary: summary,
  633:         })
  634:       },
  635:     })
  636: 
  637:     const effectiveProvider = result.activeProvider ?? provider
  638:     const effectiveModel = result.activeModel ?? model
  639: 
  640:     if (result.hsp?.summary) {
  641:       result.hsp.sonicLint = lintDecodedPresetSummary(result.hsp.summary, {
  642:         userPrompt: rawUserPrompt,
  643:       })
  644:       // [hx-hardening-v5-7r-s4]
  645:       if (!result.hsp.presetInfo && result.hsp.document) {
  646:         result.hsp.presetInfo = buildPresetInfoMetadata(result.hsp.document, {
  647:           userPrompt: rawUserPrompt,
  648:         })
  649:       }
  650:     }
  651: 
  652:     writeChatDebugLog({
  653:       provider: effectiveProvider,
  654:       model: effectiveModel,
  655:       ...(result.fallbackUsed
  656:         ? {
  657:             requestedProvider: provider,
  658:             requestedModel: model,
  659:             fallbackUsed: true,
  660:             fallbackEvents: (result.fallbackEvents ?? []) as unknown as Array<Record<string, unknown>>,
  661:           }
  662:         : {}),
  663:       targetVersion,
  664:       lockStructure: Boolean(lockStructure),
  665:       webSearchMode,
  666:       ...(localBaseUrl ? { localBaseUrl } : {}),
  667:       ...(webSearchMode === 'searxng' ? { searxngUrl } : {}),
  668:       userPrompt: rawUserPrompt,
  669:       messageCount: cleanMessages.length,
  670:       inputPresetSummary: inputSummaryMeta,
  671:       inputPresetDocument: currentPresetDocument ?? null,
  672:       toolCalls: recordedTools,
  673:       outputPreset: result.hsp
  674:         ? {
  675:             filename: result.hsp.filename,
  676:             name: result.hsp.summary.name,
  677:             tempo: result.hsp.summary.tempo,
  678:             ...(result.hsp.summary.topology?.shortBadge
  679:               ? { topology: result.hsp.summary.topology.shortBadge }
  680:               : {}),
  681:             blockCount: result.hsp.summary.flows.reduce((s, f) => s + f.blocks.length, 0),
  682:             ...(result.hsp.sonicLint
  683:               ? {
  684:                   sonicLint: {
  685:                     score: result.hsp.sonicLint.score,
  686:                     grade: result.hsp.sonicLint.grade,
  687:                     categoryScores: result.hsp.sonicLint.categoryScores,
  688:                     findingsCount: result.hsp.sonicLint.findings.length,
  689:                     findings: result.hsp.sonicLint.findings.map((fn) => ({
  690:                       id: fn.id,
  691:                       severity: fn.severity,
  692:                       category: fn.category,
  693:                       ...(fn.blockRef ? { blockRef: fn.blockRef } : {}),
  694:                       message: fn.message,
  695:                     })),
  696:                   },
  697:                 }
  698:               : {}),
  699:           }
  700:         : null,
  701:       assistantMessage: result.message,
  702:       sourcesCount: result.sources?.length ?? 0,
  703:       totalDurationMs: Date.now() - reqStartMs,
  704:     })
  705: 
  706:     console.log('[chat] done')
  707:     return NextResponse.json(result)
  708:   } catch (err) {
  709:     console.error('[chat] error:', err)
  710:     const message = err instanceof Error ? err.message : 'Internal server error'
  711:     writeChatDebugLog({
  712:       provider,
  713:       model,
  714:       targetVersion,
  715:       lockStructure: Boolean(lockStructure),
  716:       webSearchMode,
  717:       ...(localBaseUrl ? { localBaseUrl } : {}),
  718:       userPrompt: rawUserPrompt,
  719:       messageCount: cleanMessages.length,
  720:       inputPresetSummary: inputSummaryMeta,
  721:       inputPresetDocument: currentPresetDocument ?? null,
  722:       toolCalls: recordedTools,
  723:       error: message,
  724:       totalDurationMs: Date.now() - reqStartMs,
  725:     })
  726:     return NextResponse.json({ error: message }, { status: 500 })
  727:   }
  728: }
```

### `lib/types.ts` (2509 bytes)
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
   18:   // [hx-custom-cloud-models-v5-9a]
   19:   customModelsByProvider?: Partial<Record<AiProvider, string[]>>
   20: }
   21: 
   22: export interface Message {
   23:   role: 'user' | 'assistant'
   24:   content: string
   25: }
   26: 
   27: export interface DecodedBlockSummary {
   28:   blockKey: string
   29:   type: string
   30:   path: 0 | 1
   31:   position: number
   32:   enabled: boolean
   33:   trails?: boolean
   34:   endpoint?: string
   35:   branch?: string
   36:   slots: Array<{
   37:     modelId: string
   38:     category: string
   39:     params: Record<string, number | boolean | string>
   40:   }>
   41: }
   42: 
   43: export interface DecodedFlowSummary {
   44:   flowIndex: number
   45:   blocks: DecodedBlockSummary[]
   46: }
   47: 
   48: export interface DecodedPresetSummary {
   49:   name: string
   50:   deviceId: number
   51:   tempo: number
   52:   activeSnapshot: number
   53:   outputLevel?: number
   54:   snapshots: Array<{ index: number; name: string; valid: boolean }>
   55:   flows: DecodedFlowSummary[]
   56:   topology?: PresetTopologySummary
   57: }
   58: 
   59: 
   60: // [hx-hardening-v5-7r-s4]
   61: export interface HspPresetFocusBlock {
   62:   flow: number
   63:   path: 0 | 1
   64:   position: number
   65:   blockKey: string
   66:   modelId: string
   67: }
   68: 
   69: export interface HspPresetInfoMetadata {
   70:   presetName: string
   71:   tempo: number
   72:   tuning: string
   73:   recommendedGuitar: string
   74:   stereoMode: 'True Stereo' | 'Wet/Dry/Wet (3-Bus Stereo)' | 'Mono'
   75:   dawInsert: 'Mono -> Stereo (recommended)' | 'Mono -> Mono'
   76:   focusBlock: HspPresetFocusBlock | null
   77:   performanceControls: string[]
   78: }
   79: 
   80: export interface HspPresetResult {
   81:   filename: string
   82:   hspString: string
   83:   summary: DecodedPresetSummary
   84:   document?: HspDocument
   85:   sonicLint?: SonicLintReport
   86:   presetInfo?: HspPresetInfoMetadata
   87: }
   88: 
   89: export interface ChatMessage extends Message {
   90:   id: string
   91:   hsp?: HspPresetResult
   92:   sources?: { title: string; url: string }[]
   93: }
   94: 
   95: export interface LibraryPresetItem {
   96:   id: string
   97:   presetName: string
   98:   filename: string
   99:   timestamp: number
  100:   hsp: HspPresetResult
  101: }
  102: 
  103: export interface Conversation {
  104:   id: string
  105:   title: string
  106:   messages: ChatMessage[]
  107:   lastHsp: HspPresetResult | null
  108:   createdAt: number
  109:   updatedAt: number
  110: }
```

### `lib/storage.ts` (15178 bytes)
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
   39: // [hx-custom-cloud-models-v5-9a]
   40: export function migrateDeprecatedModelId(
   41:   provider: string,
   42:   model?: string,
   43:   options?: { allowExplicitCustom?: boolean }
   44: ): string {
   45:   const cleaned = (model ?? '').trim().replace(/^models\//i, '')
   46:   if (options?.allowExplicitCustom && cleaned) {
   47:     return cleaned
   48:   }
   49:   if (provider === 'gemini') {
   50:     if (!cleaned || /^gemini-(?:1\.|2\.[05]|3\.5)/i.test(cleaned)) {
   51:       return DEFAULT_MODEL_BY_PROVIDER.gemini
   52:     }
   53:   }
   54:   return cleaned || getDefaultModelForProvider(provider)
   55: }
   56: 
   57: export function sanitizeCustomModelsByProvider(raw: unknown): Partial<Record<AiProvider, string[]>> {
   58:   if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
   59:   const out: Partial<Record<AiProvider, string[]>> = {}
   60:   const allowed: AiProvider[] = ['gemini', 'anthropic', 'openai', 'local']
   61:   for (const prov of allowed) {
   62:     const arr = (raw as Record<string, unknown>)[prov]
   63:     if (!Array.isArray(arr)) continue
   64:     const seen = new Set<string>()
   65:     const cleanList: string[] = []
   66:     for (const item of arr) {
   67:       if (typeof item !== 'string') continue
   68:       const slug = item.trim().replace(/^models\//i, '')
   69:       if (!slug) continue
   70:       const low = slug.toLowerCase()
   71:       if (seen.has(low)) continue
   72:       seen.add(low)
   73:       cleanList.push(slug)
   74:       if (cleanList.length >= 25) break
   75:     }
   76:     if (cleanList.length > 0) out[prov] = cleanList
   77:   }
   78:   return out
   79: }
   80: 
   81: function safeLocalStorageSet(key: string, value: string): boolean {
   82:   if (typeof window === 'undefined') return false
   83:   try {
   84:     localStorage.setItem(key, value)
   85:     return true
   86:   } catch {
   87:     return false
   88:   }
   89: }
   90: 
   91: function safeLocalStorageRemove(key: string): void {
   92:   if (typeof window === 'undefined') return
   93:   try {
   94:     localStorage.removeItem(key)
   95:   } catch {
   96:     /* ignore storage access errors */
   97:   }
   98: }
   99: 
  100: function stripDocumentFromHsp(hsp: HspPresetResult): HspPresetResult {
  101:   if (!hsp.document) return hsp
  102:   const { document: _omitted, ...rest } = hsp
  103:   return rest
  104: }
  105: 
  106: // [hx-bugfix-audit-v5-7s]
  107: export function rehydrateHspDocument(hsp: HspPresetResult): HspPresetResult {
  108:   if (!hsp || hsp.document || typeof hsp.hspString !== 'string') return hsp
  109:   const braceIdx = hsp.hspString.indexOf('{')
  110:   if (braceIdx < 0) return hsp
  111:   try {
  112:     const parsedDoc = JSON.parse(hsp.hspString.slice(braceIdx)) as HspDocument
  113:     if (parsedDoc && typeof parsedDoc === 'object' && Array.isArray(parsedDoc.preset?.flow)) {
  114:       return { ...hsp, document: parsedDoc }
  115:     }
  116:   } catch {
  117:     /* ignore malformed hspString */
  118:   }
  119:   return hsp
  120: }
  121: 
  122: export const DEFAULT_AI_SETTINGS: AiSettings = {
  123:   provider: 'gemini',
  124:   model: 'gemini-4-hydrogen',
  125:   apiKey: '',
  126:   tavilyApiKey: '',
  127:   localBaseUrl: 'http://127.0.0.1:1234/v1',
  128:   webSearchMode: 'auto',
  129:   searxngUrl: 'http://127.0.0.1:8080',
  130:   // [hx-bugfix-audit-v5-7s]
  131:   targetVersion: '1.4.0',
  132: }
  133: 
  134: export function getAiSettings(): AiSettings {
  135:   if (typeof window === 'undefined') return DEFAULT_AI_SETTINGS
  136:   try {
  137:     const raw = localStorage.getItem(AI_SETTINGS_KEY)
  138:     if (!raw) return DEFAULT_AI_SETTINGS
  139:     const parsed = JSON.parse(raw)
  140:     const provider: AiProvider =
  141:       parsed?.provider === 'gemini' ||
  142:       parsed?.provider === 'anthropic' ||
  143:       parsed?.provider === 'openai' ||
  144:       parsed?.provider === 'local'
  145:         ? parsed.provider
  146:         : 'gemini'
  147:     const webSearchMode =
  148:       parsed?.webSearchMode === 'auto' ||
  149:       parsed?.webSearchMode === 'tavily' ||
  150:       parsed?.webSearchMode === 'duckduckgo' ||
  151:       parsed?.webSearchMode === 'searxng' ||
  152:       parsed?.webSearchMode === 'off'
  153:         ? parsed.webSearchMode
  154:         : 'auto'
  155:     const customModelsByProvider = sanitizeCustomModelsByProvider(parsed?.customModelsByProvider)
  156:     const savedProvModels: string[] = customModelsByProvider[provider] ?? []
  157:     const rawSavedSlug =
  158:       typeof parsed?.model === 'string' ? parsed.model.trim().replace(/^models\//i, '') : ''
  159:     const isExplicitSavedCustom = Boolean(
  160:       rawSavedSlug &&
  161:         savedProvModels.some((m: string) => m.toLowerCase() === rawSavedSlug.toLowerCase())
  162:     )
  163:     return {
  164:       provider,
  165:       model: rawSavedSlug
  166:         ? migrateDeprecatedModelId(provider, rawSavedSlug, {
  167:             allowExplicitCustom: isExplicitSavedCustom,
  168:           })
  169:         : getDefaultModelForProvider(provider),
  170:       apiKey: typeof parsed?.apiKey === 'string' ? parsed.apiKey : '',
  171:       tavilyApiKey: typeof parsed?.tavilyApiKey === 'string' ? parsed.tavilyApiKey : '',
  172:       localBaseUrl:
  173:         typeof parsed?.localBaseUrl === 'string' && parsed.localBaseUrl.trim()
  174:           ? parsed.localBaseUrl.trim()
  175:           : DEFAULT_AI_SETTINGS.localBaseUrl,
  176:       webSearchMode,
  177:       searxngUrl:
  178:         typeof parsed?.searxngUrl === 'string' && parsed.searxngUrl.trim()
  179:           ? parsed.searxngUrl.trim()
  180:           : DEFAULT_AI_SETTINGS.searxngUrl,
  181:       targetVersion:
  182:         typeof parsed?.targetVersion === 'string' && parsed.targetVersion.trim()
  183:           ? parsed.targetVersion.trim()
  184:           : DEFAULT_AI_SETTINGS.targetVersion,
  185:       customModelsByProvider,
  186:     }
  187:   } catch {
  188:     return DEFAULT_AI_SETTINGS
  189:   }
  190: }
  191: 
  192: export function saveAiSettings(settings: AiSettings): void {
  193:   safeLocalStorageSet(AI_SETTINGS_KEY, JSON.stringify(settings))
  194: }
  195: 
  196: export function getGpOscSettings(): GpOscSettings {
  197:   if (typeof window === 'undefined') return DEFAULT_GP_OSC_SETTINGS
  198:   try {
  199:     const raw = localStorage.getItem(GP_OSC_SETTINGS_KEY)
  200:     if (!raw) return DEFAULT_GP_OSC_SETTINGS
  201:     const parsed = JSON.parse(raw)
  202:     // [hx-gp-osc-verify-v5-8a-s2]
  203:     const rawPort = Number(parsed?.port)
  204:     const rawReplyPort = Number(parsed?.replyPort)
  205:     return {
  206:       host: typeof parsed?.host === 'string' && parsed.host.trim() ? parsed.host.trim() : DEFAULT_GP_OSC_SETTINGS.host,
  207:       port: Number.isInteger(rawPort) && rawPort >= 1024 && rawPort <= 65535 ? rawPort : DEFAULT_GP_OSC_SETTINGS.port,
  208:       replyPort:
  209:         Number.isInteger(rawReplyPort) && rawReplyPort >= 1024 && rawReplyPort <= 65535
  210:           ? rawReplyPort
  211:           : (DEFAULT_GP_OSC_SETTINGS.replyPort ?? DEFAULT_GP_OSC_REPLY_PORT),
  212:       verifyDelivery: parsed?.verifyDelivery !== false,
  213:       sendTempo: parsed?.sendTempo === true,
  214:       variationIndex:
  215:         typeof parsed?.variationIndex === 'number' && Number.isInteger(parsed.variationIndex) && parsed.variationIndex >= 0
  216:           ? parsed.variationIndex
  217:           : null,
  218:       pushMode: parsed?.pushMode === 'full' ? 'full' : 'diff',
  219:       batchSize: clampGpBatchSize(parsed?.batchSize),
  220:       batchDelayMs: clampGpBatchDelayMs(parsed?.batchDelayMs),
  221:       bindings: Array.isArray(parsed?.bindings)
  222:         ? (parsed.bindings.filter(
  223:             (b: unknown): b is GpOscBinding =>
  224:               Boolean(b) && typeof b === 'object' && typeof (b as GpOscBinding).oscHandle === 'string' && typeof (b as GpOscBinding).blockKey === 'string'
  225:           ) as GpOscBinding[])
  226:         : [],
  227:     }
  228:   } catch {
  229:     return DEFAULT_GP_OSC_SETTINGS
  230:   }
  231: }
  232: 
  233: export function saveGpOscSettings(settings: GpOscSettings): void {
  234:   safeLocalStorageSet(GP_OSC_SETTINGS_KEY, JSON.stringify(settings))
  235: }
  236: 
  237: export function getLastGpPushedValues(host: string, port: number): Record<string, number> {
  238:   if (typeof window === 'undefined') return {}
  239:   try {
  240:     const raw = localStorage.getItem(GP_OSC_LAST_PUSH_KEY)
  241:     const entry = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>)?.[`${host}:${port}`] : undefined
  242:     return entry && typeof entry === 'object' ? entry : {}
  243:   } catch { return {} }
  244: }
  245: 
  246: export function saveLastGpPushedValues(host: string, port: number, values: Record<string, number>): void {
  247:   if (typeof window === 'undefined') return
  248:   try {
  249:     const raw = localStorage.getItem(GP_OSC_LAST_PUSH_KEY)
  250:     const all = raw ? (JSON.parse(raw) as Record<string, Record<string, number>>) : {}
  251:     all[`${host}:${port}`] = { ...(all[`${host}:${port}`] ?? {}), ...values }
  252:     safeLocalStorageSet(GP_OSC_LAST_PUSH_KEY, JSON.stringify(all))
  253:   } catch { /* ignore */ }
  254: }
  255: 
  256: export function getLockedGpTopologyBaseline(host: string, port: number): GpPresetTopologyFingerprint | null {
  257:   if (typeof window === 'undefined') return null
  258:   try {
  259:     const raw = localStorage.getItem(GP_OSC_LOCKED_TOPOLOGY_KEY)
  260:     const entry = raw ? (JSON.parse(raw) as Record<string, unknown>)?.[`${host}:${port}`] : undefined
  261:     return sanitizeGpTopologyFingerprint(entry)
  262:   } catch {
  263:     return null
  264:   }
  265: }
  266: 
  267: export function saveLockedGpTopologyBaseline(
  268:   host: string,
  269:   port: number,
  270:   baseline: GpPresetTopologyFingerprint | null
  271: ): void {
  272:   if (typeof window === 'undefined') return
  273:   try {
  274:     const raw = localStorage.getItem(GP_OSC_LOCKED_TOPOLOGY_KEY)
  275:     const all = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
  276:     if (baseline) all[`${host}:${port}`] = baseline
  277:     else delete all[`${host}:${port}`]
  278:     safeLocalStorageSet(GP_OSC_LOCKED_TOPOLOGY_KEY, JSON.stringify(all))
  279:   } catch { /* ignore */ }
  280: }
  281: 
  282: export type AppTheme = 'dark' | 'oled' | 'oxblood' | 'tweed'
  283: 
  284: export function getTheme(): AppTheme {
  285:   if (typeof window === 'undefined') return 'dark'
  286:   const val = localStorage.getItem(THEME_KEY)
  287:   if (val === 'oled' || val === 'oxblood' || val === 'tweed' || val === 'dark') return val
  288:   return 'dark'
  289: }
  290: 
  291: export function setTheme(theme: AppTheme): void {
  292:   if (typeof window === 'undefined') return
  293:   safeLocalStorageSet(THEME_KEY, theme)
  294:   document.documentElement.setAttribute('data-theme', theme)
  295: }
  296: 
  297: export function loadLibrary(): LibraryPresetItem[] {
  298:   if (typeof window === 'undefined') return []
  299:   try {
  300:     const raw = localStorage.getItem(LIBRARY_KEY)
  301:     if (!raw) return []
  302:     const parsed = JSON.parse(raw)
  303:     if (!Array.isArray(parsed)) return []
  304:     return (parsed as LibraryPresetItem[]).map((item) =>
  305:       item?.hsp ? { ...item, hsp: rehydrateHspDocument(item.hsp) } : item
  306:     )
  307:   } catch {
  308:     return []
  309:   }
  310: }
  311: 
  312: export function saveToLibrary(hsp: HspPresetResult): LibraryPresetItem {
  313:   const item: LibraryPresetItem = {
  314:     id: uuidv4(),
  315:     presetName: hsp.summary.name || hsp.filename.replace(/\.hsp$/i, ''),
  316:     filename: hsp.filename,
  317:     timestamp: Date.now(),
  318:     hsp,
  319:   }
  320:   let next = [item, ...loadLibrary()].slice(0, MAX_LIBRARY)
  321:   if (!safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  322:     // Strip redundant HspDocument copies from older entries first, then trim oldest items
  323:     next = next.map((entry, idx) =>
  324:       idx === 0 ? entry : { ...entry, hsp: stripDocumentFromHsp(entry.hsp) }
  325:     )
  326:     while (next.length > 1 && !safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  327:       next = next.slice(0, -1)
  328:     }
  329:     if (next.length === 1) {
  330:       safeLocalStorageSet(
  331:         LIBRARY_KEY,
  332:         JSON.stringify([{ ...next[0], hsp: stripDocumentFromHsp(next[0].hsp) }])
  333:       )
  334:     }
  335:   }
  336:   return item
  337: }
  338: 
  339: export function deleteLibraryItem(id: string): void {
  340:   const next = loadLibrary().filter((i) => i.id !== id)
  341:   safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))
  342: }
  343: 
  344: export function clearLibrary(): void {
  345:   safeLocalStorageRemove(LIBRARY_KEY)
  346: }
  347: 
  348: export function loadConversations(): Conversation[] {
  349:   if (typeof window === 'undefined') return []
  350:   try {
  351:     const raw = localStorage.getItem(CONV_KEY)
  352:     if (!raw) return []
  353:     const parsed = JSON.parse(raw)
  354:     if (!Array.isArray(parsed)) return []
  355:     return (parsed as Conversation[]).map((conv) =>
  356:       conv?.lastHsp ? { ...conv, lastHsp: rehydrateHspDocument(conv.lastHsp) } : conv
  357:     )
  358:   } catch {
  359:     return []
  360:   }
  361: }
  362: 
  363: function compactConversationForStorage(conv: Conversation, keepLastDocument: boolean): Conversation {
  364:   return {
  365:     ...conv,
  366:     lastHsp: conv.lastHsp
  367:       ? keepLastDocument
  368:         ? conv.lastHsp
  369:         : stripDocumentFromHsp(conv.lastHsp)
  370:       : null,
  371:     messages: conv.messages.map((m) =>
  372:       m.hsp ? { ...m, hsp: stripDocumentFromHsp(m.hsp) } : m
  373:     ),
  374:   }
  375: }
  376: 
  377: function saveConversations(convs: Conversation[]): void {
  378:   let trimmed = convs.slice(0, MAX_CONVERSATIONS)
  379:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  380: 
  381:   // Pass 1: Deduplicate redundant HspDocument blobs inside message history (keep lastHsp.document on active/recent chats)
  382:   trimmed = trimmed.map((c, idx) => compactConversationForStorage(c, idx < 5))
  383:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  384: 
  385:   // Pass 2: Progressively prune oldest conversations until storage fits
  386:   while (trimmed.length > 1 && !safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) {
  387:     trimmed = trimmed.slice(0, -1)
  388:   }
  389:   if (trimmed.length === 1) {
  390:     safeLocalStorageSet(CONV_KEY, JSON.stringify([compactConversationForStorage(trimmed[0], false)]))
  391:   }
  392: }
  393: 
  394: export function upsertConversation(conv: Conversation): void {
  395:   const all = loadConversations()
  396:   const idx = all.findIndex((c) => c.id === conv.id)
  397:   if (idx >= 0) all[idx] = conv
  398:   else all.unshift(conv)
  399:   all.sort((a, b) => b.updatedAt - a.updatedAt)
  400:   saveConversations(all)
  401: }
  402: 
  403: export function deleteConversation(id: string): void {
  404:   saveConversations(loadConversations().filter((c) => c.id !== id))
  405: }
  406: 
  407: export function clearAllConversations(): void {
  408:   safeLocalStorageRemove(CONV_KEY)
  409: }
  410: 
  411: export function autoTitle(messages: ChatMessage[]): string {
  412:   const first = messages.find((m) => m.role === 'user')?.content ?? 'New preset'
  413:   return first.length > 42 ? first.slice(0, 42).trimEnd() + '…' : first
  414: }
  415: 
  416: export function relativeTime(ts: number): string {
  417:   const diff = Date.now() - ts
  418:   if (diff < 60_000) return 'just now'
  419:   if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  420:   if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  421:   if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`
  422:   return new Date(ts).toLocaleDateString()
  423: }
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

### `app/components/SettingsModal.tsx` (26639 bytes)
```ts
    1: // [hx-custom-cloud-models-v5-9a]
    2: 'use client'
    3: 
    4: import { useEffect, useMemo, useState } from 'react'
    5: import type { AiProvider, AiSettings, WebSearchMode } from '@/lib/types'
    6: import { sanitizeCustomModelsByProvider, saveAiSettings } from '@/lib/storage'
    7: 
    8: interface SettingsModalProps {
    9:   initialSettings: AiSettings
   10:   onClose: () => void
   11:   onSaved: (settings: AiSettings) => void
   12: }
   13: 
   14: interface LiveCloudModelOption {
   15:   id: string
   16:   label?: string
   17: }
   18: 
   19: export const PROVIDER_MODELS: Record<AiProvider, { label: string; models: string[] }> = {
   20:   // [hx-gemini-models-v2]
   21:   gemini: {
   22:     label: 'Google Gemini',
   23:     models: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview'],
   24:   },
   25:   anthropic: {
   26:     label: 'Anthropic Claude',
   27:     models: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
   28:   },
   29:   openai: {
   30:     label: 'OpenAI',
   31:     models: ['gpt-5-mini', 'gpt-4.1'],
   32:   },
   33:   local: {
   34:     label: 'Local LLM (Ollama / LM Studio)',
   35:     models: ['qwen3.5', 'qwen2.5-coder-14b-instruct-mlx', 'qwen2.5:14b', 'llama3.1:8b'],
   36:   },
   37: }
   38: 
   39: const WEB_SEARCH_MODES: { id: WebSearchMode; label: string }[] = [
   40:   { id: 'auto', label: 'Auto (Tavily if key set, else DuckDuckGo)' },
   41:   { id: 'tavily', label: 'Tavily API' },
   42:   { id: 'duckduckgo', label: 'DuckDuckGo (Free, no key)' },
   43:   { id: 'searxng', label: 'Local SearXNG' },
   44:   { id: 'off', label: 'Off' },
   45: ]
   46: 
   47: function cleanModelSlug(raw: string): string {
   48:   return raw.trim().replace(/^models\//i, '')
   49: }
   50: 
   51: export default function SettingsModal({
   52:   initialSettings,
   53:   onClose,
   54:   onSaved,
   55: }: SettingsModalProps) {
   56:   const [provider, setProvider] = useState<AiProvider>(initialSettings.provider)
   57:   const [customModelsByProvider, setCustomModelsByProvider] = useState<Partial<Record<AiProvider, string[]>>>(() => {
   58:     const base = sanitizeCustomModelsByProvider(initialSettings.customModelsByProvider)
   59:     const initSlug = cleanModelSlug(initialSettings.model || '')
   60:     const presets = PROVIDER_MODELS[initialSettings.provider].models
   61:     if (initSlug && !presets.includes(initSlug)) {
   62:       const existing = base[initialSettings.provider] ?? []
   63:       if (!existing.some((m: string) => m.toLowerCase() === initSlug.toLowerCase())) {
   64:         return { ...base, [initialSettings.provider]: [initSlug, ...existing] }
   65:       }
   66:     }
   67:     return base
   68:   })
   69:   const [model, setModel] = useState<string>(
   70:     cleanModelSlug(initialSettings.model) || PROVIDER_MODELS[initialSettings.provider].models[0]
   71:   )
   72:   const [customModelDraft, setCustomModelDraft] = useState<string>('')
   73:   const [apiKey, setApiKey] = useState<string>(initialSettings.apiKey)
   74:   const [localBaseUrl, setLocalBaseUrl] = useState<string>(
   75:     initialSettings.localBaseUrl || 'http://127.0.0.1:1234/v1'
   76:   )
   77:   const [detectedModels, setDetectedModels] = useState<string[]>([])
   78:   const [detectStatus, setDetectStatus] = useState<{
   79:     state: 'idle' | 'loading' | 'ok' | 'error'
   80:     message?: string
   81:   }>({ state: 'idle' })
   82: 
   83:   const [cloudModelsByProvider, setCloudModelsByProvider] = useState<
   84:     Partial<Record<Exclude<AiProvider, 'local'>, LiveCloudModelOption[]>>
   85:   >({})
   86:   const [cloudFetchStatus, setCloudFetchStatus] = useState<{
   87:     state: 'idle' | 'loading' | 'ok' | 'error'
   88:     message?: string
   89:   }>({ state: 'idle' })
   90: 
   91:   const [webSearchMode, setWebSearchMode] = useState<WebSearchMode>(
   92:     initialSettings.webSearchMode ?? 'auto'
   93:   )
   94:   const [tavilyApiKey, setTavilyApiKey] = useState<string>(
   95:     initialSettings.tavilyApiKey ?? ''
   96:   )
   97:   const [searxngUrl, setSearxngUrl] = useState<string>(
   98:     initialSettings.searxngUrl || 'http://127.0.0.1:8080'
   99:   )
  100: 
  101:   const [showKey, setShowKey] = useState(false)
  102:   const [showTavily, setShowTavily] = useState(false)
  103:   const [targetVersion, setTargetVersion] = useState<string>(
  104:     initialSettings.targetVersion || '1.4.0'
  105:   )
  106:   const [catalogMeta, setCatalogMeta] = useState<{
  107:     availableVersions: string[]
  108:     countsByVersion: Record<string, number>
  109:   }>({
  110:     availableVersions: ['1.3.3.1', '1.4.0'],
  111:     countsByVersion: {},
  112:   })
  113: 
  114:   // [hx-tier2-stage2-settings]
  115:   useEffect(() => {
  116:     const onKeyDown = (ev: KeyboardEvent) => {
  117:       if (ev.key === 'Escape') onClose()
  118:     }
  119:     window.addEventListener('keydown', onKeyDown)
  120:     return () => window.removeEventListener('keydown', onKeyDown)
  121:   }, [onClose])
  122: 
  123:   useEffect(() => {
  124:     fetch('/api/catalog-meta')
  125:       .then((r) => r.json())
  126:       .then((d) => {
  127:         if (Array.isArray(d?.availableVersions) && d.availableVersions.length > 0) {
  128:           setCatalogMeta({
  129:             availableVersions: d.availableVersions,
  130:             countsByVersion: d.countsByVersion ?? {},
  131:           })
  132:         }
  133:       })
  134:       .catch(() => {})
  135:   }, [])
  136: 
  137:   const savedCustomForProvider = useMemo(
  138:     () => customModelsByProvider[provider] ?? [],
  139:     [customModelsByProvider, provider]
  140:   )
  141: 
  142:   const liveCloudForProvider = useMemo(
  143:     () => (provider === 'local' ? [] : cloudModelsByProvider[provider] ?? []),
  144:     [cloudModelsByProvider, provider]
  145:   )
  146: 
  147:   const dropdownOptions = useMemo(() => {
  148:     const out: Array<{ id: string; text: string }> = []
  149:     const seen = new Set<string>()
  150:     const addOpt = (id: string, suffix?: string) => {
  151:       const slug = cleanModelSlug(id)
  152:       if (!slug) return
  153:       const low = slug.toLowerCase()
  154:       if (seen.has(low)) return
  155:       seen.add(low)
  156:       out.push({ id: slug, text: suffix ? `${slug} — ${suffix}` : slug })
  157:     }
  158: 
  159:     for (const cm of savedCustomForProvider) {
  160:       const liveMeta = liveCloudForProvider.find((lm) => lm.id.toLowerCase() === cm.toLowerCase())
  161:       addOpt(cm, liveMeta?.label ? `${liveMeta.label} (saved)` : 'saved')
  162:     }
  163: 
  164:     if (provider === 'local' && detectedModels.length > 0) {
  165:       for (const dm of detectedModels) addOpt(dm)
  166:     } else if (provider !== 'local' && liveCloudForProvider.length > 0) {
  167:       for (const lm of liveCloudForProvider) addOpt(lm.id, lm.label)
  168:     }
  169: 
  170:     for (const pm of PROVIDER_MODELS[provider].models) {
  171:       addOpt(pm)
  172:     }
  173: 
  174:     if (model && !seen.has(model.toLowerCase())) {
  175:       addOpt(model, 'active')
  176:     }
  177:     return out
  178:   }, [provider, savedCustomForProvider, liveCloudForProvider, detectedModels, model])
  179: 
  180:   const handleProviderChange = (next: AiProvider) => {
  181:     setProvider(next)
  182:     const savedNext = customModelsByProvider[next] ?? []
  183:     const liveNext = next === 'local' ? detectedModels : (cloudModelsByProvider[next] ?? []).map((m) => m.id)
  184:     setModel(savedNext[0] || liveNext[0] || PROVIDER_MODELS[next].models[0])
  185:     setCustomModelDraft('')
  186:     setDetectStatus({ state: 'idle' })
  187:     setCloudFetchStatus({ state: 'idle' })
  188:   }
  189: 
  190:   const addCustomModelBookmark = (rawSlug: string, selectIt = true): Partial<Record<AiProvider, string[]>> => {
  191:     const slug = cleanModelSlug(rawSlug)
  192:     if (!slug) return customModelsByProvider
  193:     const cur = customModelsByProvider[provider] ?? []
  194:     const nextList = [slug, ...cur.filter((m: string) => m.toLowerCase() !== slug.toLowerCase())].slice(0, 25)
  195:     const nextMap: Partial<Record<AiProvider, string[]>> = {
  196:       ...customModelsByProvider,
  197:       [provider]: nextList,
  198:     }
  199:     setCustomModelsByProvider(nextMap)
  200:     if (selectIt) {
  201:       setModel(slug)
  202:       setCustomModelDraft('')
  203:     }
  204:     return nextMap
  205:   }
  206: 
  207:   const removeCustomModelBookmark = (slugToRemove: string) => {
  208:     const cur = customModelsByProvider[provider] ?? []
  209:     const nextList = cur.filter((m: string) => m.toLowerCase() !== slugToRemove.toLowerCase())
  210:     const nextMap: Partial<Record<AiProvider, string[]>> = {
  211:       ...customModelsByProvider,
  212:       [provider]: nextList,
  213:     }
  214:     setCustomModelsByProvider(nextMap)
  215:     if (model.toLowerCase() === slugToRemove.toLowerCase()) {
  216:       setModel(nextList[0] || PROVIDER_MODELS[provider].models[0])
  217:     }
  218:   }
  219: 
  220:   const handleDetectModels = async () => {
  221:     setDetectStatus({ state: 'loading', message: 'Connecting…' })
  222:     try {
  223:       const res = await fetch('/api/local-models', {
  224:         method: 'POST',
  225:         headers: { 'Content-Type': 'application/json' },
  226:         body: JSON.stringify({ baseUrl: localBaseUrl }),
  227:       })
  228:       const data = (await res.json()) as { ok: boolean; models?: string[]; error?: string }
  229:       if (!data.ok || !data.models) {
  230:         setDetectStatus({
  231:           state: 'error',
  232:           message: data.error ?? 'Could not reach local server',
  233:         })
  234:         return
  235:       }
  236:       setDetectedModels(data.models)
  237:       if (data.models.length > 0) {
  238:         setModel(data.models[0])
  239:         setCustomModelDraft('')
  240:       }
  241:       setDetectStatus({
  242:         state: 'ok',
  243:         message: `Connected (${data.models.length} model${data.models.length === 1 ? '' : 's'})`,
  244:       })
  245:     } catch {
  246:       setDetectStatus({ state: 'error', message: 'Failed to detect local models' })
  247:     }
  248:   }
  249: 
  250:   const handleFetchCloudModels = async () => {
  251:     if (provider === 'local') return
  252:     setCloudFetchStatus({ state: 'loading', message: `Fetching ${PROVIDER_MODELS[provider].label} models…` })
  253:     try {
  254:       const res = await fetch('/api/cloud-models', {
  255:         method: 'POST',
  256:         headers: { 'Content-Type': 'application/json' },
  257:         body: JSON.stringify({ provider, apiKey: apiKey.trim() }),
  258:       })
  259:       const data = (await res.json()) as {
  260:         ok: boolean
  261:         models?: LiveCloudModelOption[]
  262:         error?: string
  263:       }
  264:       if (!data.ok || !Array.isArray(data.models)) {
  265:         setCloudFetchStatus({
  266:           state: 'error',
  267:           message: data.error ?? 'Could not fetch live models',
  268:         })
  269:         return
  270:       }
  271:       setCloudModelsByProvider((prev) => ({ ...prev, [provider]: data.models ?? [] }))
  272:       setCloudFetchStatus({
  273:         state: 'ok',
  274:         message:
  275:           data.models.length > 0
  276:             ? `Loaded ${data.models.length} live model${data.models.length === 1 ? '' : 's'} into dropdown`
  277:             : 'Connected, but no text/tool models were returned',
  278:       })
  279:     } catch {
  280:       setCloudFetchStatus({ state: 'error', message: 'Failed to fetch live models' })
  281:     }
  282:   }
  283: 
  284:   const handleSave = (e: React.FormEvent) => {
  285:     e.preventDefault()
  286:     const draftSlug = cleanModelSlug(customModelDraft)
  287:     const resolvedModel = draftSlug || cleanModelSlug(model) || PROVIDER_MODELS[provider].models[0]
  288:     let nextCustomMap = customModelsByProvider
  289:     const isBuiltIn = PROVIDER_MODELS[provider].models.some(
  290:       (m) => m.toLowerCase() === resolvedModel.toLowerCase()
  291:     )
  292:     if (draftSlug || !isBuiltIn) {
  293:       nextCustomMap = addCustomModelBookmark(resolvedModel, false)
  294:     }
  295:     const next: AiSettings = {
  296:       provider,
  297:       model: resolvedModel,
  298:       apiKey: apiKey.trim(),
  299:       tavilyApiKey: tavilyApiKey.trim(),
  300:       localBaseUrl: localBaseUrl.trim() || 'http://127.0.0.1:1234/v1',
  301:       webSearchMode,
  302:       searxngUrl: searxngUrl.trim() || 'http://127.0.0.1:8080',
  303:       targetVersion,
  304:       customModelsByProvider: sanitizeCustomModelsByProvider(nextCustomMap),
  305:     }
  306:     saveAiSettings(next)
  307:     onSaved(next)
  308:     onClose()
  309:   }
  310: 
  311:   const draftTrimmed = cleanModelSlug(customModelDraft)
  312:   const selectValue = draftTrimmed
  313:     ? '__custom_draft__'
  314:     : dropdownOptions.some((o) => o.id === model)
  315:       ? model
  316:       : dropdownOptions[0]?.id ?? ''
  317: 
  318:   return (
  319:     <div
  320:       className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
  321:       onClick={onClose}
  322:     >
  323:       <form
  324:         onSubmit={handleSave}
  325:         onClick={(e) => e.stopPropagation()}
  326:         className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-surface-1 p-5 shadow-2xl space-y-4"
  327:       >
  328:         <div className="flex items-center justify-between">
  329:           <div>
  330:             <h2 className="text-sm font-semibold text-fg">AI Provider &amp; Settings</h2>
  331:             <p className="text-[11px] text-fg-3 mt-0.5">
  332:               Cloud BYOK or Local LLM (stored in this browser).
  333:             </p>
  334:           </div>
  335:           <button
  336:             type="button"
  337:             onClick={onClose}
  338:             className="rounded-lg px-2 py-1 text-xs text-fg-3 hover:text-fg"
  339:           >
  340:             ✕
  341:           </button>
  342:         </div>
  343: 
  344:         {/* Provider */}
  345:         <div className="space-y-1.5">
  346:           <label className="block text-xs font-medium text-fg-2">AI Provider</label>
  347:           <div className="grid grid-cols-4 gap-1.5">
  348:             {(Object.keys(PROVIDER_MODELS) as AiProvider[]).map((p) => (
  349:               <button
  350:                 key={p}
  351:                 type="button"
  352:                 onClick={() => handleProviderChange(p)}
  353:                 className={`rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
  354:                   provider === p
  355:                     ? 'border-accent bg-accent/15 text-fg'
  356:                     : 'border-white/10 bg-surface-2 text-fg-3 hover:text-fg'
  357:                 }`}
  358:               >
  359:                 {p === 'local' ? 'Local' : PROVIDER_MODELS[p].label.split(' ')[0]}
  360:               </button>
  361:             ))}
  362:           </div>
  363:         </div>
  364: 
  365:         {/* Local Server URL + Detect */}
  366:         {provider === 'local' && (
  367:           <div className="space-y-2 rounded-xl border border-white/10 bg-surface-2/60 p-3">
  368:             <div className="flex items-center justify-between">
  369:               <label className="text-xs font-medium text-fg-2">Local Server URL</label>
  370:               <div className="flex items-center gap-1.5">
  371:                 <button
  372:                   type="button"
  373:                   onClick={() => setLocalBaseUrl('http://127.0.0.1:11434/v1')}
  374:                   className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
  375:                 >
  376:                   Ollama
  377:                 </button>
  378:                 <button
  379:                   type="button"
  380:                   onClick={() => setLocalBaseUrl('http://127.0.0.1:1234/v1')}
  381:                   className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
  382:                 >
  383:                   LM Studio
  384:                 </button>
  385:               </div>
  386:             </div>
  387:             <div className="flex items-center gap-1.5">
  388:               <input
  389:                 type="text"
  390:                 value={localBaseUrl}
  391:                 onChange={(e) => setLocalBaseUrl(e.target.value)}
  392:                 placeholder="http://127.0.0.1:11434/v1"
  393:                 className="flex-1 rounded-xl border border-white/10 bg-surface-1 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  394:               />
  395:               <button
  396:                 type="button"
  397:                 onClick={handleDetectModels}
  398:                 disabled={detectStatus.state === 'loading'}
  399:                 className="rounded-xl bg-accent px-3 py-2 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
  400:               >
  401:                 {detectStatus.state === 'loading' ? '…' : 'Detect'}
  402:               </button>
  403:             </div>
  404:             {detectStatus.state !== 'idle' && (
  405:               <div
  406:                 className={`text-[11px] ${
  407:                   detectStatus.state === 'ok'
  408:                     ? 'text-emerald-400'
  409:                     : detectStatus.state === 'error'
  410:                       ? 'text-red-400'
  411:                       : 'text-fg-3'
  412:                 }`}
  413:               >
  414:                 {detectStatus.message}
  415:               </div>
  416:             )}
  417:           </div>
  418:         )}
  419: 
  420:         {/* Model Dropdown + Live Fetch for Cloud */}
  421:         <div className="space-y-1.5">
  422:           <div className="flex items-center justify-between gap-2">
  423:             <label className="block text-xs font-medium text-fg-2">Model</label>
  424:             {provider !== 'local' && (
  425:               <button
  426:                 type="button"
  427:                 onClick={() => void handleFetchCloudModels()}
  428:                 disabled={cloudFetchStatus.state === 'loading'}
  429:                 title="Query the provider's API using your key (or .env.local fallback) to load exact available model IDs"
  430:                 className="rounded-lg border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50"
  431:               >
  432:                 {cloudFetchStatus.state === 'loading' ? 'Fetching…' : 'Fetch Live Models'}
  433:               </button>
  434:             )}
  435:           </div>
  436:           <select
  437:             value={selectValue}
  438:             onChange={(e) => {
  439:               if (e.target.value === '__custom_draft__') return
  440:               setModel(e.target.value)
  441:               setCustomModelDraft('')
  442:             }}
  443:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  444:           >
  445:             {draftTrimmed && (
  446:               <option value="__custom_draft__">Custom: {draftTrimmed}</option>
  447:             )}
  448:             {dropdownOptions.map((opt) => (
  449:               <option key={opt.id} value={opt.id}>
  450:                 {opt.text}
  451:               </option>
  452:             ))}
  453:           </select>
  454:           {provider !== 'local' && cloudFetchStatus.state !== 'idle' && (
  455:             <div
  456:               className={`text-[11px] ${
  457:                 cloudFetchStatus.state === 'ok'
  458:                   ? 'text-emerald-400'
  459:                   : cloudFetchStatus.state === 'error'
  460:                     ? 'text-red-400'
  461:                     : 'text-fg-3'
  462:               }`}
  463:             >
  464:               {cloudFetchStatus.message}
  465:             </div>
  466:           )}
  467:         </div>
  468: 
  469:         {/* Manual Custom Model Entry + Saved Bookmarks */}
  470:         <div className="space-y-1.5">
  471:           <label className="block text-xs font-medium text-fg-2">
  472:             Add / Enter Custom Model ID <span className="text-fg-4">(no code update needed)</span>
  473:           </label>
  474:           <div className="flex items-center gap-1.5">
  475:             <input
  476:               type="text"
  477:               value={customModelDraft}
  478:               onChange={(e) => setCustomModelDraft(e.target.value)}
  479:               onKeyDown={(e) => {
  480:                 if (e.key === 'Enter' && draftTrimmed) {
  481:                   e.preventDefault()
  482:                   addCustomModelBookmark(draftTrimmed, true)
  483:                 }
  484:               }}
  485:               placeholder={
  486:                 provider === 'local'
  487:                   ? 'e.g. qwen3.5, qwen2.5-coder-14b-instruct-mlx'
  488:                   : provider === 'gemini'
  489:                     ? 'e.g. gemini-helium or gemini-3.6-flash'
  490:                     : provider === 'anthropic'
  491:                       ? 'e.g. claude-opus-4-6'
  492:                       : 'e.g. gpt-5.2 or o4-mini'
  493:               }
  494:               className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 font-mono text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  495:             />
  496:             <button
  497:               type="button"
  498:               onClick={() => addCustomModelBookmark(customModelDraft, true)}
  499:               disabled={!draftTrimmed}
  500:               title="Add this model ID to your saved dropdown list for this provider"
  501:               className="rounded-xl border border-white/15 bg-surface-2 px-3 py-2 text-[11px] font-semibold text-fg hover:border-accent disabled:opacity-40"
  502:             >
  503:               + Add
  504:             </button>
  505:           </div>
  506:           {savedCustomForProvider.length > 0 && (
  507:             <div className="flex flex-wrap items-center gap-1.5 pt-1">
  508:               {savedCustomForProvider.map((cm: string) => {
  509:                 const isActive = !draftTrimmed && model.toLowerCase() === cm.toLowerCase()
  510:                 return (
  511:                   <span
  512:                     key={cm}
  513:                     className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-[10px] ${
  514:                       isActive
  515:                         ? 'border-accent bg-accent/15 text-fg'
  516:                         : 'border-white/15 bg-surface-2 text-fg-3'
  517:                     }`}
  518:                   >
  519:                     <button
  520:                       type="button"
  521:                       onClick={() => {
  522:                         setModel(cm)
  523:                         setCustomModelDraft('')
  524:                       }}
  525:                       className="hover:text-fg"
  526:                     >
  527:                       {cm}
  528:                     </button>
  529:                     <button
  530:                       type="button"
  531:                       onClick={() => removeCustomModelBookmark(cm)}
  532:                       title={`Remove ${cm}`}
  533:                       className="text-fg-4 hover:text-red-400"
  534:                     >
  535:                       ✕
  536:                     </button>
  537:                   </span>
  538:                 )
  539:               })}
  540:             </div>
  541:           )}
  542:           <p className="text-[10px] text-fg-4">
  543:             {provider === 'local'
  544:               ? 'Type any local Ollama / LM Studio model name or click Detect.'
  545:               : 'Paste any exact API slug (optional "models/" prefix stripped) and click + Add or Save, or click Fetch Live Models to discover exact slugs from your API key.'}
  546:           </p>
  547:         </div>
  548: 
  549:         {/* Personal API Key */}
  550:         <div className="space-y-1.5">
  551:           <div className="flex items-center justify-between">
  552:             <label className="block text-xs font-medium text-fg-2">
  553:               {provider === 'local' ? 'API Key (optional for local)' : 'Personal API Key'}
  554:             </label>
  555:             {apiKey && (
  556:               <button
  557:                 type="button"
  558:                 onClick={() => setApiKey('')}
  559:                 className="text-[11px] text-fg-4 hover:text-red-400"
  560:               >
  561:                 Clear
  562:               </button>
  563:             )}
  564:           </div>
  565:           <div className="flex items-center gap-1.5">
  566:             <input
  567:               type={showKey ? 'text' : 'password'}
  568:               value={apiKey}
  569:               onChange={(e) => setApiKey(e.target.value)}
  570:               placeholder={
  571:                 provider === 'local'
  572:                   ? 'Optional (leave blank for Ollama / LM Studio)'
  573:                   : 'Leave blank to use .env.local fallback'
  574:               }
  575:               className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  576:             />
  577:             <button
  578:               type="button"
  579:               onClick={() => setShowKey((v) => !v)}
  580:               className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
  581:             >
  582:               {showKey ? 'Hide' : 'Show'}
  583:             </button>
  584:           </div>
  585:         </div>
  586: 
  587:         {/* Web Search (for Rig Research) */}
  588:         <div className="space-y-2 pt-2 border-t border-white/10">
  589:           <label className="block text-xs font-medium text-fg-2">
  590:             Web Search <span className="text-fg-4">(for Rig Research)</span>
  591:           </label>
  592:           <select
  593:             value={webSearchMode}
  594:             onChange={(e) => setWebSearchMode(e.target.value as WebSearchMode)}
  595:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  596:           >
  597:             {WEB_SEARCH_MODES.map((m) => (
  598:               <option key={m.id} value={m.id}>
  599:                 {m.label}
  600:               </option>
  601:             ))}
  602:           </select>
  603: 
  604:           {(webSearchMode === 'auto' || webSearchMode === 'tavily') && (
  605:             <div className="flex items-center gap-1.5">
  606:               <input
  607:                 type={showTavily ? 'text' : 'password'}
  608:                 value={tavilyApiKey}
  609:                 onChange={(e) => setTavilyApiKey(e.target.value)}
  610:                 placeholder="Tavily API Key (tvly-... optional)"
  611:                 className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  612:               />
  613:               <button
  614:                 type="button"
  615:                 onClick={() => setShowTavily((v) => !v)}
  616:                 className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
  617:               >
  618:                 {showTavily ? 'Hide' : 'Show'}
  619:               </button>
  620:               {tavilyApiKey && (
  621:                 <button
  622:                   type="button"
  623:                   onClick={() => setTavilyApiKey('')}
  624:                   className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-4 hover:text-red-400"
  625:                 >
  626:                   Clear
  627:                 </button>
  628:               )}
  629:             </div>
  630:           )}
  631: 
  632:           {webSearchMode === 'searxng' && (
  633:             <input
  634:               type="text"
  635:               value={searxngUrl}
  636:               onChange={(e) => setSearxngUrl(e.target.value)}
  637:               placeholder="http://127.0.0.1:8080"
  638:               className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  639:             />
  640:           )}
  641:         </div>
  642: 
  643:         {/* Helix Stadium Native Version */}
  644:         <div className="space-y-1.5 pt-2 border-t border-white/10">
  645:           <label className="block text-xs font-medium text-fg-2">
  646:             Helix Stadium Native Version
  647:           </label>
  648:           <select
  649:             value={targetVersion}
  650:             onChange={(e) => setTargetVersion(e.target.value)}
  651:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  652:           >
  653:             {catalogMeta.availableVersions.map((ver) => {
  654:               const count = catalogMeta.countsByVersion[ver]
  655:               return (
  656:                 <option key={ver} value={ver}>
  657:                   v{ver}
  658:                   {typeof count === 'number' ? ` (${count} models)` : ''}
  659:                 </option>
  660:               )
  661:             })}
  662:           </select>
  663:           <p className="text-[10px] text-fg-4">
  664:             Selecting 1.3.3.1 restricts amps and FX to models compatible with v1.3.3.1; selecting 1.4.0 unlocks newer v1.4 models.
  665:           </p>
  666:         </div>
  667: 
  668:         <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
  669:           <button
  670:             type="button"
  671:             onClick={onClose}
  672:             className="rounded-xl border border-white/10 px-3.5 py-2 text-xs text-fg-2 hover:text-fg"
  673:           >
  674:             Cancel
  675:           </button>
  676:           <button
  677:             type="submit"
  678:             className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
  679:           >
  680:             Save
  681:           </button>
  682:         </div>
  683:       </form>
  684:     </div>
  685:   )
  686: }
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

### `lib/server/ai-tools.ts` Slices (total 14777 lines)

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
  104: // [hx-tone-lookup-param-linter-v5-9e-s2]
  105: import {
```

`[lib/server/ai-tools.ts lines 854..934]`
```ts
  854:       const mentionsFbControl =
  855:         /(?:always[-\s]*on|dry\s*kill|momentary|footswitch|on[-\s]*demand|silence\s*thresh|toggle\s+it|off\s+by\s+default)/i.test(
  856:           lowerMsg
  857:         ) &&
  858:         /feedbacker|e[-\s]*bow/i.test(lowerMsg) &&
  859:         (!hasAlwaysOnDryKill || /dry[-\s]*kill/i.test(lowerMsg))
  860:       return !mentionsFbControl
  861:     }
  862:     return true
  863:   })
  864:   if (missingNotes.length === 0) return message
  865:   const section = `\n\n### Performance & Triggering Notes\n${missingNotes.map((n) => `- ${n}`).join('\n')}`
  866:   return `${message.trimEnd()}${section}`
  867: }
  868: 
  869: export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).
  870: 
  871: Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.
  872: 
  873: ## Platform Rules (Helix Stadium Native v1.4)
  874: - **Hardware Compatibility & DSP**: Helix Stadium Native supports **Hardware Compatibility: Off** (lifts hardware DSP percentage limits on host CPU) and **Hardware Compatibility: On** (balances DSP across Path 1 and Path 2—placing pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
  875: - **Exact 2-Path Coordinate Mapping (NEVER invent a 3rd "Flow 2")**: Helix Stadium Native has **ONLY 2 main signal paths**, each with an upper (A) and lower parallel (B) stereo 2-channel branch (up to **12** processing/Split/Merge slots at \`position: 1..12\` per sub-path; **24** blocks in a single Path 1A->1B serial chain; up to **48** total blocks in a 1A->1B->2A->2B super-serial chain):
  876:   - **Path 1A** = \`flowIndex: 0, path: 0\` (block prefix \`0:bXX\`)
  877:   - **Path 1B** = \`flowIndex: 0, path: 1\` (block prefix \`0:bXX\`)
  878:   - **Path 2A** = \`flowIndex: 1, path: 0\` (block prefix \`1:bXX\`)
  879:   - **Path 2B** = \`flowIndex: 1, path: 1\` (block prefix \`1:bXX\`)
  880:   - When describing presets to the user, ALWAYS use official UI names (**Path 1A, Path 1B, Path 2A, Path 2B**) paired with exact JSON keys (\`0:bXX\` / \`1:bXX\`), and NEVER refer to \`flow[1]\` as a third flow.
  881: - **Strict Parameter & Routing Ground Truth**: NEVER invent, guess, or estimate parameter names or numbers (e.g. Amp Gain/EQ, Cab Mic/Distance, Tremolo Speed/Depth, Reverb Decay/RoomSize) that are not explicitly present in \`[Active Helix Stadium Native Preset Context]\`. Report ONLY the exact values printed in the context. Likewise, ONLY report a Path 1B or Path 2B Input block if an explicit \`(input,Path 1B@0)\` or \`(input,Path 2B@0)\` entry appears in \`blocks\`—otherwise Path B branches directly from its \`Split\` block with no input node of its own.
  882: - **DAW Host Insert Mode**: In Cubase, Pro Tools, and Logic Pro, inserting Stadium Native as **Mono>Mono** sums final output to mono regardless of stereo blocks; use **Mono>Stereo** or a stereo track to preserve stereo imaging.
  883: - **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.
  884: 
  885: ## Required Workflow
  886: 1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
  887: 2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
  888:    - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
  889:    - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
  890:    - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
  891: 3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
  892: 4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.
  893: 
  894: ## Signal-Chain Best Practices (Official v1.4 Mono/Stereo Rules)
  895: - **Mono-Only Blocks (Collapse Preceding Stereo to Mono)**: All **Amp**, **Preamp**, **Poly** (e.g. \`L6SPB_PolyWham\`, \`VIC_DelayPolySustain\`), **Clone**, and any \`*Mono\` effect blocks are mono-only and collapse any preceding stereo signal on the same Path to mono. Keep pre-amp FX strictly \`*Mono\` (Wah / Pitch / Compressor / Overdrive / Fuzz) before an Amp/Preamp/Clone.
  896: - **Legacy Subcategory Mono/Stereo Behavior**: Legacy Distortion, Dynamics, and Pitch/Synth models are **mono**; Legacy Modulation & Delay models **vary** (mono, stereo, or mono-in/stereo-out, and adjusting \`Mix\` can narrow the incoming stereo image); Legacy Filter and Reverb models are **stereo**.
  897: - **Whammy Pitch Rules (\`L6SPB_PolyWham\` \`-36..+24\`, \`HD2_PitchPitchWhamMono\`/\`Stereo\` \`-24..+24\`, whole integers only, \`0\`=original pitch)**:
  898:   - **Standard Detune / Directional Sweep (Default)**: ONE endpoint (\`Heel\`/\`HeelShift\` or \`Toe\`/\`ToeShift\`) MUST ALWAYS be \`0\` (original pitch) and the other set to the integer shift (\`-1\`=Eb, \`-2\`=D Std, \`+12\`=+1 oct UP, \`+24\`=+2 oct UP — e.g. Tom Morello's "Like a Stone" solo sweeps **+24 UP**, never -24). Park \`Pedal\`/\`Position\` on the active shifted endpoint (\`1\` for Toe shift, \`0\` for Heel shift) with \`Mix: 1.0\`.
  899:   - **Symmetric Floating Whammy Bar (Manual Opt-In Only)**: ONLY when the user explicitly requests an equally distributed / symmetric / floating whammy-bar setup centered at original pitch (e.g. \`-12\` to \`+12\` or \`-6\` to \`+6\`), set equal opposite integers (\`Heel: -N\`, \`Toe: +N\`) and \`Pedal\`/\`Position: 0.5\` (50% center = original pitch).
  900: - **Amp, Preamp & Agoura™ Deep-Feel Rules (v1.5, always mono)**:
  901:   - **Agoura vs. Legacy HX Amps & Hardware Limit**: Prefer \`Agoura_Amp*\` models for highest sonic detail and responsiveness; \`Legacy\` HX amps (\`HD2_Amp*\`) use considerably less DSP when DSP conservation or classic HX voicing is requested. Under **Hardware Compatibility: On**, keep at most **2 Amp/Preamp/Clone blocks per path** and **4 max per preset** (Hardware Compatibility: Off lifts this cap for Native-only presets). **Proxy™ Clones** support Amp, Amp+Cab, Preamp, and Distortion Clones.
  902:   - **Multi-Channel Agoura Switching (\`Channel\`)**: Many Agoura amps include 2+ amp channels baked into a single block—select \`Channel\` directly rather than stacking duplicate amps when switching voicings.
  903:   - **\`Master\` vs. \`Level\` / \`ChVol\` & Preamp Volume**: \`Master\` is highly interactive with all other amp controls and drives power-tube saturation/feel; \`Level\` (or \`ChVol\`) adjusts overall output volume cleanly with minimum coloration—use \`Level\` to balance loudness between presets. Preamp models (\`HD2_Preamp*\`) vary widely in output volume by circuit; adjust \`Drive\`/\`Volume\` accordingly.
  904:   - **Agoura & Tube Power-Amp Deep-Feel Controls**:
  905:     - **\`Hype\`** (Agoura-only): \`0.0\` = 100% authentic original amp accuracy; raising \`Hype\` (\`0.15–0.35\`) tightens lows, smooths highs, and feels fuller/more forgiving at the expense of vintage accuracy. Avoid \`Hype > 0.75\` unless the user explicitly asks for heavy/max Hype.
  906:     - **\`Sag\`**: Power-supply droop/compression under hard pick attack—set **lower** (\`0.15–0.35\`) for tight modern metal responsiveness and **higher** (\`0.55–0.75\`) for spongy vintage touch dynamics and sustain.
  907:     - **\`Bias\` & \`BiasX\` (\`Bias X\`)**: \`Bias\` shifts power-tube tonality/distortion character; \`BiasX\` (Bias Excursion, highly reactive with \`Drive\` and \`Master\`) sets low (\`0.20–0.35\`) for tighter feel and high (\`0.55–0.75\`) for more power-tube compression.
  908:     - **\`ZPrePost\` (\`Z PrePost\`)**: Places speaker-impedance negative feedback—**higher** values apply impedance interaction at the power-amp output (**Post**), **lower** values feed more interaction back to the power-amp input (**Pre**).
  909:     - **\`Hum\` & \`Ripple\`**: Inject subtle 60 Hz preamp heater hum and 120 Hz rectified AC power-supply ripple for vintage distorted tube realism; keep low (\`<= 0.15\`) on clean, ambient, and tight modern high-gain presets unless vintage grit is requested.
  910: - **Cab Routing, Cab IRs & Haas / Air-Delay Rules**:
  911:   - **Single Cab (1 slot used) & Universal Cut Rules**: Sums incoming signal to **mono input -> panned stereo output**. Keep \`Pan: 0.5\` (center) for standard single-cab chains, use \`Distance\` from \`1.00"\` to \`12.00"\` in \`0.25"\` (\`1/4"\`) increments, \`Angle\` at \`0\` (\`0°\` on-axis) or \`45\` (\`45°\` off-axis), \`LowCut\` (\`80–100 Hz\` electric guitar / \`30–45 Hz\` bass to clear rumble), \`HighCut\` (\`7500–8500 Hz\` on high-gain guitar to eliminate digital fizz / \`8500–10500 Hz\` on cleans), and \`Delay: 0\` (\`0.0 ms\` default, or \`"Auto"\` for air-path delay); place \`*Stereo\` FX **after** a Single Cab.
  912:   - **Dual Cab Complementary Mics & Mono-Safe Haas (\`dualCabSlot\` / \`slotIndex: 0 | 1\`)**: A Cab block holds any two of Guitar Cab, Bass Cab, or Cab IR (\`HX2_ImpulseResponseWithPan\`) and runs **stereo input -> stereo output**. Pan \`slot[0]\` Left (\`0.0\`–\`0.25\`) and \`slot[1]\` Right (\`0.75\`–\`1.0\`), and on same-cab Dual Cabs ALWAYS pair **complementary mics** (Guitar: Dynamic \`57/421/906\` + Ribbon \`121/160/4038\` or Condenser \`414/47/67\`, with varied \`Distance\`/\`Angle\`; Bass: Dynamic \`421/52/112/D6\` + \`4038 Ribbon\` or \`47 Cond FET\`—Bass Cabs have no 121 Ribbon). Keep \`slot[0]\` \`Delay: 0\`; only add \`8–22 ms\` (\`0.008–0.022 s\`) Haas delay on \`slot[1]\` for **stereo** playback (keep \`Delay: 0\` when targeting mono PA/FOH/single-speaker rigs to prevent comb filtering). **\`NO CAB\` (\`HD2_CabMicIr_NoCab\`) is valid ONLY on the right slot (\`slotIndex: 1\`)**.
  913:   - **Cab IRs, \`Mix: 1.0\`, Phase Polarity & Amp/Cab Links**: Cab IRs load \`.wav\` files (2048-sample, 48 kHz, 32-bit float mono; \`.hir\` unsupported). Leave Cab IR \`Mix: 1.0\` (100% wet) for electric guitar/bass cabinets—only blend \`Mix < 1.0\` for acoustic body-resonance IRs. Flip IR \`Polarity: true\` (\`Inverted\`) whenever blending a Cab + 3rd-party Cab IR (or two different vendor IRs) sounds thin. \`Amp>Cab Link\` recalls a matched left-slot cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and \`Cab>Cab Link\` mirrors left-slot cab changes to the right slot.
  914: - **Stereo FX Placement, Pre-Amp Modulation & Multi-Position EQ**:
  915:   - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Cab (or between a mono Amp and a L/R-panned Dual Cab).
  916:   - **Pre-Amp Modulation & Multi-Stage EQ (\`v1.4\` Manual Rules)**: Vintage swirl modulations (Phaser, Uni-Vibe, Flanger, Tremolo) also work musically **before** the Amp when kept strictly \`*Mono\`, and **multiple EQ blocks** may be placed at different stages (e.g. a \`*Mono\` EQ pre-amp to tighten lows/mid-push into overdrive plus a \`*Stereo\` Parametric/Graphic EQ post-cab for final mix sculpting).
  917:   - **Conditional Input Gate, Input \`Trim: 0.0 dB\` Accuracy, Default Wah Bypass & Unity Cab Pairing**: Keep \`Trim: 0\` dB on \`C63_InputHost\` unless explicitly adjusting hot/weak DAW input—per official v1.5 docs, non-zero \`Trim\` boosts/attenuates into the first block and alters modeling response. Enable \`inputParams\` (\`{ noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 }\`) on \`C63_InputHost\` **ONLY** for high-gain / boosted rock-metal rigs—keep \`noiseGate: false\` on clean, vintage crunch, EBow, natural feedback, and ambient swell presets so sustain tails are never chopped. Keep Wah blocks bypassed (\`enabled: false\`) by default unless the user explicitly asks for an active, cocked, or fixed wah tone. Always pair an \`Amp\` with a matching \`Cab\` (\`HD2_CabMicIr_*WithPan\` at \`Level: 0\` dB, \`LowCut: 80–100\` Hz guitar / \`30–45\` Hz bass; Single Cab strictly \`Pan: 0.5, Delay: 0\`) unless amp-only / external IR is requested.
  918:   - **Acoustic Guitar / \`Acoustic Sim\` Presets**: For electric-to-acoustic or direct acoustic tones, use \`L6SPB_AcousGtrSimStereo\` (or \`L6SPB_AcousGtrSimMono\`; \`Mode\`: \`0\`=Standard, \`1\`=Jumbo, \`2\`=Enhanced, \`3\`=Piezo) directly **without** a guitar amp or guitar cab—pair with \`HX2_CompressorLAStudioCompMono\`/\`Stereo\`, \`HX2_EQParametricStereo\`, subtle stereo chorus, and \`VIC_DynPlateStereo\`. Never confuse \`HD2_AmpWoodyBlue\` (an Acoustic 360 bass amp) with an acoustic guitar amp.
  919:   - **Full Amp Heads vs. \`HD2_Preamp*\`, Guitar vs. Bass Matching, & Synth/IR Blocks**:
  920:     - Always choose full \`Agoura_Amp*\` or \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` blocks unless the user explicitly asks for a preamp-only / external power-amp / FX-return chain (or \`HD2_PreampVintagePre\` Studio Tube Pre for mic/DI warmth).
  921:     - Match instrument roles strictly: pair dedicated bass heads (\`Agua\`, \`Ampeg\`, \`SVT\`, \`SVBeast\`, \`TucknGo\`, \`CaliBass\`, \`Cali400\`, \`GCougar\`, \`DelSol\`, \`MandarinPlus200\`, \`WoodyBlue\`) with bass cabs (\`8x10SVTAV\`, \`4x10AmpegPro\`, \`4x10Garden\`, \`6x10CaliPower\`, \`1x15AmpegB15\`, \`1x12Epicenter\`, \`2x15Brute\`, keeping \`LowCut <= 45 Hz\`), and never put bass heads/cabs on electric guitar rigs unless explicitly named.
  922:     - Never use \`HD2_Synth3NoteGenerator*\` or \`HD2_Synth4OSCGenerator*\` for guitar synth pads/swells—they are continuous free-running drone oscillators! Use guitar-tracked \`HD2_SynthSubtractiveStereo\`, \`HD2_FM4SynthString\`, or \`HX2_CompressorAutoSwell*\` + \`VIC_DelayPolySustain\` / shimmer reverb instead.
  923:     - Always prefer built-in \`HD2_CabMicIr_*WithPan\` cabs over \`HX2_ImpulseResponseWithPan\` (which requires the user to load an external \`.wav\` IR file in the plugin) unless an external IR loader block was explicitly requested.
  924:   - **Stage 4 Tone-Engineering Enforcements (4CM/Looper, High-Gain Boosts, >12-Block Bridging, & Feedback/Phase Safety)**:
  925:     - **DAW Plugin Boundary (No 4CM / Send-Return / Looper Blocks)**: Helix Stadium Native has no physical 1/4" FX Loop jacks or verified Looper blocks in \`.hsp\` generation—never emit \`HD2_FXLoop*\`, \`Send\`, \`Return\`, or \`Looper\` blocks; advise routing external hardware inserts or loopers on the DAW host track.
  926:     - **High-Gain Boost Staging & Input Gate**: When boosting a high-gain amp (\`EVPanama\`, \`Revv\`, \`GermanUbersonic\`, \`CaliRectifire\`, \`DasBenzin\`, \`OmegaGrano\`, \`PlacaterDirty\`, \`SoloLeadOD\`) with an overdrive (\`Scream808\`, \`Minotaur\`, \`HorizonDrive\`, \`Pillars\`, \`StuporOD\`), dial the pedal as a clean tightener (\`Gain\`/\`Drive: 0.05–0.25\`, \`Level: 0.70–0.85\`), keep amp \`Drive\` tight (\`0.55–0.78\`), and enable \`inputParams: { noiseGate: true, threshold: -48, decay: 0.1 }\`.
  927:     - **Chain Gain-Staging, 4-Class \`Master\` vs. \`ChVol\`/\`Level\`, GSG100 & v1.3/v1.4 Agoura Amp Nuances**: Keep \`Master\` controlled (\`0.35–0.55\`) on preamp-driven modern high-gain heads AND on \`HD2_AmpGSG100\` (whose 100W power stage turns harsh when cranked), while vintage non-master & boutique crunch amps (Plexi, \`Brit SL100\`, \`Matchstick 30\`, \`Prosecutor\`, Tweed, AC30) may run higher \`Master\` (\`0.65–0.85\`) for authentic power-tube saturation; use \`ChVol\`/\`Level\` for clean loudness matching.
  928:       - **\`Brit SL100\` (v1.4)**: Combines 4 Superlead eras (\`Era\`: \`'67\`, \`'68\`, \`'70\`, \`'71\`) × 3 channels (\`Normal\`, \`Bright\`, \`Jumped\`); later eras add preamp gain, tighter bass, and upper-mid crunch. \`BrightCap\` adds treble bleed on \`Brt Drive\` at lower gain (no effect on \`Normal\`); inactive \`Nrm/Brt Drive\` can subtly bleed into the active channel.
  929:       - **\`Omega Granophyre\` (v1.4)**: \`Jack\` (\`Low\`/\`High\`), \`Voice\` (lower vs. higher Mid focus), \`NFB\` (\`Open\` smoother/darker vs. \`Closed\` tighter/more aggressive), \`Depth\`, and inverse \`Volume\` vs. \`Master\` balance (low \`Volume\` + higher \`Master\` = big chunky lows; high \`Volume\` + lower \`Master\` = darker midrange grit).
  930:       - **\`Prosecutor\` (v1.4)**: Agoura evolution of the Line 6 Litigator (smooth, touch-sensitive boutique crunch/overdrive, not a metal amp).
  931:       - **\`Matchstick 30\` (v1.3)**: \`Ch 1\` (Bass/Treble), \`Ch 2\` (6-position \`Ch2 Tone\` thin-to-thick envelope), or \`Jumped\`, plus normalized \`High Cut\`.
  932:       - **\`Mandarin Rock 3\` (v1.3)**: \`Normal\` vs. \`Overdrive\` channels, \`OD Master\` (OD channel power saturation), and \`Attenuator\` (trims signal between phase inverter and power tubes).
  933:       - **\`HD2_AmpGSG100\` & Multi-Drive Stacking**: On GSG100, \`FETBoost\` (+7–9 dB), \`Drive\`, \`PAB\` (bypasses Bass/Mid/Treble), and \`ODSwitch\`/\`ODDrive\` cascade in series—avoid stacking hot pedals over all 4 stages and keep \`PAB: false\` when dialing Bass/Mid EQ. When stacking 2+ pre-amp drives, run the upstream pedal as a clean boost (\`Gain <= 0.25\`, \`Level >= 0.75\`) unless wall-of-fuzz/doom is requested, and keep cumulative post-amp/cab/EQ/output dB trims near \`0 dB\` unity.
  934:     - **12-Slot Grid Bridging, Safe Delay Feedback, & Parallel Phase**: Bridge chains exceeding 12 blocks across Path 1 -> Path 2 (\`P35_OutputPath2A\` -> \`C63_InputNone\`), keep delay \`Feedback <= 0.85\` (\`<= 0.48\` on \`Cosmos Echo\`, which self-oscillates around 50%) unless self-oscillation is requested, set \`Mix: 1.0\` on parallel Path B Delay/Reverb loops when Path A is dry, and never leave an empty raw-DI parallel Path B across an electric guitar Amp+Cab. On distorted rigs, place non-poly monophonic harmonizers (\`Twin Harmony\`, \`Simple Pitch\`, \`Dual Pitch\`) **after distortion (between Amp and Cab)** for clean tracking, and route any intentionally requested \`3 Note Generator\` / \`4 OSC Generator\` drone onto a **parallel Path B** branch (\`DryLevel: -60 dB\`).
```

`[lib/server/ai-tools.ts lines 7113..7193]`
```ts
 7113: }
 7114: 
 7115: /**
 7116:  * Official v1.4 manual rule: Adding an Amp pairs a matching Cab block by default unless the user
 7117:  * explicitly disables cab pairing ("no cab", "amp only", "external IR") or already placed a cab/IR.
 7118:  * Also filters Intro-restricted categories when the user states they run Helix Stadium Native Intro.
 7119:  */
 7120: /**
 7121:  * Stage 3A-3D Pre-Encode Enforcement:
 7122:  * - 3A: Promotes stripped `HD2_Preamp*` blocks to full `HD2_Amp*` heads unless preamp-only was requested.
 7123:  * - 3B: Enforces Guitar vs. Bass amp/cab role matching and preserves low-end bass cab LowCut (<= 45 Hz).
 7124:  * - 3C: Replaces unrequested free-running `3 Note Generator` / `4 OSC Generator` drone synths with guitar-tracked synths.
 7125:  * - 3D: Replaces unrequested empty `HX2_ImpulseResponseWithPan` IR blocks with built-in `HD2_CabMicIr_*WithPan` cabs
 7126:  *       (or emits a `.wav` IR reminder warning when an external IR loader was explicitly requested).
 7127:  */
 7128: export function enforceStage3BlockReadinessOnFlows(
 7129:   spec: HighLevelPresetSpec,
 7130:   userIntentText: string,
 7131:   targetVersion: string,
 7132:   warnings: string[]
 7133: ): void {
 7134:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 7135: 
 7136:   const allowPreampOnly = userExplicitlyRequestsPreampBlock(userIntentText)
 7137:   const allowDroneOsc = userExplicitlyRequestsDroneGenerator(userIntentText)
 7138:   const allowIrBlock = userExplicitlyRequestsIrBlock(userIntentText)
 7139:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 7140:   const userExplicitlySetHzCut = /\b(?:low\s*cut|high[-\s]*pass|hpf)\s*(?:at|to|:|=)?\s*\d+\s*hz\b/i.test(
 7141:     userIntentText
 7142:   )
 7143:   const userNamedGuitarCabOnBass = /\b(?:4x12|2x12|1x12\s*(?:us|blue|cali|open|fullerton|grammatico)|greenback|brit\s*v30|uber\s*v30)\b/i.test(
 7144:     userIntentText
 7145:   )
 7146:   const userNamedBassCabOnGuitar = /\b(?:8x10|1x15|6x10|4x10\s*(?:ampeg|garden)|svt|epifani|epicenter|calipower|2x15\s*brute)\b/i.test(
 7147:     userIntentText
 7148:   )
 7149: 
 7150:   for (const fl of spec.flows) {
 7151:     if (!fl || !Array.isArray(fl.blocks)) continue
 7152: 
 7153:     // Pass 1: 3A (Preamp -> Full Amp), 3C (Free-running Drone -> Guitar-tracked Synth), & Guitar WoodyBlue fix
 7154:     for (let i = 0; i < fl.blocks.length; i++) {
 7155:       const blk = fl.blocks[i]
 7156:       if (!blk || typeof blk.modelId !== 'string') continue
 7157: 
 7158:       if (!allowPreampOnly && isStrippedAmpPreampModel(blk.modelId)) {
 7159:         const fullAmpId = resolveFullAmpHeadForPreamp(blk.modelId, targetVersion)
 7160:         if (fullAmpId) {
 7161:           warnings.push(
 7162:             `Promoted stripped preamp "${blk.modelId}" to full amp head "${fullAmpId}" (specify "preamp block only" to omit power-amp modeling).`
 7163:           )
 7164:           blk.modelId = fullAmpId
 7165:           blk.type = 'amp'
 7166:         }
 7167:       }
 7168: 
 7169:       if (
 7170:         instrumentRole === 'guitar' &&
 7171:         /^HD2_(?:Amp|Preamp)WoodyBlue$/i.test(blk.modelId) &&
 7172:         !/\b(?:woody|acoustic\s*360)\b/i.test(userIntentText)
 7173:       ) {
 7174:         if (/\bacoustic\b/i.test(userIntentText)) {
 7175:           warnings.push(
 7176:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with direct "L6SPB_AcousGtrSimStereo" for acoustic guitar.`
 7177:           )
 7178:           blk.modelId = 'L6SPB_AcousGtrSimStereo'
 7179:           blk.type = 'fx'
 7180:           blk.params = { Mode: 1, Body: 0.55, Top: 0.65, Shimmer: 0.35 }
 7181:         } else {
 7182:           warnings.push(
 7183:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with clean guitar amp "Agoura_AmpUSDoubleBlack".`
 7184:           )
 7185:           blk.modelId = 'Agoura_AmpUSDoubleBlack'
 7186:           blk.type = 'amp'
 7187:           blk.params = {}
 7188:         }
 7189:       }
 7190: 
 7191:       if (!allowDroneOsc && isFreeRunningOscillatorModel(blk.modelId)) {
 7192:         const hasDownstreamAmp = fl.blocks
 7193:           .slice(i + 1)
```

`[lib/server/ai-tools.ts lines 7355..7435]`
```ts
 7355:           const matchedGtrCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
 7356:           warnings.push(
 7357:             `Replaced bass cab "${blk.modelId}" with matching guitar cab "${matchedGtrCab}" for guitar amp "${primaryFlowAmpId}".`
 7358:           )
 7359:           blk.modelId = matchedGtrCab
 7360:         }
 7361:         if (blk.dualCabSlot && isBassCabModel(blk.dualCabSlot.modelId)) {
 7362:           const secondGtrAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
 7363:           blk.dualCabSlot.modelId = resolveMatchingDefaultCabForAmp(secondGtrAmpId, targetVersion)
 7364:         }
 7365:       }
 7366:     }
 7367:   }
 7368: }
 7369: 
 7370: export function ensureMatchingCabForGeneratedFlows(
 7371:   spec: HighLevelPresetSpec,
 7372:   userIntentText: string,
 7373:   targetVersion: string,
 7374:   warnings: string[]
 7375: ): void {
 7376:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 7377: 
 7378:   if (userMentionsIntroLicense(userIntentText)) {
 7379:     for (const fl of spec.flows) {
 7380:       if (!fl || !Array.isArray(fl.blocks)) continue
 7381:       const kept: typeof fl.blocks = []
 7382:       for (const blk of fl.blocks) {
 7383:         if (blk && typeof blk.modelId === 'string' && isModelRestrictedInIntroLicense(blk.modelId)) {
 7384:           warnings.push(
 7385:             `Omitted Intro-restricted model "${blk.modelId}" (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro).`
 7386:           )
 7387:           continue
 7388:         }
 7389:         kept.push(blk)
 7390:       }
 7391:       fl.blocks = kept
 7392:     }
 7393:   }
 7394: 
 7395:   if (userExplicitlyRequestsNoCab(userIntentText)) return
 7396: 
 7397:   const isCabOrIrBlock = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 7398:     if (!b || typeof b.modelId !== 'string') return false
 7399:     if (b.type === 'cab' || b.type === 'ir') return true
 7400:     const m = getModel(b.modelId)
 7401:     if (m && (m.type === 'cab' || m.category === 'cab')) return true
 7402:     return /cabmicir|impulseresponse/i.test(b.modelId)
 7403:   }
 7404: 
 7405:   const isFullAmpHead = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 7406:     if (!b || typeof b.modelId !== 'string') return false
 7407:     if (/preamp/i.test(b.modelId)) return false
 7408:     if (b.type === 'amp') return true
 7409:     const m = getModel(b.modelId)
 7410:     if (m && (m.type === 'amp' || m.category === 'amp')) return true
 7411:     return /^(?:Agoura|HD2)_Amp/i.test(b.modelId)
 7412:   }
 7413: 
 7414:   const presetAlreadyHasCab = spec.flows.some(
 7415:     (fl) => fl && Array.isArray(fl.blocks) && fl.blocks.some(isCabOrIrBlock)
 7416:   )
 7417:   if (presetAlreadyHasCab) return
 7418: 
 7419:   for (const fl of spec.flows) {
 7420:     if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length >= 12) continue
 7421:     const ampIndices: number[] = []
 7422:     fl.blocks.forEach((b, idx) => {
 7423:       if (isFullAmpHead(b)) ampIndices.push(idx)
 7424:     })
 7425:     if (ampIndices.length === 0) continue
 7426: 
 7427:     const joinIdx = fl.blocks.findIndex(
 7428:       (b) =>
 7429:         b &&
 7430:         (b.type === 'join' ||
 7431:           normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 7432:     )
 7433:     if (ampIndices.length >= 2 && joinIdx > ampIndices[0]) {
 7434:       const ampA = fl.blocks[ampIndices[0]]
 7435:       const ampB = fl.blocks[ampIndices[1]]
```

`[lib/server/ai-tools.ts lines 7506..7586]`
```ts
 7506: }
 7507: 
 7508: /**
 7509:  * Shared `generate_helix_preset` execution pipeline used by both live chat and offline replay
 7510:  * (`scripts/replay-chat-log.ts`) so replay runs the exact same Join Level/Pan, Delay SyncSelect2,
 7511:  * Whammy, Auto-Cab, and Intro-license guards as live generation.
 7512:  */
 7513: /**
 7514:  * Stage 4B & 4D Tone-Safety Pre-Encode Enforcement:
 7515:  * - 4B: Auto-engages `C63_InputHost` `noiseGate: true` (`threshold: -48 dB`) on modern high-gain rigs and
 7516:  *       stages pre-amp overdrive tighteners (`Gain: 0.15`, `Level >= 0.75`, amp `Drive <= 0.75`) when maxed out.
 7517:  * - 4D: Caps runaway delay `Feedback` (`> 0.88` -> `0.85`) unless self-oscillation is requested, removes or
 7518:  *       populates empty raw-DI parallel branches across electric guitar Amps, and enforces `Mix: 1.0` kill-dry
 7519:  *       on parallel Path B wet loops when Path A is a dry pass-through wire.
 7520:  */
 7521: export function enforceStage4ToneSafetyOnFlows(
 7522:   spec: HighLevelPresetSpec,
 7523:   userIntentText: string,
 7524:   targetVersion: string,
 7525:   warnings: string[]
 7526: ): void {
 7527:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 7528: 
 7529:   const toNormKnob = (raw: unknown): number | undefined => {
 7530:     const n = typeof raw === 'number' ? raw : Number(raw)
 7531:     if (!Number.isFinite(n) || n < 0) return undefined
 7532:     if (n > 10 && n <= 100) return n / 100
 7533:     if (n > 1 && n <= 10) return n / 10
 7534:     return n
 7535:   }
 7536: 
 7537:   const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userIntentText)
 7538:   const userDisabledGate =
 7539:     /\b(?:no\s+(?:noise\s+)?gate|without\s+(?:a\s+)?(?:noise\s+)?gate|(?:noise\s+)?gate\s+(?:off|disabled|false))\b/i.test(
 7540:       userIntentText
 7541:     )
 7542:   const userExplicitPedalGain =
 7543:     /\b(?:scream(?:er)?|808|overdrive|ts[-\s]*[89]|boost|minotaur|horizon|pillars|plumes|sd[-\s]*1)\b[^.\n]{0,45}\b(?:gain|drive)\s*(?:at|to|:|=)\s*(?:0\.[4-9]|1(?:\.0)?\b|[4-9](?:\.\d)?\b|10\b|[4-9]\d%|100%)/i.test(
 7544:       userIntentText
 7545:     )
 7546:   const userExplicitMaxAmpDrive =
 7547:     /\b(?:amp|5150|panama|revv|rectif|diezel|benzin|ubersonic|omega|granophyre|vitriol|placater|slo|lead)\b[^.\n]{0,45}\b(?:gain|drive|pregain)\s*(?:at|to|:|=)\s*(?:0\.9\d*|1(?:\.0)?\b|9(?:\.\d)?\b|10\b|9\d%|100%)/i.test(
 7548:       userIntentText
 7549:     )
 7550:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 7551:   const wantsRawDi = /\b(?:dry\s+di|raw\s+di|direct\s+di|clean\s+di|unprocessed\s+dry)\b/i.test(
 7552:     userIntentText
 7553:   )
 7554:   const wantsParallelClean =
 7555:     /\b(?:parallel\s+clean|clean\s+(?:and|&|\+|with|in\s+parallel)\s+(?:dirty|high[-\s]*gain|distort|crunch|overdrive)|blend\s+(?:a\s+)?clean)\b/i.test(
 7556:       userIntentText
 7557:     )
 7558:   const wantsPartialParallelMix =
 7559:     /\b(?:path\s*b|parallel)\b[^.\n]{0,40}\bmix\s*(?:at|to|:|=)?\s*(?:[1-8]?\d%|0\.[1-8])/i.test(
 7560:       userIntentText
 7561:     )
 7562: 
 7563:   const wantsEbowGen = userRequestsEbowFeedback(userIntentText)
 7564:   const wantsFbOnGen = userExplicitlyRequestsFeedbackerOn(userIntentText)
 7565:   const wantsPolyOnGen = userExplicitlyRequestsPolySustainOn(userIntentText)
 7566:   const wantsMaxFbGainGen =
 7567:     /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
 7568:       userIntentText
 7569:     )
 7570: 
 7571:   spec.flows.forEach((fl, flowIdx) => {
 7572:     if (!fl || !Array.isArray(fl.blocks)) return
 7573: 
 7574:     // Stage B Playbook Couplings on fresh generation:
 7575:     // - VIC_DelayPolySustain: bypassed (OFF) by default with Trails=true unless explicitly requested ON
 7576:     // - VIC_FeedbackSim: Always ON + DryCtrl=2 for EBow; OFF by default for on-demand feedback unless explicitly requested ON
 7577:     // - HD2_AmpGSG100: ODDrive/ODLevel auto-enables ODSwitch=true
 7578:     for (const blk of fl.blocks) {
 7579:       if (!blk || typeof blk.modelId !== 'string') continue
 7580:       if (blk.modelId === 'VIC_DelayPolySustain') {
 7581:         const pp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
 7582:         if (!wantsPolyOnGen) {
 7583:           if (blk.enabled !== false) {
 7584:             warnings.push(
 7585:               'Loaded VIC_DelayPolySustain bypassed (OFF) by default so you can strike a note/chord first and manually engage freeze (deactivating fades out via Trails=true).'
 7586:             )
```

`[lib/server/ai-tools.ts lines 9641..9721]`
```ts
 9641:       }
 9642:     }
 9643:   }
 9644: }
 9645: 
 9646: /**
 9647:  * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 9648:  * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 9649:  * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 9650:  * and W/D/W to the W/D/W compiler).
 9651:  */
 9652: /**
 9653:  * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 9654:  * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 9655:  */
 9656: export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
 9657:   if (Array.isArray(raw)) return raw
 9658:   if (typeof raw !== 'string') return undefined
 9659:   let s = raw.trim()
 9660:   const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
 9661:   if (fence) s = fence[1].trim()
 9662:   const start = s.indexOf('[')
 9663:   if (start < 0) return undefined
 9664: 
 9665:   const out: string[] = []
 9666:   const stack: Array<'[' | '{'> = []
 9667:   let inStr = false
 9668:   let esc = false
 9669: 
 9670:   for (let i = start; i < s.length; i++) {
 9671:     const ch = s[i]
 9672:     if (inStr) {
 9673:       out.push(ch)
 9674:       if (esc) {
 9675:         esc = false
 9676:       } else if (ch === '\\') {
 9677:         esc = true
 9678:       } else if (ch === '"') {
 9679:         inStr = false
 9680:       }
 9681:       continue
 9682:     }
 9683:     if (ch === '"') {
 9684:       inStr = true
 9685:       out.push(ch)
 9686:       continue
 9687:     }
 9688:     if (ch === '[' || ch === '{') {
 9689:       stack.push(ch)
 9690:       out.push(ch)
 9691:       continue
 9692:     }
 9693:     if (ch === ']' || ch === '}') {
 9694:       if (stack.length === 0) continue
 9695:       const top = stack[stack.length - 1]
 9696:       const expected = top === '[' ? ']' : '}'
 9697:       if (ch === expected) {
 9698:         // Heal premature top-level `], {` or `}}]}, {` mid-array so trailing bare blocks / sub-flows are never truncated
 9699:         if (ch === ']' && stack.length === 1) {
 9700:           const rest = s.slice(i + 1).replace(/^[\s\}]+/, '')
 9701:           if (rest.startsWith(',') && rest.slice(1).trimStart().charCodeAt(0) === 123) {
 9702:             continue
 9703:           }
 9704:         }
 9705:         stack.pop()
 9706:         out.push(ch)
 9707:         if (stack.length === 0) {
 9708:           try {
 9709:             const parsed = JSON.parse(out.join(''))
 9710:             if (Array.isArray(parsed)) return parsed
 9711:           } catch {
 9712:             return undefined
 9713:           }
 9714:           return undefined
 9715:         }
 9716:       } else {
 9717:         // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
 9718:         continue
 9719:       }
 9720:       continue
 9721:     }
```

`[lib/server/ai-tools.ts lines 9839..9919]`
```ts
 9839:     flows.length === 2 &&
 9840:     hasSplitOrJoin(flows[0]) &&
 9841:     isCompanionBranchFor(flows[0], flows[1]) &&
 9842:     getBlks(flows[1]).some((b) => {
 9843:       const mid = normalizeRoutingModelAlias(String(b?.modelId ?? ''))
 9844:       return !isEndpointMid(mid) && (b?.type === 'amp' || getModel(mid)?.category === 'amp')
 9845:     })
 9846:   ) {
 9847:     const merged0 = mergePair(flows[0], flows[1])
 9848:     if (/^P35_OutputPath2/i.test(String(merged0.outputModelId ?? ''))) merged0.outputModelId = 'C63_OutputHost'
 9849:     return [merged0]
 9850:   }
 9851:   return flows
 9852: }
 9853: 
 9854: export function compileDeterministicAdvancedSplits(
 9855:   rawSpec: Record<string, unknown>,
 9856:   userText: string,
 9857:   opts?: { targetVersion?: string; inspectedModelIds?: string[] }
 9858: ): string[] {
 9859:   const warnings: string[] = []
 9860:   if (!rawSpec || typeof rawSpec !== 'object') return warnings
 9861:   if (!Array.isArray(rawSpec.flows)) {
 9862:     const recovered = extractBalancedJsonArray(rawSpec.flows)
 9863:     if (Array.isArray(recovered)) {
 9864:       rawSpec.flows = recovered
 9865:     }
 9866:   }
 9867:   if (Array.isArray(rawSpec.flows)) {
 9868:     rawSpec.flows = coalesceParallelSubflows(rawSpec.flows)
 9869:   }
 9870:   const flows = rawSpec.flows
 9871:   if (!Array.isArray(flows) || flows.length === 0) return warnings
 9872:   const clean = stripPresetContext(userText || '').trim()
 9873:   if (!clean) return warnings
 9874: 
 9875:   const targetVer = opts?.targetVersion ?? getDefaultVersion()
 9876:   // [hx-audit-d3-1-to-5-v4-6]
 9877:   const inspectedList = (Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []).map(
 9878:     (id) => resolveCatalogModelId(id) ?? id
 9879:   )
 9880: 
 9881:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 9882:   const isWdw =
 9883:     topo === 'wdw' ||
 9884:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 9885:   if (isWdw) return warnings
 9886: 
 9887:   const wantsMultiInputs =
 9888:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 9889:       clean
 9890:     )
 9891:   if (wantsMultiInputs) return warnings
 9892: 
 9893:   const wantsSuperSerial =
 9894:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 9895:   if (wantsSuperSerial) return warnings
 9896: 
 9897:   const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
 9898:     if (!b || typeof b !== 'object') return false
 9899:     const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
 9900:     return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
 9901:   }
 9902:   const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
 9903:     if (!b || typeof b !== 'object') return false
 9904:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 9905:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 9906:   }
 9907:   const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
 9908:     if (!b || typeof b !== 'object') return false
 9909:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 9910:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 9911:   }
 9912:   const getBlkCat = (b: Record<string, unknown> | undefined): string => {
 9913:     if (!b || typeof b !== 'object') return ''
 9914:     return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
 9915:   }
 9916:   const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
 9917:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
 9918:   const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
 9919:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))
```

`[lib/server/ai-tools.ts lines 10365..10445]`
```ts
10365:       buildLoopJoin(0),
10366:       ...coreShared,
10367:       buildLoopSplit(1),
10368:       ...loop2A,
10369:       ...loop2B,
10370:       buildLoopJoin(1),
10371:     ]
10372:     warnings.push(
10373:       'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
10374:     )
10375:   }
10376: 
10377:   return warnings
10378: }
10379: 
10380: export function validateAdvancedSplitSaveInvariants(
10381:   rawSpec: Record<string, unknown>,
10382:   userText: string
10383: ): string | undefined {
10384:   if (!rawSpec || typeof rawSpec !== 'object') return undefined
10385:   const flows = rawSpec.flows
10386:   if (!Array.isArray(flows) || flows.length === 0) return undefined
10387:   const clean = stripPresetContext(userText || '').trim()
10388:   if (!clean) return undefined
10389: 
10390:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
10391:   const isWdw =
10392:     topo === 'wdw' ||
10393:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
10394:   if (isWdw) return undefined
10395: 
10396:   const wantsMultiInputs =
10397:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
10398:       clean
10399:     )
10400:   if (wantsMultiInputs) return undefined
10401: 
10402:   const wantsSuperSerial =
10403:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
10404:   if (wantsSuperSerial) return undefined
10405: 
10406:   const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
10407:     if (!b || typeof b !== 'object') return false
10408:     if (String(b.type ?? '').toLowerCase() === 'split') return true
10409:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
10410:   }
10411:   const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
10412:     if (!b || typeof b !== 'object') return false
10413:     if (String(b.type ?? '').toLowerCase() === 'join') return true
10414:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
10415:   }
10416:   const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
10417:     if (!b || typeof b !== 'object') return false
10418:     if (String(b.type ?? '').toLowerCase() === 'amp') return true
10419:     return getModel(String(b.modelId ?? ''))?.category === 'amp'
10420:   }
10421: 
10422:   const wantsMultiLoop =
10423:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
10424:       clean
10425:     )
10426:   const wantsMultiLoopOnFlow0 =
10427:     wantsMultiLoop &&
10428:     (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
10429:       /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
10430:         clean
10431:       ))
10432: 
10433:   const wantsOneIntoTwo =
10434:     /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
10435:       clean
10436:     ) ||
10437:     (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
10438:       /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
10439:     /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
10440:       clean
10441:     )
10442: 
10443:   // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
10444:   if (wantsOneIntoTwo && !wantsMultiLoop) {
10445:     const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
```

`[lib/server/ai-tools.ts lines 10566..10646]`
```ts
10566:     }
10567: 
10568:     for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
10569:       const [sIdx, jIdx] = closedSpans[loopIdx]
10570:       const span = blocks.slice(sIdx + 1, jIdx)
10571:       const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
10572:       if (span.length === 0 || p1InSpan.length === 0) {
10573:         return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
10574:       }
10575:     }
10576:   }
10577: 
10578:   return undefined
10579: }
10580: 
10581: export function applyGenerateHelixPreset(
10582:   input: Record<string, unknown>,
10583:   opts: ModifyHelixTemplateOptions,
10584:   onHspGenerated?: (hsp: HspResult) => void
10585: ): Record<string, unknown> {
10586:   const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
10587:   if (lockedGenBlock) {
10588:     return lockedGenBlock
10589:   }
10590:   const isLocal = opts.provider === 'local'
10591:   const targetVersion = opts.targetVersion || getDefaultVersion()
10592:   const rawSpec = input as unknown as HighLevelPresetSpec
10593:   const spec = structuredClone(rawSpec)
10594:   if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
10595:     const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
10596:     const parsedFlows =
10597:       extractBalancedJsonArray(rawFlowsVal) ?? parseLenientJsonArray(rawFlowsVal)
10598:     if (Array.isArray(parsedFlows)) {
10599:       spec.flows = parsedFlows as HighLevelPresetSpec['flows']
10600:     }
10601:   }
10602:   if (Array.isArray(spec.flows)) {
10603:     spec.flows = coalesceParallelSubflows(spec.flows) as HighLevelPresetSpec['flows']
10604:     // [hx-48block-pathgrouped-inspan-v4-5]
10605:     for (const fl of spec.flows) {
10606:       if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length < 3) continue
10607:       const isSp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10608:         Boolean(b && (b.type === 'split' || normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')))
10609:       const isJn = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
10610:         Boolean(b && (b.type === 'join' || normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'))
10611:       const sIdx = fl.blocks.findIndex(isSp)
10612:       const jIdx = sIdx >= 0 ? fl.blocks.findIndex((b, idx) => idx > sIdx && isJn(b)) : -1
10613:       if (sIdx >= 0 && jIdx > sIdx) {
10614:         const hasP1InSpan = fl.blocks.slice(sIdx + 1, jIdx).some((b) => b && b.path === 1)
10615:         const hasLaterSplit = fl.blocks.slice(jIdx + 1).some(isSp)
10616:         const trailingP1 = fl.blocks.slice(jIdx + 1).filter((b) => b && b.path === 1)
10617:         if (!hasP1InSpan && !hasLaterSplit && trailingP1.length > 0) {
10618:           const trailingNonP1 = fl.blocks.slice(jIdx + 1).filter((b) => !b || b.path !== 1)
10619:           fl.blocks = [
10620:             ...fl.blocks.slice(0, jIdx),
10621:             ...trailingP1,
10622:             fl.blocks[jIdx],
10623:             ...trailingNonP1,
10624:           ]
10625:         }
10626:       }
10627:     }
10628:   }
10629:   if (Array.isArray(spec.flows)) {
10630:     for (const fl of spec.flows) {
10631:       if (!fl || typeof fl !== 'object') continue
10632:       const flRec = fl as unknown as Record<string, unknown>
10633:       if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
10634:         if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
10635:           flRec.outputModelId = flRec.inputModelId
10636:         }
10637:         flRec.inputModelId = 'C63_InputNone'
10638:       }
10639:     }
10640:   }
10641:   const genUserIntentText =
10642:     opts.messages && opts.messages.length > 0
10643:       ? opts.messages
10644:           .filter((m) => m.role === 'user')
10645:           .slice(-2)
10646:           .map((m) => stripPresetContext(m.content))
```

`[lib/server/ai-tools.ts lines 11015..11095]`
```ts
11015:         }
11016:       }
11017:     }
11018:   }
11019: 
11020:   // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
11021:   const wantsExplicitJoin =
11022:     !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
11023:     (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
11024:       /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
11025:   const wantsSharedPostJoinCab =
11026:     /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
11027:       genUserIntentText
11028:     )
11029: 
11030:   // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
11031:   if (
11032:     Array.isArray(spec.flows) &&
11033:     spec.flows.length >= 1 &&
11034:     !userWantsWdw &&
11035:     !userExplicitlyWantsDualInputs &&
11036:     (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
11037:     wantsExplicitJoin
11038:   ) {
11039:     const cf0 = spec.flows[0]
11040:     if (cf0 && Array.isArray(cf0.blocks)) {
11041:       const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11042:         Boolean(
11043:           b &&
11044:             (b.type === 'split' ||
11045:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
11046:         )
11047:       const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11048:         Boolean(
11049:           b &&
11050:             (b.type === 'join' ||
11051:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
11052:         )
11053:       const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11054:         String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
11055:       const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11056:         Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
11057:       const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11058:         Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))
11059: 
11060:       const splitCount = cf0.blocks.filter(isCSplit).length
11061:       const joinCount = cf0.blocks.filter(isCJoin).length
11062:       if (splitCount <= 1 && joinCount <= 1) {
11063:         let mutatedCanonical = false
11064:         if (cf0.path1InputModelId) {
11065:           delete cf0.path1InputModelId
11066:           delete cf0.path1InputParams
11067:           mutatedCanonical = true
11068:         }
11069:         if (spec.flows.length === 1) {
11070:           if (cf0.path1OutputModelId) {
11071:             delete cf0.path1OutputModelId
11072:             delete cf0.path1OutputParams
11073:             mutatedCanonical = true
11074:           }
11075:           cf0.outputModelId = 'C63_OutputHost'
11076:           if (spec.topology !== 'parallel_join') {
11077:             spec.topology = 'parallel_join'
11078:             mutatedCanonical = true
11079:           }
11080:         }
11081: 
11082:         // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
11083:         let csIdx = cf0.blocks.findIndex(isCSplit)
11084:         if (csIdx < 0) {
11085:           const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
11086:           const splitModelId =
11087:             splitPref.flow0SplitModelId ??
11088:             (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
11089:               ? 'P35_AppDSPSplitXOver'
11090:               : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
11091:                 ? 'P35_AppDSPSplitAB'
11092:                 : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
11093:                   ? 'P35_AppDSPSplitDyn'
11094:                   : 'P35_AppDSPSplitY')
11095:           const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
```

`[lib/server/ai-tools.ts lines 11750..11830]`
```ts
11750:           }
11751:         }
11752: 
11753:         if (changedParallelSpan) {
11754:           for (const b of f0.blocks) {
11755:             if (b) delete b.position
11756:           }
11757:           whammyPreWarnings.push(
11758:             'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
11759:           )
11760:         }
11761:       }
11762:     }
11763:   }
11764: 
11765:   // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
11766:   if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
11767:     const f0 = spec.flows[0]
11768:     const f1 = spec.flows[1]
11769:     if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
11770:       const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11771:         Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
11772:       const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11773:         Boolean(
11774:           b &&
11775:             (b.type === 'split' ||
11776:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
11777:         )
11778:       const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
11779:         Boolean(
11780:           b &&
11781:             (b.type === 'join' ||
11782:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
11783:         )
11784: 
11785:       f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
11786:       f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
11787: 
11788:       const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
11789:       const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
11790:       const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
11791:         ? rawF0P1Out
11792:         : rawF0Out.startsWith('P35_OutputPath2')
11793:           ? rawF0Out
11794:           : 'P35_OutputPath2A'
11795:       delete f0.path1InputModelId
11796:       delete f0.path1InputParams
11797:       f0.outputModelId = 'C63_OutputHost'
11798:       f0.path1OutputModelId = resolvedWdwBridge
11799: 
11800:       const f0CabIdx = f0.blocks.findIndex(
11801:         (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
11802:       )
11803:       const f0AmpIdx = f0.blocks.findIndex(
11804:         (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
11805:       )
11806:       const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
11807:       if (f0Pivot >= 0) {
11808:         const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
11809:         f0.blocks = f0.blocks.filter((b, idx) => {
11810:           if (idx <= f0Pivot || !b) return true
11811:           const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
11812:           if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
11813:             hoistedDryWet.push({ ...b })
11814:             return false
11815:           }
11816:           return true
11817:         })
11818:         if (hoistedDryWet.length > 0) {
11819:           f1.blocks.push(...hoistedDryWet)
11820:         }
11821:       }
11822: 
11823:       let hasUnclosedF0Split = false
11824:       for (const b of f0.blocks) {
11825:         if (isWdwSplit(b)) hasUnclosedF0Split = true
11826:         else if (isWdwJoin(b)) hasUnclosedF0Split = false
11827:       }
11828:       if (!hasUnclosedF0Split) {
11829:         f0.blocks.push({
11830:           modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
```

`[lib/server/ai-tools.ts lines 13615..13695]`
```ts
13615: 
13616:   // [hx-tone-lookup-explainer-v5-9c]
13617:   const localToneLookupExecutionRules =
13618:     '\n\nIMPORTANT FOR LOCAL TONE-LOOKUP EXECUTION:\n' +
13619:     '1. Do NOT attempt to generate or modify a preset—answer the user\'s block/effect/parameter question directly.\n' +
13620:     // [hx-tone-lookup-snapshot-marker-v5-9c]
13621:     '2. If a pre-verified catalog schema snapshot section is present above and no artist/song is asked, SKIP all tool calls and write a complete, accurate Markdown explanation covering EVERY listed parameter (including `Mix`, `Level`, and `Trails`), exact `min..max` bounds and units (`Hz`, `dB`, `s`, `0.0–1.0`), both `*Stereo` and `*Mono` variants when listed, and parameter/switch interactions—NEVER invent unlisted parameters.\n' +
13622:     '3. Otherwise: ONLY call `search_rig_tone` ONCE when an artist, song, or album is named (SKIP `search_rig_tone` on pure Helix block questions), batch `search_helix_models` into ONE turn using short 1–2 word keywords + `category`, and call `get_helix_model_params` ONCE so every parameter name and `min`/`max` range is catalog-verified.\n' +
13623:     '4. For artist/gear lookups, clearly list: (a) real-world hardware + control layout/settings, (b) exact Helix `modelId` or `"Nearest effect in Helix:"` if not modeled, and (c) approximate verified Helix parameter values.'
13624: 
13625:   const systemContent = isToneLookupOnly
13626:     ? opts.provider === 'local'
13627:       ? `${opts.systemInstruction}${lookupDirectiveForOpenAi}${localToneLookupExecutionRules}${artistRigSeedNote}`
13628:       : `${opts.systemInstruction}${lookupDirectiveForOpenAi}${artistRigSeedNote}`
13629:     : opts.provider === 'local'
13630:       ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}${localPreSeededFastPathNote}${artistRigSeedNote}`
13631:       : `${opts.systemInstruction}${lockStructureRules}${artistRigSeedNote}`
13632: 
13633:   const conversation: Array<Record<string, unknown>> = [
13634:     { role: 'system', content: systemContent },
13635:     ...opts.messages.map((m) => ({ role: m.role, content: m.content })),
13636:   ]
13637: 
13638:   const collectedSources: { title: string; url: string }[] = []
13639:   let generatedHsp: HspResult | undefined
13640:   let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
13641:   const latestUserMessage = getLatestUserMessage(opts.messages)
13642:   let finalText = ''
13643: 
13644:   const endpoint =
13645:     opts.provider === 'local' && opts.localBaseUrl
13646:       ? `${opts.localBaseUrl.replace(/\/+$/, '')}/chat/completions`
13647:       : 'https://api.openai.com/v1/chat/completions'
13648: 
13649:   const maxTurns = opts.provider === 'local' ? 16 : 12
13650:   let localWebSearchCalls = 0
13651:   let localDiscoveryTurns = 0
13652:   let localBlockedDiscoveryTurns = 0
13653:   let localDiscoveryCalls = hasPreSeededFastPath ? 7 : 0
13654:   const seenLocalDiscoveryKeys = new Set<string>()
13655:   let localParamTurns = preSeededPromptModelIds.length >= 16 ? 2 : 0
13656:   const seenLocalParamModelIds = new Set<string>(
13657:     preSeededPromptModelIds.map((id) => id.toLowerCase())
13658:   )
13659:   let localModifySaves = 0
13660:   let lastLocalSaveSignature = ''
13661:   let stopLocalToolLoop = false
13662:   let clarificationRequested = false
13663:   let pendingClarification: Record<string, unknown> | undefined
13664:   let endedOnEmptyAssistantTurn = false
13665:   // [hx-local-toolchoice-rescue]
13666:   // [hx-local-save-tool-lock-v5-6d]
13667:   let localTruncationRetried = false
13668:   let localIncompletePresetRetried = false
13669:   let localObjectToolChoiceSupported = true
13670:   let localPenaltiesSupported = true
13671:   let localForceSaveAfterLoop = false
13672:   let lastLocalSentTools = tools
13673:   const localLoopStartMs = Date.now()
13674:   const localMaxWallMs = Math.max(60_000, Number(process.env.HX_LOCAL_MAX_WALL_MS || 480_000))
13675: 
13676:   for (let turn = 0; turn < maxTurns; turn++) {
13677:     if (opts.provider === 'local' && turn > 0 && Date.now() - localLoopStartMs > localMaxWallMs) {
13678:       console.warn(`[chat] local wall-clock budget exceeded (${Math.round((Date.now() - localLoopStartMs) / 1000)}s > ${Math.round(localMaxWallMs / 1000)}s); stopping loop`)
13679:       break
13680:     }
13681:     const wasClarificationTurn = clarificationRequested
13682:     const targetLocalSaveToolName = activePresetDoc
13683:       ? 'modify_helix_template'
13684:       : 'generate_helix_preset'
13685:     const localLookupAnswerReady =
13686:       opts.provider === 'local' &&
13687:       isToneLookupOnly &&
13688:       (localParamTurns >= 2 || localDiscoveryCalls >= 7 || turn >= 5)
13689:     const localSaveBudgetReached =
13690:       opts.provider === 'local' &&
13691:       !isToneLookupOnly &&
13692:       !clarificationRequested &&
13693:       !generatedHsp &&
13694:       tools.some((t) => t.function.name === targetLocalSaveToolName) &&
13695:       ((localDiscoveryCalls >= 7 && (localParamTurns >= 2 || localBlockedDiscoveryTurns >= 1)) ||
```

`[lib/server/ai-tools.ts lines 14557..14777]`
```ts
14557:         : normalizeCloudModelForProvider(
14558:             t.provider,
14559:             t.model,
14560:             allowCustom ? { allowExplicitCustom: true } : undefined
14561:           )
14562:     const key = `${t.provider}::${normM}`
14563:     if (!seenKey.has(key)) {
14564:       seenKey.add(key)
14565:       candidates.push({ ...t, model: normM })
14566:     }
14567:   }
14568: 
14569:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel, primaryNormOpts)) {
14570:     pushCandidate(
14571:       { provider: opts.provider, model: m, apiKey: opts.apiKey },
14572:       Boolean(opts.allowExplicitCustomModel && m === primaryModel)
14573:     )
14574:   }
14575:   for (const sec of opts.secondaryTargets ?? []) {
14576:     if (sec.provider === 'local') {
14577:       pushCandidate({
14578:         provider: 'local',
14579:         model: sec.model,
14580:         apiKey: sec.apiKey || 'local-llm',
14581:         localBaseUrl: sec.localBaseUrl,
14582:       })
14583:     } else {
14584:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
14585:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
14586:       }
14587:     }
14588:   }
14589: 
14590:   const fallbackEvents: CloudFallbackEvent[] = []
14591:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
14592:   let idx = 0
14593:   let lastError: unknown
14594: 
14595:   while (idx < candidates.length) {
14596:     const cand = candidates[idx]
14597:     const attemptOpts: RunChatOptions = {
14598:       ...normalizedBaseOpts,
14599:       provider: cand.provider,
14600:       model: cand.model,
14601:       apiKey: cand.apiKey,
14602:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
14603:     }
14604: 
14605:     let retriedSame = false
14606:     while (true) {
14607:       try {
14608:         const res = await runner(attemptOpts)
14609:         return {
14610:           ...res,
14611:           activeProvider: cand.provider,
14612:           activeModel: cand.model,
14613:           fallbackUsed: fallbackEvents.length > 0,
14614:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
14615:         }
14616:       } catch (err) {
14617:         lastError = err
14618:         const cls = classifyCloudFallbackError(err)
14619:         if (cls.shouldRetrySameModel && !retriedSame) {
14620:           retriedSame = true
14621:           console.log(
14622:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
14623:           )
14624:           if (retryDelay > 0) {
14625:             await new Promise((r) => setTimeout(r, retryDelay))
14626:           }
14627:           opts.onFallbackAttemptReset?.()
14628:           continue
14629:         }
14630: 
14631:         let nextIdx = -1
14632:         if (cls.shouldFallbackModel) {
14633:           if (idx + 1 < candidates.length) nextIdx = idx + 1
14634:         } else if (cls.shouldFallbackProvider) {
14635:           for (let j = idx + 1; j < candidates.length; j++) {
14636:             if (candidates[j].provider !== cand.provider) {
14637:               nextIdx = j
14638:               break
14639:             }
14640:           }
14641:         }
14642: 
14643:         if (nextIdx < 0) {
14644:           throw err
14645:         }
14646: 
14647:         const nextCand = candidates[nextIdx]
14648:         const ev: CloudFallbackEvent = {
14649:           fromProvider: cand.provider,
14650:           fromModel: cand.model,
14651:           toProvider: nextCand.provider,
14652:           toModel: nextCand.model,
14653:           reason: cls.reason,
14654:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
14655:         }
14656:         fallbackEvents.push(ev)
14657:         console.log(
14658:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
14659:         )
14660:         opts.onFallbackAttemptReset?.()
14661:         idx = nextIdx
14662:         break
14663:       }
14664:     }
14665:   }
14666: 
14667:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
14668: }
14669: 
14670: // [hx-parity-polish-v5-7o]
14671: export function buildRunChatEffectiveSystemInstruction(
14672:   opts: Pick<
14673:     RunChatOptions,
14674:     'messages' | 'provider' | 'targetVersion' | 'lockStructure' | 'currentPresetDocument' | 'systemInstruction'
14675:   >
14676: ): {
14677:   isToneLookup: boolean
14678:   systemInstruction: string
14679:   matchedArtistSeedId?: string
14680: } {
14681:   const latestUserTextForMode = getLatestUserMessage(opts.messages)
14682:   const isToneLookup = isToneLookupOnlyRequest(latestUserTextForMode)
14683:   let systemInstruction = opts.systemInstruction
14684: 
14685:   if (isToneLookup && !systemInstruction.includes('[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE')) {
14686:     systemInstruction = `${systemInstruction}${buildToneLookupSystemDirective(
14687:       latestUserTextForMode,
14688:       opts.targetVersion
14689:     )}`
14690:   }
14691: 
14692:   const preSeededCount =
14693:     opts.provider === 'local' && !opts.currentPresetDocument
14694:       ? extractPromptVerifiedCatalogIds(latestUserTextForMode, opts.targetVersion).length
14695:       : 0
14696:   const matchedArtistSeed =
14697:     preSeededCount < 8
14698:       ? matchArtistRigSeed(latestUserTextForMode, opts.targetVersion)
14699:       : null
14700: 
14701:   if (matchedArtistSeed && !systemInstruction.includes('[VERIFIED ICONIC ARTIST RIG SEED')) {
14702:     const seedDirective = buildArtistRigSeedPromptDirective(matchedArtistSeed, {
14703:       isLocal: opts.provider === 'local' && !isToneLookup,
14704:       lockStructure: !isToneLookup && Boolean(opts.lockStructure && opts.currentPresetDocument),
14705:       lockedPresetModels:
14706:         !isToneLookup && opts.lockStructure && opts.currentPresetDocument
14707:           ? extractLockedPresetProcessingModels(opts.currentPresetDocument)
14708:           : undefined,
14709:     })
14710:     systemInstruction = `${systemInstruction}${seedDirective}`
14711:   }
14712: 
14713:   return {
14714:     isToneLookup,
14715:     systemInstruction,
14716:     matchedArtistSeedId: matchedArtistSeed?.artist.id,
14717:   }
14718: }
14719: 
14720: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
14721:   // [hx-bugfix-audit-v5-7u-s2]
14722:   const reqUserText = stripPresetContext(
14723:     [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
14724:   )
14725:   return runWithAcousticAuditContext({ userText: reqUserText, researchText: '' }, async () => {
14726:   // [hx-tone-lookup-qa-v5-7m]
14727:   const resolved = buildRunChatEffectiveSystemInstruction(opts)
14728:   const effectiveOpts: RunChatOptions = {
14729:     ...opts,
14730:     lockStructure: resolved.isToneLookup ? false : opts.lockStructure,
14731:     systemInstruction: resolved.systemInstruction,
14732:   }
14733:   const res = await executeCloudChatWithFallback(effectiveOpts)
14734: 
14735:   // [hx-hardening-v5-7r-s1]
14736:   if (resolved.isToneLookup && !res.hsp && typeof res.message === 'string' && res.message.trim()) {
14737:     const validatedLookup = validateToneLookupResponseModelIds(res.message, opts.targetVersion)
14738:     if (validatedLookup.modified) {
14739:       res.message = validatedLookup.text
14740:     }
14741:     const validatedParams = validateToneLookupResponseParams(res.message, reqUserText, opts.targetVersion)
14742:     if (validatedParams.modified) {
14743:       res.message = validatedParams.text
14744:     }
14745:   }
14746: 
14747:   if (res.hsp?.summary) {
14748:     const latestUserText = stripPresetContext(
14749:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
14750:     )
14751:     // [hx-hardening-v5-7r-s4]
14752:     if (!res.hsp.presetInfo) {
14753:       const docForInfo =
14754:         res.hsp.document ??
14755:         (() => {
14756:           if (typeof res.hsp?.hspString !== 'string') return undefined
14757:           const braceIdx = res.hsp.hspString.indexOf('{')
14758:           if (braceIdx < 0) return undefined
14759:           try {
14760:             return JSON.parse(res.hsp.hspString.slice(braceIdx)) as HspDocument
14761:           } catch {
14762:             return undefined
14763:           }
14764:         })()
14765:       if (docForInfo) {
14766:         res.hsp.presetInfo = buildPresetInfoMetadata(docForInfo, {
14767:           userPrompt: latestUserText,
14768:         })
14769:       }
14770:     }
14771:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
14772:       isFreshGenerate: !opts.currentPresetDocument,
14773:     })
14774:   }
14775:   return res
14776:   })
14777: }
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

### `scripts/verify-helix-e2e.ts` Slices (total 14766 lines)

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

`[scripts/verify-helix-e2e.ts lines 5260..5340]`
```ts
 5260:   const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
 5261:   const qltCab = qltF0.find((b) => b.type === 'cab')
 5262:   const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5263:   const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5264:   assert(
 5265:     queenLiveTraceRes.ok === true &&
 5266:       qltInputs.length === 1 &&
 5267:       Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
 5268:       qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
 5269:       qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
 5270:       qltCab!.position > qltJoin!.position &&
 5271:       qltChorus!.position > qltCab!.position &&
 5272:       qltDelay!.position > qltCab!.position,
 5273:     `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
 5274:   )
 5275:   console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')
 5276: 
 5277:   // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
 5278:   const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
 5279:     {
 5280:       name: 'Stereo 1-into-2 Dual Rig',
 5281:       flows: [
 5282:         {
 5283:           outputModelId: 'C63_OutputHost',
 5284:           path1OutputModelId: 'C63_OutputHost',
 5285:           blocks: [
 5286:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
 5287:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5288:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5289:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5290:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5291:             { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
 5292:           ],
 5293:         },
 5294:       ],
 5295:     },
 5296:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5297:   )
 5298:   const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
 5299:     {
 5300:       name: 'Broken 1-into-2 With Join',
 5301:       flows: [
 5302:         {
 5303:           blocks: [
 5304:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5305:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5306:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5307:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5308:           ],
 5309:         },
 5310:       ],
 5311:     },
 5312:     'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
 5313:   )
 5314:   const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
 5315:     {
 5316:       name: 'Broken 1-into-2 Empty Path B',
 5317:       flows: [
 5318:         {
 5319:           blocks: [
 5320:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5321:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5322:           ],
 5323:         },
 5324:       ],
 5325:     },
 5326:     'Build an unmerged split 1-into-2 rig with separate outputs'
 5327:   )
 5328:   const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
 5329:     {
 5330:       name: 'Dual Sequential Split Loops',
 5331:       flows: [
 5332:         {
 5333:           blocks: [
 5334:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5335:             { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
 5336:             { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
 5337:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5338:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5339:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5340:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5418..5561]`
```ts
 5418:       ],
 5419:     },
 5420:     'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
 5421:   )
 5422:   assert(
 5423:     validOneIntoTwoErr === undefined &&
 5424:       Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
 5425:       Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
 5426:       validMultiLoopErr === undefined &&
 5427:       Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
 5428:       Boolean(badNestedSplitsErr?.includes('nested Split')) &&
 5429:       Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
 5430:       singleLoopNoFalsePosErr === undefined,
 5431:     `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
 5432:   )
 5433:   console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')
 5434: 
 5435:   // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
 5436:   let case3LiveHsp: HspResult | undefined
 5437:   const case3LiveRawFlows =
 5438:     '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
 5439:   const case3LiveRes = applyGenerateHelixPreset(
 5440:     {
 5441:       name: 'Comfortably Numb — W/D/W Solo',
 5442:       tempo: 63,
 5443:       topology: 'wdw',
 5444:       flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
 5445:     },
 5446:     {
 5447:       lockStructure: false,
 5448:       targetVersion: '1.3.3.1',
 5449:       provider: 'local',
 5450:       inspectedModelIds: [
 5451:         'Agoura_AmpWhoWatt103',
 5452:         'HD2_CabMicIr_4x12WhoWatt100WithPan',
 5453:         'HX2_CompressorLAStudioCompMono',
 5454:         'HD2_DistRamsHeadStereo',
 5455:         'HD2_DelayCrissCrossStereo',
 5456:         'VIC_ReverbDynAmbienceStereo',
 5457:       ],
 5458:       latestUserMessage:
 5459:         'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
 5460:     },
 5461:     (hsp) => {
 5462:       case3LiveHsp = hsp
 5463:     }
 5464:   )
 5465:   const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
 5466:   const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
 5467:     Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
 5468:   )
 5469:   const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
 5470:   const c3HasBridge = c3AllBlocks.some(
 5471:     (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
 5472:   )
 5473:   const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
 5474:   const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
 5475:   const c3F1Wet = c3F1Blocks.filter(
 5476:     (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
 5477:   )
 5478:   const c3AllMix1 =
 5479:     c3F1Wet.length === 2 &&
 5480:     c3F1Wet.every((b) =>
 5481:       (b.slot ?? []).every((s) => {
 5482:         const mv = s.params?.Mix
 5483:         const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
 5484:         return num === 1
 5485:       })
 5486:     )
 5487:   assert(
 5488:     case3LiveRes.ok === true &&
 5489:       c3Flows.length === 2 &&
 5490:       c3HostOuts.length === 3 &&
 5491:       c3HasBridge &&
 5492:       !c3F1HasJoin &&
 5493:       c3AllMix1,
 5494:     `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
 5495:   )
 5496:   console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')
 5497: 
 5498:   // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
 5499:   let detOneIntoTwoHsp: HspResult | undefined
 5500:   const detOneIntoTwoPrompt =
 5501:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5502:   const detOneIntoTwoRes = applyGenerateHelixPreset(
 5503:     {
 5504:       name: 'Deterministic 1-into-2 Rig',
 5505:       tempo: 110,
 5506:       flows: [
 5507:         {
 5508:           path1InputModelId: 'C63_InputHost',
 5509:           outputModelId: 'P35_OutputNone',
 5510:           blocks: [
 5511:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
 5512:             { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
 5513:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
 5514:             { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
 5515:           ],
 5516:         },
 5517:       ],
 5518:     },
 5519:     {
 5520:       lockStructure: false,
 5521:       targetVersion: '1.3.3.1',
 5522:       provider: 'local',
 5523:       inspectedModelIds: [
 5524:         'HX2_CompressorDeluxeCompMono',
 5525:         'HD2_AmpEssexA30',
 5526:         'HD2_CabMicIr_2x12BlueBellWithPan',
 5527:         'HD2_AmpUSDoubleNrm',
 5528:         'HD2_CabMicIr_2x12DoubleC12NWithPan',
 5529:       ],
 5530:       latestUserMessage: detOneIntoTwoPrompt,
 5531:     },
 5532:     (hsp) => {
 5533:       detOneIntoTwoHsp = hsp
 5534:     }
 5535:   )
 5536:   const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
 5537:   const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
 5538:   const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
 5539:   const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
 5540:   const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
 5541:   const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
 5542:   assert(
 5543:     detOneIntoTwoRes.ok === true &&
 5544:       d12Outs.length === 2 &&
 5545:       d12Joins.length === 0 &&
 5546:       d12Splits.length === 1 &&
 5547:       Boolean(d12P0Amp && d12P1Amp),
 5548:     `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
 5549:   )
 5550: 
 5551:   let detTwoLoopHsp: HspResult | undefined
 5552:   const detTwoLoopPrompt =
 5553:     'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
 5554:   const detTwoLoopSpec: Record<string, unknown> = {
 5555:     name: 'Deterministic Dual-Loop Rig',
 5556:     tempo: 120,
 5557:     flows: [
 5558:       {
 5559:         blocks: [
 5560:           { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
 5561:           { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5672..5752]`
```ts
 5672:     async (attempt) => {
 5673:       authAttempts.push(`${attempt.provider}:${attempt.model}`)
 5674:       if (attempt.provider === 'gemini') {
 5675:         throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
 5676:       }
 5677:       return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
 5678:     }
 5679:   )
 5680:   assert(
 5681:     crossProvRes.activeProvider === 'openai' &&
 5682:       crossProvRes.activeModel === 'gpt-5-mini' &&
 5683:       authAttempts.length === 2 &&
 5684:       classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
 5685:     `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
 5686:   )
 5687:   console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')
 5688: 
 5689:   // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
 5690:   let case5BraceHsp: HspResult | undefined
 5691:   const case5CorruptFlows =
 5692:     '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
 5693:   const case5BraceRes = applyGenerateHelixPreset(
 5694:     {
 5695:       name: 'Like a Stone — Ambient Lead',
 5696:       tempo: 108,
 5697:       topology: 'wdw',
 5698:       flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
 5699:     },
 5700:     {
 5701:       lockStructure: false,
 5702:       targetVersion: '1.3.3.1',
 5703:       provider: 'local',
 5704:       latestUserMessage:
 5705:         'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
 5706:     },
 5707:     (hsp) => {
 5708:       case5BraceHsp = hsp
 5709:     }
 5710:   )
 5711:   const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
 5712:   const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
 5713:   const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
 5714:   const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
 5715:   const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
 5716:   assert(
 5717:     case5BraceRes.ok === true &&
 5718:       c5Flows.length === 2 &&
 5719:       Boolean(c5DualCab) &&
 5720:       c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
 5721:       Math.abs(c5DelayNum - 0.018) < 0.002,
 5722:     `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
 5723:   )
 5724:   console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')
 5725: 
 5726:   // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
 5727:   const {
 5728:     CAB_AUTO_DELAY_SENTINEL,
 5729:     isLegacyPre350CabModelId,
 5730:     resolveLegacyPre350CabModel,
 5731:   } = await import('../lib/server/helix-catalog')
 5732: 
 5733:   // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
 5734:   //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
 5735:   const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
 5736:   const expectedBritAutoDelay =
 5737:     typeof britV30DelayMin === 'number' && britV30DelayMin < 0
 5738:       ? britV30DelayMin
 5739:       : CAB_AUTO_DELAY_SENTINEL
 5740: 
 5741:   const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
 5742:     Delay: 'Auto',
 5743:     Distance: '2.38"',
 5744:     MicAngle: '45 deg',
 5745:     Level: -2.5,
 5746:   })
 5747:   const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
 5748:     Phase: 'Inverted',
 5749:     Delay: 'Auto',
 5750:   })
 5751:   assert(
 5752:     cabArchParams.Delay === expectedBritAutoDelay &&
```

`[scripts/verify-helix-e2e.ts lines 14606..14766]`
```ts
14606:                                   Bass: 0.62,
14607:                                   Mid: 0.78,
14608:                                   Treble: 0.55,
14609:                                   Presence: 0.42,
14610:                                   ChVol: 0.78,
14611:                                   Master: 0.52,
14612:                                   Sag: 0.65,
14613:                                   BiasX: 0.7,
14614:                                   Hum: 0.12,
14615:                                   Ripple: 0.15,
14616:                                   ODSwitch: false,
14617:                                 },
14618:                               },
14619:                               {
14620:                                 flowIndex: 0,
14621:                                 blockKey: 'b09',
14622:                                 params: {
14623:                                   slot0: { Pan: 0.15, Distance: 2.75, Angle: 45, LoCut: 30, HiCut: 4800, Level: 0 },
14624:                                   slot1: {
14625:                                     Pan: 0.85,
14626:                                     Haas: 0.012,
14627:                                     Distance: 3,
14628:                                     Angle: 45,
14629:                                     LoCut: 30,
14630:                                     HiCut: 4800,
14631:                                     Level: 0,
14632:                                   },
14633:                                 },
14634:                               },
14635:                               {
14636:                                 flowIndex: 0,
14637:                                 blockKey: 'b13',
14638:                                 enabled: true,
14639:                                 params: {
14640:                                   Level: 0.85,
14641:                                   LowGain: -4,
14642:                                   MidFreq: 1650,
14643:                                   MidGain: 4.2,
14644:                                   MidQ: 2.1,
14645:                                   HighCut: 5200,
14646:                                   LowEnable: false,
14647:                                   LowShelfGain: -1.5,
14648:                                 },
14649:                               },
14650:                               {
14651:                                 flowIndex: 0,
14652:                                 blockKey: 'b14',
14653:                                 enabled: true,
14654:                                 params: { TimeA: 0.285, Feedback: 0.42, Mix: 0.38 },
14655:                               },
14656:                               { flowIndex: 1, blockKey: 'b13', enabled: false },
14657:                               { flowIndex: 0, blockKey: 'b11', params: { BalA: 0.5, BalB: 0.5 } },
14658:                               { flowIndex: 1, blockKey: 'b07', params: { Decay: 2.1, Predelay: 0.045 } },
14659:                               { flowIndex: 1, blockKey: 'b01', enabled: true },
14660:                             ],
14661:                           }),
14662:                         },
14663:                       },
14664:                     ],
14665:                   },
14666:                 },
14667:               ],
14668:             }),
14669:             { status: 200, headers: { 'Content-Type': 'application/json' } }
14670:           )
14671:         }
14672:         return new Response(
14673:           JSON.stringify({
14674:             choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Saved 000_PG Black Magic S2.' } }],
14675:           }),
14676:           { status: 200, headers: { 'Content-Type': 'application/json' } }
14677:         )
14678:       }) as typeof fetch
14679: 
14680:       const shortRes = await runChat({
14681:         provider: 'local',
14682:         model: 'qwen3.5-9b-mlx',
14683:         apiKey: 'local-llm',
14684:         localBaseUrl: 'http://127.0.0.1:1234/v1',
14685:         targetVersion: '1.3.3.1',
14686:         lockStructure: true,
14687:         currentPresetDocument: structuredClone(decodedSample.document!),
14688:         webSearchMode: 'off',
14689:         systemInstruction: 'Test system prompt',
14690:         messages: [{ role: 'user', content: solo2ShortPrompt }],
14691:         onToolExecuted: ({ name, output }) => {
14692:           if (name === 'modify_helix_template') {
14693:             shortModOut = output as typeof shortModOut
14694:           }
14695:         },
14696:       })
14697:       const sDoc = shortRes.hsp?.document
14698:       const sLint = shortRes.hsp?.summary
14699:         ? lintDecodedPresetSummary(shortRes.hsp.summary, { userPrompt: solo2ShortPrompt })
14700:         : null
14701:       const dlyParams = sDoc?.preset.flow[1].b14.slot[0].params
14702:       assert(
14703:         Boolean(sDoc) &&
14704:           turn2ToolSearchContent.includes('[LOCKED WEB SEARCH COMPLETE (1/1 query used') &&
14705:           (shortModOut.droppedParams ?? []).length === 0 &&
14706:           !(shortModOut.warnings ?? []).some((w) => w.includes('Kept pitch block 0:b14')) &&
14707:           sDoc!.preset.flow[0].b14['@enabled']?.value === false &&
14708:           sDoc!.preset.flow[1].b14['@enabled']?.value === true &&
14709:           Math.abs(Number(dlyParams?.TimeA?.value) - 0.285) < 1e-4 &&
14710:           (dlyParams?.TempoSync2?.value === true || Math.abs(Number(dlyParams?.TimeB?.value) - 0.285) < 1e-4) &&
14711:           Math.abs(Number(dlyParams?.FeedbackA?.value) - 0.42) < 1e-4 &&
14712:           Math.abs(Number(dlyParams?.FeedbackB?.value) - 0.42) < 1e-4 &&
14713:           Number(dlyParams?.Headroom?.value) === 0 &&
14714:           Number(sDoc!.preset.flow[0].b09.slot[0].params.LowCut?.value) >= 80 &&
14715:           Number(sDoc!.preset.flow[0].b09.slot[1].params.LowCut?.value) >= 80 &&
14716:           Math.abs(Number(sDoc!.preset.flow[0].b09.slot[1].params.Delay?.value) - 0.012) < 1e-4 &&
14717:           sDoc!.preset.flow[0].b05['@enabled']?.value === false &&
14718:           Number(sDoc!.preset.flow[1].b01.slot[0].params.Level?.value) === 0 &&
14719:           sLint?.grade === 'A' &&
14720:           !sLint.findings.some(
14721:             (f) =>
14722:               f.id === 'cab-electric-missing-lowcut' ||
14723:               f.id === 'merge-positive-level' ||
14724:               f.id === 'wah-active-default'
14725:           ),
14726:         `V5.9h 2030zr replay failed: searchFooter=${turn2ToolSearchContent.includes('[LOCKED WEB SEARCH COMPLETE')} timeA=${dlyParams?.TimeA?.value} tSync2=${dlyParams?.TempoSync2?.value} timeB=${dlyParams?.TimeB?.value} fbA=${dlyParams?.FeedbackA?.value} fbB=${dlyParams?.FeedbackB?.value} hdrm=${dlyParams?.Headroom?.value} cabDly1=${sDoc?.preset.flow[0].b09.slot[1].params.Delay?.value} lint=${JSON.stringify(sLint)}`
14727:       )
14728:     } finally {
14729:       globalThis.fetch = origFetchV59h
14730:     }
14731: 
14732:     console.log(
14733:       '[PASS] Locked Solo-2 Cross-Flow, Cab/Merge Linter & Search Hygiene V5.9h: 0:b14->1:b14 Delay redirect, 0:b13/1:b13 split, Cab LowCut>=80Hz, Merge 0dB, & 1/1 search footer verified'
14734:     )
14735:   }
14736: 
14737: 
14738: 
14739: 
14740: 
14741: 
14742: 
14743: 
14744: 
14745: 
14746: 
14747: 
14748: 
14749: 
14750: 
14751: 
14752: 
14753: 
14754: 
14755: 
14756: 
14757: 
14758: 
14759: 
14760: 
14761: }
14762: 
14763: main().catch((err) => {
14764:   console.error(err)
14765:   process.exit(1)
14766: })
```

