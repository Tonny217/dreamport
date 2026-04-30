import React, { useState } from 'react'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { Phone, Mail, MapPin, Clock, Send, CheckCircle, ArrowRight, Star, Headphones, ThumbsUp, MessageSquare, X } from 'lucide-react'

function Contact() {
  const { settings, loading } = useSiteSettings()
  const contact = settings?.contact || {}
  const hero = settings?.hero || {}

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedbackForm, setFeedbackForm] = useState({ name: '', email: '', subject: '', message: '', rating: 0 })
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('http://localhost:5000/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const data = await res.json()
      if (data.success) {
        setSubmitted(true)
        setForm({ name: '', email: '', subject: '', message: '' })
        setTimeout(() => setSubmitted(false), 5000)
      }
    } catch (err) { alert('Failed to send. Please try again.') }
    setSubmitting(false)
  }

const handleFeedbackSubmit = async (e) => {
  e.preventDefault()
  
  if (!feedbackForm.name || !feedbackForm.email || !feedbackForm.message) {
    alert('Please fill in all required fields')
    return
  }
  if (!feedbackForm.rating) {
    alert('Please select a rating')
    return
  }
  
  setFeedbackSubmitting(true)
  try {
    const payload = {
      name: feedbackForm.name,
      email: feedbackForm.email,
      subject: feedbackForm.subject || `Rating: ${feedbackForm.rating} Stars`,
      message: feedbackForm.message,
      rating: feedbackForm.rating
    }
    
    console.log('Sending feedback:', payload)
    
    const res = await fetch('http://localhost:5000/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    
    const data = await res.json()
    console.log('Server response:', data)
    
    if (data.success) {
      setFeedbackSubmitted(true)
      setFeedbackForm({ name: '', email: '', subject: '', message: '', rating: 0 })
      setTimeout(() => {
        setFeedbackSubmitted(false)
        setShowFeedback(false)
      }, 3000)
    } else {
      alert(data.message || 'Failed to send.')
    }
  } catch (err) {
    console.error('Feedback error:', err)
    alert('Cannot connect to server. Make sure backend is running on port 5000.')
  }
  setFeedbackSubmitting(false)
}

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="bg-slate-900 py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Help Center</h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">Find answers, get support, and share your feedback</p>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-16 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Phone, title: 'Call Us', value: contact.phone || '+255 613 705 957', color: 'emerald' },
              { icon: Mail, title: 'Email Us', value: contact.email || 'dreamportltd@gmail.com', color: 'blue' },
              { icon: MapPin, title: 'Visit Us', value: contact.location || 'Morogoro, Tanzania', color: 'purple' },
              { icon: Clock, title: 'Working Hours', value: contact.hours || 'Mon-Sat, 8AM-5PM', color: 'amber' },
            ].map((item, i) => (
              <div key={i} className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 bg-${item.color}-50 dark:bg-${item.color}-900/20 rounded-xl flex items-center justify-center mx-auto mb-4`}>
                  <item.icon className={`w-6 h-6 text-${item.color}-600 dark:text-${item.color}-400`} />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">{item.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

{/* Need Help + Feedback */}
<section className="py-16 bg-slate-50 dark:bg-slate-800">
  <div className="max-w-7xl mx-auto px-4">
    <div className="text-center mb-12">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Need more help?</h2>
      <p className="text-slate-500 text-lg">We are available for live support 24/7</p>
    </div>

    <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-16">
      {/* Get in Touch Card */}
      <div 
        className="bg-white dark:bg-slate-700 rounded-3xl p-8 flex gap-6 items-start shadow-sm hover:shadow-md transition-shadow cursor-pointer group" 
        onClick={() => document.getElementById('contactForm')?.scrollIntoView({ behavior: 'smooth' })}
      >
        <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center flex-shrink-0">
          <Headphones className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            Get in Touch
            <ArrowRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            We're happy to assist you whenever you need us. Reach out through our contact form below.
          </p>
        </div>
      </div>

      {/* Give Feedback Card */}
      <div 
        className="bg-white dark:bg-slate-700 rounded-3xl p-8 flex gap-6 items-start shadow-sm hover:shadow-md transition-shadow cursor-pointer group" 
        onClick={() => setShowFeedback(true)}
      >
        <div className="w-14 h-14 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center flex-shrink-0">
          <ThumbsUp className="w-7 h-7 text-purple-600 dark:text-purple-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            Give Feedback
            <ArrowRight className="w-4 h-4 text-purple-400 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Rate your experience and help us improve DreamPort. Click here to share your thoughts.
          </p>
        </div>
      </div>
    </div>

    {/* Contact Form - Centered */}
    <div id="contactForm" className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-slate-700 rounded-3xl p-8 md:p-10 shadow-sm text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <MessageSquare className="w-6 h-6 text-emerald-600" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Send us a message</h2>
        </div>

        {submitted ? (
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 rounded-2xl p-8">
            <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-300 mb-1">Message Sent!</h3>
            <p className="text-emerald-600 dark:text-emerald-400 text-sm">We'll get back to you shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required placeholder="Your Name" 
                className="w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-600 text-slate-900 dark:text-white border-slate-300 dark:border-slate-500" />
              <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required placeholder="Your Email" 
                className="w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-600 text-slate-900 dark:text-white border-slate-300 dark:border-slate-500" />
            </div>
            <input type="text" value={form.subject} onChange={(e) => setForm({...form, subject: e.target.value})} required placeholder="Subject" 
              className="w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-600 text-slate-900 dark:text-white border-slate-300 dark:border-slate-500" />
            <textarea value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} required rows={4} placeholder="Your message..." 
              className="w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 resize-none bg-white dark:bg-slate-600 text-slate-900 dark:text-white border-slate-300 dark:border-slate-500" />
            <button type="submit" disabled={submitting} 
              className="w-full bg-emerald-600 text-white py-3.5 rounded-xl font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
              {submitting ? 'Sending...' : <><Send className="w-4 h-4" /> Send Message</>}
            </button>
          </form>
        )}
      </div>
    </div>
  </div>
</section>

      {/* Feedback Modal */}
      {showFeedback && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-lg shadow-2xl">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Share Your Feedback</h3>
              </div>
              <button onClick={() => setShowFeedback(false)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {feedbackSubmitted ? (
              <div className="p-10 text-center">
                <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Thank You!</h3>
                <p className="text-gray-500 text-sm">Your feedback has been submitted successfully.</p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="p-6 space-y-4">
                {/* Rating Stars */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Your Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFeedbackForm({...feedbackForm, rating: star})}
                        className="p-1 transition-transform hover:scale-110"
                      >
                        <Star className={`w-8 h-8 ${star <= feedbackForm.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`} />
                      </button>
                    ))}
                    {feedbackForm.rating > 0 && (
                      <span className="ml-2 text-sm text-gray-500 self-center">
                        {feedbackForm.rating === 5 ? 'Excellent!' : feedbackForm.rating === 4 ? 'Good!' : feedbackForm.rating === 3 ? 'Okay' : feedbackForm.rating === 2 ? 'Poor' : 'Terrible'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" value={feedbackForm.name} onChange={(e) => setFeedbackForm({...feedbackForm, name: e.target.value})} required placeholder="Your Name" className="w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" />
                  <input type="email" value={feedbackForm.email} onChange={(e) => setFeedbackForm({...feedbackForm, email: e.target.value})} required placeholder="Your Email" className="w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" />
                </div>
                <input type="text" value={feedbackForm.subject} onChange={(e) => setFeedbackForm({...feedbackForm, subject: e.target.value})} placeholder="Subject (optional)" className="w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" />
                <textarea value={feedbackForm.message} onChange={(e) => setFeedbackForm({...feedbackForm, message: e.target.value})} required rows={4} placeholder="Tell us about your experience..." className="w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500 resize-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600" />
                
                <button type="submit" disabled={feedbackSubmitting} className="w-full bg-purple-600 text-white py-3.5 rounded-xl font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
                  {feedbackSubmitting ? 'Submitting...' : <><Send className="w-4 h-4" /> Submit Feedback</>}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Contact