<?php
require 'db.php';

header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);
$proctor_id = $data['proctor_id'];
$report = $data['report'];

if (!$proctor_id || !$report) {
    echo json_encode(['message' => 'All fields are required.']);
    exit;
}

$query = "INSERT INTO proctor_reports (proctor_id, report) VALUES (?, ?)";
$stmt = mysqli_prepare($conn, $query);
mysqli_stmt_bind_param($stmt, 'is', $proctor_id, $report);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode(['message' => 'Proctor report added successfully.']);
} else {
    echo json_encode(['message' => 'Failed to add proctor report.']);
}
mysqli_stmt_close($stmt);
$conn->close();
?>