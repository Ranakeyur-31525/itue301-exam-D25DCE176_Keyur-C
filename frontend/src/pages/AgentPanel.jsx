import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function AgentPanel() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    const loadHubs = async () => {
      setLoading(true);
      try {
        const data = await apiRequest('/hubs');
        if (!ignore && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
        }
      } catch (err) {
        if (!ignore) setError(err.message || 'Unable to load hubs');
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    loadHubs();
    return () => {
      ignore = true;
    };
  }, []);

  const handleToggleHub = async (hubId) => {
    setError('');
    try {
      const data = await apiRequest(`/hubs/${hubId}`, { method: 'PATCH' }, token);
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
    } catch (err) {
      setError(err.message || 'Failed to update hub');
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ marginBottom: '20px' }}>
        <h2 style={{ marginBottom: '10px' }}>Agent Operations Panel</h2>
        <p style={{ color: '#475569', marginBottom: '14px' }}>
          Authorized Delivery Agent workspace (lazy-loaded route chunk).
        </p>

        <div
          style={{
            background: '#f8fafc',
            border: '1px dashed #94a3b8',
            borderRadius: '8px',
            padding: '14px',
          }}
        >
          <h3 style={{ marginBottom: '6px' }}>Parcel Status Updates (Placeholder)</h3>
          <p style={{ fontSize: '0.92rem', color: '#334155' }}>
            Forward status flow enforced on server:{' '}
            <strong>booked → in-transit → out-for-delivery → delivered</strong>
          </p>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '12px' }}>Hub Operational Status (Cache Invalidated on Toggle)</h3>
        {error && <div className="alert-error">{error}</div>}
        {loading ? (
          <p>Loading hubs...</p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {hubs.map((hub) => (
              <div
                key={hub._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              >
                <div>
                  <strong>{hub.name}</strong> ({hub.city} - {hub.pincode})
                  <span
                    className="badge"
                    style={{
                      marginLeft: '10px',
                      backgroundColor: hub.isOperational ? '#16a34a' : '#dc2626',
                    }}
                  >
                    {hub.isOperational ? 'Operational' : 'Offline'}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleToggleHub(hub._id)}
                >
                  Toggle Status
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
