/** Показується на /admin, якщо в .env.local немає ключів Supabase. */
export default function SetupNotice() {
  return (
    <div className="a-fullscreen-note">
      <h1 className="a-title">Адмінку ще не підключено</h1>
      <p>
        Щоб редагувати сайт і бачити заявки, потрібно підключити базу даних Supabase.
      </p>
      <ol className="a-setup-steps">
        <li>Створіть проєкт на supabase.com і виконайте SQL з папки supabase/.</li>
        <li>
          Додайте у файл <code>.env.local</code> змінні <code>VITE_SUPABASE_URL</code> та{' '}
          <code>VITE_SUPABASE_ANON_KEY</code>.
        </li>
        <li>Перезапустіть сервер розробки.</li>
      </ol>
      <p className="a-muted">Покрокова інструкція - у файлі docs/SETUP.md.</p>
    </div>
  )
}
