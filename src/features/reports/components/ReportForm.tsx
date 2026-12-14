import { useMemo, useState, Fragment, useRef, useCallback, useEffect } from "react"
import { useLocation } from "react-router-dom"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronDown, ChevronLeft, ChevronRight, Loader2, Search, X } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/contexts/AuthContext"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { SingleSelectDropdown } from "@/components/ui/dropdown"
import { Spinner } from "@/components/ui/spinner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { parseMultiSelectStoredValues } from "@/components/ui/multi-select-dropdown"
import { TitleCaseInput } from "@/components/ui/title-case-input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn, sortFiscalYearSelectOptionsByLabel, sortSelectOptionsByLabel } from "@/lib/utils"
import {
  useGetCostPoolUsers,
  useGetMaaEmployees,
  useGetListAllPrograms,
  useGetUsersUnderDepartment,
  useGetTimeStudyProgramsForUsers,
  useGetRmtsPayPeriods,
  useGetActivitiesByDepartmentAndUsers,
  useGetCostPoolsByDepartment,
  useGetCheckDatesFromPayroll,
} from "../queries/getDynamicFilters"
import type { ReportsModuleApi } from "../hooks/useReportsModule"
import { useGetReportDepartments, useGetReportsByDepartment } from "../queries/getReports"
import { formatCountyDisplayName } from "@/features/department/lib/departmentReport.utils"
import { resolveCountyClientLogoSrc, useGetCountyClient, fetchClientForCurrentCounty, settingsCountyClientQueryKey } from "@/features/settings/queries/getCountyClient"
import { useQueryClient } from "@tanstack/react-query"
import { useListFiscalYears } from "@/features/settings/queries/listFiscalYears"
import {
  resolveCurrentFiscalYearId,
  resolveFiscalYearDateBoundsFromRows,
} from "@/features/settings/components/FiscalYear/fiscalYearDateUtils"
import type { SettingsFiscalYearRow } from "@/features/settings/components/FiscalYear/types"
import { useGlobalNamespaces } from "@/features/auth/queries/getGlobalNamespaces"
import {
  ALL_COUNTIES_VALUE,
  ALL_DEPARTMENTS_VALUE,
  REPORT_DOWNLOAD_TYPES,
  REPORT_QUARTERS,
  createReportFormDefaultValues,
  getCurrentReportMonthValue,
  getFiscalQuarterDateRange,
  isQuarterRangeReport,
  reportDownloadFileNameSchema,
  reportFormSchema,
  supportsAllDepartments,
  supportsCountySelect,
} from "../schemas"
import { ReportWeekCalendarPicker } from "./ReportWeekCalendarPicker"
import { ReportMonthPicker } from "./ReportMonthPicker"
import { ReportDatePicker } from "./ReportDatePicker"
import type {
  ReportEmployeeListPagination,
  ReportEmployeeMultiSelectProps,
  ReportCatalogItem,
  ReportFormValues,
  ReportRunPayload,
  ReportSecondaryLayout,
  ReportSecondaryPickBlockProps,
  ReportSelectOption,
} from "../types"
import { mapReportFormToRunPayload } from "../utils/mapReportFormToRunPayload"
import { parseExcelWorkbookPreview, type ExcelPreviewSheet } from "../utils/parseExcelWorkbookPreview"
import { ExcelWorkbookPreview } from "./ExcelWorkbookPreview"
import { readStoredReportFormParams, writeStoredReportFormParams, clearStoredReportFormParams } from "../utils/reportFormSessionStorage"
import {
  resolveAllowedSelectMonthByValues,
  resolveDefaultSelectMonthBy,
  resolveReportMonthByFlags,
  resolveShowTopLevelFiscalYear,
} from "../lib/reportCatalog.utils"



/**
 * Progress bar driven by TanStack mutation's isPending — no useEffect.
 * Uses a callback ref to start/stop a requestAnimationFrame loop.
 * Percentage is computed from elapsed time (asymptotic curve → 95% over ~30s).
 */
function LoadingProgress({ isLoading }: { isLoading: boolean }) {
  const [pct, setPct] = useState(0)
  const rafRef = useRef<number>(0)
  const startRef = useRef<number>(0)

  const containerRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      // Component just mounted → start the animation loop
      startRef.current = performance.now()
      const tick = () => {
        const elapsed = (performance.now() - startRef.current) / 1000
        // Asymptotic curve: fast start, slows down, caps at 95%
        const p = Math.min(95, 100 * (1 - Math.exp(-elapsed / 10)))
        setPct(Math.floor(p))
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    } else {
      // Component unmounting → cancel the loop
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  if (!isLoading) return null

  return (
    <div ref={containerRef} className="space-y-2 pt-3 pb-2">
      <div className="flex items-center justify-between text-[13px] text-[#6b7280]">
        <div className="flex items-center gap-2">
          <Loader2 className="size-3 animate-spin text-[#6C5DD3]" />
          <span>Generating report...</span>
        </div>
        <span className="font-semibold text-[#111827]">{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F3F4F6]">
        <div
          className="h-full rounded-full bg-[#6C5DD3] transition-[width] duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

const labelClassName = "mb-2 block text-[14px] font-normal text-[#2a2f3a]"


const selectTriggerBase =
  "!min-h-0 shrink-0 rounded-[8px] border border-[#d6d7dc] bg-white !text-[14px] font-normal leading-normal text-[#111827] shadow-none focus-visible:border-[#6C5DD3] focus-visible:ring-0"

const reportSelectTrigger = cn(selectTriggerBase, "!h-12 w-full min-w-0 sm:min-w-[162.83px] px-[11px] !py-0")

const yearQuarterSelectTrigger = cn(selectTriggerBase, "!h-12 w-full px-[11px] !py-0")


const departmentSelectTrigger = cn(selectTriggerBase, "!h-[47px] w-full min-w-0 px-[11px] !py-0")


const downloadTypeSelectTrigger = cn(selectTriggerBase, "!h-[45px] w-full px-[11px] !py-0")


const dateInputInRowClassName =
  "box-border h-12 w-full min-w-0 max-w-full sm:max-w-[168px] rounded-[8px] border border-[#d6d7dc] bg-white p-[9.29688px] text-[14px] text-[#111827] shadow-none focus-visible:border-[#6C5DD3] focus-visible:ring-1 focus-visible:ring-[#6C5DD3]/25"


const fileNameInputClassName =
  "h-[45px] w-full min-w-0 rounded-[8px] border border-[#d6d7dc] bg-white px-[11px] py-0 text-[14px] text-[#111827] shadow-none focus-visible:border-[#6C5DD3] focus-visible:ring-1 focus-visible:ring-[#6C5DD3]/25"


const primaryReportButtonClass =
  "!h-[45px] !min-h-[45px] w-full sm:!w-[120px] shrink-0 rounded-[8px] !border-0 !bg-[#6C5DD3] !p-[4.46875px] !text-[14px] !font-medium !text-white hover:!bg-[#5b4fc2] focus-visible:!ring-2 focus-visible:!ring-[#6C5DD3]/35"


const stopReportButtonClass =
  "!h-[45px] !min-h-[45px] w-full sm:!w-[120px] shrink-0 rounded-[8px] !border-0 !bg-[#E73639] !p-[1.99219px] !text-[14px] !font-medium !text-white hover:!bg-[#cf2e31] focus-visible:!ring-2 focus-visible:!ring-[#E73639]/35"


const employeeMultiSelectClassName =
  "!h-[45px] !min-h-[45px] !max-h-[45px] w-full max-w-full min-w-0 overflow-hidden rounded-[8px] border border-[#dcd6f7] bg-white !py-0 !text-[14px] leading-normal text-[#111827] shadow-none focus-visible:border-[#6C5DD3] focus-visible:ring-1 focus-visible:ring-[#6C5DD3]/25 [&_.truncate]:!text-[14px]"

const reportEmployeeListPanelClassName =
  "rounded-[7px] border border-[#d9deea] bg-white dark:bg-[#18181b] dark:border-[rgba(108,93,211,0.4)] shadow-[0_8px_18px_rgba(17,24,39,0.12)]"

const reportEmployeeListScrollClassName = "max-h-[240px] overflow-auto p-1"
const DEFAULT_EMPLOYEE_LIST_PAGE_SIZE = 20
const SELECT_ONE_DEPARTMENT_MESSAGE = "Please select only one department"

function ReportEmployeeListPager({
  pagination,
}: {
  pagination: ReportEmployeeListPagination
}) {
  const { page, pageSize, totalItems, totalPages, onPageChange } = pagination
  const safeTotalPages = Math.max(1, totalPages)

  return (
    <div className="flex items-center justify-between gap-2 border-t border-[#e5e7eb] dark:border-[rgba(108,93,211,0.3)] px-2 py-1.5">
      <p className="truncate text-[11px] text-[#6b7280]">
        {totalItems} total · {pageSize}/page
      </p>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          className="inline-flex size-6 items-center justify-center rounded border border-[#d8dae3] text-[#6b7280] disabled:pointer-events-none disabled:opacity-40"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onPageChange(Math.max(1, page - 1))
          }}
        >
          <ChevronLeft className="size-3.5" />
        </button>
        <span className="min-w-[3.25rem] text-center text-[11px] tabular-nums text-[#111827] dark:text-[#e4e4e7]">
          {page}/{safeTotalPages}
        </span>
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= safeTotalPages}
          className="inline-flex size-6 items-center justify-center rounded border border-[#d8dae3] text-[#6b7280] disabled:pointer-events-none disabled:opacity-40"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onPageChange(Math.min(safeTotalPages, page + 1))
          }}
        >
          <ChevronRight className="size-3.5" />
        </button>
      </div>
    </div>
  )
}

