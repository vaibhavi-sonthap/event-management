import React, { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Ticket = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // We now expect an array of bookings from the new bulk API response
  const bookings = location.state?.bookings;

  useEffect(() => {
    if (!bookings || !Array.isArray(bookings) || bookings.length === 0) {
      navigate('/my-bookings');
    }
  }, [bookings, navigate]);

  if (!bookings || !Array.isArray(bookings) || bookings.length === 0) return null;

  // Since all bookings belong to the same event, we can safely read event info from the first one
  const primaryEvent = bookings[0].event;

  const downloadPDF = async (index) => {
    const ticketElement = document.getElementById(`ticket-${index}`);
    if (!ticketElement) return;

    // Workaround: html2canvas has bugs rendering images inside backdrop-filter
    const originalFilter = ticketElement.style.backdropFilter;
    const originalWebkit = ticketElement.style.webkitBackdropFilter;
    ticketElement.style.backdropFilter = 'none';
    ticketElement.style.webkitBackdropFilter = 'none';
    // Remove the border radius of the qr container dynamically to stop clipping bugs
    const qrContainer = ticketElement.querySelector('.qr-container');
    if (qrContainer) qrContainer.style.borderRadius = '0';

    try {
      const canvas = await html2canvas(ticketElement, { 
        scale: 2, 
        backgroundColor: '#0f172a',
        useCORS: true,
        allowTaint: true,
        logging: true
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Ticket-${primaryEvent.title.replace(/\s+/g, '-')}-Seat-${bookings[index].seatNumber}.pdf`);
    } catch (error) {
      console.error('Failed to generate PDF', error);
    } finally {
      // Restore styles
      ticketElement.style.backdropFilter = originalFilter;
      ticketElement.style.webkitBackdropFilter = originalWebkit;
      if (qrContainer) qrContainer.style.borderRadius = '12px';
    }
  };

  return (
    <div className="page-container">
      <div style={{ textAlign: 'center', margin: '3rem 0' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1rem', color: 'var(--accent)' }}>
          Booking Confirmed! 🎉
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          You have successfully reserved <b>{bookings.length}</b> seat(s) for <b>{primaryEvent.title}</b>.
        </p>
      </div>

      <div style={{ 
        display: 'flex', 
        gap: '2rem', 
        overflowX: 'auto', 
        padding: '1rem',
        paddingBottom: '2rem',
        justifyContent: bookings.length === 1 ? 'center' : 'flex-start'
      }}>
        {bookings.map((booking, index) => (
          <div key={booking.id} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div id={`ticket-${index}`} className="glass-panel" style={{ minWidth: '320px', maxWidth: '350px', flexShrink: 0, textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
              {/* Ticket Top Half */}
              <div style={{ paddingBottom: '1.5rem', borderBottom: '2px dashed rgba(255,255,255,0.2)' }}>
                <div style={{ position: 'absolute', top: '10px', right: '15px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                   Ticket {index + 1} of {bookings.length}
                </div>
                <div style={{ textTransform: 'uppercase', color: 'var(--primary-color)', fontSize: '0.7rem', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '0.5rem', marginTop: '1rem' }}>Confirmed Ticket</div>
                <h2 style={{ color: 'white', marginTop: '0.5rem', marginBottom: '0.5rem', fontSize: '1.5rem', background: 'none', WebkitTextFillColor: 'white' }}>
                  {booking.event.title}
                </h2>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'rgba(15, 23, 42, 0.5)', padding: '1rem', borderRadius: '12px', marginTop: '1rem' }}>
                  <div>
                    <small style={{ color: 'var(--text-secondary)', display: 'block' }}>Date</small>
                    <strong style={{ fontSize: '0.9rem' }}>{new Date(booking.event.date).toLocaleDateString()}</strong>
                  </div>
                  <div>
                    <small style={{ color: 'var(--text-secondary)', display: 'block' }}>Seat Number</small>
                    <strong style={{ color: 'var(--primary-color)', fontSize: '1.2rem' }}>#{booking.seatNumber}</strong>
                  </div>
                </div>
              </div>

              {/* Ticket Bottom Half - QR Code Component */}
              <div style={{ paddingTop: '2rem' }}>
                <div className="qr-container" style={{ 
                  background: `white url(data:image/png;base64,${booking.qrCodeBase64}) no-repeat center center`,
                  backgroundSize: '150px 150px',
                  width: '150px', 
                  height: '150px', 
                  border: '8px solid white', /* creates the padding effect */
                  display: 'inline-block', 
                  borderRadius: '12px', 
                  marginBottom: '1rem' 
                }}>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Booking ID: {booking.id} <br />
                  Issued to: {booking.user.username}
                </p>
              </div>
            </div>
            <button 
              onClick={() => downloadPDF(index)} 
              className="btn-primary" 
              style={{ padding: '0.6rem', fontSize: '1rem', background: 'transparent', border: '1px solid var(--primary-color)', color: 'var(--primary-color)' }}>
              ⬇ Download PDF
            </button>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <Link to="/" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none', maxWidth: '300px' }}>
          Explore More Events
        </Link>
      </div>
    </div>
  );
};

export default Ticket;
