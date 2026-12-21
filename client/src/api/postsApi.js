const postsUrl = '/api/posts';

export function getPosts() {
  return request(postsUrl);
}

export function createPost(post) {
  return request(postsUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(post),
  });
}

export function deletePost(id) {
  return request(`${postsUrl}/${id}`, { method: 'DELETE' });
}

async function request(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error('No se pudo conectar con el servidor');
  }

  // Si el servidor está caído, el proxy puede responder algo que no es JSON.
  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    throw new Error(body?.error ?? 'El servidor no pudo responder');
  }
  return body;
}
