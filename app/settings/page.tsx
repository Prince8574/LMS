'use client'

import { useState, useEffect } from 'react'
import AuthenticatedLayout from '../components/AuthenticatedLayout'
import { getCurrentUserId } from '@/lib/utils/auth-client'
import '../styles/settings.css'

interface UserProfile {
  id: string
  email: string
  name: string
  role: string
  avatar_url?: string
  phone?: string
  institution?: string
  bio?: string
}

interface AppearanceSettings {
  id: string
  brand_color: string
  logo_url?: string
  admin_theme: 'light' | 'dark' | 'auto'
  student_theme: 'light' | 'dark' | 'auto'
  custom_css?: string
  show_powered_by: boolean
}

interface NotificationSettings {
  id: string
  at_risk_email: boolean
  at_risk_push: boolean
  at_risk_sms: boolean
  sync_failure_email: boolean
  sync_failure_push: boolean
  sync_failure_sms: boolean
  course_completion_email: boolean
  course_completion_push: boolean
  course_completion_sms: boolean
  system_error_email: boolean
  system_error_push: boolean
  system_error_sms: boolean
  weekly_report_email: boolean
  weekly_report_push: boolean
  weekly_report_sms: boolean
  new_enrollment_email: boolean
  new_enrollment_push: boolean
  new_enrollment_sms: boolean
}

interface SecuritySettings {
  id: string
  two_factor_enabled: boolean
  sso_provider: 'disabled' | 'google' | 'microsoft' | 'saml'
  session_timeout: '4h' | '8h' | '24h' | 'never'
  trusted_devices: Array<{
    device_id: string
    device_name: string
    last_used: Date
    added_at: Date
  }>
}

