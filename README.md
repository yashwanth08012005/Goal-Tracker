 Goal Setting & Tracking Portal

A robust, full-stack Goal Setting and Performance Tracking web application built for the **AtomQuest Hackathon 1.0**. This portal allows organizations to manage the complete lifecycle of employee goals—from creation and manager approval to quarterly tracking and analytics.

## 🚀 Features

### Phase 1: Goal Creation & Approval
- **Employee Drafts**: Employees can create up to 8 goals, define targets, and assign weightages (must equal 100%).
- **Manager Approval**: Managers can review submitted goals and lock them to prevent further unauthorized edits.

### Phase 2: Achievement Tracking
- **Quarterly Check-ins**: Employees can log their progress (`Not Started`, `On Track`, `Completed`) across Q1, Q2, Q3, and Q4.
- **Manager Feedback**: Managers can view locked goals and leave structured feedback comments for each quarter.

### Phase 3: Admin & Analytics (Bonus Features)
- **Completion Dashboard**: A real-time table allowing administrators to monitor which employees have submitted goals and what their current sheet status is.
- **Interactive Analytics**: Utilizes Recharts to display a Goal Distribution pie chart (by Thrust Area) and a Quarter-on-Quarter (QoQ) trends bar chart.

### Security & Architecture
- **Authentication**: Secure signup and login flow with salted `bcryptjs` password hashing.
- **Modular Backend**: Clean, scalable Express.js architecture separating Auth, Goal, and Analytics routes.

## 🛠️ Technology Stack
- **Frontend**: React.js, Vite, Vanilla CSS (Glassmorphism UI), Recharts
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Security**: bcryptjs

## 💻 How to Run Locally

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   cd atmberg
   ```

2. Install dependencies:
   ```bash
   npm install
   cd client && npm install
   cd ../server && npm install
   cd ..
   ```

### Running the App
From the root directory, start both the frontend and backend concurrently:
```bash
npm run dev
```

The application will be available at:
- **Frontend**: `http://localhost:5175`
- **Backend API**: `http://localhost:5000`

## 👥 Default Login Credentials
For testing purposes, the SQLite database is pre-seeded with the following accounts. The default password for all mock accounts is **`password123`**.

- **Admin**: `admin@example.com`
- **Manager**: `manager@example.com`
- **Employee**: `emp1@example.com`