function ReportEmployeeMultiSelect({
  value,
  onChange,
  onBlur,
  options,
  placeholder,
  disabled = false,
  maxVisibleItems = 3,
  className,
  emptyListMessage = "No options available",
  isLoading = false,
  pagination,
  optionLabelByValue,
  searchValue,
  onSearchChange,
}: ReportEmployeeMultiSelectProps & { isLoading?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [localSearchQuery, setLocalSearchQuery] = useState("")
  const isServerSearch = typeof onSearchChange === "function"
  const searchQuery = isServerSearch ? (searchValue ?? "") : localSearchQuery
  const setSearchQuery = isServerSearch ? onSearchChange! : setLocalSearchQuery

  const disabledEffective = disabled || isLoading

  const selectedValues = useMemo(() => parseMultiSelectStoredValues(value), [value])
  const filteredOptions = useMemo(() => {
    // Server-backed search already filtered `options`; only client-filter local lists.
    if (isServerSearch || !searchQuery.trim()) return options
    const q = searchQuery.toLowerCase()
    return options.filter((o) => o.label.toLowerCase().includes(q))
  }, [options, searchQuery, isServerSearch])

  const filteredValues = useMemo(() => filteredOptions.map((o) => o.value), [filteredOptions])
  const allFilteredSelected =
    filteredValues.length > 0 && filteredValues.every((v) => selectedValues.includes(v))

  const selectedItems = useMemo(() => {
    return selectedValues.map((v) => {
      const opt = options.find((o) => o.value === v)
      const cached = optionLabelByValue?.get(v)
      return { value: v, label: opt?.label ?? cached ?? v }
    })
  }, [selectedValues, options, optionLabelByValue])

  const toggle = (v: string) => {
    const set = new Set(selectedValues)
    if (set.has(v)) set.delete(v)
    else set.add(v)
    onChange(serializeEmployeeIdsField([...set]))
  }

  const remove = (v: string) => {
    onChange(serializeEmployeeIdsField(selectedValues.filter((x) => x !== v)))
  }

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      // Deselect only the filtered items
      const remaining = selectedValues.filter((v) => !filteredValues.includes(v))
      onChange(serializeEmployeeIdsField(remaining))
      return
    }
    // Add all filtered items to current selection
    const merged = new Set([...selectedValues, ...filteredValues])
    onChange(serializeEmployeeIdsField([...merged]))
  }

  const openMenuExplicit = () => {
    if (disabled) return
    setMenuOpen(true)
  }

  const handleOpenChange = (open: boolean) => {
    setMenuOpen(open)
    if (!open && !isServerSearch) setLocalSearchQuery("")
  }

  const hasSelection = selectedItems.length > 0
  const showPager = Boolean(pagination && pagination.totalItems > 0)

  return (
    <DropdownMenu modal={false} open={menuOpen} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild disabled={disabledEffective}>
        <div
          role="button"
          tabIndex={disabledEffective ? -1 : 0}
          aria-label={placeholder}
          aria-disabled={disabledEffective}
          onBlur={onBlur}
          onKeyDown={(e) => {
            if (disabledEffective) return
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              setMenuOpen((o) => !o)
            }
          }}
          className={cn(
            "relative z-10 flex w-full min-w-0 cursor-pointer flex-nowrap items-center gap-2 overflow-hidden rounded-[7px] border border-[#c6cedd] bg-white px-3 py-0 text-left shadow-none outline-none",
            "text-[14px] font-normal leading-[20px] text-[#111827]",
            "focus-visible:border-[#3b82f6] focus-visible:ring-1 focus-visible:ring-[#3b82f640]",
            disabledEffective && "cursor-not-allowed bg-[#f2f2f2] opacity-100",
            className,
          )}
        >
          <div className="flex min-h-0 min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-hidden">
            {isLoading ? (
              <span className="min-w-0 flex-1 truncate text-[14px] text-[#9ca3af]">Loading...</span>
            ) : selectedItems.length === 0 ? (
              <span className="min-w-0 flex-1 truncate text-[14px] text-[#9ca3af]">{placeholder}</span>
            ) : (
              <>
                {selectedItems.slice(0, maxVisibleItems).map((a) => (
                  <span
                    key={a.value}
                    className="inline-flex max-w-[7.5rem] shrink-0 items-center gap-3 rounded-[2px] bg-[#eef0f5] px-1.5 py-0.5 text-[14px] text-[#111827]"
                  >
                    <span className="min-w-0 truncate">{a.label}</span>
                    <span
                      role="button"
                      tabIndex={0}
                      className="ml-0.5 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[#6b7280]"
                      onPointerDown={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                      }}
                      onClick={(e) => {
                        e.stopPropagation()
                        remove(a.value)
                      }}
                      onKeyDown={(e) => {
                        if (e.key !== "Enter" && e.key !== " ") return
                        e.preventDefault()
                        e.stopPropagation()
                        remove(a.value)
                      }}
                      aria-label={`Remove ${a.label}`}
                    >
                      <X className="size-3" />
                    </span>
                  </span>
                ))}
                {selectedItems.length > maxVisibleItems ? (
                  <span className="inline-flex shrink-0 items-center rounded-[8px] bg-[#eef0f5] px-2 py-0.5 text-[14px] font-semibold tabular-nums text-[#111827]">
                    +{selectedItems.length - maxVisibleItems}
                  </span>
                ) : null}
              </>
            )}
          </div>
          <div className="flex shrink-0 items-center">
            {isLoading ? (
              <Spinner className="size-4 text-[#6C5DD3]" />
            ) : hasSelection ? (
              <span
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-label="Open employee list"
                className={cn(
                  "inline-flex rounded p-1 text-[#6b7280] outline-none hover:bg-[#f3f4f6] focus-visible:ring-2 focus-visible:ring-[#6C5DD3]/40",
                  disabled && "pointer-events-none opacity-50",
                )}
                onPointerDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  openMenuExplicit()
                }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return
                  e.preventDefault()
                  e.stopPropagation()
                  openMenuExplicit()
                }}
              >
                <Search className="size-4" />
              </span>
            ) : (
              <ChevronDown className="size-4 shrink-0 text-[#6b7280]" aria-hidden />
            )}
          </div>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        side="bottom"
        avoidCollisions={false}
        sideOffset={6}
        className={cn("z-[90] w-[var(--radix-dropdown-menu-trigger-width)] p-0", reportEmployeeListPanelClassName)}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        {/* Search input */}
        <div className="border-b border-[#e5e7eb] dark:border-[rgba(108,93,211,0.3)] px-3 py-2">
          <div className="flex items-center gap-2 rounded-[6px] border border-[#d6d7dc] dark:border-[#3f3f46] bg-[#f9fafb] dark:bg-[#09090b] px-2.5 py-1.5">
            <Search className="size-3.5 shrink-0 text-[#9ca3af]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[#111827] dark:text-[#e4e4e7] placeholder-[#9ca3af] outline-none"
              autoFocus
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            />
            {searchQuery && (
              <span
                role="button"
                tabIndex={0}
                className="cursor-pointer text-[#9ca3af] hover:text-[#6b7280]"
                onClick={(e) => { e.stopPropagation(); setSearchQuery("") }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); setSearchQuery("") } }}
              >
                <X className="size-3" />
              </span>
            )}
          </div>
        </div>

        {filteredOptions.length === 0 ? (
          <div className="px-3 py-2 text-[14px] text-[#6b7280]">
            {options.length === 0 ? emptyListMessage : "No matching results"}
          </div>
        ) : (
          <div className={reportEmployeeListScrollClassName}>
            <label
              className={cn(
                "flex w-full cursor-pointer items-center gap-3 border-b border-[#e5e7eb] dark:border-[rgba(108,93,211,0.3)] px-3 py-2.5 hover:bg-[#f3f4f8] dark:hover:bg-[#2a1f52]",
                allFilteredSelected ? "bg-[#eef8ff] dark:bg-[#1c1538]" : "bg-transparent",
              )}
            >
              <Checkbox
                checked={allFilteredSelected}
                onCheckedChange={() => toggleSelectAll()}
                className="shrink-0"
              />
              <span className="truncate text-[14px] font-medium text-[#111827] dark:text-[#e4e4e7]">
                {pagination ? "Select All on page" : "Select All"}
              </span>
            </label>
            {filteredOptions.map((opt) => {
              const selected = selectedValues.includes(opt.value)
              return (
                <label
                  key={opt.value}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 hover:bg-[#f3f4f8] dark:hover:bg-[#2a1f52]",
                    selected ? "bg-[#eef8ff] dark:bg-[#1c1538]" : "bg-transparent",
                  )}
                >
                  <Checkbox
                    checked={selected}
                    onCheckedChange={() => toggle(opt.value)}
                    className="shrink-0"
                  />
                  <span className="min-w-0 flex-1 truncate text-[14px] font-normal text-[#111827] dark:text-[#e4e4e7]">
                    {opt.label}
                  </span>
                </label>
              )
            })}
          </div>
        )}
        {showPager && pagination ? <ReportEmployeeListPager pagination={pagination} /> : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function isTrue(val: unknown): boolean {
  return val === true || val === "true"
}

function addDays(dateStr: string, days: number): string {
  if (!dateStr) return ""
  const d = new Date(dateStr + "T00:00:00")
  if (isNaN(d.getTime())) return ""
  d.setDate(d.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function mapIdNameRowsToSelectOptions(
  rows: readonly { id: string | number; name?: string; label?: string; code?: string }[],
): ReportSelectOption[] {
  const seen = new Set<string>()
  const opts = [...rows]
    .map((row) => ({
      value: String(row.id),
      label: row.label ?? row.name ?? String(row.id),
    }))
    .filter((opt) => {
      if (seen.has(opt.value)) return false
      seen.add(opt.value)
      return true
    })
  return sortSelectOptionsByLabel(opts)
}

function serializeEmployeeIdsField(values: readonly string[]): string {
  return values.join(", ")
}

/** Which secondary filters to show depends on the catalog report key (e.g. DSSRPTn). */
function getReportSecondaryLayout(criteria?: ReportCatalogItem["criteria"]): ReportSecondaryLayout {
  if (criteria) return "dynamic"
  return "employee"
}

/** Employee multi-select is shown (and must be filled) for these report layouts. */
function isEmployeeSelectionRequired(
  secondaryLayout: ReportSecondaryLayout,
  criteria?: ReportCatalogItem["criteria"],
): boolean {
  if (secondaryLayout === "employee") return true
  return Boolean(criteria && isTrue(criteria.multipleEmployees))
}

function ReportSecondaryPickBlock({
  control,
  setValue,
  title,
  activeLabel,
  inactiveLabel,
  activeField,
  inactiveField,
  idsField,
  options,
  placeholder,
  emptyListMessage,
  disabled = false,
  maxVisibleChips = 2,
  onValuesChange,
  isLoading = false,
  pagination,
  optionLabelByValue,
  retainSelectionsOutsideOptions = false,
  searchValue,
  onSearchChange,
  required = false,
}: ReportSecondaryPickBlockProps & { isLoading?: boolean }) {
  const includeActive = useWatch({ control, name: activeField }) === true
  const includeInactive = useWatch({ control, name: inactiveField }) === true
  const idsRaw = useWatch({ control, name: idsField })

  useEffect(() => {
    const current = parseMultiSelectStoredValues(typeof idsRaw === "string" ? idsRaw : "")

    if (!includeActive && !includeInactive) {
      if (current.length > 0) {
        setValue(idsField, "", { shouldValidate: true, shouldDirty: true })
        onValuesChange?.("")
      }
      return
    }

    if (retainSelectionsOutsideOptions) return
    if (isLoading || current.length === 0) return

    // Avoid pruning while async option lists are still empty (Program/Activity blocks
    // do not always pass isLoading).
    if (options.length === 0) return

    const allowed = new Set(options.map((o) => o.value))
    const pruned = current.filter((id) => allowed.has(id))
    if (pruned.length === current.length) return

    const next = serializeEmployeeIdsField(pruned)
    setValue(idsField, next, { shouldValidate: true, shouldDirty: true })
    onValuesChange?.(next)
  }, [
    includeActive,
    includeInactive,
    options,
    idsRaw,
    idsField,
    setValue,
    onValuesChange,
    isLoading,
    retainSelectionsOutsideOptions,
  ])

  /* Padding on the positioned parent skewed `top-full`; keep pb on this outer wrapper only
     (clears select + optional employee-list page label under it). */
  return (
    <div className="w-full min-w-0 max-w-full pb-20">
      <div className="relative isolate w-full min-w-0 max-w-full">
        <div className="relative z-0 flex w-full min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 mb-2">
          <span className="shrink-0 text-[14px] font-normal leading-none text-[#2a2f3a]">
            {title}
            {required ? <span className="text-[#DC2626]"> *</span> : null}
          </span>
          <div className="flex shrink-0 flex-wrap items-center justify-start sm:justify-end gap-3 sm:gap-6">
            <Controller
              name={activeField}
              control={control}
              render={({ field }) => (
                <label className="flex cursor-pointer items-center gap-2 text-[14px] leading-none text-[#111827]">
                  <Checkbox
                    checked={field.value === true}
                    onCheckedChange={(v) => field.onChange(v === true)}
                    className="after:!hidden"
                  />
                  {activeLabel}
                </label>
              )}
            />
            <Controller
              name={inactiveField}
              control={control}
              render={({ field }) => (
                <label className="flex cursor-pointer items-center gap-2 text-[14px] leading-none text-[#111827]">
                  <Checkbox
                    checked={field.value === true}
                    onCheckedChange={(v) => field.onChange(v === true)}
                    className="after:!hidden"
                  />
                  {inactiveLabel}
                </label>
              )}
            />
          </div>
        </div>
        <div className="absolute left-0 right-0 top-full z-10 mt-4 min-w-0 w-full max-w-full">
          <Controller
            name={idsField}
            control={control}
            render={({ field, fieldState }) => (
              <>
                <ReportEmployeeMultiSelect
                  value={typeof field.value === "string" ? field.value : ""}
                  onChange={(val) => {
                    field.onChange(val)
                    onValuesChange?.(val)
                  }}
                  onBlur={field.onBlur}
                  options={options}
                  placeholder={placeholder}
                  maxVisibleItems={maxVisibleChips}
                  className={employeeMultiSelectClassName}
                  emptyListMessage={emptyListMessage}
                  disabled={disabled}
                  isLoading={isLoading}
                  pagination={pagination}
                  optionLabelByValue={optionLabelByValue}
                  searchValue={searchValue}
                  onSearchChange={onSearchChange}
                />
                {fieldState.error?.message ? (
                  <p className="mt-1.5 text-[12px] text-[#DC2626]">{fieldState.error.message}</p>
                ) : null}
              </>
            )}
          />
          {pagination && pagination.totalItems > 0 ? (
            <div className="mt-1.5 flex justify-end">
              <span className="text-[12px] text-[#6b7280]">
                Employee list page {pagination.page} of {Math.max(1, pagination.totalPages)}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function extensionForDownloadType(t: ReportFormValues["downloadType"]): string {
  if (t === "PDF") return "pdf"
  if (t === "Excel") return "xlsx"
  return "csv"
}

function saveBlobAsFile(blob: Blob, baseName: string, downloadType: ReportFormValues["downloadType"]) {
  const ext = extensionForDownloadType(downloadType)
  const lower = baseName.toLowerCase()
  const name = lower.endsWith(`.${ext}`) ? baseName : `${baseName}.${ext}`
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = name
  anchor.style.display = "none"
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  // Delay revoke so the browser can finish reading the blob (immediate revoke can leave TEMP files).
  window.setTimeout(() => URL.revokeObjectURL(url), 40_000)
}

function asBlobResponse(payload: unknown): Blob | null {
  if (payload instanceof Blob) return payload
  return null
}

function normalizeToDateInputValue(raw?: string): string | undefined {
  if (!raw) return undefined
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`
  const mdy = /^(\d{2})-(\d{2})-(\d{4})$/.exec(raw)
  if (mdy) return `${mdy[3]}-${mdy[1]}-${mdy[2]}`
  return undefined
}

/** Resolve inclusive FY calendar bounds (`YYYY-MM-DD`). Prefers API start/end; else Jul 1–Jun 30. */
function resolveFiscalYearDateBounds(
  fiscalYearId: string,
  fiscalYears?: readonly SettingsFiscalYearRow[],
): { minDate: string; maxDate: string } | null {
  return resolveFiscalYearDateBoundsFromRows(fiscalYearId, fiscalYears)
}

function clampIsoDateToRange(value: string, minDate: string, maxDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return minDate
  if (value < minDate) return minDate
  if (value > maxDate) return maxDate
  return value
}

function defaultDatesWithinFiscalYear(bounds: { minDate: string; maxDate: string }): {
  from: string
  to: string
} {
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
  const from = clampIsoDateToRange(today, bounds.minDate, bounds.maxDate)
  const m = now.getMonth()
  const y = now.getFullYear()
  const qtrEndMonth = Math.floor(m / 3) * 3 + 2
  const qtrEndDate = new Date(y, qtrEndMonth + 1, 0)
  const toCandidate = `${y}-${String(qtrEndMonth + 1).padStart(2, "0")}-${String(qtrEndDate.getDate()).padStart(2, "0")}`
  let to = clampIsoDateToRange(toCandidate, bounds.minDate, bounds.maxDate)
  if (to < from) to = from
  return { from, to }
}

function formatTodayYmd(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
}

/** Inclusive calendar bounds for a `YYYY-MM` month. */
function resolveMonthDateBounds(monthYm: string): { minDate: string; maxDate: string } | null {
  if (!/^\d{4}-\d{2}$/.test(monthYm)) return null
  const [yStr, mStr] = monthYm.split("-")
  const y = Number(yStr)
  const m = Number(mStr)
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) return null
  const lastDay = new Date(y, m, 0).getDate()
  return {
    minDate: `${monthYm}-01`,
    maxDate: `${monthYm}-${String(lastDay).padStart(2, "0")}`,
  }
}

function intersectDateBounds(
  a: { minDate: string; maxDate: string } | null | undefined,
  b: { minDate: string; maxDate: string } | null | undefined,
): { minDate: string; maxDate: string } | null {
  if (!a) return b ?? null
  if (!b) return a
  const minDate = a.minDate > b.minDate ? a.minDate : b.minDate
  const maxDate = a.maxDate < b.maxDate ? a.maxDate : b.maxDate
  if (minDate > maxDate) return null
  return { minDate, maxDate }
}

/** Prefer today when it falls in `monthYm`; otherwise the 1st of that month. */
function defaultWeekStartInMonth(monthYm: string, now = new Date()): string {
  const bounds = resolveMonthDateBounds(monthYm)
  if (!bounds) return formatTodayYmd(now)
  const today = formatTodayYmd(now)
  if (today >= bounds.minDate && today <= bounds.maxDate) return today
  return bounds.minDate
}

/** Prefer Settings API FY containing today; Jul–Jun only if the list is empty. */
function resolveDefaultFiscalYearId(
  fiscalYears?: readonly SettingsFiscalYearRow[],
  now = new Date(),
): string {
  return resolveCurrentFiscalYearId(fiscalYears, now)
}

export type ReportFormProps = {
  module: ReportsModuleApi
}

export function ReportForm({ module }: ReportFormProps) {
  const [reportPreviewUrl, setReportPreviewUrl] = useState<string>("")
  const [excelPreviewSheets, setExcelPreviewSheets] = useState<ExcelPreviewSheet[] | null>(null)
  const [employeeListPage, setEmployeeListPage] = useState(1)
  const [employeeSearchInput, setEmployeeSearchInput] = useState("")
  const [employeeSearch, setEmployeeSearch] = useState("")
  const employeeSearchDebounceRef = useRef<number | null>(null)
  const [employeeOptionLabelByValue, setEmployeeOptionLabelByValue] = useState<Map<string, string>>(
    () => new Map(),
  )
  const [previewEmployeeListPageLabel, setPreviewEmployeeListPageLabel] = useState("")
  const location = useLocation()

  const handleEmployeeSearchChange = (next: string) => {
    setEmployeeSearchInput(next)
    if (employeeSearchDebounceRef.current !== null) {
      window.clearTimeout(employeeSearchDebounceRef.current)
    }
    employeeSearchDebounceRef.current = window.setTimeout(() => {
      employeeSearchDebounceRef.current = null
      setEmployeeSearch(next)
      setEmployeeListPage(1)
    }, 300)
  }

  const updateReportPreview = (blob: Blob, employeeListPageLabel = "") => {
    setExcelPreviewSheets(null)
    setPreviewEmployeeListPageLabel(employeeListPageLabel)
    setReportPreviewUrl((previousUrl) => {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl)
      }
      return URL.createObjectURL(blob)
    })
  }

  const navState = location.state as any
  const { user } = useAuth()
  const { data: countyClient } = useGetCountyClient(false)

  const isSuperAdmin = !!user?.permissions?.includes("superadmin:all") || !!user?.departmentRoles?.some(dr => dr.roleId === 2)
  /** County / All Counties picker: Accounting PKI on A010 only — not Super Admin. */
  const canSelectA010County = user?.accountingPki === true && !isSuperAdmin
  const { data: departmentsData, isLoading: isDeptsLoading } = useGetReportDepartments(user?.id, isSuperAdmin, true)

  const rawDepartmentOptions = useMemo(() => {
    return departmentsData?.items ? mapIdNameRowsToSelectOptions(departmentsData.items) : []
  }, [departmentsData])

  /**
   * "All Departments" is for A010 (Super Admin / PKI / Accounting PKI).
   * Shown even when the county has only one department (e.g. Madera):
   * dropdown = All Departments + that department.
   */
  const canSelectAllDepartments = isSuperAdmin || user?.pki === true || canSelectA010County

  const [selectedDeptId, setSelectedDeptId] = useState<string>(() => {
    const stored = readStoredReportFormParams()
    return stored?.departmentId?.trim() ?? ""
  })

  const formValues = useMemo((): ReportFormValues => {
    const defaults = createReportFormDefaultValues()
    const stored = readStoredReportFormParams()
    const base = stored ? { ...defaults, ...stored } : { ...defaults }

    if (navState?.number) {
      base.reportKey = navState.number
    }
    if (navState?.filename) {
      base.fileName = navState.filename
    }

    const legacyId = (stored as { employeeId?: string })?.employeeId
    if (!base.employeeIds?.trim() && typeof legacyId === "string" && legacyId.trim() !== "") {
      base.employeeIds = legacyId.trim()
    }

    // Prefer All Departments even in single-department counties.
    if (!base.departmentId && canSelectAllDepartments && rawDepartmentOptions.length >= 1) {
      base.departmentId = ALL_DEPARTMENTS_VALUE
    } else if (!base.departmentId && rawDepartmentOptions.length === 1) {
      base.departmentId = rawDepartmentOptions[0].value
    } else if (!base.departmentId && canSelectAllDepartments) {
      base.departmentId = ALL_DEPARTMENTS_VALUE
    }

    return base
  }, [navState, rawDepartmentOptions, canSelectAllDepartments])

  // Prefer click-selected dept; fall back to form defaults (stored / single-dept).
  // "All Departments" has no report list of its own, so keep loading reports for a real department.
  const deptIdForReportsQuery =
    [selectedDeptId, formValues.departmentId?.trim()].find((id) => id && id !== ALL_DEPARTMENTS_VALUE) ||
    (formValues.departmentId === ALL_DEPARTMENTS_VALUE ? rawDepartmentOptions[0]?.value : "") ||
    ""

  const {
    data: departmentReportItems = [],
    isPending: isDeptReportsPending,
    isFetching: isDeptReportsFetching,
  } = useGetReportsByDepartment(deptIdForReportsQuery, !!deptIdForReportsQuery)

  /** Accounting PKI (pkiaccounting) may only pick A010 — hide every other report in the UI. */
  const visibleDepartmentReportItems = useMemo(() => {
    if (!canSelectA010County) return departmentReportItems
    return departmentReportItems.filter((item) => item.key.trim().toUpperCase() === "A010")
  }, [canSelectA010County, departmentReportItems])

  const formValuesWithCriteria = useMemo((): ReportFormValues => {
    const base = { ...formValues }
    if (!base.departmentId && deptIdForReportsQuery) {
      base.departmentId = deptIdForReportsQuery
    }
    const selectedItem = visibleDepartmentReportItems.find((i) => i.key === base.reportKey)
    if (selectedItem?.criteria) {
      const allowed = resolveAllowedSelectMonthByValues(selectedItem.criteria)
      if (isQuarterRangeReport(base.reportKey) && allowed.includes("qtr")) {
        base.selectMonthBy = "qtr"
      } else if (allowed.length > 0 && !allowed.includes(base.selectMonthBy)) {
        base.selectMonthBy = resolveDefaultSelectMonthBy(selectedItem.criteria, base.reportKey) ?? allowed[0]
      }
    } else if (isQuarterRangeReport(base.reportKey)) {
      base.selectMonthBy = "qtr"
    }
    if (base.reportKey === "DSSRPT1" && base.dateFrom) {
      base.dateTo = addDays(base.dateFrom, 27)
    }
    return base
  }, [formValues, visibleDepartmentReportItems, deptIdForReportsQuery])

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    values: formValuesWithCriteria,
    resetOptions: {
      keepDirtyValues: true,
    },
    mode: "onTouched",
  })

  const { control, handleSubmit, setError, clearErrors, setValue, getValues, formState, trigger } = form

  const reportKey = useWatch({ control, name: "reportKey" }) ?? ""
  const departmentSelection = useWatch({ control, name: "departmentId" }) ?? ""
  /** Real department id for lookups; empty when "All Departments" is selected. */
  const departmentId = departmentSelection === ALL_DEPARTMENTS_VALUE ? "" : departmentSelection
  const showA010CountySelect = canSelectA010County && supportsCountySelect(reportKey)
  const namespacesQuery = useGlobalNamespaces(showA010CountySelect)
  const a010CountyOptions = useMemo(() => {
    const counties = (namespacesQuery.data ?? []).map((c) => ({
      value: c.nameSpace,
      label: formatCountyDisplayName(c.countyName) || c.nameSpace,
    }))
    return [{ value: ALL_COUNTIES_VALUE, label: "All Counties" }, ...counties]
  }, [namespacesQuery.data])

  useEffect(() => {
    if (!showA010CountySelect) return
    const current = getValues("nameSpace")?.trim() ?? ""
    if (current) return
    const fallback = user?.namespace?.trim() || ALL_COUNTIES_VALUE
    setValue("nameSpace", fallback, { shouldDirty: false, shouldValidate: false })
  }, [showA010CountySelect, getValues, setValue, user?.namespace])

  const hasSelectedReportType = reportKey.trim().length > 0
  const deptReportsLoading =
    !!deptIdForReportsQuery && (isDeptReportsPending || isDeptReportsFetching)

  const selectMonthBy = useWatch({ control, name: "selectMonthBy" })
  const fiscalYearId = useWatch({ control, name: "fiscalYearId" }) ?? ""
  const quarter = useWatch({ control, name: "quarter" }) ?? ""
  const endQuarter = useWatch({ control, name: "endQuarter" }) ?? ""
  const employeeIdsRaw = useWatch({ control, name: "employeeIds" }) ?? ""
  const employeeIds = useMemo(() => {
    if (!employeeIdsRaw) return []
    return employeeIdsRaw.split(",").map(s => s.trim()).filter(Boolean)
  }, [employeeIdsRaw])

  const dateFrom = useWatch({ control, name: "dateFrom" })
  const dateTo = useWatch({ control, name: "dateTo" })
  const monthVal = useWatch({ control, name: "month" })
  const yearVal = useWatch({ control, name: "year" })
  const weekIdVal = useWatch({ control, name: "weekId" })
  const masterCode = useWatch({ control, name: "masterCode" })

  const { actualDateFrom, actualDateTo } = useMemo(() => {
    if (selectMonthBy === "dates" || selectMonthBy === "scheduled") {
      return { actualDateFrom: dateFrom, actualDateTo: dateTo }
    }
    if (selectMonthBy === "week" && monthVal) {
      const [y, m] = monthVal.split("-")
      const lastDay = new Date(parseInt(y), parseInt(m), 0).getDate()
      return {
        actualDateFrom: `${monthVal}-01`,
        actualDateTo: `${monthVal}-${String(lastDay).padStart(2, "0")}`,
      }
    }
    if (selectMonthBy === "month" && monthVal) {
      const [y, m] = monthVal.split("-")
      const lastDay = new Date(parseInt(y), parseInt(m), 0).getDate()
      return {
        actualDateFrom: `${monthVal}-01`,
        actualDateTo: `${monthVal}-${String(lastDay).padStart(2, "0")}`,
      }
    }
    if (selectMonthBy === "year" && yearVal) {
      const [y1, y2] = yearVal.split("-")
      return {
        actualDateFrom: `${y1}-07-01`,
        actualDateTo: `${y2}-06-30`,
      }
    }
    if (selectMonthBy === "qtr" && fiscalYearId && quarter) {
      if (isQuarterRangeReport(reportKey)) {
        const start = getFiscalQuarterDateRange(fiscalYearId, quarter)
        const end = getFiscalQuarterDateRange(fiscalYearId, endQuarter || quarter)
        return { actualDateFrom: start?.from, actualDateTo: end?.to }
      }
      if (weekIdVal) {
        const parts = weekIdVal.split("|")
        if (parts.length === 2) {
          return { actualDateFrom: parts[0], actualDateTo: parts[1] }
        }
      }
      const [y1, y2] = fiscalYearId.split("-")
      let from = "", to = ""
      switch (quarter) {
        case "Qtr-1": from = `${y1}-07-01`; to = `${y1}-09-30`; break;
        case "Qtr-2": from = `${y1}-10-01`; to = `${y1}-12-31`; break;
        case "Qtr-3": from = `${y2}-01-01`; to = `${y2}-03-31`; break;
        case "Qtr-4": from = `${y2}-04-01`; to = `${y2}-06-30`; break;
      }
      return { actualDateFrom: from, actualDateTo: to }
    }
    return { actualDateFrom: undefined, actualDateTo: undefined }
  }, [selectMonthBy, dateFrom, dateTo, monthVal, yearVal, fiscalYearId, quarter, endQuarter, weekIdVal, reportKey])

  // Clear dependent picks in period onChange handlers (no useEffect). Do not call from
  // dateFrom/dateTo edits — changing the month in the date picker must not wipe selections.
  const clearPeriodDependentPicks = useCallback(() => {
    setValue("employeeIds", "", { shouldValidate: true })
    setValue("activityIds", "")
    setValue("programIds", "")
    void trigger(["selectMonthBy", "month", "fiscalYearId", "quarter", "endQuarter", "year", "dateFrom", "dateTo"])
  }, [setValue, trigger])

  const currentReportItem = useMemo(() => {
    return visibleDepartmentReportItems.find((i) => i.key === reportKey)
  }, [reportKey, visibleDepartmentReportItems])
  const isClpppReport = reportKey.trim().toUpperCase() === "CLPPP"

  const secondaryLayout = useMemo(
    () => (isClpppReport ? "dynamic" : getReportSecondaryLayout(currentReportItem?.criteria)),
    [currentReportItem, isClpppReport],
  )
  const employeeSelectionRequired = useMemo(
    () => isClpppReport || isEmployeeSelectionRequired(secondaryLayout, currentReportItem?.criteria),
    [isClpppReport, secondaryLayout, currentReportItem],
  )

  const activityIdsRaw = useWatch({ control, name: "activityIds" })
  const costPoolIdsRaw = useWatch({ control, name: "costPoolIds" })
  const includeActiveEmployees = useWatch({ control, name: "includeActiveEmployees" })
  const includeInactiveEmployees = useWatch({ control, name: "includeInactiveEmployees" })
  const includeActiveActivities = useWatch({ control, name: "includeActiveActivities" })
  const includeInactiveActivities = useWatch({ control, name: "includeInactiveActivities" })
  const employeeStatusArr = useMemo(() => {
    const statuses: string[] = []
    if (includeActiveEmployees) statuses.push("active")
    if (includeInactiveEmployees) statuses.push("inactive")
    return statuses
  }, [includeActiveEmployees, includeInactiveEmployees])

  const activityStatusStr = useMemo(() => {
    const statuses: string[] = []
    if (includeActiveActivities) statuses.push("active")
    if (includeInactiveActivities) statuses.push("inactive")
    return statuses.join(",")
  }, [includeActiveActivities, includeInactiveActivities])

  const activityIdsArr = useMemo(() => {
    if (!activityIdsRaw) return []
    return activityIdsRaw.split(",").map((s) => s.trim()).filter(Boolean)
  }, [activityIdsRaw])

  const costPoolIdsArr = useMemo(() => {
    if (!costPoolIdsRaw) return []
    return costPoolIdsRaw.split(",").map((s) => s.trim()).filter(Boolean)
  }, [costPoolIdsRaw])

  const criteria = currentReportItem?.criteria
  /** Reports screen always shows department first; criteria drives downstream filters only. */
  const showReportsDepartmentField = true
  const showProgramSelect = !isClpppReport && isTrue(criteria?.showProgramSelect)
  const showActivitySelect = !isClpppReport && isTrue(criteria?.showActivitySelect)
  const showScheduleTime = isTrue(criteria?.showScheduleTime)

  const isMaaReport = useMemo(() => {
    const key = reportKey.toUpperCase()
    // P110 family uses department users, not /report/maa/employees
    // (P110-FFP_MAA contains "MAA" but is a time-study daily layout).
    if (key === "P110" || key.startsWith("P110-") || key === "FFP-MAA") {
      return false
    }
    return key.includes("MAA") || key.includes("TCM")
  }, [reportKey])
  const shouldShowCostPool = useMemo(
    () => isTrue(criteria?.showCostPoolSelect) || isTrue(criteria?.showCostPool),
    [criteria],
  )
  const showMasterCodes = isTrue(criteria?.showmasterCodes)

  const showTopLevelFiscalYear = resolveShowTopLevelFiscalYear(criteria)
  const topLevelFiscalYearLabel = "Fiscal Year"

  const shouldLoadFiscalYears = true
  const shouldFetchCostPoolsByDepartment =
    hasSelectedReportType && shouldShowCostPool && !!departmentId
  const shouldFetchCostPoolUsers =
    shouldFetchCostPoolsByDepartment && !!user?.id && costPoolIdsArr.length > 0
  const shouldFetchDepartmentUsers =
    hasSelectedReportType &&
    !!departmentId &&
    !!user?.id &&
    (!isMaaReport || showMasterCodes) &&
    !shouldShowCostPool &&
    employeeStatusArr.length > 0

  const activityStartDate = useMemo(() => {
    if (!actualDateFrom) return undefined
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(actualDateFrom)
    return m ? `${m[2]}-${m[3]}-${m[1]}` : actualDateFrom
  }, [actualDateFrom])
  const activityEndDate = useMemo(() => {
    if (!actualDateTo) return undefined
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(actualDateTo)
    return m ? `${m[2]}-${m[3]}-${m[1]}` : actualDateTo
  }, [actualDateTo])
  const hasReportPeriodDates = !!activityStartDate && !!activityEndDate
  const reportKeyUpper = reportKey.toUpperCase()
  const shouldLoadDepartmentUsers =
    shouldFetchDepartmentUsers && (!showMasterCodes || hasReportPeriodDates)

  const shouldFetchMaaEmployees =
    hasSelectedReportType && isMaaReport && !!departmentId && !showMasterCodes
  const { data: maaEmployeesData, isFetching: isMaaEmployeesFetching } = useGetMaaEmployees(
    activityIdsArr,
    departmentId,
    shouldFetchMaaEmployees,
    reportKey,
  )
  const sendCostPoolPeriodDates =
    reportKeyUpper === "DSSRPT3" || reportKeyUpper === "DSSRPT4"
  const { data: costPoolUsersData, isFetching: isCostPoolUsersFetching } = useGetCostPoolUsers(
    costPoolIdsArr,
    user?.id ?? "",
    employeeStatusArr,
    shouldFetchCostPoolUsers && (!sendCostPoolPeriodDates || hasReportPeriodDates),
    reportKey,
    sendCostPoolPeriodDates ? activityStartDate : undefined,
    sendCostPoolPeriodDates ? activityEndDate : undefined,
  )
  const { data: departmentUsersData, isFetching: isDeptUsersFetching } = useGetUsersUnderDepartment(
    departmentId,
    user?.id ?? "",
    showMasterCodes ? masterCode : undefined,
    employeeStatusArr,
    shouldLoadDepartmentUsers,
    reportKey,
    activityStartDate,
    activityEndDate,
    employeeListPage,
    DEFAULT_EMPLOYEE_LIST_PAGE_SIZE,
    employeeSearch,
  )

  useEffect(() => {
    setEmployeeListPage(1)
    setEmployeeSearchInput("")
    setEmployeeSearch("")
    if (employeeSearchDebounceRef.current !== null) {
      window.clearTimeout(employeeSearchDebounceRef.current)
      employeeSearchDebounceRef.current = null
    }
    setEmployeeOptionLabelByValue(new Map())
  }, [
    departmentId,
    reportKey,
    masterCode,
    activityStartDate,
    activityEndDate,
    includeActiveEmployees,
    includeInactiveEmployees,
  ])

  useEffect(() => {
    return () => {
      if (employeeSearchDebounceRef.current !== null) {
        window.clearTimeout(employeeSearchDebounceRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const pageRows = departmentUsersData?.data
    if (!pageRows?.length) return
    setEmployeeOptionLabelByValue((prev) => {
      const next = new Map(prev)
      for (const row of pageRows) {
        next.set(row.value, row.label)
      }
      return next
    })
  }, [departmentUsersData])

  const hasActivityDateRange = hasReportPeriodDates
  const shouldFetchActivities =
    hasSelectedReportType &&
    showActivitySelect &&
    !!departmentId &&
    employeeIds.length > 0 &&
    hasActivityDateRange
  const { data: activitiesByDepartmentData } = useGetActivitiesByDepartmentAndUsers(
    departmentId,
    employeeIds,
    activityStartDate,
    activityEndDate,
    activityStatusStr || "active",
    showMasterCodes ? masterCode : undefined,
    shouldFetchActivities,
    reportKey,
  )
  const {
    viewReport,
    isViewPending,
    isViewError,
    viewError,
    stopViewReport,
    downloadReport,
    isDownloadPending,
    isDownloadError,
    downloadError,
    stopDownloadReport,
  } = module

  const reportOptions = useMemo(
    () =>
      sortSelectOptionsByLabel(
        visibleDepartmentReportItems.map((item) => ({
          value: item.key,
          label: item.label,
        })),
      ),
    [visibleDepartmentReportItems],
  )

  useEffect(() => {
    if (!canSelectA010County) return
    const current = getValues("reportKey")?.trim().toUpperCase() ?? ""
    const a010 = visibleDepartmentReportItems.find((item) => item.key.trim().toUpperCase() === "A010")
    if (!a010) return
    if (current !== "A010") {
      setValue("reportKey", a010.key, { shouldDirty: false, shouldValidate: false })
      setValue("fileName", a010.label, { shouldDirty: false, shouldValidate: false })
      if (canSelectAllDepartments) {
        setValue("departmentId", ALL_DEPARTMENTS_VALUE, { shouldDirty: false, shouldValidate: false })
      }
      setValue("nameSpace", user?.namespace?.trim() || ALL_COUNTIES_VALUE, {
        shouldDirty: false,
        shouldValidate: false,
      })
    }
    // A010 is quarter-based — never leave Accounting PKI on Month.
    if (getValues("selectMonthBy") !== "qtr") {
      setValue("selectMonthBy", "qtr", { shouldDirty: false, shouldValidate: false })
    }
  }, [
    canSelectA010County,
    canSelectAllDepartments,
    getValues,
    setValue,
    user?.namespace,
    visibleDepartmentReportItems,
  ])

  useEffect(() => {
    if (!isQuarterRangeReport(reportKey)) return
    if (getValues("selectMonthBy") === "qtr") return
    setValue("selectMonthBy", "qtr", { shouldDirty: false, shouldValidate: true })
  }, [getValues, reportKey, setValue])

  const shouldFilterProgramsByUser = useMemo(() => {
    return (
      isTrue(criteria?.filterProgramsByUser) ||
      (showProgramSelect && employeeIds.length > 0)
    )
  }, [criteria, showProgramSelect, employeeIds])

  const shouldFetchAllPrograms =
    hasSelectedReportType && showProgramSelect && !shouldFilterProgramsByUser
  const shouldFetchUserPrograms =
    hasSelectedReportType &&
    showProgramSelect &&
    shouldFilterProgramsByUser &&
    !!departmentId &&
    employeeIds.length > 0 &&
    !!actualDateFrom &&
    !!actualDateTo
  const shouldFetchRmtsPayPeriods =
    hasSelectedReportType && selectMonthBy === "scheduled" && !!fiscalYearId && !!departmentId

  const { data: fiscalYearsData } = useListFiscalYears({
    enabled: shouldLoadFiscalYears,
    scopeKey: reportKey,
  })
  const { data: allProgramsData } = useGetListAllPrograms(shouldFetchAllPrograms, reportKey)
  const { data: costPoolsByDepartmentData, isFetching: isCostPoolsByDeptFetching } =
    useGetCostPoolsByDepartment(departmentId, shouldFetchCostPoolsByDepartment, reportKey)

  const { data: userSpecificPrograms } = useGetTimeStudyProgramsForUsers(
    employeeIds,
    actualDateFrom,
    actualDateTo,
    shouldFetchUserPrograms,
    reportKey,
  )

  const { data: rmtsPayPeriodsData } = useGetRmtsPayPeriods(
    fiscalYearId,
    departmentId,
    shouldFetchRmtsPayPeriods,
    reportKey,
  )

  const shouldFetchCheckDates = reportKey === "DSSRPT5" && !!departmentId && !!actualDateFrom && !!actualDateTo
  const { data: checkDatesData, isFetching: isCheckDatesFetching } = useGetCheckDatesFromPayroll(
    departmentId,
    actualDateFrom,
    actualDateTo,
    shouldFetchCheckDates,
    reportKey,
  )

  const checkDateOptions = useMemo(() => {
    return checkDatesData ? sortSelectOptionsByLabel(checkDatesData) : []
  }, [checkDatesData])

  const timeStudyPeriodOptions = useMemo(() => {
    return sortSelectOptionsByLabel(rmtsPayPeriodsData ?? [])
  }, [rmtsPayPeriodsData])

  const fiscalYearOptions = useMemo(
    () =>
      fiscalYearsData
        ? sortFiscalYearSelectOptionsByLabel(
            fiscalYearsData.map((fy) => ({ value: fy.id, label: fy.id })),
          )
        : [],
    [fiscalYearsData],
  )

  const fiscalYearDateBounds = useMemo(() => {
    // Constrain pickers by FY when Fiscal Year is shown with Dates, Week, or Month mode.
    if (
      (selectMonthBy !== "dates" &&
        selectMonthBy !== "week" &&
        selectMonthBy !== "month") ||
      !showTopLevelFiscalYear
    ) {
      return null
    }
    return resolveFiscalYearDateBounds(fiscalYearId, fiscalYearsData)
  }, [selectMonthBy, showTopLevelFiscalYear, fiscalYearId, fiscalYearsData])

  const fiscalYearMonthBounds = useMemo(() => {
    if (!fiscalYearDateBounds) return null
    return {
      minMonth: fiscalYearDateBounds.minDate.slice(0, 7),
      maxMonth: fiscalYearDateBounds.maxDate.slice(0, 7),
    }
  }, [fiscalYearDateBounds])

  /** Week 1 dates must stay inside the selected Month (and FY when shown). */
  const weekDateBounds = useMemo(() => {
    if (selectMonthBy !== "week") return null
    const monthBounds = resolveMonthDateBounds(monthVal?.trim() ?? "")
    return intersectDateBounds(monthBounds, fiscalYearDateBounds)
  }, [selectMonthBy, monthVal, fiscalYearDateBounds])

  const clampDatesToFiscalYearBounds = useCallback(
    (nextFiscalYearId: string) => {
      if (
        (selectMonthBy !== "dates" &&
          selectMonthBy !== "week" &&
          selectMonthBy !== "month") ||
        !showTopLevelFiscalYear
      ) {
        return
      }
      const bounds = resolveFiscalYearDateBounds(nextFiscalYearId, fiscalYearsData)
      if (!bounds) return

      if (selectMonthBy === "month" || selectMonthBy === "week") {
        const currentMonth = getValues("month")?.trim() ?? ""
        const minMonth = bounds.minDate.slice(0, 7)
        const maxMonth = bounds.maxDate.slice(0, 7)
        const preferredMonth = getCurrentReportMonthValue()
        let nextMonth = currentMonth
        if (!nextMonth) {
          nextMonth =
            preferredMonth >= minMonth && preferredMonth <= maxMonth
              ? preferredMonth
              : preferredMonth < minMonth
                ? minMonth
                : maxMonth
        } else if (currentMonth < minMonth) {
          nextMonth = minMonth
        } else if (currentMonth > maxMonth) {
          nextMonth = maxMonth
        }
        if (nextMonth !== currentMonth) {
          setValue("month", nextMonth, { shouldValidate: true })
        }
        if (selectMonthBy === "week") {
          const monthForWeek = nextMonth || currentMonth
          const weekBounds = intersectDateBounds(
            resolveMonthDateBounds(monthForWeek),
            bounds,
          )
          if (weekBounds) {
            const currentFrom = getValues("dateFrom")?.trim() ?? ""
            const currentTo = getValues("dateTo")?.trim() ?? ""
            if (!currentFrom || currentFrom < weekBounds.minDate || currentFrom > weekBounds.maxDate) {
              setValue("dateFrom", defaultWeekStartInMonth(monthForWeek), {
                shouldValidate: true,
              })
            }
            if (currentTo && (currentTo < weekBounds.minDate || currentTo > weekBounds.maxDate)) {
              setValue("dateTo", "", { shouldValidate: true })
            }
          }
        }
      }

      if (selectMonthBy === "dates" || selectMonthBy === "week") {
        if (selectMonthBy === "week") {
          // Week dates are handled above via month ∩ FY bounds.
          return
        }
        const currentFrom = getValues("dateFrom")?.trim() ?? ""
        const currentTo = getValues("dateTo")?.trim() ?? ""
        if (currentFrom) {
          const nextFrom = clampIsoDateToRange(currentFrom, bounds.minDate, bounds.maxDate)
          if (nextFrom !== currentFrom) {
            setValue("dateFrom", nextFrom, { shouldValidate: true })
          }
        }
        if (currentTo) {
          const fromAfterClamp = clampIsoDateToRange(
            getValues("dateFrom")?.trim() || currentFrom,
            bounds.minDate,
            bounds.maxDate,
          )
          let nextTo = clampIsoDateToRange(currentTo, bounds.minDate, bounds.maxDate)
          if (fromAfterClamp && nextTo < fromAfterClamp) nextTo = fromAfterClamp
          if (nextTo !== currentTo) {
            setValue("dateTo", nextTo, { shouldValidate: true })
          }
        }
      }
    },
    [fiscalYearsData, getValues, selectMonthBy, setValue, showTopLevelFiscalYear],
  )

  // When Settings FY list loads, fill FY only if missing or not in the API list.
  // Do not overwrite a valid retained / user-selected FY (preserves saved form choices).
  const fyApiSyncedKeyRef = useRef("")
  useEffect(() => {
    if (!hasSelectedReportType || !fiscalYearsData?.length) return
    const syncKey = `${reportKey}|${fiscalYearsData.map((fy) => fy.id).join(",")}`
    if (fyApiSyncedKeyRef.current === syncKey) return
    fyApiSyncedKeyRef.current = syncKey

    const current = getValues("fiscalYearId")?.trim() ?? ""
    const ids = new Set(fiscalYearsData.map((fy) => fy.id))
    if (current && ids.has(current)) return

    const next = resolveDefaultFiscalYearId(fiscalYearsData)
    if (!next || next === current) return
    setValue("fiscalYearId", next, { shouldValidate: true })
    setValue("year", next, { shouldValidate: false })
    clampDatesToFiscalYearBounds(next)
  }, [
    hasSelectedReportType,
    reportKey,
    fiscalYearsData,
    getValues,
    setValue,
    clampDatesToFiscalYearBounds,
  ])

  // Keep any retained/out-of-range dates inside the selected FY (e.g. May when FY starts in July).
  useEffect(() => {
    if (!fiscalYearDateBounds || !fiscalYearId) return
    clampDatesToFiscalYearBounds(fiscalYearId)
  }, [
    clampDatesToFiscalYearBounds,
    fiscalYearDateBounds,
    fiscalYearId,
  ])

  const quarterOptions = useMemo(
    () => REPORT_QUARTERS.map((q) => ({ value: q, label: q })),
    [],
  )

  const departmentOptions = useMemo(() => {
    const options =
      reportKey === "P110-SS"
        ? rawDepartmentOptions.filter((opt) => opt.label === "Social Services")
        : rawDepartmentOptions
    // Always prepend All Departments when allowed — including 1-department counties.
    if (canSelectAllDepartments && options.length >= 1) {
      return [{ value: ALL_DEPARTMENTS_VALUE, label: "All Departments" }, ...options]
    }
    return options
  }, [rawDepartmentOptions, reportKey, canSelectAllDepartments])

  const employeeOptions = useMemo(() => {
    if (shouldFetchCostPoolUsers && costPoolUsersData && !isCostPoolUsersFetching) {
      return sortSelectOptionsByLabel(costPoolUsersData)
    }
    if (shouldLoadDepartmentUsers && departmentUsersData?.data) {
      return sortSelectOptionsByLabel(departmentUsersData.data)
    }
    if (shouldFetchMaaEmployees && maaEmployeesData && !isMaaEmployeesFetching) {
      return sortSelectOptionsByLabel(maaEmployeesData)
    }
    return []
  }, [
    shouldFetchCostPoolUsers,
    costPoolUsersData,
    isCostPoolUsersFetching,
    shouldLoadDepartmentUsers,
    departmentUsersData,
    isDeptUsersFetching,
    shouldFetchMaaEmployees,
    maaEmployeesData,
    isMaaEmployeesFetching,
  ])

  const departmentEmployeePagination = useMemo((): ReportEmployeeListPagination | undefined => {
    if (!shouldLoadDepartmentUsers || !departmentUsersData?.meta) return undefined
    const meta = departmentUsersData.meta
    return {
      page: meta.currentPage,
      pageSize: meta.itemsPerPage,
      totalItems: meta.totalItems,
      totalPages: meta.totalPages,
      onPageChange: setEmployeeListPage,
    }
  }, [shouldLoadDepartmentUsers, departmentUsersData])

  // Only the department users API filters by search; cost-pool and MAA employee lists are filtered in the picker.
  const employeeSearchValue = shouldLoadDepartmentUsers ? employeeSearchInput : undefined
  const onEmployeeSearchChange = shouldLoadDepartmentUsers ? handleEmployeeSearchChange : undefined

  const isEmployeeLoading =
    (shouldFetchCostPoolUsers && isCostPoolUsersFetching) ||
    (shouldFetchDepartmentUsers && isDeptUsersFetching) ||
    (shouldFetchMaaEmployees && isMaaEmployeesFetching)

  const activityOptions = useMemo(() => {
    if (activitiesByDepartmentData) {
      return sortSelectOptionsByLabel(activitiesByDepartmentData)
    }
    return []
  }, [activitiesByDepartmentData])

  const costPoolOptions = useMemo(() => {
    if (!departmentId) return []
    return costPoolsByDepartmentData
      ? sortSelectOptionsByLabel(costPoolsByDepartmentData)
      : []
  }, [costPoolsByDepartmentData, departmentId])

  const programOptions = useMemo(() => {
    if (shouldFilterProgramsByUser) {
      return sortSelectOptionsByLabel(userSpecificPrograms ?? [])
    }
    return sortSelectOptionsByLabel(allProgramsData ?? [])
  }, [allProgramsData, shouldFilterProgramsByUser, userSpecificPrograms])


  const downloadTypeOptions = useMemo(() => {
    if (reportKey.trim().toUpperCase() === "QTR-MONTH-BREAKOUT") {
      return [{ value: "Excel" as const, label: "Excel" }]
    }
    return REPORT_DOWNLOAD_TYPES.map((t) => ({ value: t, label: t }))
  }, [reportKey])

  const isViewButtonPending =
    isViewPending || (reportKey.trim().toUpperCase() === "QTR-MONTH-BREAKOUT" && isDownloadPending)

  // Rainbow QTR breakout is Excel-only.
  useEffect(() => {
    if (reportKey.trim().toUpperCase() !== "QTR-MONTH-BREAKOUT") return
    if (getValues("downloadType") === "Excel") return
    setValue("downloadType", "Excel", { shouldDirty: false, shouldValidate: false })
  }, [getValues, reportKey, setValue])

  const persistIfRequested = (values: ReportFormValues) => {
    if (values.retainParameters) {
      writeStoredReportFormParams(values)
      return
    }
    clearStoredReportFormParams()
  }

  const queryClient = useQueryClient()

  const fetchCountyClientOnDemand = async () => {
    let currentCountyClient = countyClient
    if (!currentCountyClient) {
      currentCountyClient = await queryClient.fetchQuery({
        queryKey: [...settingsCountyClientQueryKey, user?.countyName ?? "", user?.namespace ?? ""],
        queryFn: () => fetchClientForCurrentCounty(user?.countyName, user?.namespace),
        staleTime: 60_000,
      }).catch(() => undefined)
    }
    return {
      resolvedCountyName: formatCountyDisplayName(currentCountyClient?.name || user?.countyName),
      resolvedLogoSrc: resolveCountyClientLogoSrc(currentCountyClient),
    }
  }

  const ensureDepartmentSelected = (values: ReportFormValues): boolean => {
    const department = values.departmentId?.trim() ?? ""
    if (department && (department !== ALL_DEPARTMENTS_VALUE || supportsAllDepartments(values.reportKey))) {
      return true
    }
    setError("departmentId", { type: "manual", message: SELECT_ONE_DEPARTMENT_MESSAGE })
    toast.error(SELECT_ONE_DEPARTMENT_MESSAGE)
    return false
  }

  const onViewReport = handleSubmit(async (values) => {
    if (!ensureDepartmentSelected(values)) return
    if (employeeSelectionRequired && !values.employeeIds?.trim()) {
      setError("employeeIds", {
        type: "manual",
        message: "Select at least one employee",
      })
      toast.error("Select at least one employee")
      return
    }

    // Excel-only report: View fetches the workbook and renders its sheets in-page (no PDF renderer).
    if (values.reportKey.trim().toUpperCase() === "QTR-MONTH-BREAKOUT") {
      const { resolvedCountyName, resolvedLogoSrc } = await fetchCountyClientOnDemand()
      const parsedName = reportDownloadFileNameSchema.safeParse(
        values.fileName?.trim() || values.reportKey || "QTR-MONTH-BREAKOUT",
      )
      const fileName = parsedName.success
        ? parsedName.data
        : values.fileName?.trim() || "QTR-MONTH-BREAKOUT"
      const payload: ReportRunPayload = {
        ...mapReportFormToRunPayload({
          ...values,
          downloadType: "Excel",
          fileName,
        }),
        ...(resolvedCountyName ? { countyName: resolvedCountyName } : {}),
        ...(resolvedLogoSrc ? { countyLogoDataUrl: resolvedLogoSrc } : {}),
      }
      downloadReport(payload, {
        onSuccess: async (blobLike) => {
          const blob = asBlobResponse(blobLike)
          if (!blob) {
            toast.error("Report response is not a file. Please check selected report parameters.")
            return
          }
          try {
            const sheets = await parseExcelWorkbookPreview(blob)
            setPreviewEmployeeListPageLabel("")
            setReportPreviewUrl((previousUrl) => {
              if (previousUrl) URL.revokeObjectURL(previousUrl)
              return ""
            })
            setExcelPreviewSheets(sheets)
            toast.success("Report loaded")
            persistIfRequested({ ...values, downloadType: "Excel", fileName })
          } catch {
            toast.error("Could not read the Excel report for preview")
          }
        },
        onError: (err) => {
          toast.error(err instanceof Error ? err.message : "Could not load the report")
        },
      })
      return
    }

    const { resolvedCountyName, resolvedLogoSrc } = await fetchCountyClientOnDemand()
    const payload: ReportRunPayload = {
      ...mapReportFormToRunPayload(values),
      ...(resolvedCountyName ? { countyName: resolvedCountyName } : {}),
      ...(resolvedLogoSrc ? { countyLogoDataUrl: resolvedLogoSrc } : {}),
      ...(departmentEmployeePagination
        ? {
            employeeListPage: employeeListPage,
            employeeListTotalPages: departmentEmployeePagination.totalPages,
          }
        : {}),
    }
    viewReport(payload, {
      onSuccess: (blobLike) => {
        const blob = asBlobResponse(blobLike)
        if (!blob) {
          toast.error("Report response is not a file. Please check selected report parameters.")
          return
        }
        const pageLabel = departmentEmployeePagination
          ? `Employee list page ${employeeListPage} of ${departmentEmployeePagination.totalPages}`
          : ""
        updateReportPreview(blob, pageLabel)
        toast.success("Report loaded")
        persistIfRequested(values)
      },
      onError: (err) => {
        toast.error(err instanceof Error ? err.message : "Could not load the report")
      },
    })
  })

  const onDownloadReport = handleSubmit(async (values) => {
    if (!ensureDepartmentSelected(values)) return
    if (employeeSelectionRequired && !values.employeeIds?.trim()) {
      setError("employeeIds", {
        type: "manual",
        message: "Select at least one employee",
      })
      toast.error("Select at least one employee")
      return
    }

    const parsedName = reportDownloadFileNameSchema.safeParse(values.fileName)
    if (!parsedName.success) {
      const msg = parsedName.error.issues[0]?.message ?? "Enter a file name"
      setError("fileName", { type: "manual", message: msg })
      return
    }

    const { resolvedCountyName, resolvedLogoSrc } = await fetchCountyClientOnDemand()
    const payload: ReportRunPayload = {
      ...mapReportFormToRunPayload({
        ...values,
        fileName: parsedName.data,
      }),
      ...(resolvedCountyName ? { countyName: resolvedCountyName } : {}),
      ...(resolvedLogoSrc ? { countyLogoDataUrl: resolvedLogoSrc } : {}),
      ...(departmentEmployeePagination
        ? {
            employeeListPage: employeeListPage,
            employeeListTotalPages: departmentEmployeePagination.totalPages,
          }
        : {}),
    }

    downloadReport(payload, {
      onSuccess: (blobLike) => {
        const blob = asBlobResponse(blobLike)
        if (!blob) {
          toast.error("Download response is not a file. Please check selected report parameters.")
          return
        }
        // Download only — do not open iframe preview (Chrome PDF viewer saves a leftover TEMP file).
        saveBlobAsFile(blob, parsedName.data, values.downloadType)
        toast.success("Download started")
        persistIfRequested(values)
      },
      onError: (err) => {
        toast.error(err instanceof Error ? err.message : "Download failed")
      },
    })
  })

  const onStop = () => {
    stopViewReport()
    stopDownloadReport()
    setExcelPreviewSheets(null)
    setPreviewEmployeeListPageLabel("")
    setReportPreviewUrl((previousUrl) => {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl)
      }
      return ""
    })
  }



  type ReportFiltersBodyProps = {
    control: any
    currentReportItem: any
    fiscalYearOptions: any[]
    quarterOptions: any[]
    labelClassName: string
    yearQuarterSelectTrigger: string
    dateInputInRowClassName: string
    setValue: any
    getValues: any
    clearPeriodDependentPicks: () => void
    clampDatesToFiscalYearBounds: (nextFiscalYearId: string) => void
    fiscalYearId: string
    fiscalYearDateBounds: { minDate: string; maxDate: string } | null
    fiscalYearMonthBounds: { minMonth: string; maxMonth: string } | null
    weekDateBounds: { minDate: string; maxDate: string } | null
    quarter: string
    selectMonthBy: string
    formState: any
    timeStudyPeriodOptions: any[]
    departmentId?: string
    showTopLevelFiscalYear: boolean
    topLevelFiscalYearLabel: string
  }

  const ReportFiltersBody = ({
    control,
    currentReportItem,
    fiscalYearOptions,
    quarterOptions,
    labelClassName,
    yearQuarterSelectTrigger,
    dateInputInRowClassName,
    setValue,
    getValues,
    clearPeriodDependentPicks,
    clampDatesToFiscalYearBounds,
    fiscalYearId,
    fiscalYearDateBounds,
    fiscalYearMonthBounds,
    weekDateBounds,
    quarter,
    selectMonthBy,
    formState,
    timeStudyPeriodOptions,
    departmentId,
    showTopLevelFiscalYear,
    topLevelFiscalYearLabel,
  }: ReportFiltersBodyProps) => {
    const isQuarterRange = isQuarterRangeReport(currentReportItem?.key)
    return (
      <>
        <div className="flex w-full shrink-0 flex-col gap-1.5 sm:w-auto sm:flex-row sm:items-end sm:gap-4">
          <span className={cn(labelClassName, "whitespace-nowrap mb-0 sm:mb-2")}>Select Month By</span>
          <Controller
            name="selectMonthBy"
            control={control}
            render={({ field }) => (
              <RadioGroup
                className="flex min-h-[45px] flex-wrap items-center gap-x-4 gap-y-2"
                value={field.value}
                onValueChange={(v) => {
                  field.onChange(v as "qtr" | "dates" | "month" | "year" | "scheduled" | "week")
                  clearPeriodDependentPicks()
                  if (v === "week") {
                    const month =
                      getValues("month")?.trim() || getCurrentReportMonthValue()
                    if (!getValues("month")?.trim()) {
                      setValue("month", month, { shouldValidate: false })
                    }
                    setValue("dateFrom", defaultWeekStartInMonth(month), {
                      shouldValidate: false,
                    })
                    setValue("dateTo", "", { shouldValidate: false })
                  }
                  if (v === "dates") {
                    if (fiscalYearDateBounds) {
                      const { from, to } = defaultDatesWithinFiscalYear(fiscalYearDateBounds)
                      if (currentReportItem?.key === "DSSRPT1") {
                        setValue("dateFrom", from, { shouldValidate: true })
                        setValue(
                          "dateTo",
                          clampIsoDateToRange(
                            addDays(from, 27),
                            fiscalYearDateBounds.minDate,
                            fiscalYearDateBounds.maxDate,
                          ),
                          { shouldValidate: true },
                        )
                      } else {
                        setValue("dateFrom", from, { shouldValidate: true })
                        setValue("dateTo", to, { shouldValidate: true })
                      }
                    } else {
                      const now = new Date()
                      const y = now.getFullYear()
                      const m = now.getMonth()
                      const fromStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
                      const qtrEndMonth = Math.floor(m / 3) * 3 + 2
                      const qtrEndDate = new Date(y, qtrEndMonth + 1, 0)
                      const toStr = `${y}-${String(qtrEndMonth + 1).padStart(2, "0")}-${String(qtrEndDate.getDate()).padStart(2, "0")}`

                      if (currentReportItem?.key === "DSSRPT1") {
                        setValue("dateFrom", fromStr, { shouldValidate: true })
                        setValue("dateTo", addDays(fromStr, 27), { shouldValidate: true })
                      } else {
                        setValue("dateFrom", fromStr, { shouldValidate: true })
                        setValue("dateTo", toStr, { shouldValidate: true })
                      }
                    }
                  }
                }}
              >
                {(() => {
                  const criteria = currentReportItem?.criteria
                  const monthByFlags = resolveReportMonthByFlags(criteria)

                  return (
                    <>
                      {monthByFlags.showMonth && (
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="month" id="reports-month-only" />
                          <Label htmlFor="reports-month-only" className="text-[14px] font-normal">
                            Month
                          </Label>
                        </div>
                      )}
                      {monthByFlags.showWeek && (
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="week" id="reports-month-week" />
                          <Label htmlFor="reports-month-week" className="text-[14px] font-normal">
                            Week
                          </Label>
                        </div>
                      )}
                      {monthByFlags.showQtr && (
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="qtr" id="reports-month-qtr" />
                          <Label htmlFor="reports-month-qtr" className="text-[14px] font-normal">
                            Qtr
                          </Label>
                        </div>
                      )}
                      {monthByFlags.showYear && (
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="year" id="reports-year-only" />
                          <Label htmlFor="reports-year-only" className="text-[14px] font-normal">
                            Year
                          </Label>
                        </div>
                      )}
                      {monthByFlags.showDates && (
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="dates" id="reports-month-dates" />
                          <Label htmlFor="reports-month-dates" className="text-[14px] font-normal">
                            Dates
                          </Label>
                        </div>
                      )}
                      {monthByFlags.showScheduled && (
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="scheduled" id="reports-scheduled-time" />
                          <Label htmlFor="reports-scheduled-time" className="text-[14px] font-normal">
                            Scheduled Time
                          </Label>
                        </div>
                      )}
                    </>
                  )
                })()}
              </RadioGroup>
            )}
          />
        </div>

        {selectMonthBy === "qtr" ? (
          <>
            {!showTopLevelFiscalYear && (
              <div className="w-full min-w-0 sm:w-[152px] shrink-0">
                <label className={labelClassName} htmlFor="reports-fiscal-year">
                  {topLevelFiscalYearLabel}
                </label>
                <Controller
                  name="fiscalYearId"
                  control={control}
                  render={({ field }) => (
                    <SingleSelectDropdown
                      value={field.value ?? ""}
                      onChange={(val) => {
                        field.onChange(val)
                        clearPeriodDependentPicks()
                        clampDatesToFiscalYearBounds(val)
                      }}
                      onBlur={field.onBlur}
                      options={fiscalYearOptions}
                      placeholder="Select year"
                      className={yearQuarterSelectTrigger}
                      contentClassName="max-h-[220px]"
                      itemButtonClassName="rounded-[6px] px-3 py-2"
                      itemLabelClassName="!text-[14px] !font-normal"
                    />
                  )}
                />
                {formState.errors.fiscalYearId?.message ? (
                  <p className="mt-1 text-[13px] text-red-500" role="alert">
                    {formState.errors.fiscalYearId.message}
                  </p>
                ) : null}
              </div>
            )}

            <div className="w-full min-w-0 sm:w-[160px] shrink-0">
              <label className={labelClassName} htmlFor="reports-quarter">
                {isQuarterRange ? "Beginning Quarter" : "Qtr"}
              </label>
              <Controller
                name="quarter"
                control={control}
                render={({ field }) => (
                  <SingleSelectDropdown
                    value={field.value ?? ""}
                    onChange={(val) => {
                      field.onChange(val)
                      clearPeriodDependentPicks()
                    }}
                    onBlur={field.onBlur}
                    options={quarterOptions}
                    placeholder={isQuarterRange ? "Beginning Quarter" : "Qtr"}
                    className={yearQuarterSelectTrigger}
                    contentClassName="max-h-[220px]"
                    itemButtonClassName="rounded-[6px] px-3 py-2"
                    itemLabelClassName="!text-[14px] !font-normal"
                  />
                )}
              />
              {formState.errors.quarter?.message ? (
                <p className="mt-1 text-[13px] text-red-500" role="alert">
                  {formState.errors.quarter.message}
                </p>
              ) : null}
            </div>

            {isQuarterRange && (
              <div className="w-full min-w-0 sm:w-[160px] shrink-0">
                <label className={labelClassName} htmlFor="reports-end-quarter">
                  Ending Quarter
                </label>
                <Controller
                  name="endQuarter"
                  control={control}
                  render={({ field }) => (
                    <SingleSelectDropdown
                      value={field.value ?? ""}
                      onChange={(val) => {
                        field.onChange(val)
                        clearPeriodDependentPicks()
                      }}
                      onBlur={field.onBlur}
                      options={quarterOptions}
                      placeholder="Ending Quarter"
                      className={yearQuarterSelectTrigger}
                      contentClassName="max-h-[220px]"
                      itemButtonClassName="rounded-[6px] px-3 py-2"
                      itemLabelClassName="!text-[14px] !font-normal"
                    />
                  )}
                />
                {formState.errors.endQuarter?.message ? (
                  <p className="mt-1 text-[13px] text-red-500" role="alert">
                    {formState.errors.endQuarter.message}
                  </p>
                ) : null}
              </div>
            )}

            {!isQuarterRange && (currentReportItem?.criteria?.showWeekSelect) && (
              <div className="w-full min-w-0 sm:w-[240px] shrink-0">
                <label className={labelClassName} htmlFor="reports-week-picker">
                  Week Picker
                </label>
                <Controller
                  name="weekId"
                  control={control}
                  render={({ field }) => (
                    <ReportWeekCalendarPicker
                      value={field.value}
                      onChange={(val) => {
                        field.onChange(val)
                        clearPeriodDependentPicks()
                        if (val) {
                          const [start, end] = val.split("|")
                          setValue("dateFrom", start)
                          setValue("dateTo", end)
                        }
                      }}
                      fiscalYear={fiscalYearId}
                      quarter={quarter}
                    />
                  )}
                />
              </div>
            )}
          </>
        ) : selectMonthBy === "year" ? (
          <div className="w-full min-w-0 sm:w-[180px] shrink-0">
            <label className={labelClassName} htmlFor="reports-year-input">
              Year
            </label>
            <Controller
              name="year"
              control={control}
              render={({ field }) => (
                <SingleSelectDropdown
                  value={field.value ?? ""}
                  onChange={(val) => {
                    field.onChange(val)
                    clearPeriodDependentPicks()
                  }}
                  onBlur={field.onBlur}
                  options={fiscalYearOptions}
                  placeholder="Select Year"
                  className={yearQuarterSelectTrigger}
                  contentClassName="max-h-[220px]"
                  itemButtonClassName="rounded-[6px] px-3 py-2"
                  itemLabelClassName="!text-[14px] !font-normal"
                />
              )}
            />
            {formState.errors.year?.message ? (
              <p className="mt-1 text-[13px] text-red-500" role="alert">
                {formState.errors.year.message}
              </p>
            ) : null}
          </div>
        ) : selectMonthBy === "month" || selectMonthBy === "week" ? (
          <>
            <div className="w-full min-w-0 sm:w-[180px] shrink-0">
              <label className={labelClassName} htmlFor="reports-month-input">
                Month
              </label>
              <Controller
                name="month"
                control={control}
                render={({ field }) => (
                  <ReportMonthPicker
                    id="reports-month-input"
                    value={field.value ?? ""}
                    onChange={(val) => {
                      field.onChange(val)
                      clearPeriodDependentPicks()
                      if (selectMonthBy === "week") {
                        const month = val?.trim() || getCurrentReportMonthValue()
                        setValue("dateFrom", defaultWeekStartInMonth(month), {
                          shouldValidate: false,
                        })
                        setValue("dateTo", "", { shouldValidate: false })
                      }
                    }}
                    onBlur={field.onBlur}
                    minMonth={fiscalYearMonthBounds?.minMonth}
                    maxMonth={fiscalYearMonthBounds?.maxMonth}
                  />
                )}
              />
              {formState.errors.month?.message ? (
                <p className="mt-1 text-[13px] text-red-500" role="alert">
                  {formState.errors.month.message}
                </p>
              ) : null}
            </div>
            {selectMonthBy === "week" ? (
              <>
                <div className="w-full min-w-0 sm:w-[168px] shrink-0">
                  <label className={labelClassName} htmlFor="reports-mcah-week1-start">
                    Week 1 Start Date
                  </label>
                  <Controller
                    name="dateFrom"
                    control={control}
                    render={({ field }) => (
                      <ReportDatePicker
                        id="reports-mcah-week1-start"
                        className={dateInputInRowClassName}
                        value={field.value ?? ""}
                        onChange={(val) => {
                          field.onChange(val)
                          clearPeriodDependentPicks()
                        }}
                        onBlur={field.onBlur}
                        placeholder="Week 1 start"
                        minDate={weekDateBounds?.minDate}
                        maxDate={weekDateBounds?.maxDate}
                      />
                    )}
                  />
                  {formState.errors.dateFrom?.message ? (
                    <p className="mt-1 text-[13px] text-red-500" role="alert">
                      {formState.errors.dateFrom.message}
                    </p>
                  ) : null}
                </div>
                <div className="w-full min-w-0 sm:w-[168px] shrink-0">
                  <label className={labelClassName} htmlFor="reports-mcah-week1-end">
                    Week 1 End Date
                  </label>
                  <Controller
                    name="dateTo"
                    control={control}
                    render={({ field }) => (
                      <ReportDatePicker
                        id="reports-mcah-week1-end"
                        className={dateInputInRowClassName}
                        value={field.value ?? ""}
                        onChange={(val) => {
                          field.onChange(val)
                          clearPeriodDependentPicks()
                        }}
                        onBlur={field.onBlur}
                        placeholder="Week 1 end"
                        minDate={weekDateBounds?.minDate}
                        maxDate={weekDateBounds?.maxDate}
                      />
                    )}
                  />
                  {formState.errors.dateTo?.message ? (
                    <p className="mt-1 text-[13px] text-red-500" role="alert">
                      {formState.errors.dateTo.message}
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}
          </>
        ) : selectMonthBy === "scheduled" ? (
          <>
            {!showTopLevelFiscalYear && isTrue(currentReportItem?.criteria?.showScheduleTime) && (
              <div className="w-full min-w-0 sm:w-[180px] shrink-0">
                <label className={labelClassName} htmlFor="reports-scheduled-fiscal-year">
                  Fiscal Year
                </label>
                <Controller
                  name="fiscalYearId"
                  control={control}
                  render={({ field }) => (
                    <SingleSelectDropdown
                      value={field.value ?? ""}
                      onChange={(val) => {
                        field.onChange(val)
                        clearPeriodDependentPicks()
                        clampDatesToFiscalYearBounds(val)
                      }}
                      onBlur={field.onBlur}
                      options={fiscalYearOptions}
                      placeholder="Select Fiscal Year"
                      className={yearQuarterSelectTrigger}
                      contentClassName="max-h-[220px]"
                      itemButtonClassName="rounded-[6px] px-3 py-2"
                      itemLabelClassName="!text-[14px] !font-normal"
                    />
                  )}
                />
              </div>
            )}
            <div className="w-full min-w-0 sm:w-[350px] shrink-0">
              <label className={labelClassName} htmlFor="reports-time-study-period">
                Time Study Period
              </label>
              <Controller
                name="timeStudyPeriodId"
                control={control}
                render={({ field }) => (
                  <SingleSelectDropdown
                    value={field.value ?? ""}
                    onChange={(val) => {
                      field.onChange(val)
                      clearPeriodDependentPicks()
                      const selectedPeriod = timeStudyPeriodOptions.find((opt) => opt.value === val)
                      const nextFrom = normalizeToDateInputValue(selectedPeriod?.startDate)
                      const nextTo = normalizeToDateInputValue(selectedPeriod?.endDate)
                      if (nextFrom) {
                        setValue("dateFrom", nextFrom, { shouldValidate: true })
                      }
                      if (nextTo) {
                        setValue("dateTo", nextTo, { shouldValidate: true })
                      }
                    }}
                    onBlur={field.onBlur}
                    options={timeStudyPeriodOptions}
                    placeholder={departmentId && fiscalYearId ? "Select Time Study Period" : "Select fiscal year and department"}
                    className={yearQuarterSelectTrigger}
                    contentClassName="max-h-[220px]"
                    itemButtonClassName="rounded-[6px] px-3 py-2"
                    itemLabelClassName="!text-[14px] !font-normal"
                  />
                )}
              />
            </div>
            <div className="w-full min-w-0 sm:w-[168px] shrink-0">
              <label className={labelClassName} htmlFor="reports-date-from">
                Start Date
              </label>
              <Controller
                name="dateFrom"
                control={control}
                render={({ field }) => (
                  <ReportDatePicker
                    id="reports-date-from"
                    className={dateInputInRowClassName}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    minDate={fiscalYearDateBounds?.minDate}
                    maxDate={fiscalYearDateBounds?.maxDate}
                  />
                )}
              />
            </div>
            <div className="w-full min-w-0 sm:w-[168px] shrink-0">
              <label className={labelClassName} htmlFor="reports-date-to">
                End Date
              </label>
              <Controller
                name="dateTo"
                control={control}
                render={({ field }) => (
                  <ReportDatePicker
                    id="reports-date-to"
                    className={dateInputInRowClassName}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    minDate={fiscalYearDateBounds?.minDate}
                    maxDate={fiscalYearDateBounds?.maxDate}
                  />
                )}
              />
            </div>
          </>
        ) : (
          <>
            <div className="w-full min-w-0 sm:w-[168px] shrink-0">
              <label className={labelClassName} htmlFor="reports-date-from">
                Start Date
              </label>
              <Controller
                name="dateFrom"
                control={control}
                render={({ field }) => (
                  <ReportDatePicker
                    id="reports-date-from"
                    className={dateInputInRowClassName}
                    value={field.value ?? ""}
                    onChange={(val) => {
                      field.onChange(val)
                      if (currentReportItem?.key === "DSSRPT1" && val) {
                        let nextTo = addDays(val, 27)
                        if (fiscalYearDateBounds) {
                          nextTo = clampIsoDateToRange(
                            nextTo,
                            fiscalYearDateBounds.minDate,
                            fiscalYearDateBounds.maxDate,
                          )
                        }
                        setValue("dateTo", nextTo, { shouldValidate: true })
                      }
                    }}
                    onBlur={field.onBlur}
                    minDate={fiscalYearDateBounds?.minDate}
                    maxDate={fiscalYearDateBounds?.maxDate}
                  />
                )}
              />
              {formState.errors.dateFrom?.message ? (
                <p className="mt-1 text-[13px] text-red-500" role="alert">
                  {formState.errors.dateFrom.message}
                </p>
              ) : null}
            </div>
            <div className="w-full min-w-0 sm:w-[168px] shrink-0">
              <label className={labelClassName} htmlFor="reports-date-to">
                End Date
              </label>
              <Controller
                name="dateTo"
                control={control}
                render={({ field }) => (
                  <ReportDatePicker
                    id="reports-date-to"
                    className={dateInputInRowClassName}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    disabled={currentReportItem?.key === "DSSRPT1"}
                    minDate={fiscalYearDateBounds?.minDate}
                    maxDate={fiscalYearDateBounds?.maxDate}
                  />
                )}
              />
              {formState.errors.dateTo?.message ? (
                <p className="mt-1 text-[13px] text-red-500" role="alert">
                  {formState.errors.dateTo.message}
                </p>
              ) : null}
            </div>
          </>
        )}
      </>
    )
  }


  if (isDeptsLoading) {
    return (
      <div className="flex min-h-[400px] flex-1 items-center justify-center">
        <Spinner className="size-8 text-[#6C5DD3]" />
      </div>
    )
  }

  return (
    <div className="w-full max-w-none rounded-[10px] border border-[#E5E7EB] bg-white px-[19px] pb-8 pt-5 shadow-sm sm:px-8 sm:pb-10 sm:pt-6">
      <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
        {/* Row 1: Department + Reports + period selection */}
        <div className="flex min-w-0 flex-wrap items-end gap-3 pb-0.5 sm:gap-4">
          {showReportsDepartmentField && (
            <div className="w-full min-w-0 sm:w-auto sm:min-w-[220px] sm:max-w-[350px] shrink-0">
              <label className={labelClassName} htmlFor="reports-department">
                Department
              </label>
              <Controller
                name="departmentId"
                control={control}
                render={({ field }) => (
                  <SingleSelectDropdown
                    value={field.value ?? ""}
                    onChange={(val) => {
                      const current = field.value ?? ""
                      const currentReportKey = getValues("reportKey")
                      // Keep the selected report when toggling "All Departments". selectedDeptId is left as-is:
                      // changing it re-applies form `values` and would wipe the selected report.
                      const keepSelectedReport =
                        val === ALL_DEPARTMENTS_VALUE ||
                        current === ALL_DEPARTMENTS_VALUE ||
                        (!current && !!currentReportKey && !!deptIdForReportsQuery)
                      if (keepSelectedReport) {
                        field.onChange(val)
                        if (
                          val === ALL_DEPARTMENTS_VALUE &&
                          currentReportKey &&
                          !supportsAllDepartments(currentReportKey)
                        ) {
                          setError("departmentId", { type: "manual", message: SELECT_ONE_DEPARTMENT_MESSAGE })
                          toast.error(SELECT_ONE_DEPARTMENT_MESSAGE)
                        } else {
                          clearErrors("departmentId")
                        }
                        return
                      }
                      setSelectedDeptId(val)
                      if (current !== val) {
                        const defaults = createReportFormDefaultValues()
                        const nextFy = resolveDefaultFiscalYearId(fiscalYearsData)
                        form.reset({
                          ...defaults,
                          departmentId: val,
                          fiscalYearId: nextFy,
                          year: nextFy,
                        }, {
                          keepDirtyValues: false,
                        })
                      } else {
                        field.onChange(val)
                      }
                    }}
                    onBlur={field.onBlur}
                    options={departmentOptions}
                    placeholder="Select Department"
                    className={departmentSelectTrigger}
                    isLoading={isDeptsLoading}
                    disabled={departmentOptions.length <= 1}
                    contentClassName="max-h-[220px]"
                    itemButtonClassName="rounded-[6px] px-3 py-2"
                    itemLabelClassName="!text-[14px] !font-normal"
                  />
                )}
              />
              {formState.errors.departmentId?.message ? (
                <p className="mt-1 text-[13px] text-red-500" role="alert">
                  {formState.errors.departmentId.message}
                </p>
              ) : null}
            </div>
          )}

          <div className="w-full min-w-0 sm:w-[260px] md:w-[280px] lg:w-[320px] shrink-0">
            <label className={labelClassName} htmlFor="reports-select-report">
              Reports
            </label>
            <Controller
              name="reportKey"
              control={control}
              render={({ field }) => (
                <SingleSelectDropdown
                  value={field.value}
                  onChange={(val) => {
                    const item = visibleDepartmentReportItems.find((i) => i.key === val)
                    const label =
                      item?.label ??
                      reportOptions.find((o) => o.value === val)?.label ??
                      ""

                    const defaults = createReportFormDefaultValues()
                    const nextFy = resolveDefaultFiscalYearId(fiscalYearsData)
                    const currentDepartment = getValues("departmentId") ?? ""
                    const mustPickOneDepartment =
                      currentDepartment === ALL_DEPARTMENTS_VALUE && !supportsAllDepartments(val)
                    form.reset({
                      ...defaults,
                      departmentId:
                        supportsAllDepartments(val) && canSelectAllDepartments
                          ? ALL_DEPARTMENTS_VALUE
                          : currentDepartment,
                      reportKey: val,
                      fileName: label,
                      fiscalYearId: nextFy,
                      year: nextFy,
                      nameSpace:
                        canSelectA010County && supportsCountySelect(val)
                          ? user?.namespace?.trim() || ALL_COUNTIES_VALUE
                          : "",
                      ...(String(val).toUpperCase() === "QTR-MONTH-BREAKOUT"
                        ? { downloadType: "Excel" as const }
                        : {}),
                    }, {
                      keepDirtyValues: false,
                    })

                    if (mustPickOneDepartment) {
                      setError("departmentId", { type: "manual", message: SELECT_ONE_DEPARTMENT_MESSAGE })
                      toast.error(SELECT_ONE_DEPARTMENT_MESSAGE)
                    }

                    if (!item) return

                    const defaultSelectMonthBy =
                      resolveDefaultSelectMonthBy(item.criteria, val) ??
                      (isQuarterRangeReport(val) ? "qtr" : undefined)
                    if (defaultSelectMonthBy) {
                      form.setValue("selectMonthBy", defaultSelectMonthBy)
                      if (defaultSelectMonthBy === "week") {
                        const month =
                          getValues("month")?.trim() || getCurrentReportMonthValue()
                        form.setValue("dateFrom", defaultWeekStartInMonth(month), {
                          shouldValidate: false,
                        })
                        form.setValue("dateTo", "", { shouldValidate: false })
                      }
                    }
                  }}
                  onBlur={field.onBlur}
                  options={reportOptions}
                  placeholder="Select Report"
                  disabled={(!departmentSelection && !hasSelectedReportType) || deptReportsLoading}
                  isLoading={deptReportsLoading}
                  loadingLabel="Loading reports…"
                  className={reportSelectTrigger}
                  contentClassName="max-h-[220px]"
                  itemButtonClassName="rounded-[6px] px-3 py-2"
                  itemLabelClassName="!text-[14px] !font-normal"
                />
              )}
            />
            {formState.errors.reportKey?.message ? (
              <p className="mt-1 text-[13px] text-red-500" role="alert">
                {formState.errors.reportKey.message}
              </p>
            ) : null}
          </div>

          {showA010CountySelect ? (
            <div className="w-full min-w-0 sm:w-[220px] md:w-[240px] shrink-0">
              <label className={labelClassName} htmlFor="reports-county">
                County
              </label>
              <Controller
                name="nameSpace"
                control={control}
                render={({ field }) => (
                  <SingleSelectDropdown
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={a010CountyOptions}
                    placeholder="Select County"
                    isLoading={namespacesQuery.isLoading}
                    loadingLabel="Loading counties…"
                    className={reportSelectTrigger}
                    contentClassName="max-h-[260px]"
                    itemButtonClassName="rounded-[6px] px-3 py-2"
                    itemLabelClassName="!text-[14px] !font-normal"
                  />
                )}
              />
              {formState.errors.nameSpace?.message ? (
                <p className="mt-1 text-[13px] text-red-500" role="alert">
                  {formState.errors.nameSpace.message}
                </p>
              ) : null}
            </div>
          ) : null}

          {isTrue(currentReportItem?.criteria?.showmasterCodes) && (
            <div className="w-full min-w-0 sm:w-[160px] shrink-0">
              <label className={labelClassName} htmlFor="reports-master-code">
                Select Master Code
              </label>
              <Controller
                name="masterCode"
                control={control}
                render={({ field }) => (
                  <SingleSelectDropdown
                    value={field.value ?? ""}
                    onChange={(val) => {
                      if ((field.value ?? "") !== val) {
                        form.setValue("employeeIds", "")
                        form.setValue("activityIds", "")
                        form.setValue("costPoolIds", "")
                        form.setValue("programIds", "")
                      }
                      field.onChange(val)
                    }}
                    onBlur={field.onBlur}
                    options={[
                      { value: "BOTH", label: "BOTH" },
                      { value: "MAA", label: "MAA" },
                      { value: "TCM", label: "TCM" },
                    ]}
                    placeholder="Select Master Code"
                    className={reportSelectTrigger}
                    contentClassName="max-h-[220px]"
                    itemButtonClassName="rounded-[6px] px-3 py-2"
                    itemLabelClassName="!text-[14px] !font-normal"
                  />
                )}
              />
            </div>
          )}

          {showTopLevelFiscalYear && (
            <div className="w-full min-w-0 sm:w-[180px] shrink-0">
              <label className={labelClassName} htmlFor="reports-fiscal-year">
                {topLevelFiscalYearLabel}
              </label>
              <Controller
                name="fiscalYearId"
                control={control}
                render={({ field }) => (
                  <SingleSelectDropdown
                    value={field.value ?? ""}
                    onChange={(val) => {
                      field.onChange(val)
                      clearPeriodDependentPicks()
                      clampDatesToFiscalYearBounds(val)
                    }}
                    onBlur={field.onBlur}
                    options={fiscalYearOptions}
                    placeholder="Select Fiscal Year"
                    className={yearQuarterSelectTrigger}
                    contentClassName="max-h-[220px]"
                    itemButtonClassName="rounded-[6px] px-3 py-2"
                    itemLabelClassName="!text-[14px] !font-normal"
                  />
                )}
              />
            </div>
          )}

          {!showScheduleTime && (
            <ReportFiltersBody
              control={control}
              currentReportItem={currentReportItem}
              fiscalYearOptions={fiscalYearOptions}
              quarterOptions={quarterOptions}
              labelClassName={labelClassName}
              yearQuarterSelectTrigger={yearQuarterSelectTrigger}
              dateInputInRowClassName={dateInputInRowClassName}
              setValue={setValue}
              getValues={getValues}
              clearPeriodDependentPicks={clearPeriodDependentPicks}
              clampDatesToFiscalYearBounds={clampDatesToFiscalYearBounds}
              fiscalYearId={fiscalYearId}
              fiscalYearDateBounds={fiscalYearDateBounds}
              fiscalYearMonthBounds={fiscalYearMonthBounds}
              weekDateBounds={weekDateBounds}
              quarter={quarter}
              selectMonthBy={selectMonthBy}
              formState={formState}
              timeStudyPeriodOptions={timeStudyPeriodOptions}
              departmentId={departmentId}
              showTopLevelFiscalYear={showTopLevelFiscalYear}
              topLevelFiscalYearLabel={topLevelFiscalYearLabel}
            />
          )}


        </div>

        {showScheduleTime && (
          <>
            <div className="pt-2">
              <p className="text-[14px] font-medium text-[#5e49e2] mb-1">Time Selection</p>
            </div>

            <div className="flex min-w-0 flex-wrap items-end gap-x-4 gap-y-3 pb-0">
              <ReportFiltersBody
                control={control}
                currentReportItem={currentReportItem}
                fiscalYearOptions={fiscalYearOptions}
                quarterOptions={quarterOptions}
                labelClassName={labelClassName}
                yearQuarterSelectTrigger={yearQuarterSelectTrigger}
                dateInputInRowClassName={dateInputInRowClassName}
                setValue={setValue}
                getValues={getValues}
                clearPeriodDependentPicks={clearPeriodDependentPicks}
                clampDatesToFiscalYearBounds={clampDatesToFiscalYearBounds}
                fiscalYearId={fiscalYearId}
                fiscalYearDateBounds={fiscalYearDateBounds}
                fiscalYearMonthBounds={fiscalYearMonthBounds}
                weekDateBounds={weekDateBounds}
                quarter={quarter}
                selectMonthBy={selectMonthBy}
                formState={formState}
                timeStudyPeriodOptions={timeStudyPeriodOptions}
                departmentId={departmentId}
                showTopLevelFiscalYear={showTopLevelFiscalYear}
                topLevelFiscalYearLabel={topLevelFiscalYearLabel}
              />
            </div>
          </>
        )}
        {/* Row 2: secondary filters switch by report (DSSRPT1 → Employee+Activities, DSSRPT4 → Cost Pool+Employee, else Employee only). */}
        <div className="min-w-0 w-full pb-0">
          {secondaryLayout === "dynamic" && currentReportItem ? (
            <>
            <div className="grid min-w-0 grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-2 lg:gap-y-0">
              {(() => {
                const criteria = currentReportItem.criteria ?? {}
                const costPoolFirst = isTrue(criteria.showCostPoolSelect) || isTrue(criteria.showCostPool)
                const filterBlocks = [
                  {
                    id: "employee",
                    show: isClpppReport || isTrue(criteria.multipleEmployees),
                    order: costPoolFirst ? 2 : 1,
                    render: () => (
                      <ReportSecondaryPickBlock
                        control={control}
                        setValue={setValue}
                        title="Employee"
                        activeLabel="Active Employee"
                        inactiveLabel="Inactive Employee"
                        activeField="includeActiveEmployees"
                        inactiveField="includeInactiveEmployees"
                        idsField="employeeIds"
                        options={employeeOptions}
                        placeholder="Select Employee"
                        emptyListMessage="No employees available"
                        isLoading={isEmployeeLoading}
                        pagination={departmentEmployeePagination}
                        optionLabelByValue={employeeOptionLabelByValue}
                        retainSelectionsOutsideOptions={Boolean(departmentEmployeePagination)}
                        searchValue={employeeSearchValue}
                        onSearchChange={onEmployeeSearchChange}
                        required
                        onValuesChange={(next) => {
                          if (next.trim()) clearErrors("employeeIds")
                          setValue("activityIds", "")
                          setValue("programIds", "")
                        }}
                      />
                    ),
                  },
                  {
                    id: "program",
                    show: showProgramSelect,
                    order: 2,
                    render: () => (
                      <ReportSecondaryPickBlock
                        control={control}
                        setValue={setValue}
                        title="Program"
                        activeLabel="Active programs"
                        inactiveLabel="Inactive Programs"
                        activeField="includeActivePrograms"
                        inactiveField="includeInactivePrograms"
                        idsField="programIds"
                        options={programOptions}
                        placeholder="Select Program"
                        emptyListMessage="No programs available"
                        onValuesChange={() => setValue("activityIds", "")}
                      />
                    ),
                  },
                  {
                    id: "activity",
                    show: showActivitySelect,
                    order: 3,
                    render: () => (
                      <ReportSecondaryPickBlock
                        control={control}
                        setValue={setValue}
                        title="Activities"
                        activeLabel="Active Activities"
                        inactiveLabel="Inactive Activities"
                        activeField="includeActiveActivities"
                        inactiveField="includeInactiveActivities"
                        idsField="activityIds"
                        options={activityOptions}
                        placeholder="Select Activities"
                        emptyListMessage="No activities available"
                      />
                    ),
                  },
                  {
                    id: "costPool",
                    show: isTrue(criteria.showCostPoolSelect) || isTrue(criteria.showCostPool),
                    order: costPoolFirst ? 1 : 4,
                    render: () => (
                      <ReportSecondaryPickBlock
                        control={control}
                        setValue={setValue}
                        title="Cost Pool"
                        activeLabel="Active Cost Pool"
                        inactiveLabel="Inactive Cost Pool"
                        activeField="includeActiveCostPools"
                        inactiveField="includeInactiveCostPools"
                        idsField="costPoolIds"
                        options={costPoolOptions}
                        placeholder={
                          departmentId ? "Select Cost Pool" : "Select department first"
                        }
                        emptyListMessage={
                          departmentId ? "No cost pools available" : "Select a department first"
                        }
                        isLoading={shouldFetchCostPoolsByDepartment && isCostPoolsByDeptFetching}
                        onValuesChange={() => {
                          setValue("employeeIds", "")
                          setValue("activityIds", "")
                          setValue("programIds", "")
                        }}
                      />
                    ),
                  },
                ]

                return filterBlocks
                  .filter((b) => b.show)
                  .sort((a, b) => a.order - b.order)
                  .map((b) => <Fragment key={b.id}>{b.render()}</Fragment>)
              })()}
            </div>
            </>
          ) : (
            <div className="w-full max-w-xl">
              <ReportSecondaryPickBlock
                control={control}
                setValue={setValue}
                title="Employee"
                activeLabel="Active Employee"
                inactiveLabel="Inactive Employee"
                activeField="includeActiveEmployees"
                inactiveField="includeInactiveEmployees"
                idsField="employeeIds"
                options={employeeOptions}
                placeholder="Select Employee"
                emptyListMessage="No employees available"
                onValuesChange={(next) => {
                  if (next.trim()) clearErrors("employeeIds")
                  setValue("activityIds", "")
                }}
                isLoading={isEmployeeLoading}
                pagination={departmentEmployeePagination}
                optionLabelByValue={employeeOptionLabelByValue}
                retainSelectionsOutsideOptions={Boolean(departmentEmployeePagination)}
                searchValue={employeeSearchValue}
                onSearchChange={onEmployeeSearchChange}
                required
              />
            </div>
          )}

        </div>

        {/* Row 3: Unapproved left; Retain + buttons flush right on one line */}
        <div className="-mt-1 flex min-h-[48px] flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-3">
          <div className="flex flex-wrap items-center gap-4">
            <Controller
              name="includeUnapprovedTime"
              control={control}
              render={({ field }) => (
                <label className="flex shrink-0 cursor-pointer items-center gap-2 text-[14px] text-[#111827]">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(v) => field.onChange(v === true)}
                  />
                  Unapproved Time
                </label>
              )}
            />
          </div>
          <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-3 sm:w-auto sm:justify-end">
            <Controller
              name="retainParameters"
              control={control}
              render={({ field }) => (
                <label className="flex shrink-0 cursor-pointer items-center gap-2 text-[14px] text-[#111827]">
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(v) => {
                      const checked = v === true
                      field.onChange(checked)
                      if (!checked) {
                        clearStoredReportFormParams()
                      }
                    }}
                  />
                  Retain Parameters
                </label>
              )}
            />
            <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
              <Button
                type="button"
                variant="default"
                className={cn(primaryReportButtonClass, "flex-1 sm:flex-initial")}
                disabled={isViewButtonPending}
                onClick={() => {
                  void onViewReport()
                }}
              >
                {isViewButtonPending ? (
                  <>
                    <Loader2 className="mr-1 size-4 shrink-0 animate-spin" />
                    <span className="truncate">Loading…</span>
                  </>
                ) : (
                  "View Report"
                )}
              </Button>
              <Button
                type="button"
                variant="default"
                className={cn(stopReportButtonClass, "flex-1 sm:flex-initial")}
                onClick={onStop}
              >
                Stop
              </Button>
            </div>
          </div>
        </div>

        {isViewError && viewError instanceof Error ? (
          <p className="text-[14px] text-red-500" role="alert">
            {viewError.message}
          </p>
        ) : null}
        {isDownloadError && downloadError instanceof Error ? (
          <p className="text-[14px] text-red-500" role="alert">
            {downloadError.message}
          </p>
        ) : null}

        <LoadingProgress isLoading={isViewPending || isDownloadPending} />

        {/* Row 4: download row — narrow type, file name grows, button right */}
        <div className="flex min-w-0 flex-wrap items-end gap-3 pt-6 sm:gap-4">
          <div className="w-full shrink-0 sm:w-[120px]">
            <label className={labelClassName} htmlFor="reports-download-type">
              Download Type
            </label>
            <Controller
              name="downloadType"
              control={control}
              render={({ field }) => (
                <SingleSelectDropdown
                  value={field.value}
                  onChange={(v) => field.onChange(v as ReportFormValues["downloadType"])}
                  onBlur={field.onBlur}
                  options={downloadTypeOptions}
                  placeholder="Format"
                  className={downloadTypeSelectTrigger}
                  contentClassName="max-h-[180px]"
                  itemButtonClassName="rounded-[6px] px-3 py-2"
                  itemLabelClassName="!text-[14px] !font-normal"
                />
              )}
            />
          </div>
          <div className="w-full min-w-0 sm:flex-1 sm:min-w-[160px] lg:max-w-[350px]">
            <label className={labelClassName} htmlFor="reports-file-name">
              File Name
            </label>
            <Controller
              name="fileName"
              control={control}
              render={({ field }) => (
                <TitleCaseInput
                  id="reports-file-name"
                  placeholder="file name"
                  className={fileNameInputClassName}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            {formState.errors.fileName?.message ? (
              <p className="mt-1 text-[13px] text-red-500" role="alert">
                {formState.errors.fileName.message}
              </p>
            ) : null}
          </div>
          <Button
            type="button"
            variant="default"
            className={cn(primaryReportButtonClass, "w-full sm:!w-[120px]")}
            disabled={isDownloadPending}
            onClick={() => {
              void onDownloadReport()
            }}
          >
            {isDownloadPending ? (
              <>
                <Loader2 className="mr-1 size-4 shrink-0 animate-spin" />
                <span className="truncate">Downloading…</span>
              </>
            ) : (
              "Download"
            )}
          </Button>
        </div>

        {reportPreviewUrl ? (
          <div className="pt-4">
            <div className="relative overflow-hidden rounded-[10px] border border-[#E5E7EB] bg-white shadow-sm">
              {previewEmployeeListPageLabel ? (
                <div
                  className="pointer-events-none absolute right-[148px] top-0 z-10 flex h-14 items-center"
                  aria-hidden={false}
                >
                  <span className="rounded px-2 py-1 text-[12px] font-medium text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]">
                    {previewEmployeeListPageLabel}
                  </span>
                </div>
              ) : null}
              <iframe
                title="Report preview"
                src={reportPreviewUrl}
                className="h-[85vh] min-h-[720px] w-full"
              />
            </div>
          </div>
        ) : null}
        {excelPreviewSheets ? (
          <div className="pt-4">
            <div className="overflow-hidden rounded-[10px] border border-[#E5E7EB] bg-white shadow-sm">
              <ExcelWorkbookPreview sheets={excelPreviewSheets} />
            </div>
          </div>
        ) : null}
      </form>
    </div>
  )
}
