<?php
// config.example.php
// Copy this file to config.php (config.php is git-ignored) and adjust the
// database settings below if your MySQL setup differs from XAMPP defaults.

$DB_HOST = 'localhost';
$DB_USER = 'root';
$DB_PASS = '';               // XAMPP default is an empty password
$DB_NAME = 'smartdormitory_db';

// ---------------------------------------------------------------------------
// Headers / CORS
// ---------------------------------------------------------------------------
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Keep PHP warnings out of the JSON output
ini_set('display_errors', '0');
error_reporting(E_ALL);

// ---------------------------------------------------------------------------
// Response helpers
// ---------------------------------------------------------------------------
function respondJson(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function respondSuccess(array $data = [], string $message = 'OK', int $status = 200): void
{
    respondJson(array_merge(['success' => true, 'message' => $message], $data), $status);
}

function respondError(string $message, array $extra = [], int $status = 400): void
{
    respondJson(array_merge(['success' => false, 'error' => $message, 'message' => $message], $extra), $status);
}

// ---------------------------------------------------------------------------
// Request helpers
// ---------------------------------------------------------------------------
function requireMethod(string $method): void
{
    if (strtoupper($_SERVER['REQUEST_METHOD'] ?? '') !== strtoupper($method)) {
        respondError('Method not allowed', [], 405);
    }
}

function getJsonInput(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '', true);
    if (!is_array($data)) {
        $data = $_POST ?: [];
    }
    return $data;
}

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------
function validateNotEmpty($value): bool
{
    return is_string($value) ? trim($value) !== '' : !empty($value);
}

function validateEmail($email): bool
{
    return is_string($email) && filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function validatePassword($password, int $minLength = 6): bool
{
    return is_string($password) && strlen($password) >= $minLength;
}

// ---------------------------------------------------------------------------
// Database connections (both PDO and mysqli are used by different scripts)
// ---------------------------------------------------------------------------
try {
    $pdo = new PDO(
        "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]
    );
} catch (PDOException $e) {
    respondError('Database connection failed', [], 500);
}

mysqli_report(MYSQLI_REPORT_OFF);
$conn = @mysqli_connect($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
if ($conn) {
    mysqli_set_charset($conn, 'utf8mb4');
}
