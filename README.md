# Blood Bank Management System

A comprehensive web application designed to manage blood banks, donors, hospitals, and blood labs. The system streamlines the process of blood donation, inventory management, and blood requests, bridging the gap between donors and those in need.

## Features
- **Donors**: Register, schedule appointments, view donation history, and receive certificates.
- **Hospitals**: Request blood from blood banks, track request status, and view available stock.
- **Blood Labs**: Manage blood camps, process donations, and maintain the blood inventory.
- **Admins**: Oversee all activities, manage users, and monitor system metrics.

## Tech Stack

**Frontend:**
- React 19 (via Vite)
- Tailwind CSS v4
- Framer Motion (for animations)
- React Router DOM
- Clerk (for authentication)

**Backend:**
- Node.js
- Express.js
- MongoDB & Mongoose
- JSON Web Tokens (JWT) for custom authentication
- Swagger (for API documentation)

## Prerequisites
Make sure you have the following installed on your machine:
- Node.js (v18 or higher)
- npm or yarn
- MongoDB (local instance or MongoDB Atlas)

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/harsha1022/blood-bank-management-system-main.git
cd blood-bank-management-system-main
```

### 2. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory with the following structure:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory with your Clerk API keys (if applicable) and backend API URL:
```env
VITE_API_URL=http://localhost:5000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

Start the frontend development server:
```bash
npm run dev
```

## Contributing
Contributions are always welcome! Feel free to open a pull request or file an issue if you encounter any bugs.

## License
This project is licensed under the ISC License.
