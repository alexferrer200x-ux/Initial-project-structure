import { useState, useEffect, useRef } from 'react'
import useAuthStore from '../stores/authStore'
import api from '../services/api'
import { toast } from 'react-hot-toast'
import { User, Bell, Shield, Moon, Sun, Globe, Save, Gamepad2, Sparkles, Zap, Camera } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import Avatar from '../components/Avatar'

export default function Settings() {
  const { user, updateUser, token } = useAuthStore()
  const { darkMode, toggleDarkMode } = useTheme()
  const [activeTab, setActiveTab] = useState('profile')
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || ''
  })
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    commentAlerts: true,
    likeAlerts: true
  })
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef(null)
  
  // Game state
  const [secretNumber, setSecretNumber] = useState(Math.floor(Math.random() * 100) + 1)
  const [attemptsLeft, setAttemptsLeft] = useState(10)
  const [gamesPlayed, setGamesPlayed] = useState(0)
  const [gamesWon, setGamesWon] = useState(0)
  const [bestScore, setBestScore] = useState(null)
  const [guessHistory, setGuessHistory] = useState([])
  const [gameMessage, setGameMessage] = useState('Enter a number and click Guess!')
  const [gameMessageColor, setGameMessageColor] = useState('text-gray-600 dark:text-gray-400')
  const [gameActive, setGameActive] = useState(true)
  const [currentGuess, setCurrentGuess] = useState('')
  const [animationsEnabled, setAnimationsEnabled] = useState(true)
  const [fontSize, setFontSize] = useState(16)

  // Load saved game stats
  useEffect(() => {
    const savedBestScore = localStorage.getItem('guessGameBestScore')
    if (savedBestScore) {
      setBestScore(parseInt(savedBestScore))
    }
    const savedGamesPlayed = localStorage.getItem('gamesPlayed')
    if (savedGamesPlayed) {
      setGamesPlayed(parseInt(savedGamesPlayed))
    }
    const savedGamesWon = localStorage.getItem('gamesWon')
    if (savedGamesWon) {
      setGamesWon(parseInt(savedGamesWon))
    }
    const savedAnimations = localStorage.getItem('animations-enabled')
    if (savedAnimations === 'false') {
      setAnimationsEnabled(false)
    }
    const savedFontSize = localStorage.getItem('fontSize')
    if (savedFontSize) {
      const size = parseInt(savedFontSize)
      setFontSize(size)
      document.documentElement.style.fontSize = size + 'px'
    }
  }, [])

  // Profile picture upload handlers
  const handleImageClick = () => {
    fileInputRef.current?.click()
  }

  const handleImageChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Profile image must be less than 5MB')
      return
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, PNG, GIF, and WEBP images are allowed')
      return
    }

    setUploadingImage(true)
    toast.loading('Uploading profile image...', { id: 'profile-upload' })

    try {
      const formData = new FormData()
      formData.append('image', file)

      const { data } = await api.post('/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      })

      await api.put('/users/profile-image', 
        { imageUrl: data.imageUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      updateUser({ profileImage: data.imageUrl })
      
      toast.success('Profile image updated!', { id: 'profile-upload' })
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Failed to upload profile image', { id: 'profile-upload' })
    } finally {
      setUploadingImage(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/users/profile', { name: formData.name, email: formData.email })
      updateUser({ name: formData.name, email: formData.email })
      toast.success('Profile updated successfully!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  // Game functions
  const makeGuess = () => {
    if (!gameActive) return

    const guess = parseInt(currentGuess)
    
    if (isNaN(guess) || guess < 1 || guess > 100) {
      setGameMessage('Please enter a valid number between 1 and 100!')
      setGameMessageColor('text-red-500 dark:text-red-400')
      return
    }
    
    const newAttemptsLeft = attemptsLeft - 1
    setAttemptsLeft(newAttemptsLeft)
    
    const newHistory = [...guessHistory, guess]
    setGuessHistory(newHistory)
    
    if (guess === secretNumber) {
      setGameMessage(`🎉 Congratulations! You guessed the number ${secretNumber} in ${10 - newAttemptsLeft} attempts!`)
      setGameMessageColor('text-green-500 dark:text-green-400')
      
      const newGamesWon = gamesWon + 1
      setGamesWon(newGamesWon)
      setGamesPlayed(gamesPlayed + 1)
      
      localStorage.setItem('gamesWon', newGamesWon)
      localStorage.setItem('gamesPlayed', gamesPlayed + 1)
      
      const attemptsUsed = 10 - newAttemptsLeft
      if (!bestScore || attemptsUsed < bestScore) {
        setBestScore(attemptsUsed)
        localStorage.setItem('guessGameBestScore', attemptsUsed)
      }
      
      setGameActive(false)
    } else if (newAttemptsLeft === 0) {
      setGameMessage(`😔 Game Over! The number was ${secretNumber}. Better luck next time!`)
      setGameMessageColor('text-red-500 dark:text-red-400')
      setGamesPlayed(gamesPlayed + 1)
      localStorage.setItem('gamesPlayed', gamesPlayed + 1)
      setGameActive(false)
    } else {
      if (guess < secretNumber) {
        setGameMessage(`📈 Too low! Try a higher number.`)
      } else {
        setGameMessage(`📉 Too high! Try a lower number.`)
      }
      setGameMessageColor('text-yellow-600 dark:text-yellow-400')
    }
    
    setCurrentGuess('')
  }

  const startNewGame = () => {
    setSecretNumber(Math.floor(Math.random() * 100) + 1)
    setAttemptsLeft(10)
    setGuessHistory([])
    setGameActive(true)
    setGameMessage('New game started! Guess a number between 1 and 100.')
    setGameMessageColor('text-gray-600 dark:text-gray-400')
    setCurrentGuess('')
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      makeGuess()
    }
  }

  const toggleAnimations = () => {
    const newState = !animationsEnabled
    setAnimationsEnabled(newState)
    if (newState) {
      document.body.classList.remove('no-animations')
      localStorage.setItem('animations-enabled', 'true')
      toast.success('Animations enabled!')
    } else {
      document.body.classList.add('no-animations')
      localStorage.setItem('animations-enabled', 'false')
      toast.success('Animations disabled!')
    }
  }

  const increaseFontSize = () => {
    const newSize = fontSize + 2
    setFontSize(newSize)
    document.documentElement.style.fontSize = newSize + 'px'
    localStorage.setItem('fontSize', newSize + 'px')
    toast.success('Font size increased!')
  }

  const decreaseFontSize = () => {
    if (fontSize > 12) {
      const newSize = fontSize - 2
      setFontSize(newSize)
      document.documentElement.style.fontSize = newSize + 'px'
      localStorage.setItem('fontSize', newSize + 'px')
      toast.success('Font size decreased!')
    } else {
      toast.error('Font size is at minimum!')
    }
  }

  const showFunFact = () => {
    const facts = [
      "The first computer virus was created in 1983.",
      "There are about 1.94 billion websites in the world.",
      "The first website is still online: http://info.cern.ch",
      "HTML stands for HyperText Markup Language.",
      "The first computer mouse was made of wood.",
      "There are over 700 programming languages.",
      "The world's first programmer was a woman named Ada Lovelace.",
      "The average person spends 6 hours and 42 minutes online daily.",
      "The first webcam was used to monitor a coffee pot at Cambridge University.",
      "The @ symbol in email addresses was chosen by Ray Tomlinson in 1971."
    ]
    
    const randomFact = facts[Math.floor(Math.random() * facts.length)]
    toast(randomFact, { icon: '💡', duration: 5000 })
  }

  const winRate = gamesPlayed > 0 ? Math.round((gamesWon / gamesPlayed) * 100) : 0

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: user?.isAdmin ? Shield : Globe },
    { id: 'fun', label: 'Fun Zone', icon: Gamepad2 },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-6">
          <h1 className="text-3xl font-bold text-white">Settings & Fun Zone</h1>
          <p className="text-white/80 mt-1">Customize your experience and enjoy interactive features</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 px-8 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Profile Picture Section */}
              <div className="flex flex-col items-center sm:flex-row sm:items-start gap-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                <div className="relative group">
                  <Avatar user={user} size="xl" />
                  <button
                    onClick={handleImageClick}
                    disabled={uploadingImage}
                    className="absolute bottom-0 right-0 p-1.5 bg-blue-500 rounded-full text-white hover:bg-blue-600 transition-all disabled:opacity-50"
                    title="Change profile picture"
                  >
                    <Camera size={14} />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Profile Picture</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Click the camera icon to change your profile picture
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                    JPG, PNG, GIF, WEBP up to 5MB
                  </p>
                </div>
              </div>

              {/* Profile Form */}
              <form onSubmit={handleProfileUpdate} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center space-x-2 px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50"
                  >
                    <Save size={18} />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Email Notifications</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Receive email updates about your account</p>
                </div>
                <button
                  onClick={() => setNotifications({ ...notifications, emailNotifications: !notifications.emailNotifications })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notifications.emailNotifications ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notifications.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Comment Alerts</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Get notified when someone comments on your posts</p>
                </div>
                <button
                  onClick={() => setNotifications({ ...notifications, commentAlerts: !notifications.commentAlerts })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notifications.commentAlerts ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notifications.commentAlerts ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Like Alerts</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Get notified when someone likes your posts</p>
                </div>
                <button
                  onClick={() => setNotifications({ ...notifications, likeAlerts: !notifications.likeAlerts })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notifications.likeAlerts ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notifications.likeAlerts ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between py-3">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Dark Mode</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark theme</p>
                </div>
                <button
                  onClick={toggleDarkMode}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                  <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
                </button>
              </div>

              {/* Quick Actions */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Zap size={18} />
                  Quick Actions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={toggleAnimations}
                    className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-xl">🎬</span>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Toggle Animations</span>
                    </span>
                    <span className={`text-xs font-semibold px-2 py-1 rounded ${animationsEnabled ? 'bg-green-500 text-white' : 'bg-gray-400 text-white'}`}>
                      {animationsEnabled ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  
                  <button
                    onClick={increaseFontSize}
                    className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-xl">🔍</span>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Increase Font Size</span>
                    </span>
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">A+</span>
                  </button>
                  
                  <button
                    onClick={decreaseFontSize}
                    className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-xl">📏</span>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Decrease Font Size</span>
                    </span>
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">A-</span>
                  </button>
                  
                  <button
                    onClick={showFunFact}
                    className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-xl">💡</span>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Random Fun Fact</span>
                    </span>
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">?</span>
                  </button>
                </div>
              </div>

              {user?.isAdmin && (
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Admin Settings</h3>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      👑 You have admin privileges. You can manage users and posts from the Admin Dashboard.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Fun Zone Tab */}
          {activeTab === 'fun' && (
            <div className="space-y-6">
              {/* Number Guessing Game */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Gamepad2 size={24} className="text-purple-500 dark:text-purple-400" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Guess the Number Game</h3>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  I'm thinking of a number between 1 and 100. Try to guess it!
                </p>
                <p className="text-sm font-medium mb-4">
                  You have <span className="text-purple-600 dark:text-purple-400 font-bold">{attemptsLeft}</span> attempts remaining.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <input 
                    type="number" 
                    min="1" 
                    max="100" 
                    placeholder="Enter your guess (1-100)"
                    value={currentGuess}
                    onChange={(e) => setCurrentGuess(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={!gameActive}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  />
                  <button 
                    onClick={makeGuess}
                    disabled={!gameActive}
                    className="px-6 py-2 bg-purple-500 text-white rounded-xl hover:bg-purple-600 disabled:opacity-50 transition-all"
                  >
                    Guess!
                  </button>
                  <button 
                    onClick={startNewGame}
                    className="px-6 py-2 border border-purple-500 text-purple-600 dark:text-purple-400 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-900/30 transition-all"
                  >
                    New Game
                  </button>
                </div>
                
                <div className={`${gameMessageColor} mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg`}>
                  {gameMessage}
                </div>
                
                {guessHistory.length > 0 && (
                  <div className="mb-4">
                    <strong className="text-gray-700 dark:text-gray-300">Your guesses:</strong>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">{guessHistory.join(', ')}</p>
                  </div>
                )}
                
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{gamesPlayed}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Games Played</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">{bestScore || '-'}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Best Score</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{winRate}%</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Win Rate</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 flex items-start gap-3">
                <Sparkles size={20} className="text-blue-500 dark:text-blue-400 mt-0.5" />
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  💡 Fun Fact: The number guessing game helps improve logical thinking and pattern recognition. 
                  Keep playing to beat your best score!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}