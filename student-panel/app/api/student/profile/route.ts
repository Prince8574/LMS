import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/utils/auth'
import connectDB from '@/lib/db/mongodb'
import Student from '@/lib/models/Student'
import User from '@/lib/models/User'

export async function GET(req: NextRequest) {
  try {
    // Verify token
    const token = req.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized - No token provided' }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token - Please login again' }, { status: 401 })
    }

    await connectDB()

    const student = await Student.findOne({ userId: decoded.userId })
    
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    return NextResponse.json({ student })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    // Verify token
    const token = req.headers.get('authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized - No token provided' }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token - Please login again' }, { status: 401 })
    }

    const body = await req.json()
    const { name, phone, dateOfBirth, address } = body

    await connectDB()

    const student = await Student.findOne({ userId: decoded.userId })
    
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // Update student
    if (name) student.name = name
    if (phone) student.phone = phone
    if (dateOfBirth) student.dateOfBirth = new Date(dateOfBirth)
    if (address) student.address = address

    await student.save()

    // Update user name if changed
    if (name) {
      await User.findByIdAndUpdate(decoded.userId, { name })
    }

    return NextResponse.json({ 
      message: 'Profile updated successfully',
      student 
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
