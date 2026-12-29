// The worker around a theme: used by build-worker.js in Node and by the gallery page in the browser.

// Add/remove status codes here to change which upstream failures trigger
// the maintenance page. 502/521/522/523/530 are Cloudflare's standard
// "origin unreachable" family; a thrown fetch (network-level failure,
// e.g. the origin is completely down) is always caught too.
const TRIGGER_STATUSES = [502, 521, 522, 523, 530];

function wrapTheme(html) {
  return [
    'const HTML = ' + JSON.stringify(html) + ';',
    '',
    'const TRIGGER_STATUSES = ' + JSON.stringify(TRIGGER_STATUSES) + ';',
    '',
    'export default {',
    '  async fetch(request, env, ctx) {',
    '    try {',
    '      const response = await fetch(request);',
    '      if (TRIGGER_STATUSES.includes(response.status)) {',
    '        return maintenancePage();',
    '      }',
    '      return response;',
    '    } catch (err) {',
    '      return maintenancePage();',
    '    }',
    '  }',
    '};',
    '',
    'function maintenancePage() {',
    '  return new Response(HTML, {',
    '    status: 503,',
    '    headers: {',
    '      "Content-Type": "text/html;charset=UTF-8",',
    '      "Retry-After": "120",',
    '      "Cache-Control": "no-store"',
    '    }',
    '  });',
    '}',
  ].join('\n');
}

if (typeof module !== 'undefined') module.exports = wrapTheme;
