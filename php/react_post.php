<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || empty($data["post_id"]) || empty($data["user_id"]) || empty($data["type"])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing parameters."]);
    exit;
}

$post_id = (int)$data["post_id"];
$user_id = (int)$data["user_id"];
$type = $data["type"];

if ($type !== "like" && $type !== "dislike" && $type !== "none") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid reaction type."]);
    exit;
}

if ($type === "none") {
    $stmt = mysqli_prepare($conn, "DELETE FROM post_reactions WHERE post_id = ? AND user_id = ?");
    mysqli_stmt_bind_param($stmt, "ii", $post_id, $user_id);
    $result = mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
} else {
    $stmt = mysqli_prepare($conn, "INSERT INTO post_reactions (post_id, user_id, type) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE type = ?");
    mysqli_stmt_bind_param($stmt, "iiss", $post_id, $user_id, $type, $type);
    $result = mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
}

if ($result) {
    echo json_encode(["success" => true, "message" => "Reaction updated."]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Unable to update reaction."]);
}
?>
