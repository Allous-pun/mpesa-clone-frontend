import React, { useState, useEffect } from 'react';
import { mpesaAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = ({ user, onLogout, onSwitchToTerminal, onSendCommand }) => {
  const [balance, setBalance] = useState(user?.balance || 0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [currentAction, setCurrentAction] = useState({ type: '', data: {} });

  useEffect(() => {
    if (user?.phone) {
      fetchRecentTransactions();
    }
  }, [user]);

  const fetchRecentTransactions = async () => {
    if (!user?.phone) {
      setError('No user logged in');
      return;
    }

    try {
      const response = await mpesaAPI.getHistory(user.phone);
      if (response.data.success) {
        setRecentTransactions(response.data.transactions.slice(0, 5));
      }
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      setError('Failed to load transactions');
    }
  };

  const refreshBalance = async () => {
    if (!user?.phone) {
      setError('No user logged in');
      return;
    }

    setIsLoading(true);
    try {
      const response = await mpesaAPI.getUser(user.phone);
      if (response.data.success) {
        setBalance(response.data.user.balance);
      }
    } catch (error) {
      console.error('Failed to refresh balance:', error);
      setError('Failed to refresh balance');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    } catch (error) {
      return 'Invalid date';
    }
  };

  const handleQuickAction = (action, data = {}) => {
    switch (action) {
      case 'send_money':
        setCurrentAction({ type: 'send', data });
        setShowPinDialog(true);
        break;
      case 'airtime':
        setCurrentAction({ type: 'airtime', data });
        setShowPinDialog(true);
        break;
      case 'balance':
        // For balance, we need PIN
        setCurrentAction({ type: 'balance', data });
        setShowPinDialog(true);
        break;
      case 'history':
        // History doesn't need PIN
        if (onSendCommand) {
          onSendCommand('history');
        }
        break;
      case 'agents':
        if (onSendCommand) {
          onSendCommand('agents');
        }
        break;
      case 'businesses':
        if (onSendCommand) {
          onSendCommand('businesses');
        }
        break;
      case 'lipa_goods':
        setCurrentAction({ type: 'lipa_goods', data });
        setShowPinDialog(true);
        break;
      case 'lipa_paybill':
        setCurrentAction({ type: 'lipa_paybill', data });
        setShowPinDialog(true);
        break;
      case 'withdraw':
        setCurrentAction({ type: 'withdraw', data });
        setShowPinDialog(true);
        break;
      case 'deposit':
        setCurrentAction({ type: 'deposit', data });
        setShowPinDialog(true);
        break;
      default:
        if (onSendCommand) {
          onSendCommand(action);
        }
    }
  };

  const handlePinSubmit = (pin) => {
    setShowPinDialog(false);
    
    if (!onSendCommand) return;

    let command = '';
    switch (currentAction.type) {
      case 'balance':
        command = `balance ${pin}`;
        break;
      case 'send':
        const { receiverPhone = '', amount = '' } = currentAction.data;
        if (receiverPhone && amount) {
          command = `send ${receiverPhone} ${amount} ${pin}`;
        } else {
          // If no data, send generic send command
          command = 'send';
        }
        break;
      case 'airtime':
        const { airtimePhone = '', airtimeAmount = '' } = currentAction.data;
        if (airtimePhone && airtimeAmount) {
          command = `airtime ${airtimePhone} ${airtimeAmount} ${pin}`;
        } else {
          command = 'airtime';
        }
        break;
      case 'lipa_goods':
        const { tillNumber = '', goodsAmount = '', businessName = '' } = currentAction.data;
        if (tillNumber && goodsAmount) {
          command = `lipa goods ${tillNumber} ${goodsAmount} ${pin} ${businessName ? `"${businessName}"` : ''}`;
        } else {
          command = 'lipa goods';
        }
        break;
      case 'lipa_paybill':
        const { businessNumber = '', accountNumber = '', billAmount = '', billBusiness = '' } = currentAction.data;
        if (businessNumber && accountNumber && billAmount) {
          command = `lipa paybill ${businessNumber} ${accountNumber} ${billAmount} ${pin} ${billBusiness ? `"${billBusiness}"` : ''}`;
        } else {
          command = 'lipa paybill';
        }
        break;
      case 'withdraw':
        const { agentPhone = '', withdrawAmount = '' } = currentAction.data;
        if (agentPhone && withdrawAmount) {
          command = `withdraw ${agentPhone} ${withdrawAmount} ${pin}`;
        } else {
          command = 'withdraw';
        }
        break;
      case 'deposit':
        const { depositAgentPhone = '', depositAmount = '' } = currentAction.data;
        if (depositAgentPhone && depositAmount) {
          command = `deposit ${depositAgentPhone} ${depositAmount} ${pin}`;
        } else {
          command = 'deposit';
        }
        break;
      default:
        return;
    }

    onSendCommand(command.trim());
    setCurrentAction({ type: '', data: {} });
  };

  const PinDialog = () => {
    const [pin, setPin] = useState('');
    const [error, setPinError] = useState('');

    const handleSubmit = (e) => {
      e.preventDefault();
      if (pin.length < 4) {
        setPinError('PIN must be 4 digits');
        return;
      }
      handlePinSubmit(pin);
      setPin('');
    };

    if (!showPinDialog) return null;

    return (
      <div className="pin-dialog-overlay">
        <div className="pin-dialog">
          <h3>Enter PIN</h3>
          <p>Enter your 4-digit PIN to continue:</p>
          <form onSubmit={handleSubmit}>
            <input
              type="password"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setPinError('');
              }}
              placeholder="1234"
              maxLength="4"
              autoFocus
              className="pin-input"
            />
            {error && <p className="pin-error">{error}</p>}
            <div className="pin-dialog-buttons">
              <button type="button" onClick={() => setShowPinDialog(false)}>
                Cancel
              </button>
              <button type="submit" className="primary">
                Submit
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  if (!user) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>MPESA Dashboard</h1>
          <button className="logout-btn" onClick={onLogout}>
            Back to Login
          </button>
        </div>
        <div className="dashboard-content">
          <div className="dashboard-card error-card">
            <h3>⚠️ No User Logged In</h3>
            <p>Please login to access the dashboard.</p>
            <button 
              className="action-btn primary"
              onClick={() => onSwitchToTerminal && onSwitchToTerminal()}
            >
              Go to Terminal
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <PinDialog />
      
      <div className="dashboard-header">
        <div className="user-info">
          <h1>MPESA Dashboard</h1>
          <div className="user-details">
            <span className="user-name">{user.name || 'Unknown User'}</span>
            <span className="user-phone">{user.phone || 'No phone'}</span>
            {user.isAgent && <span className="user-badge agent">Agent</span>}
            {user.isBusiness && <span className="user-badge business">Business</span>}
          </div>
        </div>
        <div className="header-actions">
          <button 
            className="terminal-btn"
            onClick={() => onSwitchToTerminal && onSwitchToTerminal()}
          >
            Terminal
          </button>
          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Balance Card */}
        <div className="dashboard-card balance-card">
          <div className="card-header">
            <h3>Account Balance</h3>
            <button 
              className="refresh-btn"
              onClick={refreshBalance}
              disabled={isLoading}
              title="Refresh Balance"
            >
              {isLoading ? '...' : '↻'}
            </button>
          </div>
          <div className="balance-amount">
            KSh {balance.toLocaleString()}
          </div>
          <div className="balance-actions">
            <button 
              className="action-btn primary"
              onClick={() => handleQuickAction('send_money')}
            >
              Send Money
            </button>
            <button 
              className="action-btn secondary"
              onClick={() => handleQuickAction('withdraw')}
            >
              Withdraw
            </button>
            <button 
              className="action-btn secondary"
              onClick={() => handleQuickAction('deposit')}
            >
              Deposit
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dashboard-card quick-actions">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <button 
              className="action-item"
              onClick={() => handleQuickAction('send_money')}
            >
              <span className="icon">💸</span>
              <span>Send Money</span>
            </button>
            <button 
              className="action-item"
              onClick={() => handleQuickAction('airtime')}
            >
              <span className="icon">📱</span>
              <span>Buy Airtime</span>
            </button>
            <button 
              className="action-item"
              onClick={() => handleQuickAction('lipa_goods')}
            >
              <span className="icon">🏪</span>
              <span>Lipa na M-Pesa</span>
            </button>
            <button 
              className="action-item"
              onClick={() => handleQuickAction('withdraw')}
            >
              <span className="icon">🏧</span>
              <span>Agent Services</span>
            </button>
            <button 
              className="action-item"
              onClick={() => handleQuickAction('history')}
            >
              <span className="icon">📄</span>
              <span>Transaction History</span>
            </button>
            <button 
              className="action-item"
              onClick={() => handleQuickAction('balance')}
            >
              <span className="icon">💰</span>
              <span>Check Balance</span>
            </button>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="dashboard-card transactions">
          <div className="card-header">
            <h3>Recent Transactions</h3>
            <button 
              className="view-all-btn"
              onClick={() => handleQuickAction('history')}
            >
              View All in Terminal
            </button>
          </div>
          {error ? (
            <p className="error-message">{error}</p>
          ) : recentTransactions.length === 0 ? (
            <p className="no-transactions">No transactions yet</p>
          ) : (
            <div className="transactions-list">
              {recentTransactions.map((transaction, index) => (
                <div key={index} className="transaction-item">
                  <div className="transaction-info">
                    <div className="transaction-type">{transaction.type || 'Unknown'}</div>
                    <div className="transaction-desc">{transaction.description || 'No description'}</div>
                    <div className="transaction-date">
                      {formatDate(transaction.timestamp)}
                    </div>
                  </div>
                  <div className="transaction-amount">
                    KSh {transaction.amount?.toLocaleString() || '0'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* System Info */}
        <div className="dashboard-card system-info">
          <h3>System Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">API Status:</span>
              <span className="info-value online">Online</span>
            </div>
            <div className="info-item">
              <span className="info-label">Backend URL:</span>
              <span className="info-value">mpesa-clone-backend.onrender.com</span>
            </div>
            <div className="info-item">
              <span className="info-label">Last Updated:</span>
              <span className="info-value">{new Date().toLocaleString()}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Total Transactions:</span>
              <span className="info-value">{recentTransactions.length}</span>
            </div>
          </div>
          <div className="quick-commands">
            <h4>Quick Commands:</h4>
            <div className="command-buttons">
              <button onClick={() => handleQuickAction('agents')}>List Agents</button>
              <button onClick={() => handleQuickAction('businesses')}>List Businesses</button>
              <button onClick={() => onSendCommand && onSendCommand('clear')}>Clear Terminal</button>
              <button onClick={() => onSendCommand && onSendCommand('help')}>Show Help</button>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-footer">
        <button 
          className="terminal-toggle"
          onClick={() => onSwitchToTerminal && onSwitchToTerminal()}
        >
          Switch to Terminal Mode
        </button>
        <p className="footer-note">
          Click any action to send command to terminal
        </p>
      </div>
    </div>
  );
};

export default Dashboard;