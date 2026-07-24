require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const mongoose = require('mongoose');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'elite_learning_academy_secret_key_2024';
const DEFAULT_ADMIN_EMAIL = 'hasanjunayed921@gmail.com';
const DEFAULT_ADMIN_PASSWORD = 'junayed0739C';

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ─── MongoDB ───
const adminSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  password: String,
  createdAt: { type: String, default: () => new Date().toISOString() },
});
const studentSchema = new mongoose.Schema({
  id: String,
  name: String,
  email: String,
  phone: String,
  course: String,
  schedule: String,
  createdAt: { type: String, default: () => new Date().toISOString() },
  status: { type: String, default: 'active' },
});
const chatLogSchema = new mongoose.Schema({
  message: String,
  response: String,
  createdAt: { type: String, default: () => new Date().toISOString() },
});

let Admin, Student, ChatLog;
let useDb = false;

async function connectDB() {
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('YOUR_USERNAME')) {
    console.log('No MongoDB URI — using in-memory storage');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    Admin = mongoose.model('Admin', adminSchema);
    Student = mongoose.model('Student', studentSchema);
    ChatLog = mongoose.model('ChatLog', chatLogSchema);
    useDb = true;
    console.log('Connected to MongoDB Atlas');
  } catch (e) {
    console.log('MongoDB failed, using in-memory:', e.message);
  }
}

// ─── In-memory fallback ───
const memAdmins = new Map();
const memStudents = [];
const memChats = [];

// ─── Gemini AI ───
let genAI = null;
let geminiModel = null;

if (process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('YOUR_GEMINI')) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  console.log('Gemini AI enabled');
} else {
  console.log('No Gemini API key — using keyword matching');
}

const SYSTEM_PROMPT = `You are a friendly, helpful customer service chatbot for ${process.env.INSTITUTION_NAME || 'Elite Learning Academy'}, a ${process.env.INSTITUTION_TYPE || 'coaching centre'} in ${process.env.INSTITUTION_LOCATION || 'Dhaka, Bangladesh'}.

Here is the information about the institution:

COURSES: ${process.env.COURSES || 'IELTS Preparation, Conversational English, Academic Writing'}
FEES: Group classes: ${process.env.FEES_GROUP || '৳4,500/month'}, One-on-one: ${process.env.FEES_PRIVATE || '৳8,000/month'}
SCHEDULE: ${process.env.SCHEDULE || 'Morning 9-11 AM, Evening 5-7 PM, Weekend batches'}
ADMISSION: ${process.env.ADMISSION || 'Free placement test required. Free trial class available.'}
LOCATION: ${process.env.INSTITUTION_LOCATION || 'Gulshan, Dhaka, Bangladesh'}

RULES:
- Be friendly, encouraging, and conversational
- Use emojis naturally but don't overdo it
- Always provide specific information (fees, schedule, location) when asked
- If a student wants to enroll, tell them to click the enroll button below the chat
- If they ask about trial class, confirm it's free
- If they ask about placement test, confirm it's free and takes 30 minutes
- Keep responses concise (2-4 sentences max unless they ask for details)
- Never make up information not provided above
- If unsure, say "Let me connect you with our team for more details"
- Respond in the same language the student uses`;

async function aiReply(message) {
  if (!geminiModel) return null;
  try {
    const result = await geminiModel.generateContent({
      contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPT + '\n\nStudent: ' + message }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 200 },
    });
    return result.response.text();
  } catch (e) {
    console.log('Gemini error:', e.message);
    return null;
  }
}

