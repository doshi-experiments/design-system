// The small icons the pickers, menus, calendar and toasts draw, as /react draws them (16px grid, 14px).
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }

function ChevronIcon(props) {
  return <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" {...props}><path d="M3.5 6l4.5 4.5L12.5 6" {...stroke} /></svg>
}

function CheckIcon(props) {
  return <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" {...props}><path d="M3 8.5l3.2 3L13 4.5" {...stroke} strokeWidth={2.2} /></svg>
}

// The date field's calendar (15px) and the small icon buttons' arrows and cross (14px).
function CalendarIcon(props) {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" {...props}>
      <rect x="2" y="3.5" width="12" height="10.5" rx="2.5" {...stroke} strokeWidth={1.6} />
      <path d="M2.5 7h11M5.5 2v3M10.5 2v3" {...stroke} strokeWidth={1.6} />
    </svg>
  )
}

function PreviousIcon(props) {
  return <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" {...props}><path d="M10 3.5 5.5 8l4.5 4.5" {...stroke} /></svg>
}

function NextIcon(props) {
  return <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" {...props}><path d="M6 3.5 10.5 8 6 12.5" {...stroke} /></svg>
}

function CloseIcon(props) {
  return <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" {...props}><path d="M4 4l8 8M12 4l-8 8" {...stroke} /></svg>
}

// A round 32px icon button whose hit area stays the full target, as /react's small IconButton.
const smallIconButtonClasses =
  "relative box-border inline-grid place-items-center flex-none size-8 p-0 border-0 rounded-[50%] bg-transparent text-ink cursor-pointer not-disabled:hover:bg-selection focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-ink-disabled after:absolute after:left-1/2 after:top-1/2 after:size-target after:-translate-1/2 after:rounded-[50%]"

export { ChevronIcon, CheckIcon, CalendarIcon, PreviousIcon, NextIcon, CloseIcon, smallIconButtonClasses }
