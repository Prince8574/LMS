'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AuthenticatedLayout from '../components/AuthenticatedLayout';
import '../styles/tickets.css';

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
  unreadReplies: number;
}

export default function TicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filter, setFilter] = useState<'all' | 'open' | 'in_progress' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      // Mock data - replace with actual API call
      const mockTickets: Ticket[] = [
        {
          id: '1',
          ticketNumber: 'TKT-2024-001',
          studentName: 'John Doe',
          studentEmail: 'john.doe@student.com',
          subject: 'Cannot access course materials',
          category: 'technical',
          priority: 'high',
          status: 'open',
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          unreadReplies: 2
        },
        {
          id: '2',
          ticketNumber: 'TKT-2024-002',
          studentName: 'Sarah Smith',
          studentEmail: 'sarah.smith@student.com',
          subject: 'Question about assignment deadline',
          category: 'general',
          priority: 'medium',
          status: 'in_progress',
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          unreadReplies: 0
        },
        {
          id: '3',
          ticketNumber: 'TKT-2024-003',
          studentName: 'Mike Johnson',
          studentEmail: 'mike.j@student.com',
          subject: 'Video not playing in lesson 5',
          category: 'technical',
          priority: 'urgent',
          status: 'open',
          createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          unreadReplies: 1
        },
        {
          id: '4',
          ticketNumber: 'TKT-2024-004',
          studentName: 'Emily Brown',
          studentEmail: 'emily.b@student.com',
          subject: 'Certificate not generated',
          category: 'billing',
          priority: 'medium',
          status: 'resolved',
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          unreadReplies: 0
        },
        {
          id: '5',
          ticketNumber: 'TKT-2024-005',
          studentName: 'David Wilson',
          studentEmail: 'david.w@student.com',
          subject: 'Request for course extension',
          category: 'general',
          priority: 'low',
          status: 'in_progress',
          createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          unreadReplies: 0
        }
      ];

      setTickets(mockTickets);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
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

  const filteredTickets = tickets.filter(ticket => {
    const matchesFilter = filter === 'all' || ticket.status === filter;
    const matchesSearch = ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ticket.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ticket.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    in_progress: tickets.filter(t => t.status === 'in_progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length
  };

  return (
    <AuthenticatedLayout>
      <div className="tickets-container">
        <div className="tickets-header">
          <div>
            <h1>Support Tickets</h1>
            <p>Manage and respond to student support requests</p>
          </div>
        </div>

        {/* Stats */}
        <div className="tickets-stats">
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#eff6ff', color: '#3b82f6'}}>📊</div>
            <div className="stat-info">
              <span className="stat-value">{stats.total}</span>
              <span className="stat-label">Total Tickets</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#fef2f2', color: '#ef4444'}}>🔴</div>
            <div className="stat-info">
              <span className="stat-value">{stats.open}</span>
              <span className="stat-label">Open</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#fef3c7', color: '#f59e0b'}}>🟡</div>
            <div className="stat-info">
              <span className="stat-value">{stats.in_progress}</span>
              <span className="stat-label">In Progress</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#d1fae5', color: '#10b981'}}>✅</div>
            <div className="stat-info">
              <span className="stat-value">{stats.resolved}</span>
              <span className="stat-label">Resolved</span>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="tickets-controls">
          <div className="tickets-filters">
            <button 
              className={filter === 'all' ? 'filter-btn active' : 'filter-btn'}
              onClick={() => setFilter('all')}
            >
              All ({stats.total})
            </button>
            <button 
              className={filter === 'open' ? 'filter-btn active' : 'filter-btn'}
              onClick={() => setFilter('open')}
            >
              Open ({stats.open})
            </button>
            <button 
              className={filter === 'in_progress' ? 'filter-btn active' : 'filter-btn'}
              onClick={() => setFilter('in_progress')}
            >
              In Progress ({stats.in_progress})
            </button>
            <button 
              className={filter === 'resolved' ? 'filter-btn active' : 'filter-btn'}
              onClick={() => setFilter('resolved')}
            >
              Resolved ({stats.resolved})
            </button>
          </div>

          <div className="tickets-search">
            <span className="search-icon">🔍</span>
            <input 
              type="text"
              placeholder="Search tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Tickets List */}
        <div className="tickets-list">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading tickets...</p>
            </div>
          ) : filteredTickets.length > 0 ? (
            filteredTickets.map((ticket) => (
              <div 
                key={ticket.id}
                className="ticket-card"
                onClick={() => router.push(`/tickets/${ticket.id}`)}
              >
                <div className="ticket-main">
                  <div className="ticket-header-row">
                    <div className="ticket-id-section">
                      <span className="ticket-number">{ticket.ticketNumber}</span>
                      {ticket.unreadReplies > 0 && (
                        <span className="unread-badge">{ticket.unreadReplies} new</span>
                      )}
                    </div>
                    <span className={`ticket-status status-${ticket.status}`}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="ticket-subject">{ticket.subject}</h3>

                  <div className="ticket-meta">
                    <div className="ticket-student">
                      <span className="student-avatar">
                        {ticket.studentName.split(' ').map(n => n[0]).join('')}
                      </span>
                      <div>
                        <span className="student-name">{ticket.studentName}</span>
                        <span className="student-email">{ticket.studentEmail}</span>
                      </div>
                    </div>

                    <div className="ticket-info">
                      <span className={`ticket-priority priority-${ticket.priority}`}>
                        {ticket.priority}
                      </span>
                      <span className="ticket-category">{ticket.category}</span>
                      <span className="ticket-time">Updated {getTimeAgo(ticket.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="ticket-action">
                  <button className="view-btn">View & Reply →</button>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <span className="empty-icon">🎫</span>
              <h3>No tickets found</h3>
              <p>No support tickets match your current filters</p>
            </div>
          )}
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
