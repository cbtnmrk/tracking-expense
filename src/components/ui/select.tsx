"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

const Select = React.forwardRef<
    HTMLSelectElement,
    React.SelectHTMLAttributes<HTMLSelectElement> & {
        children?: React.ReactNode
    }
>(({ className, children, ...props }, ref) => {
    return (
        <div className="relative">
            <select
                className={cn(
                    "flex h-8 w-full items-center justify-between rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm outline-none transition-colors",
                    "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    "appearance-none",
                    className
                )}
                ref={ref}
                {...props}
            >
                {children}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 opacity-50" />
        </div>
    )
})
Select.displayName = "Select"

// Wrapper components for API compatibility
const SelectTrigger = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement> & { children?: React.ReactNode }
>(({ className, children, ...props }, ref) => {
    return (
        <div
            ref={ref}
            className={cn("w-full", className)}
            {...props}
        >
            {children}
        </div>
    )
})
SelectTrigger.displayName = "SelectTrigger"

const SelectValue = ({ placeholder }: { placeholder?: string }) => {
    return <span>{placeholder}</span>
}
SelectValue.displayName = "SelectValue"

const SelectContent = ({ children }: { children?: React.ReactNode }) => {
    return <>{children}</>
}
SelectContent.displayName = "SelectContent"

const SelectItem = React.forwardRef<
    HTMLOptionElement,
    React.OptionHTMLAttributes<HTMLOptionElement>
>(({ className, children, ...props }, ref) => {
    return (
        <option
            ref={ref}
            className={cn("py-1.5 px-2", className)}
            {...props}
        >
            {children}
        </option>
    )
})
SelectItem.displayName = "SelectItem"

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem }
