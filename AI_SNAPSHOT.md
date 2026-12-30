# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.82, mode=sliced)

## Automated Blocks Readiness & Preset Build Confidence

- **Catalog Parameter Verification:** `758/764` verified models (99.2%)
- **Compiler & Safety Guard Suite:** `7/11` active deterministic guards | `78` Stage 6 E2E `[PASS]` milestones | `39` Playbook recipes
- **Cloud Loop Parity Check:** `inspectedModelIds` passed in Gemini/Claude = `False` | pre-save split retry gate in Gemini/Claude = `False`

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
a2d9deb sync
2171ca6 sync
7b45b17 sync
62ec0bc sync
a714cc3 sync
d0ff509 sync
b3aeaae sync
e3114a8 sync

-- VERSION.txt --
1.9.82

-- .env.local (VALUES REDACTED) --
GOOGLE_GENERATIVE_AI_API_KEY=<SET>
TAVILY_API_KEY=<SET>
DATABASE_URL=<SET>
```

## Project Tree & File Sizes
```
  app/UpdateBanner.tsx                                           2198 bytes
  app/api/catalog-meta/route.ts                                   764 bytes
  app/api/chat/route.ts                                         38743 bytes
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
  lib/api.ts                                                     7320 bytes
  lib/data/hx-artist-rigs.json                                  11417 bytes
  lib/data/hx-param-knowledge.json                              25770 bytes
  lib/gp-osc-types.ts                                           32327 bytes
  lib/preset-markdown.ts                                         2585 bytes
  lib/preset-topology.ts                                        17618 bytes
  lib/server/acoustic-sim-guard.ts                              26077 bytes
  lib/server/ai-tools.ts                                        52451 bytes
  lib/server/artist-rig-seeds.ts                                 8612 bytes
  lib/server/cloud-fallback-policy.ts                            4680 bytes
  lib/server/data/03_binary_blocks_filtered.txt                 29008 bytes
  lib/server/data/04_binary_registry_slice.txt                  23776 bytes
  lib/server/data/stadium-catalog.json                        1599815 bytes
  lib/server/data/stadium-param-semantics.json                1207598 bytes
  lib/server/debug-logger.ts                                    11052 bytes
  lib/server/flow-readiness-guards.ts                          125295 bytes
  lib/server/gp-controller-allocator.ts                         13160 bytes
  lib/server/gp-osc.ts                                          42006 bytes
  lib/server/gp-rackspace-builder.ts                            18006 bytes
  lib/server/helix-catalog.ts                                  148515 bytes
  lib/server/helix-schema.ts                                    12066 bytes
  lib/server/hsp-decoder.ts                                      4532 bytes
  lib/server/hsp-encoder.ts                                    129703 bytes
  lib/server/local-llm-helpers.ts                                8461 bytes
  lib/server/local-prompt-profiles.ts                           23996 bytes
  lib/server/locked-dry-split-guard.ts                          28028 bytes
  lib/server/oem-amp-guards.ts                                  23810 bytes
  lib/server/playbook-engine.ts                                 10182 bytes
  lib/server/provider-chat-runners.ts                          124620 bytes
  lib/server/rig-search-compress.ts                             19149 bytes
  lib/server/sonic-linter.ts                                    55316 bytes
  lib/server/split-wdw-compilers.ts                            154298 bytes
  lib/server/stereo-doc-guard.ts                                24948 bytes
  lib/server/tavily.ts                                           7200 bytes
  lib/server/template-modifier.ts                              221665 bytes
  lib/server/tone-lookup.ts                                     53696 bytes
  lib/sonic-lint-types.ts                                         592 bytes
  lib/storage.ts                                                15275 bytes
  lib/types.ts                                                   2509 bytes
  scripts/audit-amp-coverage.sh                                  2095 bytes
  scripts/audit-amp-coverage.ts                                 23778 bytes
  scripts/audit-fx-coverage.sh                                   2017 bytes
  scripts/audit-fx-coverage.ts                                  23595 bytes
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
  scripts/verify-helix-e2e.ts                                  718041 bytes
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
### `app/api/chat/route.ts` (38743 bytes)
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
   16:   // [hx-local-diet-critic-v6-0a-s2]
   17:   buildLocalSystemPromptProfile,
   18:   extractLockedPresetProcessingModels,
   19: } from '@/lib/server/ai-tools'
   20: import {
   21:   getAvailableVersions,
   22:   getDefaultVersion,
   23:   getModel,
   24:   isLegacyPre350CabModelId,
   25:   userMentionsIntroLicense,
   26:   userRequestsSymmetricWhammyBar,
   27:   userRequestsWdwTopology,
   28:   normalizeStadiumVersion,
   29: } from '@/lib/server/helix-catalog'
   30: import { analyzePresetTopology } from '@/lib/preset-topology'
   31: import { lintDecodedPresetSummary } from '@/lib/server/sonic-linter'
   32: import {
   33:   summarizeToolOutputForLog,
   34:   writeChatDebugLog,
   35:   type RecordedToolCall,
   36: } from '@/lib/server/debug-logger'
   37: import type { AiProvider, DecodedBlockSummary, DecodedPresetSummary, WebSearchMode } from '@/lib/types'
   38: import { buildPresetInfoMetadata } from '@/lib/server/hsp-encoder'
   39: import { type HspDocument } from '@/lib/server/helix-schema'
   40: 
   41: 
   42: 
   43: export const maxDuration = 300
   44: 
   45: const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
   46: 
   47: // [hx-audit-hardening-v6-0b]
   48: function resolveProvider(raw?: unknown, hasExplicitLocalUrl?: boolean): AiProvider {
   49:   const norm = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
   50:   if (norm === 'anthropic' || norm === 'openai' || norm === 'gemini' || norm === 'local') {
   51:     return norm
   52:   }
   53:   if (hasExplicitLocalUrl) {
   54:     return 'local'
   55:   }
   56:   return 'gemini'
   57: }
   58: 
   59: function normalizeLocalBaseUrl(raw?: unknown): string {
   60:   const candidate = (typeof raw === 'string' && raw.trim() ? raw : 'http://127.0.0.1:11434/v1').trim()
   61:   const parsed = new URL(candidate)
   62:   if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
   63:     throw new Error('Local LLM URL must use http:// or https://')
   64:   }
   65:   if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
   66:     throw new Error('Local LLM URL must point to localhost, 127.0.0.1, or [::1]')
   67:   }
   68:   let base = parsed.toString().replace(/\/+$/, '')
   69:   if (!base.endsWith('/v1')) base = `${base}/v1`
   70:   return base
   71: }
   72: 
   73: function resolveApiKey(provider: AiProvider, clientKey?: unknown): string {
   74:   const trimmed = typeof clientKey === 'string' ? clientKey.trim() : ''
   75:   if (provider === 'local') return trimmed || 'local-llm'
   76:   if (trimmed) return trimmed
   77:   if (provider === 'gemini') {
   78:     return (
   79:       process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
   80:       process.env.GEMINI_API_KEY ||
   81:       ''
   82:     ).trim()
   83:   }
   84:   if (provider === 'anthropic') {
   85:     return (process.env.ANTHROPIC_API_KEY || '').trim()
   86:   }
   87:   return (process.env.OPENAI_API_KEY || '').trim()
   88: }
   89: 
   90: // [hx-custom-cloud-models-v5-9a]
   91: function resolveModel(
   92:   provider: AiProvider,
   93:   clientModel?: unknown,
   94:   allowExplicitCustom = false
   95: ): string {
   96:   const trimmed = typeof clientModel === 'string' ? clientModel.trim() : ''
   97:   if (provider === 'local') return trimmed || 'qwen3.5'
   98:   const candidate =
   99:     trimmed ||
  100:     (provider === 'gemini'
  101:       ? process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
  102:       : provider === 'anthropic'
  103:         ? process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
  104:         : process.env.OPENAI_MODEL || 'gpt-5-mini')
  105:   const normalized = normalizeCloudModelForProvider(
  106:     provider,
  107:     candidate,
  108:     allowExplicitCustom ? { allowExplicitCustom: true } : undefined
  109:   )
  110:   if (candidate && normalized !== candidate.replace(/^models\//i, '')) {
  111:     console.log(`[chat] upgraded retired model "${candidate}" -> "${normalized}"`)
  112:   }
  113:   return normalized
  114: }
  115: 
  116: // [hx-final-polish-s1-route-fallback]
  117: async function resolveLiveLocalTarget(
  118:   baseUrl: string,
  119:   requestedModel: string
  120: ): Promise<{ baseUrl: string; model: string; hasLoadedModels: boolean }> {
  121:   const probeModels = async (candidateBase: string): Promise<string[] | null> => {
  122:     try {
  123:       const res = await fetch(`${candidateBase}/models`, {
  124:         method: 'GET',
  125:         signal: AbortSignal.timeout(1500),
  126:       })
  127:       if (!res.ok) return null
  128:       const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
  129:       if (!Array.isArray(data?.data)) return null
  130:       // [hx-tier1-stage1-route]
  131:       return data.data
  132:         .filter((m) => {
  133:           const id = String(m?.id ?? '').trim()
  134:           const typ = String(m?.type ?? '').toLowerCase()
  135:           return Boolean(id) && typ !== 'embedding' && !/(?:embed|nomic)/i.test(id)
  136:         })
  137:         .map((m) => String(m?.id ?? '').trim())
  138:     } catch {
  139:       return null
  140:     }
  141:   }
  142: 
  143:   let activeBase = baseUrl
  144:   let loaded = await probeModels(activeBase)
  145:   if (!loaded || loaded.length === 0) {
  146:     const candidates = [
  147:       (process.env.HX_ACTIVE_LOCAL_BASE_URL || '').trim(),
  148:       'http://127.0.0.1:1234/v1',
  149:       'http://127.0.0.1:1235/v1',
  150:       'http://127.0.0.1:11434/v1',
  151:     ].filter((u) => Boolean(u) && u !== activeBase)
  152:     for (const alt of candidates) {
  153:       const altModels = await probeModels(alt)
  154:       if (altModels && altModels.length > 0) {
  155:         activeBase = alt
  156:         loaded = altModels
  157:         break
  158:       }
  159:     }
  160:   }
  161: 
  162:   if (!loaded || loaded.length === 0) {
  163:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: false }
  164:   }
  165:   if (loaded.includes(requestedModel)) {
  166:     return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  167:   }
  168: 
  169:   const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')
  170:   const reqLow = requestedModel.toLowerCase()
  171:   const reqNorm = norm(requestedModel)
  172:   const matched = loaded.find((id) => {
  173:     const idLow = id.toLowerCase()
  174:     const idNorm = norm(id)
  175:     if (idLow.includes(reqLow) || idNorm.includes(reqNorm)) return true
  176:     if ((reqNorm === 'qwen3.5' || reqNorm === 'qwen35') && /qwen[\s_-]*3\.5/i.test(idLow)) {
  177:       return true
  178:     }
  179:     return false
  180:   })
  181:   if (matched) {
  182:     return { baseUrl: activeBase, model: matched, hasLoadedModels: true }
  183:   }
  184:   if (loaded.length === 1) {
  185:     return { baseUrl: activeBase, model: loaded[0], hasLoadedModels: true }
  186:   }
  187:   return { baseUrl: activeBase, model: requestedModel, hasLoadedModels: true }
  188: }
  189: 
  190: export async function POST(request: NextRequest) {
  191:   console.log('[chat] request received')
  192: 
  193:   let body: Record<string, unknown>
  194:   try {
  195:     const parsedBody = await request.json()
  196:     if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
  197:       return NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 })
  198:     }
  199:     body = parsedBody as Record<string, unknown>
  200:   } catch {
  201:     return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
  202:   }
  203:   // [hx-audit-hardening-v6-0b] Outer try/catch protects all request preparation & validation
  204:   const reqStartMs = Date.now()
  205:   const recordedTools: RecordedToolCall[] = []
  206:   let logProvider: AiProvider = 'gemini'
  207:   let logModel = ''
  208:   let logTargetVersion = getDefaultVersion()
  209:   let logLockStructure = false
  210:   let logWebSearchMode: WebSearchMode = 'auto'
  211:   let logLocalBaseUrl: string | undefined
  212:   let logUserPrompt = ''
  213:   let logMessageCount = 0
  214:   let logInputSummaryMeta: { name: string; tempo: number; topology?: string } | null = null
  215:   let logInputDoc: HspDocument | null = null
  216: 
  217:   try {
  218:   const {
  219:     messages,
  220:     currentPresetSummary: rawCurrentPresetSummary,
  221:     currentPresetDocument: rawCurrentPresetDocument,
  222:     lockStructure,
  223:     targetVersion: rawTargetVersion,
  224:     aiConfig: rawAiConfig,
  225:   } = body as Record<string, any>
  226:   logLockStructure = Boolean(lockStructure)
  227:   const aiConfig = {
  228:     provider: rawAiConfig?.provider ?? body.provider,
  229:     model: rawAiConfig?.model ?? body.model,
  230:     apiKey: rawAiConfig?.apiKey ?? body.apiKey,
  231:     tavilyApiKey: rawAiConfig?.tavilyApiKey ?? body.tavilyApiKey,
  232:     localBaseUrl: rawAiConfig?.localBaseUrl ?? body.localBaseUrl,
  233:     webSearchMode: rawAiConfig?.webSearchMode ?? body.webSearchMode,
  234:     searxngUrl: rawAiConfig?.searxngUrl ?? body.searxngUrl,
  235:     enableFallback: rawAiConfig?.enableFallback ?? body.enableFallback,
  236:     allowLocalFallback: rawAiConfig?.allowLocalFallback ?? body.allowLocalFallback,
  237:     fallbackTargets: rawAiConfig?.fallbackTargets ?? body.fallbackTargets,
  238:     customModelsByProvider: rawAiConfig?.customModelsByProvider ?? body.customModelsByProvider,
  239:   }
  240:   // [hx-bugfix-audit-v5-7s]
  241:   // [hx-bugfix-audit-v5-7w]
  242:   const MAX_PRESET_PAYLOAD_BYTES = 2 * 1024 * 1024
  243:   if (
  244:     typeof body.currentPresetHspString === 'string' &&
  245:     Buffer.byteLength(body.currentPresetHspString, 'utf8') > MAX_PRESET_PAYLOAD_BYTES
  246:   ) {
  247:     return NextResponse.json({ error: 'Preset content exceeds 2048 KB limit' }, { status: 413 })
  248:   }
  249:   const isStructurallyValidPresetDoc = (cand: unknown): cand is HspDocument =>
  250:     Boolean(
  251:       cand &&
  252:         typeof cand === 'object' &&
  253:         !Array.isArray(cand) &&
  254:         Array.isArray((cand as Record<string, any>).preset?.flow) &&
  255:         (cand as Record<string, any>).preset.flow.length > 0 &&
  256:         (cand as Record<string, any>).preset.flow.every(
  257:           (fl: unknown) => Boolean(fl && typeof fl === 'object' && !Array.isArray(fl))
  258:         )
  259:     )
  260:   const currentPresetDocument: HspDocument | undefined = isStructurallyValidPresetDoc(
  261:     rawCurrentPresetDocument
  262:   )
  263:     ? rawCurrentPresetDocument
  264:     : typeof body.currentPresetHspString === 'string' && body.currentPresetHspString.includes('{')
  265:       ? (() => {
  266:           try {
  267:             const parsed: unknown = JSON.parse(
  268:               body.currentPresetHspString.slice(body.currentPresetHspString.indexOf('{'))
  269:             )
  270:             return isStructurallyValidPresetDoc(parsed) ? parsed : undefined
  271:           } catch {
  272:             return undefined
  273:           }
  274:         })()
  275:       : undefined
  276:   const isStructurallyValidPresetSummary = (cand: unknown): cand is DecodedPresetSummary =>
  277:     Boolean(
  278:       cand &&
  279:         typeof cand === 'object' &&
  280:         !Array.isArray(cand) &&
  281:         Array.isArray((cand as Record<string, any>).flows) &&
  282:         (cand as Record<string, any>).flows.every(
  283:           (fl: unknown) =>
  284:             Boolean(
  285:               fl &&
  286:                 typeof fl === 'object' &&
  287:                 !Array.isArray(fl) &&
  288:                 Array.isArray((fl as Record<string, any>).blocks)
  289:             )
  290:         )
  291:     )
  292:   const currentPresetSummary =
  293:     (isStructurallyValidPresetSummary(rawCurrentPresetSummary)
  294:       ? rawCurrentPresetSummary
  295:       : null) ??
  296:     (currentPresetDocument &&
  297:     typeof currentPresetDocument === 'object' &&
  298:     Array.isArray(currentPresetDocument.preset?.flow)
  299:       ? (() => {
  300:           const flows = (currentPresetDocument.preset.flow as unknown as Array<Record<string, Record<string, unknown>>>).map(
  301:             (fl, flowIndex) => {
  302:               const entries = Object.entries(fl ?? {})
  303:                 .filter(([, blk]) => blk && typeof blk === 'object')
  304:                 .map(([blockKey, blk]) => {
  305:                   const rawSlots = Array.isArray(blk.slot)
  306:                     ? (blk.slot as Array<Record<string, unknown>>)
  307:                     : []
  308:                   const enObj = blk['@enabled'] as Record<string, unknown> | boolean | undefined
  309:                   const blkEnabled =
  310:                     typeof enObj === 'boolean'
  311:                       ? enObj
  312:                       : enObj && typeof enObj === 'object' && typeof enObj.value === 'boolean'
  313:                         ? enObj.value
  314:                         : true
  315:                   const blkType = String(blk.type ?? 'fx')
  316:                   const rawTrails = (
  317:                     blk.harness as { params?: { Trails?: { value?: unknown } } } | undefined
  318:                   )?.params?.Trails?.value
  319:                   return {
  320:                     flowIndex,
  321:                     blockKey,
  322:                     type: blkType,
  323:                     path: (Number(blk.path ?? 0) === 1 ? 1 : 0) as 0 | 1,
  324:                     position: Number(blk.position ?? 0),
  325:                     enabled: blkEnabled,
  326:                     ...(typeof rawTrails === 'boolean' ? { trails: rawTrails } : {}),
  327:                     ...(typeof blk.endpoint === 'string' && blk.endpoint ? { endpoint: blk.endpoint } : {}),
  328:                     ...(typeof blk.branch === 'string' && blk.branch ? { branch: blk.branch } : {}),
  329:                     slots: rawSlots.map((s) => {
  330:                       const modelId = String(s?.model ?? '')
  331:                       const catalogEntry = getModel(modelId)
  332:                       const resolvedCat =
  333:                         catalogEntry?.category ??
  334:                         (blkType === 'cab' || blkType === 'ir' || isLegacyPre350CabModelId(modelId)
  335:                           ? 'cab'
  336:                           : blkType === 'amp'
  337:                             ? 'amp'
  338:                             : blkType === 'split' || blkType === 'join' || blkType === 'input' || blkType === 'output'
  339:                               ? 'routing'
  340:                               : 'unknown')
  341:                       const rawParams =
  342:                         s && typeof s.params === 'object' && s.params
  343:                           ? (s.params as Record<string, unknown>)
  344:                           : {}
  345:                       const flatParams: Record<string, number | boolean | string> = {}
  346:                       for (const [pk, pv] of Object.entries(rawParams)) {
  347:                         const v =
  348:                           pv && typeof pv === 'object' && 'value' in (pv as Record<string, unknown>)
  349:                             ? (pv as Record<string, unknown>).value
  350:                             : pv
  351:                         if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
  352:                           flatParams[pk] = v
  353:                         }
  354:                       }
  355:                       return {
  356:                         modelId,
  357:                         category: resolvedCat,
  358:                         enabled: typeof s?.['@enabled'] === 'boolean' ? Boolean(s['@enabled']) : blkEnabled,
  359:                         params: flatParams,
  360:                       }
  361:                     }),
  362:                   }
  363:                 })
  364:                 .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))
  365:               return { flowIndex, blocks: entries }
  366:             }
  367:           )
  368:           // [hx-bugfix-audit-v5-7v]
  369:           const rawSnaps = Array.isArray(currentPresetDocument.preset?.snapshots)
  370:             ? (currentPresetDocument.preset.snapshots as unknown as Array<Record<string, unknown>>)
  371:             : []
  372:           return {
  373:             name: String(currentPresetDocument.meta?.name ?? 'Attached Preset'),
  374:             deviceId: Number(currentPresetDocument.meta?.device_id ?? 2490624),
  375:             tempo: Number(currentPresetDocument.preset?.params?.tempo ?? 120),
  376:             activeSnapshot: Number(currentPresetDocument.preset?.params?.activesnapshot ?? 0),
  377:             outputLevel:
  378:               typeof currentPresetDocument.preset?.params?.outputlevel === 'number'
  379:                 ? currentPresetDocument.preset.params.outputlevel
  380:                 : 0,
  381:             snapshots: rawSnaps.map((s, index) => ({
  382:               index,
  383:               name: String(s?.name ?? `Snapshot ${index + 1}`),
  384:               valid: typeof s?.valid === 'boolean' ? s.valid : true,
  385:             })),
  386:             flows,
  387:             topology: analyzePresetTopology(flows as unknown as Parameters<typeof analyzePresetTopology>[0]),
  388:           }
  389:         })()
  390:       : null)
  391: 
  392:   const availableVersions = getAvailableVersions()
  393:   const defaultVersion = getDefaultVersion()
  394:   const normalizedReqVersion =
  395:     typeof rawTargetVersion === 'string' ? normalizeStadiumVersion(rawTargetVersion) : ''
  396:   const targetVersion =
  397:     normalizedReqVersion && availableVersions.includes(normalizedReqVersion)
  398:       ? normalizedReqVersion
  399:       : defaultVersion
  400: 
  401:   if (!Array.isArray(messages) || messages.length === 0) {
  402:     return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  403:   }
  404: 
  405:   const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = []
  406:   for (const rawMsg of messages) {
  407:     if (
  408:       !rawMsg ||
  409:       typeof rawMsg !== 'object' ||
  410:       (rawMsg.role !== 'user' && rawMsg.role !== 'assistant') ||
  411:       typeof rawMsg.content !== 'string'
  412:     ) {
  413:       return NextResponse.json(
  414:         { error: 'Each message must have role ("user"|"assistant") and string content' },
  415:         { status: 400 }
  416:       )
  417:     }
  418:     cleanMessages.push({ role: rawMsg.role, content: rawMsg.content })
  419:   }
  420: 
  421:   const provider = resolveProvider(
  422:     aiConfig?.provider,
  423:     Boolean((rawAiConfig?.localBaseUrl ?? body.localBaseUrl) && !(rawAiConfig?.apiKey ?? body.apiKey))
  424:   )
  425:   const rawUserPrompt = stripPresetContext(
  426:     [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  427:   )
  428:   const acousticIntent = detectAcousticGuitarIntent(rawUserPrompt)
  429: 
  430:   if (currentPresetSummary && cleanMessages.length > 0) {
  431:     if (!currentPresetSummary.topology && Array.isArray(currentPresetSummary.flows)) {
  432:       currentPresetSummary.topology = analyzePresetTopology(currentPresetSummary.flows)
  433:     }
  434:     const lastIdx = cleanMessages.length - 1
  435:     if (cleanMessages[lastIdx].role === 'user') {
  436:       const resolvedClarification = resolveClarificationFollowUp(
  437:         cleanMessages,
  438:         currentPresetSummary
  439:       )
  440:       const recentUserText = cleanMessages
  441:         .filter((m) => m.role === 'user')
  442:         .slice(-2)
  443:         .map((m) => stripPresetContext(m.content))
  444:         .join('\n')
  445:       const wantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserText)
  446:       // [hx-tone-lookup-qa-v5-7m]
  447:       const latestUserOnlyForLookup = stripPresetContext(
  448:         [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  449:       )
  450:       const isToneLookupOnlyTurn = isToneLookupOnlyRequest(latestUserOnlyForLookup)
  451: 
  452:       // [hx-local-diet-critic-v6-0a-s2]
  453:       const lockNote = isToneLookupOnlyTurn
  454:         ? ''
  455:         : provider === 'local'
  456:           ? lockStructure
  457:             ? '\n[Mode: lockStructure=true — edit existing preset blocks in place via modify_helix_template ONLY; no model swaps or block inserts.]'
  458:             : '\n[Mode: lockStructure=false — unlocked edit: swap models via updates[].model or use insertBlocks/removeBlocks freely.]'
  459:           : lockStructure
  460:             ? '\n[lockStructure=true: Use modify_helix_template ONLY (no model field; OMIT slotIndex except 0 or 1 on dual-cab blocks). You may call search_rig_tone AT MOST ONCE (combine rig+tuning+BPM) and get_helix_model_params ONCE for <=6 models ALREADY IN THE LOCKED PRESET (never fetch unlocked replacement models; use exact schema param names like Presence/ODSwitch/ODLevel/MidSwitch/Predelay, keep HD2_AmpGSG100 Master<=0.55, set enabled:false on inherited Wah/Tremolo/Delay blocks that do not fit the requested song, and for out-of-phase or pickup-voicing tones enable a bypassed EQ block like HX2_EQParametricStereo instead of leaving an inherited Wah ON). Keep structure, models, input/output, join bypass, and stereo pan/balance intact (exception: when the user requests a dry-only signal / turning off wet signals, Split blocks feeding time-based delay/reverb paths with no active non-time-based blocks may be turned off along with those time-based FX, whereas splits with active non-time-based blocks stay ON); update processing @enabled states, parameters (including non-structural split/join RouteTo/Frequency/Threshold/A Level/B Level when needed), and name/tempo (pass song BPM). Note: VIC_DelayPolySustain is freeze/sustain, NOT an echo delay (use HD2_DelayCrissCrossStereo for echo). Whammy pitch uses whole-integer relative semitones (0=original pitch, -1=Eb, -2=D, +24=+2oct) with ONE of Heel/Toe anchored at 0 unless symmetric floating bar was explicitly requested. Report song tuning, never silently enable pitch unless asked, note locked-amp headroom limits honestly, and report ONLY saved finalBlocks.]'
  461:             : '\n[lockStructure=false (Unlocked Preset Edit — NOTHING IS LOCKED): Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset\'s amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. HD2_AmpGSG100), SWAP the amp block (e.g. b08) by passing "model": "<exactVerifiedModelId>" inside updates[] (omitting "model" leaves the old model unchanged!). To insert or remove Split (P35_AppDSPSplitY/AB/XOver/Dyn), Merge (P35_AppDSPJoin), or parallel path: 1 (Path B) blocks directly on the active preset without regenerating from scratch, pass insertBlocks (with initial DSP params inline inside insertBlocks[].params—never put Path B Mix: 1.0 onto an existing Path A block in updates[]) and/or removeBlocks in modify_helix_template. Search by short 1-2 word real gear keyword + category (e.g. query: "JCM800", category: "amp"), NOT vendor prefixes ("Agoura_Amp"/"HD2_Amp") or models already in the preset. OMIT slotIndex except 0 or 1 on dual-cab blocks. Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo. Whammy pitch uses whole-integer relative semitones with ONE of Heel/Toe at 0 unless symmetric floating bar was explicitly requested. Workflow: (1) search_rig_tone ONCE only for artist/song tones (skip when gear/routing is explicit), (2) batch search_helix_models in ONE turn, (3) get_helix_model_params once for up to 10 models (including replacement amp), (4) modify_helix_template ONCE for 1-6 changed blocks. FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure. Report ONLY saved finalBlocks.]'
  462: 
  463:       const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
  464:       let duplicateNote = ''
  465:       if (duplicateGroups.length > 0) {
  466:         const famSummary = duplicateGroups
  467:           .map(
  468:             (g) =>
  469:               `${g.category}: ${g.blocks
  470:                 .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
  471:                 .join(', ')}`
  472:           )
  473:           .join(' | ')
  474:         if (resolvedClarification) {
  475:           const chosenDesc = resolvedClarification.selectedBlocks
  476:             .map((b) => `${b.flowIndex}:${b.blockKey} (${b.modelId})`)
  477:             .join(', ')
  478:           const pitchGuidance =
  479:             resolvedClarification.category === 'pitch'
  480:               ? wantsSymmetricWhammy
  481:                 ? ' Set equal opposite integer Heel/Toe offsets (e.g. -12/+12) with Pedal/Position=0.5 (center unison) and Mix: 1.0.'
  482:                 : ' Set Mix: 1.0 and whole-integer relative semitones with ONE of Heel/Toe at 0 (original pitch) and the other at the target shift (e.g. -1 for Eb, -2 for D Std, +24 for +2 oct), parking Pedal/Position on the shifted endpoint.'
  483:               : ''
  484:           const priorCue = resolvedClarification.priorUserRequest
  485:             ? ` ALSO apply all remaining song/name/tempo/amp/FX tweaks from the prior request: "${resolvedClarification.priorUserRequest}".`
  486:             : ''
  487:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Clarification Resolved]: User chose ${chosenDesc}. DO NOT repeat the clarification question—call modify_helix_template IMMEDIATELY enabling ONLY the chosen block(s) and keeping sibling variations untouched.${pitchGuidance}${priorCue}`
  488:         } else {
  489:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling, leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments in the same modify_helix_template call. If the user asks to enable/disable/tweak a duplicate family WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask which specific block they mean.`
  490:         }
  491:       }
  492: 
  493:       const symmetricWhammyNote = wantsSymmetricWhammy
  494:         ? '\n[Symmetric Floating Whammy Bar Requested]: User explicitly requested equally distributed symmetric Heel/Toe pitch offsets centered at original pitch (0 semitones). Set Heel/HeelShift = -N, Toe/ToeShift = +N (whole integers within model bounds), Pedal/Position = 0.5 (50% center unison), and Mix = 1.0.'
  495:         : ''
  496: 
  497:       const wantsWdw = userRequestsWdwTopology(recentUserText)
  498:       const hasExistingWdwSkeleton = Boolean(currentPresetSummary.topology?.isWdwFamily)
  499:       const f0SplitModel =
  500:         currentPresetSummary.flows?.[0]?.blocks?.find((b: DecodedBlockSummary) => b.type === 'split')?.slots?.[0]?.modelId ?? ''
  501:       const f0SplitHint =
  502:         f0SplitModel === 'P35_AppDSPSplitAB'
  503:           ? ' (plus Path 1 [flowIndex:0] Split A/B RouteTo if needed)'
  504:           : ' (leave Path 1 [flowIndex:0] Split Y untouched—it already splits evenly and has no RouteTo param)'
  505:       const wdwConversionNote = !wantsWdw
  506:         ? ''
  507:         : hasExistingWdwSkeleton
  508:           ? `\n[W/D/W Conversion Requested]: Keep Path 1 (flowIndex:0) dry-core blocks (Wah, Drive, Amp, Dual Cab) UNTOUCHED unless explicitly asked to change them—send updates ONLY for Path 2 (flowIndex:1) blocks${f0SplitHint}. On stereo dual delays (e.g. HD2_DelayCrissCrossStereo), set TempoSync1: true, TempoSync2: true, SyncSelect1 (6=1/4, 8=1/8D, 9=1/8, 12=1/16) with PanA: 0 (Left), SyncSelect2 with PanB: 1 (Right), Headroom (dB, e.g. 0), Trails: true, Mix: 1.0, and Level (dB, e.g. -6).`
  509:           : lockStructure
  510:             ? `\n[Locked Topology Boundary]: Active preset uses "${currentPresetSummary.topology?.shortBadge ?? '1-Flow Serial'}" routing without a 2-flow, 3-bus W/D/W split skeleton. Converting it to Wet/Dry/Wet requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host outputs—DO NOT call modify_helix_template; tell the user directly to uncheck Lock Structure and re-send the request.`
  511:             : '\n[Unlocked Topology Rebuild -> W/D/W]: Active preset lacks a 2-flow, 3-bus W/D/W skeleton and lockStructure=false. Call generate_helix_preset with topology: "wdw", carrying over the active preset\'s amp, cab, drives, and tempo to rebuild it into a 2-flow, 3-bus Kill-Dry W/D/W rig.'
  512: 
  513:       const serializedPresetContext =
  514:         provider === 'local'
  515:           ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
  516:           : JSON.stringify(currentPresetSummary)
  517:       cleanMessages[lastIdx] = {
  518:         ...cleanMessages[lastIdx],
  519:         content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}${symmetricWhammyNote}${wdwConversionNote}`,
  520:       }
  521:     }
  522:   }
  523:   const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  524:   const rawCustomMap =
  525:     aiConfig?.customModelsByProvider && typeof aiConfig.customModelsByProvider === 'object'
  526:       ? (aiConfig.customModelsByProvider as Record<string, unknown>)
  527:       : undefined
  528:   const rawCustomForProv = rawCustomMap ? rawCustomMap[provider] : undefined
  529:   const isExplicitCustomModel = Boolean(
  530:     typeof aiConfig?.model === 'string' &&
  531:       aiConfig.model.trim() &&
  532:       Array.isArray(rawCustomForProv) &&
  533:       (rawCustomForProv as unknown[]).some(
  534:         (m: unknown) =>
  535:           typeof m === 'string' &&
  536:           m.trim().replace(/^models\//i, '').toLowerCase() ===
  537:             String(aiConfig.model).trim().replace(/^models\//i, '').toLowerCase()
  538:       )
  539:   )
  540:   let model = resolveModel(provider, aiConfig?.model, isExplicitCustomModel)
  541:   const tavilyApiKey = (
  542:     (typeof aiConfig?.tavilyApiKey === 'string' ? aiConfig.tavilyApiKey.trim() : '') ||
  543:     (process.env.TAVILY_API_KEY ?? '').trim()
  544:   )
  545:   const validWebSearchModes = new Set<WebSearchMode>(['auto', 'tavily', 'duckduckgo', 'searxng', 'off'])
  546:   const webSearchMode: WebSearchMode =
  547:     typeof aiConfig?.webSearchMode === 'string' &&
  548:     validWebSearchModes.has(aiConfig.webSearchMode as WebSearchMode)
  549:       ? (aiConfig.webSearchMode as WebSearchMode)
  550:       : 'auto'
  551:   const searxngUrl =
  552:     typeof aiConfig?.searxngUrl === 'string' && aiConfig.searxngUrl.trim()
  553:       ? aiConfig.searxngUrl.trim()
  554:       : 'http://127.0.0.1:8080'
  555: 
  556:   let localBaseUrl: string | undefined
  557:   if (provider === 'local') {
  558:     try {
  559:       localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
  560:     } catch (err) {
  561:       return NextResponse.json(
  562:         { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
  563:         { status: 400 }
  564:       )
  565:     }
  566:     const resolvedLocal = await resolveLiveLocalTarget(localBaseUrl, model)
  567:     localBaseUrl = resolvedLocal.baseUrl
  568:     model = resolvedLocal.model
  569:   }
  570: 
  571:   if (!apiKey && provider !== 'local') {
  572:     return NextResponse.json(
  573:       {
  574:         error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
  575:       },
  576:       { status: 400 }
  577:     )
  578:   }
  579: 
  580:   console.log(
  581:     `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
  582:   )
  583: 
  584:   const inputSummaryMeta = currentPresetSummary
  585:     ? {
  586:         name: String(currentPresetSummary.name ?? ''),
  587:         tempo: Number(currentPresetSummary.tempo ?? 120),
  588:         ...(currentPresetSummary.topology?.shortBadge
  589:           ? { topology: String(currentPresetSummary.topology.shortBadge) }
  590:           : {}),
  591:       }
  592:     : null
  593: 
  594:   const secondaryTargets: CloudFallbackTarget[] = []
  595:   if (provider !== 'local' && aiConfig.enableFallback !== false) {
  596:     if (Array.isArray(aiConfig.fallbackTargets)) {
  597:       for (const ft of aiConfig.fallbackTargets as Array<Record<string, unknown>>) {
  598:         if (!ft || typeof ft !== 'object') continue
  599:         const fp = resolveProvider(String(ft.provider ?? ''))
  600:         const fm = resolveModel(fp, typeof ft.model === 'string' ? ft.model : undefined)
  601:         const fk = resolveApiKey(fp, typeof ft.apiKey === 'string' ? ft.apiKey : undefined)
  602:         if (fp === 'local') {
  603:           try {
  604:             const fbBase = normalizeLocalBaseUrl(
  605:               typeof ft.localBaseUrl === 'string' ? ft.localBaseUrl : aiConfig.localBaseUrl
  606:             )
  607:             const live = await resolveLiveLocalTarget(fbBase, fm)
  608:             if (live.hasLoadedModels) {
  609:               secondaryTargets.push({
  610:                 provider: 'local',
  611:                 model: live.model,
  612:                 apiKey: 'local-llm',
  613:                 localBaseUrl: live.baseUrl,
  614:               })
  615:             }
  616:           } catch {
  617:             // ignore invalid local fallback URL
  618:           }
  619:         } else if (fk) {
  620:           secondaryTargets.push({ provider: fp, model: fm, apiKey: fk })
  621:         }
  622:       }
  623:     }
  624:     for (const altProv of ['gemini', 'openai', 'anthropic'] as const) {
  625:       if (altProv === provider) continue
  626:       const envKey = resolveApiKey(altProv)
  627:       if (envKey) {
  628:         secondaryTargets.push({
  629:           provider: altProv,
  630:           model: resolveModel(altProv),
  631:           apiKey: envKey,
  632:         })
  633:       }
  634:     }
  635:     if (aiConfig.allowLocalFallback === true) {
  636:       try {
  637:         const candLocalBase = normalizeLocalBaseUrl(
  638:           aiConfig.localBaseUrl || 'http://127.0.0.1:1234/v1'
  639:         )
  640:         const live = await resolveLiveLocalTarget(candLocalBase, 'qwen3.5')
  641:         if (live.hasLoadedModels) {
  642:           secondaryTargets.push({
  643:             provider: 'local',
  644:             model: live.model,
  645:             apiKey: 'local-llm',
  646:             localBaseUrl: live.baseUrl,
  647:           })
  648:         }
  649:       } catch {
  650:         // ignore offline local fallback
  651:       }
  652:     }
  653:   }
  654: 
  655:   logProvider = provider
  656:   logModel = model
  657:   logTargetVersion = targetVersion
  658:   logLockStructure = Boolean(lockStructure)
  659:   logWebSearchMode = webSearchMode
  660:   logLocalBaseUrl = localBaseUrl
  661:   logUserPrompt = rawUserPrompt
  662:   logMessageCount = cleanMessages.length
  663:   logInputSummaryMeta = inputSummaryMeta
  664:   logInputDoc = currentPresetDocument ?? null
  665: 
  666:     const result = await runChat({
  667:       messages: cleanMessages,
  668:       provider,
  669:       model,
  670:       allowExplicitCustomModel: isExplicitCustomModel,
  671:       apiKey,
  672:       tavilyApiKey,
  673:       localBaseUrl,
  674:       webSearchMode,
  675:       searxngUrl,
  676:       enableCloudFallback: aiConfig.enableFallback !== false,
  677:       secondaryTargets,
  678:       onFallbackAttemptReset: () => {
  679:         recordedTools.length = 0
  680:       },
  681:       // [hx-local-diet-critic-v6-0a-s2]
  682:       systemInstruction:
  683:         provider === 'local'
  684:           ? (() => {
  685:               const isLookupLocal = isToneLookupOnlyRequest(rawUserPrompt)
  686:               const localMode = isLookupLocal
  687:                 ? 'tone_lookup'
  688:                 : currentPresetDocument
  689:                   ? lockStructure
  690:                     ? 'locked_edit'
  691:                     : 'unlocked_edit'
  692:                   : 'fresh_generate'
  693:               const lockedModelIds =
  694:                 !isLookupLocal && lockStructure && currentPresetDocument
  695:                   ? extractLockedPresetProcessingModels(currentPresetDocument)
  696:                   : undefined
  697:               const localPlaybook = isLookupLocal
  698:                 ? ''
  699:                 : selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary), {
  700:                     lockStructure: Boolean(lockStructure && currentPresetDocument),
  701:                     maxBlockSections: lockStructure ? 1 : 2,
  702:                     maxRecipeSections: 1,
  703:                     maxTotalChars: lockStructure ? 2000 : 3200,
  704:                     lockedModelIds,
  705:                   })
  706:               const localProfilePrompt = buildLocalSystemPromptProfile({
  707:                 mode: localMode,
  708:                 targetVersion,
  709:                 userPrompt: rawUserPrompt,
  710:                 isIntroLicense: userMentionsIntroLicense(rawUserPrompt),
  711:               })
  712:               return `${localProfilePrompt}${localPlaybook}${buildAcousticSimSystemPromptDirective(acousticIntent, Boolean(currentPresetSummary), Boolean(lockStructure))}`
  713:             })()
  714:           : `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.${userMentionsIntroLicense(rawUserPrompt) ? '\n- **Helix Stadium Native Intro License Active**: Omit all Pitch/Synth, Wah/Filter, and Volume/Pan (HD2_VolPan*) models—those categories are disabled in the free Intro version.' : ''}${selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary))}${buildAcousticSimSystemPromptDirective(acousticIntent, Boolean(currentPresetSummary), Boolean(lockStructure))}`,
  715:       currentPresetDocument: currentPresetDocument ?? undefined,
  716:       lockStructure: Boolean(lockStructure),
  717:       targetVersion,
  718:       onToolExecuted: ({ name, input, output, durationMs }) => {
  719:         const { ok, summary } = summarizeToolOutputForLog(name, output)
  720:         recordedTools.push({
  721:           seq: recordedTools.length + 1,
  722:           name,
  723:           input,
  724:           durationMs,
  725:           ok,
  726:           outputSummary: summary,
  727:         })
  728:       },
  729:     })
  730: 
  731:     const effectiveProvider = result.activeProvider ?? provider
  732:     const effectiveModel = result.activeModel ?? model
  733: 
  734:     if (result.hsp?.summary) {
  735:       result.hsp.sonicLint = lintDecodedPresetSummary(result.hsp.summary, {
  736:         userPrompt: rawUserPrompt,
  737:       })
  738:       // [hx-hardening-v5-7r-s4]
  739:       if (!result.hsp.presetInfo && result.hsp.document) {
  740:         result.hsp.presetInfo = buildPresetInfoMetadata(result.hsp.document, {
  741:           userPrompt: rawUserPrompt,
  742:         })
  743:       }
  744:     }
  745: 
  746:     writeChatDebugLog({
  747:       provider: effectiveProvider,
  748:       model: effectiveModel,
  749:       ...(result.fallbackUsed
  750:         ? {
  751:             requestedProvider: provider,
  752:             requestedModel: model,
  753:             fallbackUsed: true,
  754:             fallbackEvents: (result.fallbackEvents ?? []) as unknown as Array<Record<string, unknown>>,
  755:           }
  756:         : {}),
  757:       targetVersion,
  758:       lockStructure: Boolean(lockStructure),
  759:       webSearchMode,
  760:       ...(localBaseUrl ? { localBaseUrl } : {}),
  761:       ...(webSearchMode === 'searxng' ? { searxngUrl } : {}),
  762:       userPrompt: rawUserPrompt,
  763:       messageCount: cleanMessages.length,
  764:       inputPresetSummary: inputSummaryMeta,
  765:       inputPresetDocument: currentPresetDocument ?? null,
  766:       toolCalls: recordedTools,
  767:       outputPreset: result.hsp
  768:         ? {
  769:             filename: result.hsp.filename,
  770:             name: result.hsp.summary.name,
  771:             tempo: result.hsp.summary.tempo,
  772:             ...(result.hsp.summary.topology?.shortBadge
  773:               ? { topology: result.hsp.summary.topology.shortBadge }
  774:               : {}),
  775:             blockCount: result.hsp.summary.flows.reduce((s, f) => s + f.blocks.length, 0),
  776:             ...(result.hsp.sonicLint
  777:               ? {
  778:                   sonicLint: {
  779:                     score: result.hsp.sonicLint.score,
  780:                     grade: result.hsp.sonicLint.grade,
  781:                     categoryScores: result.hsp.sonicLint.categoryScores,
  782:                     findingsCount: result.hsp.sonicLint.findings.length,
  783:                     findings: result.hsp.sonicLint.findings.map((fn) => ({
  784:                       id: fn.id,
  785:                       severity: fn.severity,
  786:                       category: fn.category,
  787:                       ...(fn.blockRef ? { blockRef: fn.blockRef } : {}),
  788:                       message: fn.message,
  789:                     })),
  790:                   },
  791:                 }
  792:               : {}),
  793:           }
  794:         : null,
  795:       assistantMessage: result.message,
  796:       sourcesCount: result.sources?.length ?? 0,
  797:       totalDurationMs: Date.now() - reqStartMs,
  798:     })
  799: 
  800:     console.log('[chat] done')
  801:     return NextResponse.json(result)
  802:   } catch (err) {
  803:     console.error('[chat] error:', err)
  804:     const message = err instanceof Error ? err.message : 'Internal server error'
  805:     writeChatDebugLog({
  806:       provider: logProvider,
  807:       model: logModel,
  808:       targetVersion: logTargetVersion,
  809:       lockStructure: logLockStructure,
  810:       webSearchMode: logWebSearchMode,
  811:       ...(logLocalBaseUrl ? { localBaseUrl: logLocalBaseUrl } : {}),
  812:       userPrompt: logUserPrompt,
  813:       messageCount: logMessageCount,
  814:       inputPresetSummary: logInputSummaryMeta,
  815:       inputPresetDocument: logInputDoc,
  816:       toolCalls: recordedTools,
  817:       error: message,
  818:       totalDurationMs: Date.now() - reqStartMs,
  819:     })
  820:     return NextResponse.json({ error: message }, { status: 500 })
  821:   }
  822: }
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

