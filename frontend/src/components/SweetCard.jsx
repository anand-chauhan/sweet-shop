import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/orderUtils';
import QuantityControl from './QuantityControl';
import './SweetCard.css';

export default function SweetCard({ product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="sweet-card">
      <img src={product.image} alt={product.name} />
      <div className="sweet-card-body">
        <div className="sweet-card-heading">
          <div>
            <p>{product.category}</p>
            <h3>{product.name}</h3>
          </div>
          <span>{product.weight}</span>
        </div>

        <p className="sweet-description">{product.description}</p>

        <div className="sweet-card-footer">
          <strong>{formatCurrency(product.price)}</strong>
          <QuantityControl
            quantity={quantity}
            onIncrement={() => setQuantity((value) => value + 1)}
            onDecrement={() => setQuantity((value) => Math.max(1, value - 1))}
          />
        </div>

        <button className="primary-button full-width" type="button" onClick={handleAdd}>
          {added ? 'Added to cart ✓' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}
