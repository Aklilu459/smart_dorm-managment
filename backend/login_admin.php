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
    echo json_encode(['error' => 'Method not allowed', 'method' => $_SERVER['REQUEST_METHOD']]);
    exit;
}

// Database configuration
require 'db.php';

// Get POST data
$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON data']);
    exit;
}

// Validate required fields
if (!isset($data['password'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Password is required']);
    exit;
}

// Sanitize inputs
$identifier = null;
if (isset($data['identifier'])) {
    $identifier = trim($data['identifier']);
} elseif (isset($data['email'])) {
    $identifier = trim($data['email']);
}
$password = $data['password'];

if (!$identifier) {
    http_response_code(400);
    echo json_encode(['error' => 'Identifier or email is required']);
    exit;
}

// Check if admin exists by email or ID
$stmt = $pdo->prepare("SELECT id, fullname, email, phone, password, profile, role FROM admins WHERE email = ? OR id = ?");
$stmt->execute([$identifier, $identifier]);
$admin = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$admin) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid admin credentials']);
    exit;
}

// Verify password
if (!password_verify($password, $admin['password'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid admin password']);
    exit;
}

// Remove password from response
unset($admin['password']);

// Successful login
echo json_encode([
    'success' => true,
    'message' => 'Admin login successful',
    'admin' => $admin
]);
?>