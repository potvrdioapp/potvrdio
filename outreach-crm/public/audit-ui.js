// Expert Audit & Zero-Pitch Hook UI Controller (integrates with app.js globals: currentStore, showToast, selectStore, formatSerbianPhoneE164)

(function () {
  const modal = document.getElementById('expertAuditModal');
  const btnOpen = document.getElementById('btnOpenExpertAudit');
  const btnClose = document.getElementById('closeExpertAuditModal');
  const btnRunNew = document.getElementById('btnRunNewAudit');
  const btnOpenReport = document.getElementById('btnOpenShareableReport');
  const btnApplyToStore = document.getElementById('btnApplyAuditToStore');

  const storeNameEl = document.getElementById('auditModalStoreName');
  const statusBanner = document.getElementById('auditStatusBanner');
  const statusDot = document.getElementById('auditStatusDot');
  const statusText = document.getElementById('auditStatusText');
  const modelBadge = document.getElementById('auditModelBadge');

  const emptyState = document.getElementById('auditEmptyState');
  const resultsGrid = document.getElementById('auditResultsGrid');
  const summaryText = document.getElementById('auditSummaryText');
  const screenshotsGrid = document.getElementById('auditScreenshotsGrid');
  const findingsContainer = document.getElementById('auditFindingsContainer');

  const tabBtns = document.querySelectorAll('.audit-tab-btn');
  const tabHint = document.getElementById('auditTabHint');
  const subjectRow = document.getElementById('auditSubjectRow');
  const subjectInput = document.getElementById('auditOutreachSubject');
  const bodyInput = document.getElementById('auditOutreachBody');
  const btnCopyMsg = document.getElementById('btnAuditCopyMsg');
  const btnSendEmail = document.getElementById('btnAuditSendEmail');
  const btnOpenViber = document.getElementById('btnAuditOpenViber');
  const btnOpenWA = document.getElementById('btnAuditOpenWA');
  const editorNotesBox = document.getElementById('auditEditorNotesBox');
  const editorNotesText = document.getElementById('auditEditorNotesText');

  if (!modal || !btnOpen) return;

  let activeAudit = null;
  let activeTab = 'step1_email';
  let pollTimer = null;

  const STAGE_LABELS = {
    starting: 'Tarayıcı başlatılıyor...',
    crawling_home: '1/5 Mobil ana sayfa geziliyor & ekran görüntüsü alınıyor...',
    crawling_info_pages: '2/5 Kargo, iade ve hakkımızda sayfaları okunuyor...',
    crawling_checkout: '3/5 Gerçek ürün sepete eklenip mobil + masaüstü checkout inceleniyor...',
    analyzing_expert: '4/5 Gemini multimodal uzman analizi yapılıyor...',
    writing_outreach: '5/5 Anti-AI editör sıfır-satış Sırpça mesajları hazırlıyor...',
    done: 'İnceleme tamamlandı.'
  };

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function setStatusBanner(type, text, model = '') {
    statusBanner.classList.remove('hidden');
    statusText.textContent = text;
    modelBadge.textContent = model ? `Model: ${model}` : '';
    statusDot.className = 'w-2.5 h-2.5 rounded-full ' + (
      type === 'running' ? 'bg-amber-400 animate-pulse' :
      type === 'error' ? 'bg-rose-500' :
      'bg-emerald-400'
    );
  }

  function renderOutreachTab(tabKey) {
    activeTab = tabKey;
    tabBtns.forEach(b => {
      const isAct = b.dataset.auditTab === tabKey;
      b.className = isAct
        ? 'audit-tab-btn px-2 py-1 rounded bg-brand-600 text-white font-semibold'
        : 'audit-tab-btn px-2 py-1 rounded text-slate-400 hover:text-white';
    });

    const out = (activeAudit && activeAudit.outreach) || {};
    const reportUrl = activeAudit ? `https://potvrdio.online/r/${activeAudit.slug}/` : '';
    const fillUrl = (txt) => String(txt || '').replace(/\{\{REPORT_URL\}\}/g, reportUrl);

    if (tabKey === 'step1_email') {
      tabHint.textContent = 'Adım 1 (Sıfır Satış — Email): Potvrdio’dan bahsetmez, sadece 1 dakikalık ekran görüntülü notu göndermek için izin ister.';
      subjectRow.classList.remove('hidden');
      subjectInput.value = out.email_nopitch_subject || '';
      bodyInput.value = out.email_nopitch_body || '';
      btnSendEmail.classList.remove('hidden');
      btnOpenViber.classList.add('hidden');
      btnOpenWA.classList.add('hidden');
    } else if (tabKey === 'step1_viber') {
      tabHint.textContent = 'Adım 1 (Sıfır Satış — Viber/WhatsApp): Kısa, samimi, doğrudan kurucuya/mağaza hattına atılacak mesaj.';
      subjectRow.classList.add('hidden');
      bodyInput.value = out.viber_nopitch_body || '';
      btnSendEmail.classList.add('hidden');
      btnOpenViber.classList.remove('hidden');
      btnOpenViber.classList.add('flex');
      btnOpenWA.classList.remove('hidden');
      btnOpenWA.classList.add('flex');
    } else if (tabKey === 'step2_report') {
      tabHint.textContent = 'Adım 2 (Rapor Teslimi): Mağaza sahibi "Evet / pošaljite" dediğinde mini raporu (veya PDF’i) iletmek için.';
      subjectRow.classList.remove('hidden');
      subjectInput.value = out.email_report_delivery_subject || '';
      bodyInput.value = fillUrl(out.email_report_delivery_body || '');
      btnSendEmail.classList.remove('hidden');
      btnOpenViber.classList.remove('hidden');
      btnOpenViber.classList.add('flex');
      btnOpenWA.classList.add('hidden');
    } else if (tabKey === 'step3_bridge') {
      tabHint.textContent = 'Adım 3 (Potvrdio Köprüsü): Yalnızca mağaza sahibi rapora teşekkür edip sohbet açtıktan sonra kullanılır.';
      subjectRow.classList.add('hidden');
      bodyInput.value = out.email_potvrdio_bridge_body || '';
      btnSendEmail.classList.add('hidden');
      btnOpenViber.classList.remove('hidden');
      btnOpenViber.classList.add('flex');
      btnOpenWA.classList.add('hidden');
    }
  }

  function renderAudit(audit) {
    activeAudit = audit;
    if (!audit) {
      statusBanner.classList.add('hidden');
      emptyState.classList.remove('hidden');
      resultsGrid.classList.add('hidden');
      btnOpenReport.classList.add('hidden');
      btnApplyToStore.classList.add('hidden');
      return;
    }

    if (audit.status === 'running') {
      setStatusBanner('running', STAGE_LABELS[audit.stage] || 'İnceleniyor...', audit.model_used);
      btnRunNew.disabled = true;
      btnRunNew.classList.add('opacity-60');
    } else if (audit.status === 'failed') {
      setStatusBanner('error', `Hata: ${audit.error_message || 'Bilinmeyen hata'}`, audit.model_used);
      btnRunNew.disabled = false;
      btnRunNew.classList.remove('opacity-60');
    } else {
      setStatusBanner('done', 'Uzman incelemesi hazır. Ekran görüntülerini ve sıfır-satış taslağını aşağıdan inceleyebilirsiniz.', audit.model_used);
      btnRunNew.disabled = false;
      btnRunNew.classList.remove('opacity-60');
    }

    const shots = audit.screenshots || {};
    const shotEntries = [
      ['mobile_checkout', 'Mobil Checkout'],
      ['mobile_product', 'Mobil Ürün'],
      ['mobile_home', 'Mobil Ana Sayfa'],
      ['desktop_checkout', 'Masaüstü Checkout']
    ].filter(([k]) => shots[k]);

    const analysis = audit.analysis;
    if (!analysis && shotEntries.length === 0) {
      emptyState.classList.remove('hidden');
      resultsGrid.classList.add('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    resultsGrid.classList.remove('hidden');

    if (audit.status === 'completed') {
      btnOpenReport.href = `/report/${audit.slug}`;
      btnOpenReport.classList.remove('hidden');
      btnOpenReport.classList.add('flex');
      btnApplyToStore.classList.remove('hidden');
      btnApplyToStore.classList.add('flex');
    } else {
      btnOpenReport.classList.add('hidden');
      btnApplyToStore.classList.add('hidden');
    }

    summaryText.textContent = analysis?.store_summary_tr || 'Ekran görüntüleri alındı; uzman analizi bekleniyor veya API anahtarı gerekli.';

    screenshotsGrid.innerHTML = shotEntries.map(([key, label]) => `
      <a href="/audit-assets/${escHtml(shots[key])}" target="_blank" rel="noopener" class="group block bg-darkBg border border-darkBorder rounded-xl overflow-hidden hover:border-amber-400/60 transition-all">
        <div class="aspect-[9/14] bg-slate-950 overflow-hidden">
          <img src="/audit-assets/${escHtml(shots[key])}" alt="${escHtml(label)}" class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div class="px-2 py-1.5 text-[10px] font-medium text-slate-300 text-center truncate">${escHtml(label)}</div>
      </a>
    `).join('');

    const strengths = Array.isArray(analysis?.strengths) ? analysis.strengths : [];
    const findings = Array.isArray(analysis?.findings) ? analysis.findings : [];

    let html = '';
    if (strengths.length) {
      html += `
        <div class="p-3.5 rounded-xl bg-emerald-950/25 border border-emerald-500/25 space-y-2">
          <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-400">İyi Yaptıkları (Güven Köprüsü)</div>
          ${strengths.map(s => `
            <div class="text-xs text-slate-200">
              <span class="font-semibold text-emerald-300">✓ ${escHtml(s.title_sr)}:</span> ${escHtml(s.detail_sr)}
              ${s.detail_tr ? `<div class="text-[11px] text-slate-400 mt-0.5">(${escHtml(s.detail_tr)})</div>` : ''}
            </div>
          `).join('')}
        </div>
      `;
    }

    const catBadges = {
      mobile_ux: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
      checkout_cro: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
      cod_risk: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    };

    html += findings.map((f, i) => `
      <div class="p-4 rounded-xl bg-darkBg/90 border border-darkBorder space-y-2">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-mono font-bold text-slate-500">#${i + 1}</span>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full border ${catBadges[f.category] || catBadges.checkout_cro}">${escHtml(f.category)}</span>
            ${f.severity === 'high' ? '<span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">Yüksek Öncelik</span>' : ''}
          </div>
        </div>
        <h5 class="text-xs font-bold text-white">${escHtml(f.title_sr)}</h5>
        ${f.summary_tr ? `<p class="text-[11px] text-amber-200/90">${escHtml(f.summary_tr)}</p>` : ''}
        <p class="text-xs text-slate-300 leading-relaxed">${escHtml(f.detail_sr)}</p>
        ${f.evidence ? `<div class="text-[11px] font-mono text-slate-400 bg-darkCard px-2.5 py-1.5 rounded-lg border border-darkBorder/80">Kanıt: ${escHtml(f.evidence)}</div>` : ''}
      </div>
    `).join('');

    findingsContainer.innerHTML = html;

    if (audit.outreach?.editor_notes_tr) {
      editorNotesBox.classList.remove('hidden');
      editorNotesText.textContent = audit.outreach.editor_notes_tr;
    } else {
      editorNotesBox.classList.add('hidden');
    }

    renderOutreachTab(activeTab);
    if (window.lucide) lucide.createIcons();
  }

  async function pollAudit(auditId) {
    stopPolling();
    pollTimer = setInterval(async () => {
      try {
        const res = await fetch(`/api/audits/${auditId}`);
        if (!res.ok) return;
        const data = await res.json();
        renderAudit(data);
        if (data.status !== 'running') {
          stopPolling();
          if (data.status === 'completed') {
            showToast('Uzman incelemesi tamamlandı!');
          }
        }
      } catch {
        // ignore transient poll errors
      }
    }, 2000);
  }

  async function openModal() {
    if (!currentStore) return;
    storeNameEl.textContent = `· ${currentStore.name}`;
    modal.classList.remove('hidden');
    stopPolling();

    try {
      const res = await fetch(`/api/stores/${currentStore.id}/audits`);
      const audits = await res.json();
      const latest = Array.isArray(audits) && audits.length ? audits[0] : null;
      renderAudit(latest);
      if (latest && latest.status === 'running') {
        pollAudit(latest.id);
      }
    } catch (err) {
      showToast('İnceleme geçmişi yüklenemedi: ' + err.message);
    }
    if (window.lucide) lucide.createIcons();
  }

  btnOpen.addEventListener('click', openModal);
  btnClose.addEventListener('click', () => {
    stopPolling();
    modal.classList.add('hidden');
  });

  btnRunNew.addEventListener('click', async () => {
    if (!currentStore) return;
    btnRunNew.disabled = true;
    btnRunNew.classList.add('opacity-60');
    setStatusBanner('running', 'Tarayıcı başlatılıyor...');
    try {
      const res = await fetch(`/api/stores/${currentStore.id}/audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Başlatılamadı');
      renderAudit(data);
      pollAudit(data.id);
    } catch (err) {
      btnRunNew.disabled = false;
      btnRunNew.classList.remove('opacity-60');
      setStatusBanner('error', err.message);
    }
  });

  btnApplyToStore.addEventListener('click', async () => {
    if (!activeAudit) return;
    try {
      const res = await fetch(`/api/audits/${activeAudit.id}/apply`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'İşlenemedi');
      showToast('Hook, fırsatlar, tech stack ve Sıfır-Satış şablonu CRM’e işlendi!');
      if (typeof selectStore === 'function' && currentStore) {
        await selectStore(currentStore.id);
      }
    } catch (err) {
      showToast('Hata: ' + err.message);
    }
  });

  tabBtns.forEach(b => {
    b.addEventListener('click', () => renderOutreachTab(b.dataset.auditTab));
  });

  btnCopyMsg.addEventListener('click', async () => {
    const txt = bodyInput.value.trim();
    if (!txt) return;
    await navigator.clipboard.writeText(txt).catch(() => {});
    fetch('/api/clipboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: txt })
    }).catch(() => {});
    showToast('Mesaj kopyalandı!');
  });

  btnSendEmail.addEventListener('click', async () => {
    if (!currentStore) return;
    const subject = subjectInput.value.trim();
    const content = bodyInput.value.trim();
    if (!currentStore.email) {
      showToast('Bu mağazanın e-posta adresi kayıtlı değil.');
      return;
    }
    if (!subject || !content) {
      showToast('Konu ve mesaj metni boş olamaz.');
      return;
    }
    if (!confirm(`${currentStore.name} (${currentStore.email}) adresine bu e-posta doğrudan SMTP ile gönderilsin mi?`)) return;

    btnSendEmail.disabled = true;
    try {
      const res = await fetch(`/api/stores/${currentStore.id}/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: currentStore.email,
          subject,
          content,
          update_status: 'email_sent'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gönderim hatası');
      showToast('E-posta gönderildi ve zaman akışına kaydedildi!');
      if (typeof selectStore === 'function') await selectStore(currentStore.id);
    } catch (err) {
      showToast('Gönderim hatası: ' + err.message);
    } finally {
      btnSendEmail.disabled = false;
    }
  });

  btnOpenViber.addEventListener('click', async () => {
    if (!currentStore || !currentStore.phone) {
      showToast('Bu mağazanın telefon numarası kayıtlı değil.');
      return;
    }
    const txt = bodyInput.value.trim();
    const e164 = typeof formatSerbianPhoneE164 === 'function'
      ? formatSerbianPhoneE164(currentStore.phone, currentStore.website || '')
      : currentStore.phone.replace(/[^0-9]/g, '');
    await navigator.clipboard.writeText(txt).catch(() => {});
    fetch('/api/clipboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: txt })
    }).catch(() => {});
    showToast('Mesaj panoya kopyalandı, Viber açılıyor (Cmd+V ile yapıştırın)');
    window.location.href = `viber://chat?number=%2B${e164}`;
  });

  btnOpenWA.addEventListener('click', () => {
    if (!currentStore || !currentStore.phone) {
      showToast('Bu mağazanın telefon numarası kayıtlı değil.');
      return;
    }
    const txt = bodyInput.value.trim();
    const e164 = typeof formatSerbianPhoneE164 === 'function'
      ? formatSerbianPhoneE164(currentStore.phone, currentStore.website || '')
      : currentStore.phone.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${e164}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  });
})();
