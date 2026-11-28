import * as React from "react"
import { cn } from "@/ui/cn"
import { FieldDescription, FieldError, FieldLabel } from "@/ui/field"

// A file picker in a pressed-in, stitched well, as /react's FileUpload draws it: the label, the
// native input with a raised "choose" pill, and a hint or error under it. onFilesChange gets an
// array of the chosen files.
function FileUpload({ label = "Choose files", onFilesChange, accept, multiple = false, hint, disabled = false, error, className, id: providedId, onChange, ...props }) {
  const generatedId = React.useId()
  const id = providedId || generatedId
  const described = [props["aria-describedby"], (hint || error) && `${id}-description`].filter(Boolean).join(" ") || undefined
  return (
    <div
      data-slot="file-upload"
      data-disabled={disabled || undefined}
      className={cn(
        "box-border p-6 border-[1.5px] border-dashed border-line rounded-container bg-inset shadow-pressed data-disabled:opacity-70 max-[380.98px]:p-4",
        className
      )}
    >
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        {...props}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-invalid={!!error || undefined}
        aria-describedby={described}
        onChange={(event) => { onFilesChange?.(Array.from(event.target.files || [])); onChange?.(event) }}
        className="box-border w-full min-w-0 max-w-full min-h-11 text-ink font-normal text-[.875rem] leading-[1.5] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus file:min-h-11 file:py-2 file:px-4 file:mr-3 file:border-0 file:rounded-pill file:bg-raised file:shadow-raised file:text-ink file:font-semibold file:text-[.875rem] file:leading-[1.5] file:cursor-pointer"
      />
      {error
        ? <FieldError id={`${id}-description`}>{error}</FieldError>
        : hint && <FieldDescription id={`${id}-description`}>{hint}</FieldDescription>}
    </div>
  )
}

export { FileUpload }
