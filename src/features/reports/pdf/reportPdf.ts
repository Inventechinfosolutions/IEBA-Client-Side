// Report PDF data layer — unwrap API responses, grouping, titles, and image helpers.

import { formatCountyDisplayName } from "@/features/department/lib/departmentReport.utils"

export type ReportDataRecord = {
  employeeId?: string
  employeename: string
  program: string
  activity: string
  mastercode: string
  activitytime: string | number
  traveltime: string | number
}

export type GroupedProgram = {
  program: string
  records: ReportDataRecord[]
  totalActivityTimeForProg: number
  totalTravelTime: number
  totalTime: number
}

export type GroupedEmployee = {
  employeeKey: string
  empname: string
  programs: GroupedProgram[]
}

export type ReportPdfMeta = {
  reportCode: string
  countyName?: string
  countyLogoSrc?: string
  rightLogoSrc?: string
  reportTitle?: string
}

export type ResolvedReportPdfMeta = {
  reportCode: string
  countyName: string
  reportTitle: string
  countyLogoSrc?: string
  rightLogoSrc?: string
}

export type P100ReportPdfProps = {
  records: ReportDataRecord[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type P101GroupedActivity = {
  activity: string
  records: ReportDataRecord[]
  totalActivityTimeForActivity: number
  totalTravelTime: number
  totalTime: number
}

export type P101GroupedEmployee = {
  employeeKey?: string
  employeename: string
  activities: P101GroupedActivity[]
}

export type P101AllCategoryTotals = {
  ffpTotal: number
  maaTotal: number
  /** FFP + MAA hours (pre-remap), matching the client mockup combined total. */
  periodTotal: number
}

export type P101ReportPdfProps = {
  records: ReportDataRecord[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
  /** Pre-remap FFP/MAA totals keyed by employee group key (`id:<id>` or `name:<name>`) — P101-ALL only. */
  categoryTotalsByEmployee?: Map<string, P101AllCategoryTotals>
}

export type P110SSRecord = {
  employeeId: string
  employeename: string
  date: string
  program: string
  subactivity: string
  description: string
  activitytime: string | number
}

export type P110SSDateGroup = {
  date: string
  records: P110SSRecord[]
  totalActivityTime: number
  totalTime: number
}

export type P110SSGroupedEmployee = {
  employeeId: string
  employeename: string
  dates: P110SSDateGroup[]
}

export type P110SSReportPdfProps = {
  employees: P110SSGroupedEmployee[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type P110Record = {
  employeeId: string
  employeename: string
  date: string
  program: string
  subactivity: string
  description: string
  mastercode: string
  activitytime: string | number
  traveltime: string | number
}

/** Per-day grey totals split by activity code type (FFP / MAA / other). */
export type P110CodeTypeTotal = {
  label: string
  totalActivityTime: number
  totalTravelTime: number
  totalTime: number
}

export type P110DateGroup = {
  date: string
  records: P110Record[]
  totalActivityTime: number
  totalTravelTime: number
  totalTime: number
  codeTypeTotals: P110CodeTypeTotal[]
}

export type P110GroupedEmployee = {
  employeeId: string
  employeename: string
  dates: P110DateGroup[]
}

/** Classic = true daily + grand totals; ffpMaa = Tuolumne FFP/MAA day/grand splits. */
export type P110TotalsMode = "classic" | "ffpMaa"

export type P110ReportPdfProps = {
  employees: P110GroupedEmployee[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
  /** Defaults from reportCode: P110-FFP_MAA → ffpMaa, otherwise classic. */
  totalsMode?: P110TotalsMode
}

export function resolveP110TotalsMode(reportCode?: string): P110TotalsMode {
  const code = String(reportCode ?? "").toUpperCase()
  if (
    code === "P110-FFP_MAA" ||
    code === "FFP-MAA" ||
    code === "P110-FFP" ||
    code === "P110-FFP-MAA"
  ) {
    return "ffpMaa"
  }
  return "classic"
}

export type P111Record = {
  employeeId?: string
  employeename: string
  date: string
  starttime: string
  endtime: string
  program: string
  subactivity: string
  description: string
  mastercode: string
  activitytime: string | number
}

export type P111DateGroup = {
  date: string
  records: P111Record[]
  totalActivityTime: number
}

export type P111GroupedEmployee = {
  employeeId?: string
  employeename: string
  dates: P111DateGroup[]
}

export type P111ReportPdfProps = {
  employees: P111GroupedEmployee[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type P112Record = {
  employeeId?: string
  employeename: string
  date: string
  starttime: string
  endtime: string
  program: string
  subactivity: string
  description: string
  mastercode: string
  activitytime: string | number
  traveltime: string | number
}

export type P112DateGroup = {
  date: string
  records: P112Record[]
  totalActivityTime: number
  totalTravelTime: number
}

export type P112GroupedEmployee = {
  employeeId?: string
  employeename: string
  dates: P112DateGroup[]
}

export type P112ReportPdfProps = {
  employees: P112GroupedEmployee[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type P130Activity = {
  subactivity: string
  activitytime: number
}

export type P130Employee = {
  employeename: string
  employeeactivitytotal: number
  employeeactivitypercentage: string
  activities: P130Activity[]
}

export type P130Program = {
  program: string
  programcode: string
  programtotal: number
  programtotalpercentage: number
  employees: P130Employee[]
}

export type P130ReportData = {
  programs: P130Program[]
}

export type P130ReportPdfProps = {
  programs: P130Program[]
  programCodes: string
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type Dssrpt1DateEntry = {
  date: string
  activityTime: string | number
}

export type Dssrpt1Activity = {
  activityCode: string
  activityName: string
  dates: Dssrpt1DateEntry[]
}

export type Dssrpt1Employee = {
  employeeName: string
  empl: string
  Unit: string
  employeePosition?: string
  activities: Dssrpt1Activity[]
  diaplyTotals: Dssrpt1DateEntry[]
  nonAllocable: Dssrpt1DateEntry[]
  totalHours: Dssrpt1DateEntry[]
}

export type DSSRPT1ReportPdfProps = {
  employees: Dssrpt1Employee[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type Dssrpt2Program = {
  activityCode: string
  activityName: string
  activityTime: number
  allocatedFte: number
}

export type Dssrpt2GroupedEmployee = {
  employeename: string
  employeeId: string
  totalActivityTime: number
  totalFteHours: number
  programs: Dssrpt2Program[]
}

export type Dssrpt2ReportDetails = {
  reportCode: string
  runDate: string
}

export type DSSRPT2Unwrapped = {
  employees: Dssrpt2GroupedEmployee[]
  reportDetails: Dssrpt2ReportDetails
  periodStarting: string
  periodEnding: string
}

export type DSSRPT2ReportPdfProps = {
  employees: Dssrpt2GroupedEmployee[]
  reportDetails: Dssrpt2ReportDetails
  periodStarting: string
  periodEnding: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type Dssrpt3Activity = {
  activityname: string
  activitycode: string
  caseworkeractivitytime: number
  supervisoractivitytime: number
  totalactivitytime: number
  totalfte: number
}

export type Dssrpt3CostPool = {
  costpoolname: string
  activities: Dssrpt3Activity[]
  caseworkertotalallochours: number
  supervisortotalallochours: number
  totalallochours: number
  totalnonallochours: number
  caseworkertotalfte: number
  supervisortotalfte: number
  totalfte: number
}

export type Dssrpt3ReportPayload = {
  fiscalYear: string
  costPools: Dssrpt3CostPool[]
  granttotalcaseworkerallocable: number
  granttotalsupervisorallocable: number
  granttotal: number
  granttotalnonallocable: number
  grantotalcaseworkerfte: number
  grantotalsupervisorfte: number
  granttotalfte: number
}

export type DSSRPT3ReportPdfProps = {
  payload: Dssrpt3ReportPayload
  isMonthly: boolean
  month?: string
  dateFrom?: string
  dateTo?: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type Dssrpt4Employee = {
  empname: string
  empalloc: number
  empnonalloc: number
  emptotal: number
  empfte: number
  empcost: number
}

export type Dssrpt4CostPool = {
  costpoolname: string
  employees: Dssrpt4Employee[]
  totalcostpoolalloc: number
  totalcostpoolnonalloc: number
  totalcostpooltotal: number
  totalfte: number
  totalcost: number
}

export type Dssrpt4ReportPayload = {
  costpools: Dssrpt4CostPool[]
  grandtotalalloc: number
  grandtotalnonalloc: number
  grandtotal: number
  grandtotalfte: number
  grandtotalcosts: number
}

export type DSSRPT4ReportPdfProps = {
  payload: Dssrpt4ReportPayload
  periodStarting: string
  periodEnding: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type Dssrpt5DateRow = {
  date: string
  empid: string
  empname: string
  salary: string | number
  fica: string | number
  pers: string | number
  cafe: string | number
  stdlife: string | number
  defcomp: string | number
  spa: string | number
  cashout: string | number
  cellstipend: string | number
  ot: string | number
  recruitingincentive: string | number
  payout: string | number
  subtotal: string | number
  standbysalary: string | number
  standbyfica: string | number
  standbysubtotal: string | number
  standbytotal: string | number
}

export type Dssrpt5ReportPayload = {
  dates: Dssrpt5DateRow[]
  gtsalary: string | number
  gtfica: string | number
  gtpers: string | number
  gtcafe: string | number
  gtstdLife: string | number
  gtdefComp: string | number
  gtspa: string | number
  gtCashout: string | number
  gtCellStipend: string | number
  gtOt: string | number
  gtRecruitingIncentive: string | number
  gtPayout: string | number
  gtsubTotal: string | number
  gtGrandTotal: string | number
  gtStandbySalary: string | number
  gtStandbyFica: string | number
  gtStandbySubtotal: string | number
  gtStandbyGrandtotal: string | number
  gtSalaryFicaSalary: string | number
  gtSalaryFicaFica: string | number
  gtSubTotalPlusStandbyWageCosts: string | number
  gtGrandTotalPlusStandbyWageCosts: string | number
}

export type DSSRPT5ReportPdfProps = {
  payload: Dssrpt5ReportPayload
  runDate: string
  payrollQuarterFrom: string
  payrollQuarterTo: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type Ac741Program = {
  program: string
  subactivity: string
  activitytime: number
}

export type Ac741Employee = {
  employeename: string
  employeeno: string
  programs: Ac741Program[]
}

export type AC741ReportPdfProps = {
  employees: Ac741Employee[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
}

/** One timestudy row for ICS Form 214 Activity Log. */
export type Ics214Activity = {
  date: string
  employeename: string
  userid: string
  programname: string
  programcode: string
  /** Combined activity code + name from SP (e.g. "FFP-01 Case Management"). */
  activity: string
  activitycode: string
  activityname: string
  startdatetime: string
  enddatetime: string
  comments: string
}

export type Ics214Employee = {
  employeename: string
  startdate: string
  enddate: string
  program: string
  activities: Ics214Activity[]
}

export type ICS214ReportPdfProps = {
  employees: Ics214Employee[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type MaatcmActivity = {
  activityname: string
  code: string
  total: number
  totalper: string
  dayValues: string[]
  /** Shown on the report but excluded from every total and % (e.g. CTO on the Madera copy). */
  infoOnly: boolean
}

export type MaatcmEmployee = {
  employeename: string
  jobclassification: string
  employeenumber: string
  claimingunit: string
  claimingunitlocation: string
  totalhours: number
  activities: MaatcmActivity[]
  spmptotal: number
  nonspmptotal: number
  activityCodeTypes: string[]
  noofdaysinmonth: number
  month: number | string
  year: number | string
}

export type MAATCMReportPdfProps = {
  employees: MaatcmEmployee[]
  isMonthly: boolean
  dateFrom?: string
  dateTo?: string
  activityCodeTypes?: string[]
  printedOn?: string
  meta?: ReportPdfMeta
  variant?: MaatcmReportVariant
}

export type MaatcmReportVariant = "default" | "madera"

export type ClpppEmployee = MaatcmEmployee & {
  firstname: string
  lastname: string
  middleinitial: string
  program: string
}

export type CLPPPReportPdfProps = {
  employees: ClpppEmployee[]
  printedOn?: string
  meta?: ReportPdfMeta
}

export type McahTvtsWeek = {
  label: string
  cat1: number
  cat2: number
  cat3: number
  total: number
}

export type McahTvtsEmployee = {
  employeename: string
  month: string
  budgetLine: string
  jobClassificationName: string
  department: string
  weeks: McahTvtsWeek[]
  category1Totals: number
  category2Totals: number
  category3Totals: number
  totalTotals: number
  category1Contribution: number
  category2Contribution: number
  category3Contribution: number
  totalContribution: number
}

export type MCAHTVTSReportPdfProps = {
  employees: McahTvtsEmployee[]
  printedOn?: string
  meta?: ReportPdfMeta
}

export type QtrMonthProgram = {
  program: string
  programcode: string
  totalEnhancedPercentageOfProgram: number
  totalnonEnhancedPercentageOfProgram: number
  totalnonClaimablePercentageOfProgram: number
  totalPercentageOfProgram: number
  salaryEnhanced: number
  salaryNonEnhanced: number
  salaryNonClaimable: number
  benefitsEnhanced: number
  benefitsNonEnhanced: number
  benefitsNonClaimable: number
  percentageOfTimeWorked: number
  totalProgramHrs: number
}

export type QtrMonthEmployee = {
  employeeName: string
  classification: string
  programs: QtrMonthProgram[]
  totalSalaryEnhanced: number
  totalSalaryNonEnhanced: number
  totalSalaryNonClaimable: number
  totalBenefitsEnhanced: number
  totalBenefitsNonEnhanced: number
  totalBenefitsNonClaimable: number
  totalPercentageOfTimeWorked: number
  totalEmployeeSalary: number
  totalEmployeeBenefits: number
}

export type QTRMONTHReportPdfProps = {
  employees: QtrMonthEmployee[]
  timeStudyPeriod: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type TcmMaaAdhocCategory = {
  name: string
}

export type TcmMaaAdhocEmployee = {
  employeename: string
  jobclassification: string
  category_hours: Record<string, number>
}

export type TcmMaaAdhocPayload = {
  categories: TcmMaaAdhocCategory[]
  employees: TcmMaaAdhocEmployee[]
}

export type TCMMAAADHOCReportPdfProps = {
  payload: TcmMaaAdhocPayload
  activityCodeTypes?: string[]
  printedOn?: string
  meta?: ReportPdfMeta
}

export type TscrProgramRecord = {
  program_name: string
  prog_nonm_hrs: number
  prog_none_hrs: number
  prog_enh_hrs: number
  nonm_perc: number
  none_perc: number
  enh_perc: number
  dis_nonm_hrs: number
  dis_none_hrs: number
  dis_enh_hrs: number
  dis_nonm_perc: number
  dis_none_perc: number
  dis_enh_perc: number
  salary_total: number
  salary_nonm: number
  salary_none: number
  salary_enh: number
  benefits_total: number
  benefits_nonm: number
  benefits_none: number
  benefits_enh: number
  proghrs: string | number
  time_perc: number
  medical_pct: number
  budget_hrs: number
  budget_perc: number
}

export type TscrEmployee = {
  full_name: string
  totalts: string
  tsrecords: TscrProgramRecord[]
}

export type TSCRReportPdfProps = {
  employees: TscrEmployee[]
  startDate: string
  endDate: string
  printedOn?: string
  meta?: ReportPdfMeta
}

export type WicDayRecord = {
  date: string
  BFPC: number
  FMNP: number
  NutritionalEducation: number
  BreastfeedingSupport: number
  ClientServices: number
  GeneralAdministration: number
  NonSpecificTravel: number
  totalWicTime: number
  others: number
  paidTimeOff: number
  TotalTime: number
}

export type WicEmployee = {
  username: string
  jobClassificationName: string
  date: string
  periodSubcaption: string
  tsrecords: WicDayRecord[]
  wic_others: number
  final: number
}

export type WICReportPdfProps = {
  employees: WicEmployee[]
  printedOn?: string
  meta?: ReportPdfMeta
}

export type ReportPdfFooterVariant = "signature" | "signaturePerPage" | "pageOnly" | "minimal"

// --- unwrap /report/data ---

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" ? (value as Record<string, unknown>) : {}
}

const NESTED_LIST_KEYS = ["records", "reportData", "rows", "result", "items"] as const

function unwrapListData(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  if (!raw || typeof raw !== "object") return []

  const obj = raw as Record<string, unknown>

  for (const key of NESTED_LIST_KEYS) {
    if (Array.isArray(obj[key])) return obj[key] as unknown[]
  }

  const data = obj.data
  if (Array.isArray(data)) return data

  if (data && typeof data === "object") {
    const nested = data as Record<string, unknown>
    for (const key of NESTED_LIST_KEYS) {
      if (Array.isArray(nested[key])) return nested[key] as unknown[]
    }
    if (Array.isArray(nested.data)) return nested.data as unknown[]
  }

  return []
}

/** Collapse whitespace so the same person/activity is not split by trailing spaces etc. */
function normalizeReportText(value: string): string {
  return value.trim().replace(/\s+/g, " ")
}

function normalizeReportKey(value: string): string {
  return normalizeReportText(value).toLowerCase()
}

function extractEmployeeId(record: Record<string, unknown>): string {
  return String(
    record.employeeId ??
      record.employeeid ??
      record.userid ??
      record.userId ??
      record.USERID ??
      record.user_id ??
      "",
  ).trim()
}

/**
 * Resolve a stable grouping key per employee so rows with name-format variants
 * (e.g. "Nancy Cruz-Garcia" / "Cruz-garcia Nancy") merge when an `employeeId` is present.
 * Falls back to the normalized `employeename` when no id is returned.
 */
function resolveEmployeeGroupKey(employeeId: string | undefined, employeename: string): string {
  const trimmedId = (employeeId ?? "").trim()
  if (trimmedId) return `id:${trimmedId.toLowerCase()}`
  const normalizedName = normalizeReportKey(employeename)
  return normalizedName ? `name:${normalizedName}` : ""
}

export function unwrapReportDataRecords(raw: unknown): ReportDataRecord[] {
  return unwrapListData(raw).map((row) => {
    const record = asRecord(row)
    return {
      employeeId: extractEmployeeId(record),
      employeename: normalizeReportText(String(record.employeename ?? record.employeeName ?? "")),
      program: normalizeReportText(String(record.program ?? "")),
      activity: normalizeReportText(String(record.activity ?? "")),
      mastercode: normalizeReportText(String(record.mastercode ?? record.masterCode ?? "")),
      activitytime: (record.activitytime ?? record.activityTime ?? 0) as string | number,
      traveltime: (record.traveltime ?? record.travelTime ?? 0) as string | number,
    }
  })
}

export function formatReportDisplayDate(raw?: string): string {
  if (!raw) return ""
  const trimmed = raw.trim()
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (isoMatch) {
    const [, yyyy, mm, dd] = isoMatch
    return `${mm}-${dd}-${yyyy}`
  }
  return trimmed
}

function parseDateEntries(raw: unknown): Dssrpt1DateEntry[] {
  if (!Array.isArray(raw)) return []
  return raw.map((entry) => {
    const row = asRecord(entry)
    return {
      date: String(row.date ?? ""),
      activityTime: (row.activityTime ?? row.activitytime ?? 0) as string | number,
    }
  })
}

function parseActivities(raw: unknown): Dssrpt1Activity[] {
  if (!Array.isArray(raw)) return []
  return raw.map((item) => {
    const row = asRecord(item)
    return {
      activityCode: String(row.activityCode ?? ""),
      activityName: String(row.activityName ?? ""),
      dates: parseDateEntries(row.dates),
    }
  })
}

export function unwrapDssrpt1Employees(raw: unknown): Dssrpt1Employee[] {
  return unwrapListData(raw).map((item) => {
    const row = asRecord(item)
    return {
      employeeName: String(row.employeeName ?? row.employeename ?? ""),
      empl: String(row.empl ?? row.employeeId ?? ""),
      Unit: String(row.Unit ?? row.unit ?? ""),
      employeePosition: String(row.employeePosition ?? row.position ?? ""),
      activities: parseActivities(row.activities),
      diaplyTotals: parseDateEntries(row.diaplyTotals),
      nonAllocable: parseDateEntries(row.nonAllocable),
      totalHours: parseDateEntries(row.totalHours),
    }
  })
}

// --- P100 grouping ---

function toNumber(value: string | number): number {
  const parsed = parseFloat(String(value))
  return Number.isFinite(parsed) ? parsed : 0
}

/**
 * Group P100 rows by employee → program.
 *
 * Employees are keyed by `employeeId` so the same person is not split across
 * pages when the API returns name variants (e.g. "Kelly Romp" / "Romp Kelly").
 * Falls back to the normalized name when no id is present.
 */
export function groupReportDataByEmployee(records: ReportDataRecord[]): GroupedEmployee[] {
  return records.reduce<GroupedEmployee[]>((acc, curr) => {
    const employeeKey =
      resolveEmployeeGroupKey(curr.employeeId, curr.employeename) ||
      `name:${normalizeReportKey(curr.employeename)}`
    let employee = acc.find((emp) => emp.employeeKey === employeeKey)

    if (!employee) {
      employee = { employeeKey, empname: curr.employeename, programs: [] }
      acc.push(employee)
    } else if (!employee.empname && curr.employeename) {
      employee.empname = curr.employeename
    }

    let program = employee.programs.find((prog) => prog.program === curr.program)

    if (!program) {
      program = {
        program: curr.program,
        records: [],
        totalActivityTimeForProg: 0,
        totalTravelTime: 0,
        totalTime: 0,
      }
      employee.programs.push(program)
    }

    program.records.push(curr)
    program.totalActivityTimeForProg += toNumber(curr.activitytime)
    program.totalTravelTime += toNumber(curr.traveltime)
    program.totalTime = program.totalActivityTimeForProg + program.totalTravelTime

    return acc
  }, [])
}

export function getEmployeeGrandTotals(employee: GroupedEmployee): {
  activityTime: number
  travelTime: number
  totalTime: number
} {
  const activityTime = employee.programs.reduce((sum, program) => sum + program.totalActivityTimeForProg, 0)
  const travelTime = employee.programs.reduce((sum, program) => sum + program.totalTravelTime, 0)
  const totalTime = employee.programs.reduce((sum, program) => sum + program.totalTime, 0)
  return { activityTime, travelTime, totalTime }
}

export function formatReportTime(value: string | number): string {
  const n = Number(value)
  return n ? n.toFixed(2) : "0.00"
}

/**
 * DSSRPT2 FTE: 2 decimals, round-half-down.
 * 0.02500 → 0.02; anything above 0.025 → 0.03.
 */
export function formatDssrpt2Fte(value: string | number): string {
  const n = Number(value)
  if (!Number.isFinite(n) || n === 0) return "0.00"
  const sign = n < 0 ? -1 : 1
  const scaledText = (Math.abs(n) * 100).toFixed(12)
  const [wholeRaw, fracRaw = ""] = scaledText.split(".")
  const frac = fracRaw.replace(/0+$/, "")
  const firstDigit = Number(frac[0] ?? "0")
  const hasMore = frac.length > 1
  let whole = Number(wholeRaw)
  if (firstDigit > 5 || (firstDigit === 5 && hasMore)) {
    whole += 1
  }
  return (sign * (whole / 100)).toFixed(2)
}

// --- P101 grouping (by activity within employee) ---

/**
 * Group P101 rows by employee → activity → program.
 *
 * Employees are keyed by `employeeId` (falling back to normalized `employeename`)
 * so the same person is not split across pages when the API returns name variants
 * (e.g. "Nancy Cruz-Garcia" / "Cruz-garcia Nancy"). Duplicate program lines under
 * an activity are summed — P101 is a summation report.
 */
export function groupP101DataByEmployee(records: ReportDataRecord[]): P101GroupedEmployee[] {
  const employees: P101GroupedEmployee[] = []
  const employeeIndexByKey = new Map<string, number>()

  for (const curr of records) {
    const employeeKey = resolveEmployeeGroupKey(curr.employeeId, curr.employeename)
    if (!employeeKey) continue

    let employeeIdx = employeeIndexByKey.get(employeeKey)
    if (employeeIdx === undefined) {
      employeeIdx = employees.length
      employeeIndexByKey.set(employeeKey, employeeIdx)
      employees.push({ employeeKey, employeename: curr.employeename, activities: [] })
    }
    const employee = employees[employeeIdx]!
    if (!employee.employeename && curr.employeename) {
      employee.employeename = curr.employeename
    }

    const activityKey = normalizeReportKey(curr.activity)
    let activityGroup = employee.activities.find(
      (act) => normalizeReportKey(act.activity) === activityKey,
    )

    if (!activityGroup) {
      activityGroup = {
        activity: curr.activity,
        records: [],
        totalActivityTimeForActivity: 0,
        totalTravelTime: 0,
        totalTime: 0,
      }
      employee.activities.push(activityGroup)
    }

    const programKey = `${normalizeReportKey(curr.program)}|${normalizeReportKey(curr.mastercode)}`
    const existingProgram = activityGroup.records.find(
      (row) =>
        `${normalizeReportKey(row.program)}|${normalizeReportKey(row.mastercode)}` === programKey,
    )

    const activityTime = toNumber(curr.activitytime)
    const travelTime = toNumber(curr.traveltime)

    if (existingProgram) {
      existingProgram.activitytime = toNumber(existingProgram.activitytime) + activityTime
      existingProgram.traveltime = toNumber(existingProgram.traveltime) + travelTime
    } else {
      activityGroup.records.push({
        ...curr,
        activitytime: activityTime,
        traveltime: travelTime,
      })
    }

    activityGroup.totalActivityTimeForActivity += activityTime
    activityGroup.totalTravelTime += travelTime
    activityGroup.totalTime += activityTime + travelTime
  }

  return employees
}

export function getP101EmployeeGrandTotals(employee: P101GroupedEmployee): {
  activityTime: number
  travelTime: number
  totalTime: number
} {
  const activityTime = employee.activities.reduce(
    (sum, activity) => sum + activity.totalActivityTimeForActivity,
    0,
  )
  const travelTime = employee.activities.reduce((sum, activity) => sum + activity.totalTravelTime, 0)
  const totalTime = employee.activities.reduce((sum, activity) => sum + activity.totalTime, 0)
  return { activityTime, travelTime, totalTime }
}

export function calculateP101Percentage(value: number, grandTotal: number): string {
  if (!grandTotal || grandTotal === 0) return "0.00%"
  return `${((value / grandTotal) * 100).toFixed(2)}%`
}

/** Catch-all FFP activity used by P101-ALL for every non-FFP code. */
export const P101_ALL_FFP_CATCHALL_ACTIVITY = "FFP-05 Program Specific Admin"
export const P101_ALL_FFP_CATCHALL_MASTERCODE = "5 N"

/** True when the activity label is an FFP code (e.g. FFP-05 Program Specific Admin). */
export function isFfpActivityLabel(activity: string): boolean {
  const raw = normalizeReportKey(activity)
  return raw.startsWith("ffp-") || raw.startsWith("ffp ")
}

/** True when the activity label is an MAA code (e.g. MAA-01 Other Activities). */
export function isMaaActivityLabel(activity: string): boolean {
  const raw = normalizeReportKey(activity)
  return raw.startsWith("maa-") || raw.startsWith("maa ")
}

/** @deprecated Prefer isFfpActivityLabel — mastercode is often "5 N", not "FFP-05". */
export function isFfpMasterCode(mastercode: string): boolean {
  return normalizeReportKey(mastercode).startsWith("ffp")
}

/**
 * Pre-remap FFP / MAA / combined totals per employee for P101-ALL footer lines.
 * Combined total is FFP + MAA only (matches client mockup).
 */
export function getP101AllCategoryTotalsByEmployee(
  records: ReportDataRecord[],
): Map<string, P101AllCategoryTotals> {
  const totals = new Map<string, P101AllCategoryTotals>()

  for (const record of records) {
    const key = resolveEmployeeGroupKey(record.employeeId, record.employeename)
    if (!key) continue

    const hours = toNumber(record.activitytime) + toNumber(record.traveltime)
    const existing = totals.get(key) ?? { ffpTotal: 0, maaTotal: 0, periodTotal: 0 }

    if (isMaaActivityLabel(record.activity)) {
      existing.maaTotal += hours
    } else {
      // FFP codes and non-FFP codes that roll into FFP-05 on P101-ALL.
      existing.ffpTotal += hours
    }

    existing.periodTotal = existing.ffpTotal + existing.maaTotal
    totals.set(key, existing)
  }

  return totals
}

export function getP101AllTotalsForEmployee(
  totalsByEmployee: Map<string, P101AllCategoryTotals> | undefined,
  employeeKeyOrName: string,
  fallbackEmployeeName?: string,
): P101AllCategoryTotals {
  const empty: P101AllCategoryTotals = { ffpTotal: 0, maaTotal: 0, periodTotal: 0 }
  if (!totalsByEmployee) return empty
  const direct = totalsByEmployee.get(employeeKeyOrName)
  if (direct) return direct
  const normalizedName = normalizeReportKey(fallbackEmployeeName ?? employeeKeyOrName)
  if (!normalizedName) return empty
  return (
    totalsByEmployee.get(`name:${normalizedName}`) ??
    totalsByEmployee.get(normalizedName) ??
    empty
  )
}

/** Month + year label for P101-ALL period total line (e.g. "May 2026"). */
export function formatP101AllPeriodLabel(startDate: string, endDate?: string): string {
  const raw = (startDate || endDate || "").trim()
  if (!raw) return "Period"

  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw)
  const mdY = /^(\d{2})-(\d{2})-(\d{4})$/.exec(raw)
  let year: number | undefined
  let monthIndex: number | undefined

  if (iso) {
    year = Number(iso[1])
    monthIndex = Number(iso[2]) - 1
  } else if (mdY) {
    year = Number(mdY[3])
    monthIndex = Number(mdY[1]) - 1
  }

  if (year === undefined || monthIndex === undefined || monthIndex < 0 || monthIndex > 11) {
    return "Period"
  }

  const monthName = new Date(year, monthIndex, 1).toLocaleString("en-US", { month: "long" })
  return `${monthName} ${year}`
}

/**
 * P101-ALL: keep FFP and MAA rows as-is; remap other non-FFP program codes into FFP-05
 * (WIC / BH / DSS / other PH). MAA stays broken out by code like basic P101.
 */
export function remapP101AllNonFfpToFfp05(records: ReportDataRecord[]): ReportDataRecord[] {
  if (!records.length) return records

  let ffp05Activity = P101_ALL_FFP_CATCHALL_ACTIVITY
  let ffp05Mastercode = P101_ALL_FFP_CATCHALL_MASTERCODE
  for (const record of records) {
    if (/^ffp-05\b/i.test(record.activity.trim())) {
      ffp05Activity = record.activity
      if (record.mastercode.trim()) ffp05Mastercode = record.mastercode
      break
    }
  }

  return records.map((record) => {
    if (isFfpActivityLabel(record.activity) || isMaaActivityLabel(record.activity)) {
      return record
    }
    return {
      ...record,
      activity: ffp05Activity,
      mastercode: ffp05Mastercode,
    }
  })
}

// --- P110-SS unwrap / grouping ---

export function unwrapP110SSRecords(raw: unknown): P110SSRecord[] {
  return unwrapListData(raw).map((row) => {
    const record = asRecord(row)
    return {
      employeeId: extractEmployeeId(record),
      employeename: String(record.employeename ?? record.employeeName ?? ""),
      date: String(record.date ?? ""),
      program: String(record.program ?? ""),
      subactivity: String(record.subactivity ?? record.subActivity ?? record.activity ?? ""),
      description: String(record.description ?? record.comments ?? ""),
      activitytime: (record.activitytime ?? record.activityTime ?? 0) as string | number,
    }
  })
}

export function groupP110SSByEmployee(records: P110SSRecord[]): P110SSGroupedEmployee[] {
  const grouped: Record<
    string,
    { employeeId: string; employeename: string; dates: Record<string, P110SSDateGroup> }
  > = {}

  for (const record of records) {
    const groupKey = resolveEmployeeGroupKey(record.employeeId, record.employeename) || record.employeename
    if (!grouped[groupKey]) {
      grouped[groupKey] = {
        employeeId: record.employeeId,
        employeename: record.employeename,
        dates: {},
      }
    } else if (!grouped[groupKey].employeename && record.employeename) {
      grouped[groupKey].employeename = record.employeename
    }

    const employee = grouped[groupKey]
    if (!employee.dates[record.date]) {
      employee.dates[record.date] = {
        date: record.date,
        records: [],
        totalActivityTime: 0,
        totalTime: 0,
      }
    }

    const dateGroup = employee.dates[record.date]
    dateGroup.records.push(record)
    const activityTime = toNumber(record.activitytime)
    dateGroup.totalActivityTime += activityTime
    dateGroup.totalTime += activityTime
  }

  return Object.values(grouped).map((employee) => ({
    employeeId: employee.employeeId,
    employeename: employee.employeename,
    dates: Object.values(employee.dates),
  }))
}

export function getP110SSGrandTotal(employee: P110SSGroupedEmployee): number {
  return employee.dates.reduce((sum, dateGroup) => sum + dateGroup.totalTime, 0)
}

// --- P110 unwrap / grouping ---

/** True when the activity label is an FFP code (e.g. FFP-05, FFP 50). */
export function isP110FfpActivity(subactivity: string): boolean {
  const raw = normalizeReportText(subactivity).toUpperCase()
  return raw.startsWith("FFP-") || raw.startsWith("FFP ")
}

/** True when the activity label is an MAA code. */
export function isP110MaaActivity(subactivity: string): boolean {
  const raw = normalizeReportText(subactivity).toUpperCase()
  return raw.startsWith("MAA-") || raw.startsWith("MAA ") || raw === "MAA"
}

/**
 * Bucket a P110 detail row for day totals.
 * FFP and MAA are called out explicitly; anything else uses its first token.
 */
export function getP110CodeTypeLabel(subactivity: string): string {
  if (isP110FfpActivity(subactivity)) return "FFP"
  if (isP110MaaActivity(subactivity)) return "MAA"
  const token = normalizeReportText(subactivity).split(/[\s-]/)[0] ?? ""
  return token ? token.toUpperCase() : "Other"
}

/**
 * FFP column value — show activity.activityCode (aliased as mastercode).
 * Tuolumne labels activities "FFP-05 …"; other counties use "0700 …" etc. but still
 * return numeric FFP codes (5, 12). Only blank MAA rows so the FFP column stays FFP-only.
 */
export function getP110FfpColumnValue(record: Pick<P110Record, "subactivity" | "mastercode">): string {
  if (isP110MaaActivity(record.subactivity)) return ""
  return String(record.mastercode ?? "").trim()
}

const P110_CODE_TYPE_ORDER = ["FFP", "MAA"] as const

function buildP110CodeTypeTotals(records: P110Record[]): P110CodeTypeTotal[] {
  const byLabel: Record<string, P110CodeTypeTotal> = {}

  for (const record of records) {
    const label = getP110CodeTypeLabel(record.subactivity)
    if (!byLabel[label]) {
      byLabel[label] = {
        label,
        totalActivityTime: 0,
        totalTravelTime: 0,
        totalTime: 0,
      }
    }
    const activityTime = toNumber(record.activitytime)
    const travelTime = toNumber(record.traveltime)
    byLabel[label].totalActivityTime += activityTime
    byLabel[label].totalTravelTime += travelTime
    // MAA grey Total Time stays 0 so FFP+MAA are not read as a combined day total.
    // Act Time still shows MAA hours. FFP (and other) totals use Act+Tvl as usual.
    if (label !== "MAA") {
      byLabel[label].totalTime += activityTime + travelTime
    }
  }

  return Object.values(byLabel).sort((a, b) => {
    const ai = P110_CODE_TYPE_ORDER.indexOf(a.label as (typeof P110_CODE_TYPE_ORDER)[number])
    const bi = P110_CODE_TYPE_ORDER.indexOf(b.label as (typeof P110_CODE_TYPE_ORDER)[number])
    const aRank = ai === -1 ? P110_CODE_TYPE_ORDER.length : ai
    const bRank = bi === -1 ? P110_CODE_TYPE_ORDER.length : bi
    if (aRank !== bRank) return aRank - bRank
    return a.label.localeCompare(b.label)
  })
}

export function unwrapP110Records(raw: unknown): P110Record[] {
  return unwrapListData(raw).map((row) => {
    const record = asRecord(row)
    return {
      employeeId: extractEmployeeId(record),
      employeename: String(record.employeename ?? record.employeeName ?? ""),
      date: String(record.date ?? ""),
      program: String(record.program ?? ""),
      subactivity: String(record.subactivity ?? record.subActivity ?? record.activity ?? ""),
      description: String(record.description ?? record.comments ?? ""),
      mastercode: String(record.mastercode ?? record.masterCode ?? ""),
      activitytime: (record.activitytime ?? record.activityTime ?? 0) as string | number,
      traveltime: (record.traveltime ?? record.travelTime ?? 0) as string | number,
    }
  })
}

export function groupP110ByEmployee(records: P110Record[]): P110GroupedEmployee[] {
  const grouped: Record<
    string,
    { employeeId: string; employeename: string; dates: Record<string, P110DateGroup> }
  > = {}

  for (const record of records) {
    const groupKey = resolveEmployeeGroupKey(record.employeeId, record.employeename) || record.employeename
    if (!grouped[groupKey]) {
      grouped[groupKey] = {
        employeeId: record.employeeId,
        employeename: record.employeename,
        dates: {},
      }
    } else if (!grouped[groupKey].employeename && record.employeename) {
      grouped[groupKey].employeename = record.employeename
    }

    const employee = grouped[groupKey]
    if (!employee.dates[record.date]) {
      employee.dates[record.date] = {
        date: record.date,
        records: [],
        totalActivityTime: 0,
        totalTravelTime: 0,
        totalTime: 0,
        codeTypeTotals: [],
      }
    }

    const dateGroup = employee.dates[record.date]
    dateGroup.records.push(record)
    const activityTime = toNumber(record.activitytime)
    const travelTime = toNumber(record.traveltime)
    dateGroup.totalActivityTime += activityTime
    dateGroup.totalTravelTime += travelTime
    dateGroup.totalTime += activityTime + travelTime
  }

  return Object.values(grouped).map((employee) => ({
    employeeId: employee.employeeId,
    employeename: employee.employeename,
    dates: Object.values(employee.dates).map((dateGroup) => ({
      ...dateGroup,
      codeTypeTotals: buildP110CodeTypeTotals(dateGroup.records),
    })),
  }))
}

export function getP110GrandTotals(employee: P110GroupedEmployee): {
  activityTime: number
  travelTime: number
  totalTime: number
} {
  const activityTime = employee.dates.reduce((sum, dateGroup) => sum + dateGroup.totalActivityTime, 0)
  const travelTime = employee.dates.reduce((sum, dateGroup) => sum + dateGroup.totalTravelTime, 0)
  const totalTime = employee.dates.reduce((sum, dateGroup) => sum + dateGroup.totalTime, 0)
  return { activityTime, travelTime, totalTime }
}

/** Employee-level grey totals, split the same way as per-day FFP/MAA rows. */
export function getP110CodeTypeGrandTotals(employee: P110GroupedEmployee): P110CodeTypeTotal[] {
  const byLabel: Record<string, P110CodeTypeTotal> = {}

  for (const dateGroup of employee.dates) {
    for (const codeTotal of dateGroup.codeTypeTotals) {
      if (!byLabel[codeTotal.label]) {
        byLabel[codeTotal.label] = {
          label: codeTotal.label,
          totalActivityTime: 0,
          totalTravelTime: 0,
          totalTime: 0,
        }
      }
      byLabel[codeTotal.label].totalActivityTime += codeTotal.totalActivityTime
      byLabel[codeTotal.label].totalTravelTime += codeTotal.totalTravelTime
      byLabel[codeTotal.label].totalTime += codeTotal.totalTime
    }
  }

  return Object.values(byLabel).sort((a, b) => {
    const ai = P110_CODE_TYPE_ORDER.indexOf(a.label as (typeof P110_CODE_TYPE_ORDER)[number])
    const bi = P110_CODE_TYPE_ORDER.indexOf(b.label as (typeof P110_CODE_TYPE_ORDER)[number])
    const aRank = ai === -1 ? P110_CODE_TYPE_ORDER.length : ai
    const bRank = bi === -1 ? P110_CODE_TYPE_ORDER.length : bi
    if (aRank !== bRank) return aRank - bRank
    return a.label.localeCompare(b.label)
  })
}

// --- P111 unwrap / grouping ---

export function unwrapP111Records(raw: unknown): P111Record[] {
  return unwrapListData(raw).map((row) => {
    const record = asRecord(row)
    return {
      employeeId: extractEmployeeId(record),
      employeename: String(record.employeename ?? record.employeeName ?? ""),
      date: String(record.date ?? ""),
      starttime: String(record.starttime ?? record.startTime ?? ""),
      endtime: String(record.endtime ?? record.endTime ?? ""),
      program: String(record.program ?? ""),
      subactivity: String(record.subactivity ?? record.subActivity ?? record.activity ?? ""),
      description: String(record.description ?? record.comments ?? ""),
      mastercode: String(record.mastercode ?? record.masterCode ?? ""),
      activitytime: (record.activitytime ?? record.activityTime ?? 0) as string | number,
    }
  })
}

export function groupP111ByEmployee(records: P111Record[]): P111GroupedEmployee[] {
  const grouped: Record<
    string,
    { employeeId?: string; employeename: string; dates: Record<string, P111DateGroup> }
  > = {}

  for (const record of records) {
    const groupKey = resolveEmployeeGroupKey(record.employeeId, record.employeename) || record.employeename
    if (!grouped[groupKey]) {
      grouped[groupKey] = { employeeId: record.employeeId, employeename: record.employeename, dates: {} }
    } else if (!grouped[groupKey].employeename && record.employeename) {
      grouped[groupKey].employeename = record.employeename
    }

    const employee = grouped[groupKey]
    if (!employee.dates[record.date]) {
      employee.dates[record.date] = {
        date: record.date,
        records: [],
        totalActivityTime: 0,
      }
    }

    const dateGroup = employee.dates[record.date]
    dateGroup.records.push(record)
    dateGroup.totalActivityTime += toNumber(record.activitytime)
  }

  return Object.values(grouped).map((employee) => ({
    employeeId: employee.employeeId,
    employeename: employee.employeename,
    dates: Object.values(employee.dates),
  }))
}

export function getP111GrandTotal(employee: P111GroupedEmployee): number {
  return employee.dates.reduce((sum, dateGroup) => sum + dateGroup.totalActivityTime, 0)
}

// --- P112 unwrap / grouping ---

export function unwrapP112Records(raw: unknown): P112Record[] {
  return unwrapListData(raw).map((row) => {
    const record = asRecord(row)
    return {
      employeeId: extractEmployeeId(record),
      employeename: String(record.employeename ?? record.employeeName ?? ""),
      date: String(record.date ?? ""),
      starttime: String(record.starttime ?? record.startTime ?? ""),
      endtime: String(record.endtime ?? record.endTime ?? ""),
      program: String(record.program ?? ""),
      subactivity: String(record.subactivity ?? record.subActivity ?? record.activity ?? ""),
      description: String(record.description ?? record.comments ?? ""),
      mastercode: String(record.mastercode ?? record.masterCode ?? ""),
      activitytime: (record.activitytime ?? record.activityTime ?? 0) as string | number,
      traveltime: (record.traveltime ?? record.travelTime ?? 0) as string | number,
    }
  })
}

export function groupP112ByEmployee(records: P112Record[]): P112GroupedEmployee[] {
  const grouped: Record<
    string,
    { employeeId?: string; employeename: string; dates: Record<string, P112DateGroup> }
  > = {}

  for (const record of records) {
    const groupKey = resolveEmployeeGroupKey(record.employeeId, record.employeename) || record.employeename
    if (!grouped[groupKey]) {
      grouped[groupKey] = { employeeId: record.employeeId, employeename: record.employeename, dates: {} }
    } else if (!grouped[groupKey].employeename && record.employeename) {
      grouped[groupKey].employeename = record.employeename
    }

    const employee = grouped[groupKey]
    if (!employee.dates[record.date]) {
      employee.dates[record.date] = {
        date: record.date,
        records: [],
        totalActivityTime: 0,
        totalTravelTime: 0,
      }
    }

    const dateGroup = employee.dates[record.date]
    dateGroup.records.push(record)
    dateGroup.totalActivityTime += toNumber(record.activitytime)
    dateGroup.totalTravelTime += toNumber(record.traveltime)
  }

  return Object.values(grouped).map((employee) => ({
    employeeId: employee.employeeId,
    employeename: employee.employeename,
    dates: Object.values(employee.dates),
  }))
}

export function getP112GrandTotals(employee: P112GroupedEmployee): {
  activityTime: number
  travelTime: number
} {
  const activityTime = employee.dates.reduce((sum, dateGroup) => sum + dateGroup.totalActivityTime, 0)
  const travelTime = employee.dates.reduce((sum, dateGroup) => sum + dateGroup.totalTravelTime, 0)
  return { activityTime, travelTime }
}

// --- P130 unwrap ---

function parseP130Activities(raw: unknown): P130Activity[] {
  if (!Array.isArray(raw)) return []

  return raw.map((item) => {
    const row = asRecord(item)
    return {
      subactivity: String(row.subactivity ?? row.activity ?? row.subActivity ?? ""),
      activitytime: toNumber((row.activitytime ?? row.activityTime ?? 0) as string | number),
    }
  })
}

function formatP130Percentage(value: string | number): string {
  const raw = String(value ?? "").trim()
  if (!raw) return ""
  return raw.includes("%") ? raw : `${toNumber(raw).toFixed(2)}%`
}

function parseP130Employees(raw: unknown): P130Employee[] {
  if (!Array.isArray(raw)) return []

  return raw.map((item) => {
    const row = asRecord(item)
    return {
      employeename: String(row.employeename ?? row.employeeName ?? ""),
      employeeactivitytotal: toNumber(
        (row.employeeactivitytotal ?? row.employeeActivityTotal ?? 0) as string | number,
      ),
      employeeactivitypercentage: formatP130Percentage(
        (row.employeeactivitypercentage ?? row.employeeActivityPercentage ?? "") as string | number,
      ),
      activities: parseP130Activities(row.activities),
    }
  })
}

function parseP130Programs(raw: unknown): P130Program[] {
  if (!Array.isArray(raw)) return []

  return raw.map((item) => {
    const row = asRecord(item)
    return {
      program: String(row.program ?? ""),
      programcode: String(row.programcode ?? row.programCode ?? ""),
      programtotal: toNumber((row.programtotal ?? row.programTotal ?? 0) as string | number),
      programtotalpercentage: toNumber(
        (row.programtotalpercentage ?? row.programTotalPercentage ?? 0) as string | number,
      ),
      employees: parseP130Employees(row.employees),
    }
  })
}

function extractP130ProgramsFromRecord(record: Record<string, unknown>): P130Program[] | null {
  if (!Array.isArray(record.programs)) return null
  return parseP130Programs(record.programs)
}

export function unwrapP130Response(raw: unknown): P130ReportData {
  const direct = extractP130ProgramsFromRecord(asRecord(raw))
  if (direct) return { programs: direct }

  const list = unwrapListData(raw)
  if (list.length > 0) {
    const fromFirst = extractP130ProgramsFromRecord(asRecord(list[0]))
    if (fromFirst) return { programs: fromFirst }
  }

  const root = asRecord(raw)
  const data = root.data
  if (data && typeof data === "object") {
    const fromData = extractP130ProgramsFromRecord(data as Record<string, unknown>)
    if (fromData) return { programs: fromData }

    if (Array.isArray(data) && data.length > 0) {
      const fromNested = extractP130ProgramsFromRecord(asRecord(data[0]))
      if (fromNested) return { programs: fromNested }
    }
  }

  return { programs: [] }
}

export function getP130ProgramCodes(programs: P130Program[]): string {
  return programs
    .map((program) => program.programcode)
    .filter(Boolean)
    .join(", ")
}

export function getP130GrandTotalHours(programs: P130Program[]): number {
  return programs.reduce(
    (sum, program) =>
      sum + program.employees.reduce((employeeSum, employee) => employeeSum + employee.employeeactivitytotal, 0),
    0,
  )
}

// --- DSSRPT1 helpers ---

export function formatDssrpt1EmployeeName(rawName: string): string {
  return String(rawName || "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ")
}

export function getWeekHeaderLabels(allDates: string[]): [string, string, string, string] {
  return [0, 1, 2, 3].map((weekIndex) => {
    const weekDates = allDates.slice(weekIndex * 7, weekIndex * 7 + 7)
    return weekDates
      .map((date) => {
        const parts = date.split("-")
        return parts.length === 3 ? `${parts[1]}/${parts[2]}` : date
      })
      .join(" ")
  }) as [string, string, string, string]
}

function getValueForDate(sourceData: Dssrpt1DateEntry[] | undefined, date: string): string {
  if (!sourceData?.length) return "0.00"
  const found = sourceData.find((entry) => entry.date === date)
  const val = found ? Number(found.activityTime) : 0
  return Number.isFinite(val) ? val.toFixed(2) : "0.00"
}

export function getWeeklyCellTexts(
  sourceData: Dssrpt1DateEntry[] | undefined,
  allDates: string[],
): [string, string, string, string] {
  return [0, 1, 2, 3].map((weekIndex) => {
    const weekDates = allDates.slice(weekIndex * 7, weekIndex * 7 + 7)
    return weekDates.map((date) => getValueForDate(sourceData, date)).join(" ")
  }) as [string, string, string, string]
}

export function getRowTotal(sourceData: Dssrpt1DateEntry[] | undefined): string {
  if (!sourceData?.length) return "0.00"
  const sum = sourceData.reduce((total, entry) => total + Number(entry.activityTime || 0), 0)
  return Number.isFinite(sum) ? sum.toFixed(2) : "0.00"
}

export function getAllReportDates(employees: Dssrpt1Employee[]): string[] {
  return employees[0]?.diaplyTotals?.map((entry) => entry.date) ?? []
}

export function hasDssrpt1ReportData(employees: Dssrpt1Employee[]): boolean {
  return employees.length > 0 && (employees[0]?.diaplyTotals?.length ?? 0) > 0
}

// --- DSSRPT2 helpers ---

function parseDssrpt2Programs(raw: unknown): Dssrpt2Program[] {
  if (!Array.isArray(raw)) return []
  return raw.map((item) => {
    const row = asRecord(item)
    return {
      activityCode: String(row.activitycode ?? row.activityCode ?? ""),
      activityName: String(row.activityname ?? row.activityName ?? ""),
      activityTime: toNumber((row.activitytime ?? row.activityTime ?? 0) as string | number),
      allocatedFte: toNumber((row.allocatedfte ?? row.allocatedFte ?? 0) as string | number),
    }
  })
}

function unwrapDssrpt2ReportDetails(raw: unknown): Dssrpt2ReportDetails {
  const root = asRecord(raw)
  const data = root.data
  const nested = data && typeof data === "object" ? asRecord(data) : root
  const reportData = asRecord(
    nested.reportData ??
      nested.reportdata ??
      nested.reportDetails ??
      root.reportData ??
      root.reportdata,
  )

  const reportCode = String(
    reportData.reportCode ?? reportData.reportcode ?? nested.reportCode ?? "DSSRPT2",
  )
  const runDateRaw = reportData.runDate ?? reportData.rundate ?? reportData.run_date

  return {
    reportCode,
    runDate: formatDssrpt2RunDate(runDateRaw),
  }
}

export function formatDssrpt2RunDate(raw: unknown): string {
  if (raw == null || raw === "") return formatPrintedOnLabel()
  const parsed = new Date(String(raw))
  if (Number.isNaN(parsed.getTime())) return String(raw)
  return parsed.toLocaleDateString("en-US")
}

export function formatDssrpt2EmployeeName(rawName: string): string {
  if (!rawName) return ""
  return rawName
    .split(",")
    .map((part) =>
      part
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(" "),
    )
    .join(", ")
}

export function sortDssrpt2ByActivityCode(a: Dssrpt2Program, b: Dssrpt2Program): number {
  const codeA = a.activityCode
  const codeB = b.activityCode

  const matchA = codeA.match(/^([A-Za-z]*)(\d+)?/)
  const matchB = codeB.match(/^([A-Za-z]*)(\d+)?/)

  const prefixA = matchA?.[1] ?? ""
  const prefixB = matchB?.[1] ?? ""
  const numA = matchA?.[2] != null ? Number(matchA[2]) : null
  const numB = matchB?.[2] != null ? Number(matchB[2]) : null

  const prefixCompare = prefixA.localeCompare(prefixB, undefined, { sensitivity: "base" })
  if (prefixCompare !== 0) return prefixCompare

  if (numA !== null && numB !== null) return numA - numB
  if (numA !== null) return 1
  if (numB !== null) return -1

  return codeA.localeCompare(codeB, undefined, { sensitivity: "base" })
}

function groupDssrpt2ByEmployee(
  rows: Array<{
    userId?: string
    employeename: string
    employeeId: string
    totalFteHours: number
    programs: Dssrpt2Program[]
  }>,
): Dssrpt2GroupedEmployee[] {
  const grouped = new Map<string, Dssrpt2GroupedEmployee>()

  for (const emp of rows) {
    const name = formatDssrpt2EmployeeName(emp.employeename)
    const key = resolveEmployeeGroupKey(emp.userId || emp.employeeId, name) || name
    const activityTotal = emp.programs.reduce((sum, program) => sum + program.activityTime, 0)
    const existing = grouped.get(key)

    if (!existing) {
      grouped.set(key, {
        employeename: name,
        employeeId: emp.employeeId,
        totalActivityTime: activityTotal,
        totalFteHours: emp.totalFteHours,
        programs: [...emp.programs],
      })
      continue
    }

    existing.totalActivityTime += activityTotal
    existing.totalFteHours += emp.totalFteHours
    existing.programs.push(...emp.programs)
  }

  return Array.from(grouped.values())
}

export function unwrapDssrpt2Response(raw: unknown, fallbackDates?: {
  startDate?: string
  endDate?: string
}): DSSRPT2Unwrapped {
  const list = unwrapListData(raw)
  const reportDetails = unwrapDssrpt2ReportDetails(raw)

  const rows = list.map((item) => {
    const row = asRecord(item)
    return {
      userId: String(row.userid ?? row.userId ?? row.USERID ?? row.user_id ?? "").trim(),
      employeename: String(row.employeename ?? row.employeeName ?? ""),
      employeeId: String(row.employeeId ?? row.employeeid ?? row.empl ?? "").trim(),
      totalFteHours: toNumber((row.totalftehours ?? row.totalFteHours ?? 0) as string | number),
      startdate: String(row.startdate ?? row.startDate ?? ""),
      enddate: String(row.enddate ?? row.endDate ?? ""),
      programs: parseDssrpt2Programs(row.programs),
    }
  })

  const periodStarting =
    rows[0]?.startdate || fallbackDates?.startDate || ""
  const periodEnding =
    rows[0]?.enddate || fallbackDates?.endDate || ""

  return {
    employees: groupDssrpt2ByEmployee(rows),
    reportDetails,
    periodStarting,
    periodEnding,
  }
}

// --- DSSRPT3 helpers ---

function parseDssrpt3Activities(raw: unknown): Dssrpt3Activity[] {
  if (!Array.isArray(raw)) return []
  return raw.map((item) => {
    const row = asRecord(item)
    return {
      activityname: String(row.activityname ?? row.activityName ?? ""),
      activitycode: String(row.activitycode ?? row.activityCode ?? ""),
      caseworkeractivitytime: toNumber(
        (row.caseworkeractivitytime ?? row.caseworkerActivityTime ?? 0) as string | number,
      ),
      supervisoractivitytime: toNumber(
        (row.supervisoractivitytime ?? row.supervisorActivityTime ?? 0) as string | number,
      ),
      totalactivitytime: toNumber(
        (row.totalactivitytime ?? row.totalActivityTime ?? 0) as string | number,
      ),
      totalfte: toNumber((row.totalfte ?? row.totalFte ?? 0) as string | number),
    }
  })
}

function parseDssrpt3CostPool(raw: Record<string, unknown>): Dssrpt3CostPool {
  return {
    costpoolname: String(raw.costpoolname ?? raw.costPoolName ?? ""),
    activities: parseDssrpt3Activities(raw.activities),
    caseworkertotalallochours: toNumber(
      (raw.caseworkertotalallochours ?? raw.caseWorkerTotalAllocHours ?? 0) as string | number,
    ),
    supervisortotalallochours: toNumber(
      (raw.supervisortotalallochours ?? raw.supervisorTotalAllocHours ?? 0) as string | number,
    ),
    totalallochours: toNumber((raw.totalallochours ?? raw.totalAllocHours ?? 0) as string | number),
    totalnonallochours: toNumber(
      (raw.totalnonallochours ?? raw.totalNonAllocHours ?? 0) as string | number,
    ),
    caseworkertotalfte: toNumber(
      (raw.caseworkertotalfte ?? raw.caseWorkerTotalFte ?? 0) as string | number,
    ),
    supervisortotalfte: toNumber(
      (raw.supervisortotalfte ?? raw.supervisorTotalFte ?? 0) as string | number,
    ),
    totalfte: toNumber((raw.totalfte ?? raw.totalFte ?? 0) as string | number),
  }
}

function parseDssrpt3Payload(raw: Record<string, unknown>): Dssrpt3ReportPayload {
  const poolsRaw = raw.costPools ?? raw.costpools
  const costPools = Array.isArray(poolsRaw)
    ? poolsRaw.map((pool) => parseDssrpt3CostPool(asRecord(pool)))
    : []

  return {
    fiscalYear: String(raw.fiscalYear ?? raw.fiscalyear ?? ""),
    costPools,
    granttotalcaseworkerallocable: toNumber(
      (raw.granttotalcaseworkerallocable ?? raw.grandTotalCaseWorkerAllocable ?? 0) as string | number,
    ),
    granttotalsupervisorallocable: toNumber(
      (raw.granttotalsupervisorallocable ?? raw.grandTotalSupervisorAllocable ?? 0) as string | number,
    ),
    granttotal: toNumber((raw.granttotal ?? raw.grandTotal ?? 0) as string | number),
    granttotalnonallocable: toNumber(
      (raw.granttotalnonallocable ?? raw.grandTotalNonAllocable ?? 0) as string | number,
    ),
    grantotalcaseworkerfte: toNumber(
      (raw.grantotalcaseworkerfte ?? raw.grandTotalCaseWorkerFte ?? 0) as string | number,
    ),
    grantotalsupervisorfte: toNumber(
      (raw.grantotalsupervisorfte ?? raw.grandTotalSupervisorFte ?? 0) as string | number,
    ),
    granttotalfte: toNumber((raw.granttotalfte ?? raw.grandTotalFte ?? 0) as string | number),
  }
}

function unwrapDssrpt3Root(raw: unknown): Record<string, unknown> {
  const list = unwrapListData(raw)
  if (list.length === 1) {
    const item = asRecord(list[0])
    if (Array.isArray(item.costPools) || Array.isArray(item.costpools)) return item
  }

  const root = asRecord(raw)
  const data = root.data
  if (Array.isArray(data) && data.length === 1) {
    const item = asRecord(data[0])
    if (Array.isArray(item.costPools) || Array.isArray(item.costpools)) return item
  }
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const nested = asRecord(data)
    if (Array.isArray(nested.costPools) || Array.isArray(nested.costpools)) return nested
  }
  if (Array.isArray(root.costPools) || Array.isArray(root.costpools)) return root

  return list[0] ? asRecord(list[0]) : {}
}

export function unwrapDssrpt3Response(raw: unknown): Dssrpt3ReportPayload {
  return parseDssrpt3Payload(unwrapDssrpt3Root(raw))
}

export function sortDssrpt3ByActivityCode(a: Dssrpt3Activity, b: Dssrpt3Activity): number {
  return sortDssrpt2ByActivityCode(
    { activityCode: a.activitycode, activityName: a.activityname, activityTime: 0, allocatedFte: 0 },
    { activityCode: b.activitycode, activityName: b.activityname, activityTime: 0, allocatedFte: 0 },
  )
}

export function formatDssrpt3MonthLabel(month?: string): string {
  if (!month) return ""
  const [year, monthNumber] = month.split("-")
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ]
  const index = Number(monthNumber) - 1
  const monthName = monthNames[index] ?? monthNumber
  return `Timestudy Month: ${monthName} ${year}`
}

function parseDssrptMetaDateParts(raw?: string): { year: number; month: number } | null {
  if (!raw) return null
  const trimmed = raw.trim().split(/\s+/)[0] ?? ""
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (isoMatch) {
    return { year: Number(isoMatch[1]), month: Number(isoMatch[2]) }
  }
  const mdYMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(trimmed)
  if (mdYMatch) {
    return { year: Number(mdYMatch[3]), month: Number(mdYMatch[1]) }
  }
  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) return null
  return { year: parsed.getFullYear(), month: parsed.getMonth() + 1 }
}

export function getDssrpt3FiscalQuarter(dateFrom?: string): string {
  const parts = parseDssrptMetaDateParts(dateFrom)
  if (!parts || !Number.isFinite(parts.month) || parts.month <= 0) return ""

  const { month } = parts
  if (month >= 7 && month <= 9) return "Q1"
  if (month >= 10 && month <= 12) return "Q2"
  if (month >= 1 && month <= 3) return "Q3"
  return "Q4"
}

/** July–June fiscal year label, e.g. 2026-08-01 → "2026-2027". */
export function deriveDssrptFiscalYearLabel(dateFrom?: string): string {
  const parts = parseDssrptMetaDateParts(dateFrom)
  if (!parts || !Number.isFinite(parts.year) || !Number.isFinite(parts.month) || parts.month <= 0) {
    return ""
  }
  const { year, month } = parts
  return month >= 7 ? `${year}-${year + 1}` : `${year - 1}-${year}`
}

/** I-1-I471: FY/QTR display shared by DSSRPT2–5. */
export function formatDssrptFyQtr(fiscalYear?: string, dateFrom?: string): string {
  const fy = (fiscalYear ?? "").trim() || deriveDssrptFiscalYearLabel(dateFrom)
  const quarter = getDssrpt3FiscalQuarter(dateFrom)
  if (fy && quarter) return `${fy}/${quarter}`
  if (fy) return fy
  return quarter
}

/** I-1-I471: Payroll Quarter display shared by DSSRPT2–5. */
export function formatDssrptPayrollQuarter(periodStarting?: string, periodEnding?: string): string {
  const from = formatReportDisplayDate(periodStarting) || (periodStarting ?? "").trim()
  const to = formatReportDisplayDate(periodEnding) || (periodEnding ?? "").trim()
  if (from && to) return `${from} thru ${to}`
  return from || to
}

export type DssrptUniformMetaFields = {
  reportId: string
  runDate: string
  fyQtr: string
  periodStarting: string
  periodEnding: string
  /** Only set for DSSRPT5 — omitted/empty on DSSRPT2–4. */
  payrollQuarter: string
}

export function buildDssrptUniformMetaFields(args: {
  reportId: string
  runDate?: string
  fiscalYear?: string
  dateFrom?: string
  dateTo?: string
  periodStarting?: string
  periodEnding?: string
  /** When true (DSSRPT5 only), include Payroll Quarter in the meta line. */
  includePayrollQuarter?: boolean
  /**
   * When false (DSSRPT5), omit FY/QTR + Period Starting/Ending.
   * DSSRPT5 keeps only Report ID, Run Date, Payroll Quarter (one-line).
   * Default true for DSSRPT2–4.
   */
  includeTimeStudyPeriodMeta?: boolean
  payrollQuarterFrom?: string
  payrollQuarterTo?: string
}): DssrptUniformMetaFields {
  const includePeriodMeta = args.includeTimeStudyPeriodMeta !== false
  const periodStarting =
    formatReportDisplayDate(args.periodStarting) ||
    formatReportDisplayDate(args.dateFrom) ||
    (args.periodStarting ?? args.dateFrom ?? "").trim()
  const periodEnding =
    formatReportDisplayDate(args.periodEnding) ||
    formatReportDisplayDate(args.dateTo) ||
    (args.periodEnding ?? args.dateTo ?? "").trim()
  const payrollQuarter = args.includePayrollQuarter
    ? formatDssrptPayrollQuarter(
        args.payrollQuarterFrom ?? args.periodStarting ?? args.dateFrom,
        args.payrollQuarterTo ?? args.periodEnding ?? args.dateTo,
      ) || `${periodStarting}${periodStarting && periodEnding ? " thru " : ""}${periodEnding}`
    : ""

  return {
    reportId: args.reportId,
    runDate: (args.runDate ?? "").trim() || formatPrintedOnLabel(),
    fyQtr: includePeriodMeta
      ? formatDssrptFyQtr(args.fiscalYear, args.dateFrom ?? args.periodStarting)
      : "",
    periodStarting: includePeriodMeta ? periodStarting : "",
    periodEnding: includePeriodMeta ? periodEnding : "",
    payrollQuarter,
  }
}

// --- DSSRPT4 helpers ---

function parseDssrpt4Employees(raw: unknown): Dssrpt4Employee[] {
  if (!Array.isArray(raw)) return []
  return raw.map((item) => {
    const row = asRecord(item)
    return {
      empname: String(row.empname ?? row.employeeName ?? row.employeename ?? ""),
      empalloc: toNumber((row.empalloc ?? row.empAlloc ?? 0) as string | number),
      empnonalloc: toNumber((row.empnonalloc ?? row.empNonAlloc ?? 0) as string | number),
      emptotal: toNumber((row.emptotal ?? row.empTotal ?? 0) as string | number),
      empfte: toNumber((row.empfte ?? row.empFte ?? 0) as string | number),
      empcost: toNumber((row.empcost ?? row.empCost ?? 0) as string | number),
    }
  })
}

function parseDssrpt4CostPool(raw: Record<string, unknown>): Dssrpt4CostPool {
  return {
    costpoolname: String(raw.costpoolname ?? raw.costPoolName ?? ""),
    employees: parseDssrpt4Employees(raw.employees),
    totalcostpoolalloc: toNumber(
      (raw.totalcostpoolalloc ?? raw.totalCostPoolAlloc ?? 0) as string | number,
    ),
    totalcostpoolnonalloc: toNumber(
      (raw.totalcostpoolnonalloc ?? raw.totalCostPoolNonAlloc ?? 0) as string | number,
    ),
    totalcostpooltotal: toNumber(
      (raw.totalcostpooltotal ?? raw.totalCostPoolTotal ?? 0) as string | number,
    ),
    totalfte: toNumber((raw.totalfte ?? raw.totalFte ?? 0) as string | number),
    totalcost: toNumber((raw.totalcost ?? raw.totalCost ?? 0) as string | number),
  }
}

function parseDssrpt4Payload(raw: Record<string, unknown>): Dssrpt4ReportPayload {
  const poolsRaw = raw.costpools ?? raw.costPools
  const costpools = Array.isArray(poolsRaw)
    ? poolsRaw.map((pool) => parseDssrpt4CostPool(asRecord(pool)))
    : []

  return {
    costpools,
    grandtotalalloc: toNumber((raw.grandtotalalloc ?? raw.grandTotalAlloc ?? 0) as string | number),
    grandtotalnonalloc: toNumber(
      (raw.grandtotalnonalloc ?? raw.grandTotalNonAlloc ?? 0) as string | number,
    ),
    grandtotal: toNumber((raw.grandtotal ?? raw.grandTotal ?? 0) as string | number),
    grandtotalfte: toNumber((raw.grandtotalfte ?? raw.grandTotalFte ?? 0) as string | number),
    grandtotalcosts: toNumber((raw.grandtotalcosts ?? raw.grandTotalCosts ?? 0) as string | number),
  }
}

function unwrapDssrpt4Root(raw: unknown): Record<string, unknown> {
  const list = unwrapListData(raw)
  if (list.length === 1) {
    const item = asRecord(list[0])
    if (Array.isArray(item.costpools) || Array.isArray(item.costPools)) return item
  }

  const root = asRecord(raw)
  const data = root.data
  if (Array.isArray(data) && data.length === 1) {
    const item = asRecord(data[0])
    if (Array.isArray(item.costpools) || Array.isArray(item.costPools)) return item
  }
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const nested = asRecord(data)
    if (Array.isArray(nested.costpools) || Array.isArray(nested.costPools)) return nested
  }
  if (Array.isArray(root.costpools) || Array.isArray(root.costPools)) return root

  return list[0] ? asRecord(list[0]) : {}
}

export function unwrapDssrpt4Response(raw: unknown): Dssrpt4ReportPayload {
  return parseDssrpt4Payload(unwrapDssrpt4Root(raw))
}

export function formatDssrpt4EmployeeName(rawName: string): string {
  return String(rawName || "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ")
}

// --- DSSRPT5 helpers ---

function parseDssrpt5DateRow(raw: Record<string, unknown>): Dssrpt5DateRow {
  const money = (key: string, alt?: string) =>
    (raw[key] ?? (alt ? raw[alt] : undefined) ?? 0) as string | number

  return {
    date: String(raw.date ?? ""),
    empid: String(raw.empid ?? raw.empId ?? ""),
    empname: String(raw.empname ?? raw.empName ?? ""),
    salary: money("salary"),
    fica: money("fica"),
    pers: money("pers"),
    cafe: money("cafe"),
    stdlife: money("stdlife", "stdLife"),
    defcomp: money("defcomp", "defComp"),
    spa: money("spa"),
    cashout: money("cashout", "cashOut"),
    cellstipend: money("cellstipend", "cellStipend"),
    ot: money("ot"),
    recruitingincentive: money("recruitingincentive", "recruitingIncentive"),
    payout: money("payout"),
    subtotal: money("subtotal", "subTotal"),
    standbysalary: money("standbysalary", "standbySalary"),
    standbyfica: money("standbyfica", "standbyFica"),
    standbysubtotal: money("standbysubtotal", "standbySubtotal"),
    standbytotal: money("standbytotal", "standbyTotal"),
  }
}

function parseDssrpt5Payload(raw: Record<string, unknown>): Dssrpt5ReportPayload {
  const money = (key: string, alt?: string) =>
    (raw[key] ?? (alt ? raw[alt] : undefined) ?? 0) as string | number
  const moneyNumber = (value: string | number) => {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : 0
  }

  const datesRaw = raw.dates
  const dates = Array.isArray(datesRaw)
    ? datesRaw.map((row) => parseDssrpt5DateRow(asRecord(row)))
    : []
  const gtsubTotal = money("gtsubTotal")
  const gtGrandTotal = money("gtGrandTotal")
  const gtStandbySubtotal = money("gtStandbySubtotal")
  const gtStandbyGrandtotal = money("gtStandbyGrandtotal")

  const computedSubTotalPlusStandbyWageCosts = moneyNumber(gtsubTotal) + moneyNumber(gtStandbySubtotal)
  const computedGrandTotalPlusStandbyWageCosts =
    moneyNumber(gtGrandTotal) + moneyNumber(gtStandbyGrandtotal)

  return {
    dates,
    gtsalary: money("gtsalary", "gtSalary"),
    gtfica: money("gtfica", "gtFica"),
    gtpers: money("gtpers", "gtPers"),
    gtcafe: money("gtcafe", "gtCafe"),
    gtstdLife: money("gtstdLife", "gtStdLife"),
    gtdefComp: money("gtdefComp"),
    gtspa: money("gtspa", "gtSpa"),
    gtCashout: money("gtCashout"),
    gtCellStipend: money("gtCellStipend"),
    gtOt: money("gtOt"),
    gtRecruitingIncentive: money("gtRecruitingIncentive"),
    gtPayout: money("gtPayout"),
    gtsubTotal,
    gtGrandTotal,
    gtStandbySalary: money("gtStandbySalary"),
    gtStandbyFica: money("gtStandbyFica"),
    gtStandbySubtotal,
    gtStandbyGrandtotal,
    gtSalaryFicaSalary: money("gtSalaryFicaSalary"),
    gtSalaryFicaFica: money("gtSalaryFicaFica"),
    gtSubTotalPlusStandbyWageCosts:
      typeof raw.gtSubTotalPlusStandbyWageCosts === "string" ||
      typeof raw.gtSubTotalPlusStandbyWageCosts === "number"
        ? (raw.gtSubTotalPlusStandbyWageCosts as string | number)
        : computedSubTotalPlusStandbyWageCosts,
    gtGrandTotalPlusStandbyWageCosts:
      typeof raw.gtGrandTotalPlusStandbyWageCosts === "string" ||
      typeof raw.gtGrandTotalPlusStandbyWageCosts === "number"
        ? (raw.gtGrandTotalPlusStandbyWageCosts as string | number)
        : computedGrandTotalPlusStandbyWageCosts,
  }
}



function unwrapDssrpt5Root(raw: unknown): Record<string, unknown> {
  const root = asRecord(raw)
  const data = root.data

  if (data && typeof data === "object") {
    if (Array.isArray(data)) {
      if (data.length === 1) {
        const item = asRecord(data[0])
        if (Array.isArray(item.dates)) return item
      }
    } else {
      const nested = asRecord(data)
      if (Array.isArray(nested.dates)) return nested
    }
  }

  if (Array.isArray(root.dates)) return root

  const list = unwrapListData(raw)
  if (list.length === 1 && Array.isArray(asRecord(list[0]).dates)) {
    return asRecord(list[0])
  }

  return { dates: [] }
}

export function unwrapDssrpt5Response(raw: unknown): Dssrpt5ReportPayload {
  return parseDssrpt5Payload(unwrapDssrpt5Root(raw))
}

export function formatDssrpt5UsDate(raw?: string): string {
  if (!raw) return ""
  const trimmed = raw.trim()
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (isoMatch) {
    const date = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))
    return date.toLocaleDateString("en-US")
  }
  const parsed = new Date(trimmed)
  if (!Number.isNaN(parsed.getTime())) return parsed.toLocaleDateString("en-US")
  return trimmed
}

export function formatDssrpt5Money(value: string | number): string {
  const parsed = typeof value === "number" ? value : parseFloat(String(value ?? "").replace(/,/g, ""))
  const amount = Number.isFinite(parsed) ? parsed : 0
  return `$${amount.toFixed(2)}`
}

// --- AC741 helpers ---

function parseAc741Programs(raw: unknown): Ac741Program[] {
  if (!Array.isArray(raw)) return []
  return raw.map((item) => {
    const row = asRecord(item)
    return {
      program: String(row.program ?? row.programcode ?? row.programCode ?? ""),
      subactivity: String(row.subactivity ?? row.subActivity ?? ""),
      activitytime: toNumber((row.activitytime ?? row.activityTime ?? 0) as string | number),
    }
  })
}

export function unwrapAc741Employees(raw: unknown): Ac741Employee[] {
  return unwrapListData(raw).map((item) => {
    const row = asRecord(item)
    return {
      employeename: String(row.employeename ?? row.employeeName ?? ""),
      employeeno: String(row.employeeno ?? row.employeeNo ?? row.employeenumber ?? ""),
      programs: parseAc741Programs(row.programs),
    }
  })
}

export function getAc741EmployeeTotalHours(programs: Ac741Program[]): number {
  return programs.reduce((sum, program) => sum + program.activitytime, 0)
}

// --- ICS214 helpers ---

/** Pad HOUR:MINUTE fragments from MySQL HOUR()/MINUTE() (e.g. "9:5" → "09:05"). */
export function normalizeIcs214DateTime(raw: unknown): string {
  const text = String(raw ?? "").trim().replace(/\s+/g, " ")
  if (!text) return ""

  // "mm/dd/yyyy H:M" or "mm/dd/yyyy HH:MM"
  const match = /^(\d{1,2}\/\d{1,2}\/\d{4})\s+(\d{1,2}):(\d{1,2})$/.exec(text)
  if (match) {
    const [, datePart, hour, minute] = match
    return `${datePart} ${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`
  }

  // Bare "H:M"
  const timeOnly = /^(\d{1,2}):(\d{1,2})$/.exec(text)
  if (timeOnly) {
    return `${timeOnly[1].padStart(2, "0")}:${timeOnly[2].padStart(2, "0")}`
  }

  return text
}

export function formatIcs214ActivityDateTime(activity: Ics214Activity): string {
  const start = normalizeIcs214DateTime(activity.startdatetime)
  const end = normalizeIcs214DateTime(activity.enddatetime)
  if (start && end) {
    const startDate = start.split(" ")[0] ?? ""
    const endDate = end.split(" ")[0] ?? ""
    const startHasTime = /\d{1,2}:\d{2}/.test(start)
    const endHasTime = /\d{1,2}:\d{2}/.test(end)
    // Multi-code children sometimes only have a date — avoid "09/01/2026–09/01/2026".
    if (!startHasTime && !endHasTime) {
      return startDate || start
    }
    const startTime = startHasTime ? start.slice(start.indexOf(" ") + 1) : ""
    const endTime = endHasTime ? end.slice(end.indexOf(" ") + 1) : ""
    if (startDate && startDate === endDate && startTime && endTime) {
      return `${startDate} ${startTime}–${endTime}`
    }
    if (startHasTime && endHasTime) {
      return `${start} – ${end}`
    }
    return startHasTime ? start : end
  }
  return start || end || normalizeIcs214DateTime(activity.date)
}

export function formatIcs214NotableActivity(activity: Ics214Activity): string {
  const activityLabel = normalizeReportText(
    activity.activity ||
      [activity.activitycode, activity.activityname].filter(Boolean).join(" "),
  )
  const program = normalizeReportText(activity.programname || activity.programcode)
  const comments = normalizeReportText(activity.comments)

  const parts: string[] = []
  if (activityLabel) parts.push(activityLabel)
  if (program) parts.push(program)
  if (comments) parts.push(comments)
  return parts.join(" — ")
}

function parseIcs214Activities(raw: unknown): Ics214Activity[] {
  if (!Array.isArray(raw)) return []
  return raw.map((item) => {
    const row = asRecord(item)
    const activitycode = String(row.activitycode ?? row.activityCode ?? "")
    const activityname = String(row.activityname ?? row.activityName ?? "")
    const activity = String(
      row.activity ??
        [activitycode, activityname]
          .map((v) => v.trim())
          .filter(Boolean)
          .join(" "),
    )
    return {
      date: String(row.date ?? ""),
      employeename: String(row.employeename ?? row.employeeName ?? ""),
      userid: String(row.userid ?? row.userId ?? row.USERID ?? row.user_id ?? ""),
      programname: String(row.programname ?? row.programName ?? ""),
      programcode: String(row.programcode ?? row.programCode ?? ""),
      activity,
      activitycode,
      activityname,
      startdatetime: normalizeIcs214DateTime(row.startdatetime ?? row.startDateTime ?? ""),
      enddatetime: normalizeIcs214DateTime(row.enddatetime ?? row.endDateTime ?? ""),
      comments: String(row.comments ?? row.description ?? ""),
    }
  })
}

export function unwrapIcs214Employees(raw: unknown): Ics214Employee[] {
  return unwrapListData(raw).map((item) => {
    const row = asRecord(item)
    const activities = parseIcs214Activities(row.activities)
    return {
      employeename: String(row.employeename ?? row.employeeName ?? activities[0]?.employeename ?? ""),
      startdate: String(row.startdate ?? row.startDate ?? ""),
      enddate: String(row.enddate ?? row.endDate ?? ""),
      program: String(row.program ?? row.programname ?? activities[0]?.programname ?? ""),
      activities,
    }
  })
}

// --- MAATCM helpers ---

function parseMaatcmActivity(raw: Record<string, unknown>, daysInMonth: number): MaatcmActivity {
  const dayValues: string[] = []
  for (let i = 1; i <= daysInMonth; i += 1) {
    const key = `day${i}`
    const value = raw[key]
    dayValues.push(value != null && value !== "" ? String(value) : "")
  }

  return {
    activityname: String(raw.activityname ?? raw.activityName ?? ""),
    code: String(raw.code ?? ""),
    total: toNumber((raw.total ?? 0) as string | number),
    totalper: String(raw.totalper ?? raw.totalPer ?? "0.00"),
    dayValues,
    infoOnly: raw.infoOnly === true,
  }
}

function parseMaatcmEmployeeTypes(raw: unknown): string[] {
  if (!Array.isArray(raw)) return ["MAA"]
  const types = raw
    .map((value) => String(value || "").trim().toUpperCase())
    .map((value) => (value === "TMC" ? "TCM" : value))
    .filter(Boolean)
  return types.length ? [...new Set(types)] : ["MAA"]
}

export function parseMaatcmActivityCodeTypesFromMasterCode(masterCode?: string): string[] | undefined {
  if (!masterCode?.trim()) return undefined
  if (masterCode === "BOTH") return ["MAA", "TCM"]
  return masterCode
    .split(",")
    .map((part) => part.trim().toUpperCase())
    .map((part) => (part === "TMC" ? "TCM" : part))
    .filter(Boolean)
}

export function resolveMaatcmIsMonthly(body: {
  selectMonthBy?: string
  maaTcmReportingPeriodType?: string
}): boolean {
  const period = String(body.maaTcmReportingPeriodType ?? body.selectMonthBy ?? "")
    .trim()
    .toLowerCase()
  return period === "month" || period === "monthly"
}

export function unwrapMaatcmEmployees(raw: unknown): MaatcmEmployee[] {
  return unwrapListData(raw).map((item) => {
    const row = asRecord(item)
    const noofdaysinmonth = toNumber((row.noofdaysinmonth ?? row.noOfDaysInMonth ?? 31) as string | number) || 31
    const activitiesRaw = row.activities
    const activities = Array.isArray(activitiesRaw)
      ? activitiesRaw.map((activity) => parseMaatcmActivity(asRecord(activity), noofdaysinmonth))
      : []

    return {
      employeename: String(row.employeename ?? row.employeeName ?? ""),
      jobclassification: String(row.jobclassification ?? row.jobClassification ?? ""),
      employeenumber: String(row.employeenumber ?? row.employeeNumber ?? ""),
      claimingunit: String(row.claimingunit ?? row.claimingUnit ?? ""),
      claimingunitlocation: String(row.claimingunitlocation ?? row.claimingUnitLocation ?? ""),
      totalhours: toNumber((row.totalhours ?? row.totalHours ?? 0) as string | number),
      activities,
      spmptotal: toNumber((row.spmptotal ?? row.spmpTotal ?? 0) as string | number),
      nonspmptotal: toNumber((row.nonspmptotal ?? row.nonSpmpTotal ?? 0) as string | number),
      activityCodeTypes: parseMaatcmEmployeeTypes(row.activityCodeTypes ?? row.activitycodetypes),
      noofdaysinmonth,
      month: (row.month ?? "") as number | string,
      year: (row.year ?? "") as number | string,
    }
  })
}

export function normMaatcmEmployeeTypes(employee: MaatcmEmployee): string[] {
  return employee.activityCodeTypes.length ? employee.activityCodeTypes : ["MAA"]
}

export function includeMaatcmActivityInPivot(activity: MaatcmActivity, types: string[]): boolean {
  if (activity.infoOnly) return false
  if (!(activity.total > 0)) return false
  if (!types.includes("MAA")) return false
  if (!types.includes("TCM")) return true
  return !activity.activityname.toUpperCase().includes("TCM")
}

export function hoursByCodeForMaatcmEmployee(employee: MaatcmEmployee): Record<string, number> {
  const types = normMaatcmEmployeeTypes(employee)
  const byCode: Record<string, number> = {}

  for (const activity of employee.activities) {
    if (!includeMaatcmActivityInPivot(activity, types)) continue
    const code = activity.code.trim()
    if (!code) continue
    byCode[code] = (byCode[code] ?? 0) + activity.total
  }

  return byCode
}

export function isMaatcmSummaryEmployee(employee: MaatcmEmployee): boolean {
  const hours = hoursByCodeForMaatcmEmployee(employee)
  return Object.values(hours).reduce((sum, value) => sum + value, 0) > 0
}

export function sortMaatcmCodesAsc(codes: string[]): string[] {
  return [...codes].sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }))
}

export function buildMaatcmActivityNameByCode(employees: MaatcmEmployee[]): Record<string, string> {
  const map: Record<string, string> = {}

  for (const employee of employees) {
    const types = normMaatcmEmployeeTypes(employee)
    if (!types.includes("MAA")) continue

    for (const activity of employee.activities) {
      const code = activity.code.trim()
      if (!code || map[code]) continue
      if (types.includes("TCM") && activity.activityname.toUpperCase().includes("TCM")) continue
      const name = activity.activityname.trim()
      if (name) map[code] = name
    }
  }

  return map
}

export function maatcmPivotPeriodDisplay(
  employees: MaatcmEmployee[],
  dateFrom?: string,
  dateTo?: string,
): { month: string; year: string } {
  if (dateFrom && dateTo) {
    const from = new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateFrom) ? `${dateFrom}T00:00:00` : dateFrom)
    const to = new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateTo) ? `${dateTo}T00:00:00` : dateTo)
    if (!Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime())) {
      const fmt = (date: Date) =>
        `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`
      return { month: `${fmt(from)} – ${fmt(to)}`, year: String(to.getFullYear()) }
    }
  }

  const employee = employees[0]
  return {
    month: employee?.month != null ? String(employee.month) : "",
    year: employee?.year != null ? String(employee.year) : "",
  }
}

export function unwrapClpppEmployees(raw: unknown): ClpppEmployee[] {
  const rows = unwrapListData(raw)
  return unwrapMaatcmEmployees(raw).map((employee, index) => {
    const row = asRecord(rows[index])
    return {
      ...employee,
      firstname: String(row.firstname ?? ""),
      lastname: String(row.lastname ?? ""),
      middleinitial: String(row.middleinitial ?? ""),
      program: String(row.program ?? ""),
    }
  })
}

export function getMaatcmDayValue(activity: MaatcmActivity, day: number): string {
  return activity.dayValues[day - 1] ?? ""
}

export function getMaatcmDayTotal(employee: MaatcmEmployee, day: number): string {
  const total = employee.activities.reduce((sum, activity) => {
    if (activity.infoOnly) return sum
    const value = getMaatcmDayValue(activity, day)
    return sum + toNumber(value)
  }, 0)
  return total > 0 ? total.toFixed(2) : ""
}

export function getMaatcmGrandTotal(employee: MaatcmEmployee): number {
  return employee.activities.reduce((sum, activity) => (activity.infoOnly ? sum : sum + activity.total), 0)
}

const MAATCM_WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const

export function getMaatcmWeekdayLabel(employee: MaatcmEmployee, day: number): string {
  const year = Number(employee.year)
  const month = Number(employee.month)
  if (!(year > 0) || !(month >= 1 && month <= 12)) return ""
  return MAATCM_WEEKDAY_SHORT[new Date(year, month - 1, day).getDay()]
}

// --- MCAH-TVTS helpers ---

function parseMcahTvtsWeek(row: Record<string, unknown>, week: number): McahTvtsWeek {
  return {
    label: String(row[`weekvalue${week}`] ?? row[`weekValue${week}`] ?? ""),
    cat1: toNumber((row[`week${week}cat1`] ?? 0) as string | number),
    cat2: toNumber((row[`week${week}cat2`] ?? 0) as string | number),
    cat3: toNumber((row[`week${week}cat3`] ?? 0) as string | number),
    total: toNumber((row[`week${week}total`] ?? 0) as string | number),
  }
}

export function unwrapMcahTvtsEmployees(raw: unknown): McahTvtsEmployee[] {
  return unwrapListData(raw).map((item) => {
    const row = asRecord(item)
    const weeks = [1, 2, 3, 4, 5, 6]
      .map((week) => parseMcahTvtsWeek(row, week))
      .filter((week) => week.label.trim().length > 0)

    const summedCat1 = weeks.reduce((sum, week) => sum + week.cat1, 0)
    const summedCat2 = weeks.reduce((sum, week) => sum + week.cat2, 0)
    const summedCat3 = weeks.reduce((sum, week) => sum + week.cat3, 0)
    const summedTotal = weeks.reduce((sum, week) => sum + week.total, 0)

    const category1Totals = toNumber(
      (row.category1Totals ?? row.category1totals ?? summedCat1) as string | number,
    )
    const category2Totals = toNumber(
      (row.category2Totals ?? row.category2totals ?? summedCat2) as string | number,
    )
    const category3Totals = toNumber(
      (row.category3Totals ?? row.category3totals ?? summedCat3) as string | number,
    )
    const totalTotals = toNumber((row.totalTotals ?? row.totaltotals ?? summedTotal) as string | number)

    return {
      employeename: String(
        row.employeename ?? row.employeeName ?? row.name ?? "",
      ),
      month: String(row.month ?? ""),
      budgetLine: String(row.budgetLine ?? row.budgetline ?? ""),
      jobClassificationName: String(
        row.jobClassificationName ??
          row.jobclassification ??
          row.positionName ??
          "",
      ),
      department: String(
        row.department ?? row.departmentName ?? row.claimingunitlocation ?? "",
      ),
      weeks,
      category1Totals,
      category2Totals,
      category3Totals,
      totalTotals,
      category1Contribution: toNumber(
        (row.category1Contribution ?? row.category1contribution ?? 0) as string | number,
      ),
      category2Contribution: toNumber(
        (row.category2Contribution ?? row.category2contribution ?? 0) as string | number,
      ),
      category3Contribution: toNumber(
        (row.category3Contribution ?? row.category3contribution ?? 0) as string | number,
      ),
      totalContribution: toNumber(
        (row.totalContribution ?? row.totalcontribution ?? (totalTotals > 0 ? 100 : 0)) as
          | string
          | number,
      ),
    }
  })
}

export function formatMcahTvtsEmployeeName(rawName: string): string {
  return String(rawName || "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ")
}

export function formatMcahTvtsHours(value: number): string {
  return value ? value.toFixed(2) : "0.00"
}

export function formatMcahTvtsPercent(value: number): string {
  return `${value ? value.toFixed(2) : "0.00"}%`
}

// --- QTR-MONTH helpers ---

function normalizeQtrMonthEnhPercent(value: unknown): number {
  if (value == null || value === "") return 0
  const parsed = toNumber(value as string | number)
  return parsed <= 1 ? parsed * 100 : parsed
}

function normalizeQtrMonthOtherPercent(value: unknown): number {
  if (value == null || value === "") return 0
  return toNumber(value as string | number)
}

function normalizeQtrMonthAllPercent(value: unknown): number {
  if (value == null || value === "") return 0
  const parsed = toNumber(value as string | number)
  return parsed <= 1 ? parsed * 100 : parsed
}

function normalizeQtrMonthGrandTotalPercent(value: unknown): number {
  if (value == null || value === "") return 0
  const parsed = toNumber(value as string | number)
  return parsed <= 1 ? parsed * 100 : parsed
}

function parseQtrMonthProgramRow(row: Record<string, unknown>): QtrMonthProgram {
  const hasNewFormat = row.programName != null || row.programCode != null

  if (hasNewFormat) {
    return {
      program: String(row.programName ?? "Unknown Program"),
      programcode: String(row.programCode ?? ""),
      totalEnhancedPercentageOfProgram: normalizeQtrMonthEnhPercent(row.enhFinalPer),
      totalnonEnhancedPercentageOfProgram: normalizeQtrMonthOtherPercent(row.nonEnhFinalPer),
      totalnonClaimablePercentageOfProgram: normalizeQtrMonthOtherPercent(row.nonClaimFinalPer),
      totalPercentageOfProgram: normalizeQtrMonthAllPercent(row.allFinalPer),
      salaryEnhanced: toNumber((row.enhSalary ?? 0) as string | number),
      salaryNonEnhanced: toNumber((row.nonEnhSalary ?? 0) as string | number),
      salaryNonClaimable: toNumber((row.nonClaimSalary ?? 0) as string | number),
      benefitsEnhanced: toNumber((row.enhBenefits ?? 0) as string | number),
      benefitsNonEnhanced: toNumber((row.nonEnhBenefits ?? 0) as string | number),
      benefitsNonClaimable: toNumber((row.nonClaimBenefits ?? 0) as string | number),
      percentageOfTimeWorked: normalizeQtrMonthOtherPercent(row.finalPerOfDistributedCostInProgram),
      totalProgramHrs: toNumber((row.totalProgramHrs ?? 0) as string | number),
    }
  }

  return {
    program: String(row.program ?? "Unknown Program"),
    programcode: String(row.programcode ?? row.programCode ?? ""),
    totalEnhancedPercentageOfProgram: normalizeQtrMonthEnhPercent(row.totalEnhancedPercentageOfProgram),
    totalnonEnhancedPercentageOfProgram: normalizeQtrMonthOtherPercent(
      row.totalnonEnhancedPercentageOfProgram,
    ),
    totalnonClaimablePercentageOfProgram: normalizeQtrMonthOtherPercent(
      row.totalnonClaimablePercentageOfProgram,
    ),
    totalPercentageOfProgram: normalizeQtrMonthAllPercent(row.totalPercentageOfProgram),
    salaryEnhanced: toNumber((row.salaryEnhanced ?? 0) as string | number),
    salaryNonEnhanced: toNumber((row.salaryNonEnhanced ?? 0) as string | number),
    salaryNonClaimable: toNumber((row.salaryNonClaimable ?? 0) as string | number),
    benefitsEnhanced: toNumber((row.benefitsEnhanced ?? 0) as string | number),
    benefitsNonEnhanced: toNumber((row.benefitsNonEnhanced ?? 0) as string | number),
    benefitsNonClaimable: toNumber((row.benefitsNonClaimable ?? 0) as string | number),
    percentageOfTimeWorked: normalizeQtrMonthOtherPercent(row.percentageOfTimeWorked),
    totalProgramHrs: toNumber(
      (row.totalProgramHrs ??
        (toNumber((row.totalDirAndAllocHoursEnhanced ?? 0) as string | number) +
          toNumber((row.totalDirAndAllocHoursNonEnhanced ?? 0) as string | number) +
          toNumber((row.totalDirAndAllocHoursNonClaimable ?? 0) as string | number))) as
        | string
        | number,
    ),
  }
}

function parseQtrMonthEmployeeRow(row: Record<string, unknown>): QtrMonthEmployee | null {
  const records = Array.isArray(row.records) ? row.records : null
  const legacyPrograms = Array.isArray(row.programs) ? row.programs : null
  const programRows = records ?? legacyPrograms

  if (!programRows?.length) return null

  const programs = programRows.map((item) => parseQtrMonthProgramRow(asRecord(item)))

  const totalSalaryEnhanced = toNumber(
    (row.totalSalaryEnhanced ?? row.enhGrandTotalSalary ?? 0) as string | number,
  )
  const totalSalaryNonEnhanced = toNumber(
    (row.totalSalaryNonEnhanced ?? row.nonEnhGrandTotalSalary ?? 0) as string | number,
  )
  const totalSalaryNonClaimable = toNumber(
    (row.totalSalaryNonClaimable ?? row.nonClaimGrandTotalSalary ?? 0) as string | number,
  )
  const totalBenefitsEnhanced = toNumber(
    (row.totalBenefitsEnhanced ?? row.enhGrandTotalBenefits ?? 0) as string | number,
  )
  const totalBenefitsNonEnhanced = toNumber(
    (row.totalBenefitsNonEnhanced ?? row.nonEnhGrandTotalBenefits ?? 0) as string | number,
  )
  const totalBenefitsNonClaimable = toNumber(
    (row.totalBenefitsNonClaimable ?? row.nonClaimGrandTotalBenefits ?? 0) as string | number,
  )

  const totalEmployeeSalary =
    toNumber((row.salary ?? 0) as string | number) ||
    totalSalaryEnhanced + totalSalaryNonEnhanced + totalSalaryNonClaimable
  const totalEmployeeBenefits =
    toNumber((row.Benefits ?? row.benefits ?? 0) as string | number) ||
    totalBenefitsEnhanced + totalBenefitsNonEnhanced + totalBenefitsNonClaimable

  return {
    employeeName: String(
      row.employeeName ?? row.empleeName ?? row.employeename ?? "",
    ),
    classification: String(
      row.userJobclassifications ?? row.classification ?? row.jobClassification ?? "",
    ),
    programs,
    totalSalaryEnhanced,
    totalSalaryNonEnhanced,
    totalSalaryNonClaimable,
    totalBenefitsEnhanced,
    totalBenefitsNonEnhanced,
    totalBenefitsNonClaimable,
    totalPercentageOfTimeWorked: normalizeQtrMonthGrandTotalPercent(
      row.totalPercentageOfTimeWorked ?? row.grandTotalPercentageOfTimeWorked,
    ),
    totalEmployeeSalary,
    totalEmployeeBenefits,
  }
}

export function unwrapQtrMonthEmployees(raw: unknown): QtrMonthEmployee[] {
  return unwrapListData(raw)
    .map((item) => parseQtrMonthEmployeeRow(asRecord(item)))
    .filter((employee): employee is QtrMonthEmployee => employee != null)
}

export function formatQtrMonthEmployeeName(rawName: string): string {
  return String(rawName || "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ")
}

export function formatQtrMonthTimeStudyPeriod(options: {
  month?: string
  dateFrom?: string
}): string {
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ]

  if (options.month) {
    const [year, month] = options.month.split("-")
    const monthName = monthNames[parseInt(month, 10) - 1] || month
    return `${monthName}-${year.slice(-2)}`
  }

  if (options.dateFrom) {
    const fromDate = new Date(options.dateFrom)
    if (!Number.isNaN(fromDate.getTime())) {
      const monthName = monthNames[fromDate.getMonth()]
      const yearShort = String(fromDate.getFullYear()).slice(-2)
      return `${monthName}-${yearShort}`
    }
  }

  return ""
}

export function formatQtrMonthMoney(value: number): string {
  return formatDssrpt5Money(value)
}

export function formatQtrMonthPercentOne(value: number): string {
  return `${parseFloat(String(value || 0)).toFixed(1)}%`
}

export function formatQtrMonthPercentTwo(value: number): string {
  return `${parseFloat(String(value || 0)).toFixed(2)}%`
}

export function getQtrMonthBottomRowValues(
  program: QtrMonthProgram,
  employee: QtrMonthEmployee,
): { percentage: number; salary: number; benefits: number } {
  const percentage = program.percentageOfTimeWorked
  const pctDecimal = percentage / 100
  return {
    percentage,
    salary: pctDecimal * employee.totalEmployeeSalary,
    benefits: pctDecimal * employee.totalEmployeeBenefits,
  }
}

// --- TCM_MAA_ADHOC helpers ---

const TCM_MAA_ADHOC_CHUNK_SIZE = 8

export function unwrapTcmMaaAdhocPayload(raw: unknown): TcmMaaAdhocPayload {
  const list = unwrapListData(raw)
  const root =
    list.length === 1 && list[0] && typeof list[0] === "object"
      ? asRecord(list[0])
      : asRecord(raw)

  const categoriesRaw =
    root.activityDetailsForAllActivityCodes ?? root.activitydetailsforallactivitycodes
  const categories = Array.isArray(categoriesRaw)
    ? categoriesRaw.map((item) => {
        const row = asRecord(item)
        return { name: String(row.name ?? "") }
      })
    : []

  const employeesRaw = root.finalobjects ?? root.finalObjects
  const employees = Array.isArray(employeesRaw)
    ? employeesRaw.map((item) => {
        const row = asRecord(item)
        const hoursRaw = asRecord(row.category_hours ?? row.categoryHours)
        const category_hours: Record<string, number> = {}
        Object.entries(hoursRaw).forEach(([key, value]) => {
          category_hours[key] = toNumber(value as string | number)
        })
        return {
          employeename: String(row.employeename ?? row.employeeName ?? ""),
          jobclassification: String(row.jobclassification ?? row.jobClassification ?? ""),
          category_hours,
        }
      })
    : []

  return { categories, employees }
}

export function sortTcmMaaAdhocEmployees(employees: TcmMaaAdhocEmployee[]): TcmMaaAdhocEmployee[] {
  return [...employees].sort((a, b) =>
    (a.employeename || "").localeCompare(b.employeename || "", undefined, { sensitivity: "base" }),
  )
}

export function chunkTcmMaaAdhocCategories(
  categories: TcmMaaAdhocCategory[],
  chunkSize = TCM_MAA_ADHOC_CHUNK_SIZE,
): TcmMaaAdhocCategory[][] {
  const chunks: TcmMaaAdhocCategory[][] = []
  for (let index = 0; index < categories.length; index += chunkSize) {
    chunks.push(categories.slice(index, index + chunkSize))
  }
  return chunks
}

export function computeTcmMaaAdhocTotals(
  employees: TcmMaaAdhocEmployee[],
  categories: TcmMaaAdhocCategory[],
): {
  employeeTotals: Record<string, number>
  grandTotalHours: number
} {
  const employeeTotals: Record<string, number> = {}
  let grandTotalHours = 0

  employees.forEach((employee) => {
    let employeeTotal = 0
    categories.forEach((category) => {
      const hours = employee.category_hours[category.name] ?? 0
      employeeTotal += hours
      grandTotalHours += hours
    })
    employeeTotals[employee.employeename] = employeeTotal
  })

  return { employeeTotals, grandTotalHours }
}

export function formatTcmMaaAdhocEmployeeName(rawName: string): string {
  if (!rawName || typeof rawName !== "string") return ""
  return rawName.toLowerCase().replace(/\b[a-z]/g, (char) => char.toUpperCase())
}

export function formatTcmMaaAdhocHours(value: number | null | undefined): string {
  if (value === null || value === undefined) return ""
  return Number(value).toFixed(2)
}

export function formatTcmMaaAdhocColumnNumber(index: number): string {
  return index < 10 ? `0${index}` : String(index)
}

export function formatTcmMaaAdhocNspmp(value: number): string {
  return value.toFixed(2)
}

// --- TSCR helpers ---

function tscrNumber(value: unknown): number {
  return toNumber(value as string | number)
}

function parseTscrProgramRecord(row: Record<string, unknown>): TscrProgramRecord {
  const pick = (snake: string, camel?: string) =>
    tscrNumber(row[snake] ?? (camel ? row[camel] : undefined))

  return {
    program_name: String(row.program_name ?? row.programName ?? ""),
    prog_nonm_hrs: pick("prog_nonm_hrs", "progNonmHrs"),
    prog_none_hrs: pick("prog_none_hrs", "progNoneHrs"),
    prog_enh_hrs: pick("prog_enh_hrs", "progEnhHrs"),
    nonm_perc: pick("nonm_perc", "nonmPerc"),
    none_perc: pick("none_perc", "nonePerc"),
    enh_perc: pick("enh_perc", "enhPerc"),
    dis_nonm_hrs: pick("dis_nonm_hrs", "disNonmHrs"),
    dis_none_hrs: pick("dis_none_hrs", "disNoneHrs"),
    dis_enh_hrs: pick("dis_enh_hrs", "disEnhHrs"),
    dis_nonm_perc: pick("dis_nonm_perc", "disNonmPerc"),
    dis_none_perc: pick("dis_none_perc", "disNonePerc"),
    dis_enh_perc: pick("dis_enh_perc", "disEnhPerc"),
    salary_total: pick("salary_total", "salaryTotal") || pick("salary"),
    salary_nonm: pick("salary_nonm", "salaryNonm"),
    salary_none: pick("salary_none", "salaryNone"),
    salary_enh: pick("salary_enh", "salaryEnh"),
    benefits_total: pick("benefits_total", "benefitsTotal") || pick("benefits"),
    benefits_nonm: pick("benefits_nonm", "benefitsNonm"),
    benefits_none: pick("benefits_none", "benefitsNone"),
    benefits_enh: pick("benefits_enh", "benefitsEnh"),
    proghrs: (row.proghrs ?? row.progHrs ?? "") as string | number,
    time_perc: pick("time_perc", "timePerc"),
    medical_pct: pick("medical_pct", "medicalPct"),
    budget_hrs: pick("budget_hrs", "budgetHrs"),
    budget_perc: pick("budget_perc", "budgetPerc"),
  }
}

function resolveTscrEmployeeName(row: Record<string, unknown>): string {
  return String(
    row.full_name ??
      row.fullName ??
      row.employeename ??
      row.employeeName ??
      row.empname ??
      row.username ??
      row.userName ??
      row.name ??
      "",
  ).trim()
}

function resolveTscrTotalTs(row: Record<string, unknown>): string {
  return String(row.totalts ?? row.totalTs ?? row.total_ts ?? "0.00")
}

function unwrapTscrSourceRows(raw: unknown): unknown[] {
  const list = unwrapListData(raw)
  if (list.length) return list

  const root = asRecord(raw)
  const data = asRecord(root.data)

  const employees = root.employees ?? data.employees
  if (Array.isArray(employees)) return employees

  if (Array.isArray(root.tsrecords ?? root.tsRecords)) return [root]
  if (Array.isArray(data.tsrecords ?? data.tsRecords)) return [data]

  return []
}

function parseTscrEmployeeRow(row: Record<string, unknown>): TscrEmployee {
  const tsrecordsRaw = row.tsrecords ?? row.tsRecords
  const tsrecords = Array.isArray(tsrecordsRaw)
    ? tsrecordsRaw.map((record) => parseTscrProgramRecord(asRecord(record)))
    : []

  let full_name = resolveTscrEmployeeName(row)
  if (!full_name && Array.isArray(tsrecordsRaw)) {
    for (const record of tsrecordsRaw) {
      const nestedName = resolveTscrEmployeeName(asRecord(record))
      if (nestedName) {
        full_name = nestedName
        break
      }
    }
  }

  return {
    full_name,
    totalts: resolveTscrTotalTs(row),
    tsrecords,
  }
}

export function formatTscrEmployeeName(rawName: string): string {
  return String(rawName || "").trim()
}

export function unwrapTscrEmployees(raw: unknown): TscrEmployee[] {
  const list = unwrapTscrSourceRows(raw)
  if (!list.length) return []

  const hasNestedTsrecords = list.some((item) => {
    const row = asRecord(item)
    return Array.isArray(row.tsrecords ?? row.tsRecords)
  })

  if (hasNestedTsrecords) {
    return list
      .map((item) => parseTscrEmployeeRow(asRecord(item)))
      .filter((employee) => employee.tsrecords.length > 0 || employee.full_name)
  }

  const grouped = new Map<string, TscrEmployee>()

  list.forEach((item) => {
    const row = asRecord(item)
    const name = resolveTscrEmployeeName(row)
    const key = name || `__unknown__${grouped.size}`
    const existing = grouped.get(key)

    if (existing) {
      existing.tsrecords.push(parseTscrProgramRecord(row))
      if (row.totalts ?? row.totalTs ?? row.total_ts) {
        existing.totalts = resolveTscrTotalTs(row)
      }
      if (!existing.full_name && name) {
        existing.full_name = name
      }
      return
    }

    grouped.set(key, {
      full_name: name,
      totalts: resolveTscrTotalTs(row),
      tsrecords: [parseTscrProgramRecord(row)],
    })
  })

  return [...grouped.values()].filter(
    (employee) => employee.tsrecords.length > 0 || employee.full_name,
  )
}

/** Round away IEEE float noise (e.g. 99.99999999999998 → 100) while keeping 2dp display values. */
function formatTscrCleanNumber(value: number): string {
  return String(Number(value.toFixed(2)))
}

export function formatTscrPositiveNumber(value: number): string {
  return value > 0 ? formatTscrCleanNumber(value) : ""
}

export function formatTscrPositiveSum(...values: number[]): string {
  const sum = values.reduce((total, value) => total + value, 0)
  return sum > 0 ? formatTscrCleanNumber(sum) : ""
}

export function formatTscrPositivePercent(value: number): string {
  return value > 0 ? `${formatTscrCleanNumber(value)}%` : ""
}

export function formatTscrPositivePercentSum(...values: number[]): string {
  const sum = values.reduce((total, value) => total + value, 0)
  return sum > 0 ? `${formatTscrCleanNumber(sum)}%` : ""
}

export function formatTscrMoneyTotal(...values: number[]): string {
  const sum = values.reduce((total, value) => total + value, 0)
  return sum > 0 ? sum.toFixed(2) : ""
}

export function formatTscrBenefitsPercent(salaryTotal: number, benefitsTotal: number): string {
  const total = salaryTotal + benefitsTotal
  if (total <= 0) return "0%"
  return `${((benefitsTotal / total) * 100).toFixed(2)}%`
}

export function formatTscrBudgetValue(value: number): string {
  return value > 0 ? value.toFixed(2) : ""
}

export function chunkTscrProgramPairs(records: TscrProgramRecord[]): Array<[TscrProgramRecord, TscrProgramRecord | null]> {
  const pairs: Array<[TscrProgramRecord, TscrProgramRecord | null]> = []
  for (let index = 0; index < records.length; index += 2) {
    pairs.push([records[index], records[index + 1] ?? null])
  }
  return pairs
}

// --- WIC helpers ---

function parseWicDayRecord(row: Record<string, unknown>): WicDayRecord {
  const pick = (snake: string, camel?: string) =>
    tscrNumber(row[snake] ?? (camel ? row[camel] : undefined))

  return {
    date: String(row.date ?? ""),
    BFPC: pick("BFPC", "bfpc"),
    FMNP: pick("FMNP", "fmnp"),
    NutritionalEducation: pick("NutritionalEducation", "nutritionalEducation"),
    BreastfeedingSupport: pick("BreastfeedingSupport", "breastfeedingSupport"),
    ClientServices: pick("ClientServices", "clientServices"),
    GeneralAdministration: pick("GeneralAdministration", "generalAdministration"),
    NonSpecificTravel: pick("NonSpecificTravel", "nonSpecificTravel"),
    totalWicTime: pick("totalWicTime", "totalWicTime"),
    others: pick("others"),
    paidTimeOff: pick("paidTimeOff", "paidTimeOff"),
    TotalTime: pick("TotalTime", "totalTime"),
  }
}

export function unwrapWicEmployees(raw: unknown): WicEmployee[] {
  return unwrapListData(raw).map((item) => {
    const row = asRecord(item)
    const tsrecordsRaw = row.tsrecords ?? row.tsRecords
    const tsrecords = Array.isArray(tsrecordsRaw)
      ? tsrecordsRaw.map((record) => parseWicDayRecord(asRecord(record)))
      : []

    return {
      username: String(row.username ?? row.userName ?? ""),
      jobClassificationName: String(
        row.jobClassificationName ?? row.jobclassificationname ?? "",
      ),
      date: String(row.date ?? ""),
      periodSubcaption: String(row.periodSubcaption ?? row.periodsubcaption ?? "Month/Year"),
      tsrecords,
      wic_others: tscrNumber((row.wic_others ?? row.wicOthers ?? 0) as string | number),
      final: tscrNumber((row.final ?? 0) as string | number),
    }
  })
}

export function formatWicDisplayDate(iso: string): string {
  if (!iso) return ""
  const match = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return iso
  return `${match[2]}/${match[3]}/${match[1]}`
}

export function formatWicEmployeeName(rawName: string): string {
  return String(rawName || "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ")
}

export function formatWicHours(value: number): string {
  return String(value)
}

export function getWicSubTotal(record: WicDayRecord): number {
  return (
    record.FMNP +
    record.NutritionalEducation +
    record.BreastfeedingSupport +
    record.ClientServices +
    record.GeneralAdministration
  )
}

export function computeWicColumnTotals(records: WicDayRecord[]) {
  return records.reduce(
    (totals, record) => ({
      BFPC: totals.BFPC + record.BFPC,
      FMNP: totals.FMNP + record.FMNP,
      NutritionalEducation: totals.NutritionalEducation + record.NutritionalEducation,
      BreastfeedingSupport: totals.BreastfeedingSupport + record.BreastfeedingSupport,
      ClientServices: totals.ClientServices + record.ClientServices,
      GeneralAdministration: totals.GeneralAdministration + record.GeneralAdministration,
      NonSpecificTravel: totals.NonSpecificTravel + record.NonSpecificTravel,
      totalWicTime: totals.totalWicTime + record.totalWicTime,
      others: totals.others + record.others,
      paidTimeOff: totals.paidTimeOff + record.paidTimeOff,
      TotalTime: totals.TotalTime + record.TotalTime,
    }),
    {
      BFPC: 0,
      FMNP: 0,
      NutritionalEducation: 0,
      BreastfeedingSupport: 0,
      ClientServices: 0,
      GeneralAdministration: 0,
      NonSpecificTravel: 0,
      totalWicTime: 0,
      others: 0,
      paidTimeOff: 0,
      TotalTime: 0,
    },
  )
}

// --- report titles / footers ---

export function resolveReportTitle(
  reportCode: string,
  options?: { activityCodeTypes?: string[] },
): string {
  switch (reportCode) {
    case "P100":
      return "P100 - Summation of Employee Time"
    case "P101":
      return "P101 - Summation of Employee Time (Sort by Function Code)"
    case "P101-ALL":
    case "P101ALL":
      return "P101-ALL - Summation of Employee Time (Sort by Function Code)"
    case "P110":
      return "P110 - Time Study Daily"
    case "P110-FFP_MAA":
      return "P110 - Time Study Daily (FFP/MAA)"
    case "P110-SS":
      return "P110-SS - Time Study Daily"
    case "P111":
      return "P111 - Time Study Daily Start/Stop"
    case "P112":
      return "P112 - Time Study Daily Start/Stop/Travel"
    case "P130":
      return "P130 - TS Program Report"
    case "TSCR":
    case "TSCR-MONTH":
      return "TIME STUDY CALCULATIONS REPORT"
    case "WIC":
      return "WIC TimeStudy"
    case "MCAH-TVTS":
      return "MCAH - MONTHLY TITLE V TIME STUDY (TVTS)"
    case "AC741":
      return "AC741 Activity Summary"
    case "ICS214":
      return "ACTIVITY LOG (ICS 214)"
    case "CLPPP":
      return "CLPPP Report"
    case "DSSRPT2":
      return "Time Study Hours - DSSRPT2"
    case "DSSRPT3":
      return "Time Study Hours - DSSRPT3"
    case "DSSRPT4":
      return "TIME STUDY SUMMARY BY COST POOL"
    case "DSSRPT5":
      return "SALARY & BENEFITS BY EMPLOYEE"
    case "TCM_MAA_ADHOC": {
      const types = options?.activityCodeTypes?.filter(Boolean) ?? []
      return types.length > 0 ? `${types.join("_ ")}_ ADHOC` : "TCM_MAA_ADHOC"
    }
    case "DSSRPT1":
      return "DSSRPT1 Employee Individual Time Study"
    case "MAATCM": {
      const types = options?.activityCodeTypes?.filter(Boolean) ?? []
      return types.length > 0 ? `${types.join(" ")} Timestudy Report` : "MAA TCM Timestudy Report"
    }
    case "QTR-MONTH":
      return "Quarterly/Monthly Time Study Report"
    default:
      return reportCode
  }
}

export function resolveFooterVariant(reportCode: string): ReportPdfFooterVariant {
  switch (reportCode) {
    case "TSCR":
    case "TSCR-MONTH":
    case "MCAH-TVTS":
    case "P111":
    case "P112":
    case "P110-SS":
    case "MAATCM":
    case "CLPPP":
    case "TCM_MAA_ADHOC":
    case "ICS214":
      return "minimal"
    case "P130":
      return "signaturePerPage"
    case "DSSRPT1":
    case "DSSRPT2":
    case "DSSRPT3": // I-1-I455: Printed on + Page X of Y (same as DSSRPT2)
    case "DSSRPT4": // I-1-I467: Printed on + Page X of Y (same as DSSRPT2/3)
    case "DSSRPT5": // same footer as DSSRPT4
    case "QTR-MONTH":
    case "P101":
    case "P110":
    case "P110-FFP_MAA":
    case "WIC":
      return "pageOnly"
    case "P101-ALL":
    case "P101ALL":
      // Signatures stay in the fixed page footer (same position for every employee).
      return "signaturePerPage"
    default:
      return "signature"
  }
}

export function formatPrintedOnLabel(date: Date = new Date()): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

// --- images ---

function resolveImageFetchTarget(
  src: string,
  apiBaseUrl: string,
): { url: string; useAuth: boolean } {
  if (
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.startsWith("http://") ||
    src.startsWith("https://")
  ) {
    return {
      url: src,
      useAuth: src.includes("/client/documents/preview/"),
    }
  }

  // Bundled/static assets from Vite — fetch from the app origin as-is.
  if (src.startsWith("/assets/") || src.startsWith("/src/")) {
    return { url: src, useAuth: false }
  }

  if (src.startsWith("/")) {
    const apiRoot = apiBaseUrl.replace(/\/$/, "")
    return {
      url: apiRoot ? `${apiRoot}${src}` : src,
      useAuth: src.includes("/client/documents/preview/") || src.startsWith("/client/"),
    }
  }

  return { url: src, useAuth: false }
}

export async function resolvePdfImageSrc(src: string | undefined): Promise<string | undefined> {
  if (!src) return undefined
  if (src.startsWith("data:")) return src

  try {
    const { API_BASE_URL } = await import("@/lib/config")
    const { getToken } = await import("@/lib/api")

    const { url: requestUrl, useAuth } = resolveImageFetchTarget(src, API_BASE_URL)
    const headers: Record<string, string> = {}
    const token = getToken()
    if (token && useAuth) {
      headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(requestUrl, { headers, cache: "no-store" })
    if (!response.ok) return undefined
    const buffer = await response.arrayBuffer()
    const bytes = new Uint8Array(buffer)
    let binary = ""
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i])
    }
    const contentType = response.headers.get("content-type") || "image/png"
    return `data:${contentType};base64,${btoa(binary)}`
  } catch {
    return undefined
  }
}

export function ensurePdfBlob(blob: Blob): Blob {
  if (blob.type === "application/pdf") return blob
  return new Blob([blob], { type: "application/pdf" })
}

export async function buildResolvedPdfMeta(
  meta: ReportPdfMeta | undefined,
  defaults: { countyLogo: string; rightLogo: string },
): Promise<ResolvedReportPdfMeta> {
  const reportCode = meta?.reportCode ?? "P100"
  const countyLogoInput = meta?.countyLogoSrc?.trim() || defaults.countyLogo
  const rightLogoInput = meta?.rightLogoSrc?.trim() || defaults.rightLogo
  const [countyLogoSrc, rightLogoSrc] = await Promise.all([
    resolvePdfImageSrc(countyLogoInput),
    resolvePdfImageSrc(rightLogoInput),
  ])

  return {
    reportCode,
    countyName: formatCountyDisplayName(meta?.countyName),
    countyLogoSrc: countyLogoSrc ?? undefined,
    rightLogoSrc: rightLogoSrc ?? undefined,
    reportTitle: meta?.reportTitle || resolveReportTitle(reportCode),
  }
}
