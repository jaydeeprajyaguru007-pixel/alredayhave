import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const [household, setHousehold] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('household');

  // Forms
  const [createName, setCreateName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    fetchHousehold();
  }, [user]);

  const fetchHousehold = async () => {
    try {
      const res = await axios.get('/api/household/me');
      setHousehold(res.data);
    } catch {
      setHousehold(null);
    } finally {
      setLoading(false);
    }
  };

  const createHousehold = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await axios.post('/api/household/create', { name: createName });
      await refreshUser();
      setMsg('Household created!');
      fetchHousehold();
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed');
    }
  };

  const joinHousehold = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await axios.post('/api/household/join', { inviteCode: joinCode });
      await refreshUser();
      setMsg('Joined household!');
      fetchHousehold();
    } catch (e) {
      setErr(e.response?.data?.message || 'Invalid invite code');
    }
  };

  const leaveHousehold = async () => {
    if (!confirm('Are you sure you want to leave this household?')) return;
    try {
      await axios.post('/api/household/leave');
      await refreshUser();
      setHousehold(null);
      setMsg('Left household.');
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed');
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(household.inviteCode);
    setMsg('Invite code copied!');
  };

  if (loading) return <div className="loader">Loading...</div>;

  return (
    <div className="page">
      <div className="page-title">Settings</div>
      <div className="page-sub">Manage your household and account</div>

      {msg && (
        <div style={{ background: 'rgba(76,175,125,0.12)', border: '1px solid rgba(76,175,125,0.3)', color: 'var(--success)', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: '0.875rem' }}>
          ✓ {msg}
        </div>
      )}
      {err && <div className="error-msg">{err}</div>}

      <div className="tabs">
        <button className={`tab${tab === 'household' ? ' active' : ''}`} onClick={() => setTab('household')}>
          🏠 Household
        </button>
        <button className={`tab${tab === 'account' ? ' active' : ''}`} onClick={() => setTab('account')}>
          👤 Account
        </button>
      </div>

      {tab === 'household' && (
        <>
          {household ? (
            <div>
              <div className="card" style={{ marginBottom: 20 }}>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 4 }}>
                  🏠 {household.name}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                  {household.members.length} member{household.members.length !== 1 ? 's' : ''}
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                  Invite Code — share this with family members
                </div>
                <div className="invite-code-box">{household.inviteCode}</div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-secondary btn-sm" onClick={copyCode}>Copy Code</button>
                  <button className="btn btn-danger btn-sm" onClick={leaveHousehold}>Leave Household</button>
                </div>
              </div>

              <div className="section-title" style={{ marginBottom: 12 }}>Members</div>
              <div className="members-list">
                {household.members.map((m) => (
                  <div key={m._id} className="member-row">
                    <div className="member-avatar">{m.name[0].toUpperCase()}</div>
                    <div className="member-info">
                      <div className="member-name">
                        {m.name}
                        {m._id === household.createdBy && (
                          <span className="badge badge-orange" style={{ marginLeft: 8 }}>Admin</span>
                        )}
                      </div>
                      <div className="member-email">{m.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
              <div className="card">
                <div style={{ fontWeight: 700, marginBottom: 4 }}>Create a Household</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                  Start a new household and invite family
                </div>
                <form onSubmit={createHousehold}>
                  <div className="form-group">
                    <label className="form-label">Household Name</label>
                    <input className="form-input" placeholder="e.g. The Mehta Family" value={createName} onChange={(e) => setCreateName(e.target.value)} required />
                  </div>
                  <button className="btn btn-primary btn-full" type="submit">Create</button>
                </form>
              </div>

              <div className="card">
                <div style={{ fontWeight: 700, marginBottom: 4 }}>Join a Household</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                  Enter an invite code from a family member
                </div>
                <form onSubmit={joinHousehold}>
                  <div className="form-group">
                    <label className="form-label">Invite Code</label>
                    <input className="form-input" placeholder="e.g. A3F9" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} required />
                  </div>
                  <button className="btn btn-secondary btn-full" type="submit">Join</button>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'account' && (
        <div className="card" style={{ maxWidth: 400 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
            <div className="member-avatar" style={{ width: 48, height: 48, fontSize: '1.2rem' }}>
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>{user?.name}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{user?.email}</div>
            </div>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Household: {household?.name || 'Not joined'}
          </div>
        </div>
      )}
    </div>
  );
}
