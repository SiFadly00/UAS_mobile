export type User = {
  id: number;
  name: string;
  email: string;
};

export type Recipe = {
  id: number;
  user_id: number;
  title: string;
  category: string;
  prep_time: string;
  ingredients: string;
  instructions: string;
  is_favorite: boolean;
  photo_url: string | null;
  video_url: string | null;
  created_at?: string;
};

export type RecipeDraft = Pick<Recipe, 'title' | 'category' | 'prep_time' | 'ingredients' | 'instructions'>;

export type LoginResult = {
  token: string;
  user: User;
};

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

const baseUrl = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

export function mediaUrl(path: string): string {
  return `${baseUrl}${path}`;
}

export async function api<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const isMultipart = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isMultipart) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: isMultipart ? body as FormData : JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi dan alamat API.');
  }

  const payload: unknown = response.status === 204
    ? undefined
    : await response.json().catch(() => undefined);
  if (!response.ok) {
    const message = typeof payload === 'object' && payload !== null && 'message' in payload
      && typeof payload.message === 'string'
      ? payload.message
      : `Permintaan gagal (${response.status}).`;
    throw new ApiError(response.status, message);
  }
  return payload as T;
}
