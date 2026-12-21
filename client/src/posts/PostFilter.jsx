import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { filterChanged } from './postsSlice.js';

export function PostFilter() {
  const dispatch = useDispatch();
  const [text, setText] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    dispatch(filterChanged(text));
  }

  return (
    <form className="filter" role="search" onSubmit={handleSubmit}>
      <input
        type="search"
        aria-label="Filtro de nombre"
        placeholder="Filtro de nombre"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">Buscar</button>
    </form>
  );
}
