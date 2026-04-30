import React, { useState, useEffect } from 'react'
import { Save, Plus, Trash2, Upload, X } from 'lucide-react'

function SiteSettings() {
  const [settings, setSettings] = useState(null)
  const [saving, setSaving] = useState(false)
  const [activeSection, setActiveSection] = useState('homepage')
  const [message, setMessage] = useState(null)

  const API_BASE = 'http://localhost:5000/api'
  const token = localStorage.getItem('dreamport_token')

  useEffect(() => { fetchSettings() }, [])

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/site-settings`)
      const data = await res.json()
      if (data.success) setSettings(data.data)
    } catch (err) { console.error(err) }
  }

  const updateSettings = async (updates) => {
    try {
      const res = await fetch(`${API_BASE}/site-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(updates)
      })
      const data = await res.json()
      if (data.success) { setSettings(data.data); return data.data }
    } catch (err) { console.error(err) }
  }

  const updateField = (section, field, value) => {
    const updated = { ...settings }
    if (section) { updated[section] = { ...updated[section], [field]: value } }
    else { updated[field] = value }
    setSettings(updated)
  }

  const uploadPhoto = async (file) => {
    if (!file) return null
    const fd = new FormData()
    fd.append('image', file)
    try {
      const res = await fetch(`${API_BASE}/site-settings/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: fd
      })
      const data = await res.json()
      return data.success ? data.url : null
    } catch (err) { return null }
  }

  const handleTeamPhotoUpload = async (index, file) => {
    const url = await uploadPhoto(file)
    if (url) {
      const team = [...(settings.team || [])]
      team[index] = { ...team[index], photo: url }
      await updateSettings({ team })
    }
  }

  const saveAll = async () => {
    setSaving(true)
    const res = await updateSettings(settings)
    setMessage(res ? { type: 'success', text: 'Settings saved successfully!' } : { type: 'error', text: 'Failed to save' })
    setSaving(false)
    setTimeout(() => setMessage(null), 3000)
  }

  const sections = [
    { id: 'homepage', label: 'Homepage' },
    { id: 'stats', label: 'Statistics' },
    { id: 'contact', label: 'Contact' },
    { id: 'social', label: 'Social Media' },
    { id: 'security', label: 'Security' },
    { id: 'about', label: 'About' },
    { id: 'team', label: 'Team' },
  ]

  if (!settings) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-2xl font-bold text-gray-900 dark:text-white">Site Settings</h2><p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage site-wide configuration</p></div>
        <button onClick={saveAll} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 disabled:opacity-50">
          <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save All'}
        </button>
      </div>

      {message && <div className={`px-4 py-3 rounded-xl text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800' : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800'}`}>{message.text}</div>}

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <div className="flex overflow-x-auto">
            {sections.map(s => (
              <button key={s.id} onClick={() => setActiveSection(s.id)} className={`px-5 py-3.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeSection === s.id ? 'border-purple-600 text-purple-600 bg-purple-50/50 dark:bg-purple-900/20' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}>{s.label}</button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeSection === 'homepage' && (
            <div className="space-y-4 max-w-2xl">
              <h3 className="font-semibold text-gray-900 dark:text-white">Homepage Content</h3>
              <Input label="Hero Badge Text" value={settings.hero?.badgeText || ''} onChange={(v) => updateField('hero', 'badgeText', v)} />
              <Input label="Hero Headline" value={settings.hero?.headline || ''} onChange={(v) => updateField('hero', 'headline', v)} />
              <Textarea label="Hero Subtext" value={settings.hero?.subtext || ''} onChange={(v) => updateField('hero', 'subtext', v)} />
              <Input label="CTA Title" value={settings.hero?.ctaTitle || ''} onChange={(v) => updateField('hero', 'ctaTitle', v)} />
              <Input label="CTA Subtext" value={settings.hero?.ctaSubtext || ''} onChange={(v) => updateField('hero', 'ctaSubtext', v)} />
            </div>
          )}

          {activeSection === 'stats' && (
            <div className="space-y-4 max-w-2xl">
              <h3 className="font-semibold text-gray-900 dark:text-white">Statistics</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Partner Universities" value={settings.stats?.universities || ''} onChange={(v) => updateField('stats', 'universities', v)} />
                <Input label="Candidates Placed" value={settings.stats?.placed || ''} onChange={(v) => updateField('stats', 'placed', v)} />
                <Input label="Countries" value={settings.stats?.countries || ''} onChange={(v) => updateField('stats', 'countries', v)} />
                <Input label="Scholarships Secured" value={settings.stats?.scholarships || ''} onChange={(v) => updateField('stats', 'scholarships', v)} />
              </div>
            </div>
          )}

          {activeSection === 'contact' && (
            <div className="space-y-4 max-w-2xl">
              <h3 className="font-semibold text-gray-900 dark:text-white">Contact Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Phone" value={settings.contact?.phone || ''} onChange={(v) => updateField('contact', 'phone', v)} />
                <Input label="Email" value={settings.contact?.email || ''} onChange={(v) => updateField('contact', 'email', v)} />
                <Input label="Office Hours" value={settings.contact?.hours || ''} onChange={(v) => updateField('contact', 'hours', v)} />
                <Input label="Location" value={settings.contact?.location || ''} onChange={(v) => updateField('contact', 'location', v)} />
              </div>
            </div>
          )}

          {activeSection === 'social' && (
            <div className="space-y-4 max-w-2xl">
              <h3 className="font-semibold text-gray-900 dark:text-white">Social Media</h3>
              <Input label="WhatsApp URL" value={settings.social?.whatsapp || ''} onChange={(v) => updateField('social', 'whatsapp', v)} type="url" />
              <Input label="Facebook URL" value={settings.social?.facebook || ''} onChange={(v) => updateField('social', 'facebook', v)} type="url" />
              <Input label="LinkedIn URL" value={settings.social?.linkedin || ''} onChange={(v) => updateField('social', 'linkedin', v)} type="url" />
              <Input label="Instagram URL" value={settings.social?.instagram || ''} onChange={(v) => updateField('social', 'instagram', v)} type="url" />
            </div>
          )}

          {activeSection === 'security' && (
            <div className="space-y-4 max-w-2xl">
              <h3 className="font-semibold text-gray-900 dark:text-white">Security</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Warning Seconds" value={settings.security?.warningSeconds ?? 30} onChange={(v) => updateField('security', 'warningSeconds', parseInt(v) || 30)} type="number" />
                <Input label="Auto Sign-Out Seconds" value={settings.security?.autoSignOut ?? 90} onChange={(v) => updateField('security', 'autoSignOut', parseInt(v) || 90)} type="number" />
              </div>
            </div>
          )}

          {activeSection === 'about' && (
            <div className="space-y-4 max-w-2xl">
              <h3 className="font-semibold text-gray-900 dark:text-white">About</h3>
              <Textarea label="Mission Statement" value={settings.about?.mission || ''} onChange={(v) => updateField('about', 'mission', v)} rows={5} />
            </div>
          )}

          {activeSection === 'team' && (
            <div className="space-y-4 max-w-2xl">
              <div className="flex items-center justify-between">
                <div><h3 className="font-semibold text-gray-900 dark:text-white">Team Members</h3><p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{(settings.team || []).length} members</p></div>
                <button onClick={() => { const team = [...(settings.team || []), { name: '', position: '', order: (settings.team?.length || 0) + 1, photo: '' }]; updateField(null, 'team', team) }} className="flex items-center gap-1.5 text-sm text-purple-600 hover:text-purple-700 font-medium"><Plus className="w-4 h-4" /> Add Member</button>
              </div>
              {(settings.team || []).map((member, index) => (
                <div key={index} className="p-5 bg-gray-50 dark:bg-gray-750 rounded-xl border border-gray-100 dark:border-gray-600">
                  <div className="flex items-start gap-5">
                    <div className="flex-shrink-0">
                      <div className="w-20 h-20 bg-gray-200 dark:bg-gray-600 rounded-xl flex items-center justify-center overflow-hidden mb-2">
                        {member.photo ? <img src={`http://localhost:5000${member.photo}`} alt="" className="w-full h-full object-cover" /> : <Upload className="w-6 h-6 text-gray-400" />}
                      </div>
                      <label className="cursor-pointer text-xs text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1 justify-center">
                        <Upload className="w-3 h-3" /> Upload Photo
                        <input type="file" className="hidden" accept="image/*" onChange={async (e) => { if (e.target.files[0]) await handleTeamPhotoUpload(index, e.target.files[0]) }} />
                      </label>
                    </div>
                    <div className="flex-1 space-y-3">
                      <InputSmall label="Name" value={member.name || ''} onChange={(v) => { const t = [...settings.team]; t[index].name = v; updateField(null, 'team', t) }} placeholder="Full name" />
                      <InputSmall label="Position" value={member.position || ''} onChange={(v) => { const t = [...settings.team]; t[index].position = v; updateField(null, 'team', t) }} placeholder="Job title" />
                      <InputSmall label="Display Order" value={member.order || index + 1} onChange={(v) => { const t = [...settings.team]; t[index].order = parseInt(v) || index + 1; updateField(null, 'team', t) }} type="number" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <button onClick={async () => {
                        const t = [...settings.team]
                        await updateSettings({ team: t })
                        alert('Member saved!')
                      }} className="px-3 py-1.5 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700">Save</button>
                      <button onClick={() => { const t = settings.team.filter((_, i) => i !== index); updateField(null, 'team', t) }} className="px-3 py-1.5 text-red-600 text-xs rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">Remove</button>
                    </div>
                  </div>
                </div>
              ))}
              {(settings.team || []).length === 0 && <div className="py-12 text-center bg-gray-50 dark:bg-gray-750 rounded-xl border border-dashed border-gray-300 dark:border-gray-600"><p className="text-sm text-gray-500">No team members</p></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Input({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500" />
    </div>
  )
}

function InputSmall({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm" />
    </div>
  )
}

function Textarea({ label, value, onChange, rows = 3 }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 resize-none" />
    </div>
  )
}

export default SiteSettings