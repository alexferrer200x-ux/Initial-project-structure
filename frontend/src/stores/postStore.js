import { create } from 'zustand'
import api from '../services/api'
import { toast } from 'react-hot-toast'

export const usePostStore = create((set) => ({
  posts: [],
  currentPost: null,
  loading: false,
  error: null,

  fetchPosts: async () => {
    set({ loading: true, error: null })
    try {
      const { data } = await api.get('/projects')
      console.log('Fetched posts:', data)
      set({ posts: data, loading: false })
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch posts'
      set({ error: errorMsg, loading: false })
      toast.error(errorMsg)
    }
  },

  uploadImage: async (imageFile) => {
    try {
      const formData = new FormData()
      formData.append('image', imageFile)
      
      const token = localStorage.getItem('token')
      console.log('Uploading image...')
      
      const { data } = await api.post('/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      })
      
      console.log('Image uploaded:', data.imageUrl)
      return data.imageUrl
    } catch (error) {
      console.error('Upload error:', error.response?.data || error.message)
      const errorMsg = error.response?.data?.message || 'Failed to upload image'
      toast.error(errorMsg)
      throw error
    }
  },

  fetchUserPosts: async (userId) => {
    set({ loading: true, error: null })
    try {
      console.log('Fetching posts for user:', userId)
      const { data } = await api.get(`/projects/user/${userId}`)
      console.log('Fetched user posts:', data)
      set({ posts: data, loading: false })
    } catch (error) {
      console.error('Error fetching user posts:', error)
      const errorMsg = error.response?.data?.message || 'Failed to fetch user posts'
      set({ error: errorMsg, loading: false })
      toast.error(errorMsg)
    }
  },

  createPost: async (postData) => {
    try {
      console.log('Creating post with data:', postData)
      const token = localStorage.getItem('token')
      console.log('Token available:', !!token)
      
      const { data } = await api.post('/projects', postData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      set((state) => ({ posts: [data, ...state.posts] }))
      toast.success('Post created successfully!')
      return data
    } catch (error) {
      console.error('Create post error:', error.response?.data || error.message)
      const errorMsg = error.response?.data?.message || 'Failed to create post'
      toast.error(errorMsg)
      throw error
    }
  },

  updatePost: async (id, postData) => {
    try {
      const { data } = await api.put(`/projects/${id}`, postData)
      set((state) => ({
        posts: state.posts.map(p => p._id === id ? data : p),
        currentPost: data
      }))
      toast.success('Post updated successfully!')
      return data
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to update post'
      toast.error(errorMsg)
      throw error
    }
  },

  deletePost: async (id) => {
    try {
      await api.delete(`/projects/${id}`)
      set((state) => ({
        posts: state.posts.filter(p => p._id !== id),
        currentPost: null
      }))
      toast.success('Post deleted successfully!')
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to delete post'
      toast.error(errorMsg)
      throw error
    }
  },

  fetchPost: async (id) => {
    set({ loading: true, error: null })
    try {
      const { data } = await api.get(`/projects/${id}`)
      set({ currentPost: data, loading: false })
      return data
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch post'
      set({ error: errorMsg, loading: false })
      toast.error(errorMsg)
      throw error
    }
  },

  addComment: async (postId, content) => {
    try {
      const { data } = await api.post(`/projects/${postId}/comments`, { content })
      return data
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to add comment'
      toast.error(errorMsg)
      throw error
    }
  },

  addReply: async (postId, commentId, content) => {
    try {
      const { data } = await api.post(`/projects/${postId}/comments/${commentId}/replies`, { content })
      return data
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to add reply'
      toast.error(errorMsg)
      throw error
    }
  },

  deleteComment: async (postId, commentId) => {
    try {
      await api.delete(`/projects/${postId}/comments/${commentId}`)
      toast.success('Comment deleted successfully!')
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to delete comment'
      toast.error(errorMsg)
      throw error
    }
  },

  likePost: async (postId) => {
    try {
      const { data } = await api.post(`/projects/${postId}/like`)
      set((state) => ({
        currentPost: state.currentPost ? { ...state.currentPost, likes: data.likes } : null
      }))
      return data
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to like post'
      toast.error(errorMsg)
      throw error
    }
  },

  likeComment: async (postId, commentId) => {
    try {
      const { data } = await api.post(`/projects/${postId}/comments/${commentId}/like`)
      return data
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to like comment'
      toast.error(errorMsg)
      throw error
    }
  }
}))