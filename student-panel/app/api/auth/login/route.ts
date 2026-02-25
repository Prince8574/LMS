import { NextRequest } from 'next/server'
import connectDB from '@/lib/db/mongodb'
import User from '@/lib/models/User'
import Student from '@/lib/models/Student'
import { comparePassword, generateToken } from '@/lib/utils/auth'
import { successResponse, errorResponse } from '@/lib/utils/response'

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const { email, password } = body

    // Validation
    if (!email || !password) {
      return errorResponse('Email and password are required', 400)
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return errorResponse('Invalid email or password', 401)
    }

    // Check if user is a student
    if (user.role !== 'student') {
      return errorResponse('Access denied. Student accounts only.', 403)
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password)
    if (!isPasswordValid) {
      return errorResponse('Invalid email or password', 401)
    }

    // Get student profile
    const student = await Student.findOne({ userId: user._id })
    if (!student) {
      return errorResponse('Student profile not found', 404)
    }

    // Check if student is active
    if (student.status === 'blocked') {
      return errorResponse('Your account has been blocked. Please contact support.', 403)
    }

    if (student.status === 'suspended') {
      return errorResponse('Your account has been suspended. Please contact support.', 403)
    }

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
          avatar: user.avatar,
        },
        student: {
          id: student._id,
          studentId: student.studentId,
          status: student.status,
        },
      },
      'Login successful'
    )
  } catch (error: any) {
    console.error('Login error:', error)
    return errorResponse('Internal server error', 500)
  }
}
