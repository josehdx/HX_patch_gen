# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.43, mode=sliced)

## Automated Blocks Readiness & Preset Build Confidence

- **Catalog Parameter Verification:** `758/764` verified models (99.2%)
- **Compiler & Safety Guard Suite:** `11/11` active deterministic guards | `52` Stage 6 E2E `[PASS]` milestones | `36` Playbook recipes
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
| `cloud` | `serial_dual_cab` | 1 | 1/1 (100%) | 1/1 | n/a | 0.0 | 17.0s |
| `local` | `dual_path_fx` | 1 | 1/1 (100%) | 1/1 | n/a | 1.0 | 174.5s |
| `local` | `serial_dual_cab` | 17 | 17/17 (100%) | 16/17 | n/a | 1.0 | 182.8s |
| `local` | `split_merge` | 3 | 3/3 (100%) | 3/3 | n/a | 4.3 | 151.5s |

## Git Status, Commits, Version & Redacted Env
```

-- git log -n 8 --oneline --
1d833f1 sync
e31557b sync
7dc480b sync
6eef143 sync
36c79e4 sync
dff9e5a sync
127f64b sync
a49346d sync

-- VERSION.txt --
1.9.43

-- .env.local (VALUES REDACTED) --
GOOGLE_GENERATIVE_AI_API_KEY=<SET>
TAVILY_API_KEY=<SET>
DATABASE_URL=<SET>
```

## Project Tree & File Sizes
```
  app/UpdateBanner.tsx                                           1581 bytes
  app/api/catalog-meta/route.ts                                   690 bytes
  app/api/chat/route.ts                                         26222 bytes
  app/api/convert/route.ts                                       1876 bytes
  app/api/decode/route.ts                                        1362 bytes
  app/api/local-models/route.ts                                  2122 bytes
  app/components/HspImportControl.tsx                            2972 bytes
  app/components/SettingsModal.tsx                              16005 bytes
  app/components/SignalChainCard.tsx                            26387 bytes
  app/globals.css                                               11142 bytes
  app/layout.tsx                                                 1047 bytes
  app/page.tsx                                                  37544 bytes
  lib/api.ts                                                     2954 bytes
  lib/preset-topology.ts                                        17240 bytes
  lib/server/ai-tools.ts                                       531594 bytes
  lib/server/data/03_binary_blocks_filtered.txt                 29008 bytes
  lib/server/data/04_binary_registry_slice.txt                  23776 bytes
  lib/server/data/stadium-catalog.json                        1599815 bytes
  lib/server/data/stadium-param-semantics.json                1207598 bytes
  lib/server/debug-logger.ts                                     8017 bytes
  lib/server/helix-catalog.ts                                  133634 bytes
  lib/server/helix-schema.ts                                    11955 bytes
  lib/server/hsp-decoder.ts                                      3565 bytes
  lib/server/hsp-encoder.ts                                     68947 bytes
  lib/server/tavily.ts                                           6643 bytes
  lib/storage.ts                                                 5877 bytes
  lib/types.ts                                                   1777 bytes
  scripts/bump_version.py                                       15834 bytes
  scripts/dev-with-logs.mjs                                     10222 bytes
  scripts/doctor.mjs                                             8940 bytes
  scripts/ensure-deps.mjs                                        3114 bytes
  scripts/replay-chat-log.ts                                     9842 bytes
  scripts/run-rock-suite.mjs                                    12752 bytes
  scripts/run_lmstudio_qwen.sh                                  14795 bytes
  scripts/sync-stadium-catalog.mjs                              12372 bytes
  scripts/verify-helix-e2e.ts                                  300024 bytes
  docs/000_Like a Stone.hsp                                     62090 bytes
  docs/README.md                                                 3250 bytes
  docs/helix_native_preset_configuration_000_like_a_stone.md    10072 bytes
  docs/jinha_template_for_LM_studio                              7907 bytes
  docs/physics_layer_override_user_prompts.md                    3867 bytes
  docs/preset_effect_couplings_and_recipes.md                   92705 bytes
  docs/test-presets/01_Agoura_Rock_SinglePath.hsp               12548 bytes
  docs/test-presets/02_DualCab_Ambient_Stereo.hsp               13370 bytes
  docs/test-presets/03_Parallel_Split_Rig.hsp                   12893 bytes
```

## Core Route, Storage, Settings, Logger & Suite Runner
### `app/api/chat/route.ts` (26222 bytes)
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
   16:   userMentionsIntroLicense,
   17:   userRequestsSymmetricWhammyBar,
   18:   userRequestsWdwTopology,
   19: } from '@/lib/server/helix-catalog'
   20: import { analyzePresetTopology } from '@/lib/preset-topology'
   21: import {
   22:   summarizeToolOutputForLog,
   23:   writeChatDebugLog,
   24:   type RecordedToolCall,
   25: } from '@/lib/server/debug-logger'
   26: import type { AiProvider, DecodedBlockSummary, WebSearchMode } from '@/lib/types'
   27: 
   28: export const maxDuration = 300
   29: 
   30: const ALLOWED_LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
   31: 
   32: function resolveProvider(raw?: string, hasExplicitLocalUrl?: boolean): AiProvider {
   33:   const norm = (raw ?? '').trim().toLowerCase()
   34:   if (norm === 'anthropic' || norm === 'openai' || norm === 'gemini' || norm === 'local') {
   35:     return norm
   36:   }
   37:   if (hasExplicitLocalUrl) {
   38:     return 'local'
   39:   }
   40:   return 'gemini'
   41: }
   42: 
   43: function normalizeLocalBaseUrl(raw?: string): string {
   44:   const candidate = (raw || 'http://127.0.0.1:11434/v1').trim()
   45:   const parsed = new URL(candidate)
   46:   if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
   47:     throw new Error('Local LLM URL must use http:// or https://')
   48:   }
   49:   if (!ALLOWED_LOOPBACK_HOSTS.has(parsed.hostname)) {
   50:     throw new Error('Local LLM URL must point to localhost, 127.0.0.1, or [::1]')
   51:   }
   52:   let base = parsed.toString().replace(/\/+$/, '')
   53:   if (!base.endsWith('/v1')) base = `${base}/v1`
   54:   return base
   55: }
   56: 
   57: function resolveApiKey(provider: AiProvider, clientKey?: string): string {
   58:   const trimmed = (clientKey ?? '').trim()
   59:   if (provider === 'local') return trimmed || 'local-llm'
   60:   if (trimmed) return trimmed
   61:   if (provider === 'gemini') {
   62:     return (
   63:       process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
   64:       process.env.GEMINI_API_KEY ||
   65:       ''
   66:     ).trim()
   67:   }
   68:   if (provider === 'anthropic') {
   69:     return (process.env.ANTHROPIC_API_KEY || '').trim()
   70:   }
   71:   return (process.env.OPENAI_API_KEY || '').trim()
   72: }
   73: 
   74: function resolveModel(provider: AiProvider, clientModel?: string): string {
   75:   const trimmed = (clientModel ?? '').trim()
   76:   if (provider === 'local') return trimmed || 'qwen3.5'
   77:   const candidate =
   78:     trimmed ||
   79:     (provider === 'gemini'
   80:       ? process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
   81:       : provider === 'anthropic'
   82:         ? process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6'
   83:         : process.env.OPENAI_MODEL || 'gpt-5-mini')
   84:   const normalized = normalizeCloudModelForProvider(provider, candidate)
   85:   if (candidate && normalized !== candidate.replace(/^models\//i, '')) {
   86:     console.log(`[chat] upgraded retired model "${candidate}" -> "${normalized}"`)
   87:   }
   88:   return normalized
   89: }
   90: 
   91: async function resolveLiveLocalTarget(
   92:   baseUrl: string,
   93:   requestedModel: string
   94: ): Promise<{ baseUrl: string; model: string }> {
   95:   const probeModels = async (candidateBase: string): Promise<string[] | null> => {
   96:     try {
   97:       const res = await fetch(`${candidateBase}/models`, {
   98:         method: 'GET',
   99:         signal: AbortSignal.timeout(1500),
  100:       })
  101:       if (!res.ok) return null
  102:       const data = (await res.json()) as { data?: Array<{ id?: string; type?: string }> }
  103:       if (!Array.isArray(data?.data)) return null
  104:       return data.data
  105:         .filter((m) => String(m?.type ?? '').toLowerCase() !== 'embedding')
  106:         .map((m) => String(m?.id ?? '').trim())
  107:         .filter(Boolean)
  108:     } catch {
  109:       return null
  110:     }
  111:   }
  112: 
  113:   let activeBase = baseUrl
  114:   let loaded = await probeModels(activeBase)
  115:   if (loaded === null) {
  116:     const candidates = [
  117:       (process.env.HX_ACTIVE_LOCAL_BASE_URL || '').trim(),
  118:       'http://127.0.0.1:1234/v1',
  119:       'http://127.0.0.1:1235/v1',
  120:       'http://127.0.0.1:11434/v1',
  121:     ].filter((u) => Boolean(u) && u !== activeBase)
  122:     for (const alt of candidates) {
  123:       const altModels = await probeModels(alt)
  124:       if (altModels !== null) {
  125:         activeBase = alt
  126:         loaded = altModels
  127:         break
  128:       }
  129:     }
  130:   }
  131: 
  132:   if (!loaded || loaded.length === 0) {
  133:     return { baseUrl: activeBase, model: requestedModel }
  134:   }
  135:   if (loaded.includes(requestedModel)) {
  136:     return { baseUrl: activeBase, model: requestedModel }
  137:   }
  138: 
  139:   const norm = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, '')
  140:   const reqLow = requestedModel.toLowerCase()
  141:   const reqNorm = norm(requestedModel)
  142:   const matched = loaded.find((id) => {
  143:     const idLow = id.toLowerCase()
  144:     const idNorm = norm(id)
  145:     if (idLow.includes(reqLow) || idNorm.includes(reqNorm)) return true
  146:     if ((reqNorm === 'qwen3.5' || reqNorm === 'qwen35') && /qwen[\s_-]*3\.5/i.test(idLow)) {
  147:       return true
  148:     }
  149:     return false
  150:   })
  151:   if (matched) {
  152:     return { baseUrl: activeBase, model: matched }
  153:   }
  154:   if (loaded.length === 1) {
  155:     return { baseUrl: activeBase, model: loaded[0] }
  156:   }
  157:   return { baseUrl: activeBase, model: requestedModel }
  158: }
  159: 
  160: export async function POST(request: NextRequest) {
  161:   console.log('[chat] request received')
  162: 
  163:   const body = await request.json()
  164:   const {
  165:     messages,
  166:     currentPresetSummary: rawCurrentPresetSummary,
  167:     currentPresetDocument,
  168:     lockStructure,
  169:     targetVersion: rawTargetVersion,
  170:     aiConfig: rawAiConfig,
  171:   } = body
  172:   const aiConfig = {
  173:     provider: rawAiConfig?.provider ?? body.provider,
  174:     model: rawAiConfig?.model ?? body.model,
  175:     apiKey: rawAiConfig?.apiKey ?? body.apiKey,
  176:     tavilyApiKey: rawAiConfig?.tavilyApiKey ?? body.tavilyApiKey,
  177:     localBaseUrl: rawAiConfig?.localBaseUrl ?? body.localBaseUrl,
  178:     webSearchMode: rawAiConfig?.webSearchMode ?? body.webSearchMode,
  179:     searxngUrl: rawAiConfig?.searxngUrl ?? body.searxngUrl,
  180:     enableFallback: rawAiConfig?.enableFallback ?? body.enableFallback,
  181:     allowLocalFallback: rawAiConfig?.allowLocalFallback ?? body.allowLocalFallback,
  182:     fallbackTargets: rawAiConfig?.fallbackTargets ?? body.fallbackTargets,
  183:   }
  184:   const currentPresetSummary =
  185:     rawCurrentPresetSummary ??
  186:     (currentPresetDocument &&
  187:     typeof currentPresetDocument === 'object' &&
  188:     Array.isArray(currentPresetDocument.preset?.flow)
  189:       ? (() => {
  190:           const flows = (currentPresetDocument.preset.flow as Array<Record<string, Record<string, unknown>>>).map(
  191:             (fl, flowIndex) => {
  192:               const entries = Object.entries(fl ?? {})
  193:                 .filter(([, blk]) => blk && typeof blk === 'object')
  194:                 .map(([blockKey, blk]) => {
  195:                   const rawSlots = Array.isArray(blk.slot)
  196:                     ? (blk.slot as Array<Record<string, unknown>>)
  197:                     : []
  198:                   const enObj = blk['@enabled'] as Record<string, unknown> | boolean | undefined
  199:                   const blkEnabled =
  200:                     typeof enObj === 'boolean'
  201:                       ? enObj
  202:                       : enObj && typeof enObj === 'object' && typeof enObj.value === 'boolean'
  203:                         ? enObj.value
  204:                         : true
  205:                   return {
  206:                     flowIndex,
  207:                     blockKey,
  208:                     type: String(blk.type ?? 'fx'),
  209:                     path: Number(blk.path ?? 0),
  210:                     position: Number(blk.position ?? 0),
  211:                     enabled: blkEnabled,
  212:                     slots: rawSlots.map((s) => {
  213:                       const rawParams =
  214:                         s && typeof s.params === 'object' && s.params
  215:                           ? (s.params as Record<string, unknown>)
  216:                           : {}
  217:                       const flatParams: Record<string, number | boolean | string> = {}
  218:                       for (const [pk, pv] of Object.entries(rawParams)) {
  219:                         const v =
  220:                           pv && typeof pv === 'object' && 'value' in (pv as Record<string, unknown>)
  221:                             ? (pv as Record<string, unknown>).value
  222:                             : pv
  223:                         if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
  224:                           flatParams[pk] = v
  225:                         }
  226:                       }
  227:                       return {
  228:                         modelId: String(s?.model ?? ''),
  229:                         enabled: typeof s?.['@enabled'] === 'boolean' ? Boolean(s['@enabled']) : blkEnabled,
  230:                         params: flatParams,
  231:                       }
  232:                     }),
  233:                   }
  234:                 })
  235:                 .sort((a, b) => (a.path !== b.path ? a.path - b.path : a.position - b.position))
  236:               return { flowIndex, blocks: entries }
  237:             }
  238:           )
  239:           return {
  240:             name: String(currentPresetDocument.meta?.name ?? 'Attached Preset'),
  241:             tempo: Number(currentPresetDocument.preset?.params?.tempo ?? 120),
  242:             flows,
  243:             topology: analyzePresetTopology(flows as unknown as Parameters<typeof analyzePresetTopology>[0]),
  244:           }
  245:         })()
  246:       : null)
  247: 
  248:   const availableVersions = getAvailableVersions()
  249:   const defaultVersion = getDefaultVersion()
  250:   const targetVersion =
  251:     typeof rawTargetVersion === 'string' && availableVersions.includes(rawTargetVersion)
  252:       ? rawTargetVersion
  253:       : defaultVersion
  254: 
  255:   if (!Array.isArray(messages) || messages.length === 0) {
  256:     return NextResponse.json({ error: 'Invalid messages' }, { status: 400 })
  257:   }
  258: 
  259:   const cleanMessages: { role: 'user' | 'assistant'; content: string }[] = messages.map(
  260:     (m: { role: 'user' | 'assistant'; content: string }) => ({
  261:       role: m.role,
  262:       content: m.content,
  263:     })
  264:   )
  265: 
  266:   const provider = resolveProvider(
  267:     aiConfig?.provider,
  268:     Boolean((rawAiConfig?.localBaseUrl ?? body.localBaseUrl) && !(rawAiConfig?.apiKey ?? body.apiKey))
  269:   )
  270:   const rawUserPrompt = stripPresetContext(
  271:     [...cleanMessages].reverse().find((m) => m.role === 'user')?.content ?? ''
  272:   )
  273: 
  274:   if (currentPresetSummary && cleanMessages.length > 0) {
  275:     if (!currentPresetSummary.topology && Array.isArray(currentPresetSummary.flows)) {
  276:       currentPresetSummary.topology = analyzePresetTopology(currentPresetSummary.flows)
  277:     }
  278:     const lastIdx = cleanMessages.length - 1
  279:     if (cleanMessages[lastIdx].role === 'user') {
  280:       const resolvedClarification = resolveClarificationFollowUp(
  281:         cleanMessages,
  282:         currentPresetSummary
  283:       )
  284:       const recentUserText = cleanMessages
  285:         .filter((m) => m.role === 'user')
  286:         .slice(-2)
  287:         .map((m) => stripPresetContext(m.content))
  288:         .join('\n')
  289:       const wantsSymmetricWhammy = userRequestsSymmetricWhammyBar(recentUserText)
  290: 
  291:       const lockNote = lockStructure
  292:         ? '\n[lockStructure=true: Use modify_helix_template ONLY (no model field; OMIT slotIndex except 0 or 1 on dual-cab blocks). You may call search_rig_tone AT MOST ONCE (combine rig+tuning+BPM) and get_helix_model_params ONCE for <=4 models (never re-fetch models already inspected). Keep structure, models, input/output, split/join bypass, and stereo pan/balance intact; update processing @enabled states, parameters (including non-structural split/join RouteTo/Frequency/Threshold/A Level/B Level when needed), and name/tempo (pass song BPM). Note: VIC_DelayPolySustain is freeze/sustain, NOT an echo delay (use HD2_DelayCrissCrossStereo for echo). Whammy pitch uses whole-integer relative semitones (0=original pitch, -1=Eb, -2=D, +24=+2oct) with ONE of Heel/Toe anchored at 0 unless symmetric floating bar was explicitly requested. Report song tuning, never silently enable pitch unless asked, note locked-amp headroom limits honestly, and report ONLY saved finalBlocks.]'
  293:         : '\n[lockStructure=false (Unlocked Preset Edit — NOTHING IS LOCKED): Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset\'s amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. HD2_AmpGSG100), SWAP the amp block (e.g. b08) by passing "model": "<exactVerifiedModelId>" inside updates[] (omitting "model" leaves the old model unchanged!). To insert or remove Split (P35_AppDSPSplitY/AB/XOver/Dyn), Merge (P35_AppDSPJoin), or parallel path: 1 (Path B) blocks directly on the active preset without regenerating from scratch, pass insertBlocks (with initial DSP params inline inside insertBlocks[].params—never put Path B Mix: 1.0 onto an existing Path A block in updates[]) and/or removeBlocks in modify_helix_template. Search by short 1-2 word real gear keyword + category (e.g. query: "JCM800", category: "amp"), NOT vendor prefixes ("Agoura_Amp"/"HD2_Amp") or models already in the preset. OMIT slotIndex except 0 or 1 on dual-cab blocks. Keep pre-amp FX *Mono and post-dual-cab/post-stereo FX *Stereo. Whammy pitch uses whole-integer relative semitones with ONE of Heel/Toe at 0 unless symmetric floating bar was explicitly requested. Workflow: (1) search_rig_tone ONCE only for artist/song tones (skip when gear/routing is explicit), (2) batch search_helix_models in ONE turn, (3) get_helix_model_params once for up to 10 models (including replacement amp), (4) modify_helix_template ONCE for 1-6 changed blocks. FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure. Report ONLY saved finalBlocks.]'
  294: 
  295:       const duplicateGroups = findDuplicateCategoryGroups(currentPresetSummary)
  296:       let duplicateNote = ''
  297:       if (duplicateGroups.length > 0) {
  298:         const famSummary = duplicateGroups
  299:           .map(
  300:             (g) =>
  301:               `${g.category}: ${g.blocks
  302:                 .map((b) => `${b.flowIndex}:${b.blockKey} ${b.modelId} (${b.enabled ? 'ON' : 'OFF'})`)
  303:                 .join(', ')}`
  304:           )
  305:           .join(' | ')
  306:         if (resolvedClarification) {
  307:           const chosenDesc = resolvedClarification.selectedBlocks
  308:             .map((b) => `${b.flowIndex}:${b.blockKey} (${b.modelId})`)
  309:             .join(', ')
  310:           const pitchGuidance =
  311:             resolvedClarification.category === 'pitch'
  312:               ? wantsSymmetricWhammy
  313:                 ? ' Set equal opposite integer Heel/Toe offsets (e.g. -12/+12) with Pedal/Position=0.5 (center unison) and Mix: 1.0.'
  314:                 : ' Set Mix: 1.0 and whole-integer relative semitones with ONE of Heel/Toe at 0 (original pitch) and the other at the target shift (e.g. -1 for Eb, -2 for D Std, +24 for +2 oct), parking Pedal/Position on the shifted endpoint.'
  315:               : ''
  316:           const priorCue = resolvedClarification.priorUserRequest
  317:             ? ` ALSO apply all remaining song/name/tempo/amp/FX tweaks from the prior request: "${resolvedClarification.priorUserRequest}".`
  318:             : ''
  319:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Clarification Resolved]: User chose ${chosenDesc}. DO NOT repeat the clarification question—call modify_helix_template IMMEDIATELY enabling ONLY the chosen block(s) and keeping sibling variations untouched.${pitchGuidance}${priorCue}`
  320:         } else {
  321:           duplicateNote = `\n[Duplicate FX Families in Active Preset]: ${famSummary}\n[Duplicate FX Rules]: Follow the user's exact FX selection strictly: if they name a specific variant (e.g., WhamMono) or reply to a clarification prompt (e.g., "Option A", "Option B", "Option 1", "Option 2"), enable/tweak ONLY that chosen sibling, leave sibling variations untouched, AND apply all remaining song/tone/amp/tempo/name adjustments in the same modify_helix_template call. If the user asks to enable/disable/tweak a duplicate family WITHOUT specifying which variation (and without saying "both"/"all"), do NOT call modify_helix_template; immediately ask which specific block they mean.`
  322:         }
  323:       }
  324: 
  325:       const symmetricWhammyNote = wantsSymmetricWhammy
  326:         ? '\n[Symmetric Floating Whammy Bar Requested]: User explicitly requested equally distributed symmetric Heel/Toe pitch offsets centered at original pitch (0 semitones). Set Heel/HeelShift = -N, Toe/ToeShift = +N (whole integers within model bounds), Pedal/Position = 0.5 (50% center unison), and Mix = 1.0.'
  327:         : ''
  328: 
  329:       const wantsWdw = userRequestsWdwTopology(recentUserText)
  330:       const hasExistingWdwSkeleton = Boolean(currentPresetSummary.topology?.isWdwFamily)
  331:       const f0SplitModel =
  332:         currentPresetSummary.flows?.[0]?.blocks?.find((b: DecodedBlockSummary) => b.type === 'split')?.slots?.[0]?.modelId ?? ''
  333:       const f0SplitHint =
  334:         f0SplitModel === 'P35_AppDSPSplitAB'
  335:           ? ' (plus Path 1 [flowIndex:0] Split A/B RouteTo if needed)'
  336:           : ' (leave Path 1 [flowIndex:0] Split Y untouched—it already splits evenly and has no RouteTo param)'
  337:       const wdwConversionNote = !wantsWdw
  338:         ? ''
  339:         : hasExistingWdwSkeleton
  340:           ? `\n[W/D/W Conversion Requested]: Keep Path 1 (flowIndex:0) dry-core blocks (Wah, Drive, Amp, Dual Cab) UNTOUCHED unless explicitly asked to change them—send updates ONLY for Path 2 (flowIndex:1) blocks${f0SplitHint}. On stereo dual delays (e.g. HD2_DelayCrissCrossStereo), set TempoSync1: true, TempoSync2: true, SyncSelect1 (6=1/4, 8=1/8D, 9=1/8, 12=1/16) with PanA: 0 (Left), SyncSelect2 with PanB: 1 (Right), Headroom (dB, e.g. 0), Trails: true, Mix: 1.0, and Level (dB, e.g. -6).`
  341:           : lockStructure
  342:             ? `\n[Locked Topology Boundary]: Active preset uses "${currentPresetSummary.topology?.shortBadge ?? '1-Flow Serial'}" routing without a 2-flow, 3-bus W/D/W split skeleton. Converting it to Wet/Dry/Wet requires adding parallel splits, cross-flow P35_OutputPath2A routing, and extra Host outputs—DO NOT call modify_helix_template; tell the user directly to uncheck Lock Structure and re-send the request.`
  343:             : '\n[Unlocked Topology Rebuild -> W/D/W]: Active preset lacks a 2-flow, 3-bus W/D/W skeleton and lockStructure=false. Call generate_helix_preset with topology: "wdw", carrying over the active preset\'s amp, cab, drives, and tempo to rebuild it into a 2-flow, 3-bus Kill-Dry W/D/W rig.'
  344: 
  345:       const serializedPresetContext =
  346:         provider === 'local'
  347:           ? JSON.stringify(formatCompactPresetContextForLocal(currentPresetSummary))
  348:           : JSON.stringify(currentPresetSummary)
  349:       cleanMessages[lastIdx] = {
  350:         ...cleanMessages[lastIdx],
  351:         content: `${cleanMessages[lastIdx].content}\n\n[Active Helix Stadium Native Preset Context]:\n${serializedPresetContext}${lockNote}${duplicateNote}${symmetricWhammyNote}${wdwConversionNote}`,
  352:       }
  353:     }
  354:   }
  355:   const apiKey = resolveApiKey(provider, aiConfig?.apiKey)
  356:   let model = resolveModel(provider, aiConfig?.model)
  357:   const tavilyApiKey = (
  358:     (aiConfig?.tavilyApiKey ?? '').trim() ||
  359:     (process.env.TAVILY_API_KEY ?? '').trim()
  360:   )
  361:   const webSearchMode: WebSearchMode = aiConfig?.webSearchMode ?? 'auto'
  362:   const searxngUrl = (aiConfig?.searxngUrl ?? 'http://127.0.0.1:8080').trim()
  363: 
  364:   let localBaseUrl: string | undefined
  365:   if (provider === 'local') {
  366:     try {
  367:       localBaseUrl = normalizeLocalBaseUrl(aiConfig?.localBaseUrl)
  368:     } catch (err) {
  369:       return NextResponse.json(
  370:         { error: err instanceof Error ? err.message : 'Invalid local LLM URL' },
  371:         { status: 400 }
  372:       )
  373:     }
  374:     const resolvedLocal = await resolveLiveLocalTarget(localBaseUrl, model)
  375:     localBaseUrl = resolvedLocal.baseUrl
  376:     model = resolvedLocal.model
  377:   }
  378: 
  379:   if (!apiKey && provider !== 'local') {
  380:     return NextResponse.json(
  381:       {
  382:         error: `No API key configured for ${provider}. Open Settings to add your personal API key or set it in .env.local.`,
  383:       },
  384:       { status: 500 }
  385:     )
  386:   }
  387: 
  388:   console.log(
  389:     `[chat] provider=${provider} model=${model} targetVersion=${targetVersion} lockStructure=${Boolean(lockStructure)} activePreset=${Boolean(currentPresetDocument)} msgs=${cleanMessages.length}`
  390:   )
  391: 
  392:   const reqStartMs = Date.now()
  393:   const recordedTools: RecordedToolCall[] = []
  394:   const inputSummaryMeta = currentPresetSummary
  395:     ? {
  396:         name: String(currentPresetSummary.name ?? ''),
  397:         tempo: Number(currentPresetSummary.tempo ?? 120),
  398:         ...(currentPresetSummary.topology?.shortBadge
  399:           ? { topology: String(currentPresetSummary.topology.shortBadge) }
  400:           : {}),
  401:       }
  402:     : null
  403: 
  404:   const secondaryTargets: CloudFallbackTarget[] = []
  405:   if (provider !== 'local' && aiConfig.enableFallback !== false) {
  406:     if (Array.isArray(aiConfig.fallbackTargets)) {
  407:       for (const ft of aiConfig.fallbackTargets as Array<Record<string, unknown>>) {
  408:         if (!ft || typeof ft !== 'object') continue
  409:         const fp = resolveProvider(String(ft.provider ?? ''))
  410:         const fm = resolveModel(fp, typeof ft.model === 'string' ? ft.model : undefined)
  411:         const fk = resolveApiKey(fp, typeof ft.apiKey === 'string' ? ft.apiKey : undefined)
  412:         if (fp === 'local') {
  413:           try {
  414:             const fbBase = normalizeLocalBaseUrl(
  415:               typeof ft.localBaseUrl === 'string' ? ft.localBaseUrl : aiConfig.localBaseUrl
  416:             )
  417:             const live = await resolveLiveLocalTarget(fbBase, fm)
  418:             secondaryTargets.push({
  419:               provider: 'local',
  420:               model: live.model,
  421:               apiKey: 'local-llm',
  422:               localBaseUrl: live.baseUrl,
  423:             })
  424:           } catch {
  425:             // ignore invalid local fallback URL
  426:           }
  427:         } else if (fk) {
  428:           secondaryTargets.push({ provider: fp, model: fm, apiKey: fk })
  429:         }
  430:       }
  431:     }
  432:     for (const altProv of ['gemini', 'openai', 'anthropic'] as const) {
  433:       if (altProv === provider) continue
  434:       const envKey = resolveApiKey(altProv)
  435:       if (envKey) {
  436:         secondaryTargets.push({
  437:           provider: altProv,
  438:           model: resolveModel(altProv),
  439:           apiKey: envKey,
  440:         })
  441:       }
  442:     }
  443:     if (aiConfig.allowLocalFallback === true) {
  444:       try {
  445:         const candLocalBase = normalizeLocalBaseUrl(
  446:           aiConfig.localBaseUrl || 'http://127.0.0.1:1234/v1'
  447:         )
  448:         const probeRes = await fetch(`${candLocalBase}/models`, {
  449:           method: 'GET',
  450:           signal: AbortSignal.timeout(1200),
  451:         }).catch(() => null)
  452:         if (probeRes && probeRes.ok) {
  453:           const live = await resolveLiveLocalTarget(candLocalBase, 'qwen3.5')
  454:           secondaryTargets.push({
  455:             provider: 'local',
  456:             model: live.model,
  457:             apiKey: 'local-llm',
  458:             localBaseUrl: live.baseUrl,
  459:           })
  460:         }
  461:       } catch {
  462:         // ignore offline local fallback
  463:       }
  464:     }
  465:   }
  466: 
  467:   try {
  468:     const result = await runChat({
  469:       messages: cleanMessages,
  470:       provider,
  471:       model,
  472:       apiKey,
  473:       tavilyApiKey,
  474:       localBaseUrl,
  475:       webSearchMode,
  476:       searxngUrl,
  477:       enableCloudFallback: aiConfig.enableFallback !== false,
  478:       secondaryTargets,
  479:       onFallbackAttemptReset: () => {
  480:         recordedTools.length = 0
  481:       },
  482:       systemInstruction: `${SYSTEM_PROMPT_FULL}\n\n## Active Target Version\n- **Helix Stadium Native v${targetVersion}**: Only select and generate models compatible with v${targetVersion}.${userMentionsIntroLicense(rawUserPrompt) ? '\n- **Helix Stadium Native Intro License Active**: Omit all Pitch/Synth, Wah/Filter, and Volume/Pan (HD2_VolPan*) models—those categories are disabled in the free Intro version.' : ''}${selectRelevantPlaybookGuidance(rawUserPrompt, Boolean(currentPresetSummary))}`,
  483:       currentPresetDocument: currentPresetDocument ?? undefined,
  484:       lockStructure: Boolean(lockStructure),
  485:       targetVersion,
  486:       onToolExecuted: ({ name, input, output, durationMs }) => {
  487:         const { ok, summary } = summarizeToolOutputForLog(name, output)
  488:         recordedTools.push({
  489:           seq: recordedTools.length + 1,
  490:           name,
  491:           input,
  492:           durationMs,
  493:           ok,
  494:           outputSummary: summary,
  495:         })
  496:       },
  497:     })
  498: 
  499:     const effectiveProvider = result.activeProvider ?? provider
  500:     const effectiveModel = result.activeModel ?? model
  501: 
  502:     writeChatDebugLog({
  503:       provider: effectiveProvider,
  504:       model: effectiveModel,
  505:       ...(result.fallbackUsed
  506:         ? {
  507:             requestedProvider: provider,
  508:             requestedModel: model,
  509:             fallbackUsed: true,
  510:             fallbackEvents: (result.fallbackEvents ?? []) as unknown as Array<Record<string, unknown>>,
  511:           }
  512:         : {}),
  513:       targetVersion,
  514:       lockStructure: Boolean(lockStructure),
  515:       webSearchMode,
  516:       ...(localBaseUrl ? { localBaseUrl } : {}),
  517:       ...(webSearchMode === 'searxng' ? { searxngUrl } : {}),
  518:       userPrompt: rawUserPrompt,
  519:       messageCount: cleanMessages.length,
  520:       inputPresetSummary: inputSummaryMeta,
  521:       inputPresetDocument: currentPresetDocument ?? null,
  522:       toolCalls: recordedTools,
  523:       outputPreset: result.hsp
  524:         ? {
  525:             filename: result.hsp.filename,
  526:             name: result.hsp.summary.name,
  527:             tempo: result.hsp.summary.tempo,
  528:             ...(result.hsp.summary.topology?.shortBadge
  529:               ? { topology: result.hsp.summary.topology.shortBadge }
  530:               : {}),
  531:             blockCount: result.hsp.summary.flows.reduce((s, f) => s + f.blocks.length, 0),
  532:           }
  533:         : null,
  534:       assistantMessage: result.message,
  535:       sourcesCount: result.sources?.length ?? 0,
  536:       totalDurationMs: Date.now() - reqStartMs,
  537:     })
  538: 
  539:     console.log('[chat] done')
  540:     return NextResponse.json(result)
  541:   } catch (err) {
  542:     console.error('[chat] error:', err)
  543:     const message = err instanceof Error ? err.message : 'Internal server error'
  544:     writeChatDebugLog({
  545:       provider,
  546:       model,
  547:       targetVersion,
  548:       lockStructure: Boolean(lockStructure),
  549:       webSearchMode,
  550:       ...(localBaseUrl ? { localBaseUrl } : {}),
  551:       userPrompt: rawUserPrompt,
  552:       messageCount: cleanMessages.length,
  553:       inputPresetSummary: inputSummaryMeta,
  554:       inputPresetDocument: currentPresetDocument ?? null,
  555:       toolCalls: recordedTools,
  556:       error: message,
  557:       totalDurationMs: Date.now() - reqStartMs,
  558:     })
  559:     return NextResponse.json({ error: message }, { status: 500 })
  560:   }
  561: }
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

