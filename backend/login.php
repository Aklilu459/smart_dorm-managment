<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

require_once 'config.php';
requireMethod('POST');

try {
    $data = getJsonInput();
    $identifier = trim($data['identifier'] ?? '');
    $password = $data['password'] ?? '';

    // error_log("Login attempt: identifier='$identifier'");

    if (!validateNotEmpty($identifier) || !validateNotEmpty($password)) {
        respondError('Identifier and password are required', [], 400);
    }

    $adminStmt = $pdo->prepare(
        'SELECT *, "admin" AS role FROM admins WHERE email = ? OR id = ? LIMIT 1'
    );
    $adminStmt->execute([$identifier, $identifier]);
    $user = $adminStmt->fetch();

    // error_log('Admin query result: ' . ($user ? json_encode($user) : 'null'));

    if (!$user) {
        $proctorStmt = $pdo->prepare(
            'SELECT *, "proctor" AS role FROM proctors WHERE email = ? OR id = ? LIMIT 1'
        );
        $proctorStmt->execute([$identifier, $identifier]);
        $user = $proctorStmt->fetch();
        // error_log('Proctor query result: ' . ($user ? json_encode($user) : 'null'));
    }

    if (!$user) {
        $studentStmt = $pdo->prepare(
            'SELECT *, "student" AS role FROM student_registration WHERE email = ? OR username = ? OR id = ? LIMIT 1'
        );
        $studentStmt->execute([$identifier, $identifier, $identifier]);
        $user = $studentStmt->fetch();
        // error_log('Student query result: ' . ($user ? json_encode($user) : 'null'));
    }

    if (!$user) {
        respondError('Invalid credentials', [], 401);
    }

    if (!password_verify($password, $user['password'])) {
        respondError('Invalid credentials', [], 401);
    }

    if ($user['role'] === 'student' && ($user['status'] ?? '') !== 'approved') {
        respondError('Your account is pending admin approval. Please wait.', [], 403);
    }

    unset($user['password']);
    respondSuccess(['user' => $user], 'Login successful');
} catch (PDOException $e) {
    logError('Login database error: ' . $e->getMessage());
    respondError('Database query failed', [], 500);
} catch (Throwable $e) {
    logError('Login error: ' . $e->getMessage());
    respondError('An unexpected error occurred', [], 500);
}
