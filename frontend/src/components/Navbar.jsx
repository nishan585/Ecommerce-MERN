import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>MERN Shop</Link>
      <div style={styles.links}>
        <Link to="/" style={styles.link}>Products</Link>
        <Link to="/cart" style={styles.link}>Cart ({cartCount})</Link>

        {user ? (
          <>
            <Link to="/my-orders" style={styles.link}>My Orders</Link>
            {user.role === 'admin' && (
              <Link to="/admin" style={styles.adminLink}>Admin Dashboard</Link>
            )}
            <span style={styles.user}>Hi, {user.name}</span>
            <button onClick={handleLogout} style={styles.btn}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.link}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', background: '#1e293b', color: '#fff' },
  brand: { color: '#fff', fontSize: '1.3rem', fontWeight: 'bold', textDecoration: 'none' },
  links: { display: 'flex', gap: '1.2rem', alignItems: 'center' },
  link: { color: '#e2e8f0', textDecoration: 'none' },
  adminLink: { color: '#fbbf24', fontWeight: 'bold', textDecoration: 'none' },
  user: { color: '#94a3b8', fontSize: '0.9rem' },
  btn: { background: '#ef4444', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer' },
};
