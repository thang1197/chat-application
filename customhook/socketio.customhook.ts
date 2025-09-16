import { useContext, useEffect, useState } from "react";
// import { SocketIOService } from "@service";
import { IUserChannelContext, UserChannelContext, ChatChannelContext, IChatChannelContext, INotificationChannelContext, NotificationChannelContext } from "@context";
import { EventChannelContext, IEventChannelContext } from "context/event-channel";


export function useChatChannel () : IChatChannelContext{
    try {
        const context = useContext(ChatChannelContext);
        if (!context) {
            throw new Error("useUserChannel must be used within a UserChannelProvider");
        }
        return context;
    } catch (error) {
        throw new Error("Error in useChatChannel: " + error);
    }
}

export function useUserChannel () : IUserChannelContext {
    try {
        const context = useContext(UserChannelContext);
        if (!context) {
            throw new Error("useUserChannel must be used within a UserChannelProvider");
        }
        return context;
    } catch (error) {
        throw new Error("Error in useUserChannel" + error);
    }
}

export function useNotificationChannel () : INotificationChannelContext {
    try {
        const context = useContext(NotificationChannelContext);
        if (!context) {
            throw new Error("useUserChannel must be used within a UserChannelProvider");
        }
        return context;
    } catch (error) {
        throw new Error("Error in useUserChannel" + error);
    }
}

export function useEventChannel () : IEventChannelContext {
    try {
        const context = useContext(EventChannelContext);
        if (!context) {
            throw new Error("useUserChannel must be used within a UserChannelProvider");
        }
        return context;
    } catch (error) {
        throw new Error("Error in useUserChannel" + error);
    }
}
