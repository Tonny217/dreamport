import { useState, useEffect } from 'react'
import { siteSettingsAPI } from '../services/api';  // CORRECT PATH

export function useSiteSettings() {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    siteSettingsAPI.get()
      .then(data => {
        if (data.success) setSettings(data.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return { settings, loading }
}