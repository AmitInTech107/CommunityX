<?php
header("Content-Type: application/json");

include "db.php";

$user_id = isset($_GET["user_id"]) ? (int)$_GET["user_id"] : 0;
$profile_user_id = isset($_GET["profile_user_id"]) ? (int)$_GET["profile_user_id"] : 0;

$where_clause = "";
$params = [];
$types = "";

if ($profile_user_id > 0) {
    $where_clause = "WHERE p.user_id = ?";
    $params[] = $profile_user_id;
    $types .= "i";
}

$sql = "
    SELECT
        p.id,
        p.user_id,
        p.community_id,
        p.type,
        p.title,
        p.content,
        p.media_url,
        p.created_at,
        u.username,
        c.name AS community_name,
        (SELECT COUNT(*) FROM post_reactions pr WHERE pr.post_id = p.id AND pr.type = 'like') as likes_count,
        (SELECT COUNT(*) FROM post_reactions pr WHERE pr.post_id = p.id AND pr.type = 'dislike') as dislikes_count,
        (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) as comments_count,
        (SELECT pr.type FROM post_reactions pr WHERE pr.post_id = p.id AND pr.user_id = ?) as user_reaction
    FROM posts p
    INNER JOIN users u ON u.id = p.user_id
    LEFT JOIN communities c ON c.id = p.community_id
    $where_clause
    ORDER BY p.created_at DESC, p.id DESC
";

$stmt = mysqli_prepare($conn, $sql);

if ($profile_user_id > 0) {
    mysqli_stmt_bind_param($stmt, "ii", $user_id, $profile_user_id);
} else {
    mysqli_stmt_bind_param($stmt, "i", $user_id);
}

mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

if (!$result) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to load posts."
    ]);
    exit;
}

$posts = [];
while ($row = mysqli_fetch_assoc($result)) {
    $posts[] = $row;
}
mysqli_stmt_close($stmt);

echo json_encode($posts);
?>
