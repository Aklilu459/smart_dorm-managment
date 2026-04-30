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
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "dormitory_db";
$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

// Get POST data
$input = json_decode(file_get_contents('php://input'), true);
$feedbackId = isset($input['feedback_id']) ? $input['feedback_id'] : '';
$userType = isset($input['user_type']) ? $input['user_type'] : '';
$userId = isset($input['user_id']) ? $input['user_id'] : '';

if (empty($feedbackId) || empty($userType) || empty($userId)) {
    http_response_code(400);
    echo json_encode(['error' => 'Feedback ID, user type, and user ID are required']);
    exit;
}

// Verify that the user owns this feedback (either sender or recipient)
$sql = "SELECT id FROM feedback_requests
        WHERE id = ? AND ((sender_type = ? AND sender_id = ?) OR (recipient_type = ? AND recipient_id = ?))";
$stmt = $conn->prepare($sql);
$stmt->bind_param("sssss", $feedbackId, $userType, $userId, $userType, $userId);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to verify feedback ownership']);
    exit;
}

$result = $stmt->get_result();
if ($result->num_rows === 0) {
    http_response_code(403);
    echo json_encode(['error' => 'You do not have permission to delete this feedback']);
    exit;
}

// Delete the feedback
$sql = "DELETE FROM feedback_requests WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $feedbackId);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Feedback deleted successfully']);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to delete feedback']);
}

$conn->close();
?>