### `lib/storage.ts` (5877 bytes)
```ts
    1: import { v4 as uuidv4 } from 'uuid'
    2: import type { AiSettings, ChatMessage, Conversation, HspPresetResult, LibraryPresetItem } from './types'
    3: 
    4: const LIBRARY_KEY = 'hx_stadium_library'
    5: const CONV_KEY = 'hx_stadium_conversations'
    6: const THEME_KEY = 'hx_stadium_theme'
    7: const AI_SETTINGS_KEY = 'hx_stadium_ai_settings'
    8: const MAX_CONVERSATIONS = 50
    9: const MAX_LIBRARY = 30
   10: 
   11: export function migrateDeprecatedModelId(provider: string, model?: string): string {
   12:   const cleaned = (model ?? '').trim().replace(/^models\//i, '')
   13:   if (provider === 'gemini') {
   14:     if (!cleaned || /^gemini-(?:1\.|2\.[05])/i.test(cleaned)) {
   15:       return 'gemini-3.5-flash-lite'
   16:     }
   17:   }
   18:   return cleaned
   19: }
   20: 
   21: export const DEFAULT_AI_SETTINGS: AiSettings = {
   22:   provider: 'gemini',
   23:   model: 'gemini-3.5-flash-lite',
   24:   apiKey: '',
   25:   tavilyApiKey: '',
   26:   localBaseUrl: 'http://127.0.0.1:1234/v1',
   27:   webSearchMode: 'auto',
   28:   searxngUrl: 'http://127.0.0.1:8080',
   29:   targetVersion: '1.3.3.1',
   30: }
   31: 
   32: export function getAiSettings(): AiSettings {
   33:   if (typeof window === 'undefined') return DEFAULT_AI_SETTINGS
   34:   try {
   35:     const raw = localStorage.getItem(AI_SETTINGS_KEY)
   36:     if (!raw) return DEFAULT_AI_SETTINGS
   37:     const parsed = JSON.parse(raw)
   38:     const provider =
   39:       parsed?.provider === 'gemini' ||
   40:       parsed?.provider === 'anthropic' ||
   41:       parsed?.provider === 'openai' ||
   42:       parsed?.provider === 'local'
   43:         ? parsed.provider
   44:         : 'gemini'
   45:     const webSearchMode =
   46:       parsed?.webSearchMode === 'auto' ||
   47:       parsed?.webSearchMode === 'tavily' ||
   48:       parsed?.webSearchMode === 'duckduckgo' ||
   49:       parsed?.webSearchMode === 'searxng' ||
   50:       parsed?.webSearchMode === 'off'
   51:         ? parsed.webSearchMode
   52:         : 'auto'
   53:     return {
   54:       provider,
   55:       model:
   56:         typeof parsed?.model === 'string' && parsed.model.trim()
   57:           ? migrateDeprecatedModelId(provider, parsed.model)
   58:           : DEFAULT_AI_SETTINGS.model,
   59:       apiKey: typeof parsed?.apiKey === 'string' ? parsed.apiKey : '',
   60:       tavilyApiKey: typeof parsed?.tavilyApiKey === 'string' ? parsed.tavilyApiKey : '',
   61:       localBaseUrl:
   62:         typeof parsed?.localBaseUrl === 'string' && parsed.localBaseUrl.trim()
   63:           ? parsed.localBaseUrl.trim()
   64:           : DEFAULT_AI_SETTINGS.localBaseUrl,
   65:       webSearchMode,
   66:       searxngUrl:
   67:         typeof parsed?.searxngUrl === 'string' && parsed.searxngUrl.trim()
   68:           ? parsed.searxngUrl.trim()
   69:           : DEFAULT_AI_SETTINGS.searxngUrl,
   70:       targetVersion:
   71:         typeof parsed?.targetVersion === 'string' && parsed.targetVersion.trim()
   72:           ? parsed.targetVersion.trim()
   73:           : DEFAULT_AI_SETTINGS.targetVersion,
   74:     }
   75:   } catch {
   76:     return DEFAULT_AI_SETTINGS
   77:   }
   78: }
   79: 
   80: export function saveAiSettings(settings: AiSettings): void {
   81:   if (typeof window === 'undefined') return
   82:   localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings))
   83: }
   84: 
   85: export type AppTheme = 'dark' | 'oled' | 'oxblood' | 'tweed'
   86: 
   87: export function getTheme(): AppTheme {
   88:   if (typeof window === 'undefined') return 'dark'
   89:   const val = localStorage.getItem(THEME_KEY)
   90:   if (val === 'oled' || val === 'oxblood' || val === 'tweed' || val === 'dark') return val
   91:   return 'dark'
   92: }
   93: 
   94: export function setTheme(theme: AppTheme): void {
   95:   if (typeof window === 'undefined') return
   96:   localStorage.setItem(THEME_KEY, theme)
   97:   document.documentElement.setAttribute('data-theme', theme)
   98: }
   99: 
  100: export function loadLibrary(): LibraryPresetItem[] {
  101:   if (typeof window === 'undefined') return []
  102:   try {
  103:     const raw = localStorage.getItem(LIBRARY_KEY)
  104:     if (!raw) return []
  105:     const parsed = JSON.parse(raw)
  106:     return Array.isArray(parsed) ? parsed : []
  107:   } catch {
  108:     return []
  109:   }
  110: }
  111: 
  112: export function saveToLibrary(hsp: HspPresetResult): LibraryPresetItem {
  113:   const item: LibraryPresetItem = {
  114:     id: uuidv4(),
  115:     presetName: hsp.summary.name || hsp.filename.replace(/\.hsp$/i, ''),
  116:     filename: hsp.filename,
  117:     timestamp: Date.now(),
  118:     hsp,
  119:   }
  120:   const next = [item, ...loadLibrary()].slice(0, MAX_LIBRARY)
  121:   localStorage.setItem(LIBRARY_KEY, JSON.stringify(next))
  122:   return item
  123: }
  124: 
  125: export function deleteLibraryItem(id: string): void {
  126:   const next = loadLibrary().filter((i) => i.id !== id)
  127:   localStorage.setItem(LIBRARY_KEY, JSON.stringify(next))
  128: }
  129: 
  130: export function clearLibrary(): void {
  131:   localStorage.removeItem(LIBRARY_KEY)
  132: }
  133: 
  134: export function loadConversations(): Conversation[] {
  135:   if (typeof window === 'undefined') return []
  136:   try {
  137:     const raw = localStorage.getItem(CONV_KEY)
  138:     if (!raw) return []
  139:     const parsed = JSON.parse(raw)
  140:     return Array.isArray(parsed) ? parsed : []
  141:   } catch {
  142:     return []
  143:   }
  144: }
  145: 
  146: function saveConversations(convs: Conversation[]): void {
  147:   localStorage.setItem(CONV_KEY, JSON.stringify(convs.slice(0, MAX_CONVERSATIONS)))
  148: }
  149: 
  150: export function upsertConversation(conv: Conversation): void {
  151:   const all = loadConversations()
  152:   const idx = all.findIndex((c) => c.id === conv.id)
  153:   if (idx >= 0) all[idx] = conv
  154:   else all.unshift(conv)
  155:   all.sort((a, b) => b.updatedAt - a.updatedAt)
  156:   saveConversations(all)
  157: }
  158: 
  159: export function deleteConversation(id: string): void {
  160:   saveConversations(loadConversations().filter((c) => c.id !== id))
  161: }
  162: 
  163: export function clearAllConversations(): void {
  164:   localStorage.removeItem(CONV_KEY)
  165: }
  166: 
  167: export function autoTitle(messages: ChatMessage[]): string {
  168:   const first = messages.find((m) => m.role === 'user')?.content ?? 'New preset'
  169:   return first.length > 42 ? first.slice(0, 42).trimEnd() + '…' : first
  170: }
  171: 
  172: export function relativeTime(ts: number): string {
  173:   const diff = Date.now() - ts
  174:   if (diff < 60_000) return 'just now'
  175:   if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  176:   if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
  177:   if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`
  178:   return new Date(ts).toLocaleDateString()
  179: }
```

### `lib/api.ts` (2954 bytes)
```ts
    1: import type { DecodedPresetSummary, HspPresetResult, Message } from './types'
    2: import type { HspDocument } from './server/helix-schema'
    3: import { getAiSettings } from './storage'
    4: 
    5: export interface ChatResponse {
    6:   message: string
    7:   hsp?: HspPresetResult
    8:   sources?: { title: string; url: string }[]
    9: }
   10: 
   11: const BASE = '/api'
   12: 
   13: export async function sendChat(
   14:   messages: Message[],
   15:   signal?: AbortSignal,
   16:   currentPresetSummary?: DecodedPresetSummary | null,
   17:   currentPresetDocument?: HspDocument | null,
   18:   lockStructure?: boolean
   19: ): Promise<ChatResponse> {
   20:   const aiSettings = getAiSettings()
   21:   const res = await fetch(`${BASE}/chat`, {
   22:     method: 'POST',
   23:     signal,
   24:     headers: {
   25:       'Content-Type': 'application/json',
   26:     },
   27:     body: JSON.stringify({
   28:       messages,
   29:       ...(currentPresetSummary ? { currentPresetSummary } : {}),
   30:       ...(currentPresetDocument ? { currentPresetDocument } : {}),
   31:       ...(typeof lockStructure === 'boolean' ? { lockStructure } : {}),
   32:       targetVersion: aiSettings.targetVersion ?? '1.3.3.1',
   33:       aiConfig: {
   34:         provider: aiSettings.provider,
   35:         model: aiSettings.model,
   36:         apiKey: aiSettings.apiKey,
   37:         tavilyApiKey: aiSettings.tavilyApiKey ?? '',
   38:         localBaseUrl: aiSettings.localBaseUrl ?? 'http://127.0.0.1:11434/v1',
   39:         webSearchMode: aiSettings.webSearchMode ?? 'auto',
   40:         searxngUrl: aiSettings.searxngUrl ?? 'http://127.0.0.1:8080',
   41:       },
   42:     }),
   43:   })
   44: 
   45:   if (!res.ok) {
   46:     let message = `Server error ${res.status}`
   47:     try {
   48:       const body = await res.json()
   49:       if (body?.error && typeof body.error === 'string') message = body.error
   50:     } catch {
   51:       /* ignore parse errors */
   52:     }
   53:     throw new Error(message)
   54:   }
   55: 
   56:   const data = await res.json()
   57:   return {
   58:     message: data.message ?? '',
   59:     hsp: data.hsp,
   60:     sources: data.sources,
   61:   }
   62: }
   63: 
   64: export async function decodeHspFile(
   65:   file: File
   66: ): Promise<{
   67:   summary: DecodedPresetSummary
   68:   document: HspDocument
   69:   hspString: string
   70:   filename: string
   71: }> {
   72:   const formData = new FormData()
   73:   formData.append('file', file)
   74:   const res = await fetch(`${BASE}/decode`, {
   75:     method: 'POST',
   76:     body: formData,
   77:   })
   78:   const data = await res.json()
   79:   if (!res.ok) {
   80:     throw new Error(data?.error ?? `Failed to decode .hsp file (${res.status})`)
   81:   }
   82:   const hspString = await file.text()
   83:   return {
   84:     summary: data.summary,
   85:     document: data.document,
   86:     hspString,
   87:     filename: file.name.endsWith('.hsp') ? file.name : `${file.name}.hsp`,
   88:   }
   89: }
   90: 
   91: export function downloadHspFile(filename: string, hspString: string): void {
   92:   const safeName = filename.endsWith('.hsp') ? filename : `${filename}.hsp`
   93:   const blob = new Blob([hspString], { type: 'application/octet-stream' })
   94:   const url = URL.createObjectURL(blob)
   95:   const a = document.createElement('a')
   96:   a.href = url
   97:   a.download = safeName
   98:   document.body.appendChild(a)
   99:   a.click()
  100:   document.body.removeChild(a)
  101:   URL.revokeObjectURL(url)
  102: }
