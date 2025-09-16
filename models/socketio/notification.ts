export enum NotificationEvent {
    notifyUserOnline = 'notifyUserOnline'
}

export interface INotifyUserOnlineMessage {
    username: string,
    onlineStatus: "ONLINE" | "OFFLINE"
};