const currentUser = requireAuth();
renderNavbar("create-post");

let editingPostId = null;

document.addEventListener("DOMContentLoaded", async () => {
  await loadCommunityOptions();
  bindCharacterCounter();
  
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('edit');
  if (editId) {
    editingPostId = parseInt(editId);
    loadPostForEdit(editingPostId);
  }
  
  const postForm = document.getElementById("postForm");
  if (postForm) {
    postForm.addEventListener("submit", handleSubmit);
  }
});

async function loadPostForEdit(postId) {
  const res = await API.getPost(postId);
  if (res.success && res.post.user_id === currentUser.id) {
    const p = res.post;
    document.getElementById("pageTitle").textContent = "Edit Post";
    document.getElementById("pageSubtitle").textContent = "Update your post details";
    document.getElementById("submitBtn").innerHTML = '<i class="fas fa-save me-2"></i>Update Post';
    
    if (p.community_id) document.getElementById("postCommunity").value = p.community_id;
    if (p.type) {
      const typeRadio = document.querySelector(`input[name='postType'][value='${p.type}']`);
      if (typeRadio) typeRadio.checked = true;
    }
    document.getElementById("postTitle").value = p.title || '';
    document.getElementById("postContent").value = p.content || '';
    document.getElementById("postMediaUrl").value = p.media_url || '';
    
    // trigger updates
    document.getElementById("postContent").dispatchEvent(new Event("input"));
    updateMediaPreview();
  } else {
    showToast("Error loading post or unauthorized", "danger");
    editingPostId = null;
  }
}

async function loadCommunityOptions() {
  const communities = await API.getCommunities();
  const select = document.getElementById("postCommunity");

  if (!Array.isArray(communities) || !communities.length) {
    select.innerHTML = '<option value="">Post without community</option>';
    return;
  }

  select.innerHTML = '<option value="">Post without community</option>' +
    communities.map(community => `
      <option value="${community.id}">${escapeHtml(community.name)}</option>
    `).join("");
}

function bindCharacterCounter() {
  const contentField = document.getElementById("postContent");
  const charCount = document.getElementById("charCount");

  if (!contentField || !charCount) {
    return;
  }

  const update = () => {
    charCount.textContent = `${contentField.value.length} / 3000`;
  };

  contentField.addEventListener("input", update);
  update();
}

async function handleSubmit(event) {
  event.preventDefault();

  const errorBox = document.getElementById("formError");
  const communityId = document.getElementById("postCommunity").value;
  const type = document.querySelector("input[name='postType']:checked")?.value || "discussion";
  const title = document.getElementById("postTitle").value.trim();
  const content = document.getElementById("postContent").value.trim();
  const mediaUrl = document.getElementById("postMediaUrl").value.trim();

  if (!content) {
    errorBox.textContent = "Please write your post.";
    errorBox.classList.remove("d-none");
    return;
  }

  let response;
  if (editingPostId) {
    response = await API.updatePost({
      post_id: editingPostId,
      user_id: currentUser.id,
      community_id: communityId ? Number(communityId) : null,
      type,
      title,
      content,
      media_url: mediaUrl
    });
  } else {
    response = await API.createPost({
      user_id: currentUser.id,
      community_id: communityId ? Number(communityId) : null,
      type,
      title,
      content,
      media_url: mediaUrl
    });
  }

  if (!response.success) {
    errorBox.textContent = response.message || "Unable to save post.";
    errorBox.classList.remove("d-none");
    return;
  }

  errorBox.classList.add("d-none");
  showToast(editingPostId ? "Post updated successfully." : "Post created successfully.", "success");
  window.location.href = "home.html";
}


function updateMediaPreview() {
  const preview = document.getElementById("mediaPreview");
  const content = document.getElementById("mediaPreviewContent");
  const url = document.getElementById("postMediaUrl").value.trim();

  if (!url) {
    preview.classList.add("d-none");
    content.innerHTML = "";
    return;
  }

  preview.classList.remove("d-none");
  content.innerHTML = `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`;
}
