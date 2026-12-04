const CLOUD_NAME = 'ghuoad0a';
const UPLOAD_PRESET = 'nashe-vremya';

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
}

export async function uploadImage(file: File): Promise<CloudinaryUploadResult> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error('Upload failed');
  }

  return response.json();
}
