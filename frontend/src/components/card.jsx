import React from 'react'

/**
 * Standard Card Component
 * Uses shadcn/ui CSS variables for automatic dark/light mode
 */
function Card({ children, className = '', hover = false, padding = 'p-6' }) {
  return (
    <div className={`
      bg-card text-card-foreground 
      border border-border 
      rounded-2xl ${padding} shadow-sm
      ${hover ? 'hover:shadow-lg hover:border-primary/30 transition-all duration-200' : ''}
      ${className}
    `}>
      {children}
    </div>
  )
}

export default Card