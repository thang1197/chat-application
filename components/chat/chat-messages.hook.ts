import { ChatStateContext, ChatDispatchContext, InputFileRefContext } from './chat-context';
import { useContext } from "react";


export function useChatState() {
    const context = useContext(ChatStateContext);
    if(!context){
        throw new Error("useChatState must be used within ChatComponentProvider");
    }
    return context;
}

export function useChatDispatch() {
    const context = useContext(ChatDispatchContext);
    if(!context){
        throw new Error("useChatDispatch must be used within MessageRepliedContext");
    }
    return context;
}

export function useChatInputRef() {
    const context = useContext(InputFileRefContext);
    if(!context){
        throw new Error("useChatInputRef must be used within InputFileRefContext");
    }
    return context;
}