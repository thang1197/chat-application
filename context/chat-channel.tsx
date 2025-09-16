'use client';
import { createContext, PropsWithChildren, useCallback, useEffect, useMemo, useState } from "react";
import { Socket } from "socket.io-client";
import { SocketAcknowlege, SocketIOProvider } from "./socket.context";
import { EventReactMessageCallback, EventReactMessagePayload, ISendMessage, SocketEvent } from "@models/socketio";
import { Message, MessageReplied } from "@types";
import { useAppDispatch } from "@redux/store";
import { convertFromIMessageToMessage } from "utility/mapping";
import { MessageRedux, updateMessagesByChatId } from "@redux/slices/messages.slices";
import { PaginationResult } from "@models/api";
import { NotiyMessageReacted } from "./notification-channel";

export enum ChatEvent {
    SendMessage = 'chat:message:send',
    MessageReceived = 'chat:message:received',
    JoinRoom = 'chat:room:join',
    JoinGroupChatRoom = 'chat:room:group-chat:join',
    UserTypingStart = 'chat:user:typing:start',
    UserTypingStop = 'chat:user:typing:stop',
    PartnerTypingStart = 'chat:partner:typing:start',
    PartnerTypingStop = 'chat:partner:typing:stop',
    MessageReact = 'chat:message:react',
    MessageReactionUpdated = 'chat:message:reaction:updated'
};

export interface IEventTyping {
    data: { senderId: string, receiverId: string, action: 'start' | 'stop', chatId: string, chatType: 'user' | 'group' },
    cb?: (params: unknown) => void
}

export interface IChatChannelContext {
    chatChannel: Socket | undefined;
    setChatChannel: (userChannel: Socket) => void;
}

export const ChatChannelContext = createContext<IChatChannelContext>({
    chatChannel: undefined,
    setChatChannel: () => { }
})

interface ChatChannelProviderProps extends PropsWithChildren {
    socket: SocketIOProvider
};

export function ChatChannelProvider({ children, socket }: ChatChannelProviderProps) {
    const [chatChannel, setChatChannel] = useState<Socket | undefined>(undefined);

    const chatChannelContext = useMemo(() => {
        return {
            chatChannel,
            setChatChannel
        }
    }, [chatChannel]);

    useEffect(() => {
        if (socket && socket.chat) {
            const channel = socket.chat;
            if (channel) {
                setChatChannel(channel);
            }
        }
    }, [socket.chat]);

    useEffect(() => {
        if (chatChannel) {

        }
    }, [chatChannel]);

    return (
        <ChatChannelContext.Provider value={chatChannelContext}>
            {children}
        </ChatChannelContext.Provider>
    );

}


interface EventReactMessage {
    cb?: (param: {
        messageId: string,
        chatId: string
        reactions: {
            reaction: string;
            userId: string;
        }[];
    }) => void;
    payload: EventReactMessagePayload
}

type EventJoinRoomChatPayload = {
    userId: string;
    chatId: string;
}

interface ChatEventEmitter {
    onSendMessage: (params: { payload: ISendMessage, cb: (ack: AcknowledgeMessageSend) => void }) => void,
    onSendMessageWithFile: (params: { file: File, payload: ISendMessage, cb: (messageId: string) => void, setProgress: (progress: number) => void }) => void
    onJoinRoomGroupChat: (params: { payload: { groupId: string }, cb?: () => void }) => void
    onTyping: (param: IEventTyping) => void;
    onReactMessage: (param: SocketEvent<EventReactMessagePayload, EventReactMessageCallback>) => void;
    onJoinRoomChat: (params: SocketEvent<EventJoinRoomChatPayload, never>) => void;
};

export interface AcknowledgeMessageSend {
    isCompleted: boolean,
    fileName: string,
    filePath: string,
    chatId: string,
    messageId: string,
    replyTo: MessageReplied | null
};

