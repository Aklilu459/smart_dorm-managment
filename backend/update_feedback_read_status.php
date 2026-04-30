<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit(0);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || !isset($data['feedback_id']) || !isset($data['is_read'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'feedback_id and is_read required']);
    exit;
}

$feedbackId = intval($data['feedback_id']);
$isRead = (int)($data['is_read'] ? 1 : 0);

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

$stmt = $conn->prepare("UPDATE feedback_requests SET is_read = ? WHERE id = ?");
$stmt->bind_param("ii", $isRead, $feedbackId);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Updated read status']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to update read status']);
}

$stmt->close();
$conn->close();
?>