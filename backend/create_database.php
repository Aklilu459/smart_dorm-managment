<?php
// Database configuration
$servername = "localhost";
$username = "root"; // Default XAMPP MySQL username
$password = ""; // Default XAMPP MySQL password (empty)
$dbname = "smartdormitory_db";

// Create connection
$conn = new mysqli($servername, $username, $password);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Create database
$sql = "CREATE DATABASE IF NOT EXISTS $dbname";
if ($conn->query($sql) === TRUE) {
    echo "Database created successfully<br>";
} else {
    echo "Error creating database: " . $conn->error . "<br>";
}

// Select the database
$conn->select_db($dbname);

// Create students table
$sql = "CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(10) PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    phone_number VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    profile TEXT
)";

if ($conn->query($sql) === TRUE) {
    echo "Students table created successfully<br>";
} else {
    echo "Error creating students table: " . $conn->error . "<br>";
}

// Create student_registration table

$sql = "CREATE TABLE IF NOT EXISTS student_registration (
    id VARCHAR(10) PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    sex VARCHAR(10),
    college VARCHAR(100),
    department VARCHAR(100),
    year VARCHAR(10),
    level VARCHAR(50),
    password VARCHAR(255) NOT NULL,
    profile TEXT,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending'
)";

if ($conn->query($sql) === TRUE) {
    echo "Student registration table created successfully<br>";
} else {
    echo "Error creating student registration table: " . $conn->error . "<br>";
}

// Create proctors table
$sql = "CREATE TABLE IF NOT EXISTS proctors (
    id VARCHAR(10) PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    profile TEXT
)";

if ($conn->query($sql) === TRUE) {
    echo "Proctors table created successfully<br>";
} else {
    echo "Error creating proctors table: " . $conn->error . "<br>";
}

// Create admins table
$sql = "CREATE TABLE IF NOT EXISTS admins (
    id VARCHAR(10) PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    profile TEXT,
    role ENUM('admin', 'super_admin') DEFAULT 'admin'
)";

if ($conn->query($sql) === TRUE) {
    echo "Admins table created successfully<br>";
} else {
    echo "Error creating admins table: " . $conn->error . "<br>";
}

// Create system_settings table
$sql = "CREATE TABLE IF NOT EXISTS system_settings (
    id INT PRIMARY KEY DEFAULT 1,
    maintenance_mode BOOLEAN DEFAULT FALSE,
    registration_open BOOLEAN DEFAULT TRUE,
    allow_satisfaction BOOLEAN DEFAULT TRUE
)";

if ($conn->query($sql) === TRUE) {
    echo "System settings table created successfully<br>";
} else {
    echo "Error creating system settings table: " . $conn->error . "<br>";
}

// Create proctor_reports table for tracking issues
$sql = "CREATE TABLE IF NOT EXISTS proctor_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    proctor_id VARCHAR(10),
    student_id VARCHAR(10),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)";
if ($conn->query($sql) === TRUE) {
    echo "Proctor reports table created successfully<br>";
} else {
    echo "Error creating proctor reports table: " . $conn->error . "<br>";
}

// Table for student feedback requests
$sql = "CREATE TABLE IF NOT EXISTS feedback_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(10),
    message TEXT,
    status ENUM('pending','handled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)";
if ($conn->query($sql) === TRUE) {
    echo "Feedback requests table created successfully<br>";
} else {
    echo "Error creating feedback table: " . $conn->error . "<br>";
}

// Add response column to feedback_requests if it doesn't exist
$sql = "ALTER TABLE feedback_requests ADD COLUMN IF NOT EXISTS response TEXT, ADD COLUMN IF NOT EXISTS responded_at TIMESTAMP NULL";
if ($conn->query($sql) === TRUE) {
    echo "Feedback response columns added successfully<br>";
} else {
    echo "Error adding feedback response columns: " . $conn->error . "<br>";
}

// Insert default system settings if not exists
$sql = "INSERT IGNORE INTO system_settings (id, maintenance_mode, registration_open, allow_satisfaction) VALUES (1, FALSE, TRUE, TRUE)";
if ($conn->query($sql) === TRUE) {
    echo "Default system settings inserted<br>";
} else {
    echo "Error inserting default settings: " . $conn->error . "<br>";
}

// Insert default admin if not exists
$adminPassword = password_hash('admin1234', PASSWORD_DEFAULT);
$sql = "INSERT IGNORE INTO admins (id, fullname, email, phone, password, profile, role) VALUES ('A0001', 'System Administrator', 'admin@gmail.com', '', '$adminPassword', '', 'admin')";
if ($conn->query($sql) === TRUE) {
    echo "Default admin inserted<br>";
} else {
    echo "Error inserting default admin: " . $conn->error . "<br>";
}

// Create notifications table for messaging system
$sql = "CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_role ENUM('student', 'proctor', 'admin') NOT NULL,
    sender_id VARCHAR(10) NOT NULL,
    receiver_role ENUM('student', 'proctor', 'admin') NOT NULL,
    receiver_id VARCHAR(50) NOT NULL,
    phone_number VARCHAR(20) DEFAULT NULL,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    status ENUM('read', 'unread') DEFAULT 'unread',
    priority ENUM('low', 'normal', 'high', 'urgent') DEFAULT 'normal',
    category ENUM('message', 'announcement', 'complaint', 'report', 'reminder', 'feedback') DEFAULT 'message',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    parent_id INT DEFAULT NULL,
    forwarded_from INT DEFAULT NULL,
    attachments TEXT,
    FOREIGN KEY (parent_id) REFERENCES notifications(id) ON DELETE CASCADE,
    FOREIGN KEY (forwarded_from) REFERENCES notifications(id) ON DELETE SET NULL
)";
if ($conn->query($sql) === TRUE) {
    echo "Notifications table created successfully<br>";
} else {
    echo "Error creating notifications table: " . $conn->error . "<br>";
}

// Add phone_number columns to existing tables if missing
$sql = "ALTER TABLE students ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20)";
if ($conn->query($sql) === TRUE) {
    echo "Students.phone_number column ensured<br>";
} else {
    echo "Error adding phone_number to students: " . $conn->error . "<br>";
}

$sql = "ALTER TABLE notifications ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20)";
if ($conn->query($sql) === TRUE) {
    echo "Notifications.phone_number column ensured<br>";
} else {
    echo "Error adding phone_number to notifications: " . $conn->error . "<br>";
}

// Create blocks table
$createBlocksTable = "CREATE TABLE IF NOT EXISTS blocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('Male', 'Female') NOT NULL,
    floors INT NOT NULL,
    rooms_per_floor INT NOT NULL,
    students_per_room INT NOT NULL
)";

if ($conn->query($createBlocksTable) === TRUE) {
    echo "Blocks table created successfully.";
} else {
    echo "Error creating blocks table: " . $conn->error;
}

$conn->close();

echo "Database setup complete!";
?>