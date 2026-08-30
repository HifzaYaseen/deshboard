'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { LoadingState, ErrorState, SuccessNotification } from '@/components/States'
import { StatusBadge, CategoryBadge, PriorityBadge } from '@/components/UI'

const CATEGORIES = [
  'Billing',
  'Technical',
  'Account',
  'Orders',
  'Shipping',
  'Refund',
  'General',
]
const PRIORITIES = ['Low', 'Medium', 'High']
const STATUSES = ['New', 'Assigned', 'In Progress', 'Resolved']

export default function AgentTicketPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const { id } = params

  const [ticket, setTicket] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [updatingTicket, setUpdatingTicket] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Edit mode
  const [editClassification, setEditClassification] = useState(false)
  const [editStatus, setEditStatus] = useState(false)
  const [classificationForm, setClassificationForm] = useState({
    category: '',
    priority: '',
    summary: '',
  })
  const [statusForm, setStatusForm] = useState({
    status: '',
    resolutionNote: '',
  })

  useEffect(() => {
    if (!authLoading && (!user || profile?.role !== 'agent')) {
      router.push('/login')
      return
    }

    if (authLoading) return

    const fetchTicket = async () => {
      try {
        const response = await fetch(`/api/tickets/${id}`)
        if (!response.ok) throw new Error('Failed to fetch ticket')
        const data = await response.json()
        setTicket(data.ticket)

        // Initialize forms
        setClassificationForm({
          category: data.ticket.category || '',
          priority: data.ticket.priority || '',
          summary: data.ticket.ai_summary || '',
        })
        setStatusForm({
          status: data.ticket.status || '',
          resolutionNote: data.ticket.resolution_note || '',
        })
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    const fetchMessages = async () => {
      try {
        const response = await fetch(`/api/messages?ticketId=${id}`)
        if (!response.ok) throw new Error('Failed to fetch messages')
        const data = await response.json()
        setMessages(data.messages || [])
      } catch (err) {
        console.error('Error fetching messages:', err)
      }
    }

    fetchTicket()
    fetchMessages()

    // Poll for messages and ticket updates
    const interval = setInterval(() => {
      fetchMessages()
      fetchTicket()
    }, 2000)

    return () => clearInterval(interval)
  }, [authLoading, user, profile, router, id])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    setSendingMessage(true)
    setError('')

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: id,
          message: newMessage,
        }),
      })

      if (!response.ok) throw new Error('Failed to send message')

      setNewMessage('')
      setSuccess('Message sent!')

      // Fetch updated messages
      const messagesRes = await fetch(`/api/messages?ticketId=${id}`)
      const messagesData = await messagesRes.json()
      setMessages(messagesData.messages || [])

      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setSendingMessage(false)
    }
  }

  const handleUpdateClassification = async (e) => {
    e.preventDefault()
    setUpdatingTicket(true)
    setError('')

    try {
      const response = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: classificationForm.category,
          priority: classificationForm.priority,
          summary: classificationForm.summary,
        }),
      })

      if (!response.ok) throw new Error('Failed to update ticket')

      const data = await response.json()
      setTicket(data.ticket)
      setEditClassification(false)
      setSuccess('Classification updated!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingTicket(false)
    }
  }

  const handleUpdateStatus = async (e) => {
    e.preventDefault()
    setUpdatingTicket(true)
    setError('')

    try {
      const response = await fetch(`/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: statusForm.status,
          resolutionNote: statusForm.resolutionNote,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update ticket')
      }

      const data = await response.json()
      setTicket(data.ticket)
      setEditStatus(false)
      setSuccess('Status updated!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingTicket(false)
    }
  }

  if (authLoading || loading) {
    return <LoadingState />
  }

  if (error && !ticket) {
    return (
      <ErrorState
        title="Error"
        message={error || 'Ticket not found'}
        retry={() => router.push('/agent')}
      />
    )
  }

  if (!ticket) {
    return <ErrorState title="Error" message="Ticket not found" />
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {success && (
        <SuccessNotification message={success} onClose={() => setSuccess('')} />
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          {/* Ticket Info */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm text-gray-500 font-semibold mb-1">
                  {ticket.ticket_number}
                </p>
                <h1 className="text-2xl font-bold text-gray-900">
                  {ticket.subject}
                </h1>
              </div>
              <StatusBadge status={ticket.status} />
            </div>

            <p className="text-gray-700 mb-6">{ticket.description}</p>

            {/* Badges */}
            <div className="flex flex-wrap gap-3 mb-6 pb-6 border-b border-gray-200">
              {ticket.category && (
                <CategoryBadge category={ticket.category} />
              )}
              {ticket.priority && (
                <PriorityBadge priority={ticket.priority} />
              )}
            </div>

            {/* Customer Info */}
            <div className="text-sm">
              <p className="text-gray-600">Customer</p>
              <p className="font-semibold text-gray-900">
                {ticket.customer_id}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Conversation
              </h2>
            </div>

            <div className="p-6 space-y-4 max-h-96 overflow-y-auto min-h-32">
              {messages.length === 0 ? (
                <p className="text-gray-600 text-center py-8">
                  No messages yet. Start the conversation!
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.sender_role === 'agent'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        msg.sender_role === 'agent'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{msg.message}</p>
                      <p
                        className={`text-xs mt-1 ${
                          msg.sender_role === 'agent'
                            ? 'text-blue-200'
                            : 'text-gray-600'
                        }`}
                      >
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="border-t border-gray-200 p-6"
            >
              <div className="flex gap-2">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  rows={3}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={sendingMessage || !newMessage.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
                >
                  Send
                </button>
              </div>
              {error && (
                <p className="text-red-600 text-sm mt-2">{error}</p>
              )}
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Classification Panel */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Classification</h3>

            {!editClassification ? (
              <div className="space-y-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Category</p>
                  <p className="font-semibold text-gray-900">
                    {ticket.category || 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Priority</p>
                  <p className="font-semibold text-gray-900">
                    {ticket.priority || 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Summary</p>
                  <p className="text-sm text-gray-900">
                    {ticket.summary || 'Not set'}
                  </p>
                </div>
                <button
                  onClick={() => setEditClassification(true)}
                  className="w-full px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition font-medium text-sm"
                >
                  Edit Classification
                </button>
              </div>
            ) : (
              <form onSubmit={handleUpdateClassification} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={classificationForm.category}
                    onChange={(e) =>
                      setClassificationForm({
                        ...classificationForm,
                        category: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">Select</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={classificationForm.priority}
                    onChange={(e) =>
                      setClassificationForm({
                        ...classificationForm,
                        priority: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">Select</option>
                    {PRIORITIES.map((pri) => (
                      <option key={pri} value={pri}>
                        {pri}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Summary
                  </label>
                  <textarea
                    value={classificationForm.summary}
                    onChange={(e) =>
                      setClassificationForm({
                        ...classificationForm,
                        summary: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={updatingTicket}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium text-sm"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditClassification(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Status Panel */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Status</h3>

            {!editStatus ? (
              <div className="space-y-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Current Status</p>
                  <p className="font-semibold text-gray-900">
                    {ticket.status}
                  </p>
                </div>
                {ticket.resolution_note && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">
                      Resolution Note
                    </p>
                    <p className="text-sm text-gray-900">
                      {ticket.resolution_note}
                    </p>
                  </div>
                )}
                <button
                  onClick={() => setEditStatus(true)}
                  className="w-full px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition font-medium text-sm"
                >
                  Update Status
                </button>
              </div>
            ) : (
              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={statusForm.status}
                    onChange={(e) =>
                      setStatusForm({
                        ...statusForm,
                        status: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">Select</option>
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {statusForm.status === 'Resolved' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Resolution Note (Required for Resolved)
                    </label>
                    <textarea
                      value={statusForm.resolutionNote}
                      onChange={(e) =>
                        setStatusForm({
                          ...statusForm,
                          resolutionNote: e.target.value,
                        })
                      }
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={updatingTicket}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium text-sm"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditStatus(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
