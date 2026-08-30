# SUPPORTFLOW

AI-powered customer support, simplified.

A complete MVP for a modern SaaS customer support platform that combines AI-assisted ticket triage with real-time agent-customer communication.

## 🚀 Features

- **AI Ticket Triage**: Automatically categorize and prioritize incoming tickets using Claude AI
- **Real-Time Messaging**: Live chat between customers and agents with instant updates
- **Smart Dashboard**: Real-time statistics and ticket management for both customers and agents
- **Role-Based Access**: Separate interfaces for customers and support agents
- **Human Review**: Agents can review and override AI suggestions before finalizing classification
- **AI Fallback**: If AI is unavailable, tickets are still created and can be classified manually
- **Secure**: Enterprise-grade security with Supabase authentication and Row Level Security
- **Professional UI**: Modern, responsive design built with Tailwind CSS

## 🏗️ Tech Stack

- **Frontend**: Next.js 16 with React 19 and Tailwind CSS
- **Backend**: Next.js API Routes (serverless)
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **Real-time**: Supabase Realtime subscriptions
- **Authentication**: Supabase Auth
- **AI**: Anthropic Claude for ticket triage
- **Validation**: Zod for schema validation

## 📋 Prerequisites

- Node.js 18+ and npm
- Supabase account (free at https://supabase.com)
- Anthropic API key (free trial at https://console.anthropic.com)

## ⚙️ Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Configure Supabase

1. Create a new project at https://supabase.com
2. Copy your Project URL and Anon Key from Project Settings
3. Run the database schema (see [DATABASE.md](./DATABASE.md))
4. Enable Realtime for the messages table

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Server-side only
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# AI Provider
ANTHROPIC_API_KEY=your-anthropic-api-key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📱 Demo Walkthrough

### Customer Flow

1. **Sign Up** at `/signup` as a customer
2. **Create a Ticket** at `/customer/tickets/new`
   - Subject: "Charged twice for my order"
   - Description: "I was charged twice for the same order and need one payment refunded."
3. **AI Triage** runs automatically
   - Expected: Billing category, High priority
4. **View Ticket** at `/customer/tickets/[id]`
   - Send messages to agent
   - Check ticket status updates in real-time

### Agent Flow

1. **Sign Up** at `/signup` as an agent
2. **View Dashboard** at `/agent`
   - See all assigned tickets and statistics
3. **Open Ticket** from dashboard
4. **Review AI Suggestions**
   - Category, Priority, and Summary are suggested
   - Agent can edit if needed
5. **Reply to Customer**
   - Send messages in real-time chat
6. **Update Status**
   - New → Assigned → In Progress → Resolved
7. **Resolve Ticket**
   - Add resolution note (required)
   - Mark as Resolved

## 🔐 Authentication

### Signup

- Customers and Agents sign up at `/signup`
- Choose your role (customer or agent)
- Supabase Auth handles password security

### Login

- Login at `/login`
- Middleware automatically redirects based on role
- Protected routes: `/customer/*` and `/agent/*`

### Session Management

- Sessions persist via browser cookies
- Automatic logout on auth errors
- Real-time session sync across tabs

## 📊 Dashboard Statistics

### Customer Dashboard (`/customer`)
- Total Tickets
- New Tickets
- In Progress
- Resolved

### Agent Dashboard (`/agent`)
- Total Tickets
- New
- Assigned
- In Progress
- Resolved
- High Priority

Stats are calculated from real database data and update as tickets change.

## 🤖 AI Ticket Triage

### How It Works

1. Customer submits ticket
2. Frontend calls `/api/ai/triage`
3. Claude analyzes subject + description
4. Returns: category, priority, summary
5. Customer sees AI suggestions
6. Agent reviews and can edit before finalizing

### Categories
- Billing
- Technical
- Account
- Orders
- Shipping
- Refund
- General

### Priorities
- Low
- Medium
- High

### AI Fallback

If AI is unavailable:
- Ticket is still created
- No AI suggestions shown
- Agent can manually classify
- Workflow continues normally

## 💬 Real-Time Messaging

Messages use Supabase Realtime subscriptions:

1. Customer sends message
2. Stored in `messages` table
3. Agent sees it immediately (via polling/realtime)
4. No page refresh needed
5. All messages persist in database

Current implementation uses polling (2-second intervals). Can be upgraded to true websockets with Supabase Realtime for lower latency.

## 🔒 Security

### Row Level Security (RLS)

- **Customers**: Can only see their own tickets and messages
- **Agents**: Can only see assigned tickets and messages
- **Enforcement**: All policies in database, not frontend

### Best Practices

- API keys never exposed to frontend
- Sensitive operations authenticated server-side
- User roles verified in database
- Input validation with Zod schemas

### Protected Routes

- `/customer/*` - requires customer role
- `/agent/*` - requires agent role
- Unauthenticated users redirected to `/login`

## 🗄️ Database Schema

See [DATABASE.md](./DATABASE.md) for:
- Complete schema with SQL
- RLS policy setup
- Relationships diagram
- Business rules

## 📡 API Endpoints

### AI Triage
- `POST /api/ai/triage` - Analyze ticket with AI

### Tickets
- `POST /api/tickets` - Create new ticket
- `GET /api/tickets` - Get customer/agent's tickets
- `GET /api/tickets/[id]` - Get ticket details
- `PATCH /api/tickets/[id]` - Update ticket classification or status

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages` - Get messages for ticket

All endpoints require authentication and are authorized server-side.

## 📁 Project Structure

```
app/
├── page.js                    # Landing page
├── login/page.js              # Login
├── signup/page.js             # Signup
├── customer/
│   ├── page.js                # Customer dashboard
│   └── tickets/
│       ├── new/page.js        # Create ticket
│       └── [id]/page.js       # Ticket details
├── agent/
│   ├── page.js                # Agent dashboard
│   └── tickets/
│       └── [id]/page.js       # Agent ticket details
├── api/
│   ├── ai/triage/route.js     # AI triage endpoint
│   ├── tickets/route.js       # Ticket CRUD
│   ├── tickets/[id]/route.js  # Ticket detail endpoints
│   └── messages/route.js      # Message CRUD
├── layout.js                  # Root layout with AuthProvider
└── globals.css                # Global styles

components/
├── Navbar.jsx                 # Navigation bar
├── UI.jsx                     # Reusable UI components
└── States.jsx                 # Loading, error, empty states

context/
└── AuthContext.jsx            # Authentication context

lib/
├── supabase.js                # Supabase client
├── supabaseServer.js          # Server-side Supabase
├── ai.js                      # AI triage function
└── validations.js             # Zod schemas

middleware.js                  # Route protection
```

## 🧪 Testing the App

### Test Account Setup

1. **Create Customer Account**
   - Email: customer@example.com
   - Password: TestPassword123!
   - Role: Customer

2. **Create Agent Account**
   - Email: agent@example.com
   - Password: TestPassword123!
   - Role: Support Agent

### Test Workflow

1. Login as customer
2. Create ticket:
   - Subject: "I have a billing issue"
   - Description: "I was charged twice for my subscription"
3. Click "Analyze with AI"
4. Verify AI suggests: Billing category, High priority
5. Create ticket
6. Login as agent (separate browser or incognito window)
7. View agent dashboard
8. Open the ticket
9. Review AI suggestions
10. Send message: "Hi, we'll investigate this for you"
11. Switch back to customer view
12. Verify message appears (may need refresh)
13. As agent, update status to "In Progress"
14. As agent, update status to "Resolved" with note
15. Verify customer sees "Resolved" status

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy

### Docker

Use `.dockerignore` to exclude node_modules, build outputs.

## 📝 Notes

- This is an MVP. Additional features can be built on top
- Real-time messaging uses polling; can be upgraded to WebSockets
- Email notifications not included (can be added)
- File uploads not included
- Mobile app not included

## 🐛 Troubleshooting

### "Unauthorized" Error
- Check Supabase credentials in `.env.local`
- Verify session is valid
- Clear browser cookies and login again

### AI Triage Not Working
- Check `ANTHROPIC_API_KEY` is set
- Verify API key is active
- Check Anthropic account has credits
- App should create ticket even if AI fails

### No Realtime Updates
- Current implementation uses polling
- Check browser console for fetch errors
- Verify Supabase connectivity

### RLS Errors
- Run SQL policies from DATABASE.md
- Verify user role is set in profiles table
- Check ticket customer_id/agent_id matches

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Anthropic API Docs](https://docs.anthropic.com)

## 📄 License

MIT

## 👤 Author

Built as a hackathon project for AI Factory 2.0

---

**Ready to streamline support?** Get started at [http://localhost:3000](http://localhost:3000)
