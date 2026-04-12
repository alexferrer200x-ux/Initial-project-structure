// src/pages/Profile.jsx
import { useEffect, useState, useCallback, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePostStore } from '../stores/postStore'
import useAuthStore from '../stores/authStore'
import PostCard from '../components/PostCard'
import Avatar from '../components/Avatar'
import { Edit, Trash2, Plus, Mail, Calendar, User as UserIcon, FileText, Camera } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../services/api'

export default function Profile() {
  const navigate = useNavigate()
  const { user, updateUser, token } = useAuthStore()
  const { posts, fetchUserPosts, deletePost, loading } = usePostStore()
  const [deletingId, setDeletingId] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef(null)

  // Helper function to format date safely
  const formatDate = (dateString) => {
    if (!dateString) return 'Recently'
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'Recently'
      return date.toLocaleDateString()
    } catch {
      return 'Recently'
    }
  }

  const loadUserPosts = useCallback(() => {
    if (user?.id) {
      fetchUserPosts(user.id)
    }
  }, [user?.id, fetchUserPosts])

  useEffect(() => {
    loadUserPosts()
  }, [loadUserPosts])

  const handleImageClick = () => {
    fileInputRef.current?.click()
  }

  const handleImageChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file size (5MB limit for profile pictures)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Profile image must be less than 5MB')
      return
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, PNG, GIF, and WEBP images are allowed')
      return
    }

    setUploadingImage(true)
    toast.loading('Uploading profile image...', { id: 'profile-upload' })

    try {
      // Upload image
      const formData = new FormData()
      formData.append('image', file)

      const { data } = await api.post('/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      })

      // Update user profile with new image URL
      await api.put('/users/profile-image', 
        { imageUrl: data.imageUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      // Update auth store with new user data
      updateUser({ profileImage: data.imageUrl })
      
      toast.success('Profile image updated!', { id: 'profile-upload' })
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Failed to upload profile image', { id: 'profile-upload' })
    } finally {
      setUploadingImage(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDelete = async (postId) => {
    if (confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      setDeletingId(postId)
      try {
        await deletePost(postId)
        toast.success('Post deleted successfully')
        if (user?.id) {
          fetchUserPosts(user.id)
        }
      } catch {
        toast.error('Failed to delete post')
      } finally {
        setDeletingId(null)
      }
    }
  }

  const handleEdit = (postId) => {
    navigate(`/edit/${postId}`)
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 transition-colors">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Please Login</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">You need to be logged in to view your profile</p>
          <Link to="/login" className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600">
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  const postCount = posts.length

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 mb-8 text-white">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          {/* Profile Image with Upload Button */}
          <div className="relative group">
            <Avatar user={user} size="2xl" className="border-4 border-white/30" />
            <button
              onClick={handleImageClick}
              disabled={uploadingImage}
              className="absolute bottom-0 right-0 p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all disabled:opacity-50"
              title="Change profile picture"
            >
              <Camera size={16} className="text-white" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-4xl font-bold mb-2">{user.name}</h1>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start text-white/90">
              <div className="flex items-center gap-2">
                <Mail size={18} />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={18} />
                <span>Joined {formatDate(user.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText size={18} />
                <span>{postCount} {postCount === 1 ? 'post' : 'posts'}</span>
              </div>
              {user.role === 'admin' && (
                <span className="px-3 py-1 bg-yellow-500 text-white text-sm rounded-full flex items-center gap-1">
                  <UserIcon size={14} />
                  Admin
                </span>
              )}
            </div>
          </div>
          <Link 
            to="/settings" 
            className="px-6 py-2 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-all"
          >
            Edit Profile
          </Link>
        </div>
      </div>

      {/* My Posts Section - Vertical Layout */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Posts</h2>
          <Link 
            to="/create" 
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all"
          >
            <Plus size={18} />
            <span>Write New Post</span>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center text-gray-500 dark:text-gray-400 transition-colors">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
            <p className="text-lg mb-4">You haven't written any posts yet.</p>
            <Link to="/create" className="text-blue-500 dark:text-blue-400 hover:underline">
              Write your first post
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <div key={post._id} className="relative">
                <PostCard post={post} layout="vertical" />
                <div className="absolute top-4 right-4 flex gap-2">
                  <button
                    onClick={() => handleEdit(post._id)}
                    className="p-2 bg-white dark:bg-gray-800 rounded-full shadow-md text-blue-500 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors"
                    title="Edit Post"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(post._id)}
                    disabled={deletingId === post._id}
                    className="p-2 bg-white dark:bg-gray-800 rounded-full shadow-md text-red-500 hover:bg-red-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                    title="Delete Post"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}