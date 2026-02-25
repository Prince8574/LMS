'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import './courses.css'

interface Course {
  _id: string
  title: string
  description: string
  thumbnail?: string
  instructor: string
  category: string
  difficulty: string
  duration: string
  enrolledStudents: number
  completionRate: number
  tags: string[]
  isEnrolled: boolean
}

export default function CoursesPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')

  useEffect(() => {
    const token = localStorage.getItem('studentToken')
    if (!token) {
      router.push('/login')
      return
    }
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('studentToken')
      const response = await fetch('/api/student/courses', {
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

  const handleEnroll = async (courseId: string) => {
    console.log('🎯 Enrollment initiated for course:', courseId);
    
    try {
      const token = localStorage.getItem('studentToken');
      console.log('🔑 Token exists:', !!token);
      
      if (!token) {
        alert('Please login first');
        router.push('/login');
        return;
      }

      console.log('📡 Making API call to:', `/api/student/courses/${courseId}/enroll`);
      
      const response = await fetch(`/api/student/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });

      console.log('📊 Response status:', response.status);
      const result = await response.json();
      console.log('📦 Response data:', result);

      if (response.ok) {
        console.log('✅ Enrollment successful');
        fetchCourses();
        alert('Successfully enrolled!');
      } else {
        console.error('❌ Enrollment failed:', result.message);
        alert(result.message || 'Enrollment failed');
      }
    } catch (err) {
      console.error('❌ Error during enrollment:', err);
      alert('Something went wrong');
    }
  }

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(search.toLowerCase()) ||
                         course.description.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || course.category === categoryFilter
    const matchesDifficulty = difficultyFilter === 'all' || course.difficulty === difficultyFilter
    return matchesSearch && matchesCategory && matchesDifficulty
  })

  const categories = ['all', ...Array.from(new Set(courses.map(c => c.category)))]
  const difficulties = ['all', 'beginner', 'intermediate', 'advanced']

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading courses...</p>
      </div>
    )
  }

  return (
    <div className="courses-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-left">
            <h1>🔍 Browse Courses</h1>
          </div>
          
          <div className="header-right">
            <div className="search-filters">
              <input
                type="text"
                placeholder="🔍 Search courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="page-content">
        <Link href="/" className="back-btn">← Back to Home</Link>
        
        <div className="filters-row">
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="filter-select"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select 
            value={difficultyFilter} 
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="filter-select"
          >
            {difficulties.map(difficulty => (
              <option key={difficulty} value={difficulty}>
                {difficulty === 'all' ? 'All Levels' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
              </option>
            ))}
          </select>
        </div>
        
        <div className="results-info">
          <p>Showing {filteredCourses.length} courses</p>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No courses found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="courses-grid">
            {filteredCourses.map((course) => (
              <div key={course._id} className="course-card">
                <div className="course-thumbnail">
                  <img src={course.thumbnail || '/default-course.png'} alt={course.title} />
                  <div className="course-badge">{course.difficulty}</div>
                  {course.isEnrolled && <div className="enrolled-badge">✓ Enrolled</div>}
                </div>
                <div className="course-body">
                  <div className="course-category">{course.category}</div>
                  <h3>{course.title}</h3>
                  <p className="course-description">{course.description}</p>
                  <div className="course-meta">
                    <span>👨‍🏫 {course.instructor}</span>
                    <span>⏱️ {course.duration}</span>
                    <span>👥 {course.enrolledStudents}</span>
                  </div>
                  <div className="course-footer">
                    <div className="course-info">
                      {course.completionRate}% completion
                    </div>
                    {course.isEnrolled ? (
                      <Link href={`/my-courses/${course._id}`} className="btn-enrolled">
                        Go to Course →
                      </Link>
                    ) : (
                      <button 
                        onClick={() => handleEnroll(course._id)} 
                        className="btn-enroll"
                      >
                        Enroll Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
