require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const uploadRoutes = require('./routes/upload');
const citiesRoutes = require('./routes/cities');
const metricsRoutes = require('./routes/metrics');
const simulateRoutes = require('./routes/simulate');
const proposeRoutes = require('./routes/propose');
const chatRoutes = require('./routes/chat');

const app = express();
app.use(cors());
app.use(bodyParser.json({limit: '10mb'}));

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/cities', citiesRoutes);
app.use('/api/metrics', metricsRoutes);
app.use('/api/simulate', simulateRoutes);
app.use('/api/propose', proposeRoutes);
app.use('/api/chat', chatRoutes);

app.get('/', (req,res)=>res.send({ok:true,msg:'RegeneraX API'}));

const net = require('net');

async function findAvailablePort(start = 4000, end = 4100){
	for(let p = start; p<=end; p++){
		const isFree = await new Promise(resolve=>{
			const tester = net.createServer()
				.once('error', ()=>{ resolve(false); })
				.once('listening', ()=>{ tester.once('close', ()=>{ resolve(true); }).close(); })
				.listen(p);
		});
		if(isFree) return p;
	}
	return null;
}

(async ()=>{
	try{
		const envPort = process.env.PORT ? parseInt(process.env.PORT,10) : null;
		let portToUse = envPort || await findAvailablePort(4000,4100) || 0;
		const server = app.listen(portToUse, function(){ console.log(`Server running on port ${this.address().port}`); });
		server.on('error', (err)=>{
			console.error('Server error', err);
			process.exit(1);
		});
	}catch(err){
		console.error('Failed to start server', err);
		process.exit(1);
	}
})();
