import { RequestQuery } from "@models/api";

export interface INotification<T = any>{
    _id: string;
    type: string;
    senderId: string;
    notification: string;
    createdDate: Date;
    status: "READ" | "UNREAD";
    data: T
}


export interface NotificationQuery extends RequestQuery<string>{
    receiverId: string,
    // senderId: string
}