import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

/**
 * Dynamic Logo Component
 * Logo can be changed by admin from Site Media
 */
function Logo({ className = '' }) {
  const [logoSettings, setLogoSettings] = useState(null)

  useEffect(() => {
    fetch('http://localhost:5000/api/site-settings')
      .then(r => r.json())
      .then(data => {
        if (data.success) setLogoSettings(data.data)
      })
      .catch(() => {})
  }, [])

  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`}>
      {logoSettings?.logoUrl ? (
        <img src={`http://localhost:5000${logoSettings.logoUrl}`} alt="Logo" className="h-8 w-auto" />
      ) : (
        <>
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">DP</span>
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">
            Dream<span className="text-brand-600">Port</span>
          </span>
        </>
      )}
    </Link>
  )
}

export default Logo