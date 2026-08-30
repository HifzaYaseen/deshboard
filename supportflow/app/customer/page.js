'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { LoadingState, EmptyState } from '@/components/States'
import { TicketCard, StatCard } from '@/components/UI'

export default function CustomerDashboard() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    resolved: 0,
  })

  useEffect(() => {
    if (!authLoading && (!user || profile?.role !== 'customer')) {
      router.push('/login')
      return
    }

    if (authLoading) return

    const fetchTickets = async () => {
      try {
        const response = await fetch('/api/tickets?role=customer')
        const data = await response.json()

        if (data.tickets) {
          setTickets(data.tickets)

          // Calculate stats
          const statData = {
            total: data.tickets.length,
            new: data.tickets.filter((t) => t.status === 'New').length,
            inProgress: data.tickets.filter((t) => t.status === 'In Progress').length,
            resolved: data.tickets.filter((t) => t.status === 'Resolved').length,
          }
          setStats(statData)
        }
      } catch (error) {
        console.error('Error fetching tickets:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchTickets()
  }, [authLoading, user, profile, router])

  if (authLoading || loading) {
    return <LoadingState />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {profile?.full_name}!
          </h1>
          <p className="text-gray-600 mt-1">Manage your support tickets</p>
        </div>
        <Link
          href="/customer/tickets/new"
          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
        >
          Create Ticket
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <StatCard label="Total Tickets" value={stats.total} color="blue" />
        <StatCard label="New" value={stats.new} color="purple" />
        <StatCard label="In Progress" value={stats.inProgress} color="yellow" />
        <StatCard label="Resolved" value={stats.resolved} color="green" />
      </div>

      {/* Tickets */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Your Tickets</h2>
        </div>
        <div className="p-6">
          {tickets.length === 0 ? (
            <EmptyState
              title="No tickets yet"
              description="Create your first support ticket to get started."
              action="Create Ticket"
            />
          ) : (
            <div className="grid gap-4">
              {tickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  href={`/customer/tickets/${ticket.id}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
