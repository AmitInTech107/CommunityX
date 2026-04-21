<?php
header("Content-Type: application/json");

include "db.php";

$sql = "
    SELECT
        c.id,
        c.name,
        c.description,
        c.icon,
        c.created_at,
        COUNT(p.id) AS post_count
    FROM communities c
    LEFT JOIN posts p ON p.community_id = c.id
    GROUP BY c.id, c.name, c.description, c.icon, c.created_at
    ORDER BY c.created_at DESC, c.id DESC
";

$result = mysqli_query($conn, $sql);

if (!$result) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to load communities."
    ]);
    exit;
}

$communities = [];
while ($row = mysqli_fetch_assoc($result)) {
    $communities[] = $row;
}

echo json_encode($communities);
?>
