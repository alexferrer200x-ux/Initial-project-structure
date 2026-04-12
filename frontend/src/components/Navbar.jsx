// src/components/Navbar.jsx
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Avatar from './Avatar'
import useAuthStore from '../stores/authStore'
import logo from '../assets/images/lightbulb.png'
import { 
  HomeIcon, 
  PlusCircle, 
  User, 
  LogIn, 
  LogOut, 
  Shield, 
  Info,
  Mail,
  Settings
} from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const { user, isAdmin, logout } = useAuthStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  
  const isActive = (path) => location.pathname === path
  
  const navLinks = [
    { path: '/home', label: 'Home', icon: HomeIcon, show: true },
    { path: '/create', label: 'Create', icon: PlusCircle, show: !!user },
    { path: '/profile', label: 'Profile', icon: User, show: !!user },
    { path: '/settings', label: 'Settings', icon: Settings, show: !!user },
    { path: '/contact', label: 'Contact', icon: Mail, show: !!user && !isAdmin },
    { path: '/about', label: 'About', icon: Info, show: true },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-lg border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo with Image */}
          <Link to="/" className="flex items-center gap-2 group">
            <img 
              src={logo} 
              alt="Curious Minds Logo" 
              className="w-10 h-10 rounded-xl object-cover transition-transform group-hover:scale-105"
            />
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Curious Minds
            </span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {navLinks.map((item) => {
              const { path, label, icon: Icon, show } = item
              if (!show) return null
              return (
                <Link 
                  key={path}
                  to={path} 
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    isActive(path) 
                      ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400' 
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              )
            })}
            
            {/* Admin */}
            {isAdmin && (
              <Link
                to="/admin"
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                  isActive('/admin')
                    ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600'
                    : 'text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/50'
                }`}
              >
                <Shield size={18} />
                <span>Admin</span>
              </Link>
            )}
            
            {/* User Avatar and Name - Desktop */}
            {user && (
              <div className="flex items-center gap-2 ml-2 pl-2 border-l border-gray-200 dark:border-gray-700">
                <Avatar user={user} size="sm" />
                <span className="text-sm text-gray-700 dark:text-gray-300">{user.name}</span>
              </div>
            )}
            
            {/* Auth Buttons */}
            {!user && (
              <div className="flex items-center space-x-2">
                <Link 
                  to="/login" 
                  className="flex items-center space-x-2 px-4 py-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/50 rounded-lg"
                >
                  <LogIn size={18} />
                  <span>Login</span>
                </Link>
                <Link 
                  to="/register" 
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
            
            {/* Logout Button - Desktop */}
            {user && (
              <button
                onClick={logout}
                className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            )}
          </div>
          
          {/* Mobile menu button */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-gray-600 dark:text-gray-300"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
            {/* User Info at top of mobile menu */}
            {user && (
              <div className="flex items-center gap-3 px-4 py-3 mb-2 border-b border-gray-200 dark:border-gray-700">
                <Avatar user={user} size="md" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{user.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                </div>
              </div>
            )}
            
            {navLinks.map((item) => {
              const { path, label, icon: Icon, show } = item
              if (!show) return null
              return (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    isActive(path)
                      ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              )
            })}
            
            {/* Admin Link for Mobile */}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                  isActive('/admin')
                    ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600'
                    : 'text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/50'
                }`}
              >
                <Shield size={18} />
                <span>Admin</span>
              </Link>
            )}
            
            {/* Auth Buttons for Mobile */}
            {user ? (
              <button
                onClick={() => {
                  logout()
                  setIsMobileMenuOpen(false)
                }}
                className="w-full flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            ) : (
              <div className="space-y-2">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-4 py-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/50 rounded-lg"
                >
                  <LogIn size={18} />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-4 py-2 text-center bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}