<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "dormitory_db";
$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

try {
    // Get all dorms with current occupancy
    $sql = "SELECT d.id, d.name, d.capacity, d.location,
                   COUNT(a.student_id) as occupied
            FROM dorms d
            LEFT JOIN assignments a ON d.id = a.dorm_id
            GROUP BY d.id, d.name, d.capacity, d.location
            ORDER BY d.name";
    
    $result = $conn->query($sql);
    $dorms = [];
    
    while ($row = $result->fetch_assoc()) {
        $dorms[] = [
            'id' => $row['id'],
            'name' => $row['name'],
            'capacity' => (int)$row['capacity'],
            'occupied' => (int)$row['occupied'],
            'available' => (int)$row['capacity'] - (int)$row['occupied'],
            'location' => $row['location']
        ];
    }

    echo json_encode(['success' => true, 'dorms' => $dorms]);

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}

$conn->close();
?>