import { useState } from 'react';

import { API_CONFIG } from '../config/apiConfig';
import { SHOP_CONFIG } from '../config/shopConfig';
import { formatCurrency } from '../utils/orderUtils';

import './PaymentModal.css';


export default function PaymentModal({
  totalAmount,
  customer,
  deliveryDate,
  deliveryTime,
  items,
  onClose,
  onPaymentSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');


  const startRazorpayPayment = async () => {
    try {
      setLoading(true);
      setPaymentError('');


      if (!window.Razorpay) {
        setPaymentError(
          'Razorpay payment system failed to load. Please refresh and try again.'
        );

        setLoading(false);
        return;
      }


      /*
       * STEP 1:
       * Create Razorpay order from backend
       */
      const createOrderResponse = await fetch(
        `${API_CONFIG.baseUrl}/api/payment/create-order`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({
            items: items.map((item) => ({
              id: item.id,
              quantity: item.quantity,
            })),

            receipt: `aswad_${Date.now()}`,
          }),
        }
      );


      const createOrderData =
        await createOrderResponse.json();


      if (
        !createOrderResponse.ok ||
        !createOrderData.success
      ) {
        throw new Error(
          createOrderData.message ||
          'Unable to create payment order.'
        );
      }


      /*
       * STEP 2:
       * Open Razorpay Checkout
       */
      const options = {
        key: createOrderData.key,

        amount:
          createOrderData.order.amount,

        currency:
          createOrderData.order.currency,

        name:
          SHOP_CONFIG.shopName,

        description:
          'Sweet Shop Order Payment',

        order_id:
          createOrderData.order.id,


        /*
         * Customer details prefill
         */
        prefill: {
          name:
            customer?.name || '',

          contact:
            customer?.mobile || '',
        },


        /*
         * Payment success response
         */
        handler: async function (response) {
          try {
            /*
             * STEP 3:
             * Verify payment on backend
             */
            const verifyResponse = await fetch(
              `${API_CONFIG.baseUrl}/api/payment/verify`,
              {
                method: 'POST',

                headers: {
                  'Content-Type': 'application/json',
                },

                body: JSON.stringify({
                  razorpay_order_id:
                    response.razorpay_order_id,

                  razorpay_payment_id:
                    response.razorpay_payment_id,

                  razorpay_signature:
                    response.razorpay_signature,

                  customer: {
                    name: customer?.name || '',
                    mobile: customer?.mobile || '',
                    address: customer?.address || '',
                  },

                  deliveryDate,
                  deliveryTime,

                  items: items.map((item) => ({
                    id: item.id,
                    quantity: item.quantity,
                  })),
                }),
              }
            );


            const verifyData =
              await verifyResponse.json();


            if (
              !verifyResponse.ok ||
              !verifyData.success
            ) {
              throw new Error(
                verifyData.message ||
                'Payment verification failed.'
              );
            }


            /*
             * Verified payment
             */
            onPaymentSuccess({
              method: 'online',

              orderCode:
                verifyData.orderCode,

              paymentId:
                verifyData.paymentId,

              razorpayOrderId:
                verifyData.razorpayOrderId,
            });

          } catch (error) {
            setPaymentError(
              error.message ||
              'Payment verification failed.'
            );
          } finally {
            setLoading(false);
          }
        },


        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },


        theme: {
          color: '#7a1f2b',
        },
      };


      const razorpay =
        new window.Razorpay(options);


      razorpay.on(
        'payment.failed',
        function (response) {
          console.error(
            'Payment failed:',
            response.error
          );

          setPaymentError(
            response.error.description ||
            'Payment failed. Please try again.'
          );

          setLoading(false);
        }
      );


      razorpay.open();

    } catch (error) {
      console.error(
        'Payment Error:',
        error
      );

      setPaymentError(
        error.message ||
        'Unable to start payment.'
      );

      setLoading(false);
    }
  };


  return (
    <div className="modal-backdrop">
      <section
        className="payment-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-title"
      >
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close payment"
          disabled={loading}
        >
          ×
        </button>


        <p className="eyebrow">
          Secure payment
        </p>


        <h2 id="payment-title">
          Complete your payment
        </h2>


        <p className="payment-total">
          Payable amount:{' '}

          <strong>
            {formatCurrency(totalAmount)}
          </strong>
        </p>


        <div className="online-payment-box">
          <p>
            Pay securely using UPI,
            debit card, credit card,
            net banking or other available
            Razorpay payment methods.
          </p>
        </div>


        {paymentError && (
          <div
            className="form-error"
            role="alert"
          >
            {paymentError}
          </div>
        )}


        <button
          className="primary-button full-width"
          type="button"
          onClick={startRazorpayPayment}
          disabled={loading}
        >
          {loading
            ? 'Starting payment...'
            : `Pay ${formatCurrency(totalAmount)}`
          }
        </button>


        <button
          className="secondary-button full-width"
          type="button"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </button>
      </section>
    </div>
  );
}