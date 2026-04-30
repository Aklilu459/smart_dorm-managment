<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'OPTIONS':
        // CORS preflight request
        http_response_code(204);
        exit;
    case 'GET':
        if (isset($_GET['incoming'])) {
            getIncomingFeedback();
        } else {
            getNotifications();
        }
        break;
    case 'POST':
        sendNotification();
        break;
    case 'PUT':
        updateNotification();
        break;
    case 'DELETE':
        deleteNotification();
        break;
    case 'PATCH':
        patchNotification();
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getNotifications() {
    global $pdo;

    $userId = $_GET['user_id'] ?? '';
    $role = $_GET['role'] ?? '';
    $search = $_GET['search'] ?? '';
    $category = $_GET['category'] ?? '';
    $status = $_GET['status'] ?? '';
    $priority = $_GET['priority'] ?? '';
    $limit = (int)($_GET['limit'] ?? 50);
    $offset = (int)($_GET['offset'] ?? 0);

    if (!$userId || !$role) {
        http_response_code(400);
        echo json_encode(['error' => 'User ID and role required']);
        return;
    }

    try {
        $whereConditions = [];
        $params = [];

        // Base conditions for user's messages
        if ($role === 'student') {
            // Students only see messages sent TO them (where they are receiver)
            $whereConditions[] = "(n.receiver_id = ? AND n.receiver_role = ?)";
            $params = array_merge($params, [$userId, $role]);
        } else {
            // Admins and Proctors see messages they sent OR received
            $whereConditions[] = "((n.sender_id = ? AND n.sender_role = ?) OR (n.receiver_id = ? AND n.receiver_role = ?) OR (n.receiver_id = 'all' AND n.receiver_role = ?))";
            $params = array_merge($params, [$userId, $role, $userId, $role, $role]);
        }

        // Search filter
        if ($search) {
            $whereConditions[] = "(n.subject LIKE ? OR n.message LIKE ? OR n.sender_id LIKE ?)";
            $params = array_merge($params, ["%$search%", "%$search%", "%$search%"]);
        }

        // Category filter
        if ($category) {
            $whereConditions[] = "n.category = ?";
            $params[] = $category;
        }

        // Status filter
        if ($status) {
            $whereConditions[] = "n.status = ?";
            $params[] = $status;
        }

        // Priority filter
        if ($priority) {
            $whereConditions[] = "n.priority = ?";
            $params[] = $priority;
        }

        $whereClause = implode(' AND ', $whereConditions);

        // Get total count for pagination
        $countStmt = $pdo->prepare("SELECT COUNT(*) as total FROM notifications n WHERE $whereClause");
        $countStmt->execute($params);
        $total = $countStmt->fetch()['total'];

        // Get notifications with sender/receiver info
        $stmt = $pdo->prepare("
            SELECT n.*,
                   CASE
                       WHEN n.sender_role = 'student' THEN s.fullname
                       WHEN n.sender_role = 'proctor' THEN p.fullname
                       WHEN n.sender_role = 'admin' THEN a.fullname
                   END as sender_name,
                   CASE
                       WHEN n.receiver_role = 'student' THEN s2.fullname
                       WHEN n.receiver_role = 'proctor' THEN p2.fullname
                       WHEN n.receiver_role = 'admin' THEN a2.fullname
                   END as receiver_name,
                   CASE
                       WHEN n.parent_id IS NOT NULL THEN 'reply'
                       WHEN n.forwarded_from IS NOT NULL THEN 'forward'
                       ELSE 'original'
                   END as message_type
            FROM notifications n
            LEFT JOIN student_registration s ON n.sender_role = 'student' AND n.sender_id = s.id
            LEFT JOIN proctors p ON n.sender_role = 'proctor' AND n.sender_id = p.id
            LEFT JOIN admins a ON n.sender_role = 'admin' AND n.sender_id = a.id
            LEFT JOIN student_registration s2 ON n.receiver_role = 'student' AND n.receiver_id = s2.id
            LEFT JOIN proctors p2 ON n.receiver_role = 'proctor' AND n.receiver_id = p2.id
            LEFT JOIN admins a2 ON n.receiver_role = 'admin' AND n.receiver_id = a2.id
            WHERE $whereClause
            ORDER BY n.created_at DESC
            LIMIT ? OFFSET ?
        ");
        $params = array_merge($params, [$limit, $offset]);
        $stmt->execute($params);
        $notifications = $stmt->fetchAll();

        echo json_encode([
            'success' => true,
            'notifications' => $notifications,
            'total' => $total,
            'limit' => $limit,
            'offset' => $offset
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to fetch notifications: ' . $e->getMessage()]);
    }
}

function isValidProctor($proctorId) {
    global $pdo;

    $stmt = $pdo->prepare("SELECT id FROM proctors WHERE id = ? LIMIT 1");
    $stmt->execute([$proctorId]);
    return (bool) $stmt->fetch(PDO::FETCH_ASSOC);
}

function sendSmsViaGateway($to, $body) {
    // Example SMS integration template.
    // Configure SMS_API_URL and SMS_API_KEY in your environment or replace these values.
    $smsApiUrl = getenv('SMS_API_URL');
    $smsApiKey = getenv('SMS_API_KEY');
    $smsSender = getenv('SMS_SENDER') ?: 'DormitorySys';

    if (!$smsApiUrl || !$smsApiKey) {
        return null; // No SMS gateway configured
    }

    $payload = json_encode([
        'to' => $to,
        'from' => $smsSender,
        'message' => $body
    ]);

    $ch = curl_init($smsApiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $smsApiKey
    ]);

    $result = curl_exec($ch);
    $error = curl_error($ch);
    curl_close($ch);

    if ($error) {
        error_log('SMS gateway error: ' . $error);
        return null;
    }

    return json_decode($result, true);
}

function getIncomingFeedback() {
    global $pdo;

    $userId = $_GET['user_id'] ?? '';
    $role = $_GET['role'] ?? '';
    $limit = (int)($_GET['limit'] ?? 50);
    $offset = (int)($_GET['offset'] ?? 0);

    if (!$userId || !$role || ($role !== 'admin' && $role !== 'proctor')) {
        http_response_code(400);
        echo json_encode(['error' => 'Valid admin/proctor user ID and role required']);
        return;
    }

    try {
        // Get all feedback sent TO this admin/proctor
        $stmt = $pdo->prepare("
            SELECT n.*,
                   CASE
                       WHEN n.sender_role = 'student' THEN s.fullname
                       WHEN n.sender_role = 'proctor' THEN p.fullname
                       WHEN n.sender_role = 'admin' THEN a.fullname
                   END as sender_name,
                   CASE
                       WHEN n.parent_id IS NOT NULL THEN 'reply'
                       WHEN n.forwarded_from IS NOT NULL THEN 'forward'
                       ELSE 'original'
                   END as message_type
            FROM notifications n
            LEFT JOIN student_registration s ON n.sender_role = 'student' AND n.sender_id = s.id
            LEFT JOIN proctors p ON n.sender_role = 'proctor' AND n.sender_id = p.id
            LEFT JOIN admins a ON n.sender_role = 'admin' AND n.sender_id = a.id
            WHERE n.receiver_role = ? AND (n.receiver_id = ? OR n.receiver_id = 'all')
            ORDER BY n.created_at DESC
            LIMIT ? OFFSET ?
        ");
        $stmt->execute([$role, $userId, $limit, $offset]);
        $feedback = $stmt->fetchAll();

        // Get total count
        $countStmt = $pdo->prepare("
            SELECT COUNT(*) as total
            FROM notifications n
            WHERE n.receiver_role = ? AND (n.receiver_id = ? OR n.receiver_id = 'all')
        ");
        $countStmt->execute([$role, $userId]);
        $total = $countStmt->fetch()['total'];

        echo json_encode([
            'success' => true,
            'feedback' => $feedback,
            'total' => $total,
            'limit' => $limit,
            'offset' => $offset
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to fetch incoming feedback: ' . $e->getMessage()]);
    }
}

function sendNotification() {
    global $pdo;

    $data = json_decode(file_get_contents('php://input'), true);

    $senderRole = $data['sender_role'] ?? '';
    $senderId = $data['sender_id'] ?? '';
    $receiverRole = $data['receiver_role'] ?? '';
    $receiverId = $data['receiver_id'] ?? '';
    $subject = $data['subject'] ?? '';
    $message = $data['message'] ?? '';
    $priority = $data['priority'] ?? 'normal';
    $category = $data['category'] ?? 'message';
    $parentId = $data['parent_id'] ?? null;
    $forwardedFrom = $data['forwarded_from'] ?? null;
    $attachments = $data['attachments'] ?? null;

    if (!$senderRole || !$senderId || !$receiverRole || !$receiverId || !$message) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing required fields']);
        return;
    }

    if ($senderRole === 'proctor' && !isValidProctor($senderId)) {
        http_response_code(401);
        echo json_encode(['error' => 'Unauthorized proctor access']);
        return;
    }

    $notificationPhone = null;
    if ($senderRole === 'proctor' && $receiverRole === 'student') {
        $phoneStmt = $pdo->prepare("SELECT phone_number FROM students WHERE id = ? OR student_identifier = ? LIMIT 1");
        $phoneStmt->execute([$receiverId, $receiverId]);
        $row = $phoneStmt->fetch(PDO::FETCH_ASSOC);
        if ($row && !empty($row['phone_number'])) {
            $notificationPhone = $row['phone_number'];
        } else {
            $fallbackStmt = $pdo->prepare("SELECT phone FROM student_registration WHERE id = ? LIMIT 1");
            $fallbackStmt->execute([$receiverId]);
            $fallbackRow = $fallbackStmt->fetch(PDO::FETCH_ASSOC);
            $notificationPhone = $fallbackRow['phone'] ?? null;
        }
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO notifications (sender_role, sender_id, receiver_role, receiver_id, phone_number, subject, message, priority, category, parent_id, forwarded_from, attachments)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$senderRole, $senderId, $receiverRole, $receiverId, $notificationPhone, $subject, $message, $priority, $category, $parentId, $forwardedFrom, $attachments]);

        if ($senderRole === 'proctor' && $receiverRole === 'student' && $notificationPhone) {
            $smsBody = trim((!empty($subject) ? "{$subject}\n\n" : '') . strip_tags($message) . "\n\nPlease check your dormitory portal for details.");
            sendSmsViaGateway($notificationPhone, $smsBody);
        }

        echo json_encode([
            'success' => true,
            'id' => $pdo->lastInsertId(),
            'message' => 'Notification sent successfully'
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to send notification: ' . $e->getMessage()]);
    }
}

function updateNotification() {
    global $pdo;

    $data = json_decode(file_get_contents('php://input'), true);
    $id = $data['id'] ?? '';
    $updates = [];

    $allowedFields = ['status', 'priority', 'category', 'subject', 'message'];

    foreach ($allowedFields as $field) {
        if (isset($data[$field])) {
            $updates[$field] = $data[$field];
        }
    }

    if (!$id || empty($updates)) {
        http_response_code(400);
        echo json_encode(['error' => 'ID and at least one field to update required']);
        return;
    }

    try {
        $setClause = implode(', ', array_map(fn($field) => "$field = ?", array_keys($updates)));
        $params = array_values($updates);
        $params[] = $id;

        $stmt = $pdo->prepare("UPDATE notifications SET $setClause WHERE id = ?");
        $stmt->execute($params);

        echo json_encode(['success' => true, 'message' => 'Notification updated successfully']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update notification: ' . $e->getMessage()]);
    }
}

function patchNotification() {
    // Alias for update
    updateNotification();
}

function deleteNotification() {
    global $pdo;

    $id = $_GET['id'] ?? '';

    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Notification ID required']);
        return;
    }

    try {
        $stmt = $pdo->prepare("DELETE FROM notifications WHERE id = ?");
        $stmt->execute([$id]);

        echo json_encode(['success' => true, 'message' => 'Notification deleted successfully']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete notification: ' . $e->getMessage()]);
    }
}
?>