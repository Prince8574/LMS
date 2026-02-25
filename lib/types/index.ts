// Type Definitions for LearnSync LMS

export interface User {
  id: number;
  uuid: string;
  email: string;
  name: string;
  role: 'admin' | 'instructor' | 'student';
  avatar_url?: string;
  created_at: Date;
  updated_at: Date;
  last_login?: Date;
  is_active: boolean;
}

export interface Student {
  id: number;
  user_id: number;
  initials: string;
  enrollment_date: Date;
  total_courses: number;
  completed_courses: number;
  overall_progress: number;
  last_active: Date;
  sync_status: 'Synced' | 'Pending' | 'Failed';
  status: 'Active' | 'Offline' | 'Done' | 'At Risk';
  color: string;
  offline_sessions: number;
  created_at: Date;
  updated_at: Date;
}

export interface Instructor {
  id: number;
  user_id: number;
  bio?: string;
  specialization?: string;
  rating: number;
  total_students: number;
  total_courses: number;
  created_at: Date;
  updated_at: Date;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  color: string;
  icon?: string;
  created_at: Date;
}

export interface Course {
  id: number;
  title: string;
  slug: string;
  description?: string;
  category_id: number;
  instructor_id: number;
  thumbnail_url?: string;
  duration_hours?: number;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  total_students: number;
  total_modules: number;
  status: 'active' | 'inactive' | 'draft';
  average_progress: number;
  completion_rate: number;
  rating: number;
  created_at: Date;
  updated_at: Date;
  published_at?: Date;
}

export interface CourseModule {
  id: number;
  course_id: number;
  title: string;
  description?: string;
  content?: string;
  module_order: number;
  duration_minutes?: number;
  module_type: 'video' | 'text' | 'quiz' | 'assignment' | 'resource';
  video_url?: string;
  resource_url?: string;
  is_required: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Enrollment {
  id: number;
  student_id: number;
  course_id: number;
  enrolled_at: Date;
  started_at?: Date;
  completed_at?: Date;
  progress: number;
  status: 'enrolled' | 'in_progress' | 'completed' | 'dropped';
  last_accessed: Date;
  completion_percentage: number;
  modules_completed: number;
  total_time_spent: number;
  grade?: number;
  certificate_issued: boolean;
}

export interface ActivityLog {
  id: number;
  student_id: number;
  course_id?: number;
  activity_type: 'enrolled' | 'started' | 'completed' | 'submitted' | 'viewed' | 'downloaded';
  activity_description?: string;
  module_id?: number;
  timestamp: Date;
  ip_address?: string;
  user_agent?: string;
  session_duration?: number;
}

export interface SyncHistory {
  id: number;
  student_id: number;
  device_id: string;
  sync_timestamp: Date;
  sync_status: 'success' | 'failed' | 'partial';
  items_synced: number;
  items_failed: number;
  duration_ms: number;
  error_message?: string;
  sync_type: 'auto' | 'manual' | 'forced';
  data_size_kb: number;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Dashboard Types
export interface DashboardStats {
  totalStudents: number;
  totalStudentsChange: number;
  activeCourses: number;
  activeCoursesChange: number;
  completionRate: number;
  completionRateChange: number;
  offlineSessions: number;
  offlineSessionsPending: number;
  syncStatus: SyncStatus;
  enrollmentTrends: EnrollmentTrend[];
  categoryDistribution: CategoryDistribution;
}

export interface SyncStatus {
  active: boolean;
  devicesConnected: number;
  lastSync: string;
  nextScheduled: string;
  itemsQueued: number;
}

export interface EnrollmentTrend {
  week: string;
  enrolled: number;
  completed: number;
}

export interface CategoryDistribution {
  science: CategoryStat;
  math: CategoryStat;
  language: CategoryStat;
  other: CategoryStat;
  total: number;
}

export interface CategoryStat {
  count: number;
  percentage: number;
}

// Query Parameters
export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  [key: string]: any;
}
