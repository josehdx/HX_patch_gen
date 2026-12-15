export type PresetTopologyKind =
  | 'single_series'
  | 'dual_flow_series'
  | 'parallel_split_join'
  | 'parallel_dual_output'
  | 'wet_dry_parallel'
  | 'semi_wdw_parallel'
  | 'true_wdw_parallel'
  | 'dual_independent_flows'
  | 'multi_independent_paths'

export interface TopologySlotInput {
  modelId: string
  category: string
  params: Record<string, number | boolean | string>
}

export interface TopologyBlockInput {
  blockKey: string
  type: string
  path: 0 | 1
  position: number
  enabled: boolean
  endpoint?: string
  branch?: string
  slots: TopologySlotInput[]
}

export interface TopologyFlowInput {
  flowIndex: number
  blocks: TopologyBlockInput[]
}

export interface PresetBusSummary {
  busIndex: number
  label: string
  role: 'main' | 'dry' | 'wet' | 'semi-wet' | 'bridge'
  flowIndex: number
  path: 0 | 1
  outputBlockKey: string
  outputModelId: string
  pan: number
  gainDb: number
  activeFxModels: string[]
  bypassedFxModels: string[]
  isKillDry: boolean
}

export interface PresetTopologySummary {
  kind: PresetTopologyKind
  label: string
  shortBadge: string
  description: string
  crossFlowBridge: boolean
  hostInputCount: number
  independentPathCount: number
  hostOutputBusCount: number
  isWdwFamily: boolean
  isTrueKillDryWdw: boolean
  buses: PresetBusSummary[]
  wdwImprovementHints: string[]
}

function isTimeAmbienceBlock(b: TopologyBlockInput): boolean {
  const s = b.slots[0]
  if (!s) return false
  if (s.modelId === 'VIC_DelayPolySustain') return false
  return s.category === 'reverb' || s.category === 'delay'
}

function isWetCapableBlock(b: TopologyBlockInput): boolean {
  const s = b.slots[0]
  if (!s) return false
  return isTimeAmbienceBlock(b) || s.category === 'modulation'
}

function isBlockKillDry(b: TopologyBlockInput): boolean {
  const p = b.slots[0]?.params ?? {}
  if (typeof p.Mix === 'number') return p.Mix >= 0.99
  if (typeof p.DryLevel === 'number') return p.DryLevel <= -59
  return false
}

interface FlowRoutingLoopAnalysis {
  closedSplitJoinCount: number
  standaloneMergeCount: number
  unjoinedSplitPos: number
  hasUnmergedPath1Input: boolean
}

function inspectFlowRoutingLoops(flow: TopologyFlowInput): FlowRoutingLoopAnalysis {
  const hasPath1Input = flow.blocks.some((b) => b.type === 'input' && b.path === 1)
  // [hx-tier1-stage1-topology]
  const routing = flow.blocks
    .filter((b) => b.type === 'split' || b.type === 'join')
    .sort((a, b) => {
      if (a.position !== b.position) return a.position - b.position
      if (a.type !== b.type) return a.type === 'split' ? -1 : 1
      return a.blockKey.localeCompare(b.blockKey)
    })

  let openKind: 'none' | 'input' | 'split' = hasPath1Input ? 'input' : 'none'
  let openSplitPos = -1
  let closedSplitJoinCount = 0
  let standaloneMergeCount = 0

  for (const rb of routing) {
    if (rb.type === 'split') {
      openKind = 'split'
      openSplitPos = rb.position
    } else {
      if (openKind === 'split') {
        closedSplitJoinCount++
      } else {
        standaloneMergeCount++
      }
      openKind = 'none'
      openSplitPos = -1
    }
  }

  return {
    closedSplitJoinCount,
    standaloneMergeCount,
    unjoinedSplitPos: openKind === 'split' ? openSplitPos : -1,
    hasUnmergedPath1Input: openKind === 'input',
  }
}

