'use client'

import Link from 'next/link'

export function PriorityBadge({ priority }) {
  const colorMap = {
    Low: 'bg-blue-100 text-blue-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    High: 'bg-red-100 text-red-800',
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        colorMap[priority] || 'bg-gray-100 text-gray-800'
      }`}
    >
      {priority}
    </span>
  )
}

export function StatusBadge({ status }) {
  const colorMap = {
    New: 'bg-purple-100 text-purple-800',
    Assigned: 'bg-blue-100 text-blue-800',
    'In Progress': 'bg-yellow-100 text-yellow-800',
    Resolved: 'bg-green-100 text-green-800',
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        colorMap[status] || 'bg-gray-100 text-gray-800'
      }`}
    >
      {status}
    </span>
  )
}

export function CategoryBadge({ category }) {
  const colorMap = {
    Billing: 'bg-pink-100 text-pink-800',
    Technical: 'bg-indigo-100 text-indigo-800',
    Account: 'bg-cyan-100 text-cyan-800',
    Orders: 'bg-emerald-100 text-emerald-800',
    Shipping: 'bg-orange-100 text-orange-800',
    Refund: 'bg-rose-100 text-rose-800',
    General: 'bg-gray-100 text-gray-800',
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        colorMap[category] || 'bg-gray-100 text-gray-800'
      }`}
    >
      {category}
    </span>
  )
}

export function TicketCard({ ticket, href }) {
  return (
    <Link href={href}>
      <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-500 mb-1">
              {ticket.ticket_number}
            </p>
            <h3 className="font-semibold text-gray-900 text-sm truncate">
              {ticket.subject}
            </h3>
          </div>
          <div className="ml-2 flex-shrink-0">
            <StatusBadge status={ticket.status} />
          </div>
        </div>
        <p className="text-sm text-gray-600 line-clamp-2 mb-3">
          {ticket.description}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {ticket.category && (
              <CategoryBadge category={ticket.category} />
            )}
            {ticket.priority && (
              <PriorityBadge priority={ticket.priority} />
            )}
          </div>
          <p className="text-xs text-gray-500">
            {new Date(ticket.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>
    </Link>
  )
}

export function StatCard({ label, value, color = 'blue' }) {
  const bgColorMap = {
    blue: 'bg-blue-50 text-blue-900',
    green: 'bg-green-50 text-green-900',
    yellow: 'bg-yellow-50 text-yellow-900',
    red: 'bg-red-50 text-red-900',
    purple: 'bg-purple-50 text-purple-900',
  }

  return (
    <div className={`rounded-lg p-6 ${bgColorMap[color]}`}>
      <p className="text-sm font-medium opacity-75 mb-2">{label}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  )
}
