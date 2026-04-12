// src/pages/Create.jsx
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePostStore } from '../stores/postStore'
import { toast } from 'react-hot-toast'
import { Upload, X } from 'lucide-react'
import useAuthStore from '../stores/authStore'

export default function Create() {
  const navigate = useNavigate()
  const { createPost, uploadImage } = usePostStore()
  const { user } = useAuthStore()
  const fileInputRef = useRef(null)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image: null
  })
  const [imagePreview, setImagePreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleImageClick = () => {
    console.log('Button clicked - opening file picker')
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    console.log('Image selected:', file?.name, file?.size)
    
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image must be less than 10MB')
        return
      }
      
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only JPG, PNG, GIF, and WEBP images are allowed')
        return
      }
      
      setFormData({ ...formData, image: file })
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setFormData({ ...formData, image: null })
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    console.log('SUBMIT BUTTON CLICKED')
    
    if (!user) {
      toast.error('Please login to create a post')
      navigate('/login')
      return
    }
    
    if (!formData.title.trim()) {
      toast.error('Please add a title')
      return
    }
    
    if (!formData.content.trim()) {
      toast.error('Please write some content')
      return
    }
    
    setSubmitting(true)
    let imageUrl = ''
    
    try {
      if (formData.image) {
        console.log('Starting image upload...')
        setUploading(true)
        toast.loading('Uploading image...', { id: 'upload' })
        imageUrl = await uploadImage(formData.image)
        console.log('Image upload complete. URL:', imageUrl)
        toast.success('Image uploaded!', { id: 'upload' })
        setUploading(false)
      }
      
      const postData = {
        title: formData.title,
        description: formData.content,
        url: '',
        github: '',
        imageUrl: imageUrl
      }
      
      console.log('Creating post with data:', postData)
      
      const result = await createPost(postData)
      console.log('Post created successfully:', result)
      
      toast.success('Post created successfully!')
      navigate('/home')
    } catch (error) {
      console.error('Error in handleSubmit:', error)
      const errorMsg = error.response?.data?.message || error.message || 'Failed to create post'
      toast.error(errorMsg)
      setSubmitting(false)
      setUploading(false)
    }
  }

  const isDisabled = submitting || uploading

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden transition-colors">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-6">
          <h1 className="text-3xl font-bold text-white">Create New Post</h1>
          <p className="text-white/80 mt-1">Share your thoughts with the community</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6" noValidate>
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="What's on your mind?"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-lg transition-colors"
              required
            />
          </div>
          
          {/* Image Upload - Simple button version */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Add Image (optional)
            </label>
            
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
            
            {/* Button to trigger file picker */}
            <button
              type="button"
              onClick={handleImageClick}
              className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-blue-500 hover:border-blue-500 hover:text-blue-600 transition-colors flex items-center justify-center gap-2"
            >
              <Upload size={18} />
              <span>Click to upload an image</span>
            </button>
            
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">
              PNG, JPG, GIF, WEBP up to 10MB
            </p>
            
            {imagePreview && (
              <div className="mt-4 relative inline-block">
                <img src={imagePreview} alt="Preview" className="h-32 rounded-lg object-cover" />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
          
          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Content <span className="text-red-500">*</span>
            </label>
            <textarea
              rows="10"
              placeholder="Write your post here... Share your experiences, ideas, or questions"
              value={formData.content}
              onChange={(e) => setFormData({...formData, content: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none dark:bg-gray-700 dark:text-white transition-colors"
              required
            />
          </div>
          
          {/* Buttons */}
          <div className="flex space-x-4 pt-4">
            <button
              type="submit"
              disabled={isDisabled}
              className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 transition-all"
            >
              {uploading ? 'Uploading Image...' : submitting ? 'Publishing...' : 'Publish Post'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}