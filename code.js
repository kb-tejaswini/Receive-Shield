// Receive Shield: (1) adds an "Auto-deposit all payments" option to Settings,
// (2) adds a risk-check screen for it, (3) restores and renumbers the original 11 screens on page 00,
// (4) puts each screen on its own page with an explanation panel beside it.
// Run once in the "Receive Shield — UPI prototype" file. Safe to run again.
(async () => {
  try {
    const page = figma.root.children.find(p => p.name.indexOf('00 ·') === 0) || figma.currentPage;
    await figma.setCurrentPageAsync(page);
    await Promise.all(['Regular', 'Medium', 'Semi Bold', 'Bold'].map(s => figma.loadFontAsync({ family: 'Inter', style: s })));
    const hex = h => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
    const fill = h => [{ type: 'SOLID', color: hex(h) }];
    const C = { ink: '#14213D', sub: '#5B6475', bg: '#F6F7F9', line: '#E3E6EC', accent: '#1F5FD6', accentTint: '#E8EFFC', good: '#1E7F55', goodTint: '#E6F4EC', warn: '#8A5300', warnTint: '#FFF3DC', bad: '#B42318' };
    const T = (s, size, style, color, lh) => { const t = figma.createText(); t.fontName = { family: 'Inter', style: style || 'Regular' }; t.characters = s; t.fontSize = size || 15; t.fills = fill(color || C.ink); t.lineHeight = { unit: 'PERCENT', value: lh || 135 }; return t; };
    const AL = (dir, name, gap) => { const f = figma.createFrame(); f.name = name; f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; f.itemSpacing = gap || 0; f.fills = []; return f; };
    const pad = (f, t, r, b, l) => { f.paddingTop = t; f.paddingRight = r; f.paddingBottom = b; f.paddingLeft = l; };
    const add = (p, c, fillW) => { p.appendChild(c); if (fillW) { c.layoutSizingHorizontal = 'FILL'; if (c.type === 'TEXT') c.textAutoResize = 'HEIGHT'; } return c; };
    const ICON = {
      chevr: '<path d="M9 6l6 6-6 6" stroke="COLOR" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      shield: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" stroke="COLOR" stroke-width="2" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" stroke="COLOR" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      doc: '<path d="M7 3h7l5 5v13H7z" stroke="COLOR" stroke-width="2" stroke-linejoin="round"/><path d="M14 3v5h5M10 13h6M10 17h6" stroke="COLOR" stroke-width="2" stroke-linecap="round"/>',
      home: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z" stroke="COLOR" stroke-width="2" stroke-linejoin="round"/>',
      clock: '<circle cx="12" cy="12" r="9" stroke="COLOR" stroke-width="2"/><path d="M12 7v5l3 2" stroke="COLOR" stroke-width="2" stroke-linecap="round"/>',
      scan: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" stroke="COLOR" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 12h10" stroke="COLOR" stroke-width="2" stroke-linecap="round"/>',
      gear: '<circle cx="12" cy="12" r="3.5" stroke="COLOR" stroke-width="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="COLOR" stroke-width="2" stroke-linecap="round"/>',
      chev: '<path d="M15 18l-6-6 6-6" stroke="COLOR" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      check: '<path d="M5 12.5l4.5 4.5L19 7" stroke="COLOR" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
      alert: '<path d="M12 3l9.5 17h-19L12 3z" stroke="COLOR" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4" stroke="COLOR" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="COLOR"/>'
    };
    const icon = (k, size, color) => { const n = figma.createNodeFromSvg('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' + ICON[k].split('COLOR').join(color) + '</svg>'); n.name = 'icon/' + k; n.resize(size, size); return n; };
    const link = async (src, dest) => src.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.25 }, preserveScrollPosition: false }] }]);

    const btnSet = await figma.getNodeByIdAsync('1:9');
    const status = await figma.getNodeByIdAsync('1:10');
    const settings = await figma.getNodeByIdAsync('1:15');
    if (!btnSet || !status || !settings) { figma.closePlugin('Could not find the original screens. Run this in the Receive Shield file.'); return; }
    const labelKey = Object.keys(btnSet.componentPropertyDefinitions).find(k => k.indexOf('Label') === 0);
    const btn = (type, label) => { const i = btnSet.children.find(c => c.name === 'Type=' + type).createInstance(); i.setProperties({ [labelKey]: label }); return i; };

    // ---------- 1. Auto-deposit option in Settings ----------
    const content = settings.findOne(n => n.type === 'FRAME' && n.name === 'Content');
    let adRow = content.findOne(n => n.name === 'Auto-deposit');
    if (!adRow) {
      const last = content.children[content.children.length - 1];
      if (last && last.type === 'TEXT') last.remove();
      add(content, T('DEPOSIT', 12, 'Semi Bold', C.sub));
      adRow = AL('HORIZONTAL', 'Auto-deposit', 12); adRow.counterAxisAlignItems = 'CENTER'; pad(adRow, 14, 16, 14, 16);
      adRow.cornerRadius = 16; adRow.fills = fill('#FFFFFF'); adRow.strokes = fill(C.line); adRow.strokeWeight = 1;
      add(content, adRow, true);
      const col = AL('VERTICAL', 'Auto-deposit text', 2); add(adRow, col); col.layoutSizingHorizontal = 'FILL';
      add(col, T('Auto-deposit all payments', 15, 'Semi Bold'), true);
      add(col, T('Skips Receive Shield checks. At your own risk.', 13, 'Regular', C.bad), true);
      const tg = figma.createFrame(); tg.name = 'Toggle/Off'; tg.resize(48, 28); tg.cornerRadius = 14; tg.fills = fill('#D5D9E0');
      const knob = figma.createEllipse(); knob.resize(24, 24); knob.x = 2; knob.y = 2; knob.fills = fill('#FFFFFF'); tg.appendChild(knob);
      adRow.appendChild(tg);
    }

    // ---------- 2. Auto-deposit risk-check screen ----------
    let risk = page.children.find(n => n.type === 'FRAME' && n.name.indexOf('Auto-deposit: risk check') >= 0);
    let keepBtn, onBtn;
    if (!risk) {
      risk = AL('VERTICAL', 'Auto-deposit: risk check', 0); risk.primaryAxisSizingMode = 'FIXED'; risk.counterAxisSizingMode = 'FIXED'; risk.resize(390, 844);
      risk.fills = fill(C.bg); risk.clipsContent = true; page.appendChild(risk);
      add(risk, status.createInstance(), true);
      const h = AL('HORIZONTAL', 'Header', 8); pad(h, 8, 20, 12, 16); h.counterAxisAlignItems = 'CENTER'; add(h, icon('chev', 24, C.ink)); add(h, T('Auto-deposit', 20, 'Semi Bold')); add(risk, h, true);
      const b = AL('VERTICAL', 'Content', 14); pad(b, 8, 20, 12, 20); add(risk, b, true); b.layoutSizingVertical = 'FILL';
      const badge = AL('HORIZONTAL', 'Warning badge', 0); badge.primaryAxisAlignItems = 'CENTER'; badge.counterAxisAlignItems = 'CENTER';
      badge.primaryAxisSizingMode = 'FIXED'; badge.counterAxisSizingMode = 'FIXED'; badge.resize(72, 72); badge.cornerRadius = 36; badge.fills = fill(C.warnTint);
      add(badge, icon('alert', 34, C.warn)); add(b, badge);
      add(b, T('Turn on auto-deposit?', 26, 'Bold'), true);
      add(b, T('Every payment will go straight into your account, including payments from people you don’t know. Receive Shield won’t ask you first.', 15, 'Regular', C.sub), true);
      const card = AL('VERTICAL', 'What changes', 12); pad(card, 16, 16, 16, 16); card.cornerRadius = 16; card.fills = fill('#FFFFFF'); card.strokes = fill(C.line); card.strokeWeight = 1; add(b, card, true);
      add(card, T('WHAT CHANGES', 12, 'Semi Bold', C.sub), true);
      const item = (k, color, text) => { const r = AL('HORIZONTAL', 'Item', 10); add(card, r, true); add(r, icon(k, 20, color)); const t = T(text, 14); add(r, t); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; };
      item('alert', C.bad, 'You can’t return a suspicious payment before it lands.');
      item('alert', C.bad, 'If a payer’s money is linked to fraud, your bank may put a hold on your account.');
      item('check', C.good, 'Good-faith records are still saved for every payment.');
      const consent = AL('HORIZONTAL', 'Consent', 12); consent.counterAxisAlignItems = 'CENTER'; pad(consent, 14, 16, 14, 16); consent.cornerRadius = 14; consent.fills = fill(C.accentTint); add(b, consent, true);
      const box = AL('HORIZONTAL', 'Checkbox (ticked)', 0); box.primaryAxisAlignItems = 'CENTER'; box.counterAxisAlignItems = 'CENTER'; box.primaryAxisSizingMode = 'FIXED'; box.counterAxisSizingMode = 'FIXED'; box.resize(24, 24); box.cornerRadius = 6; box.fills = fill(C.accent);
      add(box, icon('check', 16, '#FFFFFF')); add(consent, box);
      const ct = T('I understand and accept this risk', 15, 'Medium'); add(consent, ct); ct.layoutSizingHorizontal = 'FILL'; ct.textAutoResize = 'HEIGHT';
      add(b, T('You can turn it off anytime in Settings.', 13, 'Regular', C.sub), true);
      const a = AL('VERTICAL', 'Actions', 10); pad(a, 8, 20, 34, 20); add(risk, a, true);
      keepBtn = btn('Primary', 'Keep Receive Shield on'); keepBtn.name = 'Keep Shield button'; add(a, keepBtn, true);
      onBtn = btn('Danger', 'Turn on auto-deposit'); onBtn.name = 'Turn on auto-deposit button'; add(a, onBtn, true);
    } else {
      keepBtn = risk.findOne(n => n.name === 'Keep Shield button');
      onBtn = risk.findOne(n => n.name === 'Turn on auto-deposit button');
    }
    await link(adRow, risk);
    if (keepBtn) await link(keepBtn, settings);
    if (onBtn) await link(onBtn, settings);

    // ---------- 2b. Restore the original 11 screens ----------
    // Undo the 10-screen version's changes, if that version was run.
    const upiOld = page.children.find(n => n.type === 'FRAME' && n.name.indexOf('UPI app settings') >= 0);
    if (upiOld) upiOld.remove();
    const actOld = content.findOne(n => n.name === 'Shield activity row');
    if (actOld) actOld.remove();
    const toggleComp = await figma.getNodeByIdAsync('1:13');
    const screenF = name => { const s = AL('VERTICAL', name, 0); s.primaryAxisSizingMode = 'FIXED'; s.counterAxisSizingMode = 'FIXED'; s.resize(390, 844); s.fills = fill(C.bg); s.clipsContent = true; page.appendChild(s); add(s, status.createInstance(), true); return s; };
    const headerF = (s, title) => { const h = AL('HORIZONTAL', 'Header', 8); pad(h, 8, 20, 12, 16); h.counterAxisAlignItems = 'CENTER'; add(h, icon('chev', 24, C.ink)); add(h, T(title, 20, 'Semi Bold')); add(s, h, true); };
    const contentF = (s, gap, top) => { const b = AL('VERTICAL', 'Content', gap); pad(b, top, 20, 20, 20); add(s, b, true); b.layoutSizingVertical = 'FILL'; return b; };
    const badgeF = (p, k, size, color, bg) => { const b = AL('HORIZONTAL', 'Badge', 0); b.primaryAxisAlignItems = 'CENTER'; b.counterAxisAlignItems = 'CENTER'; b.primaryAxisSizingMode = 'FIXED'; b.counterAxisSizingMode = 'FIXED'; b.resize(size, size); b.cornerRadius = size / 2; b.fills = fill(bg); b.appendChild(icon(k, Math.round(size * 0.5), color)); p.appendChild(b); return b; };
    const twoButtons = (s, left, right) => { const a = AL('HORIZONTAL', 'Actions', 12); pad(a, 12, 20, 34, 20); add(s, a, true); const l = btn('Secondary', left); const r = btn('Primary', right); add(a, l, true); add(a, r, true); return [l, r]; };
    const boxF = (name, gap) => { const c = AL('VERTICAL', name, gap); pad(c, 16, 16, 16, 16); c.cornerRadius = 16; c.fills = fill('#FFFFFF'); c.strokes = fill(C.line); c.strokeWeight = 1; return c; };

    let onboarding = (await figma.getNodeByIdAsync('4:30')) || page.children.find(n => n.type === 'FRAME' && /Onboarding$/.test(n.name));
    if (!onboarding) {
      const s = screenF('Onboarding'); const b = contentF(s, 14, 56); b.counterAxisAlignItems = 'CENTER';
      badgeF(b, 'shield', 104, C.accent, C.accentTint);
      const h1 = T('Meet Receive Shield', 28, 'Bold'); h1.textAlignHorizontal = 'CENTER'; add(b, h1, true);
      const p1 = T('Choose which payments land in your account. Money from strangers waits for your OK, so fraud money never touches your balance.', 15, 'Regular', C.sub); p1.textAlignHorizontal = 'CENTER'; add(b, p1, true);
      const ben = boxF('Benefits', 14); pad(ben, 18, 16, 18, 16); add(b, ben, true);
      for (const line of ['Accept or return payments from new payers', 'Keep a good-faith record of every sale', 'Step-by-step help if your account is ever put on hold']) {
        const r = AL('HORIZONTAL', 'Benefit', 12); r.counterAxisAlignItems = 'CENTER'; add(ben, r, true); badgeF(r, 'check', 26, C.good, C.goodTint);
        const t = T(line, 15, 'Medium'); add(r, t); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT';
      }
      const p2 = T('Contacts and people who have paid you before still pay you instantly.', 13, 'Regular', C.sub); p2.textAlignHorizontal = 'CENTER'; add(b, p2, true);
      const pair = twoButtons(s, 'Not now', 'Turn on'); pair[1].name = 'Turn on button';
      onboarding = s;
    }
    const turnOn = onboarding.findOne(n => n.name === 'Turn on button');
    if (turnOn) await link(turnOn, settings);

    let shop = (await figma.getNodeByIdAsync('2:128')) || page.children.find(n => n.type === 'FRAME' && /Shop QR: pre-approved$/.test(n.name));
    if (!shop) {
      const s = screenF('Shop QR: pre-approved'); headerF(s, 'Shop QR'); const b = contentF(s, 16, 8);
      const qc = boxF('QR card', 10); pad(qc, 20, 16, 20, 16); qc.counterAxisAlignItems = 'CENTER'; add(b, qc, true);
      const nm = T('Asha Tea Stall', 16, 'Semi Bold'); nm.textAlignHorizontal = 'CENTER'; add(qc, nm, true);
      const am = T('Collect ₹350', 26, 'Bold'); am.textAlignHorizontal = 'CENTER'; add(qc, am, true);
      const qr = figma.createFrame(); qr.name = 'QR code (placeholder)'; qr.resize(200, 200); qr.fills = fill('#FFFFFF');
      for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) {
        const finder = (i < 7 && j < 7) || (i < 7 && j > 12) || (i > 12 && j < 7);
        if (!finder && (i * 7 + j * 13 + i * j) % 3 === 0) { const r = figma.createRectangle(); r.resize(10, 10); r.x = j * 10; r.y = i * 10; r.fills = fill(C.ink); qr.appendChild(r); }
      }
      for (const [fx, fy] of [[0, 0], [130, 0], [0, 130]]) {
        const o = figma.createRectangle(); o.resize(70, 70); o.x = fx; o.y = fy; o.fills = []; o.strokes = fill(C.ink); o.strokeWeight = 10; o.strokeAlign = 'INSIDE'; qr.appendChild(o);
        const c = figma.createRectangle(); c.resize(30, 30); c.x = fx + 20; c.y = fy + 20; c.fills = fill(C.ink); qr.appendChild(c);
      }
      qc.appendChild(qr);
      const ch = AL('HORIZONTAL', 'Chip: Pre-approved', 0); pad(ch, 6, 10, 6, 10); ch.cornerRadius = 999; ch.fills = fill(C.goodTint); ch.appendChild(T('Pre-approved · no extra step at the counter', 13, 'Medium', C.good)); qc.appendChild(ch);
      const tr = AL('HORIZONTAL', 'Pre-approve toggle', 12); tr.counterAxisAlignItems = 'CENTER'; pad(tr, 14, 16, 14, 16); tr.cornerRadius = 16; tr.fills = fill('#FFFFFF'); tr.strokes = fill(C.line); tr.strokeWeight = 1; add(b, tr, true);
      const tc = AL('VERTICAL', 'Toggle text', 2); add(tr, tc); tc.layoutSizingHorizontal = 'FILL';
      add(tc, T('Pre-approve this QR', 15, 'Semi Bold'), true); add(tc, T('You set the amount, so the payer can’t be a stranger sending money blind.', 13, 'Regular', C.sub), true);
      if (toggleComp) tr.appendChild(toggleComp.createInstance());
      const rec = boxF('Recent', 0); pad(rec, 4, 16, 4, 16); add(b, rec, true);
      const rrow = (label, value) => { const r = AL('HORIZONTAL', 'Row: ' + label, 12); r.counterAxisAlignItems = 'CENTER'; pad(r, 10, 0, 10, 0); add(rec, r, true); const l = T(label, 15, 'Regular', C.sub); add(r, l); l.layoutSizingHorizontal = 'FILL'; l.textAutoResize = 'HEIGHT'; r.appendChild(T(value, 15, 'Semi Bold', C.good)); };
      rrow('₹350 from Vikram S.', 'Auto-accepted'); const dv = figma.createRectangle(); dv.resize(100, 1); dv.fills = fill(C.line); add(rec, dv, true); rrow('₹350 from Neha P.', 'Auto-accepted');
      twoButtons(s, 'Share QR', 'Done');
      shop = s;
    }

    // ---------- 3. Renumber and lay out the 11 screens on page 00 ----------
    const order = [
      [onboarding.id, 'Onboarding'], ['1:15', 'Settings & rules'], [risk.id, 'Auto-deposit: risk check'], ['1:57', 'Held-payment notification'],
      ['1:79', 'Review incoming payment'], ['2:13', 'Payment accepted'], ['2:51', 'Payment returned'], ['2:85', 'Payer: waiting for acceptance'],
      [shop.id, 'Shop QR: pre-approved'], ['4:64', 'Activity & records'], ['4:146', 'Account hold help']
    ];
    const frames = [];
    for (let i = 0; i < order.length; i++) {
      const n = await figma.getNodeByIdAsync(order[i][0]);
      if (!n) { figma.closePlugin('Missing screen ' + order[i][1] + '. Stopped before creating pages.'); return; }
      n.name = String(i + 1).padStart(2, '0') + ' · ' + order[i][1]; n.x = i * 470; n.y = 0; frames.push(n);
    }
    page.flowStartingPoints = [
      { nodeId: frames[0].id, name: 'Onboarding' }, { nodeId: frames[1].id, name: 'Settings & auto-deposit' }, { nodeId: frames[3].id, name: 'Receiver: held payment' },
      { nodeId: frames[7].id, name: 'Payer: waiting' }, { nodeId: frames[8].id, name: 'Shop QR' }, { nodeId: frames[9].id, name: 'Activity' }, { nodeId: frames[10].id, name: 'Account hold help' }
    ];
    const subtitle = page.findOne(n => n.type === 'TEXT' && (n.characters.indexOf('All 1') === 0 || n.characters.indexOf('Prototype flows') === 0));
    if (subtitle) subtitle.characters = 'All 11 screens, in order. Flows: Onboarding (01 → 02) · Auto-deposit (02 → 03) · Receiver (04 → 05 → 06 or 07) · Payer (08) · Shop counter (09) · Activity (10) · Account hold help (11). Sample data.';

    // ---------- 4. One page per screen, with an annotated explanation panel ----------
    const ORANGE = '#F26B1D', ORANGE_TEXT = '#B24A0E', ORANGE_TINT = '#FFF4EC', ORANGE_LINE = '#FBD3B5';
    const info = [
 {
  "title": "Onboarding",
  "purpose": "Introduces Receive Shield the first time a user opens it, and gets them to switch it on in one tap.",
  "els": [
   {
    "text": "Meet Receive Shield",
    "t": "Promise",
    "d": "The name and a one-line promise: choose which payments land in your account."
   },
   {
    "name": "Benefits",
    "t": "Three benefits",
    "d": "Accept or return new payments, keep a good-faith record, get help if an account is put on hold."
   },
   {
    "text": "Contacts and people",
    "t": "Reassurance",
    "d": "Friends and regular payers still pay you instantly."
   },
   {
    "name": "Turn on button",
    "t": "Primary action",
    "d": "Turn on goes straight to the rules; Not now is always available."
   }
  ],
  "ux": [
   "One screen, no tutorial carousel.",
   "Lead with control, not fear.",
   "Nothing is switched on without the user tapping Turn on."
  ],
  "leads": [
   "02 Settings & rules"
  ]
 },
 {
  "title": "Settings & rules",
  "purpose": "Lets the receiver decide which incoming payments need their OK, or turn the checks off with auto-deposit.",
  "els": [
   {
    "name": "Hero",
    "t": "Explainer",
    "d": "Says in one line what the feature does: decide before money lands."
   },
   {
    "name": "Shield toggle",
    "t": "Master switch",
    "d": "Turns Receive Shield on or off for all payments."
   },
   {
    "name": "Rules",
    "t": "Five rules",
    "d": "Auto-accept known payers, ask above ₹2,000, return after 30 min, auto-return high-risk payers, auto-accept your shop QR."
   },
   {
    "name": "Auto-deposit",
    "t": "Auto-deposit, at your own risk",
    "d": "Off by default. Deposits every payment instantly once the user accepts the risk."
   }
  ],
  "ux": [
   "Safe defaults: known payers go through, strangers above ₹2,000 wait.",
   "The risky option is marked in red and needs a separate confirmation.",
   "₹2,000 and 30 minutes are assumptions to test with users."
  ],
  "leads": [
   "03 Auto-deposit: risk check",
   "04 Held-payment notification"
  ]
 },
 {
  "title": "Auto-deposit: risk check",
  "purpose": "Lets users who want instant deposits skip Receive Shield, but only after they read and accept the risk.",
  "els": [
   {
    "text": "Turn on auto-deposit?",
    "t": "Plain question",
    "d": "States the choice and its effect: every payment lands straight away."
   },
   {
    "name": "What changes",
    "t": "Trade-offs",
    "d": "Two risks in red, and the one thing the user keeps in green."
   },
   {
    "name": "Consent",
    "t": "Consent tick box",
    "d": "Turn on works only after the user ticks “I understand and accept this risk”."
   },
   {
    "name": "Keep Shield button",
    "t": "Two exits",
    "d": "Keep Receive Shield on is the main button; Turn on auto-deposit is outlined in red."
   }
  ],
  "ux": [
   "The safe choice gets the visual weight.",
   "Risks are written as outcomes, not jargon.",
   "Auto-deposit can be switched off at any time from Settings."
  ],
  "leads": [
   "02 Settings & rules"
  ]
 },
 {
  "title": "Held-payment notification",
  "purpose": "Tells the receiver a payment is waiting and lets them act straight from the lock screen.",
  "els": [
   {
    "name": "App row",
    "t": "Source",
    "d": "Shows the alert comes from Receive Shield in the UPI app."
   },
   {
    "text": "₹4,500 is waiting",
    "t": "Amount and status",
    "d": "The money is waiting; it is not in the account yet."
   },
   {
    "text": "Rahul Kumar is paying",
    "t": "Context and deadline",
    "d": "A first-time payer, and what happens after 30 minutes."
   },
   {
    "name": "Notification actions",
    "t": "Quick actions",
    "d": "Return or Review straight from the lock screen."
   }
  ],
  "ux": [
   "No risk labels on the lock screen: anyone nearby could read them.",
   "The default outcome is always stated.",
   "Users with auto-deposit on never see this alert."
  ],
  "leads": [
   "05 Review incoming payment",
   "07 Payment returned"
  ]
 },
 {
  "title": "Review incoming payment",
  "purpose": "The core decision: accept or return a payment before it enters the account.",
  "els": [
   {
    "text": "₹4,500",
    "t": "Amount",
    "d": "The payment waiting for a decision, in large type."
   },
   {
    "name": "Payer",
    "t": "Verified payer",
    "d": "Bank-verified name, bank and UPI ID: facts the receiver can check."
   },
   {
    "name": "Signals",
    "t": "Signals",
    "d": "First time paying you, and not in your contacts."
   },
   {
    "name": "Purpose input",
    "t": "Good-faith note",
    "d": "What the payment is for, plus an optional invoice or photo, saved to the record."
   },
   {
    "name": "Actions",
    "t": "Decision",
    "d": "Return or Accept, same size; the countdown above shows the automatic return."
   }
  ],
  "ux": [
   "Facts only: no fraud score in version 1, since sharing payer risk data needs NPCI and DoT approval.",
   "Accept and Return are equal, so neither is a reflex tap.",
   "The note is optional; time and UPI reference are always saved."
  ],
  "leads": [
   "06 Payment accepted",
   "07 Payment returned"
  ]
 },
 {
  "title": "Payment accepted",
  "purpose": "Confirms the money has arrived and saves a good-faith record of what it was for.",
  "els": [
   {
    "text": "₹4,500 received",
    "t": "Confirmation",
    "d": "Amount, payer and time."
   },
   {
    "name": "Good-faith record",
    "t": "Good-faith record",
    "d": "Purpose, attachment, who accepted it, when, and the UPI reference."
   },
   {
    "text": "If police or your bank",
    "t": "When to use it",
    "d": "Tells the user the record is their proof if questions come later."
   },
   {
    "name": "Actions",
    "t": "Next steps",
    "d": "Download the record, or finish."
   }
  ],
  "ux": [
   "The record is created automatically, even without a note.",
   "Plain words: received, record saved.",
   "Downloads as a PDF to share with a bank or police."
  ],
  "leads": [
   "04 Held-payment notification (demo loop)",
   "10 Activity & records"
  ]
 },
 {
  "title": "Payment returned",
  "purpose": "Reassures the receiver that the money never entered their account.",
  "els": [
   {
    "text": "₹4,500 sent back",
    "t": "Outcome",
    "d": "The payment went back to the payer."
   },
   {
    "text": "It never entered",
    "t": "Core promise",
    "d": "The money never touched the receiver’s balance."
   },
   {
    "name": "Return details",
    "t": "Details",
    "d": "Who it went back to, the reason, the time, and its status."
   },
   {
    "name": "Actions",
    "t": "Next steps",
    "d": "Report the payer, or finish."
   }
  ],
  "ux": [
   "The reason is optional; “I don’t know this payer” is the default.",
   "The payer gets a neutral message, to avoid confrontation.",
   "Returned payments stay in Activity as proof."
  ],
  "leads": [
   "04 Held-payment notification (demo loop)",
   "10 Activity & records"
  ]
 },
 {
  "title": "Payer: waiting for acceptance",
  "purpose": "Shows the payer’s side, so a held payment does not look like a failed one.",
  "els": [
   {
    "name": "Payee",
    "t": "Who and how much",
    "d": "The person being paid and the amount."
   },
   {
    "text": "Waiting for Priya",
    "t": "Live status",
    "d": "Waiting for acceptance, with the time left."
   },
   {
    "name": "What happens next",
    "t": "Three steps",
    "d": "Reserved, not debited; debited only when accepted; released after 30 minutes."
   },
   {
    "name": "Actions",
    "t": "Control",
    "d": "The payer can cancel and release the hold at any time."
   }
  ],
  "ux": [
   "“Reserved, not debited” avoids the “my money is gone” panic.",
   "Reuses UPI’s block-then-debit pattern; a P2P version needs NPCI approval.",
   "Skipped entirely when the receiver uses auto-deposit."
  ],
  "leads": [
   "Back to the app home"
  ]
 },
 {
  "title": "Shop QR: pre-approved",
  "purpose": "Keeps payments at a shop counter as fast as today.",
  "els": [
   {
    "text": "Collect ₹350",
    "t": "Fixed amount",
    "d": "The shop sets the amount, so the payer can’t send money blind."
   },
   {
    "name": "QR code (placeholder)",
    "t": "Dynamic QR",
    "d": "A QR for this one amount."
   },
   {
    "name": "Pre-approve toggle",
    "t": "Pre-approval",
    "d": "Payments to this QR skip the check."
   },
   {
    "name": "Recent",
    "t": "Recent payments",
    "d": "Payments that were accepted automatically."
   }
  ],
  "ux": [
   "No extra tap at a busy counter.",
   "Only fixed-amount QRs are pre-approved; open-amount QRs follow the rules.",
   "Shops can choose auto-deposit instead, at their own risk."
  ],
  "leads": [
   "10 Activity & records"
  ]
 },
 {
  "title": "Activity & records",
  "purpose": "One place for every waiting, accepted and returned payment, and every good-faith record.",
  "els": [
   {
    "name": "Filters",
    "t": "Filters",
    "d": "All, Waiting, Accepted, Returned."
   },
   {
    "name": "Today",
    "t": "Today",
    "d": "Waiting payments are pinned on top with the time left."
   },
   {
    "name": "Yesterday",
    "t": "History",
    "d": "Earlier payments with how each one was handled."
   },
   {
    "name": "Export records",
    "t": "Export",
    "d": "All records as one PDF, for a bank or police."
   }
  ],
  "ux": [
   "One place for proof instead of screenshots.",
   "Returned and auto-deposited payments are labelled.",
   "Waiting payments always come first."
  ],
  "leads": [
   "05 Review incoming payment",
   "06 Payment accepted"
  ]
 },
 {
  "title": "Account hold help",
  "purpose": "Guides the user if a hold still happens, for example on money received through auto-deposit.",
  "els": [
   {
    "name": "Hold alert",
    "t": "What happened",
    "d": "How much is on hold, and why."
   },
   {
    "name": "Hold details",
    "t": "Held vs usable",
    "d": "Amount held, the rest still usable, complaint ID, and the record for that payment."
   },
   {
    "name": "Rights",
    "t": "Your rights",
    "d": "Only the disputed amount should be held (Home Ministry, January 2026), plus the 1930 helpline."
   },
   {
    "name": "Actions",
    "t": "Act now",
    "d": "Send a pre-filled request with the record attached, or call the bank."
   }
  ],
  "ux": [
   "Calm tone: held, not lost.",
   "Explains rights but gives no legal advice.",
   "The record is attached automatically."
  ],
  "leads": [
   "Request to the bank (not drawn)",
   "10 Activity & records"
  ]
 }
];

    const caps = (s, color) => { const t = T(s, 13, 'Bold', color); t.letterSpacing = { unit: 'PERCENT', value: 8 }; return t; };
    const marker = (num, size) => {
      const m = AL('HORIZONTAL', 'Marker ' + num, 0); m.primaryAxisSizingMode = 'FIXED'; m.counterAxisSizingMode = 'FIXED'; m.resize(size, size);
      m.cornerRadius = size / 2; m.primaryAxisAlignItems = 'CENTER'; m.counterAxisAlignItems = 'CENTER'; m.fills = fill(ORANGE);
      m.appendChild(T(String(num), Math.round(size * 0.46), 'Semi Bold', '#FFFFFF')); return m;
    };
    const findEl = (root, e) => e.name ? root.findOne(n => n.name === e.name) : root.findOne(n => n.type === 'TEXT' && n.characters.indexOf(e.text) === 0);

    for (const p of figma.root.children.slice()) {
      if (p !== page && /^\d\d · /.test(p.name)) p.remove();
    }
    const total = frames.length;
    for (let i = 0; i < total; i++) {
      const d = info[i]; const num = String(i + 1).padStart(2, '0'); const totalStr = String(total).padStart(2, '0');
      const pg = figma.createPage(); pg.name = num + ' · ' + d.title;
      pg.backgrounds = [{ type: 'SOLID', color: hex('#F4F5F9') }];

      // Phone
      const phone = frames[i].clone(); pg.appendChild(phone); phone.x = 0; phone.y = 0;
      for (const n of [phone].concat(phone.findAll(() => true))) { if ('reactions' in n && n.reactions.length) await n.setReactionsAsync([]); }
      phone.cornerRadius = 40; phone.strokes = fill(C.line); phone.strokeWeight = 1;
      phone.effects = [{ type: 'DROP_SHADOW', color: { r: 0.08, g: 0.13, b: 0.24, a: 0.12 }, offset: { x: 0, y: 16 }, radius: 40, spread: 0, visible: true, blendMode: 'NORMAL' }];

      // Callouts: dot on the element, leader line, numbered marker beside the phone
      const targets = [];
      d.els.forEach((e, k) => { const n = findEl(phone, e); if (n && n.absoluteBoundingBox) { const bb = n.absoluteBoundingBox; targets.push({ k: k, x: bb.x + bb.width, y: Math.round(bb.y + bb.height / 2) }); } });
      targets.sort((a, b) => a.y - b.y);
      let prevY = -1000;
      for (const t of targets) {
        const my = Math.max(t.y, prevY + 40); prevY = my;
        const x1 = Math.min(t.x + 8, 382);
        const line = figma.createVector(); pg.appendChild(line); line.x = 0; line.y = 0;
        line.vectorPaths = [{ windingRule: 'NONE', data: 'M ' + x1 + ' ' + t.y + ' L 412 ' + t.y + ' L 436 ' + my }];
        line.strokes = fill(ORANGE); line.strokeWeight = 1.5; line.fills = []; line.name = 'Leader ' + (t.k + 1);
        const dot = figma.createEllipse(); dot.resize(8, 8); dot.x = x1 - 4; dot.y = t.y - 4; dot.fills = fill(ORANGE); dot.name = 'Dot ' + (t.k + 1); pg.appendChild(dot);
        const m = marker(t.k + 1, 32); pg.appendChild(m); m.x = 436; m.y = my - 16;
      }

      // Panel
      const panel = AL('VERTICAL', 'Explanation', 24); pad(panel, 48, 48, 48, 48);
      panel.cornerRadius = 32; panel.fills = fill('#FFFFFF'); panel.strokes = fill(C.line); panel.strokeWeight = 1;
      pg.appendChild(panel); panel.counterAxisSizingMode = 'FIXED'; panel.resize(640, 100); panel.primaryAxisSizingMode = 'AUTO';
      panel.x = 520; panel.y = 0;
      add(panel, caps('PAGE ' + num + ' OF ' + totalStr, ORANGE), true);
      add(panel, T(d.title, 40, 'Bold', C.ink, 120), true);
      add(panel, T(d.purpose, 19, 'Regular', C.sub, 145), true);
      const div = figma.createRectangle(); div.resize(100, 1); div.fills = fill(C.line); add(panel, div, true);

      const keyS = AL('VERTICAL', 'Key elements', 20); add(panel, keyS, true);
      add(keyS, caps('KEY ELEMENTS', C.accent), true);
      d.els.forEach((e, k) => {
        const r = AL('HORIZONTAL', 'Element ' + (k + 1), 14); add(keyS, r, true);
        r.appendChild(marker(k + 1, 28));
        const col = AL('VERTICAL', 'Text', 4); add(r, col); col.layoutSizingHorizontal = 'FILL';
        add(col, T(e.t, 18, 'Semi Bold', C.ink), true);
        add(col, T(e.d, 15, 'Regular', C.sub, 145), true);
      });

      const ux = AL('VERTICAL', 'UX decisions', 14); pad(ux, 24, 24, 24, 24); ux.cornerRadius = 20; ux.fills = fill(C.accentTint); add(panel, ux, true);
      add(ux, caps('UX DECISIONS', C.accent), true);
      d.ux.forEach(s => {
        const r = AL('HORIZONTAL', 'Decision', 12); add(ux, r, true);
        const b = figma.createFrame(); b.name = 'Bullet'; b.resize(6, 22); b.fills = []; const dot = figma.createEllipse(); dot.resize(6, 6); dot.y = 9; dot.fills = fill(C.accent); b.appendChild(dot); r.appendChild(b);
        const t = T(s, 16, 'Regular', C.ink, 145); add(r, t); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT';
      });

      const leads = AL('VERTICAL', 'Leads to', 12); add(panel, leads, true);
      add(leads, caps('LEADS TO', C.accent), true);
      const chips = AL('HORIZONTAL', 'Destinations', 10); add(leads, chips, true); chips.layoutWrap = 'WRAP'; chips.counterAxisSpacing = 10;
      d.leads.forEach(s => {
        const c = AL('HORIZONTAL', 'Leads to: ' + s, 8); pad(c, 10, 18, 10, 18); c.cornerRadius = 999; c.fills = fill(ORANGE_TINT); c.strokes = fill(ORANGE_LINE); c.strokeWeight = 1;
        c.appendChild(T('→  ' + s, 16, 'Medium', ORANGE_TEXT)); chips.appendChild(c);
      });

      add(panel, T('Names, amounts and IDs are sample data. Sources: Receive Shield — Secondary Research doc.', 12, 'Regular', C.sub), true);
    }
    figma.closePlugin('Done: auto-deposit added, and ' + total + ' annotated pages created.');
  } catch (e) {
    figma.closePlugin('Error: ' + e.message);
  }
})();
