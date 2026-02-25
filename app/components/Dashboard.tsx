'use client';

import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [recentEnrollments, setRecentEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardStats();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch('/api/dashboard/stats');
      const data = await response.json();
      
      if (data.success) {
        setStats(data.data.stats);
        setRecentEnrollments(data.data.recentEnrollments || []);
      } else {
        setError('Failed to load dashboard data');
      }
    } catch (err) {
      setError('Error loading dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="error">
          <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</span>
          <h3>{error}</h3>
          <button className="syncBtn" onClick={fetchDashboardStats}>Try Again</button>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="dashboard">
        <div className="error">No data available</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Welcome Header */}
      <div className="dashboard-welcome">
        <div>
          <h1>Welcome back, Admin! 👋</h1>
          <p>Here's what's happening with your learning platform today</p>
        </div>
        <button 
          className="btn-refresh" 
          onClick={fetchDashboardStats}
          title="Refresh Dashboard"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Sync Status Banner */}
      <div className="syncBanner">
        <div className="syncLeft">
          <div className="syncDot"></div>
          <div>
            <strong>System Status: All Systems Operational</strong>
            <p>Last sync: {stats.syncStatus.lastSync} · {stats.syncStatus.devicesConnected} devices connected · {stats.syncStatus.itemsQueued} items queued</p>
          </div>
        </div>
        <button className="syncBtn">⚡ Force Sync</button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-students">
          <div className="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Total Students</div>
            <div className="stat-value">{stats.totalStudents.toLocaleString()}</div>
            <div className="stat-change positive">↑ +{stats.totalStudentsChange} this month</div>
          </div>
        </div>

        <div className="stat-card stat-courses">
          <div className="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Active Courses</div>
            <div className="stat-value">{stats.activeCourses}</div>
            <div className="stat-change positive">↑ +{stats.activeCoursesChange} new courses</div>
          </div>
        </div>

        <div className="stat-card stat-completion">
          <div className="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Completion Rate</div>
            <div className="stat-value">{stats.completionRate}%</div>
            <div className="stat-change positive">↑ +{stats.completionRateChange}% improvement</div>
          </div>
        </div>

        <div className="stat-card stat-offline">
          <div className="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Offline Sessions</div>
            <div className="stat-value">{stats.offlineSessions.toLocaleString()}</div>
            <div className="stat-change warning">{stats.offlineSessionsPending} pending sync</div>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="dashboard-grid">
        {/* Recently Enrolled Students - Left */}
        {recentEnrollments.length > 0 && (
          <div className="recent-section">
            <div className="section-header">
              <h2>🎓 Recently Enrolled</h2>
              <p>Latest enrollments</p>
            </div>
            <div className="enrollments-list">
              {recentEnrollments.slice(0, 5).map((enrollment: any) => (
                <div key={enrollment.id} className="enrollment-card-compact">
                  <div className="enrollment-student">
                    <div 
                      className="student-avatar-sm" 
                      style={{ background: enrollment.studentColor }}
                    >
                      {enrollment.studentAvatar}
                    </div>
                    <div className="student-info">
                      <div className="student-name">{enrollment.studentName}</div>
                      <div className="student-email">{enrollment.studentEmail}</div>
                    </div>
                  </div>
                  <div className="enrollment-course-compact">
                    <div className="course-name-sm">{enrollment.courseName}</div>
                    <span className="enrollment-time-sm">{enrollment.timeAgo}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Student Activity - Right */}
        <div className="activity-section">
          <div className="section-header">
            <h2>📊 Recent Activity</h2>
            <p>Student engagement</p>
          </div>
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-icon activity-login">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                  <polyline points="10 17 15 12 10 7"></polyline>
                  <line x1="15" y1="12" x2="3" y2="12"></line>
                </svg>
              </div>
              <div className="activity-content">
                <div className="activity-text">
                  <strong>Sarah Johnson</strong> logged in
                </div>
                <div className="activity-time">2 minutes ago</div>
              </div>
            </div>

            <div className="activity-item">
              <div className="activity-icon activity-complete">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <div className="activity-content">
                <div className="activity-text">
                  <strong>Mike Wilson</strong> completed <span className="activity-course">React Basics</span>
                </div>
                <div className="activity-time">15 minutes ago</div>
              </div>
            </div>

            <div className="activity-item">
              <div className="activity-icon activity-enroll">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                </svg>
              </div>
              <div className="activity-content">
                <div className="activity-text">
                  <strong>Emma Davis</strong> enrolled in <span className="activity-course">Python Advanced</span>
                </div>
                <div className="activity-time">1 hour ago</div>
              </div>
            </div>

            <div className="activity-item">
              <div className="activity-icon activity-progress">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <div className="activity-content">
                <div className="activity-text">
                  <strong>John Smith</strong> started <span className="activity-course">Data Science</span>
                </div>
                <div className="activity-time">2 hours ago</div>
              </div>
            </div>

            <div className="activity-item">
              <div className="activity-icon activity-complete">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <div className="activity-content">
                <div className="activity-text">
                  <strong>Lisa Anderson</strong> completed quiz in <span className="activity-course">JavaScript</span>
                </div>
                <div className="activity-time">3 hours ago</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
