<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

require_once 'db.php';

/**
 * Maps a student_registration.id to the numeric students.id (and creates it if missing).
 */
function getNumericStudentId($pdo, $registrationId) {
    // Try existing students record by registration id
    $stmt = $pdo->prepare("SELECT id FROM students WHERE student_identifier = ?");
    $stmt->execute([$registrationId]);
    $row = $stmt->fetch();
    if ($row && isset($row['id'])) {
        return (int)$row['id'];
    }

    // Fetch registration details to create or resolve the student record
    $stmt = $pdo->prepare("SELECT fullname, username, department, year FROM student_registration WHERE id = ?");
    $stmt->execute([$registrationId]);
    $reg = $stmt->fetch();
    if (!$reg) {
        return null;
    }

    // If a student with the same username already exists, reuse that row instead of failing on duplicate key.
    if (!empty($reg['username'])) {
        $UsernameStmt = $pdo->prepare("SELECT id FROM students WHERE username = ?");
        $UsernameStmt->execute([$reg['username']]);
        $existing = $UsernameStmt->fetch();
        if ($existing && isset($existing['id'])) {
            $updateStmt = $pdo->prepare("UPDATE students SET student_identifier = ? WHERE id = ?");
            $updateStmt->execute([$registrationId, $existing['id']]);
            return (int)$existing['id'];
        }
    }

    $insert = $pdo->prepare("INSERT INTO students (name, student_identifier, username, department, bach) VALUES (?, ?, ?, ?, ?)");
    try {
        $insert->execute([
            $reg['fullname'],
            $registrationId,
            $reg['username'],
            $reg['department'],
            $reg['year'],
        ]);
        return (int)$pdo->lastInsertId();
    } catch (PDOException $e) {
        if ($e->errorInfo[1] === 1062 && stripos($e->getMessage(), 'username') !== false) {
            $dupStmt = $pdo->prepare("SELECT id FROM students WHERE username = ?");
            $dupStmt->execute([$reg['username']]);
            if ($existing = $dupStmt->fetch()) {
                $updateStmt = $pdo->prepare("UPDATE students SET student_identifier = ? WHERE id = ?");
                $updateStmt->execute([$registrationId, $existing['id']]);
                return (int)$existing['id'];
            }
        }
        throw $e;
    }
}

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$reset = isset($input['reset']) && filter_var($input['reset'], FILTER_VALIDATE_BOOLEAN);
$maxPerRoom = 6; // Max students per room enforced by policy

