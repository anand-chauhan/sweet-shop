import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Razorpay from 'razorpay';
import crypto from 'crypto';

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;


/*
 * Middleware
 */

app.use(cors());

app.use(express.json());


/*
 * Razorpay Instance
 */

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


/*
 * Health Check
 */

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Sweet Shop Payment API is running',
  });
});


/*
 * ==========================================
 * CREATE RAZORPAY ORDER
 * ==========================================
 */

app.post('/api/payment/create-order', async (req, res) => {

  try {

    const {
      amount,
      receipt,
    } = req.body;


    /*
     * Validate amount
     */

    const numericAmount = Number(amount);


    if (
      !numericAmount ||
      numericAmount <= 0
    ) {

      return res.status(400).json({
        success: false,
        message: 'Invalid payment amount.',
      });

    }


    /*
     * Razorpay amount must be in paise.
     *
     * Example:
     * ₹1000 = 100000 paise
     */

    const amountInPaise =
      Math.round(numericAmount * 100);


    /*
     * Create Razorpay Order
     */

    const razorpayOrder =
      await razorpay.orders.create({

        amount:
          amountInPaise,

        currency:
          'INR',

        receipt:
          receipt ||
          `sweet_${Date.now()}`,

      });


    /*
     * Return order to frontend
     */

    return res.status(200).json({

      success: true,

      key:
        process.env.RAZORPAY_KEY_ID,

      order: {
        id:
          razorpayOrder.id,

        amount:
          razorpayOrder.amount,

        currency:
          razorpayOrder.currency,

        receipt:
          razorpayOrder.receipt,
      },

    });

  }

  catch (error) {

    console.error(
      'Create Razorpay Order Error:',
      error
    );


    return res.status(500).json({

      success: false,

      message:
        'Unable to create payment order.',

    });

  }

});


/*
 * ==========================================
 * VERIFY RAZORPAY PAYMENT
 * ==========================================
 */

app.post('/api/payment/verify', async (req, res) => {

  try {

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;


    /*
     * Required fields
     */

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {

      return res.status(400).json({

        success: false,

        message:
          'Payment verification details are missing.',

      });

    }


    /*
     * Razorpay signature payload:
     *
     * order_id | payment_id
     */

    const body =
      `${razorpay_order_id}|${razorpay_payment_id}`;


    /*
     * Generate signature using
     * Razorpay KEY_SECRET
     */

    const expectedSignature =
      crypto
        .createHmac(
          'sha256',
          process.env.RAZORPAY_KEY_SECRET
        )
        .update(body)
        .digest('hex');


    /*
     * Compare signatures
     */

    const isVerified =
      expectedSignature ===
      razorpay_signature;


    if (!isVerified) {

      return res.status(400).json({

        success: false,

        message:
          'Payment verification failed.',

      });

    }


    /*
     * Payment verified
     */

    return res.status(200).json({

      success: true,

      message:
        'Payment verified successfully.',

      paymentId:
        razorpay_payment_id,

      razorpayOrderId:
        razorpay_order_id,

    });

  }

  catch (error) {

    console.error(
      'Payment Verification Error:',
      error
    );


    return res.status(500).json({

      success: false,

      message:
        'Unable to verify payment.',

    });

  }

});


/*
 * ==========================================
 * START SERVER
 * ==========================================
 */

app.listen(PORT, () => {

  console.log(
    `Payment server running on http://localhost:${PORT}`
  );

});