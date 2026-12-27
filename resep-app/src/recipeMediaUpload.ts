import { Platform } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import { File, UploadType } from 'expo-file-system';
import { api, mediaUrl, type Recipe } from './api';

type NativeUploadFile = {
  uri: string;
  name: string;
  type: string;
};

type NativeFormData = FormData & {
  append(name: string, value: NativeUploadFile): void;
};

function mediaFileName(asset: ImagePickerAsset, field: 'photo' | 'video', mimeType: string): string {
  const extension = mimeType.split('/')[1] || (field === 'photo' ? 'jpg' : 'mp4');
  return asset.fileName || `${field}.${extension}`;
}

export async function uploadRecipeMedia(
  recipeId: number,
  kind: 'photo' | 'video',
  asset: ImagePickerAsset,
  token: string,
): Promise<Recipe> {
  const mimeType = asset.mimeType || (kind === 'photo' ? 'image/jpeg' : 'video/mp4');
  const name = mediaFileName(asset, kind, mimeType);
  const path = `/api/recipes/${recipeId}/media/${kind}`;

  if (Platform.OS === 'web') {
    const form = new FormData();
    if (asset.file) {
      form.append('media', asset.file, name);
    } else {
      const response = await fetch(asset.uri);
      if (!response.ok) throw new Error(`File ${kind === 'photo' ? 'foto' : 'video'} yang dipilih tidak dapat dibaca.`);
      form.append('media', new globalThis.File([await response.blob()], name, { type: mimeType }), name);
    }
    return api<Recipe>(path, 'PUT', form, token);
  }

  const upload = await new File(asset.uri).upload(mediaUrl(path), {
    httpMethod: 'PUT',
    uploadType: UploadType.MULTIPART,
    fieldName: 'media',
    mimeType,
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  if (upload.status < 200 || upload.status >= 300) {
    let response: { message?: unknown } = {};
    try {
      response = JSON.parse(upload.body) as { message?: unknown };
    } catch {
      response = {};
    }
    const message = typeof response.message === 'string' ? response.message
      : `Unggah ${kind === 'photo' ? 'foto' : 'video'} gagal (${upload.status}).`;
    throw new Error(message);
  }
  return JSON.parse(upload.body) as Recipe;
}

export async function removeRecipeMedia(
  recipeId: number,
  kind: 'photo' | 'video',
  token: string,
): Promise<Recipe> {
  return api<Recipe>(`/api/recipes/${recipeId}/media/${kind}`, 'DELETE', undefined, token);
}
