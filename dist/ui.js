// src/ui/cn.js
import { clsx } from "clsx";
import { extendTailwindMerge, validators } from "tailwind-merge";

// src/tailwind-theme.js
var themeTokens = {
  color: {
    page: "surface-page",
    raised: "surface-raised",
    overlay: "surface-overlay",
    inset: "surface-inset",
    ink: "text",
    "ink-secondary": "text-secondary",
    "ink-disabled": "text-disabled",
    "ink-inverse": "text-inverse",
    line: "border",
    stitch: "stitch",
    selection: "selection",
    link: "action-link",
    focus: "focus",
    "chart-1": "chart-1",
    "chart-2": "chart-2",
    "chart-3": "chart-3",
    "chart-4": "chart-4",
    "ramp-1": "ramp-1",
    "ramp-2": "ramp-2",
    "ramp-3": "ramp-3",
    "ramp-4": "ramp-4",
    "ramp-5": "ramp-5",
    "amount-in": "amount-in",
    "amount-out": "amount-out"
  },
  font: { sans: "font-body", mono: "font-mono" },
  radius: { pill: "radius-pill", control: "radius-control", container: "radius-container", dialog: "radius-dialog" },
  shadow: { raised: "shadow-raised", pressed: "shadow-pressed", overlay: "shadow-overlay", signal: "shadow-signal", "signal-pressed": "shadow-signal-pressed" },
  // Tailwind's own 4px --spacing already is Felt's scale; these are the density-driven sizes.
  spacing: { target: "control-target", control: "control-height", "control-compact": "control-compact-height", panel: "panel-padding", cell: "cell-padding" },
  container: { measure: "measure", page: "page-width" },
  ease: { felt: "ease", spring: "ease-spring" }
};
var typeScale = {
  caption: { size: "text-caption", leading: "1.5", tracking: "normal" },
  body: { size: "text-body", leading: "1.55", tracking: "normal" },
  card: { size: "text-card", leading: "1.4", tracking: "-.01em" },
  section: { size: "text-section", leading: "1.2", tracking: "-.02em" },
  title: { size: "text-title", leading: "1.15", tracking: "-.025em" },
  large: { size: "text-large", leading: "1.1", tracking: "-.03em" },
  hero: { size: "text-hero", leading: "1.05", tracking: "-.04em" },
  display: { size: "text-display", leading: "1.05", tracking: "-.045em" }
};
var durations = { fast: "duration-fast", base: "duration-base", slow: "duration-slow" };
var tones = ["success", "warning", "error", "info"];

// src/ui/cn.js
var names = (entries) => Object.keys(entries);
var twMerge = extendTailwindMerge({
  override: {
    classGroups: {
      "shadow-color": [{ shadow: [validators.isArbitraryVariable, validators.isArbitraryValue] }]
    }
  },
  extend: {
    theme: {
      color: names(themeTokens.color),
      font: names(themeTokens.font),
      text: names(typeScale),
      radius: names(themeTokens.radius),
      shadow: names(themeTokens.shadow),
      spacing: names(themeTokens.spacing),
      container: names(themeTokens.container),
      ease: names(themeTokens.ease)
    },
    classGroups: {
      duration: [{ duration: names(durations) }],
      "felt-surface": ["raised", "pressed"],
      "felt-fill": ["signal", "signal-hover", "signal-pressed", "signal-solid", ...tones.map((tone) => `tone-${tone}`)]
    }
  }
});
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// src/ui/button.jsx
import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva } from "class-variance-authority";

// src/ui/button-classes.js
var buttonClasses = {
  base: "inline-flex items-center justify-center gap-2 min-h-control min-w-target rounded-pill border border-transparent px-5 py-2.5 font-semibold cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus motion-safe:transition-[translate,box-shadow,background-color] motion-safe:not-data-disabled:active:translate-y-px data-disabled:cursor-not-allowed data-disabled:border-transparent data-disabled:bg-inset data-disabled:bg-none data-disabled:text-ink-disabled data-disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  variant: {
    default: "raised not-data-disabled:active:shadow-pressed",
    // The raised pill again, filling with the selection colour on hover like ghost and danger.
    secondary: "raised not-data-disabled:hover:bg-selection not-data-disabled:active:shadow-pressed",
    primary: "signal shadow-signal not-data-disabled:hover:signal-hover not-data-disabled:active:signal-pressed not-data-disabled:active:shadow-signal-pressed",
    danger: "tone-error border-current not-data-disabled:hover:bg-selection not-data-disabled:active:shadow-pressed",
    ghost: "bg-transparent action-link not-data-disabled:hover:bg-selection not-data-disabled:active:shadow-pressed",
    // Signal-coloured, underlined text with the full target. It never fills, even on hover.
    link: "bg-transparent action-link underline underline-offset-[.2em] not-data-disabled:hover:decoration-2 not-data-disabled:active:shadow-pressed"
  },
  size: {
    default: "",
    // A shorter pill for dense layouts. The ::after keeps the full target as the hit area.
    small: "relative min-h-control-compact px-4 py-1.5 leading-[1.25] after:absolute after:inset-x-0 after:top-1/2 after:h-[max(100%,var(--ds-control-target))] after:-translate-y-1/2",
    // A round button the size of the target, for a single icon. It needs an aria-label.
    icon: "size-target p-0 [&_svg]:size-5"
  }
};

// src/ui/button.jsx
import { jsx } from "react/jsx-runtime";
var buttonVariants = cva(buttonClasses.base, {
  variants: { variant: buttonClasses.variant, size: buttonClasses.size },
  defaultVariants: {
    variant: "default",
    size: "default"
  }
});
var Button = React.forwardRef(function Button2({ className, variant, size, loading = false, disabled = false, ...props }, ref) {
  return /* @__PURE__ */ jsx(
    ButtonPrimitive,
    {
      ...props,
      ref,
      "data-slot": "button",
      className: cn(buttonVariants({ variant, size, className })),
      disabled: disabled || loading,
      "aria-busy": loading || void 0
    }
  );
});

// src/ui/toggle.jsx
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { cva as cva2 } from "class-variance-authority";
import { jsx as jsx2 } from "react/jsx-runtime";
var toggleVariants = cva2(
  "relative inline-flex items-center justify-center gap-1.5 min-h-control px-3.5 py-2 border border-transparent rounded-pill bg-transparent text-ink-secondary font-semibold text-caption leading-[1.25] whitespace-nowrap cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus not-data-pressed:not-data-disabled:hover:bg-inset data-disabled:cursor-not-allowed aria-busy:cursor-progress aria-busy:opacity-70",
  {
    variants: {
      tone: {
        default: "data-pressed:text-ink data-pressed:pressed",
        error: "data-pressed:tone-error data-pressed:border-[color-mix(in_srgb,var(--ds-error-text)_30%,transparent)] data-pressed:shadow-none",
        warning: "data-pressed:tone-warning data-pressed:border-[color-mix(in_srgb,var(--ds-warning-text)_30%,transparent)] data-pressed:shadow-none",
        success: "data-pressed:tone-success data-pressed:border-[color-mix(in_srgb,var(--ds-success-text)_30%,transparent)] data-pressed:shadow-none",
        info: "data-pressed:tone-info data-pressed:border-[color-mix(in_srgb,var(--ds-info-text)_30%,transparent)] data-pressed:shadow-none"
      },
      size: {
        default: "",
        // The ::after keeps the full target as the hit area. The line height is restated because
        // cn() drops the base leading once a font size follows it.
        small: "min-h-control-compact px-2.5 py-1 text-[.8125rem] leading-[1.25] after:absolute after:inset-x-0 after:top-1/2 after:h-[max(100%,var(--ds-control-target))] after:-translate-y-1/2"
      }
    },
    defaultVariants: {
      tone: "default",
      size: "default"
    }
  }
);
function Toggle({ className, tone, size, loading = false, disabled = false, ...props }) {
  return /* @__PURE__ */ jsx2(
    TogglePrimitive,
    {
      ...props,
      "data-slot": "toggle",
      className: cn(toggleVariants({ tone, size, className })),
      disabled: disabled || loading,
      "aria-busy": loading || void 0
    }
  );
}

// src/ui/badge.jsx
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva as cva3 } from "class-variance-authority";
var badgeVariants = cva3(
  "inline-flex items-center w-fit px-[9px] py-[3px] border-0 rounded-pill font-semibold text-[.6875rem] leading-[1.5]",
  {
    variants: {
      tone: {
        default: "text-ink-secondary bg-inset",
        success: "tone-success",
        warning: "tone-warning",
        error: "tone-error",
        info: "tone-info"
      }
    },
    defaultVariants: {
      tone: "default"
    }
  }
);
function Badge({ className, tone, render, ...props }) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps({ className: cn(badgeVariants({ tone }), className) }, props),
    render,
    state: { slot: "badge", tone }
  });
}

// src/ui/alert.jsx
import { cva as cva4 } from "class-variance-authority";
import { jsx as jsx3 } from "react/jsx-runtime";
var alertVariants = cva4(
  "px-5 py-4 border rounded-control font-normal text-[.9375rem] leading-[1.5] wrap-anywhere",
  {
    variants: {
      tone: {
        info: "tone-info border-[color-mix(in_srgb,var(--ds-info-icon)_35%,transparent)]",
        success: "tone-success border-[var(--ds-success-icon)]",
        warning: "tone-warning border-[var(--ds-warning-icon)]",
        error: "tone-error border-[var(--ds-error-icon)]"
      }
    },
    defaultVariants: {
      tone: "info"
    }
  }
);
function Alert({ className, tone = "info", role, ...props }) {
  return /* @__PURE__ */ jsx3(
    "div",
    {
      ...props,
      "data-slot": "alert",
      "data-tone": tone,
      role: role || (tone === "error" ? "alert" : "status"),
      className: cn(alertVariants({ tone }), className)
    }
  );
}
function AlertTitle({ className, ...props }) {
  return /* @__PURE__ */ jsx3("div", { "data-slot": "alert-title", className: cn("mb-1 font-semibold", className), ...props });
}
function AlertDescription({ className, ...props }) {
  return /* @__PURE__ */ jsx3("div", { "data-slot": "alert-description", className: cn("*:first:mt-0 *:last:mb-0", className), ...props });
}
function AlertAction({ className, ...props }) {
  return /* @__PURE__ */ jsx3("div", { "data-slot": "alert-action", className: cn("flex flex-wrap items-center gap-3 mt-3", className), ...props });
}

