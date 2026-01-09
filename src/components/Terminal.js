import React, { useState, useEffect, useRef } from 'react';
import OutputDisplay from './OutputDisplay';
import CommandInput from './CommandInput';
import CommandHistory from './CommandHistory';
import { mpesaAPI } from '../services/api';
import './terminal.css';

const Terminal = ({ user, onLogout, pendingCommand, onCommandExecuted }) => {
  const [output, setOutput] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [commandHistory, setCommandHistory] = useState([]);
  const [userData, setUserData] = useState(user);
  const commandInputRef = useRef(null);
  const hasWelcomedRef = useRef(false); // Track if welcome was shown

  useEffect(() => {
    // Use a ref to track initialization - this survives re-renders from Strict Mode
    if (hasWelcomedRef.current || output.length > 0) return;
    
    hasWelcomedRef.current = true;
    
    addOutput('MPESA COMMAND LINE INTERFACE v1.0', 'system');
    addOutput(`Welcome ${user.name}! Type "help" for available commands`, 'system');
    addOutput('-----------------------------------', 'system');
    
    // Load command history
    const savedHistory = localStorage.getItem('mpesaCommandHistory');
    if (savedHistory) {
      setCommandHistory(JSON.parse(savedHistory));
    }
  }, [user.name, output.length]); // Added output.length to dependencies

  // Handle pending commands from Dashboard
  useEffect(() => {
    if (pendingCommand && pendingCommand.trim()) {
      // Auto-execute the pending command
      setTimeout(() => {
        handleCommand(pendingCommand);
        if (onCommandExecuted) {
          onCommandExecuted();
        }
      }, 500); // Small delay for visual effect
    }
  }, [pendingCommand]);

  const addOutput = (text, type = 'system') => {
    setOutput(prev => [...prev, { text, type, timestamp: new Date() }]);
  };

  const saveToHistory = (cmd) => {
    const newHistory = [cmd, ...commandHistory.slice(0, 19)];
    setCommandHistory(newHistory);
    localStorage.setItem('mpesaCommandHistory', JSON.stringify(newHistory));
  };

  const handleCommand = async (cmd) => {
    const args = cmd.trim().split(' ');
    const command = args[0].toLowerCase();
    
    addOutput(`> ${cmd}`, 'command');
    saveToHistory(cmd);

    switch (command) {
      case 'help':
        showHelp();
        break;
      
      case 'register':
        if (args.length < 4) {
          addOutput('Usage: register <phone> <name> <pin>', 'error');
          addOutput('Example: register 0712345678 "John Doe" 1234', 'info');
        } else {
          await registerUser(args[1], args.slice(2, -1).join(' '), args[args.length - 1]);
        }
        break;
      
      case 'login':
        if (args.length < 3) {
          addOutput('Usage: login <phone> <pin>', 'error');
        } else {
          await loginUser(args[1], args[2]);
        }
        break;
      
      case 'balance':
        if (!userData) {
          addOutput('Please login first', 'error');
        } else if (args.length < 2) {
          addOutput('Usage: balance <pin>', 'error');
        } else {
          await checkBalance(args[1]);
        }
        break;
      
      case 'send':
        if (!userData) {
          addOutput('Please login first', 'error');
        } else if (args.length < 4) {
          addOutput('Usage: send <receiver-phone> <amount> <pin>', 'error');
          addOutput('Example: send 0723456789 500 1234', 'info');
        } else {
          await sendMoney(args[1], args[2], args[3]);
        }
        break;
      
      case 'airtime':
        if (!userData) {
          addOutput('Please login first', 'error');
        } else if (args.length < 4) {
          addOutput('Usage: airtime <phone> <amount> <pin>', 'error');
          addOutput('Example: airtime 0723456789 100 1234', 'info');
        } else {
          await buyAirtime(args[1], args[2], args[3]);
        }
        break;
      
      case 'lipa':
        if (!userData) {
          addOutput('Please login first', 'error');
        } else if (args.length < 2) {
          showLipaHelp();
        } else {
          await handleLipaCommand(args);
        }
        break;
      
      case 'withdraw':
        if (!userData) {
          addOutput('Please login first', 'error');
        } else if (args.length < 4) {
          addOutput('Usage: withdraw <agent-phone> <amount> <pin>', 'error');
        } else {
          await withdrawAtAgent(args[1], args[2], args[3]);
        }
        break;
      
      case 'deposit':
        if (!userData) {
          addOutput('Please login first', 'error');
        } else if (args.length < 4) {
          addOutput('Usage: deposit <agent-phone> <amount> <pin>', 'error');
        } else {
          await depositAtAgent(args[1], args[2], args[3]);
        }
        break;
      
      case 'history':
        if (!userData) {
          addOutput('Please login first', 'error');
        } else {
          await getTransactionHistory();
        }
        break;
      
      case 'agents':
        await getAgentsList();
        break;
      
      case 'businesses':
        await getBusinessesList();
        break;
      
      case 'clear':
        setOutput([]);
        addOutput('Terminal cleared', 'system');
        addOutput('-----------------------------------', 'system');
        break;
      
      case 'logout':
        addOutput('Logging out...', 'system');
        setTimeout(() => {
          onLogout();
        }, 1000);
        break;
      
      case 'exit':
        addOutput('Goodbye!', 'system');
        setTimeout(() => {
          window.close();
        }, 1000);
        break;
      
      case 'whoami':
        if (userData) {
          addOutput(`User: ${userData.name}`, 'info');
          addOutput(`Phone: ${userData.phone}`, 'info');
          addOutput(`Balance: KSh ${userData.balance}`, 'info');
          addOutput(`Agent: ${userData.isAgent ? 'Yes' : 'No'}`, 'info');
        } else {
          addOutput('Not logged in', 'error');
        }
        break;
      
      default:
        addOutput(`Unknown command: ${command}`, 'error');
        addOutput('Type "help" for available commands', 'info');
    }
  };

  const showHelp = () => {
    addOutput('MPESA COMMAND REFERENCE:', 'system');
    addOutput('-----------------------------------', 'system');
    addOutput('AUTHENTICATION:', 'header');
    addOutput('  register <phone> <name> <pin>    - Register new user', 'info');
    addOutput('  login <phone> <pin>             - Login to account', 'info');
    addOutput('  logout                          - Logout', 'info');
    addOutput('  whoami                          - Show current user info', 'info');
    addOutput('', 'system');
    addOutput('TRANSACTIONS:', 'header');
    addOutput('  balance <pin>                   - Check balance', 'info');
    addOutput('  send <phone> <amount> <pin>     - Send money', 'info');
    addOutput('  airtime <phone> <amount> <pin>  - Buy airtime', 'info');
    addOutput('  withdraw <agent> <amount> <pin> - Withdraw cash at agent', 'info');
    addOutput('  deposit <agent> <amount> <pin>  - Deposit cash at agent', 'info');
    addOutput('  history                         - View transaction history', 'info');
    addOutput('', 'system');
    addOutput('LIPA NA MPESA:', 'header');
    addOutput('  lipa goods <till> <amount> <pin> [business]', 'info');
    addOutput('  lipa paybill <bus> <acc> <amount> <pin> [business]', 'info');
    addOutput('  lipa pochi <phone> <amount> <pin> [business]', 'info');
    addOutput('', 'system');
    addOutput('OTHER:', 'header');
    addOutput('  agents                          - List all agents', 'info');
    addOutput('  businesses                      - List all businesses', 'info');
    addOutput('  clear                           - Clear terminal', 'info');
    addOutput('  help                            - Show this help', 'info');
    addOutput('  exit                            - Exit application', 'info');
    addOutput('-----------------------------------', 'system');
  };

  const showLipaHelp = () => {
    addOutput('LIPA NA MPESA COMMANDS:', 'header');
    addOutput('  lipa goods <till> <amount> <pin> [business]', 'info');
    addOutput('    Example: lipa goods 123456 1500 1234 "Supermarket"', 'info');
    addOutput('', 'system');
    addOutput('  lipa paybill <business-no> <acc-no> <amount> <pin> [business]', 'info');
    addOutput('    Example: lipa paybill 888888 123456789 2500 1234 "KPLC"', 'info');
    addOutput('', 'system');
    addOutput('  lipa pochi <business-phone> <amount> <pin> [business]', 'info');
    addOutput('    Example: lipa pochi 0733333333 5000 1234 "Hardware Store"', 'info');
    addOutput('-----------------------------------', 'system');
  };

  // API Functions
  const registerUser = async (phone, name, pin) => {
    try {
      addOutput('Registering user...', 'system');
      const response = await mpesaAPI.register(phone, name, pin);
      if (response.data.success) {
        addOutput(`✅ User registered successfully!`, 'success');
        addOutput(`   Phone: ${response.data.user.phone}`, 'info');
        addOutput(`   Name: ${response.data.user.name}`, 'info');
        addOutput(`   Starting balance: KSh ${response.data.user.balance}`, 'info');
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const loginUser = async (phone, pin) => {
    try {
      addOutput('Logging in...', 'system');
      const response = await mpesaAPI.login(phone, pin);
      if (response.data.success) {
        setUserData(response.data.user);
        addOutput(`✅ Login successful! Welcome ${response.data.user.name}`, 'success');
        addOutput(`   Balance: KSh ${response.data.user.balance}`, 'info');
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || 'Login failed'}`, 'error');
    }
  };

  const checkBalance = async (pin) => {
    try {
      addOutput('Checking balance...', 'system');
      const response = await mpesaAPI.checkBalance(userData.phone, pin);
      if (response.data.success) {
        addOutput(`💰 Balance: KSh ${response.data.balance}`, 'success');
        setUserData({...userData, balance: response.data.balance});
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const sendMoney = async (receiverPhone, amount, pin) => {
    try {
      addOutput(`💸 Sending KSh ${amount} to ${receiverPhone}...`, 'system');
      const response = await mpesaAPI.sendMoney(userData.phone, receiverPhone, amount, pin);
      if (response.data.success) {
        addOutput(`✅ Transaction successful!`, 'success');
        addOutput(`   Transaction ID: ${response.data.transactionId}`, 'info');
        addOutput(`   New balance: KSh ${response.data.newBalance}`, 'info');
        setUserData({...userData, balance: response.data.newBalance});
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const buyAirtime = async (airtimePhone, amount, pin) => {
    try {
      addOutput(`📱 Buying KSh ${amount} airtime for ${airtimePhone}...`, 'system');
      const response = await mpesaAPI.buyAirtime(userData.phone, airtimePhone, amount, pin);
      if (response.data.success) {
        addOutput(`✅ Airtime purchase successful!`, 'success');
        addOutput(`   Transaction ID: ${response.data.transactionId}`, 'info');
        addOutput(`   New balance: KSh ${response.data.newBalance}`, 'info');
        setUserData({...userData, balance: response.data.newBalance});
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const handleLipaCommand = async (args) => {
    const subcommand = args[1];
    
    if (subcommand === 'goods') {
      if (args.length < 5) {
        addOutput('Usage: lipa goods <till-number> <amount> <pin> [business-name]', 'error');
        return;
      }
      const businessName = args[5] || 'Merchant';
      await buyGoods(args[2], args[3], args[4], businessName);
    
    } else if (subcommand === 'paybill') {
      if (args.length < 6) {
        addOutput('Usage: lipa paybill <business-number> <account-number> <amount> <pin> [business-name]', 'error');
        return;
      }
      const businessName = args[6] || 'Business';
      await payBill(args[2], args[3], args[4], args[5], businessName);
    
    } else if (subcommand === 'pochi') {
      if (args.length < 5) {
        addOutput('Usage: lipa pochi <business-phone> <amount> <pin> [business-name]', 'error');
        return;
      }
      const businessName = args[5] || 'Business';
      await pochiBiashara(args[2], args[3], args[4], businessName);
    
    } else {
      addOutput(`Unknown lipa subcommand: ${subcommand}`, 'error');
      showLipaHelp();
    }
  };

  const buyGoods = async (tillNumber, amount, pin, businessName) => {
    try {
      addOutput(`🏪 Paying KSh ${amount} to till ${tillNumber}...`, 'system');
      const response = await mpesaAPI.buyGoods(userData.phone, tillNumber, amount, pin, businessName);
      if (response.data.success) {
        addOutput(`✅ Payment successful!`, 'success');
        addOutput(`   Transaction ID: ${response.data.transactionId}`, 'info');
        addOutput(`   New balance: KSh ${response.data.newBalance}`, 'info');
        setUserData({...userData, balance: response.data.newBalance});
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const payBill = async (businessNumber, accountNumber, amount, pin, businessName) => {
    try {
      addOutput(`💡 Paying bill KSh ${amount} to ${businessName}...`, 'system');
      const response = await mpesaAPI.paybill(userData.phone, businessNumber, accountNumber, amount, pin, businessName);
      if (response.data.success) {
        addOutput(`✅ Bill payment successful!`, 'success');
        addOutput(`   Transaction ID: ${response.data.transactionId}`, 'info');
        addOutput(`   New balance: KSh ${response.data.newBalance}`, 'info');
        setUserData({...userData, balance: response.data.newBalance});
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const pochiBiashara = async (businessPhone, amount, pin, businessName) => {
    try {
      addOutput(`🏬 Sending KSh ${amount} to ${businessName}...`, 'system');
      const response = await mpesaAPI.pochiBiashara(userData.phone, businessPhone, amount, pin, businessName);
      if (response.data.success) {
        addOutput(`✅ Payment to business successful!`, 'success');
        addOutput(`   Transaction ID: ${response.data.transactionId}`, 'info');
        addOutput(`   New balance: KSh ${response.data.newBalance}`, 'info');
        setUserData({...userData, balance: response.data.newBalance});
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const withdrawAtAgent = async (agentPhone, amount, pin) => {
    try {
      addOutput(`🏧 Withdrawing KSh ${amount} from agent ${agentPhone}...`, 'system');
      const response = await mpesaAPI.withdrawAgent(userData.phone, agentPhone, amount, pin);
      if (response.data.success) {
        addOutput(`✅ Withdrawal successful!`, 'success');
        addOutput(`   Transaction ID: ${response.data.transactionId}`, 'info');
        addOutput(`   New balance: KSh ${response.data.newBalance}`, 'info');
        addOutput(`   Amount withdrawn: KSh ${response.data.amountWithdrawn}`, 'info');
        setUserData({...userData, balance: response.data.newBalance});
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const depositAtAgent = async (agentPhone, amount, pin) => {
    try {
      addOutput(`💰 Depositing KSh ${amount} at agent ${agentPhone}...`, 'system');
      const response = await mpesaAPI.depositAgent(userData.phone, agentPhone, amount, pin);
      if (response.data.success) {
        addOutput(`✅ Deposit successful!`, 'success');
        addOutput(`   Transaction ID: ${response.data.transactionId}`, 'info');
        addOutput(`   New balance: KSh ${response.data.newBalance}`, 'info');
        addOutput(`   Amount deposited: KSh ${response.data.amountDeposited}`, 'info');
        setUserData({...userData, balance: response.data.newBalance});
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const getTransactionHistory = async () => {
    try {
      addOutput('📜 Fetching transaction history...', 'system');
      const response = await mpesaAPI.getHistory(userData.phone);
      if (response.data.success) {
        const transactions = response.data.transactions;
        if (transactions.length === 0) {
          addOutput('No transactions found', 'info');
        } else {
          addOutput('Recent Transactions:', 'header');
          transactions.forEach((t, i) => {
            addOutput(
              `${i+1}. ${new Date(t.timestamp).toLocaleString()}`, 
              'info'
            );
            addOutput(`   Type: ${t.type} | Amount: KSh ${t.amount}`, 'info');
            addOutput(`   Desc: ${t.description}`, 'info');
            addOutput(`   ID: ${t.transactionId}`, 'info');
            addOutput('', 'info');
          });
        }
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const getAgentsList = async () => {
    try {
      addOutput('👨‍💼 Fetching agents list...', 'system');
      const response = await mpesaAPI.getAgents();
      if (response.data.success) {
        const agents = response.data.agents;
        if (agents.length === 0) {
          addOutput('No agents found', 'info');
        } else {
          addOutput('Registered Agents:', 'header');
          agents.forEach((agent, i) => {
            addOutput(
              `${i+1}. ${agent.name} - ${agent.phone}`, 
              'info'
            );
            addOutput(`   Balance: KSh ${agent.balance}`, 'info');
          });
        }
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const getBusinessesList = async () => {
    try {
      addOutput('🏢 Fetching businesses list...', 'system');
      const response = await mpesaAPI.getBusinesses();
      if (response.data.success) {
        const businesses = response.data.businesses;
        if (businesses.length === 0) {
          addOutput('No businesses found', 'info');
        } else {
          addOutput('Registered Businesses:', 'header');
          businesses.forEach((business, i) => {
            addOutput(
              `${i+1}. ${business.name} - ${business.phone}`, 
              'info'
            );
            addOutput(`   Balance: KSh ${business.balance}`, 'info');
            if (business.businessType) {
              addOutput(`   Type: ${business.businessType}`, 'info');
            }
          });
        }
      }
    } catch (error) {
      addOutput(`❌ Error: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const handleHistoryClick = (cmd) => {
    // This would need to be connected to CommandInput
    // For now, just show the command
    addOutput(`History click: ${cmd}`, 'info');
  };

  return (
    <div className="terminal-container">
      <div className="terminal-main">
        <div className="terminal-output-section">
          <OutputDisplay output={output} />
        </div>
        
        {showHistory && (
          <CommandHistory 
            history={commandHistory}
            onCommandClick={handleHistoryClick}
          />
        )}
      </div>

      <div className="terminal-controls">
        <button 
          className="history-toggle"
          onClick={() => setShowHistory(!showHistory)}
        >
          {showHistory ? 'Hide History' : 'Show History'}
        </button>
        <button 
          className="clear-btn"
          onClick={() => {
            setOutput([]);
            addOutput('Terminal cleared', 'system');
            addOutput('Type "help" for commands', 'system');
          }}
        >
          Clear Output
        </button>
      </div>

      <CommandInput 
        ref={commandInputRef}
        onSubmit={handleCommand}
        prompt="mpesa"
        isLoggedIn={true}
      />
    </div>
  );
};

export default Terminal;