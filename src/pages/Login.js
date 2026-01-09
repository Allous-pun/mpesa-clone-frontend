import React, { useState } from 'react';
import { mpesaAPI } from '../services/api';
import './Login.css';

const Login = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    name: '',
    pin: '',
    confirmPin: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await mpesaAPI.login(formData.phone, formData.pin);
      if (response.data.success) {
        setMessage({ type: 'success', text: 'Login successful!' });
        setTimeout(() => {
          onLogin(response.data.user);
        }, 1000);
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Login failed' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // Validation
    if (formData.pin !== formData.confirmPin) {
      setMessage({ type: 'error', text: 'PINs do not match' });
      return;
    }
    
    if (formData.pin.length < 4) {
      setMessage({ type: 'error', text: 'PIN must be at least 4 digits' });
      return;
    }

    setIsLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await mpesaAPI.register(
        formData.phone,
        formData.name,
        formData.pin
      );
      
      if (response.data.success) {
        setMessage({ 
          type: 'success', 
          text: 'Registration successful! You can now login.' 
        });
        // Clear form except phone
        setFormData({
          ...formData,
          name: '',
          pin: '',
          confirmPin: ''
        });
        setIsRegistering(false);
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Registration failed' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>MPESA CLI</h1>
          <p>Command Line Interface</p>
        </div>

        <div className="login-tabs">
          <button 
            className={`tab ${!isRegistering ? 'active' : ''}`}
            onClick={() => setIsRegistering(false)}
          >
            Login
          </button>
          <button 
            className={`tab ${isRegistering ? 'active' : ''}`}
            onClick={() => setIsRegistering(true)}
          >
            Register
          </button>
        </div>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        {isRegistering ? (
          <form className="login-form" onSubmit={handleRegister}>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="0712345678"
                required
                pattern="[0-9]{10}"
                maxLength="10"
              />
            </div>

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label>PIN (4 digits)</label>
              <input
                type="password"
                name="pin"
                value={formData.pin}
                onChange={handleChange}
                placeholder="1234"
                required
                maxLength="4"
                pattern="[0-9]{4}"
              />
            </div>

            <div className="form-group">
              <label>Confirm PIN</label>
              <input
                type="password"
                name="confirmPin"
                value={formData.confirmPin}
                onChange={handleChange}
                placeholder="1234"
                required
                maxLength="4"
                pattern="[0-9]{4}"
              />
            </div>

            <button 
              type="submit" 
              className="submit-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Registering...' : 'Register'}
            </button>
          </form>
        ) : (
          <form className="login-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="0712345678"
                required
              />
            </div>

            <div className="form-group">
              <label>PIN</label>
              <input
                type="password"
                name="pin"
                value={formData.pin}
                onChange={handleChange}
                placeholder="1234"
                required
              />
            </div>

            <button 
              type="submit" 
              className="submit-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>

            <div className="quick-login">
              <p>Demo Accounts:</p>
              <div className="demo-accounts">
                <button 
                  type="button"
                  onClick={() => {
                    setFormData({ phone: '0712345678', pin: '1234', name: '', confirmPin: '' });
                  }}
                >
                  John (0712345678/1234)
                </button>
                <button 
                  type="button"
                  onClick={() => {
                    setFormData({ phone: '0723456789', pin: '5678', name: '', confirmPin: '' });
                  }}
                >
                  Jane (0723456789/5678)
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="login-footer">
          <p>Backend API: https://mpesa-clone-backend.onrender.com</p>
          <p>Type "help" in terminal for available commands</p>
        </div>
      </div>
    </div>
  );
};

export default Login;