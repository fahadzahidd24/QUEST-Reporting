import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isAuth: false,
    token: '',
    user: {},
}

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setToken: (state, action) => {
            state.token = action.payload;
        },
        setAuth: (state, action) => {
            state.isAuth = action.payload;
        },
        setUser: (state, action) => {
            state.user = action.payload;
        },
    },
});

export const { setAuth, setUser, setToken } = userSlice.actions;
export default userSlice.reducer;