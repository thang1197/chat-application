import { configureStore } from '@reduxjs/toolkit';
import authenSlice from './slices/authen.slices';
import {messagesReducer} from "./slices/messages.slices";
import {listFriendsReducer} from "./slices/friends.slices";
import { listGroupsSliceReducer } from './slices/group-chat.slices';
import { notificationSliceReducer } from './slices/notification.slices';
import { contactsReducer } from './slices/contacts.slices';
import { chatInfoReducer } from './slices/chat-info.slices';
import { TypedUseSelectorHook, useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';

export const store = configureStore({
  reducer: {
    authentication: authenSlice,
    messages: messagesReducer,
    listFriends: listFriendsReducer,
    listGroups: listGroupsSliceReducer,
    notification: notificationSliceReducer,
    contacts: contactsReducer,
    chatInfo: chatInfoReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export default store;