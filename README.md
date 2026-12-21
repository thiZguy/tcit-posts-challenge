# Posts

Aplicación para crear, listar, filtrar y eliminar posts. Desarrollada para el challenge de TCIT con React, Redux, Node.js y PostgreSQL.

## Cómo ejecutarla

Requisitos: Node.js 22.12 o superior y Docker.

1. Base de datos, desde la raíz del repo:

   ```bash
   docker compose up -d --wait
   ```

2. API, en `http://localhost:3001`:

   ```bash
   cd server
   npm install
   npm start
   ```

3. Aplicación web, en otra terminal:

   ```bash
   cd client
   npm install
   npm run dev
   ```

Abre `http://localhost:5173`. La API crea la tabla al iniciar.

**Con un PostgreSQL propio:** copia `server/.env.example` como `server/.env` y ajusta `DATABASE_URL`.

## Tests

Con la base de datos levantada, ejecuta `npm test` en `server/` y en `client/`.

- Los tests de la API usan una base aparte, `posts_test`, que Docker crea por su cuenta. Con un PostgreSQL propio, créala e indica su dirección en la variable de entorno `TEST_DATABASE_URL`. **Se vacía en cada test.**
- Los del cliente comprueban, entre otras cosas, que la lista se pide una sola vez.

## API

| Método | Ruta | Respuesta | Errores |
|---|---|---|---|
| GET | `/api/posts` | 200, todos los posts | |
| POST | `/api/posts` | 201, el post creado | 400 |
| DELETE | `/api/posts/:id` | 200, el post eliminado | 400, 404 |

Un post tiene la forma `{ "id": 1, "name": "Post 1", "description": "Hola" }`. Los errores, `{ "error": "mensaje" }`.

## Estructura

```
server/src/posts/    rutas, validación y consultas SQL
server/db/           esquema de la base de datos
client/src/posts/    estado en Redux, filtro, lista y formulario
client/src/api/      llamadas a la API
```

## Decisiones

- **La lista se pide una sola vez por carga.** `fetchPosts` solo corre si aún no se ha pedido. Crear y eliminar actualizan Redux con el post que retorna la API.
- **El filtro es local** y se aplica con Buscar o Enter, como en la propuesta visual. Ignora mayúsculas y tildes; vacío muestra todos.
- **Se permiten nombres repetidos**, como en la propuesta visual. Cada post se identifica por su `id`.
- **SQL directo con parámetros**, sin ORM: son tres consultas sobre una tabla.
- **Los tests usan `node:test`**, incluido en Node.js.
