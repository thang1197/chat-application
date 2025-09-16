'use client';
import { createContext, PropsWithChildren, useEffect, useMemo, useState } from "react";
import { Socket } from "socket.io-client";
import { SocketIOProvider } from "./socket.context";
import { Contact, Group, INotification } from "@models/service";
import { addGroupChat, removeGroupChat } from "@redux/slices/group-chat.slices";
import { addNotification } from "@redux/slices/notification.slices";
import { addContact, removeContact, updateContact, updateContactPresence, upsertContact } from "@redux/slices/contacts.slices";
import { RootState, useAppDispatch } from "@redux/store";
import { updateChatInfo } from "@redux/slices/chat-info.slices";
import { useSelector } from "react-redux";

export enum NotificationEvent {
    GroupChatCreated = 'notification:group-chat:created',

    MessageReceived = 'notification:message:received',
    RelationshipRequestReceived = 'notification:relationship-request:received',
    RelationshipRequestAccepted = 'notification:relationship-request:accepted',
    RelationshipRemoved = 'notification:relationship:removed',
    UserOnlineNotified = 'notification:user-online:notified',
    UserBlocked = 'notification:user:blocked',
    UserUnblocked = 'notification:user:unblocked',
    MessageReacted = 'notification:message:reacted',

    // Group chat
    UserRemovedFromGroupChat = 'notification:group-chat:user-removed',
    UserAddedToGroupChat = 'notification:group-chat:user-added',
    GroupChatUpdated = 'notification:group-chat:updated'
}


export interface INotificationChannelContext {
    notificationChannel: Socket | undefined;
    setNotificationChannel: (userChannel: Socket) => void;
}

export const NotificationChannelContext = createContext<INotificationChannelContext>({
    notificationChannel: undefined,
    setNotificationChannel: () => { }
})

interface NotificationChannelProviderProps extends PropsWithChildren {
    socket: SocketIOProvider
};

export interface NotiyMessageReacted {
    messageId: string,
    chatId: string
    reactions: {
        reaction: string;
        userId: string;
    }[]
}

export function NotificationChannelProvider({ children, socket }: NotificationChannelProviderProps) {
    const [notificationChannel, setNotificationChannel] = useState<Socket | undefined>(undefined);
    const dispatch = useAppDispatch();
    const chatInfoId = useSelector((state: RootState) => state.chatInfo.data.chatId);

    const notificationChannelContext = useMemo(() => {
        return {
            notificationChannel,
            setNotificationChannel
        }
    }, [notificationChannel]);

    useEffect(() => {
        if (socket && socket.notification) {
            const channel = socket.notification;
            if (channel) {
                setNotificationChannel(channel);
            }
        }
    }, [socket.notification]);

    useEffect(() => {
        if (notificationChannel) {
            const messageReceive = (data: INotification) => {
                dispatch(addNotification(data));
            };
            notificationChannel.on(NotificationEvent.MessageReceived, messageReceive);

            notificationChannel.on(NotificationEvent.GroupChatCreated, (data) => {
                console.log('notifyGroupChatCreated: ', data);
                const groupChat: Group = {
                    groupId: data.groupId,
                    groupName: data.groupName,
                    groupMember: data.groupMember
                };
                dispatch(addGroupChat(groupChat));
            });

            /**
             * Notify groupchat
             */
            notificationChannel.on(NotificationEvent.UserRemovedFromGroupChat, (data: INotification<Contact>) => {
                dispatch(removeContact(data.data));
            });

            const userAddedToGroupChat = (data: INotification<Contact>) => {
                dispatch(addContact(data.data));
                dispatch(addNotification(data));
            }
            notificationChannel.on(NotificationEvent.UserAddedToGroupChat, userAddedToGroupChat);

            const userRemovedFromGroupChat = (data: INotification) => {
                dispatch(addNotification(data));
            }
            notificationChannel.on(NotificationEvent.UserRemovedFromGroupChat, userRemovedFromGroupChat);

            const groupChatUpdated = (data: INotification<Contact>) => {
                dispatch(upsertContact(data.data));
            }
            notificationChannel.on(NotificationEvent.GroupChatUpdated, groupChatUpdated);

            // Notify relationship
            const relationshipRequestAccepted = (data: INotification<Contact>) => {
                console.log('relationshipRequestAccepted: ', data)
                dispatch(addContact(data.data));
            }
            notificationChannel.on(NotificationEvent.RelationshipRequestAccepted, relationshipRequestAccepted);

            const relationshipRemoved = (data: INotification<Contact>) => {
                dispatch(removeContact(data.data));
            }
            notificationChannel.on(NotificationEvent.RelationshipRemoved, relationshipRemoved);

            // Notify user online
            const userOnlineNotified = (data: INotification<Pick<Contact, 'chatId' | 'contactName' | 'onlineStatus'>>) => {
                console.log('Notify user presence: ', data);
                dispatch(updateContactPresence(data.data));
            };
            notificationChannel.on(NotificationEvent.UserOnlineNotified, userOnlineNotified);

            // Notify user blocked
            const userBlocked = (data: INotification<{ chatId: string, status: 'blocked' | 'active' | 'inactive' }>) => {
                if (data.data.chatId === chatInfoId) {
                    dispatch(updateChatInfo({ chatStatus: data.data.status }))
                }
            }
            notificationChannel.on(NotificationEvent.UserBlocked, userBlocked);

            // Notify message reacted
            const messageReacted = (data: INotification<NotiyMessageReacted>) => {
                console.log('messageReacted: ', data);
                // dispatch(updateMessagesByChatId({
                //     chatId: data.data.chatId,
                //     action: 'update',
                //     data: {
                //         _id: data.data.messageId,
                //         reactions: data.data.reactions
                //     }
                // }));
            };
            notificationChannel.on(NotificationEvent.MessageReacted, messageReacted);

            return () => {
                notificationChannel.off(NotificationEvent.GroupChatCreated);
                notificationChannel.off(NotificationEvent.UserAddedToGroupChat);
                notificationChannel.off(NotificationEvent.UserRemovedFromGroupChat);
                notificationChannel.off(NotificationEvent.GroupChatUpdated, groupChatUpdated);
                notificationChannel.off(NotificationEvent.MessageReceived, messageReceive);
                notificationChannel.off(NotificationEvent.UserAddedToGroupChat, userAddedToGroupChat);
                notificationChannel.off(NotificationEvent.UserRemovedFromGroupChat, userRemovedFromGroupChat);
                notificationChannel.off(NotificationEvent.RelationshipRequestAccepted, relationshipRequestAccepted);
                notificationChannel.off(NotificationEvent.RelationshipRemoved, relationshipRemoved);
                notificationChannel.off(NotificationEvent.UserOnlineNotified, userOnlineNotified);
                notificationChannel.off(NotificationEvent.UserBlocked, userBlocked);
                notificationChannel.off(NotificationEvent.MessageReacted, messageReacted);
            }
        }
    }, [notificationChannel]);

    return (
        <NotificationChannelContext.Provider value={notificationChannelContext}>
            {children}
        </NotificationChannelContext.Provider>
    );

}