# EdgeMan - API Testing Platform

A modern API testing platform built with React and Supabase.

## 🚀 Quick Start

### 1. Setup Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the database setup script in your Supabase SQL Editor:

```sql
-- Copy and paste the contents of database/quick_setup.sql
```

3. Get your project URL and anon key from Settings > API

### 2. Configure Environment

Create `frontend/.env` file:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Install and Run

```bash
# Install dependencies
cd frontend
npm install

# Start development server
npm run dev
```

Visit `http://localhost:3000`

## 🗄️ Database Setup

The `database/quick_setup.sql` script creates:

- **profiles** - User accounts and roles
- **collections** - API request collections
- **collection_items** - Saved API requests
- **environments** - Environment variables
- **request_history** - Request history
- **contact_messages** - Contact form submissions

Sample users are automatically created:
- `admin@edgeman.com` (Admin)
- `user@edgeman.com` (User)
- `john.doe@example.com` (User)

## 🚀 Deployment

### Vercel (Frontend)

1. Connect your GitHub repo to Vercel
2. Set environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy

### Render (Optional Backend)

If you need a separate backend:

1. Create new Web Service on Render
2. Connect your repo
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables

## 📁 Project Structure

```
edgeman/
├── frontend/              # React app
│   ├── src/
│   │   ├── pages/        # Page components
│   │   ├── components/   # UI components
│   │   ├── layouts/      # Layout components
│   │   └── lib/         # Supabase config
│   └── .env             # Environment variables
├── database/             # SQL setup scripts
│   └── quick_setup.sql  # Database schema + sample data
└── README.md
```

## ✨ Features

- **API Testing** - Send HTTP requests like Postman
- **Collections** - Save and organize API requests
- **Environments** - Manage variables for different environments
- **History** - Track all your API requests
- **Admin Panel** - User management and system monitoring
- **Responsive** - Works on desktop and mobile

## 🔧 Tech Stack

- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Deployment**: Vercel, Render

## 📞 Support

For issues, create a GitHub issue or contact support.
