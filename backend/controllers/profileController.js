// Profile Controller
// Handles create, get, and update profile operations.

const profileModel = require('../models/profileModel');
const { validateProfileInput } = require('../validators/profileValidator');
const { logActivity } = require('../services/auditService');

/**
 * @desc    Create a new profile for the authenticated user
 * @route   POST /api/profile
 * @access  Private (JWT Protected)
 */
const createProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // Check if profile already exists for this authenticated user
    const exists = await profileModel.existsForUser(userId);
    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'Profile already exists for this user. Please use PUT /api/profile to update it.',
      });
    }

    // Validate incoming payload
    const validation = validateProfileInput(req.body, true);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    await profileModel.createProfile({ userId, ...req.body });
    const newProfile = await profileModel.getProfileByUserId(userId);

    await logActivity({
      userId,
      userEmail: req.user.email,
      userRole: req.user.role || 'user',
      actionType: 'CREATE',
      moduleName: 'Profile',
      description: `User created personal health & dietary profile`,
      recordId: userId,
    });

    return res.status(201).json({
      success: true,
      message: 'Profile created successfully.',
      data: newProfile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve the authenticated user's profile
 * @route   GET /api/profile
 * @access  Private (JWT Protected)
 */
const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const profile = await profileModel.getProfileByUserId(userId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found. Please complete your profile.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully.',
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update the authenticated user's profile
 * @route   PUT /api/profile
 * @access  Private (JWT Protected)
 */
const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // Validate payload
    const validation = validateProfileInput(req.body, false);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    // Check if profile exists, if not, create it seamlessly or update
    const exists = await profileModel.existsForUser(userId);
    let updatedProfile;

    if (!exists) {
      await profileModel.createProfile({ userId, ...req.body });
      updatedProfile = await profileModel.getProfileByUserId(userId);
    } else {
      updatedProfile = await profileModel.updateProfileByUserId(userId, req.body);
    }

    await logActivity({
      userId,
      userEmail: req.user.email,
      userRole: req.user.role || 'user',
      actionType: 'UPDATE',
      moduleName: 'Profile',
      description: `User updated profile preferences`,
      recordId: userId,
    });

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProfile,
  getProfile,
  updateProfile,
};
