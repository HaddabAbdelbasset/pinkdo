# PinkDo

A soft, modern personal task manager built with **React (Vite)**, **Tailwind CSS**, **Supabase** (Authentication + PostgreSQL with Row Level Security), and **Netlify** static hosting.

- **Live App:** https://pinkdo-ines.netlify.app
- **Repository:** https://github.com/HaddabAbdelbasset/pinkdo

Each user signs up, logs in, and manages their own private tasks with a warm pink aesthetic and a deep rose/charcoal dark mode.

---

## Features

- **Authentication (Supabase Auth)**
  - Sign up with name, email, password strength feedback, and confirm password
  - Log in / Log out with persistent sessions across page reloads
  - Show/hide password toggle on all password fields
  - Clear client-side and server-side validation messages
  - Protected dashboard route (unauthenticated users are redirected to `/login`)
  - Forgot password & password reset flow (`/forgot-password` and `/reset-password`)
  - In-app **Change password** modal accessible from any signed-in account (verifies current password before updating)
- **Task Management (Private per user via PostgreSQL RLS)**
  - Add (inline quick-add or full modal), edit, delete (with confirmation dialog), and toggle completion with animated SVG checkmarks
  - Multi-step checklists / subtasks inside any task (e.g., study chapters), with step progress bar, "Next" step indicator, and inline step creation
  - Fields: title, optional description, due date, priority (`Low`, `Medium`, `High`), and category
  - Filter by status (`All`, `Active`, `Completed`, `Overdue`), priority, and category
  - Instant search across titles, notes, and categories
  - Sort by custom drag-and-drop order, due date, or priority
  - Drag-and-drop reordering persisted to PostgreSQL (mouse, touch, and keyboard accessible)
  - Progress card with circular progress ring, linear progress bar, and overdue/high-priority callouts
  - Highlighted overdue tasks and friendly empty states
- **Design & Accessibility**
  - Warm rose palette (`#EC4899`, `#FFF1F5`, `#FCE7F3`, `#9D174D`, `#3B1D2A`) with `Fraunces` headings and `Poppins` UI typography
  - Deep rose / charcoal dark mode toggle
  - Mobile-first responsive layout tested across `360px`, `768px`, and `1280px`
  - Accessible labels, keyboard focus rings, WCAG AA contrast, and `prefers-reduced-motion` support

---

## Project Structure

```text
├── public/
│   ├── _redirects                 # Netlify SPA fallback (/* /index.html 200)
│   └── favicon.svg                # PinkDo rose petal checkmark icon
├── supabase/
│   └── schema.sql                 # tasks table, constraints, indexes, RLS policies & reorder RPC
├── src/
│   ├── components/                # BrandLogo, AuthLayout, PasswordInput, Sidebar, ProgressCard,
│   │                              # TaskToolbar, TaskItem, TaskModal, ConfirmModal, EmptyState, Toast, Route guards
│   ├── contexts/                  # AuthContext, ThemeContext
│   ├── hooks/                     # useTasks (CRUD + optimistic updates + persistent DnD)
│   ├── lib/                       # supabase.js client, constants & validators
│   ├── pages/                     # LoginPage, SignupPage, ForgotPasswordPage, ResetPasswordPage, DashboardPage
│   ├── App.jsx
│   ├── index.css                  # CSS variables (light & dark), typography, animations
│   └── main.jsx
├── .env.example                   # Environment variable template
├── netlify.toml                   # Netlify build & SPA routing configuration
├── package.json
└── vite.config.js
```

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run [`supabase/schema.sql`](./supabase/schema.sql).
   This creates the `public.tasks` table with constraints, indexes, Row Level Security (RLS) policies, and the `reorder_tasks` RPC function.
3. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon public** key (never use the `service_role` key in the browser)
4. Go to **Authentication → URL Configuration** and set:
   - **Site URL**: `http://localhost:5173` (update to your Netlify URL after deployment)
   - **Redirect URLs**: `http://localhost:5173/**`

### 3. Environment variables

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
```

> **Security note:** `.env` is listed in `.gitignore` and must never be committed. Only the public `anon` key is exposed in the frontend; PostgreSQL RLS ensures every user can only access their own tasks.

### 4. Run locally

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Deploying Free on Netlify

1. Push this repository to GitHub (confirm `.env` is not tracked).
2. Log in to [app.netlify.com](https://app.netlify.com) and click **Add new site → Import an existing project**.
3. Connect your GitHub repository. Netlify will auto-detect `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Under **Environment variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy site**.
6. Optionally customize the site name under **Site configuration → Change site name** (e.g., `pinkdo-yourname.netlify.app`).
7. Return to **Supabase → Authentication → URL Configuration** and update:
   - **Site URL:** `https://your-site-name.netlify.app`
   - **Redirect URLs:** `https://your-site-name.netlify.app/**` (keep `http://localhost:5173/**` if you still develop locally).