try {
    // Optionally clear all assignments (use with care)
    if ($reset) {
        $pdo->beginTransaction();
        $pdo->exec("DELETE FROM assignments");
        $pdo->commit();
    }

    // Fetch all unassigned students (approved only)
    $stmt = $pdo->query(
        "SELECT sr.id, sr.fullname, sr.sex, sr.department, sr.level, sr.email " .
        "FROM student_registration sr " .
        "LEFT JOIN assignments a ON sr.id = a.student_id " .
        "WHERE a.student_id IS NULL AND (sr.status IS NULL OR sr.status = 'approved')"
    );
    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Fetch dorms with current occupancy and determine existing gender/department norms
    $stmt = $pdo->query(
        "SELECT d.id, d.name, d.capacity, " .
        "       COUNT(a.student_id) AS occupied, " .
        "       GROUP_CONCAT(DISTINCT sr.sex) AS genders, " .
        "       GROUP_CONCAT(DISTINCT sr.department) AS departments " .
        "FROM dorms d " .
        "LEFT JOIN assignments a ON d.id = a.dorm_id " .
        "LEFT JOIN student_registration sr ON a.student_id = sr.id " .
        "GROUP BY d.id, d.name, d.capacity"
    );

    $dorms = [];
    $blockUsage = [];

    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $block = trim(explode(' - ', $row['name'])[0] ?? $row['name']);
        $allowedCapacity = min($maxPerRoom, (int)$row['capacity']);
        $occupied = (int)$row['occupied'];
        $available = max(0, $allowedCapacity - $occupied);

        // Determine dorm gender if already occupied
        $genders = array_filter(array_map('trim', explode(',', $row['genders'])));
        $gender = null;
        if (count($genders) === 1) {
            $gender = strtolower($genders[0]);
        }

        $departments = array_filter(array_map('trim', explode(',', $row['departments'])));

        $dorms[$row['id']] = [
            'id' => (int)$row['id'],
            'name' => $row['name'],
            'block' => $block,
            'capacity' => $allowedCapacity,
            'occupied' => $occupied,
            'available' => $available,
            'gender' => $gender,
            'departments' => $departments,
        ];

        if (!isset($blockUsage[$block])) {
            $blockUsage[$block] = 0;
        }
        $blockUsage[$block] += $occupied;
    }

    // Sort students to assign largest groups first (by department + gender)
    $groups = [];
    foreach ($students as $student) {
        $sex = strtolower(trim($student['sex'] ?? '')) ?: 'unknown';
        $dept = trim($student['department'] ?? 'Unknown');
        $groupKey = "$sex||$dept";
        $groups[$groupKey]['students'][] = $student;
        $groups[$groupKey]['sex'] = $sex;
        $groups[$groupKey]['department'] = $dept;
    }

    uasort($groups, function ($a, $b) {
        return count($b['students']) - count($a['students']);
    });

    $assigned = [];
    $unassigned = [];

    $pdo->beginTransaction();

    foreach ($groups as $group) {
        foreach ($group['students'] as $student) {
            // Build candidate rooms
            $candidates = array_filter($dorms, function ($dorm) use ($group) {
                if ($dorm['available'] <= 0) return false;

                // Gender separation: if the dorm already has a gender, require it to match
                if ($dorm['gender'] && $dorm['gender'] !== $group['sex']) {
                    return false;
                }
                return true;
            });

            if (empty($candidates)) {
                $unassigned[] = $student;
                continue;
            }

            // Prefer dorms that already contain the same department
            $preferred = array_filter($candidates, function ($dorm) use ($group) {
                return in_array($group['department'], $dorm['departments'], true);
            });

            $pool = !empty($preferred) ? $preferred : $candidates;

            // Sort by block usage and remaining space
            uasort($pool, function ($a, $b) use ($blockUsage) {
                $blockA = $a['block'];
                $blockB = $b['block'];
                $usageA = $blockUsage[$blockA] ?? 0;
                $usageB = $blockUsage[$blockB] ?? 0;

                if ($usageA !== $usageB) {
                    return $usageA <=> $usageB;
                }
                // Prefer rooms with more available space
                return $b['available'] <=> $a['available'];
            });

            $selectedDorm = reset($pool);
            if (!$selectedDorm) {
                $unassigned[] = $student;
                continue;
            }

                    // Ensure we use the numeric students.id for assignments
            $studentNumericId = getNumericStudentId($pdo, $student['id']);
            if (!$studentNumericId) {
                // If we cannot resolve a numeric student id, skip assignment
                $unassigned[] = $student;
                continue;
            }

            // Persist assignment
            $stmt = $pdo->prepare("INSERT INTO assignments (student_id, dorm_id) VALUES (?, ?)");
            $stmt->execute([$studentNumericId, $selectedDorm['id']]);

            // Update our local caches
            $assigned[] = [
                'student_id' => $student['id'],
                'student_name' => $student['fullname'],
                'dorm_id' => $selectedDorm['id'],
                'dorm_name' => $selectedDorm['name'],
            ];

            // Update dorm bookkeeping
            $dorms[$selectedDorm['id']]['occupied'] += 1;
            $dorms[$selectedDorm['id']]['available'] -= 1;
            if (!$dorms[$selectedDorm['id']]['gender'] && $group['sex'] !== 'unknown') {
                $dorms[$selectedDorm['id']]['gender'] = $group['sex'];
            }
            if (!in_array($group['department'], $dorms[$selectedDorm['id']]['departments'], true)) {
                $dorms[$selectedDorm['id']]['departments'][] = $group['department'];
            }

            // Update block usage
            $blockUsage[$selectedDorm['block']] = ($blockUsage[$selectedDorm['block']] ?? 0) + 1;
        }
    }

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'assigned' => $assigned,
        'unassigned_count' => count($unassigned),
        'unassigned_students' => array_map(fn($s) => ['id' => $s['id'], 'name' => $s['fullname']], $unassigned),
        'summary' => [
            'total_students' => count($students),
            'assigned' => count($assigned),
            'unassigned' => count($unassigned),
        ],
    ]);
} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Assignment error: ' . $e->getMessage()]);
}
