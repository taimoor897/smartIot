import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css'; // reuse your dashboard styles

export default function BookingModule() {
  const [requests, setRequests] = useState([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const navigate = useNavigate();

  // Load saved requests from localStorage
  useEffect(() => {
    const savedRequests = JSON.parse(localStorage.getItem('tankerRequests')) || [];
    setRequests(savedRequests);
  }, []);

  // Save requests
  const saveRequests = (newRequests) => {
    localStorage.setItem('tankerRequests', JSON.stringify(newRequests));
    setRequests(newRequests);
  };

  const handleBookTanker = () => {
    if (!date || !time) return alert('Please select date and time');

    const newRequest = {
      id: Date.now(),
      date,
      time,
      status: 'Scheduled',
    };

    const updatedRequests = [newRequest, ...requests];
    saveRequests(updatedRequests);

    setDate('');
    setTime('');
  };

  const handleCancelRequest = (id) => {
    const updatedRequests = requests.map(req =>
      req.id === id ? { ...req, status: 'Canceled' } : req
    );
    saveRequests(updatedRequests);
  };

  const handleBack = () => {
    navigate('/dashboard');
  };

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1>
            SmartTanker&nbsp;<i className="fa-solid fa-truck moving-icon"></i>
          </h1>
        </div>
        <div className="header-right">
          <button className="logout-btn" onClick={handleBack}>
            ⬅ Back to Dashboard
          </button>
        </div>
      </header>

      <div className="dashboard-container">
        <h1 className="dashboard-title">🚚 Tanker Booking</h1>

        {/* Booking Form */}
        <div
          className="dashboard-card quick-action"
          style={{
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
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
          <button onClick={handleBookTanker} className="book-btn">
            Request Tanker
          </button>
        </div>

        {/* Booking History */}
        <ul className="booking-list">
          {requests.length === 0 ? (
            <p
              style={{
                textAlign: 'center',
                color: '#777',
                fontStyle: 'italic',
                width: '100%',
              }}
            >
              No tanker requests yet.
            </p>
          ) : (
            requests.map((req) => (
              <li key={req.id} className={`booking-item ${req.status.toLowerCase()}`}>
                <div className="booking-info">
                  <i className="fa-solid fa-calendar-day booking-icon"></i>
                  <div>
                    <p className="order-date">
                      {req.date} — {req.time}
                    </p>
                    <p className="order-id">Request #{req.id}</p>
                  </div>
                </div>
                <span className={`order-status ${req.status.toLowerCase()}`}>{req.status}</span>
                {req.status === 'Scheduled' && (
                  <button
                    onClick={() => handleCancelRequest(req.id)}
                    className="book-btn"
                    style={{ background: '#dc3545' }}
                  >
                    Cancel
                  </button>
                )}
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
