import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Initialize Razorpay with proper error handling
let razorpay;
try {
  razorpay = new Razorpay({
    key_id: 'rzp_test_uP4eVapQyHYMae',
    key_secret: '9maO9NjfNsZ8J0ajyrSut7W3'
  });
} catch (error) {
  console.error('Error initializing Razorpay:', error);
}

// Create order
router.post('/create-order', async (req, res) => {
  try {
    if (!razorpay) {
      throw new Error('Razorpay not initialized');
    }

    const { amount, currency, receipt, notes } = req.body;
    
    if (!amount || amount <= 0) {
      console.error('Invalid amount:', amount);
      return res.status(400).json({ error: 'Invalid amount' });
    }

    console.log('Creating order with details:', { amount, currency, receipt }); // Debug log
    
    const options = {
      amount: Math.round(amount), // amount in paise
      currency: currency || 'INR',
      receipt: receipt,
      payment_capture: 1
    };

    // Only add notes if they exist
    if (notes) {
      options.notes = notes;
    }

    console.log('Razorpay order options:', options); // Debug log

    try {
      const order = await razorpay.orders.create(options);
      console.log('Order created successfully:', order); // Debug log

      res.json({
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt
      });
    } catch (orderError) {
      console.error('Razorpay order creation error:', orderError);
      res.status(500).json({ 
        error: 'Could not create order',
        details: orderError.message
      });
    }
  } catch (error) {
    console.error('Error in create-order route:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message
    });
  }
});

// Verify payment
router.post('/verify-payment', async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      requestId,
      amount,
      items,
      isMSPTransaction,
      procurementRequest
    } = req.body;

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification parameters"
      });
    }

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", "9maO9NjfNsZ8J0ajyrSut7W3")
      .update(sign)
      .digest("hex");

    if (razorpay_signature !== expectedSign) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature"
      });
    }

    // Initialize transactions array if it doesn't exist
    if (!global.transactions) {
      global.transactions = [];
    }

    let transaction;
    if (isMSPTransaction && procurementRequest) {
      // Create transaction record for MSP sale
      transaction = {
        id: uuidv4(),
        date: new Date().toISOString(),
        status: 'completed',
        isMSPTransaction: true,
        buyerId: 'GOVERNMENT',
        buyerName: 'Government MSP Purchase',
        farmerId: procurementRequest.farmerId,
        farmerName: procurementRequest.farmerName,
        totalAmount: amount,
        trackingNumber: `MSP${Date.now()}`,
        items: [{
          cropName: procurementRequest.cropName,
          quantity: procurementRequest.quantity,
          price: amount / procurementRequest.quantity, // Price per quintal
          status: 'completed',
          farmerId: procurementRequest.farmerId,
          farmerName: procurementRequest.farmerName
        }],
        paymentDetails: {
          transactionId: razorpay_payment_id,
          orderId: razorpay_order_id,
          amount: amount,
          paidAt: new Date().toISOString(),
          status: 'completed'
        }
      };

      // Update procurement request status if it exists
      if (global.procurementRequests) {
        const request = global.procurementRequests.find(r => r.id === requestId);
        if (request) {
          request.status = 'payment_completed';
          request.paymentDetails = {
            transactionId: razorpay_payment_id,
            amount: amount,
            paidAt: new Date().toISOString(),
            status: 'completed'
          };
        }
      }
    } else if (items && items.length > 0) {
      // Handle regular marketplace transaction
      transaction = {
        id: uuidv4(),
        date: new Date().toISOString(),
        status: 'completed',
        isMSPTransaction: false,
        buyerId: items[0]?.buyerId,
        buyerName: items[0]?.buyerName,
        totalAmount: amount,
        trackingNumber: `TRK${Date.now()}`,
        items: items.map(item => ({
          cropName: item.cropName,
          quantity: item.quantity,
          price: item.price,
          status: 'completed',
          farmerId: item.farmerId,
          farmerName: item.farmerName
        })),
        paymentDetails: {
          transactionId: razorpay_payment_id,
          orderId: razorpay_order_id,
          amount: amount,
          paidAt: new Date().toISOString(),
          status: 'completed'
        }
      };
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction data"
      });
    }

    // Add debug logging
    console.log('Creating transaction:', transaction);
    global.transactions.push(transaction);
    console.log('Current transactions:', global.transactions);

    res.json({
      success: true,
      message: "Payment has been verified successfully",
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      transaction: transaction
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({
      success: false,
      message: "Payment verification failed",
      details: error.message
    });
  }
});

// Add payment revert endpoint
router.post('/revert', async (req, res) => {
  try {
    const { razorpay_payment_id } = req.body;
    
    if (!razorpay_payment_id) {
      return res.status(400).json({
        success: false,
        message: "Missing payment ID"
      });
    }

    // Attempt to refund the payment through Razorpay
    const refund = await razorpay.payments.refund(razorpay_payment_id);
    
    res.json({
      success: true,
      message: "Payment reverted successfully",
      refund: refund
    });
  } catch (error) {
    console.error('Error reverting payment:', error);
    res.status(500).json({
      success: false,
      message: "Failed to revert payment",
      details: error.message
    });
  }
});

export { router }; 