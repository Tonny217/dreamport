import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { adminAPI, adminUploadAPI } from '../services/api.js'
import { LayoutDashboard, Users, Briefcase, FileText, Bell, UserCog, Image, Settings, MessageSquare, Globe, Menu, X, Moon, Sun, LogOut } from 'lucide-react'
import DashboardOverview from './admin/DashboardOverview'
import ManageOpportunities from './admin/ManageOpportunities'
import ManageCandidates from './admin/ManageCandidates'
import ManageApplications from './admin/ManageApplications'
import Notifications from './admin/Notifications'
import UserManagement from './admin/UserManagement'
import SiteMedia from './admin/SiteMedia'
import SiteSettings from './admin/SiteSettings'
import Feedback from './admin/Feedback'

function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [stats, setStats] = useState(null)
  const [applications, setApplications] = useState([])  // ✅ Initialize as empty array
  const [users, setUsers] = useState([])                  // ✅ Initialize as empty array
  const [opportunities, setOpportunities] = useState([])  // ✅ Initialize as empty array
  const [documents, setDocuments] = useState([])          // ✅ Initialize as empty array
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchAllData() }, [])
  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }, [darkMode])

const fetchAllData = async () => {
  try {
    setLoading(true)
    
    // Fetch opportunities separately for debugging
    const oppsResponse = await fetch('http://localhost:5000/api/opportunities');
    const oppsData = await oppsResponse.json();
    console.log('Opps raw response:', oppsData);
    console.log('Opps data array:', oppsData.data);
    
    const [statsRes, appsRes, usersRes, docsRes] = await Promise.all([
      adminAPI.getStats().catch(() => ({ stats: { totalUsers: 0, totalOpportunities: 0, totalApplications: 0 } })),
      adminAPI.getApplications({ limit: 50 }).catch(() => ({ data: [] })),
      adminAPI.getUsers({ limit: 50 }).catch(() => ({ data: [] })),
      adminUploadAPI.getAllDocuments({ limit: 50 }).catch(() => ({ data: [] })),
    ]);
    
    setStats(statsRes.stats || { totalUsers: users.length, totalOpportunities: (oppsData.data || []).length, totalApplications: (appsRes.data || []).length });
    setApplications(appsRes.data || []);
    setUsers(usersRes.data || []);
    setOpportunities(oppsData.data || []);
    setDocuments(docsRes.data || []);
    
    console.log('Final opportunities state:', oppsData.data);
    
  } catch (err) { console.error(err) }
  finally { setLoading(false) }
}
  const handleLogout = () => { logout(); navigate('/') }

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
    { id: 'candidates', label: 'Candidates', icon: Users },
    { id: 'applications', label: 'Applications', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'users', label: 'User Management', icon: UserCog },
    { id: 'media', label: 'Site Media', icon: Image },
    { id: 'settings', label: 'Site Settings', icon: Settings },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  ]

  const sharedProps = { 
    applications, setApplications, 
    users, setUsers, 
    opportunities, setOpportunities, 
    documents, setDocuments, 
    stats, fetchAllData 
  }

  const renderContent = () => {
    if (loading) return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
    switch(activePage) {
      case 'dashboard': return <DashboardOverview {...sharedProps} />
      case 'opportunities': return <ManageOpportunities {...sharedProps} />
      case 'candidates': return <ManageCandidates {...sharedProps} />
      case 'applications': return <ManageApplications {...sharedProps} />
      case 'notifications': return <Notifications />
      case 'users': return <UserManagement users={users} fetchAllData={fetchAllData} />
      case 'media': return <SiteMedia />
      case 'settings': return <SiteSettings />
      case 'feedback': return <Feedback />
      default: return <DashboardOverview {...sharedProps} />
    }
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside className={`${sidebarCollapsed ? 'w-20' : 'w-64'} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 flex flex-col`}>
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            {!sidebarCollapsed && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-gray-900 dark:text-white">DreamPort</span>
              </div>
            )}
            <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400">
              {sidebarCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
            </button>
          </div>
          
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {sidebarItems.map(item => (
              <button key={item.id} onClick={() => setActivePage(item.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activePage === item.id ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!sidebarCollapsed && <span className="flex-1 text-left">{item.label}</span>}
              </button>
            ))}
          </nav>
          
          <div className="p-3 border-t border-gray-200 dark:border-gray-700 space-y-1">
            <button onClick={() => setDarkMode(!darkMode)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              {!sidebarCollapsed && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
            </button>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
              <LogOut className="w-5 h-5" />
              {!sidebarCollapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard