<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || empty($data['student_id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'student_id is required']);
    exit;
}

$studentId = trim($data['student_id']);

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

$stmt = $conn->prepare("DELETE FROM assignments WHERE student_id = ?");
$stmt->bind_param('s', $studentId);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Student unassigned successfully']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to unassign student']);
}

$stmt->close();
$conn->close();