// ─── Keyword fallback ───
const KEYWORDS = {
  "course": "We offer three main courses:\n\n📚 **IELTS Preparation**\n📚 **Conversational English**\n📚 **Academic Writing**\n\nWhich one interests you? 😊",
  "ielts": "Our **IELTS Preparation** covers all 4 modules with practice tests, personalized feedback, and small batches. Want to know about fees or schedule?",
  "conversational": "Our **Conversational English** builds everyday skills, pronunciation, fluency, and vocabulary. Want to know about fees or schedule?",
  "speaking": "Our **Conversational English** builds everyday skills, pronunciation, fluency, and vocabulary. Want to know about fees or schedule?",
  "writing": "Our **Academic Writing** covers essays, reports, business writing, and grammar improvement. Want to know about fees or schedule?",
  "fee": `Fee structure:\n\n💰 **Group Classes:** ${process.env.FEES_GROUP || '৳4,500/month'}\n💰 **One-on-One:** ${process.env.FEES_PRIVATE || '৳8,000/month'}\n\nWant to know about the schedule?`,
  "cost": `Fee structure:\n\n💰 **Group Classes:** ${process.env.FEES_GROUP || '৳4,500/month'}\n💰 **One-on-One:** ${process.env.FEES_PRIVATE || '৳8,000/month'}\n\nWant to know about the schedule?`,
  "price": `Fee structure:\n\n💰 **Group Classes:** ${process.env.FEES_GROUP || '৳4,500/month'}\n💰 **One-on-One:** ${process.env.FEES_PRIVATE || '৳8,000/month'}\n\nWant to know about the schedule?`,
  "how much": `Fee structure:\n\n💰 **Group Classes:** ${process.env.FEES_GROUP || '৳4,500/month'}\n💰 **One-on-One:** ${process.env.FEES_PRIVATE || '৳8,000/month'}\n\nWant to know about the schedule?`,
  "schedule": `Class schedule:\n\n⏰ **Morning:** ${process.env.SCHEDULE || '9-11 AM (Sun-Wed)'}\n⏰ **Evening:** 5-7 PM (Sun-Wed)\n⏰ **Weekend:** Fri & Sat 10AM-1PM or 3PM-6PM\n\nWhich time works for you?`,
  "time": `Class schedule:\n\n⏰ **Morning:** 9-11 AM (Sun-Wed)\n⏰ **Evening:** 5-7 PM (Sun-Wed)\n⏰ **Weekend:** Fri & Sat 10AM-1PM or 3PM-6PM\n\nWhich time works for you?`,
  "batch": `Class schedule:\n\n⏰ **Morning:** 9-11 AM (Sun-Wed)\n⏰ **Evening:** 5-7 PM (Sun-Wed)\n⏰ **Weekend:** Fri & Sat 10AM-1PM or 3PM-6PM\n\nWhich time works for you?`,
  "location": `We're in **${process.env.INSTITUTION_LOCATION || 'Gulshan, Dhaka'}**!\n\nWant a free trial class?`,
  "where": `We're in **${process.env.INSTITUTION_LOCATION || 'Gulshan, Dhaka'}**!\n\nWant a free trial class?`,
  "enroll": "Enrolling is easy!\n\n📝 **Step 1:** Free placement test\n📝 **Step 2:** Choose course & batch\n📝 **Step 3:** Complete enrollment\n\nWe offer a **FREE trial class**! Click below to enroll.",
  "register": "Enrolling is easy!\n\n📝 **Step 1:** Free placement test\n📝 **Step 2:** Choose course & batch\n📝 **Step 3:** Complete enrollment\n\nWe offer a **FREE trial class**! Click below to enroll.",
  "join": "Enrolling is easy!\n\n📝 **Step 1:** Free placement test\n📝 **Step 2:** Choose course & batch\n📝 **Step 3:** Complete enrollment\n\nWe offer a **FREE trial class**! Click below to enroll.",
  "trial": "Yes! We offer a **FREE trial class**! 🎉\n\n✅ Experience our teaching\n✅ Meet instructors\n✅ See if it's right for you\n\nNo commitment required!",
  "demo": "Yes! We offer a **FREE trial class**! 🎉\n\n✅ Experience our teaching\n✅ Meet instructors\n✅ See if it's right for you\n\nNo commitment required!",
  "placement test": "Our **free placement test** covers reading, writing, and grammar. Takes 30 minutes. No pressure!",
  "contact": `Reach us:\n\n📞 Phone: Through this chat\n📧 Email: Through this chat\n📍 Visit: ${process.env.INSTITUTION_LOCATION || 'Gulshan, Dhaka'}`,
  "hello": `Hello! Welcome to ${process.env.INSTITUTION_NAME || 'Elite Learning Academy'}! 😊\n\nI can help with courses, fees, schedule, enrollment, and location. What would you like to know?`,
  "hi": `Hello! Welcome to ${process.env.INSTITUTION_NAME || 'Elite Learning Academy'}! 😊\n\nI can help with courses, fees, schedule, enrollment, and location. What would you like to know?`,
  "hey": `Hello! Welcome to ${process.env.INSTITUTION_NAME || 'Elite Learning Academy'}! 😊\n\nI can help with courses, fees, schedule, enrollment, and location. What would you like to know?`,
  "thank": "You're welcome! Anything else?",
  "thanks": "You're welcome! Anything else?",
  "help": "I can help with:\n\n📚 **Courses** — details about each course\n💰 **Fees** — pricing info\n⏰ **Schedule** — class timings\n📝 **Enrollment** — how to join\n📍 **Location** — where we are",
};

const FALLBACK = `Thanks for your interest in ${process.env.INSTITUTION_NAME || 'Elite Learning Academy'}!\n\nI can help with courses, fees, schedule, enrollment, and location. What would you like to know?`;

function keywordReply(msg) {
  const l = msg.toLowerCase();
  for (const k of Object.keys(KEYWORDS)) {
    if (l.includes(k)) return KEYWORDS[k];
  }
  return FALLBACK;
}

