// src/pages/About.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import useAuthStore from '../stores/authStore'
import logo from '../assets/images/lightbulb.png'

export default function About() {
  const { user } = useAuthStore()
  const [showTopics, setShowTopics] = useState(false)

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-2xl dark:shadow-black/20 p-8 transition-colors">
        {/* Hero Section with Logo */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <img 
              src={logo} 
              alt="Curious Minds Logo" 
              className="w-32 h-32 rounded-2xl object-cover shadow-lg"
            />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Welcome to Curious Minds</h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
            A space for exploration, learning, and sharing ideas
          </p>
        </div>

        {/* Our Mission */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">Our Mission</h2>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            Curious Minds was born from a simple idea: learning is better when shared. 
            We believe that every person has unique insights, experiences, and perspectives 
            that can inspire others. Our mission is to create a community where curiosity 
            thrives and knowledge flows freely.
          </p>
        </div>

        {/* What We Offer */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">What We Offer</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 transition-colors">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">📖 For Readers</h3>
              <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                <li>• Discover diverse content from various perspectives</li>
                <li>• Engage in meaningful discussions through comments</li>
                <li>• Find inspiration and new ideas daily</li>
                <li>• Read on any device, anywhere</li>
              </ul>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 transition-colors">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-3">✍️ For Writers</h3>
              <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                <li>• Share your stories with an engaged audience</li>
                <li>• Build your portfolio and establish expertise</li>
                <li>• Connect with like-minded individuals</li>
                <li>• Easy publishing with rich formatting</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Topics We Cover - Collapsible */}
        <div className="text-center mb-8">
          <button
            onClick={() => setShowTopics(!showTopics)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border-2 border-blue-500 text-blue-600 dark:text-blue-400 font-semibold hover:bg-blue-500 hover:text-white transition-all duration-300"
          >
            <span>📚 {showTopics ? 'Hide' : 'View'} Topics We Cover</span>
            <span className="text-xl font-bold">{showTopics ? '−' : '+'}</span>
          </button>
        </div>

        {showTopics && (
          <div className="mb-12">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 text-center transition-colors">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">Technology & Innovation</h3>
                <p className="text-gray-600 dark:text-gray-400">Web development, programming, AI, and the latest tech trends.</p>
              </div>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 text-center transition-colors">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">Creativity & Design</h3>
                <p className="text-gray-600 dark:text-gray-400">Design thinking, creative processes, and artistic inspiration.</p>
              </div>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 text-center transition-colors">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">Personal Growth</h3>
                <p className="text-gray-600 dark:text-gray-400">Learning strategies, productivity tips, and self-development.</p>
              </div>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 text-center transition-colors">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">Science & Exploration</h3>
                <p className="text-gray-600 dark:text-gray-400">Scientific discoveries, curious phenomena, and exploration.</p>
              </div>
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-3">Ready to Share Your Voice?</h2>
          <p className="text-white/90 mb-6">
            Join our community of writers and share your unique perspective with the world.
          </p>
          <Link
            to={user ? '/create' : '/login'}
            className="inline-block px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:shadow-lg transition-all"
          >
            {user ? 'Start Writing Now' : 'Login to Start Writing'}
          </Link>
        </div>
      </div>
    </div>
  )
}