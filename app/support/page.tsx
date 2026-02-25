'use client';

import { useState } from 'react';
import AuthenticatedLayout from '../components/AuthenticatedLayout';
import '../styles/support.css';

export default function SupportPage() {
  const [activeTab, setActiveTab] = useState<'contact' | 'faq' | 'tickets'>('contact');
  const [formData, setFormData] = useState({
    subject: '',
    category: 'technical',
    priority: 'medium',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      alert('Support ticket submitted successfully! We\'ll get back to you soon.');
      setFormData({
        subject: '',
        category: 'technical',
        priority: 'medium',
        message: ''
      });
      setSubmitting(false);
    }, 1000);
  };

  const faqs = [
    {
      category: 'Getting Started',
      questions: [
        {
          q: 'How do I create a new course?',
          a: 'Navigate to the Courses page and click the "+ New Course" button. Fill in the course details, add modules, and publish when ready.'
        },
        {
          q: 'How do I add students to my platform?',
          a: 'Go to the Students page and click "+ Add Student". You can add students individually or use the "Bulk Import" feature to upload multiple students at once.'
        },
        {
          q: 'Can I customize the platform appearance?',
          a: 'Yes! Go to Settings > Appearance to customize brand colors, upload your logo, and adjust theme settings.'
        }
      ]
    },
    {
      category: 'Technical Issues',
      questions: [
        {
          q: 'Why can\'t I upload media files?',
          a: 'Check that your file size is under 50MB and the format is supported (MP4, PDF, JPG, PNG). Also ensure you have sufficient storage space.'
        },
        {
          q: 'How do I reset my password?',
          a: 'Go to Settings > Security and click "Change Password". You\'ll need to enter your current password and choose a new one.'
        },
        {
          q: 'The platform is running slowly, what should I do?',
          a: 'Try clearing your browser cache, checking your internet connection, or using a different browser. If issues persist, contact support.'
        }
      ]
    },
    {
      category: 'Account & Billing',
      questions: [
        {
          q: 'How do I upgrade my plan?',
          a: 'Contact our sales team at sales@learnsync.com or use the "Upgrade" button in your account settings.'
        },
        {
          q: 'Can I export my data?',
          a: 'Yes, you can export course data, student records, and analytics from the respective pages using the export buttons.'
        },
        {
          q: 'How do I cancel my subscription?',
          a: 'Go to Settings > Danger Zone and follow the cancellation process. Your data will be retained for 30 days.'
        }
      ]
    }
  ];

  const tickets = [
    {
      id: 'TKT-001',
      subject: 'Unable to upload video files',
      status: 'open',
      priority: 'high',
      created: '2 hours ago',
      lastUpdate: '1 hour ago'
    },
    {
      id: 'TKT-002',
      subject: 'Question about student analytics',
      status: 'in_progress',
      priority: 'medium',
      created: '1 day ago',
      lastUpdate: '3 hours ago'
    },
    {
      id: 'TKT-003',
      subject: 'Feature request: Bulk email',
      status: 'resolved',
      priority: 'low',
      created: '3 days ago',
      lastUpdate: '2 days ago'
    }
  ];

  return (
    <AuthenticatedLayout>
      <div className="support-container">
        <div className="support-header">
          <div>
            <h1>Help & Support</h1>
            <p>Get help with LearnSync LMS</p>
          </div>
        </div>

        <div className="support-tabs">
          <button 
            className={activeTab === 'contact' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('contact')}
          >
            📧 Contact Support
          </button>
          <button 
            className={activeTab === 'faq' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('faq')}
          >
            ❓ FAQ
          </button>
          <button 
            className={activeTab === 'tickets' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('tickets')}
          >
            🎫 My Tickets
          </button>
        </div>

        <div className="support-content">
          {activeTab === 'contact' && (
            <div className="contact-section">
              <div className="contact-grid">
                <div className="contact-form-wrapper">
                  <h2>Submit a Support Ticket</h2>
                  <p>Fill out the form below and we'll get back to you as soon as possible.</p>

                  <form onSubmit={handleSubmit} className="support-form">
                    <div className="form-group">
                      <label>Subject *</label>
                      <input 
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                        placeholder="Brief description of your issue"
                        required
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Category *</label>
                        <select 
                          value={formData.category}
                          onChange={(e) => setFormData({...formData, category: e.target.value})}
                        >
                          <option value="technical">Technical Issue</option>
                          <option value="billing">Billing & Account</option>
                          <option value="feature">Feature Request</option>
                          <option value="bug">Bug Report</option>
                          <option value="other">Other</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Priority *</label>
                        <select 
                          value={formData.priority}
                          onChange={(e) => setFormData({...formData, priority: e.target.value})}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Message *</label>
                      <textarea 
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        placeholder="Describe your issue in detail..."
                        rows={6}
                        required
                      />
                    </div>

                    <button type="submit" className="submit-btn" disabled={submitting}>
                      {submitting ? 'Submitting...' : 'Submit Ticket'}
                    </button>
                  </form>
                </div>

                <div className="contact-info">
                  <div className="info-card">
                    <div className="info-icon">📧</div>
                    <h3>Email Support</h3>
                    <p>support@learnsync.com</p>
                    <span className="info-note">Response within 24 hours</span>
                  </div>

                  <div className="info-card">
                    <div className="info-icon">💬</div>
                    <h3>Live Chat</h3>
                    <p>Available Mon-Fri</p>
                    <span className="info-note">9 AM - 6 PM EST</span>
                    <button className="chat-btn">Start Chat</button>
                  </div>

                  <div className="info-card">
                    <div className="info-icon">📖</div>
                    <h3>Documentation</h3>
                    <p>Browse our guides</p>
                    <span className="info-note">Self-service help</span>
                    <button className="docs-btn">View Docs</button>
                  </div>

                  <div className="info-card">
                    <div className="info-icon">🎥</div>
                    <h3>Video Tutorials</h3>
                    <p>Watch and learn</p>
                    <span className="info-note">Step-by-step guides</span>
                    <button className="video-btn">Watch Videos</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="faq-section">
              <div className="faq-header">
                <h2>Frequently Asked Questions</h2>
                <p>Find quick answers to common questions</p>
              </div>

              {faqs.map((category, idx) => (
                <div key={idx} className="faq-category">
                  <h3 className="category-title">{category.category}</h3>
                  <div className="faq-list">
                    {category.questions.map((faq, qIdx) => (
                      <details key={qIdx} className="faq-item">
                        <summary className="faq-question">{faq.q}</summary>
                        <div className="faq-answer">{faq.a}</div>
                      </details>
                    ))}
                  </div>
                </div>
              ))}

              <div className="faq-footer">
                <p>Can't find what you're looking for?</p>
                <button 
                  className="contact-support-btn"
                  onClick={() => setActiveTab('contact')}
                >
                  Contact Support
                </button>
              </div>
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="tickets-section">
              <div className="tickets-header">
                <h2>My Support Tickets</h2>
                <button className="new-ticket-btn" onClick={() => setActiveTab('contact')}>
                  + New Ticket
                </button>
              </div>

              <div className="tickets-redirect-card">
                <div className="redirect-icon">🎫</div>
                <h3>View All Support Tickets</h3>
                <p>Manage and reply to all student support tickets in the dedicated Tickets section.</p>
                <a href="/tickets" className="goto-tickets-btn">
                  Go to Tickets Dashboard →
                </a>
              </div>

              <div className="tickets-preview">
                <h3>Recent Tickets</h3>
                <div className="tickets-list">
                  {tickets.map((ticket) => (
                    <div key={ticket.id} className="ticket-card">
                      <div className="ticket-header">
                        <div>
                          <span className="ticket-id">{ticket.id}</span>
                          <h3 className="ticket-subject">{ticket.subject}</h3>
                        </div>
                        <span className={`ticket-status status-${ticket.status}`}>
                          {ticket.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="ticket-meta">
                        <span className={`ticket-priority priority-${ticket.priority}`}>
                          {ticket.priority} priority
                        </span>
                        <span className="ticket-time">Created {ticket.created}</span>
                        <span className="ticket-time">Updated {ticket.lastUpdate}</span>
                      </div>
                      <a href="/tickets" className="view-ticket-btn">View in Tickets Dashboard →</a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
