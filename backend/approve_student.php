<?php
/**
 * approve_student.php
 * Approves a student registration by updating the status to 'approved'.
 */

require_once 'config.php';

requireMethod('POST');

$input = getJsonInput();

if (!isset($input['id']) || empty(trim($input['id']))) {
    respondError('Student ID is required');
}

$studentId = trim($input['id']);

try {
    $stmt = $pdo->prepare("UPDATE student_registration SET status = 'approved' WHERE id = ?");
    $stmt->execute([$studentId]);

    if ($stmt->rowCount() > 0) {
        respondSuccess(['student_id' => $studentId], 'Student approved successfully');
    } else {
        respondError('Student not found or already approved', [], 404);
    }
} catch (PDOException $e) {
    logError('Database error in approve_student.php: ' . $e->getMessage());
    respondError('Failed to approve student', [], 500);
}
?>