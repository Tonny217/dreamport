import React from 'react'
import { Link } from 'react-router-dom'

/**
 * Primary Button - Purple background
 */
export function PrimaryButton({ children, to, onClick, className = '', type = 'button', disabled = false }) {
  const classes = `bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-all inline-flex items-center gap-2 disabled:opacity-50 shadow-sm ${className}`
  
  if (to) return <Link to={to} className={classes}>{children}</Link>
  return <button type={type} onClick={onClick} disabled={disabled} className={classes}>{children}</button>
}

/**
 * Outline Button - Transparent with border
 */
export function OutlineButton({ children, to, onClick, className = '' }) {
  const classes = `border-2 border-border text-foreground px-6 py-3 rounded-xl font-semibold hover:border-primary hover:text-primary transition-all inline-flex items-center gap-2 ${className}`
  
  if (to) return <Link to={to} className={classes}>{children}</Link>
  return <button onClick={onClick} className={classes}>{children}</button>
}

/**
 * Ghost Button - No background, no border
 */
export function GhostButton({ children, onClick, className = '' }) {
  return (
    <button onClick={onClick} className={`text-muted-foreground hover:text-foreground hover:bg-accent px-3 py-2 rounded-lg transition-colors ${className}`}>
      {children}
    </button>
  )
}

/**
 * Icon Button - For icon-only buttons
 */
export function IconButton({ children, onClick, className = '', title = '' }) {
  return (
    <button onClick={onClick} title={title}
      className={`p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors ${className}`}>
      {children}
    </button>
  )
}