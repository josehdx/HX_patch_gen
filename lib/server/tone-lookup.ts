// [hx-decompose-v5-7q-s1]
import { getDefaultVersion } from './helix-catalog'

// [hx-tone-lookup-qa-v5-7m]
export const TONE_LOOKUP_EXCLUDED_TOOL_NAMES = new Set([
  'generate_helix_preset',
  'modify_helix_template',
])

const TONE_LOOKUP_EXPLICIT_NO_PRESET_RE =
  /\b(?:don'?t|do\s+not|without|instead\s+of|no)\s+(?:(?:build|create|generate|make|export)(?:ing)?\s+)?(?:(?:me|us)\s+)?(?:a|an|any|the)?\s*(?:preset|patch|\.hsp)\b/i

const TONE_LOOKUP_PRESET_ACTION_RE =
  /\b(?:build|create|generate|make|craft|design|write|export|save|download|modify|edit|update|tweak|adjust|adapt|convert|turn\s+(?:this|it)\s+into|swap|replace|change|switch|insert|add|remove|delete|bypass|enable|disable|re-?wire|rewire|route|split|merge|patch\s+file|\.hsp|option\s+[ab12]|apply\s+(?:this|those|these)|give\s+me\s+(?:a|an|the)?\s*(?:[\w'-]+\s+){0,5}(?:preset|patch|rig\s+file|tone(?:\s+preset)?))\b/i

const TONE_LOOKUP_PRESET_NOUN_RE = /\b(?:preset|patch|\.hsp\s+file|rackspace)\b/i

const TONE_LOOKUP_QUESTION_RE =
  /(?:\b(?:what(?:'s)?|which|how|show\s+me|walk\s+me\s+through|tell\s+me|list(?:\s+out)?|explain|identify|break\s+down|breakdown|rundown|recommend|suggest|did\s+[a-z]|does\s+(?:helix|stadium|[a-z]+\s+use)|can\s+you\s+(?:tell|show|explain|list|identify|recommend)|give\s+me\s+(?:a|an|the)?\s*(?:[\w'-]+\s+){0,4}(?:breakdown|rundown|overview|list|pedal|effect|amp|cab|parameters?|settings?))\b|\?)/i

const TONE_LOOKUP_GEAR_SUBJECT_RE =
  /\b(?:effects?|fx|pedals?|pedalboard|stompbox(?:es)?|amps?|amplifiers?|cabs?|cabinets?|parameters?|params?|settings?|knobs?|values?|dial(?:ed|ing)?|distortion|overdrive|fuzz|delay|reverb|chorus|flanger|phaser|wah|whammy|pitch|tremolo|rotary|compressor|eq|synth|signal\s+chain|gear|rig|tone|sound|guitarist|guitar\s+player|artist|song|solo|track|album|intro|riff)\b/i

const TONE_LOOKUP_ACTIVE_PRESET_ONLY_RE =
  /\b(?:in\s+(?:this|my|the\s+current|the\s+active)\s+(?:preset|patch|chain)|on\s+b\d\d|flow\s*[01])\b/i

function stripInlinePresetContextForLookup(rawText: string): string {
  return String(rawText || '')
    .replace(/\[Active Helix Stadium Native Preset Context\][\s\S]*$/i, '')
    .replace(/\[lockStructure=(?:true|false)[\s\S]*$/i, '')
    .trim()
}

/**
 * Detects informational effect/amp/parameter lookup questions (e.g. "what pedal and parameters
 * did Guitarist X use on Song Y?") where the user wants an answer + Helix mapping rather than
 * generating or editing an .hsp preset.
 */
export function isToneLookupOnlyRequest(rawText: string): boolean {
  const text = stripInlinePresetContextForLookup(rawText)
  if (!text) return false
  const explicitNoPreset = TONE_LOOKUP_EXPLICIT_NO_PRESET_RE.test(text)
  if (!explicitNoPreset) {
    if (TONE_LOOKUP_PRESET_ACTION_RE.test(text)) return false
    if (
      TONE_LOOKUP_PRESET_NOUN_RE.test(text) &&
      !/\b(?:what|which|how|explain|tell\s+me|describe)\b/i.test(text)
    ) {
      return false
    }
  }
  if (
    TONE_LOOKUP_ACTIVE_PRESET_ONLY_RE.test(text) &&
    !/\b(?:used\s+by|did\s+\w+|artist|guitarist|guitar\s+player|song|track|album|solo|nearest|closest)\b/i.test(
      text
    )
  ) {
    return false
  }
  return TONE_LOOKUP_QUESTION_RE.test(text) && TONE_LOOKUP_GEAR_SUBJECT_RE.test(text)
}

export function buildToneLookupSystemDirective(
  _rawUserText: string,
  targetVersion?: string
): string {
  const ver = targetVersion || getDefaultVersion()
  return (
    `\n\n[TONE LOOKUP / EFFECT & PARAMETER Q&A MODE — NO PRESET GENERATION]:\n` +
    `The user is asking for gear, effect, amp, and parameter information rather than requesting a .hsp preset file. Preset-saving tools (\`generate_helix_preset\`, \`modify_helix_template\`) are disabled for this turn.\n` +
    `Follow this exact workflow:\n` +
    `1. **Research the Real Gear**: If an artist or song is named, call \`search_rig_tone\` to verify the real-world effect(s), amp(s), cab(s), signal-chain placement, and documented knob/parameter settings used on that specific track/era.\n` +
    `2. **Verify Helix Stadium Native v${ver} Availability**: Call \`search_helix_models\` (using short real-gear keywords + \`category\`) to check whether the exact real-world model exists in the verified Helix catalog.\n` +
    `3. **Inspect Verified Parameters**: Call \`get_helix_model_params\` for the exact Helix match—or the **nearest verified Helix model** by circuit family if the exact unit is NOT modeled—so every Helix parameter name, type, and \`min\`/\`max\` range you report is 100% catalog-verified.\n` +
    `4. **Structure Your Answer Clearly**:\n` +
    `   - **Real-World Hardware & Controls**: State the actual pedal/amp model(s) used by the guitarist, their real-world control layout / parameter scale (e.g., 3-knob Gain/Tone/Level 0–10, delay ms/subdivision, EQ bands), and any documented song settings.\n` +
    `   - **Helix Stadium Native Match vs. Nearest Equivalent**:\n` +
    `     - If **available in Helix**: Provide the exact verified Helix \`modelId\` (and display name), map its verified parameters, and give approximate starting values within the verified \`min\`/\`max\` bounds.\n` +
    `     - If **NOT available in Helix**: Explicitly state that the exact real-world model is **not modeled** in Helix Stadium Native v${ver}, explain the real hardware's control/parameter range, clearly state **"Nearest effect in Helix:"** followed by the closest verified Helix \`modelId\` (and why its circuit/voicing matches), and give **approximate parameter values** (labeled clearly as approximations within that nearest model's verified bounds) to get close to the artist's sound on the song.\n` +
    `5. **Never claim you generated, saved, or modified a preset.** At the end, briefly offer to build a full \`.hsp\` preset with these settings if they want one.`
  )
}
