'use client';
import { createContext, PropsWithChildren, useCallback, useEffect, useMemo, useState } from "react";
import { Socket } from "socket.io-client";
import { SocketAcknowlege, SocketIOProvider } from "./socket.context";
import { INotifyUserOnlineMessage, NotificationEvent, RelationshipActionBroadcast, RelationshipEvent, UnrelationshipRequest } from "@models/socketio";
import { useDispatch } from "react-redux";
import { addFriend, removeFriend, updateFriend } from "@redux/slices/friends.slices";
import { Contact, Friend, INotification, IUserModeration, RelationshipActionRequest } from "@models/service";
import { addNotification } from "@redux/slices/notification.slices";
import { ChatStatus } from "@redux/slices/chat-info.slices";

export interface IUserChannelContext {
    userChannel: Socket | undefined;
    setUserChannel: (userChannel: Socket) => void;
}

export const UserChannelContext = createContext<IUserChannelContext>({
    userChannel: undefined,
    setUserChannel: () => { }
})

interface UserChannelProviderProps extends PropsWithChildren {
    socket: SocketIOProvider
};

export function UserChannelProvider({ children, socket }: UserChannelProviderProps) {
    const [userChannel, setUserChannel] = useState<Socket | undefined>(undefined);
    const dispatch = useDispatch();

    const userChannelContext = useMemo(() => {
        return {
            userChannel,
            setUserChannel
        }
    }, [userChannel]);

    useEffect(() => {
        if (socket && socket.user) {
            const channel = socket.user;
            if (channel) {
                setUserChannel(channel);
            }
        }
    }, [socket.user]);

    useEffect(() => {
        const onAcceptRelationship = (data: RelationshipActionBroadcast) => {
            console.log('handleAcceptRelationship: ', data);
            dispatch(addFriend(data))
        };

        const onUnRelationship = (data: RelationshipActionBroadcast) => {
            console.log('handleUnRelationship: ', data);
            dispatch(removeFriend(data));
        };

        const onNotifyUserOnline = (data: INotifyUserOnlineMessage) => {
            console.log('handleNotifyUserOnline: ', data);
            dispatch(updateFriend(data));
        };

        const onNotifyRelationshipAction = (data: INotification) => {
            console.log('onNotifyRelationshipAction: ', data);
            dispatch(addNotification(data));
        };

        if (userChannel) {
            userChannel.on(RelationshipEvent.acceptRelationship, onAcceptRelationship);
            userChannel.on(RelationshipEvent.unRelationship, onUnRelationship);
            userChannel.on(RelationshipEvent.notifyUserOnline, onNotifyUserOnline);
            userChannel.on(RelationshipEvent.notifyRelationshipAction, onNotifyRelationshipAction);

        }

        return () => {
            userChannel?.off(RelationshipEvent.acceptRelationship, onAcceptRelationship);
            userChannel?.off(RelationshipEvent.acceptRelationship, onUnRelationship);
            userChannel?.off(RelationshipEvent.notifyUserOnline, onNotifyUserOnline);
            userChannel?.off(RelationshipEvent.notifyRelationshipAction, onNotifyRelationshipAction);
        }
    }, [userChannel]);

    return (
        <UserChannelContext.Provider value={userChannelContext}>
            {children}
        </UserChannelContext.Provider>
    );

}

interface EventSendRelationshipRequest {
    relationshipRequest: { senderId: string, receiverId: string }, 
    cb?: (params: unknown) => void
};

interface EventRelationshipAction {
    relationshipAction: RelationshipActionRequest, 
    cb?: (params: unknown) => void
};

interface EventUnRelationship {
    relationship: UnrelationshipRequest, 
    cb?: (params: unknown) => void
};

interface EventRelationshipBlock {
    cb?: (params: {chatId: string, status: ChatStatus}) => void, 
    userModeration: IUserModeration
};

interface EventRelationshipUnBlock {
    cb?: (params: {chatId: string, status: 'active'}) => void, 
    userModeration: Omit<IUserModeration, 'action'>
};

interface UserEventEmitter {
    onSendRelationshipRequest: (param: EventSendRelationshipRequest) => void;
    onRelationshipAction: (param: EventRelationshipAction) => void;
    onUnRelationship: (param: EventUnRelationship) => void;
    onRelationshipBlock: (param: EventRelationshipBlock) => void;
    onRelationshipUnBlock: (param: EventRelationshipUnBlock) => void;
};

export function useUserEventEmitter(socket: Socket | undefined): UserEventEmitter {
    const onSendRelationshipRequest = useCallback(({ relationshipRequest, cb }: EventSendRelationshipRequest) => {
        if (socket) {
            socket.emit(RelationshipEvent.sendRelationshipRequest, relationshipRequest, (acknowledge: SocketAcknowlege<Contact>) => {
                if (acknowledge.acknowledge) {
                    cb?.(acknowledge.data);
                }
            });

        }
    }, [socket]);

    const onRelationshipAction = useCallback(({ relationshipAction, cb }: EventRelationshipAction) => {
        if (socket) {
            socket.emit(RelationshipEvent.handleRelationshipAction, relationshipAction, (acknowledge: SocketAcknowlege) => {
                if (acknowledge.acknowledge) {
                    cb?.(acknowledge.data);
                }
            });
        }
    }, [socket]);

    const onUnRelationship = useCallback(({relationship, cb} : EventUnRelationship) => {
        if (socket) {
            socket.emit(RelationshipEvent.unRelationship, relationship, (acknowledge: SocketAcknowlege<Contact>) => {
                if (acknowledge.acknowledge) {
                    cb?.(acknowledge.data);
                }
            });
        }
    }, [socket]);

    const onRelationshipBlock = useCallback(({cb, userModeration} : EventRelationshipBlock) => {
        console.log('onRelationshipBlock: ', userModeration);
        if (socket) {
            socket.emit(RelationshipEvent.blockRelationship, userModeration, (acknowledge: SocketAcknowlege<{chatId: string, status: 'blocked' | 'active' | 'inactive'}>) => {
                if (acknowledge.acknowledge) {
                    cb?.(acknowledge.data);
                }
            });
        }
    }, [socket])

    const onRelationshipUnBlock = useCallback(({cb, userModeration} : EventRelationshipUnBlock) => {
        if (socket) {
            socket.emit(RelationshipEvent.unBlockRelationship, userModeration, (acknowledge: SocketAcknowlege<{chatId: string, status: 'active'}>) => {
                if (acknowledge.acknowledge) {
                    cb?.(acknowledge.data);
                }
            });
        }
    }, [socket])

    return {
        onSendRelationshipRequest,
        onRelationshipAction,
        onUnRelationship,
        onRelationshipBlock,
        onRelationshipUnBlock
    }
}