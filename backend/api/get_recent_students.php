<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

require_once __DIR__ . '/../config.php';

try {
    $search = trim($_GET['search'] ?? '');
    $params = [];

    $sql = "SELECT sr.id, sr.fullname, sr.username, sr.email, sr.phone, sr.sex, sr.college, sr.department, sr.year, sr.level, sr.status, sr.registration_date, 'Not Assigned' AS room FROM student_registration sr";

    if ($search !== '') {
        $sql .= " WHERE sr.fullname LIKE :search_fullname OR sr.username LIKE :search_username OR sr.email LIKE :search_email";
        $params[':search_fullname'] = '%' . $search . '%';
        $params[':search_username'] = '%' . $search . '%';
        $params[':search_email'] = '%' . $search . '%';
    }

    $sql .= " ORDER BY sr.registration_date DESC LIMIT 8";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'students' => $students], JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
