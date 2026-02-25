'use client';

import { useState } from 'react';
import AuthenticatedLayout from '../components/AuthenticatedLayout';
import '../styles/help.css';

export default function HelpPage() {
  const [activeCategory, setActiveCategory] = useState<string>('getting-started');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: '🚀',
      articles: [
        {
          title: 'Platform Overview',
          description: 'Learn about LearnSync LMS features and capabilities',
          readTime: '5 min',
          link: '#'
        },
        {
          title: 'Admin Dashboard Guide',
          description: 'Navigate and understand your admin dashboard',
          readTime: '8 min',
          link: '#'
        },
        {
          title: 'Initial Setup Checklist',
          description: 'Complete these steps to get your platform ready',
          readTime: '10 min',
          link: '#'
        }
      ]
    },
    {
      id: 'course-management',
      title: 'Course Management',
      icon: '📚',
      articles: [
        {
          title: 'Creating Your First Course',
          description: 'Step-by-step guide to course creation',
          readTime: '12 min',
          link: '#'
        },
        {
          title: 'Course Builder Features',
          description: 'Explore all course builder tools and options',
          readTime: '15 min',
          link: '#'
        },
        {
          title: 'Publishing & Unpublishing Courses',
          description: 'Manage course visibility and availability',
          readTime: '5 min',
          link: '#'
        },
        {
          title: 'Course Analytics & Tracking',
          description: 'Monitor course performance and student progress',
          readTime: '10 min',
          link: '#'
        }
      ]
    },
    {
      id: 'student-management',
      title: 'Student Management',
      icon: '👥',
      articles: [
        {
          title: 'Adding Students',
          description: 'Individual and bulk student enrollment',
          readTime: '7 min',
          link: '#'
        },
        {
          title: 'Student Progress Tracking',
          description: 'Monitor and analyze student performance',
          readTime: '10 min',
          link: '#'
        },
        {
          title: 'Managing At-Risk Students',
          description: 'Identify and support struggling students',
          readTime: '8 min',
          link: '#'
        },
        {
          title: 'Student Communication',
          description: 'Best practices for student engagement',
          readTime: '6 min',
          link: '#'
        }
      ]
    },
    {
      id: 'media-library',
      title: 'Media Library',
      icon: '🎬',
      articles: [
        {
          title: 'Uploading Media Files',
          description: 'Supported formats and upload guidelines',
          readTime: '5 min',
          link: '#'
        },
        {
          title: 'Organizing Media',
          description: 'Tags, categories, and search features',
          readTime: '7 min',
          link: '#'
        },
        {
          title: 'Media Storage & Limits',
          description: 'Understanding storage quotas and optimization',
          readTime: '6 min',
          link: '#'
        }
      ]
    },
    {
      id: 'settings',
      title: 'Settings & Configuration',
      icon: '⚙️',
      articles: [
        {
          title: 'Platform Settings Overview',
          description: 'Configure general platform settings',
          readTime: '10 min',
          link: '#'
        },
        {
          title: 'Security & Authentication',
          description: 'Set up 2FA, SSO, and security policies',
          readTime: '12 min',
          link: '#'
        },
        {
          title: 'Appearance Customization',
          description: 'Brand colors, logos, and themes',
          readTime: '8 min',
          link: '#'
        },
        {
          title: 'Notification Preferences',
          description: 'Configure email, push, and SMS alerts',
          readTime: '6 min',
          link: '#'
        }
      ]
    },
    {
      id: 'advanced',
      title: 'Advanced Features',
      icon: '🔧',
      articles: [
        {
          title: 'API Integration',
          description: 'Connect external tools and services',
          readTime: '20 min',
          link: '#'
        },
        {
          title: 'Custom Reports',
          description: 'Create and schedule custom analytics reports',
          readTime: '15 min',
          link: '#'
        },
        {
          title: 'Automation & Workflows',
          description: 'Set up automated tasks and triggers',
          readTime: '18 min',
          link: '#'
        },
        {
          title: 'Data Export & Backup',
          description: 'Export data and manage backups',
          readTime: '10 min',
          link: '#'
        }
      ]
    }
  ];

  const quickLinks = [
    { title: 'Video Tutorials', icon: '🎥', link: '#', color: '#ef4444' },
    { title: 'API Documentation', icon: '📖', link: '#', color: '#3b82f6' },
    { title: 'Community Forum', icon: '💬', link: '#', color: '#8b5cf6' },
    { title: 'Support Tickets', icon: '🎫', link: '/tickets', color: '#ec4899' },
    { title: 'Contact Support', icon: '📧', link: '/support', color: '#10b981' },
    { title: 'Feature Requests', icon: '💡', link: '#', color: '#f59e0b' }
  ];

  const activeContent = categories.find(cat => cat.id === activeCategory);

  return (
    <AuthenticatedLayout>
      <div className="help-container">
        <div className="help-header">
          <div>
            <h1>Admin Help Center</h1>
            <p>Everything you need to manage your learning platform</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="help-search">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input 
              type="text"
              placeholder="Search for help articles, guides, tutorials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Quick Links */}
        <div className="quick-links">
          <h3>Quick Access</h3>
          <div className="quick-links-grid">
            {quickLinks.map((link, idx) => (
              <a 
                key={idx}
                href={link.link}
                className="quick-link-card"
                style={{ borderLeftColor: link.color }}
              >
                <span className="quick-link-icon" style={{ color: link.color }}>
                  {link.icon}
                </span>
                <span className="quick-link-title">{link.title}</span>
                <span className="quick-link-arrow">→</span>
              </a>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="help-content">
          {/* Sidebar */}
          <div className="help-sidebar">
            <h3>Categories</h3>
            <div className="category-list">
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={activeCategory === category.id ? 'category-item active' : 'category-item'}
                  onClick={() => setActiveCategory(category.id)}
                >
                  <span className="category-icon">{category.icon}</span>
                  <span className="category-title">{category.title}</span>
                  <span className="category-count">{category.articles.length}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Articles */}
          <div className="help-articles">
            <div className="articles-header">
              <h2>
                <span className="articles-icon">{activeContent?.icon}</span>
                {activeContent?.title}
              </h2>
              <p>{activeContent?.articles.length} articles</p>
            </div>

            <div className="articles-grid">
              {activeContent?.articles.map((article, idx) => (
                <a key={idx} href={article.link} className="article-card">
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                  <div className="article-meta">
                    <span className="read-time">📖 {article.readTime} read</span>
                    <span className="article-arrow">→</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="help-cta">
          <div className="cta-content">
            <h3>Still need help?</h3>
            <p>Our support team is here to assist you with any questions</p>
            <div className="cta-buttons">
              <a href="/support" className="cta-btn primary">
                Contact Support
              </a>
              <a href="#" className="cta-btn secondary">
                Schedule a Demo
              </a>
            </div>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
