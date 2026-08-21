import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import Accordion from '../components/Accordion';
import CartItem from '../components/CartItem';
import Header from '../components/Header';
import PaymentModal from '../components/PaymentModal';
import SuccessPopup from '../components/SuccessPopup';

import { SHOP_CONFIG } from '../config/shopConfig';
import { useCart } from '../context/CartContext';

import {
  calculateCharges,
  formatCurrency,
  formatOrderDate,
  openAdminWhatsApp,
} from '../utils/orderUtils';

import './CheckoutPage.css';


const EMPTY_CUSTOMER = {
  name: '',
  mobile: '',
  address: '',
  deliveryDate: '',
  deliveryTime: '',
};


export default function CheckoutPage() {

  const {
    cart,
    itemCount,
    totalAmount,
    clearCart,
  } = useCart();


  const [cartOpen, setCartOpen] = useState(true);

  const [detailsOpen, setDetailsOpen] =
    useState(false);

  const [customer, setCustomer] =
    useState(EMPTY_CUSTOMER);

  const [paymentOpen, setPaymentOpen] =
    useState(false);

  const [completedOrder, setCompletedOrder] =
    useState(null);

  const [error, setError] =
    useState('');


  /*
   * Calculate:
   *
   * Sweet subtotal
   * GST
   * Packaging
   * Final amount
   *
   * Delivery is NOT included.
   */

  const charges = useMemo(
    () => calculateCharges(totalAmount),
    [totalAmount]
  );

  const minimumDeliveryDate =
    useMemo(() => {
      const date = new Date();

      date.setDate(
        date.getDate() +
        SHOP_CONFIG.minimumAdvanceDays
      );

      const year =
        date.getFullYear();

      const month =
        String(
          date.getMonth() + 1
        ).padStart(2, '0');

      const day =
        String(
          date.getDate()
        ).padStart(2, '0');

      return `${year}-${month}-${day}`;
    }, []);

  /*
   * Minimum order validation
   */

  const minimumRemaining = Math.max(
    0,
    SHOP_CONFIG.minimumOrderAmount - totalAmount
  );


  const minimumReached =
    totalAmount >= SHOP_CONFIG.minimumOrderAmount;

  /*
   * Update customer form
   */

  const updateCustomer = (event) => {

    const {
      name,
      value,
    } = event.target;


    setCustomer((current) => ({
      ...current,
      [name]: value,
    }));


    if (error) {
      setError('');
    }
  };


  /*
   * Open customer details
   */

  const openCustomerDetails = () => {

    if (!cart.length) {

      setError(
        'Your cart is empty.'
      );

      return;
    }


    if (!minimumReached) {

      setError(
        `Add ${formatCurrency(
          minimumRemaining
        )} more to reach the minimum order amount.`
      );

      return;
    }


    setError('');

    setCartOpen(false);

    setDetailsOpen(true);
  };


  /*
   * Validate form before payment
   */

  const openPayment = (event) => {

    event.preventDefault();


    const name =
      customer.name.trim();


    const mobile =
      customer.mobile.replace(/\D/g, '');


    const address =
      customer.address.trim();


    const deliveryDate =
      customer.deliveryDate;

    const deliveryTime =
      customer.deliveryTime;

    /*
     * Required fields
     */

    if (
      !name ||
      !mobile ||
      !address ||
      !deliveryDate ||
      !deliveryTime
    ) {

      setError(
        'Please complete all customer and delivery fields.'
      );

      return;
    }


    /*
     * Mobile validation
     */

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError(
        'Please enter a valid 10-digit Indian mobile number.'
      );

      return;
    }


    /*
     * Delivery date validation
     */

    const today =
      new Date();

    const minimumDate =
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() +
          SHOP_CONFIG.minimumAdvanceDays
      );

    const selectedDate =
      new Date(
        `${deliveryDate}T00:00:00`
      );

    if (
      selectedDate <
      minimumDate
    ) {
      setError(
        'Please select a delivery date at least 2 days from today.'
      );

      return;
    }


    /*
     * Minimum order validation
     */

    if (!minimumReached) {

      setError(
        `Minimum order amount is ${formatCurrency(
          SHOP_CONFIG.minimumOrderAmount
        )}.`
      );

      return;
    }


    setError('');

    setPaymentOpen(true);
  };


  /*
   * ===================================
   * VERIFIED RAZORPAY PAYMENT SUCCESS
   * ===================================
   */

  const handlePaymentSuccess = (
    paymentDetails
  ) => {

    const mobile =
      customer.mobile.replace(/\D/g, '');


    /*
     * Create final confirmed order
     * only AFTER Razorpay verification.
     */

    const order = {

      orderId:
        paymentDetails.orderCode,

      orderDate:
        formatOrderDate(new Date()),

      deliveryDate:
        customer.deliveryDate,

      deliveryTime:
        customer.deliveryTime,

      customer: {
        name:
          customer.name.trim(),
        mobile,
        address:
          customer.address.trim(),
      },


      items:
        cart,


      totalQuantity:
        itemCount,


      /*
       * Price breakup
       */

      subtotal:
        charges.subtotal,


      gst:
        charges.gst,


      packaging:
        charges.packaging,


      /*
       * Delivery is intentionally
       * not included.
       */

      deliveryCharge:
        null,


      /*
       * Amount actually paid online
       */

      totalAmount:
        charges.total,


      /*
       * Payment details
       */

      paymentMethod:
        'Online Payment - Razorpay',


      paymentStatus:
        'Paid - Verified',


      paymentId:
        paymentDetails.paymentId,


      razorpayOrderId:
        paymentDetails.razorpayOrderId,

    };


    /*
     * Store latest order locally.
     */

    localStorage.setItem(
      'sweet-shop-last-order',
      JSON.stringify(order)
    );


    /*
     * Close payment modal
     */

    setPaymentOpen(false);


    /*
     * Show success popup
     */

    setCompletedOrder(order);


    /*
     * Send complete confirmed order
     * details to shop owner WhatsApp.
     */

    openAdminWhatsApp(order);


    /*
     * Clear cart only after
     * successful verified payment.
     */

    clearCart();
  };


  /*
   * Empty cart screen
   */

  if (
    !cart.length &&
    !completedOrder
  ) {

    return (

      <>

        <Header />


        <main className="page-container checkout-page">

          <div className="empty-checkout">

            <span>
              🛒
            </span>


            <h1>
              Your cart is empty
            </h1>


            <p>
              Add sweets from the home page
              before placing an order.
            </p>


            <Link
              className="primary-button link-button"
              to="/"
            >
              Browse sweets
            </Link>

          </div>

        </main>

      </>

    );
  }


  return (

    <>

      <Header />


      <main className="page-container checkout-page">


        {/* =========================
            PAGE HEADER
        ========================== */}

        <div className="checkout-heading">

          <p className="eyebrow">
            Review and order
          </p>


          <h1>
            Complete your sweet order
          </h1>


          <p>
            Select your sweets, enter your
            delivery details and make payment.
          </p>

        </div>



        {/* =========================
            ERROR
        ========================== */}

        {error && (

          <div
            className="form-error"
            role="alert"
          >
            {error}
          </div>

        )}



        {!completedOrder && (

          <div className="checkout-layout">


            {/* =========================
                LEFT SIDE
            ========================== */}

            <div>


              {/* =========================
                  CART
              ========================== */}

              <Accordion
                title="1. Cart items"
                subtitle={`${itemCount} item${
                  itemCount === 1
                    ? ''
                    : 's'
                } selected`}
                open={cartOpen}
                onToggle={() =>
                  setCartOpen(
                    (value) => !value
                  )
                }
              >

                <div className="cart-list">

                  {cart.map((item) => (

                    <CartItem
                      key={item.id}
                      item={item}
                    />

                  ))}

                </div>



                {/* Minimum order */}

                <div className="minimum-order-box">

                  <div>

                    <span>
                      Minimum order
                    </span>


                    <strong>
                      {formatCurrency(
                        SHOP_CONFIG.minimumOrderAmount
                      )}
                    </strong>

                  </div>


                  <progress
                    max={
                      SHOP_CONFIG.minimumOrderAmount
                    }
                    value={Math.min(
                      totalAmount,
                      SHOP_CONFIG.minimumOrderAmount
                    )}
                  />


                  <p>

                    {minimumReached

                      ? 'Minimum order value completed.'

                      : `${formatCurrency(
                          minimumRemaining
                        )} more is required.`

                    }

                  </p>

                </div>


                <button
                  className="primary-button full-width"
                  type="button"
                  onClick={
                    openCustomerDetails
                  }
                >
                  Continue to delivery details
                </button>

              </Accordion>



              {/* =========================
                  CUSTOMER DETAILS
              ========================== */}

              <Accordion
                title="2. Customer and delivery details"
                subtitle="Name, phone, address and delivery date"
                open={detailsOpen}
                onToggle={() =>
                  setDetailsOpen(
                    (value) => !value
                  )
                }
                disabled={!minimumReached}
              >

                <form
                  className="customer-form"
                  onSubmit={openPayment}
                >


                  {/* Name */}

                  <label>

                    Customer name

                    <input
                      type="text"
                      name="name"
                      value={customer.name}
                      onChange={updateCustomer}
                      placeholder="Enter full name"
                      autoComplete="name"
                    />

                  </label>



                  {/* Mobile */}

                  <label>

                    Mobile number

                    <input
                      type="tel"
                      name="mobile"
                      inputMode="numeric"
                      maxLength="10"
                      value={customer.mobile}
                      onChange={updateCustomer}
                      placeholder="10-digit mobile number"
                      autoComplete="tel"
                    />

                  </label>



                  {/* Address */}

                  <label className="full-field">

                    Delivery address

                    <textarea
                      name="address"
                      value={customer.address}
                      onChange={updateCustomer}
                      placeholder="House number, street, landmark, city and PIN code"
                      rows="4"
                      autoComplete="street-address"
                    />

                  </label>



                  {/* Delivery date */}

                  <label>
                    Required delivery date

                    <input
                      type="date"
                      name="deliveryDate"
                      min={minimumDeliveryDate}
                      value={customer.deliveryDate}
                      onChange={updateCustomer}
                    />
                  </label>


                  <label>
                    Required delivery time

                    <input
                      type="time"
                      name="deliveryTime"
                      value={customer.deliveryTime}
                      onChange={updateCustomer}
                    />

                    <small className="field-help">
                      Please select your preferred delivery time.
                    </small>
                  </label>



                  {/* Amount */}

                  <div className="form-total">

                    <span>
                      Amount to pay
                    </span>


                    <strong>
                      {formatCurrency(
                        charges.total
                      )}
                    </strong>

                  </div>



                  {/* Payment button */}

                  <button
                    className="primary-button full-width full-field"
                    type="submit"
                  >
                    Proceed to secure payment
                  </button>

                </form>

              </Accordion>

            </div>



            {/* =========================
                ORDER SUMMARY
            ========================== */}

            <aside className="order-summary-card">

              <p className="eyebrow">
                Order summary
              </p>


              <h2>
                {itemCount} total item{
                  itemCount === 1
                    ? ''
                    : 's'
                }
              </h2>



              <div>

                <span>
                  Sweet subtotal
                </span>


                <strong>
                  {formatCurrency(
                    charges.subtotal
                  )}
                </strong>

              </div>



              <div>

                <span>
                  GST (
                  {SHOP_CONFIG.gstRate * 100}
                  %)
                </span>


                <strong>
                  {formatCurrency(
                    charges.gst
                  )}
                </strong>

              </div>



              <div>

                <span>
                  Packaging (
                  {SHOP_CONFIG.packagingRate * 100}
                  %)
                </span>


                <strong>
                  {formatCurrency(
                    charges.packaging
                  )}
                </strong>

              </div>



              <div className="delivery-extra-row">

                <span>
                  Delivery charge
                </span>


                <strong>
                  EXTRA
                </strong>

              </div>



              <hr />



              <div className="summary-total">

                <span>
                  Amount to pay
                </span>


                <strong>
                  {formatCurrency(
                    charges.total
                  )}
                </strong>

              </div>



              <div className="delivery-note">

                <span>
                  🚚
                </span>


                <span>

                  Delivery charges are

                  <strong>
                    {' '}not included
                  </strong>{' '}

                  in the above amount.

                  The shop will calculate
                  delivery charges separately
                  based on your delivery location.

                </span>

              </div>

            </aside>

          </div>

        )}

      </main>



      {/* =========================
          RAZORPAY PAYMENT MODAL
      ========================== */}

      {paymentOpen && (

        <PaymentModal
          totalAmount={
            charges.total
          }

          items={cart}

          customer={{
            name:
              customer.name.trim(),

            mobile:
              customer.mobile.replace(
                /\D/g,
                ''
              ),

            address:
              customer.address.trim(),
          }}

          deliveryDate={
            customer.deliveryDate
          }

          deliveryTime={
            customer.deliveryTime
          }

          onClose={() =>
            setPaymentOpen(false)
          }

          onPaymentSuccess={
            handlePaymentSuccess
          }
        />

      )}



      {/* =========================
          SUCCESS POPUP
      ========================== */}

      {completedOrder && (

        <SuccessPopup
          order={completedOrder}

          onClose={() =>
            setCompletedOrder(null)
          }
        />

      )}

    </>

  );
}