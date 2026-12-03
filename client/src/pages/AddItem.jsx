import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CATEGORIES = ['Groceries', 'Dairy', 'Vegetables', 'Fruits', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'];
const UNITS = ['pcs', 'kg', 'g', 'litre', 'ml', 'pack', 'bottle', 'box'];

const getDefaultForm = () => ({
  name: '', quantity: '', unit: 'pcs', category: 'Groceries',
  purchaseDate: new Date().toISOString().split('T')[0],
  expiryDate: '', minStock: '1',
});

export default function AddItem() {
  const [form, setForm] = useState(getDefaultForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    setLoading(true);
    try {
      await axios.post('/api/items', {
        ...form,
        quantity: Number(form.quantity),
        minStock: form.minStock === '' ? 1 : Number(form.minStock),
        expiryDate: form.expiryDate || null,
      });
      setSuccess(`"${form.name}" added to inventory!`);
      setForm(getDefaultForm());
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-title">Add Item</div>
      <div className="page-sub">Add a new item to your household inventory</div>

      <div className="card" style={{ maxWidth: 600 }}>
        {success && (
          <div style={{ background: 'rgba(76,175,125,0.12)', border: '1px solid rgba(76,175,125,0.3)', color: 'var(--success)', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: '0.875rem' }}>
            ✓ {success}
            <button className="btn btn-sm btn-secondary" style={{ marginLeft: 12 }} onClick={() => navigate('/inventory')}>
              View Inventory
            </button>
          </div>
        )}
        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Item Name *</label>
            <input className="form-input" name="name" placeholder="e.g. Tata Salt" value={form.name} onChange={handle} required />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Quantity *</label>
              <input className="form-input" name="quantity" type="number" min="0" step="0.1" placeholder="e.g. 2" value={form.quantity} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Unit</label>
              <select className="form-input" name="unit" value={form.unit} onChange={handle}>
                {UNITS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-input" name="category" value={form.category} onChange={handle}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Min Stock (alert below)</label>
              <input className="form-input" name="minStock" type="number" min="0" value={form.minStock} onChange={handle} />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Purchase Date</label>
              <input className="form-input" name="purchaseDate" type="date" value={form.purchaseDate} onChange={handle} />
            </div>
            <div className="form-group">
              <label className="form-label">Expiry Date (optional)</label>
              <input className="form-input" name="expiryDate" type="date" value={form.expiryDate} onChange={handle} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Adding...' : '+ Add Item'}
            </button>
            <button className="btn btn-secondary" type="button" onClick={() => navigate('/inventory')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
