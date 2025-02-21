import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import fs from 'fs';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { router as paymentRoutes } from './routes/payment.js';
import axios from 'axios';
import { parse } from 'csv-parse';

const app = express();
const PORT = process.env.PORT || 5000;

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Register payment routes
app.use('/api/payment', paymentRoutes);

// Serve static files from the public directory
app.use('/images', express.static(path.join(__dirname, '../public/images')));
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// In-memory user storage (replace with database in production)
const users = [];

// In-memory storage for marketplace data (replace with database in production)
const marketplacePosts = [];
const transactions = [];
let nextPostId = 1;
let nextTransactionId = 1;

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: 'rzp_test_uP4eVapQyHYMae',
  key_secret: '9maO9NjfNsZ8J0ajyrSut7W3'
});

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../public/uploads/crops');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Helper function to generate tracking number
function generateTrackingNumber() {
  return 'TRK' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 5).toUpperCase();
}

// Configure multer for handling file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'crop-' + uniqueSuffix + path.extname(file.originalname))
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
      return cb(new Error('Only image files are allowed!'), false);
    }
      cb(null, true);
  }
});

// Add initial marketplace posts
const initialPosts = [
  {
    id: (nextPostId++).toString(),
    cropName: 'Wheat',
    quantity: '100',
    price: '2200',
    marketPrice: '2000',
    priceChange: 10,
    description: 'Premium quality organic wheat, pesticide-free cultivation',
    location: 'Punjab',
    contactNumber: '9876543210',
    farmerName: 'Rajinder Singh',
    farmingExperience: '15 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Afternoon', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'wheat.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Rice',
    quantity: '150',
    price: '3500',
    marketPrice: '3200',
    priceChange: 9.375,
    description: 'Premium Basmati Rice, traditional farming methods',
    location: 'Haryana',
    contactNumber: '9876543211',
    farmerName: 'Sukhwinder Kaur',
    farmingExperience: '20 years',
    certificationType: 'Natural Farming',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'rice.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Maize',
    quantity: '80',
    price: '1900',
    marketPrice: '1800',
    priceChange: 5.56,
    description: 'High-yield hybrid maize variety',
    location: 'Karnataka',
    contactNumber: '9876543212',
    farmerName: 'Ramesh Kumar',
    farmingExperience: '12 years',
    certificationType: 'GAP Certified',
    availableSlots: ['Morning', 'Afternoon'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'maize.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Soybean',
    quantity: '120',
    price: '4200',
    marketPrice: '4000',
    priceChange: 5,
    description: 'Non-GMO soybeans, suitable for export',
    location: 'Madhya Pradesh',
    contactNumber: '9876543213',
    farmerName: 'Priya Patel',
    farmingExperience: '8 years',
    certificationType: 'Non-GMO',
    availableSlots: ['Afternoon', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'soybean.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Cotton',
    quantity: '200',
    price: '5800',
    marketPrice: '5500',
    priceChange: 5.45,
    description: 'Long-staple cotton, premium quality',
    location: 'Gujarat',
    contactNumber: '9876543214',
    farmerName: 'Ahmed Khan',
    farmingExperience: '25 years',
    certificationType: 'BCI Certified',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'cotton.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Pulses',
    quantity: '90',
    price: '9500',
    marketPrice: '9000',
    priceChange: 5.56,
    description: 'Mixed pulses variety pack',
    location: 'Maharashtra',
    contactNumber: '9876543215',
    farmerName: 'Deepak Sharma',
    farmingExperience: '10 years',
    certificationType: 'Natural Farming',
    availableSlots: ['Morning', 'Afternoon', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'pulses.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Sugarcane',
    quantity: '300',
    price: '3100',
    marketPrice: '3000',
    priceChange: 3.33,
    description: 'High sugar content variety',
    location: 'Uttar Pradesh',
    contactNumber: '9876543216',
    farmerName: 'Rakesh Yadav',
    farmingExperience: '18 years',
    certificationType: 'Standard',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'sugarcane.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Groundnut',
    quantity: '70',
    price: '7200',
    marketPrice: '7000',
    priceChange: 2.86,
    description: 'Premium quality groundnuts',
    location: 'Andhra Pradesh',
    contactNumber: '9876543217',
    farmerName: 'Venkatesh Reddy',
    farmingExperience: '15 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Afternoon'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'groundnut.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Mustard',
    quantity: '85',
    price: '4800',
    marketPrice: '4500',
    priceChange: 6.67,
    description: 'High oil content mustard seeds',
    location: 'Rajasthan',
    contactNumber: '9876543218',
    farmerName: 'Mahendra Singh',
    farmingExperience: '22 years',
    certificationType: 'Natural Farming',
    availableSlots: ['Afternoon', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'mustard.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Potato',
    quantity: '250',
    price: '1600',
    marketPrice: '1500',
    priceChange: 6.67,
    description: 'Fresh table potatoes',
    location: 'West Bengal',
    contactNumber: '9876543219',
    farmerName: 'Amit Roy',
    farmingExperience: '12 years',
    certificationType: 'GAP Certified',
    availableSlots: ['Morning', 'Afternoon', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'potato.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Tomato',
    quantity: '150',
    price: '2100',
    marketPrice: '2000',
    priceChange: 5,
    description: 'Fresh hybrid tomatoes',
    location: 'Karnataka',
    contactNumber: '9876543220',
    farmerName: 'Lakshmi Devi',
    farmingExperience: '8 years',
    certificationType: 'Standard',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'tomato.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Onion',
    quantity: '180',
    price: '2300',
    marketPrice: '2200',
    priceChange: 4.55,
    description: 'Premium red onions',
    location: 'Maharashtra',
    contactNumber: '9876543221',
    farmerName: 'Ganesh Patil',
    farmingExperience: '16 years',
    certificationType: 'Standard',
    availableSlots: ['Morning', 'Afternoon'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'onion.jpg',
    stockAvailability: 'High'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Chilli',
    quantity: '60',
    price: '8500',
    marketPrice: '8000',
    priceChange: 6.25,
    description: 'Premium quality red chillies',
    location: 'Andhra Pradesh',
    contactNumber: '9876543222',
    farmerName: 'Srikanth Reddy',
    farmingExperience: '14 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'chilli.jpg'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Turmeric',
    quantity: '45',
    price: '9800',
    marketPrice: '9500',
    priceChange: 3.16,
    description: 'High-curcumin organic turmeric',
    location: 'Tamil Nadu',
    contactNumber: '9876543223',
    farmerName: 'Murugan K',
    farmingExperience: '20 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Afternoon'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'turmeric.jpg'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Jute',
    quantity: '250',
    price: '4300',
    marketPrice: '4000',
    priceChange: 7.5,
    description: 'Premium quality raw jute',
    location: 'West Bengal',
    contactNumber: '9876543224',
    farmerName: 'Subhash Das',
    farmingExperience: '25 years',
    certificationType: 'Standard',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'jute.jpg'
  }
];

// Add initial posts to marketplacePosts array
marketplacePosts.push(...initialPosts);

// Update image paths in marketplace posts
marketplacePosts.forEach(post => {
  const cropName = post.cropName.toLowerCase().replace(/\s+/g, '');
  post.cropPhoto = `/images/${cropName}.jpg`;
  
  // Initialize stock availability based on quantity
  const quantity = parseInt(post.quantity);
  if (quantity > 100) {
    post.stockAvailability = 'High';
  } else if (quantity > 50) {
    post.stockAvailability = 'Medium';
  } else {
    post.stockAvailability = 'Low';
  }
});

// Add buying posts
const buyingPosts = [
  {
    id: (nextPostId++).toString(),
    cropName: 'Sugarcane',
    quantity: '500',
    price: '3100',
    marketPrice: '3000',
    priceChange: 3.33,
    description: 'Looking for high-quality sugarcane for jaggery production',
    location: 'Maharashtra',
    contactNumber: '9876543230',
    farmerName: 'Prakash Patil',
    farmingExperience: '18 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'sugarcane.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Cotton',
    quantity: '200',
    price: '6500',
    marketPrice: '6200',
    priceChange: 4.84,
    description: 'Seeking premium quality cotton for textile manufacturing',
    location: 'Gujarat',
    contactNumber: '9876543231',
    farmerName: 'Amit Patel',
    farmingExperience: '22 years',
    certificationType: 'BCI Certified',
    availableSlots: ['Morning', 'Afternoon', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'cotton.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Soybean',
    quantity: '300',
    price: '4200',
    marketPrice: '4000',
    priceChange: 5,
    description: 'Need organic soybeans for oil production',
    location: 'Madhya Pradesh',
    contactNumber: '9876543232',
    farmerName: 'Vijay Sharma',
    farmingExperience: '16 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Afternoon'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'soybean.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Groundnut',
    quantity: '150',
    price: '5800',
    marketPrice: '5500',
    priceChange: 5.45,
    description: 'Seeking high-oil content groundnuts',
    location: 'Andhra Pradesh',
    contactNumber: '9876543233',
    farmerName: 'Ravi Kumar',
    farmingExperience: '14 years',
    certificationType: 'GAP Certified',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'groundnut.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Mustard',
    quantity: '120',
    price: '5100',
    marketPrice: '4900',
    priceChange: 4.08,
    description: 'Looking for premium quality mustard seeds',
    location: 'Rajasthan',
    contactNumber: '9876543234',
    farmerName: 'Suresh Singh',
    farmingExperience: '19 years',
    certificationType: 'Natural Farming',
    availableSlots: ['Morning', 'Afternoon'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'mustard.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Chickpea',
    quantity: '180',
    price: '4800',
    marketPrice: '4600',
    priceChange: 4.35,
    description: 'Need organic chickpeas for processing',
    location: 'Uttar Pradesh',
    contactNumber: '9876543235',
    farmerName: 'Anil Yadav',
    farmingExperience: '15 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'chickpea.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Cardamom',
    quantity: '50',
    price: '95000',
    marketPrice: '92000',
    priceChange: 3.26,
    description: 'Seeking premium grade cardamom',
    location: 'Kerala',
    contactNumber: '9876543236',
    farmerName: 'Thomas Mathew',
    farmingExperience: '25 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Afternoon'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'cardamom.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Red Chilli',
    quantity: '100',
    price: '12500',
    marketPrice: '12000',
    priceChange: 4.17,
    description: 'Looking for premium quality red chillies',
    location: 'Telangana',
    contactNumber: '9876543237',
    farmerName: 'Reddy Prasad',
    farmingExperience: '20 years',
    certificationType: 'GAP Certified',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'redchilli.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Coconut',
    quantity: '1000',
    price: '3200',
    marketPrice: '3000',
    priceChange: 6.67,
    description: 'Need mature coconuts for oil extraction',
    location: 'Tamil Nadu',
    contactNumber: '9876543238',
    farmerName: 'Senthil Kumar',
    farmingExperience: '17 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Afternoon', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'coconut.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Coffee',
    quantity: '80',
    price: '35000',
    marketPrice: '33000',
    priceChange: 6.06,
    description: 'Seeking premium Arabica coffee beans',
    location: 'Karnataka',
    contactNumber: '9876543239',
    farmerName: 'Krishna Gowda',
    farmingExperience: '23 years',
    certificationType: 'Rainforest Alliance',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'coffee.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Potato',
    quantity: '400',
    price: '2200',
    marketPrice: '2000',
    priceChange: 10,
    description: 'Looking for table variety potatoes',
    location: 'West Bengal',
    contactNumber: '9876543240',
    farmerName: 'Debashis Roy',
    farmingExperience: '13 years',
    certificationType: 'GAP Certified',
    availableSlots: ['Morning', 'Afternoon'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'potato.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Mango',
    quantity: '250',
    price: '8500',
    marketPrice: '8000',
    priceChange: 6.25,
    description: 'Need export quality Alphonso mangoes',
    location: 'Maharashtra',
    contactNumber: '9876543241',
    farmerName: 'Rajesh Deshmukh',
    farmingExperience: '21 years',
    certificationType: 'GlobalGAP',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'mango.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Pineapple',
    quantity: '300',
    price: '4500',
    marketPrice: '4200',
    priceChange: 7.14,
    description: 'Seeking sweet variety pineapples',
    location: 'Nagaland',
    contactNumber: '9876543242',
    farmerName: 'Imtisunep Ao',
    farmingExperience: '16 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Afternoon'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'pineapple.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Cashew',
    quantity: '150',
    price: '85000',
    marketPrice: '82000',
    priceChange: 3.66,
    description: 'Looking for premium quality raw cashews',
    location: 'Goa',
    contactNumber: '9876543243',
    farmerName: 'Antonio Fernandes',
    farmingExperience: '24 years',
    certificationType: 'Organic',
    availableSlots: ['Morning', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'cashew.jpg',
    type: 'buying'
  },
  {
    id: (nextPostId++).toString(),
    cropName: 'Tea',
    quantity: '100',
    price: '28000',
    marketPrice: '26000',
    priceChange: 7.69,
    description: 'Need premium quality tea leaves',
    location: 'Assam',
    contactNumber: '9876543244',
    farmerName: 'Pranab Gogoi',
    farmingExperience: '19 years',
    certificationType: 'Rainforest Alliance',
    availableSlots: ['Morning', 'Afternoon', 'Evening'],
    createdAt: new Date().toISOString(),
    cropPhoto: 'tea.jpg',
    type: 'buying'
  }
];

// Add buying posts to marketplacePosts array
marketplacePosts.push(...buyingPosts);

// Update image paths and stock availability in marketplace posts
marketplacePosts.forEach(post => {
    const cropName = post.cropName.toLowerCase().replace(/\s+/g, '');
    post.cropPhoto = `/images/${cropName}.jpg`;
  
  // Initialize stock availability based on quantity
  const quantity = parseInt(post.quantity);
  if (quantity > 100) {
    post.stockAvailability = 'High';
  } else if (quantity > 50) {
    post.stockAvailability = 'Medium';
  } else {
    post.stockAvailability = 'Low';
  }
});

// Make marketplacePosts globally accessible for payment routes
global.marketplacePosts = marketplacePosts;

// Signup endpoint
app.post('/signup', async (req, res) => {
  try {
    console.log('Signup request:', req.body);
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
      profilePicture: null,
      address: '',
      city: '',
      state: '',
      pincode: '',
      bio: '',
      preferences: {
        notifications: true,
        language: 'en',
        currency: 'INR'
      },
      ...(userType === 'BUYER_SELLER' 
        ? { 
            mobileNumber: identifier,
            businessName: '',
            businessType: '',
            gstin: '',
            tradeLicense: '',
            bankDetails: {
              accountName: '',
              accountNumber: '',
              bankName: '',
              ifscCode: '',
              upiId: ''
            }
          }
        : { 
            email: identifier,
            department: req.body.department,
            employeeId: req.body.employeeId,
            designation: '',
            officeAddress: '',
            officialId: ''
          })
    };

    users.push(newUser);
    console.log('New user created:', { ...newUser, password: '[HIDDEN]' });

    // Generate token
    const token = jwt.sign(
      { id: newUser.id, userType },
      'your-secret-key',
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
app.post('/login', async (req, res) => {
  try {
    console.log('Login request:', { ...req.body, password: '[HIDDEN]' });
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
      console.log('User not found:', identifier);
      return res.status(400).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('Invalid password for user:', identifier);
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
      'your-secret-key',
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    console.log('Login successful:', identifier);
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
app.put('/profile', upload.single('profilePicture'), async (req, res) => {
  try {
    const { userId } = req.body;
    const user = users.find(u => u.id === userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Remove old profile picture if exists and new one is uploaded
    if (user.profilePicture && req.file) {
      const oldPicturePath = path.join(__dirname, '../public', user.profilePicture);
      if (fs.existsSync(oldPicturePath)) {
        fs.unlinkSync(oldPicturePath);
      }
    }

    // Update user profile
    const updatedUser = {
      ...user,
      ...req.body,
      ...(req.file && { profilePicture: `/uploads/profiles/${req.file.filename}` }),
      preferences: {
        ...user.preferences,
        ...(req.body.preferences ? JSON.parse(req.body.preferences) : {})
      },
      ...(user.userType === 'BUYER_SELLER' && req.body.bankDetails
        ? { bankDetails: JSON.parse(req.body.bankDetails) }
        : {})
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

// Get user profile endpoint
app.get('/profile/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const user = users.find(u => u.id === userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Remove sensitive information from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile'
    });
  }
});

// Market price endpoint
app.get('/market-price', (req, res) => {
  try {
    const { commodity, state, market } = req.query;
    
    if (!commodity || !state || !market) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters'
      });
    }

    // For demo purposes, generate realistic mock data
    const basePrice = {
      'Rice': 2500,
      'Wheat': 2100,
      'Potato': 1200,
      'Onion': 1500,
      'Tomato': 800,
      'Maize': 1800,
      'Soyabean': 3800,
      'Green Gram (Moong)': 7200
    }[commodity] || 1000;

    // Add some random variation
    const variation = (Math.random() - 0.5) * 200;
    const price = Math.max(basePrice + variation, basePrice * 0.8);

    res.json({
      success: true,
      error: null,
      price: Math.round(price * 100) / 100,
      minPrice: Math.round(price * 0.9 * 100) / 100,
      maxPrice: Math.round(price * 1.1 * 100) / 100,
      timestamp: new Date().toISOString(),
      commodity,
      state,
      market,
      unit: 'INR/Quintal'
    });
  } catch (error) {
    console.error('Market price error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch market price'
    });
  }
});

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads/profiles', express.static(path.join(__dirname, '../public/uploads/profiles')));

// Test endpoint
app.get('/test', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// Get all posts endpoint
app.get('/api/get-posts', (req, res) => {
  try {
    res.json(marketplacePosts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch posts'
    });
  }
});

// Marketplace endpoints
app.post('/api/create-post', upload.single('cropPhoto'), async (req, res) => {
  try {
    const {
      cropName,
      quantity,
      price,
      description,
      location,
      contactNumber,
      type,
      stockAvailability,
      buyerName,
      requirements,
      farmerName,
      farmingExperience,
      certificationType
    } = req.body;

    const marketPrice = await fetchMarketPrice(cropName, location);
    const price_diff = parseFloat(price) - marketPrice;
    const priceChange = (price_diff / marketPrice) * 100;

    const post = {
      id: `post_${Date.now()}`,
      cropName,
      quantity,
      price,
      marketPrice: marketPrice.toString(),
      priceChange,
      description,
      location,
      contactNumber,
      type: type || 'selling',
      stockAvailability: stockAvailability || 'High',
      buyerName: type === 'buying' ? buyerName : undefined,
      requirements,
      farmerName: type === 'selling' ? farmerName : buyerName,
      farmingExperience: type === 'selling' ? farmingExperience : 'N/A',
      certificationType: type === 'selling' ? certificationType : 'N/A',
      availableSlots: ['Morning', 'Afternoon', 'Evening'],
      createdAt: new Date().toISOString(),
      cropPhoto: req.file ? `/uploads/crops/${req.file.filename}` : null
    };

    console.log('Created post with image:', post.cropPhoto);
    marketplacePosts.push(post);
    res.json({ success: true, post });
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to create post' 
    });
  }
});

app.get('/api/market-prices', async (req, res) => {
  try {
    const prices = {
      'Wheat': 2000,
      'Rice': 3200,
      'Maize': 1800,
      'Soybean': 4000,
      'Cotton': 5500
    };
    res.json(prices);
  } catch (error) {
    console.error('Error fetching market prices:', error);
    res.status(500).json({ success: false, error: 'Error fetching market prices' });
  }
});

// Helper function to fetch market price (dummy implementation)
async function fetchMarketPrice(cropName, location) {
  const basePrices = {
    'Wheat': 2000,
    'Rice': 3200,
    'Maize': 1800,
    'Soybean': 4000,
    'Cotton': 5500
  };
  return basePrices[cropName] || 2000;
}

app.post('/api/create-transaction', async (req, res) => {
  try {
    const { items, totalAmount } = req.body;
    
    const transaction = {
      id: (nextTransactionId++).toString(),
      items: items.map(item => ({
        ...item,
        status: 'Processing'
      })),
      totalAmount,
      date: new Date().toISOString(),
      status: 'Processing',
      trackingNumber: generateTrackingNumber()
    };

    // Update post quantities
    items.forEach(item => {
      const post = marketplacePosts.find(p => p.id === item.postId);
      if (post) {
        post.quantity = (parseInt(post.quantity) - item.quantity).toString();
      }
    });

    transactions.push(transaction);
    res.json({ 
      success: true, 
      transaction,
      trackingNumber: transaction.trackingNumber 
    });
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ success: false, error: 'Error creating transaction' });
  }
});

app.get('/api/transaction-history', (req, res) => {
  res.json(transactions);
});

// Update transaction status endpoint
app.put('/api/update-transaction-status/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }

    transaction.status = status;
    transaction.items.forEach(item => {
      item.status = status;
    });

    res.json({ success: true, transaction });
  } catch (error) {
    console.error('Error updating transaction status:', error);
    res.status(500).json({ success: false, error: 'Error updating transaction status' });
  }
});

// Razorpay payment endpoints
app.post('/api/create-payment', async (req, res) => {
  try {
    const { amount } = req.body;
    
    const options = {
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: 'order_' + Date.now(),
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);
    res.json({
      success: true,
      order,
      key: razorpay.key_id
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ success: false, error: 'Error creating payment' });
  }
});

app.post('/api/verify-payment', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', razorpay.key_secret)
      .update(sign)
      .digest('hex');

    if (razorpay_signature === expectedSign) {
      res.json({ success: true, message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ success: false, error: 'Invalid payment signature' });
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ success: false, error: 'Error verifying payment' });
  }
});

// Routes
app.use('/api', paymentRoutes);

// Government Marketplace Endpoints
app.post('/api/schemes', async (req, res) => {
  try {
    const {
      title,
      description,
      budget,
      startDate,
      endDate,
      eligibility,
      department
    } = req.body;

    const scheme = {
      id: Date.now().toString(),
      title,
      description,
      budget,
      startDate,
      endDate,
      eligibility,
      department,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    schemes.push(scheme);
    res.json({ success: true, scheme });
  } catch (error) {
    console.error('Error creating scheme:', error);
    res.status(500).json({ success: false, error: 'Error creating scheme' });
  }
});

app.get('/api/schemes', (req, res) => {
  try {
    res.json(schemes);
  } catch (error) {
    console.error('Error fetching schemes:', error);
    res.status(500).json({ success: false, error: 'Error fetching schemes' });
  }
});

// Initialize in-memory storage for MSP data
let mspDeclarations = [
  {
    id: '1',
    crop: 'Wheat',
    price: 2125,
    season: 'Rabi',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '2',
    crop: 'Paddy',
    price: 2183,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '3',
    crop: 'Barley',
    price: 1735,
    season: 'Rabi',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '4',
    crop: 'Jowar',
    price: 2990,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '5',
    crop: 'Bajra',
    price: 2350,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '6',
    crop: 'Maize',
    price: 2090,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '7',
    crop: 'Ragi',
    price: 3846,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '8',
    crop: 'Arhar (Tur)',
    price: 7000,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '9',
    crop: 'Moong',
    price: 7755,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '10',
    crop: 'Urad',
    price: 6950,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '11',
    crop: 'Groundnut',
    price: 5850,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '12',
    crop: 'Sunflower',
    price: 6400,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '13',
    crop: 'Soybean',
    price: 4600,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '14',
    crop: 'Sesamum',
    price: 7830,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '15',
    crop: 'Nigerseed',
    price: 7287,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '16',
    crop: 'Cotton (Medium)',
    price: 6620,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '17',
    crop: 'Cotton (Long)',
    price: 7020,
    season: 'Kharif',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '18',
    crop: 'Gram',
    price: 5440,
    season: 'Rabi',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '19',
    crop: 'Masur (Lentil)',
    price: 6425,
    season: 'Rabi',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '20',
    crop: 'Mustard',
    price: 5450,
    season: 'Rabi',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '21',
    crop: 'Safflower',
    price: 5650,
    season: 'Rabi',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '22',
    crop: 'Toria',
    price: 5400,
    season: 'Rabi',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '23',
    crop: 'Copra (Milling)',
    price: 10860,
    season: 'Annual',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '24',
    crop: 'Copra (Ball)',
    price: 11750,
    season: 'Annual',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '25',
    crop: 'De-husked Coconut',
    price: 2900,
    season: 'Annual',
    year: 2024,
    state: 'All India',
    status: 'published'
  },
  {
    id: '26',
    crop: 'Jute',
    price: 4750,
    season: 'Annual',
    year: 2024,
    state: 'All India',
    status: 'published'
  }
];

// Get all MSP declarations
app.get('/api/msp-declarations', (req, res) => {
  res.json(mspDeclarations);
});

// Create new MSP declaration
app.post('/api/msp-declarations', (req, res) => {
  const { crop, price, season, year, state } = req.body;
  
  const newDeclaration = {
    id: Date.now().toString(),
    crop,
    price: parseFloat(price),
    season,
    year: parseInt(year),
    state,
    status: 'draft'
  };
  
  mspDeclarations.push(newDeclaration);
  res.json({ success: true, declaration: newDeclaration });
});

// Update MSP declaration
app.put('/api/msp-declarations/:id', (req, res) => {
  const { id } = req.params;
  const { crop, price, season, year, state, status } = req.body;
  
  const index = mspDeclarations.findIndex(d => d.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Declaration not found' });
  }
  
  mspDeclarations[index] = {
    ...mspDeclarations[index],
    crop: crop || mspDeclarations[index].crop,
    price: price ? parseFloat(price) : mspDeclarations[index].price,
    season: season || mspDeclarations[index].season,
    year: year ? parseInt(year) : mspDeclarations[index].year,
    state: state || mspDeclarations[index].state,
    status: status || mspDeclarations[index].status
  };
  
  res.json({ success: true, declaration: mspDeclarations[index] });
});

// Delete MSP declaration
app.delete('/api/msp-declarations/:id', (req, res) => {
  const { id } = req.params;
  mspDeclarations = mspDeclarations.filter(d => d.id !== id);
  res.json({ success: true });
});

// Initialize procurement requests array
const procurementRequests = [];

// Submit procurement request
app.post('/api/procurement-requests', (req, res) => {
  try {
    const {
      cropName,
      quantity,
      farmerName,
      contactNumber,
      location,
      requestDate
    } = req.body;

    const request = {
      id: Date.now().toString(),
      cropName,
      quantity,
      farmerName,
      contactNumber,
      location,
      requestDate,
      status: 'pending'
    };

    procurementRequests.push(request);
    res.json({ success: true, request });
  } catch (error) {
    console.error('Error creating procurement request:', error);
    res.status(500).json({ success: false, error: 'Error creating procurement request' });
  }
});

// Get procurement requests
app.get('/api/procurement-requests', (req, res) => {
  try {
    res.json(procurementRequests);
  } catch (error) {
    console.error('Error fetching procurement requests:', error);
    res.status(500).json({ success: false, error: 'Error fetching procurement requests' });
  }
});

// Update procurement request status
app.put('/api/procurement-requests/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const request = procurementRequests.find(r => r.id === id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Procurement request not found' });
    }

    request.status = status;
    res.json({ success: true, request });
  } catch (error) {
    console.error('Error updating procurement request:', error);
    res.status(500).json({ success: false, error: 'Error updating procurement request' });
  }
});

