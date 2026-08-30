# SUPPORTFLOW - Database Schema

## Setup Instructions

### 1. Create a Supabase Project
- Go to https://supabase.com
- Create a new project
- Get your Project URL and Anon Key from Project Settings

### 2. Run the SQL Schema

Copy and paste the following SQL into your Supabase SQL Editor (Project → SQL Editor → New Query):

```sql
-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('customer', 'agent')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create tickets table
CREATE TABLE public.tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  agent_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT CHECK (category IN ('Billing', 'Technical', 'Account', 'Orders', 'Shipping', 'Refund', 'General')),
  priority TEXT CHECK (priority IN ('Low', 'Medium', 'High')),
  ai_category TEXT CHECK (ai_category IN ('Billing', 'Technical', 'Account', 'Orders', 'Shipping', 'Refund', 'General')),
  ai_priority TEXT CHECK (ai_priority IN ('Low', 'Medium', 'High')),
  ai_summary TEXT,
  ai_reviewed BOOLEAN DEFAULT FALSE,
  summary TEXT,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Assigned', 'In Progress', 'Resolved')),
  resolution_note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create messages table
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('customer', 'agent')),
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX tickets_customer_id_idx ON public.tickets(customer_id);
CREATE INDEX tickets_agent_id_idx ON public.tickets(agent_id);
CREATE INDEX tickets_status_idx ON public.tickets(status);
CREATE INDEX messages_ticket_id_idx ON public.messages(ticket_id);
CREATE INDEX messages_sender_id_idx ON public.messages(sender_id);
```

### 3. Enable Realtime

In your Supabase project:
- Go to Database → Replication
- Toggle "Realtime" on for `messages` table

### 4. Set Up Row Level Security (RLS) Policies

Run these SQL statements in your SQL Editor:

```sql
-- Profiles: Users can read their own profile
CREATE POLICY "Users can read own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

-- Profiles: Users can update their own profile
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

-- Tickets: Customers can read their own tickets
CREATE POLICY "Customers can read own tickets"
ON public.tickets FOR SELECT
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'customer' AND
  customer_id = auth.uid()
);

-- Tickets: Agents can read assigned tickets
CREATE POLICY "Agents can read assigned tickets"
ON public.tickets FOR SELECT
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'agent' AND
  agent_id = auth.uid()
);

-- Tickets: Customers can create tickets
CREATE POLICY "Customers can create tickets"
ON public.tickets FOR INSERT
WITH CHECK (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'customer' AND
  customer_id = auth.uid()
);

-- Tickets: Agents can update assigned tickets
CREATE POLICY "Agents can update assigned tickets"
ON public.tickets FOR UPDATE
USING (
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'agent' AND
  agent_id = auth.uid()
);

-- Messages: Users can read messages from tickets they're involved in
CREATE POLICY "Users can read messages on their tickets"
ON public.messages FOR SELECT
USING (
  ticket_id IN (
    SELECT id FROM public.tickets WHERE
    customer_id = auth.uid() OR agent_id = auth.uid()
  )
);

-- Messages: Users can insert messages on tickets they're involved in
CREATE POLICY "Users can create messages on their tickets"
ON public.messages FOR INSERT
WITH CHECK (
  sender_id = auth.uid() AND
  ticket_id IN (
    SELECT id FROM public.tickets WHERE
    customer_id = auth.uid() OR agent_id = auth.uid()
  )
);
```

## Schema Overview

### profiles
- `id`: UUID (from auth.users)
- `full_name`: User's full name
- `email`: User email (unique)
- `role`: 'customer' or 'agent'
- `created_at`: Account creation timestamp
- `updated_at`: Last profile update

### tickets
- `id`: Unique identifier
- `ticket_number`: Human-readable (SUP-10001, etc.)
- `customer_id`: Customer who created ticket
- `agent_id`: Assigned agent (nullable initially)
- `subject`: Ticket title
- `description`: Full description
- `category`: Final categorization (Billing, Technical, etc.)
- `priority`: Final priority (Low, Medium, High)
- `ai_category`: AI's suggested category
- `ai_priority`: AI's suggested priority
- `ai_summary`: AI's suggested summary
- `ai_reviewed`: Whether AI suggestions were reviewed
- `summary`: Final summary after review
- `status`: Current status (New, Assigned, In Progress, Resolved)
- `resolution_note`: How ticket was resolved
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### messages
- `id`: Unique identifier
- `ticket_id`: Associated ticket
- `sender_id`: Who sent the message
- `sender_role`: 'customer' or 'agent'
- `message`: Message content
- `created_at`: Send timestamp

## Relationships

```
auth.users
    ↓
profiles
    ↓
tickets ← (customer_id, agent_id)
    ↓
messages ← (sender_id references profiles)
```

## Key Business Rules

1. **Ticket Numbers**: Must be unique and human-readable (SUP-XXXXX format)
2. **Resolution Validation**: Cannot mark as Resolved without resolution_note
3. **AI Review**: AI suggestions are separate from final classification
4. **Status Workflow**: New → Assigned → In Progress → Resolved
5. **Access Control**: Customers see only their tickets, agents see assigned tickets

## Row Level Security

- **Customers**: Can only see/manage their own tickets and messages
- **Agents**: Can only see/manage tickets assigned to them and messages on those tickets
- **Enforcement**: All checks are server-side in RLS policies, not just frontend
