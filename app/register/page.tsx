'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import '../styles/auth.css';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    agreeToTerms: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Validate terms agreement
    if (!formData.agreeToTerms) {
      setError('You must agree to the Terms of Service and Privacy Policy');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${formData.firstName} ${formData.lastName}`.trim(),
          email: formData.email,
          password: formData.password,
          role: formData.role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Store user data in localStorage
      if (data.success && data.data.user) {
        localStorage.setItem('user', JSON.stringify(data.data.user));
        localStorage.setItem('token', data.data.user.token);
        
        // Redirect to login page with success message
        router.push('/login?registered=true');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type } = target;
    const checked = target.checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  return (
    <div className="authContainer">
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
              <div className="featureIcon">✓</div>
              <div>
                <h3>Easy Course Creation</h3>
                <p>Build and manage courses with our intuitive interface</p>
              </div>
            </div>
            <div className="featureItem">
              <div className="featureIcon">👥</div>
              <div>
                <h3>Student Management</h3>
                <p>Track progress and engage with your students</p>
              </div>
            </div>
            <div className="featureItem">
              <div className="featureIcon">📊</div>
              <div>
                <h3>Analytics & Insights</h3>
                <p>Make data-driven decisions with powerful analytics</p>
              </div>
            </div>
          </div>

          <div className="brandStats">
            <div className="statItem">
              <div className="statNumber">10K+</div>
              <div className="statLabel">Active Users</div>
            </div>
            <div className="statItem">
              <div className="statNumber">500+</div>
              <div className="statLabel">Courses</div>
            </div>
            <div className="statItem">
              <div className="statNumber">98%</div>
              <div className="statLabel">Satisfaction</div>
            </div>
          </div>
        </div>
      </div>

      <div className="authRight">
        <div className="authFormWrapper">
          <div className="authFormHeader">
            <h2>Create Account</h2>
            <p>Get started with your free account</p>
          </div>

          {error && (
            <div className="authError">
              <span className="errorIcon">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form className="authForm" onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="formField">
                <label htmlFor="firstName">First Name</label>
                <div className="inputWrapper">
                  <span className="inputIcon">👤</span>
                  <input 
                    type="text" 
                    id="firstName"
                    name="firstName"
                    placeholder="John"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                </div>
              </div>
              <div className="formField">
                <label htmlFor="lastName">Last Name</label>
                <div className="inputWrapper">
                  <span className="inputIcon">👤</span>
                  <input 
                    type="text" 
                    id="lastName"
                    name="lastName"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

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
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="formField">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="inputWrapper">
                <span className="inputIcon">🔒</span>
                <input 
                  type="password" 
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="formField">
              <label htmlFor="role">I am a</label>
              <div className="inputWrapper">
                <span className="inputIcon">🎓</span>
                <select 
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1.125rem 0.875rem 3.25rem',
                    background: '#f8fafc',
                    border: '1.5px solid #e2e8f0',
                    borderRadius: '12px',
                    fontSize: '0.9375rem',
                    color: '#1e293b',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
            </div>

            <label className="checkboxLabel">
              <input 
                type="checkbox"
                name="agreeToTerms"
                checked={formData.agreeToTerms}
                onChange={handleChange}
                required
                disabled={loading}
              />
              <span className="checkboxText">
                I agree to the <a href="#" className="authLink">Terms of Service</a> and <a href="#" className="authLink">Privacy Policy</a>
              </span>
            </label>

            <button type="submit" className="authButton" disabled={loading}>
              {loading ? (
                <>
                  <span className="buttonSpinner"></span>
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <span className="buttonArrow">→</span>
                </>
              )}
            </button>
          </form>

          <div className="authFooter">
            <p>Already have an account? <Link href="/login" className="authLink">Sign in</Link></p>
          </div>

          <div className="authBottomLinks">
            <a href="#">Help</a>
            <span>•</span>
            <a href="#">Privacy</a>
            <span>•</span>
            <a href="#">Terms</a>
          </div>
        </div>
      </div>
    </div>
  );
}


