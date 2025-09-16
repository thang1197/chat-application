import { Friend } from "@models/service"
import { OnlineStatus, RelationshipStatus } from "@models/common";

export enum RelationshipEvent {
    sendRelationshipRequest = 'relationship-send-request',
    handleRelationshipAction = 'relationship-handle-action',
    notifyRelationshipAction = 'relationship-action-notified',
    unRelationship = 'relationship-removed',
    acceptRelationship = 'relationship-accepted',
    rejectRelationship = 'relationship-rejected',
    notifyUserOnline = 'user-online',
    blockRelationship = 'relationship-block',
    unBlockRelationship = 'relationship-unblock',
}

export interface IRelationshipAction {
    notificationId: string,
    senderId: string,
    action: "ACCEPT" | "REJECT",
    receiverId: string
}

export interface RelationshipActionBroadcast extends Friend {
}

// Payload sent from the client to the server to initiate an "unrelationship"
export interface UnrelationshipRequest {
    user: {
        username: string;
        role: 'USER' | 'ADMIN';
    };
    contact: {
        username: string;
        role: 'USER' | 'ADMIN';
        relationshipStatus: RelationshipStatus
        onlineStatus: OnlineStatus;
    };
}

// Payload sent from the server to the clients when an unrelationship event is broadcasted
export interface UnrelationshipBroadcast {
    username: string;
    role: 'USER' | 'ADMIN';
    status: RelationshipStatus | string;
}
