import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const router = express.Router();

const razorpay = new Razorpay({
  key_id: 'rzp_test_uP4eVapQyHYMae',
  key_secret: '9maO9NjfNsZ8J0ajyrSut7W3'
});

// Create order
router.post('/create-order', async (req, res) => {
  try {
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
      payment_capture: 1,
      notes: notes
    };

    console.log('Razorpay order options:', options); // Debug log

    const order = await razorpay.orders.create(options);
    console.log('Order created successfully:', order); // Debug log

    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ 
      error: 'Could not create order',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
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
      paymentDetails
    } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", "9maO9NjfNsZ8J0ajyrSut7W3")
      .update(sign)
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Get procurement requests array
      const procurementRequests = global.procurementRequests || [];
      
      // Find and update the procurement request
      const request = procurementRequests.find(r => r.id === requestId);
      if (request) {
        request.status = 'payment_completed';
        request.paymentDetails = {
          ...paymentDetails,
          transactionId: razorpay_payment_id,
          amount: amount,
          paidAt: new Date().toISOString(),
          status: 'completed'
        };
      }

      res.json({
        success: true,
        message: "Payment has been verified",
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Payment verification failed"
      });
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

export { router }; 