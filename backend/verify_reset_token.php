<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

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

// Get POST data
$input = json_decode(file_get_contents('php://input'), true);
$token = isset($input['token']) ? trim($input['token']) : '';

if (empty($token)) {
    http_response_code(400);
    echo json_encode(['error' => 'Reset token is required']);
    exit;
}

// Check token across all user tables
$tables = ['student_registration', 'proctors', 'admins'];
$user = null;

foreach ($tables as $table) {
    $sql = "SELECT id, fullname, email FROM $table
            WHERE reset_token = ? AND token_expiry > NOW()";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $token);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();
        $user['table'] = $table;
        break;
    }
}

if (!$user) {
    echo json_encode(['success' => false, 'error' => 'Invalid or expired reset token']);
    exit;
}

echo json_encode(['success' => true, 'message' => 'Token is valid']);

$conn->close();
?>