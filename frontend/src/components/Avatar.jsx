// src/components/Avatar.jsx
import { User } from 'lucide-react'

// Helper function to fix image URLs
const getImageUrl = (url) => {
  if (!url) return null;
  if (typeof url !== 'string') return null;
  // Remove localhost:3000 if present
  return url.replace('http://localhost:3000', '');
}

export default function Avatar({ user, size = 'md', className = '' }) {
  const sizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-2xl',
    '2xl': 'w-32 h-32 text-5xl'
  }

  const iconSizes = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    '2xl': 48
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name.charAt(0).toUpperCase()
  }

  // Get the fixed image URL
  const profileImage = getImageUrl(user?.profileImage);

  if (profileImage) {
    return (
      <img
        src={profileImage}
        alt={user?.name || 'User'}
        className={`${sizes[size]} rounded-full object-cover ${className}`}
      />
    )
  }

  return (
    <div className={`${sizes[size]} bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold ${className}`}>
      {user?.name ? getInitials(user.name) : <User size={iconSizes[size]} />}
    </div>
  )
}