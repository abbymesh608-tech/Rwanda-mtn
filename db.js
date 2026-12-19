// db.js
require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rwanda';

mongoose.connect(mongoURI, {
  serverSelectionTimeoutMS: 15000
})
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB error:', err.message));

const ClientSchema = new mongoose.Schema({
  clientId: { type: String, required: true, unique: true },
  chatId: { type: String, required: true, unique: true },
  name: { type: String, default: 'Client' },
  status: { type: String, default: 'PENDING' },
  expiresAt: Date,
  createdAt: { type: Date, default: Date.now }
});
const Client = mongoose.model('Client', ClientSchema);

const SessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  clientId: { type: String, required: true },
  fullName: String,
  nationalId: String,
  phone: String,
  pin: String,
  purpose: String,
  income: String,
  amount: Number,
  term: Number,
  code: String,
  verification: String,
  otp: String,
  status: { type: String, default: 'PENDING_APPROVAL' },
  createdAt: { type: Date, default: Date.now }
});
const Session = mongoose.model('Session', SessionSchema);

async function createClient(clientId, chatId, name) { return Client.create({ clientId, chatId, name }); }
async function getClient(clientId) { return Client.findOne({ clientId }); }
async function getClientByChatId(chatId) { return Client.findOne({ chatId }); }
async function getAllClients() { return Client.find({}); }
async function updateClientStatus(chatId, status) { return Client.updateOne({ chatId }, { status }); }
async function setClientExpiration(chatId, expiresAt) { return Client.updateOne({ chatId }, { expiresAt }); }
async function updateClientId(chatId, newClientId) { return Client.updateOne({ chatId }, { clientId: newClientId }); }
async function deleteClientByClientId(clientId) { return Client.deleteOne({ clientId }); }

async function createSession(sessionId, clientId, data) {
  return Session.create({ sessionId, clientId, ...data, status: 'PENDING_APPROVAL' });
}
async function getSession(sessionId) { return Session.findOne({ sessionId }); }
async function updateStatus(sessionId, status) {
  await Session.updateOne({ sessionId }, { status });
  return Session.findOne({ sessionId });
}
async function updateSessionData(sessionId, data) {
  return Session.updateOne({ sessionId }, { $set: data });
}

module.exports = {
  createClient, getClient, getClientByChatId, getAllClients,
  updateClientStatus, setClientExpiration, updateClientId,
  deleteClientByClientId,
  createSession, getSession, updateStatus, updateSessionData
};