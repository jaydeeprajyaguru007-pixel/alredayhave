import { useState, useEffect } from 'react';
import axios from 'axios';

export default function DontBuyList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/items/dont-buy')
      .then((r) => setItems(r.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader">Loading...</div>;

  return (
    <div className="page">
      <div className="page-title">🛒 Don't Buy List</div>
      <div className="page-sub">
        Items you already have in sufficient stock — no need to buy these on your next shopping trip.
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🛍️</div>
          <h3>Everything is running low</h3>
          <p>All items are below their minimum stock level. Time to go shopping!</p>
        </div>
      ) : (
        <>
          <div
            style={{
              background: 'rgba(76,175,125,0.1)',
              border: '1px solid rgba(76,175,125,0.3)',
              borderRadius: 10,
              padding: '12px 16px',
              marginBottom: 20,
              fontSize: '0.875rem',
              color: 'var(--success)',
            }}
          >
            ✅ {items.length} item{items.length !== 1 ? 's' : ''} — you don't need to buy these
          </div>

          {items.map((item) => (
            <div key={item._id} className="dont-buy-item">
              <span className="no-icon">🚫</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {item.category}
                  {item.expiryDate &&
                    ` · Exp: ${new Date(item.expiryDate).toLocaleDateString()}`}
                </div>
              </div>
              <div
                style={{
                  background: 'rgba(76,175,125,0.15)',
                  color: 'var(--success)',
                  padding: '4px 10px',
                  borderRadius: 6,
                  fontSize: '0.85rem',
                  fontWeight: 600,
                }}
              >
                {item.quantity} {item.unit}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
