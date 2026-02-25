import Ticket, { ITicket, IMessage } from '../models/Ticket';

export class TicketController {
  // Get all tickets with optional filters
  static async getAllTickets(filters?: {
    status?: string;
    priority?: string;
    category?: string;
    studentId?: string;
  }): Promise<ITicket[]> {
    try {
      // Mock data for now - replace with actual DB call when ready
      return this.getMockTickets();
    } catch (error) {
      console.error('Error fetching tickets:', error);
      
      // Return mock data as fallback
      return this.getMockTickets();
    }
  }

  // Get ticket by ID
  static async getTicketById(ticketId: string): Promise<ITicket | null> {
    try {
      // Mock data for now - replace with actual DB call when ready
      return this.getMockTicketDetails(ticketId);
    } catch (error) {
      console.error('Error fetching ticket:', error);
      
      // Return mock data as fallback
      return this.getMockTicketDetails(ticketId);
    }
  }

  // Create new ticket
  static async createTicket(ticketData: {
    studentId: string;
    studentName: string;
    studentEmail: string;
    subject: string;
    category: string;
    priority?: string;
    message: string;
  }): Promise<ITicket> {
    try {
      // Mock implementation - replace with actual DB call when ready
      const mockTicket: any = {
        _id: Date.now().toString(),
        ticketNumber: `TKT-2024-${String(Date.now()).slice(-3)}`,
        ...ticketData,
        status: 'open',
        messages: [{
          sender: 'student',
          senderName: ticketData.studentName,
          message: ticketData.message,
          timestamp: new Date()
        }],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      return mockTicket;
    } catch (error) {
      console.error('Error creating ticket:', error);
      throw error;
    }
  }

  // Add reply to ticket
  static async addReply(
    ticketId: string,
    reply: {
      sender: 'student' | 'admin';
      senderName: string;
      message: string;
      senderAvatar?: string;
    }
  ): Promise<ITicket | null> {
    try {
      // Mock implementation - replace with actual DB call when ready
      return null;
    } catch (error) {
      console.error('Error adding reply:', error);
      throw error;
    }
  }

  // Update ticket status
  static async updateTicketStatus(
    ticketId: string,
    status: string
  ): Promise<ITicket | null> {
    try {
      // Mock implementation - replace with actual DB call when ready
      return null;
    } catch (error) {
      console.error('Error updating ticket status:', error);
      throw error;
    }
  }

  // Update ticket priority
  static async updateTicketPriority(
    ticketId: string,
    priority: string
  ): Promise<ITicket | null> {
    try {
      // Mock implementation - replace with actual DB call when ready
      return null;
    } catch (error) {
      console.error('Error updating ticket priority:', error);
      throw error;
    }
  }

  // Update internal notes
  static async updateInternalNotes(
    ticketId: string,
    notes: string
  ): Promise<ITicket | null> {
    try {
      // Mock implementation - replace with actual DB call when ready
      return null;
    } catch (error) {
      console.error('Error updating internal notes:', error);
      throw error;
    }
  }

  // Get ticket statistics
  static async getTicketStats(): Promise<{
    total: number;
    open: number;
    in_progress: number;
    resolved: number;
    closed: number;
  }> {
    try {
      // Mock data for now - replace with actual DB call when ready
      return { total: 5, open: 2, in_progress: 2, resolved: 1, closed: 0 };
    } catch (error) {
      console.error('Error fetching ticket stats:', error);
      return { total: 5, open: 2, in_progress: 2, resolved: 1, closed: 0 };
    }
  }

  // Mock data fallback
  private static getMockTickets(): any[] {
    return [
      {
        _id: '1',
        ticketNumber: 'TKT-2024-001',
        studentName: 'John Doe',
        studentEmail: 'john.doe@student.com',
        subject: 'Cannot access course materials',
        category: 'technical',
        priority: 'high',
        status: 'open',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
        unreadReplies: 2
      },
      {
        _id: '2',
        ticketNumber: 'TKT-2024-002',
        studentName: 'Sarah Smith',
        studentEmail: 'sarah.smith@student.com',
        subject: 'Question about assignment deadline',
        category: 'general',
        priority: 'medium',
        status: 'in_progress',
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 30 * 60 * 1000),
        unreadReplies: 0
      }
    ];
  }

  private static getMockTicketDetails(ticketId: string): any {
    return {
      _id: ticketId,
      ticketNumber: `TKT-2024-${ticketId.padStart(3, '0')}`,
      studentName: 'John Doe',
      studentEmail: 'john.doe@student.com',
      subject: 'Cannot access course materials',
      category: 'technical',
      priority: 'high',
      status: 'open',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      messages: [
        {
          id: '1',
          sender: 'student',
          senderName: 'John Doe',
          message: 'Hi, I need help with accessing the course materials.',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
        }
      ],
      internalNotes: 'Initial ticket created.'
    };
  }
}
