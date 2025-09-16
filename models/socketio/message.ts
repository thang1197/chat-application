export interface ISendMessage {
  _id: string
  senderId: string
  data: IMessageData
  receiverId: string
  messageType: "GROUP" | "USER",
  createdDate: Date,
  status: IMessageStatus,
  chatId: string,
  reactions: {
    userId: string,
    reaction: string
  }[],
  replyTo?: string
}

export type IMessageStatus = 'PENDING' | 'DELIVERED' | 'SEEN';

export interface IMessageData {
  fileName: string,
  type: "text" | "image" | "file" | "video" | "audio",
  data: string,
  fileContent?: ArrayBuffer | string
  isCompleted: boolean,
  startByte: number | null,
  filePath: string
}

type ChatType = "user" | "group";

export type EventReactMessagePayload = {
  chatType: ChatType;
  userId: string;
  messageId: string;
  reaction: string;
  chatId: string;
};

export type EventReactMessageCallback = {
  messageId: string,
  chatId: string
  reactions: {
    reaction: string;
    userId: string;
  }[];
}