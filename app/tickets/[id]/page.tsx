'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AuthenticatedLayout from '../../components/AuthenticatedLayout';
import '../../styles/ticket-detail.css';

interface Message {
  id: string;
  sender: 'student' | 'admin';
  senderName: string;
  senderAvatar?: string;
  message: string;
  timestamp: string;
  attachments?: string[];
}

interface Ticket {
  id: string;
  ticketNumber: string;
  studentName: string;
  studentEmail: string;
  subject: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  internalNotes: string;
}

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params?.id as string;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyMessage, setReplyMessage] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [showInternalNotes, setShowInternalNotes] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (ticketId) {
      fetchTicketDetails();
    }
  }, [ticketId]);

  const fetchTicketDetails = async () => {
    try {
      // Mock data - replace with actual API call
      const mockTicket: Ticket = {
        id: ticketId,
        ticketNumber: `TKT-2024-${ticketId.padStart(3, '0')}`,
        studentName: 'John Doe',
        studentEmail: 'john.doe@student.com',
        subject: 'Cannot access course materials',
        category: 'technical',
        priority: 'high',
        status: 'open',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        messages: [
          {
            id: '1',
            sender: 'student',
            senderName: 'John Doe',
            message: 'Hi, I\'m having trouble accessing the course materials for "Advanced JavaScript". When I click on the lessons, I get an error message saying "Access Denied". I\'ve already paid for the course and my payment was confirmed. Can you please help me resolve this issue?',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
          },
          {
            id: '2',
            sender: 'admin',
            senderName: 'Support Team',
            message: 'Hello John! Thank you for reaching out. I\'ve checked your account and I can see that your payment was processed successfully. However, it looks like there was a delay in activating your course access. I\'ve manually activated it now. Please try accessing the course again and let me know if you still face any issues.',
            timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString()
          },
          {
            id: '3',
            sender: 'student',
            senderName: 'John Doe',
            message: 'Thank you for the quick response! I can now access most of the lessons, but Lesson 5 (Async/Await) still shows the same error. All other lessons are working fine.',
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
          }
        ],
        internalNotes: 'Payment processed on 2024-02-20. Course access activated manually. Need to check Lesson 5 permissions.'
      };

      setTicket(mockTicket);
    } catch (error) {
      console.error('Failed to fetch ticket details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async () => {
    if (!replyMessage.trim() || sending) return;

    setSending(true);
    try {
      // Mock API call - replace with actual API
      const newMessage: Message = {
        id: Date.now().toString(),
        sender: 'admin',
        senderName: 'Support Team',
        message: replyMessage,
        timestamp: new Date().toISOString()
      };

      setTicket(prev => prev ? {
        ...prev,
        messages: [...prev.messages, newMessage],
        updatedAt: new Date().toISOString()
      } : null);

      setReplyMessage('');
    } catch (error) {
      console.error('Failed to send reply:', error);
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      // Mock API call
      setTicket(prev => prev ? { ...prev, status: newStatus as any } : null);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handlePriorityChange = async (newPriority: string) => {
    try {
      // Mock API call
      setTicket(prev => prev ? { ...prev, priority: newPriority as any } : null);
    } catch (error) {
      console.error('Failed to update priority:', error);
    }
  };

  const handleSaveInternalNote = async () => {
    try {
      // Mock API call
      setTicket(prev => prev ? { ...prev, internalNotes: internalNote } : null);
      setShowInternalNotes(false);
    } catch (error) {
      console.error('Failed to save internal note:', error);
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = Math.floor((now.getTime() - time.getTime()) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return `${Math.floor(diff / 86400)} days ago`;
  };

  if (loading) {
    return (
      <AuthenticatedLayout>
        <div className="ticket-detail-loading">
          <div className="spinner"></div>
          <p>Loading ticket details...</p>
        </div>
      </AuthenticatedLayout>
    );
  }

  if (!ticket) {
    return (
      <AuthenticatedLayout>
        <div className="ticket-detail-error">
          <span className="error-icon">❌</span>
          <h2>Ticket not found</h2>
          <p>The ticket you're looking for doesn't exist or has been deleted.</p>
          <button onClick={() => router.push('/tickets')} className="btn-back">
            ← Back to Tickets
          </button>
        </div>
      </AuthenticatedLayout>
    );
  }

  return (
    <AuthenticatedLayout>
      <div className="ticket-detail-container">
        {/* Header */}
        <div className="ticket-detail-header">
          <button onClick={() => router.push('/tickets')} className="btn-back-small">
            ← Back
          </button>
          <div className="ticket-detail-title">
            <h1>{ticket.subject}</h1>
            <span className="ticket-number-large">{ticket.ticketNumber}</span>
          </div>
        </div>

        <div className="ticket-detail-layout">
          {/* Main Content */}
          <div className="ticket-detail-main">
            {/* Ticket Info Card */}
            <div className="ticket-info-card">
              <div className="ticket-info-student">
                <div className="student-avatar-large">
                  {ticket.studentName.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3>{ticket.studentName}</h3>
                  <p>{ticket.studentEmail}</p>
                  <span className="ticket-created">Created {getTimeAgo(ticket.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Conversation Thread */}
            <div className="conversation-thread">
              <h2>Conversation</h2>
              <div className="messages-list">
                {ticket.messages.map((message) => (
                  <div 
                    key={message.id}
                    className={`message-item ${message.sender === 'admin' ? 'message-admin' : 'message-student'}`}
                  >
                    <div className="message-avatar">
                      {message.sender === 'admin' ? '👨‍💼' : ticket.studentName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="message-content">
                      <div className="message-header">
                        <span className="message-sender">{message.senderName}</span>
                        <span className="message-time">{getTimeAgo(message.timestamp)}</span>
                      </div>
                      <div className="message-text">{message.message}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reply Box */}
            <div className="reply-box">
              <h3>Reply to Student</h3>
              <textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder="Type your reply here..."
                rows={5}
              />
              <div className="reply-actions">
                <button 
                  onClick={handleSendReply}
                  disabled={!replyMessage.trim() || sending}
                  className="btn-send-reply"
                >
                  {sending ? 'Sending...' : 'Send Reply'}
                </button>
              </div>
            </div>

            {/* Internal Notes */}
            <div className="internal-notes-section">
              <div className="internal-notes-header">
                <h3>🔒 Internal Notes (Admin Only)</h3>
                <button 
                  onClick={() => {
                    setInternalNote(ticket.internalNotes);
                    setShowInternalNotes(!showInternalNotes);
                  }}
                  className="btn-toggle-notes"
                >
                  {showInternalNotes ? 'Hide' : 'Show'}
                </button>
              </div>
              {showInternalNotes && (
                <div className="internal-notes-content">
                  <textarea
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    placeholder="Add internal notes that only admins can see..."
                    rows={4}
                  />
                  <button onClick={handleSaveInternalNote} className="btn-save-note">
                    Save Note
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="ticket-detail-sidebar">
            {/* Status Card */}
            <div className="sidebar-card">
              <h3>Status</h3>
              <select 
                value={ticket.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="status-select"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {/* Priority Card */}
            <div className="sidebar-card">
              <h3>Priority</h3>
              <select 
                value={ticket.priority}
                onChange={(e) => handlePriorityChange(e.target.value)}
                className="priority-select"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            {/* Category Card */}
            <div className="sidebar-card">
              <h3>Category</h3>
              <div className="category-badge">{ticket.category}</div>
            </div>

            {/* Quick Actions */}
            <div className="sidebar-card">
              <h3>Quick Actions</h3>
              <div className="quick-actions">
                <button className="action-btn">📧 Email Student</button>
                <button className="action-btn">👤 View Profile</button>
                <button className="action-btn">📚 View Courses</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
