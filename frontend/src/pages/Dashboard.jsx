import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", 
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", 
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", 
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi"
];

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Tab control
  const [activeTab, setActiveTab] = useState('ANALYTICS'); // ANALYTICS, EVENTS, USERS

  // Data states
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Event modal / form states
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLoc, setEventLoc] = useState('Maharashtra');
  const [eventCapacity, setEventCapacity] = useState(100);

  // Safety Redirect: Non-admin users cannot access the dashboard
  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      navigate('/');
    }
  }, [user, navigate]);

  // Fetch initial analytics, events and users
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsRes, usersRes] = await Promise.all([
          api.get('/events'),
          api.get('/users')
        ]);
        setEvents(eventsRes.data);
        setUsers(usersRes.data);
      } catch {
        setError('Failed to fetch command center data.');
      } finally {
        setLoading(false);
      }
    };

    if (user && user.role === 'ADMIN') {
      fetchData();
    }
  }, [user]);

  const resetEventForm = () => {
    setEditingEvent(null);
    setEventTitle('');
    setEventDesc('');
    setEventDate('');
    setEventLoc('Maharashtra');
    setEventCapacity(100);
  };

  const handleOpenCreateModal = () => {
    resetEventForm();
    setShowEventModal(true);
  };

  const handleOpenEditModal = (event) => {
    setEditingEvent(event);
    setEventTitle(event.title);
    setEventDesc(event.description);
    setEventDate(event.date);
    setEventLoc(event.location || 'Maharashtra');
    setEventCapacity(event.totalCapacity);
    setShowEventModal(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    const payload = {
      title: eventTitle,
      description: eventDesc,
      date: eventDate,
      location: eventLoc,
      totalCapacity: parseInt(eventCapacity, 10)
    };

    try {
      if (editingEvent) {
        await api.put(`/events/${editingEvent.id}`, payload);
      } else {
        await api.post('/events', payload);
      }
      
      // Refresh events list
      const response = await api.get('/events');
      setEvents(response.data);
      setShowEventModal(false);
      resetEventForm();
    } catch (err) {
      console.error("Error saving event:", err);
      alert("Failed to save the event. Please check details.");
    }
  };

  const handleDeleteEvent = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this event? This will also remove all tickets booked for this event!")) {
      try {
        await api.delete(`/events/${id}`);
        // Refresh events list
        const response = await api.get('/events');
        setEvents(response.data);
      } catch (err) {
        console.error("Error deleting event:", err);
        alert("Failed to delete the event.");
      }
    }
  };

  if (!user || user.role !== 'ADMIN') return null;
  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--primary-color)' }}>Loading secure control center...</div>;
  if (error) return <div style={{ color: 'var(--danger)', textAlign: 'center', marginTop: '2rem' }}>{error}</div>;

  // Process data for charts
  let totalRevenue = 0;
  let totalBooked = 0;
  let totalCapacityAll = 0;

  const barData = events.map(e => {
    const booked = e.totalCapacity - e.availableSeats;
    totalBooked += booked;
    totalCapacityAll += e.totalCapacity;
    totalRevenue += (booked * 1500); // ₹1500 simulated price per ticket

    return {
      name: e.title,
      'Seats Sold': booked,
      'Available': e.availableSeats,
      'Total Capacity': e.totalCapacity
    };
  });

  const pieData = [
    { name: 'Sold Seats', value: totalBooked },
    { name: 'Available Seats', value: Math.max(0, totalCapacityAll - totalBooked) }
  ];

  return (
    <div className="page-container" style={{ maxWidth: '1400px' }}>
      
      {/* Title & Description */}
      <div style={{ textAlign: 'center', margin: '2rem 0' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: '-webkit-linear-gradient(45deg, var(--primary-color), var(--secondary-color))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
          Admin Management & Analytics Portal
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Monitor global occupancy, manage corporate events, and review platform users.</p>
      </div>

      {/* Tabs Row */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2.5rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.5rem' }}>
        <button 
          onClick={() => setActiveTab('ANALYTICS')}
          style={{
            background: 'none', border: 'none',
            color: activeTab === 'ANALYTICS' ? 'var(--primary-color)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'ANALYTICS' ? '3px solid var(--primary-color)' : '3px solid transparent',
            padding: '0.8rem 1.2rem', fontWeight: '800', cursor: 'pointer', fontSize: '1.05rem', transition: 'all 0.3s'
          }}
        >
          📊 Analytics Command Center
        </button>
        <button 
          onClick={() => setActiveTab('EVENTS')}
          style={{
            background: 'none', border: 'none',
            color: activeTab === 'EVENTS' ? 'var(--primary-color)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'EVENTS' ? '3px solid var(--primary-color)' : '3px solid transparent',
            padding: '0.8rem 1.2rem', fontWeight: '800', cursor: 'pointer', fontSize: '1.05rem', transition: 'all 0.3s'
          }}
        >
          📅 Event Manager
        </button>
        <button 
          onClick={() => setActiveTab('USERS')}
          style={{
            background: 'none', border: 'none',
            color: activeTab === 'USERS' ? 'var(--primary-color)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'USERS' ? '3px solid var(--primary-color)' : '3px solid transparent',
            padding: '0.8rem 1.2rem', fontWeight: '800', cursor: 'pointer', fontSize: '1.05rem', transition: 'all 0.3s'
          }}
        >
          👥 User Manager
        </button>
      </div>

      {/* Tab Content: Analytics */}
      {activeTab === 'ANALYTICS' && (
        <div>
          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            <div className="glass-panel" style={{ textAlign: 'center', padding: '1.5rem' }}>
              <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', margin: 0 }}>Total Gross Revenue</h3>
              <h2 style={{ color: 'var(--accent)', fontSize: '2.3rem', margin: '0.5rem 0 0.2rem 0' }}>₹{totalRevenue.toLocaleString('en-IN')}</h2>
              <small style={{ color: 'var(--text-secondary)' }}>Based on ₹1,500 avg ticket price</small>
            </div>
            <div className="glass-panel" style={{ textAlign: 'center', padding: '1.5rem' }}>
              <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', margin: 0 }}>Overall Occupancy Rate</h3>
              <h2 style={{ color: 'var(--primary-color)', fontSize: '2.3rem', margin: '0.5rem 0 0.2rem 0' }}>
                {Math.round((totalBooked / totalCapacityAll) * 100) || 0}%
              </h2>
              <small style={{ color: 'var(--text-secondary)' }}>across {events.length} active events</small>
            </div>
            <div className="glass-panel" style={{ textAlign: 'center', padding: '1.5rem' }}>
              <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', margin: 0 }}>Total Tickets Sold</h3>
              <h2 style={{ color: 'white', fontSize: '2.3rem', margin: '0.5rem 0 0.2rem 0' }}>{totalBooked} / {totalCapacityAll}</h2>
              <small style={{ color: 'var(--text-secondary)' }}>Seats taken database-wide</small>
            </div>
          </div>

          {/* Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            <div className="glass-panel">
              <h2 style={{ marginBottom: '1.5rem', color: 'white', fontSize: '1.2rem' }}>Ticket Sales per Event</h2>
              <div style={{ height: '350px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)'}} />
                    <YAxis stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)'}} />
                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                    <Legend />
                    <Bar dataKey="Seats Sold" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Available" fill="var(--text-secondary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel">
              <h2 style={{ marginBottom: '1.5rem', color: 'white', fontSize: '1.2rem', textAlign: 'center' }}>Global Seat Distribution</h2>
              <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      <Cell fill="var(--primary-color)" />
                      <Cell fill="rgba(255,255,255,0.1)" />
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Event Manager */}
      {activeTab === 'EVENTS' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h2 style={{ margin: 0, color: 'white', fontSize: '1.5rem' }}>Active Corporate Events</h2>
            <button onClick={handleOpenCreateModal} className="btn-primary" style={{ width: 'auto', padding: '0.6rem 1.5rem' }}>
              ➕ Create New Event
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', color: 'white' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem' }}>Title</th>
                  <th style={{ padding: '1rem' }}>Indian State (Location)</th>
                  <th style={{ padding: '1rem' }}>Date</th>
                  <th style={{ padding: '1rem' }}>Occupancy</th>
                  <th style={{ padding: '1rem', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map(e => (
                  <tr key={e.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.3s' }}>
                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{e.title}</td>
                    <td style={{ padding: '1rem' }}>📍 {e.location || 'N/A'}</td>
                    <td style={{ padding: '1rem' }}>{new Date(e.date).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>
                      {e.totalCapacity - e.availableSeats} / {e.totalCapacity}
                      <small style={{ color: 'var(--text-secondary)', marginLeft: '8px' }}>
                        ({Math.round(((e.totalCapacity - e.availableSeats) / e.totalCapacity) * 100)}%)
                      </small>
                    </td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                      <button 
                        onClick={() => handleOpenEditModal(e)}
                        style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--primary-color)', color: 'var(--primary-color)', padding: '0.4rem 0.8rem', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteEvent(e.id)}
                        style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '0.4rem 0.8rem', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content: User Manager */}
      {activeTab === 'USERS' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ color: 'white', marginBottom: '1.5rem', fontSize: '1.5rem' }}>Registered Users & Roles</h2>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', color: 'white' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '1rem' }}>User ID</th>
                  <th style={{ padding: '1rem' }}>Username</th>
                  <th style={{ padding: '1rem' }}>Email Address</th>
                  <th style={{ padding: '1rem' }}>Role Authority</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>#{u.id}</td>
                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{u.username}</td>
                    <td style={{ padding: '1rem' }}>{u.email}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        background: u.role === 'ADMIN' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                        color: u.role === 'ADMIN' ? 'var(--accent)' : 'var(--success)',
                        padding: '0.3rem 0.8rem', borderRadius: '15px', fontWeight: 'bold', fontSize: '0.8rem'
                      }}>
                        {u.role || 'USER'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Event Creator/Editor Modal */}
      {showEventModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(8px)' }}>
          <div className="glass-panel" style={{ maxWidth: '500px', width: '90%' }}>
            <h2 style={{ color: 'white', marginBottom: '1.5rem', fontSize: '1.8rem', background: 'none' }}>
              {editingEvent ? 'Edit Spectacular Event' : 'Create Spectacular Event'}
            </h2>
            
            <form onSubmit={handleSaveEvent}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ color: 'var(--text-secondary)' }}>Event Title</label>
                <input 
                  type="text" 
                  value={eventTitle} 
                  onChange={(e) => setEventTitle(e.target.value)} 
                  required 
                  placeholder="e.g. India Tech Summit 2026"
                  style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '0.8rem', borderRadius: '8px' }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ color: 'var(--text-secondary)' }}>Event Description</label>
                <textarea 
                  value={eventDesc} 
                  onChange={(e) => setEventDesc(e.target.value)} 
                  required 
                  placeholder="Summarize event highlights..."
                  rows="3"
                  style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '0.8rem', borderRadius: '8px', fontFamily: 'inherit', resize: 'vertical' }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ color: 'var(--text-secondary)' }}>Date</label>
                <input 
                  type="date" 
                  value={eventDate} 
                  onChange={(e) => setEventDate(e.target.value)} 
                  required 
                  style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '0.8rem', borderRadius: '8px' }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ color: 'var(--text-secondary)' }}>Indian State (Location)</label>
                <select 
                  value={eventLoc} 
                  onChange={(e) => setEventLoc(e.target.value)} 
                  required 
                  style={{ width: '100%', background: 'rgb(15, 23, 42)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '0.8rem', borderRadius: '8px', outline: 'none' }}
                >
                  {INDIAN_STATES.map(state => (
                    <option key={state} value={state} style={{ background: 'rgb(15, 23, 42)' }}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ color: 'var(--text-secondary)' }}>Venue Seating Capacity</label>
                <input 
                  type="number" 
                  value={eventCapacity} 
                  onChange={(e) => setEventCapacity(e.target.value)} 
                  required 
                  min="1"
                  placeholder="e.g. 200"
                  style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '0.8rem', borderRadius: '8px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowEventModal(false)}
                  style={{ flex: 1, padding: '0.8rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'var(--text-secondary)', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ flex: 1, boxShadow: 'none' }}
                >
                  {editingEvent ? 'Save Changes' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
