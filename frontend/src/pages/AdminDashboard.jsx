import { useState, useEffect } from 'react';
import api from '../api';

export default function AdminDashboard() {
  const [tab, setTab] = useState('products');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: '',
    stock: '',
  });

  const loadAllData = async () => {
    try {
      const [catRes, prodRes, ordRes] = await Promise.all([
        api.get('/categories'),
        api.get('/products'),
        api.get('/orders'),
      ]);
      setCategories(catRes.data);
      setProducts(prodRes.data);
      setOrders(ordRes.data);
    } catch (err) {
      console.error('Error loading admin data:', err);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/categories', { name: catName, description: catDesc });
      setCatName('');
      setCatDesc('');
      setMessage('Category created!');
      loadAllData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error creating category.');
    }
  };

  const handleDeleteCategory = async (id) => {
    setMessage('');
    try {
      await api.delete(`/categories/${id}`);
      setMessage('Category deleted.');
      loadAllData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Cannot delete category.');
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const payload = {
        ...prodForm,
        price: Number(prodForm.price),
        stock: Number(prodForm.stock),
      };
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setMessage('Product updated!');
      } else {
        await api.post('/products', payload);
        setMessage('Product created!');
      }
      setEditingId(null);
      setProdForm({ name: '', description: '', price: '', image: '', category: '', stock: '' });
      loadAllData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error saving product.');
    }
  };

  const startEditProduct = (p) => {
    setEditingId(p._id);
    setProdForm({
      name: p.name,
      description: p.description,
      price: p.price,
      image: p.image || '',
      category: p.category?._id || '',
      stock: p.stock,
    });
  };

  const handleDeleteProduct = async (id) => {
    setMessage('');
    try {
      await api.delete(`/products/${id}`);
      setMessage('Product deleted.');
      loadAllData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error deleting product.');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    setMessage('');
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setMessage('Order status updated!');
      loadAllData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error updating status.');
    }
  };
  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto' }}>
      <h2>Admin Dashboard</h2>
      {message && <p style={styles.notice}>{message}</p>}

      <div style={styles.tabs}>
        <button
          onClick={() => setTab('products')}
          style={tab === 'products' ? styles.activeTab : styles.tab}
        >
          Products ({products.length})
        </button>
        <button
          onClick={() => setTab('categories')}
          style={tab === 'categories' ? styles.activeTab : styles.tab}
        >
          Categories ({categories.length})
        </button>
        <button
          onClick={() => setTab('orders')}
          style={tab === 'orders' ? styles.activeTab : styles.tab}
        >
          Orders ({orders.length})
        </button>
      </div>

      {tab === 'products' && (
        <div>
          <form onSubmit={handleSaveProduct} style={styles.formBox}>
            <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>
            <input
              placeholder="Product Name"
              value={prodForm.name}
              onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
              required
              style={styles.input}
            />
            <input
              placeholder="Description"
              value={prodForm.description}
              onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
              required
              style={styles.input}
            />
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <input
                type="number"
                step="0.01"
                placeholder="Price ($)"
                value={prodForm.price}
                onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                required
                style={styles.input}
              />
              <input
                type="number"
                placeholder="Stock Quantity"
                value={prodForm.stock}
                onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                required
                style={styles.input}
              />
              <select
                value={prodForm.category}
                onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                required
                style={styles.input}
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <input
              placeholder="Image URL (optional)"
              value={prodForm.image}
              onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
              style={styles.input}
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" style={styles.primaryBtn}>
                {editingId ? 'Update Product' : 'Create Product'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setProdForm({
                      name: '',
                      description: '',
                      price: '',
                      image: '',
                      category: '',
                      stock: '',
                    });
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Price</th>
                <th style={styles.th}>Stock</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td style={styles.td}>{p.name}</td>
                  <td style={styles.td}>{p.category?.name}</td>
                  <td style={styles.td}>${p.price.toFixed(2)}</td>
                  <td style={styles.td}>{p.stock}</td>
                  <td style={styles.td}>
                    <button onClick={() => startEditProduct(p)} style={{ marginRight: '0.5rem' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDeleteProduct(p._id)} style={styles.delBtn}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'categories' && (
        <div>
          <form onSubmit={handleAddCategory} style={styles.formBox}>
            <h3>Add New Category</h3>
            <input
              placeholder="Category Name"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              required
              style={styles.input}
            />
            <input
              placeholder="Description (optional)"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              style={styles.input}
            />
            <button type="submit" style={styles.primaryBtn}>
              Add Category
            </button>
          </form>

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Description</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c._id}>
                  <td style={styles.td}>
                    <strong>{c.name}</strong>
                  </td>
                  <td style={styles.td}>{c.description}</td>
                  <td style={styles.td}>
                    <button onClick={() => handleDeleteCategory(c._id)} style={styles.delBtn}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div>
          {orders.length === 0 ? (
            <p>No customer orders yet.</p>
          ) : (
            orders.map((o) => (
              <div key={o._id} style={styles.orderCard}>
                <div style={styles.orderHeader}>
                  <div>
                    <strong>Order #{o._id}</strong> — Customer: {o.user?.name} ({o.user?.email})
                    <div style={{ fontSize: '0.9rem', color: '#475569', marginTop: '0.25rem' }}>
                      Address: {o.deliveryAddress}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>Status:</span>
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                      style={styles.input}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: '0.75rem' }}>
                  {o.items.map((item, i) => (
                    <div key={i} style={{ fontSize: '0.9rem', padding: '0.2rem 0' }}>
                      • {item.product?.name || 'Deleted Product'} × {item.quantity} ($
                      {item.price.toFixed(2)} each)
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Total: ${o.totalAmount.toFixed(2)}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  notice: {
    background: '#fef3c7',
    color: '#92400e',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  tabs: { display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' },
  tab: {
    padding: '0.6rem 1.2rem',
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  activeTab: {
    padding: '0.6rem 1.2rem',
    border: 'none',
    background: '#1e293b',
    color: '#fff',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  formBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    background: '#f8fafc',
    padding: '1.25rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    border: '1px solid #e2e8f0',
  },
  input: { padding: '0.6rem', borderRadius: '4px', border: '1px solid #cbd5e1', flex: 1 },
  primaryBtn: {
    padding: '0.65rem 1.2rem',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    alignSelf: 'flex-start',
  },
  delBtn: {
    background: '#ef4444',
    color: '#fff',
    border: 'none',
    padding: '0.3rem 0.6rem',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff' },
  th: { textAlign: 'left', padding: '0.75rem', borderBottom: '2px solid #e2e8f0' },
  td: { padding: '0.75rem', borderBottom: '1px solid #e2e8f0' },
  orderCard: {
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '1rem',
    background: '#fff',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
};
