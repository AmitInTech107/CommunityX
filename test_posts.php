<?php
include "php/db.php";

$sql = "SELECT * FROM posts";
$res = mysqli_query($conn, $sql);
$posts = [];
while ($row = mysqli_fetch_assoc($res)) {
    $posts[] = $row;
}
echo json_encode(["posts" => $posts]);
?>