export function analyzePresetTopology(flows: TopologyFlowInput[]): PresetTopologySummary {
  const buses: PresetBusSummary[] = []
  const wdwImprovementHints: string[] = []
  let busCounter = 1

  const f0 = flows[0]
  const f1 = flows[1]
  const f0BridgeOuts = (f0?.blocks ?? []).filter(
    (b) => b.type === 'output' && (b.slots[0]?.modelId ?? '').startsWith('P35_OutputPath2')
  )
  const f0BridgeOut = f0BridgeOuts[0]
  const f1Inputs = (f1?.blocks ?? []).filter((b) => b.type === 'input')
  const f1ReadsBridge =
    Boolean(f1) &&
    (f1Inputs.length === 0 ||
      f1Inputs.some(
        (inp) =>
          inp.slots[0]?.modelId === 'C63_InputNone' || inp.slots[0]?.modelId === 'P35_InputNone'
      ))
  const crossFlowBridge = Boolean(f0BridgeOut && f1ReadsBridge)

  const flowLoopStats = flows.map((f) => inspectFlowRoutingLoops(f))
  const f0UnjoinedSplitPos = flowLoopStats[0]?.unjoinedSplitPos ?? -1
  const f0Split =
    f0UnjoinedSplitPos >= 0
      ? f0?.blocks.find((b) => b.type === 'split' && b.position === f0UnjoinedSplitPos)
      : undefined
  const f0RouteTo =
    typeof f0Split?.slots[0]?.params?.RouteTo === 'number'
      ? (f0Split.slots[0].params.RouteTo as number)
      : undefined
  const f0PathAMutedBySplit = Boolean(
    f0BridgeOut && f0BridgeOut.path === 1 && f0RouteTo !== undefined && f0RouteTo >= 0.99
  )

  for (let fIdx = 0; fIdx < flows.length; fIdx++) {
    const flow = flows[fIdx]
    const unjoinedSplitPos = flowLoopStats[fIdx].unjoinedSplitPos

    for (const outBlk of flow.blocks.filter((b) => b.type === 'output')) {
      const outModel = outBlk.slots[0]?.modelId ?? 'C63_OutputHost'
      const pan =
        typeof outBlk.slots[0]?.params?.pan === 'number'
          ? (outBlk.slots[0].params.pan as number)
          : 0.5
      const gainDb =
        typeof outBlk.slots[0]?.params?.gain === 'number'
          ? (outBlk.slots[0].params.gain as number)
          : 0

      if (outModel === 'P35_OutputNone' || outModel === 'C63_OutputNone') {
        continue
      }

      if (outModel.startsWith('P35_OutputPath2')) {
        const bridgeDest =
          outModel === 'P35_OutputPath2B'
            ? 'Path 2B'
            : outModel === 'P35_OutputPath2A_B'
              ? 'Path 2A+B'
              : 'Path 2A'
        buses.push({
          busIndex: 0,
          label: `Path ${flow.flowIndex + 1}${outBlk.path === 0 ? 'A' : 'B'} -> ${bridgeDest} Bridge`,
          role: 'bridge',
          flowIndex: flow.flowIndex,
          path: outBlk.path,
          outputBlockKey: outBlk.blockKey,
          outputModelId: outModel,
          pan,
          gainDb,
          activeFxModels: [],
          bypassedFxModels: [],
          isKillDry: false,
        })
        continue
      }

      if (flow.flowIndex === 0 && outBlk.path === 0 && f0PathAMutedBySplit) {
        continue
      }

      const branchBlocks = flow.blocks.filter((b) => {
        if (
          b.type === 'input' ||
          b.type === 'output' ||
          b.type === 'split' ||
          b.type === 'join'
        ) {
          return false
        }
        if (unjoinedSplitPos >= 0) {
          if (outBlk.path === 1) return b.path === 1 && b.position >= unjoinedSplitPos
          return b.path === 0
        }
        return b.path === outBlk.path
      })

      const postSplitOnly =
        unjoinedSplitPos >= 0
          ? flow.blocks.filter(
              (b) =>
                b.path === outBlk.path &&
                b.position > unjoinedSplitPos &&
                b.type !== 'output' &&
                b.type !== 'split' &&
                b.type !== 'join'
            )
          : branchBlocks

      const wetEvalPool = flow.flowIndex === 0 && f0BridgeOut ? postSplitOnly : branchBlocks
      const activeWetTime = wetEvalPool.filter((b) => b.enabled && isTimeAmbienceBlock(b))
      const allBranchWet = wetEvalPool.filter((b) => isWetCapableBlock(b))
      const isDryCoreBus =
        flow.flowIndex === 0 && Boolean(f0BridgeOut) && activeWetTime.length === 0
      const killDry =
        !isDryCoreBus &&
        activeWetTime.length > 0 &&
        activeWetTime.every((b) => isBlockKillDry(b))

      let role: PresetBusSummary['role'] = 'main'
      if (isDryCoreBus) {
        role = 'dry'
      } else if (crossFlowBridge) {
        role = killDry ? 'wet' : 'semi-wet'
      } else if (unjoinedSplitPos >= 0 && activeWetTime.length > 0) {
        role = killDry ? 'wet' : 'semi-wet'
      }

      const panTag = pan <= 0.15 ? 'Left' : pan >= 0.85 ? 'Right' : 'Center/Stereo'
      const roleTitle =
        role === 'dry'
          ? 'Dry'
          : role === 'wet'
            ? `Wet (${panTag}, Kill-Dry)`
            : role === 'semi-wet'
              ? `Semi-Wet (${panTag})`
              : `Main (${panTag})`

      const assignedIdx = busCounter++
      buses.push({
        busIndex: assignedIdx,
        label: `Bus ${assignedIdx} — ${roleTitle}`,
        role,
        flowIndex: flow.flowIndex,
        path: outBlk.path,
        outputBlockKey: outBlk.blockKey,
        outputModelId: outModel,
        pan,
        gainDb,
        activeFxModels: branchBlocks
          .filter((b) => b.enabled)
          .map((b) => b.slots[0]?.modelId ?? b.blockKey),
        bypassedFxModels: branchBlocks
          .filter((b) => !b.enabled)
          .map((b) => b.slots[0]?.modelId ?? b.blockKey),
        isKillDry: killDry,
      })

      if (flow.flowIndex === 1 && crossFlowBridge) {
        const postSplitFx = postSplitOnly.filter((b) => isWetCapableBlock(b))
        const targetFx = postSplitFx.length > 0 ? postSplitFx : allBranchWet
        const activeTarget = targetFx.filter((b) => b.enabled)
        if (activeTarget.length === 0 && targetFx.length > 0) {
          const pLabel = `Path 2${outBlk.path === 0 ? 'A' : 'B'}`
          wdwImprovementHints.push(
            `${pLabel} wet block (${targetFx[0].slots[0]?.modelId}, 1:${targetFx[0].blockKey}) is currently OFF (passing raw dry bleed to Host Output 1:${outBlk.blockKey}).`
          )
        }
        for (const wb of activeTarget) {
          if (isTimeAmbienceBlock(wb) && !isBlockKillDry(wb)) {
            const mixVal = wb.slots[0]?.params?.Mix
            const pLabel = `Path 2${wb.path === 0 ? 'A' : 'B'}`
            wdwImprovementHints.push(
              `${wb.slots[0]?.modelId} (${pLabel}, 1:${wb.blockKey}) has Mix=${typeof mixVal === 'number' ? Number(mixVal.toFixed(2)) : '?'} (< 1.0), leaking dry signal alongside the Path 1A Dry bus.`
            )
          }
        }
      }
    }
  }

  const hostInputs = flows.flatMap((f) =>
    f.blocks.filter((b) => b.type === 'input' && b.slots[0]?.modelId === 'C63_InputHost')
  )
  const hostInputCount = hostInputs.length
  const hostBuses = buses.filter((b) => b.role !== 'bridge')
  const hostOutputBusCount = hostBuses.length
  const independentPathCount =
    !crossFlowBridge && flows.every((_, idx) => flowLoopStats[idx].closedSplitJoinCount === 0 && flowLoopStats[idx].standaloneMergeCount === 0)
      ? Math.min(hostInputCount, hostOutputBusCount)
      : hostInputCount
  const hasDryBus = hostBuses.some((b) => b.role === 'dry')
  const wetFamilyBuses = hostBuses.filter((b) => b.role === 'wet' || b.role === 'semi-wet')
  const hasDualCab = flows.some((f) =>
    f.blocks.some((b) => b.type === 'cab' && b.slots.length >= 2)
  )
  const maxClosedLoopsPerFlow = flowLoopStats.reduce(
    (maxLoops, st) => Math.max(maxLoops, st.closedSplitJoinCount),
    0
  )
  const hasSplitJoin = flowLoopStats.some((st) => st.closedSplitJoinCount > 0)
  const hasStandaloneMerge = flowLoopStats.some((st) => st.standaloneMergeCount > 0)

  if (hasDryBus && wetFamilyBuses.length >= 2) {
    const allTrueKillDry =
      wetFamilyBuses.every((b) => b.role === 'wet' && b.isKillDry) &&
      wdwImprovementHints.length === 0
    if (allTrueKillDry) {
      const hasLcrPan =
        wetFamilyBuses.some((b) => b.pan <= 0.2) && wetFamilyBuses.some((b) => b.pan >= 0.8)
      return {
        kind: 'true_wdw_parallel',
        label: hasLcrPan
          ? 'True Wet/Dry/Wet (3-Bus L/C/R Kill-Dry)'
          : 'True Wet/Dry/Wet (3-Bus Stereo Kill-Dry)',
        shortBadge: 'True Wet/Dry/Wet (3-Bus Kill-Dry)',
        description:
          'Path 1A (flow[0]) sends untouched Dry amp+cab tone straight to Host while bridging Path 1B into Path 2 (flow[1]) for two active 100%-wet (Mix=1.0 kill-dry) parallel ambience buses (Path 2A & Path 2B).',
        crossFlowBridge,
        hostInputCount,
        independentPathCount,
        hostOutputBusCount,
        isWdwFamily: true,
        isTrueKillDryWdw: true,
        buses,
        wdwImprovementHints: [],
      }
    }
    return {
      kind: 'semi_wdw_parallel',
      label: '3-Bus Parallel Dry + Semi-Wet (Hybrid W/D/W)',
      shortBadge: '3-Bus Dry + Semi-Wet (Hybrid W/D/W)',
      description:
        'Path 1A (flow[0]) sends Dry amp+cab to Host and bridges Path 1B into Path 2 (flow[1]) for two parallel wet branches (Path 2A & Path 2B), but Path 2 wet FX pass dry bleed (Mix < 1.0) or have a bypassed branch.',
      crossFlowBridge,
      hostInputCount,
      independentPathCount,
      hostOutputBusCount,
      isWdwFamily: true,
      isTrueKillDryWdw: false,
      buses,
      wdwImprovementHints,
    }
  }

  if (hasDryBus && wetFamilyBuses.length === 1) {
    return {
      kind: 'wet_dry_parallel',
      label: '2-Bus Parallel Wet/Dry Rig',
      shortBadge: '2-Bus Wet/Dry Parallel',
      description:
        'Parallel Dry amp+cab bus paired with a dedicated secondary Wet ambience bus.',
      crossFlowBridge,
      hostInputCount,
      independentPathCount,
      hostOutputBusCount,
      isWdwFamily: false,
      isTrueKillDryWdw: false,
      buses,
      wdwImprovementHints,
    }
  }

  if (crossFlowBridge && (f0PathAMutedBySplit || hostOutputBusCount <= 2)) {
    return {
      kind: 'dual_flow_series',
      label: 'Dual-Path Series Chain (Path 1 -> Path 2)',
      shortBadge: 'Dual-Path Series (Path 1 -> Path 2)',
      description:
        'Path 1 (flow[0]) feeds 100% of its signal into Path 2 (flow[1]) via internal cross-path routing.',
      crossFlowBridge,
      hostInputCount,
      independentPathCount,
      hostOutputBusCount,
      isWdwFamily: false,
      isTrueKillDryWdw: false,
      buses,
      wdwImprovementHints: [],
    }
  }

  if (hasSplitJoin || hasStandaloneMerge) {
    const isMultiStageSplitMerge = maxClosedLoopsPerFlow >= 2
    return {
      kind: 'parallel_split_join',
      label: hasStandaloneMerge && !hasSplitJoin
        ? 'Parallel Dual-Input -> Merge Rig'
        : isMultiStageSplitMerge
          ? `Multi-Stage Parallel Split -> Merge Rig (${maxClosedLoopsPerFlow}x Loops)`
          : 'Parallel Split -> Join Rig',
      shortBadge: hasStandaloneMerge && !hasSplitJoin
        ? 'Parallel Dual-Input -> Merge'
        : isMultiStageSplitMerge
          ? `Multi-Split -> Merge (${maxClosedLoopsPerFlow}x)`
          : 'Parallel Split -> Join',
      description: hasStandaloneMerge && !hasSplitJoin
        ? 'Processes Path A and Path B from separate path inputs and mixes them through a Merge block.'
        : isMultiStageSplitMerge
          ? `Runs ${maxClosedLoopsPerFlow} sequential Split -> Merge parallel processing stages along the signal path.`
          : 'Splits signal across Path A and Path B in parallel, then merges back through a Join mixer.',
      crossFlowBridge,
      hostInputCount,
      independentPathCount,
      hostOutputBusCount,
      isWdwFamily: false,
      isTrueKillDryWdw: false,
      buses,
      wdwImprovementHints: [],
    }
  }

  if (hostInputCount >= 2 && !crossFlowBridge && independentPathCount >= 2) {
    const isFourPath = independentPathCount >= 4
    return {
      kind: 'multi_independent_paths',
      label: isFourPath
        ? '4-Input / 4-Path Independent Multi-Bus Rig'
        : `${independentPathCount}-Input / ${independentPathCount}-Path Independent Rig`,
      shortBadge: isFourPath
        ? '4-Input / 4-Path Independent'
        : `${independentPathCount}-Input / ${independentPathCount}-Path Independent`,
      description: isFourPath
        ? 'Runs 4 independent stereo paths (Path 1A, Path 1B, Path 2A, Path 2B) from 4 separate Host inputs to 4 independent Host outputs (Gig Performer 8-channel / 4-bus matrix).'
        : `Runs ${independentPathCount} independent Host inputs across separate stereo paths into ${independentPathCount} independent Host outputs.`,
      crossFlowBridge: false,
      hostInputCount,
      independentPathCount,
      hostOutputBusCount,
      isWdwFamily: false,
      isTrueKillDryWdw: false,
      buses,
      wdwImprovementHints: [],
    }
  }

  if (hostOutputBusCount >= 2 && flows.length === 1) {
    return {
      kind: 'parallel_dual_output',
      label: 'Unjoined Parallel Dual-Output Stereo Rig',
      shortBadge: 'Parallel Dual-Bus Stereo',
      description:
        'Single-flow parallel split feeding two independent Path A / Path B Host outputs.',
      crossFlowBridge,
      hostInputCount,
      independentPathCount,
      hostOutputBusCount,
      isWdwFamily: false,
      isTrueKillDryWdw: false,
      buses,
      wdwImprovementHints: [],
    }
  }

  if (flows.length === 2) {
    return {
      kind: 'dual_independent_flows',
      label: 'Dual Independent Flows',
      shortBadge: 'Dual Independent Flows',
      description: 'Two independent signal flows running concurrently.',
      crossFlowBridge,
      hostInputCount,
      independentPathCount,
      hostOutputBusCount,
      isWdwFamily: false,
      isTrueKillDryWdw: false,
      buses,
      wdwImprovementHints: [],
    }
  }

  return {
    kind: 'single_series',
    label: hasDualCab ? 'Single-Path Stereo Series (Dual Cab)' : 'Single-Path Series Chain',
    shortBadge: hasDualCab ? 'Single-Path Stereo (Dual Cab)' : 'Single-Path Series',
    description: hasDualCab
      ? 'Serial pre-amp + amp chain expanding to stereo through a Dual Cab into post-cab FX.'
      : 'Standard single-path serial guitar chain from Input to Host Output.',
    crossFlowBridge: false,
    hostInputCount,
    independentPathCount,
    hostOutputBusCount,
    isWdwFamily: false,
    isTrueKillDryWdw: false,
    buses,
    wdwImprovementHints: [],
  }
}
