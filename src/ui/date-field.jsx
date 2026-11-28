import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "@/ui/cn"
import { Button } from "@/ui/button"
import { selectTriggerVariants } from "@/ui/select"
import { menuClasses } from "@/ui/menu-classes"
import { CalendarIcon, NextIcon, PreviousIcon, smallIconButtonClasses } from "@/ui/icons"
import { PickerField, inlineTriggerClasses } from "@/ui/picker-field"

const pad2 = (number) => String(number).padStart(2, "0")
const isoOf = (date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
const dateOf = (iso) => new Date(`${iso}T12:00:00`)
const addDays = (iso, days) => { const date = dateOf(iso); date.setDate(date.getDate() + days); return isoOf(date) }
const addMonths = (iso, months) => {
  const date = dateOf(iso), day = date.getDate()
  date.setDate(1); date.setMonth(date.getMonth() + months)
  date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()))
  return isoOf(date)
}
const todayIso = () => isoOf(new Date())
const weekdayIndex = (iso) => (dateOf(iso).getDay() + 6) % 7 // Monday-first
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

// "Wed 21 Oct 2026"
const formatDate = (iso) => {
  const date = dateOf(iso)
  return `${date.toLocaleDateString("en", { weekday: "short" })} ${date.getDate()} ${date.toLocaleDateString("en", { month: "short" })} ${date.getFullYear()}`
}

// Each day is a full target; its tile is drawn inset on ::before, so neighbours never overlap.
const dayClasses =
  "relative isolate grid place-items-center size-target p-0 border-0 rounded-[12px] bg-transparent text-ink font-sans font-medium text-[.875rem] leading-none tabular-nums cursor-pointer " +
  "before:absolute before:inset-y-[3px] before:inset-x-[2px] before:-z-1 before:rounded-[10px] " +
  "not-disabled:not-data-selected:hover:before:bg-selection data-outside:not-data-selected:not-disabled:text-ink-secondary " +
  "data-today:not-data-selected:before:shadow-[inset_0_0_0_1.5px_var(--color-ink-secondary)] " +
  "data-selected:text-[var(--ds-action-text)] data-selected:font-bold data-selected:before:signal " +
  "disabled:text-ink-disabled disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:-outline-offset-1 focus-visible:outline-focus"

// A month grid. Arrow keys move a day or a week, Page Up/Down a month, Home/End the week; Enter
// picks. Focus stays inside min..max, so it never lands on a disabled day.
function Calendar({ value, min, max, format, onPick }) {
  const today = todayIso()
  const clamp = (iso) => (min && iso < min ? min : max && iso > max ? max : iso)
  const [focus, setFocus] = React.useState(() => clamp(value || today))
  const grid = React.useRef(null)
  const first = dateOf(focus.slice(0, 8) + "01")
  const cells = Array.from({ length: 42 }, (_, index) => addDays(isoOf(first), index - weekdayIndex(isoOf(first))))
  React.useEffect(() => { grid.current?.querySelector(`[data-date="${focus}"]`)?.focus() }, [focus])
  const go = (next) => setFocus(clamp(next))
  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    if (step) go(addDays(focus, step))
    else if (event.key === "PageUp") go(addMonths(focus, -1))
    else if (event.key === "PageDown") go(addMonths(focus, 1))
    else if (event.key === "Home") go(addDays(focus, -weekdayIndex(focus)))
    else if (event.key === "End") go(addDays(focus, 6 - weekdayIndex(focus)))
    else return
    event.preventDefault()
  }
  return (
    <div data-slot="calendar">
      <div data-slot="calendar-head" className="flex items-center justify-between gap-2 mb-1">
        <button type="button" aria-label="Previous month" className={smallIconButtonClasses} onClick={() => go(addMonths(focus, -1))}><PreviousIcon /></button>
        <span data-slot="calendar-title" aria-live="polite" className="font-semibold">{first.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</span>
        <button type="button" aria-label="Next month" className={smallIconButtonClasses} onClick={() => go(addMonths(focus, 1))}><NextIcon /></button>
      </div>
      <table ref={grid} role="grid" data-slot="calendar-grid" className="border-collapse" onKeyDown={onKeyDown}>
        <thead>
          <tr>{WEEKDAYS.map((day) => <th key={day} scope="col" abbr={day} className="py-1 px-0 text-[.75rem] font-semibold text-ink-secondary text-center">{day.slice(0, 2)}</th>)}</tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, week) => (
            <tr key={week}>
              {cells.slice(week * 7, week * 7 + 7).map((iso) => (
                <td key={iso} role="gridcell" aria-selected={iso === value} className="p-0">
                  <button
                    type="button"
                    data-slot="calendar-day"
                    data-date={iso}
                    tabIndex={iso === focus ? 0 : -1}
                    disabled={(min && iso < min) || (max && iso > max) || undefined}
                    data-outside={dateOf(iso).getMonth() !== first.getMonth() || undefined}
                    data-today={iso === today || undefined}
                    data-selected={iso === value || undefined}
                    aria-label={format(iso)}
                    aria-current={iso === today ? "date" : undefined}
                    onClick={() => onPick(iso)}
                    className={dayClasses}
                  >
                    {dateOf(iso).getDate()}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// A date field that opens the calendar in a felt popup, as /react's DateField. value: YYYY-MM-DD or ''.
function DateField({ label, value, onValueChange, hint, min, max, placeholder = "No date", clearable = true, layout = "stacked",
  size, format = formatDate, todayLabel = "Today", clearLabel = "Clear", className, triggerClassName }) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const pick = (iso) => { onValueChange?.(iso); setOpen(false) }
  const today = todayIso()
  const showToday = (!min || today >= min) && (!max || today <= max)
  const showClear = clearable && value
  return (
    <PickerField label={label} id={id} hint={hint} layout={layout} className={className}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger
          data-slot="date-trigger"
          aria-labelledby={`${id}-label ${id}-value`}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={cn(selectTriggerVariants({ variant: "field", size }), layout === "inline" && inlineTriggerClasses, triggerClassName)}
        >
          <span id={`${id}-value`} data-slot="date-value" data-empty={!value || undefined} className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap data-empty:text-ink-secondary">
            {value ? format(value) : placeholder}
          </span>
          <CalendarIcon className="flex-none text-ink-secondary" />
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner className="z-210" sideOffset={6} align="start">
            <PopoverPrimitive.Popup
              data-slot="date-content"
              aria-label={typeof label === "string" ? `Choose ${label.toLowerCase()}` : undefined}
              className={cn(menuClasses.popup, "min-w-[180px] p-2.5")}
            >
              <Calendar value={value} min={min} max={max} format={format} onPick={pick} />
              {(showToday || showClear) && (
                <div data-slot="calendar-foot" className="flex justify-between gap-2 mt-1.5 pt-1.5 stitch-rule">
                  {showToday && <Button type="button" variant="ghost" size="small" onClick={() => pick(today)}>{todayLabel}</Button>}
                  {showClear && <Button type="button" variant="ghost" size="small" onClick={() => pick("")}>{clearLabel}</Button>}
                </div>
              )}
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </PickerField>
  )
}

export { DateField, formatDate }
