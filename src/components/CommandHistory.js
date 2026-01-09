import React from 'react';
import './CommandHistory.css';

const CommandHistory = ({ history, onCommandClick }) => {
  return (
    <div className="command-history">
      <h3>Command History</h3>
      <div className="history-list">
        {history.length === 0 ? (
          <p className="empty-history">No commands yet</p>
        ) : (
          history.map((cmd, index) => (
            <div 
              key={index} 
              className="history-item"
              onClick={() => onCommandClick(cmd)}
            >
              <span className="history-index">{index + 1}.</span>
              <span className="history-command">{cmd}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommandHistory;