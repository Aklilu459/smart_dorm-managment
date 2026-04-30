# Dormitory Backend

This folder contains PHP files for the dormitory management system backend.

## Setup Instructions

1. **Install XAMPP**: Download and install XAMPP from https://www.apachefriends.org/

2. **Start XAMPP**: Open XAMPP Control Panel and start Apache and MySQL modules.

3. **Place files in htdocs**: Copy the entire `backend` folder to `C:\xampp\htdocs\` (or your XAMPP installation directory).

4. **Create Database**: Open your browser and go to `http://localhost/backend/create_database.php`
   - This will create the database and tables (no sample data is inserted)

5. **Register Students**: Use the registration form in your React app - the first registration will clean up any existing sample data if present

## API Endpoints

### Create Database
- URL: `http://localhost/backend/create_database.php`
- Method: GET
- Description: Creates the database and tables

### Register Student
- URL: `http://localhost/backend/register_student.php`
- Method: POST
- Content-Type: application/json
- Description: Registers a new student in the `student_registration` table with 'approved' status and removes any existing sample data
- Body:
  ```json
  {
    "fullname": "John Doe",
    "email": "john@example.com",
    "phone": "555-0123",
    "password": "securepassword"
  }
  ```
- Response:
  ```json
  {
    "success": true,
    "message": "Student registered successfully",
    "student_id": "S1234"
  }
  ```

### Login Student
- URL: `http://localhost/backend/login_student.php`
- Method: POST
- Content-Type: application/json
- Description: Authenticates a registered student (must have 'approved' status)
- Body:
  ```json
  {
    "email": "john@example.com",
    "password": "securepassword"
  }
  ```
- Response:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "user": {
      "id": "S1234",
      "fullname": "John Doe",
      "email": "john@example.com",
      "phone": "555-0123",
      "profile": ""
    }
  }
  ```

## Database Schema

### students table
- id (VARCHAR(10), PRIMARY KEY)
- fullname (VARCHAR(100))
- email (VARCHAR(100), UNIQUE)
- phone (VARCHAR(20))
- password (VARCHAR(255), hashed)
- profile (TEXT)

### student_registration table
- id (VARCHAR(10), PRIMARY KEY)
- fullname (VARCHAR(100))
- email (VARCHAR(100), UNIQUE)
- phone (VARCHAR(20))
- password (VARCHAR(255), hashed)
- profile (TEXT)
- registration_date (TIMESTAMP, auto-generated)
- status (ENUM: 'pending', 'approved', 'rejected', default 'approved' on registration)

### proctors table
- Same structure as students

### system_settings table
- id (INT, PRIMARY KEY, default 1)
- maintenance_mode (BOOLEAN)
- registration_open (BOOLEAN)
- allow_satisfaction (BOOLEAN)

## Security Notes

- Passwords are hashed using PHP's password_hash() function
- Input validation is implemented
- CORS headers are set for cross-origin requests (adjust as needed for production)
- In production, use proper authentication and authorization