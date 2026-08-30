import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabaseServer'
import { createMessageSchema } from '@/lib/validations'

export async function POST(request) {
  try {
    const supabase = await createServerSupabaseClient()

    // Check auth
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validated = createMessageSchema.parse(body)

    // Get user profile for role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()

    // Get ticket to verify access
    const { data: ticket, error: ticketError } = await supabase
      .from('tickets')
      .select('customer_id, agent_id')
      .eq('id', validated.ticketId)
      .single()

    if (ticketError) throw ticketError

    // Check authorization
    const isCustomer =
      profile?.role === 'customer' &&
      ticket.customer_id === session.user.id
    const isAgent =
      profile?.role === 'agent' &&
      ticket.agent_id === session.user.id

    if (!isCustomer && !isAgent) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Create message
    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert([
        {
          ticket_id: validated.ticketId,
          sender_id: session.user.id,
          sender_role: profile?.role,
          message: validated.message,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (messageError) throw messageError

    return NextResponse.json({ success: true, message })
  } catch (error) {
    console.error('Message creation error:', error)

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid message data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to create message' },
      { status: 500 }
    )
  }
}

export async function GET(request) {
  try {
    const supabase = await createServerSupabaseClient()

    // Check auth
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const ticketId = searchParams.get('ticketId')

    if (!ticketId) {
      return NextResponse.json(
        { error: 'Ticket ID is required' },
        { status: 400 }
      )
    }

    // Get user profile for role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()

    // Get ticket to verify access
    const { data: ticket, error: ticketError } = await supabase
      .from('tickets')
      .select('customer_id, agent_id')
      .eq('id', ticketId)
      .single()

    if (ticketError) throw ticketError

    // Check authorization
    const isCustomer =
      profile?.role === 'customer' &&
      ticket.customer_id === session.user.id
    const isAgent =
      profile?.role === 'agent' &&
      ticket.agent_id === session.user.id

    if (!isCustomer && !isAgent) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Get messages
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true })

    if (messagesError) throw messagesError

    return NextResponse.json({ success: true, messages })
  } catch (error) {
    console.error('Get messages error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch messages' },
      { status: 500 }
    )
  }
}