```

### `lib/server/debug-logger.ts` (8017 bytes)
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
   64: function redactSecrets(value: unknown): unknown {
   65:   if (Array.isArray(value)) {
   66:     return value.map(redactSecrets)
   67:   }
   68:   if (value && typeof value === 'object') {
   69:     const out: Record<string, unknown> = {}
   70:     for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
   71:       if (/apikey|secret|token|authorization|password/i.test(k)) {
   72:         out[k] = '[REDACTED]'
   73:       } else {
   74:         out[k] = redactSecrets(v)
   75:       }
   76:     }
   77:     return out
   78:   }
   79:   return value
   80: }
   81: 
   82: export function summarizeToolOutputForLog(
   83:   toolName: string,
   84:   output: Record<string, unknown>
   85: ): { ok: boolean; summary: Record<string, unknown> } {
   86:   const hasError = typeof output.error === 'string' || output.ok === false
   87:   const ok = !hasError
   88: 
   89:   if (toolName === 'generate_helix_preset' || toolName === 'modify_helix_template') {
   90:     const summaryObj = output.summary as DecodedPresetSummary | undefined
   91:     return {
   92:       ok,
   93:       summary: {
   94:         ok: output.ok ?? ok,
   95:         ...(typeof output.filename === 'string' ? { filename: output.filename } : {}),
   96:         ...(typeof output.name === 'string'
   97:           ? { name: output.name }
   98:           : summaryObj?.name
   99:             ? { name: summaryObj.name }
  100:             : {}),
  101:         ...(typeof output.topology === 'string'
  102:           ? { topology: output.topology }
  103:           : summaryObj?.topology?.shortBadge
  104:             ? { topology: summaryObj.topology.shortBadge }
  105:             : {}),
  106:         ...(Array.isArray(output.warnings) ? { warnings: output.warnings } : {}),
  107:         ...(Array.isArray(output.skippedStructuralEdits)
  108:           ? { skippedStructuralEdits: output.skippedStructuralEdits }
  109:           : {}),
  110:         ...(Array.isArray(output.droppedParams) ? { droppedParams: output.droppedParams } : {}),
  111:         ...(Array.isArray(output.errors) ? { errors: output.errors } : {}),
  112:         ...(typeof output.error === 'string' ? { error: output.error } : {}),
  113:         ...(output.clarificationRequired ? { clarificationRequired: true } : {}),
  114:         ...(output.needsClarification ? { needsClarification: true } : {}),
  115:         ...(output.lockedTopologyBlocked ? { lockedTopologyBlocked: true } : {}),
  116:         ...(typeof output.category === 'string' ? { category: output.category } : {}),
  117:         ...(Array.isArray(output.candidates) ? { candidates: output.candidates } : {}),
  118:         ...(typeof output.instruction === 'string' ? { instruction: output.instruction } : {}),
  119:         ...(typeof output.message === 'string' ? { message: output.message } : {}),
  120:         ...(typeof output.reason === 'string' ? { reason: output.reason } : {}),
  121:       },
  122:     }
  123:   }
  124: 
  125:   if (toolName === 'search_helix_models' || toolName === 'list_helix_models') {
  126:     return {
  127:       ok,
  128:       summary: {
  129:         ...(typeof output.query === 'string' ? { query: output.query } : {}),
  130:         ...(typeof output.category === 'string' ? { category: output.category } : {}),
  131:         ...(typeof output.count === 'number' ? { count: output.count } : {}),
  132:         ...(typeof output.error === 'string' ? { error: output.error } : {}),
  133:       },
  134:     }
  135:   }
  136: 
  137:   if (toolName === 'get_helix_model_params') {
  138:     const keys = Object.keys(output)
  139:     return {
  140:       ok,
  141:       summary: {
  142:         requestedCount: keys.length,
  143:         models: keys.slice(0, 12),
  144:       },
  145:     }
  146:   }
  147: 
  148:   if (toolName === 'search_rig_tone') {
  149:     const sources = Array.isArray(output.sources) ? output.sources.length : 0
  150:     const textLen = typeof output.text === 'string' ? output.text.length : 0
  151:     return {
  152:       ok,
  153:       summary: { sourcesCount: sources, textChars: textLen },
  154:     }
  155:   }
  156: 
  157:   return {
  158:     ok,
  159:     summary: redactSecrets(output) as Record<string, unknown>,
  160:   }
  161: }
  162: 
  163: function formatCompactTimestamp(d: Date): string {
  164:   const pad = (n: number) => String(n).padStart(2, '0')
  165:   return (
  166:     `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_` +
  167:     `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  168:   )
  169: }
  170: 
  171: export function writeChatDebugLog(payload: ChatDebugLogPayload): string | null {
  172:   if (!isDebugLoggingEnabled()) return null
  173:   try {
  174:     const now = new Date()
  175:     const ts = formatCompactTimestamp(now)
  176:     const runId = `${ts}_${Math.random().toString(36).slice(2, 8)}`
  177:     const chatDir = path.join(process.cwd(), 'logs', 'chat')
  178:     const runsDir = path.join(chatDir, 'runs')
  179:     fs.mkdirSync(runsDir, { recursive: true })
  180: 
  181:     const record = {
  182:       version: readReleaseVersion(),
  183:       runId,
  184:       timestamp: now.toISOString(),
  185:       ...(redactSecrets(payload) as Record<string, unknown>),
  186:     }
  187: 
  188:     const serialized = JSON.stringify(record, null, 2) + '\n'
  189:     const runFile = path.join(runsDir, `chat_${runId}.json`)
  190:     const latestFile = path.join(chatDir, 'chat_latest.json')
  191:     fs.writeFileSync(runFile, serialized, 'utf8')
  192:     fs.writeFileSync(latestFile, serialized, 'utf8')
  193:     return runFile
  194:   } catch {
  195:     return null
  196:   }
  197: }
  198: 
  199: export interface ReplayDebugLogPayload {
  200:   source: string
  201:   runId: string
  202:   selfTest: boolean
  203:   provider: string
  204:   model: string
  205:   lockStructure: boolean
  206:   targetVersion: string
  207:   userPrompt?: string | null
  208:   presetName?: string | null
  209:   wroteHspPath?: string | null
  210:   wroteHspBytes?: number | null
  211:   mutationCallsReplayed: number
  212:   allPassed: boolean
  213:   finalTopology: string | null
  214:   replayTimeMs: number
  215:   steps: Array<Record<string, unknown>>
  216:   [key: string]: unknown
  217: }
  218: 
  219: export function writeReplayDebugLog(
  220:   payload: ReplayDebugLogPayload,
  221:   opts?: { replayDir?: string }
  222: ): { replayId: string; runFile: string; latestFile: string } | null {
  223:   if (!isDebugLoggingEnabled()) return null
  224:   try {
  225:     const now = new Date()
  226:     const ts = formatCompactTimestamp(now)
  227:     const replayId = `${ts}_${Math.random().toString(36).slice(2, 8)}`
  228:     const replayDir = opts?.replayDir ?? path.join(process.cwd(), 'logs', 'replay')
  229:     const runsDir = path.join(replayDir, 'runs')
  230:     fs.mkdirSync(runsDir, { recursive: true })
  231: 
  232:     const record = {
  233:       version: readReleaseVersion(),
  234:       replayId,
  235:       timestamp: now.toISOString(),
  236:       ...(redactSecrets(payload) as Record<string, unknown>),
  237:     }
  238: 
  239:     const serialized = JSON.stringify(record, null, 2) + '\n'
  240:     const runFile = path.join(runsDir, `replay_${replayId}.json`)
  241:     const latestFile = path.join(replayDir, 'replay_latest.json')
  242:     fs.writeFileSync(runFile, serialized, 'utf8')
  243:     fs.writeFileSync(latestFile, serialized, 'utf8')
  244:     return { replayId, runFile, latestFile }
  245:   } catch {
  246:     return null
  247:   }
  248: }
```

### `app/components/SettingsModal.tsx` (16005 bytes)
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
   84:   useEffect(() => {
   85:     fetch('/api/catalog-meta')
   86:       .then((r) => r.json())
   87:       .then((d) => {
   88:         if (Array.isArray(d?.availableVersions) && d.availableVersions.length > 0) {
   89:           setCatalogMeta({
   90:             availableVersions: d.availableVersions,
   91:             countsByVersion: d.countsByVersion ?? {},
   92:           })
   93:         }
   94:       })
   95:       .catch(() => {})
   96:   }, [])
   97: 
   98:   const handleProviderChange = (next: AiProvider) => {
   99:     setProvider(next)
  100:     setModel(PROVIDER_MODELS[next].models[0])
  101:     setCustomModel('')
  102:     setDetectStatus({ state: 'idle' })
  103:   }
  104: 
  105:   const handleDetectModels = async () => {
  106:     setDetectStatus({ state: 'loading', message: 'Connecting…' })
  107:     try {
  108:       const res = await fetch('/api/local-models', {
  109:         method: 'POST',
  110:         headers: { 'Content-Type': 'application/json' },
  111:         body: JSON.stringify({ baseUrl: localBaseUrl }),
  112:       })
  113:       const data = (await res.json()) as { ok: boolean; models?: string[]; error?: string }
  114:       if (!data.ok || !data.models) {
  115:         setDetectStatus({
  116:           state: 'error',
  117:           message: data.error ?? 'Could not reach local server',
  118:         })
  119:         return
  120:       }
  121:       setDetectedModels(data.models)
  122:       if (data.models.length > 0) {
  123:         setModel(data.models[0])
  124:         setCustomModel('')
  125:       }
  126:       setDetectStatus({
  127:         state: 'ok',
  128:         message: `Connected (${data.models.length} model${data.models.length === 1 ? '' : 's'})`,
  129:       })
  130:     } catch {
  131:       setDetectStatus({ state: 'error', message: 'Failed to detect local models' })
  132:     }
  133:   }
  134: 
  135:   const handleSave = (e: React.FormEvent) => {
  136:     e.preventDefault()
  137:     const resolvedModel = customModel.trim() || model
  138:     const next: AiSettings = {
  139:       provider,
  140:       model: resolvedModel,
  141:       apiKey: apiKey.trim(),
  142:       tavilyApiKey: tavilyApiKey.trim(),
  143:       localBaseUrl: localBaseUrl.trim() || 'http://127.0.0.1:1234/v1',
  144:       webSearchMode,
  145:       searxngUrl: searxngUrl.trim() || 'http://127.0.0.1:8080',
  146:       targetVersion,
  147:     }
  148:     saveAiSettings(next)
  149:     onSaved(next)
  150:     onClose()
  151:   }
  152: 
  153:   const presetModels =
  154:     provider === 'local' && detectedModels.length > 0
  155:       ? detectedModels
  156:       : PROVIDER_MODELS[provider].models
  157: 
  158:   return (
  159:     <div
  160:       className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
  161:       onClick={onClose}
  162:     >
  163:       <form
  164:         onSubmit={handleSave}
  165:         onClick={(e) => e.stopPropagation()}
  166:         className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-surface-1 p-5 shadow-2xl space-y-4"
  167:       >
  168:         <div className="flex items-center justify-between">
  169:           <div>
  170:             <h2 className="text-sm font-semibold text-fg">AI Provider &amp; Settings</h2>
  171:             <p className="text-[11px] text-fg-3 mt-0.5">
  172:               Cloud BYOK or Local LLM (stored in this browser).
  173:             </p>
  174:           </div>
  175:           <button
  176:             type="button"
  177:             onClick={onClose}
  178:             className="rounded-lg px-2 py-1 text-xs text-fg-3 hover:text-fg"
  179:           >
  180:             ✕
  181:           </button>
  182:         </div>
  183: 
  184:         {/* Provider */}
  185:         <div className="space-y-1.5">
  186:           <label className="block text-xs font-medium text-fg-2">AI Provider</label>
  187:           <div className="grid grid-cols-4 gap-1.5">
  188:             {(Object.keys(PROVIDER_MODELS) as AiProvider[]).map((p) => (
  189:               <button
  190:                 key={p}
  191:                 type="button"
  192:                 onClick={() => handleProviderChange(p)}
  193:                 className={`rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
  194:                   provider === p
  195:                     ? 'border-accent bg-accent/15 text-fg'
  196:                     : 'border-white/10 bg-surface-2 text-fg-3 hover:text-fg'
  197:                 }`}
  198:               >
  199:                 {p === 'local' ? 'Local' : PROVIDER_MODELS[p].label.split(' ')[0]}
  200:               </button>
  201:             ))}
  202:           </div>
  203:         </div>
  204: 
  205:         {/* Local Server URL + Detect */}
  206:         {provider === 'local' && (
  207:           <div className="space-y-2 rounded-xl border border-white/10 bg-surface-2/60 p-3">
  208:             <div className="flex items-center justify-between">
  209:               <label className="text-xs font-medium text-fg-2">Local Server URL</label>
  210:               <div className="flex items-center gap-1.5">
  211:                 <button
  212:                   type="button"
  213:                   onClick={() => setLocalBaseUrl('http://127.0.0.1:11434/v1')}
  214:                   className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
  215:                 >
  216:                   Ollama
  217:                 </button>
  218:                 <button
  219:                   type="button"
  220:                   onClick={() => setLocalBaseUrl('http://127.0.0.1:1234/v1')}
  221:                   className="rounded-lg border border-white/10 bg-surface-1 px-2 py-0.5 text-[10px] text-fg-2 hover:text-fg"
  222:                 >
  223:                   LM Studio
  224:                 </button>
  225:               </div>
  226:             </div>
  227:             <div className="flex items-center gap-1.5">
  228:               <input
  229:                 type="text"
  230:                 value={localBaseUrl}
  231:                 onChange={(e) => setLocalBaseUrl(e.target.value)}
  232:                 placeholder="http://127.0.0.1:11434/v1"
  233:                 className="flex-1 rounded-xl border border-white/10 bg-surface-1 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  234:               />
  235:               <button
  236:                 type="button"
  237:                 onClick={handleDetectModels}
  238:                 disabled={detectStatus.state === 'loading'}
  239:                 className="rounded-xl bg-accent px-3 py-2 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
  240:               >
  241:                 {detectStatus.state === 'loading' ? '…' : 'Detect'}
  242:               </button>
  243:             </div>
  244:             {detectStatus.state !== 'idle' && (
  245:               <div
  246:                 className={`text-[11px] ${
  247:                   detectStatus.state === 'ok'
  248:                     ? 'text-emerald-400'
  249:                     : detectStatus.state === 'error'
  250:                       ? 'text-red-400'
  251:                       : 'text-fg-3'
  252:                 }`}
  253:               >
  254:                 {detectStatus.message}
  255:               </div>
  256:             )}
  257:           </div>
  258:         )}
  259: 
  260:         {/* Preset Model */}
  261:         <div className="space-y-1.5">
  262:           <label className="block text-xs font-medium text-fg-2">Model</label>
  263:           <select
  264:             value={presetModels.includes(model) ? model : presetModels[0]}
  265:             onChange={(e) => {
  266:               setModel(e.target.value)
  267:               setCustomModel('')
  268:             }}
  269:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  270:           >
  271:             {presetModels.map((m) => (
  272:               <option key={m} value={m}>
  273:                 {m}
  274:               </option>
  275:             ))}
  276:           </select>
  277:         </div>
  278: 
  279:         {/* Custom Model ID */}
  280:         <div className="space-y-1.5">
  281:           <label className="block text-xs font-medium text-fg-2">
  282:             Custom Model ID <span className="text-fg-4">(optional override)</span>
  283:           </label>
  284:           <input
  285:             type="text"
  286:             value={customModel}
  287:             onChange={(e) => setCustomModel(e.target.value)}
  288:             placeholder={
  289:               provider === 'local'
  290:                 ? 'e.g. qwen3.5, qwen2.5-coder-14b-instruct-mlx, or llama3.1:8b'
  291:                 : 'e.g. gemini-3.5-pro or claude-opus-4-6'
  292:             }
  293:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  294:           />
  295:         </div>
  296: 
  297:         {/* Personal API Key */}
  298:         <div className="space-y-1.5">
  299:           <div className="flex items-center justify-between">
  300:             <label className="block text-xs font-medium text-fg-2">
  301:               {provider === 'local' ? 'API Key (optional for local)' : 'Personal API Key'}
  302:             </label>
  303:             {apiKey && (
  304:               <button
  305:                 type="button"
  306:                 onClick={() => setApiKey('')}
  307:                 className="text-[11px] text-fg-4 hover:text-red-400"
  308:               >
  309:                 Clear
  310:               </button>
  311:             )}
  312:           </div>
  313:           <div className="flex items-center gap-1.5">
  314:             <input
  315:               type={showKey ? 'text' : 'password'}
  316:               value={apiKey}
  317:               onChange={(e) => setApiKey(e.target.value)}
  318:               placeholder={
  319:                 provider === 'local'
  320:                   ? 'Optional (leave blank for Ollama / LM Studio)'
  321:                   : 'Leave blank to use .env.local fallback'
  322:               }
  323:               className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  324:             />
  325:             <button
  326:               type="button"
  327:               onClick={() => setShowKey((v) => !v)}
  328:               className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
  329:             >
  330:               {showKey ? 'Hide' : 'Show'}
  331:             </button>
  332:           </div>
  333:         </div>
  334: 
  335:         {/* Web Search (for Rig Research) */}
  336:         <div className="space-y-2 pt-2 border-t border-white/10">
  337:           <label className="block text-xs font-medium text-fg-2">
  338:             Web Search <span className="text-fg-4">(for Rig Research)</span>
  339:           </label>
  340:           <select
  341:             value={webSearchMode}
  342:             onChange={(e) => setWebSearchMode(e.target.value as WebSearchMode)}
  343:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  344:           >
  345:             {WEB_SEARCH_MODES.map((m) => (
  346:               <option key={m.id} value={m.id}>
  347:                 {m.label}
  348:               </option>
  349:             ))}
  350:           </select>
  351: 
  352:           {(webSearchMode === 'auto' || webSearchMode === 'tavily') && (
  353:             <div className="flex items-center gap-1.5">
  354:               <input
  355:                 type={showTavily ? 'text' : 'password'}
  356:                 value={tavilyApiKey}
  357:                 onChange={(e) => setTavilyApiKey(e.target.value)}
  358:                 placeholder="Tavily API Key (tvly-... optional)"
  359:                 className="flex-1 rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  360:               />
  361:               <button
  362:                 type="button"
  363:                 onClick={() => setShowTavily((v) => !v)}
  364:                 className="rounded-xl border border-white/10 bg-surface-2 px-2.5 py-2 text-[11px] text-fg-3 hover:text-fg"
  365:               >
  366:                 {showTavily ? 'Hide' : 'Show'}
  367:               </button>
  368:             </div>
  369:           )}
  370: 
  371:           {webSearchMode === 'searxng' && (
  372:             <input
  373:               type="text"
  374:               value={searxngUrl}
  375:               onChange={(e) => setSearxngUrl(e.target.value)}
  376:               placeholder="http://127.0.0.1:8080"
  377:               className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg placeholder:text-fg-4 focus:border-accent focus:outline-none"
  378:             />
  379:           )}
  380:         </div>
  381: 
  382:         {/* Helix Stadium Native Version */}
  383:         <div className="space-y-1.5 pt-2 border-t border-white/10">
  384:           <label className="block text-xs font-medium text-fg-2">
  385:             Helix Stadium Native Version
  386:           </label>
  387:           <select
  388:             value={targetVersion}
  389:             onChange={(e) => setTargetVersion(e.target.value)}
  390:             className="w-full rounded-xl border border-white/10 bg-surface-2 px-3 py-2 text-xs text-fg focus:border-accent focus:outline-none"
  391:           >
  392:             {catalogMeta.availableVersions.map((ver) => {
  393:               const count = catalogMeta.countsByVersion[ver]
  394:               return (
  395:                 <option key={ver} value={ver}>
  396:                   v{ver}
  397:                   {typeof count === 'number' ? ` (${count} models)` : ''}
  398:                 </option>
  399:               )
  400:             })}
  401:           </select>
  402:           <p className="text-[10px] text-fg-4">
  403:             Selecting 1.3.3.1 restricts amps and FX to models compatible with v1.3.3.1; selecting 1.4.0 unlocks newer v1.4 models.
  404:           </p>
  405:         </div>
  406: 
  407:         <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
  408:           <button
  409:             type="button"
  410:             onClick={onClose}
  411:             className="rounded-xl border border-white/10 px-3.5 py-2 text-xs text-fg-2 hover:text-fg"
  412:           >
  413:             Cancel
  414:           </button>
  415:           <button
  416:             type="submit"
  417:             className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
  418:           >
  419:             Save
  420:           </button>
  421:         </div>
  422:       </form>
  423:     </div>
  424:   )
  425: }
```

