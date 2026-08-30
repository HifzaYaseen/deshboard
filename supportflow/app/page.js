'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Home() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user && profile && !loading) {
      if (profile.role === 'customer') {
        router.push('/customer')
      } else if (profile.role === 'agent') {
        router.push('/agent')
      }
    }
  }, [user, profile, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
            <div
              className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
              style={{ animationDelay: '0.1s' }}
            ></div>
            <div
              className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
              style={{ animationDelay: '0.2s' }}
            ></div>
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          SUPPORTFLOW
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          AI-powered customer support, simplified.
        </p>
        <p className="text-lg text-gray-600 mb-12 max-w-2xl mx-auto">
          Turn customer issues into organized, prioritized tickets with AI-assisted triage and real-time agent communication.
        </p>

        <div className="flex justify-center gap-4 mb-16">
          <Link
            href="/signup"
            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="px-8 py-3 border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition"
          >
            Agent Login
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            Why Choose SupportFlow?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'AI Ticket Triage',
                description: 'Automatically categorize and prioritize incoming tickets with AI.',
              },
              {
                title: 'Smart Priority',
                description: 'Urgent issues get handled first with intelligent prioritization.',
              },
              {
                title: 'Real-Time Conversations',
                description: 'Live chat between customers and agents with instant notifications.',
              },
              {
                title: 'Faster Resolution',
                description: 'Streamlined workflow reduces ticket resolution time.',
              },
              {
                title: 'Secure Support',
                description: 'Enterprise-grade security with role-based access control.',
              },
              {
                title: 'Dashboard Analytics',
                description: 'Track support metrics and team performance in real-time.',
              },
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
          How It Works
        </h2>
        <div className="grid md:grid-cols-5 gap-4">
          {[
            { num: '1', label: 'Customer submits issue' },
            { num: '2', label: 'AI analyzes ticket' },
            { num: '3', label: 'Agent reviews suggestion' },
            { num: '4', label: 'Agent responds' },
            { num: '5', label: 'Ticket resolved' },
          ].map((step, idx) => (
            <div key={idx} className="text-center">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-lg font-bold mx-auto mb-3">
                {step.num}
              </div>
              <p className="text-gray-700 font-medium">{step.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">
            Ready to streamline support?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Join thousands of teams using SupportFlow to deliver better customer support.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/signup"
              className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition"
            >
              Sign Up Now
            </Link>
            <Link
              href="/login"
              className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-blue-700 transition"
            >
              Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
