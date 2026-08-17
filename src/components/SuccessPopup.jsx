import { Link } from 'react-router-dom';

import { formatCurrency } from '../utils/orderUtils';

import './SuccessPopup.css';


export default function SuccessPopup({
  order,
  onClose,
}) {

  return (

    <div className="modal-backdrop">

      <section
        className="success-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-title"
      >

        {/* Success Icon */}

        <div
          className="success-icon"
          aria-hidden="true"
        >
          ✓
        </div>


        {/* Heading */}

        <p className="eyebrow">
          Order ready
        </p>


        <h2 id="success-title">
          Order details ready
        </h2>


        <p>
          Your order details have been prepared
          and a WhatsApp message draft has been opened.
          Please send the message to the shop owner
          to submit your order.
        </p>


        {/* Order Summary */}

        <div className="success-summary">

          <span>
            Order ID
          </span>

          <strong>
            {order.orderId}
          </strong>


          <span>
            Amount
          </span>

          <strong>
            {formatCurrency(
              order.totalAmount
            )}
          </strong>


          <span>
            Delivery
          </span>

          <strong>
            Extra
          </strong>

        </div>


        {/* Delivery Information */}

        <div className="success-delivery-note">

          🚚

          <span>
            Delivery charges are not included
            in the above amount. The shop will
            calculate the delivery charge
            separately based on your location.
          </span>

        </div>


        {/* Close */}

        <button
          className="secondary-button full-width"
          type="button"
          onClick={onClose}
        >
          Close
        </button>


        {/* Continue Shopping */}

        <Link
          className="primary-button full-width link-button"
          to="/"
        >
          Continue shopping
        </Link>

      </section>

    </div>
  );
}