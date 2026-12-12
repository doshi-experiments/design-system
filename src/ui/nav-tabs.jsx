import { cn } from "@/ui/cn"

// Local navigation as underline tabs, as .ds-tabs and .ds-tab draw it (44px tall at every
// density): links on a stitched rule,
// the current one in ink with an action-link bar. NavTab is an <a>; mark the current page with
// aria-current="page" (aria-selected or aria-pressed also light it, for button tabs). Shadcn's
// Tabs switches panels in place; these are routes, so they stay links.
function NavTabs({ className, ...props }) {
  return <nav data-slot="nav-tabs" className={cn("flex flex-wrap gap-x-6 gap-y-0 border-b-[1.5px] border-dashed border-stitch", className)} {...props} />
}

function NavTab({ className, ...props }) {
  return (
    <a
      data-slot="nav-tab"
      className={cn(
        "relative inline-flex items-center min-h-11 p-0 border-0 bg-transparent text-ink-secondary font-sans font-semibold text-[.875rem] leading-none no-underline whitespace-nowrap cursor-pointer hover:text-ink",
        "aria-[current=page]:text-ink aria-selected:text-ink aria-pressed:text-ink",
        "aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-0.5 aria-[current=page]:after:h-[3px] aria-[current=page]:after:rounded-[2px] aria-[current=page]:after:bg-link",
        "aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:-bottom-0.5 aria-selected:after:h-[3px] aria-selected:after:rounded-[2px] aria-selected:after:bg-link",
        "aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:-bottom-0.5 aria-pressed:after:h-[3px] aria-pressed:after:rounded-[2px] aria-pressed:after:bg-link",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:rounded-[6px]",
        className
      )}
      {...props}
    />
  )
}

export { NavTabs, NavTab }