// Initialize in-memory storage for government marketplace
const schemes = [];

// MSP Graph Data endpoint
app.get('/api/msp-graph-data', async (req, res) => {
  try {
    const { crop } = req.query;
    
    // Read the JSON file for Kharif crops
    const rawData = fs.readFileSync(path.join(__dirname, '../msp graph/datafile (3).json'), 'utf8');
    const jsonData = JSON.parse(rawData);
    
    // Extract data from the Worksheet array
    const data = jsonData.Worksheet.slice(1); // Skip the header row
    
    // Get unique crops for dropdown
    const crops = [...new Set(data.map(item => ({
      value: item.Column2,
      label: item.Column2
    })))];

    // Filter data by crop if specified
    let filteredData = data;
    if (crop) {
      filteredData = data.filter(item => item.Column2 === crop);
    }

    // Transform data for the chart
    const chartData = filteredData.map(item => [
      {
        year: '2021-22',
        cost: parseFloat(item['2021-22']) || 0,
        msp: parseFloat(item.Column4) || 0,
        difference: parseFloat(item.Column5) || 0
      },
      {
        year: '2022-23',
        cost: parseFloat(item['2022-23']) || 0,
        msp: parseFloat(item.Column7) || 0,
        difference: parseFloat(item.Column8) || 0
      },
      {
        year: '2023-24',
        cost: parseFloat(item['2023-24']) || 0,
        msp: parseFloat(item.Column10) || 0,
        difference: parseFloat(item.Column11) || 0
      },
      {
        year: '2024-25',
        cost: parseFloat(item['2024-25']) || 0,
        msp: parseFloat(item.Column13) || 0,
        difference: parseFloat(item.Column14) || 0
      }
    ]).flat();

    res.json({
      success: true,
      data: chartData,
      crops
    });
  } catch (error) {
    console.error('Error fetching MSP graph data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch MSP graph data'
    });
  }
});