### `lib/storage.ts` (15275 bytes)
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
  284: // [hx-audit-hardening-v6-0b]
  285: export function getTheme(): AppTheme {
  286:   if (typeof window === 'undefined') return 'dark'
  287:   try {
  288:     const val = localStorage.getItem(THEME_KEY)
  289:     if (val === 'oled' || val === 'oxblood' || val === 'tweed' || val === 'dark') return val
  290:   } catch {
  291:     /* ignore storage access errors */
  292:   }
  293:   return 'dark'
  294: }
  295: 
  296: export function setTheme(theme: AppTheme): void {
  297:   if (typeof window === 'undefined') return
  298:   safeLocalStorageSet(THEME_KEY, theme)
  299:   document.documentElement.setAttribute('data-theme', theme)
  300: }
  301: 
  302: export function loadLibrary(): LibraryPresetItem[] {
  303:   if (typeof window === 'undefined') return []
  304:   try {
  305:     const raw = localStorage.getItem(LIBRARY_KEY)
  306:     if (!raw) return []
  307:     const parsed = JSON.parse(raw)
  308:     if (!Array.isArray(parsed)) return []
  309:     return (parsed as LibraryPresetItem[]).map((item) =>
  310:       item?.hsp ? { ...item, hsp: rehydrateHspDocument(item.hsp) } : item
  311:     )
  312:   } catch {
  313:     return []
  314:   }
  315: }
  316: 
  317: export function saveToLibrary(hsp: HspPresetResult): LibraryPresetItem {
  318:   const item: LibraryPresetItem = {
  319:     id: uuidv4(),
  320:     presetName: hsp.summary.name || hsp.filename.replace(/\.hsp$/i, ''),
  321:     filename: hsp.filename,
  322:     timestamp: Date.now(),
  323:     hsp,
  324:   }
  325:   let next = [item, ...loadLibrary()].slice(0, MAX_LIBRARY)
  326:   if (!safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  327:     // Strip redundant HspDocument copies from older entries first, then trim oldest items
  328:     next = next.map((entry, idx) =>
  329:       idx === 0 ? entry : { ...entry, hsp: stripDocumentFromHsp(entry.hsp) }
  330:     )
  331:     while (next.length > 1 && !safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))) {
  332:       next = next.slice(0, -1)
  333:     }
  334:     if (next.length === 1) {
  335:       safeLocalStorageSet(
  336:         LIBRARY_KEY,
  337:         JSON.stringify([{ ...next[0], hsp: stripDocumentFromHsp(next[0].hsp) }])
  338:       )
  339:     }
  340:   }
  341:   return item
  342: }
  343: 
  344: export function deleteLibraryItem(id: string): void {
  345:   const next = loadLibrary().filter((i) => i.id !== id)
  346:   safeLocalStorageSet(LIBRARY_KEY, JSON.stringify(next))
  347: }
  348: 
  349: export function clearLibrary(): void {
  350:   safeLocalStorageRemove(LIBRARY_KEY)
  351: }
  352: 
  353: export function loadConversations(): Conversation[] {
  354:   if (typeof window === 'undefined') return []
  355:   try {
  356:     const raw = localStorage.getItem(CONV_KEY)
  357:     if (!raw) return []
  358:     const parsed = JSON.parse(raw)
  359:     if (!Array.isArray(parsed)) return []
  360:     return (parsed as Conversation[]).map((conv) =>
  361:       conv?.lastHsp ? { ...conv, lastHsp: rehydrateHspDocument(conv.lastHsp) } : conv
  362:     )
  363:   } catch {
  364:     return []
  365:   }
  366: }
  367: 
  368: function compactConversationForStorage(conv: Conversation, keepLastDocument: boolean): Conversation {
  369:   return {
  370:     ...conv,
  371:     lastHsp: conv.lastHsp
  372:       ? keepLastDocument
  373:         ? conv.lastHsp
  374:         : stripDocumentFromHsp(conv.lastHsp)
  375:       : null,
  376:     messages: conv.messages.map((m) =>
  377:       m.hsp ? { ...m, hsp: stripDocumentFromHsp(m.hsp) } : m
  378:     ),
  379:   }
  380: }
  381: 
  382: function saveConversations(convs: Conversation[]): void {
  383:   let trimmed = convs.slice(0, MAX_CONVERSATIONS)
  384:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  385: 
  386:   // Pass 1: Deduplicate redundant HspDocument blobs inside message history (keep lastHsp.document on active/recent chats)
  387:   trimmed = trimmed.map((c, idx) => compactConversationForStorage(c, idx < 5))
  388:   if (safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) return
  389: 
  390:   // Pass 2: Progressively prune oldest conversations until storage fits
  391:   while (trimmed.length > 1 && !safeLocalStorageSet(CONV_KEY, JSON.stringify(trimmed))) {
  392:     trimmed = trimmed.slice(0, -1)
  393:   }
  394:   if (trimmed.length === 1) {
  395:     safeLocalStorageSet(CONV_KEY, JSON.stringify([compactConversationForStorage(trimmed[0], false)]))
  396:   }
  397: }
  398: 
  399: export function upsertConversation(conv: Conversation): void {
  400:   const all = loadConversations()
  401:   const idx = all.findIndex((c) => c.id === conv.id)
  402:   if (idx >= 0) all[idx] = conv
  403:   else all.unshift(conv)
  404:   all.sort((a, b) => b.updatedAt - a.updatedAt)
  405:   saveConversations(all)
  406: }
  407: 
  408: export function deleteConversation(id: string): void {
  409:   saveConversations(loadConversations().filter((c) => c.id !== id))
  410: }
  411: 
  412: export function clearAllConversations(): void {
  413:   safeLocalStorageRemove(CONV_KEY)
  414: }
  415: 
  416: export function autoTitle(messages: ChatMessage[]): string {
  417:   const first = messages.find((m) => m.role === 'user')?.content ?? 'New preset'
  418:   return first.length > 42 ? first.slice(0, 42).trimEnd() + '…' : first
  419: }
  420: 
  421: export function relativeTime(ts: number): string {
  422:   const diff = Date.now() - ts
  423:   if (diff < 60_000) return 'just now'
  424:   if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  425:   if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  426:   if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`
  427:   return new Date(ts).toLocaleDateString()
  428: }
```

### `lib/api.ts` (7320 bytes)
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
   65:         // [hx-audit-hardening-v6-0b]
   66:         ...(aiSettings.customModelsByProvider
   67:           ? { customModelsByProvider: aiSettings.customModelsByProvider }
   68:           : {}),
   69:       },
   70:     }),
   71:   })
   72: 
   73:   if (!res.ok) {
   74:     let message = `Server error ${res.status}`
   75:     try {
   76:       const body = await res.json()
   77:       if (body?.error && typeof body.error === 'string') message = body.error
   78:     } catch {
   79:       /* ignore parse errors */
   80:     }
   81:     throw new Error(message)
   82:   }
   83: 
   84:   const data = await res.json()
   85:   return {
   86:     message: data.message ?? '',
   87:     hsp: data.hsp,
   88:     sources: data.sources,
   89:     ...(data.activeProvider ? { activeProvider: data.activeProvider } : {}),
   90:     ...(typeof data.activeModel === 'string' ? { activeModel: data.activeModel } : {}),
   91:     ...(data.fallbackUsed === true ? { fallbackUsed: true } : {}),
   92:     ...(Array.isArray(data.fallbackEvents) ? { fallbackEvents: data.fallbackEvents } : {}),
   93:   }
   94: }
   95: 
   96: export async function decodeHspFile(
   97:   file: File
   98: ): Promise<{
   99:   summary: DecodedPresetSummary
  100:   document: HspDocument
  101:   hspString: string
  102:   filename: string
  103:   sonicLint?: SonicLintReport
  104:   // [hx-bugfix-audit-v5-7s]
  105:   presetInfo?: HspPresetInfoMetadata
  106: }> {
  107:   const formData = new FormData()
  108:   formData.append('file', file)
  109:   const res = await fetch(`${BASE}/decode`, {
  110:     method: 'POST',
  111:     body: formData,
  112:   })
  113:   let data: Record<string, any> | null = null
  114:   try {
  115:     data = await res.json()
  116:   } catch {
  117:     data = null
  118:   }
  119:   if (!res.ok || !data) {
  120:     throw new Error(
  121:       (typeof data?.error === 'string' && data.error) ||
  122:         `Failed to decode .hsp file (HTTP ${res.status})`
  123:     )
  124:   }
  125:   const hspString = await file.text()
  126:   return {
  127:     summary: data.summary,
  128:     document: data.document,
  129:     hspString,
  130:     filename: file.name.endsWith('.hsp') ? file.name : `${file.name}.hsp`,
  131:     ...(data.sonicLint ? { sonicLint: data.sonicLint as SonicLintReport } : {}),
  132:     ...(data.presetInfo ? { presetInfo: data.presetInfo as HspPresetInfoMetadata } : {}),
  133:   }
  134: }
  135: 
  136: export function downloadHspFile(filename: string, hspString: string): void {
  137:   const baseCleaned = filename
  138:     .trim()
  139:     .replace(/\.hsp$/i, '')
  140:     .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
  141:     .replace(/\s+/g, ' ')
  142:     .slice(0, 80)
  143:   const safeName = `${baseCleaned || 'Helix_Stadium_Preset'}.hsp`
  144:   const blob = new Blob([hspString], { type: 'application/octet-stream' })
  145:   const url = URL.createObjectURL(blob)
  146:   const a = document.createElement('a')
  147:   a.href = url
  148:   a.download = safeName
  149:   document.body.appendChild(a)
  150:   a.click()
  151:   document.body.removeChild(a)
  152:   URL.revokeObjectURL(url)
  153: }
  154: 
  155: export async function pushPresetToGigPerformer(payload: GpOscSyncRequest): Promise<GpOscSyncResponse> {
  156:   const res = await fetch(`${BASE}/gp-sync`, {
  157:     method: 'POST',
  158:     headers: { 'Content-Type': 'application/json' },
  159:     body: JSON.stringify(payload),
  160:   })
  161:   let data: GpOscSyncResponse | null = null
  162:   try { data = (await res.json()) as GpOscSyncResponse } catch { data = null }
  163:   if (!res.ok || !data) {
  164:     throw new Error((data && typeof data.error === 'string' && data.error) || `Gig Performer OSC sync failed (HTTP ${res.status})`)
  165:   }
  166:   return data
  167: }
  168: 
  169: // [hx-gp-osc-verify-v5-8a-s2]
  170: export async function pingGigPerformerWidget(
  171:   host: string,
  172:   port: number,
  173:   oscHandle: string,
  174:   testValue = 0.75,
  175:   opts?: { replyPort?: number; verifyDelivery?: boolean }
  176: ): Promise<GpOscSyncResponse> {
  177:   return pushPresetToGigPerformer({
  178:     host,
  179:     port,
  180:     ...(typeof opts?.replyPort === 'number' ? { replyPort: opts.replyPort } : {}),
  181:     verifyDelivery: opts?.verifyDelivery !== false,
  182:     bindings: [],
  183:     testHandle: oscHandle,
  184:     testValue,
  185:   })
  186: }
  187: 
  188: export async function comparePresetWithGigPerformer(
  189:   payload: Omit<GpOscSyncRequest, 'compareOnly' | 'dryRun' | 'mode'>
  190: ): Promise<GpOscSyncResponse> {
  191:   return pushPresetToGigPerformer({
  192:     ...payload,
  193:     mode: 'full',
  194:     compareOnly: true,
  195:     verifyDelivery: true,
  196:     dryRun: false,
  197:   })
  198: }
  199: 
  200: // [hx-gp-osc-v5-5b]
  201: export interface GpRackspaceExportResponse extends GpRackspaceExportMeta {
  202:   zipBase64: string
  203: }
  204: 
  205: export async function exportGigPerformerRackspace(
  206:   payload: GpRackspaceExportRequest
  207: ): Promise<GpRackspaceExportResponse> {
  208:   const res = await fetch(`${BASE}/gp-export-rackspace`, {
  209:     method: 'POST',
  210:     headers: { 'Content-Type': 'application/json' },
  211:     body: JSON.stringify(payload),
  212:   })
  213:   let data: (GpRackspaceExportResponse & { error?: string }) | null = null
  214:   try {
  215:     data = (await res.json()) as GpRackspaceExportResponse & { error?: string }
  216:   } catch {
  217:     data = null
  218:   }
  219:   if (!res.ok || !data || !data.ok) {
  220:     throw new Error(
  221:       (data && typeof data.error === 'string' && data.error) ||
  222:         `Failed to export Gig Performer rackspace (HTTP ${res.status})`
  223:     )
  224:   }
  225:   return data
  226: }
  227: 
  228: export function downloadBase64ZipFile(filename: string, zipBase64: string): void {
  229:   const binary = atob(zipBase64)
  230:   const bytes = new Uint8Array(binary.length)
  231:   for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  232:   const blob = new Blob([bytes], { type: 'application/zip' })
  233:   const url = URL.createObjectURL(blob)
  234:   const a = document.createElement('a')
  235:   a.href = url
  236:   a.download = filename
  237:   document.body.appendChild(a)
  238:   a.click()
  239:   document.body.removeChild(a)
  240:   URL.revokeObjectURL(url)
  241: }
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

