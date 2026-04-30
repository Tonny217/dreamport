import React, { useState } from 'react'
import { Search, FileText, Briefcase, X, User, Mail, Phone, Calendar, BookOpen, Award, MapPin, Globe, Download } from 'lucide-react'

function ManageCandidates({ users = [], documents = [], applications = [] }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [showDetail, setShowDetail] = useState(false)
  const [selectedCandidate, setSelectedCandidate] = useState(null)

  const candidates = users.filter(u => u.role !== 'admin')
  const filtered = candidates.filter(c =>
    !searchTerm || c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const viewProfile = async (candidate) => {
    try {
      const token = localStorage.getItem('dreamport_token')
      const res = await fetch(`http://localhost:5000/api/users/${candidate._id}`, { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) setSelectedCandidate(data.data)
      else setSelectedCandidate(candidate)
    } catch { setSelectedCandidate(candidate) }
    setShowDetail(true)
  }

  const candidateDocs = selectedCandidate ? documents.filter(d => d.user?._id === selectedCandidate._id) : []
  const candidateApps = selectedCandidate ? applications.filter(a => a.applicant?._id === selectedCandidate._id) : []

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h2 className="text-2xl font-bold text-gray-900 dark:text-white">Candidates</h2><p className="text-sm text-gray-500 mt-1">{candidates.length} total</p></div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border p-4 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search by name or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr><th className="text-left py-3 px-4 text-xs uppercase">Candidate</th><th className="text-left py-3 px-4 text-xs uppercase">Email</th><th className="text-left py-3 px-4 text-xs uppercase">Profile</th><th className="text-left py-3 px-4 text-xs uppercase">Documents</th><th className="text-left py-3 px-4 text-xs uppercase">Actions</th></tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map(c => (
                <tr key={c._id} className="hover:bg-gray-50">
                  <td className="py-3 px-4"><div className="flex items-center gap-3"><div className="w-9 h-9 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center"><span className="text-sm font-bold text-purple-600">{c.name?.charAt(0)}</span></div><p className="font-medium text-sm">{c.name}</p></div></td>
                  <td className="py-3 px-4 text-sm text-gray-600">{c.email}</td>
                  <td className="py-3 px-4"><div className="flex items-center gap-2"><div className="w-24 h-2 bg-gray-200 rounded-full"><div className="h-full bg-purple-600 rounded-full" style={{width:`${c.profileCompletion||0}%`}}/></div><span className="text-xs">{c.profileCompletion||0}%</span></div></td>
                  <td className="py-3 px-4 text-sm">{documents.filter(d => d.user?._id === c._id).length || 0} files</td>
                  <td className="py-3 px-4"><button onClick={() => viewProfile(c)} className="px-3 py-1.5 text-xs font-medium text-purple-600 hover:bg-purple-50 rounded-lg">View Profile</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showDetail && selectedCandidate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b px-6 py-4 rounded-t-2xl flex justify-between z-10">
              <h3 className="text-lg font-semibold">Candidate Details</h3>
              <button onClick={() => setShowDetail(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center"><span className="text-2xl font-bold text-purple-600">{selectedCandidate.name?.charAt(0)}</span></div>
                <div><h4 className="text-xl font-bold">{selectedCandidate.name}</h4><p className="text-sm text-gray-500">{selectedCandidate.email}</p></div>
              </div>

              <div className="mb-6"><h5 className="text-sm font-semibold uppercase mb-3">Personal Information</h5>
                <div className="grid grid-cols-2 gap-4">
                  {[{icon:Phone,label:'Phone',value:selectedCandidate.phone},{icon:User,label:'Gender',value:selectedCandidate.gender},{icon:Globe,label:'Nationality',value:selectedCandidate.nationality},{icon:Calendar,label:'Date of Birth',value:selectedCandidate.dateOfBirth?new Date(selectedCandidate.dateOfBirth).toLocaleDateString():null}].map(({icon:Icon,label,value})=>(
                    <div key={label} className="bg-gray-50 dark:bg-gray-750 rounded-xl p-3 flex items-start gap-3"><Icon className="w-4 h-4 text-gray-400 mt-0.5"/><div><p className="text-xs text-gray-500">{label}</p><p className="text-sm font-medium">{value||'Not provided'}</p></div></div>
                  ))}
                </div>
              </div>

              <div className="mb-6"><h5 className="text-sm font-semibold uppercase mb-3">Education</h5>
                <div className="grid grid-cols-2 gap-4">
                  {[{icon:BookOpen,label:'Level',value:selectedCandidate.educationLevel},{icon:BookOpen,label:'Field',value:selectedCandidate.fieldOfStudy},{icon:BookOpen,label:'Institution',value:selectedCandidate.institution},{icon:Calendar,label:'Year',value:selectedCandidate.graduationYear}].map(({icon:Icon,label,value})=>(
                    <div key={label} className="bg-gray-50 rounded-xl p-3 flex items-start gap-3"><Icon className="w-4 h-4 text-gray-400 mt-0.5"/><div><p className="text-xs text-gray-500">{label}</p><p className="text-sm font-medium">{value||'Not provided'}</p></div></div>
                  ))}
                </div>
              </div>

              <div className="mb-6"><h5 className="text-sm font-semibold uppercase mb-3">Experience</h5>
                <div className="grid grid-cols-2 gap-4">
                  {[{icon:Award,label:'Experience',value:selectedCandidate.experience},{icon:Briefcase,label:'Job Title',value:selectedCandidate.jobTitle},{icon:Briefcase,label:'Industry',value:selectedCandidate.industry},{icon:Globe,label:'English',value:selectedCandidate.englishLevel}].map(({icon:Icon,label,value})=>(
                    <div key={label} className="bg-gray-50 rounded-xl p-3 flex items-start gap-3"><Icon className="w-4 h-4 text-gray-400 mt-0.5"/><div><p className="text-xs text-gray-500">{label}</p><p className="text-sm font-medium">{value||'Not provided'}</p></div></div>
                  ))}
                </div>
              </div>

              <div className="mb-6"><h5 className="text-sm font-semibold uppercase mb-3">Documents ({candidateDocs.length})</h5>
                {candidateDocs.length===0?<p className="text-sm text-gray-500">None</p>:candidateDocs.map(doc=>(
                  <div key={doc._id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg mb-2">
                    <div className="flex items-center gap-2"><FileText className="w-4 h-4 text-gray-400"/><div><p className="text-sm font-medium capitalize">{doc.type}</p><p className="text-xs text-gray-500">{doc.fileName}</p></div></div>
                    <a href={`http://localhost:5000${doc.filePath}`} target="_blank" className="text-xs text-purple-600 flex items-center gap-1"><Download className="w-3 h-3"/>View</a>
                  </div>
                ))}
              </div>

              <div><h5 className="text-sm font-semibold uppercase mb-3">Applications ({candidateApps.length})</h5>
                {candidateApps.length===0?<p className="text-sm text-gray-500">None</p>:candidateApps.map(app=>(
                  <div key={app._id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg mb-2">
                    <div><p className="text-sm font-medium">{app.opportunity?.title||'N/A'}</p><p className="text-xs text-gray-500">{app.opportunity?.country}</p></div>
                    <span className="px-2.5 py-1 rounded-full text-xs bg-purple-100 text-purple-700">{app.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManageCandidates