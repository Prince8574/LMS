'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AuthenticatedLayout from '../../components/AuthenticatedLayout';
import '../../styles/student-detail.css';

interface EnrolledCourse {
  id: string;
  title: string;
  thumbnail: string;
  progress: number;
  status: 'in_progress' | 'completed' | 'not_started';
  enrolledDate: string;
  lastAccessed: string;
  completedLessons: number;
  totalLessons: number;
  timeSpent: string;
  grade?: number;
}

interface StudentDetail {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  joinedDate: string;
  lastActive: string;
  status: 'active' | 'offline' | 'at_risk' | 'blocked' | 'suspended';
  totalCourses: number;
  completedCourses: number;
  averageProgress: number;
  totalTimeSpent: string;
  device: string;
  location?: string;
  enrolledCourses: EnrolledCourse[];
}

export default function StudentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const studentId = params?.id as string;
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'courses' | 'activity' | 'performance'>('courses');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [availableCourses, setAvailableCourses] = useState<any[]>([]);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (studentId) {
      fetchStudentDetails();
    }
  }, [studentId]);

  const fetchAvailableCourses = async () => {
    try {
      const response = await fetch('/api/courses?status=published');
      const data = await response.json();
      
      if (data.success && data.courses) {
        // Filter out already enrolled courses
        const enrolledIds = student?.enrolledCourses.map(c => c.id) || [];
        const available = data.courses.filter((c: any) => !enrolledIds.includes(c.id));
        setAvailableCourses(available);
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  const handleEnrollClick = () => {
    fetchAvailableCourses();
    setShowEnrollModal(true);
  };

  const handleEnrollInCourse = async (courseId: string) => {
    if (!student) return;
    
    setEnrolling(true);
    try {
      const response = await fetch(`/api/students/${studentId}/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ course_id: courseId })
      });

      const data = await response.json();

      if (data.success) {
        alert('✓ Student enrolled successfully!');
        setShowEnrollModal(false);
        // Refresh student details
        await fetchStudentDetails();
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Failed to enroll student:', error);
      alert('❌ Failed to enroll student');
    } finally {
      setEnrolling(false);
    }
  };

  const fetchStudentDetails = async () => {
    try {
      const response = await fetch(`/api/students/${studentId}`);
      const data = await response.json();

      if (data.success && data.data && data.data.student) {
        setStudent(data.data.student);
      } else if (data.success && data.student) {
        setStudent(data.student);
      } else {
        console.error('Failed to load student:', data.error || 'Unknown error');
        setStudent(null);
      }
    } catch (error) {
      console.error('Failed to fetch student details:', error);
      setStudent(null);
    } finally {
      setLoading(false);
    }
  };


  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = Math.floor((now.getTime() - time.getTime()) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return `${Math.floor(diff / 86400)} days ago`;
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      active: { text: 'Active', class: 'status-active' },
      offline: { text: 'Offline', class: 'status-offline' },
      at_risk: { text: 'At Risk', class: 'status-at-risk' },
      blocked: { text: 'Blocked', class: 'status-blocked' },
      suspended: { text: 'Suspended', class: 'status-suspended' }
    };
    return badges[status as keyof typeof badges] || badges.active;
  };

  const getCourseStatusBadge = (status: string) => {
    const badges = {
      in_progress: { text: 'In Progress', class: 'course-status-progress' },
      completed: { text: 'Completed', class: 'course-status-completed' },
      not_started: { text: 'Not Started', class: 'course-status-not-started' }
    };
    return badges[status as keyof typeof badges] || badges.in_progress;
  };

  const handleBlockStudent = async () => {
    if (!student) return;
    
    const action = student.status === 'blocked' ? 'unblock' : 'block';
    const confirmMsg = action === 'block' 
      ? 'Are you sure you want to block this student? They will not be able to access any courses.'
      : 'Are you sure you want to unblock this student?';
    
    if (confirm(confirmMsg)) {
      try {
        const response = await fetch(`/api/students/${studentId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action,
            status: action === 'block' ? 'blocked' : 'active'
          })
        });

        const data = await response.json();

        if (data.success) {
          setStudent({
            ...student,
            status: action === 'block' ? 'blocked' : 'active'
          });
          alert(`✓ Student ${action}ed successfully!`);
        } else {
          throw new Error(data.error);
        }
      } catch (error) {
        console.error(`Failed to ${action} student:`, error);
        alert(`❌ Failed to ${action} student`);
      }
    }
    setShowActionMenu(false);
  };

  const handleSuspendStudent = async () => {
    if (!student) return;
    
    if (confirm('Are you sure you want to suspend this student? They will have limited access.')) {
      try {
        const response = await fetch(`/api/students/${studentId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action: 'suspend',
            status: 'suspended'
          })
        });

        const data = await response.json();

        if (data.success) {
          setStudent({
            ...student,
            status: 'suspended'
          });
          alert('✓ Student suspended successfully!');
        } else {
          throw new Error(data.error);
        }
      } catch (error) {
        console.error('Failed to suspend student:', error);
        alert('❌ Failed to suspend student');
      }
    }
    setShowActionMenu(false);
  };

  const handleDeleteStudent = async () => {
    if (!student) return;
    
    const confirmText = `⚠️ CRITICAL WARNING ⚠️

This will permanently delete:
• Student account
• All enrollments (${student.totalCourses} courses)
• Progress data
• Certificates
• Activity logs
• Support tickets
• Uploaded files

This action CANNOT be undone!

Type "DELETE" to confirm:`;
    
    const userInput = prompt(confirmText);
    
    if (userInput === 'DELETE') {
      try {
        setShowActionMenu(false);
        
        // Call API to delete student
        const response = await fetch(`/api/students/${studentId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        const data = await response.json();

        if (data.success) {
          alert(`✓ Student deleted successfully!\n\nDeleted records:\n• ${data.data.deletedRecords.enrollments} enrollments\n• ${data.data.deletedRecords.progressRecords} progress records\n• ${data.data.deletedRecords.certificates} certificates\n• ${data.data.deletedRecords.activityLogs} activity logs\n• ${data.data.deletedRecords.supportTickets} support tickets\n• ${data.data.deletedRecords.uploadedFiles} uploaded files`);
          router.push('/students');
        } else {
          throw new Error(data.error || 'Failed to delete student');
        }
      } catch (error) {
        console.error('Failed to delete student:', error);
        alert('❌ Failed to delete student. Please try again.');
      }
    } else if (userInput !== null) {
      alert('Deletion cancelled. You must type "DELETE" to confirm.');
    }
  };

  if (loading) {
    return (
      <AuthenticatedLayout>
        <div className="student-detail-loading">
          <div className="spinner"></div>
          <p>Loading student details...</p>
        </div>
      </AuthenticatedLayout>
    );
  }

  if (!student) {
    return (
      <AuthenticatedLayout>
        <div className="student-detail-error">
          <span className="error-icon">❌</span>
          <h2>Student not found</h2>
          <p>The student you're looking for doesn't exist.</p>
          <button onClick={() => router.push('/students')} className="btn-back">
            ← Back to Students
          </button>
        </div>
      </AuthenticatedLayout>
    );
  }

  const statusBadge = getStatusBadge(student.status);

  return (
    <AuthenticatedLayout>
      <div className="student-detail-container">
        {/* Header */}
        <div className="student-detail-header">
          <button onClick={() => router.push('/students')} className="btn-back-small">
            ← Back to Students
          </button>
        </div>

        {/* Student Profile Card */}
        <div className="profile-header-actions">
          <div className="profile-main">
            <div className="profile-avatar-large">
              {student.avatar ? (
                <img src={student.avatar} alt={student.name} />
              ) : (
                student.name.split(' ').map(n => n[0]).join('')
              )}
            </div>
            <div className="profile-info">
              <div className="profile-header-row">
                <h1>{student.name}</h1>
                <span className={`status-badge ${statusBadge.class}`}>
                  {statusBadge.text}
                </span>
              </div>
              <p className="profile-email">📧 {student.email}</p>
              {student.phone && <p className="profile-phone">📱 {student.phone}</p>}
              <div className="profile-meta">
                <span>📅 Joined {new Date(student.joinedDate).toLocaleDateString()}</span>
                <span>•</span>
                <span>🕐 Last active {getTimeAgo(student.lastActive)}</span>
                <span>•</span>
                <span>📍 {student.location || 'Unknown'}</span>
              </div>
            </div>
          </div>

          {/* Action Menu */}
          <div className="profile-actions">
            <button 
              className="btn-action-menu"
              onClick={() => setShowActionMenu(!showActionMenu)}
            >
              ⋮
            </button>
            {showActionMenu && (
              <div className="action-dropdown">
                <button 
                  className="action-item"
                  onClick={handleBlockStudent}
                >
                  {student.status === 'blocked' ? '✓ Unblock Student' : '🚫 Block Student'}
                </button>
                <button 
                  className="action-item"
                  onClick={handleSuspendStudent}
                >
                  ⏸️ Suspend Student
                </button>
                <div className="action-divider"></div>
                <button 
                  className="action-item action-danger"
                  onClick={handleDeleteStudent}
                >
                  🗑️ Delete Student
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="profile-stats">
          <div className="stat-item">
            <span className="stat-value">{student.totalCourses}</span>
            <span className="stat-label">Enrolled Courses</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{student.completedCourses}</span>
            <span className="stat-label">Completed</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{student.averageProgress}%</span>
            <span className="stat-label">Avg Progress</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{student.totalTimeSpent}</span>
            <span className="stat-label">Time Spent</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="student-tabs-wrapper">
          <div className="student-tabs">
            <button 
              className={activeTab === 'courses' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('courses')}
            >
              📚 Enrolled Courses ({student.totalCourses})
            </button>
            <button 
              className={activeTab === 'activity' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('activity')}
            >
              📊 Activity
            </button>
            <button 
              className={activeTab === 'performance' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('performance')}
            >
              🎯 Performance
            </button>
          </div>

          {activeTab === 'courses' && (
            <div className="view-toggle">
              <button 
                className="btn-enroll-course"
                onClick={handleEnrollClick}
              >
                + Enroll in Course
              </button>
              <button 
                className={viewMode === 'grid' ? 'view-btn active' : 'view-btn'}
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                ⊞
              </button>
              <button 
                className={viewMode === 'list' ? 'view-btn active' : 'view-btn'}
                onClick={() => setViewMode('list')}
                title="List View"
              >
                ☰
              </button>
            </div>
          )}
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'courses' && (
            <div className="tab-content">
              {student.enrolledCourses.length > 0 ? (
                <div className={viewMode === 'grid' ? 'courses-grid' : 'courses-list'}>
                  {student.enrolledCourses.map((course) => {
                    const courseBadge = getCourseStatusBadge(course.status);
                    return (
                      <div key={course.id} className="course-card">
                        <div className="course-card-thumbnail">
                          {course.thumbnail ? (
                            <img src={course.thumbnail} alt={course.title} />
                          ) : (
                            <div className="course-thumbnail-placeholder">
                              📚
                            </div>
                          )}
                          <span className={`course-status-badge ${courseBadge.class}`}>
                            {courseBadge.text}
                          </span>
                        </div>
                        <div className="course-card-body">
                          <h3 className="course-card-title">{course.title}</h3>
                          
                          <div className="course-progress-section">
                            <div className="course-progress-bar">
                              <div 
                                className="course-progress-fill"
                                style={{ width: `${course.progress}%` }}
                              ></div>
                            </div>
                            <div className="course-progress-text">{course.progress}%</div>
                          </div>
                          
                          <div className="course-meta">
                            <span className="course-meta-item">📖 {course.completedLessons}/{course.totalLessons}</span>
                            <span className="course-meta-item">⏱️ {course.timeSpent}</span>
                            {course.grade && <span className="course-meta-item">🎯 {course.grade}%</span>}
                          </div>
                          
                          <div className="course-last-accessed">
                            Last accessed {getTimeAgo(course.lastAccessed)}
                          </div>
                          
                          <div className="course-card-footer">
                            <button 
                              className="btn-view-course"
                              onClick={() => router.push(`/courses/${course.id}`)}
                            >
                              View Course →
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-courses-state">
                  <span className="icon">📚</span>
                  <h3>No Enrolled Courses</h3>
                  <p>This student hasn't enrolled in any courses yet.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="tab-content-empty">
              <p>Activity tracking coming soon...</p>
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="tab-content-empty">
              <p>Performance analytics coming soon...</p>
            </div>
          )}
        </div>

        {/* Enrollment Modal */}
        {showEnrollModal && (
          <div className="modal-overlay" onClick={() => setShowEnrollModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Enroll {student.name} in Course</h2>
                <button 
                  className="modal-close"
                  onClick={() => setShowEnrollModal(false)}
                >
                  ✕
                </button>
              </div>
              <div className="modal-body">
                {availableCourses.length > 0 ? (
                  <div className="available-courses-list">
                    {availableCourses.map((course) => (
                      <div key={course.id} className="available-course-item">
                        <div className="course-info">
                          <div className="course-thumbnail-small">
                            {course.thumbnail ? (
                              <img src={course.thumbnail} alt={course.title} />
                            ) : (
                              <div className="thumbnail-placeholder">📚</div>
                            )}
                          </div>
                          <div className="course-details">
                            <h3>{course.title}</h3>
                            <p>{course.description || 'No description available'}</p>
                            <div className="course-meta-small">
                              <span>📖 {course.modules?.length || 0} modules</span>
                              <span>•</span>
                              <span>⏱️ {course.duration || 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                        <button
                          className="btn-enroll-action"
                          onClick={() => handleEnrollInCourse(course.id)}
                          disabled={enrolling}
                        >
                          {enrolling ? 'Enrolling...' : 'Enroll'}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-available-courses">
                    <span className="icon">📚</span>
                    <p>No available courses to enroll</p>
                    <small>Student is already enrolled in all published courses</small>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthenticatedLayout>
  );
}
