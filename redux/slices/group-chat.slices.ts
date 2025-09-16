import { Group } from '@models/service';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const initialState: ListGroups = {
    data: []
}
type ListGroups = {
    data: Group[]
};

const listGroupsSlice = createSlice({
    name: "listGroups",
    initialState: initialState,
    reducers: {
        initializeListGroups: (state, action) => {
            state.data = [
                ...action.payload
            ];
        },
        addGroupChat: (state, action : PayloadAction<Group>) => {
            const {groupId} = action.payload;
            const index = state.data.findIndex((item) => item.groupId === groupId);
            if(index === -1){
                state.data.push(action.payload);
            }
        },
        removeGroupChat: (state, action : PayloadAction<string>) => {
            const groupId = action.payload;
            const filterList = state.data.filter((item) => item.groupId !== groupId);
            state.data = filterList;
        }
    }
});

// Export actions
export const { initializeListGroups, removeGroupChat, addGroupChat } = listGroupsSlice.actions;
export const listGroupsSliceReducer = listGroupsSlice.reducer;