<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

require_once 'db.php';

try {
    // Total students (approved or all)
    $stmt = $pdo->query("SELECT COUNT(*) AS total_students FROM student_registration");
    $totalStudents = (int)$stmt->fetchColumn();

    // Total proctors
    $stmt = $pdo->query("SELECT COUNT(*) AS total_proctors FROM proctors");
    $totalProctors = (int)$stmt->fetchColumn();

    // Total rooms (dorms)
    $stmt = $pdo->query("SELECT COUNT(*) AS total_rooms FROM dorms");
    $totalRooms = (int)$stmt->fetchColumn();

    // Total blocks (derived from dorm name prefix)
    $stmt = $pdo->query("SELECT COUNT(DISTINCT TRIM(SUBSTRING_INDEX(name, ' - ', 1))) AS total_blocks FROM dorms");
    $totalBlocks = (int)$stmt->fetchColumn();

    // Occupied / available rooms
    $stmt = $pdo->query(
        "SELECT d.id, d.capacity, COUNT(a.student_id) AS occupied " .
        "FROM dorms d " .
        "LEFT JOIN assignments a ON d.id = a.dorm_id " .
        "GROUP BY d.id, d.capacity"
    );

    $occupiedRooms = 0;
    $availableRooms = 0;
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $occupied  = (int)$row['occupied'];
        $capacity  = (int)$row['capacity'];
        if ($occupied > 0) {
            $occupiedRooms += 1;
        }
        if ($occupied < $capacity) {
            $availableRooms += 1;
        }
    }

    // Pending requests (feedback requests pending)
    $stmt = $pdo->query("SELECT COUNT(*) FROM feedback_requests WHERE status = 'pending'");
    $pendingRequests = (int)$stmt->fetchColumn();

    // Unassigned students count
    $stmt = $pdo->query(
        "SELECT COUNT(*) FROM student_registration sr " .
        "LEFT JOIN assignments a ON sr.id = a.student_id " .
        "WHERE a.student_id IS NULL"
    );
    $unassignedStudents = (int)$stmt->fetchColumn();

    echo json_encode([
        'success' => true,
        'stats' => [
            'total_students' => $totalStudents,
            'total_proctors' => $totalProctors,
            'total_rooms' => $totalRooms,
            'total_blocks' => $totalBlocks,
            'occupied_rooms' => $occupiedRooms,
            'available_rooms' => $availableRooms,
            'pending_requests' => $pendingRequests,
            'unassigned_students' => $unassignedStudents,
        ]
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
