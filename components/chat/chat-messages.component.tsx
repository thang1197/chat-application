import React, { useEffect, useRef, useState } from "react";
import { cn, formatDate, formatTime } from "@utility";
import { ScrollArea } from "@components/common/shadcn/scroll-area";
import { ScrollLoadingIndicator } from "./chat-loading.component";
import './chat.scss';
import { useChatChannel } from "@customhook";
import { useChatEventListener } from "@context";
import { MessageItem } from "./chat-message-item.component";
import { useSelector } from "react-redux";
import { RootState, useAppDispatch } from "@redux/store";
import { fetchMessagesByChatIdAsync } from "@redux/slices/messages.slices";

export const ChatMessages = () => {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [scrollToLastMessage, setScrollToLastMessage] = useState(false);

    const scrollAreaRef = useRef<HTMLDivElement>(null);

    const { chatChannel } = useChatChannel();
    // Initial states management

    // Redux state
    const chatInfoId = useSelector((state: RootState) => state.chatInfo.data.chatId);
    const messages = useSelector((state: RootState) => state.messages.data[chatInfoId]);
    const dispatch = useAppDispatch();

    const loadingInitial = useSelector((state: RootState) => state.messages.loadingInitial);
    const loadingFetchOldMessages = useSelector((state: RootState) => state.messages.loadingOldMessages);
    const errorFetchMessages = useSelector((state: RootState) => state.messages.error);

    useEffect(() => {
        console.log('Messages: ', messages);
        if (scrollAreaRef.current && messages) {
            const scrollArea = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]') as HTMLDivElement;
            if (!scrollArea) return;
            const handleScroll = async (e: Event) => {
                if (e.target instanceof HTMLDivElement && e.target.scrollTop === 0 && messages.hasNext) {
                    dispatch(fetchMessagesByChatIdAsync({
                        action: 'fetchOldMessages',
                        query: {
                            chatId: chatInfoId,
                            offset: messages.data.length > 0 ? messages.data[0]._id : undefined,
                            limit: 10
                        }
                    }))
                }
            }
            scrollArea.addEventListener('scroll', handleScroll);

            return () => {
                scrollArea.removeEventListener('scroll', handleScroll);
            }
        }
    }, [scrollAreaRef, messages]);


    // Handle listening to chat event
    useChatEventListener({
        chatChannel,
        chatInfoId,
        messages,
        setScrollToLastMessage: setScrollToLastMessage,
    });

    // useEffect(() => {
    //         if (!chatChannel || !messages) return;
    
    //         // === Handle new message ===
    //         const handleMessageReceived = (data: ISendMessage) => {
    //             const message = convertFromIMessageToMessage(data);
    //             const messageRedux = {
    //                 ...message,
    //                 createdDate:
    //                     typeof message.createdDate === "string"
    //                         ? message.createdDate
    //                         : message.createdDate.toISOString(),
    //             };
    //             dispatch(
    //                 updateMessagesByChatId({
    //                     action: "updateMessageReceived",
    //                     data: messageRedux,
    //                     chatId: chatInfoId,
    //                 })
    //             );
    //             setScrollToLastMessage(true);
    //         };
    
    //         // === Handle typing start ===
    //         const handlePartnerTypingStart = (data: {
    //             senderId: string;
    //             action: "start" | "stop";
    //             chatId: string;
    //             chatType: "user" | "group";
    //         }) => {
    //             const checkTypingMessageExist = messages.data.find((item) => item._id === "typing");
    //             if (!checkTypingMessageExist && data.chatId === chatInfoId) {
    //                 dispatch(
    //                     updateMessagesByChatId({
    //                         action: "push",
    //                         data: [
    //                             {
    //                                 typing: true,
    //                                 _id: "typing",
    //                                 chatId: chatInfoId,
    //                                 senderId: data.senderId,
    //                                 createdDate: new Date().toISOString(),
    //                             },
    //                         ],
    //                         chatId: chatInfoId,
    //                     })
    //                 );
    //             }
    //             setScrollToLastMessage(true);
    //         };
    
    //         // === Handle typing stop ===
    //         const handlePartnerTypingStop = (data: {
    //             senderId: string;
    //             action: "start" | "stop";
    //             chatId: string;
    //             chatType: "user" | "group";
    //         }) => {
    //             if (messages.data.length > 0) {
    //                 const lastMessage = messages.data[messages.data.length - 1];
    //                 if (lastMessage.typing && lastMessage._id === "typing") {
    //                     const filterMessages = [...messages.data];
    //                     filterMessages.pop();
    //                     dispatch(
    //                         updateMessagesByChatId({
    //                             action: "overwrite",
    //                             data: { data: [...filterMessages] },
    //                             chatId: chatInfoId,
    //                         })
    //                     );
    //                 }
    //             }
    //         };
    
    //         // === Handle update reaction message ===
    //         const handleMessageReactionUpdated = (data: MessageReactedUpdate) => {
    //             console.log('handleMessageReactionUpdated: ', data);
    //             dispatch(updateMessagesByChatId({
    //                 chatId: data.chatId,
    //                 action: 'update',
    //                 data: {
    //                     _id: data.messageId,
    //                     reactions: data.reactions
    //                 }
    //             }));
    //         }
    //         console.log('useChatEventListener: ', chatChannel);
    
    //         chatChannel.on(ChatEvent.MessageReceived, handleMessageReceived);
    //         chatChannel.on(ChatEvent.PartnerTypingStart, handlePartnerTypingStart);
    //         chatChannel.on(ChatEvent.PartnerTypingStop, handlePartnerTypingStop);
    //         chatChannel.on(ChatEvent.MessageReactionUpdated, handleMessageReactionUpdated);
    
    //         return () => {
    //             chatChannel.off(ChatEvent.MessageReceived, handleMessageReceived);
    //             chatChannel.off(ChatEvent.PartnerTypingStart, handlePartnerTypingStart);
    //             chatChannel.off(ChatEvent.PartnerTypingStop, handlePartnerTypingStop);
    //             chatChannel.off(ChatEvent.MessageReactionUpdated, handleMessageReactionUpdated);
    //         };
    //     }, [chatChannel, messages, chatInfoId, dispatch, setScrollToLastMessage]);


    useEffect(() => {
        if (scrollToLastMessage && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
            setScrollToLastMessage(false);
        }
    }, [scrollToLastMessage])

    useEffect(() => {
        if (loadingInitial === 'done' && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [loadingInitial])

    if (errorFetchMessages) {
        return (
            <div>
                Error: {errorFetchMessages}
            </div>
        )
    }

    return (
        <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
            {loadingInitial === 'loading' ?
                <ChatMessagesLoading /> :
                <>
                    {loadingFetchOldMessages ?
                        <div className="flex justify-center items-center">
                            <ScrollLoadingIndicator
                                size="md" />
                        </div> : <></>}

                    <div className="space-y-4">
                        {/* Date separator */}
                        <div className="flex justify-center">
                            <div className="bg-slate-100 text-slate-500 text-xs px-3 py-1 rounded-full">
                                {/* {formatDate(messages[0]?.dateCreated || new Date())} */}
                            </div>
                        </div>

                        {messages && messages.data.map((message, index) => {
                            // Check if we need to show a new date separator
                            const showDateSeparator =
                                index > 0 && formatDate(new Date(message.createdDate)) !== formatDate(new Date(messages.data[index - 1].createdDate))

                            return (
                                <div key={message._id ? message._id : index}>
                                    {showDateSeparator && (
                                        <div className="flex justify-center my-4">
                                            <div className="bg-slate-100 text-slate-500 text-xs px-3 py-1 rounded-full">
                                                {formatDate(new Date(message.createdDate))}
                                            </div>
                                        </div>
                                    )}
                                    <MessageItem
                                        messageProps={{ ...message, createdDate: new Date(message.createdDate) }} />
                                </div>
                            )
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                </>}
        </ScrollArea>
    )
}

function ChatMessagesLoading() {
    return (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
            {/* Loading text */}
            <div className="text-gray-500 mb-8">Loading messages...</div>

            {/* Message skeleton placeholders */}
            <div className="w-full max-w-2xl space-y-4">
                {/* Received message skeleton */}
                <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                    <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
                    </div>
                </div>

                {/* Sent message skeleton */}
                <div className="flex items-start space-x-3 justify-end">
                    <div className="flex-1 space-y-2 flex flex-col items-end">
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3"></div>
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-1/3"></div>
                    </div>
                    <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                </div>

                {/* Another received message skeleton */}
                <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                    <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}
