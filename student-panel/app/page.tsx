'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Footer from './components/Footer'
import './home.css'

interface DashboardData {
  student: {
    name: string
    studentId: string
    avatar?: string
    email: string
  }
  stats: {
    enrolledCourses: number
    completedCourses: number
    inProgressCourses: number
    averageProgress: number
  }
  enrolledCourses: Array<{
    _id: string
    title: string
    thumbnail?: string
    progress: number
    status: string
    instructor: string
  }>
  upcomingAssignments: Array<{
    _id: string
    title: string
    courseName: string
    dueDate: string
    status: string
  }>
  recentGrades: Array<{
    _id: string
    assignmentName: string
    courseName: string
    grade: number
    maxGrade: number
  }>
  announcements: Array<{
    _id: string
    title: string
    message: string
    date: string
  }>
}

export default function Home() {
  const router = useRouter()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('studentToken')
    if (!token) {
      router.push('/login')
      return
    }

    fetchDashboardData()
    
    // Auto-refresh every 30 seconds to show new enrollments
    const interval = setInterval(() => {
      fetchDashboardData()
    }, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('studentToken')
      const response = await fetch('/api/student/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const result = await response.json()
        setData(result.data)
        setError('')
      } else {
        const errorData = await response.json()
        console.error('Dashboard API error:', errorData)
        
        // If token is invalid, clear storage and redirect to login
        if (response.status === 401) {
          localStorage.removeItem('studentToken')
          localStorage.removeItem('studentUser')
          router.push('/login')
          return
        }
        
        setError(errorData.message || 'Failed to load dashboard')
      }
    } catch (err: any) {
      console.error('Dashboard fetch error:', err)
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="dashboard-error">
        <p>{error || 'Failed to load dashboard'}</p>
        <button onClick={fetchDashboardData} className="retry-btn">Retry</button>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      <Header />

      <div className="dashboard-main">
        <Sidebar />

        <main className="dashboard-content">
          {/* Welcome Section */}
          <section className="welcome-section">
            <div className="welcome-text">
              <h1>Welcome back, {data.student.name}! 👋</h1>
              <p>Student ID: {data.student.studentId}</p>
            </div>
            <div className="quick-stats">
              <div className="stat-card">
                <div className="stat-icon">📚</div>
                <div className="stat-info">
                  <div className="stat-value">{data.stats.enrolledCourses}</div>
                  <div className="stat-label">Enrolled</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏳</div>
                <div className="stat-info">
                  <div className="stat-value">{data.stats.inProgressCourses}</div>
                  <div className="stat-label">In Progress</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-info">
                  <div className="stat-value">{data.stats.completedCourses}</div>
                  <div className="stat-label">Completed</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📈</div>
                <div className="stat-info">
                  <div className="stat-value">{data.stats.averageProgress}%</div>
                  <div className="stat-label">Avg Progress</div>
                </div>
              </div>
            </div>
          </section>

          {/* Enrolled Courses */}
          <section className="section">
            <div className="section-header">
              <h2>📚 My Courses</h2>
              <Link href="/my-courses" className="view-all">View All →</Link>
            </div>
            {data.enrolledCourses.length > 0 ? (
              <div className="courses-grid">
                {data.enrolledCourses.slice(0, 3).map((course) => (
                  <div key={course._id} className="course-card">
                    <div className="course-thumbnail">
                      <img src={course.thumbnail || '/default-course.png'} alt={course.title} />
                    </div>
                    <div className="course-info">
                      <h3>{course.title}</h3>
                      <p className="course-instructor">👨‍🏫 {course.instructor}</p>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${course.progress}%` }}></div>
                      </div>
                      <div className="progress-text">{course.progress}% Complete</div>
                      <Link href={`/my-courses/${course._id}`} className="btn-continue">
                        Continue Learning
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p>📚 You haven't enrolled in any courses yet</p>
                <Link href="/courses" className="btn-primary">Browse Courses</Link>
              </div>
            )}
          </section>

          {/* Two Column Layout */}
          <div className="two-column">
            {/* Upcoming Assignments */}
            <section className="section">
              <div className="section-header">
                <h2>📝 Upcoming Assignments</h2>
                <Link href="/assignments" className="view-all">View All →</Link>
              </div>
              <div className="assignments-list">
                {data.upcomingAssignments.slice(0, 4).map((assignment) => (
                  <div key={assignment._id} className="assignment-item">
                    <div className="assignment-icon">📄</div>
                    <div className="assignment-info">
                      <h4>{assignment.title}</h4>
                      <p className="assignment-course">{assignment.courseName}</p>
                      <p className="assignment-due">Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
                    </div>
                    <span className={`status-badge ${assignment.status}`}>
                      {assignment.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Recent Grades */}
            <section className="section">
              <div className="section-header">
                <h2>🎯 Recent Grades</h2>
                <Link href="/grades" className="view-all">View All →</Link>
              </div>
              <div className="grades-list">
                {data.recentGrades.slice(0, 4).map((grade) => (
                  <div key={grade._id} className="grade-item">
                    <div className="grade-icon">📊</div>
                    <div className="grade-info">
                      <h4>{grade.assignmentName}</h4>
                      <p className="grade-course">{grade.courseName}</p>
                    </div>
                    <div className="grade-score">
                      <span className="score">{grade.grade}</span>
                      <span className="max">/{grade.maxGrade}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Announcements */}
          <section className="section">
            <div className="section-header">
              <h2>📢 Announcements</h2>
            </div>
            <div className="announcements-list">
              {data.announcements.slice(0, 3).map((announcement) => (
                <div key={announcement._id} className="announcement-item">
                  <div className="announcement-icon">📣</div>
                  <div className="announcement-content">
                    <h4>{announcement.title}</h4>
                    <p>{announcement.message}</p>
                    <span className="announcement-date">
                      {new Date(announcement.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      <Footer />
    </div>
  )
}
