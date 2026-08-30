import { z } from 'zod'

// Authentication
export const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name is required'),
  role: z.enum(['customer', 'agent'], { message: 'Role must be customer or agent' }),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

// Tickets
export const createTicketSchema = z.object({
  subject: z.string().min(5, 'Subject must be at least 5 characters').max(200, 'Subject must be less than 200 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(5000, 'Description must be less than 5000 characters'),
  category: z.enum(['Billing', 'Technical', 'Account', 'Orders', 'Shipping', 'Refund', 'General']).optional(),
})

// AI Response
export const aiTriageSchema = z.object({
  category: z.enum(['Billing', 'Technical', 'Account', 'Orders', 'Shipping', 'Refund', 'General']),
  priority: z.enum(['Low', 'Medium', 'High']),
  summary: z.string().max(500, 'Summary must be less than 500 characters'),
})

// Messages
export const createMessageSchema = z.object({
  ticketId: z.string().uuid('Invalid ticket ID'),
  message: z.string().min(1, 'Message cannot be empty').max(5000, 'Message must be less than 5000 characters'),
})

// Ticket Status Updates
export const updateTicketStatusSchema = z.object({
  status: z.enum(['New', 'Assigned', 'In Progress', 'Resolved'], { message: 'Invalid status' }),
  resolutionNote: z.string().optional(),
})

export const updateTicketClassificationSchema = z.object({
  category: z.enum(['Billing', 'Technical', 'Account', 'Orders', 'Shipping', 'Refund', 'General']),
  priority: z.enum(['Low', 'Medium', 'High']),
  summary: z.string().max(500),
})
