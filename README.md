# Ann-daata Sahyogya - Agricultural Support Platform

Welcome to Ann-daata Sahyogya, your one-stop platform for agricultural support and services! This guide will help you run and use the website on your computer.

## What is Ann-daata Sahyogya?

Ann-daata Sahyogya is a comprehensive agricultural platform that offers:
- Marketplace for buying and selling crops
- Government subsidy scheme information
- Price predictions and market analysis
- Delivery tracking
- And much more!

## System Requirements

Before you begin, make sure your computer has:
- Windows 10 or later
- At least 4GB RAM
- Internet connection
- Google Chrome, Firefox, or Microsoft Edge browser

## Installation Guide

### Step 1: Install Required Software

1. **Install Node.js**:
   - Go to https://nodejs.org/
   - Click on the "Download" button for the LTS (Long Term Support) version
   - Run the downloaded installer
   - Follow the installation wizard, keeping all default settings
   - Click "Finish" when done

### Step 2: Download the Project

1. **Download the Project Files**:
   - Download the project zip file
   - Right-click the downloaded zip file and select "Extract All"
   - Choose a location where you want to extract the files (remember this location)
   - Click "Extract"

### Step 3: Run the Website

1. **Open the Project Folder**:
   - Navigate to the folder where you extracted the files
   - Double-click the `start.bat` file

2. **Wait for Setup**:
   - Two black command windows will open
   - Wait until you see messages indicating the server is running
   - This may take a few minutes the first time

3. **Access the Website**:
   - Open your web browser (Chrome, Firefox, or Edge)
   - Type `http://localhost:5173` in the address bar
   - Press Enter

## Using the Website

### 1. Registration and Login
- Click "Login" in the top right corner
- Choose "Sign Up" if you're a new user
- Fill in your details and create an account

### 2. Marketplace Features
- **Buy Crops**: Browse available crops, view prices, and make purchases
- **Sell at MSP**: List your crops for sale at Minimum Support Price
- **Track Orders**: Monitor your buying and selling activities

### 3. Subsidy Information
- View various government schemes
- Check eligibility criteria
- Access application procedures
- View fund allocation and utilization data

### 4. Price Predictions
- Check crop price trends
- View market analysis
- Get future price predictions

### 5. Delivery Tracking
- Track your orders in real-time
- View delivery status and updates
- Access delivery history

## Troubleshooting

### If the website doesn't open:
1. Close all command windows
2. Close your browser
3. Run the `start.bat` file again
4. Wait 2 minutes
5. Try accessing `http://localhost:5173` again

### If you see "Server Error":
1. Check your internet connection
2. Close and reopen your browser
3. Try accessing the website again

 
   ### If you see "port is already in use"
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

## Support

If you need help:
- Email: support@anndaatasahyogya.com
- Phone: 1800-XXX-XXXX (Toll-Free)
- Available Monday to Saturday, 9 AM to 6 PM

## Closing the Website

When you're done:
1. Close your browser
2. Close both command windows
3. The website will stop running

## Important Notes

- Keep the command windows open while using the website
- Don't modify any files in the project folder
- Ensure stable internet connection for best experience
- The website works best in Chrome, Firefox, or Edge browsers

Thank you for using Ann-daata Sahyogya! We hope this platform helps you with all your agricultural needs.
