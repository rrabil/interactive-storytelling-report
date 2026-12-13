/*!
 * Docs That Work: the "Use with AI" page menu.
 *
 * One menu for every site tool. Adapters (MkDocs, Docusaurus, Quarto)
 * put this file and use-with-ai.css on each page and add a mount point:
 *
 *   <div data-use-with-ai
 *        data-options="copy-markdown,view-markdown,view-llms-txt"
 *        data-markdown-url="https://example.com/page/index.md"
 *        data-llms-url="https://example.com/llms.txt"></div>
 *
 * Every data attribute is optional:
 *   data-options       Option IDs, in order. Default: all five, below.
 *   data-markdown-url  The page's Markdown version. Default: the page's
 *                      <link rel="alternate" type="text/markdown">, else
 *                      the page URL + "index.md".
 *   data-llms-url      The site's llms.txt. Default: /llms.txt.
 *
 * Or mount from code: window.UseWithAI.mount(element, {options, markdownUrl, llmsUrl}).
 * An adapter can also set site-wide values in window.UseWithAIConfig
 * ({options, markdownUrl, llmsUrl}). A data attribute wins over them.
 *
 * One option shows as a plain button. Two or more show as a menu.
 * The script has no dependencies and does nothing on the server.
 */
(function (root) {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  /* Icons: 24 x 24, drawn with strokes. */
  var ICONS = {
    sparkle:
      '<path d="M10 3.5l1.6 4.4a3 3 0 0 0 1.8 1.8L17.8 11.3l-4.4 1.6a3 3 0 0 0-1.8 1.8L10 19.1l-1.6-4.4a3 3 0 0 0-1.8-1.8L2.2 11.3l4.4-1.6a3 3 0 0 0 1.8-1.8z"/>' +
      '<path d="M18.5 2.5v4M16.5 4.5h4M19 16v3M17.5 17.5h3"/>',
    chevron: '<path d="M7 10l5 5 5-5"/>',
    copy:
      '<rect x="8.5" y="8.5" width="11" height="12" rx="2"/>' +
      '<path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    markdown:
      '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/>' +
      '<path d="M6 15V9l2.5 3L11 9v6M16 9v6M14 13l2 2 2-2"/>',
    llms:
      '<path d="M6.5 2.5h7l5 5v12a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z"/>' +
      '<path d="M13.5 2.5v5h5M8 12h8M8 15.5h8M8 19h5"/>',
    chatgpt:
      '<g transform="translate(12 12)">' +
      '<rect x="-3.4" y="-9.2" width="6.8" height="18.4" rx="3.4"/>' +
      '<rect x="-3.4" y="-9.2" width="6.8" height="18.4" rx="3.4" transform="rotate(60)"/>' +
      '<rect x="-3.4" y="-9.2" width="6.8" height="18.4" rx="3.4" transform="rotate(120)"/>' +
      '</g>',
    claude:
      '<g transform="translate(12 12)">' +
      '<path d="M0-9.5V9.5M-9.5 0H9.5M-6.7-6.7L6.7 6.7M-6.7 6.7L6.7-6.7"/>' +
      '<path d="M-3.6-8.8L3.6 8.8M-8.8-3.6L8.8 3.6M-8.8 3.6L8.8-3.6M-3.6 8.8L3.6-8.8"/>' +
      '</g>',
    external: '<path d="M8 16L16 8M9.5 8H16v6.5"/>',
  };

  /* The five options, in the default order. "group: 'open'" items sit
     below a divider when other items come before them. */
  var OPTIONS = {
    'copy-markdown': {
      title: 'Copy as Markdown',
      subtitle: 'Copy this page as Markdown',
      icon: 'copy',
      action: 'copy',
    },
    'view-markdown': {
      title: 'View as Markdown',
      subtitle: 'View this page as Markdown',
      icon: 'markdown',
      href: function (c) { return c.markdownUrl; },
    },
    'view-llms-txt': {
      title: 'View llms.txt',
      subtitle: 'View the index of all pages',
      icon: 'llms',
      href: function (c) { return c.llmsUrl; },
    },
    'open-chatgpt': {
      title: 'Open in ChatGPT',
      subtitle: 'Ask ChatGPT about this page',
      icon: 'chatgpt',
      group: 'open',
      href: function (c) { return 'https://chatgpt.com/?hints=search&q=' + encodeURIComponent(prompt(c)); },
    },
    'open-claude': {
      title: 'Open in Claude',
      subtitle: 'Ask Claude about this page',
      icon: 'claude',
      group: 'open',
      href: function (c) { return 'https://claude.ai/new?q=' + encodeURIComponent(prompt(c)); },
    },
  };
  var DEFAULT_OPTIONS = ['copy-markdown', 'view-markdown', 'view-llms-txt', 'open-chatgpt', 'open-claude'];

  function prompt(c) {
    return 'Read ' + c.markdownUrl + ' so I can ask questions about it.';
  }

  function icon(name, className) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    if (className) svg.setAttribute('class', className);
    svg.innerHTML = ICONS[name];
    return svg;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function absolute(url) {
    try { return new URL(url, document.baseURI).href; } catch (e) { return url; }
  }

  function defaultMarkdownUrl() {
    var link = document.querySelector('link[rel="alternate"][type="text/markdown"]');
    if (link && link.getAttribute('href')) return link.href;
    var path = location.pathname.replace(/[^/]*\.html?$/, '');
    if (!/\/$/.test(path)) path += '/';
    return location.origin + path + 'index.md';
  }

  function parseOptions(value) {
    if (!value) return DEFAULT_OPTIONS.slice();
    var ids = (Array.isArray(value) ? value : String(value).split(','))
      .map(function (s) { return String(s).trim(); })
      .filter(function (id) {
        if (OPTIONS[id]) return true;
        if (id && root.console) root.console.warn('Use with AI: unknown option "' + id + '".');
        return false;
      });
    return ids.length ? ids : DEFAULT_OPTIONS.slice();
  }

  /* Copy the page's Markdown. ClipboardItem with a promise keeps the
     click's permission in Safari while the file downloads. */
  function copyMarkdown(url) {
    var text = fetch(url, {credentials: 'same-origin'}).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    });
    var cb = navigator.clipboard;
    if (cb && cb.write && root.ClipboardItem) {
      try {
        return cb.write([new root.ClipboardItem({
          'text/plain': text.then(function (t) { return new Blob([t], {type: 'text/plain'}); }),
        })]).catch(function () {
          return text.then(function (t) { return cb.writeText(t); });
        });
      } catch (e) { /* fall through */ }
    }
    if (cb && cb.writeText) return text.then(function (t) { return cb.writeText(t); });
    return Promise.reject(new Error('No clipboard'));
  }

  function buildItem(id, config, isButton) {
    var opt = OPTIONS[id];
    var url = opt.href ? opt.href(config) : null;
    var node;
    if (url) {
      node = el('a', isButton ? 'uwa-trigger' : 'uwa-item');
      node.href = url;
      node.target = '_blank';
      node.rel = 'noopener';
    } else {
      node = el('button', isButton ? 'uwa-trigger' : 'uwa-item');
      node.type = 'button';
    }
    node.setAttribute('data-option', id);
    if (!isButton) node.setAttribute('role', 'menuitem');

    var title = el('span', 'uwa-title');
    title.appendChild(el('span', 'uwa-label', opt.title));
    if (url) title.appendChild(icon('external', 'uwa-external'));

    if (isButton) {
      node.appendChild(icon(opt.icon, 'uwa-trigger-icon'));
      node.appendChild(title);
      node.title = opt.subtitle;
    } else {
      var box = el('span', 'uwa-icon');
      box.appendChild(icon(opt.icon));
      node.appendChild(box);
      var text = el('span', 'uwa-text');
      text.appendChild(title);
      text.appendChild(el('span', 'uwa-subtitle', opt.subtitle));
      node.appendChild(text);
    }
    if (url) node.appendChild(el('span', 'uwa-sr-only', ' (opens in a new tab)'));

    if (opt.action === 'copy') {
      node.addEventListener('click', function () {
        var label = node.querySelector('.uwa-label');
        var sub = node.querySelector('.uwa-subtitle');
        var iconBox = node.querySelector('.uwa-icon, .uwa-trigger-icon');
        function show(msg, ok) {
          label.textContent = msg;
          node.classList.toggle('uwa-done', ok);
          if (ok && iconBox) iconBox.replaceWith(isButton ? icon('check', 'uwa-trigger-icon') : wrap(icon('check')));
          node.setAttribute('aria-live', 'polite');
          setTimeout(function () {
            label.textContent = opt.title;
            node.classList.remove('uwa-done');
            var current = node.querySelector('.uwa-icon, .uwa-trigger-icon');
            if (ok && current) current.replaceWith(isButton ? icon(opt.icon, 'uwa-trigger-icon') : wrap(icon(opt.icon)));
          }, 2000);
        }
        if (sub) sub.textContent = opt.subtitle;
        copyMarkdown(config.markdownUrl).then(
          function () { show('Copied', true); },
          function () { show('Copy failed', false); }
        );
      });
    }
    return node;
  }

  function wrap(svg) {
    var box = el('span', 'uwa-icon');
    box.appendChild(svg);
    return box;
  }

  var count = 0;

  function mount(host, settings) {
    if (!host || host.getAttribute('data-uwa-mounted')) return;
    settings = settings || {};
    var site = root.UseWithAIConfig || {};
    var config = {
      options: parseOptions(settings.options || host.getAttribute('data-options') || site.options),
      markdownUrl: absolute(settings.markdownUrl || host.getAttribute('data-markdown-url') || site.markdownUrl || defaultMarkdownUrl()),
      llmsUrl: absolute(settings.llmsUrl || host.getAttribute('data-llms-url') || site.llmsUrl || '/llms.txt'),
    };
    host.setAttribute('data-uwa-mounted', 'true');
    host.classList.add('uwa');
    while (host.firstChild) host.removeChild(host.firstChild);

    if (config.options.length === 1) {
      host.appendChild(buildItem(config.options[0], config, true));
      return;
    }

    var id = 'uwa-menu-' + ++count;
    var trigger = el('button', 'uwa-trigger');
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', id);
    trigger.appendChild(icon('sparkle', 'uwa-trigger-icon'));
    trigger.appendChild(el('span', 'uwa-label', 'Use with AI'));
    trigger.appendChild(icon('chevron', 'uwa-chevron'));

    var menu = el('div', 'uwa-menu');
    menu.id = id;
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Use with AI');
    menu.hidden = true;

    var sawOther = false;
    var dividerDone = false;
    config.options.forEach(function (optId) {
      var isOpen = OPTIONS[optId].group === 'open';
      if (isOpen && sawOther && !dividerDone) {
        var hr = el('div', 'uwa-divider');
        hr.setAttribute('role', 'separator');
        menu.appendChild(hr);
        dividerDone = true;
      }
      if (!isOpen) sawOther = true;
      menu.appendChild(buildItem(optId, config, false));
    });

    host.appendChild(trigger);
    host.appendChild(menu);

    var items = function () { return Array.prototype.slice.call(menu.querySelectorAll('[role="menuitem"]')); };

    function open(focusIndex) {
      menu.hidden = false;
      /* A button in the left half of the screen opens its menu to the
         right; a button in the right half opens it to the left. */
      var box = trigger.getBoundingClientRect();
      host.classList.toggle('uwa-align-left', box.left + box.width / 2 < root.innerWidth / 2);
      trigger.setAttribute('aria-expanded', 'true');
      host.classList.add('uwa-open');
      document.addEventListener('pointerdown', onOutside, true);
      if (focusIndex != null) {
        var list = items();
        list[(focusIndex + list.length) % list.length].focus();
      }
    }
    function close(returnFocus) {
      if (menu.hidden) return;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      host.classList.remove('uwa-open');
      document.removeEventListener('pointerdown', onOutside, true);
      if (returnFocus) trigger.focus();
    }
    function onOutside(e) {
      if (!host.contains(e.target)) close(false);
    }

    trigger.addEventListener('click', function () {
      if (menu.hidden) open(null); else close(false);
    });
    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(0); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); open(-1); }
    });
    menu.addEventListener('keydown', function (e) {
      var list = items();
      var i = list.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') { close(false); }
    });
    menu.addEventListener('click', function (e) {
      var item = e.target.closest('[role="menuitem"]');
      if (!item) return;
      /* Keep the menu open a moment after a copy, so the "Copied" note shows. */
      if (item.getAttribute('data-option') === 'copy-markdown') setTimeout(function () { close(false); }, 1200);
      else close(false);
    });
  }

  function mountAll() {
    var hosts = document.querySelectorAll('[data-use-with-ai]');
    for (var i = 0; i < hosts.length; i++) mount(hosts[i]);
  }

  root.UseWithAI = {mount: mount, mountAll: mountAll, options: DEFAULT_OPTIONS.slice()};

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll);
    else mountAll();
  }
})(typeof window !== 'undefined' ? window : globalThis);
