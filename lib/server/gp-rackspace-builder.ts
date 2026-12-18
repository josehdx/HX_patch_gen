// [hx-gp-osc-v5-5]
import crypto from 'node:crypto'
import type { HspDocument } from './helix-schema'
import { compileGpOscPackets } from './gp-osc'
import type { GpOscBinding } from '../gp-osc-types'
import { getDefaultVersion } from './helix-catalog'


const JUCE_ALPHABET = '.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+'

function encodeJuceBase64(buf: Buffer): string {
  const n = buf.length
  const totalBits = n * 8
  const chars: string[] = []
  for (let bitPos = 0; bitPos < totalBits; bitPos += 6) {
    const byteIdx = bitPos >> 3
    const bitOff = bitPos & 7
    let val = (buf[byteIdx] >> bitOff) & 0x3f
    if (bitOff > 2 && byteIdx + 1 < n) {
      val |= (buf[byteIdx + 1] << (8 - bitOff)) & 0x3f
    }
    chars.push(JUCE_ALPHABET[val & 0x3f])
  }
  return `${n}.${chars.join('')}`
}

let cachedLinearGpScale: string | null = null
let cachedInvertedGpScale: string | null = null

function getGpScaleCurve(invert = false): string {
  if (!invert && cachedLinearGpScale) return cachedLinearGpScale
  if (invert && cachedInvertedGpScale) return cachedInvertedGpScale
  const buf = Buffer.alloc(1001 * 8)
  for (let i = 0; i <= 1000; i++) {
    const v = invert ? 100.0 - i / 10.0 : i / 10.0
    buf.writeDoubleLE(v, i * 8)
  }
  const encoded = encodeJuceBase64(buf)
  if (invert) cachedInvertedGpScale = encoded
  else cachedLinearGpScale = encoded
  return encoded
}

