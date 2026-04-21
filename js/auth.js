console.log("auth.js loaded");

async function handleRegister(event) {
  event.preventDefault();

  const errorBox = document.getElementById("registerError");

  try {
    const name = document.getElementById("regName").value.trim();
    const username = document.getElementById("regUsername").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value.trim();

    if (!name || !username || !email || !password) {
      showError(errorBox, "All fields are required!");
      return;
    }

    const res = await fetch("php/register.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, username, email, password })
    });

    const payload = await readJsonResponse(res);

    if (!res.ok || !payload.success) {
      showError(errorBox, payload.message || "Registration failed!");
      return;
    }

    hideError(errorBox);

    if (payload.user) {
      localStorage.setItem("currentUser", JSON.stringify(payload.user));
      window.location.href = "home.html";
      return;
    }

    document.getElementById("registerForm").reset();
  } catch (error) {
    console.error(error);
    showError(errorBox, "Registration failed!");
  }
}

async function handleLogin(event) {
  event.preventDefault();

  const errorBox = document.getElementById("loginError");

  try {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    if (!email || !password) {
      showError(errorBox, "Enter email and password!");
      return;
    }

    const res = await fetch("php/login.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const payload = await readJsonResponse(res);

    if (res.ok && payload.success && payload.user && payload.user.id) {
      hideError(errorBox);
      localStorage.setItem("currentUser", JSON.stringify(payload.user));
      window.location.href = "home.html";
      return;
    }

    showError(errorBox, payload.message || "Invalid email or password");
  } catch (error) {
    console.error(error);
    showError(errorBox, "Login failed!");
  }
}

function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove("d-none");
}

function hideError(el) {
  el.classList.add("d-none");
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser")) || null;
  } catch (error) {
    return null;
  }
}

function requireAuth() {
  const user = getCurrentUser();

  if (!user || !user.id) {
    window.location.href = "index.html";
    throw new Error("Authentication required");
  }

  return user;
}

function logoutUser() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

function getJoinedCommunityIds() {
  const user = getCurrentUser();
  if (!user || !user.id) {
    return [];
  }

  try {
    const key = `joinedCommunities_${user.id}`;
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (error) {
    return [];
  }
}

function isCommunityJoined(communityId) {
  return getJoinedCommunityIds().includes(Number(communityId));
}

function toggleJoinedCommunity(communityId) {
  const user = getCurrentUser();
  if (!user || !user.id) {
    return false;
  }

  const numericId = Number(communityId);
  const key = `joinedCommunities_${user.id}`;
  const joined = getJoinedCommunityIds();
  const exists = joined.includes(numericId);
  const next = exists ? joined.filter(id => id !== numericId) : [...joined, numericId];
  localStorage.setItem(key, JSON.stringify(next));
  return !exists;
}

function renderNavbar(activePage) {
  const nav = document.getElementById("mainNav");
  const user = getCurrentUser();

  if (!nav || !user) {
    return;
  }

  nav.innerHTML = `
    <div class="container nav-shell">
      <a class="navbar-brand d-flex align-items-center gap-2" href="home.html">
        <i class="fas fa-users"></i>
        <span>CommunityX</span>
      </a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#sharedNavMenu">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="sharedNavMenu">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0 nav-pill-group">
          <li class="nav-item">
            <a class="nav-link ${activePage === "home" ? "active" : ""}" href="home.html">
              <i class="fas fa-home me-2"></i>Home
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link ${activePage === "communities" ? "active" : ""}" href="communities.html">
              <i class="fas fa-layer-group me-2"></i>Communities
            </a>
          </li>
          <li class="nav-item ${activePage === 'home' ? '' : 'd-none'}">
            <a class="nav-link ${activePage === 'create-post' ? 'active' : ''}" href="create-post.html">
              <i class="fas fa-pen me-2"></i>Create Post
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link ${activePage === "profile" ? "active" : ""}" href="profile.html">
              <i class="fas fa-user me-2"></i>Profile
            </a>
          </li>
        </ul>
        <div class="d-flex align-items-center gap-3 nav-user-strip">
          <span class="text-muted small fw-semibold">@${escapeHtml(user.username || "user")}</span>
          <button type="button" class="btn btn-outline-primary btn-sm rounded-pill" onclick="logoutUser()">
            Logout
          </button>
        </div>
      </div>
    </div>
  `;
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");

  if (!container) {
    return;
  }

  const tone = type === "success" ? "text-bg-success" : type === "error" ? "text-bg-danger" : "text-bg-primary";
  const toastEl = document.createElement("div");
  toastEl.className = `toast align-items-center border-0 ${tone}`;
  toastEl.role = "alert";
  toastEl.ariaLive = "assertive";
  toastEl.ariaAtomic = "true";
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>
  `;

  container.appendChild(toastEl);
  const toast = new bootstrap.Toast(toastEl, { delay: 2500 });
  toast.show();
  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function readJsonResponse(res) {
  const text = await res.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    console.error("Invalid JSON response:", text);
    return {
      success: false,
      message: text.trim() || "Unexpected server response."
    };
  }
}
