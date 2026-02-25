import { NextRequest } from 'next/server'
import connectDB from '@/lib/db/mongodb'
import User from '@/lib/models/User'
import Student from '@/lib/models/Student'
import { hashPassword, generateToken } from '@/lib/utils/auth'
import { successResponse, errorResponse } from '@/lib/utils/response'

// Generate unique student ID
function generateStudentId(): string {
  const prefix = 'STU'
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `${prefix}${timestamp}${random}`
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const { name, email, password, phone } = body

    // Validation
    if (!name || !email || !password) {
      return errorResponse('Name, email, and password are required', 400)
    }

    if (password.length < 6) {
      return errorResponse('Password must be at least 6 characters', 400)
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return errorResponse('Email already registered', 400)
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'student',
    })

    // Generate unique student ID
    let studentId = generateStudentId()
    let studentIdExists = await Student.findOne({ studentId })
    
    // Ensure unique student ID
    while (studentIdExists) {
      studentId = generateStudentId()
      studentIdExists = await Student.findOne({ studentId })
    }

    // Create student profile
    const student = await Student.create({
      userId: user._id,
      studentId,
      name,
      email: email.toLowerCase(),
      phone: phone || '',
      status: 'active',
      enrollmentDate: new Date(),
    })

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    })

    // Return success
    return successResponse(
      {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        student: {
          id: student._id,
          studentId: student.studentId,
          status: student.status,
        },
      },
      'Registration successful',
      201
    )
  } catch (error: any) {
    console.error('Registration error:', error)
    return errorResponse('Internal server error', 500)
  }
}
