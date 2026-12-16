import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Bell, Mail, Save } from "lucide-react"
import { useGetDepartmentNotificationConfig } from "../queries/getDepartmentNotificationConfig"
import { useDepartmentNotificationConfigSave } from "../hooks/useDepartmentNotificationConfigSave"
import {
  DAYS_BEFORE_OPTIONS,
  DEFAULT_INCLUSION_TIMEFRAME,
  DIGEST_NOTIFICATION_TYPES,
  EMPLOYEE_NOTIFICATION_TYPES,
  INCLUSION_TIMEFRAME_OPTIONS,
  NOTIFICATION_TYPE_LABELS,
  REDESIGNED_NOTIFICATION_TYPES,
  SUPERVISOR_NOTIFICATION_TYPES,
  WEEKDAY_OPTIONS,
  defaultScheduleForType,
  synthesizeRedesignedFromLegacy,
  type DepartmentNotificationType,
  type NotificationInclusionTimeframe,
  type NotificationScheduleConfig,
} from "../api/departmentNotificationConfig"
import { DepartmentEditContextHeader } from "./DepartmentEditContextHeader"

interface NotificationRow {
  notificationType: DepartmentNotificationType
  emailEnabled: boolean
  inAppEnabled: boolean
  active: boolean
  scheduleConfig: NotificationScheduleConfig
}

function toRows(
  savedConfigs: ReturnType<typeof synthesizeRedesignedFromLegacy>,
): NotificationRow[] {
  const synthesized = synthesizeRedesignedFromLegacy(savedConfigs)
  return REDESIGNED_NOTIFICATION_TYPES.map((nt) => {
    const server = synthesized.find((c) => c.notificationType === nt)
    return {
      notificationType: nt,
      emailEnabled: server?.emailEnabled ?? true,
      inAppEnabled: server?.inAppEnabled ?? true,
      active: server?.active ?? true,
      scheduleConfig: {
        ...defaultScheduleForType(nt),
        ...(server?.scheduleConfig ?? {}),
      },
    }
  })
}

interface DepartmentNotificationsPanelProps {
  departmentId: string | null
  departmentCode?: string
  departmentName?: string
  isActive?: boolean
  onEnsureDepartmentId: () => Promise<string | null>
}

