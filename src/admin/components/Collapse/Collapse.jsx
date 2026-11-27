/**
 * Плавне розгортання/згортання блоку (анімація висоти через grid-template-rows: 0fr -> 1fr).
 * Вміст завжди змонтований (чернетка не губиться); згорнутий - `inert`: недоступний для Tab
 * і скрінрідерів. Стилі - .a-collapse в admin.css.
 */
export default function Collapse({ open, children }) {
  return (
    <div className={`a-collapse ${open ? 'a-collapse--open' : ''}`} inert={!open}>
      <div className="a-collapse__inner">{children}</div>
    </div>
  )
}
