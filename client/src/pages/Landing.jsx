import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';

const features = [
  { icon: '📦', title: 'Live Inventory', desc: 'Always know what you have at home — updated in real time.' },
  { icon: '⏰', title: 'Expiry Alerts', desc: 'Get notified before items expire so nothing goes to waste.' },
  { icon: '🛒', title: "Don't Buy List", desc: 'See what you already have plenty of before going to the store.' },
  { icon: '👨‍👩‍👧', title: 'Family Sharing', desc: 'All household members see the same live inventory.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  return (
    <div className="landing">
      <div className="hero">
        <div className="hero-title">AlreadyHave</div>
        <p className="hero-sub">
          Know what you already have. Stop buying duplicates, reduce food waste,
          and shop smarter — all in one place.
        </p>
        <div className="hero-btns">
          <button className="btn btn-primary" onClick={() => navigate('/auth?mode=register')}>
            Get Started Free
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/auth')}>
            Log In
          </button>
        </div>
      </div>

      <div className="features">
        {features.map((f) => (
          <div className="feature-card" key={f.title}>
            <div className="feature-icon">{f.icon}</div>
            <div className="feature-title">{f.title}</div>
            <div className="feature-desc">{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
