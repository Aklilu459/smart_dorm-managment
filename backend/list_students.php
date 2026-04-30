<?php
require_once 'config.php';
requireMethod('GET');

$status = $_GET['status'] ?? null;

if ($status) {
    $stmt = $pdo->prepare('SELECT * FROM student_registration WHERE status = ? ORDER BY registration_date DESC');
    $stmt->execute([$status]);
} else {
    $stmt = $pdo->query('SELECT * FROM student_registration ORDER BY registration_date DESC');
}

$students = $stmt->fetchAll(PDO::FETCH_ASSOC);
respondSuccess(['students' => $students]);
