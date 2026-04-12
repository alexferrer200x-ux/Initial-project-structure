// src/pages/Login.jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import useAuthStore from '../stores/authStore'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'

// Helper function to load initial state
const getInitialCooldownState = () => {
  const savedAttempts = localStorage.getItem('loginFailedAttempts')
  const savedCooldown = localStorage.getItem('loginCooldownUntil')
  
  let attempts = 0
  let cooldown = 0
  
  if (savedAttempts) {
    attempts = parseInt(savedAttempts)
  }
  
  if (savedCooldown) {
    const cooldownUntil = parseInt(savedCooldown)
    const now = Date.now()
    if (cooldownUntil > now) {
      cooldown = Math.ceil((cooldownUntil - now) / 1000)
    } else {
      // Clean up expired cooldown
      localStorage.removeItem('loginFailedAttempts')
      localStorage.removeItem('loginCooldownUntil')
      attempts = 0
    }
  }
  
  return { attempts, cooldown }
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [failedAttempts, setFailedAttempts] = useState(() => getInitialCooldownState().attempts)
  const [cooldownTime, setCooldownTime] = useState(() => getInitialCooldownState().cooldown)
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()

  // Timer for cooldown countdown - this is fine because it's reacting to external timer
  useEffect(() => {
    if (cooldownTime <= 0) return
    
    const timer = setTimeout(() => {
      setCooldownTime(prev => {
        const newTime = prev - 1
        if (newTime <= 0) {
          // Cooldown expired, reset attempts
          localStorage.removeItem('loginFailedAttempts')
          localStorage.removeItem('loginCooldownUntil')
          setFailedAttempts(0)
        }
        return newTime
      })
    }, 1000)
    
    return () => clearTimeout(timer)
  }, [cooldownTime])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Check if in cooldown
    if (cooldownTime > 0) {
      toast.error(`Please wait ${cooldownTime} seconds before trying again.`)
      return
    }
    
    try {
      await login(email, password)
      // Reset failed attempts on successful login
      setFailedAttempts(0)
      localStorage.removeItem('loginFailedAttempts')
      localStorage.removeItem('loginCooldownUntil')
      toast.success('Login successful!')
      navigate('/home')
    } catch {
      // Count failed attempt
      const newAttempts = failedAttempts + 1
      setFailedAttempts(newAttempts)
      localStorage.setItem('loginFailedAttempts', newAttempts.toString())
      
      // Check if reached 5 attempts
      if (newAttempts >= 5) {
        const cooldownSeconds = 3 * 60 // 3 minutes
        const cooldownUntil = Date.now() + (cooldownSeconds * 1000)
        setCooldownTime(cooldownSeconds)
        localStorage.setItem('loginCooldownUntil', cooldownUntil.toString())
        toast.error(`Too many failed attempts. Please wait ${Math.floor(cooldownSeconds / 60)} minutes before trying again.`)
      } else {
        const remaining = 5 - newAttempts
        toast.error(`Invalid credentials. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining before lockout.`)
      }
    }
  }

  const isDisabled = cooldownTime > 0
  const minutesRemaining = Math.floor(cooldownTime / 60)
  const secondsRemaining = cooldownTime % 60

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl w-96 transition-colors">
        <h2 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Login
        </h2>
        
        {cooldownTime > 0 && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-center">
            <p className="text-sm font-medium">Too many failed attempts</p>
            <p className="text-xs mt-1">
              Please wait {minutesRemaining > 0 ? `${minutesRemaining} minute${minutesRemaining !== 1 ? 's' : ''} and ` : ''}
              {secondsRemaining} second{secondsRemaining !== 1 ? 's' : ''}
            </p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
              required
              disabled={isDisabled}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
                required
                disabled={isDisabled}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                disabled={isDisabled}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          
          {/* Forgot Password Link */}
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm text-blue-500 hover:underline">
              Forgot password?
            </Link>
          </div>
          
          <button
            type="submit"
            disabled={isDisabled}
            className={`w-full py-3 font-semibold rounded-xl transition-all ${
              isDisabled 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg'
            }`}
          >
            {isDisabled 
              ? `Locked (${minutesRemaining > 0 ? `${minutesRemaining}m ` : ''}${secondsRemaining}s)` 
              : 'Sign In'
            }
          </button>
        </form>
        
        {/* Show remaining attempts when not locked */}
        {!isDisabled && failedAttempts > 0 && failedAttempts < 5 && (
          <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-4">
            {5 - failedAttempts} attempt{5 - failedAttempts !== 1 ? 's' : ''} remaining
          </p>
        )}
      </div>
    </div>
  )
}