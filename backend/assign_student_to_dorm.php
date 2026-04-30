<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || empty($data['student_id']) || empty($data['dorm_id'])) {
    echo json_encode(['success' => false, 'message' => 'student_id and dorm_id are required']);
    exit;
}

$student_registration_id = $data['student_id'];
$dorm_id = (int)$data['dorm_id'];

/**
 * Ensures a numeric students.id exists for a given student_registration.id.
 * Returns the numeric student id (students.id) to use in assignments.
 */
function ensureNumericStudentId($conn, $registrationId) {
    // Try to find existing students record by registration id
    $stmt = $conn->prepare("SELECT id FROM students WHERE student_identifier = ?");
    $stmt->bind_param("s", $registrationId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        $stmt->close();
        return (int)$row['id'];
    }
    $stmt->close();

    // If missing, try to fetch registration details and create or resolve the student record
    $stmt = $conn->prepare("SELECT fullname, username, department, year FROM student_registration WHERE id = ?");
    $stmt->bind_param("s", $registrationId);
    $stmt->execute();
    $regRes = $stmt->get_result();

    if (!($reg = $regRes->fetch_assoc())) {
        $stmt->close();
        return null;
    }
    $stmt->close();

    $fullname = $reg['fullname'];
    $username = $reg['username'];
    $department = $reg['department'];
    $bach = $reg['year'];

    if (!empty($username)) {
        $dupStmt = $conn->prepare("SELECT id FROM students WHERE username = ?");
        $dupStmt->bind_param("s", $username);
        $dupStmt->execute();
        $dupResult = $dupStmt->get_result();
        if ($existing = $dupResult->fetch_assoc()) {
            $dupStmt->close();
            $updateStmt = $conn->prepare("UPDATE students SET student_identifier = ? WHERE id = ?");
            $updateStmt->bind_param("si", $registrationId, $existing['id']);
            $updateStmt->execute();
            $updateStmt->close();
            return (int)$existing['id'];
        }
        $dupStmt->close();
    }

    $insert = $conn->prepare("INSERT INTO students (name, student_identifier, username, department, bach) VALUES (?, ?, ?, ?, ?)");
    $insert->bind_param("sssss", $fullname, $registrationId, $username, $department, $bach);
    if (!$insert->execute()) {
        if ($conn->errno === 1062 && stripos($conn->error, 'username') !== false) {
            $insert->close();
            $dupStmt = $conn->prepare("SELECT id FROM students WHERE username = ?");
            $dupStmt->bind_param("s", $username);
            $dupStmt->execute();
            $dupResult = $dupStmt->get_result();
            if ($existing = $dupResult->fetch_assoc()) {
                $dupStmt->close();
                $updateStmt = $conn->prepare("UPDATE students SET student_identifier = ? WHERE id = ?");
                $updateStmt->bind_param("si", $registrationId, $existing['id']);
                $updateStmt->execute();
                $updateStmt->close();
                return (int)$existing['id'];
            }
        }
        $insert->close();
        return null;
    }
    $newId = $insert->insert_id;
    $insert->close();

    return $newId;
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

$student_id = ensureNumericStudentId($conn, $student_registration_id);
if (!$student_id) {
    echo json_encode(['success' => false, 'message' => 'Student record not found or could not be created']);
    $conn->close();
    exit;
}

try {
    // Check if student is already assigned
    $check_stmt = $conn->prepare("SELECT id FROM assignments WHERE student_id = ?");
    $check_stmt->bind_param("i", $student_id);
    $check_stmt->execute();
    $check_result = $check_stmt->get_result();
    
    if ($check_result->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'Student is already assigned to a dorm']);
        $check_stmt->close();
        $conn->close();
        exit;
    }
    $check_stmt->close();

    // Check if dorm has available space
    $capacity_stmt = $conn->prepare("SELECT d.capacity, COUNT(a.student_id) as occupied 
                                     FROM dorms d 
                                     LEFT JOIN assignments a ON d.id = a.dorm_id 
                                     WHERE d.id = ? 
                                     GROUP BY d.id, d.capacity");
    $capacity_stmt->bind_param("i", $dorm_id);
    $capacity_stmt->execute();
    $capacity_result = $capacity_stmt->get_result();
    $capacity_row = $capacity_result->fetch_assoc();
    
    if ($capacity_row['occupied'] >= $capacity_row['capacity']) {
        echo json_encode(['success' => false, 'message' => 'Dorm is at full capacity']);
        $capacity_stmt->close();
        $conn->close();
        exit;
    }
    $capacity_stmt->close();

    // Assign student to dorm
    $stmt = $conn->prepare("INSERT INTO assignments (student_id, dorm_id) VALUES (?, ?)");
    $stmt->bind_param("ii", $student_id, $dorm_id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Student assigned to dorm successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to assign student to dorm']);
    }
    
    $stmt->close();

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}

$conn->close();
?>