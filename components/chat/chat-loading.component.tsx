"use client"

interface ScrollLoadingIndicatorProps {
  text?: string
  size?: "sm" | "md" | "lg"
}

export function ScrollLoadingIndicator({
  text = "Loading older messages...",
  size = "md",
}: ScrollLoadingIndicatorProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  }

  return (
    <div className="flex items-center space-x-3 text-gray-500">
      <div
        className={`${sizeClasses[size]} border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin`}
      ></div>
      <span className="text-sm font-medium">{text}</span>
    </div>
  )
}