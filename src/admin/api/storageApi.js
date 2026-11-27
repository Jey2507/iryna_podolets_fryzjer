import { PHOTOS_BUCKET, supabase, unwrap } from '../../lib/supabase'

const MAX_FILE_SIZE = 15 * 1024 * 1024

/**
 * Завантажує фото в Storage і повертає шлях (зберігається в image_path / avatar_path).
 * folder: 'portfolio' | 'avatars'
 */
export async function uploadImage(file, folder) {
  if (!file.type.startsWith('image/')) throw new Error('Можна завантажувати лише зображення')
  if (file.size > MAX_FILE_SIZE) throw new Error('Файл завеликий (максимум 15 МБ)')

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${folder}/${crypto.randomUUID()}.${extension}`

  unwrap(
    await supabase.storage.from(PHOTOS_BUCKET).upload(path, file, {
      cacheControl: '31536000',
      contentType: file.type,
    }),
  )
  return path
}

/** Видаляє файл зі Storage (тихо ігнорує порожній шлях). */
export async function removeImage(path) {
  if (!path) return
  unwrap(await supabase.storage.from(PHOTOS_BUCKET).remove([path]))
}
