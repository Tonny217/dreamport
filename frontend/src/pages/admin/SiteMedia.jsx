import React, { useState, useEffect } from 'react'
import { Upload, FileText, Image, Plus, Trash2, Download, Eye, ToggleLeft, ToggleRight, AlertCircle } from 'lucide-react'

function SiteMedia() {
  const [settings, setSettings] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [slideForm, setSlideForm] = useState({ title: '', link: '', file: null })
  const [formForm, setFormForm] = useState({ name: '', description: '', file: null })
  const [activeTab, setActiveTab] = useState('hero')
  const [message, setMessage] = useState(null)

  const API_BASE = 'http://localhost:5000/api'
  const token = localStorage.getItem('dreamport_token')

  useEffect(() => { fetchSettings() }, [])

  const showMessage = (type, text) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 3000)
  }

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/site-settings`)
      const data = await res.json()
      if (data.success) setSettings(data.data)
    } catch (err) { console.error(err) }
  }

  const uploadImage = async (file) => {
    if (!file) return null
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('image', file)
      const res = await fetch(`${API_BASE}/site-settings/upload`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd
      })
      return await res.json()
    } catch (err) { showMessage('error', 'Upload failed') }
    finally { setUploading(false) }
    return null
  }

  const uploadFormFile = async (file) => {
    if (!file) return null
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch(`${API_BASE}/site-settings/upload-form`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd
      })
      return await res.json()
    } catch (err) { showMessage('error', 'Upload failed') }
    finally { setUploading(false) }
    return null
  }

  const updateSettings = async (updates) => {
    try {
      const res = await fetch(`${API_BASE}/site-settings`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates)
      })
      const data = await res.json()
      if (data.success) { setSettings(data.data); return data.data }
    } catch (err) { console.error(err) }
  }

  const handleHeroUpload = async (file) => {
    const result = await uploadImage(file)
    if (result?.success) {
      await updateSettings({ heroBg: result.url })
      showMessage('success', 'Hero background updated')
    }
  }

  const handleAddSlide = async () => {
    if (!slideForm.file) return alert('Please select an image')
    const result = await uploadImage(slideForm.file)
    if (result?.success) {
      const slides = [...(settings?.slides || []), {
        imageUrl: result.url, title: slideForm.title || 'Slide',
        link: slideForm.link || '', order: (settings?.slides?.length || 0) + 1
      }]
      await updateSettings({ slides })
      setSlideForm({ title: '', link: '', file: null })
      showMessage('success', 'Slide added')
    }
  }

  const handleRemoveSlide = async (index) => {
    if (!confirm('Remove this slide?')) return
    const slides = settings.slides.filter((_, i) => i !== index)
    await updateSettings({ slides })
    showMessage('success', 'Slide removed')
  }

  const handleAddForm = async () => {
    if (!formForm.file) return alert('Please select a file')
    const result = await uploadFormFile(formForm.file)
    if (result?.success) {
      const forms = [...(settings?.forms || []), {
        name: formForm.name || formForm.file.name,
        description: formForm.description || '',
        fileUrl: result.url, fileName: result.fileName || formForm.file.name,
        active: true, order: (settings?.forms?.length || 0) + 1
      }]
      await updateSettings({ forms })
      setFormForm({ name: '', description: '', file: null })
      showMessage('success', 'Form added')
    }
  }

  const handleRemoveForm = async (index) => {
    if (!confirm('Remove this form?')) return
    const forms = settings.forms.filter((_, i) => i !== index)
    await updateSettings({ forms })
    showMessage('success', 'Form removed')
  }

  const handleToggleForm = async (index) => {
    const forms = [...settings.forms]
    forms[index].active = !forms[index].active
    await updateSettings({ forms })
  }

  const handleAddGallery = async () => {
    const title = document.getElementById('galleryTitle')?.value || ''
    const caption = document.getElementById('galleryCaption')?.value || ''
    const file = document.getElementById('galleryFile')?.files?.[0]
    if (!file) return alert('Please select an image')
    const result = await uploadImage(file)
    if (result?.success) {
      const gallery = [...(settings?.gallery || []), { imageUrl: result.url, title, caption }]
      await updateSettings({ gallery })
      document.getElementById('galleryTitle').value = ''
      document.getElementById('galleryCaption').value = ''
      document.getElementById('galleryFile').value = ''
      showMessage('success', 'Gallery image added')
    }
  }

  const handleRemoveGallery = async (index) => {
    if (!confirm('Remove this image?')) return
    const gallery = settings.gallery.filter((_, i) => i !== index)
    await updateSettings({ gallery })
    showMessage('success', 'Image removed')
  }

  const tabs = [
    { id: 'hero', label: 'Hero Background' },
    { id: 'slides', label: 'Slides' },
    { id: 'forms', label: 'Downloadable Forms' },
    { id: 'gallery', label: 'Gallery' },
  ]

  if (!settings) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const EmptyState = ({ icon: Icon, text }) => (
    <div className="col-span-full py-16 text-center bg-gray-50 dark:bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-600">
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Icon className="w-8 h-8 text-gray-400 dark:text-gray-500" />
      </div>
      <p className="text-gray-500 dark:text-gray-400 font-medium">{text}</p>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Site Media</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage all media assets across the website</p>
        </div>
      </div>

      {/* Success/Error Message */}
      {message && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' :
          'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800'
        }`}>
          <AlertCircle className="w-4 h-4" />
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <div className="flex overflow-x-auto">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id ? 'border-purple-600 text-purple-600 bg-purple-50/50 dark:bg-purple-900/20' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                }`}>{tab.label}</button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* ============ HERO BACKGROUND ============ */}
          {activeTab === 'hero' && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                  <Image className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Homepage Hero Background</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Main banner image displayed on the homepage</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-start gap-8">
                <div className="w-full sm:w-96 h-52 bg-gray-100 dark:bg-gray-700 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600">
                  {settings.heroBg ? (
                    <img src={`http://localhost:5000${settings.heroBg}`} alt="Hero" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                      <Image className="w-16 h-16 mb-3 opacity-50" />
                      <span className="text-sm font-medium">No image uploaded</span>
                      <span className="text-xs mt-1">1920 x 1080px recommended</span>
                    </div>
                  )}
                </div>
                <div className="space-y-4 flex-1">
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Upload New Image</p>
                    <p className="text-xs text-gray-500 mt-1">Recommended size: 1920 x 1080px | Max 5MB | JPG, PNG, WebP</p>
                  </div>
                  <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-3 bg-purple-600 text-white text-sm font-medium rounded-xl hover:bg-purple-700 transition-colors shadow-sm">
                    <Upload className="w-4 h-4" />
                    {uploading ? 'Uploading...' : 'Replace Image'}
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files[0] && handleHeroUpload(e.target.files[0])} disabled={uploading} />
                  </label>
                  {settings.heroBg && (
                    <a href={`http://localhost:5000${settings.heroBg}`} target="_blank" rel="noopener noreferrer" 
                      className="block text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 font-medium">
                      View current image in new tab
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============ SLIDES ============ */}
          {activeTab === 'slides' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                    <Image className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Slides</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Login & Register page carousel images</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-lg">
                  {(settings.slides || []).length} slides
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
                {(settings.slides || []).map((slide, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl overflow-hidden group hover:shadow-md transition-all border border-gray-200 dark:border-gray-700">
                    <div className="h-40 bg-gray-100 dark:bg-gray-700 relative">
                      <img src={`http://localhost:5000${slide.imageUrl}`} alt={slide.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                      <button onClick={() => handleRemoveSlide(index)} 
                        className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 shadow-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{slide.title || `Slide ${index + 1}`}</p>
                      {slide.link && <p className="text-xs text-gray-500 truncate mt-0.5">{slide.link}</p>}
                      <a href={`http://localhost:5000${slide.imageUrl}`} target="_blank" rel="noopener" 
                        className="inline-flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 font-medium mt-3">
                        <Eye className="w-3.5 h-3.5" /> Preview
                      </a>
                    </div>
                  </div>
                ))}
                {(settings.slides || []).length === 0 && <EmptyState icon={Image} text="No slides uploaded yet" />}
              </div>

              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Add New Slide</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Title</label>
                    <input type="text" value={slideForm.title} onChange={(e) => setSlideForm({...slideForm, title: e.target.value})} 
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-sm" placeholder="Slide title" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Link (optional)</label>
                    <input type="text" value={slideForm.link} onChange={(e) => setSlideForm({...slideForm, link: e.target.value})} 
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-sm" placeholder="https://..." />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Image</label>
                    <input type="file" accept="image/*" onChange={(e) => setSlideForm({...slideForm, file: e.target.files[0]})} 
                      className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-medium file:bg-purple-50 file:text-purple-700 dark:file:bg-purple-900/20 dark:file:text-purple-300" />
                  </div>
                  <button onClick={handleAddSlide} disabled={uploading || !slideForm.file} 
                    className="px-5 py-2.5 bg-purple-600 text-white text-sm font-medium rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                    {uploading ? 'Uploading...' : 'Add Slide'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============ FORMS ============ */}
          {activeTab === 'forms' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                    <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Downloadable Forms</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Forms available for candidates to download</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-lg">
                  {(settings.forms || []).filter(f => f.active).length} active
                </span>
              </div>

              <div className="space-y-3 mb-8">
                {(settings.forms || []).map((form, index) => (
                  <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FileText className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white text-sm">{form.name}</p>
                        <p className="text-xs text-gray-500 truncate">{form.fileName}</p>
                        {form.description && <p className="text-xs text-gray-400 mt-0.5">{form.description}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <button onClick={() => handleToggleForm(index)} 
                        className={`p-2 rounded-lg transition-colors ${form.active ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20' : 'text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                        title={form.active ? 'Deactivate' : 'Activate'}>
                        {form.active ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                      </button>
                      <span className={`text-xs font-medium w-14 ${form.active ? 'text-emerald-600' : 'text-gray-400'}`}>
                        {form.active ? 'Active' : 'Inactive'}
                      </span>
                      <a href={`http://localhost:5000${form.fileUrl}`} download 
                        className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors">
                        <Download className="w-4 h-4" /> Download
                      </a>
                      <button onClick={() => handleRemoveForm(index)} 
                        className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {(settings.forms || []).length === 0 && <EmptyState icon={FileText} text="No forms uploaded yet" />}
              </div>

              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Add New Form</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Form Name</label>
                    <input type="text" value={formForm.name} onChange={(e) => setFormForm({...formForm, name: e.target.value})} 
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-sm" placeholder="e.g., CV Template" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Description</label>
                    <input type="text" value={formForm.description} onChange={(e) => setFormForm({...formForm, description: e.target.value})} 
                      className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-sm" placeholder="Optional description" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">File (PDF/DOC)</label>
                    <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFormForm({...formForm, file: e.target.files[0]})} 
                      className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-medium file:bg-purple-50 file:text-purple-700 dark:file:bg-purple-900/20 dark:file:text-purple-300" />
                  </div>
                  <button onClick={handleAddForm} disabled={uploading || !formForm.file} 
                    className="px-5 py-2.5 bg-purple-600 text-white text-sm font-medium rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                    {uploading ? 'Uploading...' : 'Add Form'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============ GALLERY ============ */}
          {activeTab === 'gallery' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                    <Image className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Gallery</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Images displayed on the Gallery page</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-lg">
                  {(settings.gallery || []).length} images
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {(settings.gallery || []).map((img, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl overflow-hidden group hover:shadow-md transition-all border border-gray-200 dark:border-gray-700">
                    <div className="h-44 bg-gray-100 dark:bg-gray-700 relative">
                      <img src={`http://localhost:5000${img.imageUrl}`} alt={img.title} className="w-full h-full object-cover" />
                      <button onClick={() => handleRemoveGallery(index)} 
                        className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 shadow-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{img.title || `Image ${index + 1}`}</p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{img.caption || 'No caption'}</p>
                    </div>
                  </div>
                ))}
                {(settings.gallery || []).length === 0 && <EmptyState icon={Image} text="No gallery images yet" />}
              </div>

              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Add Gallery Image</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Title</label>
                    <input type="text" id="galleryTitle" className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-sm" placeholder="Image title" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Caption</label>
                    <input type="text" id="galleryCaption" className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-sm" placeholder="Short caption" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Image</label>
                    <input type="file" id="galleryFile" accept="image/*" 
                      className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-medium file:bg-purple-50 file:text-purple-700 dark:file:bg-purple-900/20 dark:file:text-purple-300" />
                  </div>
                  <button onClick={handleAddGallery} 
                    className="px-5 py-2.5 bg-purple-600 text-white text-sm font-medium rounded-xl hover:bg-purple-700 disabled:opacity-50 transition-colors">
                    {uploading ? 'Uploading...' : 'Add Image'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SiteMedia