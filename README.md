# Ann-daata Sahyogya Agricultural Trading Platform

Welcome to Ann-daata Sahyogya! This guide will help you set up and run the application on your computer, even if you have no programming experience.

## What is Ann-daata Sahyogya? 

Ann-daata Sahyogya is a platform that helps farmers, traders, and government officials:
- View real-time market prices for crops
- Buy and sell agricultural products
- Track price trends
- Connect with buyers and sellers

## Who Can Use This Platform? 

1. **Buyers/Sellers**
   - Farmers
   - Traders
   - Agricultural businesses
   - Requirements: Mobile number and password

2. **Government Officials**
   - Agriculture department employees
   - Market regulators
   - Requirements: Official email and employee ID

## Detailed Setup Guide

### Prerequisites
1. **Node.js Installation**
   - Download Node.js from [https://nodejs.org/](https://nodejs.org/)
   - Choose the LTS (Long Term Support) version
   - Run the installer and follow the prompts
   - Verify installation by opening Command Prompt and typing:
     ```
     node --version
     npm --version
     ```

2. **Enable Script Execution in PowerShell (Run as Administrator)**
   ```powershell
   Set-ExecutionPolicy RemoteSigned
   ```
   - Type 'Y' when prompted

### Installation Steps

1. **Set Up Frontend**
   ```bash
   # In the project root directory
   npm install
   ```

2. **Set Up Backend**
   ```bash
   # Navigate to backend directory
   cd backend
   npm install
   cd ..
   ```

### Starting the Application

1. **Start Backend Server**
   ```bash
   # First, check if port 5000 is in use
   netstat -ano | findstr :5000
   ```
   
   If port 5000 is in use, you'll see output like:
   ```
   TCP    0.0.0.0:5000    0.0.0.0:0    LISTENING    [PID]
   ```
   
   Kill the process using the PID:
   ```bash
   taskkill /F /PID [PID]
   ```

   Then start the backend:
   ```bash
   cd backend
   node server.js
   ```
   
   You should see:
   ```
   Server running on port 5000
   Auth endpoints:
   - Login: http://localhost:5000/auth/login
   - Signup: http://localhost:5000/auth/signup
   - Profile Update: http://localhost:5000/auth/profile
   ```

2. **Start Frontend Server**
   Open a new Command Prompt window and run:
   ```bash
   # In the project root directory
   npm run dev
   ```
   
   You should see:
   ```
   VITE v5.x.x ready in xxx ms
   Local: http://localhost:5173/
   ```

### Accessing the Application

1. Open your browser and go to [http://localhost:5173](http://localhost:5173)

2. Create an account:
   - **For Farmers/Traders (Buyer/Seller)**:
     * Click "Sign Up"
     * Select "Buyer/Seller"
     * Enter your name
     * Enter your 10-digit mobile number
     * Create a password
   
   - **For Government Officials**:
     * Click "Sign Up"
     * Select "Government"
     * Enter your name
     * Enter your official email
     * Enter department and employee ID
     * Create a password

### Troubleshooting

1. **Port 5000 Already in Use**
   ```bash
   # Find the process using port 5000
   netstat -ano | findstr :5000
   
   # Kill the process (replace [PID] with the actual process ID)
   taskkill /F /PID [PID]
   ```

2. **npm install fails**
   - Run PowerShell as Administrator
   - Execute: `Set-ExecutionPolicy RemoteSigned`
   - Try installation again

3. **Backend won't start**
   ```bash
   # Make sure you're in the backend directory
   cd backend
   
   # Remove node_modules and reinstall
   rm -r node_modules
   npm install
   
   # Start server
   node server.js
   ```

4. **Frontend won't start**
   ```bash
   # In project root directory
   # Remove node_modules and reinstall
   rm -r node_modules
   npm install
   
   # Start development server
   npm run dev
   ```

### Common Issues and Solutions

1. **"Module not found" errors**
   - Make sure you've run `npm install` in both root and backend directories
   - Check if package.json files are intact
   - Try deleting node_modules folder and running `npm install` again

2. **"EADDRINUSE" error**
   - This means port 5000 is already in use
   - Follow the port conflict resolution steps above
   - If problem persists, try changing the port in backend/server.js

3. **PowerShell script execution errors**
   - Run PowerShell as Administrator
   - Set execution policy: `Set-ExecutionPolicy RemoteSigned`
   - Try the command again

4. **"Cannot find module 'xyz'" errors**
   - Make sure you're in the correct directory
   - Check if the module is listed in package.json
   - Try reinstalling dependencies

For any other issues, please check the console logs in your browser's developer tools (F12) and the terminal where you started the servers.

### Development Scripts

Frontend (Root directory):
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

Backend (backend directory):
- `npm start` - Start the server
- `npm run dev` - Start with nodemon for development

### Project Structure

```
project/
├── src/                    # Frontend source code
│   ├── components/        # React components
│   ├── pages/            # Page components
│   ├── context/          # React context providers
│   └── types/            # TypeScript type definitions
├── backend/               # Backend source code
│   ├── routes/           # API routes
│   └── server.js         # Express server setup
└── public/               # Static files
```

### Need Help? 

If you need assistance:
1. Check if your issue is listed in the troubleshooting section
2. Contact our support team at support@anndaata-sahyogya.com
3. Visit our help center at help.anndaata-sahyogya.com

### Security Tips 

1. Use a strong password
2. Don't share your login credentials
3. Log out when using public computers
4. Keep your mobile number/email updated
5. Report any suspicious activity

Remember: Your account security is important to us. We will never ask for your password.
