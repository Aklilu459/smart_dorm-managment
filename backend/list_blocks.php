<?php
require_once 'db.php';

// Use the $conn variable directly
$query = "SELECT * FROM blocks";
$result = mysqli_query($conn, $query);

if ($result) {
    $blocks = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $blocks[] = $row;
    }
    echo json_encode(['success' => true, 'blocks' => $blocks]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to fetch blocks.']);
}

// Close the connection
mysqli_close($conn);
?>