### `scripts/run-rock-suite.mjs` (12752 bytes)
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
   28: const APP_URL = (getArg("--url", process.env.HX_APP_URL || "http://localhost:3000")).replace(/\/$/, "");
   29: const PROVIDER = getArg("--provider", process.env.HX_PROVIDER || "local");
   30: const MODEL = getArg("--model", process.env.HX_MODEL || "");
   31: const LM_URL = getArg("--lm-url", process.env.HX_LM_URL || "http://127.0.0.1:1234/v1");
   32: const WEB_MODE = getArg("--web", process.env.HX_WEB_MODE || "auto");
   33: const TARGET_VERSION = getArg("--version", process.env.HX_TARGET_VERSION || "1.4.0");
   34: const CASES_FILTER = getArg("--cases", process.env.HX_CASES || "");
   35: const TIMEOUT_MS = Number(getArg("--timeout-ms", process.env.HX_TIMEOUT_MS || "600000"));
   36: 
   37: const TEST_CASES = [
   38:   {
   39:     num: 1,
   40:     id: "routing_split_merge",
   41:     title: "Multi-Path Signal Routing (Splits & Merge)",
   42:     prompt:
   43:       "Create a guitar preset involving multiple signal paths with a Split Y and Merge block: run an overdrive and main amp+cab on Path A, a parallel ambient stereo delay and lush reverb on Path B (100% wet), and merge them cleanly back together.",
   44:     expectSplitMerge: true,
   45:     auditOutOfPhase: false,
   46:   },
   47:   {
   48:     num: 2,
   49:     id: "santana_bmw_solo",
   50:     title: "Santana — Black Magic Woman Solo",
   51:     prompt: "Create a tone similar to Black Magic Woman solo by Santana.",
   52:     expectSplitMerge: false,
   53:     auditOutOfPhase: false,
   54:   },
   55:   {
   56:     num: 3,
   57:     id: "peter_green_bmw_solo1",
   58:     title: "Peter Green / Fleetwood Mac — Black Magic Woman 1st Solo (0:59–1:20)",
   59:     prompt:
   60:       "Create a tone similar to Black Magic Woman 1st solo by Peter Green / Fleetwood Mac (0:59 to 1:20).",
   61:     expectSplitMerge: false,
   62:     auditOutOfPhase: true,
   63:   },
   64:   {
   65:     num: 4,
   66:     id: "peter_green_bmw_solo2",
   67:     title: "Peter Green / Fleetwood Mac — Black Magic Woman 2nd Solo (1:22–1:43)",
   68:     prompt:
   69:       "Create a tone similar to Black Magic Woman 2nd solo by Peter Green / Fleetwood Mac (1:22 to 1:43).",
   70:     expectSplitMerge: false,
   71:     auditOutOfPhase: true,
   72:   },
   73:   {
   74:     num: 5,
   75:     id: "steve_vai_ftlog",
   76:     title: "Steve Vai — For the Love of God",
   77:     prompt: "Create a tone similar to For the Love of God by Steve Vai.",
   78:     expectSplitMerge: false,
   79:     auditOutOfPhase: false,
   80:   },
   81:   {
   82:     num: 6,
   83:     id: "clapton_cream_woman_tone",
   84:     title: "Eric Clapton (Cream) — Woman Tone",
   85:     prompt: "Create a tone similar to the Woman Tone that Eric Clapton used on Cream.",
   86:     expectSplitMerge: false,
   87:     auditOutOfPhase: false,
   88:   },
   89:   {
   90:     num: 7,
   91:     id: "malmsteen_far_beyond_the_sun",
   92:     title: "Yngwie Malmsteen — Far Beyond the Sun",
   93:     prompt: "Create a tone similar to Far Beyond the Sun by Malmsteen.",
   94:     expectSplitMerge: false,
   95:     auditOutOfPhase: false,
   96:   },
   97:   {
   98:     num: 8,
   99:     id: "los_lobos_cancion_del_mariachi",
  100:     title: "Los Lobos — Canción del Mariachi",
  101:     prompt: "Create a tone similar to Canción del Mariachi by Los Lobos.",
  102:     expectSplitMerge: false,
  103:     auditOutOfPhase: false,
  104:   },
  105:   {
  106:     num: 9,
  107:     id: "ebow_emulation",
  108:     title: "EBow Effect Emulation",
  109:     prompt: "Create a tone that emulates an EBow effect.",
  110:     expectSplitMerge: false,
  111:     auditOutOfPhase: false,
  112:   },
  113:   {
  114:     num: 10,
  115:     id: "natural_feedback_simulation",
  116:     title: "Natural Feedback Simulation",
  117:     prompt: "Create a tone that simulates natural feedback.",
  118:     expectSplitMerge: false,
  119:     auditOutOfPhase: false,
  120:   },
  121:   {
  122:     num: 11,
  123:     id: "slash_welcome_to_the_jungle",
  124:     title: "Slash — Welcome to the Jungle",
  125:     prompt: "Create a tone similar to Slash tone in Welcome to the Jungle.",
  126:     expectSplitMerge: false,
  127:     auditOutOfPhase: false,
  128:   },
  129: ];
  130: 
  131: function selectCases(filterStr) {
  132:   if (!filterStr.trim()) return TEST_CASES;
  133:   const wanted = new Set(
  134:     filterStr
  135:       .split(",")
  136:       .map((s) => s.trim())
  137:       .filter(Boolean)
  138:   );
  139:   return TEST_CASES.filter(
  140:     (c) => wanted.has(String(c.num)) || wanted.has(c.id)
  141:   );
  142: }
  143: 
  144: function extractHsp(resJson) {
  145:   const cand =
  146:     resJson?.hsp ||
  147:     resJson?.generatedHsp ||
  148:     resJson?.preset ||
  149:     resJson?.outputPreset;
  150:   if (!cand) return { raw: null, doc: null };
  151:   if (typeof cand === "string" && cand.includes("{")) {
  152:     const raw = cand.startsWith("rpshnosj") ? cand : "rpshnosj" + cand.slice(cand.indexOf("{"));
  153:     try {
  154:       return { raw, doc: JSON.parse(raw.slice(raw.indexOf("{"))) };
  155:     } catch {
  156:       return { raw, doc: null };
  157:     }
  158:   }
  159:   if (typeof cand === "object") {
  160:     let raw = null;
  161:     for (const k of ["hspString", "content", "hsp", "raw", "hspContent", "serialized"]) {
  162:       if (typeof cand[k] === "string" && cand[k].includes("{")) {
  163:         raw = cand[k].startsWith("rpshnosj") ? cand[k] : "rpshnosj" + cand[k].slice(cand[k].indexOf("{"));
  164:         break;
  165:       }
  166:     }
  167:     const doc =
  168:       cand.document && typeof cand.document === "object"
  169:         ? cand.document
  170:         : cand.preset && cand.meta
  171:           ? cand
  172:           : raw
  173:             ? (() => {
  174:                 try {
  175:                   return JSON.parse(raw.slice(raw.indexOf("{")));
  176:                 } catch {
  177:                   return null;
  178:                 }
  179:               })()
  180:             : null;
  181:     if (doc && !raw) raw = "rpshnosj" + JSON.stringify(doc, null, 2);
  182:     return { raw, doc };
  183:   }
  184:   return { raw: null, doc: null };
  185: }
  186: 
  187: function inspectPreset(doc, replyText, tc) {
  188:   const flows = doc?.preset?.flow;
  189:   if (!Array.isArray(flows) || flows.length === 0) {
  190:     return { ok: false, reason: "Missing or empty preset.flow[]" };
  191:   }
  192:   const blocks = [];
  193:   let hasSplit = false;
  194:   let hasMerge = false;
  195:   let hasPhaseOrNotch = false;
  196: 
  197:   for (const fl of flows) {
  198:     if (!fl || typeof fl !== "object") continue;
  199:     for (const blk of Object.values(fl)) {
  200:       if (!blk || typeof blk !== "object") continue;
  201:       if (blk.type === "split") hasSplit = true;
  202:       if (blk.type === "merge" || blk.type === "join") hasMerge = true;
  203:       if (blk.type !== "input" && blk.type !== "output") {
  204:         const models = Array.isArray(blk.slot) ? blk.slot.map((s) => s?.model || "").join("+") : "";
  205:         blocks.push(`${blk.type}:${models}`);
  206:         const blob = JSON.stringify(blk).toLowerCase();
  207:         if (
  208:           blob.includes("polarity") ||
  209:           blob.includes("phase") ||
  210:           blob.includes("invert") ||
  211:           blob.includes("parametric") ||
  212:           blob.includes("notch") ||
  213:           blob.includes("10band")
  214:         ) {
  215:           hasPhaseOrNotch = true;
  216:         }
  217:       }
  218:     }
  219:   }
  220: 
  221:   if (blocks.length === 0) {
  222:     return { ok: false, reason: "Preset contains zero processing blocks" };
  223:   }
  224:   if (tc.expectSplitMerge && !(hasSplit && hasMerge)) {
  225:     return {
  226:       ok: false,
  227:       reason: `Expected Split & Merge routing (hasSplit=${hasSplit}, hasMerge=${hasMerge})`,
  228:     };
  229:   }
  230: 
  231:   let oopNote = "";
  232:   if (tc.auditOutOfPhase) {
  233:     const mentionedOop = /out[\s-]of[\s-]phase|flipped magnet|polarity|phase[\s-]cancel|hollow|nasal/i.test(
  234:       replyText || ""
  235:     );
  236:     oopNote = `outOfPhaseMentioned=${mentionedOop}, phaseOrEqBlock=${hasPhaseOrNotch}`;
  237:   }
  238: 
  239:   return {
  240:     ok: true,
  241:     flowCount: flows.length,
  242:     blockCount: blocks.length,
  243:     hasSplit,
  244:     hasMerge,
  245:     oopNote,
  246:     presetName: doc?.meta?.name || "(unnamed)",
  247:   };
  248: }
  249: 
  250: async function resolveModel() {
  251:   if (MODEL) return MODEL;
  252:   if (PROVIDER !== "local") return "gemini-3.5-flash-lite";
  253:   try {
  254:     const r = await fetch(`${LM_URL.replace(/\/$/, "")}/models`);
  255:     const j = await r.json();
  256:     const ids = (j?.data || []).map((m) => m?.id).filter((id) => id && !/embed|nomic/i.test(id));
  257:     if (ids.length > 0) return ids[0];
  258:   } catch {}
  259:   return "qwen3.5";
  260: }
  261: 
  262: async function main() {
  263:   const selected = selectCases(CASES_FILTER);
  264:   if (selected.length === 0) {
  265:     console.error(`[ERROR] No test cases matched --cases "${CASES_FILTER}"`);
  266:     process.exit(1);
  267:   }
  268: 
  269:   const activeModel = await resolveModel();
  270:   console.log("============================================================");
  271:   console.log(`  HX Patch Gen 11-Case Automated Suite (${selected.length}/${TEST_CASES.length} selected)`);
  272:   console.log(`  App: ${APP_URL} | Provider: ${PROVIDER} | Model: ${activeModel} | Web: ${WEB_MODE}`);
  273:   console.log("============================================================");
  274: 
  275:   const results = [];
  276:   let passed = 0;
  277: 
  278:   for (const tc of selected) {
  279:     const t0 = Date.now();
  280:     console.log(`\n[CASE ${tc.num}/${TEST_CASES.length}] ${tc.title}`);
  281:     console.log(`  Prompt: ${tc.prompt}`);
  282: 
  283:     const payload = {
  284:       provider: PROVIDER,
  285:       model: activeModel,
  286:       localBaseUrl: LM_URL,
  287:       targetVersion: TARGET_VERSION,
  288:       lockStructure: false,
  289:       webSearchMode: WEB_MODE,
  290:       aiConfig: {
  291:         provider: PROVIDER,
  292:         model: activeModel,
  293:         apiKey: PROVIDER === "local" ? "local-llm" : "",
  294:         localBaseUrl: LM_URL,
  295:         webSearchMode: WEB_MODE,
  296:       },
  297:       messages: [{ role: "user", content: tc.prompt }],
  298:     };
  299: 
  300:     const controller = new AbortController();
  301:     const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  302: 
  303:     try {
  304:       const resp = await fetch(`${APP_URL}/api/chat`, {
  305:         method: "POST",
  306:         headers: { "Content-Type": "application/json", Accept: "application/json" },
  307:         body: JSON.stringify(payload),
  308:         signal: controller.signal,
  309:       });
  310:       clearTimeout(timer);
  311: 
  312:       const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  313:       if (!resp.ok) {
  314:         const errText = await resp.text();
  315:         console.error(`  [FAIL] Case ${tc.num} HTTP ${resp.status} (${elapsedSec}s): ${errText.slice(0, 300)}`);
  316:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: `HTTP ${resp.status}` });
  317:         continue;
  318:       }
  319: 
  320:       const resJson = await resp.json();
  321:       const replyText = resJson?.message || resJson?.reply || resJson?.assistantMessage || "";
  322:       const { raw, doc } = extractHsp(resJson);
  323:       if (!raw || !doc) {
  324:         console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): No valid .hsp returned in response.`);
  325:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: "No .hsp returned" });
  326:         continue;
  327:       }
  328: 
  329:       const outFile = path.join("/tmp", `rock_suite_case_${tc.num}_${tc.id}.hsp`);
  330:       fs.writeFileSync(outFile, raw, "utf8");
  331: 
  332:       const check = inspectPreset(doc, replyText, tc);
  333:       if (!check.ok) {
  334:         console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): ${check.reason}`);
  335:         results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: check.reason, file: outFile });
  336:         continue;
  337:       }
  338: 
  339:       passed++;
  340:       console.log(
  341:         `  [PASS] Case ${tc.num} (${elapsedSec}s) -> "${check.presetName}" | flows=${check.flowCount} blocks=${check.blockCount} | saved=${outFile}`
  342:       );
  343:       if (check.oopNote) {
  344:         console.log(`  [OUT-OF-PHASE AUDIT] Case ${tc.num}: ${check.oopNote}`);
  345:       }
  346:       results.push({ case: tc.num, id: tc.id, ok: true, elapsedSec, ...check, file: outFile });
  347:     } catch (err) {
  348:       clearTimeout(timer);
  349:       const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  350:       console.error(`  [FAIL] Case ${tc.num} (${elapsedSec}s): ${err?.message || err}`);
  351:       results.push({ case: tc.num, id: tc.id, ok: false, elapsedSec, error: String(err?.message || err) });
  352:     }
  353:   }
  354: 
  355:   const summaryPath = "/tmp/rock_suite_summary.json";
  356:   fs.writeFileSync(summaryPath, JSON.stringify({ total: selected.length, passed, results }, null, 2), "utf8");
  357:   console.log("\n============================================================");
  358:   console.log(`  SUITE SUMMARY: ${passed}/${selected.length} PASSED | Report: ${summaryPath}`);
  359:   console.log("============================================================");
  360:   process.exit(passed === selected.length ? 0 : 1);
  361: }
  362: 
  363: main();
