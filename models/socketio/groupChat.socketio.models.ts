import { GroupMember } from "@models/service"

export enum GroupChatEvent {
    notifyGroupChatCreated = 'notifyGroupChatCreated',
    joinRoom = 'joinRoom',
    leaveRoom = 'leaveRoom',
}

export interface IGroupChatCreatedInputMessage {
    groupId: string
    groupName: string,
    groupMember: GroupMember[] | null
}

export interface IGroupChatCreatedMessage {
    groupId: string
    groupName: string,
}