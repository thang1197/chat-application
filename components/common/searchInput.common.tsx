"use client"

import { useState, useRef, type KeyboardEvent, } from "react"
import { ButtonWithIcon } from "./button.common"

interface SearchInputProps {
  onSearch: (data : string) => Promise<void> 
  placeholder?: string
  buttonText?: string
  className?: string
}

export function SearchInput({
  onSearch,
  placeholder = "Search...",
  buttonText = "Search",
  className = "",
}: SearchInputProps) {
  const [query, setQuery] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSearch = async () => {
    if (query.trim()) {
      onSearch(query.trim());
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  const clearSearch = () => {
    setQuery("")
    inputRef.current?.focus()
  }

  return (
    <div className={`flex gap-2 w-full ${className}`}>

      <div className="relative flex gap-2 border border-gray-300 rounded items-center">
        <div className="flex pl-3 pointer-events-none text-gray-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            className={`w-full border-none text-sm py-2 pr-10 outline-none transition-all
              ${isFocused ? "ring-2 ring-blue-300 " : ""}
              focus:border-blue-500 focus:ring-blue-500`}
            aria-label="Search input"
          />

        {query && (
          <button
            onClick={clearSearch}
            className="flex items-center pr-3 text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}
      </div>

      <ButtonWithIcon
        onClick={handleSearch}
        disabled={!query.trim()}
        color="blue"
        text={buttonText}
      />
    </div>
  )
}

