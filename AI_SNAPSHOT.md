# HX_patch_gen Project Snapshot & Readiness Scorecard (v1.9.42, mode=sliced)

## Automated Blocks Readiness & Preset Build Confidence

- **Catalog Parameter Verification:** `0/2` verified models (0.0%)
- **Compiler & Safety Guard Suite:** `11/11` active deterministic guards | `49` Stage 6 E2E `[PASS]` milestones | `35` Playbook recipes
- **Cloud Loop Parity Check:** `inspectedModelIds` passed in Gemini/Claude = `False` | pre-save split retry gate in Gemini/Claude = `False`

### Blocks Readiness by Category
| Category | Total | Param-Verified | Readiness | v1.3.3.1 | v1.4.0 |
|---|---:|---:|---:|---:|---:|
| `other` | 2 | 0 | 0.0% | 2 | 2 |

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
e31557b sync
7dc480b sync
6eef143 sync
36c79e4 sync
dff9e5a sync
127f64b sync
a49346d sync
c89521e sync

-- VERSION.txt --
1.9.42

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
  lib/.DS_Store                                                  8196 bytes
  lib/api.ts                                                     2954 bytes
  lib/preset-topology.ts                                        17240 bytes
  lib/server/ai-tools.ts                                       504786 bytes
  lib/server/data/03_binary_blocks_filtered.txt                 29008 bytes
  lib/server/data/04_binary_registry_slice.txt                  23776 bytes
  lib/server/data/stadium-catalog.json                        1599815 bytes
  lib/server/data/stadium-param-semantics.json                1207598 bytes
  lib/server/debug-logger.ts                                     8017 bytes
  lib/server/helix-catalog.ts                                  133107 bytes
  lib/server/helix-schema.ts                                    11391 bytes
  lib/server/hsp-decoder.ts                                      3565 bytes
  lib/server/hsp-encoder.ts                                     68947 bytes
  lib/server/tavily.ts                                           5746 bytes
  lib/storage.ts                                                 5877 bytes
  lib/types.ts                                                   1777 bytes
  scripts/__pycache__/bump_version.cpython-314.pyc              24986 bytes
  scripts/bump_version.py                                       15834 bytes
  scripts/dev-with-logs.mjs                                     10222 bytes
  scripts/doctor.mjs                                             8940 bytes
  scripts/ensure-deps.mjs                                        3114 bytes
  scripts/replay-chat-log.ts                                     9842 bytes
  scripts/run-rock-suite.mjs                                    12752 bytes
  scripts/run_lmstudio_qwen.sh                                  14795 bytes
  scripts/sync-stadium-catalog.mjs                              12372 bytes
  scripts/verify-helix-e2e.ts                                  284565 bytes
  docs/000_Like a Stone.hsp                                     62090 bytes
  docs/README.md                                                 3250 bytes
  docs/helix_native_preset_configuration_000_like_a_stone.md    10072 bytes
  docs/jinha_template_for_LM_studio                              7907 bytes
  docs/physics_layer_override_user_prompts.md                    3867 bytes
  docs/preset_effect_couplings_and_recipes.md                   89708 bytes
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

### `lib/server/ai-tools.ts` Slices (total 11822 lines)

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

`[lib/server/ai-tools.ts lines 7091..7258]`
```ts
 7091:       )
 7092:     }
 7093:   }
 7094: }
 7095: 
 7096: /**
 7097:  * Pre-save structural invariant check for 1-into-2 unmerged splits and multi-loop sequential
 7098:  * Split -> Merge chains on local models. Returns a targeted retry error string when violated,
 7099:  * or undefined when valid / not applicable (leaving single-loop Split -> Merge to Fix 3-canonical
 7100:  * and W/D/W to the W/D/W compiler).
 7101:  */
 7102: /**
 7103:  * Extracts the first top-level balanced `[...]` JSON array from a stringified LLM tool field,
 7104:  * stripping trailing hallucinated key-value tokens after the array's closing `]` (Case 3 live trace).
 7105:  */
 7106: export function extractBalancedJsonArray(raw: unknown): unknown[] | undefined {
 7107:   if (Array.isArray(raw)) return raw
 7108:   if (typeof raw !== 'string') return undefined
 7109:   let s = raw.trim()
 7110:   const fence = s.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/i)
 7111:   if (fence) s = fence[1].trim()
 7112:   const start = s.indexOf('[')
 7113:   if (start < 0) return undefined
 7114: 
 7115:   const out: string[] = []
 7116:   const stack: Array<'[' | '{'> = []
 7117:   let inStr = false
 7118:   let esc = false
 7119: 
 7120:   for (let i = start; i < s.length; i++) {
 7121:     const ch = s[i]
 7122:     if (inStr) {
 7123:       out.push(ch)
 7124:       if (esc) {
 7125:         esc = false
 7126:       } else if (ch === '\\') {
 7127:         esc = true
 7128:       } else if (ch === '"') {
 7129:         inStr = false
 7130:       }
 7131:       continue
 7132:     }
 7133:     if (ch === '"') {
 7134:       inStr = true
 7135:       out.push(ch)
 7136:       continue
 7137:     }
 7138:     if (ch === '[' || ch === '{') {
 7139:       stack.push(ch)
 7140:       out.push(ch)
 7141:       continue
 7142:     }
 7143:     if (ch === ']' || ch === '}') {
 7144:       if (stack.length === 0) continue
 7145:       const top = stack[stack.length - 1]
 7146:       const expected = top === '[' ? ']' : '}'
 7147:       if (ch === expected) {
 7148:         // Heal premature top-level `], {` between flows[0] and flows[1]
 7149:         if (ch === ']' && stack.length === 1) {
 7150:           const rest = s.slice(i + 1).trimStart()
 7151:           if (rest.startsWith(',') && rest.slice(1).trimStart().startsWith('{')) {
 7152:             continue
 7153:           }
 7154:         }
 7155:         stack.pop()
 7156:         out.push(ch)
 7157:         if (stack.length === 0) {
 7158:           try {
 7159:             const parsed = JSON.parse(out.join(''))
 7160:             if (Array.isArray(parsed)) return parsed
 7161:           } catch {
 7162:             return undefined
 7163:           }
 7164:           return undefined
 7165:         }
 7166:       } else {
 7167:         // Stray extra `}` inside an array (e.g. `}}}, {"modelId":...}`) or stray `]` inside an object -> drop it
 7168:         continue
 7169:       }
 7170:       continue
 7171:     }
 7172:     out.push(ch)
 7173:   }
 7174: 
 7175:   while (stack.length > 0) {
 7176:     const top = stack.pop()
 7177:     out.push(top === '[' ? ']' : '}')
 7178:   }
 7179:   try {
 7180:     const parsed = JSON.parse(out.join(''))
 7181:     if (Array.isArray(parsed)) return parsed
 7182:   } catch {
 7183:     return undefined
 7184:   }
 7185:   return undefined
 7186: }
 7187: 
 7188: /**
 7189:  * Deterministically compiles 1-into-2 unmerged parallel splits and 2-loop sequential
 7190:  * `Split 1 -> Merge 1 -> Shared Core -> Split 2 -> Merge 2` graphs by block DSP role so
 7191:  * miswired 9B coordinates heal on Turn 1 without burning a retry turn.
 7192:  */
 7193: export function compileDeterministicAdvancedSplits(
 7194:   rawSpec: Record<string, unknown>,
 7195:   userText: string,
 7196:   opts?: { targetVersion?: string; inspectedModelIds?: string[] }
 7197: ): string[] {
 7198:   const warnings: string[] = []
 7199:   if (!rawSpec || typeof rawSpec !== 'object') return warnings
 7200:   if (!Array.isArray(rawSpec.flows)) {
 7201:     const recovered = extractBalancedJsonArray(rawSpec.flows)
 7202:     if (Array.isArray(recovered)) {
 7203:       rawSpec.flows = recovered
 7204:     }
 7205:   }
 7206:   const flows = rawSpec.flows
 7207:   if (!Array.isArray(flows) || flows.length === 0) return warnings
 7208:   const clean = stripPresetContext(userText || '').trim()
 7209:   if (!clean) return warnings
 7210: 
 7211:   const targetVer = opts?.targetVersion ?? '1.3.3.1'
 7212:   const inspectedList = Array.isArray(opts?.inspectedModelIds) ? opts!.inspectedModelIds! : []
 7213: 
 7214:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 7215:   const isWdw =
 7216:     topo === 'wdw' ||
 7217:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 7218:   if (isWdw) return warnings
 7219: 
 7220:   const wantsMultiInputs =
 7221:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 7222:       clean
 7223:     )
 7224:   if (wantsMultiInputs) return warnings
 7225: 
 7226:   const wantsSuperSerial =
 7227:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 7228:   if (wantsSuperSerial) return warnings
 7229: 
 7230:   const isEndpointModel = (b: Record<string, unknown> | undefined): boolean => {
 7231:     if (!b || typeof b !== 'object') return false
 7232:     const mid = normalizeRoutingModelAlias(String(b.modelId ?? ''))
 7233:     return /^(?:P35|C63)_(?:Output|Input)/i.test(mid)
 7234:   }
 7235:   const isSplitBlk = (b: Record<string, unknown> | undefined): boolean => {
 7236:     if (!b || typeof b !== 'object') return false
 7237:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 7238:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 7239:   }
 7240:   const isJoinBlk = (b: Record<string, unknown> | undefined): boolean => {
 7241:     if (!b || typeof b !== 'object') return false
 7242:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 7243:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 7244:   }
 7245:   const getBlkCat = (b: Record<string, unknown> | undefined): string => {
 7246:     if (!b || typeof b !== 'object') return ''
 7247:     return String(getModel(String(b.modelId ?? ''))?.category ?? b.type ?? '').toLowerCase()
 7248:   }
 7249:   const isAmpBlk = (b: Record<string, unknown> | undefined): boolean =>
 7250:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'amp' || getBlkCat(b) === 'amp'))
 7251:   const isCabBlk = (b: Record<string, unknown> | undefined): boolean =>
 7252:     Boolean(b && (String(b.type ?? '').toLowerCase() === 'cab' || getBlkCat(b) === 'cab'))
 7253: 
 7254:   const wantsMultiLoop =
 7255:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 7256:       clean
 7257:     )
 7258:   const wantsMultiLoopOnFlow0 =
```