interface GeneralSettings {
  id: string
  platform_language: string
  timezone: string
  date_format: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'
  student_self_registration: boolean
  guest_access: boolean
  maintenance_mode: boolean
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('profile')
  const [hasChanges, setHasChanges] = useState(false)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [appearanceSettings, setAppearanceSettings] = useState<AppearanceSettings | null>(null)
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings | null>(null)
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings | null>(null)
  const [generalSettings, setGeneralSettings] = useState<GeneralSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [userId, setUserId] = useState<string>('')

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    institution: '',
    bio: ''
  })

  // Appearance form state
  const [appearanceData, setAppearanceData] = useState({
    brand_color: '#3b82f6',
    admin_theme: 'light' as 'light' | 'dark' | 'auto',
    student_theme: 'dark' as 'light' | 'dark' | 'auto',
    show_powered_by: true
  })

  // Notification form state
  const [notificationData, setNotificationData] = useState({
    at_risk_email: true,
    at_risk_push: true,
    at_risk_sms: false,
    sync_failure_email: true,
    sync_failure_push: false,
    sync_failure_sms: false,
    course_completion_email: true,
    course_completion_push: false,
    course_completion_sms: false,
    system_error_email: true,
    system_error_push: true,
    system_error_sms: true,
    weekly_report_email: true,
    weekly_report_push: false,
    weekly_report_sms: false,
    new_enrollment_email: false,
    new_enrollment_push: false,
    new_enrollment_sms: false
  })

  // Security form state
  const [securityData, setSecurityData] = useState({
    two_factor_enabled: true,
    sso_provider: 'disabled' as 'disabled' | 'google' | 'microsoft' | 'saml',
    session_timeout: '8h' as '4h' | '8h' | '24h' | 'never'
  })

  // Password change modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Login history modal state
  const [showLoginHistory, setShowLoginHistory] = useState(false)
  const [loginHistory, setLoginHistory] = useState<any[]>([])

  // Trusted devices modal state
  const [showTrustedDevices, setShowTrustedDevices] = useState(false)

  // Custom CSS editor modal state
  const [showCssEditor, setShowCssEditor] = useState(false)
  const [customCss, setCustomCss] = useState('')

  // General form state
  const [generalData, setGeneralData] = useState({
    platform_language: 'en-US',
    timezone: 'UTC +5:30 (IST)',
    date_format: 'DD/MM/YYYY' as 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD',
    student_self_registration: false,
    guest_access: true,
    maintenance_mode: false
  })

  // Get user ID on mount
  useEffect(() => {
    const id = getCurrentUserId()
    // Set default userId in localStorage if not present
    if (typeof window !== 'undefined' && !localStorage.getItem('userId')) {
      localStorage.setItem('userId', id)
    }
    setUserId(id)
  }, [])

  // Fetch user profile and appearance settings when userId is available
  useEffect(() => {
    if (userId) {
      fetchProfile()
      fetchAppearanceSettings()
      fetchNotificationSettings()
      fetchSecuritySettings()
      fetchGeneralSettings()
    }
  }, [userId])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/user/profile', {
        headers: {
          'x-user-id': userId
        }
      })

      if (response.ok) {
        const data = await response.json()
        setProfile(data.data)
        setFormData({
          name: data.data.name || '',
          email: data.data.email || '',
          phone: data.data.phone || '',
          institution: data.data.institution || '',
          bio: data.data.bio || ''
        })
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAppearanceSettings = async () => {
    try {
      const response = await fetch('/api/user/appearance', {
        headers: {
          'x-user-id': userId
        }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Fetched appearance data:', data.data)
        setAppearanceSettings(data.data)
        setAppearanceData({
          brand_color: data.data.brand_color || '#3b82f6',
          admin_theme: data.data.admin_theme || 'light',
          student_theme: data.data.student_theme || 'dark',
          show_powered_by: data.data.show_powered_by !== undefined ? data.data.show_powered_by : true
        })
        console.log('Set appearance data:', {
          brand_color: data.data.brand_color || '#3b82f6',
          admin_theme: data.data.admin_theme || 'light',
          student_theme: data.data.student_theme || 'dark',
          show_powered_by: data.data.show_powered_by !== undefined ? data.data.show_powered_by : true
        })
      }
    } catch (error) {
      console.error('Failed to fetch appearance settings:', error)
    }
  }

  const fetchNotificationSettings = async () => {
    try {
      const response = await fetch('/api/user/notifications', {
        headers: {
          'x-user-id': userId
        }
      })

      if (response.ok) {
        const data = await response.json()
        setNotificationSettings(data.data)
        setNotificationData({
          at_risk_email: data.data.at_risk_email,
          at_risk_push: data.data.at_risk_push,
          at_risk_sms: data.data.at_risk_sms,
          sync_failure_email: data.data.sync_failure_email,
          sync_failure_push: data.data.sync_failure_push,
          sync_failure_sms: data.data.sync_failure_sms,
          course_completion_email: data.data.course_completion_email,
          course_completion_push: data.data.course_completion_push,
          course_completion_sms: data.data.course_completion_sms,
          system_error_email: data.data.system_error_email,
          system_error_push: data.data.system_error_push,
          system_error_sms: data.data.system_error_sms,
          weekly_report_email: data.data.weekly_report_email,
          weekly_report_push: data.data.weekly_report_push,
          weekly_report_sms: data.data.weekly_report_sms,
          new_enrollment_email: data.data.new_enrollment_email,
          new_enrollment_push: data.data.new_enrollment_push,
          new_enrollment_sms: data.data.new_enrollment_sms
        })
      }
    } catch (error) {
      console.error('Failed to fetch notification settings:', error)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setHasChanges(true)
  }

  const handleSaveProfile = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const data = await response.json()
        setProfile(data.data)
        setHasChanges(false)
        
        // Update localStorage with new profile data
        localStorage.setItem('userName', formData.name)
        localStorage.setItem('userEmail', formData.email)
        if (formData.phone) {
          localStorage.setItem('userPhone', formData.phone)
        }
        
        // Trigger custom event to update header
        window.dispatchEvent(new Event('userProfileUpdated'))
        
        alert('Profile updated successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Failed to save profile:', error)
      alert('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveAppearance = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/user/appearance', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify(appearanceData)
      })

      if (response.ok) {
        const data = await response.json()
        setAppearanceSettings(data.data)
        setHasChanges(false)
        alert('Appearance settings updated successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to update appearance settings')
      }
    } catch (error) {
      console.error('Failed to save appearance:', error)
      alert('Failed to update appearance settings')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveNotifications = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/user/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify(notificationData)
      })

      if (response.ok) {
        const data = await response.json()
        setNotificationSettings(data.data)
        setHasChanges(false)
        alert('Notification settings updated successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to update notification settings')
      }
    } catch (error) {
      console.error('Failed to save notifications:', error)
      alert('Failed to update notification settings')
    } finally {
      setSaving(false)
    }
  }

  const fetchSecuritySettings = async () => {
    try {
      const response = await fetch('/api/user/security', {
        headers: {
          'x-user-id': userId
        }
      })

      if (response.ok) {
        const data = await response.json()
        setSecuritySettings(data.data)
        setSecurityData({
          two_factor_enabled: data.data.two_factor_enabled,
          sso_provider: data.data.sso_provider,
          session_timeout: data.data.session_timeout
        })
      }
    } catch (error) {
      console.error('Failed to fetch security settings:', error)
    }
  }

  const handleSaveSecurity = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/user/security', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify(securityData)
      })

      if (response.ok) {
        const data = await response.json()
        setSecuritySettings(data.data)
        setHasChanges(false)
        alert('Security settings updated successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to update security settings')
      }
    } catch (error) {
      console.error('Failed to save security:', error)
      alert('Failed to update security settings')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match!')
      return
    }

    if (passwordForm.newPassword.length < 8) {
      alert('Password must be at least 8 characters long!')
      return
    }

    try {
      setSaving(true)
      const response = await fetch('/api/user/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      })

      if (response.ok) {
        alert('Password changed successfully!')
        setShowPasswordModal(false)
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to change password')
      }
    } catch (error) {
      console.error('Failed to change password:', error)
      alert('Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  const fetchLoginHistory = async () => {
    try {
      const response = await fetch('/api/user/login-history', {
        headers: {
          'x-user-id': userId
        }
      })

      if (response.ok) {
        const data = await response.json()
        setLoginHistory(data.data)
        setShowLoginHistory(true)
      }
    } catch (error) {
      console.error('Failed to fetch login history:', error)
      alert('Failed to fetch login history')
    }
  }

  const handleSaveCustomCss = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/user/appearance', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({
          ...appearanceData,
          custom_css: customCss
        })
      })

      if (response.ok) {
        const data = await response.json()
        setAppearanceSettings(data.data)
        setShowCssEditor(false)
        alert('Custom CSS saved successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to save custom CSS')
      }
    } catch (error) {
      console.error('Failed to save custom CSS:', error)
      alert('Failed to save custom CSS')
    } finally {
      setSaving(false)
    }
  }

  const fetchGeneralSettings = async () => {
    try {
      const response = await fetch('/api/user/general', {
        headers: {
          'x-user-id': userId
        }
      })

      if (response.ok) {
        const data = await response.json()
        setGeneralSettings(data.data)
        setGeneralData({
          platform_language: data.data.platform_language,
          timezone: data.data.timezone,
          date_format: data.data.date_format,
          student_self_registration: data.data.student_self_registration,
          guest_access: data.data.guest_access,
          maintenance_mode: data.data.maintenance_mode
        })
      }
    } catch (error) {
      console.error('Failed to fetch general settings:', error)
    }
  }

  const handleSaveGeneral = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/user/general', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify(generalData)
      })

      if (response.ok) {
        const data = await response.json()
        setGeneralSettings(data.data)
        setHasChanges(false)
        alert('General settings updated successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to update general settings')
      }
    } catch (error) {
      console.error('Failed to save general:', error)
      alert('Failed to update general settings')
    } finally {
      setSaving(false)
    }
  }

  const handleSecurityChange = (field: string, value: any) => {
    setSecurityData(prev => ({ ...prev, [field]: value }))
    setHasChanges(true)
  }

  const handleGeneralChange = (field: string, value: any) => {
    setGeneralData(prev => ({ ...prev, [field]: value }))
    setHasChanges(true)
  }

  const handleAppearanceChange = (field: string, value: any) => {
    console.log('Appearance change:', field, value)
    setAppearanceData(prev => ({ ...prev, [field]: value }))
    setHasChanges(true)
  }

  const handleNotificationChange = (field: string, value: boolean) => {
    setNotificationData(prev => ({ ...prev, [field]: value }))
    setHasChanges(true)
  }

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setUploadingLogo(true)
      const formData = new FormData()
      formData.append('logo', file)

      const response = await fetch('/api/user/appearance/logo', {
        method: 'POST',
        headers: {
          'x-user-id': userId
        },
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        setAppearanceSettings(prev => prev ? { ...prev, logo_url: data.data.logo_url } : null)
        alert('Logo uploaded successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to upload logo')
      }
    } catch (error) {
      console.error('Failed to upload logo:', error)
      alert('Failed to upload logo')
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setUploadingAvatar(true)
      const formData = new FormData()
      formData.append('avatar', file)

      const response = await fetch('/api/user/avatar', {
        method: 'POST',
        headers: {
          'x-user-id': userId
        },
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        setProfile(prev => prev ? { ...prev, avatar_url: data.data.avatar_url } : null)
        
        // Update localStorage with new avatar
        localStorage.setItem('userAvatar', data.data.avatar_url)
        
        // Trigger custom event to update header
        window.dispatchEvent(new Event('userProfileUpdated'))
        
        alert('Avatar uploaded successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to upload avatar')
      }
    } catch (error) {
      console.error('Failed to upload avatar:', error)
      alert('Failed to upload avatar')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleRemoveAvatar = async () => {
    if (!confirm('Are you sure you want to remove your profile picture?')) return

    try {
      const response = await fetch('/api/user/avatar', {
        method: 'DELETE',
        headers: {
          'x-user-id': userId
        }
      })

      if (response.ok) {
        setProfile(prev => prev ? { ...prev, avatar_url: undefined } : null)
        
        // Remove avatar from localStorage
        localStorage.removeItem('userAvatar')
        
        // Trigger custom event to update header
        window.dispatchEvent(new Event('userProfileUpdated'))
        
        alert('Avatar removed successfully!')
      } else {
        const error = await response.json()
        alert(error.message || 'Failed to remove avatar')
      }
    } catch (error) {
      console.error('Failed to remove avatar:', error)
      alert('Failed to remove avatar')
    }
  }

  const getAvatarDisplay = () => {
    if (profile?.avatar_url) {
      return <img src={profile.avatar_url} alt="Profile" className="profileAvatarImg" />
    }
    return profile?.name?.charAt(0).toUpperCase() || 'U'
  }

  if (loading) {
    return (
      <AuthenticatedLayout>
        <div className="settingsWrapper">
          <div className="settingsContainer">
            <div style={{ textAlign: 'center', padding: '4rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
              <p style={{ color: '#64748b', fontSize: '1.125rem' }}>Loading...</p>
            </div>
          </div>
        </div>
      </AuthenticatedLayout>
    )
  }

  return (
    <AuthenticatedLayout>
      <div className="settingsWrapper">
        <div className="settingsContainer">
        {/* Settings Header */}
        <div className="settingsHeader">
          <div className="settingsHeaderContent">
            <h1>Settings</h1>
            <p>Manage your account and platform preferences</p>
          </div>
        </div>

        {/* Settings Tabs */}
        <div className="settingsTabs">
          <button 
            className={activeSection === 'profile' ? "settingsTab settingsTabActive" : "settingsTab"}
            onClick={() => setActiveSection('profile')}
          >
            <span className="tabIcon">👤</span>
            <span>Profile</span>
          </button>
          <button 
            className={activeSection === 'security' ? "settingsTab settingsTabActive" : "settingsTab"}
            onClick={() => setActiveSection('security')}
          >
            <span className="tabIcon">🔒</span>
            <span>Security</span>
          </button>
          <button 
            className={activeSection === 'general' ? "settingsTab settingsTabActive" : "settingsTab"}
            onClick={() => setActiveSection('general')}
          >
            <span className="tabIcon">⚙️</span>
            <span>General</span>
          </button>
          <button 
            className={activeSection === 'appearance' ? "settingsTab settingsTabActive" : "settingsTab"}
            onClick={() => setActiveSection('appearance')}
          >
            <span className="tabIcon">🎨</span>
            <span>Appearance</span>
          </button>
          <button 
            className={activeSection === 'notifications' ? "settingsTab settingsTabActive" : "settingsTab"}
            onClick={() => setActiveSection('notifications')}
          >
            <span className="tabIcon">🔔</span>
            <span>Notifications</span>
          </button>
        </div>

        {/* Settings Content */}
        <div className="settingsContent">

            {activeSection === 'profile' && (
              <>
                <div className="profileHeader">
                  <div className="profileAvatar">
                    {getAvatarDisplay()}
                  </div>
                  <div className="profileInfo">
                    <h2>{profile?.name || 'User'}</h2>
                    <p>{profile?.email} · {profile?.role === 'admin' ? 'Super Administrator' : profile?.role}</p>
                    <div className="profileButtons">
                      <label className="btnSecondary" style={{ cursor: 'pointer' }}>
                        {uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleAvatarUpload}
                          style={{ display: 'none' }}
                          disabled={uploadingAvatar}
                        />
                      </label>
                      <button 
                        className="btnDanger" 
                        onClick={handleRemoveAvatar}
                        disabled={!profile?.avatar_url}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>

                <div className="formSection">
                  <div className="formField">
                    <div>
                      <label>Full Name</label>
                      <div className="fieldHint">Displayed across the platform and in reports</div>
                    </div>
                    <input 
                      type="text" 
                      value={formData.name}
                      className="input"
                      onChange={(e) => handleInputChange('name', e.target.value)}
                    />
                  </div>

                  <div className="formField">
                    <div>
                      <label>Email Address</label>
                      <div className="fieldHint">Used for login and system notifications</div>
                    </div>
                    <input 
                      type="email" 
                      value={formData.email}
                      className="input"
                      onChange={(e) => handleInputChange('email', e.target.value)}
                    />
                  </div>

                  <div className="formField">
                    <div>
                      <label>Phone Number</label>
                      <div className="fieldHint">Optional — used for SMS alerts only</div>
                    </div>
                    <input 
                      type="tel" 
                      value={formData.phone}
                      className="input"
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                    />
                  </div>

                  <div className="formField">
                    <div>
                      <label>Institution Name</label>
                      <div className="fieldHint">Shown on certificates and student-facing pages</div>
                    </div>
                    <input 
                      type="text" 
                      value={formData.institution}
                      className="input"
                      onChange={(e) => handleInputChange('institution', e.target.value)}
                    />
                  </div>

                  <div className="formField">
                    <div>
                      <label>Bio / About</label>
                      <div className="fieldHint">Optional short bio visible to instructors</div>
                    </div>
                    <textarea 
                      className="textarea"
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                    />
                  </div>

                  {hasChanges && (
                    <div className="formActions">
                      <button 
                        className="btnDiscard" 
                        onClick={() => {
                          setFormData({
                            name: profile?.name || '',
                            email: profile?.email || '',
                            phone: profile?.phone || '',
                            institution: profile?.institution || '',
                            bio: profile?.bio || ''
                          })
                          setHasChanges(false)
                        }}
                      >
                        Discard Changes
                      </button>
                      <button 
                        className="btnSave" 
                        onClick={handleSaveProfile}
                        disabled={saving}
                      >
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {activeSection === 'security' && (
              <>
                <div className="sectionHeader">
                  <h2>Security & Authentication</h2>
                  <p>Protect your account and control access settings</p>
                </div>

                <div className="securityList">
                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Password</h3>
                      <p>Last changed 42 days ago</p>
                    </div>
                    <button 
                      className="btnSecondary"
                      onClick={() => setShowPasswordModal(true)}
                    >
                      Change Password
                    </button>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Two-Factor Authentication</h3>
                      <p>Require a verification code at login</p>
                    </div>
                    <label className="toggle">
                      <input 
                        type="checkbox" 
                        checked={securityData.two_factor_enabled}
                        onChange={(e) => handleSecurityChange('two_factor_enabled', e.target.checked)}
                      />
                      <span className="toggleSlider"></span>
                    </label>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Single Sign-On (SSO)</h3>
                      <p>Connect with Google Workspace, Microsoft AD, or SAML</p>
                    </div>
                    <select 
                      className="select"
                      value={securityData.sso_provider}
                      onChange={(e) => handleSecurityChange('sso_provider', e.target.value)}
                    >
                      <option value="disabled">Disabled</option>
                      <option value="google">Google Workspace</option>
                      <option value="microsoft">Microsoft AD</option>
                      <option value="saml">SAML</option>
                    </select>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Session Timeout</h3>
                      <p>Auto-logout inactive admin sessions</p>
                    </div>
                    <select 
                      className="select"
                      value={securityData.session_timeout}
                      onChange={(e) => handleSecurityChange('session_timeout', e.target.value)}
                    >
                      <option value="4h">4 hours</option>
                      <option value="8h">8 hours</option>
                      <option value="24h">24 hours</option>
                      <option value="never">Never</option>
                    </select>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Login History</h3>
                      <p>View all recent sign-in activity</p>
                    </div>
                    <button 
                      className="btnSecondary"
                      onClick={fetchLoginHistory}
                    >
                      View Log →
                    </button>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Trusted Devices</h3>
                      <p>{securitySettings?.trusted_devices?.length || 0} devices currently authorized</p>
                    </div>
                    <button 
                      className="btnSecondary"
                      onClick={() => setShowTrustedDevices(true)}
                    >
                      Manage
                    </button>
                  </div>
                </div>

                {hasChanges && (
                  <div className="formActions">
                    <button 
                      className="btnDiscard" 
                      onClick={() => {
                        if (securitySettings) {
                          setSecurityData({
                            two_factor_enabled: securitySettings.two_factor_enabled,
                            sso_provider: securitySettings.sso_provider,
                            session_timeout: securitySettings.session_timeout
                          })
                        }
                        setHasChanges(false)
                      }}
                    >
                      Discard Changes
                    </button>
                    <button 
                      className="btnSave" 
                      onClick={handleSaveSecurity}
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </>
            )}

            {activeSection === 'general' && (
              <>
                <div className="sectionHeader">
                  <h2>General Settings</h2>
                  <p>Platform-wide configuration and defaults</p>
                </div>

                <div className="securityList">
                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Platform Language</h3>
                      <p>Default language for all admin interfaces</p>
                    </div>
                    <select 
                      className="select"
                      value={generalData.platform_language}
                      onChange={(e) => handleGeneralChange('platform_language', e.target.value)}
                    >
                      <option value="en-US">English (US)</option>
                      <option value="en-UK">English (UK)</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                    </select>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Timezone</h3>
                      <p>Used for scheduling, reports, and sync times</p>
                    </div>
                    <select 
                      className="select"
                      value={generalData.timezone}
                      onChange={(e) => handleGeneralChange('timezone', e.target.value)}
                    >
                      <option value="UTC +5:30 (IST)">UTC +5:30 (IST)</option>
                      <option value="UTC -8:00 (PST)">UTC -8:00 (PST)</option>
                      <option value="UTC -5:00 (EST)">UTC -5:00 (EST)</option>
                      <option value="UTC +0:00 (GMT)">UTC +0:00 (GMT)</option>
                      <option value="UTC +1:00 (CET)">UTC +1:00 (CET)</option>
                    </select>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Date Format</h3>
                      <p>Affects all date displays across the platform</p>
                    </div>
                    <select 
                      className="select"
                      value={generalData.date_format}
                      onChange={(e) => handleGeneralChange('date_format', e.target.value)}
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Student Self-Registration</h3>
                      <p>Allow students to create accounts without an invitation</p>
                    </div>
                    <label className="toggle">
                      <input 
                        type="checkbox"
                        checked={generalData.student_self_registration}
                        onChange={(e) => handleGeneralChange('student_self_registration', e.target.checked)}
                      />
                      <span className="toggleSlider"></span>
                    </label>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Guest Access</h3>
                      <p>Let non-enrolled users preview public course previews</p>
                    </div>
                    <label className="toggle">
                      <input 
                        type="checkbox"
                        checked={generalData.guest_access}
                        onChange={(e) => handleGeneralChange('guest_access', e.target.checked)}
                      />
                      <span className="toggleSlider"></span>
                    </label>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Maintenance Mode</h3>
                      <p>Temporarily restrict student access for maintenance</p>
                    </div>
                    <label className="toggle">
                      <input 
                        type="checkbox"
                        checked={generalData.maintenance_mode}
                        onChange={(e) => handleGeneralChange('maintenance_mode', e.target.checked)}
                      />
                      <span className="toggleSlider"></span>
                    </label>
                  </div>
                </div>

                {hasChanges && (
                  <div className="formActions">
                    <button 
                      className="btnDiscard" 
                      onClick={() => {
                        if (generalSettings) {
                          setGeneralData({
                            platform_language: generalSettings.platform_language,
                            timezone: generalSettings.timezone,
                            date_format: generalSettings.date_format,
                            student_self_registration: generalSettings.student_self_registration,
                            guest_access: generalSettings.guest_access,
                            maintenance_mode: generalSettings.maintenance_mode
                          })
                        }
                        setHasChanges(false)
                      }}
                    >
                      Discard Changes
                    </button>
                    <button 
                      className="btnSave" 
                      onClick={handleSaveGeneral}
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </>
            )}

            {activeSection === 'appearance' && (
              <>
                <div className="sectionHeader">
                  <h2>Appearance & Branding</h2>
                  <p>Customise look, feel, and brand elements</p>
                </div>

                <div className="securityList">
                  <div className="brandColorSection">
                    <div className="securityInfo">
                      <h3>Brand Color</h3>
                      <p>Primary accent color across the platform</p>
                    </div>
                    <div className="colorPicker">
                      <button 
                        className="colorBtn" 
                        style={{background: '#3b82f6', border: appearanceData.brand_color === '#3b82f6' ? '3px solid #000' : 'none'}} 
                        onClick={() => handleAppearanceChange('brand_color', '#3b82f6')}
                      ></button>
                      <button 
                        className="colorBtn" 
                        style={{background: '#22c55e', border: appearanceData.brand_color === '#22c55e' ? '3px solid #000' : 'none'}} 
                        onClick={() => handleAppearanceChange('brand_color', '#22c55e')}
                      ></button>
                      <button 
                        className="colorBtn" 
                        style={{background: '#a855f7', border: appearanceData.brand_color === '#a855f7' ? '3px solid #000' : 'none'}} 
                        onClick={() => handleAppearanceChange('brand_color', '#a855f7')}
                      ></button>
                      <button 
                        className="colorBtn" 
                        style={{background: '#ef4444', border: appearanceData.brand_color === '#ef4444' ? '3px solid #000' : 'none'}} 
                        onClick={() => handleAppearanceChange('brand_color', '#ef4444')}
                      ></button>
                      <button 
                        className="colorBtn" 
                        style={{background: '#f97316', border: appearanceData.brand_color === '#f97316' ? '3px solid #000' : 'none'}} 
                        onClick={() => handleAppearanceChange('brand_color', '#f97316')}
                      ></button>
                      <button 
                        className="colorBtn" 
                        style={{background: '#0891b2', border: appearanceData.brand_color === '#0891b2' ? '3px solid #000' : 'none'}} 
                        onClick={() => handleAppearanceChange('brand_color', '#0891b2')}
                      ></button>
                    </div>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Platform Logo</h3>
                      <p>Shown in the top navigation and on certificates</p>
                    </div>
                    <div className="logoSection">
                      <div className="logoPreview">
                        {appearanceSettings?.logo_url ? (
                          <img src={appearanceSettings.logo_url} alt="Logo" style={{maxWidth: '100%', maxHeight: '100%', objectFit: 'contain'}} />
                        ) : (
                          '📚'
                        )}
                      </div>
                      <label className="btnSecondary" style={{ cursor: 'pointer' }}>
                        {uploadingLogo ? 'Uploading...' : 'Replace Logo'}
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleLogoUpload}
                          style={{ display: 'none' }}
                          disabled={uploadingLogo}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Admin Theme</h3>
                      <p>Dashboard appearance for admin users</p>
                    </div>
                    <select 
                      className="select" 
                      value={appearanceData.admin_theme}
                      onChange={(e) => handleAppearanceChange('admin_theme', e.target.value)}
                    >
                      <option value="light">Light (Default)</option>
                      <option value="dark">Dark</option>
                      <option value="auto">Auto (System)</option>
                    </select>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Student App Theme</h3>
                      <p>Default theme for the student mobile app</p>
                    </div>
                    <select 
                      className="select"
                      value={appearanceData.student_theme}
                      onChange={(e) => handleAppearanceChange('student_theme', e.target.value)}
                    >
                      <option value="dark">Dark (Default)</option>
                      <option value="light">Light</option>
                      <option value="auto">Auto (System)</option>
                    </select>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Custom CSS</h3>
                      <p>Inject custom styles into the student-facing portal</p>
                    </div>
                    <button 
                      className="btnSecondary"
                      onClick={() => {
                        setCustomCss(appearanceSettings?.custom_css || '')
                        setShowCssEditor(true)
                      }}
                    >
                      Open Editor →
                    </button>
                  </div>

                  <div className="securityItem">
                    <div className="securityInfo">
                      <h3>Show Powered By LearnSync</h3>
                      <p>Attribution badge on the student app footer</p>
                    </div>
                    <label className="toggle">
                      <input 
                        type="checkbox" 
                        checked={appearanceData.show_powered_by}
                        onChange={(e) => handleAppearanceChange('show_powered_by', e.target.checked)}
                      />
                      <span className="toggleSlider"></span>
                    </label>
                  </div>
                </div>

                {hasChanges && (
                  <div className="formActions">
                    <button 
                      className="btnDiscard" 
                      onClick={() => {
                        setAppearanceData({
                          brand_color: appearanceSettings?.brand_color || '#3b82f6',
                          admin_theme: appearanceSettings?.admin_theme || 'light',
                          student_theme: appearanceSettings?.student_theme || 'dark',
                          show_powered_by: appearanceSettings?.show_powered_by !== undefined ? appearanceSettings.show_powered_by : true
                        })
                        setHasChanges(false)
                      }}
                    >
                      Discard Changes
                    </button>
                    <button 
                      className="btnSave" 
                      onClick={handleSaveAppearance}
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </>
            )}

            {activeSection === 'notifications' && (
              <>
                <div className="notificationHeader">
                  <div>
                    <h2>Notification Preferences</h2>
                    <p>Choose when and how you receive alerts</p>
                  </div>
                  <div className="notificationTabs">
                    <span>EMAIL</span>
                    <span>PUSH</span>
                    <span>SMS</span>
                  </div>
                </div>

                <div className="notificationList">
                  {/* At-Risk Student Alerts */}
                  <div className="notificationItem">
                    <div className="notificationIcon" style={{background: '#fef2f2'}}>
                      <span style={{color: '#ef4444'}}>📢</span>
                    </div>
                    <div className="notificationInfo">
                      <h3>At-Risk Student Alerts</h3>
                      <p>When a student's progress drops below 40% or they've been inactive for 7+ days</p>
                    </div>
                    <div className="notificationToggles">
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.at_risk_email}
                          onChange={(e) => handleNotificationChange('at_risk_email', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.at_risk_push}
                          onChange={(e) => handleNotificationChange('at_risk_push', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.at_risk_sms}
                          onChange={(e) => handleNotificationChange('at_risk_sms', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                    </div>
                  </div>

                  {/* Sync Failures */}
                  <div className="notificationItem">
                    <div className="notificationIcon" style={{background: '#fef3f2'}}>
                      <span style={{color: '#f97316'}}>🔄</span>
                    </div>
                    <div className="notificationInfo">
                      <h3>Sync Failures</h3>
                      <p>When a device fails to sync for more than 24 hours</p>
                    </div>
                    <div className="notificationToggles">
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.sync_failure_email}
                          onChange={(e) => handleNotificationChange('sync_failure_email', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.sync_failure_push}
                          onChange={(e) => handleNotificationChange('sync_failure_push', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.sync_failure_sms}
                          onChange={(e) => handleNotificationChange('sync_failure_sms', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                    </div>
                  </div>

                  {/* Course Completions */}
                  <div className="notificationItem">
                    <div className="notificationIcon" style={{background: '#f0fdf4'}}>
                      <span style={{color: '#22c55e'}}>✓</span>
                    </div>
                    <div className="notificationInfo">
                      <h3>Course Completions</h3>
                      <p>Daily digest of students who completed a course</p>
                    </div>
                    <div className="notificationToggles">
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.course_completion_email}
                          onChange={(e) => handleNotificationChange('course_completion_email', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.course_completion_push}
                          onChange={(e) => handleNotificationChange('course_completion_push', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.course_completion_sms}
                          onChange={(e) => handleNotificationChange('course_completion_sms', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                    </div>
                  </div>

                  {/* System Errors */}
                  <div className="notificationItem">
                    <div className="notificationIcon" style={{background: '#fef2f2'}}>
                      <span style={{color: '#ef4444'}}>⚠️</span>
                    </div>
                    <div className="notificationInfo">
                      <h3>System Errors</h3>
                      <p>Critical errors, downtime, and security events</p>
                    </div>
                    <div className="notificationToggles">
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.system_error_email}
                          onChange={(e) => handleNotificationChange('system_error_email', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.system_error_push}
                          onChange={(e) => handleNotificationChange('system_error_push', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.system_error_sms}
                          onChange={(e) => handleNotificationChange('system_error_sms', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                    </div>
                  </div>

                  {/* Weekly Reports */}
                  <div className="notificationItem">
                    <div className="notificationIcon" style={{background: '#eff6ff'}}>
                      <span style={{color: '#3b82f6'}}>📊</span>
                    </div>
                    <div className="notificationInfo">
                      <h3>Weekly Reports</h3>
                      <p>Summary of platform usage, sent every Monday at 9 AM</p>
                    </div>
                    <div className="notificationToggles">
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.weekly_report_email}
                          onChange={(e) => handleNotificationChange('weekly_report_email', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.weekly_report_push}
                          onChange={(e) => handleNotificationChange('weekly_report_push', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.weekly_report_sms}
                          onChange={(e) => handleNotificationChange('weekly_report_sms', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                    </div>
                  </div>

                  {/* New Enrollments */}
                  <div className="notificationItem">
                    <div className="notificationIcon" style={{background: '#f5f3ff'}}>
                      <span style={{color: '#a855f7'}}>🎓</span>
                    </div>
                    <div className="notificationInfo">
                      <h3>New Enrollments</h3>
                      <p>Notify when a student enrolls in a new course</p>
                    </div>
                    <div className="notificationToggles">
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.new_enrollment_email}
                          onChange={(e) => handleNotificationChange('new_enrollment_email', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.new_enrollment_push}
                          onChange={(e) => handleNotificationChange('new_enrollment_push', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                      <label className="toggle">
                        <input 
                          type="checkbox" 
                          checked={notificationData.new_enrollment_sms}
                          onChange={(e) => handleNotificationChange('new_enrollment_sms', e.target.checked)}
                        />
                        <span className="toggleSlider"></span>
                      </label>
                    </div>
                  </div>
                </div>

                {hasChanges && (
                  <div className="formActions">
                    <button 
                      className="btnDiscard" 
                      onClick={() => {
                        if (notificationSettings) {
                          setNotificationData({
                            at_risk_email: notificationSettings.at_risk_email,
                            at_risk_push: notificationSettings.at_risk_push,
                            at_risk_sms: notificationSettings.at_risk_sms,
                            sync_failure_email: notificationSettings.sync_failure_email,
                            sync_failure_push: notificationSettings.sync_failure_push,
                            sync_failure_sms: notificationSettings.sync_failure_sms,
                            course_completion_email: notificationSettings.course_completion_email,
                            course_completion_push: notificationSettings.course_completion_push,
                            course_completion_sms: notificationSettings.course_completion_sms,
                            system_error_email: notificationSettings.system_error_email,
                            system_error_push: notificationSettings.system_error_push,
                            system_error_sms: notificationSettings.system_error_sms,
                            weekly_report_email: notificationSettings.weekly_report_email,
                            weekly_report_push: notificationSettings.weekly_report_push,
                            weekly_report_sms: notificationSettings.weekly_report_sms,
                            new_enrollment_email: notificationSettings.new_enrollment_email,
                            new_enrollment_push: notificationSettings.new_enrollment_push,
                            new_enrollment_sms: notificationSettings.new_enrollment_sms
                          })
                        }
                        setHasChanges(false)
                      }}
                    >
                      Discard Changes
                    </button>
                    <button 
                      className="btnSave" 
                      onClick={handleSaveNotifications}
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Other sections remain the same - offline, integrations, danger */}
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modalOverlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modalContent" onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h2>Change Password</h2>
              <button className="modalClose" onClick={() => setShowPasswordModal(false)}>×</button>
            </div>
            <div className="modalBody">
              <div className="formField">
                <label>Current Password</label>
                <input 
                  type="password"
                  className="input"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  placeholder="Enter current password"
                />
              </div>
              <div className="formField">
                <label>New Password</label>
                <input 
                  type="password"
                  className="input"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  placeholder="Enter new password (min 8 characters)"
                />
              </div>
              <div className="formField">
                <label>Confirm New Password</label>
                <input 
                  type="password"
                  className="input"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                  placeholder="Re-enter new password"
                />
              </div>
            </div>
            <div className="modalFooter">
              <button 
                className="btnDiscard" 
                onClick={() => {
                  setShowPasswordModal(false)
                  setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
                }}
              >
                Cancel
              </button>
              <button 
                className="btnSave" 
                onClick={handleChangePassword}
                disabled={saving}
              >
                {saving ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Login History Modal */}
      {showLoginHistory && (
        <div className="modalOverlay" onClick={() => setShowLoginHistory(false)}>
          <div className="modalContent modalLarge" onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h2>Login History</h2>
              <button className="modalClose" onClick={() => setShowLoginHistory(false)}>×</button>
            </div>
            <div className="modalBody">
              <div className="loginHistoryList">
                {loginHistory.map((entry) => (
                  <div key={entry.id} className="loginHistoryItem">
                    <div className="loginHistoryIcon">
                      {entry.success ? '✓' : '✗'}
                    </div>
                    <div className="loginHistoryInfo">
                      <h4>{entry.device}</h4>
                      <p>{entry.location} • {entry.ip_address}</p>
                      <p className="loginHistoryTime">{new Date(entry.timestamp).toLocaleString()}</p>
                    </div>
                    <div className={`loginHistoryStatus ${entry.success ? 'success' : 'failed'}`}>
                      {entry.success ? 'Success' : 'Failed'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modalFooter">
              <button className="btnSecondary" onClick={() => setShowLoginHistory(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trusted Devices Modal */}
      {showTrustedDevices && (
        <div className="modalOverlay" onClick={() => setShowTrustedDevices(false)}>
          <div className="modalContent modalLarge" onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h2>Trusted Devices</h2>
              <button className="modalClose" onClick={() => setShowTrustedDevices(false)}>×</button>
            </div>
            <div className="modalBody">
              <div className="trustedDevicesList">
                {securitySettings?.trusted_devices && securitySettings.trusted_devices.length > 0 ? (
                  securitySettings.trusted_devices.map((device: any, index: number) => (
                    <div key={index} className="trustedDeviceItem">
                      <div className="trustedDeviceIcon">💻</div>
                      <div className="trustedDeviceInfo">
                        <h4>{device.device_name}</h4>
                        <p>Last used: {new Date(device.last_used).toLocaleString()}</p>
                        <p className="trustedDeviceAdded">Added: {new Date(device.added_at).toLocaleDateString()}</p>
                      </div>
                      <button className="btnDanger">Remove</button>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                    <p>No trusted devices found</p>
                  </div>
                )}
              </div>
            </div>
            <div className="modalFooter">
              <button className="btnSecondary" onClick={() => setShowTrustedDevices(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </AuthenticatedLayout>
  )
}