### `lib/server/ai-tools.ts` Slices (total 798 lines)

`[lib/server/ai-tools.ts lines 1..105]`
```ts
    1: import type { AiProvider, WebSearchMode } from '../types'
    2: import type { SonicLintReport } from '../sonic-lint-types'
    3: import { buildArtistRigSeedPromptDirective, loadArtistRigSeeds, matchArtistRigSeed } from './artist-rig-seeds'
    4: import { HspDocument } from './helix-schema'
    5: // [hx-acoustic-sim-v5-6a]
    6: import {
    7:   buildPresetInfoMetadata,
    8:   type HspPresetInfoMetadata,
    9: } from './hsp-encoder'
   10: import { DecodedPresetSummary } from './hsp-decoder'
   11: import {
   12:   buildAcousticSimSystemPromptDirective,
   13:   detectAcousticGuitarIntent,
   14:   enforceAcousticSimOnPresetDocument,
   15:   enforceAcousticSimOnSpec,
   16:   setActiveAcousticAuditContext,
   17:   runWithAcousticAuditContext,
   18: } from './acoustic-sim-guard'
   19: // [hx-decompose-v5-7q-s1]
   20: // [hx-tone-lookup-param-linter-v5-9e-s2]
   21: import {
   22:   isToneLookupOnlyRequest,
   23:   resolvePreVerifiedLookupModels,
   24:   buildToneLookupSystemDirective,
   25:   validateToneLookupResponseModelIds,
   26:   validateToneLookupResponseParams,
   27: } from './tone-lookup'
   28: import { enforceStereoIntegrityOnPresetDocument } from './stereo-doc-guard'
   29: // [hx-locked-dry-split-v5-9g-s2]
   30: import {
   31:   detectDryOnlyLockedSplitIntent,
   32:   isTimeBasedSplitBranchModel,
   33:   enforceLockedDryOnlySplitException,
   34: } from './locked-dry-split-guard'
   35: import type { LockedDryOnlySplitOptions, LockedDryOnlySplitResult } from './locked-dry-split-guard'
   36: export {
   37:   isToneLookupOnlyRequest,
   38:   resolvePreVerifiedLookupModels,
   39:   buildToneLookupSystemDirective,
   40:   validateToneLookupResponseModelIds,
   41:   validateToneLookupResponseParams,
   42: } from './tone-lookup'
   43: export type { ToneLookupModelValidationResult, ToneLookupParamValidationResult } from './tone-lookup'
   44: export { enforceStereoIntegrityOnPresetDocument } from './stereo-doc-guard'
   45: export {
   46:   detectDryOnlyLockedSplitIntent,
   47:   isTimeBasedSplitBranchModel,
   48:   enforceLockedDryOnlySplitException,
   49: } from './locked-dry-split-guard'
   50: export type { LockedDryOnlySplitOptions, LockedDryOnlySplitResult } from './locked-dry-split-guard'
   51: // [hx-decompose-v5-7q-s2]
   52: import {
   53:   stripPresetContext,
   54:   extractUserToneSubject,
   55:   anchorRigSearchQueryToUserPrompt,
   56:   extractRigEraSongFocus,
   57:   refineRigSearchQueryForEraAndSong,
   58:   scoreSentenceEraAndSongAlignment,
   59:   buildEraSongDisambiguationHeader,
   60:   compressRigSearchForLocalModel,
   61: } from './rig-search-compress'
   62: import type { RigEraSongFocus, CompressLocalRigSearchOptions } from './rig-search-compress'
   63: export {
   64:   stripPresetContext,
   65:   extractUserToneSubject,
   66:   anchorRigSearchQueryToUserPrompt,
   67:   extractRigEraSongFocus,
   68:   refineRigSearchQueryForEraAndSong,
   69:   scoreSentenceEraAndSongAlignment,
   70:   buildEraSongDisambiguationHeader,
   71:   compressRigSearchForLocalModel,
   72: } from './rig-search-compress'
   73: export type { RigEraSongFocus, CompressLocalRigSearchOptions } from './rig-search-compress'
   74: import {
   75:   stripLocalReasoningTags,
   76:   extractFallbackLocalToolCalls,
   77:   filterLocalStageToolCalls,
   78:   shouldSkipLocalRigWebSearch,
   79:   extractPromptVerifiedCatalogIds,
   80:   isLocalDenseGridRequest,
   81:   hasLocalRepetitionLoop,
   82: } from './local-llm-helpers'
   83: import type { ExtractedLocalToolCall } from './local-llm-helpers'
   84: export {
   85:   stripLocalReasoningTags,
   86:   extractFallbackLocalToolCalls,
   87:   filterLocalStageToolCalls,
   88:   shouldSkipLocalRigWebSearch,
   89:   extractPromptVerifiedCatalogIds,
   90:   isLocalDenseGridRequest,
   91:   hasLocalRepetitionLoop,
   92: } from './local-llm-helpers'
   93: export type { ExtractedLocalToolCall } from './local-llm-helpers'
   94: // [hx-decompose-v5-7r-s2]
   95: import { selectRelevantPlaybookGuidance } from './playbook-engine'
   96: import type { PlaybookSelectionOptions } from './playbook-engine'
   97: export { selectRelevantPlaybookGuidance } from './playbook-engine'
   98: export type { PlaybookSelectionOptions } from './playbook-engine'
   99: import {
  100:   normalizeCloudModelForProvider,
  101:   getCloudModelFallbackChain,
  102:   classifyCloudFallbackError,
  103: } from './cloud-fallback-policy'
  104: import type { CloudErrorClassification } from './cloud-fallback-policy'
  105: export {
```

