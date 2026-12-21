import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import {
  createPost,
  deletePost,
  fetchPosts,
  filterChanged,
  selectVisiblePosts,
} from '../src/posts/postsSlice.js';
import { createStore } from '../src/store.js';

const savedPosts = [
  { id: 1, name: 'Camión rojo', description: 'Uno' },
  { id: 2, name: 'Bicicleta', description: 'Dos' },
];

let requests;
let store;

function respondWith(status, body) {
  globalThis.fetch = async (url, options) => {
    requests.push(`${options?.method ?? 'GET'} ${url}`);
    return new Response(JSON.stringify(body), { status });
  };
}

beforeEach(async () => {
  requests = [];
  store = createStore();
  respondWith(200, savedPosts);
});

test('la lista se pide una sola vez aunque se despache varias veces', async () => {
  await Promise.all([store.dispatch(fetchPosts()), store.dispatch(fetchPosts())]);
  await store.dispatch(fetchPosts());
  assert.deepEqual(requests, ['GET /api/posts']);
  assert.deepEqual(store.getState().posts.items, savedPosts);
});

test('crear agrega el post retornado sin volver a pedir la lista', async () => {
  await store.dispatch(fetchPosts());
  const newPost = { id: 3, name: 'Avión', description: 'Tres' };
  respondWith(201, newPost);
  await store.dispatch(createPost({ name: 'Avión', description: 'Tres' }));
  assert.deepEqual(requests, ['GET /api/posts', 'POST /api/posts']);
  assert.deepEqual(store.getState().posts.items, [...savedPosts, newPost]);
});

test('eliminar quita el post retornado sin volver a pedir la lista', async () => {
  await store.dispatch(fetchPosts());
  respondWith(200, savedPosts[0]);
  await store.dispatch(deletePost(1));
  assert.deepEqual(requests, ['GET /api/posts', 'DELETE /api/posts/1']);
  assert.deepEqual(store.getState().posts.items, [savedPosts[1]]);
});

test('el filtro busca por nombre sin importar mayúsculas ni tildes, y sin requests', async () => {
  await store.dispatch(fetchPosts());
  store.dispatch(filterChanged(' CAMION '));
  assert.deepEqual(selectVisiblePosts(store.getState()), [savedPosts[0]]);
  store.dispatch(filterChanged(''));
  assert.deepEqual(selectVisiblePosts(store.getState()), savedPosts);
  assert.deepEqual(requests, ['GET /api/posts']);
});

test('un error de la API queda en el estado y conserva la lista', async () => {
  await store.dispatch(fetchPosts());
  respondWith(404, { error: 'El post no existe' });
  await store.dispatch(deletePost(1));
  assert.equal(store.getState().posts.error, 'El post no existe');
  assert.deepEqual(store.getState().posts.items, savedPosts);
});
