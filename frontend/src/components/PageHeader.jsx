import React from 'react'

/**
 * Standard Page Header
 * Dark background with white text
 */
function PageHeader({ title, subtitle }) {
  return (
    <section className="bg-foreground py-16 md:py-20">
      <div className="container mx-auto px-4 text-center">
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">{title}</h1>
        {subtitle && (
          <p className="text-white/60 text-lg max-w-2xl mx-auto">{subtitle}</p>
        )}
      </div>
    </section>
  )
}

export default PageHeader