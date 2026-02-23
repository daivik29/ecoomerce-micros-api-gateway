require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Product Service API Docs',
}));

// Routes
app.use('/products', productRoutes);

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        service: 'product-service',
        status: 'running',
        timestamp: new Date().toISOString(),
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Product Service Error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
    });
});

// Connect to MongoDB and start server
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ Product Service connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`🚀 Product Service running on port ${PORT}`);
            console.log(`📄 Swagger docs: http://localhost:${PORT}/api-docs`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message);
        process.exit(1);
    });

module.exports = app;
