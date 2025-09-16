"use client"
import { useState } from "react"
import { Filter, Search, X } from "lucide-react"
import { Input } from "@components/common/shadcn/input"
import { Button } from "@components/common/shadcn/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@components/common/shadcn/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@components/common/shadcn/dialog"
import { ScrollArea } from "@components/common/shadcn/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@components/common/shadcn/tabs"
import { Friend } from "@models/service"
import { Socket } from "socket.io-client"
import { AuthenInterface } from "@redux/slices/authen.slices"
import { UserProfileSearchModal } from "./search-users-user-profile.component"

interface User {
    id: number
    name: string
    username?: string
    status?: "online" | "offline" | "away" | "busy"
    avatar?: string
    bio?: string
    mutualFriends?: number
    lastActive?: string
}

interface UserListModalProps {
    userChannel: Socket | undefined;
    authenInfo: AuthenInterface;
    isOpen: boolean;
    onClose: () => void;
    users: Friend[];
    onAddFriend?: (username: string) => void;
}

export function SearchUsersModal({ userChannel, authenInfo, isOpen, onClose, users: initialUsers, onAddFriend }: UserListModalProps) {
    const [searchQuery, setSearchQuery] = useState("")
    const [activeTab, setActiveTab] = useState("all")
    const [pendingRequests, setPendingRequests] = useState<string[]>([])
    const [addedFriends, setAddedFriends] = useState<string[]>([])

    // Enhanced user data with more information
    const enhancedUsers: Friend[] = initialUsers.map((user) => ({
        ...user,
        username: user.username || `@${user.username.toLowerCase()}`,
        status: user.onlineStatus || (Math.random() > 0.5 ? "online" : "offline"),
        bio: user.bio || "Hey there! I'm using this chat app.",
        mutualFriends: user.mutualFriends || Math.floor(Math.random() * 10),
        lastActive: user.lastActive || "2 hours ago",
    }))

    // Filter users based on search and active tab
    const filteredUsers = enhancedUsers.filter((user) => {
        const matchesSearch =
            user.username.toLowerCase().includes(searchQuery.toLowerCase());

        if (activeTab === "ALL") return matchesSearch
        if (activeTab === "ONLINE") return matchesSearch && user.onlineStatus === "ONLINE"
        if (activeTab === "PENDING") return matchesSearch && user.relationshipStatus === "PENDING"

        return matchesSearch
    })

    const handleAddFriend = (username: string) => {
        if (!addedFriends.includes(username)) {
            setPendingRequests((prev) => [...prev, username])
            onAddFriend!(username)
        }
    }

    const handleAcceptRequest = (username: string) => {
        setPendingRequests((prev) => prev.filter((id) => id !== username))
        setAddedFriends((prev) => [...prev, username])
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] p-0 gap-0 overflow-hidden [&>button]:hidden" >
                <DialogHeader className="px-6 pt-6 pb-2">
                    <div className="flex items-center justify-between">
                        <DialogTitle className="text-xl font-bold">Find Friends</DialogTitle>
                        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                    <div className="mt-4 relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search users..."
                            className="pl-9 pr-12"
                        />
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-2">
                                    <Filter className="h-4 w-4 mr-1" />
                                    <span className="text-xs">Filter</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuGroup>
                                    <DropdownMenuItem onSelect={() => setActiveTab("all")}>All Users</DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => setActiveTab("online")}>Online Only</DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => setActiveTab("pending")}>Pending Requests</DropdownMenuItem>
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-2">
                    <div className="px-6">
                        <TabsList className="w-full grid grid-cols-3">
                            <TabsTrigger value="ALL">All</TabsTrigger>
                            <TabsTrigger value="ONLINE">Online</TabsTrigger>
                            <TabsTrigger value="PENDING">Pending</TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value={activeTab} className="mt-0">
                        <ScrollArea className="h-[400px] px-6 py-4">
                            <div className="space-y-4">
                                {filteredUsers.length > 0 ? (
                                    filteredUsers.map((user) => (
                                        <UserProfileSearchModal 
                                        key={user.username}
                                        authenInfo={authenInfo}
                                        relationshipUser={user}
                                        userChannel={userChannel}
                                        onClick={() => {
                                            onClose();
                                        }}/>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-center">
                                        <div className="rounded-full bg-primary/10 p-3 mb-4">
                                            <Search className="h-6 w-6 text-primary" />
                                        </div>
                                        <h3 className="font-medium">No users found</h3>
                                        <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filter</p>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    )
}