`[lib/server/ai-tools.ts lines 7698..7778]`
```ts
 7698:       buildLoopJoin(0),
 7699:       ...coreShared,
 7700:       buildLoopSplit(1),
 7701:       ...loop2A,
 7702:       ...loop2B,
 7703:       buildLoopJoin(1),
 7704:     ]
 7705:     warnings.push(
 7706:       'Compiled deterministic 2-loop sequential Split -> Merge -> Core -> Split -> Merge topology on flows[0].'
 7707:     )
 7708:   }
 7709: 
 7710:   return warnings
 7711: }
 7712: 
 7713: export function validateAdvancedSplitSaveInvariants(
 7714:   rawSpec: Record<string, unknown>,
 7715:   userText: string
 7716: ): string | undefined {
 7717:   if (!rawSpec || typeof rawSpec !== 'object') return undefined
 7718:   const flows = rawSpec.flows
 7719:   if (!Array.isArray(flows) || flows.length === 0) return undefined
 7720:   const clean = stripPresetContext(userText || '').trim()
 7721:   if (!clean) return undefined
 7722: 
 7723:   const topo = String(rawSpec.topology ?? '').trim().toLowerCase()
 7724:   const isWdw =
 7725:     topo === 'wdw' ||
 7726:     /\b(?:w\/d\/w|wdw|wet\s*\/\s*dry\s*\/\s*wet|3[-\s]*bus\s+(?:kill[-\s]*dry|wet|wdw))\b/i.test(clean)
 7727:   if (isWdw) return undefined
 7728: 
 7729:   const wantsMultiInputs =
 7730:     /\b(?:dual[-\s]*inputs?|(?:2|3|4|two|three|four)\s+independent\s+(?:host\s+)?(?:inputs?|paths?|buses)|multi[-\s]*input|gig\s*performer|path\s*[12]b\s+(?:host\s+)?input)\b/i.test(
 7731:       clean
 7732:     )
 7733:   if (wantsMultiInputs) return undefined
 7734: 
 7735:   const wantsSuperSerial =
 7736:     /\b(?:24[-\s]*blocks?|48[-\s]*blocks?|super[-\s]*serial)\b/i.test(clean)
 7737:   if (wantsSuperSerial) return undefined
 7738: 
 7739:   const isSplitBlock = (b: Record<string, unknown> | undefined): boolean => {
 7740:     if (!b || typeof b !== 'object') return false
 7741:     if (String(b.type ?? '').toLowerCase() === 'split') return true
 7742:     return normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit')
 7743:   }
 7744:   const isJoinBlock = (b: Record<string, unknown> | undefined): boolean => {
 7745:     if (!b || typeof b !== 'object') return false
 7746:     if (String(b.type ?? '').toLowerCase() === 'join') return true
 7747:     return normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin'
 7748:   }
 7749:   const isAmpBlock = (b: Record<string, unknown> | undefined): boolean => {
 7750:     if (!b || typeof b !== 'object') return false
 7751:     if (String(b.type ?? '').toLowerCase() === 'amp') return true
 7752:     return getModel(String(b.modelId ?? ''))?.category === 'amp'
 7753:   }
 7754: 
 7755:   const wantsMultiLoop =
 7756:     /\b(?:(?:multiple|two|2|dual)\s+sequential\s+splits?|(?:multiple|two|2|dual)\s+split\s*(?:\/|and|->|to)\s*(?:merge|join)s?(?:\s+loops?|\s+paths?|\s+stages?)?|create\s+multiple\s+splits|more\s+than\s+one\s+split|additional\s+split(?:\/merge)?|split\s*1\b[\s\S]{0,260}\bsplit\s*2|(?:merge|join)\s*1\b[\s\S]{0,260}(?:merge|join)\s*2|first\s+split\b[\s\S]{0,260}(?:second|another|next)\s+split)\b/i.test(
 7757:       clean
 7758:     )
 7759:   const wantsMultiLoopOnFlow0 =
 7760:     wantsMultiLoop &&
 7761:     (!/\b(?:path|flow)\s*2[ab]?\b/i.test(clean) ||
 7762:       /\b(?:on\s+(?:path\s*1|one\s+path|a\s+single\s+path|the\s+same\s+path)|single[-\s]*path)\b/i.test(
 7763:         clean
 7764:       ))
 7765: 
 7766:   const wantsOneIntoTwo =
 7767:     /\b(?:1[-\s]*into[-\s]*2|one[-\s]*into[-\s]*two|unmerged\s+(?:parallel\s+)?split|unjoined\s+(?:parallel\s+)?split)\b/i.test(
 7768:       clean
 7769:     ) ||
 7770:     (/\b(?:omit|without|no)\s+(?:a\s+|any\s+|the\s+)?(?:merge|join|mixer|P35_AppDSPJoin)\b/i.test(clean) &&
 7771:       /\b(?:split|parallel|path\s*1?b)\b/i.test(clean)) ||
 7772:     /\bseparate\s+path\s*(?:1?a)\s+(?:and|&)\s+(?:path\s*)?(?:1?b)\s+(?:host\s+)?outputs?\b/i.test(
 7773:       clean
 7774:     )
 7775: 
 7776:   // ── A. 1-into-2 Unmerged Parallel Split Invariants ──
 7777:   if (wantsOneIntoTwo && !wantsMultiLoop) {
 7778:     const f0 = (flows[0] && typeof flows[0] === 'object' ? flows[0] : {}) as Record<string, unknown>
```

`[lib/server/ai-tools.ts lines 7899..7979]`
```ts
 7899:     }
 7900: 
 7901:     for (let loopIdx = 0; loopIdx < closedSpans.length; loopIdx++) {
 7902:       const [sIdx, jIdx] = closedSpans[loopIdx]
 7903:       const span = blocks.slice(sIdx + 1, jIdx)
 7904:       const p1InSpan = span.filter((b) => Number(b.path ?? 0) === 1)
 7905:       if (span.length === 0 || p1InSpan.length === 0) {
 7906:         return `Multi-loop Split/Merge invariant failed on flows[${fi}] Loop ${loopIdx + 1}: no Path B (path: 1) blocks were placed between Split (index ${sIdx}) and P35_AppDSPJoin (index ${jIdx}). Re-call generate_helix_preset placing parallel Branch B blocks (with path: 1) inside every Split -> P35_AppDSPJoin loop.`
 7907:       }
 7908:     }
 7909:   }
 7910: 
 7911:   return undefined
 7912: }
 7913: 
 7914: export function applyGenerateHelixPreset(
 7915:   input: Record<string, unknown>,
 7916:   opts: ModifyHelixTemplateOptions,
 7917:   onHspGenerated?: (hsp: HspResult) => void
 7918: ): Record<string, unknown> {
 7919:   const lockedGenBlock = guardLockedGenerateHelixPreset(opts)
 7920:   if (lockedGenBlock) {
 7921:     return lockedGenBlock
 7922:   }
 7923:   const isLocal = opts.provider === 'local'
 7924:   const targetVersion = opts.targetVersion || getDefaultVersion()
 7925:   const rawSpec = input as unknown as HighLevelPresetSpec
 7926:   const spec = structuredClone(rawSpec)
 7927:   if (typeof (spec as unknown as { flows?: unknown }).flows === 'string') {
 7928:     const rawFlowsVal = (spec as unknown as { flows?: unknown }).flows
 7929:     const parsedFlows =
 7930:       parseLenientJsonArray(rawFlowsVal) ?? extractBalancedJsonArray(rawFlowsVal)
 7931:     if (Array.isArray(parsedFlows)) {
 7932:       spec.flows = parsedFlows as HighLevelPresetSpec['flows']
 7933:     }
 7934:   }
 7935:   if (Array.isArray(spec.flows)) {
 7936:     for (const fl of spec.flows) {
 7937:       if (!fl || typeof fl !== 'object') continue
 7938:       const flRec = fl as unknown as Record<string, unknown>
 7939:       if (typeof flRec.inputModelId === 'string' && /^(?:C63|P35)_Output/i.test(flRec.inputModelId)) {
 7940:         if (typeof flRec.outputModelId !== 'string' || !flRec.outputModelId.trim()) {
 7941:           flRec.outputModelId = flRec.inputModelId
 7942:         }
 7943:         flRec.inputModelId = 'C63_InputNone'
 7944:       }
 7945:     }
 7946:   }
 7947:   const genUserIntentText =
 7948:     opts.messages && opts.messages.length > 0
 7949:       ? opts.messages
 7950:           .filter((m) => m.role === 'user')
 7951:           .slice(-2)
 7952:           .map((m) => stripPresetContext(m.content))
 7953:           .join('\n')
 7954:       : stripPresetContext(opts.latestUserMessage ?? '')
 7955:   const userWantsWdw = userRequestsWdwTopology(genUserIntentText)
 7956:   if (spec.topology === 'wdw' && !userWantsWdw) {
 7957:     spec.topology = 'standard'
 7958:   }
 7959:   if (!spec.topology && userWantsWdw) {
 7960:     spec.topology = 'wdw'
 7961:   }
 7962:   const wantsPath1IntoPath2 =
 7963:     !userWantsWdw &&
 7964:     (/\b(?:path\s*1|flow\s*1)\b[\s\S]{0,60}\b(?:into|to|feeds?)\b[\s\S]{0,40}\b(?:path\s*2|flow\s*2)\b/i.test(
 7965:       genUserIntentText
 7966:     ) ||
 7967:       /\bbridged?\s+(?:onto|into|to)\s+(?:path|flow)\s*2[ab]?\b/i.test(genUserIntentText))
 7968:   if (wantsPath1IntoPath2 && Array.isArray(spec.flows) && spec.flows.length >= 2) {
 7969:     const f0Rec = spec.flows[0] as unknown as Record<string, unknown>
 7970:     const f1Rec = spec.flows[1] as unknown as Record<string, unknown>
 7971:     if (!f0Rec.outputModelId || String(f0Rec.outputModelId) === 'C63_OutputHost') {
 7972:       f0Rec.outputModelId = 'P35_OutputPath2A'
 7973:     }
 7974:     if (String(f1Rec.inputModelId ?? '') === 'C63_InputHost') {
 7975:       f1Rec.inputModelId = 'C63_InputNone'
 7976:     }
 7977:   }
 7978:   if (spec.topology === 'wdw') {
 7979:     const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
```

