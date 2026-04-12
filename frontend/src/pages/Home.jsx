// src/pages/Home.jsx
import { useEffect, useState } from 'react'
import { usePostStore } from '../stores/postStore'
import PostCard from '../components/PostCard'
import { Search, User, FileText } from 'lucide-react'
import useAuthStore from '../stores/authStore'
import { Link } from 'react-router-dom'
import logo from '../assets/images/lightbulb.png'
import SEO from '../components/SEO'

export default function Home() {
  const { posts, fetchPosts, loading } = usePostStore()
  const { user } = useAuthStore()
  const [search, setSearch] = useState('')
  const [searchType, setSearchType] = useState('title')

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const filteredPosts = posts.filter(post => {
    if (!search.trim()) return true
    
    if (searchType === 'title') {
      return post.title?.toLowerCase().includes(search.toLowerCase())
    } else {
      const authorName = post.user?.name?.toLowerCase() || ''
      return authorName.includes(search.toLowerCase())
    }
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <>
      <SEO 
        title="Home"
        description="Discover, learn, and share your thoughts with the Curious Minds community. Read blog posts, write your own stories, and engage with fellow curious thinkers."
        url="/"
      />
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Logo Section - Centered above text */}
        <div className="flex justify-center mb-4">
          <Link to="/" className="block transition-transform hover:scale-105">
            <img 
              src={logo} 
              alt="Curious Minds Logo" 
              className="w-20 h-20 rounded-2xl object-cover shadow-lg"
            />
          </Link>
        </div>

        {/* Title Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Curious Minds
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">Share your thoughts, ideas, and stories with the community</p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={20} />
            <input
              type="text"
              placeholder={searchType === 'title' ? "Search posts by title..." : "Search posts by author..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white transition-colors"
            />
          </div>
          
          <div className="flex justify-center mt-3 space-x-2">
            <button
              onClick={() => {
                setSearchType('title')
                setSearch('')
              }}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm transition-all ${
                searchType === 'title' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              <FileText size={14} />
              <span>Search by Title</span>
            </button>
            <button
              onClick={() => {
                setSearchType('author')
                setSearch('')
              }}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm transition-all ${
                searchType === 'author' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              <User size={14} />
              <span>Search by Author</span>
            </button>
          </div>
          
          {search && (
            <div className="text-center mt-2 text-sm text-gray-500 dark:text-gray-400">
              Showing {filteredPosts.length} of {posts.length} posts
              <button 
                onClick={() => setSearch('')}
                className="ml-2 text-blue-500 hover:underline"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {user && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-4 mb-8 text-center transition-colors">
            <p className="text-gray-700 dark:text-gray-300">
              Welcome back, <span className="font-semibold text-blue-600 dark:text-blue-400">{user.name}</span>! 
              <Link to="/create" className="ml-2 text-blue-500 dark:text-blue-400 hover:underline">Write a new post</Link> or
              <Link to="/profile" className="ml-2 text-blue-500 dark:text-blue-400 hover:underline">view your profile</Link>
            </p>
          </div>
        )}

        {/* Vertical Posts Layout */}
        <div className="space-y-6">
          {filteredPosts.map((post) => (
            <PostCard key={post._id} post={post} layout="vertical" />
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No posts found</p>
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="mt-2 text-blue-500 hover:underline"
              >
                Clear search
              </button>
            )}
            {!search && user && (
              <Link to="/create" className="mt-4 inline-block px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600">
                Write your first post
              </Link>
            )}
          </div>
        )}
      </div>
    </>
  )
}