# E-Commerce Microservices with API Gateway

A microservices-based e-commerce backend system built with **Node.js**, **Express**, and **MongoDB**.

## 🏗 Architecture

```
                 AUTHSERVICE (5001)
                       ↑
                       |
     Client  →   API GATEWAY (5000)
                       |
                       ↓
               PRODUCTSERVICE (5002)
```

All client requests go through the **API Gateway (Port 5000)**. Direct access to individual services is not allowed.

## 🧰 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Node.js | 18+ | Runtime |
| Express | 4.18.x | Web framework |
| MongoDB | 7.x | Database |
| Mongoose | 7.6.x | ODM |
| JSON Web Token | 9.0.x | Authentication |
| bcryptjs | 2.4.x | Password hashing |
| http-proxy-middleware | 2.0.x | Gateway routing |
| swagger-jsdoc | 6.2.x | API documentation |
| swagger-ui-express | 5.0.x | Swagger UI |
| Docker | Latest | Containerization |

## 📁 Project Structure

```
ecoomerce-micros-api-gateway/
├── auth-service/          # Authentication microservice (Port 5001)
│   ├── src/
│   │   ├── config/swagger.js
│   │   ├── models/User.js
│   │   ├── routes/auth.js
│   │   └── index.js
│   ├── Dockerfile
│   └── package.json
├── product-service/       # Product microservice (Port 5002)
│   ├── src/
│   │   ├── config/swagger.js
│   │   ├── models/Product.js
│   │   ├── routes/products.js
│   │   └── index.js
│   ├── Dockerfile
│   └── package.json
├── api-gateway/           # API Gateway (Port 5000)
│   ├── src/
│   │   ├── config/swagger.js
│   │   ├── middleware/auth.js
│   │   └── index.js
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🚀 Setup & Running

### Option 1: Docker (Recommended)

```bash
docker-compose up --build
```

This starts MongoDB, Auth Service, Product Service, and API Gateway.

### Option 2: Manual (Local MongoDB required)

1. **Start MongoDB** on `localhost:27017` (use MongoDB Compass)

2. **Install dependencies** for each service:
```bash
cd auth-service && npm install && cd ..
cd product-service && npm install && cd ..
cd api-gateway && npm install && cd ..
```

3. **Start each service** in separate terminals:
```bash
# Terminal 1
cd auth-service && npm run dev

# Terminal 2
cd product-service && npm run dev

# Terminal 3
cd api-gateway && npm run dev
```

## 🔗 MongoDB Compass

Connect to MongoDB using Compass with:
- **Local**: `mongodb://localhost:27017`
- **Docker**: `mongodb://localhost:27017`

Databases:
- `auth-service-db` — users collection
- `product-service-db` — products collection

## 📄 API Documentation (Swagger)

| Service | Swagger URL |
|---|---|
| **API Gateway** | http://localhost:3000/api-docs |
| Auth Service | http://localhost:5001/api-docs |
| Product Service | http://localhost:5002/api-docs |

## 🔐 Security Rules

| Rule | Implementation |
|---|---|
| Password hashing | bcryptjs (salt rounds: 10) |
| Authentication | JWT Bearer token (24h expiry) |
| GET /products | Public (no auth) |
| POST/PUT /products | Requires valid JWT |
| DELETE /products/:id | Requires JWT + admin role |

## 🧪 Sample Usage Flow

### 1. Register a user
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"pass123","role":"user"}'
```

### 2. Register an admin
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@test.com","password":"pass123","role":"admin"}'
```

### 3. Login (get JWT)
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"pass123"}'
```

### 4. Create product (with token)
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -d '{"name":"Laptop","description":"Gaming laptop","price":999.99}'
```

### 5. Get all products (public)
```bash
curl http://localhost:3000/products
```

### 6. Delete product (admin only)
```bash
curl -X DELETE http://localhost:3000/products/<PRODUCT_ID> \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

## 📊 API Endpoints

### Auth Service (via Gateway `/auth/*`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /auth/register | No | Register a new user |
| POST | /auth/login | No | Login, returns JWT |
| GET | /auth/validate-token | Bearer | Validate token |

### Product Service (via Gateway `/products/*`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /products | No | Get all products |
| GET | /products/:id | No | Get product by ID |
| POST | /products | Bearer | Create product |
| PUT | /products/:id | Bearer | Update product |
| DELETE | /products/:id | Bearer + Admin | Delete product |
