<?php
require_once 'config.php';
requireMethod('POST');

$data = getJsonInput();
$email = trim($data['email'] ?? '');

if (!validateEmail($email)) {
    respondError('Valid email is required', [], 400);
}

// Check if email exists in admins or students
$stmt = $pdo->prepare('SELECT id FROM admins WHERE email = ? UNION SELECT id FROM student_registration WHERE email = ?');
$stmt->execute([$email, $email]);
$user = $stmt->fetch();

if (!$user) {
    respondError('Email not found', [], 404);
}

// Generate reset token (simplified, in real app use secure token)
$token = bin2hex(random_bytes(32));
$expires = date('Y-m-d H:i:s', strtotime('+1 hour'));

// Insert or update password reset
$stmt = $pdo->prepare('INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE token = ?, expires_at = ?');
$stmt->execute([$email, $token, $expires, $token, $expires]);

// In real app, send email with token
respondSuccess(['message' => 'Password reset link sent to your email.']);
$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

if (!$user) {
    echo json_encode(['message' => 'Email not found.']);
    exit;
}

$token = bin2hex(random_bytes(32));
$expiry = date('Y-m-d H:i:s', strtotime('+1 hour'));

$query = "INSERT INTO password_resets (email, token, expiry) VALUES (?, ?, ?)";
$stmt = mysqli_prepare($conn, $query);
if (!$stmt) {
    echo json_encode(['message' => 'Database error: Unable to prepare insert statement.', 'error' => mysqli_error($conn)]);
    exit;
}

mysqli_stmt_bind_param($stmt, 'sss', $email, $token, $expiry);
if (!mysqli_stmt_execute($stmt)) {
    echo json_encode(['message' => 'Failed to insert token.', 'error' => mysqli_error($conn)]);
    exit;
}

$link = "http://yourdomain.com/reset-password?token=$token";
// mail($email, 'Password Reset', "Click here to reset your password: $link");

echo json_encode(['message' => 'Password reset link has been sent to your email.', 'success' => true]);
