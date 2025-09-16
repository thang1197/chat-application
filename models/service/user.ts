import { OnlineStatus, RelationshipAction, RelationshipStatus } from "@models/common"

export interface Friend {
    username: string,
    role: string,
    relationshipStatus: RelationshipStatus,
    onlineStatus: OnlineStatus,
    avatar?: string
    bio?: string
    mutualFriends?: number
    lastActive?: string,
    chatId: string
}

export interface IUserInfo {
    username: string,
    role: string
}

export enum ERelationshipStatus {
    PENDING = "PENDING",
    FRIEND = "FRIEND",
    NO_RELATIONSHIP = "NO_RELATIONSHIP"
}

export interface RelationshipActionRequest {
    user: IUserInfo,
    relationship: IUserInfo,
    action: RelationshipAction,
    notificationId: string
}

export interface Contact {
    chatId: string,
    contactName: string;
    contactType: 'user' | 'group';
    onlineStatus: OnlineStatus;
    avatar: string
    lastMessage: string
    lastMessageTime?: Date
}