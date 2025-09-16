'use client'

import { IMessageStatus } from "@models/socketio";
import { Avatar, AvatarFallback, AvatarImage } from "@components/common/shadcn/avatar";
import { RootState, useAppDispatch } from "@redux/store";
import { Message } from "@types";
import { cn, formatTime } from "@utility";
import { CheckCheck, Clock } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react"
import { useSelector } from "react-redux";
import { useChatInputRef, useChatState } from "./chat-messages.hook";
import { useChatChannel } from "@customhook";
import { useChatEventEmitter } from "@context";
import { ChatMessageUtility, FileDownload, MessageImage, TypingIndicator } from "./chat-message-item-components";
import { ReplyMessageBox } from "./chat-message-item-components/chat-relied-message";
import { updateMessagesByChatId } from "@redux/slices/messages.slices";

interface MessageItemProps {
    messageProps: Message;
}

export const MessageItem: React.FC<MessageItemProps> = ({ messageProps }) => {
    const authenInfo = useSelector((state: RootState) => state.authentication.data);
    const { chatChannel } = useChatChannel();
    const ChatEventEmitter = useChatEventEmitter(chatChannel);
    const { message: messageSend } = useChatState();
    const inputFileRef = useChatInputRef();

    const [messageDisplay, setMessageDisplay] = useState<Message>(messageProps);
    const chatInfoId = useSelector((state: RootState) => state.chatInfo.data.chatId);

    let isSend: boolean = false;

    const dispatch = useAppDispatch();

    const renderMessage = useMemo(() => {
        if (!messageDisplay.typing) {
            switch (messageDisplay.data.type) {
                case 'text': {
                    return messageDisplay.data.data;
                }
                case 'image': {
                    return (
                        <MessageImage data={messageDisplay.data.data} fileName={messageDisplay.data.fileName} />
                    )
                }
                case 'file': {
                    return (
                        <FileDownload
                            progress={messageDisplay.data.progress}
                            fileName={messageDisplay.data.fileName}
                            token={authenInfo.token}
                            key={messageDisplay._id}
                            isUploading={messageDisplay.data.progress !== undefined && messageDisplay.data.progress !== 0 && messageDisplay.data.progress !== 100}
                            isReadOnly={false}
                        />
                    )
                }
                default: {
                    return 'Not matching type';
                }
            }
        } else {
            return (
                <TypingIndicator size="sm" />
            );
        }
    }, [messageDisplay]);

    const renderMessageStatus = (status: IMessageStatus) => {
        switch (status) {
            case "PENDING":
                return <Clock className="h-3.5 w-3.5 text-slate-400" />; // clock = sending
            case "DELIVERED":
                return <CheckCheck className="h-3.5 w-3.5 text-slate-400" />; // delivered = double check (gray)
            case "SEEN":
                return <CheckCheck className="h-3.5 w-3.5 text-emerald-500" />; // seen = double check (green)
            default:
                return null;
        }
    };

    const checkIsSender = () => {
        return messageDisplay.senderId === authenInfo.user.username;
    };

    const checkIsMessageReplied = useMemo(() => {
        if (!messageProps.typing && messageProps.replyTo) {
            return <ReplyMessageBox
                messageReplied={messageProps.replyTo} />;
        }
        return <></>;
    }, [messageProps]);

    useEffect(() => {
        if (!messageProps.typing && messageProps.status === 'PENDING' && !isSend) {
            console.log('Start send message: ', messageProps)
            if (messageSend.data.type !== 'text' && inputFileRef && inputFileRef.current && inputFileRef.current.files) {
                ChatEventEmitter.onSendMessageWithFile({
                    file: inputFileRef.current.files[0],
                    payload: messageSend,
                    cb: (messageId) => {
                        setMessageDisplay({
                            ...messageProps,
                            status: 'DELIVERED',
                            _id: messageId
                        })
                    },
                    setProgress: (progress: number) => {
                        setMessageDisplay(({
                            ...messageProps,
                            data: {
                                ...messageProps.data,
                                progress: progress
                            }
                        }))
                    }
                })
            };
            if (messageSend.data.type === 'text') {
                ChatEventEmitter.onSendMessage({
                    payload: messageSend,
                    cb: (ack) => {
                        setMessageDisplay({
                            ...messageProps,
                            status: 'DELIVERED',
                            _id: ack.messageId,
                            replyTo: ack.replyTo
                        })
                        dispatch(updateMessagesByChatId({
                            chatId: chatInfoId,
                            action: 'updateSendMessage',
                            data: {
                                replaceId: messageProps._id,
                                message: {
                                    _id: ack.messageId,
                                    status: 'DELIVERED',
                                    replyTo: ack.replyTo
                                }
                            }
                        }))
                    }
                })
            }
            isSend = true;
        }
    }, [])

    useEffect(() => {
        setMessageDisplay(messageProps);
    }, [messageProps])

    return (
        <div data-message-id={messageProps._id} className={cn("flex gap-2 max-w-[90%]", checkIsSender() ? "ml-auto flex-row-reverse" : "mr-auto")}>

            <div className="grid grid-cols-[auto_1fr_auto] gap-x-2 gap-y-1">
                {!checkIsSender() && (
                    <Avatar className="h-8 w-8 mt-1">
                        <AvatarImage src={"/placeholder.svg?height=32&width=32"} alt={messageDisplay.senderId} />
                        <AvatarFallback className="bg-slate-200 text-slate-500">{messageDisplay.senderId.charAt(0)}</AvatarFallback>
                    </Avatar>
                )}

                <div
                    className={cn(
                        "rounded-lg px-3 py-2 text-sm relative",
                        checkIsSender()
                            ? "bg-slate-100 text-slate-900 rounded-tl-none"
                            : "bg-primary text-primary-foreground rounded-tr-none"
                    )}
                >
                    {checkIsMessageReplied}
                    {renderMessage}
                </div>

                <div
                    className={cn(
                        "flex items-center gap-1 mt-1 text-xs text-slate-500",
                        checkIsSender() ? "justify-end col-start-1 row-start-1" : "justify-start",
                    )}
                >
                    <span>{formatTime(messageDisplay.createdDate)}</span>
                    {checkIsSender() && !messageDisplay.typing && renderMessageStatus(messageDisplay.status)}
                </div>

                {!messageDisplay.typing &&
                    <div className="col-start-2">
                        <ChatMessageUtility
                            message={messageDisplay}
                            messageDispatch={setMessageDisplay} />
                    </div>
                }

            </div>
        </div>
    )
}