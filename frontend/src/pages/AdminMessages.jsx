// src/pages/AdminMessages.jsx
import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { toast } from 'react-hot-toast'
import useAuthStore from '../stores/authStore'

export default function AdminMessages() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const { token } = useAuthStore()

  const fetchMessages = useCallback(async () => {
    try {
      console.log('Fetching messages with token:', token ? 'Yes' : 'No')
      const response = await api.get('/admin/messages', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      console.log('Messages response:', response.data)
      setMessages(response.data)
    } catch (error) {
      console.error('Error details:', error.response?.data || error.message)
      toast.error(error.response?.data?.message || 'Failed to load messages')
    } finally {
      setLoading(false)
    }
  }, [token]) // Added token as dependency

  useEffect(() => {
    if (token) {
      fetchMessages()
    }
  }, [token, fetchMessages]) // Added fetchMessages to dependency array

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Messages</h1>
      
      {messages.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 text-center text-gray-500 dark:text-gray-400 transition-colors">
          No messages yet
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg._id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{msg.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{msg.email}</p>
                </div>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {new Date(msg.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">{msg.subject}</p>
              <p className="text-gray-600 dark:text-gray-400">{msg.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}