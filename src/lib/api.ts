const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

/**
 * Reads the response body safely.
 * APIs sometimes answer with HTML or an empty body on errors, and calling
 * `res.json()` on those would throw a confusing JSON parse error.
 */
async function readBody(res: Response): Promise<unknown> {
  const contentType = res.headers.get('content-type') || '';

  if (!contentType.includes('application/json')) {
    return null;
  }

  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Sends a JSON request to the MediDrop API and returns the parsed data.
 *
 * @example
 * const medicines = await apiRequest<Medicine[]>('/medicines');
 */
export async function apiRequest<T = unknown>(
  endpoint: string,
  method: string = 'GET',
  body?: unknown,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await readBody(res);

  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
        ? data.message
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}
