<?php
require_once 'config.php';

header('Content-Type: application/json; charset=utf-8');

try {
    // Получаем всех преподавателей
    $stmt = $pdo->query("SELECT id, username, full_name, email, room FROM users WHERE role = 'teacher'");
    $teachers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Убеждаемся, что это массив
    if (!is_array($teachers)) {
        $teachers = [];
    }
    
    // Очищаем null значения
    foreach ($teachers as &$teacher) {
        if ($teacher['room'] === null) $teacher['room'] = '';
        if ($teacher['email'] === null) $teacher['email'] = '';
    }
    
    echo json_encode($teachers, JSON_UNESCAPED_UNICODE);
    
} catch(PDOException $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>