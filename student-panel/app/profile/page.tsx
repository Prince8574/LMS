'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import './profile.css'

interface StudentProfile {
  _id: string
  studentId: string
  name: string
  email: string
  phone?: string
  dateOfBirth?: string
  address?: string
  enrollmentDate: string
  status: string
  avatar?: string
}

export default function ProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [showCropModal, setShowCropModal] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [croppedImage, setCroppedImage] = useState<Blob | null>(null)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [showPhoneModal, setShowPhoneModal] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    dateOfBirth: '',
    address: ''
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('studentToken')
      if (!token) {
        router.push('/login')
        return
      }

      const res = await fetch('/api/student/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (res.ok) {
        const data = await res.json()
        setProfile(data.student)
        setFormData({
          name: data.student.name || '',
          phone: data.student.phone || '',
          dateOfBirth: data.student.dateOfBirth ? new Date(data.student.dateOfBirth).toISOString().split('T')[0] : '',
          address: data.student.address || ''
        })
      } else {
        router.push('/login')
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select an image file' })
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image size should be less than 5MB' })
      return
    }

    // Read file and show crop modal
    const reader = new FileReader()
    reader.onload = () => {
      setSelectedImage(reader.result as string)
      setShowCropModal(true)
    }
    reader.readAsDataURL(file)
    
    // Reset input
    e.target.value = ''
  }

  const handleCropComplete = async () => {
    if (!croppedImage) return

    setUploadingAvatar(true)
    setMessage(null)
    setShowCropModal(false)

    try {
      const token = localStorage.getItem('studentToken')
      const formData = new FormData()
      formData.append('avatar', croppedImage, 'avatar.jpg')

      const res = await fetch('/api/student/avatar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      if (res.ok) {
        const data = await res.json()
        setProfile(prev => prev ? { ...prev, avatar: data.avatarUrl } : null)
        setMessage({ type: 'success', text: 'Avatar updated successfully!' })
        
        // Update localStorage with new avatar
        const currentUser = localStorage.getItem('studentUser')
        if (currentUser) {
          const userData = JSON.parse(currentUser)
          userData.avatar = data.avatarUrl
          localStorage.setItem('studentUser', JSON.stringify(userData))
        }
        
        // Force page reload to update header
        setTimeout(() => {
          window.location.reload()
        }, 1000)
      } else {
        const error = await res.json()
        setMessage({ type: 'error', text: error.error || 'Failed to upload avatar' })
      }
    } catch (error) {
      console.error('Error uploading avatar:', error)
      setMessage({ type: 'error', text: 'Error uploading avatar' })
    } finally {
      setUploadingAvatar(false)
      setSelectedImage(null)
      setCroppedImage(null)
    }
  }

  const handleSave = async () => {
    // Validate required fields
    if (!formData.name.trim()) {
      setMessage({ type: 'error', text: 'Name is required' })
      return
    }

    setSaving(true)
    setMessage(null)

    try {
      const token = localStorage.getItem('studentToken')
      const res = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        const data = await res.json()
        setProfile(data.student)
        setEditing(false)
        setMessage({ type: 'success', text: 'Profile updated successfully!' })
        
        // Update localStorage with new user data
        const currentUser = localStorage.getItem('studentUser')
        if (currentUser) {
          const userData = JSON.parse(currentUser)
          userData.name = data.student.name
          if (data.student.avatar) {
            userData.avatar = data.student.avatar
          }
          localStorage.setItem('studentUser', JSON.stringify(userData))
        }
        
        // Force page reload to update header
        setTimeout(() => {
          window.location.reload()
        }, 1000)
      } else {
        const error = await res.json()
        setMessage({ type: 'error', text: error.error || 'Failed to update profile' })
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      setMessage({ type: 'error', text: 'Error updating profile' })
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      name: profile?.name || '',
      phone: profile?.phone || '',
      dateOfBirth: profile?.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : '',
      address: profile?.address || ''
    })
    setEditing(false)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not set'
    return new Date(dateString).toLocaleDateString('en-GB')
  }

  if (loading) {
    return <div className="loading">Loading profile...</div>
  }

  if (!profile) {
    return <div className="error">Profile not found</div>
  }

  return (
    <>
      <Header />
      <div className="page-layout">
        <Sidebar />
        <div className="profile-container">
          <div className="profile-header">
            <button className="back-btn" onClick={() => router.back()}>
              ← Back
            </button>
          </div>

      {message && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="profile-layout">
        <div className="profile-left-card">
          <div className="avatar-wrapper">
            <div className="avatar-circle">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} />
              ) : (
                <span className="avatar-initial">{profile.name.charAt(0).toUpperCase()}</span>
              )}
            </div>
            <label className="avatar-upload-btn" title="Change avatar">
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                disabled={uploadingAvatar}
                style={{ display: 'none' }}
              />
              {uploadingAvatar ? '⏳' : '📷'}
            </label>
          </div>
          <h2 className="profile-name">{profile.name}</h2>
          <p className="student-id">ID: {profile.studentId}</p>
          <span className={`status-badge status-${profile.status}`}>
            {profile.status}
          </span>
          <button className="change-avatar-btn">
            🖼️ Change Avatar
          </button>
        </div>

        <div className="profile-right-card">
          <div className="details-header">
            <h3>Personal Information</h3>
            {!editing ? (
              <button className="edit-btn" onClick={() => setEditing(true)}>
                ✏️ Edit
              </button>
            ) : (
              <div className="edit-actions">
                <button className="cancel-btn" onClick={handleCancel}>
                  Cancel
                </button>
                <button className="save-btn" onClick={handleSave} disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            )}
          </div>

          <div className="info-grid">
            <div className="info-row">
              <label>Full Name</label>
              {editing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              ) : (
                <p>{profile.name}</p>
              )}
            </div>

            <div className="info-row">
              <label>Email</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                <p style={{ flex: 1, margin: 0 }}>{profile.email}</p>
                {!editing && (
                  <button 
                    className="change-email-btn"
                    onClick={() => setShowEmailModal(true)}
                    title="Change Email"
                  >
                    🔄 Change
                  </button>
                )}
              </div>
            </div>

            <div className="info-row">
              <label>Phone</label>
              {editing ? (
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 1234567890"
                />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                  <p style={{ flex: 1, margin: 0 }}>{profile.phone || 'Not set'}</p>
                  <button 
                    className="change-email-btn"
                    onClick={() => setShowPhoneModal(true)}
                    title="Change Phone"
                  >
                    🔄 Change
                  </button>
                </div>
              )}
            </div>

            <div className="info-row">
              <label>Date of Birth</label>
              {editing ? (
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                />
              ) : (
                <p>{formatDate(profile.dateOfBirth || '')}</p>
              )}
            </div>

            <div className="info-row">
              <label>Address</label>
              {editing ? (
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter your address"
                  rows={3}
                />
              ) : (
                <p>{profile.address || 'Not set'}</p>
              )}
            </div>

            <div className="info-row">
              <label>Enrollment Date</label>
              <p>{formatDate(profile.enrollmentDate)}</p>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>

    {/* Image Crop Modal */}
    {showCropModal && selectedImage && (
      <ImageCropModal
        image={selectedImage}
        onCropComplete={(blob) => {
          setCroppedImage(blob)
          handleCropComplete()
        }}
        onCancel={() => {
          setShowCropModal(false)
          setSelectedImage(null)
        }}
      />
    )}

    {/* Email Change Modal */}
    {showEmailModal && (
      <EmailChangeModal
        currentEmail={profile?.email || ''}
        onSuccess={(newEmail) => {
          setProfile(prev => prev ? { ...prev, email: newEmail } : null)
          setShowEmailModal(false)
          setMessage({ type: 'success', text: 'Email updated successfully!' })
          setTimeout(() => setMessage(null), 3000)
        }}
        onCancel={() => setShowEmailModal(false)}
      />
    )}

    {/* Phone Change Modal */}
    {showPhoneModal && (
      <PhoneChangeModal
        currentPhone={profile?.phone || ''}
        onSuccess={(newPhone) => {
          setProfile(prev => prev ? { ...prev, phone: newPhone } : null)
          setShowPhoneModal(false)
          setMessage({ type: 'success', text: 'Phone number updated successfully!' })
          setTimeout(() => setMessage(null), 3000)
        }}
        onCancel={() => setShowPhoneModal(false)}
      />
    )}
    </>
  )
}