// Rabi MSP Data endpoint
app.get('/api/rabi-msp-data', async (req, res) => {
  try {
    const { crop } = req.query;
    
    // Read the JSON file for Rabi crops
    const rawData = fs.readFileSync(path.join(__dirname, '../msp graph/datafile (4).json'), 'utf8');
    const jsonData = JSON.parse(rawData);
    
    // Extract data from the Worksheet array
    const data = jsonData.Worksheet.slice(1); // Skip the header row
    
    // Get unique crops for dropdown
    const crops = [...new Set(data.map(item => ({
      value: item.Column2,
      label: item.Column2
    })))];

    // Filter data by crop if specified
    let filteredData = data;
    if (crop) {
      filteredData = data.filter(item => item.Column2 === crop);
    }

    // Transform data for the chart
    const chartData = filteredData.map(item => [
      {
        year: '2022-23',
        cost: parseFloat(item['2022-23']) || 0,
        msp: parseFloat(item.Column4) || 0,
        difference: parseFloat(item.Column5) || 0
      },
      {
        year: '2023-24',
        cost: parseFloat(item['2023-24']) || 0,
        msp: parseFloat(item.Column7) || 0,
        difference: parseFloat(item.Column8) || 0
      },
      {
        year: '2024-25',
        cost: parseFloat(item['2024-25']) || 0,
        msp: parseFloat(item.Column10) || 0,
        difference: parseFloat(item.Column11) || 0
      },
      {
        year: '2025-26',
        cost: parseFloat(item['2025-26']) || 0,
        msp: parseFloat(item.Column13) || 0,
        difference: parseFloat(item.Column14) || 0
      }
    ]).flat();

    res.json({
      success: true,
      data: chartData,
      crops
    });
  } catch (error) {
    console.error('Error fetching Rabi MSP data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch Rabi MSP data'
    });
  }
});

