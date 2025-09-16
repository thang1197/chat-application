"use client"
import { useEffect } from "react"
import { useSelector } from "react-redux"
import { useAppDispatch, type RootState } from "@redux/store"
import type { AuthenInterface } from "@redux/slices/authen.slices"
import { ChatHeader } from "./chat-header.component"
import { ChatInput } from "./chat-input.component"
import { ChatMessages } from "./chat-messages.component"
import { ChatEmpty } from "./chat-empty.component"
import { useChatDispatch, useChatState } from "./chat-messages.hook"
import { useChatChannel, useUserChannel } from "@customhook"
import { updateChatInfoAsync } from "@redux/slices/chat-info.slices"
import { UserModerationActions } from "@actions"
import { fetchMessagesByChatIdAsync } from "@redux/slices/messages.slices"
import { useChatEventEmitter } from "@context"

export const ChatComponent = () => {
  const { message } = useChatState();
  const chatDispatch = useChatDispatch();
  const { userChannel } = useUserChannel()
  const { chatChannel } = useChatChannel()
  const { onJoinRoomGroupChat, onJoinRoomChat } = useChatEventEmitter(chatChannel)

  const chatInfoState = useSelector((state: RootState) => state.chatInfo.data);
  const authenInfo: AuthenInterface = useSelector((state: RootState) => state.authentication.data)
  const dispatch = useAppDispatch()

  // Set senderId from auth info
  useEffect(() => {
    if (authenInfo) {
      chatDispatch({
        type: 'SET_MESSAGE',
        payload: {
          senderId: authenInfo.user.username
        }
      })
      // setMessage(prev => ({ ...prev, senderId: authenInfo.user.username }))
    }
  }, [authenInfo])

  // Join group + fetch moderation
  useEffect(() => {
    if (chatInfoState.chatId) {
      onJoinRoomChat({
        payload: {
          chatId: chatInfoState.chatId,
          userId: authenInfo.user.username
        }
      });
    }

    if (chatInfoState.chatId) {
      dispatch(updateChatInfoAsync({
        modifiedFields: { chatStatus: "active" },
        fetchingFunction: async () => {
          const response = await UserModerationActions.getUserModerationByUserIdAndTargetId({
            targetId: chatInfoState.username,
            userId: authenInfo.user.username,
            scope: chatInfoState.chatType === "group" ? "group" : "dm",
          });

          return {
            chatStatus: response.responseBody?.action === "block" ? "blocked" : "active",
            chatUserModeration: response.responseBody ? [{
              userId: response.responseBody.userId,
              action: response.responseBody.action,
              targetId: response.responseBody.targetId
            }] : []
          }
        }
      }))

      dispatch(fetchMessagesByChatIdAsync({
        query: {
          chatId: chatInfoState.chatId,
          limit: 10
        },
        action: 'intitialize'
      }))

      chatDispatch({
        type: 'SET_MESSAGE',
        payload: {
          receiverId: chatInfoState.username
        }
      })
    }
  }, [chatInfoState.chatId, chatInfoState.chatType, chatInfoState.username, authenInfo.user.username, dispatch, onJoinRoomGroupChat])

  // Conditional UI
  if (!message.receiverId || !chatInfoState.chatId) return <ChatEmpty />

  return (
    <div className="flex flex-col h-[85vh] border rounded-lg bg-white overflow-hidden">
      <ChatHeader userChannel={userChannel} />
      <ChatMessages />
      <ChatInput chatChannel={chatChannel!} />
    </div>
  )
}
