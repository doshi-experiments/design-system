import * as React from "react"
import { cn } from "@/ui/cn"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/ui/select"
import { PickerField, inlineTriggerClasses } from "@/ui/picker-field"

const optionOf = (option) => (Array.isArray(option) ? { value: option[0], label: option[1] } : option)
const groupOf = (group) => (Array.isArray(group) ? { label: group[0], options: group[1].map(optionOf) } : { ...group, options: group.options.map(optionOf) })

// A felt Select with its label and hint, as /react's Select took them: options as {value, label,
// disabled} or [value, label], optional groups as {label, options} or [label, options], the label
// above (stacked), to the left (inline) or for screen readers only (hidden), and variant="quiet"
// and size="small" for toolbars. Values are strings. Built from Select's parts; compose those
// directly for anything this doesn't cover. A selected item unmounting makes Base UI change to
// null with reason "none"; that is never a person's choice, so it is ignored.
function SelectField({ label, value, onValueChange, options = [], groups = [], hint, disabled, layout = "stacked", variant, size, className, triggerClassName }) {
  const id = React.useId()
  const flat = options.map(optionOf), sets = groups.map(groupOf)
  const all = [...flat, ...sets.flatMap((group) => group.options)]
  const labelOf = (current) => all.find((option) => String(option.value) === String(current))?.label ?? ""
  const item = (option) => <SelectItem key={String(option.value)} value={String(option.value)} disabled={option.disabled}>{option.label}</SelectItem>
  return (
    <PickerField label={label} id={id} hint={hint} layout={layout} className={className}>
      <Select value={String(value ?? "")} disabled={disabled}
        onValueChange={(next, details) => { if (next == null && details?.reason === "none") return; onValueChange?.(next ?? "") }}>
        <SelectTrigger variant={variant} size={size} aria-labelledby={`${id}-label`} aria-describedby={hint ? `${id}-hint` : undefined}
          className={cn(layout === "inline" && inlineTriggerClasses, triggerClassName)}>
          <SelectValue>{labelOf}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {flat.map(item)}
          {sets.map((group) => <SelectGroup key={group.label}><SelectLabel>{group.label}</SelectLabel>{group.options.map(item)}</SelectGroup>)}
        </SelectContent>
      </Select>
    </PickerField>
  )
}

export { SelectField }
