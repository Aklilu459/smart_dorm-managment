<?php
// 1. Headers - ለ React ግንኙነት ወሳኝ ናቸው
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require 'db.php';

// OPTIONS request ከመጣ እዚሁ ይቁም (ለ CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// 2. ዳታውን መቀበል
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// 3. የዳታ ስሞችን ማመሳሰል (ከ React የሚመጡትን)
$fullname = $data['fullname'] ?? $data['fullName'] ?? '';
$email    = $data['email']    ?? '';
$phone    = $data['phone']    ?? $data['phoneNumber'] ?? '';
$password = $data['password'] ?? '';

// 4. መረጃ መሞላቱን ማረጋገጥ
if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email and password are required.']);
    exit;
}

// 5. ደህንነቱ የተጠበቀ Password መፍጠር
$hash = password_hash($password, PASSWORD_DEFAULT);

// 6. አዲስ ID መፍጠር (P0001, P0002...) - Duplicate entry ስህተትን ይከላከላል
$query = "SELECT id FROM proctors WHERE id LIKE 'P%' ORDER BY CAST(SUBSTRING(id, 2) AS UNSIGNED) DESC LIMIT 1";
$result = mysqli_query($conn, $query);
$nextId = 'P0001';

if ($result && mysqli_num_rows($result) > 0) {
    $row = mysqli_fetch_assoc($result);
    $lastId = $row['id']; 
    $lastNumber = (int)substr($lastId, 1); 
    $nextId = 'P' . str_pad($lastNumber + 1, 4, '0', STR_PAD_LEFT);
}

// 7. ወደ ዳታቤዝ ማስገባት (Prepared Statement)
$insertQuery = "INSERT INTO proctors (id, fullname, email, phone, password) VALUES (?, ?, ?, ?, ?)";
$stmt = mysqli_prepare($conn, $insertQuery);

if ($stmt) {
    mysqli_stmt_bind_param($stmt, 'sssss', $nextId, $fullname, $email, $phone, $hash);
    
    if (mysqli_stmt_execute($stmt)) {
        echo json_encode([
            'success' => true, 
            'message' => 'Proctor added successfully!', 
            'proctor_id' => $nextId
        ]);
    } else {
        // የዳታቤዝ ስህተት ካለ (ለምሳሌ Duplicate Email)
        http_response_code(500);
        echo json_encode([
            'success' => false, 
            'message' => 'Database error: ' . mysqli_error($conn)
        ]);
    }
    mysqli_stmt_close($stmt);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Statement failed: ' . mysqli_error($conn)]);
}

mysqli_close($conn);
?>