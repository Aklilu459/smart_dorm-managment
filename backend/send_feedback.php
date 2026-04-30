<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit(0);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!$data ||
    empty($data['sender_type']) ||
    empty($data['sender_id']) ||
    empty($data['recipient_type']) ||
    empty($data['recipient_id']) ||
    empty($data['message'])) {
    http_response_code(400);
    echo json_encode(['error' => 'sender_type, sender_id, recipient_type, recipient_id, and message are required']);
    exit;
}

$subject = isset($data['subject']) ? trim($data['subject']) : 'Feedback Request';
$attachmentUrl = isset($data['attachment_url']) ? trim($data['attachment_url']) : null;
$parentId = isset($data['parent_id']) ? $data['parent_id'] : null;

// Validate sender and recipient types
$validTypes = ['student', 'proctor', 'admin'];
if (!in_array($data['sender_type'], $validTypes) || !in_array($data['recipient_type'], $validTypes)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid sender_type or recipient_type']);
    exit;
}

// Additional validation: Proctors can only send to students and admins, not to other proctors
if ($data['sender_type'] === 'proctor' && $data['recipient_type'] === 'proctor') {
    http_response_code(400);
    echo json_encode(['error' => 'Proctors cannot send feedback to other proctors']);
    exit;
}

require_once 'db.php';

try {
    global $pdo;

    $stmt = $pdo->prepare("
        INSERT INTO notifications (sender_role, sender_id, receiver_role, receiver_id, subject, message, priority, category, parent_id, attachments)
        VALUES (?, ?, ?, ?, ?, ?, 'normal', 'feedback', ?, ?)
    ");

    $attachments = $attachmentUrl ? json_encode([$attachmentUrl]) : null;

    $stmt->execute([
        $data['sender_type'],
        $data['sender_id'],
        $data['recipient_type'],
        $data['recipient_id'],
        $subject,
        $data['message'],
        $parentId,
        $attachments
    ]);

    echo json_encode([
        'success' => true,
        'id' => $pdo->lastInsertId(),
        'message' => 'Feedback sent successfully'
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Could not send feedback', 'details' => $e->getMessage()]);
}
?>