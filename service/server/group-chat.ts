import { BackEndResponseApi, ResponseApi } from "@models/api";
import { CreateGroupChatInput, CreateGroupChatResponse, Group, GroupDetail, GroupsQuery, LeaveGroupChat } from "@models/service";
import { generateResponse, instance } from "@utility";
import { getCookie } from "actions/cookie.actions";
import { HttpStatusCode } from "@exception";

const WEBSOCKET_URL = process.env.WEBSOCKET_URL || process.env.NEXT_PUBLIC_WEBSOCKET_URL;

export async function createGroupChat(data: CreateGroupChatInput): Promise<ResponseApi<CreateGroupChatResponse | null>> {
    try {
        const cookie = await getCookie("token");

        const response = await instance.post("/group-chat", data, {
            headers: {
                Authorization: `Bearer ${cookie}`
            }
        });
        const result: CreateGroupChatResponse | null = response.data.data;
        return generateResponse<CreateGroupChatResponse | null>(HttpStatusCode.OK, result);
    } catch (error) {
        console.log("Error createGroupChat: ", error);
        throw error;
    }
}

export async function getGroupsByUsername({ search, offset, limit, username }: GroupsQuery): Promise<ResponseApi<Group[] | null>> {
    try {
        const token = await getCookie("token");

        const response = await instance.get("/group-chat/search", {
            params: {
                username: username ?? "",
                offset: offset ?? "",
                limit: limit ?? 10,
                order: "desc"
            },
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        const result: Group[] | null = response.data.data;
        return generateResponse(HttpStatusCode.OK, result);
    } catch (error) {
        console.log("Error getGroupsByUsername: ", error);
        throw error;
    }
}

export async function leaveGroupChat({ username, groupId }: LeaveGroupChat): Promise<ResponseApi<unknown>> {
    try {
        const token = await getCookie("token");

        const response = await instance.delete(`/group-chat/${groupId}/user/${username}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        const result = response.data.data;
        return generateResponse(HttpStatusCode.OK, result);
    } catch (error) {
        console.log("Error getGroupsByUsername: ", error);
        throw error;
    }
}

export async function updateGroupChat(data: CreateGroupChatInput): Promise<ResponseApi<CreateGroupChatResponse | null>> {
    try {
        const cookie = await getCookie("token");
        const { _id, ...rest} = data;
        const response = await instance.put(`/group-chat/${_id}`, rest, {
            headers: {
                Authorization: `Bearer ${cookie}`
            }
        });
        const result: CreateGroupChatResponse | null = response.data.data;
        return generateResponse<CreateGroupChatResponse | null>(HttpStatusCode.OK, result);
    } catch (error) {
        console.log("Error createGroupChat: ", error);
        throw error;
    }
}

export async function getGroupDetailByGroupId(groupId: string) : Promise<ResponseApi<GroupDetail>>{
    try {
        const cookie = await getCookie("token");
        const response = await instance.get<BackEndResponseApi<GroupDetail>>(`/group-chat/${groupId}`, {
            headers: {
                Authorization: `Bearer ${cookie}`
            }
        });
        return generateResponse<GroupDetail>(HttpStatusCode.OK, response.data.data);
    } catch (error) {
        throw error;
    }
}