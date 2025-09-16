import { cn } from "@utility"

interface TypingIndicatorProps {
    className?: string
    dotClassName?: string
    size?: "sm" | "md" | "lg"
}

export function TypingIndicator({ className, dotClassName, size = "md" }: TypingIndicatorProps) {
    const sizeClasses = {
        sm: "w-1.5 h-1.5",
        md: "w-2 h-2",
        lg: "w-3 h-3",
    }

    const containerSizeClasses = {
        sm: "gap-1 px-2 py-1",
        md: "gap-1.5 px-4 py-3",
        lg: "gap-2 px-5 py-4",
    }

    return (
        <div className={cn("flex items-center rounded-2xl w-fit", containerSizeClasses[size], className)}>
            <div
                className={cn("bg-white rounded-full animate-bounce", sizeClasses[size], dotClassName)}
                style={{ animationDelay: "0ms", animationDuration: "1.4s" }}
            />
            <div
                className={cn("bg-white rounded-full animate-bounce", sizeClasses[size], dotClassName)}
                style={{ animationDelay: "160ms", animationDuration: "1.4s" }}
            />
            <div
                className={cn("bg-white rounded-full animate-bounce", sizeClasses[size], dotClassName)}
                style={{ animationDelay: "320ms", animationDuration: "1.4s" }}
            />
        </div>
    )
}