<?php
// db.php
$host = "localhost";
$user = "root";
$pass = ""; 
$dbname = "smartdormitory_db"; // <-- Double check this name matches phpMyAdmin exactly

// Disable standard PHP error output to prevent breaking JSON
mysqli_report(MYSQLI_REPORT_OFF); 

$conn = @mysqli_connect($host, $user, $pass, $dbname);

if (!$conn) {
    header('Content-Type: application/json');
    echo json_encode(["success" => false, "error" => "Database connection failed: " . mysqli_connect_error()]);
    exit;
}

mysqli_set_charset($conn, "utf8mb4");
?>