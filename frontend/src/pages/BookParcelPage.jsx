import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [hubsLoading, setHubsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Derived directly during render from controlled state (not stored in separate state)
  const parsedWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * parsedWeight : 0;
  const estimate = isValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0;

  useEffect(() => {
    let ignore = false;

    const loadHubs = async () => {
      setHubsLoading(true);
      try {
        const data = await apiRequest('/hubs');
        if (!ignore && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (data.hubs.length > 0) {
            setOriginHubId(data.hubs[0]._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load hubs');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    };

    loadHubs();
    return () => {
      ignore = true;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const data = await apiRequest(
        '/parcels',
        {
          method: 'POST',
          body: JSON.stringify({
            originHubId,
            destinationCity,
            weightKg: Number(weightKg),
            serviceType,
          }),
        },
        token
      );

      setBookedTrackingId(data.parcel?.trackingId || '');
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Could not book parcel');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '560px' }}>
      <div className="card">
        <h2 style={{ marginBottom: '16px' }}>Book a New Parcel</h2>

        {error && <div className="alert-error">{error}</div>}
        {bookedTrackingId && (
          <div className="alert-success">
            Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>{' '}
            — <Link to="/my-parcels">View in My Parcels</Link>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              {hubsLoading ? (
                <option value="">Loading hubs...</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city} - {hub.pincode})
                    {!hub.isOperational ? ' [Not Operational]' : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              required
              placeholder="e.g., Pune, Mumbai, Jaipur"
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg) (0.1 – 30)</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x speed priority)</option>
            </select>
          </div>

          <div className="estimate-box">Estimated charge: ₹{estimate}</div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || hubsLoading}
            style={{ width: '100%' }}
          >
            {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}
