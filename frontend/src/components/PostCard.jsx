// src/components/PostCard.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MessageCircle, Calendar, Maximize2, X } from 'lucide-react'
import Avatar from './Avatar'

// Helper function to fix image URLs for production
const getImageUrl = (url) => {
  if (!url) return null;
  
  // If it's a relative path starting with /uploads/, add the backend URL
  if (url.startsWith('/uploads/')) {
    return `https://curiousminds.onrender.com${url}`;
  }
  
  // Remove localhost:3000 if present and replace with production URL
  if (url.includes('localhost:3000')) {
    return url.replace('http://localhost:3000', 'https://curiousminds.onrender.com');
  }
  
  return url;
}

export default function PostCard({ post, layout = 'vertical' }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // Get the fixed image URL
  const imageUrl = getImageUrl(post.imageUrl);

  if (layout === 'vertical') {
    return (
      <>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all">
          <Link to={`/post/${post._id}`}>
            <div className="p-6">
              {/* Author Info with Avatar */}
              <div className="flex items-center gap-3 mb-4">
                <Avatar user={post.user} size="md" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{post.user?.name || 'Unknown'}</p>
                  <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                    <Calendar size={12} />
                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              
              {/* Post Title */}
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                {post.title}
              </h3>
              
              {/* Post Image with click to enlarge */}
              {imageUrl && (
                <div className="relative group mb-4">
                  <img 
                    src={imageUrl} 
                    alt={post.title} 
                    className="w-full rounded-lg object-contain max-h-64 bg-gray-100 dark:bg-gray-700 cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault()
                      setIsModalOpen(true)
                    }}
                  />
                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      setIsModalOpen(true)
                    }}
                    className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Maximize2 size={16} />
                  </button>
                </div>
              )}
              
              {/* Post Content Preview */}
              <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                {post.description}
              </p>
              
              {/* Post Stats */}
              <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-center space-x-6">
                  <span className="flex items-center space-x-2">
                    <Heart size={18} className="text-red-400" />
                    <span>{post.likes?.length || 0} likes</span>
                  </span>
                  <span className="flex items-center space-x-2">
                    <MessageCircle size={18} className="text-blue-400" />
                    <span>{post.comments?.length || 0} comments</span>
                  </span>
                </div>
                <span className="text-blue-500 hover:text-blue-600 font-medium">
                  Read more →
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Image Modal */}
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
              src={imageUrl} 
              alt={post.title} 
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </>
    )
  }

  // Original horizontal/grid layout (for profile page)
  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1">
        <Link to={`/post/${post._id}`}>
          <div className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Avatar user={post.user} size="sm" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white text-sm">{post.user?.name || 'Unknown'}</p>
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <Calendar size={12} />
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            
            {/* Post Image for grid layout */}
            {imageUrl && (
              <div className="relative group mb-3">
                <img 
                  src={imageUrl} 
                  alt={post.title} 
                  className="w-full h-40 rounded-lg object-cover bg-gray-100 dark:bg-gray-700 cursor-pointer"
                  onClick={(e) => {
                    e.preventDefault()
                    setIsModalOpen(true)
                  }}
                />
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    setIsModalOpen(true)
                  }}
                  className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 size={14} />
                </button>
              </div>
            )}
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2">
              {post.title}
            </h3>
            
            <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
              {post.description}
            </p>
            
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-4">
                <span className="flex items-center space-x-1">
                  <Heart size={16} />
                  <span>{post.likes?.length || 0}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <MessageCircle size={16} />
                  <span>{post.comments?.length || 0}</span>
                </span>
              </div>
              <span className="text-xs text-blue-500 hover:text-blue-600">
                Read more →
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Image Modal */}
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
            src={imageUrl} 
            alt={post.title} 
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}