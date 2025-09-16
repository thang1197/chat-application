import { ISendMessage } from "@models/socketio";
import { Message } from "@types";

export function convertFromIMessageToMessage(data: ISendMessage) : Message{
    const {messageType, ...rest} = data;

    return {
        typing: false,
        ...rest,
        replyTo: null
    }
}