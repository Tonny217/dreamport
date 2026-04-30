import React, { useState } from 'react'
import { Search, Eye, X, User, Briefcase, MapPin, Calendar, FileCheck, Award, Star, Download, FileText, CheckCircle, XCircle } from 'lucide-react'

function ManageApplications({ applications = [], fetchAllData }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showAssessment, setShowAssessment] = useState(false)
  const [selectedApp, setSelectedApp] = useState(null)
  const [appDetail, setAppDetail] = useState(null)
  const [assessmentForm, setAssessmentForm] = useState({
    educationMatch: 'N/A', experienceMatch: 'N/A', skillsMatch: 'N/A',
    documentsComplete: 'N/A', overallScore: 50, recommendation: ''
  })
  const [submitting, setSubmitting] = useState(false)

  const API_BASE = 'http://localhost:5000/api'
  const token = localStorage.getItem('dreamport_token')

  const updateStatus = async (appId, status) => {
    try {
      await fetch(`${API_BASE}/applications/${appId}/status`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status })
      })
      fetchAllData()
    } catch (err) { alert(err.message) }
  }

  const openAssessment = async (app) => {
    try {
      const res = await fetch(`${API_BASE}/applications/${app._id}`, { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) {
        setAppDetail(data.data)
        setSelectedApp(app)
        setAssessmentForm(data.data.application?.assessment || {
          educationMatch: 'N/A', experienceMatch: 'N/A', skillsMatch: 'N/A',
          documentsComplete: 'N/A', overallScore: 50, recommendation: ''
        })
        setShowAssessment(true)
      }
    } catch (err) { alert('Failed to load') }
  }

  const submitAssessment = async (status) => {
    setSubmitting(true)
    try {
      const res = await fetch(`${API_BASE}/applications/${selectedApp._id}/status`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status, assessment: assessmentForm })
      })
      const data = await res.json()
      if (data.success) {
        setShowAssessment(false); setSelectedApp(null); setAppDetail(null)
        fetchAllData()
        alert(`Application ${status === 'Selected' ? 'accepted' : 'rejected'}!`)
      } else { alert(data.message || 'Failed') }
    } catch (err) { alert('Error: ' + err.message) }
    finally { setSubmitting(false) }
  }

  const getStatusBadge = (status) => {
    const s = {
      'Submitted': 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
      'Under Review': 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
      'Shortlisted': 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
      'Selected': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
      'Rejected': 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    }
    return s[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
  }

  const filtered = applications.filter(app => {
    const matchSearch = !searchTerm || 
      (app.applicant?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.applicant?.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.opportunity?.title || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = !statusFilter || app.status === statusFilter
    return matchSearch && matchStatus
  })

  // Consistent card style
  const cardClass = "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
  const cardInnerClass = "bg-gray-50 dark:bg-gray-700/50"

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Applications</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{applications.length} total</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className={`${cardClass} rounded-xl p-4 mb-6`}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} 
            className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm">
            <option value="">All Status</option>
            <option>Submitted</option><option>Under Review</option><option>Shortlisted</option><option>Selected</option><option>Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className={`${cardClass} rounded-xl overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50">
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Applicant</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Opportunity</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Date</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filtered.length === 0 ? (
                <tr><td colSpan={5} className="py-16 text-center text-gray-500 dark:text-gray-400">No applications found</td></tr>
              ) : (
                filtered.map(app => (
                  <tr key={app._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-purple-600 dark:text-purple-400">{(app.applicant?.name || '?')[0]}</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white text-sm">{app.applicant?.name || 'N/A'}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{app.applicant?.email || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{app.opportunity?.title || 'N/A'}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{app.opportunity?.country || ''}</p>
                    </td>
                    <td className="py-4 px-5">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadge(app.status)}`}>{app.status || 'Submitted'}</span>
                    </td>
                    <td className="py-4 px-5 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                      {app.createdAt ? new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openAssessment(app)} 
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium rounded-lg transition-colors">
                          <Eye className="w-3.5 h-3.5" /> Assess
                        </button>
                        <select value={app.status} onChange={(e) => updateStatus(app._id, e.target.value)}
                          className="text-xs border border-gray-300 dark:border-gray-600 rounded-lg px-2.5 py-2 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                          <option>Submitted</option><option>Under Review</option><option>Shortlisted</option><option>Selected</option><option>Rejected</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assessment Modal */}
      {showAssessment && selectedApp && appDetail && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Application Assessment</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Review and make a decision</p>
              </div>
              <button onClick={() => { setShowAssessment(false); setSelectedApp(null); setAppDetail(null) }} 
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* LEFT COLUMN */}
                <div className="space-y-4">
                  {/* Profile */}
                  <div className={`${cardInnerClass} rounded-2xl p-5`}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{appDetail.application?.applicant?.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{appDetail.application?.applicant?.email}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      {[
                        ['Phone', appDetail.application?.applicant?.phone],
                        ['Education', appDetail.application?.applicant?.educationLevel],
                        ['Experience', appDetail.application?.applicant?.experience],
                      ].map(([label, value]) => (
                        <div key={label} className="flex justify-between py-1.5 border-b border-gray-200 dark:border-gray-600 last:border-0">
                          <span className="text-gray-500 dark:text-gray-400">{label}</span>
                          <span className="text-gray-900 dark:text-gray-200">{value || 'N/A'}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Opportunity */}
                  <div className={`${cardInnerClass} rounded-2xl p-5`}>
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-purple-600" />Applied For
                    </h4>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">{appDetail.application?.opportunity?.title}</p>
                    <div className="space-y-1.5 mt-2 text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{appDetail.application?.opportunity?.country}</div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Applied {new Date(appDetail.application?.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {/* Documents */}
                  <div className={`${cardInnerClass} rounded-2xl p-5`}>
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-purple-600" />Documents ({appDetail.documents?.length || 0})
                    </h4>
                    {!appDetail.documents?.length ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400">No documents</p>
                    ) : (
                      <div className="space-y-2">
                        {appDetail.documents.map(doc => (
                          <div key={doc._id} className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded-xl">
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-gray-900 dark:text-white capitalize truncate">{doc.type}</p>
                                <p className="text-xs text-gray-500 truncate">{doc.fileName}</p>
                              </div>
                            </div>
                            <a href={`http://localhost:5000${doc.filePath}`} target="_blank" rel="noopener" 
                              className="text-xs text-purple-600 dark:text-purple-400 font-medium flex items-center gap-1 flex-shrink-0 ml-2">
                              <Download className="w-3 h-3" /> View
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT COLUMN */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Assessment */}
                  <div className={`${cardInnerClass} rounded-2xl p-6`}>
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                      <Award className="w-4 h-4 text-purple-600" />Criteria
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: 'Education', field: 'educationMatch', opts: ['N/A','Excellent','Good','Fair','Poor'] },
                        { label: 'Experience', field: 'experienceMatch', opts: ['N/A','Excellent','Good','Fair','Poor'] },
                        { label: 'Skills', field: 'skillsMatch', opts: ['N/A','Excellent','Good','Fair','Poor'] },
                        { label: 'Documents', field: 'documentsComplete', opts: ['N/A','Complete','Partial','Missing'] },
                      ].map(({ label, field, opts }) => (
                        <div key={field}>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">{label}</label>
                          <select value={assessmentForm[field]} onChange={(e) => setAssessmentForm({...assessmentForm, [field]: e.target.value})}
                            className="w-full px-3.5 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                            {opts.map(o => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </div>
                      ))}
                    </div>
                    <div className="mt-5">
                      <div className="flex justify-between mb-2">
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Overall Score</span>
                        <span className="text-lg font-bold text-purple-600 dark:text-purple-400">{assessmentForm.overallScore}/100</span>
                      </div>
                      <input type="range" min="0" max="100" value={assessmentForm.overallScore} 
                        onChange={(e) => setAssessmentForm({...assessmentForm, overallScore: parseInt(e.target.value)})} 
                        className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full appearance-none cursor-pointer accent-purple-600" />
                    </div>
                  </div>

                  {/* Notes */}
                  <div className={`${cardInnerClass} rounded-2xl p-6`}>
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-3">Notes</h4>
                    <textarea value={assessmentForm.recommendation} onChange={(e) => setAssessmentForm({...assessmentForm, recommendation: e.target.value})} rows={4}
                      placeholder="Write your recommendation..."
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm resize-none focus:ring-2 focus:ring-purple-500" />
                  </div>

                  {/* Status */}
                  <div className={`${cardInnerClass} rounded-2xl p-4 flex items-center gap-3`}>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Current:</span>
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadge(selectedApp.status)}`}>
                      {selectedApp.status}
                    </span>
                  </div>

                  {/* Buttons */}
                  <div className="grid grid-cols-3 gap-3">
                    <button onClick={() => submitAssessment('Rejected')} disabled={submitting}
                      className="px-4 py-3.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2">
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                    <button onClick={() => { updateStatus(selectedApp._id, 'Shortlisted'); setShowAssessment(false); setSelectedApp(null); setAppDetail(null) }}
                      className="px-4 py-3.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2">
                      <Star className="w-4 h-4" /> Shortlist
                    </button>
                    <button onClick={() => submitAssessment('Selected')} disabled={submitting}
                      className="px-4 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4" /> Accept
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManageApplications