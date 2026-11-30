<style>
.set-wrap { padding: 32px; max-width: 860px; }
@keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
.s1{animation:fadeUp .4s ease .05s both}
.s2{animation:fadeUp .4s ease .15s both}
.s3{animation:fadeUp .4s ease .25s both}

.set-section {
  background: #fff;
  border-radius: 18px;
  border: 1px solid rgba(0,48,135,0.07);
  overflow: hidden;
  margin-bottom: 20px;
}
.set-section-head {
  padding: 18px 24px;
  border-bottom: 1px solid rgba(0,48,135,0.06);
  display: flex;
  align-items: center;
  gap: 10px;
}
.set-section-head h3 {
  font-family: 'Manrope', sans-serif;
  font-size: 13px;
  font-weight: 800;
  color: #111827;
  text-transform: uppercase;
  letter-spacing: .08em;
}
.set-section-head .material-symbols-outlined { font-size:18px; color:#003087; }

.set-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid rgba(0,48,135,0.04);
  gap: 16px;
}
.set-row:last-child { border-bottom: none; }
.set-row-left {}
.set-row-label {
  font-family: 'Manrope', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #111827;
}
.set-row-desc { font-size: 11px; color: #9ca3af; margin-top: 2px; }

/* Toggle switch */
.toggle-wrap { position: relative; width: 44px; height: 24px; flex-shrink: 0; }
.toggle-wrap input { opacity: 0; width: 0; height: 0; position: absolute; }
.toggle-track {
  position: absolute; inset: 0;
  background: #e5e7eb;
  border-radius: 999px;
  cursor: pointer;
  transition: background .25s;
}
.toggle-track::after {
  content: '';
  position: absolute;
  width: 18px; height: 18px;
  border-radius: 50%;
  background: #fff;
  top: 3px; left: 3px;
  transition: transform .25s;
  box-shadow: 0 1px 3px rgba(0,0,0,.2);
}
.toggle-wrap input:checked + .toggle-track { background: #003087; }
.toggle-wrap input:checked + .toggle-track::after { transform: translateX(20px); }

/* Profile card */
.profile-card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0,48,135,0.06);
}
.profile-avatar-lg {
  width: 60px; height: 60px;
  border-radius: 16px;
  background: linear-gradient(135deg, #001d59, #003087);
  display: flex; align-items: center; justify-content: center;
  font-family: 'Manrope', sans-serif;
  font-size: 18px;
  font-weight: 800;
  color: #fff;
  flex-shrink: 0;
}
.profile-info h4 { font-family:'Manrope',sans-serif; font-size:15px; font-weight:700; color:#111827; }
.profile-info p { font-size:12px; color:#9ca3af; margin-top:3px; }
.change-photo-btn {
  margin-left: auto;
  padding: 8px 16px;
  border: 1.5px solid rgba(0,48,135,0.15);
  border-radius: 10px;
  background: #fff;
  font-family: 'Manrope',sans-serif;
  font-size: 11px;
  font-weight: 700;
  color: #003087;
  text-transform: uppercase;
  letter-spacing: .05em;
  cursor: pointer;
  transition: all .2s;
  flex-shrink: 0;
}
.change-photo-btn:hover { background: #eef5ff; }

.save-btn {
  padding: 12px 28px;
  background: linear-gradient(135deg, #001d59, #003087);
  color: #fff;
  border: none;
  border-radius: 12px;
  font-family: 'Manrope',sans-serif;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .07em;
  cursor: pointer;
  transition: all .2s;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}
.save-btn:hover { opacity: .9; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(0,29,89,0.2); }
</style>

<div class="set-wrap">

  <!-- Profile -->
  <div class="set-section s1">
    <div class="set-section-head">
      <span class="material-symbols-outlined">manage_accounts</span>
      <h3>Admin Profile</h3>
    </div>
    <div class="profile-card">
      <div class="profile-avatar-lg">AD</div>
      <div class="profile-info">
        <h4>Administrator</h4>
        <p>admin@wonderpets.ph · Super Admin</p>
      </div>
      <button class="change-photo-btn">Change Photo</button>
    </div>
    <div class="set-row">
      <div class="set-row-left">
        <div class="set-row-label">Full Name</div>
        <div class="set-row-desc">Your display name in the admin panel</div>
      </div>
      <input type="text" value="Administrator" style="padding:8px 14px;border:1.5px solid rgba(0,48,135,0.12);border-radius:10px;font-family:'Inter',sans-serif;font-size:13px;outline:none;transition:all .2s;width:220px;" onfocus="this.style.borderColor='#00bdfd'" onblur="this.style.borderColor='rgba(0,48,135,0.12)'" />
    </div>
    <div class="set-row">
      <div class="set-row-left">
        <div class="set-row-label">Email Address</div>
        <div class="set-row-desc">Login email for this account</div>
      </div>
      <input type="email" value="admin@wonderpets.ph" style="padding:8px 14px;border:1.5px solid rgba(0,48,135,0.12);border-radius:10px;font-family:'Inter',sans-serif;font-size:13px;outline:none;transition:all .2s;width:220px;" onfocus="this.style.borderColor='#00bdfd'" onblur="this.style.borderColor='rgba(0,48,135,0.12)'" />
    </div>
    <div style="padding:16px 24px;">
      <button class="save-btn"><span class="material-symbols-outlined" style="font-size:16px;">save</span>Save Changes</button>
    </div>
  </div>

  <!-- Notifications -->
  <div class="set-section s2">
    <div class="set-section-head">
      <span class="material-symbols-outlined">notifications</span>
      <h3>Notification Preferences</h3>
    </div>
    <div class="set-row">
      <div><div class="set-row-label">New Registrations</div><div class="set-row-desc">Alert when a new farmer registers</div></div>
      <label class="toggle-wrap"><input type="checkbox" checked /><div class="toggle-track"></div></label>
    </div>
    <div class="set-row">
      <div><div class="set-row-label">Pending Approvals</div><div class="set-row-desc">Daily digest of pending reviews</div></div>
      <label class="toggle-wrap"><input type="checkbox" checked /><div class="toggle-track"></div></label>
    </div>
    <div class="set-row">
      <div><div class="set-row-label">System Updates</div><div class="set-row-desc">Notify on new system versions</div></div>
      <label class="toggle-wrap"><input type="checkbox" /><div class="toggle-track"></div></label>
    </div>
    <div class="set-row">
      <div><div class="set-row-label">Email Notifications</div><div class="set-row-desc">Send alerts to your email</div></div>
      <label class="toggle-wrap"><input type="checkbox" checked /><div class="toggle-track"></div></label>
    </div>
  </div>

  <!-- Security -->
  <div class="set-section s3">
    <div class="set-section-head">
      <span class="material-symbols-outlined">security</span>
      <h3>Security</h3>
    </div>
    <div class="set-row">
      <div><div class="set-row-label">Two-Factor Authentication</div><div class="set-row-desc">Add an extra layer of security</div></div>
      <label class="toggle-wrap"><input type="checkbox" /><div class="toggle-track"></div></label>
    </div>
    <div class="set-row">
      <div><div class="set-row-label">Session Timeout</div><div class="set-row-desc">Auto logout after inactivity</div></div>
      <select style="padding:8px 14px;border:1.5px solid rgba(0,48,135,0.12);border-radius:10px;font-family:'Manrope',sans-serif;font-size:12px;font-weight:700;color:#374151;outline:none;cursor:pointer;">
        <option>30 minutes</option>
        <option>1 hour</option>
        <option>4 hours</option>
        <option>Never</option>
      </select>
    </div>
    <div class="set-row">
      <div><div class="set-row-label">Change Password</div><div class="set-row-desc">Update your admin password</div></div>
      <button style="padding:8px 16px;border:1.5px solid rgba(0,48,135,0.15);border-radius:10px;background:#fff;font-family:'Manrope',sans-serif;font-size:11px;font-weight:700;color:#003087;text-transform:uppercase;letter-spacing:.05em;cursor:pointer;" onmouseover="this.style.background='#eef5ff'" onmouseout="this.style.background='#fff'">Update Password</button>
    </div>
  </div>

</div>