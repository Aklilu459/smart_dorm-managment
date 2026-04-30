CREATE TABLE IF NOT EXISTS blocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('Male', 'Female') NOT NULL,
    floors INT NOT NULL,
    rooms_per_floor INT NOT NULL,
    students_per_room INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);