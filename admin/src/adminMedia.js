import { apiUpload } from './adminApi';

/* upload files to the media library; returns the stored URLs */
export async function uploadMedia(files) {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));
  const data = await apiUpload('/media/upload', formData);
  return (data.files || []).map((f) => f.url).filter(Boolean);
}
