// src/components/CommentItem.jsx
import { useState } from 'react'
import useAuthStore from '../stores/authStore'
import { usePostStore } from '../stores/postStore'
import CommentForm from './CommentForm'
import { Heart, Reply, Trash2 } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function CommentItem({ comment, postId, depth = 0, onCommentDeleted }) {
  const { user } = useAuthStore()
  const { addReply, deleteComment, likeComment } = usePostStore()
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [isLiked, setIsLiked] = useState(false)

  const handleReply = async (content) => {
    if (!user) {
      toast.error('Please login to reply')
      return
    }
    try {
      await addReply(postId, comment._id, content)
      setShowReplyForm(false)
      toast.success('Reply added!')
      if (onCommentDeleted) onCommentDeleted()
    } catch {
      toast.error('Failed to add reply')
    }
  }

  const handleDelete = async () => {
    if (!user) {
      toast.error('Please login to delete')
      return
    }
    if (confirm('Delete this comment?')) {
      try {
        await deleteComment(postId, comment._id)
        toast.success('Comment deleted')
        if (onCommentDeleted) onCommentDeleted()
      } catch {
        toast.error('Failed to delete comment')
      }
    }
  }

  const handleLike = async () => {
    if (!user) {
      toast.error('Please login to like')
      return
    }
    try {
      await likeComment(postId, comment._id)
      setIsLiked(!isLiked)
    } catch {
      toast.error('Failed to like comment')
    }
  }

  return (
    <div className={`${depth > 0 ? 'ml-8 pl-4 border-l-2 border-gray-200 dark:border-gray-700' : ''}`}>
      <div className="flex space-x-3">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
          {comment.author?.name?.[0] || 'U'}
        </div>
        
        <div className="flex-1">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-4 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className="font-semibold text-gray-900 dark:text-white">{comment.author?.name || 'Unknown'}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              {user && (user.isAdmin || user._id === comment.author?._id) && (
                <button onClick={handleDelete} className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            
            <p className="text-gray-700 dark:text-gray-300">{comment.content}</p>
            
            <div className="flex items-center space-x-4 mt-3">
              <button 
                onClick={handleLike}
                className={`flex items-center space-x-1 text-sm ${isLiked ? 'text-red-500' : 'text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400'} transition-colors`}
              >
                <Heart size={14} />
                <span>{comment.likes?.length || 0}</span>
              </button>
              
              <button 
                onClick={() => setShowReplyForm(!showReplyForm)}
                className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
              >
                <Reply size={14} />
                <span>Reply</span>
              </button>
            </div>
          </div>
          
          {showReplyForm && (
            <div className="mt-3">
              <CommentForm 
                onSubmit={handleReply} 
                isReply={true}
                onCancel={() => setShowReplyForm(false)}
              />
            </div>
          )}
          
          {comment.replies?.map((reply) => (
            <CommentItem 
              key={reply._id} 
              comment={reply} 
              postId={postId} 
              depth={depth + 1}
              onCommentDeleted={onCommentDeleted}
            />
          ))}
        </div>
      </div>
    </div>
  )
}