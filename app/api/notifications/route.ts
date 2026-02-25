import { NextRequest } from 'next/server';
import { ApiResponseHandler } from '@/lib/utils/response';

export const dynamic = 'force-dynamic';

// GET /api/notifications - Get user notifications
export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    // Mock notifications data
    const notifications = [
      {
        id: '1',
        type: 'at_risk',
        title: 'At-Risk Student Alert',
        message: 'John Doe hasn\'t logged in for 7 days',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        read: false,
        icon: '⚠️',
        iconColor: '#ef4444',
        iconBg: '#fef2f2'
      },
      {
        id: '2',
        type: 'course_completion',
        title: 'Course Completed',
        message: 'Sarah Smith completed "Web Development 101"',
        timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        read: false,
        icon: '✓',
        iconColor: '#22c55e',
        iconBg: '#f0fdf4'
      },
      {
        id: '3',
        type: 'sync',
        title: 'Sync Complete',
        message: '23 devices synced successfully',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: true,
        icon: '🔄',
        iconColor: '#3b82f6',
        iconBg: '#eff6ff'
      },
      {
        id: '4',
        type: 'new_enrollment',
        title: 'New Enrollment',
        message: 'Mike Johnson enrolled in "Advanced Mathematics"',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        read: false,
        icon: '👤',
        iconColor: '#8b5cf6',
        iconBg: '#f5f3ff'
      },
      {
        id: '5',
        type: 'system',
        title: 'System Update',
        message: 'New features available in version 2.1.0',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: true,
        icon: '🔔',
        iconColor: '#f59e0b',
        iconBg: '#fef3c7'
      }
    ];

    const unreadCount = notifications.filter(n => !n.read).length;

    return ApiResponseHandler.success({
      notifications,
      unreadCount,
      total: notifications.length
    });
  } catch (error: any) {
    console.error('Notifications fetch error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to fetch notifications');
  }
}

// PUT /api/notifications/:id/read - Mark notification as read
export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return ApiResponseHandler.unauthorized('User ID is required');
    }

    const body = await request.json();
    const { notificationId, markAllRead } = body;

    // Mock implementation
    console.log('Marking notification as read:', notificationId || 'all');

    return ApiResponseHandler.success({ success: true });
  } catch (error: any) {
    console.error('Mark notification read error:', error);
    return ApiResponseHandler.serverError(error.message || 'Failed to mark notification as read');
  }
}
