import { Contact } from "@models/service"
import { createSlice, PayloadAction } from "@reduxjs/toolkit"

interface ContactsSlice {
    data: Contact[];
    loading: boolean;
    error: string | null;
}

const initialState: ContactsSlice = {
    data: [],
    loading: false,
    error: null
};

const contactsSlice = createSlice({
    name: 'contacts',
    initialState,
    reducers: {
        startLoadingContacts: (state) => {
            state.loading = true;
            state.error = null;
        },
        initialContacts: (state, action: PayloadAction<Contact[]>) => {
            state.data = action.payload;
            state.loading = false;
        },
        addContact: (state, action: PayloadAction<Contact>) => {
            state.loading = false;
            state.data.push(action.payload);
        },
        removeContact: (state, action: PayloadAction<Pick<Contact, 'chatId'>>) => {
            state.loading = false;
            state.data = state.data.filter((item) => item.chatId !== action.payload.chatId);
        },
        updateContact: (state, action: PayloadAction<Partial<Contact> & {chatId: string}>) => {
            state.loading = false;
            for(let i = 0; i < state.data.length; i++){
                if(state.data[i].chatId === action.payload.chatId){
                    state.data[i] = {
                        ...state.data[i],
                        ...action.payload
                    };
                    break;
                }
            }
        },
        upsertContact: (state, action: PayloadAction<Contact>) => {
            state.loading = false;
            let isExist = false;
            for(let i = 0; i < state.data.length; i++){
                if(state.data[i].chatId === action.payload.chatId){
                    state.data[i] = action.payload;
                    isExist = true;
                    break;
                }
            }

            if(!isExist){
                state.data.push(action.payload);
            }
        },
        updateContactPresence: (state, action: PayloadAction<Pick<Contact, 'chatId' | 'contactName' | 'onlineStatus'>>) => {
            state.loading = false;
            for(let i = 0; i < state.data.length; i++){
                if(state.data[i].chatId === action.payload.chatId){
                    state.data[i].onlineStatus = action.payload.onlineStatus
                }
            }
        }
    },
})

export const { 
    initialContacts, 
    startLoadingContacts, 
    addContact, 
    removeContact, 
    updateContactPresence, 
    updateContact,
    upsertContact 
} = contactsSlice.actions;
export const contactsReducer = contactsSlice.reducer;