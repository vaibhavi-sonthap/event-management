import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]); // Array to support bulk booking
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [bookingStatus, setBookingStatus] = useState('');
  
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventRes, seatsRes] = await Promise.all([
          api.get(`/events/${id}`),
          api.get(`/events/${id}/booked-seats`)
        ]);
        setEvent(eventRes.data);
        setBookedSeats(seatsRes.data);
      } catch (err) {
        setError('Failed to load event details or seat map.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleBookInitiate = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowModal(true);
  };

  const confirmBooking = async () => {
    setBookingStatus('booking');
    try {
      const payload = {
        userId: user.id,
        eventId: event.id,
        seatNumbers: selectedSeats // Sending the array of selected seats
      };
      
      const response = await api.post('/bookings/book', payload);
      setBookingStatus('success');
      setShowModal(false);
      
      // Navigate to the payment/ticket page, passing the generated booking data array
      navigate('/ticket', { state: { bookings: response.data } });
      
    } catch (err) {
      setBookingStatus('error');
      setError(err.response?.data?.message || 'Failed to book the events.');
      setShowModal(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--primary-color)' }}>Loading spectacular details...</div>;
  if (!event) return <div style={{ color: 'var(--danger)', textAlign: 'center', marginTop: '2rem' }}>{error || 'Event not found.'}</div>;

  const isSoldOut = event.availableSeats <= 0;

  // Generate seat map
  const renderSeatMap = () => {
    const seats = [];
    for (let i = 1; i <= event.totalCapacity; i++) {
      const isBooked = bookedSeats.includes(i);
      const isSelected = selectedSeats.includes(i);
      
      let bg = 'rgba(255,255,255,0.05)';
      let border = '1px solid rgba(255,255,255,0.1)';
      let color = 'var(--text-secondary)';
      let cursor = 'pointer';

      if (isBooked) {
        bg = 'rgba(239, 68, 68, 0.2)'; // Faint red
        border = '1px solid rgba(239, 68, 68, 0.4)';
        color = 'var(--danger)';
        cursor = 'not-allowed';
      } else if (isSelected) {
        bg = 'var(--primary-color)';
        border = '1px solid var(--primary-color)';
        color = 'white';
      }

      seats.push(
        <div 
          key={i} 
          onClick={() => {
            if (!isBooked) {
              if (selectedSeats.includes(i)) {
                  setSelectedSeats(prev => prev.filter(seat => seat !== i));
              } else {
                  setSelectedSeats(prev => [...prev, i]);
              }
            }
          }}
          style={{
            width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: bg, border: border, color: color, borderRadius: '8px', cursor: cursor,
            fontSize: '0.85rem', fontWeight: 'bold', transition: 'all 0.2s',
            boxShadow: isSelected ? '0 0 10px var(--primary-color)' : 'none'
          }}
          title={isBooked ? `Seat ${i} - Booked` : `Seat ${i} - Available`}
        >
          {i}
        </div>
      );
    }
    
    return (
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '8px', maxHeight: '300px', overflowY: 'auto', 
        padding: '1rem', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '12px', marginTop: '1rem',
        border: '1px solid rgba(255,255,255,0.05)'
      }}>
        {seats}
      </div>
    );
  };

  return (
    <div className="page-container">
      <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto', position: 'relative' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: '-webkit-linear-gradient(45deg, var(--primary-color), var(--secondary-color))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            {event.title}
          </h1>
          <span style={{ background: 'rgba(99, 102, 241, 0.2)', color: 'var(--primary-color)', padding: '0.4rem 0.8rem', borderRadius: '20px', fontWeight: '600' }}>
            {new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
        
        <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginTop: '1.5rem', lineHeight: '1.6' }}>
          {event.description}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '2rem', padding: '1rem', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <div>
            <span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.3rem' }}>Location</span>
            <strong style={{ fontSize: '1.1rem' }}>📍 {event.location}</strong>
          </div>
          <div>
            <span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.3rem' }}>Availability</span>
            <strong style={{ fontSize: '1.1rem', color: isSoldOut ? 'var(--danger)' : 'var(--accent)' }}>
              🎟️ {event.totalCapacity - bookedSeats.length} <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>/ {event.totalCapacity} seats available</span>
            </strong>
          </div>
        </div>

        <div style={{ marginTop: '2rem', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h3 style={{ color: 'var(--text-primary)', margin: 0 }}>Select Your Seats</h3>
            {selectedSeats.length > 0 && (
              <button 
                onClick={() => setSelectedSeats([])}
                style={{
                  background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid var(--danger)',
                  padding: '0.3rem 0.8rem', borderRadius: '15px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold'
                }}
              >
                Clear Selections ({selectedSeats.length}) ✕
              </button>
            )}
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Click on available squares to bulk-choose your seats.</p>
          {renderSeatMap()}
        </div>

        {error && <div style={{ color: 'var(--danger)', marginTop: '1.5rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: '8px' }}>{error}</div>}

        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
           <button 
             className="btn-primary" 
             style={{ maxWidth: '300px', fontSize: '1.2rem', opacity: (selectedSeats.length === 0 || isSoldOut) ? 0.5 : 1, cursor: (selectedSeats.length === 0 || isSoldOut) ? 'not-allowed' : 'pointer' }}
             onClick={handleBookInitiate}
             disabled={selectedSeats.length === 0 || isSoldOut || bookingStatus === 'booking'}
           >
             {bookingStatus === 'booking' ? 'Processing...' : isSoldOut ? 'Sold Out' : selectedSeats.length > 0 ? `Book ${selectedSeats.length} Seats` : 'Select Seats to Book'}
           </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(5px)'}}>
          <div className="glass-panel" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.8rem', background: 'none', color: 'white', WebkitTextFillColor: 'white' }}>Confirm Booking</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '2rem' }}>
              Are you sure you want to securely reserve <b>{selectedSeats.length} seats</b> (#{selectedSeats.join(', ')}) for <b>{event.title}</b>?
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button 
                onClick={() => setShowModal(false)}
                style={{ flex: 1, padding: '0.8rem', background: 'transparent', border: '1px solid var(--text-secondary)', color: 'var(--text-secondary)', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Cancel
              </button>
              <button 
                onClick={confirmBooking}
                className="btn-primary"
                style={{ flex: 1, background: 'var(--accent)', boxShadow: 'none' }}
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetails;
