'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { LoadingState, EmptyState } from '@/components/States'
import { TicketCard, StatCard } from '@/components/UI'

export default function AgentDashboard() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    highPriority: 0,
  })

  useEffect(() => {
    if (!authLoading && (!user || profile?.role !== 'agent')) {
      router.push('/login')
      return
    }

    if (authLoading) return

    const fetchTickets = async () => {
      try {
        const response = await fetch('/api/tickets?role=agent')
        const data = await response.json()

        if (data.tickets) {
          setTickets(data.tickets)

          // Calculate stats
          const statData = {
            total: data.tickets.length,
            new: data.tickets.filter((t) => t.status === 'New').length,
            assigned: data.tickets.filter((t) => t.status === 'Assigned').length,
            inProgress: data.tickets.filter((t) => t.status === 'In Progress').length,
            resolved: data.tickets.filter((t) => t.status === 'Resolved').length,
            highPriority: data.tickets.filter((t) => t.priority === 'High').length,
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

    // Refresh tickets every 5 seconds
    const interval = setInterval(fetchTickets, 5000)
    return () => clearInterval(interval)
  }, [authLoading, user, profile, router])

  if (authLoading || loading) {
    return <LoadingState />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {profile?.full_name}!
        </h1>
        <p className="text-gray-600 mt-1">Agent Dashboard</p>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <StatCard label="Total" value={stats.total} color="blue" />
        <StatCard label="New" value={stats.new} color="purple" />
        <StatCard label="Assigned" value={stats.assigned} color="cyan" />
        <StatCard label="In Progress" value={stats.inProgress} color="yellow" />
        <StatCard label="Resolved" value={stats.resolved} color="green" />
        <StatCard label="High Priority" value={stats.highPriority} color="red" />
      </div>

      {/* Tickets */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Assigned Tickets</h2>
        </div>
        <div className="p-6">
          {tickets.length === 0 ? (
            <EmptyState
              title="No assigned tickets"
              description="You have no tickets assigned to you yet."
            />
          ) : (
            <div className="grid gap-4">
              {tickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  href={`/agent/tickets/${ticket.id}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
