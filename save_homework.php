<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(['success' => false, 'error' => 'Нет данных']);
    exit;
}

$groupId = $data['group_id'] ?? 0;
$disciplineId = $data['discipline_id'] ?? 0;
$teacherId = $data['teacher_id'] ?? 0;
$title = $data['title'] ?? '';
$description = $data['description'] ?? '';
$deadline = $data['deadline'] ?? date('Y-m-d');
$homeworkDate = $data['date'] ?? date('Y-m-d');

if (!$groupId || !$disciplineId || !$teacherId || !$title) {
    echo json_encode(['success' => false, 'error' => 'Не все поля заполнены']);
    exit;
}

try {
    // Удаляем старое ДЗ
    $stmt = $pdo->prepare("DELETE FROM homeworks WHERE group_id = ? AND discipline_id = ? AND homework_date = ?");
    $stmt->execute([$groupId, $disciplineId, $homeworkDate]);
    
    // Вставляем новое
    $stmt = $pdo->prepare("INSERT INTO homeworks (group_id, discipline_id, teacher_id, title, description, deadline, homework_date) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $result = $stmt->execute([$groupId, $disciplineId, $teacherId, $title, $description, $deadline, $homeworkDate]);
    
    if ($result) {
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Ошибка при вставке']);
    }
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>