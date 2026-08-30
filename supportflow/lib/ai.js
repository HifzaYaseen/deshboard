import { aiTriageSchema } from './validations'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function triageTicket(subject, description, category) {
  try {
    const prompt = `You are a customer support triage AI. Analyze this support ticket and respond with ONLY valid JSON.

Subject: ${subject}
Description: ${description}
${category ? `Suggested Category: ${category}` : ''}

Respond with ONLY this JSON structure (no other text):
{
  "category": "Billing" | "Technical" | "Account" | "Orders" | "Shipping" | "Refund" | "General",
  "priority": "Low" | "Medium" | "High",
  "summary": "Brief one-line summary of the issue (max 100 chars)"
}

Rules:
- Categorize to the most appropriate category
- Priority: High for billing/refunds/urgent issues, Medium for technical/account issues, Low for general inquiries
- Summary must describe the core issue concisely`

    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    const responseText = message.content[0].type === 'text' ? message.content[0].text : ''
    
    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No JSON found in response')
    }

    const parsed = JSON.parse(jsonMatch[0])
    
    // Validate against schema
    const validated = aiTriageSchema.parse(parsed)
    
    return {
      success: true,
      data: validated,
    }
  } catch (error) {
    console.error('AI triage error:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}
