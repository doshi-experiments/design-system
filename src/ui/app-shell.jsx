import { cn } from "@/ui/cn"

// An app's frame, as /react's AppShell draws it: a skip link, a sticky sidebar (brand, navigation,
// then actions and a footer at the bottom) behind a stitched edge, and the main column. At 800px
// and below the sidebar sits on top and the navigation becomes two columns.
// navigation: [{id, label, href?, onClick?, active?, disabled?, icon?}]
function AppShell({ brand, navigation = [], children, footer, actions, navigationLabel = "Main navigation", mainId = "main-content", className }) {
  return (
    <div
      data-slot="app-shell"
      className={cn(
        "box-border grid grid-cols-[232px_minmax(0,1fr)] min-h-dvh text-ink bg-page font-sans font-normal text-body leading-[1.55] max-[800.98px]:grid-cols-[minmax(0,1fr)]",
        className
      )}
    >
      <a
        data-slot="app-skip-link"
        href={`#${mainId}`}
        onClick={(event) => { event.preventDefault(); document.getElementById(mainId)?.focus() }}
        className="fixed left-4 -top-[100px] z-300 py-3 px-5 bg-overlay action-link rounded-pill shadow-overlay focus:top-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
      >
        Skip to content
      </a>
      <aside
        data-slot="app-sidebar"
        className="box-border flex flex-col gap-8 sticky top-0 h-dvh py-8 px-5 overflow-auto border-r-[1.5px] border-dashed border-stitch bg-page max-[800.98px]:static max-[800.98px]:h-auto max-[800.98px]:p-5 max-[800.98px]:gap-5 max-[800.98px]:border-r-0 max-[800.98px]:border-b-[1.5px] max-[800.98px]:overflow-visible"
      >
        <div
          data-slot="app-brand"
          className="text-ink font-sans font-semibold text-card leading-[1.25] tracking-[-.015em] wrap-anywhere [&_a]:text-inherit [&_a]:no-underline [&_a:focus-visible]:outline-3 [&_a:focus-visible]:outline-offset-3 [&_a:focus-visible]:outline-focus [&_small]:block [&_small]:mt-2 [&_small]:text-ink-secondary [&_small]:font-normal [&_small]:text-[.8125rem] [&_small]:leading-[1.5] [&_small]:tracking-normal"
        >
          {brand}
        </div>
        <nav aria-label={navigationLabel} data-slot="app-navigation" className="flex flex-col gap-2 max-[800.98px]:grid max-[800.98px]:grid-cols-[repeat(2,minmax(0,1fr))]">
          {navigation.map((item) => {
            const Item = item.href ? "a" : "button"
            return (
              <Item
                key={item.id}
                data-slot="app-nav-item"
                href={item.href}
                type={item.href ? undefined : "button"}
                aria-current={item.active ? "page" : undefined}
                onClick={item.onClick}
                disabled={item.href ? undefined : item.disabled}
                className="box-border flex items-center gap-3 min-h-target py-2.5 px-4 border border-transparent rounded-pill text-ink-secondary bg-transparent text-left no-underline font-semibold text-[.9375rem] leading-[1.4] cursor-pointer hover:bg-selection hover:text-ink aria-[current=page]:bg-raised aria-[current=page]:text-ink aria-[current=page]:shadow-raised focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus max-[800.98px]:px-3"
              >
                {item.icon && <span aria-hidden="true">{item.icon}</span>}
                {item.label}
              </Item>
            )
          })}
        </nav>
        {(actions || footer) && (
          <div data-slot="app-sidebar-bottom" className="mt-auto grid gap-6 max-[800.98px]:mt-0 max-[800.98px]:gap-3">
            {actions && <div data-slot="app-actions" className="max-[800.98px]:[&_[data-slot=segmented-control]]:gap-1.5">{actions}</div>}
            {footer && <div data-slot="app-footer" className="text-ink-secondary text-[.8125rem] wrap-anywhere">{footer}</div>}
          </div>
        )}
      </aside>
      <main id={mainId} data-slot="app-main" tabIndex={-1} className="box-border w-full max-w-[1600px] pt-4 px-[clamp(20px,4vw,64px)] pb-16 min-w-0 mx-auto focus:[outline:none] max-[800.98px]:pt-0 max-[800.98px]:px-5 max-[800.98px]:pb-10">
        {children}
      </main>
    </div>
  )
}

export { AppShell }
