<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'db.php';

$userType = isset($_GET['user_type']) ? $_GET['user_type'] : 'proctor';
$userId = isset($_GET['user_id']) ? $_GET['user_id'] : '';

if (empty($userId)) {
    http_response_code(400);
    echo json_encode(['error' => 'User ID is required']);
    exit;
}

try {
    global $pdo;

    // Build query based on user type - get feedback notifications (category='feedback')
    $whereConditions = ["n.category = 'feedback'"];
    $params = [];

    if ($userType === 'proctor') {
        // Proctors see feedback sent TO them or sent BY them
        $whereConditions[] = "((n.sender_role = 'proctor' AND n.sender_id = ?) OR (n.receiver_role = 'proctor' AND n.receiver_id = ?))";
        $params = [$userId, $userId];
    } elseif ($userType === 'admin') {
        // Admins see feedback sent TO them or sent BY them
        $whereConditions[] = "((n.sender_role = 'admin' AND n.sender_id = ?) OR (n.receiver_role = 'admin' AND n.receiver_id = ?))";
        $params = [$userId, $userId];
    } else {
        // Students see feedback sent by them or sent to them
        $whereConditions[] = "((n.sender_role = 'student' AND n.sender_id = ?) OR (n.receiver_role = 'student' AND n.receiver_id = ?))";
        $params = [$userId, $userId];
    }

    $whereClause = implode(' AND ', $whereConditions);

    $sql = "
        SELECT n.*,
               CASE
                   WHEN n.sender_role = 'student' THEN COALESCE(s.fullname, s.name)
                   WHEN n.sender_role = 'proctor' THEN p.fullname
                   WHEN n.sender_role = 'admin' THEN a.fullname
                   ELSE 'Unknown'
               END as sender_name,
               CASE
                   WHEN n.receiver_role = 'student' THEN COALESCE(sr.fullname, sr.name)
                   WHEN n.receiver_role = 'proctor' THEN pr.fullname
                   WHEN n.receiver_role = 'admin' THEN ar.fullname
                   ELSE 'Unknown'
               END as recipient_name
        FROM notifications n
        LEFT JOIN students s ON n.sender_role = 'student' AND n.sender_id = s.id
        LEFT JOIN proctors p ON n.sender_role = 'proctor' AND n.sender_id = p.id
        LEFT JOIN admins a ON n.sender_role = 'admin' AND n.sender_id = a.id
        LEFT JOIN students sr ON n.receiver_role = 'student' AND n.receiver_id = sr.id
        LEFT JOIN proctors pr ON n.receiver_role = 'proctor' AND n.receiver_id = pr.id
        LEFT JOIN admins ar ON n.receiver_role = 'admin' AND n.receiver_id = ar.id
        WHERE $whereClause
        ORDER BY n.created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    $feedback = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        // Map notification fields to feedback format for compatibility
        $feedbackItem = [
            'id' => $row['id'],
            'sender_type' => $row['sender_role'],
            'sender_id' => $row['sender_id'],
            'recipient_type' => $row['receiver_role'],
            'recipient_id' => $row['receiver_id'],
            'subject' => $row['subject'],
            'message' => $row['message'],
            'status' => $row['status'],
            'created_at' => $row['created_at'],
            'sender_name' => $row['sender_name'],
            'recipient_name' => $row['recipient_name'],
            'parent_id' => $row['parent_id']
        ];
        $feedback[] = $feedbackItem;
    }

    echo json_encode(['success' => true, 'feedback' => $feedback]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>