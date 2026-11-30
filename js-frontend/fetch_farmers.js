// js-frontend/fetch_farmers.js
const FETCH_URL = 'backend/fetch_farmers.php';

const avatarColors = [
  {bg:'#dbeafe',color:'#1e40af'},{bg:'#dcfce7',color:'#166534'},
  {bg:'#fef9c3',color:'#854d0e'},{bg:'#fce7f3',color:'#9d174d'},
  {bg:'#ede9fe',color:'#5b21b6'},{bg:'#ffedd5',color:'#9a3412'},
  {bg:'#cffafe',color:'#155e75'},{bg:'#fdf4ff',color:'#701a75'},
  {bg:'#fff1f2',color:'#881337'},{bg:'#f0fdf4',color:'#14532d'},
];

let allFarmers = [];        // all farmers from DB
let filteredFarmers = [];   // after search/status filter
let currentPage = 1;
const itemsPerPage = 15;

function initials(f)     { return (f.first_name.charAt(0) + f.last_name.charAt(0)).toUpperCase(); }
function avatarColor(id) { return avatarColors[(id - 1) % avatarColors.length]; }
function statusClass(s)  { return s==='approved'?'sp-approved':s==='pending'?'sp-pending':'sp-rejected'; }
function dotClass(s)     { return s==='approved'?'dot-approved-c':s==='pending'?'dot-pending-c':'dot-rejected-c'; }
function capFirst(s)     { return s.charAt(0).toUpperCase() + s.slice(1); }
function formatDate(dt)  {
  if (!dt) return '—';
  return new Date(dt).toLocaleDateString('en-PH', {year:'numeric',month:'short',day:'2-digit'});
}

function fetchFarmers() {
  $('#fm-tbody').html(`<tr><td colspan="6"><div class="table-loading"><span class="material-symbols-outlined">autorenew</span>Loading farmers…</div></td></tr>`);
  $.ajax({
    url: FETCH_URL, type: 'GET', data: { action: 'list' }, dataType: 'json',
    success(res) {
      if (res.success) {
        allFarmers = res.data;
        $('#total-count').text(allFarmers.length);
        applyFilterAndResetPage();
      } else {
        showError(res.message || 'Failed to load farmers.');
      }
    },
    error(xhr) { showError('Network error: ' + xhr.statusText); }
  });
}

function showError(msg) {
  $('#fm-tbody').html(`<tr><td colspan="6"><div class="table-empty" style="color:#ef4444;">${msg}</div></td></tr>`);
  renderPagination(); // clear pagination
}

function applyFilterAndResetPage() {
  currentPage = 1;
  applyFilter();
}

function applyFilter() {
  const q = $('#fm-search').val().toLowerCase().trim();
  const s = $('#fm-status-filter').val();
  filteredFarmers = allFarmers.filter(f => {
    const name = (f.first_name + ' ' + f.last_name).toLowerCase();
    return (!q || name.includes(q) || String(f.farmer_id).includes(q))
        && (!s || f.status === s);
  });
  renderTable();
  renderPagination();
}

function renderTable() {
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const pageData = filteredFarmers.slice(start, end);

  if (!pageData.length) {
    $('#fm-tbody').html(`<tr><td colspan="6"><div class="table-empty">No farmers found.</div></td></tr>`);
    $('#pg-showing').text('0');
    return;
  }

  $('#fm-tbody').html(pageData.map(f => {
    const av = avatarColor(f.farmer_id);
    const loc = [f.municipality, f.province].filter(Boolean).join(', ') || '—';
    return `
      <tr class="js-row" data-id="${f.farmer_id}">
        <td style="font-size:12px;color:#9299b0;font-weight:600">#FR-${String(f.farmer_id).padStart(4,'0')}</td>
        <td>
          <div class="farmer-cell">
            <div class="farmer-avatar" style="background:${av.bg};color:${av.color}">${initials(f)}</div>
            <div>
              <div class="farmer-name">${f.first_name} ${f.last_name}</div>
              <div class="farmer-sub">${f.email}</div>
            </div>
          </div>
        </td>
        <td style="font-size:12px;">${loc}</td>
        <td style="font-size:12px;">${f.phone_number}</td>
        <td style="font-size:12px;">${formatDate(f.created_at)}</td>
        <td>
          <span class="status-pill ${statusClass(f.status)}">
            <span class="dot-live ${dotClass(f.status)}"></span>
            ${capFirst(f.status)}
          </span>
        </td>
      </td>`;
  }).join(''));

  // Update "Showing X - Y of Z"
  const total = filteredFarmers.length;
  const showingStart = total === 0 ? 0 : start + 1;
  const showingEnd = Math.min(end, total);
  $('#pg-showing').text(`${showingStart} - ${showingEnd} of ${total}`);
}

