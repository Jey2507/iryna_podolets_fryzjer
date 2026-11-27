import { useState } from 'react'
import './Photo.css'

/**
 * Зображення з плавною появою після завантаження і запасним фото при помилці.
 * - photo: { src, fallback } (див. utils/image.js)
 * - alt: текст для скрінрідерів (з перекладів)
 */
export default function Photo({ photo, alt, className = '', loading = 'lazy', ...rest }) {
  const [src, setSrc] = useState(photo.src)
  const [isLoaded, setIsLoaded] = useState(false)

  const handleError = () => {
    if (photo.fallback && src !== photo.fallback) setSrc(photo.fallback)
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      onLoad={() => setIsLoaded(true)}
      onError={handleError}
      className={`photo ${isLoaded ? 'photo--loaded' : ''} ${className}`}
      {...rest}
    />
  )
}
