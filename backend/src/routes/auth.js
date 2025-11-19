const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/signup', async (req,res)=>{
  const {name,email,password} = req.body;
  try{
    const exists = await User.findOne({email});
    if(exists) return res.status(400).json({msg:'User exists'});
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    const user = new User({name,email,password:hash});
    await user.save();
    const token = jwt.sign({id:user._id}, process.env.JWT_SECRET || 'secret', {expiresIn:'7d'});
    res.json({token,user:{id:user._id,name:user.name,email:user.email}});
  }catch(err){console.error(err);res.status(500).send('server error')}
});

router.post('/login', async (req,res)=>{
  const {email,password} = req.body;
  try{
    const user = await User.findOne({email});
    if(!user) return res.status(400).json({msg:'Invalid credentials'});
    const match = await bcrypt.compare(password, user.password);
    if(!match) return res.status(400).json({msg:'Invalid credentials'});
    const token = jwt.sign({id:user._id}, process.env.JWT_SECRET || 'secret', {expiresIn:'7d'});
    res.json({token,user:{id:user._id,name:user.name,email:user.email}});
  }catch(err){console.error(err);res.status(500).send('server error')}
});

module.exports = router;
