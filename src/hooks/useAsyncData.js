import { useEffect, useState } from 'react'

export function useAsyncData(loadData) {
  const [state, setState] = useState({
    data: null,
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    let active = true

    Promise.resolve()
      .then(loadData)
      .then((data) => {
        if (active) {
          setState({ data, isLoading: false, error: null })
        }
      })
      .catch((error) => {
        if (active) {
          setState({ data: null, isLoading: false, error })
        }
      })

    return () => {
      active = false
    }
  }, [loadData])

  return state
}
