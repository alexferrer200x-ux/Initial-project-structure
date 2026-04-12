// src/pages/Splash.jsx
import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/images/lightbulb.png'

export default function Splash() {
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/home')
    }, 3000)

    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500">
      <div className="max-w-4xl mx-auto p-16 rounded-3xl text-center shadow-2xl bg-white/10 backdrop-blur-md border border-white/30">
        {/* Logo Image */}
        <div className="flex justify-center mb-6">
          <img 
            src={logo} 
            alt="Curious Minds Logo" 
            className="w-32 h-32 rounded-3xl object-cover shadow-lg animate-pulse"
          />
        </div>
        
        <h1 className="text-7xl md:text-8xl font-black bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent mb-4">
          Curious Minds
        </h1>
        
        <p className="text-2xl md:text-3xl text-white/95 mb-8 max-w-2xl mx-auto">
          Discover, Learn, and Grow with Our Community
        </p>
        
        {/* Loading Animation */}
        <div className="flex justify-center mb-8">
          <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            to="/home" 
            className="px-12 py-6 bg-white/20 backdrop-blur-sm text-white font-bold rounded-3xl hover:bg-white/30 transition-all"
          >
            Skip to Home →
          </Link>
        </div>
      </div>
    </div>
  )
}