# 🎓 Student Panel Development Plan

## 📊 Overview

Creating a separate Student Panel that runs on port 3006, shares the same MongoDB database with Admin Panel (port 3005), and provides student-specific features.

---

## 🏗️ Architecture

```
Project Structure:
├── LMS/ (Current - Admin Panel - Port 3005)
│   ├── app/
│   ├── lib/
│   └── package.json
│
└── student-panel/ (New - Student Panel - Port 3006)
    ├── app/
    │   ├── (auth)/
    │   │   ├── login/
    │   │   └── register/
    │   ├── dashboard/
    │   ├── courses/
    │   ├── my-courses/
    │   ├── assignments/
    │   ├── grades/
    │   ├── profile/
    │   └── support/
    ├── components/
    ├── lib/
    │   ├── db/ (shared connection)
    │   ├── models/ (shared models)
    │   └── controllers/
    └── package.json
```

---

## 🎯 Features to Build

### Phase 1: Foundation (Day 1)
1. ✅ Create student-panel folder
2. ✅ Initialize Next.js 14 with TypeScript
3. ✅ Configure port 3006
4. ✅ Setup shared database connection
5. ✅ Create basic layout

### Phase 2: Authentication (Day 1-2)
1. ✅ Student Login page
2. ✅ Student Register page
3. ✅ JWT authentication
4. ✅ Protected routes
5. ✅ Role-based access (student only)

### Phase 3: Student Dashboard (Day 2-3)
1. ✅ Dashboard with enrolled courses
2. ✅ Progress tracking
3. ✅ Upcoming assignments
4. ✅ Recent grades
5. ✅ Announcements

### Phase 4: Course Features (Day 3-4)
1. ✅ Browse available courses
2. ✅ Course enrollment
3. ✅ My Courses page
4. ✅ Course content viewer
5. ✅ Lecture videos/materials

### Phase 5: Additional Features (Day 4-5)
1. ✅ Assignments submission
2. ✅ Grades view
3. ✅ Profile management
4. ✅ Support tickets
5. ✅ Notifications

---

## 🎨 Student Panel Pages

### 1. Authentication
- `/login` - Student login
- `/register` - Student registration

### 2. Main Pages
- `/dashboard` - Student dashboard
- `/courses` - Browse all courses
- `/my-courses` - Enrolled courses
- `/my-courses/[id]` - Course detail with lectures
- `/assignments` - All assignments
- `/assignments/[id]` - Assignment detail
- `/grades` - View grades
- `/profile` - Student profile
- `/support` - Support tickets
- `/notifications` - Notifications

---

## 🔄 Real-time Sync with Admin

### Shared Database Models:
- ✅ User (with role: 'student')
- ✅ Student
- ✅ Course
- ✅ Enrollment
- ✅ Lecture
- ✅ Assignment (new)
- ✅ Grade (new)
- ✅ Ticket
- ✅ Notification

### Admin Actions → Student Panel Updates:
1. Admin creates course → Student can browse
2. Admin enrolls student → Shows in My Courses
3. Admin creates assignment → Student sees in Assignments
4. Admin adds grade → Student sees in Grades
5. Admin replies to ticket → Student gets notification

---

## 🎨 UI Design for Student Panel

### Color Scheme:
- Primary: Blue (#3B82F6)
- Secondary: Green (#10B981)
- Background: Light (#F9FAFB)
- Text: Dark (#1F2937)

### Layout:
- Top Navigation Bar
- Sidebar (collapsible on mobile)
- Main Content Area
- Footer

### Components:
- Course Cards
- Progress Bars
- Assignment Cards
- Grade Tables
- Notification Badges

---

## 📦 Technology Stack

### Frontend:
- Next.js 14 (App Router)
- TypeScript
- React Hooks
- Modular CSS

### Backend:
- Next.js API Routes
- Shared MongoDB connection
- Shared Mongoose models

### Authentication:
- JWT tokens
- Role-based access control
- Protected routes

---

## 🚀 Implementation Steps

### Step 1: Create Folder Structure
```bash
mkdir student-panel
cd student-panel
npx create-next-app@latest . --typescript --app --no-tailwind
```

### Step 2: Configure Port
```json
// package.json
"scripts": {
  "dev": "next dev -p 3006",
  "build": "next build",
  "start": "next start -p 3006"
}
```

### Step 3: Setup Environment
```env
MONGODB_URI=mongodb://localhost:27017/learnsync
JWT_SECRET=same-as-admin-panel
NEXT_PUBLIC_API_URL=http://localhost:3006
ADMIN_API_URL=http://localhost:3005
```

### Step 4: Share Database Connection
- Copy `lib/db/` from admin panel
- Copy `lib/models/` from admin panel
- Create student-specific controllers

### Step 5: Build Pages
- Create authentication pages
- Create dashboard
- Create course pages
- Create profile pages

---

## 📊 Database Schema Updates

### New Models Needed:

#### Assignment Model
```typescript
{
  title: string
  description: string
  courseId: ObjectId
  dueDate: Date
  maxPoints: number
  attachments: string[]
  createdBy: ObjectId (instructor)
  createdAt: Date
}
```

#### Submission Model
```typescript
{
  assignmentId: ObjectId
  studentId: ObjectId
  content: string
  attachments: string[]
  submittedAt: Date
  grade?: number
  feedback?: string
}
```

#### Grade Model
```typescript
{
  studentId: ObjectId
  courseId: ObjectId
  assignmentId?: ObjectId
  grade: number
  maxGrade: number
  feedback?: string
  gradedBy: ObjectId
  gradedAt: Date
}
```

---

## 🔐 Security Considerations

1. ✅ Students can only access their own data
2. ✅ Students cannot access admin routes
3. ✅ JWT validation on every request
4. ✅ Role-based middleware
5. ✅ Input validation
6. ✅ XSS protection

---

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

---

## 🎯 Success Criteria

1. ✅ Student can login/register
2. ✅ Student can view enrolled courses
3. ✅ Student can browse available courses
4. ✅ Student can view course content
5. ✅ Student can submit assignments
6. ✅ Student can view grades
7. ✅ Student can update profile
8. ✅ Student can create support tickets
9. ✅ Real-time sync with admin panel
10. ✅ Responsive on all devices

---

## 📈 Timeline

- **Day 1**: Setup + Authentication (4-6 hours)
- **Day 2**: Dashboard + Course Browsing (4-6 hours)
- **Day 3**: My Courses + Content Viewer (4-6 hours)
- **Day 4**: Assignments + Grades (4-6 hours)
- **Day 5**: Profile + Support + Polish (4-6 hours)

**Total**: 5 days (20-30 hours)

---

## 🚀 Getting Started

Ready to start? I'll create:
1. Student panel folder structure
2. Basic Next.js setup
3. Port 3006 configuration
4. Shared database connection
5. Login/Register pages
6. Student dashboard

Shall I proceed? 🎯
