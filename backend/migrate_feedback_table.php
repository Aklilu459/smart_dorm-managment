<?php
header('Content-Type: text/plain');
error_reporting(E_ALL);
ini_set('display_errors', 1);

include 'db.php';

echo "Starting migration...\n";

try {
    // Check if columns already exist
    $stmt = $pdo->query("DESCRIBE feedback_requests");
    $columns = [];
    while ($row = $stmt->fetch()) {
        $columns[] = $row['Field'];
    }

    $columnsToAdd = [];
    if (!in_array('sender_type', $columns)) $columnsToAdd[] = "ADD COLUMN sender_type ENUM('student', 'proctor', 'admin') DEFAULT 'student'";
    if (!in_array('sender_id', $columns)) $columnsToAdd[] = "ADD COLUMN sender_id VARCHAR(10) DEFAULT NULL";
    if (!in_array('recipient_type', $columns)) $columnsToAdd[] = "ADD COLUMN recipient_type ENUM('student', 'proctor', 'admin') DEFAULT 'proctor'";
    if (!in_array('recipient_id', $columns)) $columnsToAdd[] = "ADD COLUMN recipient_id VARCHAR(10) DEFAULT NULL";
    if (!in_array('subject', $columns)) $columnsToAdd[] = "ADD COLUMN subject VARCHAR(255) DEFAULT NULL";
    if (!in_array('attachment_url', $columns)) $columnsToAdd[] = "ADD COLUMN attachment_url VARCHAR(1024) DEFAULT NULL";
    if (!in_array('is_read', $columns)) $columnsToAdd[] = "ADD COLUMN is_read TINYINT(1) NOT NULL DEFAULT 0";

    if (empty($columnsToAdd)) {
        echo "All columns already exist. Migration not needed.\n";
    } else {
        $sql = "ALTER TABLE feedback_requests " . implode(', ', $columnsToAdd);
        echo "Executing: $sql\n";

        if ($pdo->exec($sql) !== false) {
            echo "Migration completed successfully!\n";
        } else {
            $error = $pdo->errorInfo();
            echo "Error executing migration: " . $error[2] . "\n";
        }
    }

} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}

$pdo = null;
echo "Done.\n";
?>