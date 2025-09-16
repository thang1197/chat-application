import { IMessageStatus} from "@models/socketio";

export type MessageType = "text" | "image" | "file" | "video" | "audio";

export type Message = {
  _id: string;
  chatId: string;
  senderId: string;
  data: Data;
  status: IMessageStatus;
  createdDate: Date;
  reactions: {userId: string, reaction: string}[];
  typing: false;
  replyTo: MessageReplied;
} | {
  _id: string;
  chatId: string;
  senderId: string;
  createdDate: Date;
  typing: true;
}

export type MessageReplied = Pick<Extract<Message, {typing: false}>, '_id' | 'senderId' | 'data'> | null;

export interface Data {
  type: MessageType;
  data: string;
  filePath: string,
  fileName: string,
  progress?: number
}