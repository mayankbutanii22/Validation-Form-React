import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// --- Signup thunk ---

export const signupUser = createAsyncThunk('auth/signup', async (payload) => {
  const users = JSON.parse(sessionStorage.getItem('users') || '[]');

  if (users.find(u => u.email === payload.email)) {
    throw new Error('User already exists');
  }

  const user = { id: Date.now(), ...payload };
  users.push(user);
  sessionStorage.setItem('users', JSON.stringify(users));

  // set current user

  sessionStorage.setItem('currentUser', JSON.stringify(user));
  return { user };
});

// --- Login thunk ---

export const loginUser = createAsyncThunk('auth/login', async (payload) => {
  const users = JSON.parse(sessionStorage.getItem('users') || '[]');
  const found = users.find(u => u.email === payload.email && u.password === payload.password);
  if (!found) throw new Error('Invalid credentials');
  sessionStorage.setItem('currentUser', JSON.stringify(found));
  return { user: found };
});

// --- Initial state ---

const initialState = {
  user: JSON.parse(sessionStorage.getItem('currentUser') || 'null'),
  status: 'idle',
  error: null
};

// --- Slice ---

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      sessionStorage.removeItem('currentUser');
    },
    resetAuthStatus(state) {
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // --- Signup cases ---

      .addCase(signupUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.status = 'success'; 
        state.user = action.payload.user;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })

      // --- Login cases ---

      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'success'; 
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  }
});

export const { logout, resetAuthStatus } = authSlice.actions;
export const selectAuth = (state) => state.auth;
export default authSlice.reducer;

