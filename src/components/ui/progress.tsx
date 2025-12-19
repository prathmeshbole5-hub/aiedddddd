import * as React from "react"
import { cn } from "@/lib/utils"
// Simplistic Progress component compatible with Shadcn API
// Note: Shadcn usually uses @radix-ui/react-progress, but we can make a pure CSS one if dependencies are missing.
// However, the user's package.json HAS @radix-ui/react-slot but maybe NOT react-progress.
// Let's verify package.json content from step 715.
// Dependencies include: "@radix-ui/react-slot": "^1.2.4".
// NO @radix-ui/react-progress. 
// So I will implement a simple DIV-based progress bar.

const Progress = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement> & { value?: number, indicatorClassName?: string }
>(({ className, value, indicatorClassName, ...props }, ref) => (
    <div
        ref={ref}
        className={cn(
            "relative h-4 w-full overflow-hidden rounded-full bg-secondary",
            className
        )}
        {...props}
    >
        <div
            className={cn("h-full w-full flex-1 bg-primary transition-all", indicatorClassName)}
            style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
        />
    </div>
))
Progress.displayName = "Progress"

export { Progress }
