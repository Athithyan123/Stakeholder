// ── TBA StakeholderMS – Shared App JS ──

// ── Toast ──
function showToast(msg, type='info', duration=3200) {
  let c = document.getElementById('toast-container');
  if (!c) { c = document.createElement('div'); c.id='toast-container'; document.body.appendChild(c); }
  const icons = {success:'✅',error:'❌',info:'ℹ️',warning:'⚠️'};
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => { t.style.animation='toastIn .25s ease reverse'; setTimeout(()=>t.remove(),220); }, duration);
}

// ── Sidebar ──
function initSidebar() {
  const toggle  = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (!toggle || !sidebar) return;
  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    if (overlay) { overlay.style.display = sidebar.classList.contains('open') ? 'block' : 'none'; }
  });
  if (overlay) overlay.addEventListener('click', () => { sidebar.classList.remove('open'); overlay.style.display='none'; });
}

// ── Active Nav from data-href ──
function initNav() {
  const cur = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-item').forEach(item => {
    const href = item.getAttribute('data-href') || '';
    if (href === cur) item.classList.add('active');
    item.addEventListener('click', () => { if (href) window.location.href = href; });
  });
}

// ── Tabs ──
function initTabs() {
  // Pattern 1: .tab-bar[data-tab-group] + sibling div[data-tab-group]
  document.querySelectorAll('.tab-bar[data-tab-group]').forEach(bar => {
    const groupId = bar.getAttribute('data-tab-group');
    // Find sibling container with same group id
    const container = bar.nextElementSibling && bar.nextElementSibling.getAttribute('data-tab-group') === groupId
      ? bar.nextElementSibling
      : document.querySelector(`div[data-tab-group="${groupId}"]`);
    bar.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        bar.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        if (container) container.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        if (container) {
          const panel = container.querySelector(`[data-panel="${btn.dataset.tab}"]`);
          if (panel) panel.classList.add('active');
        }
      });
    });
  });
  // Pattern 2: single container with both buttons and panels
  document.querySelectorAll('[data-tab-group]:not(.tab-bar)').forEach(group => {
    if (group.closest('.tab-bar')) return;
    group.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        group.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = group.querySelector(`[data-panel="${btn.dataset.tab}"]`);
        if (panel) panel.classList.add('active');
      });
    });
  });
}

// ── Fade-in on scroll ──
function initFade() {
  const els = document.querySelectorAll('.fd');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) { setTimeout(()=>e.target.classList.add('show'), i*70); io.unobserve(e.target); }
    });
  }, { threshold:0.08 });
  els.forEach(el => io.observe(el));
}

// ── Local Stores ──
const SM = {
  get:    ()    => JSON.parse(localStorage.getItem('sm_stakeholders')||'[]'),
  save:   (d)   => localStorage.setItem('sm_stakeholders', JSON.stringify(d)),
  add:    (s)   => { const d=SM.get(); d.push({...s,id:Date.now()}); SM.save(d); },
  remove: (id)  => { SM.save(SM.get().filter(s=>s.id!==id)); },
};
const RQ = {
  get:    ()    => JSON.parse(localStorage.getItem('sm_requirements')||'[]'),
  save:   (d)   => localStorage.setItem('sm_requirements', JSON.stringify(d)),
  add:    (r)   => { const d=RQ.get(); d.push({...r,id:Date.now()}); RQ.save(d); },
  remove: (id)  => { RQ.save(RQ.get().filter(r=>r.id!==id)); },
};
const CR = {
  get:    ()    => JSON.parse(localStorage.getItem('sm_changes')||'[]'),
  save:   (d)   => localStorage.setItem('sm_changes', JSON.stringify(d)),
  add:    (c)   => {
    const d=CR.get();
    d.push({...c,id:Date.now(),status:'Submitted',date:new Date().toLocaleDateString('en-IN')});
    CR.save(d);
  },
  remove: (id)  => { CR.save(CR.get().filter(c=>c.id!==id)); },
  update: (id,patch) => { CR.save(CR.get().map(c=>c.id===id?{...c,...patch}:c)); },
};

// ── Dashboard Stats ──
function updateDashboardStats() {
  const sh=SM.get(), rq=RQ.get(), cr=CR.get();
  const hi=sh.filter(s=>s.power==='High'&&s.interest==='High').length;
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
  set('stat-total',   sh.length);
  set('stat-high',    hi);
  set('stat-reqs',    rq.length);
  set('stat-changes', cr.filter(c=>c.status==='Submitted').length);
}

// ── Date display ──
function setDate(id) {
  const el=document.getElementById(id);
  if (el) el.textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',year:'numeric',month:'short',day:'numeric'});
}

// ── DOMContentLoaded ──
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  initNav();
  initTabs();
  initFade();
  setDate('topbar-date');
  if (document.getElementById('stat-total')) updateDashboardStats();
});
