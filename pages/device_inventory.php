<!-- Device & Feeder Inventory Page (Drawer style) -->
<style>
  .inv-tabs { display:flex; gap:8px; margin-bottom:16px; }
  .inv-tab {
    border:1.5px solid rgba(0,48,135,.12); background:#fff; color:#001d59;
    font-family:'Manrope',sans-serif; font-size:12px; font-weight:800;
    letter-spacing:.5px; text-transform:uppercase; padding:10px 18px;
    border-radius:12px; cursor:pointer; display:flex; align-items:center; gap:6px;
  }
  .inv-tab.active { background:#00bdfd; border-color:#00bdfd; color:#001d59; }
</style>

<div class="fm-wrap">

  <!-- Tabs -->
  <div class="inv-tabs">
    <button class="inv-tab active" data-tab="devices">
      <span class="material-symbols-outlined" style="font-size:18px;">devices</span> Devices
    </button>
    <button class="inv-tab" data-tab="feeders">
      <span class="material-symbols-outlined" style="font-size:18px;">set_meal</span> Feeders
    </button>
  </div>

  <!-- ===================== DEVICES ===================== -->
  <div id="devices-section">
    <div class="fm-toolbar f1">
      <div class="fm-search-wrap">
        <span class="material-symbols-outlined s-icon2">search</span>
        <input type="text" id="device-search" placeholder="Search by serial or MAC…" />
      </div>
      <select id="device-status-filter" class="fm-filter">
        <option value="">All Status</option>
        <option value="unclaimed">Unclaimed</option>
        <option value="claimed">Claimed</option>
      </select>
      <button class="btn-approve" id="add-device-btn" style="background:#00bdfd; display:flex; align-items:center; gap:6px;">
        <span class="material-symbols-outlined" style="font-size:18px;">add</span> Add Device
      </button>
      <div class="stat-chip">
        <span class="material-symbols-outlined">devices</span>
        <div>
          <div class="stat-chip-num" id="device-total-count">—</div>
          <div class="stat-chip-label">Total Devices</div>
        </div>
      </div>
    </div>

    <div class="fm-table-wrap f2">
      <div style="overflow-x:auto;">
        <table class="fm-table" id="device-table">
          <thead>
            <tr>
              <th>Serial No.</th>
              <th>MAC Address</th>
              <th>Status</th>
              <th>Claimed By</th>
              <th>Date Added</th>
            </tr>
          </thead>
          <tbody id="device-tbody">
            <tr><td colspan="5"><div class="table-loading">Loading devices…</div></td></tr>
          </tbody>
        </table>
      </div>
      <div class="fm-pagination f3">
        <p>Showing <strong id="device-showing">—</strong> devices</p>
      </div>
    </div>
  </div>

  <!-- ===================== FEEDERS ===================== -->
  <div id="feeders-section" style="display:none;">
    <div class="fm-toolbar f1">
      <div class="fm-search-wrap">
        <span class="material-symbols-outlined s-icon2">search</span>
        <input type="text" id="feeder-search" placeholder="Search by feeder number or device…" />
      </div>
      <select id="feeder-status-filter" class="fm-filter">
        <option value="">All Status</option>
        <option value="not connected">Not connected</option>
        <option value="connected">Connected</option>
      </select>
      <button class="btn-approve" id="add-feeder-btn" style="background:#00bdfd; display:flex; align-items:center; gap:6px;">
        <span class="material-symbols-outlined" style="font-size:18px;">add</span> Add Feeder
      </button>
      <div class="stat-chip">
        <span class="material-symbols-outlined">set_meal</span>
        <div>
          <div class="stat-chip-num" id="feeder-total-count">—</div>
          <div class="stat-chip-label">Total Feeders</div>
        </div>
      </div>
    </div>

    <div class="fm-table-wrap f2">
      <div style="overflow-x:auto;">
        <table class="fm-table" id="feeder-table">
          <thead>
            <tr>
              <th>Feeder No.</th>
              <th>Capacity</th>
              <th>Status</th>
              <th>Connected To</th>
              <th>Date Added</th>
            </tr>
          </thead>
          <tbody id="feeder-tbody">
            <tr><td colspan="5"><div class="table-loading">Loading feeders…</div></td></tr>
          </tbody>
        </table>
      </div>
      <div class="fm-pagination f3">
        <p>Showing <strong id="feeder-showing">—</strong> feeders</p>
      </div>
    </div>
  </div>

</div>

<!-- Add Device Modal -->
<div id="addDeviceModal" class="modal-reason">
  <div class="modal-card" style="max-width:450px;">
    <h4>Add New Device</h4>
    <p style="font-size:13px; color:#6b7280;">Enter the MAC address and serial number as printed on the device unit.</p>
    <div style="margin-bottom:16px;">
      <label style="font-family:'Manrope',sans-serif; font-size:11px; font-weight:800; text-transform:uppercase;">MAC Address *</label>
      <input type="text" id="new-mac" placeholder="e.g. AA:BB:CC:DD:EE:01" style="width:100%; padding:12px; border:1.5px solid rgba(0,48,135,.12); border-radius:12px;" />
    </div>
    <div style="margin-bottom:16px;">
      <label style="font-family:'Manrope',sans-serif; font-size:11px; font-weight:800; text-transform:uppercase;">Serial Number *</label>
      <input type="text" id="new-serial" placeholder="e.g. SAMS-UNIT-001" style="width:100%; padding:12px; border:1.5px solid rgba(0,48,135,.12); border-radius:12px;" />
    </div>
    <div class="modal-actions">
      <button class="btn-modal-cancel" id="closeAddModal">Cancel</button>
      <button class="btn-modal-confirm" id="confirmAddDevice">Save Device</button>
    </div>
  </div>
</div>

<!-- Add Feeder Modal -->
<div id="addFeederModal" class="modal-reason">
  <div class="modal-card" style="max-width:450px;">
    <h4>Add New Feeder</h4>
    <p style="font-size:13px; color:#6b7280;">The feeder starts as <strong>not connected</strong>. The farmer connects it to a device later by scanning the QR code or typing the feeder number.</p>
    <div style="margin-bottom:16px;">
      <label style="font-family:'Manrope',sans-serif; font-size:11px; font-weight:800; text-transform:uppercase;">Feeder Number *</label>
      <input type="text" id="new-feeder-code" placeholder="e.g. FDR-0001" style="width:100%; padding:12px; border:1.5px solid rgba(0,48,135,.12); border-radius:12px;" />
    </div>
    <div style="margin-bottom:16px;">
      <label style="font-family:'Manrope',sans-serif; font-size:11px; font-weight:800; text-transform:uppercase;">Feed Capacity (kg)</label>
      <input type="number" step="0.1" min="0" id="new-feeder-capacity" placeholder="e.g. 5" style="width:100%; padding:12px; border:1.5px solid rgba(0,48,135,.12); border-radius:12px;" />
    </div>
    <div class="modal-actions">
      <button class="btn-modal-cancel" id="closeAddFeederModal">Cancel</button>
      <button class="btn-modal-confirm" id="confirmAddFeeder">Save Feeder</button>
    </div>
  </div>
</div>

<!-- Farmer Search Modal -->
<div id="farmerSearchModal" class="modal-reason">
  <div class="modal-card" style="max-width:500px;">
    <h4>Claim Device – Select Farmer</h4>
    <p style="font-size:13px; color:#6b7280;">Search for an approved farmer to assign this device.</p>
    <div style="margin-bottom:16px;">
      <input type="text" id="farmer-search-input" placeholder="Type name or email..." style="width:100%; padding:12px; border:1.5px solid rgba(0,48,135,.12); border-radius:12px;" />
    </div>
    <div id="farmer-search-results" style="max-height:300px; overflow-y:auto; margin-bottom:16px;"></div>
    <div class="modal-actions">
      <button class="btn-modal-cancel" id="closeFarmerModal">Cancel</button>
    </div>
  </div>
</div>

<!-- Drawer for Device / Feeder Details -->
<div id="device-backdrop" class="drawer-backdrop"></div>
<div id="device-drawer" class="drawer-panel">
  <div class="drawer-header">
    <h3 id="device-drawer-title">Device Details</h3>
    <button class="drawer-close" id="device-drawer-close">
      <span class="material-symbols-outlined">close</span>
    </button>
  </div>
  <div class="drawer-body" id="device-drawer-body"></div>
  <div class="drawer-footer" id="device-drawer-footer"></div>
</div>

<!-- Toast Container -->
<div id="device-toast" class="device-toast">
  <div class="device-toast-icon">
    <span class="material-symbols-outlined">check_circle</span>
  </div>
  <div class="device-toast-message">Message</div>
  <button class="device-toast-close">&times;</button>
</div>

<!-- Confirmation Modal (used for both devices and feeders) -->
<div id="confirmModal" class="confirm-modal">
  <div class="confirm-card">
    <h4>Confirm Delete</h4>
    <p>Are you sure you want to delete this device? This action cannot be undone.</p>
    <div class="confirm-actions">
      <button class="confirm-cancel" id="confirm-cancel-btn">Cancel</button>
      <button class="confirm-confirm" id="confirm-confirm-btn">Delete</button>
    </div>
  </div>
</div>

<!-- Link external JS -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js-frontend/supabase-config.js"></script>
<script src="js-frontend/device_inventory.js?v=2"></script>