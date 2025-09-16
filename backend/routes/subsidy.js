import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { promises as fs } from 'fs';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// NBS Scheme Data Route
router.get('/nbs', async (req, res) => {
  try {
    const filePath = path.join(__dirname, '../data/nbs_data.json');
    const data = await fs.readFile(filePath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Error reading NBS data:', error);
    res.status(500).json({ error: 'Failed to load NBS data' });
  }
});

// PKVY Scheme Data Route
router.get('/pkvy', async (req, res) => {
  try {
    const filePath = path.join(__dirname, '../data/pkvy_data.json');
    const data = await fs.readFile(filePath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Error reading PKVY data:', error);
    res.status(500).json({ error: 'Failed to load PKVY data' });
  }
});

// MOVCDNER Scheme Data Route
router.get('/movcdner', async (req, res) => {
  try {
    const filePath = path.join(__dirname, '../data/movcdner_data.json');
    const data = await fs.readFile(filePath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Error reading MOVCDNER data:', error);
    res.status(500).json({ error: 'Failed to load MOVCDNER data' });
  }
});

// Central Government Schemes Route
router.get('/central-schemes', async (req, res) => {
  try {
    const filePath = path.join(__dirname, '../data/central_schemes.json');
    const data = await fs.readFile(filePath, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Error reading central schemes data:', error);
    res.status(500).json({ error: 'Failed to load central schemes data' });
  }
});

// New routes for funds data
router.get('/pkvy-funds', async (req, res) => {
  try {
    const data = {
      states: {
        'Andhra Pradesh': [
          { year: '2021-22', allocation: 1200, release: 800, expenditure: 750 },
          { year: '2022-23', allocation: 1500, release: 1200, expenditure: 1100 },
          { year: '2023-24', allocation: 1800, release: 1500, expenditure: 1400 },
          { year: '2024-25', allocation: 2000, release: 1600, expenditure: 1500 }
        ],
        'Bihar': [
          { year: '2021-22', allocation: 1000, release: 700, expenditure: 650 },
          { year: '2022-23', allocation: 1300, release: 1000, expenditure: 950 },
          { year: '2023-24', allocation: 1600, release: 1300, expenditure: 1200 },
          { year: '2024-25', allocation: 1800, release: 1400, expenditure: 1300 }
        ],
        'Uttar Pradesh': [
          { year: '2021-22', allocation: 1500, release: 1200, expenditure: 1100 },
          { year: '2022-23', allocation: 1800, release: 1500, expenditure: 1400 },
          { year: '2023-24', allocation: 2100, release: 1800, expenditure: 1700 },
          { year: '2024-25', allocation: 2400, release: 2000, expenditure: 1900 }
        ]
      },
      totals: [
        { year: '2021-22', allocation: 3700, release: 2700, expenditure: 2500 },
        { year: '2022-23', allocation: 4600, release: 3700, expenditure: 3450 },
        { year: '2023-24', allocation: 5500, release: 4600, expenditure: 4300 },
        { year: '2024-25', allocation: 6200, release: 5000, expenditure: 4700 }
      ]
    };
    res.json(data);
  } catch (error) {
    console.error('Error serving PKVY funds data:', error);
    res.status(500).json({ error: 'Failed to load PKVY funds data' });
  }
});

router.get('/mcss-funds', async (req, res) => {
  try {
    const data = {
      states: {
        'Maharashtra': [
          { year: '2019-20', allocation: 2000, release: 1800 },
          { year: '2020-21', allocation: 2200, release: 2000 },
          { year: '2021-22', allocation: 2500, release: 2300 },
          { year: '2022-23', allocation: 2800, release: 2600 },
          { year: '2023-24', allocation: 3000, release: 2800 }
        ],
        'Tamil Nadu': [
          { year: '2019-20', allocation: 1800, release: 1600 },
          { year: '2020-21', allocation: 2000, release: 1800 },
          { year: '2021-22', allocation: 2300, release: 2100 },
          { year: '2022-23', allocation: 2600, release: 2400 },
          { year: '2023-24', allocation: 2800, release: 2600 }
        ],
        'Punjab': [
          { year: '2019-20', allocation: 1600, release: 1400 },
          { year: '2020-21', allocation: 1800, release: 1600 },
          { year: '2021-22', allocation: 2100, release: 1900 },
          { year: '2022-23', allocation: 2400, release: 2200 },
          { year: '2023-24', allocation: 2600, release: 2400 }
        ]
      },
      totals: [
        { year: '2019-20', allocation: 5400, release: 4800 },
        { year: '2020-21', allocation: 6000, release: 5400 },
        { year: '2021-22', allocation: 6900, release: 6300 },
        { year: '2022-23', allocation: 7800, release: 7200 },
        { year: '2023-24', allocation: 8400, release: 7800 }
      ]
    };
    res.json(data);
  } catch (error) {
    console.error('Error serving MCSS funds data:', error);
    res.status(500).json({ error: 'Failed to load MCSS funds data' });
  }
});

router.get('/movcdner-funds', async (req, res) => {
  try {
    const data = {
      states: {
        'Sikkim': [
          { year: '2021-22', allocation: 800, release: 700, expenditure: 650 },
          { year: '2022-23', allocation: 1000, release: 900, expenditure: 850 },
          { year: '2023-24', allocation: 1200, release: 1100, expenditure: 1050 },
          { year: '2024-25', allocation: 1400, release: 1300, expenditure: 1250 }
        ],
        'Meghalaya': [
          { year: '2021-22', allocation: 700, release: 600, expenditure: 550 },
          { year: '2022-23', allocation: 900, release: 800, expenditure: 750 },
          { year: '2023-24', allocation: 1100, release: 1000, expenditure: 950 },
          { year: '2024-25', allocation: 1300, release: 1200, expenditure: 1150 }
        ],
        'Assam': [
          { year: '2021-22', allocation: 900, release: 800, expenditure: 750 },
          { year: '2022-23', allocation: 1100, release: 1000, expenditure: 950 },
          { year: '2023-24', allocation: 1300, release: 1200, expenditure: 1150 },
          { year: '2024-25', allocation: 1500, release: 1400, expenditure: 1350 }
        ]
      },
      totals: [
        { year: '2021-22', allocation: 2400, release: 2100, expenditure: 1950 },
        { year: '2022-23', allocation: 3000, release: 2700, expenditure: 2550 },
        { year: '2023-24', allocation: 3600, release: 3300, expenditure: 3150 },
        { year: '2024-25', allocation: 4200, release: 3900, expenditure: 3750 }
      ]
    };
    res.json(data);
  } catch (error) {
    console.error('Error serving MOVCDNER funds data:', error);
    res.status(500).json({ error: 'Failed to load MOVCDNER funds data' });
  }
});

export { router }; 