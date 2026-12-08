import { StyleSheet, Text, View } from "@react-pdf/renderer"

import type { DssrptUniformMetaFields } from "./reportPdf"

/** Under county/report header — one meta line, repeats on every page (I-1-I471). */
export const DSSRPT_UNIFORM_META_TOP = 90
/** Allows a second wrapped line (e.g. Payroll Quarter) without colliding with content. */
export const DSSRPT_UNIFORM_META_HEIGHT = 28

const styles = StyleSheet.create({
  row: {
    position: "absolute",
    left: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    fontSize: 7,
    fontFamily: "Helvetica",
  },
  part: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
  },
  label: {
    fontFamily: "Helvetica-Bold",
  },
  value: {
    fontFamily: "Helvetica-Bold",
  },
})

function MetaPart({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null
  return (
    <View style={styles.part}>
      <Text style={styles.label}>{label} </Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  )
}

/**
 * Uniform DSSRPT2–5 report chrome (I-1-I471), one line:
 * DSSRPT2–4: Report ID / Run Date / FY/QTR / Period Starting / Period Ending
 * DSSRPT5: Report ID / Run Date / Payroll Quarter only (no time-study period fields).
 */
export function DssrptUniformReportMeta({
  reportId,
  runDate,
  fyQtr,
  periodStarting,
  periodEnding,
  payrollQuarter,
  top = DSSRPT_UNIFORM_META_TOP,
  width = 544,
}: DssrptUniformMetaFields & {
  top?: number
  width?: number
}) {
  return (
    <View style={[styles.row, { top, width }]} fixed>
      <MetaPart label="Report ID:" value={reportId} />
      <MetaPart label="Run Date:" value={runDate} />
      <MetaPart label="FY/QTR:" value={fyQtr} />
      <MetaPart label="Period Starting:" value={periodStarting} />
      <MetaPart label="Period Ending:" value={periodEnding} />
      <MetaPart label="Payroll Quarter:" value={payrollQuarter} />
    </View>
  )
}

export function resolveDssrptUniformContentTop(extraBelowMeta = 8): number {
  return DSSRPT_UNIFORM_META_TOP + DSSRPT_UNIFORM_META_HEIGHT + extraBelowMeta
}
