'use client';

import { useEffect, useState } from 'react';

export default function StudentActivity() {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const response = await fetch('/api/activity');
      const data = await response.json();
      
      if (data.success) {
        setActivities(data.data.activities);
      }
    } catch (err) {
      console.error('Error loading activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatLastActive = (lastActive: string): string => {
    if (!lastActive) return 'N/A';
    
    const date = new Date(lastActive);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="activity">
        <h2>Recent Student Activity</h2>
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="activity">
      <div className="header">
        <h2>Recent Student Activity</h2>
        <div className="actions">
          <div className="search">
            <span>🔍</span>
            <input type="text" placeholder="Search students..." />
          </div>
          <button className="filterBtn">Filter ▼</button>
        </div>
      </div>

      <div className="table">
        <div className="tableHeader">
          <div className="colStudent">STUDENT</div>
          <div className="colCourse">COURSE</div>
          <div className="colProgress">PROGRESS</div>
          <div className="colActive">LAST ACTIVE</div>
          <div className="colSync">SYNC</div>
          <div className="colStatus">STATUS</div>
        </div>

        {activities.map((activity, index) => (
          <div key={index} className="tableRow">
            <div className="colStudent">
              <div className="avatar" style={{ background: activity.color || '#2563eb' }}>
                {activity.initials}
              </div>
              <span>{activity.student_name}</span>
            </div>
            <div className="colCourse">{activity.course_name || 'N/A'}</div>
            <div className="colProgress">
              <div className="progressBar">
                <div 
                  className="progressFill" 
                  style={{ 
                    width: `${activity.progress || 0}%`,
                    background: (activity.progress || 0) >= 80 ? '#16a34a' : (activity.progress || 0) >= 50 ? '#2563eb' : '#dc2626'
                  }}
                ></div>
              </div>
              <span>{activity.progress || 0}%</span>
            </div>
            <div className="colActive">{formatLastActive(activity.last_active)}</div>
            <div className="colSync">
              <span className={`badge badge${activity.sync_status?.replace(' ', '')}`}>
                {activity.sync_status === 'Synced' && '✓ '}
                {activity.sync_status === 'Failed' && '✗ '}
                {activity.sync_status === 'Pending' && '⟳ '}
                {activity.sync_status}
              </span>
            </div>
            <div className="colStatus">
              <span className={`status status${activity.status?.replace(' ', '')}`}>
                {activity.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


