import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/parcels/my', {}, token);
        if (!ignore) {
          setParcels(Array.isArray(data.parcels) ? data.parcels : []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!ignore) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchMyParcels();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    setError('');
    try {
      const data = await apiRequest(
        `/parcels/${target._id}/cancel`,
        { method: 'PATCH' },
        token
      );

      setParcels((prev) =>
        prev.map((item) => (item._id === target._id ? data.parcel : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to cancel parcel.');
    }
  };

  // Derived at render time; full parcels list remains intact in state
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <div className="container">
      <div className="filter-bar">
        <h2>My Parcels ({filteredParcels.length})</h2>

        <div>
          <label htmlFor="statusFilter" style={{ marginRight: '8px', fontWeight: 600 }}>
            Filter by Status:
          </label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="card">Loading your parcels...</div>}

      {error && <div className="alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card">No parcels found for the selected status.</div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
