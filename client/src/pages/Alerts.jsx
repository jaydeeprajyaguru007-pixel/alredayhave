import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Alerts() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/items/expiring')
      .then((r) => setItems(r.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const daysLeft = (date) => Math.ceil((new Date(date) - new Date()) / 86400000);

  const expired = items.filter((i) => daysLeft(i.expiryDate) <= 0);
  const soon = items.filter((i) => daysLeft(i.expiryDate) > 0 && daysLeft(i.expiryDate) <= 3);
  const week = items.filter((i) => daysLeft(i.expiryDate) > 3);

  const Section = ({ title, list, colorClass }) =>
    list.length > 0 ? (
      <div style={{ marginBottom: 28 }}>
        <div className="section-title" style={{ marginBottom: 12 }}>{title}</div>
        {list.map((item) => {
          const d = daysLeft(item.expiryDate);
          return (
            <div key={item._id} className={`alert-item${colorClass === 'warn' ? ' warn' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {item.category} · {item.quantity} {item.unit}
                  </div>
                </div>
                <div className={`alert-days${colorClass === 'warn' ? ' warn' : ''}`}>
                  {d <= 0 ? '⚠️ Expired!' : `${d} day${d !== 1 ? 's' : ''} left`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    ) : null;

  if (loading) return <div className="loader">Loading alerts...</div>;

  return (
    <div className="page">
      <div className="page-title">🔔 Expiry Alerts</div>
      <div className="page-sub">Items expiring within the next 7 days</div>

      {items.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">✅</div>
          <h3>No expiry alerts</h3>
          <p>All your items are good for more than 7 days!</p>
        </div>
      ) : (
        <>
          <Section title="❌ Expired" list={expired} colorClass="danger" />
          <Section title="🔴 Expiring in 1–3 days" list={soon} colorClass="danger" />
          <Section title="🟡 Expiring in 4–7 days" list={week} colorClass="warn" />
        </>
      )}
    </div>
  );
}
