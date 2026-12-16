import { api } from "@/lib/api"

/**
 * Notification type enum — mirrors the backend DepartmentNotificationType.
 * Redesigned I-473 types are primary; legacy kept for migration mapping.
 */
export const DepartmentNotificationType = {
  EMPLOYEE_TS_START: "EMPLOYEE_TS_START",
  EMPLOYEE_NOT_SUBMITTED: "EMPLOYEE_NOT_SUBMITTED",
  SUPERVISOR_NOT_SUBMITTED: "SUPERVISOR_NOT_SUBMITTED",
  SUPERVISOR_AWAITING_APPROVAL: "SUPERVISOR_AWAITING_APPROVAL",
  // Legacy
  TIME_STUDY_1_WEEK_BEFORE: "TIME_STUDY_1_WEEK_BEFORE",
  TIME_STUDY_DAY_OF_START: "TIME_STUDY_DAY_OF_START",
  TIME_STUDY_END_NOT_SUBMITTED: "TIME_STUDY_END_NOT_SUBMITTED",
  TIME_STUDY_POST_CLOSE_REMINDER: "TIME_STUDY_POST_CLOSE_REMINDER",
  DAILY_TIME_STUDY_WEEKLY_REMINDER: "DAILY_TIME_STUDY_WEEKLY_REMINDER",
  SUPERVISOR_APPROVAL_NEEDED: "SUPERVISOR_APPROVAL_NEEDED",
} as const

export type DepartmentNotificationType =
  (typeof DepartmentNotificationType)[keyof typeof DepartmentNotificationType]

export const INCLUSION_TIMEFRAME_OPTIONS = [
  { value: "CURRENT_FY", label: "Current FY" },
  { value: "PRECEDING_12_MONTHS", label: "Preceding 12 months" },
  { value: "PRECEDING_6_MONTHS", label: "Preceding 6 Months" },
  { value: "PRECEDING_QUARTER", label: "Preceding Quarter" },
  { value: "PRECEDING_MONTH", label: "Preceding Month" },
] as const

export type NotificationInclusionTimeframe =
  (typeof INCLUSION_TIMEFRAME_OPTIONS)[number]["value"]

export const DEFAULT_INCLUSION_TIMEFRAME: NotificationInclusionTimeframe = "PRECEDING_12_MONTHS"

export const DIGEST_NOTIFICATION_TYPES: readonly DepartmentNotificationType[] = [
  DepartmentNotificationType.EMPLOYEE_NOT_SUBMITTED,
  DepartmentNotificationType.SUPERVISOR_NOT_SUBMITTED,
  DepartmentNotificationType.SUPERVISOR_AWAITING_APPROVAL,
]

export type NotificationScheduleConfig = {
  daysBefore?: number[]
  frequency?: "daily" | "weekly"
  dayOfWeek?: number
  timeframe?: NotificationInclusionTimeframe
}

export const NOTIFICATION_TYPE_LABELS: Record<DepartmentNotificationType, string> = {
  [DepartmentNotificationType.EMPLOYEE_TS_START]: "Time Study Start Notification",
  [DepartmentNotificationType.EMPLOYEE_NOT_SUBMITTED]: "Time Study (Not Submitted)",
  [DepartmentNotificationType.SUPERVISOR_NOT_SUBMITTED]: "Employees Time Study (Not Submitted)",
  [DepartmentNotificationType.SUPERVISOR_AWAITING_APPROVAL]: "Time Studies Awaiting Approval",
  [DepartmentNotificationType.TIME_STUDY_1_WEEK_BEFORE]: "1-Week Before Time Study Start",
  [DepartmentNotificationType.TIME_STUDY_DAY_OF_START]: "Day of Time Study Start",
  [DepartmentNotificationType.TIME_STUDY_END_NOT_SUBMITTED]: "End of Time Study (Not Submitted)",
  [DepartmentNotificationType.TIME_STUDY_POST_CLOSE_REMINDER]: "Post-Close Reminder (Every Other Day)",
  [DepartmentNotificationType.DAILY_TIME_STUDY_WEEKLY_REMINDER]: "Daily Time Study Weekly Reminder",
  [DepartmentNotificationType.SUPERVISOR_APPROVAL_NEEDED]: "Supervisor Approval After Submission",
}

/** Types shown in the redesigned panel (employee + supervisor sections). */
export const EMPLOYEE_NOTIFICATION_TYPES: DepartmentNotificationType[] = [
  DepartmentNotificationType.EMPLOYEE_TS_START,
  DepartmentNotificationType.EMPLOYEE_NOT_SUBMITTED,
]

export const SUPERVISOR_NOTIFICATION_TYPES: DepartmentNotificationType[] = [
  DepartmentNotificationType.SUPERVISOR_NOT_SUBMITTED,
  DepartmentNotificationType.SUPERVISOR_AWAITING_APPROVAL,
]

export const REDESIGNED_NOTIFICATION_TYPES: DepartmentNotificationType[] = [
  ...EMPLOYEE_NOTIFICATION_TYPES,
  ...SUPERVISOR_NOTIFICATION_TYPES,
]

/** @deprecated use REDESIGNED_NOTIFICATION_TYPES */
export const ALL_NOTIFICATION_TYPES = REDESIGNED_NOTIFICATION_TYPES

export const DAYS_BEFORE_OPTIONS = [0, 1, 3, 7, 14, 21, 30] as const

export const WEEKDAY_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
]

