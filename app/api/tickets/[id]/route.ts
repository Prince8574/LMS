import { NextRequest, NextResponse } from 'next/server';

// Mock ticket details with conversation
const mockTicketDetails: Record<string, any> = {
  '1': {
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
  }
};

// GET - Get ticket details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ticket = mockTicketDetails[id];

    if (!ticket) {
      return NextResponse.json(
        { success: false, error: 'Ticket not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('Error fetching ticket details:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch ticket details' },
      { status: 500 }
    );
  }
}

// PUT - Update ticket (status, priority, etc.)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, priority, internalNotes } = body;

    const ticket = mockTicketDetails[id];

    if (!ticket) {
      return NextResponse.json(
        { success: false, error: 'Ticket not found' },
        { status: 404 }
      );
    }

    // Update ticket fields
    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    if (internalNotes !== undefined) ticket.internalNotes = internalNotes;
    ticket.updatedAt = new Date().toISOString();

    return NextResponse.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('Error updating ticket:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update ticket' },
      { status: 500 }
    );
  }
}
