import * as React from "react"
import { cn } from "@/ui/cn"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select"
import { PickerField, inlineTriggerClasses } from "@/ui/picker-field"

const pad2 = (number) => String(number).padStart(2, "0")
// "14:30" → "2:30 PM"
const clockTime = (hhmm) => {
  const [hour, minute] = hhmm.split(":").map(Number)
  return `${((hour + 11) % 12) + 1}:${pad2(minute)} ${hour < 12 ? "AM" : "PM"}`
}

// A time of day from a felt Select, as /react's TimeField: `step`-minute slots (plus the current
// value if it is off the grid), and '' for no time unless allowEmpty is false. value: "HH:MM".
// Choosing a time drops an off-grid value's slot, and Base UI answers a selected item unmounting
// with a change to null (reason "none"). That is never a person's choice, so it is ignored.
function TimeField({ label, value, onValueChange, step = 30, allowEmpty = true, emptyLabel = "No time", format = clockTime, hint, disabled,
  layout = "stacked", variant, size, className, triggerClassName }) {
  const id = React.useId()
  const items = React.useMemo(() => {
    const slots = Array.from({ length: Math.ceil(1440 / step) }, (_, index) => `${pad2(Math.floor((index * step) / 60))}:${pad2((index * step) % 60)}`)
    if (value && !slots.includes(value)) { slots.push(value); slots.sort() }
    return [...(allowEmpty ? [{ value: "", label: emptyLabel }] : []), ...slots.map((slot) => ({ value: slot, label: format(slot) }))]
  }, [step, value, allowEmpty, emptyLabel, format])
  return (
    <PickerField label={label} id={id} hint={hint} layout={layout} className={className}>
      <Select value={value || ""} onValueChange={(next, details) => { if (next == null && details?.reason === "none") return; onValueChange?.(next ?? "") }} disabled={disabled}>
        <SelectTrigger variant={variant} size={size} aria-labelledby={`${id}-label`} aria-describedby={hint ? `${id}-hint` : undefined}
          className={cn(layout === "inline" && inlineTriggerClasses, triggerClassName)}>
          <SelectValue>{(current) => items.find((item) => item.value === current)?.label ?? ""}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </PickerField>
  )
}

export { TimeField, clockTime }
