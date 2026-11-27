import { useCallback, useEffect, useState } from 'react'

/**
 * Завантаження даних для сторінок адмінки.
 * fetcher має бути стабільним (функція з api/* або обгорнута в useCallback).
 *
 * @returns {{ data, error, isLoading, reload, setData }}
 */
export default function useAdminQuery(fetcher) {
  const [state, setState] = useState({ data: null, error: null, isLoading: true })

  const reload = useCallback(
    () =>
      fetcher()
        .then((data) => setState({ data, error: null, isLoading: false }))
        .catch((error) => {
          console.error(error)
          setState((current) => ({ ...current, error, isLoading: false }))
        }),
    [fetcher],
  )

  useEffect(() => {
    reload()
  }, [reload])

  const setData = useCallback((updater) => {
    setState((current) => ({
      ...current,
      data: typeof updater === 'function' ? updater(current.data) : updater,
    }))
  }, [])

  return { ...state, reload, setData }
}
