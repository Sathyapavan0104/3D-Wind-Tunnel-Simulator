# 🌬️ 3D Wind Tunnel Simulator

> IA3 – Web Technology Assessment | Full-Stack Aerodynamic Simulation App

## Tech Stack
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, Multer
- **Frontend:** React 18, Three.js, Bootstrap 5, Axios

## Quick Start

### 1. Install dependencies
```bash
npm run install-all
```

### 2. Configure environment
Create `backend/.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/windtunnel
JWT_SECRET=change_this_to_long_random_string
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=52428800
UPLOAD_PATH=./uploads
NODE_ENV=development
```

Create `frontend/.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Start MongoDB
```bash
# macOS:   brew services start mongodb-community@7.0
# Linux:   sudo systemctl start mongod
# Windows: MongoDB runs as a service automatically
```

### 4. Run the app
```bash
npm run dev
```

Open: **http://localhost:3000**

## Features
- JWT Authentication (Register/Login)
- STL/OBJ 3D Model Upload
- Interactive Three.js Wind Tunnel Scene
- Aerodynamic Simulation (Cd, Cl, Drag Force, Lift Force)
- Animated Airflow Particles
- Pressure Colour Visualisation
- Simulation History (MongoDB)
- Full Form Validation + Error Handling

## Project Structure
```
3d-wind-tunnel/
├── backend/         Node.js + Express + MongoDB API
├── frontend/        React + Three.js App
└── package.json     Root scripts
```

## API Endpoints
| Method | Endpoint                  | Description         |
|--------|---------------------------|---------------------|
| POST   | /api/auth/register        | Register user       |
| POST   | /api/auth/login           | Login → JWT         |
| GET    | /api/auth/me              | Get current user    |
| POST   | /api/models/upload        | Upload STL/OBJ      |
| GET    | /api/models               | List models         |
| POST   | /api/simulations/run      | Run simulation      |
| GET    | /api/simulations/history  | Simulation history  |
