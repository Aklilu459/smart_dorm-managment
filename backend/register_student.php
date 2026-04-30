<?php
require_once 'config.php';
requireMethod('POST');

$data = getJsonInput();

$fullname = trim($data['fullname'] ?? '');
$username = trim($data['username'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$sex = trim($data['sex'] ?? '');
$college = trim($data['college'] ?? '');
$department = trim($data['department'] ?? '');
$year = trim($data['year'] ?? '');
$level = trim($data['level'] ?? '');
$password = $data['password'] ?? '';

$errors = [];
if (!validateNotEmpty($fullname)) {
    $errors['fullname'] = 'Full name is required.';
}
if (!validateNotEmpty($username)) {
    $errors['username'] = 'Username is required.';
}
if (!validateNotEmpty($password)) {
    $errors['password'] = 'Password is required.';
}
if ($email && !validateEmail($email)) {
    $errors['email'] = 'Valid email is required.';
}
if (!validatePassword($password, 6)) {
    $errors['password'] = 'Password must be at least 6 characters.';
}

if ($errors) {
    respondError('Validation failed', ['fields' => $errors], 422);
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

// Check if ID or email already exists
$stmt = $pdo->prepare('SELECT id FROM student_registration WHERE id = ? OR email = ?');
$stmt->execute([$username, $email]);
if ($stmt->fetch()) {
    respondError('ID or Email already exists', [], 409);
}

// Insert into database
$stmt = $pdo->prepare('INSERT INTO student_registration (id, fullname, username, email, phone, sex, college, department, year, level, password) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
if ($stmt->execute([$username, $fullname, $username, $email, $phone, $sex, $college, $department, $year, $level, $passwordHash])) {
    respondSuccess(['message' => 'Successfully registered! Waiting for approval.']);
} else {
    respondError('Registration failed', [], 500);
}