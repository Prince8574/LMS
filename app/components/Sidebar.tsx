'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import '../styles/sidebar.css';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    // Clear authentication data
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    
    // Redirect to login
    router.push('/login');
  };

  return (
    <aside className={"sidebar"}>
      <div className={"profile"}>
        <div className={"avatar"}>SA</div>
        <div>
          <div className={"name"}>Sarah Admin</div>
          <div className={"role"}>Super Administrator</div>
        </div>
      </div>

      <nav className={"nav"}>
        <div className={"groupLabel"}>Overview</div>
        <Link 
          href="/dashboard" 
          className={pathname === '/dashboard' ? "linkActive" : "link"}
        >
          <span className={"icon"}>⊞</span>Dashboard
        </Link>
        <Link href="/analytics" className={pathname === '/analytics' ? "linkActive" : "link"}>
          <span className={"icon"}>↗</span>Analytics
        </Link>

        <div className={"groupLabel"}>Content</div>
        <Link 
          href="/courses" 
          className={pathname === '/courses' ? "linkActive" : "link"}
        >
          <span className={"icon"}>◫</span>Courses
        </Link>
        <Link href="/media" className={pathname === '/media' ? "linkActive" : "link"}>
          <span className={"icon"}>▶</span>Media Library
        </Link>
        <Link href="/assessments" className={pathname === '/assessments' ? "linkActive" : "link"}>
          <span className={"icon"}>✎</span>Assessments
        </Link>

        <div className={"groupLabel"}>People</div>
        <Link 
          href="/students" 
          className={pathname === '/students' ? "linkActive" : "link"}
        >
          <span className={"icon"}>⊕</span>Students
        </Link>
        <Link href="/instructors" className={pathname === '/instructors' ? "linkActive" : "link"}>
          <span className={"icon"}>◎</span>Instructors
        </Link>

        <div className={"groupLabel"}>System</div>
        <Link href="/sync" className={pathname === '/sync' ? "linkActive" : "link"}>
          <span className={"icon"}>↻</span>Offline Sync
          <span className={"badge"}>23</span>
        </Link>
        <Link 
          href="/settings" 
          className={pathname === '/settings' ? "linkActive" : "link"}
        >
          <span className={"icon"}>◈</span>Settings
        </Link>
      </nav>

      <div className={"footer"}>
        <button onClick={handleLogout} className={"logoutBtn"}>
          <span className={"icon"}>⎋</span>Logout
        </button>
      </div>
    </aside>
  );
}