`[lib/server/ai-tools.ts lines 373..453]`
```ts
  373:       const mentionsFbControl =
  374:         /(?:always[-\s]*on|dry\s*kill|momentary|footswitch|on[-\s]*demand|silence\s*thresh|toggle\s+it|off\s+by\s+default)/i.test(
  375:           lowerMsg
  376:         ) &&
  377:         /feedbacker|e[-\s]*bow/i.test(lowerMsg) &&
  378:         (!hasAlwaysOnDryKill || /dry[-\s]*kill/i.test(lowerMsg))
  379:       return !mentionsFbControl
  380:     }
  381:     return true
  382:   })
  383:   if (missingNotes.length === 0) return message
  384:   const section = `\n\n### Performance & Triggering Notes\n${missingNotes.map((n) => `- ${n}`).join('\n')}`
  385:   return `${message.trimEnd()}${section}`
  386: }
  387: 
  388: export const SYSTEM_PROMPT_FULL = `You are an expert guitar tone engineer and preset designer for the **Line 6 Helix Stadium Native** plugin (macOS/Windows DAW plugin).
  389: 
  390: Your job is to design, explain, and generate valid Helix Stadium Native \`.hsp\` presets using the provided tools.
  391: 
  392: ## Platform Rules (Helix Stadium Native v1.4)
  393: - **Hardware Compatibility & DSP**: Helix Stadium Native supports **Hardware Compatibility: Off** (lifts hardware DSP percentage limits on host CPU) and **Hardware Compatibility: On** (balances DSP across Path 1 and Path 2—placing pre-FX/Amp/Cab on Path 1 and post-FX on Path 2).
  394: - **Exact 2-Path Coordinate Mapping (NEVER invent a 3rd "Flow 2")**: Helix Stadium Native has **ONLY 2 main signal paths**, each with an upper (A) and lower parallel (B) stereo 2-channel branch (up to **12** processing/Split/Merge slots at \`position: 1..12\` per sub-path; **24** blocks in a single Path 1A->1B serial chain; up to **48** total blocks in a 1A->1B->2A->2B super-serial chain):
  395:   - **Path 1A** = \`flowIndex: 0, path: 0\` (block prefix \`0:bXX\`)
  396:   - **Path 1B** = \`flowIndex: 0, path: 1\` (block prefix \`0:bXX\`)
  397:   - **Path 2A** = \`flowIndex: 1, path: 0\` (block prefix \`1:bXX\`)
  398:   - **Path 2B** = \`flowIndex: 1, path: 1\` (block prefix \`1:bXX\`)
  399:   - When describing presets to the user, ALWAYS use official UI names (**Path 1A, Path 1B, Path 2A, Path 2B**) paired with exact JSON keys (\`0:bXX\` / \`1:bXX\`), and NEVER refer to \`flow[1]\` as a third flow.
  400: - **Strict Parameter & Routing Ground Truth**: NEVER invent, guess, or estimate parameter names or numbers (e.g. Amp Gain/EQ, Cab Mic/Distance, Tremolo Speed/Depth, Reverb Decay/RoomSize) that are not explicitly present in \`[Active Helix Stadium Native Preset Context]\`. Report ONLY the exact values printed in the context. Likewise, ONLY report a Path 1B or Path 2B Input block if an explicit \`(input,Path 1B@0)\` or \`(input,Path 2B@0)\` entry appears in \`blocks\`—otherwise Path B branches directly from its \`Split\` block with no input node of its own.
  401: - **DAW Host Insert Mode**: In Cubase, Pro Tools, and Logic Pro, inserting Stadium Native as **Mono>Mono** sums final output to mono regardless of stereo blocks; use **Mono>Stereo** or a stereo track to preserve stereo imaging.
  402: - **Verified Models Only**: Always use \`list_helix_models\` and \`search_helix_models\` to pick from the parameter-verified catalog. Never invent model IDs.
  403: 
  404: ## Required Workflow
  405: 1. **Research (optional)**: If the user asks for a specific artist, song, or album tone, optionally call \`search_rig_tone\` to verify their real-world amp, cab, and pedal chain.
  406: 2. **Select Models**: Call \`list_helix_models\` or \`search_helix_models\` to find verified models:
  407:    - Prefer \`Agoura_Amp*\` flagship models when fitting, or \`HD2_Amp*\` models.
  408:    - Use \`HD2_CabMicIr_*WithPan\` for cabinets (single or dual-cab via \`dualCabSlot\`).
  409:    - Use \`HD2_*\`, \`HX2_*\`, \`VIC_*\`, or \`L6SPB_*\` for dynamics, drives, EQs, modulations, delays, and reverbs. Copy exact model IDs verbatim from \`search_helix_models\`—never guess or swap prefixes (e.g. do not put \`VIC_\` on an \`HD2_\` model).
  410: 3. **Inspect Parameters**: Call \`get_helix_model_params\` for your chosen model IDs so you know the exact parameter names, types (\`float\`/\`integer\`/\`boolean\`), and \`min\`/\`max\` ranges. Never guess parameter names or scales.
  411: 4. **Generate Preset**: Call \`generate_helix_preset\` with the structured \`flows\` and parameters.
  412: 
  413: ## Signal-Chain Best Practices (Official v1.4 Mono/Stereo Rules)
  414: - **Mono-Only Blocks (Collapse Preceding Stereo to Mono)**: All **Amp**, **Preamp**, **Poly** (e.g. \`L6SPB_PolyWham\`, \`VIC_DelayPolySustain\`), **Clone**, and any \`*Mono\` effect blocks are mono-only and collapse any preceding stereo signal on the same Path to mono. Keep pre-amp FX strictly \`*Mono\` (Wah / Pitch / Compressor / Overdrive / Fuzz) before an Amp/Preamp/Clone.
  415: - **Legacy Subcategory Mono/Stereo Behavior**: Legacy Distortion, Dynamics, and Pitch/Synth models are **mono**; Legacy Modulation & Delay models **vary** (mono, stereo, or mono-in/stereo-out, and adjusting \`Mix\` can narrow the incoming stereo image); Legacy Filter and Reverb models are **stereo**.
  416: - **Whammy Pitch Rules (\`L6SPB_PolyWham\` \`-36..+24\`, \`HD2_PitchPitchWhamMono\`/\`Stereo\` \`-24..+24\`, whole integers only, \`0\`=original pitch)**:
  417:   - **Standard Detune / Directional Sweep (Default)**: ONE endpoint (\`Heel\`/\`HeelShift\` or \`Toe\`/\`ToeShift\`) MUST ALWAYS be \`0\` (original pitch) and the other set to the integer shift (\`-1\`=Eb, \`-2\`=D Std, \`+12\`=+1 oct UP, \`+24\`=+2 oct UP — e.g. Tom Morello's "Like a Stone" solo sweeps **+24 UP**, never -24). Park \`Pedal\`/\`Position\` on the active shifted endpoint (\`1\` for Toe shift, \`0\` for Heel shift) with \`Mix: 1.0\`.
  418:   - **Symmetric Floating Whammy Bar (Manual Opt-In Only)**: ONLY when the user explicitly requests an equally distributed / symmetric / floating whammy-bar setup centered at original pitch (e.g. \`-12\` to \`+12\` or \`-6\` to \`+6\`), set equal opposite integers (\`Heel: -N\`, \`Toe: +N\`) and \`Pedal\`/\`Position: 0.5\` (50% center = original pitch).
  419: - **Amp, Preamp & Agoura™ Deep-Feel Rules (v1.5, always mono)**:
  420:   - **Agoura vs. Legacy HX Amps & Hardware Limit**: Prefer \`Agoura_Amp*\` models for highest sonic detail and responsiveness; \`Legacy\` HX amps (\`HD2_Amp*\`) use considerably less DSP when DSP conservation or classic HX voicing is requested. Under **Hardware Compatibility: On**, keep at most **2 Amp/Preamp/Clone blocks per path** and **4 max per preset** (Hardware Compatibility: Off lifts this cap for Native-only presets). **Proxy™ Clones** support Amp, Amp+Cab, Preamp, and Distortion Clones.
  421:   - **Multi-Channel Agoura Switching (\`Channel\`)**: Many Agoura amps include 2+ amp channels baked into a single block—select \`Channel\` directly rather than stacking duplicate amps when switching voicings.
  422:   - **\`Master\` vs. \`Level\` / \`ChVol\` & Preamp Volume**: \`Master\` is highly interactive with all other amp controls and drives power-tube saturation/feel; \`Level\` (or \`ChVol\`) adjusts overall output volume cleanly with minimum coloration—use \`Level\` to balance loudness between presets. Preamp models (\`HD2_Preamp*\`) vary widely in output volume by circuit; adjust \`Drive\`/\`Volume\` accordingly.
  423:   - **Agoura & Tube Power-Amp Deep-Feel Controls**:
  424:     - **\`Hype\`** (Agoura-only): \`0.0\` = 100% authentic original amp accuracy; raising \`Hype\` (\`0.15–0.35\`) tightens lows, smooths highs, and feels fuller/more forgiving at the expense of vintage accuracy. Avoid \`Hype > 0.75\` unless the user explicitly asks for heavy/max Hype.
  425:     - **\`Sag\`**: Power-supply droop/compression under hard pick attack—set **lower** (\`0.15–0.35\`) for tight modern metal responsiveness and **higher** (\`0.55–0.75\`) for spongy vintage touch dynamics and sustain.
  426:     - **\`Bias\` & \`BiasX\` (\`Bias X\`)**: \`Bias\` shifts power-tube tonality/distortion character; \`BiasX\` (Bias Excursion, highly reactive with \`Drive\` and \`Master\`) sets low (\`0.20–0.35\`) for tighter feel and high (\`0.55–0.75\`) for more power-tube compression.
  427:     - **\`ZPrePost\` (\`Z PrePost\`)**: Places speaker-impedance negative feedback—**higher** values apply impedance interaction at the power-amp output (**Post**), **lower** values feed more interaction back to the power-amp input (**Pre**).
  428:     - **\`Hum\` & \`Ripple\`**: Inject subtle 60 Hz preamp heater hum and 120 Hz rectified AC power-supply ripple for vintage distorted tube realism; keep low (\`<= 0.15\`) on clean, ambient, and tight modern high-gain presets unless vintage grit is requested.
  429: - **Cab Routing, Cab IRs & Haas / Air-Delay Rules**:
  430:   - **Single Cab (1 slot used) & Universal Cut Rules**: Sums incoming signal to **mono input -> panned stereo output**. Keep \`Pan: 0.5\` (center) for standard single-cab chains, use \`Distance\` from \`1.00"\` to \`12.00"\` in \`0.25"\` (\`1/4"\`) increments, \`Angle\` at \`0\` (\`0°\` on-axis) or \`45\` (\`45°\` off-axis), \`LowCut\` (\`80–100 Hz\` electric guitar / \`30–45 Hz\` bass to clear rumble), \`HighCut\` (\`7500–8500 Hz\` on high-gain guitar to eliminate digital fizz / \`8500–10500 Hz\` on cleans), and \`Delay: 0\` (\`0.0 ms\` default, or \`"Auto"\` for air-path delay); place \`*Stereo\` FX **after** a Single Cab.
  431:   - **Dual Cab Complementary Mics & Mono-Safe Haas (\`dualCabSlot\` / \`slotIndex: 0 | 1\`)**: A Cab block holds any two of Guitar Cab, Bass Cab, or Cab IR (\`HX2_ImpulseResponseWithPan\`) and runs **stereo input -> stereo output**. Pan \`slot[0]\` Left (\`0.0\`–\`0.25\`) and \`slot[1]\` Right (\`0.75\`–\`1.0\`), and on same-cab Dual Cabs ALWAYS pair **complementary mics** (Guitar: Dynamic \`57/421/906\` + Ribbon \`121/160/4038\` or Condenser \`414/47/67\`, with varied \`Distance\`/\`Angle\`; Bass: Dynamic \`421/52/112/D6\` + \`4038 Ribbon\` or \`47 Cond FET\`—Bass Cabs have no 121 Ribbon). Keep \`slot[0]\` \`Delay: 0\`; only add \`8–22 ms\` (\`0.008–0.022 s\`) Haas delay on \`slot[1]\` for **stereo** playback (keep \`Delay: 0\` when targeting mono PA/FOH/single-speaker rigs to prevent comb filtering). **\`NO CAB\` (\`HD2_CabMicIr_NoCab\`) is valid ONLY on the right slot (\`slotIndex: 1\`)**.
  432:   - **Cab IRs, \`Mix: 1.0\`, Phase Polarity & Amp/Cab Links**: Cab IRs load \`.wav\` files (2048-sample, 48 kHz, 32-bit float mono; \`.hir\` unsupported). Leave Cab IR \`Mix: 1.0\` (100% wet) for electric guitar/bass cabinets—only blend \`Mix < 1.0\` for acoustic body-resonance IRs. Flip IR \`Polarity: true\` (\`Inverted\`) whenever blending a Cab + 3rd-party Cab IR (or two different vendor IRs) sounds thin. \`Amp>Cab Link\` recalls a matched left-slot cab on unlocked non-Clone Amp swaps (Amp Clones require manually pairing a Cab), and \`Cab>Cab Link\` mirrors left-slot cab changes to the right slot.
  433: - **Stereo FX Placement, Pre-Amp Modulation & Multi-Position EQ**:
  434:   - Place \`*Stereo\` EQ, modulation, delay, and reverb **after** the Cab (or between a mono Amp and a L/R-panned Dual Cab).
  435:   - **Pre-Amp Modulation & Multi-Stage EQ (\`v1.4\` Manual Rules)**: Vintage swirl modulations (Phaser, Uni-Vibe, Flanger, Tremolo) also work musically **before** the Amp when kept strictly \`*Mono\`, and **multiple EQ blocks** may be placed at different stages (e.g. a \`*Mono\` EQ pre-amp to tighten lows/mid-push into overdrive plus a \`*Stereo\` Parametric/Graphic EQ post-cab for final mix sculpting).
  436:   - **Conditional Input Gate, Input \`Trim: 0.0 dB\` Accuracy, Default Wah Bypass & Unity Cab Pairing**: Keep \`Trim: 0\` dB on \`C63_InputHost\` unless explicitly adjusting hot/weak DAW input—per official v1.5 docs, non-zero \`Trim\` boosts/attenuates into the first block and alters modeling response. Enable \`inputParams\` (\`{ noiseGate: true, threshold: -48, decay: 0.1, Trim: 0 }\`) on \`C63_InputHost\` **ONLY** for high-gain / boosted rock-metal rigs—keep \`noiseGate: false\` on clean, vintage crunch, EBow, natural feedback, and ambient swell presets so sustain tails are never chopped. Keep Wah blocks bypassed (\`enabled: false\`) by default unless the user explicitly asks for an active, cocked, or fixed wah tone. Always pair an \`Amp\` with a matching \`Cab\` (\`HD2_CabMicIr_*WithPan\` at \`Level: 0\` dB, \`LowCut: 80–100\` Hz guitar / \`30–45\` Hz bass; Single Cab strictly \`Pan: 0.5, Delay: 0\`) unless amp-only / external IR is requested.
  437:   - **Acoustic Guitar / \`Acoustic Sim\` Presets**: For electric-to-acoustic or direct acoustic tones, use \`L6SPB_AcousGtrSimStereo\` (or \`L6SPB_AcousGtrSimMono\`; \`Mode\`: \`0\`=Standard, \`1\`=Jumbo, \`2\`=Enhanced, \`3\`=Piezo) directly **without** a guitar amp or guitar cab—pair with \`HX2_CompressorLAStudioCompMono\`/\`Stereo\`, \`HX2_EQParametricStereo\`, subtle stereo chorus, and \`VIC_DynPlateStereo\`. Never confuse \`HD2_AmpWoodyBlue\` (an Acoustic 360 bass amp) with an acoustic guitar amp.
  438:   - **Full Amp Heads vs. \`HD2_Preamp*\`, Guitar vs. Bass Matching, & Synth/IR Blocks**:
  439:     - Always choose full \`Agoura_Amp*\` or \`HD2_Amp*\` heads over stripped \`HD2_Preamp*\` blocks unless the user explicitly asks for a preamp-only / external power-amp / FX-return chain (or \`HD2_PreampVintagePre\` Studio Tube Pre for mic/DI warmth).
  440:     - Match instrument roles strictly: pair dedicated bass heads (\`Agua\`, \`Ampeg\`, \`SVT\`, \`SVBeast\`, \`TucknGo\`, \`CaliBass\`, \`Cali400\`, \`GCougar\`, \`DelSol\`, \`MandarinPlus200\`, \`WoodyBlue\`) with bass cabs (\`8x10SVTAV\`, \`4x10AmpegPro\`, \`4x10Garden\`, \`6x10CaliPower\`, \`1x15AmpegB15\`, \`1x12Epicenter\`, \`2x15Brute\`, keeping \`LowCut <= 45 Hz\`), and never put bass heads/cabs on electric guitar rigs unless explicitly named.
  441:     - Never use \`HD2_Synth3NoteGenerator*\` or \`HD2_Synth4OSCGenerator*\` for guitar synth pads/swells—they are continuous free-running drone oscillators! Use guitar-tracked \`HD2_SynthSubtractiveStereo\`, \`HD2_FM4SynthString\`, or \`HX2_CompressorAutoSwell*\` + \`VIC_DelayPolySustain\` / shimmer reverb instead.
  442:     - Always prefer built-in \`HD2_CabMicIr_*WithPan\` cabs over \`HX2_ImpulseResponseWithPan\` (which requires the user to load an external \`.wav\` IR file in the plugin) unless an external IR loader block was explicitly requested.
  443:   - **Stage 4 Tone-Engineering Enforcements (4CM/Looper, High-Gain Boosts, >12-Block Bridging, & Feedback/Phase Safety)**:
  444:     - **DAW Plugin Boundary (No 4CM / Send-Return / Looper Blocks)**: Helix Stadium Native has no physical 1/4" FX Loop jacks or verified Looper blocks in \`.hsp\` generation—never emit \`HD2_FXLoop*\`, \`Send\`, \`Return\`, or \`Looper\` blocks; advise routing external hardware inserts or loopers on the DAW host track.
  445:     - **High-Gain Boost Staging & Input Gate**: When boosting a high-gain amp (\`EVPanama\`, \`Revv\`, \`GermanUbersonic\`, \`CaliRectifire\`, \`DasBenzin\`, \`OmegaGrano\`, \`PlacaterDirty\`, \`SoloLeadOD\`) with an overdrive (\`Scream808\`, \`Minotaur\`, \`HorizonDrive\`, \`Pillars\`, \`StuporOD\`), dial the pedal as a clean tightener (\`Gain\`/\`Drive: 0.05–0.25\`, \`Level: 0.70–0.85\`), keep amp \`Drive\` tight (\`0.55–0.78\`), and enable \`inputParams: { noiseGate: true, threshold: -48, decay: 0.1 }\`.
  446:     - **Chain Gain-Staging, 4-Class \`Master\` vs. \`ChVol\`/\`Level\`, GSG100 & v1.3/v1.4 Agoura Amp Nuances**: Keep \`Master\` controlled (\`0.35–0.55\`) on preamp-driven modern high-gain heads AND on \`HD2_AmpGSG100\` (whose 100W power stage turns harsh when cranked), while vintage non-master & boutique crunch amps (Plexi, \`Brit SL100\`, \`Matchstick 30\`, \`Prosecutor\`, Tweed, AC30) may run higher \`Master\` (\`0.65–0.85\`) for authentic power-tube saturation; use \`ChVol\`/\`Level\` for clean loudness matching.
  447:       - **\`Brit SL100\` (v1.4)**: Combines 4 Superlead eras (\`Era\`: \`'67\`, \`'68\`, \`'70\`, \`'71\`) × 3 channels (\`Normal\`, \`Bright\`, \`Jumped\`); later eras add preamp gain, tighter bass, and upper-mid crunch. \`BrightCap\` adds treble bleed on \`Brt Drive\` at lower gain (no effect on \`Normal\`); inactive \`Nrm/Brt Drive\` can subtly bleed into the active channel.
  448:       - **\`Omega Granophyre\` (v1.4)**: \`Jack\` (\`Low\`/\`High\`), \`Voice\` (lower vs. higher Mid focus), \`NFB\` (\`Open\` smoother/darker vs. \`Closed\` tighter/more aggressive), \`Depth\`, and inverse \`Volume\` vs. \`Master\` balance (low \`Volume\` + higher \`Master\` = big chunky lows; high \`Volume\` + lower \`Master\` = darker midrange grit).
  449:       - **\`Prosecutor\` (v1.4)**: Agoura evolution of the Line 6 Litigator (smooth, touch-sensitive boutique crunch/overdrive, not a metal amp).
  450:       - **\`Matchstick 30\` (v1.3)**: \`Ch 1\` (Bass/Treble), \`Ch 2\` (6-position \`Ch2 Tone\` thin-to-thick envelope), or \`Jumped\`, plus normalized \`High Cut\`.
  451:       - **\`Mandarin Rock 3\` (v1.3)**: \`Normal\` vs. \`Overdrive\` channels, \`OD Master\` (OD channel power saturation), and \`Attenuator\` (trims signal between phase inverter and power tubes).
  452:       - **\`HD2_AmpGSG100\` & Multi-Drive Stacking**: On GSG100, \`FETBoost\` (+7–9 dB), \`Drive\`, \`PAB\` (bypasses Bass/Mid/Treble), and \`ODSwitch\`/\`ODDrive\` cascade in series—avoid stacking hot pedals over all 4 stages and keep \`PAB: false\` when dialing Bass/Mid EQ. When stacking 2+ pre-amp drives, run the upstream pedal as a clean boost (\`Gain <= 0.25\`, \`Level >= 0.75\`) unless wall-of-fuzz/doom is requested, and keep cumulative post-amp/cab/EQ/output dB trims near \`0 dB\` unity.
  453:     - **12-Slot Grid Bridging, Safe Delay Feedback, & Parallel Phase**: Bridge chains exceeding 12 blocks across Path 1 -> Path 2 (\`P35_OutputPath2A\` -> \`C63_InputNone\`), keep delay \`Feedback <= 0.85\` (\`<= 0.48\` on \`Cosmos Echo\`, which self-oscillates around 50%) unless self-oscillation is requested, set \`Mix: 1.0\` on parallel Path B Delay/Reverb loops when Path A is dry, and never leave an empty raw-DI parallel Path B across an electric guitar Amp+Cab. On distorted rigs, place non-poly monophonic harmonizers (\`Twin Harmony\`, \`Simple Pitch\`, \`Dual Pitch\`) **after distortion (between Amp and Cab)** for clean tracking, and route any intentionally requested \`3 Note Generator\` / \`4 OSC Generator\` drone onto a **parallel Path B** branch (\`DryLevel: -60 dB\`).
```

