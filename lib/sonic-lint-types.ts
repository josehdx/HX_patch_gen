// [hx-sonic-linter-v5-7e-s1]
export type SonicLintSeverity = 'error' | 'warn' | 'info'

export type SonicLintCategory = 'amp_feel' | 'cab_stereo' | 'gain_headroom' | 'playability'

export type SonicLintGrade = 'A' | 'B' | 'C' | 'D' | 'F'

export interface SonicLintFinding {
  id: string
  severity: SonicLintSeverity
  category: SonicLintCategory
  penalty: number
  blockRef?: string
  message: string
}

export interface SonicLintReport {
  score: number
  grade: SonicLintGrade
  categoryScores: Record<SonicLintCategory, number>
  findings: SonicLintFinding[]
  checkedBlocks: number
}
