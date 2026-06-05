<?php
require_once 'config.php';
header('Content-Type: application/json; charset=utf-8');

try {
    // Проверяем структуру таблицы
    $stmt = $pdo->query("DESCRIBE homeworks");
    $columns = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    echo json_encode([
        'success' => true, 
        'message' => 'Таблица homeworks существует',
        'columns' => $columns
    ]);
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>