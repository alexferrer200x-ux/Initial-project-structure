// src/pages/PostPage.jsx
import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { usePostStore } from '../stores/postStore'
import useAuthStore from '../stores/authStore'
import CommentForm from '../components/CommentForm'
import CommentItem from '../components/CommentItem'
import { ArrowLeft, Heart, MessageCircle, Share2, Edit, Trash2, X, Maximize2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../services/api'
import SEO from '../components/SEO'

export default function PostPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { currentPost, fetchPost, addComment, likePost, deletePost } = usePostStore()
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchComments = useCallback(async () => {
    try {
      const { data } = await api.get(`/projects/${id}/comments`)
      setComments(data)
    } catch (error) {
      console.error('Failed to fetch comments:', error)
    }
  }, [id])

  const loadPost = useCallback(async () => {
    try {
      await fetchPost(id)
      await fetchComments()
    } catch (error) {
      console.error('Failed to load post:', error)
    } finally {
      setLoading(false)
    }
  }, [id, fetchPost, fetchComments])

  useEffect(() => {
    loadPost()
  }, [loadPost])

  const handleAddComment = async (content) => {
    if (!user) {
      toast.error('Please login to comment')
      navigate('/login')
      return
    }
    try {
      await addComment(id, content)
      toast.success('Comment added!')
      await fetchComments()
    } catch {
      toast.error('Failed to add comment')
    }
  }

  const handleLike = async () => {
    try {
      await likePost(id)
      await fetchPost(id)
    } catch {
      toast.error('Failed to like post')
    }
  }

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this post?')) {
      try {
        await deletePost(id)
        toast.success('Post deleted!')
        navigate('/home')
      } catch {
        toast.error('Failed to delete post')
      }
    }
  }

  const handleEdit = () => {
    navigate(`/edit/${id}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!currentPost) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-600 dark:text-gray-400">Post not found</h2>
          <button onClick={() => navigate('/home')} className="mt-4 text-blue-500">Go Home</button>
        </div>
      </div>
    )
  }

  const canEdit = user && (user._id === currentPost.user?._id || user.isAdmin)

  return (
    <>
      <SEO 
        title={currentPost.title}
        description={currentPost.description?.substring(0, 160) || 'Read this post on Curious Minds'}
        image={currentPost.imageUrl}
        url={`/post/${currentPost._id}`}
        type="article"
      />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button 
          onClick={() => navigate('/home')}
          className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Feed</span>
        </button>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden transition-colors">
          <div className="p-8 pb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {currentPost.user?.name?.[0] || 'U'}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{currentPost.user?.name || 'Unknown'}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(currentPost.createdAt).toLocaleDateString()} at {new Date(currentPost.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>
              
              {canEdit && (
                <div className="flex space-x-2">
                  <button onClick={handleEdit} className="p-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">
                    <Edit size={18} />
                  </button>
                  <button onClick={handleDelete} className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">{currentPost.title}</h1>
            
            <div className="flex space-x-6 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button 
                onClick={handleLike}
                className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              >
                <Heart size={20} />
                <span>{currentPost.likes?.length || 0} likes</span>
              </button>
              <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">
                <MessageCircle size={20} />
                <span>{comments.length} comments</span>
              </button>
              <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-green-500 dark:hover:text-green-400 transition-colors">
                <Share2 size={20} />
                <span>Share</span>
              </button>
            </div>
          </div>
          
          {/* Image Display with click to enlarge */}
          <div className="px-8 pb-8">
            {currentPost.imageUrl && (
              <div className="relative group">
                <img 
                  src={currentPost.imageUrl} 
                  alt={currentPost.title} 
                  className="rounded-xl mb-6 w-full object-contain max-h-96 bg-gray-100 dark:bg-gray-700 cursor-pointer"
                  onClick={() => setIsModalOpen(true)}
                />
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 size={18} />
                </button>
              </div>
            )}
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
              {currentPost.description}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mt-8 transition-colors">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Comments ({comments.length})
          </h2>
          
          <CommentForm onSubmit={handleAddComment} />
          
          <div className="mt-8 space-y-6">
            {comments.map((comment) => (
              <CommentItem 
                key={comment._id} 
                comment={comment} 
                postId={id}
                onCommentDeleted={fetchComments}
              />
            ))}
            
            {comments.length === 0 && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <MessageCircle size={48} className="mx-auto mb-3 opacity-50" />
                <p>No comments yet. Be the first to share your thoughts!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Modal - Full screen image viewer */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setIsModalOpen(false)}
        >
          <button
            onClick={() => setIsModalOpen(false)}
            className="absolute top-4 right-4 p-2 text-white hover:text-gray-300 transition-colors z-10"
          >
            <X size={32} />
          </button>
          <img 
            src={currentPost.imageUrl} 
            alt={currentPost.title} 
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}