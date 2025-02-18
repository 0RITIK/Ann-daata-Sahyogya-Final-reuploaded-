import dotenv from 'dotenv';
dotenv.config();

console.log('Testing environment variables:\n');

const variables = [
  'MONGODB_URI',
  'PORT',
  'NODE_ENV',
  'JWT_SECRET',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'UPLOAD_PATH',
  'MAX_FILE_SIZE',
  'MARKET_PRICE_API_KEY',
  'ALLOWED_ORIGINS'
];

variables.forEach(variable => {
  const value = process.env[variable];
  console.log(`${variable}: ${value ? '✓ Set' : '✗ Not set'}`);
});
