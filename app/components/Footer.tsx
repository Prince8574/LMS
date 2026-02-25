'use client'

import Link from 'next/link'
import '../styles/footer.css'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="appFooter">
      <div className="footerContainer">
        {/* Top Section */}
        <div className="footerTop">
          <div className="footerColumn">
            <div className="footerLogo">
              <span className="footerLogoIcon">📚</span>
              <span className="footerLogoText">
                Learn<span className="footerLogoAccent">Sync</span>
              </span>
            </div>
            <p className="footerDescription">
              The most powerful offline-first Learning Management System designed for educational institutions worldwide.
            </p>
            <div className="footerSocial">
              <a href="#" className="socialLink" title="Twitter">
                <span>🐦</span>
              </a>
              <a href="#" className="socialLink" title="LinkedIn">
                <span>💼</span>
              </a>
              <a href="#" className="socialLink" title="GitHub">
                <span>💻</span>
              </a>
              <a href="#" className="socialLink" title="YouTube">
                <span>📺</span>
              </a>
            </div>
          </div>

          <div className="footerColumn">
            <h4 className="footerTitle">Platform</h4>
            <ul className="footerLinks">
              <li><Link href="/dashboard">Dashboard</Link></li>
              <li><Link href="/courses">Courses</Link></li>
              <li><Link href="/students">Students</Link></li>
              <li><Link href="/media">Media Library</Link></li>
              <li><Link href="/analytics">Analytics</Link></li>
            </ul>
          </div>

          <div className="footerColumn">
            <h4 className="footerTitle">Resources</h4>
            <ul className="footerLinks">
              <li><Link href="/docs">Documentation</Link></li>
              <li><Link href="/api">API Reference</Link></li>
              <li><Link href="/guides">Guides & Tutorials</Link></li>
              <li><Link href="/community">Community</Link></li>
              <li><Link href="/changelog">Changelog</Link></li>
            </ul>
          </div>

          <div className="footerColumn">
            <h4 className="footerTitle">Support</h4>
            <ul className="footerLinks">
              <li><Link href="/help">Help Center</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
              <li><Link href="/status">System Status</Link></li>
              <li><Link href="/feedback">Send Feedback</Link></li>
              <li><Link href="/report">Report Issue</Link></li>
            </ul>
          </div>

          <div className="footerColumn">
            <h4 className="footerTitle">Legal</h4>
            <ul className="footerLinks">
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms of Service</Link></li>
              <li><Link href="/security">Security</Link></li>
              <li><Link href="/compliance">Compliance</Link></li>
              <li><Link href="/licenses">Licenses</Link></li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="footerDivider"></div>

        {/* Bottom Section */}
        <div className="footerBottom">
          <div className="footerCopyright">
            <p>© {currentYear} LearnSync LMS. All rights reserved.</p>
            <p className="footerVersion">Version 1.0.0 • Build 2024.02</p>
          </div>

          <div className="footerBadges">
            <div className="footerBadge">
              <span className="badgeIcon">⚡</span>
              <span className="badgeText">Offline-First</span>
            </div>
            <div className="footerBadge">
              <span className="badgeIcon">🔒</span>
              <span className="badgeText">Secure</span>
            </div>
            <div className="footerBadge">
              <span className="badgeIcon">🌍</span>
              <span className="badgeText">Global</span>
            </div>
          </div>

          <div className="footerLanguage">
            <button className="languageBtn">
              <span>🌐</span>
              <span>English</span>
              <span>▼</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