// Market Data API endpoints
app.get('/api/market-data/states', (req, res) => {
  const states = [
    'Andhra Pradesh', 'Bihar', 'Gujarat', 'Haryana', 'Karnataka',
    'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu',
    'Telangana', 'Uttar Pradesh', 'West Bengal'
  ];
  res.json(states);
});

app.get('/api/market-data/commodities', (req, res) => {
  const commodities = [
    'Wheat', 'Rice', 'Maize', 'Jowar', 'Bajra', 'Ragi',
    'Arhar', 'Moong', 'Urad', 'Cotton', 'Groundnut', 'Soybean'
  ];
  res.json(commodities);
});

app.get('/api/market-data/prices', (req, res) => {
  const { state, commodity } = req.query;
  
  if (!state || !commodity) {
    return res.status(400).json({ error: 'State and commodity are required' });
  }

  // Generate sample price data for the last 30 days
  const priceData = [];
  const basePrice = Math.floor(Math.random() * (5000 - 2000) + 2000);
  const today = new Date();

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Add some random variation to the price
    const variation = Math.random() * 200 - 100;
    const price = Math.max(basePrice + variation, 1000);

    priceData.push({
      date: date.toISOString().split('T')[0],
      price: Math.round(price * 100) / 100,
      state,
      commodity
    });
  }

  res.json(priceData);
});

