import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/orderUtils';
import QuantityControl from './QuantityControl';
import './CartItem.css';

export default function CartItem({ item }) {
  const { increment, decrement, removeFromCart } = useCart();

  return (
    <article className="cart-item">
      <img src={item.image} alt={item.name} />
      <div className="cart-item-info">
        <div className="cart-item-top">
          <div>
            <h3>{item.name}</h3>
            <p>{item.weight}</p>
          </div>
          <button type="button" onClick={() => removeFromCart(item.id)} aria-label={`Remove ${item.name}`}>
            Remove
          </button>
        </div>

        <div className="cart-item-bottom">
          <QuantityControl
            compact
            quantity={item.quantity}
            onIncrement={() => increment(item.id)}
            onDecrement={() => decrement(item.id)}
          />
          <strong>{formatCurrency(item.price * item.quantity)}</strong>
        </div>
      </div>
    </article>
  );
}
