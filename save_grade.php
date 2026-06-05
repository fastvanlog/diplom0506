<?php
header('Content-Type: application/json');

$host = 'localhost';
$db   = 'school_journal';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$pdo = new PDO($dsn, $user, $pass);

$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['student_id']) && isset($data['date']) && isset($data['grade'])) {
    $studentId = (int)$data['student_id'];
    $date = $data['date'];
    $grade = $data['grade'] === '' ? null : (int)$data['grade'];

    // Проверяем, есть ли уже оценка
    $stmt = $pdo->prepare("SELECT id FROM grades WHERE student_id = ? AND lesson_date = ?");
    $stmt->execute([$studentId, $date]);
    
    if ($stmt->fetch()) {
        // Обновляем
        if ($grade === null) {
            $stmt = $pdo->prepare("DELETE FROM grades WHERE student_id = ? AND lesson_date = ?");
            $stmt->execute([$studentId, $date]);
        } else {
            $stmt = $pdo->prepare("UPDATE grades SET grade = ? WHERE student_id = ? AND lesson_date = ?");
            $stmt->execute([$grade, $studentId, $date]);
        }
    } else {
        // Добавляем новую, если оценка не пустая
        if ($grade !== null) {
            $stmt = $pdo->prepare("INSERT INTO grades (student_id, lesson_date, grade) VALUES (?, ?, ?)");
            $stmt->execute([$studentId, $date, $grade]);
        }
    }

    echo json_encode(['status' => 'success']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid data']);
}
?>