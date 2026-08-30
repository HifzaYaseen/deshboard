'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { createTicketSchema } from '@/lib/validations'
import { ErrorState, SuccessNotification } from '@/components/States'

const CATEGORIES = [
  'Billing',
  'Technical',
  'Account',
  'Orders',
  'Shipping',
  'Refund',
  'General',
]

export default function CreateTicketPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()

  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    category: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState(false)
  const [aiTriageLoading, setAiTriageLoading] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [aiError, setAiError] = useState('')

  useEffect(() => {
    if (!authLoading && (!user || profile?.role !== 'customer')) {
      router.push('/login')
    }
  }, [authLoading, user, profile, router])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const handleTriageTicket = async () => {
    if (!formData.subject || !formData.description) {
      setAiError('Please fill in subject and description first')
      return
    }

    setAiTriageLoading(true)
    setAiError('')

    try {
      const response = await fetch('/api/ai/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: formData.subject,
          description: formData.description,
          category: formData.category,
        }),
      })

      const data = await response.json()

      if (data.success && data.data) {
        setAiResult(data.data)
        setFormData((prev) => ({
          ...prev,
          category: data.data.category,
        }))
      } else {
        setAiError(data.message || 'AI triage is temporarily unavailable')
      }
    } catch (error) {
      setAiError('Error during AI triage')
    } finally {
      setAiTriageLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setServerError('')
    setLoading(true)

    try {
      // Validate
      const validated = createTicketSchema.parse(formData)

      // Create ticket
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      })

      if (!response.ok) {
        throw new Error('Failed to create ticket')
      }

      const result = await response.json()

      if (result.success) {
        setSuccess(true)
        setTimeout(() => {
          router.push(`/customer/tickets/${result.ticket.id}`)
        }, 2000)
      } else {
        setServerError(result.error || 'Failed to create ticket')
      }
    } catch (error) {
      if (error.name === 'ZodError') {
        const fieldErrors = {}
        error.errors.forEach((err) => {
          fieldErrors[err.path[0]] = err.message
        })
        setErrors(fieldErrors)
      } else {
        setServerError(error.message || 'An error occurred')
      }
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return <LoadingState />
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {success && (
        <SuccessNotification
          message="Ticket created successfully!"
          onClose={() => setSuccess(false)}
        />
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create Support Ticket</h1>
        <p className="text-gray-600 mt-2">
          Describe your issue and our AI will help categorize it
        </p>
      </div>

      {serverError && (
        <ErrorState title="Error" message={serverError} />
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-lg shadow p-6">
        {/* Subject */}
        <div>
          <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
            Subject *
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            required
            value={formData.subject}
            onChange={handleChange}
            placeholder="Brief description of your issue"
            maxLength={200}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.subject ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          <div className="flex justify-between mt-1">
            {errors.subject && (
              <p className="text-sm text-red-600">{errors.subject}</p>
            )}
            <p className="text-xs text-gray-500 ml-auto">
              {formData.subject.length}/200
            </p>
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            required
            value={formData.description}
            onChange={handleChange}
            placeholder="Provide detailed information about your issue"
            maxLength={5000}
            rows={6}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          <div className="flex justify-between mt-1">
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description}</p>
            )}
            <p className="text-xs text-gray-500 ml-auto">
              {formData.description.length}/5000
            </p>
          </div>
        </div>

        {/* AI Triage Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-3">AI Triage Assistant</h3>
          <p className="text-sm text-blue-800 mb-4">
            Let our AI analyze your ticket and suggest a category and priority.
          </p>

          <button
            type="button"
            onClick={handleTriageTicket}
            disabled={aiTriageLoading || !formData.subject || !formData.description}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm font-medium"
          >
            {aiTriageLoading ? 'Analyzing...' : 'Analyze with AI'}
          </button>

          {aiError && (
            <div className="mt-3 p-3 bg-blue-100 border border-blue-300 rounded text-sm text-blue-900">
              ⚠️ {aiError}
            </div>
          )}

          {aiResult && (
            <div className="mt-4 p-4 bg-white border border-blue-200 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-3">AI Suggestions</h4>
              <div className="space-y-2 text-sm">
                <p>
                  <strong>Category:</strong> {aiResult.category}
                </p>
                <p>
                  <strong>Priority:</strong> {aiResult.priority}
                </p>
                <p>
                  <strong>Summary:</strong> {aiResult.summary}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Category (manual) */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{errors.category}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-4 justify-end pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Creating...' : 'Create Ticket'}
          </button>
        </div>
      </form>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <p>Loading...</p>
    </div>
  )
}