// src/ui/card.jsx
import { mergeProps as mergeProps2 } from "@base-ui/react/merge-props";
import { useRender as useRender2 } from "@base-ui/react/use-render";
import { cva as cva5 } from "class-variance-authority";
import { jsx as jsx4 } from "react/jsx-runtime";
var cardVariants = cva5("relative min-w-0 border-0", {
  variants: {
    variant: {
      default: "p-panel rounded-container raised stitched in-data-[slot=card]:rounded-control max-[380.98px]:p-[18px]",
      flat: "px-0 py-4 rounded-none bg-transparent"
    }
  },
  defaultVariants: {
    variant: "default"
  }
});
function Card({ className, variant = "default", render, ...props }) {
  return useRender2({
    defaultTagName: "div",
    props: mergeProps2({ className: cn(cardVariants({ variant }), className) }, props),
    render,
    state: { slot: "card", variant }
  });
}
function CardHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx4("div", { "data-slot": "card-header", className: cn("grid gap-1 pb-5", className), ...props });
}
function CardTitle({ className, render, ...props }) {
  return useRender2({
    defaultTagName: "h2",
    props: mergeProps2({ className: cn("m-0 text-ink font-medium text-card", className) }, props),
    render,
    state: { slot: "card-title" }
  });
}
function CardDescription({ className, ...props }) {
  return /* @__PURE__ */ jsx4("p", { "data-slot": "card-description", className: cn("m-0 text-ink-secondary text-caption", className), ...props });
}
function CardAction({ className, ...props }) {
  return /* @__PURE__ */ jsx4("div", { "data-slot": "card-action", className: cn("flex flex-wrap items-center gap-3", className), ...props });
}
function CardContent({ className, ...props }) {
  return /* @__PURE__ */ jsx4("div", { "data-slot": "card-content", className: cn("min-w-0", className), ...props });
}
function CardFooter({ className, ...props }) {
  return /* @__PURE__ */ jsx4("div", { "data-slot": "card-footer", className: cn("flex flex-wrap items-center gap-3 pt-5", className), ...props });
}

// src/ui/field.jsx
import { useMemo } from "react";
import { cva as cva6 } from "class-variance-authority";

// src/ui/label.jsx
import { jsx as jsx5 } from "react/jsx-runtime";
function Label({ className, ...props }) {
  return /* @__PURE__ */ jsx5("label", { "data-slot": "label", className: cn(className), ...props });
}

// src/ui/field.jsx
import { jsx as jsx6 } from "react/jsx-runtime";
function FieldSet({ className, ...props }) {
  return /* @__PURE__ */ jsx6(
    "fieldset",
    {
      "data-slot": "field-set",
      className: cn("min-w-0 m-0 mb-7 px-0 pt-6 pb-0 border-0 border-t-[1.5px] border-dashed border-stitch", className),
      ...props
    }
  );
}
function FieldLegend({ className, ...props }) {
  return /* @__PURE__ */ jsx6("legend", { "data-slot": "field-legend", className: cn("p-0 pr-2 text-ink font-semibold text-body leading-[1.4]", className), ...props });
}
function FieldGroup({ className, ...props }) {
  return /* @__PURE__ */ jsx6(
    "div",
    {
      "data-slot": "field-group",
      className: cn(
        "grid grid-cols-2 gap-x-3 gap-y-4 max-[380.98px]:grid-cols-1 *:data-[slot=field]:grid *:data-[slot=field]:grid-rows-subgrid *:data-[slot=field]:row-span-3 *:data-[slot=field]:gap-y-0 [&>[data-slot=field]>[data-slot=field-heading]]:[align-self:end]",
        className
      ),
      ...props
    }
  );
}
var fieldVariants = cva6("min-w-0 font-sans", {
  variants: {
    orientation: {
      vertical: "relative",
      choice: "*:data-[slot=field-description]:ml-8 *:data-[slot=field-description]:my-0 *:data-[slot=field-error]:ml-8 *:data-[slot=field-error]:my-0"
    }
  },
  defaultVariants: {
    orientation: "vertical"
  }
});
function Field({ className, orientation = "vertical", ...props }) {
  return /* @__PURE__ */ jsx6("div", { "data-slot": "field", "data-orientation": orientation, className: cn(fieldVariants({ orientation }), className), ...props });
}
function FieldHeading({ className, ...props }) {
  return /* @__PURE__ */ jsx6(
    "div",
    {
      "data-slot": "field-heading",
      className: cn("flex flex-wrap items-end gap-1 min-h-8 mb-1.5 text-ink-secondary text-[.8125rem] font-semibold *:data-[slot=help-trigger]:size-11 *:data-[slot=help-trigger]:bg-transparent *:data-[slot=help-trigger]:shadow-none *:data-[slot=help-trigger]:-my-1.5", className),
      ...props
    }
  );
}
var fieldLabelVariants = cva6("", {
  variants: {
    variant: {
      default: "block m-0 mb-1.5 text-ink-secondary font-semibold text-caption normal-nums",
      // Inside FieldHeading, which sets the type.
      heading: "flex-1 min-w-0",
      // Wraps a Checkbox: the whole 44px row is the target. A label hidden with sr-only keeps
      // the target square.
      choice: "relative flex items-center gap-3 min-h-target w-fit max-w-full text-ink font-medium text-[.9375rem] leading-[1.5] cursor-pointer has-disabled:text-ink-disabled has-disabled:cursor-not-allowed has-[>.sr-only]:min-w-target has-[>.sr-only]:justify-center"
    }
  },
  defaultVariants: {
    variant: "default"
  }
});
function FieldLabel({ className, variant = "default", ...props }) {
  return /* @__PURE__ */ jsx6(Label, { "data-slot": "field-label", className: cn(fieldLabelVariants({ variant }), className), ...props });
}
function FieldDescription({ className, ...props }) {
  return /* @__PURE__ */ jsx6(
    "p",
    {
      "data-slot": "field-description",
      className: cn(
        "mt-[5px] text-[.75rem] leading-[1.5] text-ink-secondary empty:hidden data-warning:text-[var(--ds-warning-text)]",
        "[[data-slot=field-set]>&]:flex [[data-slot=field-set]>&]:items-center [[data-slot=field-set]>&]:gap-2 [[data-slot=field-set]>&]:mt-0 [[data-slot=field-set]>&]:mb-4 [[data-slot=field-set]>&]:text-caption",
        className
      ),
      ...props
    }
  );
}
function FieldError({ className, children, errors, ...props }) {
  const content = useMemo(() => {
    if (children) return children;
    if (!errors?.length) return null;
    const unique = [...new Map(errors.map((error) => [error?.message, error])).values()];
    if (unique.length === 1) return unique[0]?.message;
    return /* @__PURE__ */ jsx6("ul", { className: "ml-4 flex list-disc flex-col gap-1", children: unique.map((error, index) => error?.message && /* @__PURE__ */ jsx6("li", { children: error.message }, index)) });
  }, [children, errors]);
  if (!content) return null;
  return /* @__PURE__ */ jsx6("p", { role: "alert", "data-slot": "field-error", className: cn("mt-[5px] text-[.75rem] leading-[1.5] text-[var(--ds-error-text)]", className), ...props, children: content });
}

// src/ui/input.jsx
import { Input as InputPrimitive } from "@base-ui/react/input";
import { jsx as jsx7 } from "react/jsx-runtime";
var inputClasses = "box-border w-full max-w-full min-w-0 min-h-[max(44px,var(--ds-control-height))] px-3.5 py-2.5 border border-line rounded-control text-ink pressed font-normal text-body leading-[1.4] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus aria-invalid:border-[var(--ds-error-text)] disabled:cursor-not-allowed disabled:text-ink-disabled";
function Input({ className, type, ...props }) {
  return /* @__PURE__ */ jsx7(
    InputPrimitive,
    {
      type,
      "data-slot": "input",
      className: cn(inputClasses, "placeholder:text-ink-secondary placeholder:opacity-100", className),
      ...props
    }
  );
}

// src/ui/input-group.jsx
import { jsx as jsx8 } from "react/jsx-runtime";
function InputGroup({ className, ...props }) {
  return /* @__PURE__ */ jsx8(
    "div",
    {
      "data-slot": "input-group",
      className: cn(
        "flex items-center gap-1.5 min-h-12 px-3.5 border border-line rounded-control pressed transition-[border-color,box-shadow] focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-focus has-[input[readonly]]:border-dashed has-[input[readonly]]:bg-transparent has-[input[aria-invalid=true]]:border-[var(--ds-error-text)]",
        className
      ),
      ...props
    }
  );
}
function InputGroupInput({ className, ...props }) {
  return /* @__PURE__ */ jsx8(
    "input",
    {
      "data-slot": "input-group-control",
      className: cn(
        "block w-full min-w-0 min-h-[46px] px-0 py-2 border-0 [outline:0] bg-transparent text-ink font-normal text-body tabular-nums focus-visible:[outline:0] read-only:text-ink-secondary",
        className
      ),
      ...props
    }
  );
}
function InputGroupAddon({ className, ...props }) {
  return /* @__PURE__ */ jsx8("span", { "data-slot": "input-group-addon", "aria-hidden": "true", className: cn("shrink-0 text-ink-secondary text-[.8125rem]", className), ...props });
}

// src/ui/native-select.jsx
import { jsx as jsx9 } from "react/jsx-runtime";
function NativeSelect({ className, ...props }) {
  return /* @__PURE__ */ jsx9(
    "select",
    {
      "data-slot": "native-select",
      className: cn(inputClasses, "cursor-pointer pr-2 [&_option]:text-ink [&_option]:bg-overlay", className),
      ...props
    }
  );
}
function NativeSelectOption(props) {
  return /* @__PURE__ */ jsx9("option", { "data-slot": "native-select-option", ...props });
}
function NativeSelectOptGroup(props) {
  return /* @__PURE__ */ jsx9("optgroup", { "data-slot": "native-select-optgroup", ...props });
}

// src/ui/checkbox.jsx
import * as React2 from "react";
import { jsx as jsx10 } from "react/jsx-runtime";
var Checkbox = React2.forwardRef(function Checkbox2({ className, indeterminate = false, onCheckedChange, onChange, ...props }, forwardedRef) {
  const ref = React2.useRef(null);
  React2.useImperativeHandle(forwardedRef, () => ref.current);
  React2.useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return /* @__PURE__ */ jsx10(
    "input",
    {
      ...props,
      ref,
      type: "checkbox",
      "data-slot": "checkbox",
      className: cn("size-5 shrink-0 m-0 accent-signal cursor-[inherit] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus", className),
      onChange: (event) => {
        onCheckedChange?.(event.target.checked);
        onChange?.(event);
      }
    }
  );
});