// Image Crop Modal Component
function ImageCropModal({ 
  image, 
  onCropComplete, 
  onCancel 
}: { 
  image: string
  onCropComplete: (blob: Blob) => void
  onCancel: () => void
}) {
  const [zoom, setZoom] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const imageRef = React.useRef<HTMLImageElement | null>(null)
  const [imageLoaded, setImageLoaded] = useState(false)

  React.useEffect(() => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      imageRef.current = img
      setImageLoaded(true)
    }
    img.onerror = (e) => {
      console.error('Image load error:', e)
    }
    img.src = image
  }, [image])

  const drawCanvas = React.useCallback(() => {
    const canvas = canvasRef.current
    const img = imageRef.current
    if (!canvas || !img || !imageLoaded) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const size = 300
    canvas.width = size
    canvas.height = size

    // Clear canvas
    ctx.clearRect(0, 0, size, size)

    // Calculate scaling to fit image in circle
    const scale = Math.max(size / img.width, size / img.height) * zoom
    const w = img.width * scale
    const h = img.height * scale
    const x = (size - w) / 2 + position.x
    const y = (size - h) / 2 + position.y

    // Save context state
    ctx.save()

    // Create circular clipping path
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
    ctx.closePath()
    ctx.clip()

    // Draw image
    ctx.drawImage(img, x, y, w, h)

    // Restore context
    ctx.restore()

    // Draw border
    ctx.strokeStyle = '#e0e0e0'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2 - 1.5, 0, Math.PI * 2)
    ctx.stroke()
  }, [zoom, position, imageLoaded])

  React.useEffect(() => {
    if (imageLoaded) {
      drawCanvas()
    }
  }, [drawCanvas, imageLoaded])

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleCrop = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.toBlob((blob) => {
      if (blob) {
        onCropComplete(blob)
      }
    }, 'image/jpeg', 0.95)
  }

  return (
    <div className="crop-modal-overlay">
      <div className="crop-modal">
        <h3>Adjust Your Photo</h3>
        <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '1rem', textAlign: 'center' }}>
          Drag to reposition • Use slider to zoom
        </p>
        <div 
          className="crop-canvas-container"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        >
          <canvas ref={canvasRef} className="crop-canvas" />
        </div>
        <div className="crop-controls">
          <label>Zoom: {zoom.toFixed(1)}x</label>
          <input
            type="range"
            min="1"
            max="3"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="zoom-slider"
          />
        </div>
        <div className="crop-actions">
          <button onClick={onCancel} className="cancel-btn">
            Cancel
          </button>
          <button onClick={handleCrop} className="save-btn" disabled={!imageLoaded}>
            {imageLoaded ? 'Save Photo' : 'Loading...'}
          </button>
        </div>
      </div>
    </div>
  )
}


