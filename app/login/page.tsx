'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import '../styles/auth.css';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Store user data in localStorage
      if (data.success && data.data.user) {
        localStorage.setItem('user', JSON.stringify(data.data.user));
        localStorage.setItem('token', data.data.user.token);
        localStorage.setItem('userId', data.data.user.id);
        localStorage.setItem('userName', data.data.user.name);
        localStorage.setItem('userEmail', data.data.user.email);
        localStorage.setItem('userRole', data.data.user.role || 'admin');
        if (data.data.user.avatar_url) {
          localStorage.setItem('userAvatar', data.data.user.avatar_url);
        }
        
        // Redirect to dashboard
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleQuickLogin = () => {
    setFormData({
      email: 'admin@learnsync.com',
      password: 'password123',
      rememberMe: true,
    });
  };

  return (
    <div className="authContainer">
      {/* Left Panel - Branding */}
      <div className="authLeft">
        <div className="authBranding">
          <div className="brandLogo">
            <div className="logoIconBox">
              <span className="logoIconLarge">📚</span>
            </div>
            <div className="brandText">
              <h1>Learn<span className="brandAccent">Sync</span></h1>
              <p className="brandTagline">Learning Management System</p>
            </div>
          </div>

          <div className="brandFeatures">
            <div className="featureItem">
              <span className="featureIcon">⚡</span>
              <div>
                <h3>Offline-First</h3>
                <p>Learn anywhere, anytime without internet</p>
              </div>
            </div>
            <div className="featureItem">
              <span className="featureIcon">🔒</span>
              <div>
                <h3>Secure & Private</h3>
                <p>Your data is encrypted and protected</p>
              </div>
            </div>
            <div className="featureItem">
              <span className="featureIcon">🌍</span>
              <div>
                <h3>Global Access</h3>
                <p>Reach students worldwide seamlessly</p>
              </div>
            </div>
          </div>

          <div className="brandStats">
            <div className="statItem">
              <span className="statNumber">10K+</span>
              <span className="statLabel">Active Students</span>
            </div>
            <div className="statItem">
              <span className="statNumber">500+</span>
              <span className="statLabel">Courses</span>
            </div>
            <div className="statItem">
              <span className="statNumber">98%</span>
              <span className="statLabel">Satisfaction</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="authRight">
        <div className="authFormWrapper">
          <div className="authFormHeader">
            <h2>Welcome Back!</h2>
            <p>Sign in to access your dashboard</p>
          </div>

          {error && (
            <div className="authError">
              <span className="errorIcon">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form className="authForm" onSubmit={handleSubmit}>
            <div className="formField">
              <label htmlFor="email">Email Address</label>
              <div className="inputWrapper">
                <span className="inputIcon">📧</span>
                <input 
                  type="email" 
                  id="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="formField">
              <label htmlFor="password">Password</label>
              <div className="inputWrapper">
                <span className="inputIcon">🔒</span>
                <input 
                  type="password" 
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="formOptions">
              <label className="checkboxLabel">
                <input 
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  disabled={loading}
                />
                <span className="checkboxText">Remember me</span>
              </label>
              <Link href="/forgot-password" className="forgotLink">
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="authButton" disabled={loading}>
              {loading ? (
                <>
                  <span className="buttonSpinner"></span>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <span className="buttonArrow">→</span>
                </>
              )}
            </button>
          </form>

          <div className="authDivider">
            <span>Quick Login</span>
          </div>

          <button 
            type="button" 
            className="quickLoginBtn" 
            onClick={handleQuickLogin}
            disabled={loading}
          >
            <span className="quickLoginIcon">⚡</span>
            <div className="quickLoginText">
              <span className="quickLoginTitle">Use Demo Account</span>
              <span className="quickLoginSubtitle">admin@learnsync.com</span>
            </div>
          </button>

          <div className="authFooter">
            <p>
              Don't have an account?{' '}
              <Link href="/register" className="authLink">
                Sign up for free
              </Link>
            </p>
          </div>
        </div>

        <div className="authBottomLinks">
          <Link href="/privacy">Privacy Policy</Link>
          <span>•</span>
          <Link href="/terms">Terms of Service</Link>
          <span>•</span>
          <Link href="/help">Help Center</Link>
        </div>
      </div>
    </div>
  );
}
