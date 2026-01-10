import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

export default function BookingModule() {
  const [requests, setRequests] = useState([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const savedRequests = JSON.parse(localStorage.getItem('tankerRequests')) || [];
    setRequests(savedRequests);
  }, []);

  const saveRequests = (newRequests) => {
    localStorage.setItem('tankerRequests', JSON.stringify(newRequests));
    setRequests(newRequests);
  };

  const handleBookTanker = () => {
    if (!date || !time) {
      return alert('Please select both date and time');
    }

    const newRequest = {
      id: Date.now(),
      date,
      time,
      status: 'Scheduled',
    };

    saveRequests([newRequest, ...requests]);
    setDate('');
    setTime('');
  };

  const handleCancelRequest = (id) => {
    const updated = requests.map(req =>
      req.id === id ? { ...req, status: 'Canceled' } : req
    );
    saveRequests(updated);
  };

  return (
    <div className="dashboard-page fade-in">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1>
            SmartTanker&nbsp;<i className="fa-solid fa-truck moving-icon"></i>
          </h1>
        </div>
        <div className="header-right">
          <button className="logout-btn" onClick={() => navigate('/dashboard')}>
            ⬅ Back to Dashboard
          </button>
        </div>
      </header>

      <div className="dashboard-container">
        <h1 className="dashboard-title">🚚 Request Water Tanker</h1>

        {/* Intro Text */}
        <p className="page-description">
          Schedule a water tanker delivery at your convenience. Once requested,
          nearby service providers will be notified and your tanker will be
          dispatched accordingly.
        </p>

        {/* Booking Form */}
        <div className="dashboard-card booking-card">
          <h3>📅 Schedule Delivery</h3>
          <p className="muted-text">
            Choose your preferred delivery date and time. Same-day delivery
            depends on availability.
          </p>

          <div className="booking-form">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="book-input"
            />
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="book-input"
            />
            <button onClick={handleBookTanker} className="book-btn pulse">
              Request Tanker
            </button>
          </div>
        </div>

        {/* Info Section */}
        <div className="dashboard-card info-card">
          <h3>ℹ️ How it Works</h3>
          <ul className="info-list">
            <li>📡 Your request is sent to nearby tanker providers</li>
            <li>✅ Provider accepts and dispatches tanker</li>
            <li>🗺️ Track tanker live from your dashboard</li>
            <li>🚚 Delivery completed at your location</li>
          </ul>
        </div>

        {/* Booking History */}
        <div className="dashboard-card">
          <h3>📜 Booking History</h3>

          {requests.length === 0 ? (
            <p className="empty-text">
              You haven’t requested any tankers yet.
            </p>
          ) : (
            <ul className="booking-list">
              {requests.map(req => (
                <li
                  key={req.id}
                  className={`booking-item ${req.status.toLowerCase()} slide-up`}
                >
                  <div className="booking-info">
                    <i className="fa-solid fa-calendar-day booking-icon"></i>
                    <div>
                      <p className="order-date">
                        {req.date} — {req.time}
                      </p>
                      <p className="order-id">Request #{req.id}</p>
                    </div>
                  </div>

                  <span className={`order-status ${req.status.toLowerCase()}`}>
                    {req.status}
                  </span>

                  {req.status === 'Scheduled' && (
                    <button
                      onClick={() => handleCancelRequest(req.id)}
                      className="cancel-btn"
                    >
                      Cancel
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
