'use client'
import { ISendMessage } from "@models/socketio";
import { Message } from "@types";
import { SetStateAction, Dispatch, createContext, ReactNode, useState, useMemo, useEffect, useRef, MutableRefObject, RefObject, useReducer } from "react";

export type MessageReplied = Pick<Extract<Message, { typing: false }>, 'data' | '_id' | 'senderId'>;

export interface ChatState {
  message: ISendMessage;
  messageReplied: MessageReplied;
}

export type ChatAction =
  | { type: "SET_MESSAGE"; payload: Partial<ISendMessage> }
  | { type: "SET_MESSAGE_REPLIED"; payload: Partial<MessageReplied> }
  | { type: 'SET_DEFAULT_MESSAGE_REPLIED'; payload: null}

export const ChatStateContext = createContext<ChatState | undefined>(undefined);
export const ChatDispatchContext = createContext<
  Dispatch<ChatAction> | undefined
>(undefined);

export const InputFileRefContext = createContext<
  RefObject<HTMLInputElement> | null
>(null);

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "SET_MESSAGE":
      return { 
        ...state, 
        message: {
          ...state.message,
          ...action.payload
        }
      };
    case "SET_MESSAGE_REPLIED":
      return { 
        ...state, 
        messageReplied: {
          ...state.messageReplied,
          ...action.payload
        }
      };
    case 'SET_DEFAULT_MESSAGE_REPLIED':
      return {
        ...state,
        messageReplied: {
          ...initialReplied
        }
      };
    default:
      return state;
  }
}

const initialMessage: ISendMessage = {
  _id: "",
  senderId: "",
  data: {
    type: "text",
    data: "",
    isCompleted: false,
    startByte: 0,
    filePath: "",
    fileName: "",
  },
  receiverId: "",
  messageType: "USER",
  createdDate: new Date(),
  status: "PENDING",
  chatId: "",
  reactions: [],
};

const initialReplied: MessageReplied = {
  _id: "",
  senderId: "",
  data: {
    type: "text",
    data: "",
    filePath: "",
    fileName: "",
  },
};

const initialState: ChatState = {
  message: initialMessage,
  messageReplied: initialReplied,
};

export const ChatComponentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {

  const [chatState, dispatchChatAction] = useReducer(chatReducer, initialState);

  const inputFileRef = useRef<HTMLInputElement>(null);

  const chatStateContextValue = useMemo(() => (chatState), [chatState]);

  const chatDispatchContextValue = useMemo(
    () => (dispatchChatAction),
    [dispatchChatAction]
  );

  return (
    <ChatStateContext.Provider value={chatStateContextValue}>
      <ChatDispatchContext.Provider value={chatDispatchContextValue}>
        <InputFileRefContext.Provider value={inputFileRef}>
          {children}
        </InputFileRefContext.Provider>
      </ChatDispatchContext.Provider>
    </ChatStateContext.Provider>
  )
}


