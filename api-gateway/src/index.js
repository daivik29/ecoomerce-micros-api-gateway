require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const { verifyToken, requireRole } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:5001';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002';

// Middleware
app.use(cors());

// Swagger Documentation (must be before proxy routes)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'E-Commerce API Gateway Docs',
}));

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        service: 'api-gateway',
        status: 'running',
        timestamp: new Date().toISOString(),
        routes: {
            auth: AUTH_SERVICE_URL,
            products: PRODUCT_SERVICE_URL,
        },
    });
});

// ──────────────────────────────────────────────
//  AUTH SERVICE PROXY (/auth/**)
//  No authentication required — open routes
// ──────────────────────────────────────────────
app.use(
    '/auth',
    createProxyMiddleware({
        target: AUTH_SERVICE_URL,
        changeOrigin: true,
        pathRewrite: { '^/auth': '' },
        onError: (err, req, res) => {
            console.error('Auth proxy error:', err.message);
            res.status(502).json({
                success: false,
                message: 'Auth Service is unavailable',
            });
        },
    })
);

// ──────────────────────────────────────────────
//  PRODUCT SERVICE PROXY (/products/**)
//  Authentication & role rules applied here
// ──────────────────────────────────────────────

// Product proxy factory — uses fixRequestBody to handle
// body re-serialization after express.json() has parsed it
const { fixRequestBody } = require('http-proxy-middleware');

const productProxy = createProxyMiddleware({
    target: PRODUCT_SERVICE_URL,
    changeOrigin: true,
    onProxyReq: fixRequestBody,
    onError: (err, req, res) => {
        console.error('Product proxy error:', err.message);
        res.status(502).json({
            success: false,
            message: 'Product Service is unavailable',
        });
    },
});

// GET /products and GET /products/:id — PUBLIC (no auth required)
app.get('/products', productProxy);
app.get('/products/:id', productProxy);

// POST /products — requires authentication
app.post('/products', express.json(), verifyToken, productProxy);

// PUT /products/:id — requires authentication
app.put('/products/:id', express.json(), verifyToken, productProxy);

// DELETE /products/:id — requires authentication + admin role
app.delete('/products/:id', express.json(), verifyToken, requireRole('admin'), productProxy);

// ──────────────────────────────────────────────
//  404 handler for unknown routes
// ──────────────────────────────────────────────
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found on gateway`,
    });
});

// ──────────────────────────────────────────────
//  Global error handler
// ──────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('Gateway Error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal gateway error',
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 API Gateway running on port ${PORT}`);
    console.log(`📄 Swagger docs: http://localhost:${PORT}/api-docs`);
    console.log(`🔗 Auth Service:    ${AUTH_SERVICE_URL}`);
    console.log(`🔗 Product Service: ${PRODUCT_SERVICE_URL}`);
});

module.exports = app;
