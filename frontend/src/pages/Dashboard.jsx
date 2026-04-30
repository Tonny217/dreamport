import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { applicationAPI, opportunityAPI, uploadAPI } from '../services/api.js'
import { 
  User, FileText, Upload, CheckCircle, Clock, Bookmark, Calendar, Trash2, MapPin, 
  DollarSign, Building2, ArrowRight, LayoutGrid, Bell, Edit3, Camera, X, Download, 
  Briefcase, ChevronRight, Star
} from 'lucide-react'

function Dashboard() {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [applications, setApplications] = useState([])
  const [savedOppDetails, setSavedOppDetails] = useState([])
  const [featuredOpportunities, setFeaturedOpportunities] = useState([])
  const [documents, setDocuments] = useState([])
  const [siteForms, setSiteForms] = useState([])
  const [loading, setLoading] = useState(true)
  const [profileCompletion, setProfileCompletion] = useState(0)
  const [profile, setProfile] = useState(null)
  const [savedIds, setSavedIds] = useState(new Set())
  const [notifications, setNotifications] = useState([])
  const [showNotifPanel, setShowNotifPanel] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [editMode, setEditMode] = useState(false)
  const [profileForm, setProfileForm] = useState({})
  const [uploadingDoc, setUploadingDoc] = useState(null)

  const API_BASE = 'http://localhost:5000/api'

  useEffect(() => {
    if (user) {
      fetchAllData()
      fetchNotifications()
      fetchSiteForms()
    }
  }, [user])

  const calculateProfileCompletion = (profileData, docs) => {
  let score = 0;
  const totalPoints = 20; // Total possible points
  
  // Personal Information (5 points)
  if (profileData.phone) score++;
  if (profileData.gender) score++;
  if (profileData.nationality) score++;
  if (profileData.dateOfBirth) score++;
  if (profileData.city) score++;
  
  // Education (4 points)
  if (profileData.educationLevel) score++;
  if (profileData.fieldOfStudy) score++;
  if (profileData.institution) score++;
  if (profileData.graduationYear) score++;
  
  // Experience (4 points)
  if (profileData.experience) score++;
  if (profileData.jobTitle) score++;
  if (profileData.industry) score++;
  if (profileData.englishLevel) score++;
  
  // Preferences (4 points)
  if (profileData.preferredField) score++;
  if (profileData.preferredCountries) score++;
  if (profileData.interestType) score++;
  if (profileData.phone) score++; // Remove this duplicate
  
  // Documents (3 points)
  const requiredDocs = ['cv', 'passport', 'certificates'];
  requiredDocs.forEach(type => {
    if (docs.find(d => d.type === type)) score++;
  });
  
  const percentage = Math.round((score / totalPoints) * 100);
  return Math.min(percentage, 100); // Never exceed 100%
};

  const fetchAllData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('dreamport_token')
      
      const [appsRes, profileRes, oppsRes, docsRes, savedRes] = await Promise.all([
        applicationAPI.getMyApplications().catch(() => ({ data: [] })),
        fetch(`${API_BASE}/users/profile`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).catch(() => null),
        opportunityAPI.getAll({ limit: 6 }).catch(() => ({ data: [] })),
        uploadAPI.getDocuments().catch(() => ({ data: [] })),
        applicationAPI.getSaved().catch(() => ({ data: [] }))
      ])
      
      setApplications(appsRes.data || [])
      setFeaturedOpportunities(oppsRes.data || [])
      setDocuments(docsRes.data || [])
      
      // Profile with completion calculation
      if (profileRes?.success && profileRes.data) {
        const completion = calculateProfileCompletion(profileRes.data, docsRes.data || [])
        setProfile(profileRes.data)
        setProfileForm(profileRes.data)
        setProfileCompletion(completion)
      }
      
      // Saved opportunities
      const savedData = savedRes.data || []
      const ids = savedData.map(item => typeof item === 'string' ? item : item._id || item.opportunityId).filter(Boolean)
      setSavedIds(new Set(ids))
      
      if (ids.length > 0) {
        const details = await Promise.all(ids.slice(0, 10).map(id => 
          opportunityAPI.getById(id).then(r => r.data || r).catch(() => null)
        ))
        setSavedOppDetails(details.filter(Boolean))
      }
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('dreamport_token')
      if (!token) return
      const res = await fetch(`${API_BASE}/notifications/received`, { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) {
        setNotifications(data.data)
        setUnreadCount(data.data.filter(n => !n.read).length)
      }
    } catch (err) {}
  }

  const fetchSiteForms = async () => {
    try {
      const res = await fetch(`${API_BASE}/site-settings`)
      const data = await res.json()
      if (data.success && data.data.forms) {
        setSiteForms(data.data.forms.filter(f => f.active))
      }
    } catch (err) {}
  }

  const toggleSave = async (id) => {
    try {
      await applicationAPI.toggleSave(id)
      const newSet = new Set(savedIds)
      newSet.has(id) ? newSet.delete(id) : newSet.add(id)
      setSavedIds(newSet)
      const ids = [...newSet]
      if (ids.length > 0) {
        const details = await Promise.all(ids.slice(0, 10).map(id => opportunityAPI.getById(id).then(r => r.data || r).catch(() => null)))
        setSavedOppDetails(details.filter(Boolean))
      } else {
        setSavedOppDetails([])
      }
    } catch (err) { console.error(err) }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('dreamport_token')
      const res = await fetch(`${API_BASE}/users/profile`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(profileForm)
      })
      const data = await res.json()
      if (data.success) {
        const completion = calculateProfileCompletion(data.data, documents)
        setProfile(data.data)
        setProfileForm(data.data)
        setProfileCompletion(completion)
        setEditMode(false)
      }
    } catch (err) { alert('Failed to update profile') }
  }

  const handleProfilePicture = async (file) => {
    try {
      const token = localStorage.getItem('dreamport_token')
      const fd = new FormData(); fd.append('picture', file)
      const res = await fetch(`${API_BASE}/users/profile-picture`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd })
      const data = await res.json()
      if (data.success) setProfile(prev => ({ ...prev, profilePicture: data.url }))
    } catch (err) {}
  }

  const handleUploadDocument = async (docType, file) => {
    if (!file) return
    setUploadingDoc(docType)
    try {
      await uploadAPI.uploadDocument(file, docType, docType)
      const docsRes = await uploadAPI.getDocuments()
      setDocuments(docsRes.data || [])
      if (profile) {
        const completion = calculateProfileCompletion(profile, docsRes.data || [])
        setProfileCompletion(completion)
      }
    } catch (err) { alert('Upload failed') }
    finally { setUploadingDoc(null) }
  }

  const handleDeleteDocument = async (docId) => {
    if (!confirm('Delete this document?')) return
    try { 
      await uploadAPI.deleteDocument(docId)
      const r = await uploadAPI.getDocuments()
      setDocuments(r.data || [])
      if (profile) {
        const completion = calculateProfileCompletion(profile, r.data || [])
        setProfileCompletion(completion)
      }
    } catch (err) {}
  }

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('dreamport_token')
      await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } })
      fetchNotifications()
    } catch (err) {}
  }

  const getStatusBadge = (status) => {
    const s = {
      'Submitted': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
      'Under Review': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
      'Shortlisted': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
      'Selected': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
      'Rejected': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    }
    return s[status] || 'bg-gray-100 text-gray-700'
  }

  const documentTypes = [
    { name: 'CV / Resume', type: 'cv', required: true, accept: '.pdf,.doc,.docx' },
    { name: 'Passport Copy', type: 'passport', required: true, accept: '.pdf,.jpg,.jpeg,.png' },
    { name: 'Educational Certificates', type: 'certificates', required: true, accept: '.pdf' },
    { name: 'Recommendation Letters', type: 'recommendation', required: false, accept: '.pdf' },
    { name: 'Language Certificates', type: 'language', required: false, accept: '.pdf' },
    { name: 'Work Experience Letters', type: 'experience', required: false, accept: '.pdf' },
  ]

  const getDocByType = (type) => documents.find(d => d.type === type)
  const getOppId = (opp) => opp?._id || opp?.id

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'applications', label: 'Applications', icon: FileText },
    { id: 'saved', label: 'Saved', icon: Bookmark },
    { id: 'documents', label: 'Documents', icon: Upload },
    { id: 'downloads', label: 'Downloads', icon: Download },
    { id: 'profile', label: 'Profile', icon: User },
  ]

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950 transition-colors duration-300">
      {/* Top Bar */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center overflow-hidden shadow-sm">
                {profile?.profilePicture ? (
                  <img src={`http://localhost:5000${profile.profilePicture}`} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                )}
              </div>
              <div>
                <h1 className="text-base font-semibold text-gray-900 dark:text-white">Welcome, {user?.name || 'User'}</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <button onClick={() => setShowNotifPanel(!showNotifPanel)} className="relative p-2 text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">{unreadCount}</span>
                  )}
                </button>
                {showNotifPanel && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-2xl z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                      <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Notifications</h3>
                      <button onClick={() => setShowNotifPanel(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"><X className="w-4 h-4 text-gray-400" /></button>
                    </div>
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-sm text-gray-500">No notifications yet</div>
                    ) : (
                      notifications.slice(0, 10).map(n => (
                        <div key={n._id} className={`p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer transition-colors ${!n.read ? 'bg-purple-50/50 dark:bg-purple-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-750'}`} onClick={() => markAsRead(n._id)}>
                          <div className="flex items-start gap-3">
                            <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${n.read ? 'bg-gray-300' : 'bg-purple-600'}`} />
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">{n.title}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.message}</p>
                              <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
              <Link to="/opportunities" className="px-4 py-2.5 bg-purple-600 text-white text-sm font-medium rounded-xl hover:bg-purple-700 transition-colors shadow-sm">
                Explore Opportunities
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Profile Completion Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Complete Your Profile</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {profileCompletion >= 80 ? 'Excellent! Your profile is nearly complete' : 
                 profileCompletion >= 50 ? 'Halfway there! Keep going' : 
                 'Complete your profile to unlock more features'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-purple-600 dark:text-purple-400">{profileCompletion}%</span>
              {profileCompletion === 100 && <CheckCircle className="w-6 h-6 text-emerald-500" />}
            </div>
          </div>
          <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-purple-500 to-purple-700 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${Math.max(profileCompletion, 3)}%` }}
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Applications', value: applications.length, icon: FileText, color: 'blue' },
            { label: 'Accepted', value: applications.filter(a => a.status === 'Selected').length, icon: CheckCircle, color: 'emerald' },
            { label: 'In Review', value: applications.filter(a => ['Submitted','Under Review'].includes(a.status)).length, icon: Clock, color: 'amber' },
            { label: 'Saved', value: savedIds.size, icon: Bookmark, color: 'purple' },
          ].map(stat => (
            <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 bg-${stat.color}-50 dark:bg-${stat.color}-900/20 rounded-xl flex items-center justify-center mb-3`}>
                <stat.icon className={`w-5 h-5 text-${stat.color}-600 dark:text-${stat.color}-400`} />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <div className="flex overflow-x-auto scrollbar-hide">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                    activeTab === tab.id 
                      ? 'border-purple-600 text-purple-600 bg-purple-50/50 dark:bg-purple-900/20' 
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750'
                  }`}>
                  <tab.icon className="w-4 h-4" />{tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Applications</h3>
                    {applications.length > 0 && <button onClick={() => setActiveTab('applications')} className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 font-medium">View All</button>}
                  </div>
                  {applications.length === 0 ? (
                    <div className="text-center py-10 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                      <Briefcase className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                      <p className="font-semibold text-gray-900 dark:text-white mb-1">No applications yet</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Start exploring opportunities</p>
                      <Link to="/opportunities" className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-xl hover:bg-purple-700">Browse Opportunities</Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {applications.slice(0, 3).map(app => (
                        <div key={app._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-10 h-10 bg-white dark:bg-gray-700 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                              <Building2 className="w-5 h-5 text-gray-400" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{app.opportunity?.title || 'Application'}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{app.opportunity?.country || 'N/A'}</p>
                            </div>
                          </div>
                          <span className={`px-3 py-1.5 rounded-lg text-xs font-medium flex-shrink-0 ${getStatusBadge(app.status)}`}>{app.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Latest Opportunities</h3>
                    <Link to="/opportunities" className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 font-medium flex items-center gap-1">View All <ArrowRight className="w-4 h-4" /></Link>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {featuredOpportunities.slice(0, 4).map(opp => (
                      <Link to={`/opportunities/${getOppId(opp)}`} key={getOppId(opp)} className="group bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 hover:shadow-md hover:border-purple-300 dark:hover:border-purple-600 transition-all">
                        <div className="flex items-start justify-between mb-3">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                            opp.type === 'job' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                            opp.type === 'scholarship' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' :
                            'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                          }`}>
                            {opp.type === 'job' ? 'Job' : opp.type === 'scholarship' ? 'Scholarship' : 'Internship'}
                          </span>
                          <button onClick={(e) => { e.preventDefault(); toggleSave(getOppId(opp)) }} className={`p-1.5 rounded-lg transition-colors ${savedIds.has(getOppId(opp)) ? 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' : 'text-gray-400 hover:text-purple-600 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                            <Bookmark className={`w-4 h-4 ${savedIds.has(getOppId(opp)) ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{opp.title}</h4>
                        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{opp.country}</span>
                          <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{opp.salary}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* APPLICATIONS TAB */}
            {activeTab === 'applications' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">My Applications</h3>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{applications.length} total</span>
                </div>
                {applications.length === 0 ? (
                  <div className="text-center py-16">
                    <Briefcase className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                    <p className="font-semibold text-gray-900 dark:text-white mb-1">No applications yet</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Start applying to opportunities</p>
                    <Link to="/opportunities" className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white text-sm font-medium rounded-xl hover:bg-purple-700">Find Opportunities</Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications.map(app => (
                      <div key={app._id} className="border border-gray-200 dark:border-gray-700 rounded-2xl p-5 hover:shadow-sm transition-shadow">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center flex-shrink-0">
                              <Building2 className="w-6 h-6 text-gray-400" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-semibold text-gray-900 dark:text-white truncate">{app.opportunity?.title || 'Application'}</h4>
                              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mt-1">
                                <span>{app.opportunity?.country}</span>
                                <span className="hidden sm:inline">|</span>
                                <span className="hidden sm:flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(app.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                          <span className={`px-3 py-1.5 rounded-lg text-xs font-medium flex-shrink-0 ${getStatusBadge(app.status)}`}>{app.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SAVED TAB */}
            {activeTab === 'saved' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Saved Opportunities</h3>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{savedOppDetails.length} saved</span>
                </div>
                {savedOppDetails.length === 0 ? (
                  <div className="text-center py-16">
                    <Bookmark className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Nothing saved yet</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Bookmark opportunities to review them later</p>
                    <Link to="/opportunities" className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white text-sm font-medium rounded-xl hover:bg-purple-700">Browse Opportunities</Link>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {savedOppDetails.map(opp => (
                      <div key={opp._id} className="border border-gray-200 dark:border-gray-700 rounded-2xl p-5 hover:shadow-md transition-all">
                        <div className="flex items-start justify-between mb-3">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                            opp.type === 'job' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                            opp.type === 'scholarship' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' :
                            'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                          }`}>{opp.type === 'job' ? 'Job' : opp.type === 'scholarship' ? 'Scholarship' : 'Internship'}</span>
                          <button onClick={() => toggleSave(opp._id)} className="p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors">
                            <Bookmark className="w-4 h-4 fill-current" />
                          </button>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{opp.title}</h4>
                        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-4">
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{opp.country}</span>
                          <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" />{opp.salary}</span>
                        </div>
                        <Link to={`/opportunities/${opp._id}`} className="inline-flex items-center gap-1 text-sm font-medium text-purple-600 dark:text-purple-400 hover:text-purple-700">
                          View Details <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* DOCUMENTS TAB */}
            {activeTab === 'documents' && (
              <div>
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">My Documents</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Upload supporting documents for your applications</p>
                </div>
                <div className="space-y-3">
                  {documentTypes.map((doc, i) => {
                    const existing = getDocByType(doc.type)
                    const uploaded = !!existing
                    return (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border border-gray-200 dark:border-gray-700 rounded-2xl hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${uploaded ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-gray-100 dark:bg-gray-700'}`}>
                            <FileText className={`w-6 h-6 ${uploaded ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400 dark:text-gray-500'}`} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white text-sm">{doc.name} {doc.required && <span className="text-red-500">*</span>}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{doc.accept.replace(/,/g, ', ')}</p>
                            {existing && <p className="text-xs text-gray-400 mt-0.5">{(existing.fileSize / 1024).toFixed(1)} KB</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {uploaded ? (
                            <>
                              <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1"><CheckCircle className="w-4 h-4" />Uploaded</span>
                              <a href={`http://localhost:5000${existing.filePath}`} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 text-xs font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors">View</a>
                              <button onClick={() => handleDeleteDocument(existing._id)} className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
                            </>
                          ) : (
                            <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white text-sm font-medium rounded-xl hover:bg-purple-700 transition-colors shadow-sm">
                              {uploadingDoc === doc.type ? (
                                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Uploading...</>
                              ) : (
                                <><Upload className="w-4 h-4" /> Upload</>
                              )}
                              <input type="file" className="hidden" accept={doc.accept} onChange={(e) => e.target.files[0] && handleUploadDocument(doc.type, e.target.files[0])} disabled={uploadingDoc === doc.type} />
                            </label>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* DOWNLOADS TAB */}
            {activeTab === 'downloads' && (
              <div>
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Downloadable Forms</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Forms and templates uploaded by the admin for you to download</p>
                </div>
                {siteForms.length === 0 ? (
                  <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                    <Download className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                    <p className="font-semibold text-gray-900 dark:text-white mb-1">No forms available</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Check back later for downloadable forms</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {siteForms.map((form, i) => (
                      <a key={i} href={`http://localhost:5000${form.fileUrl}`} download className="group flex items-center gap-4 p-5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl hover:shadow-md hover:border-purple-300 dark:hover:border-purple-600 transition-all">
                        <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                          <FileText className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{form.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{form.fileName || 'Download file'}</p>
                          {form.description && <p className="text-xs text-gray-400 mt-0.5 truncate">{form.description}</p>}
                        </div>
                        <Download className="w-5 h-5 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform flex-shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="max-w-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">My Profile</h3>
                  <button onClick={() => setEditMode(!editMode)} className="flex items-center gap-2 text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 font-medium transition-colors">
                    <Edit3 className="w-4 h-4" />{editMode ? 'Cancel Editing' : 'Edit Profile'}
                  </button>
                </div>

                <div className="flex items-center gap-4 mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
                  <div className="relative">
                    <div className="w-24 h-24 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center overflow-hidden shadow-md">
                      {profile?.profilePicture ? (
                        <img src={`http://localhost:5000${profile.profilePicture}`} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-12 h-12 text-purple-600 dark:text-purple-400" />
                      )}
                    </div>
                    <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-purple-700 transition-colors shadow-sm">
                      <Camera className="w-4 h-4 text-white" />
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files[0] && handleProfilePicture(e.target.files[0])} />
                    </label>
                  </div>
                  <div>
                    <p className="font-semibold text-xl text-gray-900 dark:text-white">{profile?.name || user?.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{profile?.email || user?.email}</p>
                    <span className="inline-block mt-1 px-2.5 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-xs font-medium capitalize">{profile?.role || user?.role || 'candidate'}</span>
                  </div>
                </div>

                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Personal Information</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputField label="Phone" value={profileForm.phone || ''} onChange={(v) => setProfileForm({...profileForm, phone: v})} disabled={!editMode} placeholder="+255..." />
                      <InputField label="Nationality" value={profileForm.nationality || ''} onChange={(v) => setProfileForm({...profileForm, nationality: v})} disabled={!editMode} placeholder="e.g., Tanzanian" />
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Gender</label>
                        {editMode ? (
                          <select value={profileForm.gender || ''} onChange={(e) => setProfileForm({...profileForm, gender: e.target.value})} className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                            <option value="">Select</option>
                            <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                          </select>
                        ) : (
                          <p className="px-3 py-2.5 text-sm text-gray-900 dark:text-white">{profileForm.gender || 'Not provided'}</p>
                        )}
                      </div>
                      <InputField label="Date of Birth" type="date" value={profileForm.dateOfBirth || ''} onChange={(v) => setProfileForm({...profileForm, dateOfBirth: v})} disabled={!editMode} />
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Education</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Education Level</label>
                        {editMode ? (
                          <select value={profileForm.educationLevel || ''} onChange={(e) => setProfileForm({...profileForm, educationLevel: e.target.value})} className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                            <option value="">Select</option>
                            <option value="Certificate">Certificate</option><option value="Diploma">Diploma</option>
                            <option value="Degree">Degree</option><option value="Masters">Masters</option><option value="PhD">PhD</option>
                          </select>
                        ) : (
                          <p className="px-3 py-2.5 text-sm text-gray-900 dark:text-white">{profileForm.educationLevel || 'Not provided'}</p>
                        )}
                      </div>
                      <InputField label="Field of Study" value={profileForm.fieldOfStudy || ''} onChange={(v) => setProfileForm({...profileForm, fieldOfStudy: v})} disabled={!editMode} placeholder="e.g., Computer Science" />
                      <InputField label="Institution" value={profileForm.institution || ''} onChange={(v) => setProfileForm({...profileForm, institution: v})} disabled={!editMode} placeholder="University name" />
                      <InputField label="Graduation Year" value={profileForm.graduationYear || ''} onChange={(v) => setProfileForm({...profileForm, graduationYear: v})} disabled={!editMode} placeholder="e.g., 2022" />
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Experience</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Experience Level</label>
                        {editMode ? (
                          <select value={profileForm.experience || ''} onChange={(e) => setProfileForm({...profileForm, experience: e.target.value})} className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                            <option value="">Select</option>
                            <option value="Fresh Graduate">Fresh Graduate</option><option value="1-2 years">1-2 years</option>
                            <option value="3-5 years">3-5 years</option><option value="5-10 years">5-10 years</option><option value="10+ years">10+ years</option>
                          </select>
                        ) : (
                          <p className="px-3 py-2.5 text-sm text-gray-900 dark:text-white">{profileForm.experience || 'Not provided'}</p>
                        )}
                      </div>
                      <InputField label="Current/Last Job Title" value={profileForm.jobTitle || ''} onChange={(v) => setProfileForm({...profileForm, jobTitle: v})} disabled={!editMode} placeholder="e.g., Software Developer" />
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Industry</label>
                        {editMode ? (
                          <select value={profileForm.industry || ''} onChange={(e) => setProfileForm({...profileForm, industry: e.target.value})} className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                            <option value="">Select</option>
                            <option>Technology</option><option>Healthcare</option><option>Education</option><option>Finance</option>
                            <option>Engineering</option><option>Agriculture</option><option>Hospitality</option><option>Business</option><option>Other</option>
                          </select>
                        ) : (
                          <p className="px-3 py-2.5 text-sm text-gray-900 dark:text-white">{profileForm.industry || 'Not provided'}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">English Level</label>
                        {editMode ? (
                          <select value={profileForm.englishLevel || ''} onChange={(e) => setProfileForm({...profileForm, englishLevel: e.target.value})} className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                            <option value="">Select</option>
                            <option value="Beginner">Beginner</option><option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option><option value="Fluent">Fluent</option><option value="Native">Native</option>
                          </select>
                        ) : (
                          <p className="px-3 py-2.5 text-sm text-gray-900 dark:text-white">{profileForm.englishLevel || 'Not provided'}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Preferences</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Preferred Field</label>
                        {editMode ? (
                          <select value={profileForm.preferredField || ''} onChange={(e) => setProfileForm({...profileForm, preferredField: e.target.value})} className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
                            <option value="">Select</option>
                            <option>Livestock</option><option>Agriculture</option><option>Food Technology</option>
                            <option>Business</option><option>Room Attendant</option><option>House Helpers</option>
                            <option>Gardener</option><option>Bike Rider</option><option>Security Guards</option>
                            <option>Technology</option><option>Healthcare</option><option>Education</option><option>Other</option>
                          </select>
                        ) : (
                          <p className="px-3 py-2.5 text-sm text-gray-900 dark:text-white">{profileForm.preferredField || 'Not provided'}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Preferred Countries</label>
                        {editMode ? (
                          <div className="border border-gray-300 dark:border-gray-600 rounded-xl p-3 grid grid-cols-2 gap-2">
                            {['Germany','Denmark','Norway','Spain','Dubai','Malaysia','India','Russia'].map(country => (
                              <label key={country} className="flex items-center gap-2 text-sm cursor-pointer">
                                <input type="checkbox" checked={String(profileForm.preferredCountries || '').includes(country)}
                                  onChange={(e) => {
                                    let current = String(profileForm.preferredCountries || '')
                                    let countries = current ? current.split(/,\s*/).filter(Boolean) : []
                                    if (e.target.checked) { if (!countries.includes(country)) countries.push(country) }
                                    else { countries = countries.filter(c => c !== country) }
                                    setProfileForm({...profileForm, preferredCountries: countries.join(', ')})
                                  }} className="rounded border-gray-300 text-purple-600" />
                                <span className="text-gray-700 dark:text-gray-300">{country}</span>
                              </label>
                            ))}
                          </div>
                        ) : (
                          <p className="px-3 py-2.5 text-sm text-gray-900 dark:text-white">{profileForm.preferredCountries || 'Not provided'}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {editMode && (
                    <button type="submit" className="w-full py-3.5 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors shadow-sm text-base">
                      Save Profile Changes
                    </button>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Reusable Input Component
function InputField({ label, value, onChange, type = 'text', disabled = false, placeholder = '' }) {
  return (
    <div>
      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</label>
      {disabled ? (
        <p className="px-3 py-2.5 text-sm text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 rounded-xl">{value || 'Not provided'}</p>
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
      )}
    </div>
  )
}

export default Dashboard