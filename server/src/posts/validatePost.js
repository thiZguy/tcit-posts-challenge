const maxNameLength = 100;
const maxId = 2147483647; // Máximo de INTEGER en PostgreSQL.

// Retorna { post } con los textos limpios, o { error } con el motivo.
export function validatePost(body) {
  const name = cleanText(body?.name);
  const description = cleanText(body?.description);

  if (!name) return { error: 'El nombre es obligatorio' };
  if (name.length > maxNameLength) {
    return { error: `El nombre no puede superar los ${maxNameLength} caracteres` };
  }
  if (!description) return { error: 'La descripción es obligatoria' };

  return { post: { name, description } };
}

// Retorna el id como número, o null si no es un entero positivo válido.
export function parsePostId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= maxId ? id : null;
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}
