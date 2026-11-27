import { useId } from 'react'
import '../../../components/Button/Button.css'
import Icon from '../../../components/Icon/Icon'

/**
 * Кнопка вибору зображень (прихований <input type="file">).
 * onSelect(files: File[]) - викликається після вибору; інпут одразу скидається,
 * щоб той самий файл можна було вибрати повторно.
 */
export default function ImageInput({ label, onSelect, multiple = false, disabled = false }) {
  const id = useId()

  const handleChange = (event) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length > 0) onSelect(files)
  }

  return (
    <span className={`a-upload ${disabled ? 'a-upload--disabled' : ''}`}>
      <input
        id={id}
        type="file"
        accept="image/*"
        multiple={multiple}
        disabled={disabled}
        onChange={handleChange}
        className="visually-hidden"
      />
      <label htmlFor={id} className="btn btn--outline btn--sm">
        <Icon name="upload" size={16} />
        <span>{label}</span>
      </label>
    </span>
  )
}
