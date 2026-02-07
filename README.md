# Gym Management System

A comprehensive full-stack web application for managing gym operations, including member management, workout plans, training sessions, billing, and notifications.

## Features

### For Members
- **Dashboard**: Overview of personal stats and upcoming sessions
- **Workout Plans**: View and track personalized workout routines
- **Training Sessions**: Schedule and manage training appointments
- **Bills & Payments**: View billing history and payment status
- **Notifications**: Receive updates and reminders
- **Profile Management**: Update personal information

### For Admins
- **Member Management**: Add, edit, and manage gym members
- **Workout Management**: Create and assign workout plans
- **Training Oversight**: Monitor and schedule training sessions
- **Billing System**: Generate and manage member bills
- **Notification System**: Send announcements and reminders
- **Analytics**: Track gym performance and member engagement

### AI-Powered Features
- **Smart Workout Recommendations**: AI-driven workout suggestions based on member goals
- **Health Monitoring**: Track member progress and provide insights

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **JWT** - Authentication
- **bcrypt** - Password hashing

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **CSS** - Styling
- **Axios** - HTTP client

## Prerequisites

- Node.js (v16 or higher)
- MongoDB
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/AADHIASARANATAMIZHINIAN/GYM-MANAGEMENT.git
   cd GYM-MANAGEMENT
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

   Create a `.env` file in the backend directory:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/gym_management
   JWT_SECRET=your_jwt_secret_key
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Database Setup**
   - Start MongoDB service
   - Run the seed script to populate initial data:
     ```bash
     cd backend
     node seed.js
     node seedTrainingAndWorkouts.js
     ```

## Running the Application

1. **Start the Backend Server**
   ```bash
   cd backend
   npm start
   ```
   Server will run on http://localhost:5000

2. **Start the Frontend**
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend will run on http://localhost:5173

3. **Access the Application**
   - Open your browser and navigate to http://localhost:5173
   - Register as a new user or login with existing credentials

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)

### Workouts
- `GET /api/workouts` - Get all workout plans
- `POST /api/workouts` - Create new workout plan (Admin only)
- `PUT /api/workouts/:id` - Update workout plan
- `DELETE /api/workouts/:id` - Delete workout plan

### Training Sessions
- `GET /api/training` - Get training sessions
- `POST /api/training` - Schedule training session
- `PUT /api/training/:id` - Update training session
- `DELETE /api/training/:id` - Cancel training session

### Bills
- `GET /api/bills` - Get bills
- `POST /api/bills` - Create bill (Admin only)
- `PUT /api/bills/:id` - Update bill status

### Notifications
- `GET /api/notifications` - Get notifications
- `POST /api/notifications` - Send notification (Admin only)
- `PUT /api/notifications/:id/read` - Mark as read

### AI Features
- `POST /api/ai/recommend` - Get AI workout recommendations

## User Roles

- **Admin**: Full access to all features, can manage members, create content
- **Member**: Access to personal dashboard, workouts, training, bills

## Project Structure

```
GYM-MANAGEMENT/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed.js
│   ├── seedTrainingAndWorkouts.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   └── vite.config.js
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contact

AADHI ASARANA TAMIZHINIAN - [Your Email]

Project Link: [https://github.com/AADHIASARANATAMIZHINIAN/GYM-MANAGEMENT](https://github.com/AADHIASARANATAMIZHINIAN/GYM-MANAGEMENT)