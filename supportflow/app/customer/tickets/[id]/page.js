'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { LoadingState, ErrorState, SuccessNotification } from '@/components/States'
import { StatusBadge, CategoryBadge, PriorityBadge } from '@/components/UI'

export default function CustomerTicketPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const { id } = params

  const [ticket, setTicket] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!authLoading && (!user || profile?.role !== 'customer')) {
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

    // Poll for messages
    const interval = setInterval(fetchMessages, 2000)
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

  if (authLoading || loading) {
    return <LoadingState />
  }

  if (error || !ticket) {
    return (
      <ErrorState
        title="Error"
        message={error || 'Ticket not found'}
        retry={() => router.push('/customer')}
      />
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {success && (
        <SuccessNotification message={success} onClose={() => setSuccess('')} />
      )}

      {/* Ticket Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-sm text-gray-500 font-semibold mb-1">
              {ticket.ticket_number}
            </p>
            <h1 className="text-2xl font-bold text-gray-900">{ticket.subject}</h1>
          </div>
          <StatusBadge status={ticket.status} />
        </div>

        <p className="text-gray-700 mb-6">{ticket.description}</p>

        {/* Badges */}
        <div className="flex flex-wrap gap-3 mb-6 pb-6 border-b border-gray-200">
          {ticket.category && <CategoryBadge category={ticket.category} />}
          {ticket.priority && <PriorityBadge priority={ticket.priority} />}
        </div>

        {/* Meta Info */}
        <div className="grid md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Created</p>
            <p className="font-semibold text-gray-900">
              {new Date(ticket.created_at).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Updated</p>
            <p className="font-semibold text-gray-900">
              {new Date(ticket.updated_at).toLocaleDateString()}
            </p>
          </div>
          {ticket.resolution_note && (
            <div className="md:col-span-2">
              <p className="text-gray-600">Resolution</p>
              <p className="font-semibold text-gray-900">{ticket.resolution_note}</p>
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Conversation</h2>
        </div>

        <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No messages yet. Send the first message!</p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.sender_role === 'customer' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.sender_role === 'customer'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-900'
                  }`}
                >
                  <p className="text-sm">{msg.message}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.sender_role === 'customer'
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

        {ticket.status !== 'Resolved' && (
          <form onSubmit={handleSendMessage} className="border-t border-gray-200 p-6">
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
            {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          </form>
        )}
      </div>
    </div>
  )
}