function escapeXmlAttr(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/**
 * Deterministic Helix Stadium Native VST3 (nodeId="84") host parameter index map:
 * - HX_K01..HX_K16   -> paramIndex 4..19
 * - HX_S01..HX_S16   -> paramIndex 20..35
 * - HX_CC000..CC127  -> paramIndex 68..195
 */
export function resolveHelixVst3ParamIndex(oscHandle: string): number | null {
  const h = oscHandle.trim()
  const mK = /^HX_K(\d{2})$/i.exec(h)
  if (mK) {
    const n = Number(mK[1])
    return n >= 1 && n <= 16 ? 3 + n : null
  }
  const mS = /^HX_S(\d{2})$/i.exec(h)
  if (mS) {
    const n = Number(mS[1])
    return n >= 1 && n <= 16 ? 19 + n : null
  }
  const mC = /^HX_CC(\d{3})$/i.exec(h)
  if (mC) {
    const n = Number(mC[1])
    return n >= 0 && n <= 127 ? 68 + n : null
  }
  return null
}

function buildWidgetCaption(doc: HspDocument, binding: GpOscBinding): string {
  const blk = doc.preset?.flow?.[binding.flowIndex]?.[binding.blockKey]
  const slotIdx = typeof binding.slotIndex === 'number' ? binding.slotIndex : 0
  const modelRaw = String(blk?.slot?.[slotIdx]?.model ?? blk?.slot?.[0]?.model ?? binding.blockKey)
  const shortModel = modelRaw
    .replace(/^(?:Agoura|HD2|HX2|VIC|L6SPB|P35|C63)_/, '')
    .replace(/^(?:Amp|CabMicIr|Dist|Delay|Reverb|Mod|Tremolo|Rotary|Pitch|Wah|EQ|Dyn)_?/, '')
    .replace(/(?:Mono|Stereo|WithPan)$/, '')
    .slice(0, 12)
  const slotTag = (blk?.slot?.length ?? 0) > 1 ? ` S${slotIdx + 1}` : ''
  if (binding.kind === 'bypass') {
    return `${shortModel} ON`
  }
  return `${shortModel}${slotTag} ${binding.paramName ?? 'Prm'}`.trim()
}

export interface BuiltGpRackspaceResult {
  rackspaceName: string
  rackspaceXml: string
  widgetCount: number
}

export function buildGigPerformerRackspaceXml(
  doc: HspDocument,
  bindings: GpOscBinding[],
  requestedName?: string
): BuiltGpRackspaceResult {
  const rawName = (requestedName || doc.meta?.name || 'HX_Stadium_Preset').trim()
  const rackspaceName = rawName.replace(/\.hsp$/i, '').trim() || 'HX_Stadium_Preset'
  const bpm = Number.isFinite(Number(doc.preset?.params?.tempo))
    ? Number(doc.preset.params.tempo).toFixed(1)
    : '120.0'
  const uid = crypto.randomBytes(16).toString('hex')

  // Compute initial normalized 0..1 values for every binding using existing GP OSC compiler
  const compiled = compileGpOscPackets(doc, { bindings, mode: 'full' })
  const valueByHandle = new Map<string, number>()
  for (const pkt of compiled.packets) {
    const m = /^\/([^/]+)\/SetValue$/.exec(pkt.address)
    if (m) valueByHandle.set(m[1], pkt.value)
  }

  // Deduplicate widgets by oscHandle (up to 160 unique widgets, preferring active block)
  const uniqueBindings: GpOscBinding[] = []
  const byHandle = new Map<string, number>()
  for (const b of bindings) {
    const paramIdx = resolveHelixVst3ParamIndex(b.oscHandle)
    if (paramIdx === null) continue
    const blkEn = doc.preset?.flow?.[b.flowIndex]?.[b.blockKey]?.['@enabled']?.value !== false
    const existingIdx = byHandle.get(b.oscHandle)
    if (existingIdx !== undefined) {
      const prevB = uniqueBindings[existingIdx]
      const prevEn = doc.preset?.flow?.[prevB.flowIndex]?.[prevB.blockKey]?.['@enabled']?.value !== false
      if (!prevEn && blkEn) uniqueBindings[existingIdx] = b
      continue
    }
    byHandle.set(b.oscHandle, uniqueBindings.length)
    uniqueBindings.push(b)
  }

  const linearScale = getGpScaleCurve(false)
  const invertedScale = getGpScaleCurve(true)

  // Paginate widgets cleanly into RACKUNIT panels of 32 widgets each (8 cols x 4 rows)
  const COLS = 8
  const ROWS = 4
  const PER_PANEL = COLS * ROWS
  const rackUnitsXml: string[] = []
  const presetParamsXml: string[] = []

  const totalPanels = Math.max(1, Math.ceil(uniqueBindings.length / PER_PANEL))
  let nextWidgetId = 1001

  for (let pIdx = 0; pIdx < totalPanels; pIdx++) {
    const slice = uniqueBindings.slice(pIdx * PER_PANEL, (pIdx + 1) * PER_PANEL)
    const widgetsXml: string[] = []

    slice.forEach((b, localIdx) => {
      const wId = nextWidgetId++
      const col = localIdx % COLS
      const row = Math.floor(localIdx / COLS)
      const x = (0.02 + col * 0.122).toFixed(6)
      const y = (0.06 + row * 0.235).toFixed(6)
      const paramIndex = resolveHelixVst3ParamIndex(b.oscHandle) ?? -1
      const initVal = (valueByHandle.get(b.oscHandle) ?? 0).toFixed(6)
      const caption = escapeXmlAttr(buildWidgetCaption(doc, b))
      const handleAttr = escapeXmlAttr(b.oscHandle)
      const isToggle = b.kind === 'bypass' || b.curve === 'toggle' || /^HX_S\d+$/i.test(b.oscHandle)
      const scaleData = b.invert ? invertedScale : linearScale

      presetParamsXml.push(`    <PARAM widgetId="${wId}" value="${initVal}" onLoadValue="${initVal}"/>`)

      if (isToggle) {
        widgetsXml.push(
          `      <WIDGET type="3" style="2" id="${wId}" x="${x}" y="${y}" width="0.110000" height="0.195000"` +
            ` sendScaledValueChangedOnly="0" caption="${caption}" captionIncludesAttribute="0"` +
            ` hideTemporaryValueDisplay="1" hideInPresentationView="0" widgetIgnoresMouse="0"` +
            ` overrideName="1" captionVisible="1" captionHeight="0.280000" reflectMIDI=""` +
            ` reflectMIDIOn="0" midiThru="0" midiSource="" midiDevice="" midiData="0" rigId="0"` +
            ` textColor="ffffffff" nodeId="84" paramIndex="${paramIndex}" widgetValue="${initVal}"` +
            ` backPlate="4" backPlateVisible="1" invertMIDI="0" displayRange="0"` +
            ` ignoresVariations="0" followHardware="0" relativeMode="0" enableDirectedOSC="0"` +
            ` directedOSCAddressPattern="" directedOSCIPAddress="" directedOSCPort="9001"` +
            ` directedOSCTargetName="" widgetDirectedOSCType="0" widgetDirectedMinIntValue="0"` +
            ` widgetDirectedMaxIntValue="127" widgetDirectedMinDoubleValue="0.0"` +
            ` widgetDirectedMaxDoubleValue="1.0" widgetDirectedStringListValue=""` +
            ` widgetHandle="${handleAttr}" enableOSC="1" invertOSC="0" groupName=""` +
            ` widgetMoveBehavior="0" updateOnLoadGig="0" updateOnActivateRackspace="0"` +
            ` setDefaultDoubleClickResetValue="0.0" bckgColor="ff3c3c3c" outlineColor="ff808080"` +
            ` outlineRound="4" outlineThick="2" btnMomToLatch="0" btnPadLike="0"` +
            ` btnRadioGroupIndex="0" btnRespondsToButtonOff="1">\n` +
            `        <GPSCALE color="ff228b22" min="0.0" max="100.0" v="2">${scaleData}<UserCurves/></GPSCALE>\n` +
            `        <FONTPROPERTIES FontName="&lt;Sans-Serif&gt;" FontHeight="13" Bold="0" Italic="0" Underlined="0"/>\n` +
            `      </WIDGET>`
        )
      } else {
        widgetsXml.push(
          `      <WIDGET type="0" style="22" id="${wId}" x="${x}" y="${y}" width="0.110000" height="0.215000"` +
            ` sendScaledValueChangedOnly="0" caption="${caption}" captionIncludesAttribute="0"` +
            ` hideTemporaryValueDisplay="0" hideInPresentationView="0" widgetIgnoresMouse="0"` +
            ` overrideName="1" captionVisible="1" captionHeight="0.200000" reflectMIDI=""` +
            ` reflectMIDIOn="0" midiThru="0" midiSource="" midiDevice="" midiData="0" rigId="0"` +
            ` textColor="ffffffff" nodeId="84" paramIndex="${paramIndex}" widgetValue="${initVal}"` +
            ` backPlate="1" backPlateVisible="1" invertMIDI="0" displayRange="2"` +
            ` ignoresVariations="0" followHardware="0" relativeMode="0" enableDirectedOSC="0"` +
            ` directedOSCAddressPattern="" directedOSCIPAddress="" directedOSCPort="9001"` +
            ` directedOSCTargetName="" widgetDirectedOSCType="0" widgetDirectedMinIntValue="0"` +
            ` widgetDirectedMaxIntValue="127" widgetDirectedMinDoubleValue="0.0"` +
            ` widgetDirectedMaxDoubleValue="1.0" widgetDirectedStringListValue=""` +
            ` widgetHandle="${handleAttr}" enableOSC="1" invertOSC="0" groupName=""` +
            ` widgetMoveBehavior="0" updateOnLoadGig="0" updateOnActivateRackspace="0"` +
            ` setDefaultDoubleClickResetValue="0.0" bckgColor="ff3c3c3c" outlineColor="ff808080"` +
            ` outlineRound="4" outlineThick="2">\n` +
            `        <GPSCALE color="ffb22222" min="0.0" max="100.0" v="2">${scaleData}<UserCurves/></GPSCALE>\n` +
            `        <FONTPROPERTIES FontName="&lt;Sans-Serif&gt;" FontHeight="13" Bold="0" Italic="0" Underlined="0"/>\n` +
            `      </WIDGET>`
        )
      }
    })

    rackUnitsXml.push(
      `    <RACKUNIT size="13" style="0" color="ff4682b4" ver="5.0">\n` +
        (widgetsXml.length > 0 ? widgetsXml.join('\n') + '\n' : '') +
        `    </RACKUNIT>`
    )
  }

  const escapedRackName = escapeXmlAttr(rackspaceName)
  const rackspaceXml = `<?xml version="1.0" encoding="UTF-8"?>

<RACKSPACE name="${escapedRackName}" uid="${uid}" bpm="${bpm}"
           timeNum="4" timeDen="4" resetTimeInfo="0" syncClock="0" maxDeactivationTime="2.5"
           maxDeactivationTimeIn="0.0" scriptWindowPos="379 253 602 428"
           usePatchPersist="0" zoomLevel="1.0" viewX="517" viewY="795" activePreset="0"
           version="5.0" globalStereoCount="1">
  <PROCESSORSTATE_IN handle="" gpscript="0" osc="0" x="0.2478027194738388" y="0.30859375">63.VMjLgXC....OPwTUGkjSSQUPTUDHig1WvziHv3RN4biMyDSL4HiLvbyLyXCMh.Ra0QWYeMFZeASOh.iHu3C.</PROCESSORSTATE_IN>
  <PROCESSORSTATE_OUT handle="" gpscript="0" osc="0" x="0.252197265625" y="0.2873534858226776">73.VMjLg.D....OPwTUGkjSSQUPTUDHig1WvziHw3BLh.Ra0QWYeMFZeASOh.iHfLFZeESOhDiKvHBHsUGck80Xn8UL8HBLh7hO..</PROCESSORSTATE_OUT>
  <PROCESSOR id="20" bypass="0" bypassSmoothing="0" prop_str_nodeName="From Global Rackspace"
             prop_int_uiLastX="455" prop_int_uiLastY="430" prop_dbl_x="0.35522460937500000000"
             prop_dbl_y="0.22000000000000000000" prop_int_MaxInputPins="256"
             prop_int_MaxOutputPins="256" cmp="1">
    <PLUGIN name="From Global Rackspace" format="Internal" category="Global"
            manufacturer="Deskew Technologies, LLC" version="1.0" file="1010970"
            uid="f6d1a" isInstrument="0" fileTime="0" infoUpdateTime="0"
            numInputs="0" numOutputs="2" isShell="0" isEnabled="1" useDelayedLoading="0"
            explicitWidgetRefresh="0" b64UserKeywords=""/>
    <PROCESSORSTATEZ>8.3o8......D.</PROCESSORSTATEZ>
  </PROCESSOR>
  <PROCESSOR id="22" bypass="0" bypassSmoothing="0" prop_str_nodeName="Input Gain"
             prop_int_uiLastX="272" prop_int_uiLastY="380" prop_dbl_x="0.35522460937500000000"
             prop_dbl_y="0.31000000000000000000" prop_int_MaxInputPins="256"
             prop_int_MaxOutputPins="256" cmp="1">
    <PLUGIN name="Gain and Balance Control" descriptiveName="Gain" format="Internal"
            category="Gain Control" manufacturer="Deskew Technologies, LLC"
            version="1.0" file="4242" uid="1092" isInstrument="0" fileTime="0"
            infoUpdateTime="0" numInputs="2" numOutputs="2" isShell="0" isEnabled="1"
            useDelayedLoading="0" explicitWidgetRefresh="0" b64UserKeywords=""/>
    <PROCESSORSTATEZ>109.3o8ByYiTLaFXfAaBvmPc2S+BNDGCwUEROwLyyVkLTOCLvPysz.yMyPKMwbyL1HkTHoDyIw7RNUaUx.8LwRSsDDvPKrzXyMyBiURgbKsjTSAnTJoPAYjXwo5SpoUBBdAkY5Y.lq91w...rxpGrA</PROCESSORSTATEZ>
  </PROCESSOR>
  <PROCESSOR id="84" bypass="0" bypassSmoothing="0" prop_str_nodeName="Helix Stadium Native"
             prop_int_uiLastX="0" prop_int_uiLastY="92" prop_dbl_x="0.35522460937500000000"
             prop_dbl_y="0.41000000000000000000" prop_int_MaxInputPins="256"
             prop_int_MaxOutputPins="256" prop_bool_nodeGPScriptEnabled="1"
             prop_bool_nodeOSCEnabled="0" cmp="1">
    <PLUGIN name="Helix Stadium Native" format="VST3" category="Fx" manufacturer="Line 6"
            version="${escapeXmlAttr(getDefaultVersion() || '1.4.0')}" file="/Library/Audio/Plug-Ins/VST3/Line 6/Helix Stadium Native.vst3"
            uid="944b106e" isInstrument="0" fileTime="0" infoUpdateTime="0"
            numInputs="4" numOutputs="2" isShell="0" isEnabled="1" useDelayedLoading="0"
            explicitWidgetRefresh="0" b64UserKeywords=""/>
    <PROCESSORLAYOUT>
      <BUSINPUTS>
        <PROCESSORBUS index="0" layout="L R"/>
        <PROCESSORBUS index="1" layout="L R"/>
      </BUSINPUTS>
      <BUSOUTPUTS>
        <PROCESSORBUS index="0" layout="L R"/>
      </BUSOUTPUTS>
    </PROCESSORLAYOUT>
  </PROCESSOR>
  <PROCESSOR id="47" bypass="0" bypassSmoothing="0" prop_str_nodeName="To Global Rackspace"
             prop_int_uiLastX="181" prop_int_uiLastY="672" prop_dbl_x="0.35522460937500000000"
             prop_dbl_y="0.52000000000000000000" prop_int_MaxInputPins="256"
             prop_int_MaxOutputPins="256" cmp="1">
    <PLUGIN name="To Global Rackspace" format="Internal" category="Global"
            manufacturer="Deskew Technologies, LLC" version="1.0" file="10104242"
            uid="9a2db2" isInstrument="0" fileTime="0" infoUpdateTime="0"
            numInputs="2" numOutputs="0" isShell="0" isEnabled="1" useDelayedLoading="0"
            explicitWidgetRefresh="0" b64UserKeywords=""/>
    <PROCESSORSTATEZ>8.3o8......D.</PROCESSORSTATEZ>
  </PROCESSOR>
  <CONNECTION srcID="20" srcChannel="0" dstID="22" dstChannel="0"/>
  <CONNECTION srcID="20" srcChannel="1" dstID="22" dstChannel="1"/>
  <CONNECTION srcID="22" srcChannel="0" dstID="84" dstChannel="0"/>
  <CONNECTION srcID="22" srcChannel="1" dstID="84" dstChannel="1"/>
  <CONNECTION srcID="84" srcChannel="0" dstID="47" dstChannel="0"/>
  <CONNECTION srcID="84" srcChannel="1" dstID="47" dstChannel="1"/>
  <RACKVIEW>
${rackUnitsXml.join('\n')}
  </RACKVIEW>
  <PRESET name="${escapedRackName}">
${presetParamsXml.join('\n')}
  </PRESET>
  <SCRIPT_CONTENT/>
</RACKSPACE>
`

  return {
    rackspaceName,
    rackspaceXml,
    widgetCount: uniqueBindings.length,
  }
}

// Zero-dependency PKZIP builder (STORE method 0 with IEEE CRC-32)
const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    tbl[i] = c >>> 0
  }
  return tbl
})()

