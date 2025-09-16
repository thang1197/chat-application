import { useCallback, useContext, useState } from "react"
import { Check, Clock, UserPlus } from "lucide-react"
import { Button } from "@components/common/shadcn/button"
import { Badge } from "@components/common/shadcn/badge"
import { Avatar } from "@components/common/shadcn/avatar"
import { Friend } from "@models/service"
import { Socket } from "socket.io-client"
import { AuthenInterface } from "@redux/slices/authen.slices"
import { RelationshipStatus } from "@models/common"
import { useChatDispatch, useChatState } from "@components/chat/chat-messages.hook"
import { useUserEventEmitter } from "@context"
import { useAppDispatch } from "@redux/store"
import { updateChatInfo } from "@redux/slices/chat-info.slices"

interface UserProfileSearchModalProps {
    authenInfo: AuthenInterface;
    relationshipUser: Friend;
    userChannel: Socket | undefined;
    onClick?: () => void;
};

export function UserProfileSearchModal({ relationshipUser, authenInfo, userChannel, onClick }: UserProfileSearchModalProps) {
    const dispatch = useAppDispatch();
    const chatDispatch = useChatDispatch();

    return (
        <div
            key={relationshipUser.username}
            className="flex items-start gap-4 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer z-0"
            onClick={() => {

                chatDispatch({
                    type: 'SET_MESSAGE',
                    payload: {
                        receiverId: relationshipUser.username
                    }
                });

                dispatch(updateChatInfo({
                    chatType: 'user',
                    username: relationshipUser.username,
                    avatar: relationshipUser.avatar ? relationshipUser.avatar : '',
                    onlineStatus: relationshipUser.onlineStatus,
                    relationshipStatus: relationshipUser.relationshipStatus,
                }))
                onClick?.();
            }}
        >
            {/* ... Avatar and user details ... */}

            <Avatar className="h-12 w-12 border">
                {relationshipUser.avatar ? (
                    <img src={relationshipUser.avatar || "/placeholder.svg"} alt={relationshipUser.username} />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-primary/10 text-primary font-medium">
                        {relationshipUser.username.charAt(0)}
                    </div>
                )}
                <div
                    className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${relationshipUser.onlineStatus === "ONLINE"
                        ? "bg-green-500"
                        : relationshipUser.onlineStatus === "OFFLINE"
                            ? "bg-yellow-500"
                            : relationshipUser.onlineStatus === "OFFLINE"
                                ? "bg-red-500"
                                : "bg-gray-500"
                        }`}
                />
            </Avatar>

            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="font-medium text-sm">{relationshipUser.username}</h4>
                        <p className="text-xs text-muted-foreground">{relationshipUser.username}</p>
                    </div>
                    {relationshipUser.onlineStatus === "ONLINE" && (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                            Online
                        </Badge>
                    )}
                </div>

                <p className="text-xs text-muted-foreground mt-1 truncate">{relationshipUser.bio}</p>

                <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted-foreground">{relationshipUser.mutualFriends} mutual friends</span>

                    <div onClick={(e) => e.stopPropagation()}>
                        <RelationshipAction
                            authenInfo={authenInfo}
                            relationshipUser={relationshipUser}
                            userChannel={userChannel}
                            handleAcceptRequest={function (username: string): void {
                                throw new Error("Function not implemented.");
                            }}
                            handleSendRelationshipRequest={function (username: string): void {
                                throw new Error("Function not implemented.");
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}

interface RelationshipActionProps {
    authenInfo: { user: { username: string, role: string } };
    userChannel: Socket | undefined;
    relationshipUser: Friend;
    handleAcceptRequest: (username: string) => void;
    handleSendRelationshipRequest: (username: string) => void;
};

const RelationshipAction = ({ authenInfo, userChannel, relationshipUser, handleAcceptRequest, handleSendRelationshipRequest }: RelationshipActionProps) => {
    const { onSendRelationshipRequest } = useUserEventEmitter(userChannel);
    const [status, setStatus] = useState<RelationshipStatus>(relationshipUser.relationshipStatus);

    const HandleStatus = () => {
        switch (status) {
            case RelationshipStatus.FRIEND: {
                return (
                    <Badge className="bg-green-600 text-white border-0">
                        <Check className="h-3 w-3 mr-1" />
                        Friends
                    </Badge>
                )
            }
            case RelationshipStatus.PENDING: {
                return (
                    <Badge className="bg-yellow-600 text-white border-0">
                        <Clock className="h-3 w-3 mr-1" />
                        Pending
                    </Badge>
                )
            }
            default: {
                return (
                    <Button size="sm" className="h-8 text-xs z-10"
                        onClick={() => {
                            onSendRelationshipRequest({
                                relationshipRequest: {
                                    senderId: authenInfo.user.username,
                                    receiverId: relationshipUser.username
                                },
                                cb: () => {
                                    setStatus(RelationshipStatus.PENDING)
                                }
                            });
                        }}>
                        <UserPlus className="h-3 w-3 mr-1" />
                        Add Friend
                    </Button>
                )
            }
        }
    }
    // Handle button add friend
    // const handleRelationshipRequest = useCallback((relationshipUser: Friend) => {
    //     userChannel?.emit(RelationshipEvent.sendRelationshipRequest, {
    //         senderId: authenInfo.user.username,
    //         receiverId: relationshipUser.username
    //     });
    // }, [authenInfo.user, userChannel]);

    return (
        <HandleStatus />
    )
}