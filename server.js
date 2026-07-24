require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'elite_learning_academy_secret_key_2024';
const DEFAULT_ADMIN_EMAIL = 'hasanjunayed921@gmail.com';
const DEFAULT_ADMIN_PASSWORD = 'junayed0739C';

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const admins = new Map();
const students = [];

async function init() {
  admins.set(DEFAULT_ADMIN_EMAIL, {
    email: DEFAULT_ADMIN_EMAIL,
    password: await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10),
    createdAt: new Date().toISOString(),
  });
}

function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return res.status(401).json({ error: 'Access denied' });
  try {
    req.admin = jwt.verify(h.split(' ')[1], JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: 'Invalid token' }); }
}

const CHAT = {
  "course": "We offer three main courses at Elite Learning Academy:\n\n\ud83d\udcda **IELTS Preparation** - Comprehensive test prep\n\ud83d\udcda **Conversational English** - Improve your speaking skills\n\ud83d\udcda **Academic Writing** - Master professional writing\n\nWhich one interests you? \ud83d\ude0a",
  "ielts": "Our **IELTS Preparation** course helps you achieve your target band score!\n\n\u2705 Listening, Reading, Writing, and Speaking modules\n\u2705 Practice tests with real exam conditions\n\u2705 Personalized feedback and tips\n\u2705 Small batch sizes for individual attention\n\nWant to know about fees or schedule? \ud83c\udfaf",
  "conversational": "Our **Conversational English** course helps you speak with confidence!\n\n\u2705 Everyday conversation skills\n\u2705 Pronunciation and fluency\n\u2705 Real-life scenarios and role plays\n\u2705 Building vocabulary naturally\n\nWant to know about fees or timing? \ud83d\udcac",
  "speaking": "Our **Conversational English** course helps you speak with confidence!\n\n\u2705 Everyday conversation skills\n\u2705 Pronunciation and fluency\n\u2705 Real-life scenarios and role plays\n\u2705 Building vocabulary naturally\n\nWant to know about fees or timing? \ud83d\udcac",
  "writing": "Our **Academic Writing** course teaches you professional writing skills:\n\n\u2705 Essay and report writing\n\u2705 Business correspondence\n\u2705 Research paper structure\n\u2705 Grammar and style improvement\n\nWant to know about fees or schedule? \u270d\ufe0f",
  "fee": "Our fee structure:\n\n\ud83d\udcb0 **Group Classes:** \u09f34,500/month\n\ud83d\udcb0 **One-on-One Classes:** \u09f38,000/month\n\nBoth include course materials and progress tracking.\n\nWant to know about the schedule? \ud83d\udcc5",
  "cost": "Our fee structure:\n\n\ud83d\udcb0 **Group Classes:** \u09f34,500/month\n\ud83d\udcb0 **One-on-One Classes:** \u09f38,000/month\n\nBoth include course materials and progress tracking.\n\nWant to know about the schedule? \ud83d\udcc5",
  "price": "Our fee structure:\n\n\ud83d\udcb0 **Group Classes:** \u09f34,500/month\n\ud83d\udcb0 **One-on-One Classes:** \u09f38,000/month\n\nBoth include course materials and progress tracking.\n\nWant to know about the schedule? \ud83d\udcc5",
  "how much": "Our fee structure:\n\n\ud83d\udcb0 **Group Classes:** \u09f34,500/month\n\ud83d\udcb0 **One-on-One Classes:** \u09f38,000/month\n\nBoth include course materials and progress tracking.\n\nWant to know about the schedule? \ud83d\udcc5",
  "schedule": "We have multiple batches:\n\n\u23f0 **Morning Batch:** 9-11 AM (Sunday-Wednesday)\n\u23f0 **Evening Batch:** 5-7 PM (Sunday-Wednesday)\n\u23f0 **Weekend Batches:**\n   \u2022 Friday & Saturday: 10 AM - 1 PM\n   \u2022 Friday & Saturday: 3 PM - 6 PM\n\nWhich time works best for you? \ud83d\udcc6",
  "time": "We have multiple batches:\n\n\u23f0 **Morning Batch:** 9-11 AM (Sunday-Wednesday)\n\u23f0 **Evening Batch:** 5-7 PM (Sunday-Wednesday)\n\u23f0 **Weekend Batches:**\n   \u2022 Friday & Saturday: 10 AM - 1 PM\n   \u2022 Friday & Saturday: 3 PM - 6 PM\n\nWhich time works best for you? \ud83d\udcc6",
  "batch": "We have multiple batches:\n\n\u23f0 **Morning Batch:** 9-11 AM (Sunday-Wednesday)\n\u23f0 **Evening Batch:** 5-7 PM (Sunday-Wednesday)\n\u23f0 **Weekend Batches:**\n   \u2022 Friday & Saturday: 10 AM - 1 PM\n   \u2022 Friday & Saturday: 3 PM - 6 PM\n\nWhich time works best for you? \ud83d\udcc6",
  "location": "We're conveniently located in **Gulshan, Dhaka**! \ud83d\udccd\n\nElite Learning Academy\nGulshan, Dhaka, Bangladesh\n\nEasily accessible by public transport. Want to visit for a free trial class?",
  "where": "We're conveniently located in **Gulshan, Dhaka**! \ud83d\udccd\n\nElite Learning Academy\nGulshan, Dhaka, Bangladesh\n\nEasily accessible by public transport. Want to visit for a free trial class?",
  "enroll": "Enrolling is easy!\n\n\ud83d\udcdd **Step 1:** Take our free placement test\n\ud83d\udcdd **Step 2:** Choose your course and batch\n\ud83d\udcdd **Step 3:** Complete enrollment\n\n**Good news:** We offer a **FREE trial class**!\n\nClick below to enroll now!",
  "register": "Enrolling is easy!\n\n\ud83d\udcdd **Step 1:** Take our free placement test\n\ud83d\udcdd **Step 2:** Choose your course and batch\n\ud83d\udcdd **Step 3:** Complete enrollment\n\n**Good news:** We offer a **FREE trial class**!\n\nClick below to enroll now!",
  "join": "Enrolling is easy!\n\n\ud83d\udcdd **Step 1:** Take our free placement test\n\ud83d\udcdd **Step 2:** Choose your course and batch\n\ud83d\udcdd **Step 3:** Complete enrollment\n\n**Good news:** We offer a **FREE trial class**!\n\nClick below to enroll now!",
  "trial": "Yes! We offer a **FREE trial class**! \ud83c\udf89\n\nThis is your chance to:\n\u2705 Experience our teaching style\n\u2705 Meet our instructors\n\u2705 See if our course is the right fit\n\nNo commitment required!",
  "demo": "Yes! We offer a **FREE trial class**! \ud83c\udf89\n\nThis is your chance to:\n\u2705 Experience our teaching style\n\u2705 Meet our instructors\n\u2705 See if our course is the right fit\n\nNo commitment required!",
  "placement test": "Our **free placement test** helps us understand your level!\n\nThe test covers:\n\u2705 Reading comprehension\n\u2705 Writing skills\n\u2705 Basic grammar\n\nTakes about 30 minutes. No pressure!",
  "test": "Our **free placement test** helps us understand your level!\n\nThe test covers:\n\u2705 Reading comprehension\n\u2705 Writing skills\n\u2705 Basic grammar\n\nTakes about 30 minutes. No pressure!",
  "contact": "Reach us:\n\n\ud83d\udcde Phone: Through this chat\n\ud83d\udce7 Email: Through this chat\n\ud83d\udcac WhatsApp: Through this chat\n\ud83d\udccd Visit: Gulshan, Dhaka",
  "hello": "Hello! Welcome to Elite Learning Academy! \ud83d\ude0a\n\nI can help you with:\n\ud83d\udcda Course information\n\ud83d\udcb0 Fees and payment\n\u23f0 Class schedules\n\ud83d\udcdd Enrollment process\n\ud83d\udccd Location details\n\nWhat would you like to know? Feel free to ask anything!",
  "hi": "Hello! Welcome to Elite Learning Academy! \ud83d\ude0a\n\nI can help you with:\n\ud83d\udcda Course information\n\ud83d\udcb0 Fees and payment\n\u23f0 Class schedules\n\ud83d\udcdd Enrollment process\n\ud83d\udccd Location details\n\nWhat would you like to know? Feel free to ask anything!",
  "hey": "Hello! Welcome to Elite Learning Academy! \ud83d\ude0a\n\nI can help you with:\n\ud83d\udcda Course information\n\ud83d\udcb0 Fees and payment\n\u23f0 Class schedules\n\ud83d\udcdd Enrollment process\n\ud83d\udccd Location details\n\nWhat would you like to know? Feel free to ask anything!",
  "thank": "You're very welcome! \ud83d\ude0a\n\nIs there anything else you'd like to know?",
  "thanks": "You're very welcome! \ud83d\ude0a\n\nIs there anything else you'd like to know?",
  "about": "Welcome to **Elite Learning Academy**! \ud83c\udf93\n\nWe're a premier IELTS and English coaching centre in Dhaka, Bangladesh:\n\n\u2705 Expert instructors\n\u2705 Small class sizes\n\u2705 Proven teaching methods\n\u2705 Flexible schedules\n\nWe've helped hundreds of students achieve their desired IELTS scores!",
  "help": "I can help you with:\n\n\ud83d\udcda **Courses:** IELTS, Conversational English, Academic Writing\n\ud83d\udcb0 **Fees:** \u09f34,500/month (group) or \u09f38,000/month (1-on-1)\n\u23f0 **Schedule:** Morning, evening, and weekend batches\n\ud83d\udcdd **Enrollment:** Free placement test required\n\ud83d\udccd **Location:** Gulshan, Dhaka\n\nWhat would you like to know? \ud83d\udcac",
};

