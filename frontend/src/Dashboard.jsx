import React, { useEffect, useState } from 'react';
import TankLevelCard from './TankLevelCard';
import { useNavigate } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto';
import './Dashboard.css';

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(true);
  const [usageData, setUsageData] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [userEmail, setUserEmail] = useState('');

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    sessionStorage.clear();
    navigate('/login');
  };

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    setUserEmail(currentUser?.email || '');

    const fetchDashboard = async () => {
      try {
        // Fetch latest tank distance from ESP32 route
        const res = await fetch('http://10.221.83.1:5000/api/iot/latest-distance');

        if (!res.ok) throw new Error('Failed to fetch tank distance');

        const data = await res.json();
        if (!data || data.distance === undefined) return;

        const distance = data.distance;

        // Convert distance to tank level %
        const MAX_TANK_HEIGHT = 100; // replace with actual tank height in cm
        const levelPercent = Math.max(0, Math.min(100, ((MAX_TANK_HEIGHT - distance) / MAX_TANK_HEIGHT) * 100));

        const latest = { level: levelPercent, distance };
        setDashboard(latest);

        // ✅ Stop loading once valid data is received
        setLoading(false);

        // Update usage chart
        setUsageData(prev =>
          [...prev.slice(-9), { time: new Date().toLocaleTimeString(), level: latest.level }]
        );

        // Randomized sensor connection status (or implement actual status later)
        setConnected(Math.random() > 0.1);

        // Low water level notification
        if (latest.level < 20) {
          setNotifications(prev => [
            { id: Date.now(), msg: '⚠️ Low Water Level Detected!' },
            ...prev.slice(0, 4),
          ]);
        }
      } catch (err) {
        console.error('❌ Dashboard fetch error:', err);
        setError('Failed to load dashboard. Please try again.');
        setLoading(false); // ✅ Stop loading even if there is an error
      }
    };

    fetchDashboard();
    const interval = setInterval(fetchDashboard, 2000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <p className="dashboard-message">Loading dashboard...</p>;
  if (error) return <p className="dashboard-message error">{error}</p>;

  const chartData = {
    labels: usageData.map(u => u.time),
    datasets: [
      {
        label: 'Water Level (%)',
        data: usageData.map(u => u.level),
        borderColor: '#007bff',
        backgroundColor: 'rgba(0,123,255,0.2)',
        fill: true,
        tension: 0.3,
      },
    ],
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>
            SmartTanker&nbsp;<i className="fa-solid fa-truck moving-icon"></i>
          </h1>
          {userEmail && <p className="user-email">{userEmail}</p>}
        </div>

        <div className="header-right">
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        </div>
      </header>

      <div className="dashboard-container">
        <h1 className="dashboard-title">Customer Dashboard</h1>

        {dashboard && (
          <>
            {/* === Cards Row === */}
            <div className="dashboard-cards">
              <TankLevelCard level={dashboard.level} />

              <div className="dashboard-card">
                <h3>Sensor Status</h3>
                <p className={connected ? 'status-online' : 'status-offline'}>
                  {connected ? 'Connected ✅' : 'Disconnected ❌'}
                </p>
              </div>

              <div className="dashboard-card">
                <h3>Active Orders</h3>
                <p>0</p>
              </div>
            </div>

            {/* === Water Level Trend Chart === */}
            <div className="dashboard-card chart-card">
              <h3>Water Usage Trend</h3>
              <Line data={chartData} height={90} />
            </div>

            {/* === Notifications Section === */}
            <div className="dashboard-card notifications-card">
              <h3>Recent Notifications</h3>
              {notifications.length === 0 ? (
                <p>No alerts</p>
              ) : (
                <ul>
                  {notifications.map(n => (
                    <li key={n.id}>{n.msg}</li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        {/* === Booking History === */}
        <div className="dashboard-history">
          <h2>Booking History</h2>
          <ul className="booking-list">
            <li className="booking-item">
              <div className="booking-info">
                <i className="fa-solid fa-calendar-day booking-icon"></i>
                <div>
                  <p className="order-date">Oct 30, 2025 - 3:42 PM</p>
                  <p className="order-id">Order #TKR-1024</p>
                </div>
              </div>
              <span className="order-status completed">Completed</span>
            </li>

            <li className="booking-item">
              <div className="booking-info">
                <i className="fa-solid fa-calendar-day booking-icon"></i>
                <div>
                  <p className="order-date">Oct 25, 2025 - 11:20 AM</p>
                  <p className="order-id">Order #TKR-1019</p>
                </div>
              </div>
              <span className="order-status pending">Pending</span>
            </li>

            <li className="booking-item">
              <div className="booking-info">
                <i className="fa-solid fa-calendar-day booking-icon"></i>
                <div>
                  <p className="order-date">Oct 15, 2025  2:18 PM</p>
                  <p className="order-id">Order #TKR-1005</p>
                </div>
              </div>
              <span className="order-status canceled">Canceled</span>
            </li>
          </ul>
        </div>

        {/* === Quick Action Buttons === */}
        <div className="dashboard-card quick-action">
          <button
            className="book-btn"
            onClick={() => navigate('/booking')}
          >
            Request Tanker
          </button>
        </div>
        <div className="dashboard-card quick-action" style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <button
            className="book-btn"
            onClick={() => navigate('/gpstracking')}
            style={{ background: '#28a745' }}
          >
            Track Tanker
          </button>
        </div>
      </div>
    </div>
  );
}
