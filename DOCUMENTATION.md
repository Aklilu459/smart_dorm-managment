node_modules/
dormitorytwo/dist/
*.log
.DS_Store
.env# SmartDorm Full-Stack Documentation

## 1. Project Overview

SmartDorm is a full-stack dormitory management system that combines a PHP/MySQL backend with a React + Vite frontend. It supports student registration, authentication, dormitory/block management, proctor reporting, announcements, feedback, and administrative workflows.

This documentation covers:
- Project objectives
- System architecture
- Technology stack
- Setup instructions for backend and frontend
- API and UI workflows
- Deployment advice
- References and next steps

---

## 2. Objectives

The primary goals of SmartDorm are:
- Provide a centralized dormitory management platform for students, proctors, and administrators.
- Enable secure registration and login for student users.
- Manage dormitory blocks, room assignments, and proctor oversight.
- Facilitate communication through announcements and feedback.
- Offer a modern frontend experience built with React and Bootstrap.
- Use a lightweight PHP backend with a MySQL database for data persistence.

---

## 3. System Architecture

SmartDorm is organized into two main tiers:

### Backend
- Implemented in PHP
- Runs on Apache / XAMPP
- Uses MySQL for database persistence
- Provides REST-style API endpoints for authentication, user management, reporting, and administrative actions

### Frontend
- Implemented in React using Vite for development
- Uses React Router for navigation
- Uses Bootstrap and React Bootstrap for responsive UI
- Communicates with the backend via Axios HTTP requests

### Deployment Flow
- Frontend served independently by Vite during development, or built and deployed to a static hosting environment
- Backend served by a PHP-enabled web server, typically Apache via XAMPP
- Frontend interacts with backend APIs on `http://localhost/backend/*`

---

## 4. Technology Stack

### Backend
- PHP
- MySQL
- Apache (XAMPP recommended)
- JSON API

### Frontend
- React 18
- Vite
- Axios
- React Router DOM
- Bootstrap 5
- React Bootstrap

### Development Tools
- Code editor: VS Code
- Package manager: npm
- Local PHP web server: XAMPP
- Browser for testing: Chrome / Edge / Firefox

---

## 5. Backend Details

### 5.1 Folder Structure

`backend/`
- `config.php` — database connection settings
- `db.php` — database helper functions
- `create_database.php` — creates application database and tables
- `init.sql` — initial database creation SQL script
- `notifications.sql` — notifications table script
- `register_student.php`, `login_student.php`, `login_admin.php`, `login_proctor.php` — authentication routes
- `add_block.php`, `assign_student_to_dorm.php`, `unassign_student.php`, `delete_student.php` — management API routes
- `list_students.php`, `list_blocks.php`, `list_dorms.php` — data retrieval endpoints
- `add_proctor_report.php`, `list_proctor_reports.php`, `list_proctor_reports_by_proctor.php` — reporting APIs
- `send_feedback.php`, `list_feedback.php`, `list_student_feedback.php`, `respond_feedback.php` — feedback support
- `notifications.php` — notifications API
- `forgot_password.php`, `reset_password.php`, `verify_reset_token.php` — password reset workflow

### 5.2 API Endpoints

The backend exposes endpoints in `backend/` with JSON request and response formats. Example endpoints:

- `create_database.php` — Initialize schema and tables
- `register_student.php` — Register a new student
- `login_student.php` — Student login
- `login_proctor.php` — Proctor login
- `login_admin.php` — Admin login
- `list_students.php` — Retrieve student list
- `list_blocks.php` — Retrieve dormitory blocks
- `list_dorms.php` — Retrieve dormitory records
- `approve_student.php` — Approve pending students
- `assign_student_to_dorm.php` — Assign student to a dorm block
- `unassign_student.php` — Remove student assignment
- `list_proctor_reports.php` — Retrieve all reports
- `send_feedback.php` — Submit feedback
- `notifications.php` — Retrieve notifications

### 5.3 Database Schema

Key tables include:

#### `students`
- `id` VARCHAR(10) PRIMARY KEY
- `fullname` VARCHAR(100)
- `email` VARCHAR(100) UNIQUE
- `phone` VARCHAR(20)
- `password` VARCHAR(255)
- `profile` TEXT

#### `student_registration`
- `id` VARCHAR(10) PRIMARY KEY
- `fullname` VARCHAR(100)
- `email` VARCHAR(100) UNIQUE
- `phone` VARCHAR(20)
- `password` VARCHAR(255)
- `profile` TEXT
- `registration_date` TIMESTAMP
- `status` ENUM('pending','approved','rejected')

#### `proctors`
- Similar structure to `students`

#### `system_settings`
- `id` INT PRIMARY KEY DEFAULT 1
- `maintenance_mode` BOOLEAN
- `registration_open` BOOLEAN
- `allow_satisfaction` BOOLEAN

### 5.4 Security and Best Practices

