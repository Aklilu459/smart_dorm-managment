<?php
// Migration to add password reset fields to user tables
header('Content-Type: application/json');

$servername = "localhost:3307";
$username = "root";
$password = "";
$dbname = "dormitory_db";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

// Add reset_token and token_expiry to student_registration table
$sql = "ALTER TABLE student_registration
        ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255) NULL,
        ADD COLUMN IF NOT EXISTS token_expiry DATETIME NULL";

if ($conn->query($sql) === TRUE) {
    echo "Student registration table updated successfully<br>";
} else {
    echo "Error updating student registration table: " . $conn->error . "<br>";
}

// Add reset_token and token_expiry to proctors table
$sql = "ALTER TABLE proctors
        ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255) NULL,
        ADD COLUMN IF NOT EXISTS token_expiry DATETIME NULL";

if ($conn->query($sql) === TRUE) {
    echo "Proctors table updated successfully<br>";
} else {
    echo "Error updating proctors table: " . $conn->error . "<br>";
}

// Add reset_token and token_expiry to admins table
$sql = "ALTER TABLE admins
        ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255) NULL,
        ADD COLUMN IF NOT EXISTS token_expiry DATETIME NULL";

if ($conn->query($sql) === TRUE) {
    echo "Admins table updated successfully<br>";
} else {
    echo "Error updating admins table: " . $conn->error . "<br>";
}

$conn->close();
echo "Migration completed successfully";
?>