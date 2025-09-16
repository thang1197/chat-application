import { RequestQuery } from "@models/api";
import { Message } from "@types";

export interface MessagePaginationResult {
    hasNext: boolean,
    messages: Message[]
}

export interface MessageQuery extends RequestQuery<string> {
    chatId: string,
    before?: string;
    after?: string;
}