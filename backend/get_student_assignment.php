<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$studentId = isset($_GET['student_id']) ? trim($_GET['student_id']) : null;

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "dormitory_db";
$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

try {
    if ($studentId) {
        $sql = "SELECT a.id, a.student_id, a.dorm_id, a.assigned_at, sr.fullname AS student_name, d.name AS dorm_name, d.capacity AS dorm_capacity " .
               "FROM assignments a " .
               "LEFT JOIN student_registration sr ON a.student_id = sr.id " .
               "LEFT JOIN dorms d ON a.dorm_id = d.id " .
               "WHERE a.student_id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param('s', $studentId);
    } else {
        $sql = "SELECT a.id, a.student_id, a.dorm_id, a.assigned_at, sr.fullname AS student_name, d.name AS dorm_name, d.capacity AS dorm_capacity " .
               "FROM assignments a " .
               "LEFT JOIN student_registration sr ON a.student_id = sr.id " .
               "LEFT JOIN dorms d ON a.dorm_id = d.id";
        $stmt = $conn->prepare($sql);
    }

    $stmt->execute();
    $result = $stmt->get_result();

    $assignments = [];
    while ($row = $result->fetch_assoc()) {
        $assignments[] = $row;
    }

    echo json_encode(['success' => true, 'assignments' => $assignments]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}

$conn->close();
