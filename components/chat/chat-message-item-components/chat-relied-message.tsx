import { RootState, useAppDispatch } from "@redux/store";
import { useSelector } from "react-redux";
import { MessageReplied } from "@types";
import { FileDownload } from "./chat-message-file-download";
import { MessageImage } from "./chat-message-image";
import { fetchMessagesByChatIdAsync } from "@redux/slices/messages.slices";
import { useEffect } from "react";

interface ReplyMessageBoxProps {
  messageReplied: NonNullable<MessageReplied>
};

export function ReplyMessageBox({ messageReplied }: ReplyMessageBoxProps) {
  const authenInfo = useSelector((state: RootState) => state.authentication.data);
  const chatId = useSelector((state: RootState) => state.chatInfo.data.chatId);
  const messageIdAfter = useSelector((state: RootState) => state.messages.data[chatId].data.length > 0 ? state.messages.data[chatId].data[0]._id : '');
  const dispatch = useAppDispatch();
  const loadingMessageReplied = useSelector((state: RootState) => state.messages.loadingMessageReplied);

  const renderMessage = () => {
    switch (messageReplied.data.type) {
      case 'text': {
        return messageReplied.data.data;
      }
      case 'image': {
        return (
          <MessageImage data={messageReplied.data.data} fileName={messageReplied.data.fileName} />
        )
      }
      case 'file': {
        return (
          <FileDownload
            progress={100}
            fileName={messageReplied.data.fileName}
            token={authenInfo.token}
            key={messageReplied._id}
            isUploading={false}
            isReadOnly={true}
          />
        )
      }
      default: {
        return 'Not matching type';
      }
    }
  }

  useEffect(() => {
    if (loadingMessageReplied === 'done') {
      const messageRepliedDiv = document.querySelector(
        `[data-message-id="${messageReplied._id}"]`
      );
      if (messageRepliedDiv) {
        messageRepliedDiv.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }, [loadingMessageReplied]);

  return (
    <div className="px-4 py-2 bg-muted/50 border-t border-border"
      onClick={(e) => {
        const messageRepliedDiv = document.querySelector(
          `[data-message-id="${messageReplied._id}"]`
        );

        console.log('messageRepiledDiv: ', messageRepliedDiv)
        if (messageRepliedDiv) {
          messageRepliedDiv.scrollIntoView({ behavior: 'smooth' })
        } else {
          dispatch(fetchMessagesByChatIdAsync({
            query: {
              chatId: chatId,
              before: messageIdAfter,
              after: messageReplied._id
            },
            action: 'fetchOldMessagesReplied'
          }));
        }
      }}>
      <div className="flex items-center justify-between hover:cursor-pointer">
        <div className="flex items-center space-x-2">
          <div className="w-1 h-8 bg-primary rounded-full"></div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">
              Replying to {messageReplied.senderId !== authenInfo.user.username ? messageReplied.senderId : "You"}
            </p>
            {renderMessage()}
          </div>
        </div>
      </div>
    </div>
  )
}