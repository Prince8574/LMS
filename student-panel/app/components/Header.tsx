'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'

export default function Header() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const userData = localStorage.getItem('studentUser')
    if (userData) {
      setUser(JSON.parse(userData))
    }

    // Listen for user updates
    const handleUserUpdate = () => {
      const updatedUserData = localStorage.getItem('studentUser')
      if (updatedUserData) {
        setUser(JSON.parse(updatedUserData))
      }
    }

    window.addEventListener('userUpdated', handleUserUpdate)
    return () => window.removeEventListener('userUpdated', handleUserUpdate)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('studentToken')
    localStorage.removeItem('studentUser')
    router.push('/login')
  }

  return (
    <header className="student-header">
      <div className="header-left">
        <div className="logo">🎓 LearnSync</div>
      </div>
      <div className="header-right">
        <Link href="/notifications" className="notification-btn">
          🔔 <span className="badge">3</span>
        </Link>
        <div className="user-menu" ref={dropdownRef}>
          {user && (
            <>
              <div 
                className="user-info" 
                onClick={() => setShowDropdown(!showDropdown)}
                style={{ cursor: 'pointer' }}
              >
                <img 
                  src={user.avatar || '/default-avatar.png'} 
                  alt="Profile" 
                  className="user-avatar"
                />
                <span>{user.name}</span>
                <span className="dropdown-arrow">{showDropdown ? '▲' : '▼'}</span>
              </div>
              {showDropdown && (
                <div className="user-dropdown">
                  <Link href="/profile" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                    👤 My Profile
                  </Link>
                  <Link href="/my-courses" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                    📚 My Courses
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button onClick={handleLogout} className="dropdown-item logout-item">
                    🚪 Logout
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  )
}
