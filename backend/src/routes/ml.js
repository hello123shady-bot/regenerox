const express = require('express');
const router = express.Router();

// ML endpoints removed. The project no longer uses the ML microservice.
router.use((req,res)=>{
  res.status(410).json({error:'ML endpoints removed. ML is no longer used in this project.'});
});

module.exports = router;
