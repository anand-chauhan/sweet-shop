import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { PRODUCT_CATALOG } from './productCatalog.js';
import pool from './db.js';

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;


/* =========================================
   ENV VALIDATION
========================================= */

const REQUIRED_ENV = [
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'FRONTEND_URL',
];

for (const key of REQUIRED_ENV) {
  if (!process.env[key]) {
    console.error(`Missing environment variable: ${key}`);
    process.exit(1);
  }
}


/* =========================================
   RAZORPAY INSTANCE
========================================= */

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


/* =========================================
   CORS
========================================= */

const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173',
];

app.use(
  cors({
    origin(origin, callback) {
      /*
       * Allow requests without Origin
       * such as server-to-server tools.
       */
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error('Not allowed by CORS')
      );
    },

    methods: [
      'GET',
      'POST',
    ],

    allowedHeaders: [
      'Content-Type',
    ],
  })
);


/* =========================================
   JSON MIDDLEWARE
========================================= */

/*
 * Webhook route raw body ke saath
 * JSON middleware se pehle hona chahiye.
 */

app.post(
  '/api/payment/webhook',
  express.raw({
    type: 'application/json',
  }),
  (req, res) => {
    try {
      const webhookSecret =
        process.env.RAZORPAY_WEBHOOK_SECRET;

      if (!webhookSecret) {
        console.error(
          'RAZORPAY_WEBHOOK_SECRET is not configured.'
        );

        return res.status(500).json({
          success: false,
        });
      }

      const receivedSignature =
        req.headers['x-razorpay-signature'];

      if (!receivedSignature) {
        return res.status(400).json({
          success: false,
        });
      }

      const expectedSignature =
        crypto
          .createHmac(
            'sha256',
            webhookSecret
          )
          .update(req.body)
          .digest('hex');


      const expectedBuffer =
        Buffer.from(
          expectedSignature,
          'utf8'
        );

      const receivedBuffer =
        Buffer.from(
          receivedSignature,
          'utf8'
        );


      if (
        expectedBuffer.length !==
        receivedBuffer.length
      ) {
        return res.status(400).json({
          success: false,
        });
      }


      const valid =
        crypto.timingSafeEqual(
          expectedBuffer,
          receivedBuffer
        );


      if (!valid) {
        return res.status(400).json({
          success: false,
        });
      }


      const event =
        JSON.parse(
          req.body.toString()
        );

      if (
        event.event ===
        'payment.captured'
      ) {
        const payment =
          event.payload.payment.entity;

        console.log(
          'Razorpay payment captured:',
          {
            paymentId:
              payment.id,

            orderId:
              payment.order_id,

            amount:
              payment.amount,

            status:
              payment.status,
          }
        );
      }


      if (
        event.event ===
        'order.paid'
      ) {
        const order =
          event.payload.order.entity;

        console.log(
          'Razorpay order paid:',
          {
            orderId:
              order.id,

            amount:
              order.amount_paid,

            status:
              order.status,
          }
        );
      }


      return res.status(200).json({
        success: true,
      });

    } catch (error) {
      console.error(
        'Webhook Error:',
        error
      );

      return res.status(500).json({
        success: false,
      });
    }
  }
);


app.use(
  express.json({
    limit: '100kb',
  })
);


/* =========================================
   HEALTH CHECK
========================================= */

app.get('/', (req, res) => {
  res.json({
    success: true,
    message:
      'Aswad Foods Payment API is running',
  });
});


app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service:
      'Aswad Foods Payment API',
  });
});

/* =========================================
   CREATE RAZORPAY ORDER
========================================= */

