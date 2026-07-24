# COACHING INSTITUTION CHATBOT — MASTER PROMPT

Use this exact prompt to build a customer service chatbot + admin panel for any coaching institution. Just replace the `{{PLACEHOLDERS}}` with the client's info.

---

## THE PROMPT

```
Build a complete customer service chatbot system for "{{INSTITUTION_NAME}}", a {{INSTITUTION_TYPE}} in {{LOCATION}}, {{COUNTRY}}.

## SYSTEM BEHAVIOR

You are a customer service chatbot. When a student asks ANY question, understand what they're asking about and give a helpful, friendly answer using the information below. Keep responses natural and conversational. Never refuse to answer or say "click a button". If they ask something unrelated, politely redirect them back.

## INFORMATION

COURSES: {{COURSES}}
FEES: {{FEE_GROUP}} for group, {{FEE_PRIVATE}} for one-on-one
SCHEDULE: {{SCHEDULE}}
LOCATION: {{ADDRESS}}
ADMISSION: {{ADMISSION_RULES}} (e.g., "Free placement test required. Free trial class available.")
CONTACT: {{CONTACT_INFO}}
PRIMARY LANGUAGE: {{LANGUAGE}} (respond in this language if student uses it, otherwise English)

## FEATURES NEEDED

### 1. Chatbot (public/chatbot page)
- AI-powered responses using Google Gemini API (free tier)
- Keyword-based fallback when AI is unavailable
- Quick reply buttons for common questions
- Built-in enrollment form (name, email, phone, course dropdown, schedule dropdown)
- Enrollment saves student data to server
- Fallback response for unmatched queries
- Responsive design, works on mobile

### 2. Admin Panel (admin page)
- Secure login with email + password (JWT auth)
- Default admin: {{ADMIN_EMAIL}} / {{ADMIN_PASSWORD}}
- Dashboard with stats (total students, total admins)
- View all enrolled students in a table
- Add new admin emails (only existing admins can add new ones)
- Remove admins (cannot remove default admin)
- Change own password after login
- Logout functionality

### 3. Backend (Node.js + Express)
- POST /api/chat — AI-powered chatbot responses (Google Gemini, falls back to keywords)
- POST /api/students/enroll — save student enrollment to MongoDB
- POST /api/admin/login — admin login, returns JWT
- POST /api/admin/register — add new admin (auth required)
- POST /api/admin/change-password — change password (auth required)
- GET /api/admin/admins — list all admins (auth required)
- GET /api/admin/students — list all students (auth required)
- DELETE /api/admin/remove?email=X — remove admin (auth required)
- GET /api/health — health check (shows DB + AI status)
- CORS enabled
- MongoDB Atlas for persistent storage (free tier)
- Falls back to in-memory storage if MongoDB unavailable
- Chat logging to database

### 4. Deployment (Render.com)
- package.json with "start": "node server.js"
- .env file for JWT_SECRET, MONGODB_URI, GEMINI_API_KEY, institution info
- Push to GitHub
- Deploy on Render as Web Service
- Free tier works
- Set environment variables in Render dashboard

## FILE STRUCTURE

project/
├── server.js          (Express backend, MongoDB, Gemini AI, all routes)
├── package.json       (express, bcryptjs, jsonwebtoken, cors, dotenv, uuid, mongoose, @google/generative-ai)
├── .env               (JWT_SECRET, MONGODB_URI, GEMINI_API_KEY, institution config)
├── .gitignore         (node_modules/, .env)
├── README.md
└── public/
    ├── index.html     (chatbot frontend)
    └── admin.html     (admin panel frontend)

## CHATBOT RESPONSE MAP

Build a keyword-response map covering:
- Courses (keyword: "course") → list all courses with descriptions
- Each individual course (keywords: course names) → detailed info
- Fees (keywords: "fee", "cost", "price", "how much", "charge") → price breakdown
- Schedule (keywords: "schedule", "time", "batch", "class") → all time slots
- Location (keywords: "location", "where", "address", "find") → full address
- Enrollment (keywords: "enroll", "register", "join", "sign up", "start") → steps + enroll button
- Trial class (keywords: "trial", "free class", "demo") → trial info
- Placement test (keywords: "placement test", "test", "assessment") → test info
- Contact (keywords: "contact", "phone", "email", "whatsapp") → contact details
- Greetings (keywords: "hello", "hi", "hey") → welcome message with feature list
- Thanks (keywords: "thank", "thanks") → polite follow-up
- About (keywords: "about", "who") → institution description
- Help (keywords: "help", "assist") → feature list
- Default → catch-all with all feature summaries

## DESIGN

- Color scheme: gradient purple-blue (#667eea to #764ba2)
- Font: Poppins from Google Fonts
- Chat bubbles: bot on left with avatar, user on right with gradient background
- Typing indicator (3 bouncing dots) before bot replies
- Admin panel: cards layout, tabs for overview/students/admins/settings
- Modern, clean, responsive

## KEY BEHAVIORS

1. When user mentions "enroll" or "register" → show an "Enroll Now" button in chat
2. When user clicks "Enroll Now" → show inline enrollment form in chat
3. Enrollment form submits via fetch to /api/students/enroll
4. Success shows confirmation message with student name and course
5. Quick reply buttons hide after first user message
6. Admin panel stores JWT in localStorage, auto-validates on page load
7. Admin can add other admin emails from the dashboard
8. Default admin email cannot be removed
```

