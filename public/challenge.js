// Detects a site's "are you a human?" wall and replaces it with a Veil page
// that explains what happened and offers a direct tab.
//
// Why a direct tab: a proxied request leaves from the Wisp server's address,
// and robot checks refuse that address. Opening the real site in a normal tab
// makes the check run against your own address, so it can pass.
//
// Loaded by public/sw.js with importScripts. No iframes, no external requests.
(function () {
  'use strict';

  var MARKERS = [
    'window._cf_chl_opt',
    'cf-chl',
    'cf-challenge-running',
    'challenge-form',
    '/cdn-cgi/challenge-platform/',
    'attention required! | cloudflare',
    'verify you are human',
  ];

  // Only on an error status, so an ordinary page that merely mentions these
  // words is never replaced.
  var STATUSES = { 401: true, 403: true, 429: true, 503: true };

  function matches(response, html) {
    if (!response || !STATUSES[response.status]) return false;
    var mitigated = '';
    try {
      mitigated = (response.headers && response.headers.get('cf-mitigated')) || '';
    } catch (err) { /* ignore */ }
    if (/challenge/i.test(mitigated)) return true;
    if (!html) return false;
    var lower = html.toLowerCase();
    for (var i = 0; i < MARKERS.length; i += 1) {
      if (lower.indexOf(MARKERS[i].toLowerCase()) !== -1) return true;
    }
    return false;
  }

  // Turn a rewritten request URL back into the real target URL.
  function targetOf(requestUrl, prefix, decodeUrl) {
    try {
      var path = new URL(requestUrl).pathname;
      if (prefix && path.indexOf(prefix) !== 0) return '';
      var encoded = path.slice(prefix ? prefix.length : 0);
      return decodeUrl ? decodeUrl(encoded) : encoded;
    } catch (err) {
      return '';
    }
  }

  function escape(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function page(options) {
    var opts = options || {};
    var site = '';
    try {
      site = new URL(opts.url).hostname;
    } catch (err) {
      site = '';
    }
    var open =
      opts.url && /^https?:\/\//i.test(opts.url)
        ? '<a class="go" href="' + escape(opts.url) + '" target="_blank" rel="noreferrer">Open it directly — uses your own address</a>' +
          '<p class="note">The site will see your normal connection instead of the proxy. This is the quickest way past the check.</p>'
        : '';
    var retry = opts.retry
      ? '<a class="again" href="' + escape(opts.retry) + '">Try again through Veil</a>'
      : '';
    return (
      '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Human check — Veil</title>' +
      '<style>' +
      ':root{color-scheme:dark}' +
      '*{box-sizing:border-box}' +
      'body{margin:0;min-height:100vh;display:grid;place-items:center;padding:28px;' +
      'background:radial-gradient(60% 60% at 50% 0%,#1b1130 0%,#0a0712 60%,#060409 100%);' +
      'color:#efe9ff;font:400 16px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.card{width:100%;max-width:560px;padding:32px;border-radius:22px;' +
      'background:rgba(18,13,30,.82);border:1px solid rgba(255,255,255,.12);' +
      'box-shadow:0 30px 80px rgba(0,0,0,.55);backdrop-filter:blur(14px)}' +
      '.eyebrow{display:inline-flex;align-items:center;gap:8px;margin:0 0 14px;font-size:12px;' +
      'letter-spacing:.14em;text-transform:uppercase;color:#c4b5fd}' +
      '.dot{width:7px;height:7px;border-radius:99px;background:#22d3ee;box-shadow:0 0 12px #22d3ee}' +
      'h1{margin:0 0 12px;font-size:26px;line-height:1.25;letter-spacing:-.01em}' +
      'p{margin:0 0 16px;color:#cdc4e4}' +
      '.site{color:#a855f7;font-weight:600;word-break:break-all}' +
      'a{text-decoration:none}' +
      '.go{display:block;padding:14px 18px;border-radius:14px;text-align:center;font-weight:600;' +
      'color:#100a1c;background:linear-gradient(120deg,#c084fc,#22d3ee)}' +
      '.again{display:block;margin-top:12px;padding:12px 18px;border-radius:14px;text-align:center;' +
      'color:#efe9ff;border:1px solid rgba(255,255,255,.16)}' +
      '.note{margin:10px 0 0;font-size:13px;color:#9d93b8}' +
      '.back{display:inline-block;margin-top:20px;font-size:13px;color:#9d93b8;text-decoration:underline}' +
      '.small{margin:18px 0 0;font-size:13px;color:#8b81a6}' +
      '</style></head><body><main class="card">' +
      '<p class="eyebrow"><span class="dot"></span> Human check</p>' +
      '<h1>This site wants to check you are a person.</h1>' +
      (site ? '<p>The check on <span class="site">' + escape(site) + '</span> cannot finish inside the proxy.</p>' : '') +
      '<p>The site sees the proxy server\'s address, not yours. Robot checks do not trust that address, so the check keeps coming back.</p>' +
      open +
      retry +
      '<p class="small">The direct tab is a normal browser tab. It does not go through Veil.</p>' +
      (opts.home ? '<a class="back" href="' + escape(opts.home) + '">Back to Veil</a>' : '') +
      '</main></body></html>'
    );
  }

  self.VeilChallenge = { matches: matches, targetOf: targetOf, page: page, escape: escape };
})();
