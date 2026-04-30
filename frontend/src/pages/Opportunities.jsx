import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { opportunityAPI, applicationAPI } from '../services/api.js'
import { Search, Filter, MapPin, Banknote, Calendar, Bookmark, CheckCircle, Briefcase, GraduationCap, Users, X } from 'lucide-react'

function Opportunities({ toggleSaveOpportunity, isSaved }) {
  const { user } = useAuth()
  
  const [opportunities, setOpportunities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [typeFilter, setTypeFilter] = useState('all')
  const [countryFilter, setCountryFilter] = useState('All')
  const [qualificationFilter, setQualificationFilter] = useState('All')
  const [fieldFilter, setFieldFilter] = useState('All')
  const [appliedIds, setAppliedIds] = useState(new Set())

  useEffect(() => {
    fetchOpportunities()
  }, [typeFilter, countryFilter, qualificationFilter, fieldFilter, searchQuery])

  const fetchOpportunities = async () => {
    try {
      setLoading(true)
      const params = { page: 1, limit: 50 }
      if (typeFilter !== 'all') params.type = typeFilter
      if (countryFilter !== 'All') params.country = countryFilter
      if (searchQuery) params.search = searchQuery
      
      const { data } = await opportunityAPI.getAll(params)
      
      let filtered = data || []
      if (qualificationFilter !== 'All') filtered = filtered.filter(o => o.education === qualificationFilter)
      if (fieldFilter !== 'All') filtered = filtered.filter(o => o.category === fieldFilter)
      
      setOpportunities(filtered)
      setError('')
    } catch (err) {
      console.error(err)
      setError(err.message)
      setOpportunities([])
    } finally { setLoading(false) }
  }

  const handleApply = async (opportunityId) => {
    if (!user) { alert('Please login to apply'); return }
    try {
      await applicationAPI.apply(opportunityId)
      setAppliedIds(new Set([...appliedIds, opportunityId]))
    } catch (err) { alert(err.message) }
  }

  const getTypeBadge = (type) => {
    switch(type) {
      case 'job': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
      case 'scholarship': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
      case 'internship': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  const getTypeLabel = (type) => {
    switch(type) {
      case 'job': return 'Job'
      case 'scholarship': return 'Scholarship'
      case 'internship': return 'Internship'
      default: return type
    }
  }

  const activeFiltersCount = [countryFilter !== 'All', qualificationFilter !== 'All', fieldFilter !== 'All'].filter(Boolean).length

  const clearFilters = () => {
    setCountryFilter('All'); setQualificationFilter('All'); setFieldFilter('All')
    setTypeFilter('all'); setSearchQuery('')
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
      {/* Header */}
      <div className="bg-gray-950 py-10 md:py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2">Opportunities</h1>
          <p className="text-sm md:text-base text-gray-400 px-2">Find your perfect job, scholarship, or internship worldwide</p>
        </div>
      </div>

      {/* Search & Filters - Sticky */}
      <div className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3">
          {/* Search Row */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 text-sm"
              />
            </div>

            {/* Category Tabs - Scrollable on mobile */}
            <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: 'all', label: 'All' },
                { id: 'job', label: 'Jobs' },
                { id: 'scholarship', label: 'Scholarships' },
                { id: 'internship', label: 'Internships' },
              ].map(tab => (
                <button key={tab.id} onClick={() => setTypeFilter(tab.id)}
                  className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                    typeFilter === tab.id ? 'bg-purple-600 text-white shadow-sm' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}>{tab.label}</button>
              ))}
            </div>

            <button onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-all flex-shrink-0 ${
                showFilters || activeFiltersCount > 0
                  ? 'border-purple-600 text-purple-600 bg-purple-50 dark:bg-purple-900/20'
                  : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}>
              <Filter className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 sm:w-5 h-4 sm:h-5 bg-purple-600 text-white rounded-full text-[10px] sm:text-xs flex items-center justify-center">{activeFiltersCount}</span>
              )}
            </button>
          </div>

          {/* Filter Dropdowns */}
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Country</label>
                <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
                  <option value="All">All Countries</option>
                  <option value="Germany">Germany</option><option value="Denmark">Denmark</option>
                  <option value="Norway">Norway</option><option value="Spain">Spain</option>
                  <option value="Dubai">Dubai</option><option value="Malaysia">Malaysia</option>
                  <option value="India">India</option><option value="Russia">Russia</option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Qualification</label>
                <select value={qualificationFilter} onChange={(e) => setQualificationFilter(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
                  <option value="All">All Levels</option>
                  <option value="Unskilled">Unskilled</option><option value="Certificate">Certificate</option>
                  <option value="Diploma">Diploma</option><option value="Degree">Degree</option>
                  <option value="Masters">Masters</option><option value="PhD">PhD</option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Field</label>
                <select value={fieldFilter} onChange={(e) => setFieldFilter(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
                  <option value="All">All Fields</option>
                  <option value="Livestock">Livestock</option><option value="Agriculture">Agriculture</option>
                  <option value="Food Technology">Food Technology</option><option value="Business">Business</option>
                  <option value="Room Attendant">Room Attendant</option><option value="House Helpers">House Helpers</option>
                  <option value="Gardener">Gardener</option><option value="Bike Rider">Bike Rider</option>
                  <option value="Security Guards">Security Guards</option>
                </select>
              </div>

              {activeFiltersCount > 0 && (
                <div className="sm:col-span-3 flex justify-end">
                  <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-medium">
                    <X className="w-4 h-4" /> Clear All Filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 md:py-8">
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-4 md:mb-6">
          {opportunities.length} opportunities found
        </p>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 sm:w-10 h-8 sm:h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4 text-sm">{error}</p>
            <button onClick={fetchOpportunities} className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm">Retry</button>
          </div>
        ) : opportunities.length === 0 ? (
          <div className="text-center py-16 md:py-20">
            <Briefcase className="w-12 sm:w-16 h-12 sm:h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-2">No opportunities found</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Try adjusting your filters</p>
            <button onClick={clearFilters} className="text-purple-600 font-medium hover:text-purple-700 text-sm">Clear All Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
            {opportunities.map((opp) => (
              <div key={opp._id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 group">
                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between mb-2 sm:mb-3">
                    <span className={`inline-flex items-center gap-1.5 px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${getTypeBadge(opp.type)}`}>
                      {getTypeLabel(opp.type)}
                    </span>
                    
                    {user && (
                     <button
  onClick={async () => {
    toggleSaveOpportunity(opp._id);
    // Also save to backend if user is logged in
    if (user) {
      try {
        await applicationAPI.toggleSave(opp._id);
      } catch (err) {}
    }
  }}
  className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
>
  <Bookmark className={`w-4 h-4 ${isSaved(opp._id) ? 'fill-current text-purple-600' : 'text-gray-400'}`} />
</button>
)}
                  </div>

                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2 sm:mb-3 group-hover:text-purple-600 transition-colors line-clamp-2 text-sm sm:text-base">
                    {opp.title}
                  </h3>

                  <div className="space-y-1.5 mb-3 sm:mb-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1.5 sm:gap-2"><MapPin className="w-3.5 sm:w-4 h-3.5 sm:h-4 flex-shrink-0" /><span className="truncate">{opp.country}</span></div>
                    <div className="flex items-center gap-1.5 sm:gap-2"><Banknote className="w-4 h-4" /><span className="truncate">{opp.salary}</span></div>
                    {opp.deadline && (
                      <div className="flex items-center gap-1.5 sm:gap-2"><Calendar className="w-3.5 sm:w-4 h-3.5 sm:h-4 flex-shrink-0" /><span className="truncate">Deadline: {new Date(opp.deadline).toLocaleDateString()}</span></div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3 sm:mb-4">
                    {opp.category && (
                      <span className="px-2 py-1 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg text-xs">{opp.category}</span>
                    )}
                    {opp.education && (
                      <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg text-xs">{opp.education}</span>
                    )}
                  </div>

                  <div className="flex gap-2 pt-3 sm:pt-4 border-t border-gray-100 dark:border-gray-700">
                    <Link to={`/opportunities/${opp._id}`}
                      className="flex-1 text-center py-2 sm:py-2.5 border border-purple-600 text-purple-600 dark:text-purple-400 rounded-lg text-xs sm:text-sm font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors">
                      View Details
                    </Link>
                    {user && (
                      <button
                        onClick={() => handleApply(opp._id)}
                        disabled={appliedIds.has(opp._id)}
                        className={`flex-1 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                          appliedIds.has(opp._id) ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-purple-600 text-white hover:bg-purple-700'
                        }`}>
                        {appliedIds.has(opp._id) ? 'Applied' : 'Apply Now'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Opportunities