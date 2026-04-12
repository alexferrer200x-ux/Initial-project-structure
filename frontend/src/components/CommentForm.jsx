import { useState } from 'react'
import { Send } from 'lucide-react'

export default function CommentForm({ onSubmit, isReply = false, onCancel }) {
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    
    setIsSubmitting(true)
    await onSubmit(content)
    setContent('')
    setIsSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-start space-x-3">
      <div className="flex-1">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={isReply ? "Write a reply..." : "Write a comment..."}
          rows={isReply ? 2 : 3}
          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting || !content.trim()}
        className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        <Send size={18} />
      </button>
      {isReply && onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl"
        >
          Cancel
        </button>
      )}
    </form>
  )
}
