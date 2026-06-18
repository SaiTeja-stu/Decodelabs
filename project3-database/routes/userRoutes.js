const express = require('express');
const router = express.Router();
const User = require('../models/User');

// @desc    Create a new user
// @route   POST /users
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { name, email } = req.body;

    // Check if name and email are provided
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both name and email',
        data: null
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists',
        data: null
      });
    }

    // Create user
    const user = await User.create({ name, email });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
      data: null
    });
  }
});

// @desc    Get all users
// @route   GET /users
// @access  Public
router.get('/', async (req, res) => {
  try {
    const users = await User.find({});
    
    res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
      data: null
    });
  }
});

// @desc    Update a user
// @route   PUT /users/:id
// @access  Public
router.put('/:id', async (req, res) => {
  try {
    const { name, email } = req.body;

    // Find user by ID
    let user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null
      });
    }

    // Update fields if provided
    if (name) user.name = name;
    if (email) user.email = email;

    // Save the updated user to database (runs Mongoose validation rules)
    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    });
  } catch (error) {
    // Check if error is due to casting invalid MongoDB ObjectId or duplicate key
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid User ID format',
        data: null
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
      data: null
    });
  }
});

// @desc    Delete a user
// @route   DELETE /users/:id
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null
      });
    }

    // Remove user from database
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: {}
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid User ID format',
        data: null
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
      data: null
    });
  }
});

module.exports = router;
