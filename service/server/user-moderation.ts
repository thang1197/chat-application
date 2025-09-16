'use server'

import { HttpStatusCode } from "@exception";
import { ResponseApi } from "@models/api";
import { IUserModeration } from "@models/service";
import { generateResponse, instance } from "@utility";
import { getCookie } from "actions/cookie.actions";

export async function getUserModerationByUserIdAndTargetId({userId, targetId, scope} : { userId: string, targetId: string, scope: 'dm' | 'group'}) : Promise<ResponseApi<IUserModeration>>{
    try {
        const cookie = await getCookie("token");
        const response = await instance.get(`/user-moderation/${userId}`, {
            headers: {
                Authorization: `Bearer ${cookie}`
            },
            params: {
                targetId,
                scope
            }
        });
        const result = response.data.data;;
        return generateResponse<IUserModeration>(HttpStatusCode.OK, result);
    } catch (error) {
        throw error;
    }
}