// ─── Auth middleware ───
function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return res.status(401).json({ error: 'Access denied' });
  try { req.admin = jwt.verify(h.split(' ')[1], JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
}

// ─── DB helpers ───
async function getAdmin(email) {
  if (useDb) return Admin.findOne({ email });
  return memAdmins.get(email) || null;
}
async function saveAdmin(email, password) {
  const hash = await bcrypt.hash(password, 10);
  if (useDb) return Admin.create({ email, password: hash });
  memAdmins.set(email, { email, password: hash, createdAt: new Date().toISOString() });
}
async function listAdmins() {
  if (useDb) return Admin.find({}, 'email createdAt');
  return Array.from(memAdmins.values());
}
async function deleteAdmin(email) {
  if (useDb) return Admin.deleteOne({ email });
  memAdmins.delete(email);
}
async function saveStudent(data) {
  if (useDb) return Student.create(data);
  memStudents.push(data);
  return data;
}
async function listStudents() {
  if (useDb) return Student.find({});
  return memStudents;
}
async function logChat(message, response) {
  if (useDb) return ChatLog.create({ message, response });
  memChats.push({ message, response, createdAt: new Date().toISOString() });
}

// ─── Routes ───
app.get('/api/health', (req, res) => res.json({ status: 'ok', db: useDb ? 'mongodb' : 'memory', ai: geminiModel ? 'gemini' : 'keywords' }));

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });

  let response = await aiReply(message);
  if (!response) response = keywordReply(message);

  logChat(message, response);
  res.json({ success: true, response });
});

app.post('/api/students/enroll', async (req, res) => {
  const { name, email, phone, course, schedule } = req.body;
  if (!name || !email || !phone || !course) return res.status(400).json({ error: 'All fields required' });
  const s = { id: uuidv4(), name, email, phone, course, schedule: schedule || 'Not specified', createdAt: new Date().toISOString(), status: 'active' };
  await saveStudent(s);
  res.json({ success: true, message: 'Enrollment successful!', student: { id: s.id, name: s.name, email: s.email, course: s.course } });
});

app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const a = await getAdmin(email);
  if (!a || !(await bcrypt.compare(password, a.password))) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ email: a.email, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ success: true, token, admin: { email: a.email, createdAt: a.createdAt } });
});

app.post('/api/admin/register', auth, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const existing = await getAdmin(email);
  if (existing) return res.status(400).json({ error: 'Admin already exists' });
  await saveAdmin(email, password);
  res.json({ success: true });
});

app.post('/api/admin/change-password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Both passwords required' });
  const a = await getAdmin(req.admin.email);
  if (!a) return res.status(404).json({ error: 'Admin not found' });
  if (!(await bcrypt.compare(currentPassword, a.password))) return res.status(401).json({ error: 'Wrong password' });
  a.password = await bcrypt.hash(newPassword, 10);
  if (useDb) await a.save();
  else memAdmins.set(req.admin.email, a);
  res.json({ success: true, message: 'Password changed' });
});

app.get('/api/admin/admins', auth, async (req, res) => {
  const list = await listAdmins();
  res.json({ success: true, admins: list.map(a => ({ email: a.email, createdAt: a.createdAt })) });
});

app.get('/api/admin/students', auth, async (req, res) => {
  const list = await listStudents();
  res.json({ success: true, students: list });
});

app.delete('/api/admin/remove', auth, async (req, res) => {
  const email = req.query.email;
  if (!email) return res.status(400).json({ error: 'Email required' });
  if (email === DEFAULT_ADMIN_EMAIL) return res.status(400).json({ error: 'Cannot remove default admin' });
  await deleteAdmin(email);
  res.json({ success: true });
});

app.get('/admin', (req, res) => res.sendFile(__dirname + '/public/admin.html'));
app.get('/', (req, res) => res.sendFile(__dirname + '/public/index.html'));

// ─── Start ───
async function start() {
  await connectDB();

  const existing = await getAdmin(DEFAULT_ADMIN_EMAIL);
  if (!existing) {
    await saveAdmin(DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD);
    console.log('Default admin created:', DEFAULT_ADMIN_EMAIL);
  }

  app.listen(PORT, () => {
    console.log(`\n🎓 ${process.env.INSTITUTION_NAME || 'Elite Learning Academy'}`);
    console.log(`🌐 http://localhost:${PORT}`);
    console.log(`🔐 http://localhost:${PORT}/admin`);
    console.log(`💾 Database: ${useDb ? 'MongoDB Atlas' : 'In-memory'}`);
    console.log(`🤖 AI: ${geminiModel ? 'Google Gemini' : 'Keyword matching'}`);
    console.log(`\n✅ Admin: ${DEFAULT_ADMIN_EMAIL} / ${DEFAULT_ADMIN_PASSWORD}\n`);
  });
}

start();
