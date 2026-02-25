// Client-side auth utilities
// TODO: Replace with proper authentication context

export function getCurrentUserId(): string {
  // For now, return a hardcoded ID
  // In production, this should come from:
  // - localStorage/sessionStorage
  // - Auth context/provider
  // - JWT token
  // - Session cookie
  
  // Try to get from localStorage first
  if (typeof window !== 'undefined') {
    const userId = localStorage.getItem('userId');
    if (userId) return userId;
  }
  
  // Fallback to default admin user
  return '6998679c45b4ab225cd31225';
}

export function setCurrentUserId(userId: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('userId', userId);
  }
}

export function clearCurrentUserId(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('userId');
  }
}
