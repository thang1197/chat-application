'use client'

import { Message } from "@types";
import React, { Dispatch, SetStateAction } from "react"
import { Button } from "@components/common/shadcn/button";
import { useChatDispatch } from "../chat-messages.hook";
import { ChatMessageReactionsSelector } from "./chat-message-reactions-selector";

interface ChatMessageUtilityProps extends React.HTMLAttributes<HTMLDivElement> {
    message: Extract<Message, { typing: false }>
    messageDispatch: Dispatch<SetStateAction<Message>>
}

export function ChatMessageUtility({ message, className, messageDispatch , ...props }: ChatMessageUtilityProps) {
    const chatDispatch = useChatDispatch();

    return (
        <div className="flex items-center gap-1 flex-wrap">
            {message.reactions && message.reactions.length > 0 &&
                <Button
                    variant="ghost"
                    size="sm"
                    className={`h-7 px-2 rounded-full text-xs transition-all duration-200 hover:scale-105 flex items-center justify-center 
                            w-fit bg-accent/20 border border-accent/30 text-accent-foreground gap-0`}
                >
                    {message.reactions.map((reaction, index) => (
                        <span key={index} className="leading-none text-center flex items-center justify-center">{reaction.reaction}</span>
                    ))}
                    <span className="font-medium ml-1 text-black">{message.reactions.length}</span>
                </Button>
            }
            {/* Add Reaction Button */}
            <ChatMessageReactionsSelector 
            messageId={message._id}
            onEmojiSelected={(reactions) => {
                messageDispatch((prev) => ({
                    ...prev,
                    reactions: reactions
                }));
            }}/>

            {/* Reply Button */}
            <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 rounded-full hover:bg-muted/80 transition-all duration-200 hover:scale-105 flex items-center justify-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                onClick={(e) => {
                    chatDispatch({
                        type: 'SET_MESSAGE_REPLIED',
                        payload: {
                            _id: message._id,
                            data: message.data,
                            senderId: message.senderId
                        }
                    })
                }}
            >
                <ReplyIcon size={12} />
                <span>Reply</span>
            </Button>
        </div>
    )
}

interface ReplyIconProps {
    className?: string
    size?: number
}

export function ReplyIcon({ className = "", size = 16 }: ReplyIconProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <path d="M3.5 8L7 4.5V7C10.5 7 13 9.5 13 13C12 11 10.5 10 8.5 10H7V12.5L3.5 9V8Z" fill="currentColor" />
        </svg>
    )
}