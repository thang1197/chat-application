"use server"
import { PaginationResult, ResponseApi } from "@models/api"
import { MessagePaginationResult, MessageQuery } from "@models/service";
import { getMessagesByReceiverID } from "@service/message"
import { Message } from "@types";

export async function getMessages(query : MessageQuery) : Promise<ResponseApi<PaginationResult<Message> | null>> {
    try {
        const result = await getMessagesByReceiverID(query);
        return result;
    } catch (error) {
        throw error;
    }
}