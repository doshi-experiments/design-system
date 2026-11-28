import { Toast } from "@base-ui/react/toast"
import { cn } from "@/ui/cn"
import { buttonVariants } from "@/ui/button"
import { CheckIcon, CloseIcon, smallIconButtonClasses } from "@/ui/icons"

// Toasts, as /react's toast draws them: confirmations that outlive the page that raised them,
// bottom right with the newest at the bottom, full width on a phone. Mount ToastProvider once,
// then call toast(title, description?, {tone, timeout, action}) from anywhere. It returns the
// toast's id for toast.close(id). action: {label, onAction} adds one small button, such as Undo,
// that closes the toast and runs onAction; a toast with one stays up 8 s instead of 4. Error
// toasts carry the error tint.
const toastManager = Toast.createToastManager()
let toastCount = 0

const toast = (title, description, { tone = "success", timeout, action } = {}) => {
  const id = `ui-toast-${++toastCount}`
  return toastManager.add({
    id, title, description, timeout: timeout ?? (action ? 8000 : 4000), type: tone, priority: tone === "error" ? "high" : "low",
    actionProps: action && { children: action.label, onClick: (event) => { toastManager.close(id); action.onAction?.(event) } },
  })
}
toast.close = (id) => toastManager.close(id)

const iconColour = { success: "text-[var(--ds-success-text)]", info: "text-[var(--ds-info-icon)]", warning: "text-[var(--ds-warning-icon)]", error: "text-[var(--ds-error-text)]" }

function ToneIcon({ tone }) {
  const className = cn("flex-none mt-2", iconColour[tone])
  if (tone === "success") return <CheckIcon data-slot="toast-icon" className={className} />
  const info = tone === "info"
  return (
    <svg data-slot="toast-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" className={className}>
      <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={info ? "M8 7.4v3.8" : "M8 4.8v3.8"} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy={info ? 4.9 : 11.2} r="0.95" fill="currentColor" />
    </svg>
  )
}

function ToastList() {
  const { toasts } = Toast.useToastManager()
  return toasts.map((item) => {
    const tone = item.type || "success", error = tone === "error"
    return (
      <Toast.Root
        key={item.id}
        toast={item}
        data-slot="toast"
        data-tone={tone}
        className={cn(
          "flex items-start gap-2.5 py-2.5 pr-1.5 pl-3.5 rounded-control shadow-overlay font-sans font-normal text-body leading-[1.4] transition-[opacity,translate] duration-fast ease-felt data-starting-style:opacity-0 data-starting-style:translate-y-3 data-ending-style:opacity-0 data-ending-style:translate-y-3 data-limited:hidden motion-reduce:transition-opacity motion-reduce:ease-linear motion-reduce:data-starting-style:translate-none motion-reduce:data-ending-style:translate-none",
          error ? "tone-error" : "bg-overlay text-ink"
        )}
      >
        <ToneIcon tone={tone} />
        <div data-slot="toast-text" className="flex-1 min-w-0 pt-[5px]">
          <Toast.Title data-slot="toast-title" className="m-0 font-semibold text-[.9375rem] leading-[1.4] tracking-normal wrap-anywhere" />
          {item.description && <Toast.Description data-slot="toast-description" className={cn("mt-0.5 mb-0 text-[.875rem]", error ? "text-[var(--ds-error-text)]" : "text-ink-secondary")} />}
        </div>
        {item.actionProps && <Toast.Action data-slot="toast-action" className={cn(buttonVariants({ size: "small" }), "flex-none self-center ml-1")} />}
        <Toast.Close data-slot="toast-close" aria-label="Dismiss" className={cn(smallIconButtonClasses, error ? "text-[var(--ds-error-text)]" : "text-ink-secondary hover:text-ink")}>
          <CloseIcon />
        </Toast.Close>
      </Toast.Root>
    )
  })
}

function ToastProvider({ children, limit = 3 }) {
  return (
    <Toast.Provider toastManager={toastManager} limit={limit}>
      {children}
      <Toast.Portal>
        <Toast.Viewport data-slot="toast-viewport" className="fixed z-180 right-6 bottom-6 flex flex-col gap-2 w-[min(380px,calc(100vw-32px))] outline-none max-[700.98px]:left-4 max-[700.98px]:right-4 max-[700.98px]:bottom-4 max-[700.98px]:w-auto">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

export { toast, ToastProvider }
