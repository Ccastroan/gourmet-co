// Un solo lugar para llamar a la API y enviar el token.
export async function api(ruta, { token, body, ...opciones } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(`/api/v1${ruta}`, {
    ...opciones,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!respuesta.ok) {
    const error = new Error(`HTTP ${respuesta.status}`);
    error.status = respuesta.status;
    throw error;
  }
  return respuesta.status === 204 ? null : respuesta.json();
}