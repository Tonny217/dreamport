import { useState, useEffect } from 'react'

export function useSiteSettings() {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://localhost:5000/api/site-settings')
      .then(r => r.json())
      .then(data => {
        if (data.success) setSettings(data.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return { settings, loading }
}