import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('USER'); // USER or ADMIN
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Attempting login for:', username, 'as', selectedRole);
      const response = await api.post('/users/login', { username, password });
      const loggedUser = response.data;

      // Verify that the logged-in user matches the requested role
      if (selectedRole === 'ADMIN' && loggedUser.role !== 'ADMIN') {
        throw new Error('Access denied: You do not have administrator privileges.');
      }
      if (selectedRole === 'USER' && loggedUser.role === 'ADMIN') {
        throw new Error('Access denied: Administrators must sign in through the Admin Console.');
      }

      console.log('Login successful:', loggedUser);
      login(loggedUser);
      if (loggedUser.role === 'ADMIN') {
        navigate('/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Login error:', err);
      const message = err.response?.data?.message || err.message || 'Invalid username or password.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel">
        <h2 style={{ marginBottom: '1rem' }}>Welcome Back</h2>
        
        {/* Role Selector Segmented Toggle */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <button 
            type="button"
            onClick={() => setSelectedRole('USER')}
            style={{ flex: 1, padding: '0.6rem', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', background: selectedRole === 'USER' ? 'var(--primary-color)' : 'transparent', color: selectedRole === 'USER' ? 'white' : 'var(--text-secondary)', transition: 'all 0.3s' }}
          >
            User Portal
          </button>
          <button 
            type="button"
            onClick={() => setSelectedRole('ADMIN')}
            style={{ flex: 1, padding: '0.6rem', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', background: selectedRole === 'ADMIN' ? 'var(--primary-color)' : 'transparent', color: selectedRole === 'ADMIN' ? 'white' : 'var(--text-secondary)', transition: 'all 0.3s' }}
          >
            Admin Console
          </button>
        </div>

        {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem', padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '6px' }}>{error}</div>}
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Username</label>
            <input 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
              placeholder={selectedRole === 'ADMIN' ? "Enter admin username" : "Enter your username"}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              placeholder="Enter your password"
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Authenticating...' : selectedRole === 'ADMIN' ? 'Login as Admin' : 'Sign In'}
          </button>
        </form>
        {selectedRole === 'USER' && (
          <p style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Don't have an account? <Link to="/register" style={{ fontWeight: '600' }}>Register here</Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;