// Area and Production Data API endpoints
app.get('/api/area-production/states', async (req, res) => {
  try {
    const data = await fs.promises.readFile('backend/area_production/1apy.csv', 'utf-8');
    parse(data, { columns: true, skip_empty_lines: true }, (err, records) => {
      if (err) throw err;
      const states = [...new Set(records.map(record => record.State_Name))];
      res.json(states.sort());
    });
  } catch (error) {
    console.error('Error fetching states:', error);
    res.status(500).json({ error: 'Failed to fetch states' });
  }
});

app.get('/api/area-production/districts', async (req, res) => {
  try {
    const { state } = req.query;
    const data = await fs.promises.readFile('backend/area_production/1apy.csv', 'utf-8');
    parse(data, { columns: true, skip_empty_lines: true }, (err, records) => {
      if (err) throw err;
      const districts = [...new Set(
        records
          .filter(record => record.State_Name === state)
          .map(record => record.District_Name)
      )];
      res.json(districts.sort());
    });
  } catch (error) {
    console.error('Error fetching districts:', error);
    res.status(500).json({ error: 'Failed to fetch districts' });
  }
});

app.get('/api/area-production/seasons', async (req, res) => {
  try {
    const { state, district } = req.query;
    const data = await fs.promises.readFile('backend/area_production/1apy.csv', 'utf-8');
    parse(data, { columns: true, skip_empty_lines: true }, (err, records) => {
      if (err) throw err;
      const seasons = [...new Set(
        records
          .filter(record => 
            record.State_Name === state && 
            record.District_Name === district
          )
          .map(record => record.Season.trim())
      )];
      res.json(seasons.sort());
    });
  } catch (error) {
    console.error('Error fetching seasons:', error);
    res.status(500).json({ error: 'Failed to fetch seasons' });
  }
});

