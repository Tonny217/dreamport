import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { opportunityAPI, applicationAPI } from '../services/api.js'
import { ArrowLeft, MapPin, DollarSign, Calendar, Clock, CheckCircle, Bookmark, Briefcase, GraduationCap, Users, FileText, AlertCircle } from 'lucide-react'

function OpportunityDetails({ toggleSaveOpportunity, isSaved: checkSaved, applyToOpportunity }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [opportunity, setOpportunity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [applied, setApplied] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchOpportunity()
    if (user) {
      checkApplicationStatus()
      checkSavedStatus()
    }
  }, [id, user])

  const fetchOpportunity = async () => {
    try {
      setLoading(true)
      const res = await opportunityAPI.getById(id)
      setOpportunity(res.data || res)
      setError('')
    } catch (err) {
      console.error('Failed to load opportunity:', err)
      setError('Opportunity not found')
    } finally {
      setLoading(false)
    }
  }

  const checkApplicationStatus = async () => {
    try {
      const res = await applicationAPI.checkApplied(id)
      setApplied(res.applied || false)
    } catch (err) {
      // Not applied yet
      setApplied(false)
    }
  }

  const checkSavedStatus = async () => {
    try {
      const res = await applicationAPI.checkSaved(id)
      setSaved(res.saved || false)
    } catch (err) {
      setSaved(false)
    }
  }

  const handleApply = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      await applicationAPI.apply(id)
      setApplied(true)
      alert('Application submitted successfully!')
    } catch (err) {
      alert('Failed to apply: ' + err.message)
    }
  }

  const handleToggleSave = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    try {
      await applicationAPI.toggleSave(id)
      setSaved(!saved)
    } catch (err) {
      console.error('Failed to toggle save:', err)
    }
  }

  const getTypeIcon = (type) => {
    switch(type) {
      case 'job': return Briefcase
      case 'scholarship': return GraduationCap
      case 'internship': return Users
      default: return Briefcase
    }
  }

  const getTypeColor = (type) => {
    switch(type) {
      case 'job': return 'bg-blue-100 text-blue-700'
      case 'scholarship': return 'bg-green-100 text-green-700'
      case 'internship': return 'bg-purple-100 text-purple-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !opportunity) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Opportunity Not Found</h2>
          <p className="text-gray-600 mb-6">The opportunity you're looking for doesn't exist or has been removed.</p>
          <Link to="/opportunities" className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            Back to Opportunities
          </Link>
        </div>
      </div>
    )
  }

  const TypeIcon = getTypeIcon(opportunity.type)
  const requirements = typeof opportunity.requirements === 'string' 
    ? opportunity.requirements.split(',').map(r => r.trim()).filter(Boolean)
    : opportunity.requirements || []

  const documents = opportunity.documents || []

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate('/opportunities')}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Opportunities
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="p-6 md:p-8 border-b border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{opportunity.flag || '🌍'}</span>
                <div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(opportunity.type)}`}>
                    <TypeIcon className="w-3 h-3" />
                    {opportunity.type === 'job' ? 'Full Time' : opportunity.type === 'scholarship' ? 'Scholarship' : 'Internship'}
                  </span>
                </div>
              </div>
              {user && (
                <button
                  onClick={handleToggleSave}
                  className={`p-2.5 rounded-full transition-colors ${
                    saved ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  <Bookmark className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
                </button>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">{opportunity.title}</h1>

            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-gray-400" />
                {opportunity.country}
              </div>
              <div className="flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-gray-400" />
                {opportunity.salary}
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-gray-400" />
                Deadline: {opportunity.deadlineFormatted || (opportunity.deadline ? new Date(opportunity.deadline).toLocaleDateString() : 'N/A')}
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gray-400" />
                {opportunity.category}
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="md:col-span-2 space-y-6">
                {/* Description */}
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Description</h2>
                  <p className="text-gray-600 leading-relaxed">{opportunity.description}</p>
                </div>

                {/* Requirements */}
                {requirements.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h2>
                    <ul className="space-y-2">
                      {requirements.map((req, index) => (
                        <li key={index} className="flex items-start gap-2 text-gray-600">
                          <CheckCircle className="w-5 h-5 text-primary-500 mt-0.5 flex-shrink-0" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Required Documents */}
                {documents.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 mb-3">Required Documents</h2>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {documents.map((doc, index) => (
                        <div key={index} className="flex items-center gap-2 bg-gray-50 px-4 py-3 rounded-lg">
                          <FileText className="w-4 h-4 text-primary-500" />
                          <span className="text-sm text-gray-700">{doc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-xl p-5">
                  <h3 className="font-semibold text-gray-900 mb-4">Quick Info</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Type</span>
                      <span className="font-medium text-gray-900 capitalize">{opportunity.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Category</span>
                      <span className="font-medium text-gray-900">{opportunity.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Country</span>
                      <span className="font-medium text-gray-900">{opportunity.country}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status</span>
                      <span className={`font-medium ${opportunity.status === 'open' ? 'text-green-600' : 'text-red-600'}`}>
                        {opportunity.status === 'open' ? 'Open' : 'Closed'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Apply Button */}
                <div className="space-y-3">
                  {user ? (
                    <>
                      <button
                        onClick={handleApply}
                        disabled={applied}
                        className={`w-full py-3 rounded-xl font-medium transition-all ${
                          applied
                            ? 'bg-green-100 text-green-700 cursor-default'
                            : 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-200'
                        }`}
                      >
                        {applied ? (
                          <span className="flex items-center justify-center gap-2">
                            <CheckCircle className="w-5 h-5" />
                            Application Submitted
                          </span>
                        ) : 'Apply Now'}
                      </button>
                      {!applied && (
                        <p className="text-xs text-gray-500 text-center">
                          Make sure your profile is complete before applying
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="text-center">
                      <Link
                        to="/login"
                        className="block w-full py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors shadow-lg shadow-primary-200"
                      >
                        Login to Apply
                      </Link>
                      <p className="text-sm text-gray-500 mt-2">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary-600 font-medium hover:text-primary-700">
                          Register
                        </Link>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OpportunityDetails