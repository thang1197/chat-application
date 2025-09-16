import { Button } from "@components/common/shadcn/button"
import { Textarea } from "@components/common/shadcn/textarea"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@components/common/shadcn/tooltip"
import { useChatState, useChatDispatch, useChatInputRef } from "./chat-messages.hook"
import { ISendMessage, IMessageData } from "@models/socketio"
import { File, ImageIcon, Paperclip, Send, Smile, X } from "lucide-react"
import { ChangeEvent, useEffect, useRef, useState } from "react"
import { Socket } from "socket.io-client"
import { convertFromIMessageToMessage } from "utility/mapping"
import { Message } from "@types"
import { useSelector } from "react-redux"
import { RootState, useAppDispatch } from "@redux/store"
import { updateMessagesByChatId } from "@redux/slices/messages.slices"
import { useChatEventEmitter } from "@context"


interface ChatInputProps {
    chatChannel: Socket
};

export function ChatInput({ chatChannel }: ChatInputProps) {
    const { message, messageReplied } = useChatState();
    const inputFileRef = useChatInputRef();
    const chatDispatch = useChatDispatch();

    const [messageData, setMessageData] = useState<IMessageData>(message.data);
    const { onTyping } = useChatEventEmitter(chatChannel);
    const inputEvent = useRef<NodeJS.Timeout | null>(null)

    const [isUploadFile, setIsUploadFile] = useState<boolean>(false);

    // Redux state
    const chatInfoStatus = useSelector((state: RootState) => state.chatInfo.data.chatStatus);
    const chatInfoId = useSelector((state: RootState) => state.chatInfo.data.chatId);
    const chatInfoType = useSelector((state: RootState) => state.chatInfo.data.chatType);
    const isBlocked = chatInfoStatus === 'blocked';
    const dispatch = useAppDispatch();

    // Chat event emitter from chat-messages.hook.ts
    const handleSendMessage = async () => {
        if (!messageData.data.trim() && !isUploadFile) return;

        const messageSend : ISendMessage = {
            ...message,
            data: messageData,
            status: 'PENDING',
            _id: crypto.randomUUID(),
            replyTo: messageReplied._id ? messageReplied._id : undefined
        };

        chatDispatch({
            type: 'SET_MESSAGE',
            payload: {
                data: messageData,
                status: 'PENDING',
                _id: crypto.randomUUID(),
                replyTo: messageReplied._id ? messageReplied._id : undefined
            }
        });

        dispatch(updateMessagesByChatId({
            action: 'push',
            data: [{ 
                ...messageSend,
                createdDate: message.createdDate.toISOString(), 
                typing: false, 
                replyTo: messageReplied._id ? messageReplied : null 
            }],
            chatId: chatInfoId
        }));

        chatDispatch({
            type: 'SET_DEFAULT_MESSAGE_REPLIED',
            payload: null
        });

        setMessageData(({
            ...messageData,
            data: ''
        }));
    };

    const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
        console.log('Files: ', e.target.files);
        if (e.target.files && e.target.files.length > 0) {
            setIsUploadFile(true);
            setMessageData({
                ...messageData,
                fileName: e.target.files[0].name,
                startByte: 0,
                isCompleted: false
            })
        }
    }

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        setMessageData({
            ...messageData,
            data: e.target.value,
            type: 'text'
        });
        if (inputFileRef?.current) {
            inputFileRef.current.value = '';
        }
        setIsUploadFile(false);

        if (inputEvent.current) {
            clearTimeout(inputEvent.current);
        };

        inputEvent.current = setTimeout(() => {
            onTyping({
                data: {
                    action: 'stop',
                    receiverId: message.receiverId,
                    senderId: message.senderId,
                    chatId: chatInfoId,
                    chatType: chatInfoType
                }
            })
        }, 1000);

        onTyping({
            data: {
                action: 'start',
                receiverId: message.receiverId,
                senderId: message.senderId,
                chatId: chatInfoId,
                chatType: chatInfoType
            }
        })
    }

    if (isBlocked) {
        return (
            <div className="p-3 border-t">
                <div className="text-center text-red-500">
                    You cannot send messages in this chat because it is blocked.
                </div>
            </div>
        );
    }

    return (
        <div className="p-3 border-t">
            <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                    <ReplyMessageBox />
                    <Textarea
                        value={messageData.data}
                        onChange={handleChange}
                        placeholder="Type a message..."
                        className="min-h-[80px] resize-none pr-12 py-3"
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault()
                                handleSendMessage()
                            }
                        }}
                    />
                    <div className="absolute bottom-2 right-2 flex gap-1">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                        <Smile className="h-5 w-5 text-slate-500" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Add emoji</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full">
                                    <Paperclip className="h-5 w-5 text-slate-500" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Attach file</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <Button onClick={handleSendMessage} disabled={!messageData.data.trim() && !isUploadFile} size="icon" className="h-10 w-10 rounded-full">
                        <Send className="h-5 w-5" />
                    </Button>
                </div>
            </div>

            <div className="flex justify-center mt-2">
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="h-8 rounded-full flex gap-1"
                        onClick={() => {
                            if (inputFileRef?.current) {
                                setMessageData({
                                    ...messageData,
                                    type: 'image'
                                })
                                inputFileRef.current.accept = 'image/*';
                                inputFileRef.current.click();
                            }
                        }}>
                        <ImageIcon className="h-4 w-4" />
                        <span>Photo</span>
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 rounded-full flex gap-1"
                        onClick={() => {
                            if (inputFileRef?.current) {
                                setMessageData({
                                    ...messageData,
                                    type: 'file'
                                })
                                inputFileRef.current.accept = '';
                                inputFileRef.current.click();
                            }
                        }}>
                        <File className="h-4 w-4" />
                        <span>File</span>
                    </Button>
                    <input
                        className="hidden"
                        type="file"
                        ref={inputFileRef}
                        onChange={handleFileUpload} />
                </div>
            </div>
        </div>
    )
}

function ReplyMessageBox() {
    const authenInfo = useSelector((state: RootState) => state.authentication.data);
    const { messageReplied } = useChatState();
    const chatDipatch = useChatDispatch();
    const [isVisible, setIsVisible] = useState<boolean>(false);

    useEffect(() => {
        if (messageReplied._id) {
            setIsVisible(true);
        }else{
            setIsVisible(false);
        }
    }, [messageReplied._id])

    return (
        <>
            {isVisible && <div className="px-4 py-2 bg-muted/50 border-t border-border">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <div className="w-1 h-8 bg-primary rounded-full"></div>
                        <div>
                            <p className="text-xs text-muted-foreground font-medium">
                                Replying to {messageReplied.senderId !== authenInfo.user.username ? messageReplied.senderId : "You"}
                            </p>
                            <p className="text-sm text-foreground truncate max-w-xs">{messageReplied.data.data}</p>
                        </div>
                    </div>
                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => {
                        chatDipatch({
                            type: 'SET_MESSAGE_REPLIED',
                            payload: {
                                senderId: '',
                                data: {
                                    ...messageReplied.data,
                                    data: ''
                                },
                                _id: ''
                            }
                        });
                        setIsVisible(false);
                    }}>
                        <X className="h-3 w-3" />
                    </Button>
                </div>
            </div>}
        </>
    )
}


