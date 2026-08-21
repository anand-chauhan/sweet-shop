import { Link, useLocation } from 'react-router-dom';

import { useCart } from '../context/CartContext';

import logo from '../assets/aswad-logo.png';

import './Header.css';


export default function Header() {

  const {
    itemCount,
  } = useCart();


  const location =
    useLocation();


  return (

    <header className="site-header">


      {/* =========================
          BRAND
      ========================== */}

      <Link
        className="brand"
        to="/"
        aria-label="Aswad Foods home"
      >

        <img
          className="brand-logo"
          src={logo}
          alt="Aswad Foods"
        />

      </Link>



      {/* =========================
          NAVIGATION
      ========================== */}

      <nav
        className="header-actions"
        aria-label="Primary navigation"
      >

        {location.pathname !== '/' && (

          <Link
            className="header-link"
            to="/"
          >
            Home
          </Link>

        )}


        <Link
          className="cart-link"
          to="/checkout"
          aria-label={`Cart with ${itemCount} items`}
        >

          <span className="cart-icon">
            🛒
          </span>


          <span className="cart-text">
            Cart
          </span>


          {itemCount > 0 && (

            <b>
              {itemCount}
            </b>

          )}

        </Link>

      </nav>

    </header>

  );
}