import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="navbar">
      <span className="brand">📋 Job Tracker</span>
      {user && (
        <div className="nav-right">
          <span className="muted">Hi, {user.name}</span>
          <button className="btn btn-light" onClick={logout}>Logout</button>
        </div>
      )}
    </header>
  );
}
