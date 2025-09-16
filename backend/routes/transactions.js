import express from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Get transactions for a user
router.get('/', (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'User ID is required' });
    }

    // Initialize transactions array if it doesn't exist
    if (!global.transactions) {
      global.transactions = [];
    }

    console.log('Fetching transactions for userId:', userId);
    console.log('All transactions:', global.transactions);

    // Filter transactions where user is either buyer or seller (including MSP transactions)
    const userTransactions = global.transactions.filter(t => {
      // For MSP transactions, check farmerId in both transaction and items
      if (t.isMSPTransaction) {
        const isSellerInTransaction = t.farmerId === userId || t.farmerId === t.id;
        const isSellerInItems = t.items && Array.isArray(t.items) && 
          t.items.some(item => item && (item.farmerId === userId || item.farmerId === t.id));
        return isSellerInTransaction || isSellerInItems;
      }
      
      // For regular transactions
      if (t.buyerId === userId) return true;
      
      // Check if user is seller in items
      if (t.items && Array.isArray(t.items)) {
        return t.items.some(item => item && (item.farmerId === userId || item.farmerId === t.id));
      }
      
      return false;
    });

    console.log('Filtered transactions:', userTransactions);

    res.json(userTransactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Create a new transaction
router.post('/', (req, res) => {
  try {
    console.log('Received transaction creation request:', req.body);

    // Initialize transactions array if it doesn't exist
    if (!global.transactions) {
      global.transactions = [];
    }

    const transaction = {
      id: uuidv4(),
      ...req.body,
      createdAt: new Date().toISOString()
    };

    // Ensure items is always an array
    transaction.items = Array.isArray(transaction.items) ? transaction.items : [];

    console.log('Creating transaction:', transaction);
    global.transactions.push(transaction);
    console.log('Updated transactions:', global.transactions);

    res.json({ 
      success: true, 
      message: 'Transaction created successfully',
      transaction 
    });
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to create transaction'
    });
  }
});

// Get transaction by ID
router.get('/:id', (req, res) => {
  try {
    // Initialize transactions array if it doesn't exist
    if (!global.transactions) {
      global.transactions = [];
    }

    const { id } = req.params;
    const transaction = global.transactions.find(t => t.id === id);

    if (!transaction) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }

    // Ensure items is always an array
    transaction.items = Array.isArray(transaction.items) ? transaction.items : [];

    res.json(transaction);
  } catch (error) {
    console.error('Error fetching transaction:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Update transaction status
router.patch('/:id/status', (req, res) => {
  try {
    // Initialize transactions array if it doesn't exist
    if (!global.transactions) {
      global.transactions = [];
    }

    const { id } = req.params;
    const { status } = req.body;

    const transaction = global.transactions.find(t => t.id === id);
    if (!transaction) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }

    transaction.status = status;
    res.json({ success: true, transaction });
  } catch (error) {
    console.error('Error updating transaction status:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router; 