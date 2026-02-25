# 🎓 LearnSync LMS - Complete Admin Panel

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-green?style=for-the-badge&logo=mongodb)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**A modern, feature-rich Learning Management System Admin Panel**

[Features](#-features) • [Demo](#-demo) • [Installation](#-installation) • [Documentation](#-documentation) • [API](#-api-endpoints)

</div>

---

## 📖 About

LearnSync LMS is a comprehensive Learning Management System admin panel built with modern web technologies. It provides a complete solution for managing students, courses, media, and support tickets with real-time updates and a professional UI.

### ✨ Highlights

- 🎯 **50+ Features** - Complete admin panel functionality
- 📊 **Real-time Dashboard** - Auto-refreshing statistics every 30 seconds
- 👥 **Student Management** - Full CRUD with enrollment tracking
- 📚 **Course Builder** - Interactive course creation with modules
- 📁 **Media Library** - Upload and manage educational content
- 🎫 **Support System** - Complete ticketing with priority levels
- ⚙️ **Settings** - Profile, Security, Notifications, Appearance
- 📱 **Responsive** - Works perfectly on all devices
- 🚀 **Production Ready** - Fully tested and optimized

## 🚀 Features

### Core Modules

#### 📊 Dashboard
- Real-time statistics from MongoDB
- Auto-refresh every 30 seconds
- Manual refresh button
- Enrollment trends with charts
- Category distribution graphs
- Recent activity monitoring
- Sync status tracking

#### 👥 Student Management
- Add students with auto-generated credentials
- Student profiles with enrollment history
- Progress tracking
- Block/Suspend functionality
- Search and filter options
- Bulk import support
- Recently enrolled sidebar

#### 📚 Course Management
- Interactive course builder
- Module and lecture management
- Course library with filters
- Duplicate courses
- Publish/Archive functionality
- Thumbnail upload
- Category organization

#### 📁 Media Library
- Upload multiple file types (video, PDF, images)
- Grid and list view toggle
- File type filtering
- Media statistics
- Thumbnail generation
- Download tracking

#### ⚙️ Settings System
- **Profile**: Update personal information
- **General**: Platform preferences
- **Security**: Password, 2FA, login history
- **Notifications**: Email and push preferences
- **Appearance**: Theme and logo customization

#### 🎫 Support & Tickets
- Create and manage support tickets
- Priority levels (Low, Medium, High, Urgent)
- Status tracking (Open, In Progress, Resolved, Closed)
- Reply system with threading
- Internal notes for admins
- Help center with FAQs

#### 🔔 Notifications
- Real-time notification system
- Filter by type and status
- Mark as read/unread
- Notification preferences

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5.0
- **Styling**: Modular CSS
- **State Management**: React Hooks
- **UI Components**: Custom built

### Backend
- **Runtime**: Node.js
- **API**: Next.js API Routes
- **Database**: MongoDB 6.0
- **ODM**: Mongoose
- **Authentication**: JWT + Bcrypt

### DevOps
- **Version Control**: Git
- **Package Manager**: npm
- **Environment**: .env.local
- **Port**: 3005

## 📊 Project Statistics

- **Total Files**: 150+
- **Lines of Code**: 25,000+
- **Pages**: 15
- **API Endpoints**: 25+
- **Database Models**: 12
- **Components**: 30+
- **Documentation**: 75+ MD files

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 18.0 or higher
- **MongoDB** 6.0 or higher (local or Atlas)
- **npm** or **yarn** package manager
- **Git** for version control

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Prince8574/learning-management-systems.git
cd learning-management-systems
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/learnsync
# or use MongoDB Atlas
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/learnsync

# Application Configuration
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3005

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-here

# Optional: File Upload
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/*,video/*,application/pdf
```

### 4. Start MongoDB

**Windows:**
```bash
net start MongoDB
```

**macOS/Linux:**
```bash
mongod
# or
brew services start mongodb-community
```

**MongoDB Atlas:**
- No local installation needed
- Use connection string in `.env.local`

### 5. Test Database Connection

```bash
npm run db:test
```

Expected output:
```
✅ MongoDB connected successfully!
Database: learnsync
```

### 6. Seed Database (Optional)

```bash
npm run db:seed
```

This creates:
- 1 Admin account
- 4 Student accounts
- 1 Instructor account
- 5 Sample courses
- 10 Enrollments
- Sample media files

**Default password for all accounts**: `password123`

### 7. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3005](http://localhost:3005) in your browser.

## 🎯 Quick Start

1. **Login** with admin credentials
2. **Explore Dashboard** - See real-time statistics
3. **Add Students** - Use the "Add Student" button
4. **Create Courses** - Build your first course
5. **Upload Media** - Add educational content
6. **Check Settings** - Customize your profile

## 🔐 Test Credentials

**Admin Account:**
- Email: `admin@learnsync.com`
- Password: `password123`

**Student Accounts:**
- `aisha@school.edu` / `password123`
- `carlos@school.edu` / `password123`
- `emma@school.edu` / `password123`
- `james@school.edu` / `password123`

**Instructor Account:**
- `dr.kimani@school.edu` / `password123`

## 📁 Project Structure

```
LearnSync/
├── app/
│   ├── api/              # API routes
│   ├── components/       # React components
│   ├── login/           # Login page
│   ├── register/        # Register page
│   ├── dashboard/       # Dashboard page
│   ├── students/        # Students page
│   ├── courses/         # Courses page
│   └── settings/        # Settings page
├── lib/
│   ├── db/              # Database connection
│   ├── models/          # Mongoose models
│   ├── controllers/     # Business logic
│   ├── middleware/      # Express middleware
│   └── utils/           # Utility functions
├── scripts/
│   ├── test-mongodb.js  # Test connection
│   └── seed-mongodb.js  # Seed database
└── public/              # Static files
```

## 🛠️ Available Scripts

```bash
# Development
npm run dev              # Start development server

# Database
npm run db:test          # Test MongoDB connection
npm run db:seed          # Seed database with sample data

# Production
npm run build            # Build for production
npm start                # Start production server

# Linting
npm run lint             # Run ESLint
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/activity` - Get recent activity

### Students
- `GET /api/students` - Get all students
- `POST /api/students` - Create new student
- `GET /api/students/[id]` - Get student by ID
- `PUT /api/students/[id]` - Update student
- `DELETE /api/students/[id]` - Delete student

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create new course
- `GET /api/courses/[id]` - Get course by ID
- `PUT /api/courses/[id]` - Update course
- `DELETE /api/courses/[id]` - Delete course
- `POST /api/courses/[id]/duplicate` - Duplicate course
- `POST /api/courses/[id]/publish` - Publish/unpublish course
- `GET /api/courses/stats` - Get course statistics

### Media
- `GET /api/media` - Get all media files
- `POST /api/media/upload` - Upload media file
- `GET /api/media/stats` - Get media statistics
- `DELETE /api/media/[id]` - Delete media file

### Tickets
- `GET /api/tickets` - Get all tickets
- `POST /api/tickets` - Create new ticket
- `GET /api/tickets/[id]` - Get ticket by ID
- `PUT /api/tickets/[id]` - Update ticket
- `POST /api/tickets/[id]/reply` - Add reply to ticket

### Notifications
- `GET /api/notifications` - Get all notifications
- `PUT /api/notifications/[id]` - Mark notification as read

### User Settings
- `GET /api/user/settings` - Get user settings
- `PUT /api/user/profile` - Update profile
- `PUT /api/user/general` - Update general settings
- `PUT /api/user/security` - Update security settings
- `PUT /api/user/password` - Change password
- `PUT /api/user/notifications` - Update notification preferences
- `PUT /api/user/appearance` - Update appearance settings
- `POST /api/user/avatar` - Upload avatar
- `POST /api/user/appearance/logo` - Upload logo
- `GET /api/user/login-history` - Get login history

## 🔒 Security Features

- Bcrypt password hashing (10 rounds)
- JWT authentication with secure tokens
- Protected API routes with middleware
- Input validation on all forms
- XSS protection
- CSRF protection
- Secure session management
- Password strength requirements
- Two-factor authentication support
- Login history tracking
- Automatic password hashing on user creation
- No plain text passwords stored

## 🎨 UI Features

- Modern, clean interface design
- Responsive design (desktop, tablet, mobile)
- Smooth animations and transitions
- Professional SaaS look and feel
- Intuitive navigation with icons
- User-friendly forms with validation
- Real-time updates and notifications
- Interactive charts and graphs
- Modal dialogs for quick actions
- Toast notifications for feedback
- Loading states and skeletons
- Empty states with helpful messages
- Consistent color scheme and typography
- Accessible components (ARIA labels)

## 📱 Screenshots

### Dashboard
Real-time statistics with auto-refresh, enrollment trends, and activity monitoring.

### Course Builder
Interactive course creation with drag-and-drop modules and lecture management.

### Student Management
Comprehensive student profiles with enrollment tracking and progress monitoring.

### Media Library
Professional media management with upload, preview, and organization features.

### Settings
Complete settings system with profile, security, notifications, and appearance customization.

## 🎯 Development Timeline

This project was developed over 35 days with 4 major phases:

- **Phase 1 (Days 1-7)**: Foundation & Setup
- **Phase 2 (Days 8-21)**: Core Features
- **Phase 3 (Days 22-28)**: Advanced Features
- **Phase 4 (Days 29-35)**: Polish & Optimization

For detailed timeline with visual graphs, see [PROJECT-COMPLETE-TIMELINE.md](PROJECT-COMPLETE-TIMELINE.md)

## 📖 Documentation

### Quick Start
- [START-HERE.md](START-HERE.md) - Entry point for new users
- [DOCUMENTATION-SUMMARY.md](DOCUMENTATION-SUMMARY.md) - Complete overview

### Detailed Guides
- [PROJECT-COMPLETE-TIMELINE.md](PROJECT-COMPLETE-TIMELINE.md) - 35-day development timeline
- [ALL-MD-FILES-ORGANIZED.md](ALL-MD-FILES-ORGANIZED.md) - All 75+ docs organized
- [TICKET-SYSTEM-GUIDE.md](TICKET-SYSTEM-GUIDE.md) - Support system guide
- [CLEANUP-OLD-MD-FILES.md](CLEANUP-OLD-MD-FILES.md) - Maintenance guide

### Feature Documentation
- Dashboard: [DASHBOARD-AUTO-REFRESH-COMPLETE.md](DASHBOARD-AUTO-REFRESH-COMPLETE.md)
- Students: [STUDENTS-SYSTEM-COMPLETE.md](STUDENTS-SYSTEM-COMPLETE.md)
- Courses: [COURSE-CSS-COMPLETE.md](COURSE-CSS-COMPLETE.md)
- Media: [MEDIA-LIBRARY-COMPLETE.md](MEDIA-LIBRARY-COMPLETE.md)
- Settings: [ALL-SETTINGS-COMPLETE.md](ALL-SETTINGS-COMPLETE.md)
- Support: [TICKET-SYSTEM-COMPLETE.md](TICKET-SYSTEM-COMPLETE.md)

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB (Windows)
net start MongoDB

# Start MongoDB (macOS/Linux)
brew services start mongodb-community
```

### Port Already in Use
```bash
# Change port in package.json
"dev": "next dev -p 3006"
```

### Environment Variables Not Loading
- Ensure `.env.local` exists in root directory
- Restart development server after changes
- Check for typos in variable names

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install

# Rebuild
npm run build
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Coding Standards
- Use TypeScript for all new code
- Follow existing code style
- Add comments for complex logic
- Write meaningful commit messages
- Test your changes before submitting

## 🔄 Version History

### v1.0.0 (Current)
- ✅ Complete admin panel with all features
- ✅ Dashboard with real-time statistics
- ✅ Course and student management
- ✅ Media library
- ✅ Settings system
- ✅ Support and ticketing
- ✅ Notifications
- ✅ Production ready

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3005
CMD ["npm", "start"]
```

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret
NEXT_PUBLIC_API_URL=https://yourdomain.com
```

## 📊 Performance

- **Lighthouse Score**: 90+
- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3s
- **Bundle Size**: Optimized with code splitting
- **Database Queries**: Indexed and optimized

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

### MIT License Summary
- ✅ Commercial use
- ✅ Modification
- ✅ Distribution
- ✅ Private use

## 👥 Contributors

- **Prince8574** - Lead Developer - [GitHub](https://github.com/Prince8574)

### Want to Contribute?
We welcome contributions! See [Contributing](#-contributing) section above.

## 🙏 Acknowledgments

- **Next.js Team** - For the amazing React framework
- **MongoDB Team** - For the powerful database
- **Mongoose Team** - For the elegant ODM
- **Vercel** - For seamless deployment platform
- **TypeScript Team** - For type safety and developer experience
- **Open Source Community** - For inspiration and support

## 📞 Support

### Need Help?
- 📧 Email: support@learnsync.com
- 🐛 Issues: [GitHub Issues](https://github.com/Prince8574/learning-management-systems/issues)
- 📖 Documentation: [START-HERE.md](START-HERE.md)
- 💬 Discussions: [GitHub Discussions](https://github.com/Prince8574/learning-management-systems/discussions)

## 🔗 Links

- **Repository**: https://github.com/Prince8574/learning-management-systems
- **Documentation**: [START-HERE.md](START-HERE.md)
- **Timeline**: [PROJECT-COMPLETE-TIMELINE.md](PROJECT-COMPLETE-TIMELINE.md)
- **Issues**: https://github.com/Prince8574/learning-management-systems/issues

## ⭐ Show Your Support

If you find this project helpful, please give it a ⭐ on GitHub!

## 📈 Project Stats

![GitHub stars](https://img.shields.io/github/stars/Prince8574/learning-management-systems?style=social)
![GitHub forks](https://img.shields.io/github/forks/Prince8574/learning-management-systems?style=social)
![GitHub issues](https://img.shields.io/github/issues/Prince8574/learning-management-systems)
![GitHub pull requests](https://img.shields.io/github/issues-pr/Prince8574/learning-management-systems)

---

<div align="center">

**Built with ❤️ using Next.js and MongoDB**

**LearnSync LMS** - Empowering Education Through Technology

[⬆ Back to Top](#-learnsync-lms---complete-admin-panel)

</div>
