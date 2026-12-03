import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CATEGORIES = ['All', 'Groceries', 'Dairy', 'Vegetables', 'Fruits', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'];
const SORTS = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'expiry', label: 'Expiry Date' },
  { value: 'name', label: 'Name A-Z' },
  { value: 'quantity', label: 'Low Qty' },
];

export default function Inventory() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noHousehold, setNoHousehold] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('createdAt');
  const [editItem, setEditItem] = useState(null);
  const [editQty, setEditQty] = useState('');

  const fetchItems = async () => {
    try {
      setError('');
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category !== 'All') params.set('category', category);
      params.set('sort', sort);
      const res = await axios.get(`/api/items?${params}`);
      setItems(res.data);
      setNoHousehold(false);
    } catch (err) {
      if (err.response?.status === 400) {
        setNoHousehold(true);
      } else {
        setError(err.response?.data?.message || 'Failed to load inventory');
      }
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, [search, category, sort]);

  const consume = async (id) => {
    try {
      setError('');
      await axios.patch(`/api/items/${id}/consume`, { amount: 1 });
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update item');
    }
  };

  const deleteItem = async (id) => {
    if (!confirm('Delete this item?')) return;
    try {
      setError('');
      await axios.delete(`/api/items/${id}`);
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item');
    }
  };

  const openEdit = (item) => { setEditItem(item); setEditQty(String(item.quantity)); };
  const saveEdit = async () => {
    const qty = Number(editQty);
    if (editQty === '' || Number.isNaN(qty) || qty < 0) {
      setError('Quantity must be 0 or greater');
      return;
    }
    try {
      setError('');
      await axios.put(`/api/items/${editItem._id}`, { quantity: qty });
      setEditItem(null);
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update quantity');
    }
  };

  const daysUntilExpiry = (date) => {
    if (!date) return null;
    return Math.ceil((new Date(date) - new Date()) / 86400000);
  };

  if (noHousehold) {
    return (
      <div className="page">
        <div className="page-title">Inventory</div>
        <div className="page-sub">Join or create a household to start tracking items.</div>
        <button className="btn btn-primary" onClick={() => navigate('/settings')}>
          Create or Join a Household →
        </button>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-title">Inventory</div>
      <div className="page-sub">All items in your household</div>

      {error && <div className="error-msg">{error}</div>}

      <div className="toolbar">
        <input
          className="form-input"
          placeholder="🔍 Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-input" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="form-input" value={sort} onChange={(e) => setSort(e.target.value)}>
          {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loader">Loading...</div>
      ) : items.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">📭</div>
          <h3>No items found</h3>
          <p>Try a different search or add new items</p>
        </div>
      ) : (
        <div className="item-list">
          {items.map((item) => {
            const days = daysUntilExpiry(item.expiryDate);
            const isExpiring = days !== null && days <= 7;
            const isLow = item.quantity <= item.minStock;
            return (
              <div key={item._id} className={`item-row${isExpiring ? ' expiring' : isLow ? ' low' : ''}`}>
                <div style={{ flex: 1 }}>
                  <div className="item-name">{item.name}</div>
                  <div className="item-meta">
                    {item.category}
                    {item.addedBy?.name && ` · Added by ${item.addedBy.name}`}
                    {item.expiryDate && ` · Exp: ${new Date(item.expiryDate).toLocaleDateString()}`}
                  </div>
                </div>

                {isExpiring && (
                  <span className="badge badge-red">
                    {days <= 0 ? 'Expired' : `${days}d left`}
                  </span>
                )}
                {isLow && !isExpiring && <span className="badge badge-yellow">Low</span>}

                <div className="item-qty">{item.quantity} {item.unit}</div>

                <div className="item-actions">
                  <button className="btn btn-sm btn-secondary" onClick={() => openEdit(item)} title="Update quantity">
                    ✏️
                  </button>
                  <button className="btn btn-sm btn-secondary" onClick={() => consume(item._id)} title="Use 1 unit">
                    −1
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={() => deleteItem(item._id)} title="Delete">
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit quantity modal */}
      {editItem && (
        <div className="modal-overlay" onClick={() => setEditItem(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Update Quantity — {editItem.name}</div>
            <div className="form-group">
              <label className="form-label">New Quantity ({editItem.unit})</label>
              <input
                className="form-input"
                type="number"
                min="0"
                value={editQty}
                onChange={(e) => setEditQty(e.target.value)}
              />
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setEditItem(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveEdit}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
