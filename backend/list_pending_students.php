<?php
/**
 * list_pending_students.php
 * Returns all students whose registration status is pending.
 */

require_once 'config.php';
requireMethod('GET');

try {
    $stmt = $pdo->prepare("SELECT * FROM student_registration WHERE status = 'pending'");
    $stmt->execute();
    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    respondSuccess(['students' => $students], 'Pending students fetched successfully');
} catch (PDOException $e) {
    logError('List pending students database error: ' . $e->getMessage());
    respondError('Failed to fetch pending students', [], 500);
}
?>