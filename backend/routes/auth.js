import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// In-memory user storage (replace with database in production)
const users = [];

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/profiles';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG and JPG are allowed.'));
    }
  }
});

// Signup endpoint
router.post('/signup', async (req, res) => {
  try {
    const { name, password, userType } = req.body;
    const identifier = userType === 'BUYER_SELLER' ? req.body.mobileNumber : req.body.email;

    // Validate required fields
    if (!name || !password || !identifier || !userType) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }

    // Validate user type specific fields
    if (userType === 'BUYER_SELLER') {
      if (!/^\d{10}$/.test(identifier)) {
        return res.status(400).json({
          success: false,
          error: 'Please enter a valid 10-digit mobile number'
        });
      }
    } else if (userType === 'GOVERNMENT') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
        return res.status(400).json({
          success: false,
          error: 'Please enter a valid email address'
        });
      }
      if (!req.body.department || !req.body.employeeId) {
        return res.status(400).json({
          success: false,
          error: 'Department and Employee ID are required for government officials'
        });
      }
    }

    // Check if user exists
    const userExists = users.find(u => 
      (userType === 'BUYER_SELLER' && u.mobileNumber === identifier) ||
      (userType === 'GOVERNMENT' && u.email === identifier)
    );

    if (userExists) {
      return res.status(400).json({
        success: false,
        error: `${userType === 'BUYER_SELLER' ? 'Mobile number' : 'Email'} already registered`
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = {
      id: Date.now().toString(),
      name,
      password: hashedPassword,
      userType,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      verificationStatus: 'pending',
      ...(userType === 'BUYER_SELLER' 
        ? { mobileNumber: identifier }
        : { 
            email: identifier,
            department: req.body.department,
            employeeId: req.body.employeeId
          })
    };

    users.push(newUser);

    // Generate token
    const token = jwt.sign(
      { id: newUser.id, userType },
      'your-secret-key', // Replace with actual secret key in production
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
      success: true,
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed. Please try again.'
    });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { identifier, password, userType } = req.body;

    // Validate input
    if (!identifier || !password || !userType) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }

    // Find user
    const user = users.find(u =>
      (userType === 'BUYER_SELLER' && u.mobileNumber === identifier) ||
      (userType === 'GOVERNMENT' && u.email === identifier)
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLogin = new Date().toISOString();

    // Generate token
    const token = jwt.sign(
      { id: user.id, userType },
      'your-secret-key', // Replace with actual secret key in production
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed. Please try again.'
    });
  }
});

// Update profile endpoint
router.put('/profile', upload.single('profilePicture'), async (req, res) => {
  try {
    const { userId } = req.body;
    const user = users.find(u => u.id === userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update user profile
    const updatedUser = {
      ...user,
      ...req.body,
      ...(req.file && { profilePicture: req.file.path })
    };

    // Update user in storage
    const userIndex = users.findIndex(u => u.id === userId);
    users[userIndex] = updatedUser;

    // Remove password from response
    const { password: _, ...userWithoutPassword } = updatedUser;

    res.json({
      success: true,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      error: 'Profile update failed. Please try again.'
    });
  }
});

export default router;
