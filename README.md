# PG Food Ordering App

A production-ready, mobile-first web application designed for PG (Paying Guest) hostel owners to replace WhatsApp-based meal ordering. It allows students to order daily meals (Lunch/Dinner + Veg/Non-Veg) at a set price, upload payment screenshots, and gives the admin an overview of orders with real-time stats and verification toggles.

## Tech Stack
- **Framework**: Next.js (App Router, TypeScript)
- **Styling**: Tailwind CSS
- **Database & Storage**: Supabase (Postgres + Supabase Storage)
- **Deployment**: Vercel
- **Authentication**: Master password authentication using HTTP-only secure session cookies.

---

## 🛠️ Step-by-Step Setup Guide

### Step 1: Create a Supabase Project

1. Go to [Supabase](https://supabase.com) and sign in or sign up for a free account.
2. Click **New Project** and choose a name (e.g. `pg-food-ordering`).
3. Set a database password (save this password!) and select your closest region.
4. Wait a couple of minutes for the database to provision.

### Step 2: Set Up Database Tables and Storage

Once the project is ready, execute the SQL migration:
1. In the Supabase Sidebar, click on the **SQL Editor** tab (icon looks like a terminal `>_`).
2. Click **New Query** to create a blank editor.
3. Open the file `supabase_schema.sql` from this repository, copy its entire contents, and paste it into the Supabase SQL editor.
4. Click **Run** at the bottom right. This will automatically:
   - Create `menu`, `orders`, and `settings` tables.
   - Set up Row Level Security (RLS) policies.
   - Insert an initial blank settings row.
   - Create a Storage bucket named `uploads` and make it public.
   - Enable public reads on the bucket while restricting writing/deleting to the administrative server.

### Step 3: Configure Environment Variables

1. In the root of this project, rename `.env.local.example` to `.env.local`:
   ```bash
   mv .env.local.example .env.local
   ```
2. Open `.env.local` and fill in the values:
   - Get the keys from your Supabase Dashboard: **Project Settings (Gear Icon) -> API**.
   - **`NEXT_PUBLIC_SUPABASE_URL`**: Found under Project API URL.
   - **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**: Found under Project API keys (labeled `anon public`).
   - **`SUPABASE_SERVICE_ROLE_KEY`**: Found under Project API keys (labeled `service_role secret`). *Keep this secret!*
   - **`ADMIN_PASSWORD`**: Set a master password of your choice (e.g., `PGHostel2026`).

### Step 4: Run Locally

1. Install dependencies (if you haven't already):
   ```bash
   npm install
   ```
2. Start the local development server:
   ```bash
   npm run dev
   ```
3. Open your browser to [http://localhost:3000](http://localhost:3000):
   - `/` serves the Student Ordering page.
   - `/admin` serves the Admin Dashboard (redirects to `/admin/login` first).

---

## 🚀 Deploy to Vercel

The application is structured to run as a single deployment on Vercel (Next.js serverless functions process the APIs and render pages).

1. Push this codebase to your own GitHub repository.
2. Sign in to [Vercel](https://vercel.com) using your GitHub account.
3. Click **Add New -> Project**, and select your GitHub repository.
4. Under **Environment Variables**, add the four variables from your `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD`
5. Click **Deploy**. Vercel will build the frontend, compile the TypeScript, and deploy the application.
6. Once deployed, you will get a production URL (e.g., `https://your-project.vercel.app`).

---

## 📅 Auto-Cleanup and Database Maintenance
- Orders are kept for **7 days** to verify payments.
- There is a built-in safety net: every time the admin loads the dashboard, the backend triggers a query to delete all orders older than 7 days from the database. No external cron scheduler is required!

---

## 👨‍💼 How to Use the App (For the PG Owner)

1. **Initial Setup**: Go to your deployed website URL `/admin` and log in with your `ADMIN_PASSWORD`.
2. **Add UPI QR Code**: Under **Payment QR Setup**, upload a screenshot of your Google Pay, PhonePe, or Paytm QR code. This only needs to be done once, but can be updated anytime.
3. **Plan the Menu**: Under **Menu Planner**, select the current date, fill in the lunch and dinner items (both Veg and Non-Veg), enter the meal price, and click **Save daily Menu**.
4. **Collect Orders**: Students visit the homepage (`/`), select their meal preference, scan the QR code to pay, fill in their name and room number, upload the payment confirmation screenshot, and submit.
5. **Verify Orders**: In your `/admin` dashboard, watch orders arrive in real-time. Click any screenshot thumbnail to see the full proof of payment, toggle **Mark Verified** once you match it with your bank account, or delete erroneous submissions.
