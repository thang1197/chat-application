import { ResponseApi } from "@models/api";
import { INotification } from "@models/service";
import { generateResponse, instance } from "@utility";
import { HttpStatusCode } from "@exception";
import { getCookie } from "actions/cookie.actions";


export async function getNotificationByReceiverId (data : {cookie: string, receiverId : string}): Promise<ResponseApi<INotification[] | null>> {
    try {
        const token = getCookie('token');
        const response = await instance.get("/notification", {
            params: {
                receiverId: data.receiverId
            },
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        const result : INotification[] | null = response.data.data;
        return generateResponse<INotification[] | null>(HttpStatusCode.OK, result);
    } catch (error) {
        console.log("RESULT NOTIFICATION ERROR: ", error);
        throw error;
    }
}