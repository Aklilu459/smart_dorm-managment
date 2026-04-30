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

require_once 'config.php';

try {
    // Total students
    $stmt = $pdo->query("SELECT COUNT(*) AS total_students FROM student_registration");
    $totalStudents = (int)$stmt->fetchColumn();

    // Total proctors
    $stmt = $pdo->query("SELECT COUNT(*) AS total_proctors FROM proctors");
    $totalProctors = (int)$stmt->fetchColumn();

    // Total rooms
    $stmt = $pdo->query("SELECT COUNT(*) AS total_rooms FROM dorms");
    $totalRooms = (int)$stmt->fetchColumn();

    // Occupied rooms if dorm status is tracked
    $stmt = $pdo->query("SELECT COUNT(*) AS occupied_rooms FROM dorms WHERE status = 'occupied'");
    $occupiedRooms = (int)$stmt->fetchColumn();
    if ($occupiedRooms === 0) {
        $stmt = $pdo->query("SELECT COUNT(DISTINCT dorm_id) AS occupied_rooms FROM assignments");
        $occupiedRooms = (int)$stmt->fetchColumn();
    }

    // Available rooms in dorms
    $stmt = $pdo->query("SELECT COUNT(*) AS available_rooms FROM dorms WHERE status = 'available'");
    $availableRooms = (int)$stmt->fetchColumn();
    if ($availableRooms === 0) {
        $availableRooms = max(0, $totalRooms - $occupiedRooms);
    }

    // Pending requests
    $stmt = $pdo->query("SELECT COUNT(*) AS pending_requests FROM feedback WHERE status = 'pending'");
    $pendingRequests = (int)$stmt->fetchColumn();

    // Active complaints
    $stmt = $pdo->query("SELECT COUNT(*) AS complaints FROM feedback");
    $complaints = (int)$stmt->fetchColumn();

    echo json_encode([
        'success' => true,
        'stats' => [
            'totalStudents' => $totalStudents,
            'availableRooms' => $availableRooms,
            'totalProctors' => $totalProctors,
            'complaints' => $complaints,
            'pendingRequests' => $pendingRequests,
        ]
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
