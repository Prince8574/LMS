'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import './course-player.css'

interface Module {
  _id: string
  title: string
  lectures: Lecture[]
}

interface Lecture {
  _id: string
  title: string
  type: string
  duration: number
  isCompleted: boolean
}

interface CourseData {
  course: {
    _id: string
    title: string
    description: string
    instructor: string
    thumbnail?: string
  }
  modules: Module[]
  progress: number
}

export default function CoursePlayerPage() {
  const router = useRouter()
  const params = useParams()
  const courseId = params.id as string

  const [data, setData] = useState<CourseData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('studentToken')
    if (!token) {
      router.push('/login')
      return
    }
    fetchCourseContent()
  }, [courseId])

  const fetchCourseContent = async () => {
    try {
      const token = localStorage.getItem('studentToken')
      const response = await fetch(`/api/student/courses/${courseId}/content`, {
        headers: { 'Authorization': `Bearer ${token}` },
      })

      if (response.ok) {
        const result = await response.json()
        setData(result.data)
        if (result.data.modules.length > 0 && result.data.modules[0].lectures.length > 0) {
          setSelectedLecture(result.data.modules[0].lectures[0])
        }
      }
    } catch (err) {
      console.error('Error fetching course content:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkComplete = async (lectureId: string) => {
    try {
      const token = localStorage.getItem('studentToken')
      await fetch(`/api/student/lectures/${lectureId}/complete`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      })
      fetchCourseContent()
    } catch (err) {
      console.error('Error marking complete:', err)
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading course...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="error-container">
        <p>Course not found</p>
        <Link href="/my-courses">← Back to My Courses</Link>
      </div>
    )
  }

  return (
    <div className="course-player">
      <div className="player-header">
        <Link href="/my-courses" className="back-btn">← Back to My Courses</Link>
        <h1>{data.course.title}</h1>
        <div className="progress-info">
          <span>{data.progress}% Complete</span>
        </div>
      </div>

      <div className="player-content">
        <div className="main-content">
          {selectedLecture ? (
            <>
              <div className="video-player">
                {selectedLecture.type === 'video' ? (
                  <div className="video-placeholder">
                    <div className="play-icon">▶️</div>
                    <p>Video Player</p>
                    <p className="video-title">{selectedLecture.title}</p>
                  </div>
                ) : (
                  <div className="document-viewer">
                    <div className="doc-icon">📄</div>
                    <p>Document Viewer</p>
                    <p className="doc-title">{selectedLecture.title}</p>
                  </div>
                )}
              </div>

              <div className="lecture-info">
                <h2>{selectedLecture.title}</h2>
                <div className="lecture-meta">
                  <span>⏱️ {selectedLecture.duration} min</span>
                  <span>📝 {selectedLecture.type}</span>
                </div>
                <button 
                  onClick={() => handleMarkComplete(selectedLecture._id)}
                  className={`btn-complete ${selectedLecture.isCompleted ? 'completed' : ''}`}
                >
                  {selectedLecture.isCompleted ? '✓ Completed' : 'Mark as Complete'}
                </button>
              </div>
            </>
          ) : (
            <div className="no-lecture">
              <p>Select a lecture to start learning</p>
            </div>
          )}
        </div>

        <div className="sidebar-content">
          <div className="course-progress">
            <h3>Course Progress</h3>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${data.progress}%` }}></div>
            </div>
            <p>{data.progress}% Complete</p>
          </div>

          <div className="modules-list">
            <h3>Course Content</h3>
            {data.modules.map((module, moduleIndex) => (
              <div key={module._id} className="module-item">
                <div className="module-header">
                  <span className="module-number">{moduleIndex + 1}</span>
                  <h4>{module.title}</h4>
                </div>
                <div className="lectures-list">
                  {module.lectures.map((lecture, lectureIndex) => (
                    <div
                      key={lecture._id}
                      className={`lecture-item ${selectedLecture?._id === lecture._id ? 'active' : ''} ${lecture.isCompleted ? 'completed' : ''}`}
                      onClick={() => setSelectedLecture(lecture)}
                    >
                      <span className="lecture-icon">
                        {lecture.isCompleted ? '✓' : lectureIndex + 1}
                      </span>
                      <div className="lecture-details">
                        <p>{lecture.title}</p>
                        <span>{lecture.duration} min</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
