import './QuantityControl.css';

export default function QuantityControl({ quantity, onIncrement, onDecrement, compact = false }) {
  return (
    <div className={`quantity-control ${compact ? 'is-compact' : ''}`}>
      <button type="button" onClick={onDecrement} aria-label="Decrease quantity">
        −
      </button>
      <span aria-live="polite">{quantity}</span>
      <button type="button" onClick={onIncrement} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}
