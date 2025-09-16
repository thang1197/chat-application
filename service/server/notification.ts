'use server'
import { ResponseApi } from "@models/api";
import { INotification, NotificationQuery } from "@models/service";
import { generateResponse, instance } from "@utility";
import { HttpStatusCode } from "@exception";
import { getCookie } from "actions/cookie.actions";


const baseURl = process.env.WEBSOCKET_URL || "";
export async function getNotificationByReceiverId(query: NotificationQuery): Promise<ResponseApi<INotification[] | null>> {
    try {
        const token = await getCookie('token');
        const response = await instance.get("/notification", {
            params: {
                receiverId: query.receiverId
            },
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
    const result: INotification[] | null = response.data.data;
    return generateResponse<INotification[] | null>(HttpStatusCode.OK, result);
} catch (error) {
    throw error;
}
}