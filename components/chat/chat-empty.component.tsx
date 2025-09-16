import { Search } from "lucide-react"

export function ChatEmpty() {
  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
        <Search className="h-8 w-8 text-slate-400" />
      </div>
      <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
      <p className="text-slate-500 max-w-md">
        Choose a contact from the list to start messaging or search for a specific user.
      </p>
    </div>
  )
}