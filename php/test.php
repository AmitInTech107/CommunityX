<?php
include "db.php";
$stmt = mysqli_prepare($conn, "SELECT id, name, username, bio, created_at FROM users WHERE id = ?");
if (!$stmt) {
    echo "Prepare failed: " . mysqli_error($conn);
} else {
    echo "Prepare succeeded!";
}
?>
