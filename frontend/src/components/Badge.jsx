import React from 'react'

/**
 * Standard Status Badge
 * Consistent status colors
 */
function Badge({ status, className = '' }) {
  const styles = {
    'Submitted': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    'Under Review': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    'Shortlisted': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    'Selected': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    'Rejected': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    'Active': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    'Inactive': 'bg-muted text-muted-foreground',
    'Open': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    'Closed': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    'new': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    'read': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    'resolved': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-muted text-muted-foreground'} ${className}`}>
      {status}
    </span>
  )
}

export default Badge