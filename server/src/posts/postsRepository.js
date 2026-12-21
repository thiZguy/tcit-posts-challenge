import { pool } from '../db.js';

export async function findAllPosts() {
  const { rows } = await pool.query('SELECT id, name, description FROM posts ORDER BY id');
  return rows;
}

export async function insertPost({ name, description }) {
  const { rows } = await pool.query(
    'INSERT INTO posts (name, description) VALUES ($1, $2) RETURNING id, name, description',
    [name, description],
  );
  return rows[0];
}

// Retorna undefined si el post no existe.
export async function deletePostById(id) {
  const { rows } = await pool.query(
    'DELETE FROM posts WHERE id = $1 RETURNING id, name, description',
    [id],
  );
  return rows[0];
}
