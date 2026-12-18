export default `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>RentFleet Pro • Administration</title><meta name="robots" content="noindex,nofollow">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/admin/style.css">
  <script defer src="/admin/app.js"></script>
<link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin></head>
<body>
<div id="boot" class="boot"><div class="spin"></div><p>Loading RentFleet Pro...</p></div>
<section id="auth" class="auth-screen hidden">
  <div class="auth-promo">
    <div class="brand brand-large"><span class="brand-mark">R<span class="mark-point">.</span></span><div><b>RentFleet</b><small>PRO / OPERATIONS</small></div></div>
    <div class="auth-promo-copy"><span class="eyebrow"><span class="live-dot"></span> FLEET MANAGEMENT SYSTEM</span><h1>Every vehicle.<br><em>One clear view.</em></h1><p>Manage your fleet, bookings, customers, billing and daily operations from one secure workspace.</p><div class="auth-features"><span>↗ Reservations</span><span>◈ Customer records</span><span>↻ Maintenance</span></div></div>
    <div class="auth-bottom">RENTFLEET <span>© 2026</span></div>
  </div>
  <div class="auth-form-wrap"><div class="auth-form-panel"><span class="auth-icon">R.</span><div class="eyebrow">YOUR WORKSPACE</div><h2 id="auth-heading">Welcome back</h2><p id="auth-desc">Sign in to continue managing your fleet.</p>
    <form id="auth-form" autocomplete="on"><div id="owner-name" class="hidden field"><label for="auth-name">Full name</label><input id="auth-name" name="name" autocomplete="name" placeholder="Your full name"></div><div class="field"><label for="auth-email">Email address</label><input id="auth-email" type="email" name="email" autocomplete="username" placeholder="you@company.com" required></div><div class="field"><label for="auth-pass">Password</label><input id="auth-pass" type="password" name="password" autocomplete="current-password" minlength="10" required placeholder="Enter your password"></div><button type="button" class="link-btn reveal">Show password</button><div class="form-error" id="auth-error" role="alert"></div><button class="btn primary full" type="submit" id="auth-submit">Sign in to workspace <span>→</span></button></form>
    <p class="auth-note" id="auth-note">Only authorized team members can access this workspace.</p>
  <a href="/" class="link-btn">← Customer site</a></div></div>
</section>
<div id="workspace" class="workspace hidden">
  <div id="scrim" class="scrim hidden" data-close-sidebar></div>
  <aside class="sidebar" id="sidebar"><div class="brand"><span class="brand-mark">R<span class="mark-point">.</span></span><div><b>RentFleet</b><small>PRO / OPERATIONS</small></div></div><div class="sidebar-label">WORKSPACE</div><nav id="nav" aria-label="Main navigation"></nav><div class="sidebar-foot"><div class="sidebar-foot-label">YOUR PLAN</div><div class="plan-card"><span>CLOUD EDITION</span><b>Your fleet. Your data.</b><small>MongoDB Atlas storage</small></div><button class="signout" data-logout>↪ &nbsp; Sign out</button></div></aside>
  <div class="app-area"><header class="topbar"><button class="hamburger" aria-label="Open navigation" data-toggle-sidebar>☰</button><div class="breadcrumb"><span>WORKSPACE</span><span>/</span><strong id="page-breadcrumb">Overview</strong></div><div class="top-actions"><a class="link-btn" href="/" target="_blank" rel="noopener">Rentals ↗</a><div class="top-date" id="top-date"></div><div class="user-pill"><span id="user-avatar">R</span><span id="user-name">Manager</span><small id="user-role">OWNER</small></div></div></header><main id="content" class="content" tabindex="-1"></main><footer class="app-footer">RentFleet <span>Secure rental operations</span></footer></div>
</div>
<div class="modal-backdrop hidden" id="modal-backdrop"><div role="dialog" aria-modal="true" aria-labelledby="modal-title" class="modal"><header class="modal-head"><div><div class="eyebrow">RENTFLEET PRO</div><h2 id="modal-title">Add item</h2></div><button class="icon-btn" data-close-modal aria-label="Close">✕</button></header><form id="modal-form"><div class="modal-body" id="modal-fields"></div><div class="modal-foot"><button class="btn ghost" type="button" data-close-modal>Cancel</button><button class="btn primary" id="modal-submit" type="submit">Save changes <span>→</span></button></div></form></div></div>
<div id="toasts" class="toast-stack" aria-live="polite"></div>
</body>
</html>
`;
