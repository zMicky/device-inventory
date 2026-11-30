


<!-- Drawer backdrop -->
<div id="fm-backdrop"></div>

<!-- Drawer -->
<div id="fm-drawer">
  <div class="drawer-header">
    <h3>Farmer Profile</h3>
    <button class="drawer-close" id="drawer-close-btn">
      <span class="material-symbols-outlined" style="font-size:20px;">close</span>
    </button>
  </div>
  <div class="drawer-body" id="drawer-body"></div>
  <div class="drawer-footer" id="drawer-footer"></div>
</div>

<!-- Reason Modal -->
<div id="reasonModal" class="modal-reason">
  <div class="modal-card">
    <h4 id="modal-title">Approve Farmer</h4>
    <p style="font-size:13px; color:#6b7280;">Please provide a reason. This will be sent to the farmer's email.</p>
    <textarea id="reason-text" rows="4" placeholder="Enter your reason here..."></textarea>
    <div class="modal-actions">
      <button class="btn-modal-cancel" id="modal-cancel">Cancel</button>
      <button class="btn-modal-confirm" id="modal-confirm">Confirm</button>
    </div>
  </div>
</div>

<!-- Page Content -->
<div class="fm-wrap">
  <div class="fm-toolbar f1">
    <div class="fm-search-wrap">
      <span class="material-symbols-outlined s-icon2">search</span>
      <input type="text" id="fm-search" placeholder="Search farmers by name or ID…"/>
    </div>
    <select class="fm-filter" id="fm-status-filter">
      <option value="">All Status</option>
      <option value="approved">Approved</option>
      <option value="pending">Pending</option>
      <option value="rejected">Rejected</option>
    </select>
    <div class="stat-chip">
      <span class="material-symbols-outlined">groups</span>
      <div>
        <div class="stat-chip-num" id="total-count">—</div>
        <div class="stat-chip-label">Total Farmers</div>
      </div>
    </div>
  </div>

  <div class="fm-table-wrap f2">
    <div style="overflow-x:auto;">
      <table class="fm-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Farmer Name</th>
            <th>Municipality / Province</th>
            <th>Contact</th>
            <th>Registered</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="fm-tbody">
          <tr><td colspan="6">
            <div class="table-loading">
              <span class="material-symbols-outlined">autorenew</span>
              Loading farmers…
            </div>
          </td></tr>
        </tbody>
      </table>
    </div>
    <div class="fm-pagination f3">
  <p>Showing <strong id="pg-showing">—</strong> farmers</p>
  <div id="pagination-controls"></div>
</div>
    
  </div>
</div>

<script src="js-frontend/fetch_farmers.js"></script>
<script src="js-frontend/update_status.js"></script>