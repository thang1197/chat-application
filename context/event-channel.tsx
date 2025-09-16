'use client';
import { createContext, PropsWithChildren, useCallback, useEffect, useMemo, useState } from "react";
import { Socket } from "socket.io-client";
import { SocketAcknowlege, SocketIOProvider } from "./socket.context";

export enum EventChannelEvent {
    typingStart = 'typing:start',      // sender → server
    typingStop = 'typing:stop',        // sender → server
    partnerTypingStart = 'partner:typing:start', // server → receiver
    partnerTypingStop = 'partner:typing:stop'    // server → receiver
};

export interface IEventChannelContext {
    eventChannel: Socket | undefined;
    setEventChannel: (userChannel: Socket) => void;
}

export const EventChannelContext = createContext<IEventChannelContext>({
    eventChannel: undefined,
    setEventChannel: () => { }
})

interface EventChannelProviderProps extends PropsWithChildren {
    socket: SocketIOProvider
};

export function EventChannelProvider({ children, socket }: EventChannelProviderProps) {
    const [eventChannel, setEventChannel] = useState<Socket | undefined>(undefined);

    const eventChannelContext = useMemo(() => {
        return {
            eventChannel,
            setEventChannel
        }
    }, [eventChannel]);

    useEffect(() => {
        if (socket && socket.event) {
            const channel = socket.event;
            if (channel) {
                setEventChannel(channel);
            }
        }
    }, [socket.event]);

    return (
        <EventChannelContext.Provider value={eventChannelContext}>
            {children}
        </EventChannelContext.Provider>
    );

}

interface EventEmitter {
    onTyping: (param: IEventTyping) => void;
}

export interface IEventTyping { data: { senderId: string, receiverId: string, action: 'start' | 'stop', chatId: string }, cb?: (params: unknown) => void }

export function useEventEmitter(socket: Socket | undefined): EventEmitter {

    const onTyping = useCallback(({ data, cb }: IEventTyping) => {
        if (socket) {
            if (data.action === 'start') {
                socket.emit(EventChannelEvent.typingStart, data)
            }

            if (data.action === 'stop') {
                socket.emit(EventChannelEvent.typingStop, data)
            }
        }
    }, [socket]);

    return {
        onTyping
    };
}