// [hx-hardening-v5-7r-s4]
import type { HspPresetResult, HspPresetInfoMetadata } from './types'

/**
 * Formats a self-contained paired Markdown (.md) setup sheet for an exported Helix Stadium Native .hsp preset.
 */
export function buildPairedPresetMarkdownDoc(preset: HspPresetResult): string {
  const summary = preset.summary
  const info: HspPresetInfoMetadata | undefined = preset.presetInfo
  const lines: string[] = [
    `# ${summary.name}`,
    '',
    `- **Preset File:** \`${preset.filename}\``,
    `- **Tempo:** ${summary.tempo} BPM`,
    ...(typeof summary.outputLevel === 'number'
      ? [`- **Master Output Level:** ${summary.outputLevel >= 0 ? `+${summary.outputLevel.toFixed(1)}` : summary.outputLevel.toFixed(1)} dB`]
      : []),
  ]

  if (info) {
    lines.push(
      `- **Target Tuning:** ${info.tuning}`,
      `- **Recommended Guitar / Pickups:** ${info.recommendedGuitar}`,
      `- **Stereo Routing:** ${info.stereoMode}`,
      `- **DAW Track Insert:** ${info.dawInsert}`
    )
    if (info.focusBlock) {
      lines.push(
        `- **Hero Focus Block:** \`${info.focusBlock.flow}:${info.focusBlock.blockKey}\` (\`${info.focusBlock.modelId}\`, Path ${info.focusBlock.flow + 1}${info.focusBlock.path === 0 ? 'A' : 'B'} pos ${info.focusBlock.position})`
      )
    }
  }

  if (preset.sonicLint) {
    const lintScore = preset.sonicLint.score
    lines.push(
      `- **Tone Health:** ${lintScore}/100 (Grade **${preset.sonicLint.grade}**)`
    )
  }

  if (info && info.performanceControls.length > 0) {
    lines.push('', '## Performance & Expression Controls', '')
    for (const ctrl of info.performanceControls) {
      lines.push(`- ${ctrl}`)
    }
  }

  lines.push('', '## Signal Chain', '')
  for (const fl of summary.flows) {
    const flowLabel = fl.flowIndex === 0 ? 'Path 1 (Flow 0)' : 'Path 2 (Flow 1)'
    lines.push(`### ${flowLabel}`, '')
    lines.push('| Coord | Key | Type | State | Model(s) |')
    lines.push('| :--- | :--- | :--- | :---: | :--- |')
    const sorted = [...fl.blocks].sort((a, b) => a.path - b.path || a.position - b.position)
    for (const blk of sorted) {
      if (blk.type === 'input' || blk.type === 'output') continue
      const coord = `Path ${fl.flowIndex + 1}${blk.path === 0 ? 'A' : 'B'} pos ${blk.position}`
      const models = blk.slots.map((s) => `\`${s.modelId}\``).join(' + ')
      lines.push(
        `| ${coord} | \`${fl.flowIndex}:${blk.blockKey}\` | ${blk.type} | ${blk.enabled ? 'ON' : 'OFF'} | ${models} |`
      )
    }
    lines.push('')
  }

  return lines.join('\n').trimEnd() + '\n'
}
