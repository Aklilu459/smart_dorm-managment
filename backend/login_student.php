<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"), true);
$identifier = mysqli_real_escape_string($conn, $data['identifier'] ?? '');
$password   = $data['password'] ?? '';

if (!$identifier || !$password) {
    echo json_encode(["success" => false, "error" => "እባክዎን መለያ እና ፓስወርድ ያስገቡ"]);
    exit;
}

$sql = "SELECT * FROM student_registration WHERE email='$identifier' OR username='$identifier' OR id='$identifier'";
$result = mysqli_query($conn, $sql);
$user = mysqli_fetch_assoc($result);

if ($user) {
    // 1. Check if password matches
    if (password_verify($password, $user['password'])) {
        
        // 2. Check if account is approved
        if ($user['status'] !== 'approved') {
            echo json_encode(["success" => false, "error" => "አካውንትዎ ገና አልጸደቀም። እባክዎ ፕሮክተሩን ያነጋግሩ።"]);
        } else {
            unset($user['password']); 
            echo json_encode(["success" => true, "user" => $user]);
        }
        
    } else {
        echo json_encode(["success" => false, "error" => "የተሳሳተ ኢሜይል/ID ወይም ፓስወርድ"]);
    }
} else {
    echo json_encode(["success" => false, "error" => "ተጠቃሚው አልተገኘም"]);
}
?>