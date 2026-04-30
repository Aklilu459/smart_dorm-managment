<?php
require_once 'config.php';
requireMethod('GET');

$status = $_GET['status'] ?? null;

if ($status) {
    $stmt = $pdo->prepare('SELECT id, fullname, email, status FROM student_registration WHERE status = ?');
    $stmt->execute([$status]);
} else {
    $stmt = $pdo->query('SELECT id, fullname, email, status FROM student_registration');
}

$students = $stmt->fetchAll(PDO::FETCH_ASSOC);
respondSuccess(['students' => $students]);
