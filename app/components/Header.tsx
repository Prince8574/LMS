'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import '../styles/header.css'

interface Notification {
  id: string
  type: string
  title: string
  message: string
  timestamp: string
  read: boolean
  icon: string
  iconColor: string
  iconBg: string
}

interface HeaderProps {
  user?: {
    name: string
    email: string
    avatar_url?: string
    role: string
  }
}

export default function Header({ user }: HeaderProps) {
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [currentUser, setCurrentUser] = useState(user)
  const pathname = usePathname()

  const isActive = (path: string) => pathname === path

  // Load user data from localStorage on mount and when it changes
  useEffect(() => {
    const loadUserData = () => {
      const storedName = localStorage.getItem('userName')
      const storedEmail = localStorage.getItem('userEmail')
      const storedAvatar = localStorage.getItem('userAvatar')
      const storedRole = localStorage.getItem('userRole')

      if (storedName || storedEmail) {
        setCurrentUser({
          name: storedName || user?.name || 'Super Admin',
          email: storedEmail || user?.email || 'admin@learnsync.com',
          avatar_url: storedAvatar || user?.avatar_url,
          role: storedRole || user?.role || 'admin'
        })
      }
    }

    loadUserData()

    // Listen for storage changes (when profile is updated)
    window.addEventListener('storage', loadUserData)
    
    // Custom event for same-tab updates
    window.addEventListener('userProfileUpdated', loadUserData)

    return () => {
      window.removeEventListener('storage', loadUserData)
      window.removeEventListener('userProfileUpdated', loadUserData)
    }
  }, [user])

  // Fetch notifications on mount
  useEffect(() => {
    fetchNotifications()
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = async () => {
    try {
      const userId = localStorage.getItem('userId') || 'demo-user'
      const response = await fetch('/api/notifications', {
        headers: {
          'x-user-id': userId
        }
      })

      if (response.ok) {
        const data = await response.json()
        setNotifications(data.data.notifications)
        setUnreadCount(data.data.unreadCount)
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      const userId = localStorage.getItem('userId') || 'demo-user'
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({ notificationId })
      })

      // Update local state
      setNotifications(notifications.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      ))
      setUnreadCount(Math.max(0, unreadCount - 1))
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const userId = localStorage.getItem('userId') || 'demo-user'
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({ markAllRead: true })
      })

      // Update local state
      setNotifications(notifications.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (error) {
      console.error('Failed to mark all as read:', error)
    }
  }

  const handleLogout = () => {
    // Clear local storage
    localStorage.removeItem('userId')
    localStorage.removeItem('userToken')
    localStorage.removeItem('userName')
    localStorage.removeItem('userEmail')
    
    // Redirect to login page
    window.location.href = '/login'
  }

  const getTimeAgo = (timestamp: string) => {
    const now = new Date()
    const time = new Date(timestamp)
    const diff = Math.floor((now.getTime() - time.getTime()) / 1000)

    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`
    return `${Math.floor(diff / 86400)} days ago`
  }

  return (
    <header className="appHeader">
      <div className="headerContainer">
        {/* Logo */}
        <Link href="/dashboard" className="headerLogo">
          <div className="logoIconWrapper">
            <span className="logoIcon">📚</span>
          </div>
          <div className="logoTextWrapper">
            <span className="logoText">
              Learn<span className="logoAccent">Sync</span>
            </span>
            <span className="logoSubtext">Learning Management System</span>
          </div>
        </Link>

        {/* Main Navigation */}
        <nav className="headerNav">
          <Link 
            href="/dashboard" 
            className={isActive('/dashboard') ? 'navLink navLinkActive' : 'navLink'}
          >
            <span className="navIcon">📊</span>
            <span>Dashboard</span>
          </Link>
          <Link 
            href="/courses" 
            className={isActive('/courses') ? 'navLink navLinkActive' : 'navLink'}
          >
            <span className="navIcon">📚</span>
            <span>Courses</span>
          </Link>
          <Link 
            href="/students" 
            className={isActive('/students') ? 'navLink navLinkActive' : 'navLink'}
          >
            <span className="navIcon">👥</span>
            <span>Students</span>
          </Link>
          <Link 
            href="/media" 
            className={isActive('/media') ? 'navLink navLinkActive' : 'navLink'}
          >
            <span className="navIcon">🎬</span>
            <span>Media</span>
          </Link>
        </nav>

        {/* Search Bar */}
        <div className="headerSearch">
          <span className="searchIcon">🔍</span>
          <input 
            type="text" 
            placeholder="Quick search..." 
            className="searchInput"
          />
          <kbd className="searchKbd">⌘K</kbd>
        </div>

        {/* Right Actions */}
        <div className="headerActions">
          {/* Quick Actions */}
          <button className="headerBtn" title="Create New">
            <span>➕</span>
          </button>

          {/* Notifications */}
          <div className="headerDropdown">
            <button 
              className="headerBtn notificationBtn" 
              onClick={() => setShowNotifications(!showNotifications)}
              title="Notifications"
            >
              <span>🔔</span>
              {unreadCount > 0 && (
                <span className="notificationBadge">{unreadCount}</span>
              )}
            </button>
            
            {showNotifications && (
              <div className="dropdownMenu notificationMenu">
                <div className="dropdownHeader">
                  <h3>Notifications</h3>
                  {unreadCount > 0 && (
                    <button className="markAllRead" onClick={markAllAsRead}>
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="notificationList">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => (
                      <div 
                        key={notification.id}
                        className={`notificationItem ${!notification.read ? 'unread' : ''}`}
                        onClick={() => !notification.read && markAsRead(notification.id)}
                      >
                        <div className="notificationIcon" style={{background: notification.iconBg}}>
                          <span style={{color: notification.iconColor}}>{notification.icon}</span>
                        </div>
                        <div className="notificationContent">
                          <p className="notificationTitle">{notification.title}</p>
                          <p className="notificationText">{notification.message}</p>
                          <span className="notificationTime">{getTimeAgo(notification.timestamp)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="noNotifications">
                      <span style={{fontSize: '2rem'}}>🔔</span>
                      <p>No notifications</p>
                    </div>
                  )}
                </div>
                <Link href="/notifications" className="viewAllLink">
                  View all notifications →
                </Link>
              </div>
            )}
          </div>

          {/* Help */}
          <Link href="/help" className="headerBtn" title="Help & Support">
            <span>❓</span>
          </Link>

          {/* User Menu */}
          <div className="headerDropdown">
            <button 
              className="userMenuBtn" 
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <div className="userAvatar">
                {currentUser?.avatar_url ? (
                  <img src={currentUser.avatar_url} alt={currentUser.name} />
                ) : (
                  currentUser?.name?.substring(0, 2).toUpperCase() || 'SA'
                )}
              </div>
              <div className="userInfo">
                <span className="userName">{currentUser?.name || 'Super Admin'}</span>
                <span className="userRole">{currentUser?.role === 'admin' ? 'Administrator' : currentUser?.role}</span>
              </div>
              <span className="dropdownArrow">▼</span>
            </button>

            {showUserMenu && (
              <div className="dropdownMenu userMenu">
                <div className="userMenuHeader">
                  <div className="userMenuAvatar">
                    {currentUser?.avatar_url ? (
                      <img src={currentUser.avatar_url} alt={currentUser.name} />
                    ) : (
                      currentUser?.name?.substring(0, 2).toUpperCase() || 'SA'
                    )}
                  </div>
                  <div>
                    <p className="userMenuName">{currentUser?.name || 'Super Admin'}</p>
                    <p className="userMenuEmail">{currentUser?.email || 'admin@learnsync.com'}</p>
                  </div>
                </div>
                
                <div className="menuDivider"></div>
                
                <Link href="/settings" className="menuItem">
                  <span>⚙️</span>
                  <span>Settings</span>
                </Link>
                <Link href="/settings?section=profile" className="menuItem">
                  <span>👤</span>
                  <span>My Profile</span>
                </Link>
                <Link href="/settings?section=appearance" className="menuItem">
                  <span>🎨</span>
                  <span>Appearance</span>
                </Link>
                
                <div className="menuDivider"></div>
                
                <Link href="/help" className="menuItem">
                  <span>📖</span>
                  <span>Help Center</span>
                </Link>
                <Link href="/support" className="menuItem">
                  <span>💬</span>
                  <span>Support</span>
                </Link>
                <Link href="/tickets" className="menuItem">
                  <span>🎫</span>
                  <span>Support Tickets</span>
                </Link>
                
                <div className="menuDivider"></div>
                
                <button className="menuItem logoutBtn" onClick={handleLogout}>
                  <span>🚪</span>
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