// src/ui/popover.jsx
import * as React3 from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { jsx as jsx11, jsxs } from "react/jsx-runtime";
function Popover(props) {
  return /* @__PURE__ */ jsx11(PopoverPrimitive.Root, { "data-slot": "popover", ...props });
}
function PopoverTrigger(props) {
  return /* @__PURE__ */ jsx11(PopoverPrimitive.Trigger, { "data-slot": "popover-trigger", ...props });
}
function PopoverContent({ className, side, align, sideOffset = 8, children, ...props }) {
  return /* @__PURE__ */ jsx11(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsx11(PopoverPrimitive.Positioner, { positionMethod: "fixed", side, align, sideOffset, className: "z-100", children: /* @__PURE__ */ jsx11(
    PopoverPrimitive.Popup,
    {
      "data-slot": "popover-content",
      className: cn(
        "max-w-[min(28rem,var(--available-width))] max-h-(--available-height) overflow-auto p-panel border-0 rounded-container bg-overlay text-ink shadow-overlay font-normal text-body leading-[1.5] text-left tracking-normal normal-case whitespace-normal",
        className
      ),
      ...props,
      children
    }
  ) }) });
}
function PopoverTitle({ className, ...props }) {
  return /* @__PURE__ */ jsx11(PopoverPrimitive.Title, { "data-slot": "popover-title", className: cn("m-0 mb-2 text-[1.125rem]", className), ...props });
}
function PopoverDescription({ className, ...props }) {
  return /* @__PURE__ */ jsx11(PopoverPrimitive.Description, { "data-slot": "popover-description", className: cn("m-0 mb-4", className), ...props });
}
function PopoverClose({ className, ...props }) {
  return /* @__PURE__ */ jsx11(PopoverPrimitive.Close, { "data-slot": "popover-close", className: cn(buttonVariants(), className), ...props });
}
function HelpPopover({ label = "More information", title, children, className }) {
  const [open, setOpen] = React3.useState(false);
  const restoringFocus = React3.useRef(false);
  return /* @__PURE__ */ jsxs(Popover, { open, onOpenChange: (next) => {
    restoringFocus.current = !next;
    setOpen(next);
  }, children: [
    /* @__PURE__ */ jsx11(
      PopoverTrigger,
      {
        "data-slot": "help-trigger",
        "aria-label": label,
        openOnHover: true,
        className: cn(
          "inline-grid place-items-center shrink-0 size-target border-0 rounded-[50%] p-0 font-semibold text-[1rem] leading-[normal] bg-raised text-ink-secondary shadow-raised cursor-help focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus",
          className
        ),
        onFocus: (event) => {
          if (restoringFocus.current) {
            restoringFocus.current = false;
            return;
          }
          if (event.target.matches(":focus-visible")) setOpen(true);
        },
        children: "i"
      }
    ),
    /* @__PURE__ */ jsxs(PopoverContent, { "data-help-popup": "", children: [
      /* @__PURE__ */ jsx11(PopoverTitle, { children: title }),
      /* @__PURE__ */ jsx11(PopoverDescription, { children }),
      /* @__PURE__ */ jsx11(PopoverClose, { children: "Close" })
    ] })
  ] });
}

// src/ui/slider.jsx
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { jsx as jsx12, jsxs as jsxs2 } from "react/jsx-runtime";
function Slider({ className, thumbProps, ...props }) {
  return /* @__PURE__ */ jsx12(SliderPrimitive.Root, { "data-slot": "slider", className: cn("min-w-0", className), ...props, children: /* @__PURE__ */ jsx12(SliderPrimitive.Control, { "data-slot": "slider-control", className: "flex items-center w-full h-11 touch-none select-none cursor-pointer", children: /* @__PURE__ */ jsxs2(SliderPrimitive.Track, { "data-slot": "slider-track", className: "h-2 w-full rounded-pill pressed", children: [
    /* @__PURE__ */ jsx12(SliderPrimitive.Indicator, { "data-slot": "slider-range", className: "h-full rounded-pill [background:var(--ds-action-gradient)]" }),
    /* @__PURE__ */ jsx12(
      SliderPrimitive.Thumb,
      {
        "data-slot": "slider-thumb",
        className: "box-border size-[26px] border-3 border-[#FFFFFF] rounded-[50%] [background:var(--ds-action-gradient)] shadow-[0_0_0_1px_rgba(38,38,36,.18),0_6px_12px_-4px_rgba(0,0,0,.45)] before:absolute before:-inset-3 before:content-[''] has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus",
        ...thumbProps
      }
    )
  ] }) }) });
}

// src/ui/select.jsx
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cva as cva7 } from "class-variance-authority";

// src/ui/icons.jsx
import { jsx as jsx13, jsxs as jsxs3 } from "react/jsx-runtime";
var stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
function ChevronIcon(props) {
  return /* @__PURE__ */ jsx13("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": "true", ...props, children: /* @__PURE__ */ jsx13("path", { d: "M3.5 6l4.5 4.5L12.5 6", ...stroke }) });
}
function CheckIcon(props) {
  return /* @__PURE__ */ jsx13("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": "true", ...props, children: /* @__PURE__ */ jsx13("path", { d: "M3 8.5l3.2 3L13 4.5", ...stroke, strokeWidth: 2.2 }) });
}
function CalendarIcon(props) {
  return /* @__PURE__ */ jsxs3("svg", { viewBox: "0 0 16 16", width: "15", height: "15", "aria-hidden": "true", ...props, children: [
    /* @__PURE__ */ jsx13("rect", { x: "2", y: "3.5", width: "12", height: "10.5", rx: "2.5", ...stroke, strokeWidth: 1.6 }),
    /* @__PURE__ */ jsx13("path", { d: "M2.5 7h11M5.5 2v3M10.5 2v3", ...stroke, strokeWidth: 1.6 })
  ] });
}
function PreviousIcon(props) {
  return /* @__PURE__ */ jsx13("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": "true", ...props, children: /* @__PURE__ */ jsx13("path", { d: "M10 3.5 5.5 8l4.5 4.5", ...stroke }) });
}
function NextIcon(props) {
  return /* @__PURE__ */ jsx13("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": "true", ...props, children: /* @__PURE__ */ jsx13("path", { d: "M6 3.5 10.5 8 6 12.5", ...stroke }) });
}
function CloseIcon(props) {
  return /* @__PURE__ */ jsx13("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": "true", ...props, children: /* @__PURE__ */ jsx13("path", { d: "M4 4l8 8M12 4l-8 8", ...stroke }) });
}
var smallIconButtonClasses = "relative box-border inline-grid place-items-center flex-none size-8 p-0 border-0 rounded-[50%] bg-transparent text-ink cursor-pointer not-disabled:hover:bg-selection focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-ink-disabled after:absolute after:left-1/2 after:top-1/2 after:size-target after:-translate-1/2 after:rounded-[50%]";

// src/ui/menu-classes.js
var menuClasses = {
  popup: "box-border p-1.5 rounded-control bg-overlay text-ink shadow-overlay outline-none font-normal text-body leading-[1.4]",
  item: "flex items-center min-h-target rounded-[10px] cursor-pointer outline-none font-medium data-highlighted:bg-selection data-disabled:text-ink-disabled data-disabled:cursor-not-allowed",
  separator: "h-0 mx-1 my-1.5 border-0 border-t-[1.5px] border-dashed border-stitch",
  groupLabel: "px-3 pt-1 pb-1.5 text-[.75rem] font-bold text-ink-secondary"
};

// src/ui/select.jsx
import { jsx as jsx14, jsxs as jsxs4 } from "react/jsx-runtime";
function Select(props) {
  return /* @__PURE__ */ jsx14(SelectPrimitive.Root, { "data-slot": "select", ...props });
}
function SelectGroup({ className, ...props }) {
  return /* @__PURE__ */ jsx14(SelectPrimitive.Group, { "data-slot": "select-group", className: cn("mt-1.5 pt-1.5 border-t-[1.5px] border-dashed border-stitch", className), ...props });
}
function SelectLabel({ className, ...props }) {
  return /* @__PURE__ */ jsx14(SelectPrimitive.GroupLabel, { "data-slot": "select-label", className: cn(menuClasses.groupLabel, className), ...props });
}
function SelectValue({ className, ...props }) {
  return /* @__PURE__ */ jsx14(SelectPrimitive.Value, { "data-slot": "select-value", className: cn("min-w-0 overflow-hidden text-ellipsis whitespace-nowrap", className), ...props });
}
var selectTriggerVariants = cva7(
  "box-border flex items-center justify-between gap-2.5 w-full min-h-[max(44px,var(--ds-control-height))] py-1.5 pr-3 pl-3.5 border border-line rounded-control text-ink font-normal text-body leading-[1.4] text-left cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus data-disabled:cursor-not-allowed data-disabled:text-ink-disabled",
  {
    variants: {
      variant: {
        field: "pressed",
        quiet: "w-auto max-w-full gap-1.5 px-2 bg-transparent border-transparent font-medium hover:bg-inset hover:border-line data-popup-open:bg-inset data-popup-open:border-line"
      },
      size: {
        default: "",
        small: "relative min-h-control-compact py-1 pr-2.5 pl-3 text-caption leading-[1.4] after:absolute after:inset-x-0 after:top-1/2 after:h-[max(100%,var(--ds-control-target))] after:-translate-y-1/2"
      }
    },
    compoundVariants: [{ variant: "quiet", size: "small", className: "px-2" }],
    defaultVariants: {
      variant: "field",
      size: "default"
    }
  }
);
function SelectTrigger({ className, variant, size, children, ...props }) {
  return /* @__PURE__ */ jsxs4(SelectPrimitive.Trigger, { "data-slot": "select-trigger", className: cn(selectTriggerVariants({ variant, size }), className), ...props, children: [
    children,
    /* @__PURE__ */ jsx14(ChevronIcon, { className: "flex-none text-ink-secondary" })
  ] });
}
function SelectContent({ className, children, align = "start", sideOffset = 6, ...props }) {
  return /* @__PURE__ */ jsx14(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsx14(SelectPrimitive.Positioner, { className: "z-210", align, sideOffset, alignItemWithTrigger: false, children: /* @__PURE__ */ jsx14(
    SelectPrimitive.Popup,
    {
      "data-slot": "select-content",
      className: cn(menuClasses.popup, "min-w-(--anchor-width) max-h-[min(360px,var(--available-height))] overflow-y-auto", className),
      ...props,
      children: /* @__PURE__ */ jsx14(SelectPrimitive.List, { children })
    }
  ) }) });
}
function SelectItem({ className, children, ...props }) {
  return /* @__PURE__ */ jsxs4(
    SelectPrimitive.Item,
    {
      "data-slot": "select-item",
      className: cn(menuClasses.item, "justify-between gap-4 px-3 whitespace-nowrap data-selected:font-bold", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx14(SelectPrimitive.ItemText, { children }),
        /* @__PURE__ */ jsx14(SelectPrimitive.ItemIndicator, { className: "flex action-link", children: /* @__PURE__ */ jsx14(CheckIcon, {}) })
      ]
    }
  );
}
function SelectSeparator({ className, ...props }) {
  return /* @__PURE__ */ jsx14(SelectPrimitive.Separator, { "data-slot": "select-separator", className: cn(menuClasses.separator, className), ...props });
}

// src/ui/dropdown-menu.jsx
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { jsx as jsx15, jsxs as jsxs5 } from "react/jsx-runtime";
function DropdownMenu(props) {
  return /* @__PURE__ */ jsx15(MenuPrimitive.Root, { "data-slot": "dropdown-menu", ...props });
}
function DropdownMenuTrigger({ className, variant, size, loading = false, disabled = false, children, ...props }) {
  return /* @__PURE__ */ jsxs5(
    MenuPrimitive.Trigger,
    {
      "data-slot": "dropdown-menu-trigger",
      className: cn(buttonVariants({ variant, size }), "gap-1.5 pl-4 pr-3 data-popup-open:bg-inset data-popup-open:bg-none data-popup-open:shadow-pressed", className),
      disabled: disabled || loading,
      "aria-busy": loading || void 0,
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx15(ChevronIcon, {})
      ]
    }
  );
}
function DropdownMenuContent({ className, align = "end", sideOffset = 6, children, ...props }) {
  return /* @__PURE__ */ jsx15(MenuPrimitive.Portal, { children: /* @__PURE__ */ jsx15(MenuPrimitive.Positioner, { className: "z-210", align, sideOffset, children: /* @__PURE__ */ jsx15(MenuPrimitive.Popup, { "data-slot": "dropdown-menu-content", className: cn(menuClasses.popup, "min-w-[180px]", className), ...props, children }) }) });
}
function DropdownMenuGroup(props) {
  return /* @__PURE__ */ jsx15(MenuPrimitive.Group, { "data-slot": "dropdown-menu-group", ...props });
}
function DropdownMenuLabel({ className, ...props }) {
  return /* @__PURE__ */ jsx15(MenuPrimitive.GroupLabel, { "data-slot": "dropdown-menu-label", className: cn(menuClasses.groupLabel, className), ...props });
}
function DropdownMenuItem({ className, ...props }) {
  return /* @__PURE__ */ jsx15(MenuPrimitive.Item, { "data-slot": "dropdown-menu-item", className: cn(menuClasses.item, "px-3.5", className), ...props });
}
function DropdownMenuSeparator({ className, ...props }) {
  return /* @__PURE__ */ jsx15(MenuPrimitive.Separator, { "data-slot": "dropdown-menu-separator", className: cn(menuClasses.separator, className), ...props });
}

