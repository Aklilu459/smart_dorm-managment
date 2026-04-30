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

$proctor_id = isset($_GET['proctor_id']) ? $_GET['proctor_id'] : '';

if (empty($proctor_id)) {
    echo json_encode(['success' => false, 'message' => 'Proctor ID is required']);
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
    $sql = "SELECT pr.*, sr.fullname as student_name, sr.id as student_id 
            FROM proctor_reports pr 
            LEFT JOIN student_registration sr ON pr.student_id = sr.id 
            WHERE pr.proctor_id = ? 
            ORDER BY pr.created_at DESC";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $proctor_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $reports = [];
    while ($row = $result->fetch_assoc()) {
        $reports[] = $row;
    }

    echo json_encode(['success' => true, 'reports' => $reports]);
    $stmt->close();

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}

$conn->close();
?>