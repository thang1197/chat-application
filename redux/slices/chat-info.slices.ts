import { OnlineStatus, RelationshipStatus } from "@models/common";
import { createAsyncThunk, createSlice, PayloadAction, SliceCaseReducers } from "@reduxjs/toolkit";

export interface IChatInfo {
    username: string,
    avatar: string,
    onlineStatus: OnlineStatus
    relationshipStatus: RelationshipStatus,
    chatType: 'user' | 'group'
    chatId: string,
    chatStatus: ChatStatus,
    chatUserModeration: UserModeration []
}

interface IChatInfoState {
    data: IChatInfo;
    loading: boolean;
    error: string | null;
};

interface UserModeration {
    userId: string;
    targetId: string;
    action: 'block' | 'mute'| 'report';
}

export type ChatStatus = 'active' | 'inactive' | 'blocked';


const initialState: IChatInfoState = {
    data: {
        username: "",
        avatar: "",
        onlineStatus: OnlineStatus.OFFLINE,
        relationshipStatus: RelationshipStatus.NONE,
        chatType: "user",
        chatId: "",
        chatStatus: "active",
        chatUserModeration: []
    },
    loading: false,
    error: null
}

export const updateChatInfoAsync = createAsyncThunk<
    Partial<IChatInfo>, // return type
    { modifiedFields: Partial<IChatInfo>; fetchingFunction: () => Promise<Partial<IChatInfo>> }
>(
    'chatInfo/updateChatInfoSync',
    async (payload: { modifiedFields: Partial<IChatInfo>, fetchingFunction: () => Promise<Partial<IChatInfo>> }) => {
        return await payload.fetchingFunction();
    }
)

const chatInfoSlice = createSlice({
    name: 'chatInfo',
    initialState,
    reducers: {
        updateChatInfo: (state, action: PayloadAction<Partial<IChatInfo>>) => {
            for (const key in action.payload) {
                if (key in state.data) {
                    (state.data as any)[key as keyof IChatInfo] = action.payload[key as keyof IChatInfo];
                }
            }
        }
    },
    extraReducers: (builder) => {
        builder.addCase(updateChatInfoAsync.pending, (state, action) => {
            state.loading = true;
            state.error = null;
        }),
            builder.addCase(updateChatInfoAsync.fulfilled, (state, action) => {
                for (const key in action.payload) {
                    if (key in state.data) {
                        (state.data as any)[key as keyof IChatInfo] = action.payload[key as keyof IChatInfo];
                    }
                }
                state.loading = false;
                state.error = null;
            })
    },
});

export const { updateChatInfo } = chatInfoSlice.actions;
export const chatInfoReducer = chatInfoSlice.reducer;