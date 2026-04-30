# DreamPort - Full Stack Application

**Work Abroad & Study Opportunities Platform**

Complete full-stack application with React frontend + Node.js/Express backend + MongoDB database.

## Project Structure

```
dreamport/                 # Frontend (React + Vite)
├── src/
│   ├── components/        # Reusable UI components
│   ├── pages/             # Page components
│   ├── services/          # API service layer
│   ├── context/           # React Context (Auth)
│   ├── locales/           # i18n translations (EN + SW)
│   └── data/              # Mock data (fallback)
├── package.json
└── .env.example

dreamport-backend/         # Backend (Node + Express + MongoDB)
├── src/
│   ├── models/            # Mongoose models
│   ├── routes/            # API routes
│   ├── middleware/        # Auth & validation
│   ├── utils/             # Email, seed data
│   ├── config/            # DB & Cloudinary config
│   └── server.js          # Entry point
├── package.json
└── .env.example
```

---

## Backend Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Install Dependencies
```bash
cd dreamport-backend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your credentials
```

Required environment variables:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dreamport
JWT_SECRET=your_super_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
ADMIN_EMAIL=admin@dreamport.com
ADMIN_PASSWORD=admin123
```

### 3. Seed Database
```bash
npm run seed
```

### 4. Start Server
```bash
npm run dev        # Development with nodemon
npm start          # Production
```

Server runs at `http://localhost:5000`

---

## Frontend Setup

### 1. Install Dependencies
```bash
cd dreamport
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env.local
# Edit .env.local
```

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Start Development Server
```bash
npm run dev
```

Frontend runs at `http://localhost:3000`

---

## Features Implemented

### Authentication
- JWT-based auth with httpOnly cookies pattern (token in localStorage for SPA)
- Password hashing with bcrypt (salt rounds: 12)
- Role-based access (candidate / admin)
- Auto token refresh on page load

### API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | Public | Create account |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/me | Private | Get current user |
| GET | /api/opportunities | Public | List opportunities |
| GET | /api/opportunities/:id | Public | Single opportunity |
| GET | /api/opportunities/filters/options | Public | Filter options |
| POST | /api/applications | Private | Apply to opportunity |
| GET | /api/applications/my-applications | Private | User's applications |
| POST | /api/applications/save | Private | Save/unsave |
| GET | /api/applications/saved/list | Private | Saved opportunities |
| PUT | /api/users/profile | Private | Update profile |
| POST | /api/upload/document | Private | Upload document |
| GET | /api/admin/stats | Admin | Dashboard stats |
| GET | /api/admin/users | Admin | List users |
| GET | /api/admin/applications | Admin | All applications |
| PUT | /api/admin/applications/:id/status | Admin | Update status |
| POST | /api/admin/opportunities | Admin | Create opportunity |

### File Upload (Cloudinary)
- PDF, DOC, DOCX, JPG, PNG support
- 5MB file size limit
- Automatic file type validation
- Cloud storage with public IDs for management

### Email Notifications (Nodemailer)
- Welcome email on registration
- Application status update emails
- HTML templates with DreamPort branding

### Admin Panel (/admin)
- Dashboard statistics
- Application management with status updates
- User listing with profile completion
- Opportunity CRUD operations
- Email notifications on status changes

### Internationalization (i18n)
- English (en) + Swahili (sw)
- Language switcher in navbar
- Persistent language preference
- Full translation coverage for all UI text

### Security
- Helmet.js for security headers
- Rate limiting (100 requests/15min)
- CORS configuration
- Input validation with express-validator
- Password hashing with bcrypt

---

## Database Schema

### User
- name, email, password (hashed), role
- Profile: phone, DOB, education, field, countries, experience, bio
- Documents: [{ name, url, publicId, type, uploadedAt }]
- profileCompletion (calculated), isActive, lastLogin

### Opportunity
- type, country, title, category, salary, deadline
- description, requirements[], documents[]
- experience, education, featured, status
- createdBy, applicantsCount

### Application
- opportunity (ref), applicant (ref)
- status, appliedAt, updates[]
- reviewedBy, reviewedAt, notes

### SavedOpportunity
- user (ref), opportunity (ref)

---

## Deployment Guide

### Backend (Render/Railway/Heroku)
1. Set environment variables in dashboard
2. Connect MongoDB Atlas
3. Deploy from GitHub repo
4. Update CORS origin to frontend URL

### Frontend (Vercel/Netlify)
1. Set `VITE_API_URL` to backend URL
2. Deploy from GitHub repo
3. Configure SPA routing (rewrite rules)

### MongoDB Atlas
1. Create free M0 cluster
2. Set IP whitelist (0.0.0.0/0 for all)
3. Create database user
4. Copy connection string to `MONGODB_URI`

### Cloudinary
1. Create free account
2. Create upload preset (unsigned)
3. Copy credentials to `.env`

### Email (Gmail)
1. Enable 2-Factor Authentication
2. Generate App Password
3. Use App Password in `SMTP_PASS`

---

## Next Steps

1. **Payment Integration** - Add Stripe/PayPal for premium services
2. **SMS Notifications** - Twilio integration for SMS alerts
3. **Real-time Chat** - Socket.io for candidate-admin messaging
4. **Analytics** - Add Google Analytics or Mixpanel
5. **SEO** - React Helmet for meta tags
6. **PWA** - Service worker for offline support
7. **Testing** - Jest + React Testing Library + Cypress

---

**Built with ❤️ for DreamPort**
