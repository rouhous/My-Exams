/* My Exams: one-time consent screen (privacy + optional AI writing review).
   The saved choice is read by the code that sends writing to the AI service, so an
   unticked AI consent blocks every send, not only the screen. */
(function (w, d) {
  'use strict';
  var KEY = 'MEX_CONSENT_V1';
  var PRIVACY = (function () { try { var s = d.currentScript && d.currentScript.src; if (s) return new URL('../privacy.html', s).href; } catch (e) {} return 'https://rouhous.github.io/My-Exams/privacy.html'; })();
  var TXT = {
    title: 'قبل أن تبدأ',
    ai: 'أوافق على تصحيح إجاباتي الكتابية بالذكاء الاصطناعي',
    aiNote: 'اختياري. عند الموافقة يُرسل نص كتابتك وموضوع المهمة ونوعها وصفك إلى خدمة Groq (نموذج gpt-oss-20b) للتصحيح. لا يُخزَّن النص على هذا الموقع، وGroq لا تحتفظ به افتراضيًا؛ قد يُسجَّل الطلب مؤقتًا لحماية الخدمة من إساءة الاستخدام. لا تكتب اسمك أو عنوانك أو رقم هاتفك. يمكنك تغيير الاختيار في أي وقت من الإعدادات.',
    priv: 'أوافق على سياسة الخصوصية لهذا الموقع',
    go: 'متابعة',
    on: 'تم تفعيل التصحيح بالذكاء الاصطناعي على هذا الجهاز.',
    off: 'التصحيح بالذكاء الاصطناعي متوقف.',
    offLink: 'لتفعيله اضغط هنا.',
    note: 'تقدير تدريبي وليس تقييمًا رسميًا. عند الموافقة يُرسل نص كتابتك وموضوع المهمة ونوعها وصفك إلى خدمة الذكاء الاصطناعي (Groq) للتصحيح والملاحظات. لا تكتب اسمك أو عنوانك أو رقم هاتفك.',
    oneTest: 'فعّل التصحيح لهذا الاختبار فقط',
    ask: 'لتصحيح كتابتك بالذكاء الاصطناعي يُرسل نص كتابتك وموضوع المهمة ونوعها وصفك إلى خدمة الذكاء الاصطناعي (Groq) للتصحيح. هل توافق؟',
    yes: 'أوافق',
    no: 'لا، ليس الآن',
    foot: 'باستخدامك هذا الموقع فإنك توافق على ',
    footLink: 'سياسة الخصوصية',
    settings: 'الإعدادات',
    aiRow: 'تصحيح الكتابة بالذكاء الاصطناعي',
    privRow: 'سياسة الخصوصية'
  };

  function read() {
    try { return JSON.parse(w.localStorage.getItem(KEY)) || null; } catch (e) { return null; }
  }
  function save(rec) {
    try { w.localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {}
  }
  function accepted() { var r = read(); return !!(r && r.priv); }
  function aiOn() { var r = read(); return !!(r && r.ai); }
  function setAi(v) { var r = read() || { priv: true }; r.ai = !!v; r.at = new Date().toISOString(); save(r); paint(); }
  function setPriv(v) { var r = read() || {}; r.priv = !!v; r.at = new Date().toISOString(); save(r); }

  var style = [
    '.mexc-veil{position:fixed;inset:0;z-index:9999;background:rgba(6,45,35,.55);display:flex;align-items:flex-end;justify-content:center;padding:0}',
    '.mexc-box{width:100%;max-width:560px;background:#f9f5eb;border-radius:16px 16px 0 0;padding:18px 16px 22px;direction:rtl;text-align:right;font:15px/1.6 system-ui,Tahoma,sans-serif;color:#1c3a3f;max-height:92vh;overflow:auto}',
    '.mexc-box h2{font-size:19px;margin:0 0 12px}',
    '.mexc-lab{display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid #cfe3dd;border-radius:12px;background:#fff;margin:0 0 10px}',
    '.mexc-lab input{margin-top:4px;width:20px;height:20px;flex:0 0 auto}',
    '.mexc-note{font-size:12.5px;color:#4b6b60;margin:2px 0 0}',
    '.mexc-go{width:100%;margin-top:8px;padding:13px;border:0;border-radius:12px;background:#0b6348;color:#fff;font:700 16px system-ui,sans-serif}',
    '.mexc-go:disabled{opacity:.5}',
    '.mexc-off{margin:8px 0 4px;padding:8px 10px;border:1px solid #e6c98a;border-radius:8px;background:#fff8e3;color:#7a5514;font:13px/1.5 system-ui,sans-serif}',
    '.mexc-off a{color:#0b6348;font-weight:700;cursor:pointer;text-decoration:underline}',
    '.mexc-inline-yes,.mexc-inline-no{margin:4px 4px 0 0;padding:7px 12px;border-radius:8px;font:700 13px system-ui,sans-serif;cursor:pointer}',
    '.mexc-inline-yes{border:1px solid #0b6348;background:#0b6348;color:#fff}',
    '.mexc-inline-no{border:1px solid #cfe3dd;background:#fff;color:#1c3a3f}',
    '.mexc-foot{margin:0;padding:2px 8px;text-align:center;font:10.5px/1.35 system-ui,Tahoma,sans-serif;color:#cfe3dd;direction:rtl;background:#0f4c55;border-top:1px solid #8fc9c6}',
    'body.jz-has-bn .mexc-foot{position:fixed;left:0;right:0;bottom:calc(var(--bn-h, 57px) + 3px);z-index:49}',
    '.mexc-foot a{color:#f2d484;font-weight:600}',
    '@media print{.mexc-foot{display:none}}',
    '.mexc-one{display:inline-block;margin:6px 0 0;padding:8px 12px;border:1px solid #0b6348;border-radius:9px;background:#fff;color:#0b6348;font:700 13px system-ui,sans-serif;cursor:pointer}'
  ].join('');
  function injectStyle() {
    if (d.getElementById('mexc-style')) return;
    var s = d.createElement('style'); s.id = 'mexc-style'; s.textContent = style; (d.head || d.documentElement).appendChild(s);
  }

  var veil = null;
  function showScreen(force) {
    if (!force && accepted()) return;
    injectStyle();
    if (veil) { veil.remove(); veil = null; }
    veil = d.createElement('div'); veil.className = 'mexc-veil';
    var box = d.createElement('div'); box.className = 'mexc-box';
    box.innerHTML = '<h2>' + TXT.title + '</h2>' +
      '<label class="mexc-lab"><input type="checkbox" id="mexc-ai"><span><b>' + TXT.ai + '</b><span class="mexc-note">' + TXT.aiNote + '</span></span></label>' +
      '<label class="mexc-lab"><input type="checkbox" id="mexc-priv"><span><b>' + TXT.priv.replace('سياسة الخصوصية', '<a href="' + PRIVACY + '" target="_blank" rel="noopener">سياسة الخصوصية</a>') + '</b></span></label>' +
      '<button type="button" class="mexc-go" disabled>' + TXT.go + '</button>';
    veil.appendChild(box); d.body.appendChild(veil);
    var ai = box.querySelector('#mexc-ai'), pv = box.querySelector('#mexc-priv'), go = box.querySelector('.mexc-go');
    var rec = read() || {};
    ai.checked = !!rec.ai; pv.checked = !!rec.priv; go.disabled = !pv.checked;
    pv.addEventListener('change', function () { go.disabled = !pv.checked; });
    go.addEventListener('click', function () {
      save({ priv: !!pv.checked, ai: !!ai.checked, at: new Date().toISOString() });
      veil.remove(); veil = null; paint();
    });
  }

  /* Replaces the writing-review control with an off-state line when consent is off. */
  function paint() {
    var on = aiOn();
    d.querySelectorAll('[data-mex-ai-only]').forEach(function (el) { el.hidden = !on; });
    d.querySelectorAll('[data-mex-ai-off]').forEach(function (el) { el.hidden = on; });
    /* The paper pages build their own note; keep the wording identical to the one above. */
    d.querySelectorAll('.mai-note').forEach(function (el) { if (el.textContent !== TXT.note) el.textContent = TXT.note; });
  }

  /* Inline consent, asked at the moment a pupil first asks for the AI review of a written
     answer. Nothing is sent until they press أوافق here. */
  function inlineAsk(onYes) {
    var box = d.createElement('div'); box.className = 'mexc-off'; box.setAttribute('data-mex-ai-off', '');
    box.innerHTML = '<span class="mexc-ask-txt">' + TXT.ask + '</span> ' +
      '<button type="button" class="mexc-inline-yes">' + TXT.yes + '</button> ' +
      '<button type="button" class="mexc-inline-no">' + TXT.no + '</button>';
    box.querySelector('.mexc-inline-yes').addEventListener('click', function () {
      setAi(true);
      box.innerHTML = TXT.on;
      if (onYes) onYes();
    });
    box.querySelector('.mexc-inline-no').addEventListener('click', function () { box.innerHTML = TXT.off; });
    return box;
  }

  /* Kept for callers that want the same block without a callback. */
  function offBlock() { return inlineAsk(null); }

  /* A quiet footer line: the policy is readable, and reading is never gated. */
  function footLine() {
    if (d.getElementById('mexc-foot')) return;
    var p = d.createElement('p'); p.id = 'mexc-foot'; p.className = 'mexc-foot'; p.dir = 'rtl';
    p.innerHTML = TXT.foot + '<a href="' + PRIVACY + '" target="_blank" rel="noopener">' + TXT.footLink + '</a>';
    (d.body || d.documentElement).appendChild(p);
    /* ارتفاع الشريط الفعلي يُمرَّر للمتغيّر --mex-foot-h حتى يجلس شريط الحقوق فوقه دائمًا. */
    var measure = function () {
      var h = Math.round(p.getBoundingClientRect().height || p.offsetHeight || 0);
      if (h) d.documentElement.style.setProperty('--mex-foot-h', h + 'px');
    };
    measure(); requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
  }

  function boot() {
    injectStyle();
    paint();
    footLine();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();

  /* A paper page asks per exam when the saved choice is off. That answer is the consent,
     so record it before the page's own handler starts the send. */
  d.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t && t.closest && t.closest('.mai-yes') && !aiOn()) setAi(true);
  }, true);

  w.MexConsent = {
    aiOn: aiOn, accepted: accepted, setAi: setAi, setPriv: setPriv,
    open: function () { showScreen(true); }, paint: paint, offBlock: offBlock, inlineAsk: inlineAsk, TXT: TXT, KEY: KEY
  };

  /* Hard stop at the send: no writing text leaves the device while the AI consent is off,
     whatever button or script asks for it. */
  try {
    var _fetch = w.fetch;
    if (_fetch && !_fetch.__mexGuarded) {
      var _guarded = function (u, o) {
        var url = typeof u === 'string' ? u : (u && u.url) || '';
        if (/mej-writing-ai/.test(url) && !aiOn()) {
          return Promise.resolve(new Response(JSON.stringify({ ok: false, message: 'consent_off' }), { status: 403, headers: { 'Content-Type': 'application/json' } }));
        }
        return _fetch.apply(w, arguments);
      };
      _guarded.__mexGuarded = true;
      w.fetch = _guarded;
    }
  } catch (e) {}

  /* داخل التطبيق فقط: قسم «إعدادات الإعلانات» في نفس شاشة الإعدادات. */
  (function () {
    var A = w.AndroidAds; if (!A) return;
    var AKEY = 'MEX_ADS_PERSONALIZED_V1';
    function pref() { try { return localStorage.getItem(AKEY) === '1'; } catch (e) { return false; } }
    var _open = w.MexConsent.open;
    w.MexConsent.open = function () {
      _open.apply(null, arguments);
      setTimeout(function () {
        var box = d.querySelector('.mexc-box');
        if (!box || d.getElementById('mex-ad-settings')) return;
        var sec = d.createElement('div');
        sec.id = 'mex-ad-settings';
        sec.style.cssText = 'margin:10px 0;padding:10px;border-radius:12px;background:#eef7f8;border:1px solid #b9dde1;text-align:right';
        sec.innerHTML = '<b>📢 إعدادات الإعلانات</b>'
          + '<p style="margin:6px 0;font-size:13px;color:#41606a;line-height:1.7">بانر إعلاني يظهر في: الرئيسية، الإعدادات، و«نتائجي». لا إعلانات داخل الورقة أو أثناء الاختبار أو المراجعة.</p>'
          + '<label style="display:flex;gap:8px;align-items:center;font-weight:800"><input type="checkbox" id="mex-ads-p" style="width:20px;height:20px"><span>السماح بالإعلانات المخصّصة</span></label>'
          + '<button type="button" id="mex-ads-priv" style="margin-top:8px;padding:8px 12px;border-radius:10px;border:1px solid #0f4c55;background:#fff;color:#0f4c55;font-weight:800">🔒 خيارات الخصوصية</button>'
;
        var go = box.querySelector('.mexc-go');
        if (go) box.insertBefore(sec, go); else box.appendChild(sec);
        var cb = sec.querySelector('#mex-ads-p'); cb.checked = pref();
        cb.addEventListener('change', function () {
          try { localStorage.setItem(AKEY, cb.checked ? '1' : '0'); } catch (e) {}
          try { A.setPersonalized(cb.checked); } catch (e) {}
        });
        sec.querySelector('#mex-ads-priv').addEventListener('click', function () { try { A.openPrivacyOptions(); } catch (e) {} });

      }, 60);
    };
    try { A.setPersonalized(pref()); } catch (e) {}
    (function reportTop() {
      try {
        var el = d.querySelector('.om-top') || d.body;
        if (!el || !A.setTopColor) return;
        var bg = getComputedStyle(el).backgroundColor;
        if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') A.setTopColor(bg);
      } catch (e) {}
    })();
  })();
})(window, document);
