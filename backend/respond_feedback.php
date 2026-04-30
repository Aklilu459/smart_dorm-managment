<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['feedback_id']) || !isset($data['response'])) {
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit;
}

$feedback_id = intval($data['feedback_id']);
$response = trim($data['response']);

if (empty($response)) {
    echo json_encode(['success' => false, 'message' => 'Response cannot be empty']);
    exit;
}

try {
    global $pdo;

    // Get the original feedback notification to determine sender/receiver
    $stmt = $pdo->prepare("SELECT sender_role, sender_id, receiver_role, receiver_id, subject FROM notifications WHERE id = ? AND category = 'feedback'");
    $stmt->execute([$feedback_id]);
    $original = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$original) {
        echo json_encode(['success' => false, 'message' => 'Feedback not found']);
        exit;
    }

    // Create a reply notification
    // The responder becomes the sender, and the original sender becomes the receiver
    $replyStmt = $pdo->prepare("
        INSERT INTO notifications (sender_role, sender_id, receiver_role, receiver_id, subject, message, priority, category, parent_id)
        VALUES (?, ?, ?, ?, ?, ?, 'normal', 'feedback', ?)
    ");

    $replySubject = $original['subject'] ? 'Re: ' . $original['subject'] : 'Re: Feedback Request';

    $replyStmt->execute([
        $original['receiver_role'], // Responder's role
        $original['receiver_id'],   // Responder's ID
        $original['sender_role'],   // Original sender's role
        $original['sender_id'],     // Original sender's ID
        $replySubject,
        $response,
        $feedback_id
    ]);

    // Update the original notification status to 'replied'
    $updateStmt = $pdo->prepare("UPDATE notifications SET status = 'replied' WHERE id = ?");
    $updateStmt->execute([$feedback_id]);

    echo json_encode(['success' => true, 'message' => 'Response sent successfully']);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
?>