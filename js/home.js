const currentUser = requireAuth();
renderNavbar("home");

document.addEventListener("DOMContentLoaded", () => {
  loadPosts();
});

async function loadPosts() {
  const posts = await API.getPosts(currentUser.id);
  const container = document.getElementById("postFeed");
  const safePosts = Array.isArray(posts) ? posts : [];

  if (!safePosts.length) {
    container.innerHTML = `
      <div class="card simple-feed-card">
        <h4 class="mb-2">No posts available</h4>
        <p class="text-muted mb-3">Create a community and add your first post.</p>
        <a href="create-post.html" class="btn btn-primary rounded-pill px-4">Create Post</a>
      </div>
    `;
    return;
  }

  container.innerHTML = safePosts.map(post => {
    const isLiked = post.user_reaction === 'like';
    const isDisliked = post.user_reaction === 'dislike';
    
    return `
      <article class="card simple-feed-card mb-3 shadow-sm border-0">
        <div class="d-flex justify-content-between align-items-start gap-2">
          <div class="flex-grow-1">
            <div class="simple-feed-meta d-flex align-items-center gap-2 mb-2 text-muted small flex-wrap">
              <a href="profile.html?user=${post.user_id}" class="text-decoration-none text-dark fw-bold">
                @${escapeHtml(post.username || currentUser.username || "user")}
              </a>
              <span>&bull;</span>
              <span>${formatDate(post.created_at)}</span>
              ${post.community_name ? `<span>&bull;</span> <span class="badge bg-primary bg-opacity-10 text-primary">${escapeHtml(post.community_name)}</span>` : ''}
            </div>
            ${post.title ? `<h3 class="simple-feed-title">${escapeHtml(post.title)}</h3>` : ""}
            <p class="simple-feed-content">${escapeHtml(post.content || "")}</p>
            ${post.media_url ? `<a href="${escapeHtml(post.media_url)}" target="_blank" rel="noopener noreferrer" class="simple-feed-link d-block mb-3">Open attachment</a>` : ""}
            
            <div class="d-flex gap-3 mt-3 pt-3 border-top text-muted small">
              <button class="btn btn-sm ${isLiked ? 'text-primary' : 'text-muted'} border-0 p-0" onclick="toggleReaction(${post.id}, 'like', '${isLiked ? 'none' : 'like'}')">
                <i class="fas fa-thumbs-up me-1"></i>${post.likes_count || 0}
              </button>
              <button class="btn btn-sm ${isDisliked ? 'text-danger' : 'text-muted'} border-0 p-0" onclick="toggleReaction(${post.id}, 'dislike', '${isDisliked ? 'none' : 'dislike'}')">
                <i class="fas fa-thumbs-down me-1"></i>${post.dislikes_count || 0}
              </button>
              <button class="btn btn-sm text-muted border-0 p-0" onclick="toggleComments(${post.id})">
                <i class="fas fa-comment me-1"></i>${post.comments_count || 0}
              </button>
            </div>
            
            <div id="comments-section-${post.id}" class="mt-3 d-none">
              <div class="d-flex gap-2">
                <input type="text" id="comment-input-${post.id}" class="form-control form-control-sm" placeholder="Write a comment...">
                <button class="btn btn-sm btn-primary" onclick="submitComment(${post.id})">Post</button>
              </div>
              <div id="comments-list-${post.id}" class="mt-2"></div>
            </div>
          </div>
          <!-- Actions -->
          ${post.user_id === currentUser.id ? `
          <div class="d-flex flex-column gap-1 ms-2 flex-shrink-0">
            <a href="create-post.html?edit=${post.id}" class="btn btn-sm btn-outline-primary" title="Edit">
              <i class="fas fa-edit"></i>
            </a>
            <button class="btn btn-sm btn-outline-danger" title="Delete" onclick="deletePostHandler(${post.id})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
          ` : ''}
        </div>
      </article>
    `;
  }).join("");
}

async function toggleReaction(postId, buttonType, targetReaction) {
  await API.reactPost({ post_id: postId, user_id: currentUser.id, type: targetReaction });
  loadPosts();
}

async function toggleComments(postId) {
  const section = document.getElementById(`comments-section-${postId}`);
  const isHidden = section.classList.contains('d-none');
  
  if (isHidden) {
    section.classList.remove('d-none');
    await loadComments(postId);
  } else {
    section.classList.add('d-none');
  }
}

async function loadComments(postId) {
  const list = document.getElementById(`comments-list-${postId}`);
  list.innerHTML = '<div class="text-center small text-muted">Loading...</div>';
  
  const res = await API.getComments(postId);
  if (res.success && res.comments.length > 0) {
    list.innerHTML = res.comments.map(c => `
      <div class="p-2 border-bottom small">
        <strong>@${escapeHtml(c.username)}:</strong> ${escapeHtml(c.content)}
        <div class="text-muted" style="font-size: 0.75rem;">${formatDate(c.created_at)}</div>
      </div>
    `).join("");
  } else {
    list.innerHTML = '<div class="text-center small text-muted">No comments yet.</div>';
  }
}

async function submitComment(postId) {
  const input = document.getElementById(`comment-input-${postId}`);
  const content = input.value.trim();
  if (!content) return;
  
  const res = await API.addComment({ post_id: postId, user_id: currentUser.id, content });
  if (res.success) {
    input.value = '';
    await loadComments(postId);
    loadPosts(); // to refresh comment count
  } else {
    showToast(res.message || "Error adding comment", "error");
  }
}

function goBack() {
  if (window.history.length > 1) {
    window.history.back();
    return;
  }
  window.location.href = "index.html";
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: '2-digit', minute: '2-digit'
  });
}

async function deletePostHandler(postId) {
  if (!confirm("Are you sure you want to delete this post?")) return;
  const res = await API.deletePost(postId, currentUser.id);
  if (res.success) {
    showToast("Post deleted.", "success");
    loadPosts();
  } else {
    showToast(res.message || "Failed to delete post", "danger");
  }
}