app.get('/api/area-production/crops', async (req, res) => {
  try {
    const { state, district, season } = req.query;
    const data = await fs.promises.readFile('backend/area_production/1apy.csv', 'utf-8');
    parse(data, { columns: true, skip_empty_lines: true }, (err, records) => {
      if (err) throw err;
      const crops = [...new Set(
        records
          .filter(record => 
            record.State_Name === state && 
            record.District_Name === district && 
            record.Season.trim() === season
          )
          .map(record => record.Crop)
      )];
      res.json(crops.sort());
    });
  } catch (error) {
    console.error('Error fetching crops:', error);
    res.status(500).json({ error: 'Failed to fetch crops' });
  }
});

app.get('/api/area-production/data', async (req, res) => {
  try {
    const { state, district, season, crop } = req.query;
    const data = await fs.promises.readFile('backend/area_production/1apy.csv', 'utf-8');
    parse(data, { columns: true, skip_empty_lines: true }, (err, records) => {
      if (err) throw err;
      
      // Filter and format the data
      const filteredData = records
        .filter(record => 
          record.State_Name === state && 
          record.District_Name === district && 
          record.Season.trim() === season && 
          record.Crop === crop
        )
        .map(record => ({
          year: record.Crop_Year.toString(),
          area: parseFloat(record.Area),
          production: parseFloat(record.Production)
        }))
        .sort((a, b) => a.year - b.year);

      // Generate predictions for next 2 years
      const predictions = generateAreaProductionPredictions(filteredData);

      res.json({
        success: true,
        data: [...filteredData, ...predictions]
      });
    });
  } catch (error) {
    console.error('Error fetching area-production data:', error);
    res.status(500).json({ error: 'Failed to fetch area-production data' });
  }
});

