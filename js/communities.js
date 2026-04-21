const currentUser = requireAuth();
renderNavbar("communities");

let allCommunities = [];

document.addEventListener("DOMContentLoaded", () => {
  loadCommunities();

  const form = document.getElementById("createCommunityForm");
  if (form) {
    form.addEventListener("submit", handleCreateCommunity);
  }
});

async function loadCommunities() {
  const communities = await API.getCommunities();
  allCommunities = Array.isArray(communities) ? communities : [];
  renderCommunities();
}

function renderCommunities() {
  const search = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();
  let list = [...allCommunities];

  if (search) {
    list = list.filter(community =>
      String(community.name || "").toLowerCase().includes(search) ||
      String(community.description || "").toLowerCase().includes(search)
    );
  }

  const countAllEl = document.getElementById("countAll");
  if (countAllEl) {
    countAllEl.textContent = allCommunities.length;
  }

  const grid = document.getElementById("communitiesGrid");

  if (!list.length) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="card p-5 empty-state">
          <h5 class="mb-2">No communities found</h5>
          <p class="text-muted mb-0">Create a new community to get started.</p>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = list.map(community => `
    <div class="col-sm-6 col-lg-4">
      <div class="card community-card h-100">
        <div class="card-body">
          <div class="d-flex align-items-start gap-3 mb-3">
            <span class="community-icon">${escapeHtml(community.icon || "C")}</span>
            <div class="flex-grow-1">
              <h6 class="fw-bold mb-1">${escapeHtml(community.name)}</h6>
              <div class="text-muted small">
                <i class="fas fa-file-alt me-1"></i>${Number(community.post_count || 0)} posts
              </div>
            </div>
          </div>
          <p class="text-muted small mb-0">${escapeHtml(community.description || "")}</p>
          <div class="d-flex gap-2 mt-3">
            <button type="button" class="btn ${isCommunityJoined(community.id) ? "btn-outline-secondary" : "btn-outline-primary"} btn-sm rounded-pill flex-grow-1" onclick="handleJoinCommunity(${Number(community.id)})">
              <i class="fas ${isCommunityJoined(community.id) ? "fa-check" : "fa-plus"} me-2"></i>${isCommunityJoined(community.id) ? "Joined" : "Join Community"}
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join("");
}

function filterCommunities() {
  renderCommunities();
}

async function handleCreateCommunity(event) {
  event.preventDefault();

  const name = document.getElementById("comName").value.trim();
  const description = document.getElementById("comDesc").value.trim();
  const icon = document.getElementById("comIcon").value.trim();
  const errorBox = document.getElementById("createComError");

  if (!name || !description) {
    errorBox.textContent = "Community name and description are required.";
    errorBox.classList.remove("d-none");
    return;
  }

  const response = await API.createCommunity({
    name,
    description,
    icon,
    created_by: currentUser.id
  });

  if (!response.success) {
    errorBox.textContent = response.message || response.debug || "Unable to create community.";
    errorBox.classList.remove("d-none");
    return;
  }

  errorBox.classList.add("d-none");
  document.getElementById("createCommunityForm").reset();
  document.getElementById("comIcon").value = "";

  const modalEl = document.getElementById("createCommunityModal");
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  if (modal) {
    modal.hide();
  }

  showToast("Community created successfully.", "success");
  await loadCommunities();
}

function handleJoinCommunity(communityId) {
  const joined = toggleJoinedCommunity(communityId);
  showToast(joined ? "Community joined." : "Community removed from joined list.", "success");
  renderCommunities();
}
