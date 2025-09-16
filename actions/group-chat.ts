"use server"
import { ResponseApi } from "@models/api"
import { CreateGroupChatInput, CreateGroupChatResponse, IGetGroupsByUsernameInput, Group, LeaveGroupChat, GroupDetail } from "@models/service";
import { GroupChatService } from "@service/index"

export async function createGroupChat(data : CreateGroupChatInput) : Promise<ResponseApi<CreateGroupChatResponse | null>> {
    try {
        const result : ResponseApi = await GroupChatService.createGroupChat(data);
        return result;
    } catch (error) {
        throw error;
    }
}

export async function getGroupsByUsername(data : IGetGroupsByUsernameInput) : Promise<ResponseApi<Group[] | null>> {
    try {
        const result = await GroupChatService.getGroupsByUsername({
            search: data.username
        });
        return result;
    } catch (error) {
        throw error;
    }
}

export async function leaveGroupChat(data : LeaveGroupChat) : Promise<unknown>{
    try {
        const result = await GroupChatService.leaveGroupChat(data);
        return result;
    } catch (error) {
        throw error;
    }
}

export async function updateGroupChat(data : CreateGroupChatInput) : Promise<ResponseApi<CreateGroupChatResponse | null>>{
    try {
        const result : ResponseApi = await GroupChatService.updateGroupChat(data);
        return result;
    } catch (error) {
        throw error;
    }
}

export async function getGroupDetailByGroupId(groupId: string): Promise<ResponseApi<GroupDetail>>{
    try {
        const result = await GroupChatService.getGroupDetailByGroupId(groupId);
        return result;
    } catch (error) {
        throw error;
    }
}
