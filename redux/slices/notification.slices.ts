import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { INotification } from "@models/service";

interface NotificationState {
    data: INotification[]
};

const initialState : NotificationState = {
    data: []
};

const notificationSlice = createSlice({
    name: 'notification',
    initialState: initialState,
    reducers: {
        initializeNotifications: (state, action : PayloadAction<INotification[]>) => {
            if(action.payload){
                state.data = [...action.payload];
            }
        },
        addNotification: (state, action : PayloadAction<INotification>) => {
            const checkExist = state.data.find((item) => item._id === action.payload._id);
            if(!checkExist){
                state.data = [
                    action.payload,
                    ...state.data
                ];
            }
        },
        updateNotifications: (state, action : PayloadAction<INotification[]>) => {
            const updatedNotifications = new Map<string, INotification>();
            action.payload.forEach((item) => {
                updatedNotifications.set(item._id, item);
            })

            state.data = state.data.map((item) => {
                const updatedItem = updatedNotifications.get(item._id);
                if(updatedItem){
                    return updatedItem;
                }
                return item;
            })
        },
        updateNotificationsStatus: (state, action : PayloadAction<Pick<INotification, 'status' | '_id'>[]>) => {
            const updatedNotifications = new Map<string, Pick<INotification, 'status' | '_id'>>();
            action.payload.forEach((item) => {
                updatedNotifications.set(item._id, item);
            })

            state.data = state.data.map((item) => {
                const updatedItem = updatedNotifications.get(item._id);
                if(updatedItem){
                    return {
                        ...item,
                        status: updatedItem.status
                    };
                }
                return item;
            })
        }
    }
})

export const {initializeNotifications, updateNotifications, updateNotificationsStatus, addNotification} = notificationSlice.actions;

export const notificationSliceReducer = notificationSlice.reducer;