// src/ui/dialog.jsx
import * as React4 from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { jsx as jsx16, jsxs as jsxs6 } from "react/jsx-runtime";
var DialogOrigin = React4.createContext(void 0);
function currentFocus() {
  let element = document.activeElement;
  for (let popup; popup = element?.closest('[role="menu"], [role="listbox"]'); ) {
    const trigger = popup.id && document.querySelector(`[aria-controls="${CSS.escape(popup.id)}"]`);
    if (!trigger || popup.contains(trigger)) break;
    element = trigger;
  }
  return element;
}
function Dialog({ dismissible = true, onOpenChange, ...props }) {
  const origin = React4.useRef(null);
  const wasOpen = React4.useRef(false);
  const { open } = props;
  if (open && !wasOpen.current && typeof document !== "undefined") origin.current = currentFocus();
  wasOpen.current = !!open;
  return /* @__PURE__ */ jsx16(DialogOrigin.Provider, { value: open === void 0 ? void 0 : origin, children: /* @__PURE__ */ jsx16(
    DialogPrimitive.Root,
    {
      "data-slot": "dialog",
      disablePointerDismissal: !dismissible,
      onOpenChange: (next, details) => {
        if (!dismissible && !next && ["escape-key", "outside-press"].includes(details.reason)) {
          details.cancel();
          return;
        }
        onOpenChange?.(next, details);
      },
      ...props
    }
  ) });
}
function DialogTrigger(props) {
  return /* @__PURE__ */ jsx16(DialogPrimitive.Trigger, { "data-slot": "dialog-trigger", ...props });
}
function DialogClose({ className, ...props }) {
  return /* @__PURE__ */ jsx16(DialogPrimitive.Close, { "data-slot": "dialog-close", className: cn(buttonVariants({ variant: "secondary" }), className), ...props });
}
function DialogContent({ className, children, initialFocus, finalFocus, ...props }) {
  const origin = React4.useContext(DialogOrigin);
  return /* @__PURE__ */ jsxs6(DialogPrimitive.Portal, { children: [
    /* @__PURE__ */ jsx16(DialogPrimitive.Backdrop, { "data-slot": "dialog-overlay", className: "fixed inset-0 z-200 bg-[rgba(38,38,36,.5)]" }),
    /* @__PURE__ */ jsx16(DialogPrimitive.Viewport, { "data-slot": "dialog-viewport", className: "fixed inset-0 z-201 grid place-items-center overflow-auto overscroll-contain box-border p-5 max-[380.98px]:p-3", children: /* @__PURE__ */ jsx16(
      DialogPrimitive.Popup,
      {
        "data-slot": "dialog-content",
        initialFocus,
        finalFocus: finalFocus ?? origin,
        className: cn(
          "box-border max-w-full w-[36rem] max-h-[calc(100dvh-40px)] overflow-auto p-panel border-0 rounded-dialog bg-overlay text-ink shadow-overlay font-normal text-body max-[380.98px]:max-h-[calc(100dvh-24px)] max-[380.98px]:p-5",
          className
        ),
        ...props,
        children
      }
    ) })
  ] });
}
function DialogTitle({ className, ...props }) {
  return /* @__PURE__ */ jsx16(DialogPrimitive.Title, { "data-slot": "dialog-title", className: cn("m-0 mb-3 font-medium text-section leading-[1.2] tracking-[-.025em] wrap-anywhere", className), ...props });
}
function DialogDescription({ className, ...props }) {
  return /* @__PURE__ */ jsx16(DialogPrimitive.Description, { "data-slot": "dialog-description", className: cn("m-0 mb-5 text-ink-secondary", className), ...props });
}
function DialogBody({ className, ...props }) {
  return /* @__PURE__ */ jsx16("div", { "data-slot": "dialog-body", className: cn("min-w-0 wrap-anywhere", className), ...props });
}
function DialogFooter({ className, ...props }) {
  return /* @__PURE__ */ jsx16("div", { "data-slot": "dialog-footer", className: cn("flex flex-wrap items-center justify-end gap-3 mt-6", className), ...props });
}

// src/ui/combobox.jsx
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { jsx as jsx17 } from "react/jsx-runtime";
function Combobox(props) {
  return /* @__PURE__ */ jsx17(ComboboxPrimitive.Root, { "data-slot": "combobox", ...props });
}
function ComboboxInput({ className, ...props }) {
  return /* @__PURE__ */ jsx17(ComboboxPrimitive.Input, { "data-slot": "combobox-input", className: cn(inputClasses, "placeholder:text-ink-secondary placeholder:opacity-100", className), ...props });
}
function ComboboxContent({ className, children, align = "start", sideOffset = 4, ...props }) {
  return /* @__PURE__ */ jsx17(ComboboxPrimitive.Portal, { children: /* @__PURE__ */ jsx17(ComboboxPrimitive.Positioner, { className: "z-210", align, sideOffset, children: /* @__PURE__ */ jsx17(
    ComboboxPrimitive.Popup,
    {
      "data-slot": "combobox-content",
      className: cn(menuClasses.popup, "min-w-(--anchor-width) max-w-(--available-width) max-h-[min(360px,var(--available-height))] overflow-y-auto", className),
      ...props,
      children
    }
  ) }) });
}
function ComboboxList(props) {
  return /* @__PURE__ */ jsx17(ComboboxPrimitive.List, { "data-slot": "combobox-list", ...props });
}
function ComboboxItem({ className, ...props }) {
  return /* @__PURE__ */ jsx17(ComboboxPrimitive.Item, { "data-slot": "combobox-item", className: cn(menuClasses.item, "px-3 data-selected:font-bold", className), ...props });
}
function ComboboxEmpty({ className, ...props }) {
  return /* @__PURE__ */ jsx17(ComboboxPrimitive.Empty, { "data-slot": "combobox-empty", className: cn("px-3 py-2.5 text-ink-secondary empty:hidden", className), ...props });
}

// src/ui/table.jsx
import { jsx as jsx18 } from "react/jsx-runtime";
function Table({ className, label = "Results table", maxHeight, containerClassName, busy = false, ...props }) {
  return /* @__PURE__ */ jsx18(
    "div",
    {
      "data-slot": "table-container",
      tabIndex: 0,
      role: "region",
      "aria-label": props["aria-label"] || label,
      "aria-busy": busy || void 0,
      style: maxHeight ? { maxHeight } : void 0,
      className: cn(
        "max-w-full overflow-auto border-0 rounded-container bg-raised shadow-raised in-data-[slot=card]:rounded-control focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus",
        containerClassName
      ),
      children: /* @__PURE__ */ jsx18("table", { "data-slot": "table", className: cn("w-full border-collapse font-normal text-caption leading-[1.5] tabular-nums", className), ...props })
    }
  );
}
function TableHeader(props) {
  return /* @__PURE__ */ jsx18("thead", { "data-slot": "table-header", ...props });
}
function TableBody({ className, ...props }) {
  return /* @__PURE__ */ jsx18("tbody", { "data-slot": "table-body", className: cn("[&>tr:hover]:bg-selection", className), ...props });
}
function TableFooter(props) {
  return /* @__PURE__ */ jsx18("tfoot", { "data-slot": "table-footer", ...props });
}
function TableRow(props) {
  return /* @__PURE__ */ jsx18("tr", { "data-slot": "table-row", ...props });
}
var cellClasses = "px-4 py-3 border-b-[1.5px] border-dashed border-stitch whitespace-nowrap";
function TableHead({ className, ...props }) {
  return /* @__PURE__ */ jsx18("th", { "data-slot": "table-head", className: cn(cellClasses, "sticky top-0 bg-raised font-semibold text-ink-secondary text-left", className), ...props });
}
function TableCell({ className, ...props }) {
  return /* @__PURE__ */ jsx18("td", { "data-slot": "table-cell", className: cn(cellClasses, className), ...props });
}
function TableCaption({ className, ...props }) {
  return /* @__PURE__ */ jsx18("caption", { "data-slot": "table-caption", className: cn("p-4 text-left text-ink-secondary", className), ...props });
}
function TableEmpty({ className, colSpan = 1, children = "No rows to show.", ...props }) {
  return /* @__PURE__ */ jsx18(TableRow, { children: /* @__PURE__ */ jsx18(TableCell, { colSpan, className: cn("whitespace-normal text-center px-5 py-8 text-ink-secondary", className), ...props, children }) });
}

// src/ui/empty.jsx
import { jsx as jsx19 } from "react/jsx-runtime";
function Empty({ className, ...props }) {
  return /* @__PURE__ */ jsx19("div", { "data-slot": "empty", className: cn("px-5 py-8 text-left text-ink font-sans", className), ...props });
}
function EmptyTitle({ className, ...props }) {
  return /* @__PURE__ */ jsx19("h2", { "data-slot": "empty-title", className: cn("m-0 mb-3 text-[1.25rem] font-bold", className), ...props });
}
function EmptyDescription({ className, ...props }) {
  return /* @__PURE__ */ jsx19("p", { "data-slot": "empty-description", className: cn("max-w-measure m-0 mb-5 text-ink-secondary leading-[1.6]", className), ...props });
}
function EmptyContent({ className, ...props }) {
  return /* @__PURE__ */ jsx19("div", { "data-slot": "empty-content", className: cn("flex flex-wrap items-center justify-start gap-3", className), ...props });
}

// src/ui/site-header.jsx
import * as React5 from "react";

