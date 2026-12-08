import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to={token ? '/my-parcels' : '/'} className="navbar-brand">
        SwiftParcel
      </Link>

      <div className="navbar-links">
        {!token ? (
          <Link to="/" className="nav-link">
            Login
          </Link>
        ) : (
          <>
            {role === 'customer' && (
              <>
                <Link to="/book" className="nav-link">
                  Book Parcel
                </Link>
                <Link to="/my-parcels" className="nav-link">
                  My Parcels
                </Link>
              </>
            )}
            {role === 'agent' && (
              <>
                <Link to="/agent" className="nav-link">
                  Agent Panel
                </Link>
                <Link to="/my-parcels" className="nav-link">
                  My Parcels
                </Link>
              </>
            )}
            <span className="user-pill">
              {customer?.name} ({role})
            </span>
            <button type="button" className="btn btn-danger" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
