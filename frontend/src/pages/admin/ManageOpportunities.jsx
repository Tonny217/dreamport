import React, { useState } from 'react'
import { Plus, Search, Edit3, Trash2, Briefcase, Clock, X, CheckCircle, XCircle } from 'lucide-react'

function ManageOpportunities({ opportunities = [], fetchAllData }) {
  console.log('ManageOpportunities received:', opportunities.length, 'opportunities', opportunities);
  const [showAddForm, setShowAddForm] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [editingOpp, setEditingOpp] = useState(null)
  
 const API_BASE = 'http://localhost:5000/api'

  // CREATE
  const handleCreate = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = Object.fromEntries(formData.entries())
    
    const requirements = []
    document.querySelectorAll('[name^="requirement_"]').forEach(input => {
      if (input.value.trim()) requirements.push(input.value.trim())
    })
    const docs = []
    document.querySelectorAll('[name^="document_"]').forEach(input => {
      if (input.value.trim()) docs.push(input.value.trim())
    })
    
    const day = data.deadlineDay || '15'
    const month = data.deadlineMonth || '06'
    const year = data.deadlineYear || '2026'
    
    const opportunityData = {
      title: data.title,
      type: data.type,
      category: data.category,
      education: data.education,
      description: data.description,
      country: data.country,
      countryCode: data.country,
      salary: (data.currency || '$') + ' ' + data.salary,
      deadline: `${year}-${month}-${day}`,
      requirements,
      documents: docs,
      status: 'open'
    }
    
    try {
      const token = localStorage.getItem('dreamport_token')
      const res = await fetch(`${API_BASE}/opportunities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(opportunityData)
      })
      const result = await res.json()
      if (result.success) {
        setShowAddForm(false)
        fetchAllData()
        alert('Opportunity created!')
      } else {
        alert(result.message || 'Failed to create')
      }
    } catch (err) { alert('Error: ' + err.message) }
  }

  // UPDATE
  const handleUpdate = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = Object.fromEntries(formData.entries())
    
    const requirements = []
    document.querySelectorAll('[name^="requirement_"]').forEach(input => {
      if (input.value.trim()) requirements.push(input.value.trim())
    })
    const docs = []
    document.querySelectorAll('[name^="document_"]').forEach(input => {
      if (input.value.trim()) docs.push(input.value.trim())
    })
    
    const opportunityData = {
      title: data.title,
      type: data.type,
      category: data.category,
      education: data.education,
      description: data.description,
      country: data.country,
      countryCode: data.country,
      salary: data.salary,
      deadline: data.deadline,
      requirements,
      documents: docs,
      status: data.status || 'open'
    }
    
    try {
      const token = localStorage.getItem('dreamport_token')
      const res = await fetch(`${API_BASE}/opportunities/${editingOpp._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(opportunityData)
      })
      const result = await res.json()
      if (result.success) {
        setShowEditForm(false)
        setEditingOpp(null)
        fetchAllData()
        alert('Opportunity updated!')
      } else {
        alert(result.message || 'Failed to update')
      }
    } catch (err) { alert('Error: ' + err.message) }
  }

  // DELETE
  const handleDelete = async (id) => {
    if (!confirm('Delete this opportunity? This cannot be undone.')) return
    try {
      const token = localStorage.getItem('dreamport_token')
      const res = await fetch(`${API_BASE}/opportunities/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const result = await res.json()
      if (result.success) {
        fetchAllData()
        alert('Opportunity deleted!')
      }
    } catch (err) { alert('Error: ' + err.message) }
  }

  // TOGGLE STATUS
  const handleToggleStatus = async (id) => {
    try {
      const token = localStorage.getItem('dreamport_token')
      const res = await fetch(`${API_BASE}/opportunities/${id}/toggle-status`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const result = await res.json()
      if (result.success) fetchAllData()
    } catch (err) { alert('Error: ' + err.message) }
  }

  // EDIT - open form with data
  const openEditForm = (opp) => {
    setEditingOpp(opp)
    setShowEditForm(true)
  }

  // FILTER
  const filtered = opportunities.filter(opp => {
    const matchSearch = !searchTerm || 
      opp.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opp.country?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchType = !typeFilter || opp.type === typeFilter
    const matchStatus = !statusFilter || opp.status === statusFilter
    return matchSearch && matchType && matchStatus
  })

  // Form fields component
  const FormFields = ({ defaultData = {} }) => (
    <>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title <span className="text-red-500">*</span></label>
        <input type="text" name="title" required defaultValue={defaultData.title} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Category <span className="text-red-500">*</span></label>
          <select name="type" required defaultValue={defaultData.type} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
            <option value="">Select</option>
            <option value="job">Job</option>
            <option value="internship">Internship</option>
            <option value="scholarship">Scholarship</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Country <span className="text-red-500">*</span></label>
          <select name="country" required defaultValue={defaultData.country} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
            <option value="">Select</option>
            <option>Germany</option><option>Denmark</option><option>Norway</option>
            <option>Spain</option><option>Dubai</option><option>Malaysia</option>
            <option>India</option><option>Russia</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Field <span className="text-red-500">*</span></label>
          <select name="category" required defaultValue={defaultData.category} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
            <option value="">Select</option>
            <option>Livestock</option><option>Agriculture</option><option>Food Technology</option>
            <option>Business</option><option>Room Attendant</option><option>House Helper</option>
            <option>Bike Rider</option><option>Security Guard</option><option>Technology</option>
            <option>Healthcare</option><option>Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Qualification <span className="text-red-500">*</span></label>
          <select name="education" required defaultValue={defaultData.education} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
            <option value="">Select</option>
            <option>Certificate</option><option>Diploma</option><option>Degree</option>
            <option>Masters</option><option>PhD</option><option>Unskilled</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Salary <span className="text-red-500">*</span></label>
        <div className="flex gap-2">
          <select name="currency" defaultValue={defaultData.salary?.charAt(0) || '$'} className="w-28 px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
            <option value="€">€ Euro</option><option value="kr">kr DKK</option><option value="kr">kr NOK</option>
            <option value="د.إ">د.إ AED</option><option value="RM">RM MYR</option>
            <option value="₹">₹ INR</option><option value="₽">₽ RUB</option>
          </select>
          <input type="text" name="salary" required defaultValue={defaultData.salary?.replace(/^[^\d]+\s?/, '')} className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Deadline <span className="text-red-500">*</span></label>
        {defaultData.deadline ? (
          <input type="date" name="deadline" required defaultValue={defaultData.deadline?.split('T')[0]} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <select name="deadlineDay" className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
              <option value="">Day</option>
              {[...Array(31)].map((_, i) => <option key={i+1} value={String(i+1).padStart(2,'0')}>{i+1}</option>)}
            </select>
            <select name="deadlineMonth" className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
              <option value="">Month</option>
              {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => <option key={m} value={String(i+1).padStart(2,'0')}>{m}</option>)}
            </select>
            <select name="deadlineYear" className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
              <option value="">Year</option>
              {[2025,2026,2027,2028,2029,2030].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description <span className="text-red-500">*</span></label>
        <textarea name="description" required rows="4" defaultValue={defaultData.description} className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Requirements</label>
        <div id="requirementsContainer" className="space-y-2 mb-2">
          {(defaultData.requirements || ['']).map((req, i) => (
            <div key={i} className="flex gap-2">
              <input type="text" name={`requirement_${i}`} defaultValue={req} className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
              <button type="button" className="px-3 py-2.5 text-red-500 hover:bg-red-50 rounded-xl" onClick={(e) => e.target.parentElement.remove()}>×</button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => {
          const c = document.getElementById('requirementsContainer')
          const n = c.children.length
          const d = document.createElement('div')
          d.className = 'flex gap-2'
          d.innerHTML = `<input type="text" name="requirement_${n}" class="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /><button type="button" class="px-3 py-2.5 text-red-500 hover:bg-red-50 rounded-xl" onclick="this.parentElement.remove()">×</button>`
          c.appendChild(d)
        }} className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
          <Plus className="w-4 h-4" /> Add Requirement
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Required Documents</label>
        <div id="documentsContainer" className="space-y-2 mb-2">
          {(defaultData.documents || ['']).map((doc, i) => (
            <div key={i} className="flex gap-2">
              <input type="text" name={`document_${i}`} defaultValue={doc} className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
              <button type="button" className="px-3 py-2.5 text-red-500 hover:bg-red-50 rounded-xl" onClick={(e) => e.target.parentElement.remove()}>×</button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => {
          const c = document.getElementById('documentsContainer')
          const n = c.children.length
          const d = document.createElement('div')
          d.className = 'flex gap-2'
          d.innerHTML = `<input type="text" name="document_${n}" class="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /><button type="button" class="px-3 py-2.5 text-red-500 hover:bg-red-50 rounded-xl" onclick="this.parentElement.remove()">×</button>`
          c.appendChild(d)
        }} className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
          <Plus className="w-4 h-4" /> Add Document
        </button>
      </div>
    </>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Opportunities</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {opportunities.length} total • {opportunities.filter(o => o.status === 'open').length} active
          </p>
        </div>
        <button onClick={() => setShowAddForm(true)} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Add Opportunity
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm" />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm">
            <option value="">All Types</option>
            <option value="job">Job</option>
            <option value="scholarship">Scholarship</option>
            <option value="internship">Internship</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm">
            <option value="">All Status</option>
            <option value="open">Active</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Add Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b px-6 py-4 rounded-t-2xl flex justify-between z-10">
              <h3 className="text-lg font-semibold">Add New Opportunity</h3>
              <button onClick={() => setShowAddForm(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-5">
              <FormFields />
              <div className="flex gap-3 pt-3 border-t">
                <button type="button" onClick={() => setShowAddForm(false)} className="flex-1 px-4 py-3 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium">Save Opportunity</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditForm && editingOpp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b px-6 py-4 rounded-t-2xl flex justify-between z-10">
              <h3 className="text-lg font-semibold">Edit Opportunity</h3>
              <button onClick={() => { setShowEditForm(false); setEditingOpp(null) }}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-5">
              <FormFields defaultData={editingOpp} />
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium">Status:</label>
                <select name="status" defaultValue={editingOpp.status} className="px-3 py-1.5 border rounded-lg text-sm">
                  <option value="open">Active</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div className="flex gap-3 pt-3 border-t">
                <button type="button" onClick={() => { setShowEditForm(false); setEditingOpp(null) }} className="flex-1 px-4 py-3 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium">Update Opportunity</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="text-left py-3.5 px-4 text-xs font-semibold uppercase">Title</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold uppercase">Category</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold uppercase">Country</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold uppercase">Field</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold uppercase">Deadline</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold uppercase">Status</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center"><Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" /><p className="text-gray-500">No opportunities found</p></td></tr>
              ) : (
                filtered.map(opp => (
                  <tr key={opp._id} className="hover:bg-gray-50">
                    <td className="py-3.5 px-4"><p className="font-medium text-sm">{opp.title}</p></td>
                    <td className="py-3.5 px-4"><span className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize ${opp.type==='job'?'bg-blue-50 text-blue-700':opp.type==='scholarship'?'bg-emerald-50 text-emerald-700':'bg-violet-50 text-violet-700'}`}>{opp.type}</span></td>
                    <td className="py-3.5 px-4 text-sm">{opp.country}</td>
                    <td className="py-3.5 px-4"><span className="px-2.5 py-1 rounded-lg text-xs bg-indigo-50 text-indigo-700">{opp.category}</span></td>
                    <td className="py-3.5 px-4 text-sm flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-gray-400" />{opp.deadline ? new Date(opp.deadline).toLocaleDateString() : 'N/A'}</td>
                    <td className="py-3.5 px-4"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${opp.status==='open'?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-700'}`}><span className={`w-1.5 h-1.5 rounded-full ${opp.status==='open'?'bg-emerald-500':'bg-red-500'}`} />{opp.status==='open'?'Active':'Closed'}</span></td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEditForm(opp)} className="p-2 text-gray-400 hover:text-indigo-600 rounded-lg" title="Edit"><Edit3 className="w-4 h-4" /></button>
                        <button onClick={() => handleToggleStatus(opp._id)} className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg" title={opp.status==='open'?'Close':'Open'}>
                          {opp.status==='open' ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </button>
                        <button onClick={() => handleDelete(opp._id)} className="p-2 text-gray-400 hover:text-red-600 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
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

export default ManageOpportunities