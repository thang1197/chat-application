import { PaginationResult } from '@models/api';
import { MessageQuery } from '@models/service';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Message } from '@types';
import { getMessages } from 'actions/message.actions';
import { LoadingState } from './common';


type IMessagesState = {
    data: { [chatId: string]: PaginationResult<MessageRedux> },
    loadingInitial: LoadingState;
    error: string | null;
    loadingOldMessages: boolean;
    loadingMessageReplied: LoadingState;
};

type DeepReplaceDatesWithStrings<T> = T extends Date
    ? string
    : T extends object
    ? { [K in keyof T]: DeepReplaceDatesWithStrings<T[K]> }
    : T;

export type MessageRedux = DeepReplaceDatesWithStrings<Message>;

type FetchMessagesByChatIdAsyncAction = 'intitialize' | 'fetchOldMessages' | 'fetchOldMessagesReplied';

const initialState: IMessagesState = {
    data: {},
    loadingInitial: 'idle',
    error: null,
    loadingOldMessages: false,
    loadingMessageReplied: 'idle'
};

export const fetchMessagesByChatIdAsync = createAsyncThunk(
    'messages/fetchMessagesByChatIdAsync',
    async (payload: { query: MessageQuery, action: FetchMessagesByChatIdAsyncAction }): Promise<PaginationResult<MessageRedux>> => {
        const result = await getMessages(payload.query);

        console.log('Messages slice: ', result.responseBody);
        if (result.responseBody) {
            return {
                hasNext: result.responseBody.hasNext,
                data: result.responseBody.data.map((item) => ({ ...item, createdDate: item.createdDate.toISOString() }))
            };
        }


        return {
            hasNext: false,
            data: []
        };
    }
)

type UpdateMessagesByChatIdMap = {
    push: MessageRedux[];
    overwrite: Partial<PaginationResult<MessageRedux>>;
    update: UpdateMessageType;
    updateSendMessage: { replaceId: string, message: UpdateMessageType }
    updateMessageReceived: MessageRedux
};

type UpdateMessagesByChatIdActionPayload = {
    [K in keyof UpdateMessagesByChatIdMap]: {
        action: K;
        data: UpdateMessagesByChatIdMap[K];
        chatId: string;
    }
}[keyof UpdateMessagesByChatIdMap];


type UpdateMessageType = Partial<Omit<Extract<MessageRedux, { typing: false }>, '_id'>> & Pick<MessageRedux, '_id'>

const messagesSlice = createSlice({
    name: "messages",
    initialState: initialState,
    reducers: {
        updateMessagesByChatId: (state, action: PayloadAction<UpdateMessagesByChatIdActionPayload>) => {
            switch (action.payload.action) {
                case 'overwrite': {
                    state.data[action.payload.chatId] = {
                        ...state.data[action.payload.chatId],
                        ...action.payload.data
                    };
                    break;
                }

                case 'push': {
                    state.data[action.payload.chatId].data.push(...action.payload.data);
                    break;
                };

                case 'update': {
                    for (let i = 0; i < state.data[action.payload.chatId].data.length; i++) {
                        let message = state.data[action.payload.chatId].data[i];
                        if (message._id === action.payload.data._id && !message.typing) {
                            message = {
                                ...message,
                                ...action.payload.data
                            };
                            state.data[action.payload.chatId].data[i] = message;
                            break;
                        }
                    };
                    break;
                }

                case 'updateSendMessage': {
                    for (let i = 0; i < state.data[action.payload.chatId].data.length; i++) {
                        let message = state.data[action.payload.chatId].data[i];
                        if (message._id === action.payload.data.replaceId && !message.typing) {
                            console.log('updateSendMessage: ', action.payload.data)
                            message = {
                                ...message,
                                ...action.payload.data.message
                            };
                            state.data[action.payload.chatId].data[i] = message;
                            break;
                        }
                    }
                    break;
                }

                case 'updateMessageReceived': {
                    if(state.data[action.payload.chatId].data.length > 0){
                        const lastMessage = state.data[action.payload.chatId].data[state.data[action.payload.chatId].data.length - 1];
                        if(lastMessage.typing && lastMessage._id === 'typing'){
                            state.data[action.payload.chatId].data[state.data[action.payload.chatId].data.length - 1] = action.payload.data;
                            return;
                        }
                    }
                    state.data[action.payload.chatId].data.push(action.payload.data);
                    break;
                }
            }
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchMessagesByChatIdAsync.pending, (state, action) => {
                // state.loading = true;
                if (action.meta.arg.action === 'intitialize') {
                    state.loadingMessageReplied = 'idle';
                    state.loadingInitial = 'loading';
                }

                if (action.meta.arg.action === 'fetchOldMessages' || action.meta.arg.action === 'fetchOldMessagesReplied') {
                    state.loadingOldMessages = true;
                    state.loadingMessageReplied = 'idle';
                }

                if (action.meta.arg.action === 'fetchOldMessagesReplied') {
                    state.loadingMessageReplied = 'loading';
                }

                state.error = null;
            }).addCase(fetchMessagesByChatIdAsync.fulfilled, (state, action) => {
                state.error = null;
                if (action.meta.arg.action === 'intitialize') {
                    console.log('Message fetched: ', action.payload.data);
                    state.data[action.meta.arg.query.chatId] = {
                        data: action.payload.data,
                        hasNext: action.payload.hasNext
                    };
                    state.loadingInitial = 'done';
                }

                if (action.meta.arg.action === 'fetchOldMessages') {
                    state.loadingOldMessages = false;
                    state.data[action.meta.arg.query.chatId] = {
                        ...action.payload,
                        data: [...action.payload.data, ...state.data[action.meta.arg.query.chatId].data]
                    };
                }

                if (action.meta.arg.action === 'fetchOldMessagesReplied') {
                    state.loadingMessageReplied = 'done';

                    // Case message tra ve bao gom ca id cua message tai vi tri 0 trong list message
                    const filterMessages = action.payload.data.filter((item, index) => index < action.payload.data.length - 1);
                    state.data[action.meta.arg.query.chatId] = {
                        hasNext: true,
                        data: [...filterMessages, ...state.data[action.meta.arg.query.chatId].data]
                    }
                }
            }).addCase(fetchMessagesByChatIdAsync.rejected, (state, action) => {
                state.error = JSON.stringify(action.error);
            })
    }
});

// Export actions
export const { updateMessagesByChatId } = messagesSlice.actions;

export const messagesReducer = messagesSlice.reducer;