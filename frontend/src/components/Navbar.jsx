import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">EventFlow ✨</Link>
      <div className="navbar-links">
        <Link to="/">Explore Events</Link>
        {user ? (
          <>
            {user.role === 'ADMIN' && <Link to="/dashboard">Admin Dashboard</Link>}
            {user.role !== 'ADMIN' && <Link to="/my-bookings">My Bookings</Link>}
            <span style={{ color: 'var(--accent)', fontWeight: '600' }}>Hi, {user.username}!</span>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-primary" style={{ padding: '0.4rem 1.2rem', display: 'inline-block', width: 'auto' }}>Sign In</Link>
            <Link to="/register">Create Account</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
