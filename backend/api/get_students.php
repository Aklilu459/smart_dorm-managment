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

function tableExists(PDO $pdo, string $tableName): bool
{
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?");
    $stmt->execute([$tableName]);
    return (bool) $stmt->fetchColumn();
}

try {
    $search = trim($_GET['search'] ?? '');
    $hasAssignments = tableExists($pdo, 'assignments');
    $hasDorms = tableExists($pdo, 'dorms');

    $baseSql = "SELECT sr.id, sr.fullname, sr.username, sr.email, sr.phone, sr.sex, sr.college, sr.department, sr.year, sr.level, sr.status, sr.registration_date";
    if ($hasAssignments && $hasDorms) {
        $baseSql .= ", COALESCE(CONCAT(a.block_name, ' - ', d.name), 'Not Assigned') AS room";
    } else {
        $baseSql .= ", 'Not Assigned' AS room";
    }

    $baseSql .= " FROM student_registration sr";

    if ($hasAssignments && $hasDorms) {
        $baseSql .= " LEFT JOIN assignments a ON sr.id = a.student_id";
        $baseSql .= " LEFT JOIN dorms d ON a.dorm_id = d.id";
    }

    $params = [];
    $whereSql = '';
    if ($search !== '') {
        $whereSql = " WHERE sr.fullname LIKE :search_fullname OR sr.username LIKE :search_username OR sr.email LIKE :search_email";
        $params[':search_fullname'] = '%' . $search . '%';
        $params[':search_username'] = '%' . $search . '%';
        $params[':search_email'] = '%' . $search . '%';
    }

    $sql = $baseSql . $whereSql . " ORDER BY sr.registration_date DESC LIMIT 8";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'students' => $students]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
