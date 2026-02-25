'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import './welcome.css'

export default function WelcomePage() {
  const router = useRouter()
  const [studentName, setStudentName] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('studentToken')
    const user = localStorage.getItem('studentUser')
    
    if (!token) {
      router.push('/login')
      return
    }

    if (user) {
      const userData = JSON.parse(user)
      setStudentName(userData.name || 'Student')
    }

    // 3 seconds ke baad dashboard pe redirect
    const timer = setT