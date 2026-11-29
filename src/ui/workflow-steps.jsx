import { cn } from "@/ui/cn"

// Numbered steps of a workflow, as /react's WorkflowSteps draws them: raised tiles in a row that
// wraps, the current one outlined in the signal-text colour with a signal number, and finished
// ones with a success number. With onValueChange each step is a button that moves there.
function WorkflowSteps({ steps, value, onValueChange, label = "Progress", className }) {
  const current = steps.findIndex((step) => step.id === value)
  const Step = onValueChange ? "button" : "div"
  return (
    <nav data-slot="workflow-steps" aria-label={label} className={cn("mb-7 font-sans", className)}>
      <ol className="flex flex-wrap gap-3 list-none m-0 p-0">
        {steps.map((step, index) => {
          const isCurrent = step.id === value, isComplete = index < current
          return (
            <li key={step.id} className="flex-1 min-w-[140px] max-[380.98px]:min-w-full" data-current={isCurrent || undefined} data-complete={isComplete || undefined}>
              <Step
                data-slot="workflow-step"
                {...(onValueChange ? { type: "button", disabled: step.disabled, onClick: () => onValueChange(step.id) } : {})}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "box-border flex items-center gap-3 w-full min-h-target py-3 px-3.5 border border-transparent rounded-control bg-raised shadow-raised text-ink-secondary font-semibold text-[.875rem] leading-[1.4] text-left focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus",
                  onValueChange && "cursor-pointer disabled:cursor-not-allowed disabled:text-ink-disabled",
                  isCurrent && "border-link text-ink"
                )}
              >
                <span
                  data-slot="workflow-number"
                  aria-hidden="true"
                  className={cn(
                    "grid place-items-center shrink-0 size-7 rounded-[50%] border-0 tabular-nums",
                    isCurrent ? "signal shadow-[inset_0_1px_0_rgba(255,255,255,.25)]" : isComplete ? "tone-success shadow-none" : "bg-inset shadow-pressed"
                  )}
                >
                  {index + 1}
                </span>
                <span data-slot="workflow-label">
                  <span>{step.label}</span>
                  {step.description && <small className="block mt-[3px] font-normal">{step.description}</small>}
                </span>
              </Step>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export { WorkflowSteps }