```

### `lib/server/ai-tools.ts` Slices (total 12414 lines)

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

`[lib/server/ai-tools.ts lines 5951..6031]`
```ts
 5951: }
 5952: 
 5953: /**
 5954:  * Official v1.4 manual rule: Adding an Amp pairs a matching Cab block by default unless the user
 5955:  * explicitly disables cab pairing ("no cab", "amp only", "external IR") or already placed a cab/IR.
 5956:  * Also filters Intro-restricted categories when the user states they run Helix Stadium Native Intro.
 5957:  */
 5958: /**
 5959:  * Stage 3A-3D Pre-Encode Enforcement:
 5960:  * - 3A: Promotes stripped `HD2_Preamp*` blocks to full `HD2_Amp*` heads unless preamp-only was requested.
 5961:  * - 3B: Enforces Guitar vs. Bass amp/cab role matching and preserves low-end bass cab LowCut (<= 45 Hz).
 5962:  * - 3C: Replaces unrequested free-running `3 Note Generator` / `4 OSC Generator` drone synths with guitar-tracked synths.
 5963:  * - 3D: Replaces unrequested empty `HX2_ImpulseResponseWithPan` IR blocks with built-in `HD2_CabMicIr_*WithPan` cabs
 5964:  *       (or emits a `.wav` IR reminder warning when an external IR loader was explicitly requested).
 5965:  */
 5966: export function enforceStage3BlockReadinessOnFlows(
 5967:   spec: HighLevelPresetSpec,
 5968:   userIntentText: string,
 5969:   targetVersion: string,
 5970:   warnings: string[]
 5971: ): void {
 5972:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 5973: 
 5974:   const allowPreampOnly = userExplicitlyRequestsPreampBlock(userIntentText)
 5975:   const allowDroneOsc = userExplicitlyRequestsDroneGenerator(userIntentText)
 5976:   const allowIrBlock = userExplicitlyRequestsIrBlock(userIntentText)
 5977:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 5978:   const userExplicitlySetHzCut = /\b(?:low\s*cut|high[-\s]*pass|hpf)\s*(?:at|to|:|=)?\s*\d+\s*hz\b/i.test(
 5979:     userIntentText
 5980:   )
 5981:   const userNamedGuitarCabOnBass = /\b(?:4x12|2x12|1x12\s*(?:us|blue|cali|open|fullerton|grammatico)|greenback|brit\s*v30|uber\s*v30)\b/i.test(
 5982:     userIntentText
 5983:   )
 5984:   const userNamedBassCabOnGuitar = /\b(?:8x10|1x15|6x10|4x10\s*(?:ampeg|garden)|svt|epifani|epicenter|calipower|2x15\s*brute)\b/i.test(
 5985:     userIntentText
 5986:   )
 5987: 
 5988:   for (const fl of spec.flows) {
 5989:     if (!fl || !Array.isArray(fl.blocks)) continue
 5990: 
 5991:     // Pass 1: 3A (Preamp -> Full Amp), 3C (Free-running Drone -> Guitar-tracked Synth), & Guitar WoodyBlue fix
 5992:     for (let i = 0; i < fl.blocks.length; i++) {
 5993:       const blk = fl.blocks[i]
 5994:       if (!blk || typeof blk.modelId !== 'string') continue
 5995: 
 5996:       if (!allowPreampOnly && isStrippedAmpPreampModel(blk.modelId)) {
 5997:         const fullAmpId = resolveFullAmpHeadForPreamp(blk.modelId, targetVersion)
 5998:         if (fullAmpId) {
 5999:           warnings.push(
 6000:             `Promoted stripped preamp "${blk.modelId}" to full amp head "${fullAmpId}" (specify "preamp block only" to omit power-amp modeling).`
 6001:           )
 6002:           blk.modelId = fullAmpId
 6003:           blk.type = 'amp'
 6004:         }
 6005:       }
 6006: 
 6007:       if (
 6008:         instrumentRole === 'guitar' &&
 6009:         /^HD2_(?:Amp|Preamp)WoodyBlue$/i.test(blk.modelId) &&
 6010:         !/\b(?:woody|acoustic\s*360)\b/i.test(userIntentText)
 6011:       ) {
 6012:         if (/\bacoustic\b/i.test(userIntentText)) {
 6013:           warnings.push(
 6014:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with direct "L6SPB_AcousGtrSimStereo" for acoustic guitar.`
 6015:           )
 6016:           blk.modelId = 'L6SPB_AcousGtrSimStereo'
 6017:           blk.type = 'fx'
 6018:           blk.params = { Mode: 1, Body: 0.55, Top: 0.65, Shimmer: 0.35 }
 6019:         } else {
 6020:           warnings.push(
 6021:             `Replaced Acoustic 360 bass amp "${blk.modelId}" with clean guitar amp "Agoura_AmpUSDoubleBlack".`
 6022:           )
 6023:           blk.modelId = 'Agoura_AmpUSDoubleBlack'
 6024:           blk.type = 'amp'
 6025:           blk.params = {}
 6026:         }
 6027:       }
 6028: 
 6029:       if (!allowDroneOsc && isFreeRunningOscillatorModel(blk.modelId)) {
 6030:         const hasDownstreamAmp = fl.blocks
 6031:           .slice(i + 1)
```

`[lib/server/ai-tools.ts lines 6193..6273]`
```ts
 6193:           const matchedGtrCab = resolveMatchingDefaultCabForAmp(primaryFlowAmpId!, targetVersion)
 6194:           warnings.push(
 6195:             `Replaced bass cab "${blk.modelId}" with matching guitar cab "${matchedGtrCab}" for guitar amp "${primaryFlowAmpId}".`
 6196:           )
 6197:           blk.modelId = matchedGtrCab
 6198:         }
 6199:         if (blk.dualCabSlot && isBassCabModel(blk.dualCabSlot.modelId)) {
 6200:           const secondGtrAmpId = flowAmps[1]?.modelId ?? primaryFlowAmpId!
 6201:           blk.dualCabSlot.modelId = resolveMatchingDefaultCabForAmp(secondGtrAmpId, targetVersion)
 6202:         }
 6203:       }
 6204:     }
 6205:   }
 6206: }
 6207: 
 6208: export function ensureMatchingCabForGeneratedFlows(
 6209:   spec: HighLevelPresetSpec,
 6210:   userIntentText: string,
 6211:   targetVersion: string,
 6212:   warnings: string[]
 6213: ): void {
 6214:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6215: 
 6216:   if (userMentionsIntroLicense(userIntentText)) {
 6217:     for (const fl of spec.flows) {
 6218:       if (!fl || !Array.isArray(fl.blocks)) continue
 6219:       const kept: typeof fl.blocks = []
 6220:       for (const blk of fl.blocks) {
 6221:         if (blk && typeof blk.modelId === 'string' && isModelRestrictedInIntroLicense(blk.modelId)) {
 6222:           warnings.push(
 6223:             `Omitted Intro-restricted model "${blk.modelId}" (Pitch/Synth, Wah/Filter, and Volume/Pan are unavailable in Helix Stadium Native Intro).`
 6224:           )
 6225:           continue
 6226:         }
 6227:         kept.push(blk)
 6228:       }
 6229:       fl.blocks = kept
 6230:     }
 6231:   }
 6232: 
 6233:   if (userExplicitlyRequestsNoCab(userIntentText)) return
 6234: 
 6235:   const isCabOrIrBlock = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6236:     if (!b || typeof b.modelId !== 'string') return false
 6237:     if (b.type === 'cab' || b.type === 'ir') return true
 6238:     const m = getModel(b.modelId)
 6239:     if (m && (m.type === 'cab' || m.category === 'cab')) return true
 6240:     return /cabmicir|impulseresponse/i.test(b.modelId)
 6241:   }
 6242: 
 6243:   const isFullAmpHead = (b: HighLevelPresetSpec['flows'][number]['blocks'][number]): boolean => {
 6244:     if (!b || typeof b.modelId !== 'string') return false
 6245:     if (/preamp/i.test(b.modelId)) return false
 6246:     if (b.type === 'amp') return true
 6247:     const m = getModel(b.modelId)
 6248:     if (m && (m.type === 'amp' || m.category === 'amp')) return true
 6249:     return /^(?:Agoura|HD2)_Amp/i.test(b.modelId)
 6250:   }
 6251: 
 6252:   const presetAlreadyHasCab = spec.flows.some(
 6253:     (fl) => fl && Array.isArray(fl.blocks) && fl.blocks.some(isCabOrIrBlock)
 6254:   )
 6255:   if (presetAlreadyHasCab) return
 6256: 
 6257:   for (const fl of spec.flows) {
 6258:     if (!fl || !Array.isArray(fl.blocks) || fl.blocks.length >= 12) continue
 6259:     const ampIndices: number[] = []
 6260:     fl.blocks.forEach((b, idx) => {
 6261:       if (isFullAmpHead(b)) ampIndices.push(idx)
 6262:     })
 6263:     if (ampIndices.length === 0) continue
 6264: 
 6265:     const joinIdx = fl.blocks.findIndex(
 6266:       (b) =>
 6267:         b &&
 6268:         (b.type === 'join' ||
 6269:           normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 6270:     )
 6271:     if (ampIndices.length >= 2 && joinIdx > ampIndices[0]) {
 6272:       const ampA = fl.blocks[ampIndices[0]]
 6273:       const ampB = fl.blocks[ampIndices[1]]
```

`[lib/server/ai-tools.ts lines 6344..6424]`
```ts
 6344: }
 6345: 
 6346: /**
 6347:  * Shared `generate_helix_preset` execution pipeline used by both live chat and offline replay
 6348:  * (`scripts/replay-chat-log.ts`) so replay runs the exact same Join Level/Pan, Delay SyncSelect2,
 6349:  * Whammy, Auto-Cab, and Intro-license guards as live generation.
 6350:  */
 6351: /**
 6352:  * Stage 4B & 4D Tone-Safety Pre-Encode Enforcement:
 6353:  * - 4B: Auto-engages `C63_InputHost` `noiseGate: true` (`threshold: -48 dB`) on modern high-gain rigs and
 6354:  *       stages pre-amp overdrive tighteners (`Gain: 0.15`, `Level >= 0.75`, amp `Drive <= 0.75`) when maxed out.
 6355:  * - 4D: Caps runaway delay `Feedback` (`> 0.88` -> `0.85`) unless self-oscillation is requested, removes or
 6356:  *       populates empty raw-DI parallel branches across electric guitar Amps, and enforces `Mix: 1.0` kill-dry
 6357:  *       on parallel Path B wet loops when Path A is a dry pass-through wire.
 6358:  */
 6359: export function enforceStage4ToneSafetyOnFlows(
 6360:   spec: HighLevelPresetSpec,
 6361:   userIntentText: string,
 6362:   targetVersion: string,
 6363:   warnings: string[]
 6364: ): void {
 6365:   if (!Array.isArray(spec.flows) || spec.flows.length === 0) return
 6366: 
 6367:   const toNormKnob = (raw: unknown): number | undefined => {
 6368:     const n = typeof raw === 'number' ? raw : Number(raw)
 6369:     if (!Number.isFinite(n) || n < 0) return undefined
 6370:     if (n > 10 && n <= 100) return n / 100
 6371:     if (n > 1 && n <= 10) return n / 10
 6372:     return n
 6373:   }
 6374: 
 6375:   const allowDelayOsc = userExplicitlyRequestsDelayOscillation(userIntentText)
 6376:   const userDisabledGate =
 6377:     /\b(?:no\s+(?:noise\s+)?gate|without\s+(?:a\s+)?(?:noise\s+)?gate|(?:noise\s+)?gate\s+(?:off|disabled|false))\b/i.test(
 6378:       userIntentText
 6379:     )
 6380:   const userExplicitPedalGain =
 6381:     /\b(?:scream(?:er)?|808|overdrive|ts[-\s]*[89]|boost|minotaur|horizon|pillars|plumes|sd[-\s]*1)\b[^.\n]{0,45}\b(?:gain|drive)\s*(?:at|to|:|=)\s*(?:0\.[4-9]|1(?:\.0)?\b|[4-9](?:\.\d)?\b|10\b|[4-9]\d%|100%)/i.test(
 6382:       userIntentText
 6383:     )
 6384:   const userExplicitMaxAmpDrive =
 6385:     /\b(?:amp|5150|panama|revv|rectif|diezel|benzin|ubersonic|omega|granophyre|vitriol|placater|slo|lead)\b[^.\n]{0,45}\b(?:gain|drive|pregain)\s*(?:at|to|:|=)\s*(?:0\.9\d*|1(?:\.0)?\b|9(?:\.\d)?\b|10\b|9\d%|100%)/i.test(
 6386:       userIntentText
 6387:     )
 6388:   const instrumentRole = detectPresetInstrumentRole(userIntentText)
 6389:   const wantsRawDi = /\b(?:dry\s+di|raw\s+di|direct\s+di|clean\s+di|unprocessed\s+dry)\b/i.test(
 6390:     userIntentText
 6391:   )
 6392:   const wantsParallelClean =
 6393:     /\b(?:parallel\s+clean|clean\s+(?:and|&|\+|with|in\s+parallel)\s+(?:dirty|high[-\s]*gain|distort|crunch|overdrive)|blend\s+(?:a\s+)?clean)\b/i.test(
 6394:       userIntentText
 6395:     )
 6396:   const wantsPartialParallelMix =
 6397:     /\b(?:path\s*b|parallel)\b[^.\n]{0,40}\bmix\s*(?:at|to|:|=)?\s*(?:[1-8]?\d%|0\.[1-8])/i.test(
 6398:       userIntentText
 6399:     )
 6400: 
 6401:   const wantsEbowGen = userRequestsEbowFeedback(userIntentText)
 6402:   const wantsFbOnGen = userExplicitlyRequestsFeedbackerOn(userIntentText)
 6403:   const wantsPolyOnGen = userExplicitlyRequestsPolySustainOn(userIntentText)
 6404:   const wantsMaxFbGainGen =
 6405:     /\b(?:max(?:imum)?\s+feedback|(?:feedback\s+)?gain\s*(?:at|to|:|=)\s*(?:1\.0\b|10\b|100%)|out\s+of\s+control)\b/i.test(
 6406:       userIntentText
 6407:     )
 6408: 
 6409:   spec.flows.forEach((fl, flowIdx) => {
 6410:     if (!fl || !Array.isArray(fl.blocks)) return
 6411: 
 6412:     // Stage B Playbook Couplings on fresh generation:
 6413:     // - VIC_DelayPolySustain: bypassed (OFF) by default with Trails=true unless explicitly requested ON
 6414:     // - VIC_FeedbackSim: Always ON + DryCtrl=2 for EBow; OFF by default for on-demand feedback unless explicitly requested ON
 6415:     // - HD2_AmpGSG100: ODDrive/ODLevel auto-enables ODSwitch=true
 6416:     for (const blk of fl.blocks) {
 6417:       if (!blk || typeof blk.modelId !== 'string') continue
 6418:       if (blk.modelId === 'VIC_DelayPolySustain') {
 6419:         const pp: Record<string, number | boolean | string> = { ...(blk.params ?? {}) }
 6420:         if (!wantsPolyOnGen) {
 6421:           if (blk.enabled !== false) {
 6422:             warnings.push(
 6423:               'Loaded VIC_DelayPolySustain bypassed (OFF) by default so you can strike a note/chord first and manually engage freeze (deactivating fades out via Trails=true).'
 6424:             )
```

`[lib/server/ai-tools.ts lines 7563..7730]`
```ts
 7563:       }
 7564:     }
 7565:   }
 7566: }
 7567: 
 7568: /**
 7569:  * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 7570:  * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 7571:  * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 7572:  * and W/D/W to the W/D/W compiler).
 7573:  */
 7574: /**
 7575:  * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 7576:  * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 7577:  */
 7578: export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
 7579:   if (Array.isArray(raw)) return raw
 7580:   if (typeof raw !== 'string') return undefined
 7581:   let s = raw.trim()
 7582:   const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
 7583:   if (fence) s = fence[1].trim()
 7584:   const start = s.indexOf('[')
 7585:   if (start < 0) return undefined
 7586: 
 7587:   const out: string[] = []
 7588:   const stack: Array<'[' | '{'> = []
 7589:   let inStr = false
 7590:   let esc = false
 7591: 
 7592:   for (let i = start; i < s.length; i++) {
 7593:     const ch = s[i]
 7594:     if (inStr) {
 7595:       out.push(ch)
 7596:       if (esc) {
 7597:         esc = false
 7598:       } else if (ch === '\\') {
 7599:         esc = true
 7600:       } else if (ch === '"') {
 7601:         inStr = false
 7602:       }
 7603:       continue
 7604:     }
 7605:     if (ch === '"') {
 7606:       inStr = true
 7607:       out.push(ch)
 7608:       continue
 7609:     }
 7610:     if (ch === '[' || ch === '{') {
 7611:       stack.push(ch)
 7612:       out.push(ch)
 7613:       continue
 7614:     }
 7615:     if (ch === ']' || ch === '}') {
 7616:       if (stack.length === 0) continue
 7617:       const top = stack[stack.length - 1]
 7618:       const expected = top === '[' ? ']' : '}'
 7619:       if (ch === expected) {
 7620:         // Heal premature top-level `], {` between flows[0] and flows[1]
 7621:         if (ch === ']' && stack.length === 1) {
 7622:           const rest = s.slice(i + 1).trimStart()
 7623:           if (rest.startsWith(',') && rest.slice(1).trimStart().startsWith('{')) {
 7624:             continue
 7625:           }
 7626:         }
 7627:         stack.pop()
 7628:         out.push(ch)
 7629:         if (stack.length === 0) {
 7630:           try {
 7631:             const parsed = JSON.parse(out.join(''))
 7632:             if (Array.isArray(parsed)) return parsed
 7633:           } catch {
 7634:             return undefined
 7635:           }
 7636:           return undefined
 7637:         }
 7638:       } else {
 7639:         // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
 7640:         continue
 7641:       }
 7642:       continue
 7643:     }
 7644:     out.push(ch)
 7645:   }
 7646: 
 7647:   while (stack.length > 0) {
 7648:     const top = stack.pop()
 7649:     out.push(top === '[' ? ']' : '}')
 7650:   }
 7651:   try {
 7652:     const parsed = JSON.parse(out.join(''))
 7653:     if (Array.isArray(parsed)) return parsed
 7654:   } catch {
 7655:     return undefined
 7656:   }
 7657:   return undefined
 7658: }
 7659: 
 7660: /**
 7661:  * Deterministically compiles 1-into-2 unmerged parallel splits and 2-loop sequential
 7662:  * `Split 1 -> Merge 1 -> Shared Core -> Split 2 -> Merge 2` graphs by block DSP role so
 7663:  * miswired 9B coordinates heal on Turn 1 without burning a retry turn.
 7664:  */
 7665: export function compileDeterministicAdvancedSplits(
 7666:   rawSpec: Record<string, unknown>,
 7667:   userText: string,
 7668:   opts?: { targetVersion?: string; inspectedModelIds?: string[] }
 7669: ): string[] {
 7670:   const warnings: string[] = []
 7671:   if (!rawSpec || typeof rawSpec !== 'object') return warnings
 7672:   if (!Array.isArray(rawSpec.flows)) {
 7673:     const recovered = extractBalancedJsonArray(rawSpec.flows)
 7674:     if (Array.isArray(recovered)) {
 7675:       rawSpec.flows = recovered
 7676:     }
 7677:   }
 7678:   const flows = rawSpec.flows
 7679:   if (!Array.isArray(flows) || flows.length === 0) return warnings
 7680:   const clean = stripPresetContext(userText || '').trim()
 7681:   if (!clean) return warnings
 7682: 
 7683:   const targetVer = opts?.targetVersion ?? '1.3.3.1'
 7684:   const inspectedList = Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []
 7685: 
 7686:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 7687:   const isWdw =
 7688:     topo === 'wdw' ||
 7689:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 7690:   if (isWdw) return warnings
 7691: 
 7692:   const wantsMultiInputs =
 7693:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 7694:       clean
 7695:     )
 7696:   if (wantsMultiInputs) return warnings
 7697: 
 7698:   const wantsSuperSerial =
 7699:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 7700:   if (wantsSuperSerial) return warnings
 7701: 
 7702:   const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
 7703:     if (!b || typeof b !== 'object') return false
 7704:     const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
 7705:     return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
 7706:   }
 7707:   const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
 7708:     if (!b || typeof b !== 'object') return false
 7709:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 7710:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 7711:   }
 7712:   const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
 7713:     if (!b || typeof b !== 'object') return false
 7714:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 7715:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 7716:   }
 7717:   const getBlkCat = (b: Record<string, unknown> | undefined): string => {
 7718:     if (!b || typeof b !== 'object') return ''
 7719:     return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
 7720:   }
 7721:   const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
 7722:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
 7723:   const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
 7724:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))
 7725: 
 7726:   const wantsMultiLoop =
 7727:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 7728:       clean
 7729:     )
 7730:   const wantsMultiLoopOnFlow0 =
```

`[lib/server/ai-tools.ts lines 8170..8250]`
```ts
 8170:       buildLoopJoin(0),
 8171:       ...coreShared,
 8172:       buildLoopSplit(1),
 8173:       ...loop2A,
 8174:       ...loop2B,
 8175:       buildLoopJoin(1),
 8176:     ]
 8177:     warnings.push(
 8178:       'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
 8179:     )
 8180:   }
 8181: 
 8182:   return warnings
 8183: }
 8184: 
 8185: export function validateAdvancedSplitSaveInvariants(
 8186:   rawSpec: Record<string, unknown>,
 8187:   userText: string
 8188: ): string | undefined {
 8189:   if (!rawSpec || typeof rawSpec !== 'object') return undefined
 8190:   const flows = rawSpec.flows
 8191:   if (!Array.isArray(flows) || flows.length === 0) return undefined
 8192:   const clean = stripPresetContext(userText || '').trim()
 8193:   if (!clean) return undefined
 8194: 
 8195:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 8196:   const isWdw =
 8197:     topo === 'wdw' ||
 8198:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 8199:   if (isWdw) return undefined
 8200: 
 8201:   const wantsMultiInputs =
 8202:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 8203:       clean
 8204:     )
 8205:   if (wantsMultiInputs) return undefined
 8206: 
 8207:   const wantsSuperSerial =
 8208:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 8209:   if (wantsSuperSerial) return undefined
 8210: 
 8211:   const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
 8212:     if (!b || typeof b !== 'object') return false
 8213:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 8214:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 8215:   }
 8216:   const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
 8217:     if (!b || typeof b !== 'object') return false
 8218:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 8219:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 8220:   }
 8221:   const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
 8222:     if (!b || typeof b !== 'object') return false
 8223:     if (String(b.type ?? '').toLowerCase() === 'amp') return true
 8224:     return getModel(String(b.modelId ?? ''))?.category === 'amp'
 8225:   }
 8226: 
 8227:   const wantsMultiLoop =
 8228:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 8229:       clean
 8230:     )
 8231:   const wantsMultiLoopOnFlow0 =
 8232:     wantsMultiLoop &&
 8233:     (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
 8234:       /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
 8235:         clean
 8236:       ))
 8237: 
 8238:   const wantsOneIntoTwo =
 8239:     /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
 8240:       clean
 8241:     ) ||
 8242:     (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
 8243:       /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
 8244:     /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
 8245:       clean
 8246:     )
 8247: 
 8248:   // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
 8249:   if (wantsOneIntoTwo && !wantsMultiLoop) {
 8250:     const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
```

`[lib/server/ai-tools.ts lines 8371..8451]`
```ts
 8371:     }
 8372: 
 8373:     for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
 8374:       const [sIdx, jIdx] = closedSpans[loopIdx]
 8375:       const span = blocks.slice(sIdx + 1, jIdx)
 8376:       const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
 8377:       if (span.length === 0 || p1InSpan.length === 0) {
 8378:         return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
 8379:       }
 8380:     }
 8381:   }
 8382: 
 8383:   return undefined
 8384: }
 8385: 
 8386: export function applyGenerateHelixPreset(
 8387:   input: Record<string, unknown>,
 8388:   opts: ModifyHelixTemplateOptions,
 8389:   onHspGenerated?: (hsp: HspResult) => void
 8390: ): Record<string, unknown> {
 8391:   const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
 8392:   if (lockedGenBlock) {
 8393:     return lockedGenBlock
 8394:   }
 8395:   const isLocal = opts.provider === 'local'
 8396:   const targetVersion = opts.targetVersion || getDefaultVersion()
 8397:   const rawSpec = input as unknown as HighLevelPresetSpec
 8398:   const spec = structuredClone(rawSpec)
 8399:   if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
 8400:     const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
 8401:     const parsedFlows =
 8402:       parseLenientJsonArray(rawFlowsVal) ?? extractBalancedJsonArray(rawFlowsVal)
 8403:     if (Array.isArray(parsedFlows)) {
 8404:       spec.flows = parsedFlows as HighLevelPresetSpec['flows']
 8405:     }
 8406:   }
 8407:   if (Array.isArray(spec.flows)) {
 8408:     for (const fl of spec.flows) {
 8409:       if (!fl || typeof fl !== 'object') continue
 8410:       const flRec = fl as unknown as Record<string, unknown>
 8411:       if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
 8412:         if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
 8413:           flRec.outputModelId = flRec.inputModelId
 8414:         }
 8415:         flRec.inputModelId = 'C63_InputNone'
 8416:       }
 8417:     }
 8418:   }
 8419:   const genUserIntentText =
 8420:     opts.messages && opts.messages.length > 0
 8421:       ? opts.messages
 8422:           .filter((m) => m.role === 'user')
 8423:           .slice(-2)
 8424:           .map((m) => stripPresetContext(m.content))
 8425:           .join('\n')
 8426:       : stripPresetContext(opts.latestUserMessage ?? '')
 8427:   const userWantsWdw = userRequestsWdwTopology(genUserIntentText)
 8428:   if (spec.topology === 'wdw' && !userWantsWdw) {
 8429:     spec.topology = 'standard'
 8430:   }
 8431:   if (!spec.topology && userWantsWdw) {
 8432:     spec.topology = 'wdw'
 8433:   }
 8434:   const wantsPath1IntoPath2 =
 8435:     !userWantsWdw &&
 8436:     (/\b(?:path\s*1|flow\s*1)\b[\s\S]{0,60}\b(?:into|to|feeds?)\b[\s\S]{0,40}\b(?:path\s*2|flow\s*2)\b/i.test(
 8437:       genUserIntentText
 8438:     ) ||
 8439:       /\bbridged?\s+(?:onto|into|to)\s+(?:path|flow)\s*2[ab]?\b/i.test(genUserIntentText))
 8440:   if (wantsPath1IntoPath2 && Array.isArray(spec.flows) && spec.flows.length >= 2) {
 8441:     const f0Rec = spec.flows[0] as unknown as Record<string, unknown>
 8442:     const f1Rec = spec.flows[1] as unknown as Record<string, unknown>
 8443:     if (!f0Rec.outputModelId || String(f0Rec.outputModelId) === 'C63_OutputHost') {
 8444:       f0Rec.outputModelId = 'P35_OutputPath2A'
 8445:     }
 8446:     if (String(f1Rec.inputModelId ?? '') === 'C63_InputHost') {
 8447:       f1Rec.inputModelId = 'C63_InputNone'
 8448:     }
 8449:   }
 8450:   if (spec.topology === 'wdw') {
 8451:     const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
```

`[lib/server/ai-tools.ts lines 8791..8871]`
```ts
 8791:         }
 8792:       }
 8793:     }
 8794:   }
 8795: 
 8796:   // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
 8797:   const wantsExplicitJoin =
 8798:     !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
 8799:     (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
 8800:       /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
 8801:   const wantsSharedPostJoinCab =
 8802:     /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
 8803:       genUserIntentText
 8804:     )
 8805: 
 8806:   // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
 8807:   if (
 8808:     Array.isArray(spec.flows) &&
 8809:     spec.flows.length >= 1 &&
 8810:     !userWantsWdw &&
 8811:     !userExplicitlyWantsDualInputs &&
 8812:     (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
 8813:     wantsExplicitJoin
 8814:   ) {
 8815:     const cf0 = spec.flows[0]
 8816:     if (cf0 && Array.isArray(cf0.blocks)) {
 8817:       const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8818:         Boolean(
 8819:           b &&
 8820:             (b.type === 'split' ||
 8821:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 8822:         )
 8823:       const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8824:         Boolean(
 8825:           b &&
 8826:             (b.type === 'join' ||
 8827:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 8828:         )
 8829:       const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8830:         String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
 8831:       const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8832:         Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
 8833:       const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8834:         Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))
 8835: 
 8836:       const splitCount = cf0.blocks.filter(isCSplit).length
 8837:       const joinCount = cf0.blocks.filter(isCJoin).length
 8838:       if (splitCount <= 1 && joinCount <= 1) {
 8839:         let mutatedCanonical = false
 8840:         if (cf0.path1InputModelId) {
 8841:           delete cf0.path1InputModelId
 8842:           delete cf0.path1InputParams
 8843:           mutatedCanonical = true
 8844:         }
 8845:         if (spec.flows.length === 1) {
 8846:           if (cf0.path1OutputModelId) {
 8847:             delete cf0.path1OutputModelId
 8848:             delete cf0.path1OutputParams
 8849:             mutatedCanonical = true
 8850:           }
 8851:           cf0.outputModelId = 'C63_OutputHost'
 8852:           if (spec.topology !== 'parallel_join') {
 8853:             spec.topology = 'parallel_join'
 8854:             mutatedCanonical = true
 8855:           }
 8856:         }
 8857: 
 8858:         // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
 8859:         let csIdx = cf0.blocks.findIndex(isCSplit)
 8860:         if (csIdx < 0) {
 8861:           const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
 8862:           const splitModelId =
 8863:             splitPref.flow0SplitModelId ??
 8864:             (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
 8865:               ? 'P35_AppDSPSplitXOver'
 8866:               : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
 8867:                 ? 'P35_AppDSPSplitAB'
 8868:                 : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
 8869:                   ? 'P35_AppDSPSplitDyn'
 8870:                   : 'P35_AppDSPSplitY')
 8871:           const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
```

`[lib/server/ai-tools.ts lines 9524..9604]`
```ts
 9524:           }
 9525:         }
 9526: 
 9527:         if (changedParallelSpan) {
 9528:           for (const b of f0.blocks) {
 9529:             if (b) delete b.position
 9530:           }
 9531:           whammyPreWarnings.push(
 9532:             'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
 9533:           )
 9534:         }
 9535:       }
 9536:     }
 9537:   }
 9538: 
 9539:   // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
 9540:   if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
 9541:     const f0 = spec.flows[0]
 9542:     const f1 = spec.flows[1]
 9543:     if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
 9544:       const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9545:         Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
 9546:       const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9547:         Boolean(
 9548:           b &&
 9549:             (b.type === 'split' ||
 9550:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 9551:         )
 9552:       const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9553:         Boolean(
 9554:           b &&
 9555:             (b.type === 'join' ||
 9556:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 9557:         )
 9558: 
 9559:       f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9560:       f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9561: 
 9562:       const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
 9563:       const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
 9564:       const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
 9565:         ? rawF0P1Out
 9566:         : rawF0Out.startsWith('P35_OutputPath2')
 9567:           ? rawF0Out
 9568:           : 'P35_OutputPath2A'
 9569:       delete f0.path1InputModelId
 9570:       delete f0.path1InputParams
 9571:       f0.outputModelId = 'C63_OutputHost'
 9572:       f0.path1OutputModelId = resolvedWdwBridge
 9573: 
 9574:       const f0CabIdx = f0.blocks.findIndex(
 9575:         (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
 9576:       )
 9577:       const f0AmpIdx = f0.blocks.findIndex(
 9578:         (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
 9579:       )
 9580:       const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
 9581:       if (f0Pivot >= 0) {
 9582:         const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
 9583:         f0.blocks = f0.blocks.filter((b, idx) => {
 9584:           if (idx <= f0Pivot || !b) return true
 9585:           const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
 9586:           if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
 9587:             hoistedDryWet.push({ ...b })
 9588:             return false
 9589:           }
 9590:           return true
 9591:         })
 9592:         if (hoistedDryWet.length > 0) {
 9593:           f1.blocks.push(...hoistedDryWet)
 9594:         }
 9595:       }
 9596: 
 9597:       let hasUnclosedF0Split = false
 9598:       for (const b of f0.blocks) {
 9599:         if (isWdwSplit(b)) hasUnclosedF0Split = true
 9600:         else if (isWdwJoin(b)) hasUnclosedF0Split = false
 9601:       }
 9602:       if (!hasUnclosedF0Split) {
 9603:         f0.blocks.push({
 9604:           modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
```

`[lib/server/ai-tools.ts lines 10438..10518]`
```ts
10438: 
10439: export function extractUserToneSubject(userPrompt?: string): string {
10440:   if (!userPrompt) return ''
10441:   let s = userPrompt.trim()
10442:   s = s.replace(/\(\s*\d+:\d+\s*(?:to|-|–)\s*\d+:\d+\s*\)/gi, ' ')
10443:   const mSim = s.match(/\b(?:similar\s+to|like|based\s+on|inspired\s+by|emulat(?:e|es|ing)|simulat(?:e|es|ing))\s+(?:the\s+)?(.+)/i)
10444:   if (mSim?.[1]) {
10445:     s = mSim[1]
10446:   } else {
10447:     s = s.replace(/^(?:please\s+)?(?:create|make|build|generate|give\s+me)\s+(?:a\s+|an\s+|the\s+)?(?:guitar\s+)?(?:tone|sound|preset|patch)\s+(?:for|of|in\s+the\s+style\s+of)?\s*/i, '')
10448:   }
10449:   s = s.replace(/[.?!]+$/, '').replace(/\s+/g, ' ').trim()
10450:   return s.slice(0, 120)
10451: }
10452: 
10453: export function anchorRigSearchQueryToUserPrompt(
10454:   rawQuery: string,
10455:   userPrompt?: string
10456: ): { query: string; corrected: boolean; userSubject: string; missingAnchorTokens: string[] } {
10457:   const cleanedRaw = rawQuery.replace(/\s+/g, ' ').trim()
10458:   const userSubject = extractUserToneSubject(userPrompt)
10459:   if (!userSubject) {
10460:     return { query: cleanedRaw, corrected: false, userSubject: '', missingAnchorTokens: [] }
10461:   }
10462: 
10463:   const byMatch = userSubject.match(/\bby\s+([^,(.\n]{2,60})/i)
10464:   const artistFragment = byMatch?.[1]?.trim() ?? ''
10465:   const anchorSource = artistFragment || userSubject
10466:   const anchorTokens = anchorSource
10467:     .split(/[^A-Za-z0-9À-ÖØ-öø-ÿ']+/)
10468:     .map((t) => t.trim())
10469:     .filter((t) => t.length >= 4 && !RIG_QUERY_STOPWORDS.has(t.toLowerCase()))
10470: 
10471:   const normRaw = cleanedRaw.toLowerCase()
10472:   const missingAnchorTokens = anchorTokens.filter((tok) => !normRaw.includes(tok.toLowerCase()))
10473: 
10474:   // Rewrite query if the model dropped the user's explicit artist ("by Malmsteen") or most subject keywords
10475:   const droppedExplicitArtist = Boolean(artistFragment) && missingAnchorTokens.length > 0
10476:   const droppedMajoritySubject =
10477:     anchorTokens.length >= 2 && missingAnchorTokens.length >= Math.ceil(anchorTokens.length * 0.6)
10478: 
10479:   if (droppedExplicitArtist || droppedMajoritySubject) {
10480:     const cleanSubject = userSubject.replace(/\b(?:1st|2nd|3rd)\s+solo\b/gi, 'solo').replace(/\s+/g, ' ').trim()
10481:     return {
10482:       query: `${cleanSubject} guitar rig amp pedals tone`,
10483:       corrected: true,
10484:       userSubject,
10485:       missingAnchorTokens,
10486:     }
10487:   }
10488:   return { query: cleanedRaw, corrected: false, userSubject, missingAnchorTokens: [] }
10489: }
10490: 
10491: function stripHtmlTagsBasic(html: string): string {
10492:   return html
10493:     .replace(/<[^>]+>/g, ' ')
10494:     .replace(/&amp;/g, '&')
10495:     .replace(/&quot;/g, '"')
10496:     .replace(/&#39;|&apos;/g, "'")
10497:     .replace(/&lt;/g, '<')
10498:     .replace(/&gt;/g, '>')
10499:     .replace(/&nbsp;/g, ' ')
10500:     .replace(/\s+/g, ' ')
10501:     .trim()
10502: }
10503: 
10504: async function fetchZeroKeyRigFallback(
10505:   query: string,
10506:   userSubject: string
10507: ): Promise<{ text: string; sources: { title: string; url: string }[] }> {
10508:   const sources: { title: string; url: string }[] = []
10509:   const snippets: string[] = []
10510:   const seenUrls = new Set<string>()
10511:   const headers = {
10512:     'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
10513:     Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
10514:   }
10515: 
10516:   // Fallback 1: DuckDuckGo Lite endpoint
10517:   try {
10518:     const ctrl = new AbortController()
```

`[lib/server/ai-tools.ts lines 11436..11516]`
```ts
11436:           return cloned
11437:         }
11438:         return fn.parametersJsonSchema
11439:       })(),
11440:     },
11441:   }))
11442: 
11443:   const lockStructureRules = opts.currentPresetDocument
11444:     ? opts.lockStructure
11445:       ? `\n\nLOCKED STRUCTURE MODE (lockStructure=true):\n1. Do NOT pass \`model\` in \`modify_helix_template\`. You MAY call \`search_rig_tone\` AT MOST ONCE—combine rig, tuning, and tempo BPM into that single query.\n2. Inspect existing \`flowIndex:blockKey\`, \`modelId\`, and \`enabled\` states from \`[Active Helix Stadium Native Preset Context]\` (double-check \`flowIndex\` \`0\` vs \`1\` and each exact \`blockKey\`!). Call \`get_helix_model_params\` ONCE for AT MOST 4 \`modelId\`s you actually plan to tune—NEVER call \`get_helix_model_params\` again for models already inspected.\n3. ALWAYS set \`"enabled": true\` on any bypassed block required for the requested tone. Keep specialty blocks (Acoustic Sim, \`VIC_DelayPolySustain\` freeze/pad, FeedbackSim, Rotary) OFF unless specifically needed—never mistake \`VIC_DelayPolySustain\` for a standard echo delay (use \`HD2_DelayCrissCrossStereo\` for echo repeats).\n4. Pitch/Whammy Rules: Never silently enable a pitch block unless asked. When enabled, use whole-integer relative semitones (\`0\`=original pitch, \`-1\`=Eb, \`-2\`=D, \`+24\`=+2oct) with ONE of Heel/Toe anchored at \`0\` (only use symmetric \`-N\`/\`+N\` with \`0.5\` center if the user explicitly asks for a floating whammy bar). If \`[Clarification Resolved: ...]\` is present, call \`modify_helix_template\` IMMEDIATELY with both the chosen block AND all Turn-1 song/tempo/amp tweaks.\n5. Report ONLY the actual saved state from \`finalBlocks\`, \`skippedStructuralEdits\`, \`skippedUnrequestedSiblings\`, and \`droppedParams\`. State clearly if the locked amp cannot reach high-gain metal headroom and suggest unchecking Lock Structure.\n6. Call \`modify_helix_template\` ONCE with ONLY the 1–6 blocks changing (OMIT \`slotIndex\` except \`0\` or \`1\` on dual-cab blocks; pass \`tempo\` BPM when adapting to a song; you MAY tune split/join mix params like \`RouteTo\`, \`Frequency\`, \`Threshold\`, \`A Level\`/\`B Level\`; NEVER edit \`input\`/\`output\` or bypass \`split\`/\`join\`).`
11446:       : `\n\nUNLOCKED PRESET EDIT MODE (lockStructure=false — NOTHING IS LOCKED):\n1. Lock Structure is ALREADY UNCHECKED (\`lockStructure=false\`). Even when the user says "tweak" or "adapt", if the target artist/song uses a different amp family than the active preset's amp (e.g. Marshall JCM800 / Plexi / Mesa Rectifier vs. \`HD2_AmpGSG100\`), you MUST swap the amp block (e.g. \`b08\`) to the matching verified amp model.\n2. Follow this 4-step sequence: (a) optionally call \`search_rig_tone\` ONCE (combining rig, tuning, and BPM), (b) batch ALL \`search_helix_models\` calls into ONE turn using real-world gear keywords + \`category\` (e.g. \`{"query":"JCM800","category":"amp"}\`—NEVER search vendor prefixes like \`"Agoura_Amp"\`/\`"HD2_Amp"\` or models already in the preset), (c) call \`get_helix_model_params\` ONCE for up to 10 exact verified \`modelId\`s (including your new replacement amp), and (d) call \`modify_helix_template\` ONCE for ONLY the 1–6 changed blocks (OMIT \`slotIndex\` except \`0\` or \`1\` on dual-cab blocks; NEVER bypass existing EQ/reverb/anchor blocks unless explicitly asked, and keep \`P35_AppDSPJoin\` master \`Level: 0\` when setting \`A Level\`/\`B Level\`).\n3. CRITICAL FOR MODEL SWAPS: Include \`"model": "<exactVerifiedModelId>"\` inside that block's \`updates[]\` entry (e.g. \`{"flowIndex":0,"blockKey":"b08","model":"Agoura_AmpBrit2203MV","params":{...}}\`). Omitting \`"model"\` leaves the old model unchanged!\n4. IN-PLACE SPLIT / MERGE / PATH B EDITS: To add or remove a Split (\`P35_AppDSPSplitY\`, \`P35_AppDSPSplitAB\`, \`P35_AppDSPSplitXOver\`, \`P35_AppDSPSplitDyn\`), Merge (\`P35_AppDSPJoin\`), or parallel \`path: 1\` (Path B) FX block on the active preset without regenerating from scratch, pass \`insertBlocks\` WITH inline \`params\` on each new block (\`[{"flowIndex":0,"afterBlockKey":"b04","model":"P35_AppDSPSplitY"},{"flowIndex":0,"path":1,"position":5,"model":"HD2_DelayCrissCrossStereo","params":{"Mix":1.0,"Level":-4.5}},{"flowIndex":0,"beforeBlockKey":"b07","model":"P35_AppDSPJoin","params":{"B Level":-3}}]\`) and/or \`removeBlocks\` (\`[{"flowIndex":0,"blockKey":"b09"}]\`) inside \`modify_helix_template\`—NEVER leave \`insertBlocks[].params\` empty and put Path B \`Mix: 1.0\` onto an existing Path A serial block in \`updates[]\`.\n5. Keep pre-amp FX \`*Mono\` and post-dual-cab/post-stereo FX \`*Stereo\`. For Whammy pitch blocks, anchor one of Heel/Toe at \`0\` unless the user explicitly requested a symmetric floating whammy bar (\`-N\`/\`+N\` at \`0.5\` center). FORBIDDEN: NEVER claim any block is locked or tell the user to uncheck Lock Structure.`
11447:     : ''
11448: 
11449:   const systemContent =
11450:     opts.provider === 'local'
11451:       ? `${opts.systemInstruction}\n\nIMPORTANT FOR LOCAL EXECUTION:\n1. SKIP \`search_rig_tone\` completely whenever amps, pedals, cabs, or Path 1/2 Split/Merge routing are already specified—ONLY call \`search_rig_tone\` (at most 1 query combining rig + tuning + BPM) for artist, song, or album tone requests.\n2. Batch ALL \`search_helix_models\` calls into ONE turn using short 1–2 word core gear keywords + \`category\` (e.g. \`"Kinky"\`, \`"Minotaur"\`, \`"2203"\`, \`"Matchstick"\`, \`"Brit V30"\`, \`"Match G25"\`, \`"Trinity"\`, \`"CrissCross"\`, \`"DynPlate"\`). Include a \`cab\` (\`HD2_CabMicIr_*WithPan\`) whenever using an \`amp\`. All \`0..1\` knobs use decimals (\`0.65\`, not \`6.5\`). Keep Wah \`enabled: false\` unless active/cocked wah is requested, and set \`noiseGate: true\` ONLY on high-gain rigs (\`false\` on cleans/EBow/feedback). On single cabs ALWAYS keep \`Pan: 0.5\`, \`Delay: 0\`, \`Level: 0\`, \`LowCut: 80\` (guitar) — Haas \`Delay\` is ONLY for Dual Cab \`slotIndex: 1\`; on dual cabs keep \`slotIndex: 0\` Left (\`0.0\`, \`Delay: 0\`) and \`slotIndex: 1\` Right (\`1.0\`, \`Delay: 0.008–0.022\` s).\n3. Call \`get_helix_model_params\` ONCE for up to 10 \`modelIds\` you will actually use, swap, or tune. Every \`Split\` (\`P35_AppDSPSplit*\`) MUST include its downstream Path A (\`path: 0\`) and Path B (\`path: 1\`) blocks (e.g. both parallel amps — NEVER drop the second amp fetched in \`get_helix_model_params\`), \`P35_AppDSPJoin\` (\`type: "join"\`, \`path: 0\`) at the merge point, and post-merge Cab/FX inside the SAME flow—NEVER stop \`flows[0].blocks\` at a Split without its amps/cabs, and omit \`path1InputModelId\` whenever an internal \`Split\` feeds Path B. When a shared stereo Dual Cab is requested after \`P35_AppDSPJoin\`, represent it as a post-join cab block on \`path: 0\` using \`dualCabSlot\` (rather than stranding one single cab on \`path: 0\` and another alone on \`path: 1\`).\n4. In \`generate_helix_preset\`, \`flows\` MUST be a JSON array (NEVER a quoted string) of **1 or 2** flow objects (\`flows[0]\` = Path 1, \`flows[1]\` = Path 2; NEVER 3 or 4 flows). Keep all Path 1 pre-split FX, \`Split\`, \`path: 0\` (Path A) blocks, \`path: 1\` (Path B) blocks, \`P35_AppDSPJoin\` (\`Merge\`), and post-merge Cab/FX together inside \`flows[0].blocks\`; set \`outputModelId: "P35_OutputPath2A"\` on \`flows[0]\` and \`inputModelId: "C63_InputNone"\` on \`flows[1]\` when bridging Path 1 into Path 2, and NEVER place \`P35_Output*\` or \`C63_Output*\` inside \`blocks[]\`. Valid block \`type\` values are \`"amp"\`, \`"cab"\`, \`"fx"\`, \`"split"\`, \`"join"\`.\n5. CRITICAL: Emit EMPTY content (ZERO planning prose or bullet plans) on every tool-calling turn—only write your concise summary AFTER preset generation succeeds.${lockStructureRules}`
11452:       : `${opts.systemInstruction}${lockStructureRules}`
11453: 
11454:   const conversation: Array<Record<string, unknown>> = [
11455:     { role: 'system', content: systemContent },
11456:     ...opts.messages.map((m) => ({ role: m.role, content: m.content })),
11457:   ]
11458: 
11459:   const collectedSources: { title: string; url: string }[] = []
11460:   let generatedHsp: HspResult | undefined
11461:   let activePresetDoc: HspDocument | undefined = opts.currentPresetDocument
11462:   const latestUserMessage = getLatestUserMessage(opts.messages)
11463:   let finalText = ''
11464: 
11465:   const endpoint =
11466:     opts.provider === 'local' && opts.localBaseUrl
11467:       ? `${opts.localBaseUrl.replace(/\/+$/, '')}/chat/completions`
11468:       : 'https://api.openai.com/v1/chat/completions'
11469: 
11470:   const maxTurns = opts.provider === 'local' ? 16 : 12
11471:   let localWebSearchCalls = 0
11472:   let localDiscoveryTurns = 0
11473:   let localDiscoveryCalls = 0
11474:   const seenLocalDiscoveryKeys = new Set<string>()
11475:   let localParamTurns = 0
11476:   const seenLocalParamModelIds = new Set<string>()
11477:   let localModifySaves = 0
11478:   let lastLocalSaveSignature = ''
11479:   let stopLocalToolLoop = false
11480:   let clarificationRequested = false
11481:   let pendingClarification: Record<string, unknown> | undefined
11482:   let endedOnEmptyAssistantTurn = false
11483:   let localTruncationRetried = false
11484:   let localIncompletePresetRetried = false
11485:   const localLoopStartMs = Date.now()
11486:   const localMaxWallMs = Math.max(60_000, Number(process.env.HX_LOCAL_MAX_WALL_MS || 480_000))
11487: 
11488:   for (let turn = 0; turn < maxTurns; turn++) {
11489:     if (opts.provider === 'local' && turn > 0 && Date.now() - localLoopStartMs > localMaxWallMs) {
11490:       console.warn(`[chat] local wall-clock budget exceeded (${Math.round((Date.now() - localLoopStartMs) / 1000)}s > ${Math.round(localMaxWallMs / 1000)}s); stopping loop`)
11491:       break
11492:     }
11493:     const wasClarificationTurn = clarificationRequested
11494:     const res = await fetch(endpoint, {
11495:       method: 'POST',
11496:       headers: {
11497:         'Content-Type': 'application/json',
11498:         Authorization: `Bearer ${opts.apiKey}`,
11499:       },
11500:       body: JSON.stringify({
11501:         model: opts.model,
11502:         ...(clarificationRequested
11503:           ? opts.provider === 'local'
11504:             ? { tools, stop: ['<tool_call>'] }
11505:             : { tools, tool_choice: 'none' }
11506:           : { tools }),
11507:         ...(opts.provider === 'local'
11508:           ? {
11509:               temperature: 0.3,
11510:               max_tokens: /qwen[\s_-]*3|qwq|deepseek-r1/i.test(opts.model)
11511:                 ? 4096
11512:                 : opts.lockStructure && activePresetDoc
11513:                   ? 1024
11514:                   : 2048,
11515:             }
11516:           : {}),
```

`[lib/server/ai-tools.ts lines 12114..12414]`
```ts
12114:     } else {
12115:       finalText =
12116:         'Unable to complete preset generation within the turn limit. Try a more specific prompt or check the selected model.'
12117:     }
12118:   }
12119: 
12120:   return {
12121:     message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
12122:     ...(generatedHsp ? { hsp: generatedHsp } : {}),
12123:     ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
12124:   }
12125: }
12126: 
12127: const RETIRED_GEMINI_MODEL_RE = /^(?:models\/)?gemini-(?:1\.|2\.[05])/i
12128: 
12129: export function normalizeCloudModelForProvider(provider: AiProvider, rawModel?: string): string {
12130:   const cleaned = (rawModel ?? '').trim().replace(/^models\//i, '')
12131:   if (provider === 'gemini') {
12132:     if (!cleaned || RETIRED_GEMINI_MODEL_RE.test(cleaned)) {
12133:       return 'gemini-3.5-flash-lite'
12134:     }
12135:     return cleaned
12136:   }
12137:   if (provider === 'anthropic') {
12138:     return cleaned || 'claude-sonnet-4-6'
12139:   }
12140:   if (provider === 'openai') {
12141:     return cleaned || 'gpt-5-mini'
12142:   }
12143:   return cleaned || 'qwen3.5'
12144: }
12145: 
12146: export function getCloudModelFallbackChain(provider: AiProvider, primaryModel: string): string[] {
12147:   const normPrimary = normalizeCloudModelForProvider(provider, primaryModel)
12148:   const defaults: Record<AiProvider, string[]> = {
12149:     gemini: ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'],
12150:     openai: ['gpt-5-mini', 'gpt-4.1-mini', 'gpt-4.1'],
12151:     anthropic: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
12152:     local: [],
12153:   }
12154:   const seen = new Set<string>()
12155:   const out: string[] = []
12156:   for (const cand of [normPrimary, ...defaults[provider]]) {
12157:     const m = normalizeCloudModelForProvider(provider, cand)
12158:     if (m && !seen.has(m)) {
12159:       seen.add(m)
12160:       out.push(m)
12161:     }
12162:   }
12163:   return out
12164: }
12165: 
12166: export interface CloudErrorClassification {
12167:   shouldRetrySameModel: boolean
12168:   shouldFallbackModel: boolean
12169:   shouldFallbackProvider: boolean
12170:   statusCode?: number
12171:   reason: string
12172: }
12173: 
12174: export function classifyCloudFallbackError(err: unknown): CloudErrorClassification {
12175:   const errObj = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>
12176:   const msg = err instanceof Error ? err.message : String(err ?? '')
12177:   let statusCode: number | undefined =
12178:     typeof errObj.status === 'number'
12179:       ? errObj.status
12180:       : typeof errObj.statusCode === 'number'
12181:         ? errObj.statusCode
12182:         : undefined
12183:   if (statusCode === undefined) {
12184:     const codeMatch =
12185:       /"code"\s*:\s*(4\d\d|5\d\d)\b/.exec(msg) ??
12186:       /\bAPI error \((4\d\d|5\d\d)\)/i.exec(msg) ??
12187:       /\bstatus(?:Code)?[:=\s]+(4\d\d|5\d\d)\b/i.exec(msg)
12188:     if (codeMatch) statusCode = Number(codeMatch[1])
12189:   }
12190: 
12191:   const isRateOrQuotaText =
12192:     /resource_exhausted|rate[\s_-]*limit|too many requests|quota|overloaded|high demand|capacity|busy|temporarily unavailable|overloaded_error/i.test(
12193:       msg
12194:     )
12195:   const isAuthError =
12196:     statusCode === 401 ||
12197:     (statusCode === 403 && !isRateOrQuotaText) ||
12198:     /api_key_invalid|invalid[\s_-]*(?:x-)?api[\s_-]*key|incorrect api key|authentication_error|api key not valid|unauthorized/i.test(
12199:       msg
12200:     )
12201:   if (isAuthError) {
12202:     return {
12203:       shouldRetrySameModel: false,
12204:       shouldFallbackModel: false,
12205:       shouldFallbackProvider: true,
12206:       statusCode,
12207:       reason: 'auth_error',
12208:     }
12209:   }
12210: 
12211:   const isModelUnavailable =
12212:     statusCode === 404 ||
12213:     /not_found|no longer available|model_not_found|does not exist|unsupported model|is not found for api version/i.test(
12214:       msg
12215:     )
12216:   if (isModelUnavailable) {
12217:     return {
12218:       shouldRetrySameModel: false,
12219:       shouldFallbackModel: true,
12220:       shouldFallbackProvider: true,
12221:       statusCode: statusCode ?? 404,
12222:       reason: 'model_unavailable',
12223:     }
12224:   }
12225: 
12226:   const isHardQuota =
12227:     /exceeded your current quota|insufficient_quota|billing_hard_limit|generaterequestsperday|perday|daily limit/i.test(
12228:       msg
12229:     )
12230:   if (isHardQuota) {
12231:     return {
12232:       shouldRetrySameModel: false,
12233:       shouldFallbackModel: true,
12234:       shouldFallbackProvider: true,
12235:       statusCode: statusCode ?? 429,
12236:       reason: 'quota_exhausted',
12237:     }
12238:   }
12239: 
12240:   const isBusyOrTransient =
12241:     (statusCode !== undefined && [408, 429, 500, 502, 503, 504, 529].includes(statusCode)) ||
12242:     isRateOrQuotaText ||
12243:     /unavailable|internal error|bad gateway|gateway timeout|fetch failed|etimedout|econnreset/i.test(
12244:       msg
12245:     )
12246:   if (isBusyOrTransient) {
12247:     return {
12248:       shouldRetrySameModel: true,
12249:       shouldFallbackModel: true,
12250:       shouldFallbackProvider: true,
12251:       statusCode,
12252:       reason: 'provider_busy',
12253:     }
12254:   }
12255: 
12256:   return {
12257:     shouldRetrySameModel: false,
12258:     shouldFallbackModel: false,
12259:     shouldFallbackProvider: false,
12260:     statusCode,
12261:     reason: 'non_retriable',
12262:   }
12263: }
12264: 
12265: async function dispatchSingleProviderChat(opts: RunChatOptions): Promise<RunChatResult> {
12266:   if (opts.provider === 'anthropic') return runAnthropicChat(opts)
12267:   if (opts.provider === 'openai' || opts.provider === 'local') return runOpenAIChat(opts)
12268:   return runGeminiChat(opts)
12269: }
12270: 
12271: export async function executeCloudChatWithFallback(
12272:   opts: RunChatOptions,
12273:   runnerOverride?: (attemptOpts: RunChatOptions) => Promise<RunChatResult>
12274: ): Promise<RunChatResult> {
12275:   const runner = runnerOverride ?? dispatchSingleProviderChat
12276:   const primaryModel = normalizeCloudModelForProvider(opts.provider, opts.model)
12277:   const normalizedBaseOpts: RunChatOptions = { ...opts, model: primaryModel }
12278: 
12279:   if (opts.provider === 'local' || opts.enableCloudFallback === false) {
12280:     const directRes = await runner(normalizedBaseOpts)
12281:     return {
12282:       ...directRes,
12283:       activeProvider: opts.provider,
12284:       activeModel: primaryModel,
12285:       fallbackUsed: false,
12286:     }
12287:   }
12288: 
12289:   const candidates: CloudFallbackTarget[] = []
12290:   const seenKey = new Set<string>()
12291:   const pushCandidate = (t: CloudFallbackTarget) => {
12292:     if (t.provider !== 'local' && !t.apiKey?.trim()) return
12293:     const normM =
12294:       t.provider === 'local'
12295:         ? t.model.trim() || 'qwen3.5'
12296:         : normalizeCloudModelForProvider(t.provider, t.model)
12297:     const key = `${t.provider}::${normM}`
12298:     if (!seenKey.has(key)) {
12299:       seenKey.add(key)
12300:       candidates.push({ ...t, model: normM })
12301:     }
12302:   }
12303: 
12304:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel)) {
12305:     pushCandidate({ provider: opts.provider, model: m, apiKey: opts.apiKey })
12306:   }
12307:   for (const sec of opts.secondaryTargets ?? []) {
12308:     if (sec.provider === 'local') {
12309:       pushCandidate({
12310:         provider: 'local',
12311:         model: sec.model,
12312:         apiKey: sec.apiKey || 'local-llm',
12313:         localBaseUrl: sec.localBaseUrl,
12314:       })
12315:     } else {
12316:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
12317:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
12318:       }
12319:     }
12320:   }
12321: 
12322:   const fallbackEvents: CloudFallbackEvent[] = []
12323:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
12324:   let idx = 0
12325:   let lastError: unknown
12326: 
12327:   while (idx < candidates.length) {
12328:     const cand = candidates[idx]
12329:     const attemptOpts: RunChatOptions = {
12330:       ...normalizedBaseOpts,
12331:       provider: cand.provider,
12332:       model: cand.model,
12333:       apiKey: cand.apiKey,
12334:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
12335:     }
12336: 
12337:     let retriedSame = false
12338:     while (true) {
12339:       try {
12340:         const res = await runner(attemptOpts)
12341:         return {
12342:           ...res,
12343:           activeProvider: cand.provider,
12344:           activeModel: cand.model,
12345:           fallbackUsed: fallbackEvents.length > 0,
12346:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
12347:         }
12348:       } catch (err) {
12349:         lastError = err
12350:         const cls = classifyCloudFallbackError(err)
12351:         if (cls.shouldRetrySameModel && !retriedSame) {
12352:           retriedSame = true
12353:           console.log(
12354:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
12355:           )
12356:           if (retryDelay > 0) {
12357:             await new Promise((r) => setTimeout(r, retryDelay))
12358:           }
12359:           opts.onFallbackAttemptReset?.()
12360:           continue
12361:         }
12362: 
12363:         let nextIdx = -1
12364:         if (cls.shouldFallbackModel) {
12365:           if (idx + 1 < candidates.length) nextIdx = idx + 1
12366:         } else if (cls.shouldFallbackProvider) {
12367:           for (let j = idx + 1; j < candidates.length; j++) {
12368:             if (candidates[j].provider !== cand.provider) {
12369:               nextIdx = j
12370:               break
12371:             }
12372:           }
12373:         }
12374: 
12375:         if (nextIdx < 0) {
12376:           throw err
12377:         }
12378: 
12379:         const nextCand = candidates[nextIdx]
12380:         const ev: CloudFallbackEvent = {
12381:           fromProvider: cand.provider,
12382:           fromModel: cand.model,
12383:           toProvider: nextCand.provider,
12384:           toModel: nextCand.model,
12385:           reason: cls.reason,
12386:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
12387:         }
12388:         fallbackEvents.push(ev)
12389:         console.log(
12390:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
12391:         )
12392:         opts.onFallbackAttemptReset?.()
12393:         idx = nextIdx
12394:         break
12395:       }
12396:     }
12397:   }
12398: 
12399:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
12400: }
12401: 
12402: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
12403:   const res = await executeCloudChatWithFallback(opts)
12404: 
12405:   if (res.hsp?.summary) {
12406:     const latestUserText = stripPresetContext(
12407:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
12408:     )
12409:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
12410:       isFreshGenerate: !opts.currentPresetDocument,
12411:     })
12412:   }
12413:   return res
12414: }
```

### `lib/server/hsp-encoder.ts` Slices (total 1937 lines)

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
   15:   isLegacyPre350CabModelId,
   16:   isRightSlotNoCabSpecifier,
   17:   resolveLegacyPre350CabModel,
   18:   getModel,
   19:   isKnownMonoCollapseFxModel,
   20:   isModelAllowedForVersion,
   21:   isStereoEffectModel,
   22:   normalizeRoutingModelAlias,
   23:   resolveChannelSiblingModel,
   24:   validateAndClampParams,
   25: } from './helix-catalog'
   26: 
   27: export interface HighLevelSlotSpec {
   28:   modelId: string
   29:   params?: Record<string, number | boolean | string>
   30: }
   31: 
   32: export interface HighLevelBlockSpec {
   33:   modelId: string
   34:   type?: HspBlockType
   35:   enabled?: boolean
   36:   path?: 0 | 1
   37:   position?: number
   38:   params?: Record<string, number | boolean | string>
   39:   /** Optional second slot for dual-cab blocks */
   40:   dualCabSlot?: HighLevelSlotSpec
   41: }
   42: 
   43: export interface HighLevelInputParams {
   44:   Trim?: number
   45:   noiseGate?: boolean
   46:   threshold?: number
   47:   decay?: number
   48: }
   49: 
   50: export interface HighLevelOutputParams {
   51:   gain?: number
   52:   pan?: number
   53: }
   54: 
   55: export interface HighLevelFlowSpec {
   56:   blocks: HighLevelBlockSpec[]
   57:   inputModelId?: string
   58:   inputParams?: HighLevelInputParams
   59:   path1InputModelId?: string
   60:   path1InputParams?: HighLevelInputParams
```

`[lib/server/hsp-encoder.ts lines 560..652]`
```ts
  560:       }
  561:       flows.splice(mergeIdx, 2, combined)
  562:     }
  563:     warnings.push(
  564:       `Coalesced ${origCount} sub-branch flow entries into Helix Stadium Native's 2-flow (Path 1 / Path 2) grid.`
  565:     )
  566:   }
  567: 
  568:   for (const fl of flows) {
  569:     rebalanceClosedDualAmpSpans(fl.blocks ?? [], warnings)
  570:   }
  571: 
  572:   return flows.slice(0, 2)
  573: }
  574: 
  575: export function encodeHspPreset(
  576:   spec: HighLevelPresetSpec,
  577:   targetVersion?: string
  578: ): EncodeHspResult {
  579:   const tempo = typeof spec.tempo === 'number' && Number.isFinite(spec.tempo) ? spec.tempo : 120
  580:   const warnings: string[] = []
  581:   let flowsSpec: HighLevelFlowSpec[] = normalizeIncomingFlowsSpec(
  582:     (spec as unknown as { flows?: unknown }).flows,
  583:     warnings
  584:   )
  585: 
  586:   // Auto-promote flat 1-flow specs into a true 2-Flow 3-Bus Kill-Dry W/D/W rig when topology === 'wdw'
  587:   if (spec.topology === 'wdw' && flowsSpec.length === 1) {
  588:     const srcBlocks = flowsSpec[0].blocks ?? []
  589:     const cabIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'cab')
  590:     const ampIdx = srcBlocks.findIndex((b) => inferBlockType(b.modelId, b.type) === 'amp')
  591:     const pivotIdx = cabIdx >= 0 ? cabIdx : ampIdx
  592:     const coreBlocks: HighLevelBlockSpec[] = []
  593:     const wetCandidates: HighLevelBlockSpec[] = []
  594:     const explicitSplits: HighLevelBlockSpec[] = []
  595: 
  596:     srcBlocks.forEach((blk, idx) => {
  597:       const normBlkId = normalizeRoutingModelAlias(blk.modelId)
  598:       const m = getModel(normBlkId)
  599:       const bType = inferBlockType(normBlkId, blk.type)
  600:       if (bType === 'split') {
  601:         explicitSplits.push({ ...blk, modelId: normBlkId, type: 'split' })
  602:         return
  603:       }
  604:       const isPostCoreWet =
  605:         pivotIdx >= 0 &&
  606:         idx > pivotIdx &&
  607:         bType === 'fx' &&
  608:         normBlkId !== 'VIC_DelayPolySustain' &&
  609:         (m?.category === 'delay' || m?.category === 'reverb' || m?.category === 'modulation')
  610:       if (isPostCoreWet) {
  611:         wetCandidates.push({ ...blk, modelId: normBlkId })
  612:       } else {
  613:         coreBlocks.push({ ...blk, modelId: normBlkId, path: 0, position: undefined })
  614:       }
  615:     })
  616: 
  617:     if (wetCandidates.length === 0) {
  618:       wetCandidates.push(
  619:         {
  620:           modelId: 'HD2_DelayCrissCrossStereo',
  621:           type: 'fx',
  622:           enabled: true,
  623:           params: {
  624:             Mix: 1.0,
  625:             Level: -6,
  626:             TempoSync1: true,
  627:             TempoSync2: true,
  628:             SyncSelect1: 6,
  629:             SyncSelect2: 8,
  630:             PanA: 0,
  631:             PanB: 1,
  632:             Headroom: 0,
  633:           },
  634:         },
  635:         {
  636:           modelId: 'VIC_ReverbRotatingStereo',
  637:           type: 'fx',
  638:           enabled: true,
  639:           params: {
  640:             Mix: 1.0,
  641:             Level: -6,
  642:             Decay: 3.6,
  643:             Predelay: 0.032,
  644:             LowCut: 180,
  645:             HighCut: 8500,
  646:           },
  647:         }
  648:       )
  649:     } else if (wetCandidates.length === 1) {
  650:       const onlyCat = getModel(wetCandidates[0].modelId)?.category
  651:       wetCandidates.push(
  652:         onlyCat === 'reverb'
```

`[lib/server/hsp-encoder.ts lines 746..826]`
```ts
  746:         blocks: coreBlocks,
  747:       },
  748:       {
  749:         inputModelId: 'C63_InputNone',
  750:         ...(usesDual2ABBridge ? { path1InputModelId: 'C63_InputNone' } : {}),
  751:         outputModelId: 'C63_OutputHost',
  752:         outputParams: { gain: 0, pan: 0.5 },
  753:         path1OutputModelId: 'C63_OutputHost',
  754:         path1OutputParams: { gain: 0, pan: 0.5 },
  755:         blocks: flow1Blocks,
  756:       },
  757:     ]
  758:     warnings.push(
  759:       'Restructured preset into a 2-Flow 3-Bus Kill-Dry Wet/Dry/Wet rig (Flow 1 Dry Host + Path 1B->Flow 2 Dual Mix=1.0 Wet Buses).'
  760:     )
  761:   } else if (spec.topology === 'wdw' && flowsSpec.length === 2) {
  762:     const f0Blocks = flowsSpec[0].blocks ?? []
  763:     const f0SplitIdx = f0Blocks.findIndex(
  764:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
  765:     )
  766:     if (f0SplitIdx >= 0 && spec.flow0SplitModelId) {
  767:       const existingSplit = f0Blocks[f0SplitIdx]
  768:       f0Blocks[f0SplitIdx] = buildResolvedSplitBlockSpec(
  769:         spec.flow0SplitModelId,
  770:         { ...(existingSplit.params ?? {}), ...(spec.flow0SplitParams ?? {}) },
  771:         existingSplit.position ?? 12,
  772:         'P35_AppDSPSplitAB'
  773:       )
  774:     } else if (
  775:       f0SplitIdx < 0 &&
  776:       !(flowsSpec[0].outputModelId && normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2'))
  777:     ) {
  778:       f0Blocks.push(
  779:         buildResolvedSplitBlockSpec(
  780:           spec.flow0SplitModelId,
  781:           spec.flow0SplitParams,
  782:           12,
  783:           'P35_AppDSPSplitAB'
  784:         )
  785:       )
  786:       flowsSpec[0].blocks = f0Blocks
  787:     }
  788:     const f1Blocks = flowsSpec[1].blocks ?? []
  789:     const f1SplitIdx = f1Blocks.findIndex(
  790:       (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
  791:     )
  792:     if (f1SplitIdx >= 0 && spec.flow1SplitModelId) {
  793:       const existingF1Split = f1Blocks[f1SplitIdx]
  794:       f1Blocks[f1SplitIdx] = buildResolvedSplitBlockSpec(
  795:         spec.flow1SplitModelId,
  796:         { ...(existingF1Split.params ?? {}), ...(spec.flow1SplitParams ?? {}) },
  797:         existingF1Split.position ?? 2,
  798:         'P35_AppDSPSplitY'
  799:       )
  800:     }
  801:     if (!flowsSpec[0].path1OutputModelId) {
  802:       flowsSpec[0].path1OutputModelId =
  803:         flowsSpec[0].outputModelId &&
  804:         normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2')
  805:           ? normalizeRoutingModelAlias(flowsSpec[0].outputModelId)
  806:           : 'P35_OutputPath2A'
  807:     } else {
  808:       flowsSpec[0].path1OutputModelId = normalizeRoutingModelAlias(flowsSpec[0].path1OutputModelId)
  809:     }
  810:     if (
  811:       !flowsSpec[0].outputModelId ||
  812:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId).startsWith('P35_OutputPath2') ||
  813:       normalizeRoutingModelAlias(flowsSpec[0].outputModelId) === 'P35_OutputNone'
  814:     ) {
  815:       flowsSpec[0].outputModelId = 'C63_OutputHost'
  816:     }
  817:     const f1HasSplitNoJoin =
  818:       (flowsSpec[1].blocks ?? []).some(
  819:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'split'
  820:       ) &&
  821:       !(flowsSpec[1].blocks ?? []).some(
  822:         (b) => inferBlockType(normalizeRoutingModelAlias(b.modelId), b.type) === 'join'
  823:       )
  824:     if (f1HasSplitNoJoin) {
  825:       flowsSpec[1].outputModelId = 'C63_OutputHost'
  826:       if (!flowsSpec[1].path1OutputModelId || normalizeRoutingModelAlias(flowsSpec[1].path1OutputModelId) === 'P35_OutputNone') {
```

`[lib/server/hsp-encoder.ts lines 1797..1937]`
```ts
 1797:       if (rb.type === 'split' && rb.assignedKey) {
 1798:         openOrigin = { kind: 'split', key: rb.assignedKey, pos: rb.position }
 1799:       } else if (rb.type === 'join' && rb.assignedKey) {
 1800:         const joinKey = rb.assignedKey
 1801:         if (openOrigin && flow[openOrigin.key] && flow[joinKey]) {
 1802:           flow[openOrigin.key].endpoint = joinKey
 1803:           flow[joinKey].endpoint = openOrigin.key
 1804:           if (openOrigin.kind === 'split') {
 1805:             const firstSpanPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 1806:               .filter(
 1807:                 (sb) =>
 1808:                   sb.path === 1 &&
 1809:                   sb.position >= openOrigin!.pos &&
 1810:                   sb.position <= rb.position
 1811:               )
 1812:               .sort((a, b) => a.position - b.position)[0]
 1813:             if (firstSpanPath1Blk?.assignedKey) {
 1814:               flow[openOrigin.key].branch = firstSpanPath1Blk.assignedKey
 1815:             }
 1816:           }
 1817:         }
 1818:         openOrigin = undefined
 1819:       }
 1820:     }
 1821:     const hasUnmergedPathB = Boolean(openOrigin)
 1822: 
 1823:     if (hasUnmergedPathB || flowSpec.path1OutputModelId) {
 1824:       const nextFlowUsesBridgeInput =
 1825:         flowIdx === 0 &&
 1826:         flowsSpec.length === 2 &&
 1827:         (!flowsSpec[1].inputModelId ||
 1828:           flowsSpec[1].inputModelId === 'C63_InputNone' ||
 1829:           flowsSpec[1].path1InputModelId === 'C63_InputNone')
 1830:       let resolvedPath1OutModel =
 1831:         flowSpec.path1OutputModelId ??
 1832:         (nextFlowUsesBridgeInput && !path1HasBlocks ? 'P35_OutputPath2A' : 'C63_OutputHost')
 1833:       if (
 1834:         /^P35_OutputPath2(?:A|B|A_B)$/.test(resolvedPath1OutModel) &&
 1835:         (flowsSpec.length < 2 || flowIdx !== 0)
 1836:       ) {
 1837:         warnings.push(
 1838:           `Replaced orphan cross-flow path1 output "${resolvedPath1OutModel}" on flow[${flowIdx}] with "C63_OutputHost" (no target flow[1]).`
 1839:         )
 1840:         resolvedPath1OutModel = 'C63_OutputHost'
 1841:       }
 1842: 
 1843:       if (flowIdx === 0) {
 1844:         resolvedFlow0Path1OutModel = resolvedPath1OutModel
 1845:       }
 1846: 
 1847:       const path1OutKey = nextKey()
 1848:       const endpointKey = openOrigin?.key ?? path1InKey
 1849: 
 1850:       flow[path1OutKey] = {
 1851:         '@enabled': { value: true },
 1852:         ...(endpointKey ? { endpoint: endpointKey } : {}),
 1853:         harness: { '@enabled': { value: true } },
 1854:         path: 1,
 1855:         position: 13,
 1856:         slot: [
 1857:           {
 1858:             model: resolvedPath1OutModel,
 1859:             params: toParamMap(resolvedPath1OutModel, {
 1860:               gain: flowSpec.path1OutputParams?.gain ?? 0,
 1861:               pan: flowSpec.path1OutputParams?.pan ?? 0.5,
 1862:             }),
 1863:           },
 1864:         ],
 1865:         type: 'output',
 1866:       }
 1867: 
 1868:       if (openOrigin && flow[openOrigin.key]) {
 1869:         flow[openOrigin.key].endpoint = path1OutKey
 1870:         if (openOrigin.kind === 'split') {
 1871:           const firstPath1Blk = (stagedBlocks as AssignedStagedBlock[])
 1872:             .filter((sb) => sb.path === 1 && sb.position >= openOrigin!.pos)
 1873:             .sort((a, b) => a.position - b.position)[0]
 1874:           if (firstPath1Blk?.assignedKey) {
 1875:             flow[openOrigin.key].branch = firstPath1Blk.assignedKey
 1876:           }
 1877:         }
 1878:       } else if (path1InKey && flow[path1InKey] && !flow[path1InKey].endpoint) {
 1879:         flow[path1InKey].endpoint = path1OutKey
 1880:       }
 1881:     }
 1882: 
 1883:     return flow
 1884:   })
 1885: 
 1886:   const snapshots: HspSnapshot[] = Array.from({ length: 8 }, (_, idx) => {
 1887:     const custom = spec.snapshots?.[idx]
 1888:     return {
 1889:       name: custom?.name ?? `Snapshot ${idx + 1}`,
 1890:       color: custom?.color ?? 0,
 1891:       source: idx,
 1892:       tempo: custom?.tempo ?? tempo,
 1893:       valid: custom?.valid ?? true,
 1894:     }
 1895:   })
 1896: 
 1897:   const doc: HspDocument = {
 1898:     meta: {
 1899:       device_id: 2490624,
 1900:       device_version: 0,
 1901:       date: Math.floor(Date.now() / 1000),
 1902:       name: spec.name.trim() || 'Untitled Preset',
 1903:     },
 1904:     preset: {
 1905:       cursor: { flow: 0, path: 0, position: 1 },
 1906:       flow: builtFlows,
 1907:       params: {
 1908:         activesnapshot: spec.activeSnapshot ?? 0,
 1909:         inputlevel: spec.inputLevel ?? 0,
 1910:         outputlevel: spec.outputLevel ?? 0,
 1911:         inst1Z: spec.inst1Z ?? 'FirstBlock',
 1912:         inst2Z: spec.inst2Z ?? 'FirstBlock',
 1913:         tempo,
 1914:       },
 1915:       snapshots,
 1916:     },
 1917:   }
 1918: 
 1919:   const validation = validateHspDocument(doc)
 1920:   if (!validation.valid) {
 1921:     return {
 1922:       ok: false,
 1923:       document: doc,
 1924:       errors: validation.errors,
 1925:       ...(warnings.length > 0 ? { warnings } : {}),
 1926:     }
 1927:   }
 1928: 
 1929:   return {
 1930:     ok: true,
 1931:     hspString: serializeHspDocument(doc),
 1932:     document: doc,
 1933:     filename: sanitizeHspFilename(doc.meta.name),
 1934:     errors: [],
 1935:     ...(warnings.length > 0 ? { warnings } : {}),
 1936:   }
 1937: }
