/**
 * Register Page
 * User registration page with client-side validation, password match verification,
 * show/hide password toggles, natural green & cream food theme, and API integration.
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import InputField from '../components/InputField';
import Button from '../components/Button';
import LoadingIndicator from '../components/LoadingIndicator';
import GoogleSignInButton from '../components/GoogleSignInButton';
import logoSvg from '../assets/logo.svg';
import foodHeroSvg from '../assets/food-hero.svg';

const Register = () => {
  const { user, register, googleLogin, authError, clearError, loading: authChecking } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // Full Name
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required.';
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters.';
    } else if (formData.fullName.trim().length > 100) {
      newErrors.fullName = 'Full name must not exceed 100 characters.';
    }

    // Email
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email format (e.g., user@example.com).';
    }

    // Password
    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long.';
    }

    // Confirm Password
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match. Please re-enter.';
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
    setSuccessMessage('');

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      if (result.success) {
        setSuccessMessage(result.message || 'Account created successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 1800);
      } else {
        setServerError(result.message || 'Registration failed. Please check your information.');
      }
    } catch (err) {
      setServerError('An unexpected error occurred during registration.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setServerError('');
    setGoogleSubmitting(true);
    try {
      const result = await googleLogin({ credential });
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setServerError(result.message || 'Google registration failed.');
      }
    } catch (err) {
      setServerError('An unexpected error occurred during Google Sign-Up.');
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleGoogleError = (errorMsg) => {
    setServerError(errorMsg);
  };

  if (authChecking) {
    return <LoadingIndicator fullScreen text="Loading MealMate..." />;
  }

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container">
        {/* Left Side: Visual & Value Props */}
        <div className="auth-visual-panel">
          <div className="auth-visual-content">
            <div className="badge-pill">🥗 Start Your Health Journey</div>
            <h2 className="visual-heading">
              Personalized Meals for a <span className="highlight-text">Healthier You</span>
            </h2>
            <p className="visual-subtext">
              Create your free MealMate account today to generate custom weekly meal schedules, calculate nutritional needs, and build healthy eating routines.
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

        {/* Right Side: Register Form */}
        <div className="auth-form-panel">
          <div className="auth-form-card">
            <div className="form-header">
              <div className="form-brand-badge">
                <img src={logoSvg} alt="MealMate" className="badge-logo" />
                <span className="badge-title">MealMate</span>
              </div>
              <h1 className="form-title">Create Account</h1>
              <p className="form-subtitle">
                Join our health-conscious community in just a few steps
              </p>
            </div>

            {/* Success Message Banner */}
            {successMessage && (
              <div className="alert-banner alert-success" role="alert">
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
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span>{successMessage}</span>
              </div>
            )}

            {/* Server Error Banner */}
            {(serverError || authError) && !successMessage && (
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
                id="register-fullname"
                name="fullName"
                label="Full Name"
                type="text"
                placeholder="Jane Doe"
                value={formData.fullName}
                onChange={handleChange}
                error={errors.fullName}
                required
                autoComplete="name"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                }
              />

              <InputField
                id="register-email"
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
                id="register-password"
                name="password"
                label="Password"
                type="password"
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                required
                autoComplete="new-password"
                helperText="Use 8 or more characters for a strong password"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                }
              />

              <InputField
                id="register-confirm-password"
                name="confirmPassword"
                label="Confirm Password"
                type="password"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
                required
                autoComplete="new-password"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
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
                Create MealMate Account
              </Button>
            </form>

            {/* Visual OR Separator */}
            <div className="auth-divider">
              <span>OR</span>
            </div>

            {/* Google Authentication Button */}
            <GoogleSignInButton
              onCredentialSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              text="signup_with"
              disabled={submitting || googleSubmitting}
            />

            <div className="form-footer-link" style={{ marginTop: '1.25rem' }}>
              <span>Already registered? </span>
              <Link to="/login" className="link-highlight">
                Sign in to your account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
