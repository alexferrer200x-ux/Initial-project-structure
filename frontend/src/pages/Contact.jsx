// src/pages/Contact.jsx
import { useState } from 'react'
import useAuthStore from '../stores/authStore'
import { Mail, Phone, MapPin, Send, AlertCircle, CheckCircle } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../services/api'

export default function Contact() {
  const { user } = useAuthStore()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('Please enter your name')
      return
    }
    
    if (!formData.email.trim()) {
      toast.error('Please enter your email')
      return
    }
    
    if (!formData.subject.trim()) {
      toast.error('Please enter a subject')
      return
    }
    
    if (!formData.message.trim()) {
      toast.error('Please enter your message')
      return
    }

    setSending(true)
    try {
      await api.post('/messages', {
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message
      })
      setSent(true)
      toast.success('Message sent successfully!')
      setFormData({ name: '', email: '', subject: '', message: '' })
      setTimeout(() => setSent(false), 3000)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send message')
    } finally {
      setSending(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 max-w-md transition-colors">
          <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Please Login to Contact Us</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">You need to be logged in to send messages to our support team.</p>
          <a href="/login" className="inline-block px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors">
            Go to Login
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Contact Info */}
        <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-4">Get in Touch</h1>
          <p className="mb-8 opacity-90">Have questions, feedback, or need help? Our admin team is here to assist you. We typically respond within 24 hours.</p>
          
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <Mail size={24} />
              <div>
                <p className="font-medium">Email</p>
                <p className="text-sm opacity-90">curiousminds00001@gmail.com</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Phone size={24} />
              <div>
                <p className="font-medium">Phone</p>
                <p className="text-sm opacity-90">+64 (951) 359-2371</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <MapPin size={24} />
              <div>
                <p className="font-medium">Office</p>
                <p className="text-sm opacity-90">Mangaldan Pangasinan</p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/20">
            <p className="text-sm opacity-75">
              💡 For urgent issues, include "URGENT" in your subject line.<br />
              🔒 All messages are private and only visible to admins.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 transition-colors">
          {sent ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Message Sent!</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">Thank you for reaching out. Our team will respond shortly.</p>
              <button
                onClick={() => setSent(false)}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Send us a message</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">We'd love to hear from you. Fill out the form below.</p>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g., Report a bug, Feature request, General inquiry"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows="6"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Please describe your issue or question in detail..."
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none dark:bg-gray-700 dark:text-white transition-colors"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-xl hover:shadow-lg disabled:opacity-50 transition-all"
                >
                  {sending ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <div className="flex items-start space-x-2">
                  <AlertCircle size={18} className="text-blue-500 mt-0.5" />
                  <p className="text-sm text-blue-800 dark:text-blue-300">
                    <strong>Tip:</strong> Be specific about your issue. Include screenshots or error messages if applicable. 
                    This helps our admins resolve your issue faster.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}