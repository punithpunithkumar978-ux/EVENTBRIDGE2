import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../lib/firebase';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export async function uploadImageAsset(
  folder: 'profiles' | 'organizations' | 'events',
  ownerId: string,
  file: File
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP image file.');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Image must be 5 MB or smaller.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const storageRef = ref(storage, `${folder}/${ownerId}/${Date.now()}_${safeName}`);

  try {
    const snapshot = await uploadBytes(storageRef, file, { contentType: file.type });
    return await getDownloadURL(snapshot.ref);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Storage upload unavailable (${message}). Ensure Firebase Storage is enabled in your Firebase Console, or paste a direct image URL below.`
    );
  }
}