function generateAreaProductionPredictions(data) {
  if (data.length < 2) return [];

  const predictions = [];
  const lastYear = parseInt(data[data.length - 1].year);
  const lastArea = data[data.length - 1].area;
  const lastProduction = data[data.length - 1].production;

  // Calculate growth rates
  const areaGrowthRate = calculateGrowthRate(data.map(d => d.area));
  const productionGrowthRate = calculateGrowthRate(data.map(d => d.production));

  // Generate predictions for next 2 years
  for (let i = 1; i <= 2; i++) {
    const predictedArea = Math.round(lastArea * Math.pow(1 + areaGrowthRate, i));
    const predictedProduction = Math.round(lastProduction * Math.pow(1 + productionGrowthRate, i));

    predictions.push({
      year: (lastYear + i).toString(),
      area: predictedArea,
      production: predictedProduction,
      isPredicted: true
    });
  }

  return predictions;
}

function calculateGrowthRate(values) {
  if (values.length < 2) return 0;
  
  // Calculate average year-over-year growth rate
  let totalGrowthRate = 0;
  let numRates = 0;
  
  for (let i = 1; i < values.length; i++) {
    if (values[i - 1] !== 0) {
      const rate = (values[i] - values[i - 1]) / values[i - 1];
      totalGrowthRate += rate;
      numRates++;
    }
  }
  
  return numRates > 0 ? totalGrowthRate / numRates : 0;
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Auth endpoints:');
  console.log('- Login: http://localhost:5000/login');
  console.log('- Signup: http://localhost:5000/signup');
  console.log('- Profile Update: http://localhost:5000/profile');
});
