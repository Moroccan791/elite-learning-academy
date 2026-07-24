# Elite Learning Academy - Chatbot System

A complete customer service chatbot with admin panel and cloud database for Elite Learning Academy, an IELTS and English coaching centre in Dhaka, Bangladesh.

## Features

### 🎓 Chatbot Features
- **Intelligent Responses** - Understands and answers questions about:
  - Course information (IELTS, Conversational English, Academic Writing)
  - Fees and pricing (৳4,500/month group, ৳8,000/month 1-on-1)
  - Class schedules (Morning, Evening, Weekend batches)
  - Enrollment process
  - Location details (Gulshan, Dhaka)
  - Free trial classes and placement tests

- **Quick Replies** - One-click buttons for common questions
- **Student Enrollment** - Built-in form to collect student information
- **Responsive Design** - Works on desktop and mobile devices

### 🔐 Admin Panel Features
- **Secure Authentication** - JWT-based login system
- **Email-Based Access Control** - Only authorized emails can access
- **Student Management** - View all enrolled students
- **Admin Management** - Add/remove admin users
- **Password Management** - Change password anytime
- **Dashboard** - Quick stats and overview

### ☁️ Cloud Database (Firebase)
- **Real-time Sync** - Data updates across all devices
- **Automatic Backups** - Data is safely stored in the cloud
- **Scalable** - Grows with your coaching center

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and update:
```env
PORT=3000
JWT_SECRET=your-secret-key
ADMIN_EMAIL=hasanjunayed921@gmail.com
ADMIN_PASSWORD=admin123
```

### 3. Start the Server
```bash
npm start
```

### 4. Access the System
- **Chatbot:** http://localhost:3000
- **Admin Panel:** http://localhost:3000/admin
- **API Health Check:** http://localhost:3000/api/health

## Default Admin Credentials

- **Email:** hasanjunayed921@gmail.com
- **Password:** admin123

**⚠️ Change the password immediately after first login!**

## Firebase Setup (Optional)

For cloud database storage, follow the [Firebase Setup Guide](FIREBASE_SETUP.md).

Without Firebase, the system uses in-memory storage (data is lost on server restart).

## API Endpoints

### Public Endpoints
- `POST /api/chat` - Send message to chatbot
- `POST /api/students/enroll` - Enroll a new student
- `GET /api/health` - Health check

### Admin Endpoints (Require Authentication)
- `POST /api/admin/login` - Admin login
- `POST /api/admin/register` - Add new admin
- `POST /api/admin/change-password` - Change password
- `GET /api/admin/admins` - List all admins
- `DELETE /api/admin/remove/:email` - Remove admin
- `GET /api/admin/students` - List all students

## Project Structure

```
elite-learning-academy-chatbot/
├── public/
│   ├── index.html          # Chatbot interface
│   └── admin.html          # Admin panel
├── server.js               # Backend server
├── package.json            # Dependencies
├── .env                    # Environment variables
├── FIREBASE_SETUP.md       # Firebase configuration guide
└── README.md               # This file
```

## Customization

### Adding New Courses
Edit `server.js` and update the `generateChatResponse` function to include new courses.

### Changing Colors
Edit the CSS in `public/index.html` and `public/admin.html` to match your branding.

### Adding New Admin Emails
1. Login to admin panel
2. Go to "Admin Management" tab
3. Click "Add New Admin"
4. Enter email and password

## Deployment

### Local Development
```bash
npm run dev
```

### Production
1. Set up Firebase (see FIREBASE_SETUP.md)
2. Update `.env` with production values
3. Run `npm start`
4. Use PM2 or similar for process management

### Cloud Deployment
The system can be deployed to:
- Heroku
- Vercel
- AWS
- Google Cloud Platform
- Any Node.js hosting

## Security Notes

1. **Change default password** immediately
2. **Use strong JWT secret** in production
3. **Enable Firebase Authentication** for production
4. **Implement rate limiting** for API endpoints
5. **Use HTTPS** in production

## Support

For issues or questions:
1. Check the server logs
2. Verify environment variables
3. Test API endpoints
4. Review Firebase setup (if using cloud storage)

## License

This project is proprietary software for Elite Learning Academy.

## Credits

Built with:
- Node.js + Express
- Firebase Firestore
- JWT Authentication
- Modern HTML5/CSS3/JavaScript
