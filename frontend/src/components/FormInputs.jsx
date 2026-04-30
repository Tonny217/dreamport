import React from 'react'

/**
 * Standard Text Input
 */
export function Input({ label, name, type = 'text', value, onChange, required = false, placeholder = '', disabled = false, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>}
      <input
        type={type} name={name} value={value} onChange={onChange}
        required={required} placeholder={placeholder} disabled={disabled}
        className="w-full px-4 py-2.5 border border-input rounded-xl bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-sm disabled:opacity-50"
      />
    </div>
  )
}

/**
 * Standard Select Input
 */
export function Select({ label, name, value, onChange, required = false, options = [], disabled = false, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>}
      <select
        name={name} value={value} onChange={onChange}
        required={required} disabled={disabled}
        className="w-full px-4 py-2.5 border border-input rounded-xl bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-sm disabled:opacity-50"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  )
}

/**
 * Standard Textarea
 */
export function Textarea({ label, name, value, onChange, required = false, placeholder = '', rows = 4, disabled = false, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>}
      <textarea
        name={name} value={value} onChange={onChange}
        required={required} placeholder={placeholder} rows={rows} disabled={disabled}
        className="w-full px-4 py-2.5 border border-input rounded-xl bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-sm resize-none disabled:opacity-50"
      />
    </div>
  )
}