$(function() {
  let devices = [];
  let feeders = [];
  let currentClaimDeviceId = null;
  let pendingDeleteId = null;
  let pendingDeleteType = 'device';   // 'device' or 'feeder'

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str).replace(/[&<>]/g, function(m) {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
    });
  }

  function showToast(message, type = 'success') {
    let toast = $("#device-toast");
    toast.removeClass('success error').addClass(type);
    toast.find('.device-toast-message').text(message);
    toast.addClass('show');
    setTimeout(() => toast.removeClass('show'), 3000);
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  // ==========================================================
  // TABS
  // ==========================================================
  function switchTab(tab) {
    $(".inv-tab").removeClass("active");
    $(`.inv-tab[data-tab="${tab}"]`).addClass("active");
    $("#devices-section").toggle(tab === "devices");
    $("#feeders-section").toggle(tab === "feeders");
    closeDrawer();
    if (tab === "feeders") loadFeeders();
  }

  // ==========================================================
  // LOAD DEVICES (GET)
  // ==========================================================
  async function loadDevices() {
    try {
      const { data, error } = await supabaseClient
        .from('tb_device_inventory')
        .select(`
          inventory_id, mac_address, serial_number, is_claimed, 
          claimed_by_farmer_id, claimed_at, created_at,
          tb_farmer ( first_name, last_name )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      devices = data.map(d => {
        const farmer = d.tb_farmer ? d.tb_farmer : null;
        return {
          inventory_id: d.inventory_id,
          mac_address: d.mac_address,
          serial_number: d.serial_number,
          is_claimed: d.is_claimed,
          claimed_by: farmer ? `${farmer.first_name} ${farmer.last_name}` : '',
          status: d.is_claimed ? 'claimed' : 'unclaimed',
          date_added: formatDate(d.created_at)
        };
      });

      renderDeviceTable();
    } catch (error) {
      console.error('Error loading devices:', error);
      showToast('Failed to load devices: ' + error.message, 'error');
    }
  }

  function renderDeviceTable() {
    let searchTerm = $("#device-search").val().toLowerCase();
    let statusFilter = $("#device-status-filter").val();
    let filtered = devices.filter(dev => {
      let matchSearch = dev.serial_number.toLowerCase().includes(searchTerm) || dev.mac_address.toLowerCase().includes(searchTerm);
      let matchStatus = statusFilter === "" || dev.status === statusFilter;
      return matchSearch && matchStatus;
    });

    $("#device-total-count").text(filtered.length);
    $("#device-showing").text(filtered.length);

    let tbody = $("#device-tbody");
    if (filtered.length === 0) {
      tbody.html('<tr><td colspan="5"><div class="table-empty">No devices found</div></td></tr>');
      return;
    }

    let html = "";
    filtered.forEach(dev => {
      let statusClass = dev.status === "claimed" ? "sp-approved" : "sp-pending";
      let claimedDisplay = dev.claimed_by || "—";

      html += `<tr class="device-row" data-id="${dev.inventory_id}" data-mac="${dev.mac_address}" data-serial="${dev.serial_number}" data-status="${dev.status}" data-claimed="${dev.claimed_by || ''}" style="cursor:pointer;">
        <td>${escapeHtml(dev.serial_number)}</td>
        <td><code>${escapeHtml(dev.mac_address)}</code></td>
        <td><span class="status-pill ${statusClass}">${escapeHtml(dev.status)}</span></td>
        <td>${escapeHtml(claimedDisplay)}</td>
        <td>${escapeHtml(dev.date_added)}</td>
      </tr>`;
    });
    tbody.html(html);
  }

  // ==========================================================
  // ADD DEVICE (POST)
  // ==========================================================
  async function addDevice(mac, serial) {
    try {
      if (mac) {
        const { data: existing, error: checkErr } = await supabaseClient
          .from('tb_device_inventory')
          .select('inventory_id')
          .eq('mac_address', mac)
          .maybeSingle();
        
        if (checkErr) throw checkErr;
        if (existing) return { success: false, message: 'MAC address already exists' };
      }

      const { data, error } = await supabaseClient
        .from('tb_device_inventory')
        .insert([
          { mac_address: mac, serial_number: serial, is_claimed: false }
        ]);

      if (error) throw error;
      return { success: true, message: 'Device added successfully' };
    } catch (error) {
      console.error('Error adding device:', error);
      return { success: false, message: error.message };
    }
  }

  // ==========================================================
  // DELETE DEVICE (DELETE)
  // ==========================================================
  async function confirmDelete() {
    if (!pendingDeleteId) return;

    try {
      const { data: device, error: fetchErr } = await supabaseClient
        .from('tb_device_inventory')
        .select('is_claimed')
        .eq('inventory_id', pendingDeleteId)
        .single();

      if (fetchErr) throw fetchErr;
      if (device.is_claimed) {
        showToast('Cannot delete a claimed device', 'error');
        $("#confirmModal").removeClass('active');
        pendingDeleteId = null;
        return;
      }

      const { error } = await supabaseClient
        .from('tb_device_inventory')
        .delete()
        .eq('inventory_id', pendingDeleteId);

      if (error) throw error;

      showToast('Device deleted successfully', 'success');
      loadDevices();
      closeDrawer();
      $("#confirmModal").removeClass('active');
      pendingDeleteId = null;

    } catch (error) {
      console.error('Error deleting device:', error);
      showToast(error.message, 'error');
      $("#confirmModal").removeClass('active');
      pendingDeleteId = null;
    }
  }

  function deleteDevice(id) {
    pendingDeleteId = id;
    pendingDeleteType = 'device';
    $("#confirmModal p").text("Are you sure you want to delete this device? This action cannot be undone.");
    $("#confirmModal").addClass('active');
  }

  // ==========================================================
  // CLAIM DEVICE (UPDATE + INSERT)
  // ==========================================================
  function claimDevice(deviceId) {
    currentClaimDeviceId = deviceId;
    $("#farmerSearchModal").addClass("active");
    $("#farmer-search-input").val("");
    $("#farmer-search-results").html('<div class="table-loading" style="padding:20px;">Type at least 2 characters to search...</div>');
  }

  async function confirmClaimDevice(inventoryId, farmerId) {
    try {
      const { data: device, error: fetchErr } = await supabaseClient
        .from('tb_device_inventory')
        .select('is_claimed, mac_address, serial_number')
        .eq('inventory_id', inventoryId)
        .single();

      if (fetchErr) throw fetchErr;
      if (device.is_claimed) throw new Error('Device already claimed');

      const { error: updateErr } = await supabaseClient
        .from('tb_device_inventory')
        .update({ 
          is_claimed: true, 
          claimed_by_farmer_id: farmerId, 
          claimed_at: new Date().toISOString() 
        })
        .eq('inventory_id', inventoryId);

      if (updateErr) throw updateErr;

      const { error: insertErr } = await supabaseClient
        .from('tb_device')
        .insert([
          { 
            mac_address: device.mac_address, 
            farmer_id: farmerId, 
            device_name: device.serial_number, 
            status: 'pending_setup', 
            created_at: new Date().toISOString()
          }
        ]);

      if (insertErr) throw insertErr;

      $("#farmerSearchModal").removeClass("active");
      loadDevices();
      closeDrawer();
      showToast('Device claimed successfully', 'success');

    } catch (error) {
      console.error('Error claiming device:', error);
      showToast(error.message, 'error');
    }
  }

  // ==========================================================
  // SEARCH FARMERS (GET)
  // ==========================================================
  async function searchFarmers(query) {
    try {
      const { data, error } = await supabaseClient
        .from('tb_farmer')
        .select('farmer_id, first_name, last_name, email, phone_number')
        .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,email.ilike.%${query}%`)
        .limit(10);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error searching farmers:', error);
      return [];
    }
  }

  // ==========================================================
  // FEEDERS: LOAD (GET)
  // ==========================================================
  async function loadFeeders() {
    try {
      const { data, error } = await supabaseClient
        .from('tb_feeder')
        .select(`
          feeder_id, feeder_number, feed_capacity_kg, device_id,
          status, created_at,
          tb_device ( device_name, mac_address, tb_farmer ( first_name, last_name ) )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      feeders = data.map(f => {
        const dev = f.tb_device ? f.tb_device : null;
        const farmer = dev && dev.tb_farmer ? dev.tb_farmer : null;
        const connected = f.device_id !== null && f.device_id !== undefined;
        return {
          feeder_id: f.feeder_id,
          feeder_code: f.feeder_number || '',   // DB column is feeder_number
          capacity: f.feed_capacity_kg,
          slot: null,                           // no slot column selected (feeder_number is the code)
          connected: connected,
          status: connected ? 'connected' : 'not connected',
          device_name: dev ? (dev.device_name || dev.mac_address || '') : '',
          farmer_name: farmer ? `${farmer.first_name} ${farmer.last_name}` : '',
          date_added: formatDate(f.created_at)
        };
      });

      renderFeederTable();
    } catch (error) {
      console.error('Error loading feeders:', error);
      showToast('Failed to load feeders: ' + error.message, 'error');
    }
  }

  function renderFeederTable() {
    let searchTerm = $("#feeder-search").val().toLowerCase();
    let statusFilter = $("#feeder-status-filter").val();
    let filtered = feeders.filter(f => {
      let matchSearch = f.feeder_code.toLowerCase().includes(searchTerm) || f.device_name.toLowerCase().includes(searchTerm);
      let matchStatus = statusFilter === "" || f.status === statusFilter;
      return matchSearch && matchStatus;
    });

    $("#feeder-total-count").text(filtered.length);
    $("#feeder-showing").text(filtered.length);

    let tbody = $("#feeder-tbody");
    if (filtered.length === 0) {
      tbody.html('<tr><td colspan="5"><div class="table-empty">No feeders found</div></td></tr>');
      return;
    }

    let html = "";
    filtered.forEach(f => {
      let statusClass = f.connected ? "sp-approved" : "sp-pending";
      let capacityText = (f.capacity !== null && f.capacity !== undefined) ? `${f.capacity} kg` : "—";
      let connectedTo = "—";
      if (f.connected) {
        connectedTo = f.device_name || "Device";
        if (f.farmer_name) connectedTo += ` (${f.farmer_name})`;
      }

      html += `<tr class="feeder-row" data-id="${f.feeder_id}" style="cursor:pointer;">
        <td><code>${escapeHtml(f.feeder_code || "—")}</code></td>
        <td>${escapeHtml(capacityText)}</td>
        <td><span class="status-pill ${statusClass}">${escapeHtml(f.status)}</span></td>
        <td>${escapeHtml(connectedTo)}</td>
        <td>${escapeHtml(f.date_added)}</td>
      </tr>`;
    });
    tbody.html(html);
  }

  // Suggest the next free code: FDR-0001, FDR-0002, ...
  function nextFeederCode() {
    let max = 0;
    feeders.forEach(f => {
      const m = /^FDR-(\d+)$/.exec(f.feeder_code || '');
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return 'FDR-' + String(max + 1).padStart(4, '0');
  }

  // ==========================================================
  // FEEDERS: ADD (POST)
  // ==========================================================
  async function addFeeder(code, capacity) {
    try {
      const { error } = await supabaseClient
        .from('tb_feeder')
        .insert([
          {
            feeder_number: code,
            feeder_name: 'Feeder',
            feed_capacity_kg: capacity
            // device_id stays empty = not connected yet
          }
        ]);

      if (error) {
        if (error.code === '23505') return { success: false, message: 'Feeder number already exists' };
        throw error;
      }
      return { success: true, message: 'Feeder added successfully' };
    } catch (error) {
      console.error('Error adding feeder:', error);
      return { success: false, message: error.message };
    }
  }

  // ==========================================================
  // FEEDERS: DELETE (only if not connected)
  // ==========================================================
  function deleteFeeder(id) {
    pendingDeleteId = id;
    pendingDeleteType = 'feeder';
    $("#confirmModal p").text("Are you sure you want to delete this feeder? This action cannot be undone.");
    $("#confirmModal").addClass('active');
  }

  async function confirmDeleteFeeder() {
    if (!pendingDeleteId) return;

    try {
      const { data: feeder, error: fetchErr } = await supabaseClient
        .from('tb_feeder')
        .select('device_id')
        .eq('feeder_id', pendingDeleteId)
        .single();

      if (fetchErr) throw fetchErr;
      if (feeder.device_id !== null) {
        showToast('Cannot delete a connected feeder', 'error');
        $("#confirmModal").removeClass('active');
        pendingDeleteId = null;
        return;
      }

      const { error } = await supabaseClient
        .from('tb_feeder')
        .delete()
        .eq('feeder_id', pendingDeleteId);

      if (error) throw error;

      showToast('Feeder deleted successfully', 'success');
      loadFeeders();
      closeDrawer();
      $("#confirmModal").removeClass('active');
      pendingDeleteId = null;

    } catch (error) {
      console.error('Error deleting feeder:', error);
      showToast(error.message, 'error');
      $("#confirmModal").removeClass('active');
      pendingDeleteId = null;
    }
  }

  // ==========================================================
  // STICKER DOWNLOAD (shared by devices and feeders)
  // ==========================================================
  function buildSticker(o) {
    let stickerContainer = document.createElement('div');
    stickerContainer.id = 'sticker-container';
    stickerContainer.style.position = 'fixed';
    stickerContainer.style.top = '-9999px';
    stickerContainer.style.left = '-9999px';
    stickerContainer.style.backgroundColor = '#fff';
    stickerContainer.style.width = '400px';
    stickerContainer.style.padding = '20px';
    stickerContainer.style.borderRadius = '24px';
    stickerContainer.style.boxShadow = '0 8px 20px rgba(0,0,0,0.1)';
    stickerContainer.style.fontFamily = "'Inter', 'Manrope', sans-serif";
    stickerContainer.style.textAlign = 'center';
    stickerContainer.style.border = '2px solid #00bdfd';
    
    stickerContainer.innerHTML = `
      <div style="border-bottom: 2px dashed #eef2ff; padding-bottom: 12px; margin-bottom: 16px;">
        <div style="font-size: 11px; font-weight: 800; letter-spacing: 2px; color: #00bdfd; text-transform: uppercase;">WonderPets</div>
        <div style="font-size: 14px; font-weight: 600; color: #001d59;">IOT-Based Water Quality Monitoring and Automated Feeding</div>
      </div>
      <div style="margin-bottom: 16px;">
        <div style="font-size: 10px; font-weight: 800; color: #9299b0; letter-spacing: 1px;">${escapeHtml(o.mainLabel)}</div>
        <div style="font-size: 18px; font-weight: 700; color: #001d59; font-family: monospace;">${escapeHtml(o.mainValue)}</div>
      </div>
      <div id="sticker-qr" style="display: flex; justify-content: center; margin: 12px 0;"></div>
      <div style="margin-top: 16px;">
        <div style="font-size: 10px; font-weight: 800; color: #9299b0; letter-spacing: 1px;">${escapeHtml(o.subLabel)}</div>
        <div style="font-size: 14px; font-weight: 600; background: #f0f7ff; display: inline-block; padding: 6px 12px; border-radius: 40px; font-family: monospace;">${escapeHtml(o.subValue)}</div>
      </div>
      <div style="margin-top: 20px; font-size: 9px; color: #cbd5e1; border-top: 1px solid #eef2ff; padding-top: 12px;">
        ${escapeHtml(o.footer)}
      </div>
    `;
    
    document.body.appendChild(stickerContainer);
    new QRCode(document.getElementById("sticker-qr"), {
      text: o.qrText,
      width: 140,
      height: 140,
      colorDark: "#001d59",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H
    });
    
    setTimeout(() => {
      html2canvas(stickerContainer, { scale: 3, backgroundColor: '#ffffff', logging: false })
        .then(canvas => {
          let link = document.createElement('a');
          link.download = o.filename;
          link.href = canvas.toDataURL('image/png');
          link.click();
          document.body.removeChild(stickerContainer);
        })
        .catch(err => {
          console.error('Sticker generation failed', err);
          showToast('Could not generate sticker. Check console.', 'error');
          document.body.removeChild(stickerContainer);
        });
    }, 200);
  }

  function downloadSticker(mac, serial) {
    buildSticker({
      qrText: mac,
      mainLabel: 'DEVICE SERIAL',
      mainValue: serial,
      subLabel: 'MAC ADDRESS',
      subValue: mac,
      footer: 'Scan QR to pair device | WonderPets Aquatech',
      filename: `sticker_${serial}.png`
    });
  }

  function downloadFeederSticker(feeder) {
    buildSticker({
      qrText: feeder.feeder_code,
      mainLabel: 'FEEDER NUMBER',
      mainValue: feeder.feeder_code,
      subLabel: 'FEED CAPACITY',
      subValue: (feeder.capacity !== null && feeder.capacity !== undefined) ? `${feeder.capacity} kg` : '—',
      footer: 'Scan QR to connect feeder | WonderPets Aquatech',
      filename: `sticker_${feeder.feeder_code}.png`
    });
  }

  // ==========================================================
  // DRAWER LOGIC
  // ==========================================================
  function openDrawer(deviceId, mac, serial, status, claimedBy) {
    let statusClass = status === "claimed" ? "sp-approved" : "sp-pending";
    let statusDot = status === "claimed" ? "dot-approved-c" : "dot-pending-c";

    $("#device-drawer-title").text("Device Details");

    let bodyHtml = `
      <div class="drawer-profile" style="margin-bottom:20px;">
        <div style="flex:1;">
          <span class="status-pill ${statusClass}" style="margin-bottom:6px;display:inline-flex;">
            <span class="dot-live ${statusDot}"></span> ${escapeHtml(status)}
          </span>
          <h4>${escapeHtml(serial)}</h4>
          <div class="drawer-id">MAC: ${escapeHtml(mac)}</div>
        </div>
      </div>
      <div class="drawer-info-grid">
        <div><div class="info-label">Serial Number</div><div class="info-value">${escapeHtml(serial)}</div></div>
        <div><div class="info-label">MAC Address</div><div class="info-value"><code>${escapeHtml(mac)}</code></div></div>
        <div><div class="info-label">Claimed By</div><div class="info-value">${escapeHtml(claimedBy || "—")}</div></div>
      </div>
      <div class="farm-section">
        <h5>QR Code (MAC Address)</h5>
        <div id="drawer-qr" style="display:flex; justify-content:center; margin:15px 0;"></div>
        <div style="display:flex; justify-content:center; margin-top:8px;">
          <button id="download-sticker-btn" class="btn-approve" style="background:#00bdfd; color:#001d59; display:flex; align-items:center; gap:6px;">
            <span class="material-symbols-outlined" style="font-size:18px;">download</span> Download Sticker
          </button>
        </div>
      </div>
    `;

    $("#device-drawer-body").html(bodyHtml);

    try {
      new QRCode(document.getElementById("drawer-qr"), {
        text: mac,
        width: 160,
        height: 160,
        colorDark: "#001d59",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });
    } catch(e) {
      $("#drawer-qr").html('<p style="color:red;">QR generation failed.</p>');
    }

    setTimeout(function() {
      $("#download-sticker-btn").off("click").on("click", function() {
        downloadSticker(mac, serial);
      });
    }, 100);

    let footerHtml = "";
    if (status === "unclaimed") {
      footerHtml = `
        <button class="btn-approve" id="drawer-claim-btn" style="flex:1;padding:13px;font-size:12px;border-radius:12px;">Claim Device</button>
        <button class="btn-reject" id="drawer-delete-btn" style="width:48px;height:48px;border-radius:12px;padding:0;display:flex;align-items:center;justify-content:center;">
          <span class="material-symbols-outlined">delete</span>
        </button>
      `;
    } else {
      footerHtml = `<p style="font-size:12px;color:#9ca3af;padding:4px 0;">Device is <strong>${escapeHtml(status)}</strong> and claimed by ${escapeHtml(claimedBy)}.</p>`;
    }
    $("#device-drawer-footer").html(footerHtml);

    $("#device-backdrop").addClass("open");
    $("#device-drawer").addClass("open");
    setTimeout(function() { $("#device-backdrop").addClass("visible"); }, 10);

    $("#drawer-claim-btn").off("click").on("click", function() {
      claimDevice(deviceId);
    });
    $("#drawer-delete-btn").off("click").on("click", function() {
      deleteDevice(deviceId);
    });
  }

  function openFeederDrawer(f) {
    let statusClass = f.connected ? "sp-approved" : "sp-pending";
    let statusDot = f.connected ? "dot-approved-c" : "dot-pending-c";
    let capacityText = (f.capacity !== null && f.capacity !== undefined) ? `${f.capacity} kg` : "—";
    let hasCode = f.feeder_code !== "";

    $("#device-drawer-title").text("Feeder Details");

    let qrSection = hasCode ? `
      <div class="farm-section">
        <h5>QR Code (Feeder Number)</h5>
        <div id="drawer-feeder-qr" style="display:flex; justify-content:center; margin:15px 0;"></div>
        <div style="display:flex; justify-content:center; margin-top:8px;">
          <button id="download-feeder-sticker-btn" class="btn-approve" style="background:#00bdfd; color:#001d59; display:flex; align-items:center; gap:6px;">
            <span class="material-symbols-outlined" style="font-size:18px;">download</span> Download Sticker
          </button>
        </div>
      </div>` : `
      <div class="farm-section">
        <p style="font-size:12px;color:#9ca3af;">This feeder has no feeder number yet, so it has no QR code.</p>
      </div>`;

    let bodyHtml = `
      <div class="drawer-profile" style="margin-bottom:20px;">
        <div style="flex:1;">
          <span class="status-pill ${statusClass}" style="margin-bottom:6px;display:inline-flex;">
            <span class="dot-live ${statusDot}"></span> ${escapeHtml(f.status)}
          </span>
          <h4>${escapeHtml(f.feeder_code || "No feeder number")}</h4>
        </div>
      </div>
      <div class="drawer-info-grid">
        <div><div class="info-label">Feeder Number</div><div class="info-value"><code>${escapeHtml(f.feeder_code || "—")}</code></div></div>
        <div><div class="info-label">Feed Capacity</div><div class="info-value">${escapeHtml(capacityText)}</div></div>
        <div><div class="info-label">Connected Device</div><div class="info-value">${escapeHtml(f.connected ? (f.device_name || "Device") : "—")}</div></div>
        <div><div class="info-label">Farmer</div><div class="info-value">${escapeHtml(f.farmer_name || "—")}</div></div>
        <div><div class="info-label">Slot on Device</div><div class="info-value">${escapeHtml(f.slot !== null && f.slot !== undefined ? f.slot : "—")}</div></div>
      </div>
      ${qrSection}
    `;

    $("#device-drawer-body").html(bodyHtml);

    if (hasCode) {
      try {
        new QRCode(document.getElementById("drawer-feeder-qr"), {
          text: f.feeder_code,
          width: 160,
          height: 160,
          colorDark: "#001d59",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.H
        });
      } catch(e) {
        $("#drawer-feeder-qr").html('<p style="color:red;">QR generation failed.</p>');
      }

      setTimeout(function() {
        $("#download-feeder-sticker-btn").off("click").on("click", function() {
          downloadFeederSticker(f);
        });
      }, 100);
    }

    let footerHtml = "";
    if (!f.connected) {
      footerHtml = `
        <p style="flex:1;font-size:12px;color:#9ca3af;padding:4px 0;">Waiting for a farmer to connect this feeder.</p>
        <button class="btn-reject" id="drawer-delete-feeder-btn" style="width:48px;height:48px;border-radius:12px;padding:0;display:flex;align-items:center;justify-content:center;">
          <span class="material-symbols-outlined">delete</span>
        </button>
      `;
    } else {
      footerHtml = `<p style="font-size:12px;color:#9ca3af;padding:4px 0;">Feeder is <strong>connected</strong> and can't be deleted while it is in use.</p>`;
    }
    $("#device-drawer-footer").html(footerHtml);

    $("#device-backdrop").addClass("open");
    $("#device-drawer").addClass("open");
    setTimeout(function() { $("#device-backdrop").addClass("visible"); }, 10);

    $("#drawer-delete-feeder-btn").off("click").on("click", function() {
      deleteFeeder(f.feeder_id);
    });
  }

  function closeDrawer() {
    $("#device-backdrop").removeClass("visible");
    $("#device-drawer").removeClass("open");
    setTimeout(function() { $("#device-backdrop").removeClass("open"); }, 320);
  }

  // ==========================================================
  // EVENT LISTENERS
  // ==========================================================
  // Delegated, so the tabs work even if the page HTML is injected after this script runs
  $(document).off("click.invtab").on("click.invtab", ".inv-tab", function() {
    switchTab($(this).attr("data-tab"));
  });

  // ---- devices ----
  $(document).on("click", ".device-row", function() {
    let id = $(this).data("id");
    let mac = $(this).data("mac");
    let serial = $(this).data("serial");
    let status = $(this).data("status");
    let claimed = $(this).data("claimed");
    openDrawer(id, mac, serial, status, claimed);
  });

  $("#add-device-btn").click(function() {
    $("#new-mac").val("");
    $("#new-serial").val("");
    $("#addDeviceModal").addClass("active");
  });

  $("#closeAddModal").click(function() { $("#addDeviceModal").removeClass("active"); });
  
  $("#confirmAddDevice").click(async function() {
    let mac = $("#new-mac").val().trim();
    let serial = $("#new-serial").val().trim();
    
    if (!mac && !serial) {
      showToast("MAC or Serial number is required.", "error");
      return;
    }
    
    const res = await addDevice(mac, serial);
    if (res.success) {
      $("#addDeviceModal").removeClass("active");
      $("#new-mac").val("");
      $("#new-serial").val("");
      loadDevices();
      showToast(res.message, 'success');
    } else {
      showToast(res.message, 'error');
    }
  });

  // ---- feeders ----
  $(document).on("click", ".feeder-row", function() {
    let id = Number($(this).data("id"));
    let feeder = feeders.find(x => x.feeder_id === id);
    if (feeder) openFeederDrawer(feeder);
  });

  $("#add-feeder-btn").click(function() {
    $("#new-feeder-code").val(nextFeederCode());
    $("#new-feeder-capacity").val("");
    $("#addFeederModal").addClass("active");
  });

  $("#closeAddFeederModal").click(function() { $("#addFeederModal").removeClass("active"); });

  $("#confirmAddFeeder").click(async function() {
    let code = $("#new-feeder-code").val().trim().toUpperCase();
    let capacityRaw = $("#new-feeder-capacity").val().trim();

    if (!code) {
      showToast("Feeder number is required.", "error");
      return;
    }
    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) {
      showToast("Feeder number can only use letters, numbers, - and _ (3–30 characters).", "error");
      return;
    }

    let capacity = null;
    if (capacityRaw !== "") {
      capacity = Number(capacityRaw);
      if (isNaN(capacity) || capacity <= 0) {
        showToast("Feed capacity must be a number greater than 0.", "error");
        return;
      }
    }

    const res = await addFeeder(code, capacity);
    if (res.success) {
      $("#addFeederModal").removeClass("active");
      loadFeeders();
      showToast(res.message, 'success');
    } else {
      showToast(res.message, 'error');
    }
  });

  $("#feeder-search, #feeder-status-filter").on("input change", function() { renderFeederTable(); });

  // ---- shared ----
  $("#farmer-search-input").on("input", async function() {
    let query = $(this).val().trim();
    if (query.length < 2) {
      $("#farmer-search-results").html('<div class="table-loading" style="padding:20px;">Type at least 2 characters to search...</div>');
      return;
    }

    const farmers = await searchFarmers(query);
    if (farmers.length) {
      let html = '<div style="display:flex; flex-direction:column; gap:8px;">';
      farmers.forEach(f => {
        html += `
          <div class="farmer-result-item" data-id="${f.farmer_id}" style="padding:12px; border:1px solid #eef2ff; border-radius:12px; cursor:pointer; transition:all 0.2s;">
            <div style="font-weight:600;">${escapeHtml(f.first_name)} ${escapeHtml(f.last_name)}</div>
            <div style="font-size:12px; color:#6b7280;">${escapeHtml(f.email)} | ${escapeHtml(f.phone_number)}</div>
          </div>
        `;
      });
      html += '</div>';
      $("#farmer-search-results").html(html);
      $(".farmer-result-item").click(function() {
        let farmerId = $(this).data("id");
        confirmClaimDevice(currentClaimDeviceId, farmerId);
      });
    } else {
      $("#farmer-search-results").html('<div class="table-empty" style="padding:20px;">No farmers found.</div>');
    }
  });

  $("#closeFarmerModal").click(function() {
    $("#farmerSearchModal").removeClass("active");
  });
  
  $(".modal-reason").click(function(e) {
    if (e.target === this) $(this).removeClass("active");
  });

  $("#confirm-cancel-btn").click(function() {
    $("#confirmModal").removeClass("active");
    pendingDeleteId = null;
  });
  
  $("#confirm-confirm-btn").click(async function() {
    if (pendingDeleteType === 'feeder') {
      await confirmDeleteFeeder();
    } else {
      await confirmDelete();
    }
  });

  $("#device-search, #device-status-filter").on("input change", function() { renderDeviceTable(); });
  $("#device-drawer-close, #device-backdrop").on("click", closeDrawer);

  loadDevices();
  loadFeeders();
});