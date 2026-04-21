<?php
header("Content-Type: application/json");

include "db.php";

$post_id = isset($_GET["post_id"]) ? (int)$_GET["post_id"] : 0;

if ($post_id <= 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid post ID."]);
    exit;
}

$stmt = mysqli_prepare($conn, "
    SELECT c.id, c.post_id, c.user_id, c.content, c.created_at, u.username, u.name 
    FROM post_comments c
    INNER JOIN users u ON u.id = c.user_id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC
");

mysqli_stmt_bind_param($stmt, "i", $post_id);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

$comments = [];
while ($row = mysqli_fetch_assoc($result)) {
    $comments[] = $row;
}
mysqli_stmt_close($stmt);

echo json_encode(["success" => true, "comments" => $comments]);
?>
