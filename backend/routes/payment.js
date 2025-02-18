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
    const { amount, currency, cart } = req.body;
    
    // Verify stock availability before creating order
    const marketplacePosts = global.marketplacePosts || [];
    for (const item of cart) {
      const post = marketplacePosts.find(p => p.id === item.postId);
      if (!post) {
        return res.status(400).json({ error: `Product ${item.cropName} not found` });
      }
      
      const availableQuantity = parseInt(post.quantity);
      if (availableQuantity < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${item.cropName}. Available: ${availableQuantity}, Requested: ${item.quantity}` 
        });
      }
    }
    
    const options = {
      amount: Math.round(amount), // amount in paise
      currency: currency,
      receipt: 'order_' + Date.now(),
      payment_capture: 1,
      notes: {
        cart: JSON.stringify(cart)
      }
    };

    const order = await razorpay.orders.create(options);
    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Could not create order' });
  }
});

// Verify payment
router.post('/verify-payment', async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      cart
    } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", "9maO9NjfNsZ8J0ajyrSut7W3")
      .update(sign)
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment is successful, update stock
      const marketplacePosts = global.marketplacePosts || [];
      
      // Update stock for each item in cart
      for (const item of cart) {
        const post = marketplacePosts.find(p => p.id === item.postId);
        if (post) {
          const currentQuantity = parseInt(post.quantity);
          post.quantity = (currentQuantity - item.quantity).toString();
          
          // Add stock availability status
          if (currentQuantity - item.quantity > 100) {
            post.stockAvailability = 'High';
          } else if (currentQuantity - item.quantity > 50) {
            post.stockAvailability = 'Medium';
          } else {
            post.stockAvailability = 'Low';
          }
        }
      }

      res.json({
        success: true,
        message: "Payment has been verified and stock has been updated",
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