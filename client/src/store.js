import { configureStore } from '@reduxjs/toolkit';
import { postsReducer } from './posts/postsSlice.js';

export function createStore() {
  return configureStore({ reducer: { posts: postsReducer } });
}
