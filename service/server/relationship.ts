'use server'
import { ResponseApi } from "@models/api";
import { Friend } from "@models/service";
import { generateResponse, instance } from "@utility";
import { getCookie } from "actions/cookie.actions";
import { AxiosHeaders } from "axios";
import { HttpStatusCode } from "@exception";


export async function getFriendsByUsername({username} :{username: string}) : Promise<ResponseApi<Friend[] | null>>{
    try {
        const token = await getCookie("token");

        const response = await instance.get(`/relationships/friends/${username}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = response.data.data;
        return generateResponse<Friend[] | null>(HttpStatusCode.OK, result);
    } catch (error) {
        throw error;
    }
}