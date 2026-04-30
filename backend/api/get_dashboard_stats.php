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

function safeCount(PDO $pdo, string $sql, array $params = []): int
{
    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return (int) $stmt->fetchColumn();
    } catch (PDOException $e) {
        return 0;
    }
}

try {
    $hasRooms = tableExists($pdo, 'rooms');
    $hasDorms = tableExists($pdo, 'dorms');
    $hasFeedback = tableExists($pdo, 'feedback');
    $hasAssignments = tableExists($pdo, 'assignments');

    $totalStudents = safeCount($pdo, 'SELECT COUNT(*) FROM student_registration');
    $totalProctors = safeCount($pdo, 'SELECT COUNT(*) FROM proctors');

    $totalRooms = 0;
    $availableRooms = 0;
    $occupiedRooms = 0;

    if ($hasRooms) {
        $totalRooms = safeCount($pdo, "SELECT COUNT(*) FROM rooms");
        $availableRooms = safeCount($pdo, "SELECT COUNT(*) FROM rooms WHERE status = 'available'");
        $occupiedRooms = safeCount($pdo, "SELECT COUNT(*) FROM rooms WHERE status = 'occupied'");
    } elseif ($hasDorms) {
        $totalRooms = safeCount($pdo, "SELECT COUNT(*) FROM dorms");
        $availableRooms = safeCount($pdo, "SELECT COUNT(*) FROM dorms WHERE status = 'available'");
        $occupiedRooms = safeCount($pdo, "SELECT COUNT(*) FROM dorms WHERE status = 'occupied'");
    }

    if ($availableRooms === 0 && $totalRooms > 0) {
        $availableRooms = max(0, $totalRooms - $occupiedRooms);
    }

    if ($occupiedRooms === 0 && $hasAssignments) {
        $occupiedRooms = safeCount($pdo, "SELECT COUNT(DISTINCT dorm_id) FROM assignments");
    }

    $pendingRequests = $hasFeedback ? safeCount($pdo, "SELECT COUNT(*) FROM feedback WHERE status = 'pending'") : 0;
    $complaints = $hasFeedback ? safeCount($pdo, "SELECT COUNT(*) FROM feedback") : 0;

    $unassignedStudents = 0;
    if ($hasAssignments) {
        $unassignedStudents = safeCount($pdo, "SELECT COUNT(*) FROM student_registration sr LEFT JOIN assignments a ON sr.id = a.student_id WHERE a.student_id IS NULL");
    }

    echo json_encode([
        'success' => true,
        'stats' => [
            'total_students' => $totalStudents,
            'available_rooms' => $availableRooms,
            'occupied_rooms' => $occupiedRooms,
            'total_proctors' => $totalProctors,
            'complaints' => $complaints,
            'pending_requests' => $pendingRequests,
            'unassigned_students' => $unassignedStudents,
            'total_rooms' => $totalRooms,
        ],
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