// src/site-contract.js
var siteLinks = {
  home: { label: "Home", href: "https://rishabhdoshi.com/" },
  experiments: { label: "Experiments", href: "https://experiments.rishabhdoshi.com/" }
};
var titles = { portfolio: "Rishabh Doshi", experiments: "Experiments", visualizations: "Visualizations", calculator: "Calculators", game: "Mr. Shake", finance: "Finance", household: "Household" };
function projectTitle(project) {
  return titles[project] || String(project || "Rishabh Doshi");
}
var appearanceOptions = [["system", "System"], ["light", "Light"], ["dark", "Dark"]];
var siteHeaderClasses = {
  header: "box-border grid items-center gap-5 w-[calc(100%-2*clamp(16px,4vw,48px))] max-w-[calc(var(--ds-page-width)-2*clamp(16px,4vw,48px))] mx-auto mt-4 mb-0 py-1.5 pr-1.5 pl-[22px] rounded-pill raised font-sans font-normal text-body leading-[1.55] max-[640.98px]:grid-cols-[minmax(0,1fr)_auto] max-[640.98px]:[align-items:end] max-[640.98px]:gap-x-3 max-[640.98px]:gap-y-2 max-[640.98px]:p-2.5 max-[640.98px]:pl-[18px] max-[640.98px]:rounded-container",
  // Exactly one of each pair, since the static header has no class merging.
  withTitle: "grid-cols-[auto_minmax(0,1fr)_auto]",
  withoutTitle: "grid-cols-[minmax(0,1fr)_auto]",
  navigation: "flex items-center gap-4 min-w-0 max-[640.98px]:gap-3",
  link: "relative box-border inline-flex items-center justify-center min-h-11 min-w-11 text-ink-secondary font-medium text-body leading-[1.55] no-underline whitespace-nowrap after:content-[''] after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:rounded-[1px] after:bg-[var(--ds-action-primary)] after:scale-x-0 after:transition-transform after:duration-base after:ease-spring hover:text-ink hover:after:scale-x-100 aria-[current=page]:text-ink aria-[current=page]:after:scale-x-100 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus",
  project: "min-w-0 px-2 text-ink-secondary font-normal text-caption leading-[1.55] wrap-anywhere max-[640.98px]:col-start-1 max-[640.98px]:row-start-2 max-[640.98px]:p-0 max-[640.98px]:text-[.75rem]",
  appearance: "box-border flex items-center gap-2.5 w-auto min-w-0 max-w-full m-0 text-ink-secondary font-normal text-caption leading-[1.55] normal-case tracking-normal max-[640.98px]:col-start-2 max-[640.98px]:row-start-1 max-[640.98px]:flex-col max-[640.98px]:items-start max-[640.98px]:gap-1",
  appearanceWithTitle: "max-[640.98px]:row-end-3",
  appearanceWithoutTitle: "max-[640.98px]:row-end-auto",
  appearanceLabel: "block whitespace-nowrap max-[640.98px]:text-[.75rem]",
  appearanceSelect: "box-border block flex-none w-28 min-w-0 max-w-full min-h-11 px-3.5 py-2 border border-line rounded-pill text-ink pressed font-semibold text-body leading-[1.55] cursor-pointer appearance-auto [&_option]:text-ink [&_option]:bg-overlay focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus"
};

// src/ui/site-header.jsx
import { jsx as jsx20, jsxs as jsxs7 } from "react/jsx-runtime";
function AppearanceControl({ value = "system", onValueChange, className, withTitle = true }) {
  const labelId = React5.useId();
  return /* @__PURE__ */ jsxs7("label", { "data-slot": "appearance", className: cn(siteHeaderClasses.appearance, withTitle ? siteHeaderClasses.appearanceWithTitle : siteHeaderClasses.appearanceWithoutTitle, className), children: [
    /* @__PURE__ */ jsx20("span", { id: labelId, className: siteHeaderClasses.appearanceLabel, children: "Appearance" }),
    /* @__PURE__ */ jsx20("select", { className: siteHeaderClasses.appearanceSelect, "aria-labelledby": labelId, value, onChange: (event) => onValueChange?.(event.target.value), children: appearanceOptions.map(([option, label]) => /* @__PURE__ */ jsx20("option", { value: option, children: label }, option)) })
  ] });
}
function SiteHeader({ project = "portfolio", appearance = "system", onAppearanceChange, showProjectTitle = true, className }) {
  return /* @__PURE__ */ jsxs7("header", { "data-slot": "site-header", className: cn(siteHeaderClasses.header, showProjectTitle ? siteHeaderClasses.withTitle : siteHeaderClasses.withoutTitle, className), children: [
    /* @__PURE__ */ jsx20("nav", { className: siteHeaderClasses.navigation, "aria-label": "Global navigation", children: Object.entries(siteLinks).map(([name, link]) => /* @__PURE__ */ jsx20(
      "a",
      {
        className: siteHeaderClasses.link,
        href: link.href,
        "aria-current": name === "home" && project === "portfolio" || name === "experiments" && project === "experiments" ? "page" : void 0,
        children: link.label
      },
      name
    )) }),
    showProjectTitle && /* @__PURE__ */ jsx20("span", { className: siteHeaderClasses.project, children: projectTitle(project) }),
    /* @__PURE__ */ jsx20(AppearanceControl, { value: appearance, onValueChange: onAppearanceChange, withTitle: showProjectTitle })
  ] });
}

// src/ui/disclosure.jsx
import { jsx as jsx21 } from "react/jsx-runtime";
function Disclosure({ className, open, defaultOpen = false, ...props }) {
  return /* @__PURE__ */ jsx21(
    "details",
    {
      "data-slot": "disclosure",
      className: cn("overflow-hidden border-0 rounded-container bg-raised shadow-raised", className),
      ...open === void 0 ? { open: defaultOpen || void 0 } : { open },
      ...props
    }
  );
}
function DisclosureSummary({ className, ...props }) {
  return /* @__PURE__ */ jsx21(
    "summary",
    {
      "data-slot": "disclosure-summary",
      className: cn("box-border min-h-target px-5 py-4 cursor-pointer text-ink font-semibold text-[.9375rem] leading-[1.5] wrap-anywhere hover:bg-selection focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-focus", className),
      ...props
    }
  );
}
function DisclosureContent({ className, ...props }) {
  return /* @__PURE__ */ jsx21("div", { "data-slot": "disclosure-content", className: cn("px-5 pb-5 min-w-0 text-ink font-normal text-[.9375rem] leading-[1.6]", className), ...props });
}

// src/ui/number-stepper.jsx
import * as React6 from "react";
import { jsx as jsx22, jsxs as jsxs8 } from "react/jsx-runtime";
function NumberStepper({ label, value, min = 0, max = Infinity, step = 1, onValueChange, suffix, decreaseLabel, increaseLabel, className }) {
  const id = React6.useId();
  const key = "w-target min-w-target min-h-target p-2 text-[1.5rem]";
  return /* @__PURE__ */ jsxs8("div", { "data-slot": "number-stepper", role: "group", "aria-label": label, className: cn("flex items-center gap-2 shrink-0", className), children: [
    /* @__PURE__ */ jsx22(
      Button,
      {
        type: "button",
        className: key,
        "aria-label": decreaseLabel || `Decrease ${label}`,
        "aria-describedby": id,
        disabled: value <= min,
        onClick: () => onValueChange(Math.max(min, value - step)),
        children: "\u2212"
      }
    ),
    /* @__PURE__ */ jsxs8(
      "span",
      {
        id,
        "data-slot": "number-stepper-value",
        "aria-live": "polite",
        "aria-atomic": "true",
        className: "min-w-[2ch] text-center text-ink font-sans font-medium text-[1.625rem] leading-[1.2] tabular-nums",
        children: [
          value,
          suffix && /* @__PURE__ */ jsx22("small", { className: "block mt-1 text-ink-secondary font-normal text-[.75rem] leading-[1.4] normal-nums", children: suffix })
        ]
      }
    ),
    /* @__PURE__ */ jsx22(
      Button,
      {
        type: "button",
        className: key,
        "aria-label": increaseLabel || `Increase ${label}`,
        "aria-describedby": id,
        disabled: value >= max,
        onClick: () => onValueChange(Math.min(max, value + step)),
        children: "+"
      }
    )
  ] });
}

// src/ui/segmented-control.jsx
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { jsx as jsx23 } from "react/jsx-runtime";
function SegmentedControl({ options, value, onValueChange, label, size, className }) {
  return /* @__PURE__ */ jsx23(
    RadioGroup,
    {
      "data-slot": "segmented-control",
      "data-size": size,
      "aria-label": label || `Choose: ${options.map(([, text]) => text).join(", ")}`,
      value: String(options.findIndex(([option]) => option === value)),
      onValueChange: (index) => {
        const option = options[Number(index)];
        if (option) onValueChange(option[0]);
      },
      className: cn(
        "inline-flex flex-wrap gap-1.5 max-w-full p-[5px] rounded-[calc(var(--ds-control-target)/2+5px)] pressed data-[size=small]:rounded-[calc(var(--ds-control-compact-height)/2+5px)]",
        className
      ),
      children: options.map(([, text], index) => /* @__PURE__ */ jsx23(
        Radio.Root,
        {
          value: String(index),
          "data-slot": "segment",
          className: "inline-flex items-center justify-center min-h-target px-4 py-2 border border-transparent rounded-pill bg-transparent text-ink-secondary font-sans font-semibold text-caption leading-[normal] cursor-pointer not-data-checked:hover:text-ink data-checked:raised focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus in-data-[size=small]:relative in-data-[size=small]:min-h-control-compact in-data-[size=small]:leading-[1.25] in-data-[size=small]:px-3.5 in-data-[size=small]:py-1.5 in-data-[size=small]:after:absolute in-data-[size=small]:after:inset-x-0 in-data-[size=small]:after:top-1/2 in-data-[size=small]:after:h-[max(100%,var(--ds-control-target))] in-data-[size=small]:after:-translate-y-1/2",
          children: text
        },
        index
      ))
    }
  );
}

// src/ui/metric.jsx
import { jsx as jsx24, jsxs as jsxs9 } from "react/jsx-runtime";
function Metric({ label, value, note, help, tone, className }) {
  return /* @__PURE__ */ jsxs9(
    "div",
    {
      "data-slot": "metric",
      style: tone ? { "--ds-metric-accent": tone } : void 0,
      className: cn("min-w-0 border-0 border-t-[1.5px] border-dashed border-stitch rounded-none px-0 pt-4 pb-1 bg-transparent", className),
      children: [
        /* @__PURE__ */ jsxs9("div", { "data-slot": "metric-label", className: "flex gap-2 items-center justify-between min-h-8 font-sans font-semibold text-[.8125rem] leading-[1.4] text-ink-secondary *:data-[slot=help-trigger]:bg-transparent *:data-[slot=help-trigger]:shadow-none *:data-[slot=help-trigger]:-m-2", children: [
          /* @__PURE__ */ jsx24("span", { children: label }),
          help
        ] }),
        /* @__PURE__ */ jsx24("div", { "data-slot": "metric-value", className: "mt-2 font-sans font-medium text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.2] tracking-[-.03em] tabular-nums text-[var(--ds-metric-accent,var(--ds-text))] wrap-anywhere", children: value }),
        note && /* @__PURE__ */ jsx24("p", { "data-slot": "metric-note", className: "mt-2 mb-0 font-sans font-normal text-[.8125rem] leading-[1.5] text-ink-secondary", children: note })
      ]
    }
  );
}
function DataRow({ label, value, help, tone, strong = false, className }) {
  return /* @__PURE__ */ jsxs9("div", { "data-slot": "data-row", className: cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 border-b-[1.5px] border-dashed border-stitch font-sans font-normal text-caption leading-[1.5]", strong && "font-semibold", className), children: [
    /* @__PURE__ */ jsxs9("div", { "data-slot": "data-label", className: "flex items-center gap-1.5 text-ink-secondary min-w-0 flex-1 *:data-[slot=help-trigger]:bg-transparent *:data-[slot=help-trigger]:shadow-none *:data-[slot=help-trigger]:-my-2.5", children: [
      /* @__PURE__ */ jsx24("span", { children: label }),
      help
    ] }),
    /* @__PURE__ */ jsx24("div", { "data-slot": "data-value", className: "font-sans tabular-nums text-right wrap-anywhere", style: tone ? { color: tone } : void 0, children: value })
  ] });
}

