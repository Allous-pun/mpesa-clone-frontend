import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Terminal from './components/Terminal';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [viewMode, setViewMode] = useState('login');
  const [isLoading, setIsLoading] = useState(true);
  const [pendingCommand, setPendingCommand] = useState('');

  useEffect(() => {
    // Load user from localStorage
    const savedUser = localStorage.getItem('mpesaUser');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setViewMode('terminal');
      } catch (error) {
        console.error('Failed to load user:', error);
      }
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setViewMode('terminal');
    localStorage.setItem('mpesaUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setViewMode('login');
    localStorage.removeItem('mpesaUser');
    localStorage.removeItem('mpesaCommandHistory');
    setPendingCommand('');
  };

  const handleDashboardCommand = (command) => {
    setPendingCommand(command);
    setViewMode('terminal');
  };

  const handleCommandExecuted = () => {
    setPendingCommand('');
  };

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading MPESA CLI...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {viewMode === 'login' && !user && (
        <Login onLogin={handleLogin} />
      )}

      {viewMode === 'dashboard' && user && (
        <Dashboard 
          user={user} 
          onLogout={handleLogout}
          onSwitchToTerminal={() => setViewMode('terminal')}
          onSendCommand={handleDashboardCommand}
        />
      )}

      {viewMode === 'terminal' && user && (
        <div className="terminal-wrapper">
          <div className="terminal-header">
            <div className="header-left">
              <h2>MPESA Terminal</h2>
              <div className="user-status">
                <span className="user-name">User: {user.name}</span>
                <span className="user-balance">Balance: KSh {user.balance}</span>
                {pendingCommand && (
                  <span className="pending-command">↳ Executing: {pendingCommand}</span>
                )}
              </div>
            </div>
            <div className="header-right">
              <button 
                className="view-toggle"
                onClick={() => setViewMode('dashboard')}
              >
                Dashboard
              </button>
              <button 
                className="logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
          <Terminal 
            user={user} 
            onLogout={handleLogout}
            pendingCommand={pendingCommand}
            onCommandExecuted={handleCommandExecuted}
          />
        </div>
      )}

      {viewMode === 'terminal' && !user && (
        <div className="terminal-wrapper">
          <div className="terminal-header">
            <div className="header-left">
              <h2>MPESA Terminal</h2>
              <div className="user-status">
                <span className="user-name">Not logged in</span>
                <button 
                  className="login-prompt"
                  onClick={() => setViewMode('login')}
                >
                  Click to Login
                </button>
              </div>
            </div>
          </div>
          <Terminal 
            user={null} 
            onLogout={handleLogout}
            pendingCommand={pendingCommand}
            onCommandExecuted={handleCommandExecuted}
          />
        </div>
      )}
    </div>
  );
}

export default App;