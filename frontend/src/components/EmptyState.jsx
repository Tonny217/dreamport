import React from 'react'
import { Link } from 'react-router-dom'

/**
 * Standard Empty State Component
 */
function EmptyState({ icon: Icon, title, description, actionLabel, actionTo }) {
  return (
    <div className="text-center py-16 bg-card rounded-2xl border border-dashed border-border">
      <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-4">
        {Icon && <Icon className="w-8 h-8 text-muted-foreground" />}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      {description && <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors inline-flex items-center gap-2">
          {actionLabel}
        </Link>
      )}
    </div>
  )
}

export default EmptyState