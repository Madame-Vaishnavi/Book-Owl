require('dotenv').config();
const express= require('express');
const cors= require('cors');
const connectDB= require('./config/db');

const app=express();

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.get('/api/health',(req,res)=>{
    res.status(200).json({
        success: true,
        message: 'Library management API is running',
        timestamp: new Date().toISOString()
    });
});

const authRoutes= require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/books',bookRoutes);

app.use((req,res)=>{
    res.status(404).json({
        success: true,
        message: 'Route not found'
    });
});

app.use((err,req,res,next)=>{
    console.error('Error',err.message);
    res.status(err.status || 500).json({
        success:false,
        message: err.message || 'Internal server error'
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});