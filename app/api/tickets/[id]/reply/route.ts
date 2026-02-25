import { NextRequest, NextResponse } from 'next/server';

// POST - Add admin reply to ticket
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { message, senderName } = body;

    if (!message || !message.trim()) {
      return NextResponse.json(
        { success: false, error: 'Message is required' },
        { status: 400 }
      );
    }

    // Create new message
    const newMessage = {
      id: Date.now().toString(),
      sender: 'admin',
      senderName: senderName || 'Support Team',
      message: message.trim(),
      timestamp: new Date().toISOString()
    };

    // In a real app, this would save to database
    // For now, we'll just return the new message

    return NextResponse.json({
      success: true,
      data: {
        message: newMessage,
        ticketId: id
      }
    });
  } catch (error) {
    console.error('Error adding reply:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add reply' },
      { status: 500 }
    );
  }
}
