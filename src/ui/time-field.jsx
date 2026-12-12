import * as React from "react"
import { SelectField } from "@/ui/select-field"

const pad2 = (number) => String(number).padStart(2, "0")
// "14:30" → "2:30 PM"
const clockTime = (hhmm) => {
  const [hour, minute] = hhmm.split(":").map(Number)
  return `${((hour + 11) % 12) + 1}:${pad2(minute)} ${hour < 12 ? "AM" : "PM"}`
}

// A time of day from a felt Select, as /react's TimeField: `step`-minute slots (plus the current
// value if it is off the grid), and '' for no time unless allowEmpty is false. value: "HH:MM".
function TimeField({ value, step = 30, allowEmpty = true, emptyLabel = "No time", format = clockTime, ...props }) {
  const options = React.useMemo(() => {
    const slots = Array.from({ length: Math.ceil(1440 / step) }, (_, index) => `${pad2(Math.floor((index * step) / 60))}:${pad2((index * step) % 60)}`)
    if (value && !slots.includes(value)) { slots.push(value); slots.sort() }
    return [...(allowEmpty ? [{ value: "", label: emptyLabel }] : []), ...slots.map((slot) => ({ value: slot, label: format(slot) }))]
  }, [step, value, allowEmpty, emptyLabel, format])
  return <SelectField {...props} value={value || ""} options={options} />
}

export { TimeField, clockTime }
