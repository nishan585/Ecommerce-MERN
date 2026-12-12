import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const items = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      }));
      await api.post('/orders', { items, deliveryAddress });
      clearCart();
      navigate('/my-orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Your Cart is Empty</h2>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Shopping Cart</h2>
      {error && <p style={styles.error}>{error}</p>}

      {cart.map((item) => (
        <div key={item._id} style={styles.row}>
          <div>
            <strong>{item.name}</strong>
            <div style={{ color: '#64748b' }}>${item.price.toFixed(2)} each</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button onClick={() => updateQuantity(item._id, item.quantity - 1, item.stock)}>-</button>
            <span>{item.quantity}</span>
            <button onClick={() => updateQuantity(item._id, item.quantity + 1, item.stock)}>+</button>
            <button onClick={() => removeFromCart(item._id)} style={styles.removeBtn}>Remove</button>
          </div>
        </div>
      ))}

      <h3>Total: ${cartTotal.toFixed(2)}</h3>

      <form onSubmit={handleCheckout} style={styles.checkoutForm}>
        <label><strong>Delivery Address</strong></label>
        <textarea
          rows="3"
          placeholder="Enter full shipping address..."
          value={deliveryAddress}
          onChange={(e) => setDeliveryAddress(e.target.value)}
          required
          style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
        />
        <button type="submit" disabled={submitting} style={styles.orderBtn}>
          {user ? (submitting ? 'Placing Order...' : 'Place Order') : 'Login to Checkout'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid #e2e8f0' },
  removeBtn: { marginLeft: '0.5rem', background: '#ef4444', color: '#fff', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' },
  checkoutForm: { display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.5rem', background: '#f8fafc', padding: '1.5rem', borderRadius: '8px' },
  orderBtn: { padding: '0.8rem', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' },
  error: { color: '#dc2626', background: '#fee2e2', padding: '0.75rem', borderRadius: '4px' },
};
