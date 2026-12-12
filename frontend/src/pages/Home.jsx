import { useState, useEffect } from 'react';
import api from '../api';
import { useCart } from '../context/CartContext';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (category) params.category = category;
        if (sort) params.sort = sort;

        const res = await api.get('/products', { params });
        setProducts(res.data);
      } catch (err) {
        console.error('Error loading products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [search, category, sort]);

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h2>Product Catalog</h2>

      {/* Search, Filter & Sort Controls */}
      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.input}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={styles.input}>
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>{cat.name}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} style={styles.input}>
          <option value="">Sort: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <div style={styles.grid}>
          {products.map((product) => (
            <div key={product._id} style={styles.card}>
              <img src={product.image} alt={product.name} style={styles.img} />
              <span style={styles.badge}>{product.category?.name || 'Uncategorized'}</span>
              <h3 style={{ margin: '0.5rem 0' }}>{product.name}</h3>
              <p style={styles.desc}>{product.description}</p>
              <div style={styles.footer}>
                <div>
                  <strong>${product.price.toFixed(2)}</strong>
                  <div style={{ fontSize: '0.85rem', color: product.stock > 0 ? '#16a34a' : '#dc2626' }}>
                    {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                  </div>
                </div>
                <button
                  disabled={product.stock === 0}
                  onClick={() => addToCart(product)}
                  style={{
                    ...styles.btn,
                    background: product.stock > 0 ? '#2563eb' : '#94a3b8',
                    cursor: product.stock > 0 ? 'pointer' : 'not-allowed',
                  }}
                >
                  {product.stock > 0 ? 'Add to Cart' : 'Sold Out'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  controls: { display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  input: { padding: '0.6rem', borderRadius: '4px', border: '1px solid #cbd5e1', minWidth: '200px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' },
  card: { border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', display: 'flex', flexDirection: 'column', background: '#fff' },
  img: { width: '100%', height: '180px', objectFit: 'cover', borderRadius: '4px', marginBottom: '0.75rem' },
  badge: { alignSelf: 'flex-start', background: '#e0e7ff', color: '#3730a3', fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px' },
  desc: { color: '#475569', fontSize: '0.9rem', flexGrow: 1 },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' },
  btn: { color: '#fff', border: 'none', padding: '0.5rem 0.9rem', borderRadius: '4px', fontWeight: '500' },
};
