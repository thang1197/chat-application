import { Loader2 } from "lucide-react"

interface LoadingProps {
    /**
     * The size of the loading spinner
     * @default "md"
     */
    size?: "sm" | "md" | "lg" | "xl"
    /**
     * Optional text to display below the spinner
     */
    text?: string
    /**
     * Full screen overlay
     * @default false
     */
    fullScreen?: boolean
}

export default function Loading({ size = "md", text = "Loading data, please wait...", fullScreen = true }: LoadingProps) {
    const sizeClasses = {
        sm: "w-4 h-4",
        md: "w-8 h-8",
        lg: "w-12 h-12",
        xl: "w-16 h-16",
    }

    const containerClasses = fullScreen
        ? "fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50"
        : "flex flex-col items-center justify-center min-h-[100px] w-full p-4"

    return (
        <div className={containerClasses} role="status" aria-live="polite">
            <Loader2 className={`${sizeClasses[size]} text-primary animate-spin`} />
            {text && <p className="mt-2 text-sm text-muted-foreground">{text}</p>}
            <span className="sr-only">Loading</span>
        </div>
    )
}