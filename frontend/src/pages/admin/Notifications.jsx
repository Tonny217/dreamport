import React, { useState, useEffect } from 'react'
import { Plus, X, Search, User } from 'lucide-react'

function Notifications() {
  const [showCompose, setShowCompose] = useState(false)
  const [sentNotifications, setSentNotifications] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [selectedCandidate, setSelectedCandidate] = useState(null)
  const [notifForm, setNotifForm] = useState({ target: 'all', title: '', message: '', sendVia: ['in-app'], recipientId: null })

  const API_BASE = 'http://localhost:5000/api'
  const token = localStorage.getItem('dreamport_token')

  useEffect(() => { fetchSent() }, [])

  const fetchSent = async () => {
    try {
      const res = await fetch(`${API_BASE}/notifications/sent`, { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) {
        // Group by title+message for "all" type - show as single entry
        const grouped = []
        const seen = new Set()
        data.data.forEach(n => {
          const key = n.type === 'all' ? `all-${n.title}` : n._id
          if (!seen.has(key)) {
            seen.add(key)
            grouped.push({ ...n, recipient: n.type === 'all' ? { name: 'All Candidates' } : n.recipient })
          }
        })
        setSentNotifications(grouped)
      }
    } catch (err) {}
  }

  const searchCandidates = async (query) => {
    setSearchQuery(query)
    if (query.length < 2) { setSearchResults([]); return }
    try {
      const res = await fetch(`${API_BASE}/notifications/search-candidates?q=${query}`, { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) setSearchResults(data.data)
    } catch (err) {}
  }

  const selectCandidate = (candidate) => {
    setSelectedCandidate(candidate)
    setNotifForm({ ...notifForm, recipientId: candidate._id })
    setSearchQuery(candidate.name)
    setSearchResults([])
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!notifForm.title || !notifForm.message) return alert('Fill all fields')
    try {
      const body = { title: notifForm.title, message: notifForm.message, type: notifForm.target, sendVia: notifForm.sendVia }
      if (notifForm.target === 'specific' && notifForm.recipientId) body.recipientId = notifForm.recipientId
      
      const res = await fetch(`${API_BASE}/notifications/send`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body)
      })
      const data = await res.json()
      if (data.success) {
        setShowCompose(false)
        setNotifForm({ target: 'all', title: '', message: '', sendVia: ['in-app'], recipientId: null })
        setSelectedCandidate(null); setSearchQuery('')
        fetchSent()
        alert(`Sent to ${data.count || 1} recipient(s)`)
      }
    } catch (err) { alert('Failed') }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h2 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h2><p className="text-sm text-gray-500 mt-1">{sentNotifications.length} sent</p></div>
        <button onClick={() => setShowCompose(true)} className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium"><Plus className="w-4 h-4" /> Compose</button>
      </div>

      {showCompose && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-xl">
            <div className="px-6 py-4 border-b flex justify-between"><h3 className="text-lg font-semibold">Compose Notification</h3><button onClick={() => setShowCompose(false)}><X className="w-5 h-5" /></button></div>
            <form onSubmit={handleSend} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Target</label>
                <select value={notifForm.target} onChange={(e) => { setNotifForm({...notifForm, target: e.target.value, recipientId: null }); setSelectedCandidate(null); setSearchQuery('') }}
                  className="w-full px-4 py-2.5 border rounded-xl text-sm"><option value="all">All Candidates</option><option value="specific">Specific Candidate</option></select>
              </div>
              {notifForm.target === 'specific' && (
                <div>
                  <label className="block text-sm font-medium mb-1.5">Search Candidate</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="text" value={searchQuery} onChange={(e) => searchCandidates(e.target.value)} placeholder="Type name..." className="w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm" />
                    {searchResults.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border rounded-xl shadow-lg max-h-40 overflow-y-auto">
                        {searchResults.map(c => (
                          <button key={c._id} type="button" onClick={() => selectCandidate(c)} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-sm text-left">
                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center"><span className="text-xs font-bold text-purple-600">{c.name?.charAt(0)}</span></div>
                            <div><p className="font-medium">{c.name}</p><p className="text-xs text-gray-500">{c.email}</p></div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {selectedCandidate && (
                    <div className="mt-2 flex items-center gap-3 p-2.5 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <User className="w-4 h-4 text-purple-600" />{selectedCandidate.name}
                      <button type="button" onClick={() => { setSelectedCandidate(null); setNotifForm({...notifForm, recipientId: null}); setSearchQuery('') }} className="ml-auto"><X className="w-4 h-4 text-gray-400" /></button>
                    </div>
                  )}
                </div>
              )}
              <div><label className="block text-sm font-medium mb-1.5">Title</label><input type="text" value={notifForm.title} onChange={(e) => setNotifForm({...notifForm, title: e.target.value})} required className="w-full px-4 py-2.5 border rounded-xl text-sm" /></div>
              <div><label className="block text-sm font-medium mb-1.5">Message</label><textarea value={notifForm.message} onChange={(e) => setNotifForm({...notifForm, message: e.target.value})} required rows={4} className="w-full px-4 py-2.5 border rounded-xl text-sm resize-none" /></div>
              <button type="submit" className="w-full px-4 py-3 bg-purple-600 text-white rounded-xl font-medium">Send Notification</button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl border overflow-hidden">
        <div className="px-6 py-4 border-b"><h3 className="font-semibold">Sent Notifications</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr><th className="text-left py-3 px-4 text-xs uppercase">To</th><th className="text-left py-3 px-4 text-xs uppercase">Title</th><th className="text-left py-3 px-4 text-xs uppercase">Message</th><th className="text-left py-3 px-4 text-xs uppercase">Date</th></tr>
            </thead>
            <tbody className="divide-y">
              {sentNotifications.length === 0 ? (
                <tr><td colSpan={4} className="py-16 text-center text-gray-500">No notifications sent</td></tr>
              ) : (
                sentNotifications.map(n => (
                  <tr key={n._id}>
                    <td className="py-3 px-4"><div className="flex items-center gap-2"><User className="w-4 h-4 text-gray-400" /><span className="text-sm">{n.recipient?.name || 'All Candidates'}</span></div></td>
                    <td className="py-3 px-4 text-sm font-medium">{n.title}</td>
                    <td className="py-3 px-4 text-sm text-gray-500 max-w-xs truncate">{n.message}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{new Date(n.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Notifications