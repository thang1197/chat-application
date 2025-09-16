import { createSlice } from '@reduxjs/toolkit';

export interface AuthenInterface {
    token : string,
    user: User
};

interface User {
    username : string,
    role: string
}

const data : AuthenInterface = {
    token: "",
    user: {
        username: "",
        role: ""
    }
};

const initialState = {
    data: data
}
const authenSlice = createSlice({
    name: "authentication",
    initialState: initialState,
    reducers: {
        setAuthentication: (state, action) => {
            state.data = {
                ...action.payload
            }
        }
    }
});

// Export actions
export const { setAuthentication } = authenSlice.actions;

export default authenSlice.reducer;