'use client'
import { Contact, } from "@models/service";
import { Avatar, AvatarFallback, AvatarImage } from "@components/common/shadcn/avatar";
import { Circle, UserRound, UsersRound } from "lucide-react";
import { OnlineStatus, RelationshipStatus } from "@models/common";
import { useChatDispatch, useChatState } from "@components/chat/chat-messages.hook";
import { useDispatch } from "react-redux";
import { updateChatInfo } from "@redux/slices/chat-info.slices";

interface ContactItemProps extends Contact {

};

export const ContactItem = ({ contact, isSelected, onClick }: { contact: ContactItemProps; isSelected?: boolean; onClick?: () => void }) => {
    // const { setMessage } = useChatState();
    const chatDispatch = useChatDispatch();
    const dispatch = useDispatch();

    return (
        <div
            className={`flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors ${isSelected ? "bg-slate-100" : ""
                }`}
            onClick={(e) => {
                // setMessage((prev) => ({
                //     ...prev,
                //     receiverId: contact.contactName,
                //     messageType: contact.contactType === 'user' ? 'USER' : 'GROUP',
                //     chatId: contact.chatId
                // }));

                chatDispatch({
                    type: 'SET_MESSAGE',
                    payload: {
                        receiverId: contact.contactName,
                        messageType: contact.contactType === 'user' ? 'USER' : 'GROUP',
                        chatId: contact.chatId
                    }
                })

                dispatch(updateChatInfo({
                    username: contact.contactName,
                    avatar: contact.avatar ? contact.avatar : '',
                    onlineStatus: contact.onlineStatus,
                    relationshipStatus: RelationshipStatus.FRIEND,
                    chatId: contact.chatId,
                    chatType: contact.contactType,
                }))

            }}
        >
            <Avatar className="h-10 w-10 border">
                <AvatarImage src={contact.avatar || "/placeholder.svg?height=40&width=40"} alt={contact.contactName} />
                <AvatarFallback className="bg-slate-200 text-slate-500">{contact.contactName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium text-sm">{contact.contactName}</p>
                        <p className="text-xs text-slate-500 truncate">@{contact.contactName}</p>
                    </div>
                    {/* <p className="font-medium text-sm">{contact.contactName}</p> */}
                    <div className="flex items-center gap-1">
                        {contact.contactType === 'user' ? <UserRound /> :
                            <UsersRound />}
                        <Circle
                            className={`h-2 w-2 ${contact.onlineStatus === 'ONLINE' ? "fill-green-500 text-green-500" : "fill-slate-300 text-slate-300"
                                }`}
                        />
                        <span className="text-xs text-slate-500">{contact.onlineStatus === "ONLINE" ? "ONLINE" : "OFFLINE"}</span>
                    </div>
                </div>
                {/* <p className="text-xs text-slate-500 truncate">@{contact.contactName}</p> */}
                {contact.lastMessage && <p className="text-xs text-slate-500 truncate mt-1">{contact.lastMessage}</p>}
            </div>
        </div>
    )
}