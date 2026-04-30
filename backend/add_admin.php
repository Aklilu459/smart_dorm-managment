<?php
require_once 'config.php';
requireMethod('POST');

$data = getJsonInput();
$fullname = trim($data['fullname'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$password = $data['password'] ?? '';
$role = in_array($data['role'] ?? 'admin', ['admin', 'super_admin'], true) ? $data['role'] : 'admin';

$errors = [];
if (!validateNotEmpty($fullname)) {
    $errors['fullname'] = 'Full name is required.';
}
if (!validateEmail($email)) {
    $errors['email'] = 'Valid email is required.';
}
if (!validatePassword($password, 6)) {
    $errors['password'] = 'Password must be at least 6 characters.';
}

if ($errors) {
    respondError('Validation failed', ['fields' => $errors], 422);
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$lastId = $pdo->query('SELECT id FROM admins ORDER BY id DESC LIMIT 1')->fetchColumn();
$nextId = 'A0001';
if ($lastId && preg_match('/A(\d+)/', $lastId, $match)) {
    $nextId = 'A' . str_pad(intval($match[1]) + 1, 4, '0', STR_PAD_LEFT);
}

$insertStmt = $pdo->prepare(
    'INSERT INTO admins (id, fullname, email, phone, password, profile, role) VALUES (:id, :fullname, :email, :phone, :password, "", :role)'
);
$insertStmt->execute([
    'id' => $nextId,
    'fullname' => $fullname,
    'email' => $email,
    'phone' => $phone,
    'password' => $passwordHash,
    'role' => $role,
]);

respondSuccess(['id' => $nextId], 'Admin created', 201);