// src/ui/page-header.jsx
import { jsx as jsx25, jsxs as jsxs10 } from "react/jsx-runtime";
function PageHeader({ eyebrow, title, description, actions, className }) {
  return /* @__PURE__ */ jsxs10("header", { "data-slot": "page-header", className: cn("flex flex-wrap items-center justify-between gap-6 pt-8 pb-10", className), children: [
    /* @__PURE__ */ jsxs10("div", { className: "min-w-0 max-w-[850px]", children: [
      eyebrow && /* @__PURE__ */ jsx25("p", { "data-slot": "page-eyebrow", className: "m-0 action-link font-sans font-semibold text-caption leading-[1.55] tracking-normal normal-case", children: eyebrow }),
      /* @__PURE__ */ jsx25("h1", { "data-slot": "page-title", className: "mt-2 mb-4 text-ink font-sans font-medium text-display leading-[1.05] tracking-[-.04em] text-balance", children: title }),
      description && /* @__PURE__ */ jsx25("p", { "data-slot": "page-description", className: "m-0 max-w-measure text-ink-secondary font-sans font-normal text-body leading-[1.55]", children: description })
    ] }),
    actions && /* @__PURE__ */ jsx25("div", { "data-slot": "page-actions", children: actions })
  ] });
}

// src/ui/numeric-field.jsx
import * as React7 from "react";
import { jsx as jsx26, jsxs as jsxs11 } from "react/jsx-runtime";
function NumericField({
  label,
  value,
  onValueChange,
  sanitize = (text) => text,
  parse = Number,
  format = String,
  step = 1,
  min,
  max,
  prefix,
  suffix,
  hint,
  badge,
  readOnly,
  help,
  compact = false,
  className
}) {
  const id = React7.useId();
  const [changed, setChanged] = React7.useState(false);
  const numeric = parse(value);
  const outside = String(value).trim() !== "" && (!Number.isFinite(numeric) || min !== void 0 && numeric < min || max !== void 0 && numeric > max);
  const message = outside ? `Enter a number${min !== void 0 ? ` from ${min}` : ""}${max !== void 0 ? ` up to ${max}` : ""}.` : changed ? "Numbers only \u2014 other characters were ignored." : hint;
  const bound = (number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, number));
  return /* @__PURE__ */ jsxs11(Field, { "data-compact": compact || void 0, className, children: [
    /* @__PURE__ */ jsxs11(FieldHeading, { className: compact ? "absolute size-px overflow-hidden [clip-path:inset(50%)] m-0" : void 0, children: [
      /* @__PURE__ */ jsx26(FieldLabel, { variant: "heading", htmlFor: id, children: label }),
      help,
      badge
    ] }),
    /* @__PURE__ */ jsxs11(InputGroup, { children: [
      prefix && /* @__PURE__ */ jsx26(InputGroupAddon, { children: prefix }),
      /* @__PURE__ */ jsx26(
        InputGroupInput,
        {
          id,
          type: "text",
          inputMode: "decimal",
          autoComplete: "off",
          value,
          readOnly,
          "aria-invalid": outside || void 0,
          "aria-describedby": message ? `${id}-hint` : void 0,
          onChange: (event) => {
            const raw = event.target.value;
            const clean = sanitize(raw);
            if (clean !== raw) event.target.value = clean;
            setChanged(clean !== raw);
            onValueChange(clean);
          },
          onKeyDown: (event) => {
            if (readOnly || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
            event.preventDefault();
            setChanged(false);
            const next = (Number.isFinite(numeric) ? numeric : 0) + (event.key === "ArrowUp" ? 1 : -1) * step * (event.shiftKey ? 10 : 1);
            onValueChange(format(bound(next)));
          }
        }
      ),
      suffix && /* @__PURE__ */ jsx26(InputGroupAddon, { children: suffix })
    ] }),
    /* @__PURE__ */ jsx26(FieldDescription, { id: `${id}-hint`, role: "status", "data-warning": changed || outside || void 0, children: message })
  ] });
}
function RangeField({ label, value, onValueChange, min = 0, max = 100, step = 1, prefix, suffix, sanitize, parse = Number, format = String, className }) {
  const id = React7.useId();
  const numeric = parse(value);
  const bounded = Math.min(max, Math.max(min, Number.isFinite(numeric) ? numeric : min));
  return /* @__PURE__ */ jsxs11("div", { "data-slot": "range-field", className: cn("grid grid-cols-[minmax(0,1fr)_minmax(100px,140px)] gap-x-5 gap-y-1 items-center py-2 min-w-0", className), children: [
    /* @__PURE__ */ jsx26("div", { id, className: "font-sans font-semibold text-caption leading-[1.5] text-ink-secondary", children: label }),
    /* @__PURE__ */ jsx26(
      Slider,
      {
        className: "col-start-1",
        min,
        max,
        step,
        value: bounded,
        onValueChange: (next) => onValueChange(format(Array.isArray(next) ? next[0] : next)),
        thumbProps: { "aria-labelledby": id }
      }
    ),
    /* @__PURE__ */ jsx26(
      NumericField,
      {
        className: "col-start-2 row-start-1 row-end-3",
        label: `${label} value`,
        value,
        onValueChange,
        min,
        max,
        step,
        prefix,
        suffix,
        sanitize,
        parse,
        format,
        compact: true
      }
    )
  ] });
}

// src/ui/app-shell.jsx
import { jsx as jsx27, jsxs as jsxs12 } from "react/jsx-runtime";
function AppShell({ brand, navigation = [], children, footer, actions, navigationLabel = "Main navigation", mainId = "main-content", className }) {
  return /* @__PURE__ */ jsxs12(
    "div",
    {
      "data-slot": "app-shell",
      className: cn(
        "box-border grid grid-cols-[232px_minmax(0,1fr)] min-h-dvh text-ink bg-page font-sans font-normal text-body leading-[1.55] max-[800.98px]:grid-cols-[minmax(0,1fr)]",
        className
      ),
      children: [
        /* @__PURE__ */ jsx27(
          "a",
          {
            "data-slot": "app-skip-link",
            href: `#${mainId}`,
            onClick: (event) => {
              event.preventDefault();
              document.getElementById(mainId)?.focus();
            },
            className: "fixed left-4 -top-[100px] z-300 py-3 px-5 bg-overlay action-link rounded-pill shadow-overlay focus:top-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus",
            children: "Skip to content"
          }
        ),
        /* @__PURE__ */ jsxs12(
          "aside",
          {
            "data-slot": "app-sidebar",
            className: "box-border flex flex-col gap-8 sticky top-0 h-dvh py-8 px-5 overflow-auto border-r-[1.5px] border-dashed border-stitch bg-page max-[800.98px]:static max-[800.98px]:h-auto max-[800.98px]:p-5 max-[800.98px]:gap-5 max-[800.98px]:border-r-0 max-[800.98px]:border-b-[1.5px] max-[800.98px]:overflow-visible",
            children: [
              /* @__PURE__ */ jsx27(
                "div",
                {
                  "data-slot": "app-brand",
                  className: "text-ink font-sans font-semibold text-card leading-[1.25] tracking-[-.015em] wrap-anywhere [&_a]:text-inherit [&_a]:no-underline [&_a:focus-visible]:outline-3 [&_a:focus-visible]:outline-offset-3 [&_a:focus-visible]:outline-focus [&_small]:block [&_small]:mt-2 [&_small]:text-ink-secondary [&_small]:font-normal [&_small]:text-[.8125rem] [&_small]:leading-[1.5] [&_small]:tracking-normal",
                  children: brand
                }
              ),
              /* @__PURE__ */ jsx27("nav", { "aria-label": navigationLabel, "data-slot": "app-navigation", className: "flex flex-col gap-2 max-[800.98px]:grid max-[800.98px]:grid-cols-[repeat(2,minmax(0,1fr))]", children: navigation.map((item) => {
                const Item = item.href ? "a" : "button";
                return /* @__PURE__ */ jsxs12(
                  Item,
                  {
                    "data-slot": "app-nav-item",
                    href: item.href,
                    type: item.href ? void 0 : "button",
                    "aria-current": item.active ? "page" : void 0,
                    onClick: item.onClick,
                    disabled: item.href ? void 0 : item.disabled,
                    className: "box-border flex items-center gap-3 min-h-target py-2.5 px-4 border border-transparent rounded-pill text-ink-secondary bg-transparent text-left no-underline font-semibold text-[.9375rem] leading-[1.4] cursor-pointer hover:bg-selection hover:text-ink aria-[current=page]:bg-raised aria-[current=page]:text-ink aria-[current=page]:shadow-raised focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus max-[800.98px]:px-3",
                    children: [
                      item.icon && /* @__PURE__ */ jsx27("span", { "aria-hidden": "true", children: item.icon }),
                      item.label
                    ]
                  },
                  item.id
                );
              }) }),
              (actions || footer) && /* @__PURE__ */ jsxs12("div", { "data-slot": "app-sidebar-bottom", className: "mt-auto grid gap-6 max-[800.98px]:mt-0 max-[800.98px]:gap-3", children: [
                actions && /* @__PURE__ */ jsx27("div", { "data-slot": "app-actions", className: "max-[800.98px]:[&_[data-slot=segmented-control]]:gap-1.5", children: actions }),
                footer && /* @__PURE__ */ jsx27("div", { "data-slot": "app-footer", className: "text-ink-secondary text-[.8125rem] wrap-anywhere", children: footer })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsx27("main", { id: mainId, "data-slot": "app-main", tabIndex: -1, className: "box-border w-full max-w-[1600px] pt-4 px-[clamp(20px,4vw,64px)] pb-16 min-w-0 mx-auto focus:[outline:none] max-[800.98px]:pt-0 max-[800.98px]:px-5 max-[800.98px]:pb-10", children })
      ]
    }
  );
}

// src/ui/workflow-steps.jsx
import { jsx as jsx28, jsxs as jsxs13 } from "react/jsx-runtime";
function WorkflowSteps({ steps, value, onValueChange, label = "Progress", className }) {
  const current = steps.findIndex((step) => step.id === value);
  const Step = onValueChange ? "button" : "div";
  return /* @__PURE__ */ jsx28("nav", { "data-slot": "workflow-steps", "aria-label": label, className: cn("mb-7 font-sans", className), children: /* @__PURE__ */ jsx28("ol", { className: "flex flex-wrap gap-3 list-none m-0 p-0", children: steps.map((step, index) => {
    const isCurrent = step.id === value, isComplete = index < current;
    return /* @__PURE__ */ jsx28("li", { className: "flex-1 min-w-[140px] max-[380.98px]:min-w-full", "data-current": isCurrent || void 0, "data-complete": isComplete || void 0, children: /* @__PURE__ */ jsxs13(
      Step,
      {
        "data-slot": "workflow-step",
        ...onValueChange ? { type: "button", disabled: step.disabled, onClick: () => onValueChange(step.id) } : {},
        "aria-current": isCurrent ? "step" : void 0,
        className: cn(
          "box-border flex items-center gap-3 w-full min-h-target py-3 px-3.5 border border-transparent rounded-control bg-raised shadow-raised text-ink-secondary font-semibold text-[.875rem] leading-[1.4] text-left focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus",
          onValueChange && "cursor-pointer disabled:cursor-not-allowed disabled:text-ink-disabled",
          isCurrent && "border-link text-ink"
        ),
        children: [
          /* @__PURE__ */ jsx28(
            "span",
            {
              "data-slot": "workflow-number",
              "aria-hidden": "true",
              className: cn(
                "grid place-items-center shrink-0 size-7 rounded-[50%] border-0 tabular-nums",
                isCurrent ? "signal shadow-[inset_0_1px_0_rgba(255,255,255,.25)]" : isComplete ? "tone-success shadow-none" : "bg-inset shadow-pressed"
              ),
              children: index + 1
            }
          ),
          /* @__PURE__ */ jsxs13("span", { "data-slot": "workflow-label", children: [
            /* @__PURE__ */ jsx28("span", { children: step.label }),
            step.description && /* @__PURE__ */ jsx28("small", { className: "block mt-[3px] font-normal", children: step.description })
          ] })
        ]
      }
    ) }, step.id);
  }) }) });
}

// src/ui/file-upload.jsx
import * as React8 from "react";
import { jsx as jsx29, jsxs as jsxs14 } from "react/jsx-runtime";
function FileUpload({ label = "Choose files", onFilesChange, accept, multiple = false, hint, disabled = false, error, className, id: providedId, onChange, ...props }) {
  const generatedId = React8.useId();
  const id = providedId || generatedId;
  const described = [props["aria-describedby"], (hint || error) && `${id}-description`].filter(Boolean).join(" ") || void 0;
  return /* @__PURE__ */ jsxs14(
    "div",
    {
      "data-slot": "file-upload",
      "data-disabled": disabled || void 0,
      className: cn(
        "box-border p-6 border-[1.5px] border-dashed border-line rounded-container bg-inset shadow-pressed data-disabled:opacity-70 max-[380.98px]:p-4",
        className
      ),
      children: [
        /* @__PURE__ */ jsx29(FieldLabel, { htmlFor: id, children: label }),
        /* @__PURE__ */ jsx29(
          "input",
          {
            ...props,
            id,
            type: "file",
            accept,
            multiple,
            disabled,
            "aria-invalid": !!error || void 0,
            "aria-describedby": described,
            onChange: (event) => {
              onFilesChange?.(Array.from(event.target.files || []));
              onChange?.(event);
            },
            className: "box-border w-full min-w-0 max-w-full min-h-11 text-ink font-normal text-[.875rem] leading-[1.5] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus file:min-h-11 file:py-2 file:px-4 file:mr-3 file:border-0 file:rounded-pill file:bg-raised file:shadow-raised file:text-ink file:font-semibold file:text-[.875rem] file:leading-[1.5] file:cursor-pointer"
          }
        ),
        error ? /* @__PURE__ */ jsx29(FieldError, { id: `${id}-description`, children: error }) : hint && /* @__PURE__ */ jsx29(FieldDescription, { id: `${id}-description`, children: hint })
      ]
    }
  );
}

// src/ui/date-field.jsx
import * as React9 from "react";
import { Popover as PopoverPrimitive2 } from "@base-ui/react/popover";

// src/ui/picker-field.jsx
import { jsx as jsx30, jsxs as jsxs15 } from "react/jsx-runtime";
var inlineTriggerClasses = "w-auto min-w-[var(--ds-picker-min-width,128px)]";
function PickerField({ label, id, hint, layout = "stacked", className, children }) {
  return /* @__PURE__ */ jsxs15("div", { "data-slot": "field", "data-layout": layout, className: cn("relative min-w-0 font-sans", layout === "inline" && "flex items-center gap-2.5", className), children: [
    /* @__PURE__ */ jsx30(
      "span",
      {
        id: `${id}-label`,
        "data-slot": "field-label",
        className: cn(
          layout === "hidden" ? "sr-only" : "block m-0 mb-1.5 text-ink-secondary font-semibold text-caption normal-nums",
          layout === "inline" && "m-0 whitespace-nowrap"
        ),
        children: label
      }
    ),
    children,
    hint && /* @__PURE__ */ jsx30("p", { id: `${id}-hint`, "data-slot": "field-description", className: "mt-[5px] text-[.75rem] leading-[1.5] text-ink-secondary", children: hint })
  ] });
}

// src/ui/date-field.jsx
import { jsx as jsx31, jsxs as jsxs16 } from "react/jsx-runtime";
var pad2 = (number) => String(number).padStart(2, "0");
var isoOf = (date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
var dateOf = (iso) => /* @__PURE__ */ new Date(`${iso}T12:00:00`);
var addDays = (iso, days) => {
  const date = dateOf(iso);
  date.setDate(date.getDate() + days);
  return isoOf(date);
};
var addMonths = (iso, months) => {
  const date = dateOf(iso), day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
  return isoOf(date);
};
var todayIso = () => isoOf(/* @__PURE__ */ new Date());
var weekdayIndex = (iso) => (dateOf(iso).getDay() + 6) % 7;
var WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
var formatDate = (iso) => {
  const date = dateOf(iso);
  return `${date.toLocaleDateString("en", { weekday: "short" })} ${date.getDate()} ${date.toLocaleDateString("en", { month: "short" })} ${date.getFullYear()}`;
};
var dayClasses = "relative isolate grid place-items-center size-target p-0 border-0 rounded-[12px] bg-transparent text-ink font-sans font-medium text-[.875rem] leading-none tabular-nums cursor-pointer before:absolute before:inset-y-[3px] before:inset-x-[2px] before:-z-1 before:rounded-[10px] not-disabled:not-data-selected:hover:before:bg-selection data-outside:not-data-selected:not-disabled:text-ink-secondary data-today:not-data-selected:before:shadow-[inset_0_0_0_1.5px_var(--color-ink-secondary)] data-selected:text-[var(--ds-action-text)] data-selected:font-bold data-selected:before:signal disabled:text-ink-disabled disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:-outline-offset-1 focus-visible:outline-focus";
function Calendar({ value, min, max, format, onPick }) {
  const today = todayIso();
  const clamp = (iso) => min && iso < min ? min : max && iso > max ? max : iso;
  const [focus, setFocus] = React9.useState(() => clamp(value || today));
  const grid = React9.useRef(null);
  const first = dateOf(focus.slice(0, 8) + "01");
  const cells = Array.from({ length: 42 }, (_, index) => addDays(isoOf(first), index - weekdayIndex(isoOf(first))));
  React9.useEffect(() => {
    grid.current?.querySelector(`[data-date="${focus}"]`)?.focus();
  }, [focus]);
  const go = (next) => setFocus(clamp(next));
  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (step) go(addDays(focus, step));
    else if (event.key === "PageUp") go(addMonths(focus, -1));
    else if (event.key === "PageDown") go(addMonths(focus, 1));
    else if (event.key === "Home") go(addDays(focus, -weekdayIndex(focus)));
    else if (event.key === "End") go(addDays(focus, 6 - weekdayIndex(focus)));
    else return;
    event.preventDefault();
  };
  return /* @__PURE__ */ jsxs16("div", { "data-slot": "calendar", children: [
    /* @__PURE__ */ jsxs16("div", { "data-slot": "calendar-head", className: "flex items-center justify-between gap-2 mb-1", children: [
      /* @__PURE__ */ jsx31("button", { type: "button", "aria-label": "Previous month", className: smallIconButtonClasses, onClick: () => go(addMonths(focus, -1)), children: /* @__PURE__ */ jsx31(PreviousIcon, {}) }),
      /* @__PURE__ */ jsx31("span", { "data-slot": "calendar-title", "aria-live": "polite", className: "font-semibold", children: first.toLocaleDateString(void 0, { month: "long", year: "numeric" }) }),
      /* @__PURE__ */ jsx31("button", { type: "button", "aria-label": "Next month", className: smallIconButtonClasses, onClick: () => go(addMonths(focus, 1)), children: /* @__PURE__ */ jsx31(NextIcon, {}) })
    ] }),
    /* @__PURE__ */ jsxs16("table", { ref: grid, role: "grid", "data-slot": "calendar-grid", className: "border-collapse", onKeyDown, children: [
      /* @__PURE__ */ jsx31("thead", { children: /* @__PURE__ */ jsx31("tr", { children: WEEKDAYS.map((day) => /* @__PURE__ */ jsx31("th", { scope: "col", abbr: day, className: "py-1 px-0 text-[.75rem] font-semibold text-ink-secondary text-center", children: day.slice(0, 2) }, day)) }) }),
      /* @__PURE__ */ jsx31("tbody", { children: Array.from({ length: 6 }, (_, week) => /* @__PURE__ */ jsx31("tr", { children: cells.slice(week * 7, week * 7 + 7).map((iso) => /* @__PURE__ */ jsx31("td", { role: "gridcell", "aria-selected": iso === value, className: "p-0", children: /* @__PURE__ */ jsx31(
        "button",
        {
          type: "button",
          "data-slot": "calendar-day",
          "data-date": iso,
          tabIndex: iso === focus ? 0 : -1,
          disabled: min && iso < min || max && iso > max || void 0,
          "data-outside": dateOf(iso).getMonth() !== first.getMonth() || void 0,
          "data-today": iso === today || void 0,
          "data-selected": iso === value || void 0,
          "aria-label": format(iso),
          "aria-current": iso === today ? "date" : void 0,
          onClick: () => onPick(iso),
          className: dayClasses,
          children: dateOf(iso).getDate()
        }
      ) }, iso)) }, week)) })
    ] })
  ] });
}
function DateField({
  label,
  value,
  onValueChange,
  hint,
  min,
  max,
  placeholder = "No date",
  clearable = true,
  layout = "stacked",
  size,
  format = formatDate,
  todayLabel = "Today",
  clearLabel = "Clear",
  className,
  triggerClassName
}) {
  const id = React9.useId();
  const [open, setOpen] = React9.useState(false);
  const pick = (iso) => {
    onValueChange?.(iso);
    setOpen(false);
  };
  const today = todayIso();
  const showToday = (!min || today >= min) && (!max || today <= max);
  const showClear = clearable && value;
  return /* @__PURE__ */ jsx31(PickerField, { label, id, hint, layout, className, children: /* @__PURE__ */ jsxs16(PopoverPrimitive2.Root, { open, onOpenChange: setOpen, children: [
    /* @__PURE__ */ jsxs16(
      PopoverPrimitive2.Trigger,
      {
        "data-slot": "date-trigger",
        "aria-labelledby": `${id}-label ${id}-value`,
        "aria-describedby": hint ? `${id}-hint` : void 0,
        className: cn(selectTriggerVariants({ variant: "field", size }), layout === "inline" && inlineTriggerClasses, triggerClassName),
        children: [
          /* @__PURE__ */ jsx31("span", { id: `${id}-value`, "data-slot": "date-value", "data-empty": !value || void 0, className: "min-w-0 overflow-hidden text-ellipsis whitespace-nowrap data-empty:text-ink-secondary", children: value ? format(value) : placeholder }),
          /* @__PURE__ */ jsx31(CalendarIcon, { className: "flex-none text-ink-secondary" })
        ]
      }
    ),
    /* @__PURE__ */ jsx31(PopoverPrimitive2.Portal, { children: /* @__PURE__ */ jsx31(PopoverPrimitive2.Positioner, { className: "z-210", sideOffset: 6, align: "start", children: /* @__PURE__ */ jsxs16(
      PopoverPrimitive2.Popup,
      {
        "data-slot": "date-content",
        "aria-label": typeof label === "string" ? `Choose ${label.toLowerCase()}` : void 0,
        className: cn(menuClasses.popup, "min-w-[180px] p-2.5"),
        children: [
          /* @__PURE__ */ jsx31(Calendar, { value, min, max, format, onPick: pick }),
          (showToday || showClear) && /* @__PURE__ */ jsxs16("div", { "data-slot": "calendar-foot", className: "flex justify-between gap-2 mt-1.5 pt-1.5 stitch-rule", children: [
            showToday && /* @__PURE__ */ jsx31(Button, { type: "button", variant: "ghost", size: "small", onClick: () => pick(today), children: todayLabel }),
            showClear && /* @__PURE__ */ jsx31(Button, { type: "button", variant: "ghost", size: "small", onClick: () => pick(""), children: clearLabel })
          ] })
        ]
      }
    ) }) })
  ] }) });
}

// src/ui/time-field.jsx
import * as React11 from "react";

// src/ui/select-field.jsx
import * as React10 from "react";
import { jsx as jsx32, jsxs as jsxs17 } from "react/jsx-runtime";
var optionOf = (option) => Array.isArray(option) ? { value: option[0], label: option[1] } : option;
var groupOf = (group) => Array.isArray(group) ? { label: group[0], options: group[1].map(optionOf) } : { ...group, options: group.options.map(optionOf) };
function SelectField({ label, value, onValueChange, options = [], groups = [], hint, disabled, layout = "stacked", variant, size, className, triggerClassName }) {
  const id = React10.useId();
  const flat = options.map(optionOf), sets = groups.map(groupOf);
  const all = [...flat, ...sets.flatMap((group) => group.options)];
  const labelOf = (current) => all.find((option) => String(option.value) === String(current))?.label ?? "";
  const item = (option) => /* @__PURE__ */ jsx32(SelectItem, { value: String(option.value), disabled: option.disabled, children: option.label }, String(option.value));
  return /* @__PURE__ */ jsx32(PickerField, { label, id, hint, layout, className, children: /* @__PURE__ */ jsxs17(
    Select,
    {
      value: String(value ?? ""),
      disabled,
      onValueChange: (next, details) => {
        if (next == null && details?.reason === "none") return;
        onValueChange?.(next ?? "");
      },
      children: [
        /* @__PURE__ */ jsx32(
          SelectTrigger,
          {
            variant,
            size,
            "aria-labelledby": `${id}-label`,
            "aria-describedby": hint ? `${id}-hint` : void 0,
            className: cn(layout === "inline" && inlineTriggerClasses, triggerClassName),
            children: /* @__PURE__ */ jsx32(SelectValue, { children: labelOf })
          }
        ),
        /* @__PURE__ */ jsxs17(SelectContent, { children: [
          flat.map(item),
          sets.map((group) => /* @__PURE__ */ jsxs17(SelectGroup, { children: [
            /* @__PURE__ */ jsx32(SelectLabel, { children: group.label }),
            group.options.map(item)
          ] }, group.label))
        ] })
      ]
    }
  ) });
}

// src/ui/time-field.jsx
import { jsx as jsx33 } from "react/jsx-runtime";
var pad22 = (number) => String(number).padStart(2, "0");
var clockTime = (hhmm) => {
  const [hour, minute] = hhmm.split(":").map(Number);
  return `${(hour + 11) % 12 + 1}:${pad22(minute)} ${hour < 12 ? "AM" : "PM"}`;
};
function TimeField({ value, step = 30, allowEmpty = true, emptyLabel = "No time", format = clockTime, ...props }) {
  const options = React11.useMemo(() => {
    const slots = Array.from({ length: Math.ceil(1440 / step) }, (_, index) => `${pad22(Math.floor(index * step / 60))}:${pad22(index * step % 60)}`);
    if (value && !slots.includes(value)) {
      slots.push(value);
      slots.sort();
    }
    return [...allowEmpty ? [{ value: "", label: emptyLabel }] : [], ...slots.map((slot) => ({ value: slot, label: format(slot) }))];
  }, [step, value, allowEmpty, emptyLabel, format]);
  return /* @__PURE__ */ jsx33(SelectField, { ...props, value: value || "", options });
}

// src/ui/toast.jsx
import { Toast } from "@base-ui/react/toast";
import { jsx as jsx34, jsxs as jsxs18 } from "react/jsx-runtime";
var toastManager = Toast.createToastManager();
var toastCount = 0;
var toast = (title, description, { tone = "success", timeout, action } = {}) => {
  const id = `ui-toast-${++toastCount}`;
  return toastManager.add({
    id,
    title,
    description,
    timeout: timeout ?? (action ? 8e3 : 4e3),
    type: tone,
    priority: tone === "error" ? "high" : "low",
    actionProps: action && { children: action.label, onClick: (event) => {
      toastManager.close(id);
      action.onAction?.(event);
    } }
  });
};
toast.close = (id) => toastManager.close(id);
var iconColour = { success: "text-[var(--ds-success-text)]", info: "text-[var(--ds-info-icon)]", warning: "text-[var(--ds-warning-icon)]", error: "text-[var(--ds-error-text)]" };
function ToneIcon({ tone }) {
  const className = cn("flex-none mt-2", iconColour[tone]);
  if (tone === "success") return /* @__PURE__ */ jsx34(CheckIcon, { "data-slot": "toast-icon", className });
  const info = tone === "info";
  return /* @__PURE__ */ jsxs18("svg", { "data-slot": "toast-icon", viewBox: "0 0 16 16", width: "16", height: "16", "aria-hidden": "true", className, children: [
    /* @__PURE__ */ jsx34("circle", { cx: "8", cy: "8", r: "6.25", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx34("path", { d: info ? "M8 7.4v3.8" : "M8 4.8v3.8", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx34("circle", { cx: "8", cy: info ? 4.9 : 11.2, r: "0.95", fill: "currentColor" })
  ] });
}
function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((item) => {
    const tone = item.type || "success", error = tone === "error";
    return /* @__PURE__ */ jsxs18(
      Toast.Root,
      {
        toast: item,
        "data-slot": "toast",
        "data-tone": tone,
        className: cn(
          "flex items-start gap-2.5 py-2.5 pr-1.5 pl-3.5 rounded-control shadow-overlay font-sans font-normal text-body leading-[1.4] transition-[opacity,translate] duration-fast ease-felt data-starting-style:opacity-0 data-starting-style:translate-y-3 data-ending-style:opacity-0 data-ending-style:translate-y-3 data-limited:hidden motion-reduce:transition-opacity motion-reduce:ease-linear motion-reduce:data-starting-style:translate-none motion-reduce:data-ending-style:translate-none",
          error ? "tone-error" : "bg-overlay text-ink"
        ),
        children: [
          /* @__PURE__ */ jsx34(ToneIcon, { tone }),
          /* @__PURE__ */ jsxs18("div", { "data-slot": "toast-text", className: "flex-1 min-w-0 pt-[5px]", children: [
            /* @__PURE__ */ jsx34(Toast.Title, { "data-slot": "toast-title", className: "m-0 font-semibold text-[.9375rem] leading-[1.4] tracking-normal wrap-anywhere" }),
            item.description && /* @__PURE__ */ jsx34(Toast.Description, { "data-slot": "toast-description", className: cn("mt-0.5 mb-0 text-[.875rem]", error ? "text-[var(--ds-error-text)]" : "text-ink-secondary") })
          ] }),
          item.actionProps && /* @__PURE__ */ jsx34(Toast.Action, { "data-slot": "toast-action", className: cn(buttonVariants({ size: "small" }), "flex-none self-center ml-1") }),
          /* @__PURE__ */ jsx34(Toast.Close, { "data-slot": "toast-close", "aria-label": "Dismiss", className: cn(smallIconButtonClasses, error ? "text-[var(--ds-error-text)]" : "text-ink-secondary hover:text-ink"), children: /* @__PURE__ */ jsx34(CloseIcon, {}) })
        ]
      },
      item.id
    );
  });
}
function ToastProvider({ children, limit = 3 }) {
  return /* @__PURE__ */ jsxs18(Toast.Provider, { toastManager, limit, children: [
    children,
    /* @__PURE__ */ jsx34(Toast.Portal, { children: /* @__PURE__ */ jsx34(Toast.Viewport, { "data-slot": "toast-viewport", className: "fixed z-180 right-6 bottom-6 flex flex-col gap-2 w-[min(380px,calc(100vw-32px))] outline-none max-[700.98px]:left-4 max-[700.98px]:right-4 max-[700.98px]:bottom-4 max-[700.98px]:w-auto", children: /* @__PURE__ */ jsx34(ToastList, {}) }) })
  ] });
}

// src/ui/textarea.jsx
import { jsx as jsx35 } from "react/jsx-runtime";
function Textarea({ className, ...props }) {
  return /* @__PURE__ */ jsx35("textarea", { "data-slot": "textarea", className: cn(inputClasses, "placeholder:text-ink-secondary placeholder:opacity-100", className), ...props });
}

// src/ui/nav-tabs.jsx
import { jsx as jsx36 } from "react/jsx-runtime";
function NavTabs({ className, ...props }) {
  return /* @__PURE__ */ jsx36("nav", { "data-slot": "nav-tabs", className: cn("flex flex-wrap gap-x-6 gap-y-0 border-b-[1.5px] border-dashed border-stitch", className), ...props });
}
function NavTab({ className, ...props }) {
  return /* @__PURE__ */ jsx36(
    "a",
    {
      "data-slot": "nav-tab",
      className: cn(
        "relative inline-flex items-center min-h-11 p-0 border-0 bg-transparent text-ink-secondary font-sans font-semibold text-[.875rem] leading-none no-underline whitespace-nowrap cursor-pointer hover:text-ink",
        "aria-[current=page]:text-ink aria-selected:text-ink aria-pressed:text-ink",
        "aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-0.5 aria-[current=page]:after:h-[3px] aria-[current=page]:after:rounded-[2px] aria-[current=page]:after:bg-link",
        "aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:-bottom-0.5 aria-selected:after:h-[3px] aria-selected:after:rounded-[2px] aria-selected:after:bg-link",
        "aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:-bottom-0.5 aria-pressed:after:h-[3px] aria-pressed:after:rounded-[2px] aria-pressed:after:bg-link",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:rounded-[6px]",
        className
      ),
      ...props
    }
  );
}
export {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  AppShell,
  AppearanceControl,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  DataRow,
  DateField,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  Disclosure,
  DisclosureContent,
  DisclosureSummary,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyTitle,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldHeading,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FileUpload,
  HelpPopover,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Metric,
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
  NavTab,
  NavTabs,
  NumberStepper,
  NumericField,
  PageHeader,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  RangeField,
  SegmentedControl,
  Select,
  SelectContent,
  SelectField,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SiteHeader,
  Slider,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  TimeField,
  ToastProvider,
  Toggle,
  WorkflowSteps,
  alertVariants,
  badgeVariants,
  buttonVariants,
  cardVariants,
  cn,
  formatDate,
  selectTriggerVariants,
  toast,
  toggleVariants
};
