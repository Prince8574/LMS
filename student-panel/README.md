# 🎓 LearnSync - Student Panel

Student portal for the LearnSync Learning Management System.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create `.env.local` file (already created with default values)

### 3. Start Development Server
```bash
npm run dev
```

Server will start on **http://localhost:3006**

## 📁 Project Structure

```
student-panel/
├── app/
│   ├── (auth)/
│   │   ├── login/          # Student login
│   │   └── register/       # Student registration
│   ├── dashboard/          # Student dashboard
│   ├── courses/            # Browse courses
│   ├── my-courses/         # Enrolled courses
│   ├── assignments/        # Assignments
│   ├── grades/             # View grades
│   ├── profile/            # Student profile
│   └── support/            # Support tickets
├── components/             # Reusable components
├── lib/
│   ├── db/                # Database connection
│   ├── models/            # Mongoose models (shared)
│   ├── controllers/       # Business logic
│   └── utils/             # Utility functions
└── public/                # Static files
```

## 🎯 Features

### Phase 1: Authentication ✅
- Student login
- Student registration
- JWT authentication
- Protected routes

### Phase 2: Dashboard (In Progress)
- Enrolled courses overview
- Progress tracking
- Upcoming assignments
- Recent grades

### Phase 3: Courses (Planned)
- Browse available courses
- Course enrollment
- View course content
- Watch lectures

### Phase 4: Additional Features (Planned)
- Submit assignments
- View grades
- Profile management
- Support tickets

## 🔗 Integration

This student panel shares the same MongoDB database with the Admin Panel (port 3005):
- Same User model
- Same Course model
- Same Enrollment model
- Real-time sync

## 🎨 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: MongoDB (shared)
- **Authentication**: JWT
- **Styling**: CSS Modules

## 📝 Environment Variables

```env
MONGODB_URI=mongodb://localhost:27017/learnsync
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3006
ADMIN_API_URL=http://localhost:3005
JWT_SECRET=your-super-secret-jwt-key-here
```

## 🚀 Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📊 Status

**Current Phase**: Foundation Complete ✅
**Next Phase**: Authentication Pages
**Port**: 3006
**Database**: Shared with Admin Panel

---

**Built with ❤️ for LearnSync LMS**