function renderPagination() {
  const totalPages = Math.ceil(filteredFarmers.length / itemsPerPage);
  const $paginationContainer = $('#pagination-controls');
  if (!$paginationContainer.length) return;

  if (totalPages <= 1) {
    $paginationContainer.empty();
    return;
  }

  let html = `<div class="pagination-buttons">`;
  // Previous button
  html += `<button class="pg-btn pg-prev" ${currentPage === 1 ? 'disabled' : ''}><span class="material-symbols-outlined">chevron_left</span> Prev</button>`;
  // Page numbers
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
      html += `<button class="pg-btn pg-num ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    } else if (i === currentPage - 2 || i === currentPage + 2) {
      html += `<span class="pg-dots">...</span>`;
    }
  }
  // Next button
  html += `<button class="pg-btn pg-next" ${currentPage === totalPages ? 'disabled' : ''}>Next <span class="material-symbols-outlined">chevron_right</span></button>`;
  html += `</div>`;
  $paginationContainer.html(html);
}

// Pagination event handlers (delegated)
$(document).on('click', '.pg-prev', function() {
  if (currentPage > 1) {
    currentPage--;
    renderTable();
    renderPagination();
  }
});
$(document).on('click', '.pg-next', function() {
  const totalPages = Math.ceil(filteredFarmers.length / itemsPerPage);
  if (currentPage < totalPages) {
    currentPage++;
    renderTable();
    renderPagination();
  }
});
$(document).on('click', '.pg-num', function() {
  const page = parseInt($(this).data('page'));
  if (!isNaN(page) && page !== currentPage) {
    currentPage = page;
    renderTable();
    renderPagination();
  }
});

// Drawer functions (unchanged)
function openDrawer(farmer_id) {
  $('#drawer-body').html(`<div class="table-loading" style="padding-top:80px;"><span class="material-symbols-outlined">autorenew</span>Fetching details…</div>`);
  $('#drawer-footer').html('');
  $('#fm-backdrop').addClass('open');
  $('#fm-drawer').addClass('open');
  setTimeout(() => $('#fm-backdrop').addClass('visible'), 10);

  $.ajax({
    url: FETCH_URL, type: 'GET', data: { action: 'single', farmer_id },
    dataType: 'json',
    success(res) { res.success ? renderDrawer(res.data) : $('#drawer-body').html(`<div class="table-empty" style="color:#ef4444;">${res.message}</div>`); },
    error(xhr)   { $('#drawer-body').html(`<div class="table-empty" style="color:#ef4444;">Network error: ${xhr.statusText}</div>`); }
  });
}

function renderDrawer(f) {
  const av = avatarColor(f.farmer_id);
  let farmCards = '';
  if (f.farms && f.farms.length) {
    farmCards = f.farms.map(farm => {
      let pondRows = '';
      if (farm.ponds && farm.ponds.length) {
        pondRows = farm.ponds.map(p => `
          <tr>
            <td style="font-weight:600;">${p.pond_name}</td>
            <td>${p.pond_size ? p.pond_size + ' m²' : '—'}</td>
            <td>${p.fish_type || '—'}</td>
            <td>${p.location_notes || '—'}</td>
          </tr>`).join('');
      } else {
        pondRows = `<tr><td colspan="4" class="no-data">No ponds in this farm.</td></tr>`;
      }
      return `
        <div class="farm-card">
          <div class="farm-card-header">
            <div>
              <div class="farm-card-name">${farm.farm_name}</div>
              <div class="farm-card-loc">${[farm.barangay, farm.municipality, farm.province].filter(Boolean).join(', ')}</div>
            </div>
            <span style="font-family:'Manrope',sans-serif;font-size:9px;font-weight:800;color:#9299b0;">
              ${farm.ponds ? farm.ponds.length : 0} pond${farm.ponds && farm.ponds.length !== 1 ? 's' : ''}
            </span>
          </div>
          <table class="pond-table">
            <thead><tr><th>Pond Name</th><th>Size</th><th>Fish Type</th><th>Notes</th></tr></thead>
            <tbody>${pondRows}</tbody>
          </table>
        </div>`;
    }).join('');
  } else {
    farmCards = `<div class="no-data">No farms registered yet.</div>`;
  }

  $('#drawer-body').html(`
    <div class="drawer-profile">
      <div class="drawer-avatar" style="background:${av.bg};color:${av.color}">${initials(f)}</div>
      <div>
        <span class="status-pill ${statusClass(f.status)}" style="margin-bottom:6px;display:inline-flex;">
          <span class="dot-live ${dotClass(f.status)}"></span>${capFirst(f.status)}
        </span>
        <h4>${f.first_name} ${f.middle_initial ? f.middle_initial + '. ' : ''}${f.last_name}</h4>
        <div class="drawer-id">Farmer ID: #FR-${String(f.farmer_id).padStart(4,'0')}</div>
      </div>
    </div>
    <div class="drawer-info-grid">
      <div><div class="info-label">First Name</div><div class="info-value">${f.first_name}</div></div>
      <div><div class="info-label">Last Name</div><div class="info-value">${f.last_name}</div></div>
      <div><div class="info-label">Gender</div><div class="info-value">${f.gender}</div></div>
      <div><div class="info-label">Phone</div><div class="info-value">${f.phone_number}</div></div>
      <div style="grid-column:1/-1"><div class="info-label">Email</div><div class="info-value">${f.email}</div></div>
      <div><div class="info-label">Barangay</div><div class="info-value">${f.barangay || '—'}</div></div>
      <div><div class="info-label">Municipality</div><div class="info-value">${f.municipality || '—'}</div></div>
      <div><div class="info-label">Province</div><div class="info-value">${f.province || '—'}</div></div>
      <div><div class="info-label">Date Registered</div><div class="info-value">${formatDate(f.created_at)}</div></div>
    </div>
    <div class="farm-section">
      <h5>Farms & Ponds
        <span style="font-size:12px;font-family:'Manrope',sans-serif;font-style:normal;font-weight:700;color:#9299b0;">
          (${f.farms ? f.farms.length : 0} farm${f.farms && f.farms.length !== 1 ? 's' : ''})
        </span>
      </h5>
      ${farmCards}
    </div>`);

  $('#drawer-footer').html(f.status === 'pending' ? `
    <button class="btn-approve js-approve" data-id="${f.farmer_id}" style="flex:1;padding:13px;font-size:12px;border-radius:12px;">Approve Farmer</button>
    <button class="btn-reject js-reject" data-id="${f.farmer_id}" style="width:48px;height:48px;border-radius:12px;padding:0;display:flex;align-items:center;justify-content:center;">
      <span class="material-symbols-outlined" style="font-size:18px;">close</span>
    </button>`
  : `<p style="font-size:12px;color:#9ca3af;padding:4px 0;">This farmer is <strong style="color:#1e40af;">${capFirst(f.status)}</strong>.</p>`);
}

function closeDrawer() {
  $('#fm-backdrop').removeClass('visible');
  $('#fm-drawer').removeClass('open');
  setTimeout(() => $('#fm-backdrop').removeClass('open'), 320);
}

// Document ready
$(function () {
  fetchFarmers();
  $('#fm-search').on('input', applyFilterAndResetPage);
  $('#fm-status-filter').on('change', applyFilterAndResetPage);
  // Click on row -> open drawer (preserved)
  $('#fm-tbody').on('click', 'tr.js-row', function () {
    openDrawer($(this).data('id'));
  });
  $('#drawer-close-btn, #fm-backdrop').on('click', closeDrawer);
});