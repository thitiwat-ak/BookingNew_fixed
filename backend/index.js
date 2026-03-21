
// index.js - Entry Point

const express = require('express');
const cors = require('cors');


const userRoute    = require('./src/route/userRoute');
const roomRoute    = require('./src/route/roomRoute');
const bookingRoute = require('./src/route/bookingRoute');

const app = express();
app.use(cors());
app.use(express.json());


app.use('/', userRoute);             // /login  /register  /me  /users/profile
app.use('/rooms', roomRoute);        
app.use('/bookings', bookingRoute);  



app.get('/test', (req, res) => {
    res.send('✅ Server is working!');
});


const PORT = 5000;
app.listen(PORT, () => {
    console.log(`✅ Server is running on port ${PORT}`);
});
