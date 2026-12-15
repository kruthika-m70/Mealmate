/**
 * Authentication Controller
 * Implements register, login, me, and logout actions for MealMate.
 */
const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const { validateRegisterInput, validateLoginInput } = require('../validators/authValidator');
const { generateToken, sendTokenCookie, clearTokenCookie } = require('../utils/generateToken');
const { logActivity } = require('../services/auditService');
const { verifyGoogleToken } = require('../services/googleAuthService');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;

    // 1. Validate incoming data
    const validation = validateRegisterInput({ fullName, email, password, confirmPassword });
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    // 2. Check for duplicate email address in MySQL
    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please log in.',
      });
    }

    // 3. Hash the password securely with bcrypt (12 salt rounds)
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 4. Save new user to MySQL database
    const newUserId = await userModel.createUser({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    });

    await logActivity({
      userId: newUserId,
      userEmail: email.trim().toLowerCase(),
      userRole: 'user',
      actionType: 'REGISTER',
      moduleName: 'Auth',
      description: `New user account registered: ${fullName.trim()} (${email.trim().toLowerCase()})`,
      recordId: newUserId,
    });

    // 5. Respond with 201 Created (do not return password or hash)
    return res.status(201).json({
      success: true,
      message: 'Registration successful! You can now log in with your credentials.',
      data: {
        userId: newUserId,
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & issue HTTP-only cookie
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate incoming data
    const validation = validateLoginInput({ email, password });
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    // 2. Look up user in MySQL
    const user = await userModel.findByEmail(email);
    if (!user) {
      // Use uniform message to prevent account enumeration
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // 3. Compare password with stored bcrypt hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // 4. Generate JWT
    const token = generateToken({
      userId: user.user_id,
      email: user.email,
      role: user.role || 'user',
    });

    // 5. Store JWT in secure HTTP-only cookie
    sendTokenCookie(res, token);

    await logActivity({
      userId: user.user_id,
      userEmail: user.email,
      userRole: user.role || 'user',
      actionType: 'LOGIN',
      moduleName: 'Auth',
      description: `User signed in successfully: ${user.email} (${user.role || 'user'})`,
      recordId: user.user_id,
    });

    // 6. Return response with sanitized user info
    return res.status(200).json({
      success: true,
      message: 'Login successful! Welcome back to MealMate.',
      user: {
        userId: user.user_id,
        fullName: user.full_name,
        email: user.email,
        role: user.role || 'user',
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get currently logged-in user profile (session verification)
 * @route   GET /api/auth/me
 * @access  Private (Protected by verifyToken middleware)
 */
const getMe = async (req, res, next) => {
  try {
    // req.user is set by verifyToken middleware
    return res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout user and clear auth cookie
 * @route   POST /api/auth/logout
 * @access  Public / Authenticated
 */
const logout = async (req, res, next) => {
  try {
    if (req.user) {
      await logActivity({
        userId: req.user.userId,
        userEmail: req.user.email,
        userRole: req.user.role || 'user',
        actionType: 'LOGOUT',
        moduleName: 'Auth',
        description: `User logged out: ${req.user.email}`,
        recordId: req.user.userId,
      });
    }

    // Clear HTTP-only cookie
    clearTokenCookie(res);

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate or register via Google Identity Services (ID Token)
 * @route   POST /api/auth/google
 * @access  Public
 */
const googleLogin = async (req, res, next) => {
  try {
    const { credential, linkPassword } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: 'Google ID token credential is required.',
      });
    }

    // 1. Verify Google ID token securely on backend
    let googlePayload;
    try {
      googlePayload = await verifyGoogleToken(credential);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: err.message || 'Google token verification failed.',
      });
    }

    const { googleId, email, name, picture } = googlePayload;

    // 2. Check if user already exists by google_id
    let user = await userModel.findByGoogleId(googleId);

    if (user) {
      // User is already linked with this Google account -> authenticate
      const token = generateToken({
        userId: user.user_id,
        email: user.email,
        role: user.role || 'user',
      });

      sendTokenCookie(res, token);

      await logActivity({
        userId: user.user_id,
        userEmail: user.email,
        userRole: user.role || 'user',
        actionType: 'LOGIN',
        moduleName: 'Auth',
        description: `Google Sign-In successful: ${user.email} (${user.role || 'user'})`,
        recordId: user.user_id,
      });

      return res.status(200).json({
        success: true,
        message: 'Google Sign-In successful! Welcome to MealMate.',
        user: {
          userId: user.user_id,
          fullName: user.full_name,
          email: user.email,
          role: user.role || 'user',
          authProvider: 'google',
          avatarUrl: user.avatar_url || picture,
          createdAt: user.created_at,
        },
      });
    }

    // 3. User does not exist by google_id, check by email
    const existingUser = await userModel.findByEmail(email);

    if (existingUser) {
      // An account with this email already exists
      // Secure account linking policy:
      // If linkPassword not provided, prompt user to enter their password to confirm ownership
      if (!linkPassword) {
        return res.status(200).json({
          success: false,
          requireLinking: true,
          email: existingUser.email,
          fullName: existingUser.full_name,
          message: 'An existing MealMate account was found with this email. Please enter your existing password to link your Google account.',
        });
      }

      // Verify the password before linking
      const isPasswordValid = await bcrypt.compare(linkPassword, existingUser.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          requireLinking: true,
          email: existingUser.email,
          message: 'Incorrect password for existing account. Unable to link Google account.',
        });
      }

      // Password matches! Safely link the Google ID in transaction
      await userModel.linkGoogleAccount(existingUser.user_id, googleId, picture);

      const token = generateToken({
        userId: existingUser.user_id,
        email: existingUser.email,
        role: existingUser.role || 'user',
      });

      sendTokenCookie(res, token);

      await logActivity({
        userId: existingUser.user_id,
        userEmail: existingUser.email,
        userRole: existingUser.role || 'user',
        actionType: 'UPDATE',
        moduleName: 'Auth',
        description: `Linked Google identity (${googleId}) to existing account: ${existingUser.email}`,
        recordId: existingUser.user_id,
      });

      return res.status(200).json({
        success: true,
        message: 'Google account linked successfully! Welcome back to MealMate.',
        user: {
          userId: existingUser.user_id,
          fullName: existingUser.full_name,
          email: existingUser.email,
          role: existingUser.role || 'user',
          authProvider: 'google',
          avatarUrl: existingUser.avatar_url || picture,
          createdAt: existingUser.created_at,
        },
      });
    }

    // 4. User does not exist at all -> Register new user with Google
    const newUserId = await userModel.createGoogleUser({
      fullName: name,
      email: email,
      googleId: googleId,
      avatarUrl: picture,
      role: 'user',
    });

    const token = generateToken({
      userId: newUserId,
      email: email,
      role: 'user',
    });

    sendTokenCookie(res, token);

    await logActivity({
      userId: newUserId,
      userEmail: email,
      userRole: 'user',
      actionType: 'REGISTER',
      moduleName: 'Auth',
      description: `New user registered via Google: ${name} (${email})`,
      recordId: newUserId,
    });

    return res.status(201).json({
      success: true,
      message: 'Account created and authenticated with Google successfully!',
      user: {
        userId: newUserId,
        fullName: name,
        email: email,
        role: 'user',
        authProvider: 'google',
        avatarUrl: picture,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  googleLogin,
  getMe,
  logout,
};

