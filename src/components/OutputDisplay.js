import React, { useRef, useEffect } from 'react';
import './OutputDisplay.css';

const OutputDisplay = ({ output }) => {
  const outputRef = useRef(null);

  useEffect(() => {
    // Auto-scroll to bottom
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="output-display" ref={outputRef}>
      {output.length === 0 ? (
        <div className="empty-output">
          <p>Welcome to MPESA CLI</p>
          <p>Type "help" to see available commands</p>
        </div>
      ) : (
        output.map((item, index) => (
          <div key={index} className={`output-line ${item.type}`}>
            <span className="output-timestamp">
              [{formatTimestamp(item.timestamp)}]
            </span>
            <span className="output-content">{item.text}</span>
          </div>
        ))
      )}
    </div>
  );
};

export default OutputDisplay;