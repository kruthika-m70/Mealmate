/**
 * AdminLogin.jsx
 * Dedicated, secure administrator login portal for MealMate.
 * Strictly enforces role-based access before permitting entry to /admin/dashboard.
 * Designed with a spacious, high-contrast, modern enterprise layout.
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import InputField from '../components/InputField';
import Button from '../components/Button';
import logoSvg from '../assets/logo.svg';
import '../styles/auth.css';

const AdminLogin = () => {
  const { user, login, logout, clearError } = useAuth();
  const navigate = useNavigate();

  // If already authenticated as admin, jump straight to admin dashboard
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, navigate]);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!formData.email.trim()) {
      newErrors.email = 'Admin email address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      newErrors.password = 'Admin password is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (result.success) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        setServerError(result.message || 'Authentication failed. Please verify admin credentials.');
      }
    } catch (err) {
      setServerError('An unexpected error occurred during admin authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrapper" style={{ background: '#F1F5F9', minHeight: 'calc(100vh - 72px)', padding: '2.5rem 1rem' }}>
      <div className="auth-container" style={{ maxWidth: '1040px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' }}>
        {/* Left Side: Admin Value Props & Security Branding */}
        <div
          className="auth-visual-panel"
          style={{
            background: 'linear-gradient(135deg, #064E3B 0%, #065F46 60%, #047857 100%)',
            color: '#ffffff',
            padding: '3rem 2.5rem',
            borderRight: 'none',
          }}
        >
          <div className="auth-visual-content" style={{ gap: '1.5rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'rgba(255, 255, 255, 0.15)',
                color: '#A7F3D0',
                padding: '0.4rem 0.9rem',
                borderRadius: '999px',
                fontSize: '0.8rem',
                fontWeight: 800,
                letterSpacing: '0.05em',
                alignSelf: 'flex-start',
                backdropFilter: 'blur(4px)',
              }}
            >
              🛡️ RESTRICTED ADMIN PORTAL
            </div>

            <h2
              style={{
                fontSize: '1.95rem',
                lineHeight: 1.25,
                fontWeight: 800,
                color: '#ffffff',
                margin: 0,
              }}
            >
              MealMate <span style={{ color: '#6EE7B7' }}>Control Center</span>
            </h2>

            <p style={{ fontSize: '0.96rem', color: '#D1FAE5', lineHeight: 1.6, margin: 0 }}>
              Authorized administrator access to manage user accounts, inspect health profiles, audit system events, and oversee verified recipe inventory.
            </p>

            {/* Feature Highlights */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.3rem', background: 'rgba(255,255,255,0.1)', padding: '0.35rem 0.6rem', borderRadius: '8px' }}>👥</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>User Profiles &amp; Health Insights</h4>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: '#A7F3D0' }}>Inspect physical metrics, dietary choices, and activity records.</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.3rem', background: 'rgba(255,255,255,0.1)', padding: '0.35rem 0.6rem', borderRadius: '8px' }}>📋</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>Live Audit Trails &amp; Security Logs</h4>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: '#A7F3D0' }}>Filter, search, and export chronological security events.</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.3rem', background: 'rgba(255,255,255,0.1)', padding: '0.35rem 0.6rem', borderRadius: '8px' }}>🥗</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>500 Verified Recipe Inventory</h4>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: '#A7F3D0' }}>Monitor Breakfast, Lunch, Dinner, and Snacks categories.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Clean High-Contrast White Login Form */}
        <div className="auth-form-panel" style={{ backgroundColor: '#ffffff', padding: '3.25rem 2.75rem' }}>
          <div className="auth-form-card" style={{ maxWidth: '420px', width: '100%', margin: '0 auto' }}>
            <div className="form-header" style={{ marginBottom: '1.75rem' }}>
              <div className="form-brand-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <img src={logoSvg} alt="MealMate Logo" className="badge-logo" style={{ width: '28px', height: '28px' }} />
                <span className="badge-title" style={{ fontWeight: 800, fontSize: '1.1rem', color: '#065F46' }}>
                  MealMate
                </span>
                <span
                  style={{
                    background: '#ECFDF5',
                    color: '#065F46',
                    border: '1px solid #A7F3D0',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '0.2rem 0.5rem',
                    borderRadius: '6px',
                    marginLeft: '0.4rem',
                  }}
                >
                  ADMIN
                </span>
              </div>
              <h1 className="form-title" style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.35rem' }}>
                Administrator Sign In
              </h1>
              <p className="form-subtitle" style={{ fontSize: '0.92rem', color: '#64748B', lineHeight: 1.5 }}>
                Please enter your credentials to access the MealMate system dashboard
              </p>
            </div>

            {/* Server Error Alert */}
            {serverError && (
              <div
                className="alert-banner alert-danger"
                role="alert"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.85rem 1rem',
                  background: '#FEF2F2',
                  border: '1px solid #FCA5A5',
                  color: '#991B1B',
                  borderRadius: '8px',
                  marginBottom: '1.5rem',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                }}
              >
                <span>⚠️</span>
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <InputField
                label="Admin Email Address"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="admin@mealmate.com or your admin email"
                error={errors.email}
                autoComplete="username"
                required
              />

              <InputField
                label="Admin Password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••••••"
                error={errors.password}
                autoComplete="current-password"
                required
              />

              <div style={{ marginTop: '1.5rem' }}>
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  disabled={submitting}
                  className="btn-auth-submit"
                  style={{
                    background: '#059669',
                    borderColor: '#059669',
                    color: '#ffffff',
                    fontWeight: 700,
                    padding: '0.8rem 1.25rem',
                    fontSize: '1rem',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(5, 150, 105, 0.3)',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                  }}
                >
                  {submitting ? 'Verifying Admin Privileges...' : '🛡️ Sign In as Administrator'}
                </Button>
              </div>
            </form>

            <div
              style={{
                marginTop: '2rem',
                textAlign: 'center',
                borderTop: '1px solid #E2E8F0',
                paddingTop: '1.25rem',
                fontSize: '0.88rem',
              }}
            >
              <span style={{ color: '#64748B' }}>Not an administrator? </span>
              <Link to="/login" style={{ color: '#059669', fontWeight: 700, textDecoration: 'none' }}>
                Return to User Sign In →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