export function DepartmentNotificationsPanel({
  departmentId,
  departmentCode,
  departmentName,
  isActive = true,
  onEnsureDepartmentId,
}: DepartmentNotificationsPanelProps) {
  const canFetch = Boolean(departmentId) && isActive
  const {
    data: savedConfigs,
    isLoading,
    isFetching,
    isFetched,
    isError,
  } = useGetDepartmentNotificationConfig(departmentId, { enabled: canFetch })
  const saveMutation = useDepartmentNotificationConfigSave(departmentId)

  const [rows, setRows] = useState<NotificationRow[]>([])
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    if (!canFetch) {
      setRows([])
      setHasChanges(false)
      return
    }
    if (!isFetched) return
    setRows(toRows(savedConfigs ?? []))
    setHasChanges(false)
  }, [canFetch, isFetched, savedConfigs])

  const updateRow = useCallback(
    (notificationType: DepartmentNotificationType, patch: Partial<NotificationRow>) => {
      setRows((prev) =>
        prev.map((r) => (r.notificationType === notificationType ? { ...r, ...patch } : r)),
      )
      setHasChanges(true)
    },
    [],
  )

  const toggleDaysBefore = (notificationType: DepartmentNotificationType, day: number) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.notificationType !== notificationType) return r
        const current = new Set(r.scheduleConfig.daysBefore ?? [])
        if (current.has(day)) current.delete(day)
        else current.add(day)
        const daysBefore = [...current].sort((a, b) => a - b)
        return {
          ...r,
          scheduleConfig: { ...r.scheduleConfig, daysBefore },
        }
      }),
    )
    setHasChanges(true)
  }

  const selectedTimeframe: NotificationInclusionTimeframe =
    rows.find(
      (r) =>
        DIGEST_NOTIFICATION_TYPES.includes(r.notificationType) &&
        r.scheduleConfig.timeframe,
    )?.scheduleConfig.timeframe ?? DEFAULT_INCLUSION_TIMEFRAME

  const selectedTimeframeLabel =
    INCLUSION_TIMEFRAME_OPTIONS.find((opt) => opt.value === selectedTimeframe)?.label ??
    "Preceding 12 months"

  const handleTimeframeChange = (timeframe: NotificationInclusionTimeframe) => {
    setRows((prev) =>
      prev.map((r) =>
        DIGEST_NOTIFICATION_TYPES.includes(r.notificationType)
          ? { ...r, scheduleConfig: { ...r.scheduleConfig, timeframe } }
          : r,
      ),
    )
    setHasChanges(true)
  }

  const handleSave = async () => {
    if (!rows.length) return
    let resolvedId = departmentId
    if (!resolvedId) {
      resolvedId = await onEnsureDepartmentId()
    }
    if (!resolvedId) return

    saveMutation.mutate(
      rows.map((r) => ({
        notificationType: r.notificationType,
        emailEnabled: r.emailEnabled,
        inAppEnabled: r.inAppEnabled,
        active: r.active,
        scheduleConfig: r.scheduleConfig,
      })),
    )
    setHasChanges(false)
  }

  const showDepartmentSummary = Boolean(departmentCode?.trim() || departmentName?.trim())
  const showLoading = canFetch && (isLoading || (isFetching && !isFetched))
  const showEmptyNoDept = !departmentId
  const showEmptyWaiting = canFetch && !isFetched && !isError
  const showTable = canFetch && isFetched && rows.length > 0

  const renderScheduleControls = (row: NotificationRow) => {
    if (row.notificationType === "EMPLOYEE_TS_START") {
      return (
        <div className="mt-2 space-y-1.5">
          <p className="text-[11px] text-[#6B7280]">
            Notify how many days before start (select one or more):
          </p>
          <div className="flex flex-wrap gap-3">
            {DAYS_BEFORE_OPTIONS.map((day) => {
              const checked = (row.scheduleConfig.daysBefore ?? []).includes(day)
              const label = day === 0 ? "Day of start" : `${day} day${day === 1 ? "" : "s"} before`
              return (
                <label
                  key={day}
                  className={`flex items-center gap-1.5 text-[12px] ${
                    !row.active ? "opacity-50" : "text-[#374151]"
                  }`}
                >
                  <Checkbox
                    checked={checked}
                    disabled={!row.active}
                    onCheckedChange={() => toggleDaysBefore(row.notificationType, day)}
                  />
                  {label}
                </label>
              )
            })}
          </div>
        </div>
      )
    }

    const frequency = row.scheduleConfig.frequency ?? "weekly"
    return (
      <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[#6B7280] w-[70px]">Frequency</span>
          <Select
            value={frequency}
            disabled={!row.active}
            onValueChange={(val: "daily" | "weekly") =>
              updateRow(row.notificationType, {
                scheduleConfig: {
                  ...row.scheduleConfig,
                  frequency: val,
                  dayOfWeek: val === "weekly" ? (row.scheduleConfig.dayOfWeek ?? 5) : undefined,
                },
              })
            }
          >
            <SelectTrigger className="h-8 w-[120px] text-[12px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {frequency === "weekly" ? (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#6B7280] w-[70px]">Weekday</span>
            <Select
              value={String(row.scheduleConfig.dayOfWeek ?? 5)}
              disabled={!row.active}
              onValueChange={(val) =>
                updateRow(row.notificationType, {
                  scheduleConfig: {
                    ...row.scheduleConfig,
                    frequency: "weekly",
                    dayOfWeek: Number(val),
                  },
                })
              }
            >
              <SelectTrigger className="h-8 w-[140px] text-[12px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WEEKDAY_OPTIONS.map((d) => (
                  <SelectItem key={d.value} value={String(d.value)}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>
    )
  }

  const renderSection = (
    title: string,
    description: string,
    types: DepartmentNotificationType[],
  ) => {
    const sectionRows = rows.filter((r) => types.includes(r.notificationType))
    if (!sectionRows.length) return null
    return (
      <div className="space-y-3">
        <div>
          <h4 className="text-[14px] font-[600] text-[#111827]">{title}</h4>
          <p className="text-[12px] text-[#6B7280] mt-0.5">{description}</p>
        </div>
        <div className="rounded-[10px] border border-[#E5E7EB] overflow-hidden divide-y divide-[#E5E7EB]">
          {sectionRows.map((row) => (
            <div
              key={row.notificationType}
              className={`px-4 py-3 space-y-2 ${!row.active ? "opacity-60 bg-[#F9FAFB]" : ""}`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start gap-3 lg:gap-6">
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-[600] text-[#374151]">
                    {NOTIFICATION_TYPE_LABELS[row.notificationType]}
                  </div>
                  {renderScheduleControls(row)}
                </div>
                <div className="flex flex-wrap items-center gap-4 lg:gap-6 shrink-0">
                  <label className="flex items-center gap-2 text-[12px] text-[#6B7280]">
                    <Mail className="h-3.5 w-3.5" />
                    Email
                    <Switch
                      checked={row.emailEnabled}
                      disabled={!row.active}
                      onCheckedChange={(val) =>
                        updateRow(row.notificationType, { emailEnabled: val })
                      }
                      className="data-[state=checked]:bg-[#6C5DD3]"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-[12px] text-[#6B7280]">
                    <Bell className="h-3.5 w-3.5" />
                    In-App
                    <Switch
                      checked={row.inAppEnabled}
                      disabled={!row.active}
                      onCheckedChange={(val) =>
                        updateRow(row.notificationType, { inAppEnabled: val })
                      }
                      className="data-[state=checked]:bg-[#6C5DD3]"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-[12px] text-[#6B7280]">
                    Active
                    <Switch
                      checked={row.active}
                      onCheckedChange={(val) => updateRow(row.notificationType, { active: val })}
                      className="data-[state=checked]:bg-[#10B981]"
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-8 pb-6 sm:pb-8 space-y-6">
      {showDepartmentSummary ? (
        <DepartmentEditContextHeader code={departmentCode} departmentName={departmentName} />
      ) : null}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-[600] text-[#111827]">Notification Settings</h3>
          <p className="text-[12px] text-[#6B7280] mt-1">
            Configure when employees and supervisors are notified
            {departmentName?.trim() ? (
              <>
                {" "}
                for <span className="font-[600] text-[#6C5DD3]">{departmentName.trim()}</span>
              </>
            ) : null}
            . Digests list open dates in one email instead of many separate notices.
          </p>
        </div>
        <Button
          type="button"
          onClick={handleSave}
          disabled={saveMutation.isPending || !hasChanges || !showTable}
          className="h-[38px] gap-2 rounded-[8px] bg-[#6C5DD3] text-white hover:bg-[#5B4EC2] disabled:opacity-50"
        >
          {saveMutation.isPending ? (
            <Spinner className="h-4 w-4 text-white" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Notifications
        </Button>
      </div>

      {showEmptyNoDept ? (
        <div className="rounded-[10px] border border-dashed border-[#E5E7EB] bg-[#F9FAFB] px-4 py-10 text-center text-[13px] text-[#6B7280]">
          Save the department first to configure notification settings.
        </div>
      ) : null}

      {showLoading || showEmptyWaiting ? (
        <div className="flex h-[240px] items-center justify-center">
          <Spinner className="text-[#6C5DD3]" />
        </div>
      ) : null}

      {isError ? (
        <div className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-6 text-center text-[13px] text-[#B91C1C]">
          Failed to load notification settings. Try opening this tab again.
        </div>
      ) : null}

      {showTable ? (
        <>
          <div className="rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-[600] text-[#374151]">
                Timeframe of Inclusion
              </div>
              <p className="text-[11px] text-[#6B7280] mt-0.5">
                How far back consolidated Not Submitted and Awaiting Approval digests look for open or unapproved days.
              </p>
            </div>
            <Select
              value={selectedTimeframe}
              onValueChange={(val) =>
                handleTimeframeChange(val as NotificationInclusionTimeframe)
              }
            >
              <SelectTrigger className="h-9 w-full sm:w-[210px] bg-white text-[12px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INCLUSION_TIMEFRAME_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {renderSection(
            "Employee Notifications",
            "Remind staff before time study starts and about days not yet submitted (or rejected).",
            EMPLOYEE_NOTIFICATION_TYPES,
          )}
          {renderSection(
            "Supervisor Notifications",
            "Missing-submittal and awaiting-approval digests (Daily/Weekly). Awaiting Approval also notifies the supervisor in-app/email immediately when an employee submits.",
            SUPERVISOR_NOTIFICATION_TYPES,
          )}

          <div className="text-[11px] text-[#9CA3AF] space-y-1">
            <p>
              <strong>Email:</strong> Sends to the user&apos;s registered email address.
            </p>
            <p>
              <strong>In-App:</strong> Shows a bell notification in the portal.
            </p>
            <p>
              <strong>Active:</strong> Master toggle — off disables both channels for that type.
            </p>
            <p>
              <strong>Not Submitted digest:</strong> Lists only days the person time-studied that are
              still open or rejected ({selectedTimeframeLabel.toLowerCase()}). Submitted days drop off the next notice.
            </p>
          </div>
        </>
      ) : null}
    </div>
  )
}
