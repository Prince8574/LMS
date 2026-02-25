'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AuthenticatedLayout from '../components/AuthenticatedLayout';
import '../styles/students.css';

interface Student {
  id: number;
  name: string;
  email: string;
  courses: number;
  progress: number;
  device?: string;
  status?: string;
}

export default function StudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [recentEnrollments, setRecentEnrollments] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    fetchStudents();
    fetchRecentEnrollments();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchRecentEnrollments();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch('/api/students');
      const data = await response.json();
      // Handle both response formats
      setStudents(data.data?.students || data.students || []);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      setStudents([]);
    }
  };

  const fetchRecentEnrollments = async () => {
    try {
      const response = await fetch('/api/students/recent-enrollments?limit=5');
      const data = await response.json();
      if (data.success) {
        setRecentEnrollments(data.enrollments || []);
      }
    } catch (error) {
      console.error('Failed to fetch recent enrollments:', error);
    }
  };

  const displayStudents = students;

  // Calculate actual stats from displayed students
  const stats = {
    all: displayStudents.length,
    active: displayStudents.filter((s: any) => (s.status || 'Active').toLowerCase() === 'active').length,
    offline: displayStudents.filter((s: any) => (s.status || '').toLowerCase() === 'offline').length,
    atRisk: displayStudents.filter((s: any) => (s.status || '').toLowerCase() === 'at risk').length,
    completed: displayStudents.filter((s: any) => s.progress === 100).length,
  };

  const getStatusClass = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active': return "statusActive";
      case 'offline': return "statusOffline";
      case 'at risk': return "statusAtRisk";
      default: return "statusActive";
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return '#10b981';
    if (progress >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setShowFilterDropdown(false);
  };

  const sortedStudents = [...displayStudents].sort((a: any, b: any) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];
    
    if (sortBy === 'name') {
      aVal = a.name.toLowerCase();
      bVal = b.name.toLowerCase();
    }
    
    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const filteredStudents = sortedStudents.filter((student: any) => {
    // Search filter
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    let matchesStatus = true;
    if (filter !== 'all') {
      const studentStatus = (student.status || 'Active').toLowerCase();
      
      switch (filter) {
        case 'active':
          matchesStatus = studentStatus === 'active';
          break;
        case 'offline':
          matchesStatus = studentStatus === 'offline';
          break;
        case 'atRisk':
          matchesStatus = studentStatus === 'at risk';
          break;
        case 'completed':
          matchesStatus = student.progress === 100;
          break;
        default:
          matchesStatus = true;
      }
    }
    
    return matchesSearch && matchesStatus;
  });

  return (
    <AuthenticatedLayout>
      <div className="students-container">
        <main className="students-main">
        <div className="header">
          <div>
            <h1>Students</h1>
            <p>Manage enrolled students and track progress</p>
          </div>
        </div>

        <div className="students-layout">
          <div className="students-content">
            <div className="filters">
              <button 
                className={filter === 'all' ? "filterActive" : "filter"}
                onClick={() => setFilter('all')}
              >
                All ({stats.all.toLocaleString()})
              </button>
              <button 
                className={filter === 'active' ? "filterActive" : "filter"}
                onClick={() => setFilter('active')}
              >
                Active ({stats.active.toLocaleString()})
              </button>
              <button 
                className={filter === 'offline' ? "filterActive" : "filter"}
                onClick={() => setFilter('offline')}
              >
                Offline Now ({stats.offline})
              </button>
              <button 
                className={filter === 'atRisk' ? "filterActive" : "filter"}
                onClick={() => setFilter('atRisk')}
              >
                At Risk ({stats.atRisk})
              </button>
              <button 
                className={filter === 'completed' ? "filterActive" : "filter"}
                onClick={() => setFilter('completed')}
              >
                Completed ({stats.completed})
              </button>
            </div>

            <div className="tableCard">
              <div className="tableHeader">
                <h2>
                  {filter === 'all' ? 'All Students' : 
                   filter === 'active' ? 'Active Students' :
                   filter === 'offline' ? 'Offline Students' :
                   filter === 'atRisk' ? 'At Risk Students' :
                   'Completed Students'}
                  <span style={{ color: '#9ca3af', fontWeight: 500, fontSize: '0.875rem', marginLeft: '0.75rem' }}>
                    ({filteredStudents.length})
                  </span>
                </h2>
                <div className="tableActions">
                  <div className="searchBox">
                    <span className="searchIcon">🔍</span>
                    <input 
                      type="text" 
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="searchInput"
                    />
                  </div>
                  <div className="filterDropdownWrapper">
                    <button 
                      className="filterBtn"
                      onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                    >
                      Sort: {sortBy === 'name' ? 'Name' : sortBy === 'progress' ? 'Progress' : sortBy === 'courses' ? 'Courses' : 'Name'} {sortOrder === 'asc' ? '↑' : '↓'}
                    </button>
                    {showFilterDropdown && (
                      <div className="filterDropdownMenu">
                        <div className="filterDropdownHeader">Sort By</div>
                        <button 
                          className={`filterDropdownItem ${sortBy === 'name' ? 'active' : ''}`}
                          onClick={() => handleSort('name')}
                        >
                          <span>📝</span>
                          <span>Name</span>
                          {sortBy === 'name' && <span className="sortIndicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
                        </button>
                        <button 
                          className={`filterDropdownItem ${sortBy === 'progress' ? 'active' : ''}`}
                          onClick={() => handleSort('progress')}
                        >
                          <span>📊</span>
                          <span>Progress</span>
                          {sortBy === 'progress' && <span className="sortIndicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
                        </button>
                        <button 
                          className={`filterDropdownItem ${sortBy === 'courses' ? 'active' : ''}`}
                          onClick={() => handleSort('courses')}
                        >
                          <span>📚</span>
                          <span>Courses</span>
                          {sortBy === 'courses' && <span className="sortIndicator">{sortOrder === 'asc' ? '↑' : '↓'}</span>}
                        </button>
                        <div className="filterDropdownDivider"></div>
                        <button 
                          className="filterDropdownItem"
                          onClick={() => {
                            setSortBy('name');
                            setSortOrder('asc');
                            setShowFilterDropdown(false);
                          }}
                        >
                          <span>🔄</span>
                          <span>Reset</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <table className="table">
                <thead>
                  <tr>
                    <th>NAME</th>
                    <th>EMAIL</th>
                    <th>ENROLLED</th>
                    <th>AVG PROGRESS</th>
                    <th>DEVICE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student: any) => (
                      <tr 
                        key={student.id}
                        onClick={() => router.push(`/students/${student.id}`)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>
                          <div className="nameCell">
                            <div 
                              className="avatar"
                              style={{ background: student.color || '#4f46e5' }}
                            >
                              {student.avatar || student.name.split(' ').map((n: string) => n[0]).join('')}
                            </div>
                            <span>{student.name}</span>
                          </div>
                        </td>
                        <td className="emailCell">{student.email}</td>
                        <td>{student.courses} {student.courses === 1 ? 'course' : 'courses'}</td>
                        <td>
                          <div className="progressCell">
                            <div className="progressBar">
                              <div 
                                className="progressFill"
                                style={{ 
                                  width: `${student.progress}%`,
                                  background: getProgressColor(student.progress)
                                }}
                              ></div>
                            </div>
                            <span>{student.progress}%</span>
                          </div>
                        </td>
                        <td>
                          <span className="deviceBadge">
                            📱 {student.device || 'Unknown'}
                          </span>
                        </td>
                        <td>
                          <span className={getStatusClass(student.status || 'Active')}>
                            {student.status || 'Active'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                          <span style={{ fontSize: '3rem' }}>👥</span>
                          <h3 style={{ margin: 0, color: '#e5e7eb' }}>No Students Found</h3>
                          <p style={{ margin: 0, color: '#9ca3af' }}>
                            {searchQuery ? 'Try adjusting your search or filters' : 'No students available'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recently Enrolled Sidebar */}
          <aside className="recent-students-sidebar">
            <div className="recent-header">
              <h3>Recently Enrolled</h3>
              <span className="recent-badge">New</span>
            </div>
            
            <div className="recent-list">
              {recentEnrollments.length > 0 ? (
                recentEnrollments.map((enrollment: any) => (
                  <div 
                    key={enrollment.id}
                    className="recent-student-card"
                    onClick={() => router.push(`/students/${enrollment.studentId}`)}
                  >
                    <div 
                      className="recent-avatar"
                      style={{ background: enrollment.studentColor || '#4f46e5' }}
                    >
                      {enrollment.studentAvatar}
                    </div>
                    <div className="recent-info">
                      <h4>{enrollment.studentName}</h4>
                      <p className="recent-course">📚 {enrollment.courseName}</p>
                      <span className="recent-time">{enrollment.timeAgo}</span>
                    </div>
                    <div className="recent-badge-new">NEW</div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#9ca3af' }}>
                  <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>📚</span>
                  <p style={{ margin: 0, fontSize: '0.875rem' }}>No recent enrollments</p>
                </div>
              )}
            </div>

            {recentEnrollments.length > 0 && (
              <button 
                className="view-all-btn"
                onClick={() => router.push('/dashboard')}
              >
                View All Enrollments →
              </button>
            )}
          </aside>
        </div>
      </main>
    </div>
    </AuthenticatedLayout>
  );
}


