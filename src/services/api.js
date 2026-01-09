import axios from 'axios';

// Use your Render backend URL
const API_URL = 'https://mpesa-clone-backend.onrender.com/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// MPESA API Methods
export const mpesaAPI = {
  // Authentication
  register: (phone, name, pin) => 
    api.post('/auth/register', { phone, name, pin }),
  
  login: (phone, pin) => 
    api.post('/auth/login', { phone, pin }),
  
  // Transactions
  sendMoney: (senderPhone, receiverPhone, amount, pin) =>
    api.post('/transactions/send-money', { senderPhone, receiverPhone, amount, pin }),
  
  buyAirtime: (phone, airtimePhone, amount, pin) =>
    api.post('/transactions/buy-airtime', { phone, airtimePhone, amount, pin }),
  
  checkBalance: (phone, pin) =>
    api.post('/transactions/check-balance', { phone, pin }),
  
  withdrawAgent: (phone, agentPhone, amount, pin) =>
    api.post('/transactions/withdraw-agent', { phone, agentPhone, amount, pin }),
  
  depositAgent: (phone, agentPhone, amount, pin) =>
    api.post('/transactions/deposit-agent', { phone, agentPhone, amount, pin }),
  
  getHistory: (phone) =>
    api.get(`/transactions/history/${phone}`),
  
  // Lipa Na M-Pesa
  buyGoods: (phone, tillNumber, amount, pin, businessName) =>
    api.post('/lipanampesa/buy-goods', { phone, tillNumber, amount, pin, businessName }),
  
  paybill: (phone, businessNumber, accountNumber, amount, pin, businessName) =>
    api.post('/lipanampesa/paybill', { phone, businessNumber, accountNumber, amount, pin, businessName }),
  
  pochiBiashara: (senderPhone, businessPhone, amount, pin, businessName) =>
    api.post('/lipanampesa/pochi-biashara', { senderPhone, businessPhone, amount, pin, businessName }),
  
  // Users
  getUser: (phone) =>
    api.get(`/users/${phone}`),
  
  getAgents: () =>
    api.get('/users/agents/all'),
  
  getBusinesses: () =>
    api.get('/users/businesses/all'),
};

export default api;