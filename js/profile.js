/**
 * CommunityX - Profile Page Logic
 */

const currentUser = requireAuth();
renderNavbar('profile');

let profileUser = null;

// ==========================================
// INITIALIZE
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  initProfile();
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    initProfile();
  }
});

async function initProfile() {
  const params = new URLSearchParams(window.location.search);
  const userId = params.get('user') ? parseInt(params.get('user')) : currentUser.id;
  
  const res = await API.getUserProfile(userId, currentUser.id);
  if (res.success) {
    profileUser = res.user;
    renderProfileHeader();
    renderMyPosts();
    renderMyCommunities();
    renderMyLikes();
  } else {
    document.getElementById('profileHeader').innerHTML = `
      <div class="alert alert-danger">User not found or an error occurred.</div>
    `;
  }
}

// ==========================================
// PROFILE HEADER
// ==========================================
function renderProfileHeader() {
  const isOwnProfile = profileUser.id === currentUser.id;
  
  const coverGradient = isOwnProfile ? 'linear-gradient(135deg, #4f46e5 0%, #db2777 100%)' : 'linear-gradient(135deg, #0d6efd 0%, #0dcaf0 100%)';
  const followBtnType = profileUser.isFollowing ? 'btn-outline-secondary' : 'btn-primary';
  const followBtnIcon = profileUser.isFollowing ? 'fa-user-check' : 'fa-user-plus';
  const followBtnText = profileUser.isFollowing ? 'Following' : 'Follow';

  document.getElementById('profileHeader').innerHTML = `
    <div class="card profile-card overflow-hidden shadow-sm border-0 mb-4" style="transition: transform 0.3s ease;">
      <!-- Cover Photo -->
      <div class="profile-cover p-5 text-center position-relative" style="background: ${coverGradient}; height: 160px;">
      </div>
      
      <!-- Avatar & Info -->
      <div class="card-body text-center position-relative pt-0">
        <div class="d-inline-block bg-white rounded-circle shadow p-1 position-relative" style="margin-top: -65px; z-index: 10;">
          <div class="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold display-6" 
               style="width: 120px; height: 120px; background-color: var(--bs-gray-800);">
            ${escapeHtml(profileUser.name).charAt(0).toUpperCase()}
          </div>
        </div>
        
        <h3 class="fw-bold mb-1 mt-3">${escapeHtml(profileUser.name)}</h3>
        <div class="text-muted fw-medium d-flex align-items-center justify-content-center gap-3">
          <span>@${escapeHtml(profileUser.username)}</span>
          <span>&bull;</span>
          <span><i class="fas fa-calendar-alt me-1"></i>Joined ${new Date(profileUser.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
        </div>
        
        <p class="mt-3 mb-4 text-secondary mx-auto" style="max-width: 500px; font-size: 1.05rem; line-height: 1.6;">
          ${profileUser.bio ? escapeHtml(profileUser.bio) : '<em style="opacity:.6">This user hasn\'t added a bio yet.</em>'}
        </p>

        <!-- Stats row -->
        <div class="d-flex justify-content-center flex-wrap gap-4 mb-4">
          <div class="text-center px-3 border-end">
            <h5 class="fw-bold mb-0 text-dark" id="postCountHeader">${profileUser.postCount || 0}</h5>
            <div class="text-muted small text-uppercase tracking-wide">Posts</div>
          </div>
          <div class="text-center px-3 border-end">
            <h5 class="fw-bold mb-0 text-dark">${profileUser.followersCount || 0}</h5>
            <div class="text-muted small text-uppercase tracking-wide">Followers</div>
          </div>
          <div class="text-center px-3 border-end">
            <h5 class="fw-bold mb-0 text-dark">${profileUser.followingCount || 0}</h5>
            <div class="text-muted small text-uppercase tracking-wide">Following</div>
          </div>
          <div class="text-center px-3">
            <h5 class="fw-bold mb-0 text-dark">${profileUser.totalLikes || 0}</h5>
            <div class="text-muted small text-uppercase tracking-wide">Likes</div>
          </div>
        </div>

        <!-- Action buttons -->
        <div class="d-flex justify-content-center gap-3">
          ${isOwnProfile ? `
            <button class="btn btn-light fw-bold border shadow-sm px-4" onclick="openEditProfileModal()">
              <i class="fas fa-user-edit me-2"></i>Edit Profile
            </button>
            <a href="create-post.html" class="btn btn-dark fw-bold shadow-sm px-4">
              <i class="fas fa-plus me-2"></i>New Post
            </a>
          ` : `
            <button class="btn ${followBtnType} fw-bold shadow-sm px-4" id="followBtn" onclick="toggleUserFollow(${profileUser.id})">
              <i class="fas ${followBtnIcon} me-2"></i><span>${followBtnText}</span>
            </button>
          `}
        </div>
      </div>
    </div>
  `;
  
  const postBadge = document.getElementById('postCountBadge');
  if (postBadge) {
    postBadge.textContent = profileUser.postCount || 0;
  }
}

