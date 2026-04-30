<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once 'db.php';

try {
    $stmt = $pdo->prepare(
        "SELECT n.id, n.subject AS title, n.message AS content, n.created_at AS date, n.sender_role, n.sender_id, n.receiver_role, n.receiver_id, n.priority, n.status " .
        "FROM notifications n " .
        "WHERE n.category = 'announcement' " .
        "ORDER BY n.created_at DESC"
    );
    $stmt->execute();
    $announcements = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'announcements' => $announcements,
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Failed to load announcements: ' . $e->getMessage(),
    ]);
}