app.post(
  '/api/payment/create-order',
  async (req, res) => {
    try {
      const {
        items,
        receipt,
      } = req.body;

      if (
        !Array.isArray(items) ||
        items.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Cart items are required.',
        });
      }

      let subtotal = 0;

      for (const item of items) {
        const product =
          PRODUCT_CATALOG[item.id];

        const price =
          product?.price;

        const quantity =
          Number(item.quantity);

        if (
          !price ||
          !Number.isInteger(quantity) ||
          quantity <= 0
        ) {
          return res.status(400).json({
            success: false,
            message: 'Invalid cart item.',
          });
        }

        subtotal +=
          price * quantity;
      }

      const gst =
        subtotal * 0.05;

      const packaging =
        subtotal * 0.03;

      const finalAmount =
        subtotal + gst + packaging;

      const amountInPaise =
        Math.round(finalAmount * 100);

      const razorpayOrder =
        await razorpay.orders.create({
          amount:
            amountInPaise,

          currency:
            'INR',

          receipt:
            receipt ||
            `aswad_${Date.now()}`,

          notes: {
            source:
              'Aswad Foods Website',
          },
        });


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

    } catch (error) {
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
  }
);


/* =========================================
   VERIFY PAYMENT
========================================= */

app.post(
  '/api/payment/verify',
  async (req, res) => {
    let connection;

    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        customer,
        deliveryDate,
        deliveryTime,
        items,
      } = req.body;


      /* =========================
         BASIC VALIDATION
      ========================= */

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


      if (
        !customer?.name?.trim() ||
        !/^\d{10}$/.test(customer?.mobile || '') ||
        !customer?.address?.trim() ||
        !deliveryDate ||
        !deliveryTime ||
        !Array.isArray(items) ||
        items.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Invalid order details.',
        });
      }


      /* =========================
        DELIVERY DATE VALIDATION
      ========================= */

      const today = new Date();

      const minimumDeliveryDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 2
      );

      const selectedDeliveryDate =
        new Date(`${deliveryDate}T00:00:00`);

      if (
        Number.isNaN(
          selectedDeliveryDate.getTime()
        ) ||
        selectedDeliveryDate <
          minimumDeliveryDate
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Delivery date must be at least 2 days from today.',
        });
      }


      if (
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(
          deliveryTime
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Invalid delivery time.',
        });
      }


      /* =========================
         VERIFY SIGNATURE
      ========================= */

      const body =
        `${razorpay_order_id}|${razorpay_payment_id}`;


      const expectedSignature =
        crypto
          .createHmac(
            'sha256',
            process.env.RAZORPAY_KEY_SECRET
          )
          .update(body)
          .digest('hex');


      const expectedBuffer =
        Buffer.from(
          expectedSignature,
          'utf8'
        );

      const receivedBuffer =
        Buffer.from(
          razorpay_signature,
          'utf8'
        );


      if (
        expectedBuffer.length !==
        receivedBuffer.length
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Payment verification failed.',
        });
      }


      const signatureVerified =
        crypto.timingSafeEqual(
          expectedBuffer,
          receivedBuffer
        );


      if (!signatureVerified) {
        return res.status(400).json({
          success: false,
          message:
            'Payment verification failed.',
        });
      }


      /* =========================
         FETCH PAYMENT
      ========================= */

      const payment =
        await razorpay.payments.fetch(
          razorpay_payment_id
        );


      if (
        payment.order_id !==
        razorpay_order_id
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Payment order mismatch.',
        });
      }


      if (
        payment.status !== 'captured'
      ) {
        return res.status(409).json({
          success: false,
          message:
            'Payment is not captured yet.',
          paymentStatus:
            payment.status,
        });
      }


      /* =========================
         RECALCULATE TRUSTED TOTAL
      ========================= */

      let subtotal = 0;

      const trustedItems = [];


      for (const item of items) {

        const product =
          PRODUCT_CATALOG[item.id];

        const quantity =
          Number(item.quantity);


        if (
          !product ||
          !Number.isInteger(quantity) ||
          quantity <= 0
        ) {
          return res.status(400).json({
            success: false,
            message:
              'Invalid cart item.',
          });
        }


        const itemTotal =
          product.price * quantity;


        subtotal += itemTotal;


        trustedItems.push({
          productId:
            item.id,

          name:
            product.name,

          weight:
            product.weight,

          price:
            product.price,

          quantity,

          itemTotal,
        });
      }


      const gst =
        Number(
          (subtotal * 0.05).toFixed(2)
        );


      const packaging =
        Number(
          (subtotal * 0.03).toFixed(2)
        );


      const totalAmount =
        Number(
          (
            subtotal +
            gst +
            packaging
          ).toFixed(2)
        );


      const expectedAmountInPaise =
        Math.round(
          totalAmount * 100
        );


      /*
       * Razorpay paid amount must match
       * backend calculated amount.
       */

      if (
        Number(payment.amount) !==
        expectedAmountInPaise
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Payment amount mismatch.',
        });
      }


      /* =========================
         PREVENT DUPLICATE ORDER
      ========================= */

      const [existingOrders] =
        await pool.query(
          `
          SELECT
            id,
            order_code
          FROM orders
          WHERE razorpay_payment_id = ?
          LIMIT 1
          `,
          [
            razorpay_payment_id,
          ]
        );


      if (
        existingOrders.length > 0
      ) {
        return res.status(200).json({
          success: true,

          message:
            'Order already saved.',

          orderCode:
            existingOrders[0].order_code,

          paymentId:
            payment.id,

          razorpayOrderId:
            payment.order_id,
        });
      }


      /* =========================
         GENERATE 4 DIGIT ORDER ID
      ========================= */

      const orderCode =
        Math.floor(
          1000 +
          Math.random() * 9000
        ).toString();


      /* =========================
         START MYSQL TRANSACTION
      ========================= */

      connection =
        await pool.getConnection();


      await connection.beginTransaction();


      /* =========================
         SAVE ORDER
      ========================= */

      const [orderResult] =
        await connection.execute(
          `
          INSERT INTO orders (
            order_code,
            customer_name,
            customer_mobile,
            delivery_address,
            delivery_date,
            delivery_time,
            subtotal,
            gst,
            packaging,
            total_amount,
            delivery_charge,
            razorpay_order_id,
            razorpay_payment_id,
            payment_status,
            whatsapp_status
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
          [
            orderCode,

            customer.name.trim(),

            customer.mobile,

            customer.address.trim(),

            deliveryDate,
            deliveryTime,

            subtotal,

            gst,

            packaging,

            totalAmount,

            null,

            razorpay_order_id,

            razorpay_payment_id,

            'paid',

            'pending',
          ]
        );


      const databaseOrderId =
        orderResult.insertId;


      /* =========================
         SAVE ORDER ITEMS
      ========================= */

      for (
        const item
        of trustedItems
      ) {
        await connection.execute(
          `
          INSERT INTO order_items (
            order_id,
            product_id,
            product_name,
            weight,
            price,
            quantity,
            item_total
          )
          VALUES (?, ?, ?, ?, ?, ?, ?)
          `,
          [
            databaseOrderId,

            item.productId,

            item.name,

            item.weight,

            item.price,

            item.quantity,

            item.itemTotal,
          ]
        );
      }


      /* =========================
         COMMIT
      ========================= */

      await connection.commit();


      return res.status(200).json({
        success: true,

        message:
          'Payment verified and order saved successfully.',

        orderCode,

        paymentId:
          payment.id,

        razorpayOrderId:
          payment.order_id,

        paymentStatus:
          payment.status,

        totalAmount,
      });

    } catch (error) {

      if (connection) {
        await connection.rollback();
      }


      console.error(
        'Payment Verification Error:',
        error
      );


      return res.status(500).json({
        success: false,
        message:
          'Unable to verify and save order.',
      });

    } finally {

      if (connection) {
        connection.release();
      }

    }
  }
);


/* =========================================
   404
========================================= */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message:
      'API route not found.',
  });
});


/* =========================================
   GLOBAL ERROR HANDLER
========================================= */

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    console.error(
      'Server Error:',
      error
    );

    res.status(500).json({
      success: false,
      message:
        'Internal server error.',
    });
  }
);


/* =========================================
   START SERVER
========================================= */

app.listen(PORT, () => {
  console.log(
    `Aswad Foods Payment API running on port ${PORT}`
  );
});