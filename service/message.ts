import 'server-only';
import { PaginationResult, ResponseApi } from "@models/api";
import { MessagePaginationResult, MessageQuery } from "@models/service";
import { convertDates, generateResponse, instance } from "@utility";
import { getCookie } from "actions/cookie.actions";
import { HttpStatusCode } from '@exception';
import { Message } from "@types";
const BACKEND_URL = process.env.WEBSOCKET_URL;

export async function getMessagesByReceiverID(query: MessageQuery): Promise<ResponseApi<PaginationResult<Message> | null>> {
    try {
        const token = await getCookie("token");
        const params = new URLSearchParams(
            Object.entries(query).reduce((acc, [key, value]) => {
                if (value !== undefined && value !== null) {
                    acc[key] = String(value); // force to string
                }
                return acc;
            }, {} as Record<string, string>)
        );
        const response = await fetch(`${BACKEND_URL}/messages/search?${params.toString()}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`
            },
        });
        const data = await response.json();
        const result: PaginationResult<Message> | null = data.data;
        return generateResponse(HttpStatusCode.OK, convertDates(result));
    } catch (error) {
        throw error;
    }
}