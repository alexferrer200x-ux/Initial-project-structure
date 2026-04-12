// src/pages/AdminDashboard.jsx
import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../stores/authStore'
import { toast } from 'react-hot-toast'
import api from '../services/api'
import { 
  Users, FileText, MessageSquare, Trash2, Eye, Ban, 
  Shield, AlertCircle, CheckCircle, 
  Search, UserX 
} from 'lucide-react'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { user, token } = useAuthStore()
  const [activeTab, setActiveTab] = useState('posts')
  const [posts, setPosts] = useState([])
  const [users, setUsers] = useState([])
  const [comments, setComments] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [actionType, setActionType] = useState('')
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalUsers: 0,
    totalComments: 0,
    totalMessages: 0,
    bannedUsers: 0
  })

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    try {
      if (activeTab === 'posts') {
        const { data } = await api.get('/admin/posts', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setPosts(data)
      } else if (activeTab === 'users') {
        const { data } = await api.get('/admin/users', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setUsers(data)
      } else if (activeTab === 'comments') {
        const { data } = await api.get('/admin/comments', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setComments(data)
      } else if (activeTab === 'messages') {
        const { data } = await api.get('/admin/messages', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setMessages(data)
      }
      
      const { data: statsData } = await api.get('/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setStats(statsData)
      
    } catch (error) {
      console.error('Fetch error:', error)
      toast.error(error.response?.data?.message || 'Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }, [activeTab, token])

  useEffect(() => {
    if (token && user?.isAdmin) {
      fetchDashboardData()
    }
  }, [token, user?.isAdmin, fetchDashboardData])

  const deletePost = async (postId) => {
    try {
      await api.delete(`/admin/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Post deleted successfully')
      const updatedPosts = posts.filter(p => p._id !== postId)
      setPosts(updatedPosts)
      setStats({ ...stats, totalPosts: updatedPosts.length })
    } catch {
      toast.error('Failed to delete post')
    }
  }

  const deleteUser = async (userId) => {
    if (userId === user._id) {
      toast.error('You cannot delete your own account')
      return
    }
    try {
      await api.delete(`/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('User deleted successfully')
      const updatedUsers = users.filter(u => u._id !== userId)
      setUsers(updatedUsers)
      setStats({ ...stats, totalUsers: updatedUsers.length })
    } catch {
      toast.error('Failed to delete user')
    }
  }

  const banUser = async (userId) => {
    if (userId === user._id) {
      toast.error('You cannot ban yourself')
      return
    }
    try {
      await api.put(`/admin/users/${userId}/ban`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('User banned successfully')
      setUsers(users.map(u => 
        u._id === userId ? { ...u, isBanned: true } : u
      ))
    } catch {
      toast.error('Failed to ban user')
    }
  }

  const unbanUser = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/unban`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('User unbanned successfully')
      setUsers(users.map(u => 
        u._id === userId ? { ...u, isBanned: false } : u
      ))
    } catch {
      toast.error('Failed to unban user')
    }
  }

  const makeAdmin = async (userId) => {
    if (userId === user._id) return
    try {
      await api.put(`/admin/users/${userId}/make-admin`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('User promoted to admin')
      setUsers(users.map(u => 
        u._id === userId ? { ...u, role: 'admin', isAdmin: true } : u
      ))
    } catch {
      toast.error('Failed to promote user')
    }
  }

  const removeAdmin = async (userId) => {
    if (userId === user._id) {
      toast.error('You cannot remove your own admin privileges')
      return
    }
    try {
      await api.put(`/admin/users/${userId}/remove-admin`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Admin privileges removed')
      setUsers(users.map(u => 
        u._id === userId ? { ...u, role: 'user', isAdmin: false } : u
      ))
    } catch {
      toast.error('Failed to remove admin')
    }
  }

  const deleteComment = async (commentId) => {
    try {
      await api.delete(`/admin/comments/${commentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Comment deleted successfully')
      const updatedComments = comments.filter(c => c._id !== commentId)
      setComments(updatedComments)
      setStats({ ...stats, totalComments: updatedComments.length })
    } catch {
      toast.error('Failed to delete comment')
    }
  }

  const deleteMessage = async (messageId) => {
    try {
      await api.delete(`/admin/messages/${messageId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Message deleted successfully')
      const updatedMessages = messages.filter(m => m._id !== messageId)
      setMessages(updatedMessages)
      setStats({ ...stats, totalMessages: updatedMessages.length })
    } catch {
      toast.error('Failed to delete message')
    }
  }

  const markMessageAsRead = async (messageId) => {
    try {
      await api.put(`/admin/messages/${messageId}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setMessages(messages.map(m => 
        m._id === messageId ? { ...m, isRead: true } : m
      ))
      toast.success('Message marked as read')
    } catch {
      toast.error('Failed to update message')
    }
  }

  const filteredPosts = posts.filter(p => 
    p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.user?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredComments = comments.filter(c => 
    c.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.author?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredMessages = messages.filter(m => 
    m.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleConfirmAction = async () => {
    if (actionType === 'deletePost' && selectedItem) {
      await deletePost(selectedItem._id)
    } else if (actionType === 'deleteUser' && selectedItem) {
      await deleteUser(selectedItem._id)
    } else if (actionType === 'banUser' && selectedItem) {
      await banUser(selectedItem._id)
    } else if (actionType === 'deleteComment' && selectedItem) {
      await deleteComment(selectedItem._id)
    } else if (actionType === 'deleteMessage' && selectedItem) {
      await deleteMessage(selectedItem._id)
    }
    setShowConfirmModal(false)
    setSelectedItem(null)
  }

  if (!user?.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="bg-red-100 dark:bg-red-900/20 rounded-full p-4 inline-block mb-4">
            <Shield className="w-12 h-12 text-red-600 dark:text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-2">Access Denied</h2>
          <p className="text-gray-600 dark:text-gray-400">Admin privileges required to access this page</p>
          <button 
            onClick={() => navigate('/')}
            className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Return to Home
          </button>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'posts', label: 'Posts', icon: FileText, count: stats.totalPosts },
    { id: 'users', label: 'Users', icon: Users, count: stats.totalUsers },
    { id: 'comments', label: 'Comments', icon: MessageSquare, count: stats.totalComments },
    { id: 'messages', label: 'Messages', icon: AlertCircle, count: stats.totalMessages }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-8 transition-colors">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Manage users, posts, comments, and messages</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="bg-green-100 dark:bg-green-900/30 px-4 py-2 rounded-lg">
                <span className="text-green-600 dark:text-green-400 font-semibold">Logged in as: {user?.name}</span>
              </div>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 dark:text-blue-400 text-sm">Total Posts</p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">{stats.totalPosts}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500 dark:text-blue-400" />
              </div>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-600 dark:text-green-400 text-sm">Total Users</p>
                  <p className="text-2xl font-bold text-green-900 dark:text-green-300">{stats.totalUsers}</p>
                </div>
                <Users className="w-8 h-8 text-green-500 dark:text-green-400" />
              </div>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 dark:text-purple-400 text-sm">Total Comments</p>
                  <p className="text-2xl font-bold text-purple-900 dark:text-purple-300">{stats.totalComments}</p>
                </div>
                <MessageSquare className="w-8 h-8 text-purple-500 dark:text-purple-400" />
              </div>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-600 dark:text-orange-400 text-sm">Banned Users</p>
                  <p className="text-2xl font-bold text-orange-900 dark:text-orange-300">{stats.bannedUsers}</p>
                </div>
                <Ban className="w-8 h-8 text-orange-500 dark:text-orange-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg mb-6 transition-colors">
          <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id)
                    setSearchTerm('')
                  }}
                  className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.id 
                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={18} />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition-colors"
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <>
            {/* Posts Tab */}
            {activeTab === 'posts' && (
              <div className="space-y-4">
                {filteredPosts.map(post => (
                  <div key={post._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow hover:shadow-lg transition-all">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {post.user?.name?.[0] || 'U'}
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">{post.user?.name || 'Unknown'}</span>
                          <span className="text-gray-400 dark:text-gray-500">•</span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                        <h3 className="font-bold text-xl mb-2 text-gray-900 dark:text-white">{post.title}</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{post.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                          <span>💬 {post.comments?.length || 0} comments</span>
                          <span>❤️ {post.likes?.length || 0} likes</span>
                        </div>
                      </div>
                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={() => navigate(`/post/${post._id}`)}
                          className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="View Post"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedItem(post)
                            setActionType('deletePost')
                            setShowConfirmModal(true)
                          }}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete Post"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredPosts.length === 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center text-gray-500 dark:text-gray-400 transition-colors">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No posts found</p>
                  </div>
                )}
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="grid gap-4">
                {filteredUsers.map(userItem => (
                  <div key={userItem._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow hover:shadow-lg transition-all">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            {userItem.name?.[0] || 'U'}
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="font-bold text-lg text-gray-900 dark:text-white">{userItem.name}</h3>
                              {userItem.role === 'admin' && (
                                <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-xs rounded-full flex items-center">
                                  <Shield size={12} className="mr-1" />
                                  Admin
                                </span>
                              )}
                              {userItem.isBanned && (
                                <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs rounded-full flex items-center">
                                  <Ban size={12} className="mr-1" />
                                  Banned
                                </span>
                              )}
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">{userItem.email}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">Joined:</span>
                            <span className="ml-2 text-gray-700 dark:text-gray-300">{new Date(userItem.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">Posts:</span>
                            <span className="ml-2 text-gray-700 dark:text-gray-300">{userItem.postsCount || 0}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 dark:text-gray-400">Comments:</span>
                            <span className="ml-2 text-gray-700 dark:text-gray-300">{userItem.commentsCount || 0}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2 ml-4">
                        {userItem.role !== 'admin' && (
                          <>
                            {!userItem.isBanned ? (
                              <button
                                onClick={() => {
                                  setSelectedItem(userItem)
                                  setActionType('banUser')
                                  setShowConfirmModal(true)
                                }}
                                className="p-2 text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-lg transition-colors"
                                title="Ban User"
                              >
                                <Ban size={18} />
                              </button>
                            ) : (
                              <button
                                onClick={() => unbanUser(userItem._id)}
                                className="p-2 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                                title="Unban User"
                              >
                                <CheckCircle size={18} />
                              </button>
                            )}
                            <button
                              onClick={() => makeAdmin(userItem._id)}
                              className="p-2 text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors"
                              title="Make Admin"
                            >
                              <Shield size={18} />
                            </button>
                          </>
                        )}
                        {userItem.role === 'admin' && userItem._id !== user._id && (
                          <button
                            onClick={() => removeAdmin(userItem._id)}
                            className="p-2 text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors"
                            title="Remove Admin"
                          >
                            <UserX size={18} />
                          </button>
                        )}
                        {userItem._id !== user._id && (
                          <button
                            onClick={() => {
                              setSelectedItem(userItem)
                              setActionType('deleteUser')
                              setShowConfirmModal(true)
                            }}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Delete User"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {filteredUsers.length === 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center text-gray-500 dark:text-gray-400 transition-colors">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No users found</p>
                  </div>
                )}
              </div>
            )}

            {/* Comments Tab */}
            {activeTab === 'comments' && (
              <div className="space-y-4">
                {filteredComments.map(comment => (
                  <div key={comment._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow hover:shadow-lg transition-all">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {comment.author?.name?.[0] || 'U'}
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">{comment.author?.name || 'Unknown'}</span>
                          <span className="text-gray-400 dark:text-gray-500">•</span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">on "{comment.post?.title || 'Unknown post'}"</span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 mb-2">{comment.content}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{new Date(comment.createdAt).toLocaleString()}</p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedItem(comment)
                          setActionType('deleteComment')
                          setShowConfirmModal(true)
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Delete Comment"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
                {filteredComments.length === 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center text-gray-500 dark:text-gray-400 transition-colors">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No comments found</p>
                  </div>
                )}
              </div>
            )}

            {/* Messages Tab */}
            {activeTab === 'messages' && (
              <div className="space-y-4">
                {filteredMessages.map(message => (
                  <div 
                    key={message._id} 
                    className={`bg-white dark:bg-gray-800 rounded-xl p-6 shadow hover:shadow-lg transition-all ${
                      !message.isRead ? 'border-l-4 border-blue-500' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">{message.subject}</h3>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="font-medium text-gray-700 dark:text-gray-300">{message.name}</span>
                              <span className="text-gray-400 dark:text-gray-500">•</span>
                              <span className="text-sm text-gray-500 dark:text-gray-400">{message.email}</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {!message.isRead && (
                              <button
                                onClick={() => markMessageAsRead(message._id)}
                                className="px-3 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50"
                              >
                                Mark as Read
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedItem(message)
                                setActionType('deleteMessage')
                                setShowConfirmModal(true)
                              }}
                              className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              title="Delete Message"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 mb-3 whitespace-pre-wrap">{message.message}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-400 dark:text-gray-500">
                          <span>📅 {new Date(message.createdAt).toLocaleString()}</span>
                          {message.isRead ? (
                            <span className="flex items-center text-green-500 dark:text-green-400">
                              <CheckCircle size={12} className="mr-1" />
                              Read
                            </span>
                          ) : (
                            <span className="flex items-center text-blue-500 dark:text-blue-400">
                              <AlertCircle size={12} className="mr-1" />
                              Unread
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredMessages.length === 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center text-gray-500 dark:text-gray-400 transition-colors">
                    <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No messages found</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4 transition-colors">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
                <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Confirm Action</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Are you sure you want to {actionType === 'deletePost' ? 'delete this post' :
                  actionType === 'deleteUser' ? 'delete this user' :
                  actionType === 'banUser' ? 'ban this user' :
                  actionType === 'deleteComment' ? 'delete this comment' :
                  'delete this message'}? This action cannot be undone.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmAction}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}