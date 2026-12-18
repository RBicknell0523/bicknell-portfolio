import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { colorTransition } from "@/lib/transitions"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: cn(colorTransition, "bg-primary text-primary-foreground hover:bg-primary/90"),
        destructive: cn(colorTransition, "bg-destructive text-destructive-foreground hover:bg-destructive/90"),
        outline: cn(colorTransition, "border border-input bg-background hover:bg-accent hover:text-accent-foreground"),
        secondary: cn(colorTransition, "bg-secondary text-secondary-foreground hover:bg-secondary/80"),
        ghost: cn(colorTransition, "hover:bg-accent hover:text-accent-foreground"),
        link: cn(colorTransition, "text-primary underline-offset-4 hover:underline"),
        // Portfolio 2.0 brushed copper. btn-metal (styles/design-system.css) brings its own
        // 700ms background-position slide, so no transition utility here: one would override it.
        metal: "btn-metal font-semibold",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