`[lib/server/ai-tools.ts lines 578..798]`
```ts
  578:         : normalizeCloudModelForProvider(
  579:             t.provider,
  580:             t.model,
  581:             allowCustom ? { allowExplicitCustom: true } : undefined
  582:           )
  583:     const key = `${t.provider}::${normM}`
  584:     if (!seenKey.has(key)) {
  585:       seenKey.add(key)
  586:       candidates.push({ ...t, model: normM })
  587:     }
  588:   }
  589: 
  590:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel, primaryNormOpts)) {
  591:     pushCandidate(
  592:       { provider: opts.provider, model: m, apiKey: opts.apiKey },
  593:       Boolean(opts.allowExplicitCustomModel && m === primaryModel)
  594:     )
  595:   }
  596:   for (const sec of opts.secondaryTargets ?? []) {
  597:     if (sec.provider === 'local') {
  598:       pushCandidate({
  599:         provider: 'local',
  600:         model: sec.model,
  601:         apiKey: sec.apiKey || 'local-llm',
  602:         localBaseUrl: sec.localBaseUrl,
  603:       })
  604:     } else {
  605:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
  606:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
  607:       }
  608:     }
  609:   }
  610: 
  611:   const fallbackEvents: CloudFallbackEvent[] = []
  612:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
  613:   let idx = 0
  614:   let lastError: unknown
  615: 
  616:   while (idx < candidates.length) {
  617:     const cand = candidates[idx]
  618:     const attemptOpts: RunChatOptions = {
  619:       ...normalizedBaseOpts,
  620:       provider: cand.provider,
  621:       model: cand.model,
  622:       apiKey: cand.apiKey,
  623:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
  624:     }
  625: 
  626:     let retriedSame = false
  627:     while (true) {
  628:       try {
  629:         const res = await runner(attemptOpts)
  630:         return {
  631:           ...res,
  632:           activeProvider: cand.provider,
  633:           activeModel: cand.model,
  634:           fallbackUsed: fallbackEvents.length > 0,
  635:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
  636:         }
  637:       } catch (err) {
  638:         lastError = err
  639:         const cls = classifyCloudFallbackError(err)
  640:         if (cls.shouldRetrySameModel && !retriedSame) {
  641:           retriedSame = true
  642:           console.log(
  643:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
  644:           )
  645:           if (retryDelay > 0) {
  646:             await new Promise((r) => setTimeout(r, retryDelay))
  647:           }
  648:           opts.onFallbackAttemptReset?.()
  649:           continue
  650:         }
  651: 
  652:         let nextIdx = -1
  653:         if (cls.shouldFallbackModel) {
  654:           if (idx + 1 < candidates.length) nextIdx = idx + 1
  655:         } else if (cls.shouldFallbackProvider) {
  656:           for (let j = idx + 1; j < candidates.length; j++) {
  657:             if (candidates[j].provider !== cand.provider) {
  658:               nextIdx = j
  659:               break
  660:             }
  661:           }
  662:         }
  663: 
  664:         if (nextIdx < 0) {
  665:           throw err
  666:         }
  667: 
  668:         const nextCand = candidates[nextIdx]
  669:         const ev: CloudFallbackEvent = {
  670:           fromProvider: cand.provider,
  671:           fromModel: cand.model,
  672:           toProvider: nextCand.provider,
  673:           toModel: nextCand.model,
  674:           reason: cls.reason,
  675:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
  676:         }
  677:         fallbackEvents.push(ev)
  678:         console.log(
  679:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
  680:         )
  681:         opts.onFallbackAttemptReset?.()
  682:         idx = nextIdx
  683:         break
  684:       }
  685:     }
  686:   }
  687: 
  688:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
  689: }
  690: 
  691: // [hx-parity-polish-v5-7o]
  692: export function buildRunChatEffectiveSystemInstruction(
  693:   opts: Pick<
  694:     RunChatOptions,
  695:     'messages' | 'provider' | 'targetVersion' | 'lockStructure' | 'currentPresetDocument' | 'systemInstruction'
  696:   >
  697: ): {
  698:   isToneLookup: boolean
  699:   systemInstruction: string
  700:   matchedArtistSeedId?: string
  701: } {
  702:   const latestUserTextForMode = getLatestUserMessage(opts.messages)
  703:   const isToneLookup = isToneLookupOnlyRequest(latestUserTextForMode)
  704:   let systemInstruction = opts.systemInstruction
  705: 
  706:   if (isToneLookup && !systemInstruction.includes('[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE')) {
  707:     systemInstruction = `${systemInstruction}${buildToneLookupSystemDirective(
  708:       latestUserTextForMode,
  709:       opts.targetVersion
  710:     )}`
  711:   }
  712: 
  713:   const preSeededCount =
  714:     opts.provider === 'local' && !opts.currentPresetDocument
  715:       ? extractPromptVerifiedCatalogIds(latestUserTextForMode, opts.targetVersion).length
  716:       : 0
  717:   const matchedArtistSeed =
  718:     preSeededCount < 8
  719:       ? matchArtistRigSeed(latestUserTextForMode, opts.targetVersion)
  720:       : null
  721: 
  722:   if (matchedArtistSeed && !systemInstruction.includes('[VERIFIED ICONIC ARTIST RIG SEED')) {
  723:     const seedDirective = buildArtistRigSeedPromptDirective(matchedArtistSeed, {
  724:       isLocal: opts.provider === 'local' && !isToneLookup,
  725:       lockStructure: !isToneLookup && Boolean(opts.lockStructure && opts.currentPresetDocument),
  726:       lockedPresetModels:
  727:         !isToneLookup && opts.lockStructure && opts.currentPresetDocument
  728:           ? extractLockedPresetProcessingModels(opts.currentPresetDocument)
  729:           : undefined,
  730:     })
  731:     systemInstruction = `${systemInstruction}${seedDirective}`
  732:   }
  733: 
  734:   return {
  735:     isToneLookup,
  736:     systemInstruction,
  737:     matchedArtistSeedId: matchedArtistSeed?.artist.id,
  738:   }
  739: }
  740: 
  741: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
  742:   // [hx-bugfix-audit-v5-7u-s2]
  743:   const reqUserText = stripPresetContext(
  744:     [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
  745:   )
  746:   return runWithAcousticAuditContext({ userText: reqUserText, researchText: '' }, async () => {
  747:   // [hx-tone-lookup-qa-v5-7m]
  748:   const resolved = buildRunChatEffectiveSystemInstruction(opts)
  749:   const effectiveOpts: RunChatOptions = {
  750:     ...opts,
  751:     lockStructure: resolved.isToneLookup ? false : opts.lockStructure,
  752:     systemInstruction: resolved.systemInstruction,
  753:   }
  754:   const res = await executeCloudChatWithFallback(effectiveOpts)
  755: 
  756:   // [hx-hardening-v5-7r-s1]
  757:   if (resolved.isToneLookup && !res.hsp && typeof res.message === 'string' && res.message.trim()) {
  758:     const validatedLookup = validateToneLookupResponseModelIds(res.message, opts.targetVersion)
  759:     if (validatedLookup.modified) {
  760:       res.message = validatedLookup.text
  761:     }
  762:     const validatedParams = validateToneLookupResponseParams(res.message, reqUserText, opts.targetVersion)
  763:     if (validatedParams.modified) {
  764:       res.message = validatedParams.text
  765:     }
  766:   }
  767: 
  768:   if (res.hsp?.summary) {
  769:     const latestUserText = stripPresetContext(
  770:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
  771:     )
  772:     // [hx-hardening-v5-7r-s4]
  773:     if (!res.hsp.presetInfo) {
  774:       const docForInfo =
  775:         res.hsp.document ??
  776:         (() => {
  777:           if (typeof res.hsp?.hspString !== 'string') return undefined
  778:           const braceIdx = res.hsp.hspString.indexOf('{')
  779:           if (braceIdx < 0) return undefined
  780:           try {
  781:             return JSON.parse(res.hsp.hspString.slice(braceIdx)) as HspDocument
  782:           } catch {
  783:             return undefined
  784:           }
  785:         })()
  786:       if (docForInfo) {
  787:         res.hsp.presetInfo = buildPresetInfoMetadata(docForInfo, {
  788:           userPrompt: latestUserText,
  789:         })
  790:       }
  791:     }
  792:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
  793:       isFreshGenerate: !opts.currentPresetDocument,
  794:     })
  795:   }
  796:   return res
  797:   })
  798: }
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

### `scripts/verify-helix-e2e.ts` Slices (total 15358 lines)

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

`[scripts/verify-helix-e2e.ts lines 15198..15358]`
```ts
15198:           repDoc?.preset.flow[0]?.b05?.['@enabled']?.value === false &&
15199:           repDoc?.preset.flow[0]?.b08?.slot?.[0]?.params?.ODSwitch?.value === false &&
15200:           Math.abs(Number(repDoc?.preset.flow[1]?.b07?.slot?.[0]?.params?.Level?.value) - -6.5) < 1e-4 &&
15201:           repLint?.grade === 'A' &&
15202:           (repLint?.score ?? 0) >= 95 &&
15203:           !repLint!.findings.some((f) => f.id === 'chain-very-quiet'),
15204:         `V6.0a E2E local diet + critic repair failed: calls=${localFetchCalls} estTok=${turn1EstimatedTokens} critic=${JSON.stringify(turn2CriticPayload)} lint=${JSON.stringify(repLint)}`
15205:       )
15206: 
15207:       let cloudSysText = ''
15208:       let cloudModHasInsertBlocks = false
15209:       globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
15210:         const body = JSON.parse(String(init?.body ?? '{}')) as {
15211:           tools?: Array<Record<string, any>>
15212:           messages?: Array<Record<string, any>>
15213:         }
15214:         cloudSysText = String(body.messages?.[0]?.content ?? '')
15215:         const cloudMod = (body.tools ?? []).find(
15216:           (t) => t.function?.name === 'modify_helix_template'
15217:         )
15218:         cloudModHasInsertBlocks =
15219:           cloudMod?.function?.parameters?.properties?.insertBlocks !== undefined
15220:         return new Response(
15221:           JSON.stringify({
15222:             choices: [
15223:               {
15224:                 finish_reason: 'stop',
15225:                 message: { role: 'assistant', content: 'Cloud OpenAI response OK.' },
15226:               },
15227:             ],
15228:           }),
15229:           { status: 200, headers: { 'Content-Type': 'application/json' } }
15230:         )
15231:       }) as typeof fetch
15232: 
15233:       await aiReExp.runChat({
15234:         provider: 'openai',
15235:         model: 'gpt-5-mini',
15236:         apiKey: 'sk-test-cloud-preservation',
15237:         enableCloudFallback: false,
15238:         targetVersion: '1.4.0',
15239:         lockStructure: true,
15240:         currentPresetDocument: structuredClone(decodedSample.document!),
15241:         webSearchMode: 'off',
15242:         systemInstruction: aiReExp.SYSTEM_PROMPT_FULL,
15243:         messages: [{ role: 'user', content: superNatPrompt }],
15244:       })
15245: 
15246:       assert(
15247:         cloudSysText.includes('## Platform Rules (Helix Stadium Native') &&
15248:           !cloudSysText.includes('[LOCAL PROFILE:') &&
15249:           cloudModHasInsertBlocks === true,
15250:         'V6.0a expected OpenAI cloud provider to preserve SYSTEM_PROMPT_FULL and full tool schema'
15251:       )
15252:     } finally {
15253:       globalThis.fetch = origFetchV60a
15254:     }
15255: 
15256:     console.log(
15257:       `[PASS] Local Prompt Diet, Locked Schema Stripping & 1-Turn Critic Auto-Repair V6.0a: Turn-1 <4.5k tokens, locked model/insert stripping, playbook redaction, & warm-KV Grade-A auto-repair verified`
15258:     )
15259:   }
15260: 
15261:   // [hx-audit-hardening-v6-0b]
15262:   // Verify V6.0b: route.ts validation/outer-try-catch/fallbackTargets hasLoadedModels,
15263:   // storage.ts getTheme() try/catch, & api.ts customModelsByProvider passthrough
15264:   {
15265:     const { getTheme } = await import('../lib/storage')
15266:     const origWindow = (globalThis as Record<string, unknown>).window
15267:     const origLocalStorage = (globalThis as Record<string, unknown>).localStorage
15268:     try {
15269:       ;(globalThis as Record<string, unknown>).window = {}
15270:       ;(globalThis as Record<string, unknown>).localStorage = {
15271:         getItem() {
15272:           throw new Error('SecurityError: storage blocked')
15273:         },
15274:       }
15275:       assert(
15276:         getTheme() === 'dark',
15277:         'V6.0b expected getTheme() to return "dark" safely when localStorage.getItem throws'
15278:       )
15279:     } finally {
15280:       if (origWindow === undefined) delete (globalThis as Record<string, unknown>).window
15281:       else (globalThis as Record<string, unknown>).window = origWindow
15282:       if (origLocalStorage === undefined) delete (globalThis as Record<string, unknown>).localStorage
15283:       else (globalThis as Record<string, unknown>).localStorage = origLocalStorage
15284:     }
15285: 
15286:     const apiDiskV60b = fs.readFileSync(path.join(process.cwd(), 'lib', 'api.ts'), 'utf8')
15287:     const routeDiskV60b = fs.readFileSync(path.join(process.cwd(), 'app', 'api', 'chat', 'route.ts'), 'utf8')
15288: 
15289:     assert(
15290:       apiDiskV60b.includes('customModelsByProvider: aiSettings.customModelsByProvider') &&
15291:         routeDiskV60b.includes('isStructurallyValidPresetSummary') &&
15292:         (routeDiskV60b.match(/if\s*\(\s*live\.hasLoadedModels\s*\)/g) ?? []).length >= 2,
15293:       'V6.0b expected api.ts customModelsByProvider passthrough and route.ts summary validation + 2x hasLoadedModels guards'
15294:     )
15295: 
15296:     // Invoke POST /api/chat directly with malformed currentPresetSummary & non-string aiConfig fields
15297:     // Uses non-loopback localBaseUrl so it deterministically returns HTTP 400 after validation with zero network I/O
15298:     const { POST: chatPostV60b } = await import('../app/api/chat/route')
15299:     const badReq = new Request('http://localhost:3000/api/chat', {
15300:       method: 'POST',
15301:       headers: { 'Content-Type': 'application/json' },
15302:       body: JSON.stringify({
15303:         messages: [{ role: 'user', content: 'Test malformed summary safety' }],
15304:         currentPresetSummary: { name: 'Broken Summary Without Flows' },
15305:         aiConfig: {
15306:           provider: 'local',
15307:           localBaseUrl: 'http://evil.example.com/v1',
15308:           apiKey: 12345,
15309:           model: false,
15310:           tavilyApiKey: 999,
15311:           searxngUrl: 42,
15312:         },
15313:       }),
15314:     })
15315:     const badResp = await chatPostV60b(badReq as unknown as Parameters<typeof chatPostV60b>[0])
15316:     const badJson = (await badResp.json()) as { error?: string }
15317:     assert(
15318:       badResp.status === 400 &&
15319:         typeof badJson.error === 'string' &&
15320:         badJson.error.includes('localhost'),
15321:       `V6.0b expected malformed currentPresetSummary + non-string aiConfig to pass prep safely and return 400 loopback guard; got status=${badResp.status} body=${JSON.stringify(badJson)}`
15322:     )
15323: 
15324:     console.log(
15325:       '[PASS] Crash Hardening V6.0b: route.ts summary validation/outer try-catch/fallbackTargets guard, storage.ts getTheme(), & api.ts customModelsByProvider verified'
15326:     )
15327:   }
15328: 
15329: 
15330: 
15331: 
15332: 
15333: 
15334: 
15335: 
15336: 
15337: 
15338: 
15339: 
15340: 
15341: 
15342: 
15343: 
15344: 
15345: 
15346: 
15347: 
15348: 
15349: 
15350: 
15351: 
15352: 
15353: }
15354: 
15355: main().catch((err) => {
15356:   console.error(err)
15357:   process.exit(1)
15358: })
```

