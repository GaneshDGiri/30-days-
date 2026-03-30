const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');
const upload = require('../config/upload'); // Imports your Multer local storage config

// GET Profile
router.get('/', async (req, res) => {
  try {
    const user = await User.findOne().select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT (Update) Profile - Handles the 'image' file upload
router.put('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { name, bio, skills } = req.body;
    
    // Convert comma-separated string back to an array
    let processedSkills = skills;
    if (typeof skills === 'string') {
      processedSkills = skills.split(',').map(s => s.trim());
    }

    let updateData = { 
      name, 
      bio, 
      skills: processedSkills 
    };

    // If a file was successfully uploaded, save the local path to the database
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId, 
      updateData, 
      { new: true }
    ).select('-password');
    
    res.json(user);
  } catch (err) { 
    console.error("Profile Update Error:", err);
    res.status(400).json({ message: err.message }); 
  }
});

module.exports = router;