export function useChatEventEmitter(socket: Socket | undefined): ChatEventEmitter {

    const onSendMessage = useCallback(({ payload, cb }: { payload: ISendMessage, cb: (ack: AcknowledgeMessageSend) => void }) => {
        if (socket) {
            console.log('Send message: ', payload);
            socket.emit(ChatEvent.SendMessage, payload, (ack: AcknowledgeMessageSend) => {
                if (ack.isCompleted) {
                    cb(ack);
                }
            });
        }
    }, [socket]);

    const onSendMessageWithFile = useCallback(async ({ file, payload, cb, setProgress }: {
        file: File,
        payload: ISendMessage,
        cb: (messageId: string) => void,
        setProgress: (progress: number) => void
    }) => {
        if (socket) {
            const fileReader = new FileReader();
            const CHUNK_SIZE = 0.1 * 1024 * 1024; // 3MB chunk size
            const fileMessagePayload = {
                ...payload,
                data: {
                    ...payload.data,
                    startByte: 0,
                    isCompleted: false,
                    filePath: ''
                }
            };

            const sendFileChunk = async ({ fileBuffer }: {
                fileBuffer: ArrayBuffer,
            }) => {
                fileMessagePayload.data.fileContent = fileBuffer;
                fileMessagePayload.data.isCompleted = fileMessagePayload.data.startByte + CHUNK_SIZE >= file.size;
                console.log('File buffer: ', fileBuffer, 'Start byte: ', fileMessagePayload.data.startByte, 'Chunk size: ', CHUNK_SIZE);

                // Emit the message with file chunk
                socket.emit(ChatEvent.SendMessage, fileMessagePayload, (response: AcknowledgeMessageSend) => {
                    console.log('File sent: ', fileMessagePayload, response);
                    if (response.isCompleted) {
                        const calculatedProgress = file.size === 0 ? 0 : (fileMessagePayload.data.startByte / file.size) * 100;
                        setProgress(calculatedProgress)

                        if (!fileMessagePayload.data.isCompleted) {
                            fileMessagePayload.data.startByte += CHUNK_SIZE;
                            fileReader.readAsArrayBuffer(file.slice(fileMessagePayload.data.startByte, fileMessagePayload.data.startByte + CHUNK_SIZE));
                        } else {
                            console.log('Done file');
                            setProgress(100);
                            cb(response.messageId);
                        }
                    }
                });
            };

            fileReader.onload = (event) => {
                if (!event.target) {
                    console.error("FileReader target is null");
                    return;
                }
                const fileBuffer = event.target.result as ArrayBuffer;
                sendFileChunk({
                    fileBuffer
                })
            }

            fileReader.readAsArrayBuffer(file.slice(0, CHUNK_SIZE));
        }
    }, [socket]);

    const onJoinRoomGroupChat = useCallback(async ({ payload, cb }: { payload: { groupId: string }, cb?: () => void }) => {
        if (socket) {
            socket.emit(ChatEvent.JoinGroupChatRoom, payload, (response: SocketAcknowlege) => {
                if (response.acknowledge && cb) {
                    cb();
                }
            })
        }
    }, [socket]);

    const onTyping = useCallback(({ data, cb }: IEventTyping) => {
        if (socket) {
            if (data.action === 'start') {
                socket.emit(ChatEvent.UserTypingStart, data)
            }

            if (data.action === 'stop') {
                socket.emit(ChatEvent.UserTypingStop, data)
            }
        }
    }, [socket]);

    const onJoinRoomChat = useCallback(({payload, cb} : SocketEvent<EventJoinRoomChatPayload, never>) => {
        if (socket) {
            socket.emit(ChatEvent.JoinRoom, payload);
        }
    }, [socket])

    const onReactMessage = useCallback(({ payload, cb }: EventReactMessage) => {
        if (socket) {
            console.log('ChatEvent.MessageReact Payload: ', payload)
            socket.emit(ChatEvent.MessageReact, payload, (ack: SocketAcknowlege<{
                messageId: string,
                chatId: string
                reactions: {
                    reaction: string;
                    userId: string;
                }[]
            }>) => {
                if (cb && ack.acknowledge) {
                    console.log('ChatEvent.MessageReact Ack: ', ack.data)
                    cb(ack.data);
                }
            })
        }
    }, [socket])

    return {
        onSendMessage,
        onSendMessageWithFile,
        onJoinRoomGroupChat,
        onTyping,
        onReactMessage,
        onJoinRoomChat
    }
}


