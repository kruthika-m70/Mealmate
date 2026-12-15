/**
 * Login Page
 * Clean, responsive sign-in page with validation, show/hide password,
 * natural green & cream food theme, and authentication state integration.
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import InputField from '../components/InputField';
import Button from '../components/Button';
import LoadingIndicator from '../components/LoadingIndicator';
import GoogleSignInButton from '../components/GoogleSignInButton';
import logoSvg from '../assets/logo.svg';
import foodHeroSvg from '../assets/food-hero.svg';

const Login = () => {
  const { user, login, googleLogin, authError, clearError, loading: authChecking } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to dashboard if user is already authenticated
  useEffect(() => {
    if (user) {
      const redirectPath = location.state?.from?.pathname || '/dashboard';
      navigate(redirectPath, { replace: true });
    }
  }, [user, navigate, location]);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [linkingState, setLinkingState] = useState({ requireLinking: false, credential: '', email: '' });
  const [linkPassword, setLinkPassword] = useState('');

  // Clear errors when unmounting or changing inputs
  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (result.success) {
        const target = location.state?.from?.pathname || '/dashboard';
        navigate(target, { replace: true });
      } else {
        setServerError(result.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setServerError('');
    setGoogleSubmitting(true);
    try {
      const result = await googleLogin({ credential });
      if (result.requireLinking) {
        setLinkingState({
          requireLinking: true,
          credential,
          email: result.email,
        });
      } else if (result.success) {
        const target = location.state?.from?.pathname || '/dashboard';
        navigate(target, { replace: true });
      } else {
        setServerError(result.message || 'Google authentication failed.');
      }
    } catch (err) {
      setServerError('An unexpected error occurred during Google Sign-In.');
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleLinkSubmit = async (e) => {
    e.preventDefault();
    if (!linkPassword.trim()) {
      setServerError('Please enter your existing password to link accounts.');
      return;
    }
    setServerError('');
    setGoogleSubmitting(true);
    try {
      const result = await googleLogin({
        credential: linkingState.credential,
        linkPassword: linkPassword.trim(),
      });
      if (result.success) {
        const target = location.state?.from?.pathname || '/dashboard';
        navigate(target, { replace: true });
      } else {
        setServerError(result.message || 'Failed to link account with provided password.');
      }
    } catch (err) {
      setServerError('Error linking account. Please try again.');
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleGoogleError = (errorMsg) => {
    setServerError(errorMsg);
  };

  if (authChecking) {
    return <LoadingIndicator fullScreen text="Verifying your session..." />;
  }

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container">
        {/* Left Side: Visual & Value Props */}
        <div className="auth-visual-panel">
          <div className="auth-visual-content">
            <div className="badge-pill">🌿 Personalized Meal Planner</div>
            <h2 className="visual-heading">
              Fuel Your Body with <span className="highlight-text">Healthy, Mindful</span> Choices
            </h2>
            <p className="visual-subtext">
              Join MealMate to simplify meal planning, monitor daily nutrition, and achieve your wellness goals with personalized recommendations.
            </p>
            <div className="visual-illustration-wrap">
              <img
                src={foodHeroSvg}
                alt="Nutritious Healthy Food Bowl"
                className="food-hero-img"
              />
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="auth-form-panel">
          <div className="auth-form-card">
            <div className="form-header">
              <div className="form-brand-badge">
                <img src={logoSvg} alt="MealMate" className="badge-logo" />
                <span className="badge-title">MealMate</span>
              </div>
              <h1 className="form-title">Welcome Back</h1>
              <p className="form-subtitle">
                Please enter your credentials to access your meal planner
              </p>
            </div>

            {/* Server Error Banner */}
            {(serverError || authError) && (
              <div className="alert-banner alert-danger" role="alert">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="alert-icon"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{serverError || authError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="auth-form">
              <InputField
                id="login-email"
                name="email"
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                required
                autoComplete="email"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                }
              />

              <InputField
                id="login-password"
                name="password"
                label="Password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                required
                autoComplete="current-password"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                }
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                Sign In to MealMate
              </Button>
            </form>

            {/* Account Linking Prompt */}
            {linkingState.requireLinking && (
              <div className="account-linking-box">
                <div className="account-linking-title">
                  <span>🔗</span>
                  <span>Link Existing Account</span>
                </div>
                <p className="account-linking-desc">
                  An existing MealMate account was found for <strong>{linkingState.email}</strong>. Please enter your existing MealMate password to securely link your Google account.
                </p>
                <form onSubmit={handleLinkSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <InputField
                    id="link-password"
                    name="linkPassword"
                    label="Existing MealMate Password"
                    type="password"
                    placeholder="Enter your current password"
                    value={linkPassword}
                    onChange={(e) => setLinkPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.25rem' }}>
                    <Button type="submit" variant="primary" size="md" loading={googleSubmitting}>
                      Confirm &amp; Link
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      onClick={() => setLinkingState({ requireLinking: false, credential: '', email: '' })}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Visual OR Separator */}
            <div className="auth-divider">
              <span>OR</span>
            </div>

            {/* Google Authentication Button */}
            <GoogleSignInButton
              onCredentialSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              text="continue_with"
              disabled={submitting || googleSubmitting}
            />

            <div className="form-footer-link" style={{ marginTop: '1.25rem' }}>
              <span>Don't have an account yet? </span>
              <Link to="/register" className="link-highlight">
                Create one now
              </Link>
            </div>

            <div style={{ marginTop: '1.25rem', textAlign: 'center', borderTop: '1px solid #E2E8F0', paddingTop: '1rem' }}>
              <Link
                to="/admin/login"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: '#065F46',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  textDecoration: 'none',
                  background: '#ECFDF5',
                  padding: '0.4rem 0.85rem',
                  borderRadius: '6px',
                  border: '1px solid #A7F3D0',
                }}
              >
                <span>🛡️</span> Administrator Sign In Portal →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
