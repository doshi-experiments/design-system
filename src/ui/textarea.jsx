import { cn } from "@/ui/cn"
import { inputClasses } from "@/ui/input"

// From `shadcn add textarea` (base-nova, 4.23.0), restyled to Felt as the old text field class
// draws a textarea: Input's pressed-in well, several lines tall, resizing vertically.
function Textarea({ className, ...props }) {
  return <textarea data-slot="textarea" className={cn(inputClasses, "placeholder:text-ink-secondary placeholder:opacity-100", className)} {...props} />
}

export { Textarea }
