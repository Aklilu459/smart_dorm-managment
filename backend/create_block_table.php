<?php

require_once 'db.php';

// SQL to create the blocks table
$sql = "CREATE TABLE IF NOT EXISTS blocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('Male', 'Female') NOT NULL,
    floors INT NOT NULL,
    rooms_per_floor INT NOT NULL,
    students_per_room INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)";

if (mysqli_query($conn, $sql)) {
    echo json_encode(["success" => true, "message" => "Blocks table created successfully."]);
} else {
    echo json_encode(["success" => false, "message" => "Error creating table: " . mysqli_error($conn)]);
}

mysqli_close($conn);
?>