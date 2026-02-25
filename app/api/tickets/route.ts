import { NextRequest, NextResponse } from 'next/server';

// Mock data for tickets
const mockTickets = [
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

// GET - List all tickets
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');

    let filteredTickets = [...mockTickets];

    if (status && status !== 'all') {
      filteredTickets = filteredTickets.filter(t => t.status === status);
    }

    if (priority) {
      filteredTickets = filteredTickets.filter(t => t.priority === priority);
    }

    return NextResponse.json({
      success: true,
      data: {
        tickets: filteredTickets,
        total: filteredTickets.length
      }
    });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tickets' },
      { status: 500 }
    );
  }
}

// POST - Create new ticket (for students)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentName, studentEmail, subject, category, priority, message } = body;

    const newTicket = {
      id: (mockTickets.length + 1).toString(),
      ticketNumber: `TKT-2024-${String(mockTickets.length + 1).padStart(3, '0')}`,
      studentName,
      studentEmail,
      subject,
      category,
      priority: priority || 'medium',
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      unreadReplies: 0
    };

    mockTickets.push(newTicket);

    return NextResponse.json({
      success: true,
      data: newTicket
    });
  } catch (error) {
    console.error('Error creating ticket:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create ticket' },
      { status: 500 }
    );
  }
}
