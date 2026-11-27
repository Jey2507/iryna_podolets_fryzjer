/** Поле форми адмінки: підпис + контрол (children) + підказка. */
export function Field({ label, hint, className = '', children }) {
  return (
    <label className={`a-field ${className}`}>
      <span className="a-field__label">{label}</span>
      {children}
      {hint && <span className="a-field__hint">{hint}</span>}
    </label>
  )
}

/** Чекбокс з підписом. */
export function Checkbox({ label, checked, onChange, disabled }) {
  return (
    <label className="a-check">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  )
}