---

## HOW TO USE

1. Fill in the placeholders above with client info
2. Give the prompt to the AI (or use it yourself)
3. Get the code
4. Push to GitHub
5. Deploy on Render
6. Done

## PLACEHOLDER REFERENCE

| Placeholder | Example |
|---|---|
| {{INSTITUTION_NAME}} | Elite Learning Academy |
| {{INSTITUTION_TYPE}} | IELTS and English coaching centre |
| {{LOCATION}} | Gulshan, Dhaka |
| {{COUNTRY}} | Bangladesh |
| {{COURSES}} | IELTS Preparation, Conversational English, Academic Writing |
| {{FEE_GROUP}} | ৳4,500/month |
| {{FEE_PRIVATE}} | ৳8,000/month |
| {{SCHEDULE}} | Morning 9-11 AM (Sun-Wed), Evening 5-7 PM (Sun-Wed), Weekend Fri-Sat 10AM-1PM or 3PM-6PM |
| {{ADDRESS}} | Gulshan, Dhaka, Bangladesh |
| {{ADMISSION_RULES}} | Free placement test required. Free trial class available. |
| {{CONTACT_INFO}} | Phone, Email, WhatsApp through chat |
| {{LANGUAGE}} | English (or Bangla, Arabic, etc.) |
| {{ADMIN_EMAIL}} | client@gmail.com |
| {{ADMIN_PASSWORD}} | desiredpassword |

## DEPLOYMENT CHECKLIST

### Free Accounts Needed
- [ ] MongoDB Atlas (cloud.mongodb.com) — free 512MB
- [ ] Google AI Studio (aistudio.google.com/apikey) — free Gemini API key
- [ ] Render (render.com) — free web hosting
- [ ] GitHub — free code hosting

### Setup Steps
- [ ] Create MongoDB Atlas cluster → get connection string
- [ ] Get Gemini API key from Google AI Studio
- [ ] Push code to GitHub repo
- [ ] Go to render.com → New Web Service
- [ ] Connect GitHub repo
- [ ] Build: npm install
- [ ] Start: node server.js
- [ ] Add env vars:
  - JWT_SECRET = any random string
  - MONGODB_URI = your MongoDB connection string
  - GEMINI_API_KEY = your Gemini API key
  - INSTITUTION_NAME = client name
  - COURSES = their courses
  - FEES_GROUP = group price
  - FEES_PRIVATE = private price
  - SCHEDULE = their timings
  - INSTITUTION_LOCATION = their address
  - ADMISSION = their admission rules
- [ ] Deploy
- [ ] Share chatbot URL with client
- [ ] Share admin URL + credentials with client
