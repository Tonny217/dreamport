import React from 'react'

/**
 * Standard Loading Spinner
 */
function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-4',
    lg: 'w-16 h-16 border-4',
  }

  return (
    <div className={`flex justify-center py-12 ${className}`}>
      <div className={`${sizes[size]} border-primary border-t-transparent rounded-full animate-spin`} />
    </div>
  )
}

export default Spinner