async function toggleUserFollow(targetUserId) {
  const btn = document.getElementById('followBtn');
  if (btn) btn.disabled = true;

  const res = await API.toggleFollow(currentUser.id, targetUserId);
  if (res.success) {
    profileUser.isFollowing = res.action === 'followed';
    if (res.action === 'followed') {
      profileUser.followersCount = (profileUser.followersCount || 0) + 1;
    } else {
      profileUser.followersCount = Math.max((profileUser.followersCount || 0) - 1, 0);
    }
    renderProfileHeader();
  } else {
    showToast(res.message || "Failed to toggle follow status.", "danger");
  }

  if (document.getElementById('followBtn')) {
    document.getElementById('followBtn').disabled = false;
  }
}

// ==========================================
// MY POSTS TAB
// ==========================================
async function renderMyPosts() {
  const el = document.getElementById('tabPosts');
  const userPosts = await API.getPosts(currentUser.id, profileUser.id);

  if (userPosts.length === 0) {
    el.innerHTML = `
      <div class="card p-5 empty-state text-center">
        <div class="emoji fs-1">✍️</div>
        <h5>No posts yet</h5>
        <p class="text-muted">Share your first post with a community!</p>
        ${profileUser.id === currentUser.id ? `<a href="create-post.html" class="btn btn-primary">Create Post</a>` : ''}
      </div>`;
    return;
  }

  el.innerHTML = userPosts.map(createPostCardHtml).join('');
}

// ==========================================
// MY LIKES TAB
// ==========================================
async function renderMyLikes() {
  const el = document.getElementById('tabLikes');
  const likedPosts = await API.getLikedPosts(currentUser.id, profileUser.id);
  
  const badge = document.getElementById('likesCountBadge');
  if (badge) badge.textContent = likedPosts.length;

  if (likedPosts.length === 0) {
    el.innerHTML = `
      <div class="card p-5 empty-state text-center">
        <div class="emoji fs-1">❤️</div>
        <h5>No liked posts</h5>
        <p class="text-muted">Explore the community and like some posts!</p>
      </div>`;
    return;
  }

  el.innerHTML = likedPosts.map(createPostCardHtml).join('');
}

function createPostCardHtml(post) {
  const isLiked = post.user_reaction === 'like';
  const isDisliked = post.user_reaction === 'dislike';
  
  return `
    <div class="card mb-3 fade-up-card border-0 shadow-sm">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start gap-2">
          <div class="flex-grow-1">
            <div class="text-muted small mb-2 d-flex align-items-center gap-2 flex-wrap">
              <a href="profile.html?user=${post.user_id}" class="text-decoration-none text-dark fw-bold">
                @${escapeHtml(post.username || "user")}
              </a>
              <span>&bull;</span>
              <span>${formatDate(post.created_at)}</span>
              ${post.community_name ? `<span>&bull;</span> <span class="badge bg-primary bg-opacity-10 text-primary">${escapeHtml(post.community_name)}</span>` : ''}
            </div>
            ${post.title ? `<h6 class="fw-bold mb-1">${escapeHtml(post.title)}</h6>` : ''}
            <p class="text-dark small mb-2" style="line-height: 1.5;">${escapeHtml(post.content.slice(0, 160))}${post.content.length > 160 ? '…' : ''}</p>
            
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
      </div>
    </div>`;
}

// ==========================================
// REACTION HANDLERS
// ==========================================
async function toggleReaction(postId, buttonType, targetReaction) {
  await API.reactPost({ post_id: postId, user_id: currentUser.id, type: targetReaction });
  initProfile();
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
    initProfile();
  } else {
    showToast(res.message || "Error adding comment", "error");
  }
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: '2-digit', minute: '2-digit'
  });
}

