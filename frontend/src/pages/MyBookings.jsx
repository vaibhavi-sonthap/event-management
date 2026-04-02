import React, { useState, useEffect, useContext } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const MyBookings = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      const fetchBookings = async () => {
        try {
          const response = await api.get(`/bookings/user/${user.id}`);
          setBookings(response.data);
        } catch (err) {
          setError('Failed to fetch your bookings. Please try again later.');
        } finally {
          setLoading(false);
        }
      };
      fetchBookings();
    }
  }, [user]);

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (loading) return <div className="page-container" style={{ textAlign: 'center', color: 'white' }}>Loading your tickets...</div>;

  return (
    <div className="page-container">
      <div style={{ textAlign: 'center', margin: '3rem 0' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1rem', color: 'white' }}>
          Your Tickets
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {bookings.length > 0 
            ? `You have ${bookings.length} confirmed bookings. Scan the QR codes for entry.`
            : "You haven't booked any events yet."}
        </p>
      </div>

      {error && <div style={{ color: 'var(--danger)', textAlign: 'center', marginBottom: '2rem' }}>{error}</div>}

      {bookings.length === 0 ? (
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem' }}>No bookings found! 🚀</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Browse our upcoming events and start your next adventure.
          </p>
          <Link to="/" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
            Explore Events
          </Link>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
          gap: '2rem',
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          {bookings.map((booking) => (
            <div key={booking.id} className="glass-panel" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
              <div style={{ paddingBottom: '1.5rem', borderBottom: '2px dashed rgba(255,255,255,0.2)' }}>
                <div style={{ textTransform: 'uppercase', color: 'var(--primary-color)', fontSize: '0.7rem', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '0.5rem' }}>Confirmed Ticket</div>
                <h2 style={{ color: 'white', marginTop: '0.5rem', marginBottom: '0.5rem', fontSize: '1.5rem', background: 'none' }}>
                  {booking.event.title}
                </h2>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(15, 23, 42, 0.5)', padding: '1rem', borderRadius: '12px', marginTop: '1rem' }}>
                  <div>
                    <small style={{ color: 'var(--text-secondary)', display: 'block' }}>Date</small>
                    <strong style={{ fontSize: '0.9rem' }}>{new Date(booking.event.date).toLocaleDateString()}</strong>
                  </div>
                  <div>
                    <small style={{ color: 'var(--text-secondary)', display: 'block' }}>Seat</small>
                    <strong style={{ color: 'var(--primary-color)', fontSize: '1.2rem' }}>#{booking.seatNumber}</strong>
                  </div>
                </div>
              </div>

              <div style={{ paddingTop: '2rem' }}>
                <div style={{ background: 'white', padding: '0.8rem', display: 'inline-block', borderRadius: '12px', marginBottom: '1rem' }}>
                  <img 
                    src={`data:image/png;base64,${booking.qrCodeBase64}`} 
                    alt="Scan Ticket" 
                    style={{ width: '130px', height: '130px', display: 'block' }} 
                  />
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Booking ID: {booking.id} <br />
                  Location: {booking.event.location}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;

