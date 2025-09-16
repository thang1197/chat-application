import { Contact, Friend } from '@models/service';
import { createSlice } from '@reduxjs/toolkit';

const initialState: ListFriends = {
    data: []
}

type ListFriends = {
    data: Friend[]
};

const listFriendsSlice = createSlice({
    name: "listFriends",
    initialState: initialState,
    reducers: {
        initializeListFriends: (state, action) => {
            state.data = action.payload.map((friend: Friend) => ({
                ...friend,
                onlineStatus: friend.onlineStatus,
                
            }));
        },
        updateFriend: (state, action) => {
            state.data = state.data.map((friend) => ({
                ...friend,
                onlineStatus: friend.username === action.payload.username ? action.payload.onlineStatus : friend.onlineStatus
            }))
        },
        removeFriend: (state, action) => {
            state.data = state.data.filter((friend) => friend.username !== action.payload.username);
        },
        addFriend: (state, action) => {
            const { username, onlineStatus, relationshipStatus, role } = action.payload;
            // const newFriend: Friend = {
            //     username: username,
            //     onlineStatus: onlineStatus,
            //     contactType: 'USER'
            // };
            state.data.push(action.payload);
        }
    }
});

// Export actions
export const { updateFriend, removeFriend, addFriend, initializeListFriends } = listFriendsSlice.actions;
export const listFriendsReducer = listFriendsSlice.reducer;