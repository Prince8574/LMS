import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import connectDB from '@/lib/db/mongodb'
import Media from '@/lib/models/Media'
import Enrollment from '@/lib/models/Enrollment'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    let decoded: any

    try {
      decoded = jwt.verify(token, JWT_SECRET)
    } catch (err) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      )
    }

    // Get student's enrolled courses
    const enrollments = await Enrollment.find({ 
      studentId: decoded.userId,
      status: 'active'
    }).select('courseId')

    const enrolledCourseIds = enrollments.map(e => e.courseId)

    // Get media files from enrolled courses
    const mediaFiles = await Media.find({
      $or: [
        { courseId: { $in: enrolledCourseIds } },
        { isPublic: true }
      ]
    })
      .populate('uploadedBy', 'name')
      .sort({ uploadDate: -1 })
      .lean()

    // Format response
    const formattedMedia = mediaFiles.map(file => ({
      _id: file._id,
      filename: file.fileName,
      originalName: file.title,
      fileType: file.mimeType,
      fileSize: file.fileSize,
      url: file.fileUrl,
      uploadedBy: file.uploadedBy?.name || 'Unknown',
      uploadDate: file.createdAt,
      category: file.category || 'resource',
      tags: file.tags || [],
    }))

    return NextResponse.json({
      success: true,
      data: formattedMedia,
    })
  } catch (error: any) {
    console.error('Media fetch error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch media' },
      { status: 500 }
    )
  }
}
