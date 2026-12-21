import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PostFilter } from './posts/PostFilter.jsx';
import { PostForm } from './posts/PostForm.jsx';
import { PostList } from './posts/PostList.jsx';
import { fetchPosts } from './posts/postsSlice.js';

export function App() {
  const dispatch = useDispatch();
  const error = useSelector((state) => state.posts.error);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <main className="page">
      <h1>Posts</h1>
      <PostFilter />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <PostList />
      <PostForm />
    </main>
  );
}