```

### `scripts/verify-helix-e2e.ts` Slices (total 6520 lines)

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
   38: } from '../lib/server/helix-catalog'
   39: import {
   40:   analyzeDuplicateTargetIntent,
```

`[scripts/verify-helix-e2e.ts lines 5116..5196]`
```ts
 5116:   const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
 5117:   const qltCab = qltF0.find((b) => b.type === 'cab')
 5118:   const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5119:   const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5120:   assert(
 5121:     queenLiveTraceRes.ok === true &&
 5122:       qltInputs.length === 1 &&
 5123:       Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
 5124:       qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
 5125:       qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
 5126:       qltCab!.position > qltJoin!.position &&
 5127:       qltChorus!.position > qltCab!.position &&
 5128:       qltDelay!.position > qltCab!.position,
 5129:     `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
 5130:   )
 5131:   console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')
 5132: 
 5133:   // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
 5134:   const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
 5135:     {
 5136:       name: 'Stereo 1-into-2 Dual Rig',
 5137:       flows: [
 5138:         {
 5139:           outputModelId: 'C63_OutputHost',
 5140:           path1OutputModelId: 'C63_OutputHost',
 5141:           blocks: [
 5142:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
 5143:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5144:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5145:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5146:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5147:             { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
 5148:           ],
 5149:         },
 5150:       ],
 5151:     },
 5152:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5153:   )
 5154:   const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
 5155:     {
 5156:       name: 'Broken 1-into-2 With Join',
 5157:       flows: [
 5158:         {
 5159:           blocks: [
 5160:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5161:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5162:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5163:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5164:           ],
 5165:         },
 5166:       ],
 5167:     },
 5168:     'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
 5169:   )
 5170:   const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
 5171:     {
 5172:       name: 'Broken 1-into-2 Empty Path B',
 5173:       flows: [
 5174:         {
 5175:           blocks: [
 5176:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5177:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5178:           ],
 5179:         },
 5180:       ],
 5181:     },
 5182:     'Build an unmerged split 1-into-2 rig with separate outputs'
 5183:   )
 5184:   const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
 5185:     {
 5186:       name: 'Dual Sequential Split Loops',
 5187:       flows: [
 5188:         {
 5189:           blocks: [
 5190:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5191:             { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
 5192:             { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
 5193:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5194:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5195:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5196:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5274..5417]`
```ts
 5274:       ],
 5275:     },
 5276:     'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
 5277:   )
 5278:   assert(
 5279:     validOneIntoTwoErr === undefined &&
 5280:       Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
 5281:       Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
 5282:       validMultiLoopErr === undefined &&
 5283:       Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
 5284:       Boolean(badNestedSplitsErr?.includes('nested Split')) &&
 5285:       Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
 5286:       singleLoopNoFalsePosErr === undefined,
 5287:     `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
 5288:   )
 5289:   console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')
 5290: 
 5291:   // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
 5292:   let case3LiveHsp: HspResult | undefined
 5293:   const case3LiveRawFlows =
 5294:     '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
 5295:   const case3LiveRes = applyGenerateHelixPreset(
 5296:     {
 5297:       name: 'Comfortably Numb — W/D/W Solo',
 5298:       tempo: 63,
 5299:       topology: 'wdw',
 5300:       flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
 5301:     },
 5302:     {
 5303:       lockStructure: false,
 5304:       targetVersion: '1.3.3.1',
 5305:       provider: 'local',
 5306:       inspectedModelIds: [
 5307:         'Agoura_AmpWhoWatt103',
 5308:         'HD2_CabMicIr_4x12WhoWatt100WithPan',
 5309:         'HX2_CompressorLAStudioCompMono',
 5310:         'HD2_DistRamsHeadStereo',
 5311:         'HD2_DelayCrissCrossStereo',
 5312:         'VIC_ReverbDynAmbienceStereo',
 5313:       ],
 5314:       latestUserMessage:
 5315:         'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
 5316:     },
 5317:     (hsp) => {
 5318:       case3LiveHsp = hsp
 5319:     }
 5320:   )
 5321:   const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
 5322:   const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
 5323:     Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
 5324:   )
 5325:   const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
 5326:   const c3HasBridge = c3AllBlocks.some(
 5327:     (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
 5328:   )
 5329:   const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
 5330:   const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
 5331:   const c3F1Wet = c3F1Blocks.filter(
 5332:     (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
 5333:   )
 5334:   const c3AllMix1 =
 5335:     c3F1Wet.length === 2 &&
 5336:     c3F1Wet.every((b) =>
 5337:       (b.slot ?? []).every((s) => {
 5338:         const mv = s.params?.Mix
 5339:         const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
 5340:         return num === 1
 5341:       })
 5342:     )
 5343:   assert(
 5344:     case3LiveRes.ok === true &&
 5345:       c3Flows.length === 2 &&
 5346:       c3HostOuts.length === 3 &&
 5347:       c3HasBridge &&
 5348:       !c3F1HasJoin &&
 5349:       c3AllMix1,
 5350:     `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
 5351:   )
 5352:   console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')
 5353: 
 5354:   // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
 5355:   let detOneIntoTwoHsp: HspResult | undefined
 5356:   const detOneIntoTwoPrompt =
 5357:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5358:   const detOneIntoTwoRes = applyGenerateHelixPreset(
 5359:     {
 5360:       name: 'Deterministic 1-into-2 Rig',
 5361:       tempo: 110,
 5362:       flows: [
 5363:         {
 5364:           path1InputModelId: 'C63_InputHost',
 5365:           outputModelId: 'P35_OutputNone',
 5366:           blocks: [
 5367:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
 5368:             { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
 5369:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
 5370:             { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
 5371:           ],
 5372:         },
 5373:       ],
 5374:     },
 5375:     {
 5376:       lockStructure: false,
 5377:       targetVersion: '1.3.3.1',
 5378:       provider: 'local',
 5379:       inspectedModelIds: [
 5380:         'HX2_CompressorDeluxeCompMono',
 5381:         'HD2_AmpEssexA30',
 5382:         'HD2_CabMicIr_2x12BlueBellWithPan',
 5383:         'HD2_AmpUSDoubleNrm',
 5384:         'HD2_CabMicIr_2x12DoubleC12NWithPan',
 5385:       ],
 5386:       latestUserMessage: detOneIntoTwoPrompt,
 5387:     },
 5388:     (hsp) => {
 5389:       detOneIntoTwoHsp = hsp
 5390:     }
 5391:   )
 5392:   const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
 5393:   const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
 5394:   const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
 5395:   const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
 5396:   const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
 5397:   const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
 5398:   assert(
 5399:     detOneIntoTwoRes.ok === true &&
 5400:       d12Outs.length === 2 &&
 5401:       d12Joins.length === 0 &&
 5402:       d12Splits.length === 1 &&
 5403:       Boolean(d12P0Amp && d12P1Amp),
 5404:     `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
 5405:   )
 5406: 
 5407:   let detTwoLoopHsp: HspResult | undefined
 5408:   const detTwoLoopPrompt =
 5409:     'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
 5410:   const detTwoLoopSpec: Record<string, unknown> = {
 5411:     name: 'Deterministic Dual-Loop Rig',
 5412:     tempo: 120,
 5413:     flows: [
 5414:       {
 5415:         blocks: [
 5416:           { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
 5417:           { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5526..5606]`
```ts
 5526:     async (attempt) => {
 5527:       authAttempts.push(`${attempt.provider}:${attempt.model}`)
 5528:       if (attempt.provider === 'gemini') {
 5529:         throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
 5530:       }
 5531:       return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
 5532:     }
 5533:   )
 5534:   assert(
 5535:     crossProvRes.activeProvider === 'openai' &&
 5536:       crossProvRes.activeModel === 'gpt-5-mini' &&
 5537:       authAttempts.length === 2 &&
 5538:       classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
 5539:     `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
 5540:   )
 5541:   console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')
 5542: 
 5543:   // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
 5544:   let case5BraceHsp: HspResult | undefined
 5545:   const case5CorruptFlows =
 5546:     '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
 5547:   const case5BraceRes = applyGenerateHelixPreset(
 5548:     {
 5549:       name: 'Like a Stone — Ambient Lead',
 5550:       tempo: 108,
 5551:       topology: 'wdw',
 5552:       flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
 5553:     },
 5554:     {
 5555:       lockStructure: false,
 5556:       targetVersion: '1.3.3.1',
 5557:       provider: 'local',
 5558:       latestUserMessage:
 5559:         'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
 5560:     },
 5561:     (hsp) => {
 5562:       case5BraceHsp = hsp
 5563:     }
 5564:   )
 5565:   const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
 5566:   const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
 5567:   const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
 5568:   const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
 5569:   const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
 5570:   assert(
 5571:     case5BraceRes.ok === true &&
 5572:       c5Flows.length === 2 &&
 5573:       Boolean(c5DualCab) &&
 5574:       c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
 5575:       Math.abs(c5DelayNum - 0.018) < 0.002,
 5576:     `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
 5577:   )
 5578:   console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')
 5579: 
 5580:   // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
 5581:   const {
 5582:     CAB_AUTO_DELAY_SENTINEL,
 5583:     isLegacyPre350CabModelId,
 5584:     resolveLegacyPre350CabModel,
 5585:   } = await import('../lib/server/helix-catalog')
 5586: 
 5587:   // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
 5588:   //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
 5589:   const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
 5590:   const expectedBritAutoDelay =
 5591:     typeof britV30DelayMin === 'number' && britV30DelayMin < 0
 5592:       ? britV30DelayMin
 5593:       : CAB_AUTO_DELAY_SENTINEL
 5594: 
 5595:   const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
 5596:     Delay: 'Auto',
 5597:     Distance: '2.38"',
 5598:     MicAngle: '45 deg',
 5599:     Level: -2.5,
 5600:   })
 5601:   const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
 5602:     Phase: 'Inverted',
 5603:     Delay: 'Auto',
 5604:   })
 5605:   assert(
 5606:     cabArchParams.Delay === expectedBritAutoDelay &&
```

`[scripts/verify-helix-e2e.ts lines 6360..6520]`
```ts
 6360:     `Expected Peter Green guard to tune pre-amp EQ (+4dB mid / 240Hz LowCut) and drop duplicate Flow-1 Spring Reverb & bypassed drive (flows=${saPgFlows.length})`
 6361:   )
 6362: 
 6363:   let saWtHsp: HspResult | undefined
 6364:   const saWtRes = applyGenerateHelixPreset(
 6365:     {
 6366:       name: 'Woman Tone — Eric Clapton Cream',
 6367:       tempo: 120,
 6368:       topology: 'standard',
 6369:       flows: [
 6370:         {
 6371:           inputModelId: 'C63_InputHost',
 6372:           outputModelId: 'C63_OutputHost',
 6373:           blocks: [
 6374:             { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 0, params: { Gain: 0.45, Tone: 0.68 } },
 6375:             { modelId: 'HD2_AmpBritPlexiNrm', type: 'amp', enabled: true, path: 0, params: { Drive: 0.62, Treble: 0.72 } },
 6376:             { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true, path: 0, params: { Delay: 0.015, HighCut: 8500, Level: 6 } },
 6377:           ],
 6378:         },
 6379:       ],
 6380:     },
 6381:     {
 6382:       lockStructure: false,
 6383:       targetVersion: '1.4.0',
 6384:       provider: 'local',
 6385:       latestUserMessage: 'Create a tone similar to the Woman Tone that Eric Clapton used on Cream.',
 6386:     },
 6387:     (hsp) => {
 6388:       saWtHsp = hsp
 6389:     }
 6390:   )
 6391:   const saWtF0 = Object.values(saWtHsp?.document?.preset.flow[0] ?? {})
 6392:   const saWtCab = saWtF0.find((b) => b.type === 'cab')
 6393:   const saWtOd = saWtF0.find((b) => b.slot?.[0]?.model === 'HD2_DistScream808Mono')
 6394:   assert(
 6395:     Boolean(saWtRes.ok && saWtHsp?.document) &&
 6396:       Number(saWtCab?.slot?.[0]?.params?.HighCut?.value ?? 9999) <= 4600 &&
 6397:       Number(saWtCab?.slot?.[0]?.params?.Delay?.value ?? 1) === 0 &&
 6398:       Number(saWtCab?.slot?.[0]?.params?.Level?.value ?? 9) <= 2 &&
 6399:       Number(saWtOd?.slot?.[0]?.params?.Tone?.value ?? 1) <= 0.35,
 6400:     `Expected Woman Tone guard to set HighCut<=4500, OD Tone<=0.30, single-cab Delay=0 & Level<=0`
 6401:   )
 6402: 
 6403:   let saDualVaiHsp: HspResult | undefined
 6404:   const saDualVaiRes = applyGenerateHelixPreset(
 6405:     {
 6406:       name: 'For the Love of God — Steve Vai',
 6407:       tempo: 105,
 6408:       topology: 'standard',
 6409:       flows: [
 6410:         {
 6411:           inputModelId: 'C63_InputHost',
 6412:           outputModelId: 'C63_OutputHost',
 6413:           blocks: [
 6414:             { modelId: 'Agoura_AmpBritPlexi', type: 'amp', enabled: true, path: 0 },
 6415:             {
 6416:               modelId: 'HD2_CabMicIr_4x121960AT75WithPan',
 6417:               type: 'cab',
 6418:               enabled: true,
 6419:               path: 0,
 6420:               params: { Pan: 0.5, Delay: 0 },
 6421:               dualCabSlot: { modelId: 'HD2_CabMicIr_4x121960AT75WithPan', params: { Pan: 1.0, Delay: 0.012 } },
 6422:             },
 6423:             { modelId: 'HX2_EQParametricStereo', type: 'fx', enabled: true, path: 0, params: { MidFreq: 700, MidGain: -4.5 } },
 6424:             { modelId: 'HD2_DelayPingPongStereo', type: 'fx', enabled: true, path: 0, params: { TempoSync1: false, Time: 0.48 } },
 6425:           ],
 6426:         },
 6427:       ],
 6428:     },
 6429:     {
 6430:       lockStructure: false,
 6431:       targetVersion: '1.4.0',
 6432:       provider: 'local',
 6433:       latestUserMessage: 'Create a tone similar to For the Love of God by Steve Vai.',
 6434:     },
 6435:     (hsp) => {
 6436:       saDualVaiHsp = hsp
 6437:     }
 6438:   )
 6439:   const saVaiF0 = Object.values(saDualVaiHsp?.document?.preset.flow[0] ?? {})
 6440:   const saVaiCab = saVaiF0.find((b) => b.type === 'cab')
 6441:   const saVaiEq = saVaiF0.find((b) => b.slot?.[0]?.model === 'HX2_EQParametricStereo')
 6442:   const saVaiDly = saVaiF0.find((b) => b.slot?.[0]?.model === 'HD2_DelayPingPongStereo')
 6443:   const saSec36 = selectRelevantPlaybookGuidance('Create a tone similar to the Woman Tone that Eric Clapton used on Cream.', false)
 6444:   assert(
 6445:     Boolean(saDualVaiRes.ok && saDualVaiHsp?.document) &&
 6446:       saVaiCab?.slot?.[0]?.params?.Pan?.value === 0 &&
 6447:       saVaiCab?.slot?.[1]?.params?.Pan?.value === 1 &&
 6448:       Number(saVaiEq?.slot?.[0]?.params?.MidGain?.value ?? -5) >= 1 &&
 6449:       saVaiDly?.slot?.[0]?.params?.TempoSync1?.value === true &&
 6450:       saSec36.includes('36. Classic Artist Voicings'),
 6451:     `Expected Dual-Cab L/R pan (0/1), Vai mid-body heal, BPM TempoSync1=true, & Section 36 playbook match`
 6452:   )
 6453: 
 6454:   console.log('[PASS] Sonic Audit Stage 1-3 Regressions: gain/cab unity, gate release, Wah bypass, post-cab Split relocation, Peter Green/Woman Tone/Vai voicings, & Section 36 playbook')
 6455: 
 6456: 
 6457:   // [hx-partb-stage1-e2e]
 6458:   const cloudSeenIds = new Set<string>()
 6459:   recordInspectedModelIds(
 6460:     cloudSeenIds,
 6461:     'get_helix_model_params',
 6462:     { modelIds: ['HD2_AmpEssexA30', 'HD2_AmpA30FawnBrt'] },
 6463:     {
 6464:       HD2_AmpEssexA30: { resolvedModelId: 'HD2_AmpEssexA30' },
 6465:       HD2_AmpA30FawnBrt: { resolvedModelId: 'HD2_AmpA30FawnBrt' },
 6466:     }
 6467:   )
 6468:   const aiToolsDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'ai-tools.ts'), 'utf8')
 6469:   const gemSlice = aiToolsDisk.match(/async function runGeminiChat[\s\S]*?(?=async function runAnthropicChat)/)?.[0] ?? ''
 6470:   const antSlice = aiToolsDisk.match(/async function runAnthropicChat[\s\S]*?(?=const REGISTERED_TOOL_NAMES)/)?.[0] ?? ''
 6471:   assert(
 6472:     cloudSeenIds.has('hd2_ampessexa30') &&
 6473:       cloudSeenIds.has('hd2_ampa30fawnbrt') &&
 6474:       gemSlice.includes('inspectedModelIds') &&
 6475:       gemSlice.includes('validateAdvancedSplitSaveInvariants') &&
 6476:       antSlice.includes('inspectedModelIds') &&
 6477:       antSlice.includes('validateAdvancedSplitSaveInvariants') &&
 6478:       aiToolsDisk.includes('falling back to zero-key search') &&
 6479:       aiToolsDisk.includes('HX_LOCAL_MAX_WALL_MS'),
 6480:     'Expected Part B Stage 1/2 fixes: recordInspectedModelIds, Gemini/Anthropic inspectedModelIds + pre-save split gate, searchRigTone .catch() fallback, & local wall-clock guard'
 6481:   )
 6482:   console.log('[PASS] Part B Stage 1/2 Regressions: searchRigTone .catch() fallback, Cloud inspectedModelIds + split-gate parity, DDG pairing, playbook mtime cache, & wall-clock guard')
 6483: 
 6484: 
 6485:   // [hx-partb-stage2-e2e]
 6486:   const tavilyDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'tavily.ts'), 'utf8')
 6487:   const catalogDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'helix-catalog.ts'), 'utf8')
 6488:   const schemaDisk = fs.readFileSync(path.join(process.cwd(), 'lib', 'server', 'helix-schema.ts'), 'utf8')
 6489:   const gCatalog = (globalThis as typeof globalThis & { __hxStadiumCatalogState?: { verifiedCount?: number } })
 6490:     .__hxStadiumCatalogState
 6491:   const missingHarnessDoc = structuredClone(decodedSample.document!)
 6492:   delete (missingHarnessDoc.preset.flow[0].b00 as unknown as Record<string, unknown>).harness
 6493:   const missingHarnessVal = validateHspDocument(missingHarnessDoc)
 6494:   const missingEnabledDoc = structuredClone(decodedSample.document!)
 6495:   delete (missingEnabledDoc.preset.flow[0].b00 as unknown as Record<string, unknown>)['@enabled']
 6496:   const missingEnabledVal = validateHspDocument(missingEnabledDoc)
 6497:   assert(
 6498:     Boolean(gCatalog && (gCatalog.verifiedCount ?? 0) >= 747) &&
 6499:       tavilyDisk.includes('SEARCH_CACHE_MAX_ENTRIES = 200') &&
 6500:       tavilyDisk.includes('if (value.sources.length === 0) return') &&
 6501:       tavilyDisk.includes('AbortSignal.timeout(15000)') &&
 6502:       tavilyDisk.includes('Array.isArray(data?.results)') &&
 6503:       catalogDisk.includes('Helix Stadium catalog not found at') &&
 6504:       catalogDisk.includes('__hxStadiumCatalogState') &&
 6505:       schemaDisk.includes('a.blockKey.localeCompare(b.blockKey)') &&
 6506:       !missingHarnessVal.valid &&
 6507:       missingHarnessVal.errors.some((e) => e.includes('.harness must be an object')) &&
 6508:       !missingEnabledVal.valid &&
 6509:       missingEnabledVal.errors.some((e) => e.includes("['@enabled'].value must be a boolean")),
 6510:     'Expected Part B Stage 2/2 fixes: bounded non-empty Tavily cache + 15s timeout + results guard, catalog cwd error + globalThis cache, and schema harness/@enabled + symmetric sort'
 6511:   )
 6512:   console.log('[PASS] Part B Stage 2/2 Regressions: bounded/non-empty Tavily cache & 15s timeout, catalog cwd/globalThis cache, & schema harness/@enabled/sort validation')
 6513: 
 6514:   console.log('\nAll Stage 6 E2E checks passed!')
 6515: }
 6516: 
 6517: main().catch((err) => {
 6518:   console.error(err)
 6519:   process.exit(1)
 6520: })
```

