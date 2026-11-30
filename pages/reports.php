<style>
.rp-wrap { padding: 32px; max-width: 1400px; }
@keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:none} }
.r1{animation:fadeUp .4s ease .05s both}
.r2{animation:fadeUp .4s ease .15s both}
.r3{animation:fadeUp .4s ease .25s both}

.rp-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:18px; margin-bottom:28px; }
@media(max-width:900px){.rp-grid{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.rp-grid{grid-template-columns:1fr}}

.rp-card {
  background: #fff;
  border-radius: 18px;
  padding: 24px;
  border: 1px solid rgba(0,48,135,0.07);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: box-shadow .2s, transform .2s;
  cursor: pointer;
}
.rp-card:hover { box-shadow: 0 8px 28px rgba(0,29,89,0.09); transform: translateY(-2px); }
.rp-icon {
  width: 48px; height: 48px;
  border-radius: 14px;
  background: #eef5ff;
  display: flex; align-items: center; justify-content: center;
  color: #003087;
  font-size: 24px;
  flex-shrink: 0;
}
.rp-card-title { font-family:'Manrope',sans-serif; font-size:13px; font-weight:700; color:#111827; }
.rp-card-sub { font-size:11px; color:#9ca3af; margin-top:3px; }

.chart-placeholder {
  background: #fff;
  border-radius: 18px;
  padding: 32px;
  border: 1px solid rgba(0,48,135,0.07);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  gap: 14px;
  text-align: center;
}
.chart-placeholder .material-symbols-outlined { font-size: 52px; color: #c3e8ff; }
.chart-placeholder h3 { font-family:'DM Serif Display',serif; font-style:italic; font-size:22px; color:#001d59; }
.chart-placeholder p { font-size:13px; color:#9299b0; max-width:360px; }
.coming-btn {
  margin-top:8px;
  padding: 10px 24px;
  background: linear-gradient(135deg,#001d59,#003087);
  color: #fff;
  border: none;
  border-radius: 12px;
  font-family: 'Manrope',sans-serif;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .07em;
  cursor: pointer;
  opacity: .6;
}
</style>

<div class="rp-wrap">

  <div class="rp-grid r1">
    <div class="rp-card">
      <div class="rp-icon"><span class="material-symbols-outlined">summarize</span></div>
      <div><div class="rp-card-title">Monthly Summary</div><div class="rp-card-sub">Farmer & pet overview</div></div>
    </div>
    <div class="rp-card">
      <div class="rp-icon"><span class="material-symbols-outlined">trending_up</span></div>
      <div><div class="rp-card-title">Growth Analytics</div><div class="rp-card-sub">Registration trends</div></div>
    </div>
    <div class="rp-card">
      <div class="rp-icon"><span class="material-symbols-outlined">download</span></div>
      <div><div class="rp-card-title">Export Reports</div><div class="rp-card-sub">CSV / PDF export</div></div>
    </div>
  </div>

  <div class="chart-placeholder r2">
    <span class="material-symbols-outlined">bar_chart</span>
    <h3>Reports Coming Soon</h3>
    <p>Detailed analytics, charts, and exportable reports will be available in the next version of WonderPets Admin.</p>
    <button class="coming-btn">Coming in v3.0</button>
  </div>
</div>