'use client'
import { HttpStatusCode } from "@exception";
import { ResponseApi } from "@models/api";
import { CreateGroupChatInput, CreateGroupChatResponse, Group, GroupsQuery } from "@models/service";
import { generateResponse, instance } from "@utility";
import { getCookie } from "actions/cookie.actions";


export async function createGroupChat({data, cookie} : {data: CreateGroupChatInput, cookie: string}): Promise<ResponseApi<CreateGroupChatResponse | null>> {
    try {
        const token = getCookie('token');

        const response = await instance.post("/group-chat", data, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        const result: CreateGroupChatResponse | null = response.data.data;
        return generateResponse<CreateGroupChatResponse | null>(HttpStatusCode.OK, result);
    } catch (error) {
        console.log("Error createGroupChat: ", error);
        throw error;
    }
}

export async function getGroupsByUsername({ search, offset, limit }: GroupsQuery): Promise<ResponseApi<Group[] | null>> {
    try {
        const token = await getCookie("token");

        const response = await instance.get("/group-chat/search", {
            params: {
                username: search ?? "",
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