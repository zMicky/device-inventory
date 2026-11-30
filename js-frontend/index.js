function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('show');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}
document.getElementById('overlay').addEventListener('click', closeSidebar);

// Logout modal functions
function showLogoutModal() {
  document.getElementById('logoutModal').style.display = 'flex';
}
function hideLogoutModal() {
  document.getElementById('logoutModal').style.display = 'none';
}
function performLogout() {
  // AJAX logout
  $.ajax({
    url: 'backend/logout.php',
    type: 'POST',
    dataType: 'json',
    success: function(response) {
      if (response.success) {
        window.location.href = '../index.php'; 
      } else {
        alert('Logout failed: ' + response.message);
        hideLogoutModal();
      }
    },
    error: function() {
      alert('Network error. Please try again.');
      hideLogoutModal();
    }
  });
}