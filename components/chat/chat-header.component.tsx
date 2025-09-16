import { Button } from "@components/common/shadcn/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@components/common/shadcn/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@components/common/shadcn/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@components/common/shadcn/tooltip";
import { AlertTriangle, Mic, MoreVertical } from 'lucide-react';
import { updateChatInfo } from "@redux/slices/chat-info.slices";
import { Contact, Friend } from "@models/service";
import { useCallback, useRef, useState } from "react";
import { UnrelationshipRequest } from "@models/socketio";
import { Socket } from "socket.io-client";
import { removeFriend } from "@redux/slices/friends.slices";
import { GroupChatActions } from "@actions";
import { GroupChatDialog } from "@components/layout/header/menu-function/create-group-chat";
import { RootState, useAppDispatch } from "@redux/store";
import { useSelector } from "react-redux";
import { useUserEventEmitter } from "@context";
import { removeContact } from "@redux/slices/contacts.slices";
import { useChatDispatch } from "./chat-messages.hook";

interface ChatHeaderProps {
    userChannel: Socket | undefined;
};

export const ChatHeader = ({ userChannel }: ChatHeaderProps) => {

    // Group chat modal
    const [isGroupChatModalOpen, setIsGroupChatModalOpen] = useState(false)
    // Add dropdown state control
    const [dropdownOpen, setDropdownOpen] = useState(false)
    // const [turnOnVoiceCall, setTurnOnVoiceCall] = useState<boolean>(false);
    let turnOnVoiceCall: boolean = false;

    const authenInfo = useSelector((state: RootState) => state.authentication.data);
    // Redux
    const dispatch = useAppDispatch();
    const chatInfoLoading = useSelector((state: RootState) => state.chatInfo.loading);

    const stream = useRef<MediaStream | null>(null);

    const chatInfo = useSelector((state: RootState) => state.chatInfo.data);

    const { onUnRelationship, onRelationshipBlock, onRelationshipUnBlock } = useUserEventEmitter(userChannel);
    const chatDispatch = useChatDispatch();

    const chatStatus = useSelector((state: RootState) => state.chatInfo.data.chatStatus);
    const isBlocked = chatStatus === 'blocked';

    // Handle opening the group chat modal
    const handleUpdateMembers = useCallback(async () => {
        setDropdownOpen(false); // Close dropdown first
        // Small delay to ensure dropdown closes cleanly

        setTimeout(() => {
            setIsGroupChatModalOpen(true);
        }, 100);
    }, [chatInfo.chatId]);

    // Handle closing the dialog
    const handleDialogClose = useCallback(() => {
        setIsGroupChatModalOpen(false);
        // Reset dropdown state to prevent conflicts
        setTimeout(() => {
            setDropdownOpen(false);
        }, 0);
    }, []);

    // Handle button add friend
    const handleUnFriend = useCallback((relationshipUser: Friend) => {
        setDropdownOpen(false); // Close dropdown when action is taken

        const data: UnrelationshipRequest = {
            user: {
                username: authenInfo.user.username,
                role: 'USER'
            },
            contact: {
                username: relationshipUser.username,
                role: 'USER',
                relationshipStatus: relationshipUser.relationshipStatus,
                onlineStatus: relationshipUser.onlineStatus
            }
        };
        onUnRelationship({
            relationship: data,
            cb: (contact: unknown) => {
                dispatch(removeContact(contact as Contact));
            }
        });

        // userChannel?.emit(RelationshipEvent.unRelationship, data);
    }, [authenInfo.user, userChannel]);

    /**
     * Handle leave group chat
     */
    const handleLeaveGroupChat = async () => {
        setDropdownOpen(false); // Close dropdown when action is taken

        const result = await GroupChatActions.leaveGroupChat({
            groupId: chatInfo.chatId,
            username: authenInfo.user.username
        });
        dispatch(removeContact({ chatId: chatInfo.chatId }));
        chatDispatch({
            type: 'SET_MESSAGE',
            payload: {
                receiverId: ''
            }
        })
    };

    const handleVoiceCall = () => {
        turnOnVoiceCall = !turnOnVoiceCall;
        if (turnOnVoiceCall) {
            navigator.mediaDevices.getUserMedia({ audio: true, video: true })
                .then((rs) => {
                    stream.current = rs;
                })
                .catch((error) => {
                    turnOnVoiceCall = !turnOnVoiceCall;
                });
        } else {
            stream.current?.getTracks().forEach(track => track.stop());
            stream.current = null;
        }
    }

    if(chatInfoLoading) {
        return <ChatHeaderLoading />
    }

    return (
        <>
            <div className="flex items-center justify-between p-3 border-b">
                <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 border">
                        <AvatarImage src={chatInfo.avatar || "/placeholder.svg?height=36&width=36"} alt={chatInfo.username} />
                        <AvatarFallback className="bg-slate-200 text-slate-500">{chatInfo.username.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h3 className="font-medium text-sm">{chatInfo.username}</h3>
                        <div className="flex items-center gap-1">
                            <span
                                className={`h-2 w-2 rounded-full ${chatInfo.onlineStatus === "ONLINE" ? "bg-emerald-500" : "bg-slate-300"}`}
                            ></span>
                            <span className="text-xs text-slate-500">{chatInfo.onlineStatus === "ONLINE" ? "Online" : "Offline"}</span>
                        </div>
                    </div>
                    {isBlocked && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-destructive/10 text-destructive text-xs rounded-md">
                            <AlertTriangle className="h-3 w-3" />
                            <span>Blocked by user</span>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => {
                                    handleVoiceCall();
                                }}>
                                    <Mic className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Voice call</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <DropdownMenu
                        open={dropdownOpen}
                        onOpenChange={setDropdownOpen}
                    >
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setDropdownOpen(false)}>
                                View profile
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDropdownOpen(false)}>
                                Search in conversation
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDropdownOpen(false)}>
                                Mute notifications
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setDropdownOpen(false)}>
                                Clear chat
                            </DropdownMenuItem>
                            {chatInfo.chatType === 'group' &&
                                <DropdownMenuItem
                                    onClick={handleUpdateMembers}
                                    className="flex items-center gap-2"
                                >
                                    Update members
                                </DropdownMenuItem>
                            }

                            {chatInfo.relationshipStatus === 'FRIEND' && chatInfo.chatType === 'user' &&
                                <>
                                    <DropdownMenuItem
                                        className="text-red-500"
                                        onClick={() => {
                                            handleUnFriend({
                                                chatId: chatInfo.chatId,
                                                username: chatInfo.username,
                                                role: "USER",
                                                relationshipStatus: chatInfo.relationshipStatus,
                                                onlineStatus: chatInfo.onlineStatus
                                            });
                                            dispatch(removeFriend({
                                                username: chatInfo.username,
                                            }))
                                        }}
                                    >
                                        Unfriend
                                    </DropdownMenuItem>

                                    {chatInfo.chatStatus === 'active' ||
                                        (chatInfo.chatStatus === 'blocked' && chatInfo.chatUserModeration.find(m => m.userId === authenInfo.user.username)) ?
                                        <DropdownMenuItem
                                            className="text-red-500"
                                            onClick={() => {
                                                if (!isBlocked) {
                                                    onRelationshipBlock({
                                                        userModeration: {
                                                            userId: authenInfo.user.username,
                                                            targetId: chatInfo.username,
                                                            scope: chatInfo.chatType === 'group' ? 'group' : 'dm',
                                                            action: "block"
                                                        },
                                                        cb: (params: { chatId: string, status: 'blocked' | 'active' | 'inactive' }) => {
                                                            dispatch(updateChatInfo({
                                                                chatStatus: params.status
                                                            }))
                                                        }
                                                    })
                                                } else {
                                                    onRelationshipUnBlock({
                                                        userModeration: {
                                                            userId: authenInfo.user.username,
                                                            targetId: chatInfo.username,
                                                            scope: chatInfo.chatType === 'group' ? 'group' : 'dm',
                                                        },
                                                        cb: (params: { chatId: string, status: 'active' }) => {
                                                            dispatch(updateChatInfo({
                                                                chatStatus: params.status
                                                            }))
                                                        }
                                                    })
                                                }

                                                setDropdownOpen(false);
                                            }}
                                        >
                                            {isBlocked ? 'Unblock user' : 'Block user'}
                                        </DropdownMenuItem> : <></>}
                                    {/* <DropdownMenuItem
                                        className="text-red-500"
                                        onClick={() => {
                                            if (!isBlocked) {
                                                onRelationshipBlock({
                                                    userModeration: {
                                                        userId: authenInfo.user.username,
                                                        targetId: chatInfo.username,
                                                        scope: chatInfo.chatType === 'group' ? 'group' : 'dm',
                                                        action: "block"
                                                    },
                                                    cb: (params: { chatId: string, status: 'blocked' | 'active' | 'inactive' }) => {
                                                        dispatch(updateChatInfo({
                                                            chatStatus: params.status
                                                        }))
                                                    }
                                                })
                                            }else{
                                                onRelationshipUnBlock({
                                                    userModeration: {
                                                        userId: authenInfo.user.username,
                                                        targetId: chatInfo.username,
                                                        scope: chatInfo.chatType === 'group' ? 'group' : 'dm',
                                                    },
                                                    cb: (params: { chatId: string, status: 'active' }) => {
                                                        dispatch(updateChatInfo({
                                                            chatStatus: params.status
                                                        }))
                                                    }
                                                })
                                            }

                                            setDropdownOpen(false);
                                        }}
                                    >
                                        {isBlocked ? 'Unblock user' : 'Block user'}
                                    </DropdownMenuItem> */}


                                </>
                            }

                            {chatInfo.chatType === 'group' &&
                                <DropdownMenuItem
                                    className="text-red-500"
                                    onClick={async () => {
                                        await handleLeaveGroupChat();
                                    }}
                                >
                                    Leave group
                                </DropdownMenuItem>
                            }
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <GroupChatDialog
                action="EDIT"
                isOpen={isGroupChatModalOpen}
                onClose={handleDialogClose}
            />
        </>
    )
}

export function ChatHeaderLoading() {
  return (
    <div className="flex items-center justify-between p-3 border-b">
      <div className="flex items-center space-x-3">
        {/* Avatar skeleton */}
        <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />

        <div className="flex flex-col space-y-1">
          {/* Username skeleton */}
          <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
          {/* Status skeleton */}
          <div className="h-3 w-12 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>

      {/* Action buttons skeleton */}
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
        <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
      </div>
    </div>
  )
}
