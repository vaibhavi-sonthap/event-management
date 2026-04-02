import React from 'react';
import { Link } from 'react-router-dom';

const EventCard = ({ event }) => {
  return (
    <div style={cardStyle}>
      <div style={cardHeaderStyle}>
        <h3 style={titleStyle}>{event.title}</h3>
        <span style={dateBadgeStyle}>{new Date(event.date).toLocaleDateString()}</span>
      </div>
      <p style={descStyle}>{event.description}</p>
      
      <div style={detailsStyle}>
        <span><b style={{ color: 'var(--text-primary)' }}>📍 Location:</b> {event.location}</span>
        <span><b style={{ color: 'var(--text-primary)' }}>🎟️ Seats:</b> {event.availableSeats} / {event.totalCapacity}</span>
      </div>
      
      <div style={actionRowStyle}>
        <Link to={`/event/${event.id}`} style={btnViewStyle}>View Details</Link>
      </div>
    </div>
  );
};

const cardStyle = {
  background: 'rgba(30, 41, 59, 0.5)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  borderRadius: 'var(--border-radius)',
  border: 'var(--glass-border)',
  padding: '1.5rem',
  transition: 'transform 0.3s ease, boxShadow 0.3s ease',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  height: '100%',
};

const cardHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '1rem',
};

const titleStyle = {
  fontWeight: '800',
  fontSize: '1.4rem',
  color: 'var(--text-primary)',
  margin: 0,
};

const dateBadgeStyle = {
  background: 'rgba(99, 102, 241, 0.2)',
  color: 'var(--primary-color)',
  padding: '0.3rem 0.6rem',
  borderRadius: '20px',
  fontSize: '0.85rem',
  fontWeight: '600',
};

const descStyle = {
  color: 'var(--text-secondary)',
  lineHeight: '1.5',
  marginBottom: '1.5rem',
  flexGrow: 1,
};

const detailsStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  fontSize: '0.9rem',
  color: 'var(--text-secondary)',
  marginBottom: '1.5rem',
};

const actionRowStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
};

const btnViewStyle = {
  background: 'transparent',
  border: '2px solid var(--primary-color)',
  color: 'white',
  padding: '0.5rem 1.5rem',
  borderRadius: '8px',
  fontWeight: '600',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s',
};

export default EventCard;
