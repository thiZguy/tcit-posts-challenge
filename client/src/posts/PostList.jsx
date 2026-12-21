import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { deletePost, selectVisiblePosts } from './postsSlice.js';

export function PostList() {
  const posts = useSelector(selectVisiblePosts);
  const { status, filter, items } = useSelector((state) => state.posts);

  if (status === 'failed') return null; // App ya muestra el error.
  if (status !== 'succeeded') return <p className="message">Cargando posts…</p>;
  if (items.length === 0) {
    return <p className="message">Aún no hay posts. Crea el primero aquí abajo.</p>;
  }

  return (
    <section aria-label="Lista de posts">
      {filter.trim() && (
        <p className="count" role="status">
          Mostrando {posts.length} de {items.length}
        </p>
      )}
      {posts.length === 0 ? (
        <p className="message">Ningún post coincide con “{filter.trim()}”.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Descripción</th>
              <th scope="col">Acción</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function PostRow({ post }) {
  const dispatch = useDispatch();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setIsDeleting(true);
    await dispatch(deletePost(post.id));
    setIsDeleting(false);
  }

  return (
    <tr>
      <td>{post.name}</td>
      <td>{post.description}</td>
      <td>
        <button
          type="button"
          className="deleteButton"
          aria-label={`Eliminar ${post.name}`}
          disabled={isDeleting}
          onClick={handleDelete}
        >
          Eliminar
        </button>
      </td>
    </tr>
  );
}