export function defaultScheduleForType(type: DepartmentNotificationType): NotificationScheduleConfig {
  switch (type) {
    case DepartmentNotificationType.EMPLOYEE_TS_START:
      return { daysBefore: [7, 1] }
    case DepartmentNotificationType.EMPLOYEE_NOT_SUBMITTED:
    case DepartmentNotificationType.SUPERVISOR_NOT_SUBMITTED:
    case DepartmentNotificationType.SUPERVISOR_AWAITING_APPROVAL:
      return { frequency: "weekly", dayOfWeek: 5, timeframe: DEFAULT_INCLUSION_TIMEFRAME }
    default:
      return {}
  }
}

/**
 * Map legacy 6-type rows into redesigned defaults when redesigned rows are missing.
 */
export function synthesizeRedesignedFromLegacy(
  saved: DepartmentNotificationConfigItem[],
): DepartmentNotificationConfigItem[] {
  const byType = new Map(saved.map((c) => [c.notificationType, c]))
  const hasAnyRedesigned = REDESIGNED_NOTIFICATION_TYPES.some((t) => byType.has(t))
  if (hasAnyRedesigned) {
    return REDESIGNED_NOTIFICATION_TYPES.map((nt) => {
      const server = byType.get(nt)
      if (server) return server
      return {
        departmentId: saved[0]?.departmentId ?? 0,
        notificationType: nt,
        emailEnabled: true,
        inAppEnabled: true,
        active: true,
        scheduleConfig: defaultScheduleForType(nt),
      }
    })
  }

  const weekBefore = byType.get(DepartmentNotificationType.TIME_STUDY_1_WEEK_BEFORE)
  const dayOf = byType.get(DepartmentNotificationType.TIME_STUDY_DAY_OF_START)
  const daysBefore: number[] = []
  if (weekBefore?.active !== false) daysBefore.push(7)
  if (dayOf?.active !== false) daysBefore.push(1)
  if (daysBefore.length === 0) daysBefore.push(7, 1)

  const empNotSub =
    byType.get(DepartmentNotificationType.DAILY_TIME_STUDY_WEEKLY_REMINDER) ||
    byType.get(DepartmentNotificationType.TIME_STUDY_END_NOT_SUBMITTED) ||
    byType.get(DepartmentNotificationType.TIME_STUDY_POST_CLOSE_REMINDER)

  const supAwait = byType.get(DepartmentNotificationType.SUPERVISOR_APPROVAL_NEEDED)

  const deptId = saved[0]?.departmentId ?? 0
  return [
    {
      departmentId: deptId,
      notificationType: DepartmentNotificationType.EMPLOYEE_TS_START,
      emailEnabled: weekBefore?.emailEnabled ?? dayOf?.emailEnabled ?? true,
      inAppEnabled: weekBefore?.inAppEnabled ?? dayOf?.inAppEnabled ?? true,
      active: (weekBefore?.active ?? true) || (dayOf?.active ?? true),
      scheduleConfig: { daysBefore },
    },
    {
      departmentId: deptId,
      notificationType: DepartmentNotificationType.EMPLOYEE_NOT_SUBMITTED,
      emailEnabled: empNotSub?.emailEnabled ?? true,
      inAppEnabled: empNotSub?.inAppEnabled ?? true,
      active: empNotSub?.active ?? true,
      scheduleConfig: { frequency: "weekly", dayOfWeek: 5, timeframe: DEFAULT_INCLUSION_TIMEFRAME },
    },
    {
      departmentId: deptId,
      notificationType: DepartmentNotificationType.SUPERVISOR_NOT_SUBMITTED,
      emailEnabled: true,
      inAppEnabled: true,
      active: true,
      scheduleConfig: { frequency: "weekly", dayOfWeek: 5, timeframe: DEFAULT_INCLUSION_TIMEFRAME },
    },
    {
      departmentId: deptId,
      notificationType: DepartmentNotificationType.SUPERVISOR_AWAITING_APPROVAL,
      emailEnabled: supAwait?.emailEnabled ?? true,
      inAppEnabled: supAwait?.inAppEnabled ?? true,
      active: supAwait?.active ?? true,
      scheduleConfig: { frequency: "weekly", dayOfWeek: 5, timeframe: DEFAULT_INCLUSION_TIMEFRAME },
    },
  ]
}

export interface DepartmentNotificationConfigItem {
  id?: number
  departmentId: number
  notificationType: DepartmentNotificationType
  emailEnabled: boolean
  inAppEnabled: boolean
  active: boolean
  scheduleConfig?: NotificationScheduleConfig | null
}

export interface DepartmentNotificationConfigResponse {
  success: boolean
  message: string
  data: DepartmentNotificationConfigItem[]
}

export async function getDepartmentNotificationConfig(
  departmentId: string | number,
): Promise<DepartmentNotificationConfigResponse> {
  return api.get<DepartmentNotificationConfigResponse>(
    `/departments/${departmentId}/notification-config`,
  )
}

export async function updateDepartmentNotificationConfig(
  departmentId: string | number,
  configs: Array<{
    notificationType: DepartmentNotificationType
    emailEnabled: boolean
    inAppEnabled: boolean
    active: boolean
    scheduleConfig?: NotificationScheduleConfig | null
  }>,
): Promise<DepartmentNotificationConfigResponse> {
  return api.put<DepartmentNotificationConfigResponse>(
    `/departments/${departmentId}/notification-config`,
    { configs },
  )
}
