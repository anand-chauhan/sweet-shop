import './Accordion.css';

export default function Accordion({ title, subtitle, open, onToggle, children, disabled = false }) {
  return (
    <section className={`accordion ${open ? 'is-open' : ''} ${disabled ? 'is-disabled' : ''}`}>
      <button
        type="button"
        className="accordion-trigger"
        onClick={onToggle}
        disabled={disabled}
        aria-expanded={open}
      >
        <span>
          <strong>{title}</strong>
          {subtitle && <small>{subtitle}</small>}
        </span>
        <b>{open ? '−' : '+'}</b>
      </button>
      {open && <div className="accordion-content">{children}</div>}
    </section>
  );
}
