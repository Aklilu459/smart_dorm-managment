<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "dormitory_db";
$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

try {
    // Get students who are not assigned to any dorm
    $sql = "SELECT sr.id, sr.fullname, sr.username, sr.email, sr.phone, sr.sex, sr.college, sr.department, sr.year, sr.level
            FROM student_registration sr
            LEFT JOIN assignments a ON sr.id = a.student_id
            WHERE a.student_id IS NULL AND sr.status = 'approved'
            ORDER BY sr.fullname";
    
    $result = $conn->query($sql);
    $students = [];
    
    while ($row = $result->fetch_assoc()) {
        $students[] = $row;
    }

    echo json_encode(['success' => true, 'students' => $students]);

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}

$conn->close();
?>