const fallback = "Thanks for your interest in Elite Learning Academy! \ud83d\ude0a\n\nI can help you with:\n\ud83d\udcda **Courses:** IELTS, Conversational English, Academic Writing\n\ud83d\udcb0 **Fees:** \u09f34,500/month (group) or \u09f38,000/month (1-on-1)\n\u23f0 **Schedule:** Morning, evening, and weekend batches\n\ud83d\udcdd **Enrollment:** Free placement test required\n\ud83d\udccd **Location:** Gulshan, Dhaka\n\nWhat would you like to know? Just ask away! \ud83d\udcac";

function chatReply(msg) {
  const l = msg.toLowerCase();
  for (const k of Object.keys(CHAT)) {
    if (l.includes(k)) return CHAT[k];
  }
  return fallback;
}

// Routes
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.post('/api/chat', (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message required' });
  res.json({ success: true, response: chatReply(message) });
});

app.post('/api/students/enroll', (req, res) => {
  const { name, email, phone, course, schedule } = req.body;
  if (!name || !email || !phone || !course) return res.status(400).json({ error: 'All fields required' });
  const s = { id: uuidv4(), name, email, phone, course, schedule: schedule || 'Not specified', createdAt: new Date().toISOString(), status: 'active' };
  students.push(s);
  res.json({ success: true, message: 'Enrollment successful!', student: { id: s.id, name: s.name, email: s.email, course: s.course } });
});

