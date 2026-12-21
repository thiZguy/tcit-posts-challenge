import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';

// Los tests vacían la tabla: siempre usan una base aparte, nunca DATABASE_URL.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgres://posts:posts@localhost:5432/posts_test';

const { app } = await import('../src/app.js');
const { pool } = await import('../src/db.js');
const { setupDb } = await import('../src/setupDb.js');

let server;
let baseUrl;

before(async () => {
  await setupDb();
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}/api/posts`;
});

beforeEach(() => pool.query('TRUNCATE posts RESTART IDENTITY'));

after(async () => {
  server?.close();
  await pool.end();
});

function createPost(body) {
  return fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

test('crear retorna el post creado', async () => {
  const response = await createPost({ name: '  Post 1 ', description: 'Hola' });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { id: 1, name: 'Post 1', description: 'Hola' });
});

test('listar retorna todos los posts en orden de creación', async () => {
  await createPost({ name: 'Post 1', description: 'Uno' });
  await createPost({ name: 'Post 2', description: 'Dos' });
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), [
    { id: 1, name: 'Post 1', description: 'Uno' },
    { id: 2, name: 'Post 2', description: 'Dos' },
  ]);
});

test('eliminar retorna el post eliminado y lo quita de la lista', async () => {
  await createPost({ name: 'Post 1', description: 'Uno' });
  const response = await fetch(`${baseUrl}/1`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { id: 1, name: 'Post 1', description: 'Uno' });
  assert.deepEqual(await (await fetch(baseUrl)).json(), []);
});

test('crear responde 400 si los datos no son válidos', async () => {
  const invalidBodies = [
    {},
    { name: 'Sin descripción' },
    { name: '   ', description: 'Nombre vacío' },
    { name: 123, description: 'Nombre no es texto' },
    { name: 'a'.repeat(101), description: 'Nombre largo' },
    '{ json roto',
  ];
  for (const body of invalidBodies) {
    const response = await createPost(body);
    assert.equal(response.status, 400, JSON.stringify(body));
    assert.equal(typeof (await response.json()).error, 'string');
  }
});

test('eliminar responde 404 si el post no existe', async () => {
  const response = await fetch(`${baseUrl}/999`, { method: 'DELETE' });
  assert.equal(response.status, 404);
  assert.equal(typeof (await response.json()).error, 'string');
});

test('eliminar responde 400 si el id no es válido', async () => {
  for (const id of ['abc', '0', '1.5', '99999999999']) {
    const response = await fetch(`${baseUrl}/${id}`, { method: 'DELETE' });
    assert.equal(response.status, 400, id);
  }
});
