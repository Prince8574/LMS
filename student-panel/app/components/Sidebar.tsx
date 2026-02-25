'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Sidebar() {
  const pathname = usePathname()

  const isActive = (path: string) => {
    return pathname === path ? 'active' : ''
  }

  return (
    <aside className="student-sidebar">
      <nav className="sidebar-nav">
        <Link href="/" className={`nav-item ${isActive('/')}`}>
          📊 Dashboard
        </Link>
        <Link href="/my-courses" className={`nav-item ${isActive('/my-courses')}`}>
          📚 My Courses
        </Link>
        <Link href="/courses" className={`nav-item ${isActive('/courses')}`}>
          🔍 Browse Courses
        </Link>
        <Link href="/media" className={`nav-item ${isActive('/media')}`}>
          📁 Media Library
        </Link>
        <Link href="/assignments" className={`nav-item ${isActive('/assignments')}`}>
          📝 Assignments
        </Link>
        <Link href="/grades" className={`nav-item ${isActive('/grades')}`}>
          🎯 Grades
        </Link>
        <Link href="/support" className={`nav-item ${isActive('/support')}`}>
          💬 Support
        </Link>
      </nav>
    </aside>
  )
}
