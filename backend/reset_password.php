<?php
require_once 'config.php';
requireMethod('POST');

$data = getJsonInput();
$token = trim($data['token'] ?? '');
$newPassword = $data['newPassword'] ?? '';

if (!validateNotEmpty($token) || !validatePassword($newPassword, 6)) {
    respondError('Valid token and password (min 6 chars) are required', [], 400);
}

$stmt = $pdo->prepare('SELECT email FROM password_resets WHERE token = ? AND expires_at > NOW()');
$stmt->execute([$token]);
$reset = $stmt->fetch();

if (!$reset) {
    respondError('Invalid or expired token', [], 400);
}

$email = $reset['email'];
$passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);

// Update password in admins or students
$updated = false;
$stmt = $pdo->prepare('UPDATE admins SET password = ? WHERE email = ?');
if ($stmt->execute([$passwordHash, $email])) {
    $updated = true;
}
$stmt = $pdo->prepare('UPDATE student_registration SET password = ? WHERE email = ?');
if ($stmt->execute([$passwordHash, $email])) {
    $updated = true;
}

if ($updated) {
    // Delete the reset token
    $stmt = $pdo->prepare('DELETE FROM password_resets WHERE token = ?');
    $stmt->execute([$token]);
    respondSuccess(['message' => 'Password reset successfully.']);
} else {
    respondError('Failed to reset password', [], 500);
}

