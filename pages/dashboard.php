
<div class="dash-wrap">

  <!-- Welcome banner -->
  <div class="welcome-banner d1">
    <div class="welcome-text">
      <h2>Welcome back, Administrator.</h2>
      <p id="welcome-message">Loading dashboard data...</p>
    </div>
    <button class="register-btn" onclick="loadPage('farmers')">
      <span class="material-symbols-outlined">how_to_reg</span>
      Manage Farmers
    </button>
  </div>

  <!-- Metric cards (unchanged) -->
  <div class="metrics-grid">
    <div class="metric-card d2">
      <div class="metric-card-top">
        <div class="metric-icon"><span class="material-symbols-outlined">groups</span></div>
        <span class="metric-badge badge-info">Total</span>
      </div>
      <div>
        <div class="metric-num" id="total-farmers">0</div>
        <div class="metric-label">Total Farmers</div>
      </div>
    </div>
    <div class="metric-card d3">
      <div class="metric-card-top">
        <div class="metric-icon"><span class="material-symbols-outlined">check_circle</span></div>
        <span class="metric-badge badge-up">Verified</span>
      </div>
      <div>
        <div class="metric-num" id="active-farmers">0</div>
        <div class="metric-label">Active Farmers</div>
      </div>
    </div>
    <div class="metric-card d4">
      <div class="metric-card-top">
        <div class="metric-icon"><span class="material-symbols-outlined">pending_actions</span></div>
        <span class="metric-badge badge-warn">Needs Review</span>
      </div>
      <div>
        <div class="metric-num" id="pending-approvals">0</div>
        <div class="metric-label">Pending Approvals</div>
      </div>
    </div>
    <div class="metric-card d5">
      <div class="metric-card-top">
        <div class="metric-icon"><span class="material-symbols-outlined">home</span></div>
        <span class="metric-badge badge-info">Registered</span>
      </div>
      <div>
        <div class="metric-num" id="total-farms">0</div>
        <div class="metric-label">Total Farms</div>
      </div>
    </div>
  </div>

  <!-- Bottom: Full-year line chart -->
  <div class="bottom-grid d6">
    <div class="chart-card">
      <h3>Farmer Registration Trend</h3>
      <p id="chart-subtitle">Monthly new farmer sign-ups — loading year...</p>
      <div class="chart-container">
        <canvas id="registrationChart"></canvas>
      </div>
    </div>
  </div>
</div>



<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<script src="js-frontend/dashboard_stats.js"></script>