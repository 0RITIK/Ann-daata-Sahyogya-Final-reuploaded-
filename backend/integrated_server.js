const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all origins
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Market Price Endpoint that uses Python scraper
app.get('/market-price', async (req, res) => {
  try {
    const { commodity, state, market } = req.query;

    if (!commodity || !state || !market) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters',
        price: null,
        timestamp: new Date().toISOString()
      });
    }

    // Run the Python script
    const pythonProcess = spawn('python', [
      '../agmarknetAPI-main/APIwebScraping.py',
      '--commodity', commodity,
      '--state', state,
      '--market', market
    ]);

    let dataString = '';
    let errorString = '';

    pythonProcess.stdout.on('data', (data) => {
      dataString += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      errorString += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        console.error('Python script error:', errorString);
        return res.status(500).json({
          success: false,
          error: 'Failed to fetch market data',
          price: null,
          timestamp: new Date().toISOString()
        });
      }

      try {
        const data = JSON.parse(dataString);
        if (data && data.length > 0) {
          const latestPrice = data[0];
          res.json({
            success: true,
            error: null,
            price: parseFloat(latestPrice['Model Prize']),
            minPrice: parseFloat(latestPrice['Min Prize']),
            maxPrice: parseFloat(latestPrice['Max Prize']),
            timestamp: new Date(latestPrice['Date']).toISOString(),
            commodity: latestPrice['Commodity'],
            state: state,
            market: latestPrice['City'],
            unit: 'Quintal'
          });
        } else {
          res.status(404).json({
            success: false,
            error: 'No price data available',
            price: null,
            timestamp: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error('Error parsing Python output:', error);
        res.status(500).json({
          success: false,
          error: 'Failed to parse market data',
          price: null,
          timestamp: new Date().toISOString()
        });
      }
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      price: null,
      timestamp: new Date().toISOString()
    });
  }
});

// Test endpoint
app.get('/test', (req, res) => {
  res.json({ message: 'Server is running!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Market price endpoint: http://localhost:5000/market-price');
  console.log('Test endpoint: http://localhost:5000/test');
});
