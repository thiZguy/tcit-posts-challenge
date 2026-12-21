import express from 'express';
import { postsRouter } from './posts/postsRouter.js';

export const app = express();

app.use(express.json());
app.use('/api/posts', postsRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Express reconoce el middleware de errores por sus cuatro parámetros.
app.use((error, req, res, next) => {
  if (error.status >= 400 && error.status < 500) {
    // Por ejemplo, JSON mal formado: lo detecta express.json().
    return res.status(error.status).json({ error: 'La solicitud no es válida' });
  }
  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor' });
});
