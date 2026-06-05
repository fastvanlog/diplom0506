<?php
date_default_timezone_set('Europe/Moscow');

require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$data = json_decode(file_get_contents('php://input'), true);
$groupId = $data['group_id'] ?? 0;
$dayOfWeek = $data['day_of_week'] ?? 0;
$lessonNumber = $data['lesson_number'] ?? 0;
$replacementDate = $data['replacement_date'] ?? date('Y-m-d');
$disciplineId = $data['discipline_id'] ?? 0;
$teacherId = $data['teacher_id'] ?? 0;
$room = $data['room'] ?? '';
$reason = $data['reason'] ?? '';

$stmt = $pdo->prepare("SELECT teacher_id FROM schedule WHERE group_id = ? AND day_of_week = ? AND lesson_number = ?");
// --- НАЧАЛО ЛОГИРОВАНИЯ ---
$logFile = __DIR__ . '/debug_insert.txt';
$logData = [
    'SQL' => 'INSERT INTO schedule_replacements ...',
    'Values' => [
        'group_id' => $groupId,
        'day_of_week' => $dayOfWeek,
        'lesson_number' => $lessonNumber,
        'replacement_date' => $replacementDate,
        'discipline_id' => $disciplineId,
        'teacher_id' => $teacherId,
        'room' => $room,
        'reason' => $reason,
        'old_teacher_id' => $oldTeacherId
    ],
    'PDO_Error' => $pdo->errorInfo()
];
file_put_contents($logFile, json_encode($logData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n\n", FILE_APPEND);
// --- КОНЕЦ ЛОГИРОВАНИЯ ---
$stmt->execute([$groupId, $dayOfWeek, $lessonNumber]);
$old = $stmt->fetch(PDO::FETCH_ASSOC);
$oldTeacherId = $old ? $old['teacher_id'] : null;

$stmt = $pdo->prepare("DELETE FROM schedule_replacements WHERE group_id = ? AND day_of_week = ? AND lesson_number = ? AND replacement_date = ?");
$stmt->execute([$groupId, $dayOfWeek, $lessonNumber, $replacementDate]);

$stmt = $pdo->prepare("
INSERT INTO schedule_replacements
(group_id, day_of_week, lesson_number, replacement_date, discipline_id, teacher_id, room, reason, old_teacher_id)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
");
$stmt->execute([$groupId, $dayOfWeek, $lessonNumber, $replacementDate, $disciplineId, $teacherId, $room, $reason, $oldTeacherId]);

echo json_encode(['success' => true]);
?>