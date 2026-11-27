/**
 * Монограма «IP» з візитки (спрощена векторна копія): розірване коло, «стрічки» з боків,
 * serif-літери і пасма волосся з «P». Колір = currentColor.
 * ТИМЧАСОВО: замінити на оригінальний векторний логотип, коли клієнтка передасть файл від дизайнера.
 */
export default function LogoMark({ size = 40, className }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="-10 -2 120 104"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M17.2 27A40 40 0 0 1 89.8 53.5M82.8 73A40 40 0 0 1 10.2 46.5" strokeWidth="1.6" />
      <path
        d="M-6 31H12a3.2 3.2 0 0 0 0-6.4H7M-4 42H10a3 3 0 0 1 0 6H5M88 69H104a3.2 3.2 0 0 1 0 6.4H99M93 59H106a3 3 0 0 0 0-6H101"
        strokeWidth="1.6"
      />
      <text x="37" y="64" textAnchor="middle" className="logo-mark__letter">
        I
      </text>
      <text x="60" y="80" textAnchor="middle" className="logo-mark__letter">
        P
      </text>
      <path d="M75 57C69 67 79 76 69 91M71 63C66 72 74 80 63 93" strokeWidth="1.8" />
    </svg>
  )
}