app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const a = admins.get(email);
  if (!a || !(await bcrypt.compare(password, a.password))) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ email: a.email, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ success: true, token, admin: { email: a.email, createdAt: a.createdAt } });
});

app.post('/api/admin/register', auth, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  if (admins.has(email)) return res.status(400).json({ error: 'Admin already exists' });
  admins.set(email, { email, password: await bcrypt.hash(password, 10), createdAt: new Date().toISOString() });
  res.json({ success: true });
});

app.post('/api/admin/change-password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Both passwords required' });
  const a = admins.get(req.admin.email);
  if (!a) return res.status(404).json({ error: 'Admin not found' });
  if (!(await bcrypt.compare(currentPassword, a.password))) return res.status(401).json({ error: 'Wrong current password' });
  a.password = await bcrypt.hash(newPassword, 10);
  res.json({ success: true, message: 'Password changed' });
});

app.get('/api/admin/admins', auth, (req, res) => {
  const list = [];
  admins.forEach((v) => list.push({ email: v.email, createdAt: v.createdAt }));
  res.json({ success: true, admins: list });
});

app.get('/api/admin/students', auth, (req, res) => {
  res.json({ success: true, students });
});

app.delete('/api/admin/remove', auth, (req, res) => {
  const email = req.query.email;
  if (!email) return res.status(400).json({ error: 'Email required' });
  if (email === DEFAULT_ADMIN_EMAIL) return res.status(400).json({ error: 'Cannot remove default admin' });
  admins.delete(email);
  res.json({ success: true });
});

app.get('/admin', (req, res) => res.sendFile(__dirname + '/public/admin.html'));
app.get('/', (req, res) => res.sendFile(__dirname + '/public/index.html'));

init().then(() => {
  app.listen(PORT, () => {
    console.log('Elite Learning Academy running on http://localhost:' + PORT);
    console.log('Chat: http://localhost:' + PORT);
    console.log('Admin: http://localhost:' + PORT + '/admin');
  });
});
