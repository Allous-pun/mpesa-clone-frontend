import React, { useState, useEffect } from 'react';
import './CommandInput.css';

const CommandInput = ({ onSubmit, prompt = 'mpesa$', isLoggedIn = false }) => {
  const [command, setCommand] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [commandHistory, setCommandHistory] = useState([]);

  useEffect(() => {
    // Load command history from localStorage
    const savedHistory = localStorage.getItem('mpesaCommandHistory');
    if (savedHistory) {
      setCommandHistory(JSON.parse(savedHistory));
    }
  }, []);

  const saveToHistory = (cmd) => {
    const newHistory = [cmd, ...commandHistory.slice(0, 19)]; // Keep last 20 commands
    setCommandHistory(newHistory);
    localStorage.setItem('mpesaCommandHistory', JSON.stringify(newHistory));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (command.trim()) {
      onSubmit(command);
      saveToHistory(command);
      setCommand('');
      setHistoryIndex(-1);
    }
  };

  const handleKeyDown = (e) => {
    // Arrow up - previous command
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setCommand(commandHistory[newIndex]);
      }
    }
    // Arrow down - next command
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCommand(commandHistory[newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCommand('');
      }
    }
    // Tab - autocomplete
    else if (e.key === 'Tab') {
      e.preventDefault();
      const commonCommands = [
        'help', 'login', 'register', 'balance', 'send', 'airtime',
        'withdraw', 'deposit', 'lipa', 'history', 'agents', 'logout'
      ];
      
      const currentCmd = command.toLowerCase().split(' ')[0];
      const matches = commonCommands.filter(cmd => 
        cmd.startsWith(currentCmd)
      );
      
      if (matches.length === 1) {
        setCommand(matches[0] + ' ');
      }
    }
  };

  return (
    <form className="command-input-form" onSubmit={handleSubmit}>
      <div className="input-container">
        <span className="command-prompt">
          {isLoggedIn ? prompt : 'guest$'}&gt;
        </span>
        <input
          type="text"
          className="command-input"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type command and press Enter..."
          autoFocus
        />
        <button type="submit" className="submit-button">
          ↵
        </button>
      </div>
      <div className="input-hints">
        <small>Press ↑↓ for history, Tab for autocomplete</small>
      </div>
    </form>
  );
};

export default CommandInput;