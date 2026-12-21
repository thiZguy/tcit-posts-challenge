import { Router } from 'express';
import { deletePostById, findAllPosts, insertPost } from './postsRepository.js';
import { parsePostId, validatePost } from './validatePost.js';

export const postsRouter = Router();

// Express 5 envía los rechazos de estos handlers al middleware de errores.

postsRouter.get('/', async (req, res) => {
  res.json(await findAllPosts());
});

postsRouter.post('/', async (req, res) => {
  const { post, error } = validatePost(req.body);
  if (error) return res.status(400).json({ error });

  res.status(201).json(await insertPost(post));
});

postsRouter.delete('/:id', async (req, res) => {
  const id = parsePostId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'El id no es válido' });

  const deletedPost = await deletePostById(id);
  if (!deletedPost) return res.status(404).json({ error: 'El post no existe' });

  res.json(deletedPost);
});
