import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import * as postsApi from '../api/postsApi.js';

export const fetchPosts = createAsyncThunk('posts/fetchPosts', () => postsApi.getPosts(), {
  // La lista se pide una sola vez por carga de la vista. La condición va aquí y
  // no en el componente porque StrictMode ejecuta los efectos dos veces en desarrollo.
  condition: (_, { getState }) => getState().posts.status === 'idle',
});

export const createPost = createAsyncThunk('posts/createPost', (post) =>
  postsApi.createPost(post),
);

export const deletePost = createAsyncThunk('posts/deletePost', (id) => postsApi.deletePost(id));

const postsSlice = createSlice({
  name: 'posts',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    filter: '',
  },
  reducers: {
    filterChanged(state, action) {
      state.filter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      // Crear y eliminar usan el post que retorna la API: no se vuelve a pedir la lista.
      .addCase(createPost.fulfilled, (state, action) => {
        state.error = null;
        state.items.push(action.payload);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.error = action.error.message;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.error = null;
        state.items = state.items.filter((post) => post.id !== action.payload.id);
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.error = action.error.message;
      });
  },
});

export const { filterChanged } = postsSlice.actions;
export const postsReducer = postsSlice.reducer;

export const selectVisiblePosts = createSelector(
  [(state) => state.posts.items, (state) => state.posts.filter],
  (items, filter) => {
    const searchText = normalizeText(filter);
    return items.filter((post) => normalizeText(post.name).includes(searchText));
  },
);

// 'Camión ' -> 'camion': separa las tildes de las letras y las quita.
function normalizeText(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();
}