// Email Change Modal Component
function EmailChangeModal({
  currentEmail,
  onSuccess,
  onCancel
}: {
  currentEmail: string
  onSuccess: (newEmail: string) => void
  onCancel: () => void
}) {
  const [step, setStep] = useState<'enter-email' | 'verify-otp'>('enter-email')
  const [newEmail, setNewEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [timer, setTimer] = useState(0)
  const otpInputs = React.useRef<(HTMLInputElement | null)[]>([])

  React.useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [timer])

  const handleSendOTP = async () => {
    if (!newEmail.trim()) {
      setError('Please enter an email address')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(newEmail)) {
      setError('Please enter a valid email address')
      return
    }

    if (newEmail.toLowerCase() === currentEmail.toLowerCase()) {
      setError('New email must be different from current email')
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('studentToken')
      const res = await fetch('/api/student/email/request-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newEmail })
      })

      const data = await res.json()

      if (res.ok) {
        setStep('verify-otp')
        setTimer(60)
        setTimeout(() => otpInputs.current[0]?.focus(), 100)
      } else {
        setError(data.error || 'Failed to send OTP')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOTPChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return

    const newOTP = [...otp]
    newOTP[index] = value.slice(-1)
    setOtp(newOTP)

    if (value && index < 5) {
      otpInputs.current[index + 1]?.focus()
    }
  }

  const handleOTPKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1]?.focus()
    }
  }

  const handleVerifyOTP = async () => {
    const otpString = otp.join('')
    if (otpString.length !== 6) {
      setError('Please enter complete OTP')
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('studentToken')
      const res = await fetch('/api/student/email/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newEmail, otp: otpString })
      })

      const data = await res.json()

      if (res.ok) {
        onSuccess(data.newEmail)
      } else {
        setError(data.error || 'Invalid OTP')
        setOtp(['', '', '', '', '', ''])
        otpInputs.current[0]?.focus()
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('studentToken')
      const res = await fetch('/api/student/email/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newEmail })
      })

      const data = await res.json()

      if (res.ok) {
        setTimer(60)
        setOtp(['', '', '', '', '', ''])
        otpInputs.current[0]?.focus()
      } else {
        setError(data.error || 'Failed to resend OTP')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="email-modal-overlay">
      <div className="email-modal">
        {step === 'enter-email' ? (
          <>
            <h3>Change Email Address</h3>
            <p className="modal-subtitle">
              Enter your new email address. We'll send a verification code to confirm.
            </p>

            <div className="modal-field">
              <label>Current Email</label>
              <input
                type="email"
                value={currentEmail}
                disabled
                className="disabled-input"
              />
            </div>

            <div className="modal-field">
              <label>New Email Address</label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Enter new email"
                disabled={loading}
              />
            </div>

            {error && <div className="modal-error">{error}</div>}

            <div className="modal-actions">
              <button onClick={onCancel} className="cancel-btn" disabled={loading}>
                Cancel
              </button>
              <button onClick={handleSendOTP} className="primary-btn" disabled={loading}>
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </div>
          </>
        ) : (
          <>
            <h3>Verify Email</h3>
            <p className="modal-subtitle">
              Enter the 6-digit code sent to<br />
              <strong>{newEmail}</strong>
            </p>

            <div className="otp-container">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={el => otpInputs.current[index] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOTPChange(index, e.target.value)}
                  onKeyDown={(e) => handleOTPKeyDown(index, e)}
                  className="otp-input"
                  disabled={loading}
                />
              ))}
            </div>

            {error && <div className="modal-error">{error}</div>}

            <div className="resend-section">
              {timer > 0 ? (
                <p className="timer-text">Resend OTP in {timer}s</p>
              ) : (
                <button onClick={handleResendOTP} className="resend-btn" disabled={loading}>
                  Resend OTP
                </button>
              )}
            </div>

            <div className="modal-actions">
              <button onClick={() => setStep('enter-email')} className="cancel-btn" disabled={loading}>
                Back
              </button>
              <button onClick={handleVerifyOTP} className="primary-btn" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}


