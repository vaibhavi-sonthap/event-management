import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../utils/api';

const Dashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get('/events');
        setEvents(response.data);
      } catch (err) {
        setError('Failed to fetch analytics data.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--primary-color)' }}>Loading enterprise analytics...</div>;
  if (error) return <div style={{ color: 'var(--danger)', textAlign: 'center', marginTop: '2rem' }}>{error}</div>;

  // Data processing
  let totalRevenue = 0; // Simulated revenue (₹1500 per ticket)
  let totalBooked = 0;
  let totalCapacityAll = 0;

  const barData = events.map(e => {
    const booked = e.totalCapacity - e.availableSeats;
    totalBooked += booked;
    totalCapacityAll += e.totalCapacity;
    totalRevenue += (booked * 1500); // Assuming ₹1500 per ticket for demo

    return {
      name: e.title,
      'Seats Sold': booked,
      'Available': e.availableSeats,
      'Total Capacity': e.totalCapacity
    };
  });

  const pieData = [
    { name: 'Sold Seats', value: totalBooked },
    { name: 'Available Seats', value: totalCapacityAll - totalBooked }
  ];

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="page-container" style={{ maxWidth: '1400px' }}>
      <div style={{ textAlign: 'center', margin: '2rem 0' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', background: '-webkit-linear-gradient(45deg, var(--primary-color), var(--secondary-color))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Real-Time Analytics Command Center
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Monitor venue occupancy, ticket velocity, and projected event revenue.</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="glass-panel" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', textTransform: 'uppercase' }}>Total Gross Revenue</h3>
          <h2 style={{ color: 'var(--accent)', fontSize: '2.5rem', margin: '0.5rem 0' }}>₹{totalRevenue.toLocaleString('en-IN')}</h2>
          <small style={{ color: 'var(--text-secondary)' }}>Based on ₹1,500 avg ticket price</small>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', textTransform: 'uppercase' }}>Overall Occupancy Rate</h3>
          <h2 style={{ color: 'var(--primary-color)', fontSize: '2.5rem', margin: '0.5rem 0' }}>
             {Math.round((totalBooked / totalCapacityAll) * 100) || 0}%
          </h2>
          <small style={{ color: 'var(--text-secondary)' }}>across {events.length} active events</small>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center', padding: '1.5rem' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', textTransform: 'uppercase' }}>Total Tickets Sold</h3>
          <h2 style={{ color: 'white', fontSize: '2.5rem', margin: '0.5rem 0' }}>{totalBooked} / {totalCapacityAll}</h2>
          <small style={{ color: 'var(--text-secondary)' }}>Seats taken industry-wide</small>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        <div className="glass-panel">
          <h2 style={{ marginBottom: '1.5rem', color: 'white', fontSize: '1.3rem' }}>Ticket Sales per Event</h2>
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
          <h2 style={{ marginBottom: '1.5rem', color: 'white', fontSize: '1.3rem', textAlign: 'center' }}>Global Seat Distribution</h2>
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
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? 'var(--primary-color)' : 'rgba(255,255,255,0.1)'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
