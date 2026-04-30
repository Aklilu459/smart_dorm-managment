<?php
// Update the admin password to a fresh bcrypt hash for admin1234
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "dormitory_db";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$newHash = password_hash('admin1234', PASSWORD_DEFAULT);
$sql = "UPDATE admins SET password='" . $conn->real_escape_string($newHash) . "' WHERE email='admin@gmail.com'";
if ($conn->query($sql) === TRUE) {
    echo "Password updated successfully\n";
} else {
    echo "Error updating password: " . $conn->error . "\n";
}
$conn->close();
?>