import React, { useState } from 'react'
import { Shield, User, UserCog, X } from 'lucide-react'

function UserManagement({ users = [], fetchAllData }) {
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [roleForm, setRoleForm] = useState({ role: '', permissions: [] })
  const [saving, setSaving] = useState(false)

  const permissionsList = [
    'Full access',
    'Manage Opportunities',
    'Manage Applications',
    'View Candidates',
    'Send Notifications',
    'Manage Site Media',
    'Manage Settings',
    'View Feedback'
  ]

  const openRoleManager = (user) => {
    setSelectedUser(user)
    setRoleForm({
      role: user.role || 'candidate',
      permissions: user.permissions || []
    })
    setShowRoleModal(true)
  }

  const handleSaveRole = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem('dreamport_token')
      const res = await fetch(`http://localhost:5000/api/users/${selectedUser._id}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role: roleForm.role, permissions: roleForm.permissions })
      })
      const data = await res.json()
      if (data.success) {
        setShowRoleModal(false)
        fetchAllData()
      } else {
        alert(data.message || 'Failed to update role')
      }
    } catch (err) {
      alert('Failed to save role')
    }
    setSaving(false)
  }

  const getRoleBadge = (role) => {
    switch(role) {
      case 'admin':
        return { bg: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300', icon: Shield, label: 'Admin' }
      case 'staff':
        return { bg: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300', icon: UserCog, label: 'Staff' }
      default:
        return { bg: 'bg-gray-50 text-gray-600 dark:bg-gray-700 dark:text-gray-300', icon: User, label: 'Candidate' }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage user roles and permissions</p>
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg">{users.length} users</span>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50">
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase">User</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase">Email</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase">Role</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase">Permissions</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {users.length === 0 ? (
                <tr><td colSpan={6} className="py-16 text-center text-gray-500">No users found</td></tr>
              ) : (
                users.map(u => {
                  const roleBadge = getRoleBadge(u.role)
                  const RoleIcon = roleBadge.icon
                  return (
                    <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                            u.role === 'admin' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' :
                            u.role === 'staff' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                            'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                          }`}>{(u.name || 'U')[0].toUpperCase()}</div>
                          <p className="font-medium text-gray-900 dark:text-white text-sm">{u.name || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-sm text-gray-600 dark:text-gray-400">{u.email || 'N/A'}</td>
                      <td className="py-4 px-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${roleBadge.bg}`}>
                          <RoleIcon className="w-3.5 h-3.5" />{roleBadge.label}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-sm text-gray-500">{u.role === 'admin' ? 'Full access' : u.role === 'staff' ? 'Limited access' : 'Basic access'}</td>
                      <td className="py-4 px-5 text-sm text-gray-500 whitespace-nowrap">{u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}</td>
                      <td className="py-4 px-5">
                        <button onClick={() => openRoleManager(u)} className="px-4 py-2 text-xs font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg">Manage Role</button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showRoleModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <div><h3 className="text-lg font-semibold">Manage Role</h3><p className="text-sm text-gray-500">{selectedUser.name}</p></div>
              <button onClick={() => setShowRoleModal(false)} className="p-2 hover:bg-gray-100 rounded-xl"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">Select Role</label>
                <select value={roleForm.role} onChange={(e) => setRoleForm({ ...roleForm, role: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-sm">
                  <option value="candidate">Candidate</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              {roleForm.role === 'staff' && (
                <div>
                  <label className="block text-sm font-medium mb-2">Permissions</label>
                  <div className="space-y-1 max-h-56 overflow-y-auto p-3 bg-gray-50 dark:bg-gray-750 rounded-xl border">
                    {permissionsList.filter(p => p !== 'Full access').map(perm => (
                      <label key={perm} className="flex items-center gap-3 cursor-pointer p-2.5 rounded-lg hover:bg-white">
                        <input type="checkbox" checked={roleForm.permissions.includes(perm)}
                          onChange={(e) => {
                            if (e.target.checked) setRoleForm({ ...roleForm, permissions: [...roleForm.permissions, perm] })
                            else setRoleForm({ ...roleForm, permissions: roleForm.permissions.filter(p => p !== perm) })
                          }} className="rounded" />
                        <span className="text-sm">{perm}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={handleSaveRole} disabled={saving}
                className="w-full px-4 py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 disabled:opacity-50">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserManagement