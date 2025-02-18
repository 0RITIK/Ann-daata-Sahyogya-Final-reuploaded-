import express from 'express';
const router = express.Router();

// Sample market price data (you can replace this with real data from your database)
const marketPrices = [
  {
    commodity: "Rice",
    state: "Punjab",
    market: "Amritsar",
    price: 2000
  },
  {
    commodity: "Wheat",
    state: "Haryana",
    market: "Karnal",
    price: 2200
  },
  {
    commodity: "Cotton",
    state: "Gujarat",
    market: "Ahmedabad",
    price: 6500
  },
  {
    commodity: "Sugarcane",
    state: "Uttar Pradesh",
    market: "Meerut",
    price: 350
  },
  {
    commodity: "Potato",
    state: "West Bengal",
    market: "Kolkata",
    price: 1200
  }
];

// Get all market prices
router.get('/api/prices', (req, res) => {
  try {
    res.json(marketPrices);
  } catch (error) {
    console.error('Error fetching prices:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get prices by state
router.get('/api/prices/:state', (req, res) => {
  try {
    const { state } = req.params;
    const stateMarkets = marketPrices.filter(
      price => price.state.toLowerCase() === state.toLowerCase()
    );
    res.json(stateMarkets);
  } catch (error) {
    console.error('Error fetching state prices:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get prices by commodity
router.get('/api/prices/commodity/:commodity', (req, res) => {
  try {
    const { commodity } = req.params;
    const commodityPrices = marketPrices.filter(
      price => price.commodity.toLowerCase() === commodity.toLowerCase()
    );
    res.json(commodityPrices);
  } catch (error) {
    console.error('Error fetching commodity prices:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
