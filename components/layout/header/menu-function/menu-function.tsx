"use client"

import { useState } from "react"
import {
  Users,
  UserPlus,
  Settings,
  Bell,
  Moon,
  Sun,
  LogOut,
  Bookmark,
  Archive,
  Trash2,
  HelpCircle,
  MessageSquarePlus,
} from "lucide-react"
// import { useTheme } from "next-themes"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@components/common/shadcn/sheet"
import { Button } from "@components/common/shadcn/button"
import { Avatar, AvatarFallback, AvatarImage } from "@components/common/shadcn/avatar"
import { Separator } from "@components/common/shadcn/separator"
import { Switch } from "@components/common/shadcn/switch"
import { Badge } from "@components/common/shadcn/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@components/common/shadcn/tooltip"
import { GroupChatDialog } from "./create-group-chat"

interface MenuFunctionsProps {
  user?: {
    name: string
    email: string
    avatar?: string
  }
  onCreateGroupChat?: () => void
  onCreateNewChat?: () => void
  onLogout?: () => void
}

export function MenuFunctions({
  user = {
    name: "John Doe",
    email: "john@example.com",
  },
  onCreateGroupChat,
  onCreateNewChat,
  onLogout,
}: MenuFunctionsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isGroupChatModalOpen, setIsGroupChatModalOpen] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  //   const { theme, setTheme } = useTheme()

  const handleCreateGroupChat = () => {
    setIsOpen(false)
    if (onCreateGroupChat) {
      onCreateGroupChat()
    } else {
      setIsGroupChatModalOpen(true)
    }
  }

  const handleCreateNewChat = () => {
    setIsOpen(false)
    if (onCreateNewChat) {
      onCreateNewChat()
    }
  }

  const handleLogout = () => {
    if (onLogout) {
      onLogout()
    }
  }

  //   const toggleTheme = () => {
  //     setTheme(theme === "dark" ? "light" : "dark")
  //   }

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full" aria-label="Menu">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0 overflow-hidden flex flex-col">
          <SheetHeader className="p-4 bg-primary/5 border-b">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border">
                <AvatarImage src={user.avatar || "/placeholder.svg?height=40&width=40"} />
                <AvatarFallback>{user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <SheetTitle className="text-base font-medium">{user.name}</SheetTitle>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <Settings className="h-5 w-5" />
                      <span className="sr-only">Settings</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Settings</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto">
            <div className="p-4 space-y-6">
              <div className="space-y-1">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Chat</h3>
                <SheetClose asChild>
                  <Button variant="ghost" className="w-full justify-start gap-3 h-10" onClick={handleCreateNewChat}>
                    <MessageSquarePlus className="h-5 w-5" />
                    <span>New Chat</span>
                  </Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button variant="ghost" className="w-full justify-start gap-3 h-10" onClick={handleCreateGroupChat}>
                    <Users className="h-5 w-5" />
                    <span>Create Group Chat</span>
                  </Button>
                </SheetClose>
                <Button variant="ghost" className="w-full justify-start gap-3 h-10">
                  <UserPlus className="h-5 w-5" />
                  <span>Add Contact</span>
                </Button>
              </div>

              <Separator />

              <div className="space-y-1">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Manage</h3>
                <Button variant="ghost" className="w-full justify-start gap-3 h-10">
                  <Bookmark className="h-5 w-5" />
                  <span>Saved Messages</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-3 h-10">
                  <Archive className="h-5 w-5" />
                  <span>Archived Chats</span>
                  <Badge variant="secondary" className="ml-auto">
                    3
                  </Badge>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-3 h-10">
                  <Trash2 className="h-5 w-5" />
                  <span>Deleted Chats</span>
                </Button>
              </div>

              <Separator />

              <div className="space-y-3">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Preferences</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Bell className="h-5 w-5" />
                    <span>Notifications</span>
                  </div>
                  <Switch checked={notificationsEnabled} onCheckedChange={setNotificationsEnabled} />
                </div>
                {/* <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                    <span>Dark Mode</span>
                  </div>
                  <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
                </div> */}
              </div>

              <Separator />

              <div className="space-y-1">
                <Button variant="ghost" className="w-full justify-start gap-3 h-10">
                  <HelpCircle className="h-5 w-5" />
                  <span>Help & Support</span>
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-3 h-10 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5" />
                  <span>Log Out</span>
                </Button>
              </div>
            </div>
          </div>

          <div className="p-4 mt-auto border-t">
            <p className="text-xs text-center text-muted-foreground">
              Chat App v1.0.0 •{" "}
              <a href="#" className="underline">
                Terms
              </a>{" "}
              •{" "}
              <a href="#" className="underline">
                Privacy
              </a>
            </p>
          </div>
        </SheetContent>
      </Sheet>

      <GroupChatDialog
        action="CREATE"
        isOpen={isGroupChatModalOpen}
        onClose={() => setIsGroupChatModalOpen(false)}
      />
    </>
  )
}
