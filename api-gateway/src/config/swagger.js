const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'E-Commerce API Gateway',
            version: '1.0.0',
            description:
                'Unified API Gateway for the E-Commerce Microservices platform. All client requests go through this gateway which handles JWT authentication, role-based access control, and routes traffic to Auth Service and Product Service.',
            contact: {
                name: 'API Support',
            },
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'API Gateway',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                RegisterRequest: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', example: 'john@example.com' },
                        password: { type: 'string', example: 'password123' },
                        role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
                    },
                },
                LoginRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', example: 'john@example.com' },
                        password: { type: 'string', example: 'password123' },
                    },
                },
                ProductRequest: {
                    type: 'object',
                    required: ['name', 'description', 'price'],
                    properties: {
                        name: { type: 'string', example: 'Wireless Headphones' },
                        description: { type: 'string', example: 'Premium noise-cancelling headphones' },
                        price: { type: 'number', example: 149.99 },
                    },
                },
                SuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: { type: 'string' },
                        data: { type: 'object' },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string' },
                    },
                },
            },
        },
        tags: [
            { name: 'Auth', description: 'Authentication endpoints (proxied to Auth Service)' },
            { name: 'Products', description: 'Product management endpoints (proxied to Product Service)' },
        ],
        paths: {
            '/auth/register': {
                post: {
                    tags: ['Auth'],
                    summary: 'Register a new user',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/RegisterRequest' },
                            },
                        },
                    },
                    responses: {
                        201: { description: 'User registered successfully' },
                        400: { description: 'Validation error or email already exists' },
                    },
                },
            },
            '/auth/login': {
                post: {
                    tags: ['Auth'],
                    summary: 'Login and get JWT token',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/LoginRequest' },
                            },
                        },
                    },
                    responses: {
                        200: { description: 'Login successful, returns JWT token' },
                        401: { description: 'Invalid credentials' },
                    },
                },
            },
            '/auth/validate-token': {
                get: {
                    tags: ['Auth'],
                    summary: 'Validate a JWT token',
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: { description: 'Token is valid' },
                        401: { description: 'Invalid or expired token' },
                    },
                },
            },
            '/products': {
                get: {
                    tags: ['Products'],
                    summary: 'Get all products (public)',
                    responses: {
                        200: { description: 'List of all products' },
                    },
                },
                post: {
                    tags: ['Products'],
                    summary: 'Create a new product (requires authentication)',
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ProductRequest' },
                            },
                        },
                    },
                    responses: {
                        201: { description: 'Product created successfully' },
                        401: { description: 'Unauthorized' },
                    },
                },
            },
            '/products/{id}': {
                get: {
                    tags: ['Products'],
                    summary: 'Get a product by ID (public)',
                    parameters: [
                        { in: 'path', name: 'id', required: true, schema: { type: 'string' } },
                    ],
                    responses: {
                        200: { description: 'Product details' },
                        404: { description: 'Product not found' },
                    },
                },
                put: {
                    tags: ['Products'],
                    summary: 'Update a product (requires authentication)',
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        { in: 'path', name: 'id', required: true, schema: { type: 'string' } },
                    ],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ProductRequest' },
                            },
                        },
                    },
                    responses: {
                        200: { description: 'Product updated successfully' },
                        401: { description: 'Unauthorized' },
                        404: { description: 'Product not found' },
                    },
                },
                delete: {
                    tags: ['Products'],
                    summary: 'Delete a product (admin only)',
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        { in: 'path', name: 'id', required: true, schema: { type: 'string' } },
                    ],
                    responses: {
                        200: { description: 'Product deleted successfully' },
                        401: { description: 'Unauthorized' },
                        403: { description: 'Forbidden – admin role required' },
                        404: { description: 'Product not found' },
                    },
                },
            },
        },
    },
    apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
