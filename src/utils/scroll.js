/**
 * Плавно прокручує до секції за її id.
 * Відступ під фіксований хедер задається через `scroll-padding-top` у global.css.
 */
export function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
