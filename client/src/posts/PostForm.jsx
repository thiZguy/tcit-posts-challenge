import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createPost } from './postsSlice.js';

export function PostForm() {
  const dispatch = useDispatch();
  // Crear antes de tener la lista haría que su respuesta pisara el post nuevo.
  const isListReady = useSelector((state) => state.posts.status === 'succeeded');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    const result = await dispatch(createPost({ name, description }));
    setIsSaving(false);

    // Si falla, se conserva lo escrito para poder reintentar.
    if (createPost.fulfilled.match(result)) {
      setName('');
      setDescription('');
    }
  }

  return (
    <form className="postForm" aria-label="Crear post" onSubmit={handleSubmit}>
      <input
        aria-label="Nombre"
        placeholder="Nombre"
        required
        maxLength={100}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <input
        aria-label="Descripción"
        placeholder="Descripción"
        required
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <button type="submit" disabled={isSaving || !isListReady}>
        Crear
      </button>
    </form>
  );
}