// ==========================================
// MY COMMUNITIES TAB
// ==========================================
async function renderMyCommunities() {
  const el = document.getElementById('tabCommunities');
  const joined = getJoinedCommunityIds();

  const badge = document.getElementById('commCountBadge');
  if (badge) badge.textContent = joined.length;

  if (joined.length === 0) {
    el.innerHTML = `
      <div class="col-12">
        <div class="card p-5 empty-state text-center">
          <div class="emoji fs-1">🌐</div>
          <h5>No communities joined yet</h5>
          ${profileUser.id === currentUser.id ? `<a href="communities.html" class="btn btn-primary mt-2">Explore Communities</a>` : ''}
        </div>
      </div>`;
    return;
  }

  // Fetch all communities to filter out the joined ones
  const allComms = await API.getCommunities();
  const userComms = allComms.filter(c => joined.includes(Number(c.id)));

  el.innerHTML = userComms.map(c => {
    return `
      <div class="col-sm-6">
        <div class="card h-100">
          <div class="card-body d-flex align-items-center gap-3">
            <span style="font-size:2rem">${escapeHtml(c.icon || '🌐')}</span>
            <div>
              <div class="fw-bold">${escapeHtml(c.name)}</div>
              <div class="text-muted small">${c.post_count || 0} posts</div>
            </div>
          </div>
        </div>
      </div>`;
  }).join('');
}

// ==========================================
// TAB SWITCHING
// ==========================================
function showProfileTab(tab, btn) {
  document.querySelectorAll('#profileTabs .nav-link').forEach(el => el.classList.remove('active'));
  btn.classList.add('active');
  
  document.getElementById('tabPosts').classList.add('d-none');
  document.getElementById('tabCommunities').classList.add('d-none');
  document.getElementById('tabLikes').classList.add('d-none');
  
  if (tab === 'posts') {
    document.getElementById('tabPosts').classList.remove('d-none');
  } else if (tab === 'communities') {
    document.getElementById('tabCommunities').classList.remove('d-none');
  } else if (tab === 'likes') {
    document.getElementById('tabLikes').classList.remove('d-none');
  }
}

// ==========================================
// EDIT PROFILE
// ==========================================
function fillEditForm() {
  document.getElementById('editName').value     = profileUser.name;
  document.getElementById('editUsername').value = profileUser.username;
  document.getElementById('editBio').value      = profileUser.bio || '';
  document.getElementById('editProfileError').classList.add('d-none');
}

function openEditProfileModal() {
  fillEditForm();
  const modalEl = document.getElementById('editProfileModal');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
}

async function handleEditProfile(e) {
  e.preventDefault();
  const name     = document.getElementById('editName').value.trim();
  const username = document.getElementById('editUsername').value.trim().toLowerCase();
  const bio      = document.getElementById('editBio').value.trim();
  const errEl    = document.getElementById('editProfileError');

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    errEl.textContent = 'Username must be 3–20 chars: letters, numbers, underscores only.';
    errEl.classList.remove('d-none');
    return;
  }

  const response = await API.updateProfile({
    user_id: currentUser.id,
    name,
    username,
    bio
  });

  if (!response.success) {
    errEl.textContent = response.message || 'Error updating profile';
    errEl.classList.remove('d-none');
    return;
  }

  errEl.classList.add('d-none');
  
  // Refresh local user data
  const updatedUser = response.user;
  Object.assign(currentUser, updatedUser);
  localStorage.setItem('currentUser', JSON.stringify(currentUser));
  
  showToast('Profile updated! ✅', 'success');
  
  // Hide modal using full Bootstrap instance lifecycle 
  const modalEl = document.getElementById('editProfileModal');
  const modal = bootstrap.Modal.getInstance(modalEl);
  if (modal) {
    modal.hide();
  }
  initProfile();
}

async function deletePostHandler(postId) {
  if (!confirm("Are you sure you want to delete this post?")) return;
  const res = await API.deletePost(postId, currentUser.id);
  if (res.success) {
    showToast("Post deleted.", "success");
    initProfile(); // refresh the profile to reflect deleted post
  } else {
    showToast(res.message || "Failed to delete post", "danger");
  }
}
