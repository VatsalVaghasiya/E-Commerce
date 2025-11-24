import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  value: '',
}

export const userNameSlice = createSlice({
  name: 'userName',
  initialState,
  reducers: {
    setUserName: (state, action) => {
      state.value = action.payload
    },
  },
})

// Action creators are generated for each case reducer function
export const { setUserName } = userNameSlice.actions

export default userNameSlice.reducer