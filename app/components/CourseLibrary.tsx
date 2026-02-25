'use client';

import { useState } from 'react';

interface Course {
  id: string;
  title: string;
  category: string;
  instructor: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  enrolledStudents: number;
  completionRate: number;
  createdAt: string;
  updatedAt: string;
  duration?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  tags?: string[];
  thumbnail?: string;
}

interface CourseLibraryProps {
  courses: Course[];
  isLoading: boolean;
  onEditCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => void;
  onRefresh: () => void;
}

export default function CourseLibrary({ courses, isLoading, onEditCourse, onDeleteCourse, onRefresh }: CourseLibraryProps) {
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredCourses = courses.filter(course => {
    const matchesFilter = filter === 'all' || course.status === filter;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.instructor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      published: 'course-status course-status-published',
      draft: 'course-status course-status-draft',
      archived: 'course-status course-status-archived'
    };
    return statusClasses[status as keyof typeof statusClasses] || 'course-status course-status-draft';
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner': return '#10b981';
      case 'intermediate': return '#f59e0b';
      case 'advanced': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const stats = {
    all: courses.length,
    published: courses.filter(c => c.status === 'published').length,
    draft: courses.filter(c => c.status === 'draft').length,
    archived: courses.filter(c => c.status === 'archived').length,
  };

  if (isLoading) {
    return (
      <div className="course-loading">
        Loading courses...
      </div>
    );
  }

  return (
    <div className="course-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button 
            className={filter === 'all' ? 'course-nav-item-active' : 'course-nav-item'}
            onClick={() => setFilter('all')}
          >
            All Courses ({stats.all})
          </button>
          <button 
            className={filter === 'published' ? 'course-nav-item-active' : 'course-nav-item'}
            onClick={() => setFilter('published')}
          >
            Published ({stats.published})
          </button>
          <button 
            className={filter === 'draft' ? 'course-nav-item-active' : 'course-nav-item'}
            onClick={() => setFilter('draft')}
          >
            Drafts ({stats.draft})
          </button>
          <button 
            className={filter === 'archived' ? 'course-nav-item-active' : 'course-nav-item'}
            onClick={() => setFilter('archived')}
          >
            Archived ({stats.archived})
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ 
              position: 'absolute', 
              left: '0.75rem', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#9ca3af',
              fontSize: '0.875rem'
            }}>🔍</span>
            <input 
              type="text" 
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="course-form-input"
              style={{ paddingLeft: '2.5rem', minWidth: '200px' }}
            />
          </div>
          
          <div style={{ display: 'flex', border: '1px solid #d1d5db', borderRadius: '6px' }}>
            <button 
              className={viewMode === 'grid' ? 'course-btn course-btn-primary course-btn-sm' : 'course-btn course-btn-secondary course-btn-sm'}
              onClick={() => setViewMode('grid')}
              style={{ borderRadius: '6px 0 0 6px', border: 'none' }}
            >
              ⊞
            </button>
            <button 
              className={viewMode === 'list' ? 'course-btn course-btn-primary course-btn-sm' : 'course-btn course-btn-secondary course-btn-sm'}
              onClick={() => setViewMode('list')}
              style={{ borderRadius: '0 6px 6px 0', border: 'none' }}
            >
              ☰
            </button>
          </div>
          
          <button className="course-btn course-btn-secondary course-btn-sm" onClick={onRefresh}>
            ↻
          </button>
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="course-empty">
          <div className="course-empty-icon">📚</div>
          <h3 className="course-empty-title">No courses found</h3>
          <p className="course-empty-description">Create your first course to get started</p>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'course-grid' : 'course-list'}>
          {filteredCourses.map((course) => (
            <div key={course.id} className="course-card">
              {course.thumbnail && (
                <div className="course-image-preview" style={{ marginBottom: '1rem' }}>
                  <img 
                    src={course.thumbnail} 
                    alt={course.title} 
                  />
                </div>
              )}
              <div className="course-card-header">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ flex: 1 }}>
                    <h3 className="course-card-title">{course.title}</h3>
                    <span className={getStatusBadge(course.status)}>
                      {course.status}
                    </span>
                  </div>
                  <div className="course-card-actions">
                    <button 
                      className="course-btn course-btn-secondary course-btn-sm"
                      onClick={() => onEditCourse(course)}
                      title="Edit course"
                    >
                      ✏️
                    </button>
                    <button 
                      className="course-btn course-btn-danger course-btn-sm"
                      onClick={() => onDeleteCourse(course.id)}
                      title="Delete course"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>

              <div className="course-card-content">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.875rem' }}>👨‍🏫</span>
                  <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>{course.instructor}</span>
                </div>
                
                <p className="course-description">{course.description}</p>
                
                <div className="course-meta">
                  <span className="course-meta-item">{course.category}</span>
                  {course.difficulty && (
                    <span 
                      className="course-meta-item"
                      style={{ color: getDifficultyColor(course.difficulty) }}
                    >
                      {course.difficulty}
                    </span>
                  )}
                  {course.duration && (
                    <span className="course-meta-item">⏱️ {course.duration}</span>
                  )}
                </div>

                {course.tags && course.tags.length > 0 && (
                  <div className="course-tags">
                    {course.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="course-tag">
                        {tag}
                      </span>
                    ))}
                    {course.tags.length > 3 && (
                      <span style={{ 
                        background: '#f3f4f6', 
                        color: '#6b7280', 
                        padding: '0.25rem 0.75rem', 
                        borderRadius: '12px', 
                        fontSize: '0.75rem' 
                      }}>
                        +{course.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="course-card-footer">
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem' }}>
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.375rem',
                    color: '#3b82f6',
                    fontWeight: '600'
                  }}>
                    👥 {course.enrolledStudents} {course.enrolledStudents === 1 ? 'student' : 'students'}
                  </span>
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.375rem',
                    color: '#10b981',
                    fontWeight: '600'
                  }}>
                    📊 {course.completionRate}% completion
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                  Updated {new Date(course.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}