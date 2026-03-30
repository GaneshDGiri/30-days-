const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, default: 'Ganesh' },
  bio: { type: String, default: 'Full Stack Developer' },
  skills: { type: [String], default: [] },
  image: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);