export type MessageReactedUpdate = NotiyMessageReacted;

export const useChatEventListener = ({
    chatChannel,
    chatInfoId,
    messages,
    setScrollToLastMessage,
}: {
    chatChannel: Socket | undefined;
    chatInfoId: string;
    messages: PaginationResult<MessageRedux>;
    setScrollToLastMessage: (val: boolean) => void;
}) => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        if (!chatChannel || !messages) return;

        // === Handle new message ===
        const handleMessageReceived = (data: Message) => {
            const messageRedux = {
                ...data,
                createdDate:
                    typeof data.createdDate === "string"
                        ? data.createdDate
                        : data.createdDate.toISOString(),
            };
            dispatch(
                updateMessagesByChatId({
                    action: "updateMessageReceived",
                    data: messageRedux,
                    chatId: chatInfoId,
                })
            );
            console.log('handleMessageReceived: ', data, messageRedux);
            setScrollToLastMessage(true);
        };

        // === Handle typing start ===
        const handlePartnerTypingStart = (data: {
            senderId: string;
            action: "start" | "stop";
            chatId: string;
            chatType: "user" | "group";
        }) => {
            const checkTypingMessageExist = messages.data.find((item) => item._id === "typing");
            if (!checkTypingMessageExist && data.chatId === chatInfoId) {
                dispatch(
                    updateMessagesByChatId({
                        action: "push",
                        data: [
                            {
                                typing: true,
                                _id: "typing",
                                chatId: chatInfoId,
                                senderId: data.senderId,
                                createdDate: new Date().toISOString(),
                            },
                        ],
                        chatId: chatInfoId,
                    })
                );
            }
            setScrollToLastMessage(true);
        };

        // === Handle typing stop ===
        const handlePartnerTypingStop = (data: {
            senderId: string;
            action: "start" | "stop";
            chatId: string;
            chatType: "user" | "group";
        }) => {
            if (messages.data.length > 0) {
                const lastMessage = messages.data[messages.data.length - 1];
                if (lastMessage.typing && lastMessage._id === "typing") {
                    const filterMessages = [...messages.data];
                    filterMessages.pop();
                    dispatch(
                        updateMessagesByChatId({
                            action: "overwrite",
                            data: { data: [...filterMessages] },
                            chatId: chatInfoId,
                        })
                    );
                }
            }
        };

        // === Handle update reaction message ===
        const handleMessageReactionUpdated = (data: MessageReactedUpdate) => {
            console.log('handleMessageReactionUpdated: ', data);
            dispatch(updateMessagesByChatId({
                chatId: data.chatId,
                action: 'update',
                data: {
                    _id: data.messageId,
                    reactions: data.reactions
                }
            }));
        }
        console.log('useChatEventListener: ', chatChannel);

        chatChannel.on(ChatEvent.MessageReceived, handleMessageReceived);
        chatChannel.on(ChatEvent.PartnerTypingStart, handlePartnerTypingStart);
        chatChannel.on(ChatEvent.PartnerTypingStop, handlePartnerTypingStop);
        chatChannel.on(ChatEvent.MessageReactionUpdated, handleMessageReactionUpdated);

        return () => {
            chatChannel.off(ChatEvent.MessageReceived, handleMessageReceived);
            chatChannel.off(ChatEvent.PartnerTypingStart, handlePartnerTypingStart);
            chatChannel.off(ChatEvent.PartnerTypingStop, handlePartnerTypingStop);
            chatChannel.off(ChatEvent.MessageReactionUpdated, handleMessageReactionUpdated);
        };
    }, [chatChannel, messages, chatInfoId, dispatch, setScrollToLastMessage]);
};