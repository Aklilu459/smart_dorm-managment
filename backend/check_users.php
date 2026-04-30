<?php
require_once 'config.php';
try {
    $stmt = $pdo->prepare('SELECT password FROM student_registration WHERE email = ?');
    $stmt->execute(['test@example.com']);
    $user = $stmt->fetch();
    echo 'Stored password hash: ' . $user['password'] . "\n";
    echo 'Does password123 verify? ' . (password_verify('password123', $user['password']) ? 'YES' : 'NO') . "\n";
} catch (Exception $e) {
    echo 'Error: ' . $e->getMessage();
}
?>