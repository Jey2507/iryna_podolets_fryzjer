/**
 * Обгортка поля форми: підпис, саме поле (children) та повідомлення про помилку.
 * Поле всередині має мати id={id}, aria-invalid та aria-describedby={`${id}-error`}.
 * optionalLabel - перекладене слово «необов'язково» (якщо поле не обов'язкове).
 */
export default function FormField({ id, label, error, optionalLabel, className = '', children }) {
  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`}>
      <label htmlFor={id} className="field__label">
        {label}
        {optionalLabel && <span className="field__optional"> - {optionalLabel}</span>}
      </label>
      {children}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
