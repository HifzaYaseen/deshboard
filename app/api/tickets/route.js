import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabaseServer'
import { createTicketSchema, updateTicketStatusSchema, updateTicketClassificationSchema } from '@/lib/validations'

// Generate unique ticket number
async function generateTicketNumber(supabase) {
  const { data, error } = await supabase
    .from('tickets')
    .select('ticket_number')
    .order('ticket_number', { ascending: false })
    .limit(1)

  if (error) throw error

  let nextNumber = 10001
  if (data && data.length > 0) {
    const lastNumber = parseInt(data[0].ticket_number.replace('SUP-', ''))
    nextNumber = lastNumber + 1
  }

  return `SUP-${nextNumber}`
}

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
    
    // Validate input
    const validated = createTicketSchema.parse(body)

    // Generate ticket number
    const ticketNumber = await generateTicketNumber(supabase)

    // Create ticket
    const { data: ticket, error: ticketError } = await supabase
      .from('tickets')
      .insert([
        {
          ticket_number: ticketNumber,
          customer_id: session.user.id,
          subject: validated.subject,
          description: validated.description,
          category: validated.category,
          status: 'New',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (ticketError) throw ticketError

    return NextResponse.json({
      success: true,
      ticket,
      ticketNumber,
    })
  } catch (error) {
    console.error('Ticket creation error:', error)
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid ticket data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to create ticket' },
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
    const role = searchParams.get('role') || 'customer'

    let query = supabase.from('tickets').select('*')

    if (role === 'customer') {
      query = query.eq('customer_id', session.user.id)
    } else if (role === 'agent') {
      query = query.eq('agent_id', session.user.id)
    }

    const { data: tickets, error } = await query.order('created_at', {
      ascending: false,
    })

    if (error) throw error

    return NextResponse.json({ success: true, tickets })
  } catch (error) {
    console.error('Get tickets error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch tickets' },
      { status: 500 }
    )
  }
}
