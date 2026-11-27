import { DEFAULT_LANGUAGE } from './config'

const isEmpty = (value) =>
  value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)

/**
 * Дістає значення потрібною мовою з багатомовного поля контенту
 * ({ en, pl, uk } - так зберігаються тексти в базі).
 * Якщо перекладу немає - бере мову за замовчуванням (польську), потім будь-яку наявну.
 */
export function localize(field, lang) {
  if (field === null || field === undefined) return ''
  if (typeof field !== 'object' || Array.isArray(field)) return field

  if (!isEmpty(field[lang])) return field[lang]
  if (!isEmpty(field[DEFAULT_LANGUAGE])) return field[DEFAULT_LANGUAGE]
  return Object.values(field).find((value) => !isEmpty(value)) ?? ''
}
