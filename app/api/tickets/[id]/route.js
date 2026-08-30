import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabaseServer'
import { updateTicketStatusSchema, updateTicketClassificationSchema } from '@/lib/validations'

export async function GET(request, { params }) {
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

    const { id } = params

    // Get ticket
    const { data: ticket, error: ticketError } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', id)
      .single()

    if (ticketError) {
      if (ticketError.code === 'PGRST116') {
        return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
      }
      throw ticketError
    }

    // Check authorization - must be customer or assigned agent
    const userProfile = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()

    const isCustomer =
      userProfile.data?.role === 'customer' &&
      ticket.customer_id === session.user.id
    const isAgent =
      userProfile.data?.role === 'agent' &&
      ticket.agent_id === session.user.id

    if (!isCustomer && !isAgent) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    return NextResponse.json({ success: true, ticket })
  } catch (error) {
    console.error('Get ticket error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch ticket' },
      { status: 500 }
    )
  }
}

export async function PATCH(request, { params }) {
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

    const { id } = params
    const body = await request.json()

    // Get ticket first
    const { data: ticket, error: getError } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', id)
      .single()

    if (getError) throw getError

    // Check authorization - must be assigned agent
    const userProfile = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()

    if (
      userProfile.data?.role !== 'agent' ||
      ticket.agent_id !== session.user.id
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const updateData = {}

    // Handle status updates
    if (body.status) {
      const statusValidation = updateTicketStatusSchema.parse({ status: body.status })
      
      // Validation: cannot resolve without resolution note
      if (statusValidation.status === 'Resolved' && !body.resolutionNote) {
        return NextResponse.json(
          { error: 'Resolution note is required before resolving this ticket.' },
          { status: 400 }
        )
      }

      updateData.status = statusValidation.status
      if (body.resolutionNote) {
        updateData.resolution_note = body.resolutionNote
      }
    }

    // Handle classification updates
    if (body.category || body.priority || body.summary) {
      const classValidation = updateTicketClassificationSchema.parse({
        category: body.category,
        priority: body.priority,
        summary: body.summary,
      })

      updateData.category = classValidation.category
      updateData.priority = classValidation.priority
      updateData.summary = classValidation.summary
      updateData.ai_reviewed = true
    }

    updateData.updated_at = new Date().toISOString()

    // Update ticket
    const { data: updated, error: updateError } = await supabase
      .from('tickets')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (updateError) throw updateError

    return NextResponse.json({ success: true, ticket: updated })
  } catch (error) {
    console.error('Update ticket error:', error)

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid ticket data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to update ticket' },
      { status: 500 }
    )
  }
}
