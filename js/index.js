/**
 * CommunityX - Login / Register UI Logic
 * Auth (login/register) is handled by auth.js via PHP backend.
 */

// If already logged in, redirect to feed
if (localStorage.getItem("currentUser")) {
  window.location.href = "home.html";
}

// ==========================================
// TAB SWITCHING
// ==========================================
function showTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('panelLogin').classList.toggle('d-none', !isLogin);
  document.getElementById('panelRegister').classList.toggle('d-none', isLogin);
  document.getElementById('tabLogin').classList.toggle('active', isLogin);
  document.getElementById('tabRegister').classList.toggle('active', !isLogin);
  // Clear errors
  document.getElementById('loginError').classList.add('d-none');
  document.getElementById('registerError').classList.add('d-none');
}

// ==========================================
// PASSWORD TOGGLE
// ==========================================
function togglePwd(inputId, btn) {
  const input = document.getElementById(inputId);
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  btn.querySelector('i').className = isHidden ? 'fas fa-eye-slash' : 'fas fa-eye';
}

// Allow opening register tab via URL: index.html?tab=register
if (new URLSearchParams(window.location.search).get('tab') === 'register') {
  showTab('register');
}