`[lib/server/ai-tools.ts lines 8319..8399]`
```ts
 8319:         }
 8320:       }
 8321:     }
 8322:   }
 8323: 
 8324:   // Fix 3a: Auto-complete missing Split / Join & consolidate shared post-join Cab on flows[0] (Cases 2 & 4)
 8325:   const wantsExplicitJoin =
 8326:     !/\b(?:omit|without|no)\s+(?:merge|join)\b|\b1-into-2\b/i.test(genUserIntentText) &&
 8327:     (/\b(?:merg(?:e|ed|ing)\b|join(?:ed|ing)?\b|P35_AppDSPJoin)\b/i.test(genUserIntentText) ||
 8328:       /^(?:parallel_join|parallel_split_join)$/i.test(String(spec.topology ?? '')))
 8329:   const wantsSharedPostJoinCab =
 8330:     /\b(?:merg(?:e|ed|ing)|join(?:ed|ing)?|P35_AppDSPJoin)\b[^.\n]{0,90}\b(?:into\s+(?:a\s+|an\s+|the\s+)?(?:shared\s+|stereo\s+|dual\s+)*(?:\d+x\d+\s+)?[\w\s-]{0,25}?cabs?\b)|\bshared\s+(?:post[-\s]*(?:join|merge)\s+)?(?:dual\s+)?cabs?\b/i.test(
 8331:       genUserIntentText
 8332:     )
 8333: 
 8334:   // Fix 3-canonical: Deterministic Role-Based Single-Instrument Parallel Split -> Branch A/B -> Join -> Shared Cab -> Post-FX Compiler
 8335:   if (
 8336:     Array.isArray(spec.flows) &&
 8337:     spec.flows.length >= 1 &&
 8338:     !userWantsWdw &&
 8339:     !userExplicitlyWantsDualInputs &&
 8340:     (wantsExplicitSplit || /^parallel_split_join$/i.test(String(spec.topology ?? ''))) &&
 8341:     wantsExplicitJoin
 8342:   ) {
 8343:     const cf0 = spec.flows[0]
 8344:     if (cf0 && Array.isArray(cf0.blocks)) {
 8345:       const isCSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8346:         Boolean(
 8347:           b &&
 8348:             (b.type === 'split' ||
 8349:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 8350:         )
 8351:       const isCJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8352:         Boolean(
 8353:           b &&
 8354:             (b.type === 'join' ||
 8355:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 8356:         )
 8357:       const getCCat = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8358:         String(getModel(b?.modelId ?? '')?.category ?? b?.type ?? '').toLowerCase()
 8359:       const isCAmp = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8360:         Boolean(b && (b.type === 'amp' || getCCat(b) === 'amp'))
 8361:       const isCCab = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 8362:         Boolean(b && (b.type === 'cab' || getCCat(b) === 'cab'))
 8363: 
 8364:       const splitCount = cf0.blocks.filter(isCSplit).length
 8365:       const joinCount = cf0.blocks.filter(isCJoin).length
 8366:       if (splitCount <= 1 && joinCount <= 1) {
 8367:         let mutatedCanonical = false
 8368:         if (cf0.path1InputModelId) {
 8369:           delete cf0.path1InputModelId
 8370:           delete cf0.path1InputParams
 8371:           mutatedCanonical = true
 8372:         }
 8373:         if (spec.flows.length === 1) {
 8374:           if (cf0.path1OutputModelId) {
 8375:             delete cf0.path1OutputModelId
 8376:             delete cf0.path1OutputParams
 8377:             mutatedCanonical = true
 8378:           }
 8379:           cf0.outputModelId = 'C63_OutputHost'
 8380:           if (spec.topology !== 'parallel_join') {
 8381:             spec.topology = 'parallel_join'
 8382:             mutatedCanonical = true
 8383:           }
 8384:         }
 8385: 
 8386:         // 1. Guarantee Split block exists before parallel branches (even when path:1 has 0 blocks & only 1 amp was emitted)
 8387:         let csIdx = cf0.blocks.findIndex(isCSplit)
 8388:         if (csIdx < 0) {
 8389:           const splitPref = parseRequestedWdwSplitPreference(genUserIntentText)
 8390:           const splitModelId =
 8391:             splitPref.flow0SplitModelId ??
 8392:             (/\b(?:crossover|x-?over)\b/i.test(genUserIntentText)
 8393:               ? 'P35_AppDSPSplitXOver'
 8394:               : /\bsplit\s*a\/b\b/i.test(genUserIntentText)
 8395:                 ? 'P35_AppDSPSplitAB'
 8396:                 : /\bdynamic\s+split|split\s+dynamic\b/i.test(genUserIntentText)
 8397:                   ? 'P35_AppDSPSplitDyn'
 8398:                   : 'P35_AppDSPSplitY')
 8399:           const firstP1 = cf0.blocks.findIndex((b) => b && b.path === 1)
```

`[lib/server/ai-tools.ts lines 9052..9132]`
```ts
 9052:           }
 9053:         }
 9054: 
 9055:         if (changedParallelSpan) {
 9056:           for (const b of f0.blocks) {
 9057:             if (b) delete b.position
 9058:           }
 9059:           whammyPreWarnings.push(
 9060:             'Normalized parallel Split..Join dual-amp span (moved Path 1A amp inside Split and deduplicated shared post-join Cab/FX).'
 9061:           )
 9062:         }
 9063:       }
 9064:     }
 9065:   }
 9066: 
 9067:   // Fix 2: Canonical 2-Flow True 3-Bus Kill-Dry W/D/W Compiler (Case 3 live trace)
 9068:   if (spec.topology === 'wdw' && userWantsWdw && Array.isArray(spec.flows) && spec.flows.length === 2) {
 9069:     const f0 = spec.flows[0]
 9070:     const f1 = spec.flows[1]
 9071:     if (f0 && f1 && Array.isArray(f0.blocks) && Array.isArray(f1.blocks)) {
 9072:       const isWdwEndpoint = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9073:         Boolean(b && /^(?:P35|C63)_(?:Output|Input)/i.test(normalizeRoutingModelAlias(String(b.modelId ?? ''))))
 9074:       const isWdwSplit = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9075:         Boolean(
 9076:           b &&
 9077:             (b.type === 'split' ||
 9078:               normalizeRoutingModelAlias(String(b.modelId ?? '')).startsWith('P35_AppDSPSplit'))
 9079:         )
 9080:       const isWdwJoin = (b: HighLevelPresetSpec['flows'][number]['blocks'][number] | undefined) =>
 9081:         Boolean(
 9082:           b &&
 9083:             (b.type === 'join' ||
 9084:               normalizeRoutingModelAlias(String(b.modelId ?? '')) === 'P35_AppDSPJoin')
 9085:         )
 9086: 
 9087:       f0.blocks = f0.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9088:       f1.blocks = f1.blocks.filter((b) => Boolean(b) && !isWdwEndpoint(b))
 9089: 
 9090:       const rawF0Out = normalizeRoutingModelAlias(String(f0.outputModelId ?? ''))
 9091:       const rawF0P1Out = normalizeRoutingModelAlias(String(f0.path1OutputModelId ?? ''))
 9092:       const resolvedWdwBridge = rawF0P1Out.startsWith('P35_OutputPath2')
 9093:         ? rawF0P1Out
 9094:         : rawF0Out.startsWith('P35_OutputPath2')
 9095:           ? rawF0Out
 9096:           : 'P35_OutputPath2A'
 9097:       delete f0.path1InputModelId
 9098:       delete f0.path1InputParams
 9099:       f0.outputModelId = 'C63_OutputHost'
 9100:       f0.path1OutputModelId = resolvedWdwBridge
 9101: 
 9102:       const f0CabIdx = f0.blocks.findIndex(
 9103:         (b) => b && (b.type === 'cab' || getModel(b.modelId)?.category === 'cab')
 9104:       )
 9105:       const f0AmpIdx = f0.blocks.findIndex(
 9106:         (b) => b && (b.type === 'amp' || getModel(b.modelId)?.category === 'amp')
 9107:       )
 9108:       const f0Pivot = f0CabIdx >= 0 ? f0CabIdx : f0AmpIdx
 9109:       if (f0Pivot >= 0) {
 9110:         const hoistedDryWet: HighLevelPresetSpec['flows'][number]['blocks'] = []
 9111:         f0.blocks = f0.blocks.filter((b, idx) => {
 9112:           if (idx <= f0Pivot || !b) return true
 9113:           const cat = String(getModel(b.modelId)?.category ?? '').toLowerCase()
 9114:           if ((cat === 'delay' || cat === 'reverb') && b.modelId !== 'VIC_DelayPolySustain') {
 9115:             hoistedDryWet.push({ ...b })
 9116:             return false
 9117:           }
 9118:           return true
 9119:         })
 9120:         if (hoistedDryWet.length > 0) {
 9121:           f1.blocks.push(...hoistedDryWet)
 9122:         }
 9123:       }
 9124: 
 9125:       let hasUnclosedF0Split = false
 9126:       for (const b of f0.blocks) {
 9127:         if (isWdwSplit(b)) hasUnclosedF0Split = true
 9128:         else if (isWdwJoin(b)) hasUnclosedF0Split = false
 9129:       }
 9130:       if (!hasUnclosedF0Split) {
 9131:         f0.blocks.push({
 9132:           modelId: spec.flow0SplitModelId ?? 'P35_AppDSPSplitY',
```

