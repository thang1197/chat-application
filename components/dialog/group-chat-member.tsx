"use client"
import { useCallback, useEffect, useMemo, useState } from "react"
import { X, Users, Search, UserPlus, UserMinus, ImageIcon } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@components/common/shadcn/dialog"
import { Button } from "@components/common/shadcn/button"
import { Input } from "@components/common/shadcn/input"
import { Avatar, AvatarFallback, AvatarImage } from "@components/common/shadcn/avatar"
import { Badge } from "@components/common/shadcn/badge"
import { ScrollArea } from "@components/common/shadcn/scroll-area"
import { useSelector } from "react-redux"
import { RootState } from "@redux/store"
import { useLoading } from "@customhook"
import { CreateGroupChatInput, GroupDetail, GroupMember, GroupMemberDetail } from "@models/service"
import { LoadingOverlay } from "@components/common/loading"
import { GroupChatActions } from "@actions"


interface GroupMemberDialogProps {
    isOpen: boolean
    onClose: () => void
}

export function GroupMemberDialog({ isOpen, onClose }: GroupMemberDialogProps) {
    const authenInfo = useSelector((state: RootState) => state.authentication.data);
    const chatInfoId = useSelector((state: RootState) => state.chatInfo.data.chatId);
    const [group, setGroup] = useState<CreateGroupChatInput>(
        {
            groupName: '',
            groupMember: [
                {
                    username: authenInfo.user.username,
                    provider: 'WEBAPP',
                    role: authenInfo.user.role
                }
            ]
        }
    );

    const [searchQuery, setSearchQuery] = useState("");

    const [groupImage, setGroupImage] = useState<string | null>(null)
    const contacts = useSelector((state: RootState) => state.contacts.data);
    const { loading, startFetching } = useLoading();

    const handleAddMember = (groupMember: GroupMemberDetail) => {
        setGroup((prev) => ({
            ...prev,
            groupMember: [...prev.groupMember, groupMember]
        }))
    }

    const handleRemoveMember = (groupMember: GroupMemberDetail) => {
        const filterMembers = group.groupMember.filter((item) => item.username != groupMember.username);
        setGroup((prev) => ({
            ...prev,
            groupMember: [...filterMembers]
        }))
    }

    const handleUpdateGroup = async () => {
        try {
            //   if (group.groupName.trim() && group.groupMember.length > 0) {
            //     if (action === 'EDIT') {
            //       await startFetching(handleUpdateGroupChat);
            //     } else {
            //       await startFetching(handleCreateGroupChat);
            //     }
            //     onClose();
            //   }
        } catch (error) {
            console.log('handleCreateGroup error: ', error);
        }
    }

    const handleUpdateGroupChat = useCallback(async () => {
        const result = await startFetching(async () => {
            return await GroupChatActions.updateGroupChat(group);
        });
        console.log('Update group chat result: ', result);
    }, [group]);

    const resetForm = () => {
        setSearchQuery("")
        setGroupImage(null)
    }

    const handleClose = () => {
        resetForm()
        onClose()
    }

    useEffect(() => {
        if (chatInfoId && isOpen) {
            // Get members from group id
            GroupChatActions.getGroupDetailByGroupId(chatInfoId)
                .then((rs) => {
                    console.log('getGroupDetailByGroupId: ', rs);
                    if (rs.responseBody) {
                        setGroup(rs.responseBody);
                    }
                });
        }
    }, [chatInfoId, isOpen])

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md"
                aria-describedby="create-group-chat">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl font-semibold">
                        <Users className="h-5 w-5" />
                        Group Chat Member
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {group.groupMember.length > 0 && (
                        <div className="bg-secondary/30 p-2 rounded-md">
                            <p className="text-sm text-muted-foreground mb-2">Selected Members ({group.groupMember.length})</p>
                            <div className="flex flex-wrap gap-2">
                                {group.groupMember.map((member) => {
                                    return (
                                        <Badge key={member.username} variant="secondary" className="flex items-center gap-1 pl-1 pr-1">
                                            <Avatar className="h-5 w-5 mr-1">
                                                <AvatarFallback className="text-[10px]">
                                                    {member.username.substring(0, 2).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="text-xs">{member.username}</span>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-5 w-5 ml-1 p-0 hover:bg-destructive/10 hover:text-destructive"
                                                disabled={member.username === authenInfo.user.username}
                                                onClick={() => handleRemoveMember(member)}
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        </Badge>
                                    )
                                })}
                            </div>
                        </div>
                    )}


                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8"
                        />
                    </div>

                    {/* List Friends */}
                    <ScrollArea className="h-[200px] border rounded-md">
                        <div className="p-2 space-y-1">
                            {contacts.length > 0 ? (
                                contacts.map((contact) => {
                                    if (contact.contactType === 'user') {
                                        return (
                                            <div
                                                key={contact.chatId}
                                                className="flex items-center justify-between p-2 rounded-md hover:bg-secondary/50 transition-colors"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage src={contact.avatar || "/placeholder.svg"} />
                                                        <AvatarFallback>{contact.contactName.substring(0, 2).toUpperCase()}</AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="text-sm font-medium">{contact.contactName}</p>
                                                        <p className="text-xs text-muted-foreground">{contact.contactName}</p>
                                                    </div>
                                                </div>
                                                {group.groupMember.find((member) => member.username == contact.contactName) ? (
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        className="h-8 gap-1"
                                                        onClick={() => handleRemoveMember({
                                                            username: contact.contactName,
                                                            provider: 'WEBAPP',
                                                            role: 'USER'
                                                        })}
                                                    >
                                                        <UserMinus className="h-3.5 w-3.5" />
                                                        <span className="text-xs">Remove</span>
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        variant="secondary"
                                                        className="h-8 gap-1"
                                                        onClick={() => handleAddMember({
                                                            username: contact.contactName,
                                                            provider: 'WEBAPP',
                                                            role: 'USER'
                                                        })}
                                                    >
                                                        <UserPlus className="h-3.5 w-3.5" />
                                                        <span className="text-xs">Add</span>
                                                    </Button>
                                                )}
                                            </div>
                                        )
                                    }
                                })
                            ) : (
                                <div className="flex flex-col items-center justify-center h-[180px] text-muted-foreground">
                                    <Search className="h-8 w-8 mb-2 opacity-50" />
                                    <p>No users found</p>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>

                <DialogFooter className="flex justify-center items-center">
                    <Button variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleUpdateGroupChat}
                        disabled={!group.groupName.trim() || group.groupMember.length === 0}
                        className="gap-2"
                    >
                        <Users className="h-4 w-4" />
                        Update
                    </Button>
                </DialogFooter>
            </DialogContent>

            {/* Loading */}
            <LoadingOverlay
                isLoading={loading} />
        </Dialog>
    )
}