// Phone Change Modal Component
function PhoneChangeModal({
  currentPhone,
  onSuccess,
  onCancel
}: {
  currentPhone: string
  onSuccess: (newPhone: string) => void
  onCancel: () => void
}) {
  const [step, setStep] = useState<'enter-phone' | 'verify-otp'>('enter-phone')
  const [newPhone, setNewPhone] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [timer, setTimer] = useState(0)
  const otpInputs = React.useRef<(HTMLInputElement | null)[]>([])

  React.useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [timer])

  const validatePhone = (phone: string) => {
    const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  }

  const handleSendOTP = async () => {
    if (!newPhone.trim()) {
      setError('Please enter a phone number')
      return
    }

    if (!validatePhone(newPhone)) {
      setError('Please enter a valid 10-digit Indian phone number')
      return
    }

    const cleanPhone = newPhone.replace(/\s/g, '');
    const currentClean = currentPhone.replace(/\s/g, '');
    
    if (cleanPhone === currentClean || cleanPhone === currentClean.replace('+91', '')) {
      setError('New phone must be different from current phone')
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('studentToken')
      const res = await fetch('/api/student/phone/request-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newPhone })
      })

      const data = await res.json()

      if (res.ok) {
        setStep('verify-otp')
        setTimer(60)
        setTimeout(() => otpInputs.current[0]?.focus(), 100)
      } else {
        setError(data.error || 'Failed to send OTP')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOTPChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return

    const newOTP = [...otp]
    newOTP[index] = value.slice(-1)
    setOtp(newOTP)

    if (value && index < 5) {
      otpInputs.current[index + 1]?.focus()
    }
  }

  const handleOTPKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1]?.focus()
    }
  }

  const handleVerifyOTP = async () => {
    const otpString = otp.join('')
    if (otpString.length !== 6) {
      setError('Please enter complete OTP')
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('studentToken')
      const res = await fetch('/api/student/phone/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newPhone, otp: otpString })
      })

      const data = await res.json()

      if (res.ok) {
        onSuccess(data.newPhone)
      } else {
        setError(data.error || 'Invalid OTP')
        setOtp(['', '', '', '', '', ''])
        otpInputs.current[0]?.focus()
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('studentToken')
      const res = await fetch('/api/student/phone/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newPhone })
      })

      const data = await res.json()

      if (res.ok) {
        setTimer(60)
        setOtp(['', '', '', '', '', ''])
        otpInputs.current[0]?.focus()
      } else {
        setError(data.error || 'Failed to resend OTP')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="email-modal-overlay">
      <div className="email-modal">
        {step === 'enter-phone' ? (
          <>
            <h3>Change Phone Number</h3>
            <p className="modal-subtitle">
              Enter your new phone number. We'll send a verification code via SMS.
            </p>

            <div className="modal-field">
              <label>Current Phone</label>
              <input
                type="tel"
                value={currentPhone || 'Not set'}
                disabled
                className="disabled-input"
              />
            </div>

            <div className="modal-field">
              <label>New Phone Number</label>
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+91 1234567890"
                disabled={loading}
              />
              <small style={{ color: '#666', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>
                Enter 10-digit number or with +91 prefix
              </small>
            </div>

            {error && <div className="modal-error">{error}</div>}

            <div className="modal-actions">
              <button onClick={onCancel} className="cancel-btn" disabled={loading}>
                Cancel
              </button>
              <button onClick={handleSendOTP} className="primary-btn" disabled={loading}>
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </div>
          </>
        ) : (
          <>
            <h3>Verify Phone Number</h3>
            <p className="modal-subtitle">
              Enter the 6-digit code sent to<br />
              <strong>{newPhone}</strong>
            </p>

            <div className="otp-container">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={el => otpInputs.current[index] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOTPChange(index, e.target.value)}
                  onKeyDown={(e) => handleOTPKeyDown(index, e)}
                  className="otp-input"
                  disabled={loading}
                />
              ))}
            </div>

            {error && <div className="modal-error">{error}</div>}

            <div className="resend-section">
              {timer > 0 ? (
                <p className="timer-text">Resend OTP in {timer}s</p>
              ) : (
                <button onClick={handleResendOTP} className="resend-btn" disabled={loading}>
                  Resend OTP
                </button>
              )}
            </div>

            <div className="modal-actions">
              <button onClick={() => setStep('enter-phone')} className="cancel-btn" disabled={loading}>
                Back
              </button>
              <button onClick={handleVerifyOTP} className="primary-btn" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