`[lib/server/ai-tools.ts lines 11522..11822]`
```ts
11522:     } else {
11523:       finalText =
11524:         'Unable to complete preset generation within the turn limit. Try a more specific prompt or check the selected model.'
11525:     }
11526:   }
11527: 
11528:   return {
11529:     message: sanitizeUnlockedSummaryText(finalText, opts.lockStructure),
11530:     ...(generatedHsp ? { hsp: generatedHsp } : {}),
11531:     ...(collectedSources.length > 0 ? { sources: collectedSources } : {}),
11532:   }
11533: }
11534: 
11535: const RETIRED_GEMINI_MODEL_RE = /^(?:models\/)?gemini-(?:1\.|2\.[05])/i
11536: 
11537: export function normalizeCloudModelForProvider(provider: AiProvider, rawModel?: string): string {
11538:   const cleaned = (rawModel ?? '').trim().replace(/^models\//i, '')
11539:   if (provider === 'gemini') {
11540:     if (!cleaned || RETIRED_GEMINI_MODEL_RE.test(cleaned)) {
11541:       return 'gemini-3.5-flash-lite'
11542:     }
11543:     return cleaned
11544:   }
11545:   if (provider === 'anthropic') {
11546:     return cleaned || 'claude-sonnet-4-6'
11547:   }
11548:   if (provider === 'openai') {
11549:     return cleaned || 'gpt-5-mini'
11550:   }
11551:   return cleaned || 'qwen3.5'
11552: }
11553: 
11554: export function getCloudModelFallbackChain(provider: AiProvider, primaryModel: string): string[] {
11555:   const normPrimary = normalizeCloudModelForProvider(provider, primaryModel)
11556:   const defaults: Record<AiProvider, string[]> = {
11557:     gemini: ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'],
11558:     openai: ['gpt-5-mini', 'gpt-4.1-mini', 'gpt-4.1'],
11559:     anthropic: ['claude-sonnet-4-6', 'claude-haiku-4-5'],
11560:     local: [],
11561:   }
11562:   const seen = new Set<string>()
11563:   const out: string[] = []
11564:   for (const cand of [normPrimary, ...defaults[provider]]) {
11565:     const m = normalizeCloudModelForProvider(provider, cand)
11566:     if (m && !seen.has(m)) {
11567:       seen.add(m)
11568:       out.push(m)
11569:     }
11570:   }
11571:   return out
11572: }
11573: 
11574: export interface CloudErrorClassification {
11575:   shouldRetrySameModel: boolean
11576:   shouldFallbackModel: boolean
11577:   shouldFallbackProvider: boolean
11578:   statusCode?: number
11579:   reason: string
11580: }
11581: 
11582: export function classifyCloudFallbackError(err: unknown): CloudErrorClassification {
11583:   const errObj = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>
11584:   const msg = err instanceof Error ? err.message : String(err ?? '')
11585:   let statusCode: number | undefined =
11586:     typeof errObj.status === 'number'
11587:       ? errObj.status
11588:       : typeof errObj.statusCode === 'number'
11589:         ? errObj.statusCode
11590:         : undefined
11591:   if (statusCode === undefined) {
11592:     const codeMatch =
11593:       /"code"\s*:\s*(4\d\d|5\d\d)\b/.exec(msg) ??
11594:       /\bAPI error \((4\d\d|5\d\d)\)/i.exec(msg) ??
11595:       /\bstatus(?:Code)?[:=\s]+(4\d\d|5\d\d)\b/i.exec(msg)
11596:     if (codeMatch) statusCode = Number(codeMatch[1])
11597:   }
11598: 
11599:   const isRateOrQuotaText =
11600:     /resource_exhausted|rate[\s_-]*limit|too many requests|quota|overloaded|high demand|capacity|busy|temporarily unavailable|overloaded_error/i.test(
11601:       msg
11602:     )
11603:   const isAuthError =
11604:     statusCode === 401 ||
11605:     (statusCode === 403 && !isRateOrQuotaText) ||
11606:     /api_key_invalid|invalid[\s_-]*(?:x-)?api[\s_-]*key|incorrect api key|authentication_error|api key not valid|unauthorized/i.test(
11607:       msg
11608:     )
11609:   if (isAuthError) {
11610:     return {
11611:       shouldRetrySameModel: false,
11612:       shouldFallbackModel: false,
11613:       shouldFallbackProvider: true,
11614:       statusCode,
11615:       reason: 'auth_error',
11616:     }
11617:   }
11618: 
11619:   const isModelUnavailable =
11620:     statusCode === 404 ||
11621:     /not_found|no longer available|model_not_found|does not exist|unsupported model|is not found for api version/i.test(
11622:       msg
11623:     )
11624:   if (isModelUnavailable) {
11625:     return {
11626:       shouldRetrySameModel: false,
11627:       shouldFallbackModel: true,
11628:       shouldFallbackProvider: true,
11629:       statusCode: statusCode ?? 404,
11630:       reason: 'model_unavailable',
11631:     }
11632:   }
11633: 
11634:   const isHardQuota =
11635:     /exceeded your current quota|insufficient_quota|billing_hard_limit|generaterequestsperday|perday|daily limit/i.test(
11636:       msg
11637:     )
11638:   if (isHardQuota) {
11639:     return {
11640:       shouldRetrySameModel: false,
11641:       shouldFallbackModel: true,
11642:       shouldFallbackProvider: true,
11643:       statusCode: statusCode ?? 429,
11644:       reason: 'quota_exhausted',
11645:     }
11646:   }
11647: 
11648:   const isBusyOrTransient =
11649:     (statusCode !== undefined && [408, 429, 500, 502, 503, 504, 529].includes(statusCode)) ||
11650:     isRateOrQuotaText ||
11651:     /unavailable|internal error|bad gateway|gateway timeout|fetch failed|etimedout|econnreset/i.test(
11652:       msg
11653:     )
11654:   if (isBusyOrTransient) {
11655:     return {
11656:       shouldRetrySameModel: true,
11657:       shouldFallbackModel: true,
11658:       shouldFallbackProvider: true,
11659:       statusCode,
11660:       reason: 'provider_busy',
11661:     }
11662:   }
11663: 
11664:   return {
11665:     shouldRetrySameModel: false,
11666:     shouldFallbackModel: false,
11667:     shouldFallbackProvider: false,
11668:     statusCode,
11669:     reason: 'non_retriable',
11670:   }
11671: }
11672: 
11673: async function dispatchSingleProviderChat(opts: RunChatOptions): Promise<RunChatResult> {
11674:   if (opts.provider === 'anthropic') return runAnthropicChat(opts)
11675:   if (opts.provider === 'openai' || opts.provider === 'local') return runOpenAIChat(opts)
11676:   return runGeminiChat(opts)
11677: }
11678: 
11679: export async function executeCloudChatWithFallback(
11680:   opts: RunChatOptions,
11681:   runnerOverride?: (attemptOpts: RunChatOptions) => Promise<RunChatResult>
11682: ): Promise<RunChatResult> {
11683:   const runner = runnerOverride ?? dispatchSingleProviderChat
11684:   const primaryModel = normalizeCloudModelForProvider(opts.provider, opts.model)
11685:   const normalizedBaseOpts: RunChatOptions = { ...opts, model: primaryModel }
11686: 
11687:   if (opts.provider === 'local' || opts.enableCloudFallback === false) {
11688:     const directRes = await runner(normalizedBaseOpts)
11689:     return {
11690:       ...directRes,
11691:       activeProvider: opts.provider,
11692:       activeModel: primaryModel,
11693:       fallbackUsed: false,
11694:     }
11695:   }
11696: 
11697:   const candidates: CloudFallbackTarget[] = []
11698:   const seenKey = new Set<string>()
11699:   const pushCandidate = (t: CloudFallbackTarget) => {
11700:     if (t.provider !== 'local' && !t.apiKey?.trim()) return
11701:     const normM =
11702:       t.provider === 'local'
11703:         ? t.model.trim() || 'qwen3.5'
11704:         : normalizeCloudModelForProvider(t.provider, t.model)
11705:     const key = `${t.provider}::${normM}`
11706:     if (!seenKey.has(key)) {
11707:       seenKey.add(key)
11708:       candidates.push({ ...t, model: normM })
11709:     }
11710:   }
11711: 
11712:   for (const m of getCloudModelFallbackChain(opts.provider, primaryModel)) {
11713:     pushCandidate({ provider: opts.provider, model: m, apiKey: opts.apiKey })
11714:   }
11715:   for (const sec of opts.secondaryTargets ?? []) {
11716:     if (sec.provider === 'local') {
11717:       pushCandidate({
11718:         provider: 'local',
11719:         model: sec.model,
11720:         apiKey: sec.apiKey || 'local-llm',
11721:         localBaseUrl: sec.localBaseUrl,
11722:       })
11723:     } else {
11724:       for (const m of getCloudModelFallbackChain(sec.provider, sec.model)) {
11725:         pushCandidate({ provider: sec.provider, model: m, apiKey: sec.apiKey })
11726:       }
11727:     }
11728:   }
11729: 
11730:   const fallbackEvents: CloudFallbackEvent[] = []
11731:   const retryDelay = typeof opts.retryDelayMs === 'number' ? Math.max(0, opts.retryDelayMs) : 1200
11732:   let idx = 0
11733:   let lastError: unknown
11734: 
11735:   while (idx < candidates.length) {
11736:     const cand = candidates[idx]
11737:     const attemptOpts: RunChatOptions = {
11738:       ...normalizedBaseOpts,
11739:       provider: cand.provider,
11740:       model: cand.model,
11741:       apiKey: cand.apiKey,
11742:       ...(cand.provider === 'local' && cand.localBaseUrl ? { localBaseUrl: cand.localBaseUrl } : {}),
11743:     }
11744: 
11745:     let retriedSame = false
11746:     while (true) {
11747:       try {
11748:         const res = await runner(attemptOpts)
11749:         return {
11750:           ...res,
11751:           activeProvider: cand.provider,
11752:           activeModel: cand.model,
11753:           fallbackUsed: fallbackEvents.length > 0,
11754:           ...(fallbackEvents.length > 0 ? { fallbackEvents } : {}),
11755:         }
11756:       } catch (err) {
11757:         lastError = err
11758:         const cls = classifyCloudFallbackError(err)
11759:         if (cls.shouldRetrySameModel && !retriedSame) {
11760:           retriedSame = true
11761:           console.log(
11762:             `[chat-fallback] ${cand.provider}/${cand.model} busy (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> retrying in ${retryDelay}ms`
11763:           )
11764:           if (retryDelay > 0) {
11765:             await new Promise((r) => setTimeout(r, retryDelay))
11766:           }
11767:           opts.onFallbackAttemptReset?.()
11768:           continue
11769:         }
11770: 
11771:         let nextIdx = -1
11772:         if (cls.shouldFallbackModel) {
11773:           if (idx + 1 < candidates.length) nextIdx = idx + 1
11774:         } else if (cls.shouldFallbackProvider) {
11775:           for (let j = idx + 1; j < candidates.length; j++) {
11776:             if (candidates[j].provider !== cand.provider) {
11777:               nextIdx = j
11778:               break
11779:             }
11780:           }
11781:         }
11782: 
11783:         if (nextIdx < 0) {
11784:           throw err
11785:         }
11786: 
11787:         const nextCand = candidates[nextIdx]
11788:         const ev: CloudFallbackEvent = {
11789:           fromProvider: cand.provider,
11790:           fromModel: cand.model,
11791:           toProvider: nextCand.provider,
11792:           toModel: nextCand.model,
11793:           reason: cls.reason,
11794:           ...(cls.statusCode !== undefined ? { statusCode: cls.statusCode } : {}),
11795:         }
11796:         fallbackEvents.push(ev)
11797:         console.log(
11798:           `[chat-fallback] ${cand.provider}/${cand.model} unavailable (${cls.reason}${cls.statusCode ? ` HTTP ${cls.statusCode}` : ''}) -> switching to ${nextCand.provider}/${nextCand.model}`
11799:         )
11800:         opts.onFallbackAttemptReset?.()
11801:         idx = nextIdx
11802:         break
11803:       }
11804:     }
11805:   }
11806: 
11807:   throw lastError instanceof Error ? lastError : new Error('All configured AI models failed')
11808: }
11809: 
11810: export async function runChat(opts: RunChatOptions): Promise<RunChatResult> {
11811:   const res = await executeCloudChatWithFallback(opts)
11812: 
11813:   if (res.hsp?.summary) {
11814:     const latestUserText = stripPresetContext(
11815:       [...opts.messages].reverse().find((m) => m.role === 'user')?.content ?? ''
11816:     )
11817:     res.message = ensureUsageNotesInAssistantMessage(res.message, res.hsp.summary, latestUserText, {
11818:       isFreshGenerate: !opts.currentPresetDocument,
11819:     })
11820:   }
11821:   return res
11822: }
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

### `scripts/verify-helix-e2e.ts` Slices (total 6202 lines)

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

`[scripts/verify-helix-e2e.ts lines 5115..5195]`
```ts
 5115:   const qltP1Amp = qltF0.find((b) => b.type === 'amp' && b.path === 1)
 5116:   const qltCab = qltF0.find((b) => b.type === 'cab')
 5117:   const qltChorus = qltF0.find((b) => /chorus/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5118:   const qltDelay = qltF0.find((b) => /delay|echo/i.test(b.slot?.[0]?.model ?? '') && (b.slot?.[0]?.model ?? '').endsWith('Stereo'))
 5119:   assert(
 5120:     queenLiveTraceRes.ok === true &&
 5121:       qltInputs.length === 1 &&
 5122:       Boolean(qltSplit && qltJoin && qltP0Amp && qltP1Amp && qltCab && qltChorus && qltDelay) &&
 5123:       qltP0Amp!.slot?.[0]?.model === 'HD2_AmpEssexA30' &&
 5124:       qltP1Amp!.slot?.[0]?.model === 'HD2_AmpA30FawnBrt' &&
 5125:       qltCab!.position > qltJoin!.position &&
 5126:       qltChorus!.position > qltCab!.position &&
 5127:       qltDelay!.position > qltCab!.position,
 5128:     `Expected canonical Split..Join compiler to fix all 5 Case 2 live assertions (inputs=${qltInputs.length} p0Amp=${qltP0Amp?.slot?.[0]?.model} p1Amp=${qltP1Amp?.slot?.[0]?.model} joinPos=${qltJoin?.position} cabPos=${qltCab?.position})`
 5129:   )
 5130:   console.log('[PASS] Canonical Parallel Split..Join Compiler: single InputHost, recovered inspected 2nd amp (A30 Fawn Brt), & post-join Dual Cab + Stereo Chorus/Delay')
 5131: 
 5132:   // ── Verify Pre-Save Retry Invariants for 1-into-2 Unmerged Splits & Multi-Loop Sequential Splits ──
 5133:   const validOneIntoTwoErr = validateAdvancedSplitSaveInvariants(
 5134:     {
 5135:       name: 'Stereo 1-into-2 Dual Rig',
 5136:       flows: [
 5137:         {
 5138:           outputModelId: 'C63_OutputHost',
 5139:           path1OutputModelId: 'C63_OutputHost',
 5140:           blocks: [
 5141:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', path: 0 },
 5142:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5143:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5144:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5145:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5146:             { modelId: 'HD2_CabMicIr_2x12DoubleC12NWithPan', type: 'cab', path: 1 },
 5147:           ],
 5148:         },
 5149:       ],
 5150:     },
 5151:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5152:   )
 5153:   const badOneIntoTwoWithJoinErr = validateAdvancedSplitSaveInvariants(
 5154:     {
 5155:       name: 'Broken 1-into-2 With Join',
 5156:       flows: [
 5157:         {
 5158:           blocks: [
 5159:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5160:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5161:             { modelId: 'HD2_AmpUSDoubleNrm', type: 'amp', path: 1 },
 5162:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5163:           ],
 5164:         },
 5165:       ],
 5166:     },
 5167:     'Create a 1-into-2 split preset with separate amps on Paths A and B without Merge'
 5168:   )
 5169:   const badOneIntoTwoEmptyP1Err = validateAdvancedSplitSaveInvariants(
 5170:     {
 5171:       name: 'Broken 1-into-2 Empty Path B',
 5172:       flows: [
 5173:         {
 5174:           blocks: [
 5175:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5176:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5177:           ],
 5178:         },
 5179:       ],
 5180:     },
 5181:     'Build an unmerged split 1-into-2 rig with separate outputs'
 5182:   )
 5183:   const validMultiLoopErr = validateAdvancedSplitSaveInvariants(
 5184:     {
 5185:       name: 'Dual Sequential Split Loops',
 5186:       flows: [
 5187:         {
 5188:           blocks: [
 5189:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
 5190:             { modelId: 'HD2_DistMinotaurMono', type: 'fx', path: 0 },
 5191:             { modelId: 'HD2_DistScream808Mono', type: 'fx', path: 1 },
 5192:             { modelId: 'P35_AppDSPJoin', type: 'join', path: 0 },
 5193:             { modelId: 'HD2_AmpEssexA30', type: 'amp', path: 0 },
 5194:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', path: 0 },
 5195:             { modelId: 'P35_AppDSPSplitY', type: 'split', path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5273..5416]`
```ts
 5273:       ],
 5274:     },
 5275:     'Design a Queen Bohemian Rhapsody lead preset using a parallel Split Y on Path 1 merging back via P35_AppDSPJoin into a dual cab'
 5276:   )
 5277:   assert(
 5278:     validOneIntoTwoErr === undefined &&
 5279:       Boolean(badOneIntoTwoWithJoinErr?.includes('P35_AppDSPJoin')) &&
 5280:       Boolean(badOneIntoTwoEmptyP1Err?.includes('path:1=0')) &&
 5281:       validMultiLoopErr === undefined &&
 5282:       Boolean(badMultiLoopMissingSecondErr?.includes('1 Split(s)')) &&
 5283:       Boolean(badNestedSplitsErr?.includes('nested Split')) &&
 5284:       Boolean(badStrandedPath1Err?.includes('outside their Split..P35_AppDSPJoin span')) &&
 5285:       singleLoopNoFalsePosErr === undefined,
 5286:     `Expected 1-into-2 & multi-loop pre-save invariants to reject malformed graphs with zero false positives`
 5287:   )
 5288:   console.log('[PASS] Pre-save retry invariants: 1-into-2 unmerged splits & multi-loop sequential Split..Join graphs')
 5289: 
 5290:   // ── Regression: Exact live Case 3 W/D/W 9B trace (stringified flows w/ trailing tokens + dual P35_OutputPath2A + Path 2 Join/dup-Delay) ──
 5291:   let case3LiveHsp: HspResult | undefined
 5292:   const case3LiveRawFlows =
 5293:     '[{"inputModelId": "C63_InputHost", "inputParams": {"noiseGate": true, "threshold": -48, "decay": 0.1, "Trim": 0}, "blocks": [{"modelId": "HX2_CompressorLAStudioCompMono", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Gain": 0.45, "Mix": 0.6}}, {"modelId": "HD2_DistRamsHeadStereo", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Sustain": 0.75, "Tone": 0.6, "Level": 0.5}}, {"modelId": "Agoura_AmpWhoWatt103", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Channel": 2, "NormDrive": 0.65, "Bass": 0.55, "Mid": 0.45, "Treble": 0.65, "Presence": 0.35}}, {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "dualCabSlot": {"modelId": "HD2_CabMicIr_4x12WhoWatt100WithPan", "params": {"Pan": 1, "Delay": 0.015, "Mic": 5, "Distance": 3, "Level": -2}}, "params": {"Pan": 0.5, "Mic": 5, "Distance": 3, "Level": -2}}, {"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 5}], "outputModelId": "P35_OutputPath2A", "path1OutputModelId": "P35_OutputPath2A"}, {"inputModelId": "C63_InputNone", "blocks": [{"modelId": "P35_AppDSPSplitY", "type": "split", "enabled": true, "path": 0, "position": 1, "params": {"BalanceA": 0.5, "BalanceB": 0.5}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 0, "PanB": 1}}, {"modelId": "HD2_DelayCrissCrossStereo", "type": "fx", "enabled": true, "path": 0, "position": 3, "params": {"SyncSelect1": 8, "TempoSync1": true, "FeedbackA": 0.35, "Mix": 0.45, "Level": -3, "PanA": 1, "PanB": 0}}, {"modelId": "P35_AppDSPJoin", "type": "join", "enabled": true, "path": 0, "position": 4, "params": {"A Level": -3, "B Level": -3, "Level": 0, "A Pan": 0.5, "B Pan": 0.5}}, {"modelId": "VIC_ReverbDynAmbienceStereo", "type": "fx", "enabled": true, "path": 0, "position": 5, "params": {"Mix": 0.6, "PreDelay": 0.045, "Decay": 2.8, "RoomSize": 1, "Level": -4}}, {"modelId": "P35_OutputHost", "type": "amp", "enabled": true, "path": 0, "position": 6}], "inputModelId": "C63_InputNone", "outputModelId": "P35_OutputHost"}], "path1OutputModelId": "P35_OutputPath2A", "outputModelId": "P35_OutputHost"}]'
 5294:   const case3LiveRes = applyGenerateHelixPreset(
 5295:     {
 5296:       name: 'Comfortably Numb — W/D/W Solo',
 5297:       tempo: 63,
 5298:       topology: 'wdw',
 5299:       flows: case3LiveRawFlows as unknown as HighLevelPresetSpec['flows'],
 5300:     },
 5301:     {
 5302:       lockStructure: false,
 5303:       targetVersion: '1.3.3.1',
 5304:       provider: 'local',
 5305:       inspectedModelIds: [
 5306:         'Agoura_AmpWhoWatt103',
 5307:         'HD2_CabMicIr_4x12WhoWatt100WithPan',
 5308:         'HX2_CompressorLAStudioCompMono',
 5309:         'HD2_DistRamsHeadStereo',
 5310:         'HD2_DelayCrissCrossStereo',
 5311:         'VIC_ReverbDynAmbienceStereo',
 5312:       ],
 5313:       latestUserMessage:
 5314:         'Create a Pink Floyd "Comfortably Numb" solo preset at 63 BPM using a true 3-bus Kill-Dry Wet/Dry/Wet (W/D/W) architecture: Path 1A dry core with a compressor, Big Muff style fuzz, Hiwatt DR-103 amp, and 4x12 Hiwatt Fane cab feeding Host Output, while Path 1B bridges via P35_OutputPath2A into Path 2 with a Split Y feeding two 100% wet (Mix 1.0) stereo ambient buses (quad-tap/modulated stereo delay on Path 2A and lush hall reverb on Path 2B).',
 5315:     },
 5316:     (hsp) => {
 5317:       case3LiveHsp = hsp
 5318:     }
 5319:   )
 5320:   const c3Flows = case3LiveHsp?.document?.preset.flow ?? []
 5321:   const c3AllBlocks = c3Flows.flatMap((fl, fi) =>
 5322:     Object.values(fl ?? {}).map((b) => ({ fi, ...b }))
 5323:   )
 5324:   const c3HostOuts = c3AllBlocks.filter((b) => b.slot?.some((s) => s.model === 'C63_OutputHost'))
 5325:   const c3HasBridge = c3AllBlocks.some(
 5326:     (b) => b.fi === 0 && b.slot?.some((s) => /^P35_OutputPath2A/.test(s.model ?? ''))
 5327:   )
 5328:   const c3F1Blocks = c3AllBlocks.filter((b) => b.fi === 1)
 5329:   const c3F1HasJoin = c3F1Blocks.some((b) => b.slot?.some((s) => s.model === 'P35_AppDSPJoin'))
 5330:   const c3F1Wet = c3F1Blocks.filter(
 5331:     (b) => b.type === 'fx' && b.slot?.some((s) => /Delay|Reverb/i.test(s.model ?? ''))
 5332:   )
 5333:   const c3AllMix1 =
 5334:     c3F1Wet.length === 2 &&
 5335:     c3F1Wet.every((b) =>
 5336:       (b.slot ?? []).every((s) => {
 5337:         const mv = s.params?.Mix
 5338:         const num = mv && typeof mv === 'object' && 'value' in mv ? mv.value : mv
 5339:         return num === 1
 5340:       })
 5341:     )
 5342:   assert(
 5343:     case3LiveRes.ok === true &&
 5344:       c3Flows.length === 2 &&
 5345:       c3HostOuts.length === 3 &&
 5346:       c3HasBridge &&
 5347:       !c3F1HasJoin &&
 5348:       c3AllMix1,
 5349:     `Expected Case 3 live W/D/W trace to compile 3 C63_OutputHost buses + Mix=1.0 dual wet buses (flows=${c3Flows.length} outs=${c3HostOuts.length} bridge=${c3HasBridge} join=${c3F1HasJoin} mix1=${c3AllMix1})`
 5350:   )
 5351:   console.log('[PASS] Canonical 2-Flow 3-Bus Kill-Dry W/D/W Compiler: balanced stringified-flows recovery, 3 Host buses, & Mix=1.0 dual wet buses (Case 3)')
 5352: 
 5353:   // ── Verify Deterministic Compilation for 1-into-2 Unmerged Splits & 2-Loop Sequential Splits ──
 5354:   let detOneIntoTwoHsp: HspResult | undefined
 5355:   const detOneIntoTwoPrompt =
 5356:     'Create a 1-into-2 split preset with two separate amps and cabs on Paths A and B without Merge'
 5357:   const detOneIntoTwoRes = applyGenerateHelixPreset(
 5358:     {
 5359:       name: 'Deterministic 1-into-2 Rig',
 5360:       tempo: 110,
 5361:       flows: [
 5362:         {
 5363:           path1InputModelId: 'C63_InputHost',
 5364:           outputModelId: 'P35_OutputNone',
 5365:           blocks: [
 5366:             { modelId: 'HX2_CompressorDeluxeCompMono', type: 'fx', enabled: true, path: 0 },
 5367:             { modelId: 'HD2_AmpEssexA30', type: 'amp', enabled: true, path: 0 },
 5368:             { modelId: 'HD2_CabMicIr_2x12BlueBellWithPan', type: 'cab', enabled: true, path: 0 },
 5369:             { modelId: 'P35_AppDSPJoin', type: 'join', enabled: true, path: 0 },
 5370:           ],
 5371:         },
 5372:       ],
 5373:     },
 5374:     {
 5375:       lockStructure: false,
 5376:       targetVersion: '1.3.3.1',
 5377:       provider: 'local',
 5378:       inspectedModelIds: [
 5379:         'HX2_CompressorDeluxeCompMono',
 5380:         'HD2_AmpEssexA30',
 5381:         'HD2_CabMicIr_2x12BlueBellWithPan',
 5382:         'HD2_AmpUSDoubleNrm',
 5383:         'HD2_CabMicIr_2x12DoubleC12NWithPan',
 5384:       ],
 5385:       latestUserMessage: detOneIntoTwoPrompt,
 5386:     },
 5387:     (hsp) => {
 5388:       detOneIntoTwoHsp = hsp
 5389:     }
 5390:   )
 5391:   const d12Blocks = Object.values(detOneIntoTwoHsp?.document?.preset.flow[0] ?? {})
 5392:   const d12Outs = d12Blocks.filter((b) => b.slot?.[0]?.model === 'C63_OutputHost')
 5393:   const d12Joins = d12Blocks.filter((b) => b.slot?.[0]?.model === 'P35_AppDSPJoin')
 5394:   const d12Splits = d12Blocks.filter((b) => (b.slot?.[0]?.model ?? '').startsWith('P35_AppDSPSplit'))
 5395:   const d12P0Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 0)
 5396:   const d12P1Amp = d12Blocks.find((b) => b.type === 'amp' && b.path === 1)
 5397:   assert(
 5398:     detOneIntoTwoRes.ok === true &&
 5399:       d12Outs.length === 2 &&
 5400:       d12Joins.length === 0 &&
 5401:       d12Splits.length === 1 &&
 5402:       Boolean(d12P0Amp && d12P1Amp),
 5403:     `Expected deterministic 1-into-2 compiler to produce 1 Split, 0 Joins, 2 Host outputs, and both branch amps (outs=${d12Outs.length} joins=${d12Joins.length} splits=${d12Splits.length})`
 5404:   )
 5405: 
 5406:   let detTwoLoopHsp: HspResult | undefined
 5407:   const detTwoLoopPrompt =
 5408:     'Build a preset with two sequential Split/Merge loops on Path 1: Split 1 parallel drives into Amp+Cab, then Split 2 parallel Delay and Reverb'
 5409:   const detTwoLoopSpec: Record<string, unknown> = {
 5410:     name: 'Deterministic Dual-Loop Rig',
 5411:     tempo: 120,
 5412:     flows: [
 5413:       {
 5414:         blocks: [
 5415:           { modelId: 'P35_AppDSPSplitY', type: 'split', enabled: true, path: 0 },
 5416:           { modelId: 'HD2_DistMinotaurMono', type: 'fx', enabled: true, path: 0 },
```

`[scripts/verify-helix-e2e.ts lines 5525..5605]`
```ts
 5525:     async (attempt) => {
 5526:       authAttempts.push(`${attempt.provider}:${attempt.model}`)
 5527:       if (attempt.provider === 'gemini') {
 5528:         throw new Error('{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}')
 5529:       }
 5530:       return { message: `Recovered on ${attempt.provider}/${attempt.model}` }
 5531:     }
 5532:   )
 5533:   assert(
 5534:     crossProvRes.activeProvider === 'openai' &&
 5535:       crossProvRes.activeModel === 'gpt-5-mini' &&
 5536:       authAttempts.length === 2 &&
 5537:       classifyCloudFallbackError(new Error(`404 model models/${legacyGemFlash} is no longer available`)).reason === 'model_unavailable',
 5538:     `Expected 401 on primary provider to skip sibling models and fail over to secondary provider (attempts=${authAttempts.join(' -> ')})`
 5539:   )
 5540:   console.log('[PASS] Retired Gemini 2.5 purge + Cloud AI busy/quota/404 model cascade & cross-provider failover')
 5541: 
 5542:   // ── Regression: Case 5 live 16:52 trace (mid-array stray `}}}` + premature `}], {` + Reverb mislabeled type:'cab' + unsplit path:1 FX) ──
 5543:   let case5BraceHsp: HspResult | undefined
 5544:   const case5CorruptFlows =
 5545:     '[{"blocks": [{"modelId": "VIC_FeedbackSim", "type": "fx", "enabled": true, "path": 0, "position": 1, "params": {"Attack": 0.55, "DryCtrl": 2, "Gain": 0.72, "Reference": 1, "Trails": true}}, {"modelId": "HD2_DistScream808Mono", "type": "fx", "enabled": true, "path": 0, "position": 2, "params": {"Gain": 0.18, "Level": 0.78, "Tone": 0.65}}, {"modelId": "Agoura_AmpEVPanamaBlue", "type": "amp", "enabled": true, "path": 0, "position": 3, "params": {"Drive": 0.65, "Master": 0.4, "Bass": 0.75, "Mid": 0.5}}, {"modelId": "HD2_CabMicIr_1x12OpenCastWithPan", "type": "cab", "enabled": true, "path": 0, "position": 4, "params": {"Distance": 2.5, "LowCut": 85, "HighCut": 9000, "Pan": 0.25}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "cab", "enabled": false, "path": 0, "position": 5, "dualCabSlot": {"modelId": "VIC_ReverbRotatingStereo", "params": {"Mix": 0.5, "Level": -3}}, "params": {"Mix": 0.5, "Level": -3, "LowCut": 180}}}, {"modelId": "HD2_Tremolo60sBiasTremStereo", "type": "fx", "enabled": true, "path": 1, "position": 2, "params": {"Intensity": 0.95, "Level": -4, "TempoSync1": true, "SyncSelect1": 6}}, {"modelId": "VIC_ReverbRotatingStereo", "type": "fx", "enabled": true, "path": 1, "position": 3, "params": {"Mix": 1.0, "Level": -6, "Decay": 2.6}}], "inputModelId": "C63_InputHost", "outputModelId": "P35_OutputPath2A"}], {"blocks": [{"modelId": "C63_InputNone", "type": "amp", "enabled": false, "path": 0, "position": 1}], "inputModelId": "C63_InputNone", "outputModelId": "C63_OutputHost"}]'
 5546:   const case5BraceRes = applyGenerateHelixPreset(
 5547:     {
 5548:       name: 'Like a Stone — Ambient Lead',
 5549:       tempo: 108,
 5550:       topology: 'wdw',
 5551:       flows: case5CorruptFlows as unknown as HighLevelPresetSpec['flows'],
 5552:     },
 5553:     {
 5554:       lockStructure: false,
 5555:       targetVersion: '1.3.3.1',
 5556:       provider: 'local',
 5557:       latestUserMessage:
 5558:         'Build a live ambient lead preset inspired by Audioslave "Like a Stone" at 108 BPM with a mono Feedbacker block early in the chain configured for continuous swelling EBow octave-up feedback (always-on dry kill, ~550 ms attack, trails on), feeding a Tube Screamer, boutique overdrive amp, L/R dual 1x12 cabs (18 ms Haas), and bridged to Path 2 with stereo tremolo and Dynamic Hall reverb.',
 5559:     },
 5560:     (hsp) => {
 5561:       case5BraceHsp = hsp
 5562:     }
 5563:   )
 5564:   const c5Flows = case5BraceHsp?.document?.preset.flow ?? []
 5565:   const c5All = c5Flows.flatMap((fl) => Object.values(fl ?? {}))
 5566:   const c5DualCab = c5All.find((b) => b.type === 'cab' && Array.isArray(b.slot) && b.slot.length === 2)
 5567:   const c5D1 = c5DualCab?.slot?.[1]?.params?.Delay
 5568:   const c5DelayNum = c5D1 && typeof c5D1 === 'object' && 'value' in c5D1 ? Number(c5D1.value) : Number(c5D1)
 5569:   assert(
 5570:     case5BraceRes.ok === true &&
 5571:       c5Flows.length === 2 &&
 5572:       Boolean(c5DualCab) &&
 5573:       c5DualCab!.slot![0].model === 'HD2_CabMicIr_1x12OpenCastWithPan' &&
 5574:       Math.abs(c5DelayNum - 0.018) < 0.002,
 5575:     `Expected Case 5 mid-array extra-brace trace to compile 2 flows + 18ms Haas Dual Cab on Turn 1 (ok=${case5BraceRes.ok} flows=${c5Flows.length} delay=${c5DelayNum})`
 5576:   )
 5577:   console.log('[PASS] Case 5 mid-array extra-brace JSON recovery, bogus type:cab demotion, & bridged path:1 post-FX hoist')
 5578: 
 5579:   // ── Verify Single/Dual Cab & Cab IR Architecture Rules (Hardware- & Version-Agnostic) ──
 5580:   const {
 5581:     CAB_AUTO_DELAY_SENTINEL,
 5582:     isLegacyPre350CabModelId,
 5583:     resolveLegacyPre350CabModel,
 5584:   } = await import('../lib/server/helix-catalog')
 5585: 
 5586:   // (1) Auto Delay (reads catalog's exact negative schema.min, e.g. -0.00002, or CAB_AUTO_DELAY_SENTINEL),
 5587:   //     0.25" Distance stepping, 0°/45° Angle toggle, & IR Polarity aliases
 5588:   const britV30DelayMin = getModel('HD2_CabMicIr_4x12BritV30WithPan')?.params?.Delay?.min
 5589:   const expectedBritAutoDelay =
 5590:     typeof britV30DelayMin === 'number' && britV30DelayMin < 0
 5591:       ? britV30DelayMin
 5592:       : CAB_AUTO_DELAY_SENTINEL
 5593: 
 5594:   const cabArchParams = validateAndClampParams('HD2_CabMicIr_4x12BritV30WithPan', {
 5595:     Delay: 'Auto',
 5596:     Distance: '2.38"',
 5597:     MicAngle: '45 deg',
 5598:     Level: -2.5,
 5599:   })
 5600:   const irArchParams = validateAndClampParams('HX2_ImpulseResponseWithPan', {
 5601:     Phase: 'Inverted',
 5602:     Delay: 'Auto',
 5603:   })
 5604:   assert(
 5605:     cabArchParams.Delay === expectedBritAutoDelay &&
```

`[scripts/verify-helix-e2e.ts lines 6042..6202]`
```ts
 6042:           inputModelId: 'C63_InputNone',
 6043:           outputModelId: 'C63_OutputHost',
 6044:           blocks: [
 6045:             { modelId: 'VIC_PitchBoctaverStereo', type: 'fx', enabled: true, path: 0, position: 1 },
 6046:             { modelId: 'HD2_ReverbPlateStereo', type: 'fx', enabled: true, path: 0, position: 2 },
 6047:             { modelId: 'HD2_CabMicIr_4x12Greenback25WithPan', type: 'cab', enabled: true, path: 0, position: 3 },
 6048:           ],
 6049:         },
 6050:       ],
 6051:     },
 6052:     {
 6053:       lockStructure: false,
 6054:       targetVersion: '1.4.0',
 6055:       provider: 'local',
 6056:       latestUserMessage: 'Create a tone similar to For the Love of God by Steve Vai.',
 6057:     },
 6058:     (hsp) => {
 6059:       case5Hsp = hsp
 6060:     }
 6061:   )
 6062:   const case5F0Blocks = Object.values(case5Hsp?.document?.preset.flow[0] ?? {})
 6063:   const case5F1Blocks = Object.values(case5Hsp?.document?.preset.flow[1] ?? {})
 6064:   assert(
 6065:     Boolean(case5Res.ok && case5Hsp?.document) &&
 6066:       case5F0Blocks.some((b) => b.type === 'cab') &&
 6067:       case5F1Blocks.every((b) => b.type !== 'cab'),
 6068:     'Expected Case 5 duplicate trailing Flow-1 Cab to be removed while retaining Flow-0 Cab'
 6069:   )
 6070: 
 6071:   // Case 6 regression: stranded Flow-1 Cab relocated immediately after Flow-0 Amp & empty Flow-1 stripped
 6072:   let case6Hsp: HspResult | undefined
 6073:   const case6Res = applyGenerateHelixPreset(
 6074:     {
 6075:       name: 'Woman Tone — Eric Clapton Cream',
 6076:       tempo: 120,
 6077:       topology: 'standard',
 6078:       flows: [
 6079:         {
 6080:           inputModelId: 'C63_InputHost',
 6081:           outputModelId: 'P35_OutputPath2A',
 6082:           blocks: [
 6083:             { modelId: 'Agoura_AmpUSLuxeBlack', type: 'amp', enabled: true, path: 0, position: 1 },
 6084:             { modelId: 'HD2_TremoloOpticalTremStereo', type: 'fx', enabled: true, path: 0, position: 2 },
 6085:             { modelId: 'HD2_ReverbPlateStereo', type: 'fx', enabled: true, path: 0, position: 3 },
 6086:           ],
 6087:         },
 6088:         {
 6089:           inputModelId: 'C63_InputNone',
 6090:           outputModelId: 'C63_OutputHost',
 6091:           blocks: [
 6092:             { modelId: 'HD2_CabMicIr_4x10USSuperWithPan', type: 'cab', enabled: true, path: 0, position: 1 },
 6093:           ],
 6094:         },
 6095:       ],
 6096:     },
 6097:     {
 6098:       lockStructure: false,
 6099:       targetVersion: '1.4.0',
 6100:       provider: 'local',
 6101:       latestUserMessage: 'Create a tone similar to the Woman Tone that Eric Clapton used on Cream.',
 6102:     },
 6103:     (hsp) => {
 6104:       case6Hsp = hsp
 6105:     }
 6106:   )
 6107:   const case6Flows = case6Hsp?.document?.preset.flow ?? []
 6108:   const case6F0Blocks = Object.values(case6Flows[0] ?? {})
 6109:   const case6AmpPos = case6F0Blocks.find((b) => b.type === 'amp')?.position ?? 99
 6110:   const case6CabPos = case6F0Blocks.find((b) => b.type === 'cab')?.position ?? 99
 6111:   const case6RevPos = case6F0Blocks.find((b) => b.slot?.[0]?.model === 'HD2_ReverbPlateStereo')?.position ?? -1
 6112:   assert(
 6113:     Boolean(case6Res.ok && case6Hsp?.document) &&
 6114:       case6Flows.length === 1 &&
 6115:       case6Flows[0]?.b01?.slot?.[0]?.model === 'C63_OutputHost' &&
 6116:       case6AmpPos < case6CabPos &&
 6117:       case6CabPos < case6RevPos,
 6118:     `Expected Case 6 stranded Flow-1 Cab relocated between Amp (${case6AmpPos}) and Reverb (${case6RevPos}) with empty Flow 1 stripped (flows=${case6Flows.length})`
 6119:   )
 6120: 
 6121:   // Case 7 regression: artist-anchored rig search query prevents SRV substitution for Yngwie Malmsteen
 6122:   const case7Anchored = anchorRigSearchQueryToUserPrompt(
 6123:     'Stevie Ray Vaughan Far Beyond the Sun guitar rig amp pedals tuning',
 6124:     'Create a tone similar to Far Beyond the Sun by Malmsteen.'
 6125:   )
 6126:   assert(
 6127:     case7Anchored.corrected && /malmsteen/i.test(case7Anchored.query) && !/stevie ray vaughan/i.test(case7Anchored.query),
 6128:     `Expected Case 7 query anchor to restore Malmsteen and drop SRV (got ${JSON.stringify(case7Anchored)})`
 6129:   )
 6130:   const case7Valid = anchorRigSearchQueryToUserPrompt(
 6131:     'Yngwie Malmsteen Far Beyond the Sun Marshall Plexi DOD 250 rig',
 6132:     'Create a tone similar to Far Beyond the Sun by Malmsteen.'
 6133:   )
 6134:   assert(
 6135:     !case7Valid.corrected,
 6136:     `Expected already-anchored Malmsteen query not to be rewritten (got ${JSON.stringify(case7Valid)})`
 6137:   )
 6138: 
 6139:   // Case 10 regression: CosmosEcho feedback capped <=0.48, empty Flow 1 stripped, & VIC_FeedbackSim auto-injected OFF
 6140:   let case10Hsp: HspResult | undefined
 6141:   const case10Res = applyGenerateHelixPreset(
 6142:     {
 6143:       name: 'Natural Feedback — High Gain Echo Wash',
 6144:       tempo: 120,
 6145:       topology: 'standard',
 6146:       flows: [
 6147:         {
 6148:           inputModelId: 'C63_InputHost',
 6149:           outputModelId: 'C63_OutputHost',
 6150:           blocks: [
 6151:             { modelId: 'HD2_DistScream808Mono', type: 'fx', enabled: true, path: 0, position: 1 },
 6152:             { modelId: 'Agoura_AmpRevvCh4Red', type: 'amp', enabled: true, path: 0, position: 2 },
 6153:             { modelId: 'HD2_CabMicIr_4x12Greenback30WithPan', type: 'cab', enabled: true, path: 0, position: 3 },
 6154:             {
 6155:               modelId: 'HD2_DelayCosmosEchoStereo',
 6156:               type: 'fx',
 6157:               enabled: true,
 6158:               path: 0,
 6159:               position: 4,
 6160:               params: { Feedback: 0.85, Mix: 0.6 },
 6161:             },
 6162:           ],
 6163:         },
 6164:         {
 6165:           inputModelId: 'C63_InputNone',
 6166:           outputModelId: 'P35_OutputPath2A',
 6167:           blocks: [],
 6168:         },
 6169:       ],
 6170:     },
 6171:     {
 6172:       lockStructure: false,
 6173:       targetVersion: '1.4.0',
 6174:       provider: 'local',
 6175:       latestUserMessage: 'Create a tone that simulates natural feedback.',
 6176:     },
 6177:     (hsp) => {
 6178:       case10Hsp = hsp
 6179:     }
 6180:   )
 6181:   const case10Flows = case10Hsp?.document?.preset.flow ?? []
 6182:   const case10F0Blocks = Object.values(case10Flows[0] ?? {})
 6183:   const case10CosmosFb = case10F0Blocks.find((b) => b.slot?.[0]?.model === 'HD2_DelayCosmosEchoStereo')?.slot?.[0]?.params?.Feedback?.value
 6184:   const case10FbBlk = case10F0Blocks.find((b) => b.slot?.[0]?.model === 'VIC_FeedbackSim')
 6185:   assert(
 6186:     Boolean(case10Res.ok && case10Hsp?.document) &&
 6187:       case10Flows.length === 1 &&
 6188:       typeof case10CosmosFb === 'number' &&
 6189:       case10CosmosFb <= 0.48 &&
 6190:       Boolean(case10FbBlk) &&
 6191:       case10FbBlk?.['@enabled']?.value === false,
 6192:     `Expected Case 10 to strip empty Flow 1 (flows=${case10Flows.length}), cap CosmosEcho Feedback<=0.48 (got ${case10CosmosFb}), and auto-inject VIC_FeedbackSim bypassed (found=${Boolean(case10FbBlk)}, enabled=${case10FbBlk?.['@enabled']?.value})`
 6193:   )
 6194:   console.log('[PASS] Suite Regressions (Cases 2, 5, 6, 7 & 10): endpoint sanitizer, Flow-1 Cab & empty-flow guard, artist query anchor, CosmosEcho <=0.48, & VIC_FeedbackSim auto-injection')
 6195: 
 6196:   console.log('\nAll Stage 6 E2E checks passed!')
 6197: }
 6198: 
 6199: main().catch((err) => {
 6200:   console.error(err)
 6201:   process.exit(1)
 6202: })
```

