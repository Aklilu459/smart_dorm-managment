<?php
require_once 'config.php';
requireMethod('POST');

$data = getJsonInput();
$name = trim($data['name'] ?? '');
$capacity = (int)($data['capacity'] ?? 0);

if (!validateNotEmpty($name) || $capacity <= 0) {
    respondError('Name and valid capacity are required', [], 400);
}

$stmt = $pdo->prepare('INSERT INTO blocks (name, capacity) VALUES (?, ?)');
if ($stmt->execute([$name, $capacity])) {
    respondSuccess(['message' => 'Block added successfully.']);
} else {
    respondError('Failed to add block', [], 500);
}