- Passwords are hashed using PHP's `password_hash()`.
- Input data should be validated on both frontend and backend.
- CORS headers are enabled for frontend-backend communication; verify allowed origins for production.
- For production, add authentication tokens and session management.
- Use HTTPS for deployed environments.

---

## 6. Frontend Details

### 6.1 Project Structure

`dormitorytwo/`
- `src/App.jsx` — application root and routing container
- `src/main.jsx` — React application entry point
- `src/App.css` and `src/index.css` — global styling
- `src/components/` — reusable UI components
- `src/components/authentication/` — login, register, forgot password, reset password
- `src/components/footer/` — footer components
- `src/components/navbar/` — header and navigation components
- `src/components/pages/` — page views such as Home, About, Contact, Admin Dashboard, etc.
- `src/utils/api.js` — API helper functions using Axios
- `src/utils/validation.js` — form validation helpers
- `src/assets/` — static media assets

### 6.2 Startup Commands

From `dormitorytwo/`:
- `npm install` — install dependencies
- `npm run dev` — start the Vite development server
- `npm run build` — create a production build
- `npm run preview` — preview the production build locally

### 6.3 Frontend Workflow

- User interactions trigger React component events.
- Axios sends HTTP requests to backend endpoints under `http://localhost/backend/`.
- Backend returns JSON responses.
- The UI updates based on response success or failure.
- Form validation prevents bad data from being submitted.

### 6.4 Routing and Pages

The frontend uses `react-router-dom` to render pages such as:
- Login
- Register
- Forgot Password
- Reset Password
- Home
- About
- Contact
- Admin Dashboard
- Student dashboard / profile pages

### 6.5 Styling

- Bootstrap 5 ensures responsive layout and mobile-friendly design.
- Custom CSS modules are used for page-specific styles.
- React Bootstrap components provide UI consistency.

---

## 7. Development Setup

### 7.1 Backend Setup

1. Install XAMPP from https://www.apachefriends.org/
2. Start Apache and MySQL in XAMPP Control Panel.
3. Copy the `backend/` folder into the XAMPP `htdocs` directory.
4. Open a browser and navigate to:
   - `http://localhost/backend/create_database.php`
5. Confirm that the database and tables were created.
6. Optionally inspect or import `backend/init.sql` or `backend/notifications.sql` in phpMyAdmin.

### 7.2 Frontend Setup

1. Open a terminal at `dormitorytwo/`.
2. Run `npm install`.
3. Start the dev server with `npm run dev`.
4. Open `http://localhost:5173/` in your browser.

### 7.3 Full Stack Execution

1. Start the backend server through XAMPP.
2. Start the frontend server using Vite.
3. Ensure the frontend HTTP client points to the correct backend base URL.
4. Use the React UI to register and login students.

---

## 8. System Workflow

### 8.1 Student Registration Flow

1. Student submits the registration form in React.
2. Frontend validates inputs and sends a POST request to `backend/register_student.php`.
3. Backend creates a new record in `student_registration` with `status`.
4. Student receives confirmation and may be approved by admin.

### 8.2 Login Flow

1. Student, proctor or admin fills login form.
2. Frontend sends credentials to the appropriate endpoint.
3. Backend validates credentials and returns JSON success/failure.
4. UI stores user session state and navigates to the dashboard.

### 8.3 Dorm Assignment Flow

1. Admin selects a student and block.
2. Frontend sends assignment request to `assign_student_to_dorm.php`.
3. Backend updates dorm assignment records.
4. The system returns the updated assignment state.

### 8.4 Feedback and Reports

- Students can submit feedback using frontend forms.
- Proctors can submit reports to the backend.
- Admins can list and respond to feedback.

---

## 9. Deployment and Production Notes

### Backend

- Use a PHP-capable web host or Docker container.
- Configure the database connection in `backend/config.php`.
- Secure sensitive configuration values using environment variables.
- Disable verbose error display in production.

### Frontend

- Run `npm run build` to create production assets.
- Deploy the build folder to a static host or web server.
- If serving frontend and backend from the same origin, adjust API base URLs accordingly.

### Security

- Enforce HTTPS.
- Add CSRF protection for state-changing endpoints.
- Add JWT/session authentication for protected routes.
- Limit access to admin and proctor endpoints.

---

## 10. References

- XAMPP: https://www.apachefriends.org/
- React: https://react.dev/
- Vite: https://vitejs.dev/
- Bootstrap: https://getbootstrap.com/
- React Router: https://reactrouter.com/
- Axios: https://axios-http.com/

## 11. Next Steps / Improvements

- Add role-based authentication and token management.
- Implement a proper API gateway or backend router.
- Add unit and integration tests for frontend and backend.
- Add UI pages for proctor and admin dashboards.
- Build a production deployment pipeline.
- Improve database normalization and use foreign keys.
- Add user profile editing and image upload handling.

---

## 12. Existing Project Notes

- A backend-specific README exists at `backend/README.md`.
- Frontend package metadata is in `dormitorytwo/package.json`.
- The project currently uses local development setup with XAMPP and Vite.
