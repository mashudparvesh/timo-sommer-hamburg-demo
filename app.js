(function () {
  const CFG_KEY = 'agency_site_data_v5';
  const LEADS_KEY = 'agency_site_leads_v5';

  function getDefaultConfig() {
    const el = document.getElementById('default-config');
    return el ? JSON.parse(el.textContent) : {};
  }
  function getConfig() {
    try {
      const saved = localStorage.getItem(CFG_KEY);
      return saved ? { ...getDefaultConfig(), ...JSON.parse(saved) } : getDefaultConfig();
    } catch { return getDefaultConfig(); }
  }
  function getLeads() {
    try {
      const saved = localStorage.getItem(LEADS_KEY);
      return saved ? JSON.parse(saved) : [{ date: 'Sample', type: 'Consultation', name: 'Claire Bennett', contact: '+1 555-0199', details: 'Full project inquiry' }];
    } catch { return []; }
  }
  function saveLead(entry) {
    const list = getLeads();
    list.unshift({ date: new Date().toLocaleDateString(), ...entry });
    localStorage.setItem(LEADS_KEY, JSON.stringify(list));
  }
  function openModal(html) {
    const ov = document.getElementById('modal-overlay');
    const body = document.getElementById('modal-body');
    if (!ov || !body) return;
    body.innerHTML = html;
    ov.classList.remove('hidden'); ov.classList.add('flex');
  }
  function closeModal() {
    const ov = document.getElementById('modal-overlay');
    if (ov) { ov.classList.add('hidden'); ov.classList.remove('flex'); }
  }

  function initPublicSite() {
    if (typeof AOS !== 'undefined') AOS.init({ duration: 650, once: true });
    if (typeof lucide !== 'undefined') lucide.createIcons();
    const cfg = getConfig();

    document.querySelectorAll('[data-field]').forEach(el => {
      const key = el.getAttribute('data-field');
      if (cfg[key] !== undefined) el.textContent = cfg[key];
    });
    const heroImg = document.getElementById('hero-img');
    if (heroImg && cfg.hero_image) heroImg.src = cfg.hero_image;
    const aboutImg = document.getElementById('about-img');
    if (aboutImg && cfg.about_image) aboutImg.src = cfg.about_image;

    const statsRow = document.getElementById('stats-row');
    if (statsRow && cfg.stats) {
      statsRow.innerHTML = cfg.stats.map(s => `<div><p class="text-2xl font-extrabold">${s.value}</p><p class="text-xs opacity-75">${s.label}</p></div>`).join('');
    }

    const filtersEl = document.getElementById('service-filters');
    const servicesGrid = document.getElementById('services-grid');
    function renderServices(cat = 'All') {
      if (!servicesGrid || !cfg.services) return;
      const items = cat === 'All' ? cfg.services : cfg.services.filter(s => s.category === cat);
      servicesGrid.innerHTML = items.map(s => `
        <div class="bg-white/95 text-slate-900 p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl transition flex flex-col justify-between">
          <div>
            <span class="text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-full">${s.category}</span>
            <h3 class="font-bold text-lg mt-3">${s.title}</h3>
            <p class="text-sm text-slate-600 mt-2">${s.description}</p>
          </div>
          <div class="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between">
            <span class="font-bold">${s.price}</span>
            <a href="#booking" data-book-service="${s.title}" class="text-xs font-bold underline">Select &rarr;</a>
          </div>
        </div>
      `).join('');
      servicesGrid.querySelectorAll('[data-book-service]').forEach(btn => btn.addEventListener('click', () => {
        const inp = document.getElementById('lead-service');
        if (inp) inp.value = btn.getAttribute('data-book-service');
      }));
    }
    if (filtersEl && cfg.services) {
      const cats = ['All', ...new Set(cfg.services.map(s => s.category))];
      filtersEl.innerHTML = cats.map((c, i) => `<button data-cat="${c}" class="px-4 py-1.5 rounded-full text-xs font-semibold ${i===0 ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-800'}">${c}</button>`).join('');
      filtersEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        filtersEl.querySelectorAll('button').forEach(x => { x.className = 'px-4 py-1.5 rounded-full text-xs font-semibold bg-slate-200 text-slate-800'; });
        b.className = 'px-4 py-1.5 rounded-full text-xs font-semibold bg-amber-600 text-white';
        renderServices(b.getAttribute('data-cat'));
      }));
      renderServices();
    }

    const scopeEl = document.getElementById('est-scope');
    const addonsEl = document.getElementById('est-addons');
    const totalEl = document.getElementById('est-total');
    const scopeValEl = document.getElementById('est-scope-val');
    function calcEst() {
      if (!scopeEl || !totalEl) return;
      const scope = Number(scopeEl.value || 1);
      if (scopeValEl) scopeValEl.textContent = scope;
      let extra = 0;
      document.querySelectorAll('.est-addon:checked').forEach(cb => { extra += Number(cb.value || 0); });
      const low = Number(cfg.estimator_base_price || 200) + scope * 80 + extra;
      const high = Math.round(low * 1.25);
      totalEl.textContent = `$${low} – $${high}`;
    }
    if (addonsEl && cfg.estimator_addons) {
      addonsEl.innerHTML = cfg.estimator_addons.map(a => `<label class="flex items-center gap-2.5 bg-black/20 p-3 rounded-xl border border-white/15 cursor-pointer text-sm"><input type="checkbox" value="${a.price}" class="est-addon" /><span>${a.label} (+$${a.price})</span></label>`).join('');
      addonsEl.querySelectorAll('.est-addon').forEach(cb => cb.addEventListener('change', calcEst));
    }
    if (scopeEl) { scopeEl.addEventListener('input', calcEst); calcEst(); }
    const lockBtn = document.getElementById('lock-est-btn');
    if (lockBtn) lockBtn.addEventListener('click', () => {
      const det = document.getElementById('lead-details');
      if (det && totalEl) det.value = `Locked Estimate: ${totalEl.textContent} (Scope ${scopeEl.value}/10)`;
    });

    const portGrid = document.getElementById('portfolio-grid');
    if (portGrid && cfg.portfolio) {
      portGrid.innerHTML = cfg.portfolio.map((p, i) => `
        <div class="group relative rounded-2xl overflow-hidden shadow-md cursor-pointer aspect-[4/3]" data-port-idx="${i}">
          <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4 text-white">
            <span class="text-[11px] uppercase tracking-wider opacity-80 font-bold">${p.category}</span>
            <h4 class="font-bold text-sm">${p.title}</h4>
          </div>
        </div>
      `).join('');
      portGrid.querySelectorAll('[data-port-idx]').forEach(card => card.addEventListener('click', () => {
        const p = cfg.portfolio[Number(card.getAttribute('data-port-idx'))];
        openModal(`<img src="${p.image}" class="w-full rounded-2xl mb-4" /><span class="text-xs font-bold text-slate-500 uppercase">${p.category}</span><h3 class="text-2xl font-bold mt-1 text-slate-900">${p.title}</h3>`);
      }));
    }

    const testGrid = document.getElementById('testimonials-grid');
    if (testGrid && cfg.testimonials) {
      testGrid.innerHTML = cfg.testimonials.map(t => `<div class="bg-white/95 text-slate-900 p-6 rounded-2xl border border-slate-200 space-y-3"><div class="text-amber-500 text-sm">★★★★★</div><p class="text-slate-700 text-sm">"${t.quote}"</p><div><p class="font-bold text-sm">${t.author}</p><p class="text-xs text-slate-500">${t.role}</p></div></div>`).join('');
    }

    const blogGrid = document.getElementById('blog-grid');
    if (blogGrid && cfg.blogs) {
      blogGrid.innerHTML = cfg.blogs.map((b, i) => `
        <article class="bg-white text-slate-900 rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition flex flex-col">
          <img src="${b.image}" alt="${b.title}" class="h-44 w-full object-cover" />
          <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
            <div><span class="text-xs text-slate-500">${b.date} &bull; ${b.read_time}</span><h3 class="font-bold text-lg mt-1">${b.title}</h3><p class="text-sm text-slate-600 mt-2">${b.summary}</p></div>
            <button data-blog-idx="${i}" class="text-sm font-bold underline text-left">Read Article &rarr;</button>
          </div>
        </article>
      `).join('');
      blogGrid.querySelectorAll('[data-blog-idx]').forEach(btn => btn.addEventListener('click', () => {
        const b = cfg.blogs[Number(btn.getAttribute('data-blog-idx'))];
        openModal(`<img src="${b.image}" class="w-full h-56 object-cover rounded-2xl mb-4" /><span class="text-xs text-slate-500">${b.date} &bull; ${b.read_time}</span><h2 class="text-2xl font-bold mt-1 mb-4 text-slate-900">${b.title}</h2><p class="text-slate-700 whitespace-pre-line leading-relaxed">${b.body}</p>`);
      }));
    }

    const carList = document.getElementById('careers-list');
    if (carList && cfg.careers) {
      carList.innerHTML = cfg.careers.map((c, i) => `
        <div class="bg-white text-slate-900 p-6 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div><h3 class="font-bold text-lg">${c.role}</h3><p class="text-xs text-slate-500">${c.type} &bull; ${c.location} &bull; ${c.pay}</p><p class="text-sm text-slate-600 mt-2">${c.summary}</p></div>
          <button data-apply-idx="${i}" class="bg-slate-900 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shrink-0">Apply Now</button>
        </div>
      `).join('');
      carList.querySelectorAll('[data-apply-idx]').forEach(btn => btn.addEventListener('click', () => {
        const c = cfg.careers[Number(btn.getAttribute('data-apply-idx'))];
        openModal(`<h3 class="text-xl font-bold mb-2 text-slate-900">Apply: ${c.role}</h3><form id="career-form" class="space-y-3 mt-4"><input id="app-name" required placeholder="Full Name" class="w-full px-3 py-2 border rounded-xl text-slate-900" /><input id="app-contact" required placeholder="Email or Phone" class="w-full px-3 py-2 border rounded-xl text-slate-900" /><textarea id="app-note" rows="3" placeholder="Brief experience..." class="w-full px-3 py-2 border rounded-xl text-slate-900"></textarea><button class="w-full bg-slate-900 text-white font-bold py-2.5 rounded-xl">Submit Application</button></form>`);
        const cf = document.getElementById('career-form');
        if (cf) cf.addEventListener('submit', e => {
          e.preventDefault();
          saveLead({ type: 'Job Application', name: document.getElementById('app-name').value, contact: document.getElementById('app-contact').value, details: `${c.role}: ${document.getElementById('app-note').value}` });
          closeModal();
          alert('Application submitted!');
        });
      }));
    }

    const faqList = document.getElementById('faq-list');
    if (faqList && cfg.faqs) {
      faqList.innerHTML = cfg.faqs.map(f => `<details class="bg-black/15 border border-current/15 rounded-xl p-4 cursor-pointer"><summary class="font-semibold text-sm">${f.q}</summary><p class="text-xs opacity-80 mt-2">${f.a}</p></details>`).join('');
    }

    const leadForm = document.getElementById('lead-form');
    if (leadForm) leadForm.addEventListener('submit', e => {
      e.preventDefault();
      saveLead({ type: 'Consultation', name: document.getElementById('lead-name').value, contact: `${document.getElementById('lead-phone').value} | ${document.getElementById('lead-email').value}`, details: `${document.getElementById('lead-service').value} — ${document.getElementById('lead-details').value}` });
      leadForm.reset();
      const ok = document.getElementById('lead-success');
      if (ok) ok.classList.remove('hidden');
    });

    const closeBtn = document.getElementById('modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
  }

  function initAdminPanel() {
    const loginBox = document.getElementById('admin-login');
    const panel = document.getElementById('admin-panel');
    if (!loginBox || !panel) return;
    const loginBtn = document.getElementById('login-btn');
    const passInp = document.getElementById('admin-pass');
    const errEl = document.getElementById('login-err');

    function showDashboard() {
      loginBox.classList.add('hidden'); panel.classList.remove('hidden');
      const cfg = getConfig();
      document.getElementById('ed-name').value = cfg.business_name || '';
      document.getElementById('ed-tagline').value = cfg.tagline || '';
      document.getElementById('ed-phone').value = cfg.phone || '';
      document.getElementById('ed-address').value = cfg.address || '';
      document.getElementById('ed-hero-h').value = cfg.hero_headline || '';
      document.getElementById('ed-hero-p').value = cfg.hero_subtext || '';
      document.getElementById('ed-hero-img').value = cfg.hero_image || '';
      document.getElementById('ed-about-img').value = cfg.about_image || '';
      document.getElementById('ed-about-h').value = cfg.about_headline || '';
      document.getElementById('ed-about-p').value = cfg.about_text || '';

      document.getElementById('ed-services-list').innerHTML = (cfg.services || []).map((s, i) => `<div class="grid sm:grid-cols-3 gap-2"><input data-srv-title="${i}" value="${s.title}" class="px-3 py-1.5 border rounded text-sm" /><input data-srv-price="${i}" value="${s.price}" class="px-3 py-1.5 border rounded text-sm" /><input data-srv-desc="${i}" value="${s.description}" class="px-3 py-1.5 border rounded text-sm" /></div>`).join('');
      document.getElementById('ed-gallery-list').innerHTML = (cfg.portfolio || []).map((p, i) => `<div class="p-3 border rounded-xl space-y-1"><input data-gal-title="${i}" value="${p.title}" class="w-full px-2 py-1 border rounded text-xs font-semibold" /><input id="gal-img-${i}" data-gal-img="${i}" value="${p.image}" class="w-full px-2 py-1 border rounded text-xs" /><input type="file" accept="image/*" data-upload-target="gal-img-${i}" class="text-xs" /></div>`).join('');

      panel.querySelectorAll('[data-upload-target]').forEach(fileInp => fileInp.addEventListener('change', e => {
        const file = e.target.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = () => { document.getElementById(fileInp.getAttribute('data-upload-target')).value = reader.result; };
        reader.readAsDataURL(file);
      }));

      document.getElementById('leads-tbody').innerHTML = getLeads().map(l => `<tr><td class="p-3 text-xs">${l.date}</td><td class="p-3 font-semibold text-xs">${l.type}</td><td class="p-3">${l.name}</td><td class="p-3 text-xs">${l.contact}</td><td class="p-3 text-xs">${l.details}</td></tr>`).join('');
    }

    loginBtn.addEventListener('click', () => {
      if (passInp.value === 'demo1234') showDashboard();
      else errEl.classList.remove('hidden');
    });

    document.getElementById('save-cfg-btn').addEventListener('click', () => {
      const cfg = getConfig();
      cfg.business_name = document.getElementById('ed-name').value;
      cfg.tagline = document.getElementById('ed-tagline').value;
      cfg.phone = document.getElementById('ed-phone').value;
      cfg.address = document.getElementById('ed-address').value;
      cfg.hero_headline = document.getElementById('ed-hero-h').value;
      cfg.hero_subtext = document.getElementById('ed-hero-p').value;
      cfg.hero_image = document.getElementById('ed-hero-img').value;
      cfg.about_image = document.getElementById('ed-about-img').value;
      cfg.about_headline = document.getElementById('ed-about-h').value;
      cfg.about_text = document.getElementById('ed-about-p').value;
      (cfg.services || []).forEach((s, i) => {
        s.title = document.querySelector(`[data-srv-title="${i}"]`).value;
        s.price = document.querySelector(`[data-srv-price="${i}"]`).value;
        s.description = document.querySelector(`[data-srv-desc="${i}"]`).value;
      });
      (cfg.portfolio || []).forEach((p, i) => {
        p.title = document.querySelector(`[data-gal-title="${i}"]`).value;
        p.image = document.querySelector(`[data-gal-img="${i}"]`).value;
      });
      localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
      const toast = document.getElementById('save-toast');
      toast.classList.remove('hidden');
      setTimeout(() => toast.classList.add('hidden'), 3000);
    });
    document.getElementById('reset-cfg-btn').addEventListener('click', () => { localStorage.removeItem(CFG_KEY); showDashboard(); });
    document.getElementById('clear-leads-btn').addEventListener('click', () => { localStorage.removeItem(LEADS_KEY); showDashboard(); });
  }

  document.addEventListener('DOMContentLoaded', () => { initPublicSite(); initAdminPanel(); });
})();
