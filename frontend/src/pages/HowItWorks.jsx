import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { ArrowRight, ChevronLeft, ChevronRight, X, Play, Pause, Grid, Columns } from 'lucide-react'

function HowItWorks() {
  const { settings, loading } = useSiteSettings()
  const hero = settings?.hero || {}
  const gallery = settings?.gallery || []
  
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [viewMode, setViewMode] = useState('grid')
  const [filterTag, setFilterTag] = useState('All')

  const allTags = ['All', ...new Set(gallery.map(img => img.tag || 'General').filter(Boolean))]
  const filteredGallery = filterTag === 'All' ? gallery : gallery.filter(img => (img.tag || 'General') === filterTag)

  useEffect(() => {
    if (!isPlaying || filteredGallery.length === 0) return
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % filteredGallery.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [isPlaying, filteredGallery.length])

  const nextSlide = useCallback(() => setCurrentSlide((prev) => (prev + 1) % filteredGallery.length), [filteredGallery.length])
  const prevSlide = useCallback(() => setCurrentSlide((prev) => (prev - 1 + filteredGallery.length) % filteredGallery.length), [filteredGallery.length])

  const openLightbox = (index) => { setLightboxIndex(index); setLightboxOpen(true); setIsPlaying(false) }
  const closeLightbox = () => { setLightboxOpen(false); setIsPlaying(true) }

  if (loading) {
    return (
      <div className="flex justify-center py-32 bg-white dark:bg-gray-950">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-950 min-h-screen transition-colors duration-300">
      {/* Hero */}
      <section className="bg-gray-950 py-16 text-center">
        <small className="text-purple-400 tracking-[3px] uppercase text-sm font-medium">Gallery</small>
        <h1 className="text-4xl md:text-5xl font-bold text-white mt-3 mb-4">Our Gallery</h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">See moments from our journey</p>
      </section>

      {/* Slideshow */}
      {filteredGallery.length > 0 && (
        <section className="relative bg-gray-900">
          <div className="relative h-[450px] md:h-[550px] overflow-hidden">
            <img src={`http://localhost:5000${filteredGallery[currentSlide]?.imageUrl}`} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            
            <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
              <h2 className="text-2xl font-bold">{filteredGallery[currentSlide]?.title || `Image ${currentSlide + 1}`}</h2>
              <p className="text-white/70">{currentSlide + 1} / {filteredGallery.length}</p>
            </div>

            <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 rounded-full hover:bg-white/20"><ChevronLeft className="w-6 h-6 text-white" /></button>
            <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 rounded-full hover:bg-white/20"><ChevronRight className="w-6 h-6 text-white" /></button>
          </div>
        </section>
      )}

      {/* Filters */}
      {allTags.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2 py-6 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          {allTags.map(tag => (
            <button key={tag} onClick={() => { setFilterTag(tag); setCurrentSlide(0) }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                filterTag === tag ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
              }`}>{tag}</button>
          ))}
        </div>
      )}

      {/* Grid */}
      <section className="py-12 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4">
          {filteredGallery.length === 0 ? (
            <div className="text-center py-20">
              <Grid className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">No images yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredGallery.map((img, index) => (
                <div key={index} onClick={() => openLightbox(index)}
                  className="group relative aspect-square bg-gray-100 dark:bg-gray-800 rounded-2xl overflow-hidden cursor-pointer">
                  <img src={`http://localhost:5000${img.imageUrl}`} alt={img.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white translate-y-full group-hover:translate-y-0 transition-transform">
                    <p className="font-semibold text-sm">{img.title || `Photo ${index + 1}`}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {lightboxOpen && filteredGallery.length > 0 && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center">
          <button onClick={closeLightbox} className="absolute top-4 right-4 p-2 text-white/60 hover:text-white"><X className="w-8 h-8" /></button>
          <button onClick={() => setLightboxIndex(p => (p - 1 + filteredGallery.length) % filteredGallery.length)} className="absolute left-4 p-3 text-white/60 hover:text-white"><ChevronLeft className="w-8 h-8" /></button>
          <img src={`http://localhost:5000${filteredGallery[lightboxIndex]?.imageUrl}`} alt="" className="max-w-full max-h-[80vh] object-contain rounded-lg" />
          <button onClick={() => setLightboxIndex(p => (p + 1) % filteredGallery.length)} className="absolute right-4 p-3 text-white/60 hover:text-white"><ChevronRight className="w-8 h-8" /></button>
        </div>
      )}

 {/* Steps Section */}
<section className="py-16 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
  <div className="max-w-7xl mx-auto px-4">
    <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-4">How It Works</h2>
    <p className="text-gray-500 dark:text-gray-400 text-center mb-12">Four simple steps to your dream opportunity</p>
    
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
      
      {/* Step 1 */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-4">
          <span className="text-xl font-bold text-purple-600 dark:text-purple-400">1</span>
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Register Account</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Create your free DreamPort account in under 2 minutes</p>
        <ul className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            Use your real name and email
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            Choose a strong password
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            No credit card required
          </li>
        </ul>
      </div>

      {/* Step 2 */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-4">
          <span className="text-xl font-bold text-purple-600 dark:text-purple-400">2</span>
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Complete Your Profile</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Fill in your education, work experience and preferences to get matched</p>
        <ul className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            Aim for at least 80% completion to unlock applications
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            Add your preferred countries and fields
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            Keep your profile updated
          </li>
        </ul>
      </div>

      {/* Step 3 */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-4">
          <span className="text-xl font-bold text-purple-600 dark:text-purple-400">3</span>
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Upload Your Documents</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Upload your CV, passport, certificates and any required documents</p>
        <ul className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            All documents must be PDF format
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            Maximum file size is 5MB per document
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            Ensure documents are clear and valid
          </li>
        </ul>
      </div>

      {/* Step 4 */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-4">
          <span className="text-xl font-bold text-purple-600 dark:text-purple-400">4</span>
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Apply & Track Status</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Browse opportunities, apply with one click, and track every application</p>
        <ul className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            You'll be notified when your status changes
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            Save opportunities to apply later
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 mt-0.5">•</span>
            Check your dashboard regularly for updates
          </li>
        </ul>
      </div>

    </div>
  </div>
</section>

      {/* CTA */}
      <section className="py-16 bg-purple-600 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">{hero.ctaTitle || 'Ready to Start?'}</h2>
        <Link to="/register" className="inline-flex items-center gap-2 bg-white text-purple-600 px-8 py-3 rounded-xl font-semibold hover:bg-gray-100">
          Get Started <ArrowRight className="w-5 h-5" />
        </Link>
      </section>
    </div>
  )
}

export default HowItWorks