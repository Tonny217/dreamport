import React from 'react'

/**
 * Standard Section Container
 * Uses shadcn/ui background variables
 */
function Section({ children, className = '', variant = 'default' }) {
  const variants = {
    default: 'bg-background',      // White in light, dark gray in dark
    muted: 'bg-muted/30',          // Light gray in light, darker in dark
    card: 'bg-card',               // Card background
    primary: 'bg-primary',         // Purple background
    foreground: 'bg-foreground',   // Dark background (near black)
  }

  return (
    <section className={`py-16 md:py-20 ${variants[variant] || variants.default} ${className}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  )
}

export default Section