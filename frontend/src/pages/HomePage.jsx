import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import Header from '../components/Header';
import SweetCard from '../components/SweetCard';

import { useCart } from '../context/CartContext';

import { sweets } from '../data/sweets';

import {
  formatCurrency,
} from '../utils/orderUtils';

import {
  SHOP_CONFIG,
} from '../config/shopConfig';

import './HomePage.css';


export default function HomePage() {

  const [search, setSearch] =
    useState('');


  const {
    itemCount,
    totalAmount,
  } = useCart();


  /*
   * Search sweets
   */

  const filteredSweets = useMemo(() => {

    const query =
      search.trim().toLowerCase();


    if (!query) {
      return sweets;
    }


    return sweets.filter((sweet) =>

      `${sweet.name} ${sweet.category} ${sweet.description}`
        .toLowerCase()
        .includes(query)

    );

  }, [search]);


  return (

    <>

      <Header />


      <main className="page-container home-page">


        {/* =================================
            IMPORTANT ORDER INFORMATION
        ================================= */}

        <section
          className="order-info-strip"
          aria-label="Order information"
        >


          <div className="order-info-item">

            <span className="order-info-icon">
              ₹
            </span>


            <div>

              <small>
                Minimum order
              </small>


              <strong>
                {formatCurrency(
                  SHOP_CONFIG.minimumOrderAmount
                )}
              </strong>

            </div>

          </div>



          <div className="order-info-divider" />



          <div className="order-info-item">

            <span className="order-info-icon">
              📅
            </span>


            <div>

              <small>
                Delivery
              </small>


              <strong>
                1+ day advance
              </strong>

            </div>

          </div>



          <div className="order-info-divider" />



          <div className="order-info-item">

            <span className="order-info-icon">
              🚚
            </span>


            <div>

              <small>
                Delivery charges
              </small>


              <strong>
                Extra
              </strong>

            </div>

          </div>

        </section>



        {/* =================================
            DELIVERY NOTE
        ================================= */}

        <div className="order-note">

          <span>
            ℹ
          </span>


          <p>
            Same-day delivery is not available.
            Delivery charges will be calculated
            separately by the shop based on your
            delivery location.
          </p>

        </div>



        {/* =================================
            SEARCH
        ================================= */}

        <section
          className="search-panel"
          aria-label="Search sweets"
        >

          <div className="search-heading">

            <div>

              <p className="menu-label">
                ASWAD FOODS
              </p>


              <h1>
                Our Sweets
              </h1>

            </div>


            <span className="product-count">
              {filteredSweets.length}{' '}
              products
            </span>

          </div>


          <div className="search-box">

            <span className="search-icon">
              ⌕
            </span>


            <input
              id="sweet-search"
              type="search"
              placeholder="Search sweets by name or category"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
            />

          </div>

        </section>



        {/* =================================
            PRODUCT SECTION
        ================================= */}

        <section
          className="product-section"
          id="sweet-menu"
        >

          {filteredSweets.length > 0 ? (

            <div className="product-list">

              {filteredSweets.map(
                (product) => (

                  <SweetCard
                    key={product.id}
                    product={product}
                  />

                )
              )}

            </div>

          ) : (

            <div className="empty-state">

              <span>
                🍬
              </span>


              <h3>
                No sweets found
              </h3>


              <p>
                No sweets found for
                {' “'}
                {search}
                {'”.'}
              </p>

            </div>

          )}

        </section>

      </main>



      {/* =================================
          FLOATING CART
      ================================= */}

      {itemCount > 0 && (

        <div className="floating-cart-bar">

          <div>

            <small>
              {itemCount}{' '}

              item{
                itemCount === 1
                  ? ''
                  : 's'
              }{' '}
              in cart
            </small>


            <strong>
              {formatCurrency(
                totalAmount
              )}
            </strong>

          </div>


          <Link to="/checkout">
            View cart
          </Link>

        </div>

      )}

    </>

  );
}