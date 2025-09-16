"use client"

import { Loader2 } from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@utility"

const loadingVariants = cva(
    "fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50 transition-opacity",
    {
        variants: {
            variant: {
                default: "",
                fullscreen: "fixed inset-0",
                container: "absolute inset-0",
            },
            size: {
                default: "",
                sm: "gap-2",
                lg: "gap-4",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
)

const spinnerVariants = cva("animate-spin text-primary", {
    variants: {
        size: {
            default: "h-8 w-8",
            sm: "h-5 w-5",
            lg: "h-12 w-12",
        },
    },
    defaultVariants: {
        size: "default",
    },
})

export interface LoadingOverlayProps extends VariantProps<typeof loadingVariants> {
    isLoading: boolean
    text?: string
    className?: string
    spinnerClassName?: string
}

export function LoadingOverlay({ isLoading, text = 'Please wait data is processing...', variant, size, className, spinnerClassName }: LoadingOverlayProps) {
    if (!isLoading) return null

    return (
        <div className={cn(loadingVariants({ variant, size }), className)}>
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg bg-background p-6 shadow-lg">
                <Loader2 className={cn(spinnerVariants({ size }), spinnerClassName)} />
                {text && <p className="text-center text-sm font-medium text-muted-foreground">{text}</p>}
            </div>
        </div>
    )
}
