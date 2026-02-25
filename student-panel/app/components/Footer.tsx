'use client'

import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="student-footer">
      <div className="footer-content">
        <div className="footer-section">
          <h4>LearnSync</h4>
          <p>Your journey to knowledge starts here</p>
        </div>
        <div className="footer-section">
          <h4>Quick Links</h4>
          <Link href="/">Dashboard</Link>
          <Link href="/courses">Browse Courses</Link>
          <Link href="/my-courses">My Courses</Link>
        </div>
        <div className="footer-section">
          <h4>Support</h4>
          <Link href="/support">Help Center</Link>
          <Link href="/support">Contact Us</Link>
        </div>
        <div className="footer-section">
          <h4>Legal</h4>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2024 LearnSync. All rights reserved.</p>
      </div>
    </footer>
  )
}
