import React, { useState, useEffect } from 'react'
import { Star, MessageSquare, Mail, Eye, Trash2 } from 'lucide-react'

function Feedback() {
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [replyForm, setReplyForm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const API_BASE = 'http://localhost:5000/api'
  const token = localStorage.getItem('dreamport_token')

  useEffect(() => { fetchFeedbacks() }, [statusFilter])

  const fetchFeedbacks = async () => {
    try {
      const url = `${API_BASE}/feedback${statusFilter !== 'all' ? `?status=${statusFilter}` : ''}`
      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) setFeedbacks(data.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const markAsRead = async (id) => {
    await fetch(`${API_BASE}/feedback/${id}/read`, {
      method: 'PATCH', headers: { 'Authorization': `Bearer ${token}` }
    })
    fetchFeedbacks()
  }

  const sendReply = async (id) => {
    if (!replyForm.trim()) return
    await fetch(`${API_BASE}/feedback/${id}/reply`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ replyMessage: replyForm })
    })
    setReplyForm('')
    setSelected(null)
    fetchFeedbacks()
  }

  const deleteFeedback = async (id) => {
    if (!confirm('Delete this feedback?')) return
    await fetch(`${API_BASE}/feedback/${id}`, {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
    })
    fetchFeedbacks()
  }

  const newCount = feedbacks.filter(f => f.status === 'new').length
  const avgRating = feedbacks.length > 0 
    ? (feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.filter(f => f.rating > 0).length).toFixed(1) 
    : 0
  const ratedCount = feedbacks.filter(f => f.rating > 0).length

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Feedback</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {feedbacks.length} total • {newCount} new • {ratedCount > 0 && `Avg Rating: ${avgRating}/5`}
          </p>
        </div>
        <div className="flex gap-2">
          {['all', 'new', 'read', 'resolved'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                statusFilter === s ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}>{s}</button>
          ))}
        </div>
      </div>

      {feedbacks.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <MessageSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No feedback received yet</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Feedback from the contact page will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {feedbacks.map(fb => (
            <div key={fb._id} className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 ${
              fb.status === 'new' ? 'border-l-4 border-l-purple-600' : ''
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-purple-600 dark:text-purple-400">{fb.name?.charAt(0)?.toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{fb.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{fb.email}</p>
                    </div>
                    
                    {/* Star Rating Display */}
                    {fb.rating > 0 && (
                      <div className="flex items-center gap-0.5 ml-auto mr-3">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star 
                            key={star} 
                            className={`w-4 h-4 ${star <= fb.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`} 
                          />
                        ))}
                      </div>
                    )}
                    
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                      fb.status === 'new' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' :
                      fb.status === 'read' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 
                      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                    }`}>{fb.status}</span>
                  </div>
                  
                  <p className="font-medium text-gray-900 dark:text-white text-sm mb-1">{fb.subject}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{fb.message}</p>
                  
                  {fb.replied && fb.replyMessage && (
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-3 mb-3">
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium mb-1">Reply sent:</p>
                      <p className="text-sm text-emerald-600 dark:text-emerald-400">{fb.replyMessage}</p>
                    </div>
                  )}

                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {new Date(fb.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>

                <div className="flex items-center gap-1 ml-3">
                  {fb.status === 'new' && (
                    <button onClick={() => markAsRead(fb._id)} className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg" title="Mark Read">
                      <Eye className="w-4 h-4" />
                    </button>
                  )}
                  {!fb.replied && (
                    <button onClick={() => { setSelected(selected === fb._id ? null : fb._id); setReplyForm('') }} className="p-2 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg" title="Reply">
                      <Mail className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => deleteFeedback(fb._id)} className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {selected === fb._id && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <textarea value={replyForm} onChange={(e) => setReplyForm(e.target.value)} rows={3}
                    placeholder="Write a reply..."
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-sm resize-none focus:ring-2 focus:ring-purple-500 mb-3" />
                  <div className="flex gap-2">
                    <button onClick={() => sendReply(fb._id)} className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700">Send Reply</button>
                    <button onClick={() => setSelected(null)} className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Feedback