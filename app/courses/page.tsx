'use client';

import { useState, useEffect } from 'react';
import AuthenticatedLayout from '../components/AuthenticatedLayout';
import CourseBuilder from '../components/CourseBuilder';
import CourseLibrary from '../components/CourseLibrary';
import styles from './courses.module.css';

interface Course {
  id: string;
  title: string;
  category: string;
  instructor: string;
  description: string;
  modules: Module[];
  status: 'draft' | 'published' | 'archived';
  enrolledStudents: number;
  completionRate: number;
  createdAt: string;
  updatedAt: string;
  thumbnail?: string;
  duration?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  tags?: string[];
}

interface Module {
  id: string;
  title: string;
  type: 'video' | 'text' | 'quiz' | 'assignment' | 'interactive';
  content: string;
  duration?: number;
  order: number;
  isCompleted?: boolean;
}

export default function CoursesPage() {
  const [activeTab, setActiveTab] = useState<'library' | 'builder' | 'analytics'>('library');
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      
      const response = await fetch('/api/courses', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-user-id': userId || 'demo-user'
        }
      });
      const data = await response.json();
      
      if (data.success) {
        setCourses(data.courses || []);
      } else {
        console.error('Failed to fetch courses:', data.error);
        setCourses([]);
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      setCourses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCourse = () => {
    setSelectedCourse(null);
    setActiveTab('builder');
  };

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course);
    setActiveTab('builder');
  };

  const handleSaveCourse = async (courseData: Partial<Course>) => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      
      const method = selectedCourse ? 'PUT' : 'POST';
      const url = selectedCourse ? `/api/courses/${selectedCourse.id}` : '/api/courses';
      
      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'x-user-id': userId || 'demo-user'
        },
        body: JSON.stringify(courseData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert(selectedCourse ? 'Course updated successfully!' : 'Course created successfully!');
        await fetchCourses();
        setActiveTab('library');
        setSelectedCourse(null);
      } else {
        alert(data.error || 'Failed to save course');
      }
    } catch (error) {
      console.error('Failed to save course:', error);
      alert('Failed to save course. Please try again.');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      
      const response = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-user-id': userId || 'demo-user'
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert('Course deleted successfully!');
        await fetchCourses();
        if (selectedCourse?.id === courseId) {
          setSelectedCourse(null);
          setActiveTab('library');
        }
      } else {
        alert(data.error || 'Failed to delete course');
      }
    } catch (error) {
      console.error('Failed to delete course:', error);
      alert('Failed to delete course. Please try again.');
    }
  };

  return (
    <AuthenticatedLayout>
      <div className={styles.container}>
        <main className={styles.main}>
          <div className={styles.header}>
            <div>
              <h1>Course Management</h1>
              <p>Create, manage, and track your educational content</p>
            </div>
            <div className={styles.actions}>
              <button className={styles.btnSecondary}>Bulk Import</button>
              <button 
                className={styles.btnPrimary}
                onClick={handleCreateCourse}
              >
                + New Course
              </button>
            </div>
          </div>

          <div className={styles.tabs}>
            <button 
              className={activeTab === 'library' ? styles.tabActive : styles.tab}
              onClick={() => setActiveTab('library')}
            >
              📚 Course Library
            </button>
            <button 
              className={activeTab === 'builder' ? styles.tabActive : styles.tab}
              onClick={() => setActiveTab('builder')}
            >
              🔧 Course Builder
            </button>
            <button 
              className={activeTab === 'analytics' ? styles.tabActive : styles.tab}
              onClick={() => setActiveTab('analytics')}
            >
              📊 Analytics
            </button>
          </div>

          <div className={styles.content}>
            {activeTab === 'library' && (
              <CourseLibrary 
                courses={courses}
                isLoading={isLoading}
                onEditCourse={handleEditCourse}
                onDeleteCourse={handleDeleteCourse}
                onRefresh={fetchCourses}
              />
            )}
            
            {activeTab === 'builder' && (
              <CourseBuilder 
                course={selectedCourse}
                onSave={handleSaveCourse}
                onDelete={selectedCourse ? () => handleDeleteCourse(selectedCourse.id) : undefined}
                onCancel={() => setActiveTab('library')}
              />
            )}
            
            {activeTab === 'analytics' && (
              <div className={styles.analyticsPlaceholder}>
                <h2>Course Analytics</h2>
                <p>Analytics dashboard coming soon...</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </AuthenticatedLayout>
  );
}