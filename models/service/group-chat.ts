import { RequestQuery } from "@models/api"
import { Friend, IUserInfo } from "./user"

export interface GroupMember extends Friend {

}

export interface CreateGroupChatInput {
    _id?: string
    groupName: string,
    groupMember: GroupMemberDetail[]
}

export interface CreateGroupChatResponse {
    _id?: string
    groupName: string,
    groupMember: GroupMember[]
}

export interface IGetGroupsByUsernameInput {
    username: string
}

export interface Group {
    groupId: string,
    groupName: string
    groupMember: GroupMember[]
}

export interface GroupsQuery extends RequestQuery {
    username?: string
}

export interface LeaveGroupChat {
    groupId: string,
    username: string
}

export interface GroupDetail {
    _id: string;
    groupName: string;
    groupMember: GroupMemberDetail[];
}

export interface GroupMemberDetail {
    username: string;
    role: string;
    provider: string;
}