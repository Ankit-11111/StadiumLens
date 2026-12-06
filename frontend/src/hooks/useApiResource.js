import { useCallback, useEffect, useState } from 'react'

export function useApiResource(loadResource) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  const retry = useCallback(() => setReloadCount((count) => count + 1), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    loadResource()
      .then((result) => {
        if (active) setData(result)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load data from the API.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [loadResource, reloadCount])

  return { data, loading, error, retry }
}
