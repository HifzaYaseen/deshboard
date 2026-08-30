import { NextResponse } from 'next/server'
import { triageTicket } from '@/lib/ai'

export async function POST(request) {
  try {
    const { subject, description, category } = await request.json()

    if (!subject || !description) {
      return NextResponse.json(
        { error: 'Subject and description are required' },
        { status: 400 }
      )
    }

    // Call AI triage
    const result = await triageTicket(subject, description, category)

    if (!result.success) {
      // AI failed - return fallback
      return NextResponse.json(
        {
          success: false,
          aiAvailable: false,
          message: 'AI triage temporarily unavailable. Ticket created but needs manual classification.',
        },
        { status: 200 }
      )
    }

    return NextResponse.json({
      success: true,
      aiAvailable: true,
      data: result.data,
    })
  } catch (error) {
    console.error('Triage error:', error)
    return NextResponse.json(
      {
        success: false,
        aiAvailable: false,
        message: 'Error during AI triage',
      },
      { status: 500 }
    )
  }
}
