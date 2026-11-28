import { cn } from "@/ui/cn"

// The frame TimeField and DateField share, as /react's pickers draw it: the label above
// (stacked), to the left (inline) or for screen readers only (hidden), and a hint below. The
// label is a span the trigger names itself by, since neither trigger is a form control.
const inlineTriggerClasses = "w-auto min-w-[var(--ds-picker-min-width,128px)]"

function PickerField({ label, id, hint, layout = "stacked", className, children }) {
  return (
    <div data-slot="field" data-layout={layout} className={cn("relative min-w-0 font-sans", layout === "inline" && "flex items-center gap-2.5", className)}>
      <span
        id={`${id}-label`}
        data-slot="field-label"
        className={cn(
          layout === "hidden" ? "sr-only" : "block m-0 mb-1.5 text-ink-secondary font-semibold text-caption normal-nums",
          layout === "inline" && "m-0 whitespace-nowrap"
        )}
      >
        {label}
      </span>
      {children}
      {hint && <p id={`${id}-hint`} data-slot="field-description" className="mt-[5px] text-[.75rem] leading-[1.5] text-ink-secondary">{hint}</p>}
    </div>
  )
}

export { PickerField, inlineTriggerClasses }
