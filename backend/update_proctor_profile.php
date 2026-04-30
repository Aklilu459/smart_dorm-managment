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
if (!$data || empty($data['id']) || empty($data['fullname']) || empty($data['email'])) {
    echo json_encode(['success' => false, 'message' => 'ID, fullname, and email are required']);
    exit;
}

$proctorId = $data['id'];
$fullname = trim($data['fullname']);
$email = trim($data['email']);
$phone = isset($data['phone']) ? trim($data['phone']) : '';
$dormitory = isset($data['dormitory']) ? trim($data['dormitory']) : null;
$currentPassword = isset($data['current_password']) ? $data['current_password'] : '';
$newPassword = isset($data['new_password']) ? $data['new_password'] : null;
$profilePicData = isset($data['profile_pic_data']) ? $data['profile_pic_data'] : null;

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "dormitory_db";
$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

function ensureColumnExists($conn, $table, $column, $definition) {
    $check = $conn->query("SHOW COLUMNS FROM `$table` LIKE '$column'");
    if (!$check) {
        return false;
    }
    if ($check->num_rows === 0) {
        return $conn->query("ALTER TABLE `$table` ADD `$column` $definition");
    }
    return true;
}

function saveProfileImage($base64Data, $proctorId) {
    if (!preg_match('/^data:image\/(png|jpe?g|gif);base64,(.*)$/i', $base64Data, $matches)) {
        return null;
    }

    $ext = strtolower($matches[1]) === 'jpeg' ? 'jpg' : strtolower($matches[1]);
    $data = base64_decode($matches[2]);
    if ($data === false) {
        return null;
    }

    $uploadDir = __DIR__ . '/../uploads/profile_pics';
    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) {
        return null;
    }

    $filename = sprintf('proctor_%s_%s.%s', preg_replace('/[^a-zA-Z0-9_-]/', '', $proctorId), time(), $ext);
    $path = $uploadDir . '/' . $filename;

    if (file_put_contents($path, $data) === false) {
        return null;
    }

    return 'uploads/profile_pics/' . $filename;
}

try {
    // Ensure optional columns exist
    if ($dormitory !== null) {
        ensureColumnExists($conn, 'proctors', 'dormitory', 'VARCHAR(255) DEFAULT NULL');
    }

    // First, get the current proctor data
    $stmt = $conn->prepare("SELECT password, profile FROM proctors WHERE id = ?");
    $stmt->bind_param("s", $proctorId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Proctor not found']);
        $stmt->close();
        $conn->close();
        exit;
    }
    
    $proctor = $result->fetch_assoc();
    $stmt->close();

    $profileUrl = $proctor['profile'];

    // Handle profile picture upload (base64)
    if (!empty($profilePicData)) {
        $saved = saveProfileImage($profilePicData, $proctorId);
        if ($saved) {
            $profileUrl = $saved;
        }
    }

    // If changing password, verify current password
    if ($newPassword) {
        if (empty($currentPassword)) {
            echo json_encode(['success' => false, 'message' => 'Current password is required to change password']);
            $conn->close();
            exit;
        }
        
        if (!password_verify($currentPassword, $proctor['password'])) {
            echo json_encode(['success' => false, 'message' => 'Current password is incorrect']);
            $conn->close();
            exit;
        }
        
        if (strlen($newPassword) < 6) {
            echo json_encode(['success' => false, 'message' => 'New password must be at least 6 characters long']);
            $conn->close();
            exit;
        }
        
        $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

        $updateSql = "UPDATE proctors SET fullname = ?, email = ?, phone = ?, profile = ?, password = ?";
        if ($dormitory !== null) {
            $updateSql .= ", dormitory = ?";
        }
        $updateSql .= " WHERE id = ?";

        $stmt = $conn->prepare($updateSql);

        if ($dormitory !== null) {
            $stmt->bind_param("sssssss", $fullname, $email, $phone, $profileUrl, $hashedPassword, $dormitory, $proctorId);
        } else {
            $stmt->bind_param("ssssss", $fullname, $email, $phone, $profileUrl, $hashedPassword, $proctorId);
        }
    } else {
        // Update without password change
        $updateSql = "UPDATE proctors SET fullname = ?, email = ?, phone = ?, profile = ?";
        if ($dormitory !== null) {
            $updateSql .= ", dormitory = ?";
        }
        $updateSql .= " WHERE id = ?";

        $stmt = $conn->prepare($updateSql);
        if ($dormitory !== null) {
            $stmt->bind_param("ssssss", $fullname, $email, $phone, $profileUrl, $dormitory, $proctorId);
        } else {
            $stmt->bind_param("sssss", $fullname, $email, $phone, $profileUrl, $proctorId);
        }
    }

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Profile updated successfully', 'profile' => $profileUrl]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update profile']);
    }
    
    $stmt->close();

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}

$conn->close();
?>
