import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [expiring, setExpiring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noHousehold, setNoHousehold] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [itemsRes, expiringRes] = await Promise.all([
        axios.get('/api/items'),
        axios.get('/api/items/expiring'),
      ]);
      setItems(itemsRes.data);
      setExpiring(expiringRes.data);
    } catch (err) {
      if (err.response?.status === 400) setNoHousehold(true);
    } finally {
      setLoading(false);
    }
  };

  const lowStock = items.filter((i) => i.quantity <= i.minStock);
  const dontBuy = items.filter((i) => i.quantity > i.minStock);

  if (loading) return <div className="loader">Loading dashboard...</div>;

  if (noHousehold) {
    return (
      <div className="page">
        <div className="page-title">Welcome, {user?.name}! 👋</div>
        <div className="page-sub">You're not in a household yet.</div>
        <div style={{ marginTop: 24 }}>
          <button className="btn btn-primary" onClick={() => navigate('/settings')}>
            Create or Join a Household →
          </button>
        </div>
      </div>
    );
  }

  const recentItems = [...items].slice(0, 5);

  return (
    <div className="page">
      <div className="page-title">Dashboard</div>
      <div className="page-sub">Welcome back, {user?.name}!</div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Items</div>
          <div className="stat-value orange">{items.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Expiring Soon</div>
          <div className="stat-value red">{expiring.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Low Stock</div>
          <div className="stat-value yellow">{lowStock.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Don't Buy</div>
          <div className="stat-value green">{dontBuy.length}</div>
        </div>
      </div>

      {/* Expiry Alerts */}
      {expiring.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div className="section-header">
            <div className="section-title">🔴 Expiring Soon</div>
            <button className="btn btn-sm btn-secondary" onClick={() => navigate('/alerts')}>
              View All
            </button>
          </div>
          {expiring.slice(0, 3).map((item) => {
            const days = Math.ceil((new Date(item.expiryDate) - new Date()) / 86400000);
            return (
              <div key={item._id} className={`alert-item${days > 3 ? ' warn' : ''}`}>
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <div className={`alert-days${days > 3 ? ' warn' : ''}`}>
                  {days <= 0 ? 'Expired!' : `Expires in ${days} day${days !== 1 ? 's' : ''}`}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Items */}
      <div className="section-header">
        <div className="section-title">📦 Recent Inventory</div>
        <button className="btn btn-sm btn-secondary" onClick={() => navigate('/inventory')}>
          View All
        </button>
      </div>

      {recentItems.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">📭</div>
          <h3>No items yet</h3>
          <p>Start by adding items to your household inventory</p>
          <button
            className="btn btn-primary"
            style={{ marginTop: 16 }}
            onClick={() => navigate('/add-item')}
          >
            + Add First Item
          </button>
        </div>
      ) : (
        <div className="item-list">
          {recentItems.map((item) => (
            <div key={item._id} className="item-row">
              <div>
                <div className="item-name">{item.name}</div>
                <div className="item-meta">{item.category}</div>
              </div>
              <span className="badge badge-orange">{item.category}</span>
              <div className="item-qty">
                {item.quantity} {item.unit}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 24, display: 'flex', gap: 10 }}>
        <button className="btn btn-primary" onClick={() => navigate('/add-item')}>
          + Add Item
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/inventory')}>
          View Inventory
        </button>
      </div>
    </div>
  );
}