function crc32(buf: Buffer): number {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  }
  return (c ^ 0xffffffff) >>> 0
}

export function buildZipArchiveBuffer(entries: Array<{ filename: string; data: Buffer }>): Buffer {
  const localParts: Buffer[] = []
  const centralParts: Buffer[] = []
  let offset = 0

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.filename, 'utf8')
    const dataBuf = entry.data
    const sum = crc32(dataBuf)

    const localHdr = Buffer.alloc(30 + nameBuf.length)
    localHdr.writeUInt32LE(0x04034b50, 0)
    localHdr.writeUInt16LE(20, 4)
    localHdr.writeUInt16LE(0x0800, 6) // UTF-8 filename flag
    localHdr.writeUInt16LE(0, 8) // STORE
    localHdr.writeUInt16LE(0, 10)
    localHdr.writeUInt16LE(0x598f, 12)
    localHdr.writeUInt32LE(sum, 14)
    localHdr.writeUInt32LE(dataBuf.length, 18)
    localHdr.writeUInt32LE(dataBuf.length, 22)
    localHdr.writeUInt16LE(nameBuf.length, 26)
    localHdr.writeUInt16LE(0, 28)
    nameBuf.copy(localHdr, 30)

    const centralHdr = Buffer.alloc(46 + nameBuf.length)
    centralHdr.writeUInt32LE(0x02014b50, 0)
    centralHdr.writeUInt16LE(20, 4)
    centralHdr.writeUInt16LE(20, 6)
    centralHdr.writeUInt16LE(0x0800, 8)
    centralHdr.writeUInt16LE(0, 10)
    centralHdr.writeUInt16LE(0, 12)
    centralHdr.writeUInt16LE(0x598f, 14)
    centralHdr.writeUInt32LE(sum, 16)
    centralHdr.writeUInt32LE(dataBuf.length, 20)
    centralHdr.writeUInt32LE(dataBuf.length, 24)
    centralHdr.writeUInt16LE(nameBuf.length, 28)
    centralHdr.writeUInt16LE(0, 30)
    centralHdr.writeUInt16LE(0, 32)
    centralHdr.writeUInt16LE(0, 34)
    centralHdr.writeUInt16LE(0, 36)
    centralHdr.writeUInt32LE(0, 38)
    centralHdr.writeUInt32LE(offset, 42)
    nameBuf.copy(centralHdr, 46)

    localParts.push(localHdr, dataBuf)
    centralParts.push(centralHdr)
    offset += localHdr.length + dataBuf.length
  }

  const centralBuf = Buffer.concat(centralParts)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(centralBuf.length, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)

  return Buffer.concat([...localParts, centralBuf, eocd])
}
