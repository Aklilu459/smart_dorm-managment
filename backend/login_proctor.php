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

require 'db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || !isset($data['password'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Password is required']);
    exit;
}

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

$stmt = $pdo->prepare("SELECT id, fullname, email, phone, password, profile, dormitory FROM proctors WHERE email = ? OR id = ?");
$stmt->execute([$identifier, $identifier]);
$proctor = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$proctor) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid proctor credentials']);
    exit;
}

if (!password_verify($password, $proctor['password'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid proctor password']);
    exit;
}

unset($proctor['password']);
$proctor['role'] = 'proctor';
echo json_encode(['success' => true, 'message' => 'Proctor login successful', 'proctor' => $proctor]);
?>