'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import './my-courses.css'

interface Course {
  _id: string
  title: string
  description: string
  thumbnail?: string
  progress: number
  status: string
  instructor: string
  category: string
  level: string
  enrollmentDate: string
}

export default function MyCoursesPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const token = localStorage.getItem('studentToken')
    if (!token) {
      router.push('/login')
      return
    }
    fetchMyCourses()
    
    // Auto-refresh every 30 seconds to show new enrollments
    const interval = setInterval(() => {
      fetchMyCourses()
    }, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const fetchMyCourses = async () => {
    try {
      const token = localStorage.getItem('studentToken')
      const response = await fetch('/api/student/my-courses', {
        headers: { 'Authorization': `Bearer ${token}` },
      })

      if (response.ok) {
        const result = await response.json()
        setCourses(result.data)
      }
    } catch (err) {
      console.error('Error fetching courses:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredCourses = courses.filter(course => {
    if (filter === 'all') return true
    if (filter === 'active') return course.status === 'active'
    if (filter === 'completed') return course.status === 'completed'
    return true
  })

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading your courses...</p>
      </div>
    )
  }

  return (
    <div className="my-courses-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-left">
            <h1>📚 My Courses</h1>
          </div>
        </div>
      </div>

      <div className="page-content">
        <Link href="/" className="back-btn">← Back to Home</Link>
        
        <div className="filters">
          <button 
            className={filter === 'all' ? 'active' : ''} 
            onClick={() => setFilter('all')}
          >
            All ({courses.length})
          </button>
          <button 
            className={filter === 'active' ? 'active' : ''} 
            onClick={() => setFilter('active')}
          >
            In Progress ({courses.filter(c => c.status === 'active').length})
          </button>
          <button 
            className={filter === 'completed' ? 'active' : ''} 
            onClick={() => setFilter('completed')}
          >
            Completed ({courses.filter(c => c.status === 'completed').length})
          </button>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No courses found</h3>
            <p>Start learning by enrolling in courses</p>
            <Link href="/courses" className="btn-browse">Browse Courses</Link>
          </div>
        ) : (
          <div className="courses-grid">
            {filteredCourses.map((course) => (
              <div key={course._id} className="course-card">
                <div className="course-thumbnail">
                  <img src={course.thumbnail || '/default-course.png'} alt={course.title} />
                  <div className="course-badge">{course.level}</div>
                </div>
                <div className="course-body">
                  <div className="course-category">{course.category}</div>
                  <h3>{course.title}</h3>
                  <p className="course-description">{course.description}</p>
                  <div className="course-meta">
                    <span>👨‍🏫 {course.instructor}</span>
                    <span>📅 {new Date(course.enrollmentDate).toLocaleDateString()}</span>
                  </div>
                  <div className="progress-section">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${course.progress}%` }}></div>
                    </div>
                    <span className="progress-text">{course.progress}% Complete</span>
                  </div>
                  <Link href={`/my-courses/${course._id}`} className="btn-continue">
                    {course.progress === 0 ? 'Start Learning' : 'Continue Learning'} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
