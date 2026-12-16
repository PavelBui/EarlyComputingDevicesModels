/*
 * Shared helpers for device pages: number formatting, the operation log,
 * the step-by-step runner (pause / next step / stop) and page chrome
 * (full-screen button, history dialog).
 */
(function () {
  'use strict';
  var t = function (k, p) { return I18N.t(k, p); };

  function fmt(n) {
    var neg = n < 0;
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '−' : '') + s;
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function mod(a, n) { return ((a % n) + n) % n; }

  /* ------------------------------------------------------------ log */
  /**
   * LogView keeps entries as {key, params, kind} so it can be re-rendered in another language.
   * Params listed in placeKeys holding a number are shown as t(placePrefix + n).
   */
  function LogView(el, opts) {
    opts = opts || {};
    this.el = el;
    this.entries = [];
    this.placeKeys = opts.placeKeys || ['place'];
    this.placePrefix = opts.placePrefix || 'place.';
    this.emptyKey = opts.emptyKey || 'log.empty';
    this.render();
  }
  LogView.prototype._text = function (e) {
    var p = {}, self = this;
    Object.keys(e.params || {}).forEach(function (k) {
      var v = e.params[k];
      p[k] = (self.placeKeys.indexOf(k) >= 0 && typeof v === 'number') ? t(self.placePrefix + v) : v;
    });
    return t(e.key, p);
  };
  LogView.prototype._node = function (e) {
    var li = document.createElement('li');
    li.className = 'log-' + (e.kind || 'step');
    li.textContent = this._text(e);
    return li;
  };
  LogView.prototype.add = function (key, params, kind) {
    var e = { key: key, params: params || {}, kind: kind || 'step' };
    this.entries.push(e);
    var empty = this.el.querySelector('.log-empty');
    if (empty) empty.remove();
    this.el.appendChild(this._node(e));
    this.el.scrollTop = this.el.scrollHeight;
  };
  LogView.prototype.clear = function () { this.entries = []; this.render(); };
  LogView.prototype.render = function () {
    var self = this;
    this.el.innerHTML = '';
    if (!this.entries.length) {
      var li = document.createElement('li');
      li.className = 'log-empty';
      li.textContent = t(this.emptyKey);
      this.el.appendChild(li);
      return;
    }
    this.entries.forEach(function (e) { self.el.appendChild(self._node(e)); });
    this.el.scrollTop = this.el.scrollHeight;
  };

  /* ------------------------------------------------------------ runner */
  function Cancelled() {}

  function Runner(onState) {
    this.active = false;
    this.paused = false;
    this.stepMode = false;
    this.cancelled = false;
    this.wake = null;
    this.onState = onState || function () {};
  }
  /** Await before every visible movement. Waits in step mode / pause, throws Cancelled on stop. */
  Runner.prototype.gate = function () {
    var self = this;
    if (this.cancelled) return Promise.reject(new Cancelled());
    if (!(this.stepMode || this.paused)) return Promise.resolve();
    return new Promise(function (resolve) {
      self.wake = resolve;
      self.onState();
    }).then(function () {
      self.wake = null;
      self.onState();
      if (self.cancelled) throw new Cancelled();
    });
  };
  Runner.prototype.resume = function () { if (this.wake) this.wake(); };
  Runner.prototype.run = function (fn) {
    var self = this;
    this.active = true;
    this.cancelled = false;
    this.paused = false;
    this.onState();
    return Promise.resolve().then(fn).then(function (r) {
      self._end();
      return r;
    }, function (e) {
      self._end();
      throw e;
    });
  };
  Runner.prototype._end = function () {
    this.active = false;
    this.paused = false;
    this.wake = null;
    this.onState();
  };
  Runner.prototype.togglePause = function () {
    if (!this.active) return;
    this.paused = !this.paused;
    if (!this.paused) this.resume();
    this.onState();
  };
  Runner.prototype.setStepMode = function (on) {
    this.stepMode = on;
    if (on) this.paused = false;
    else if (!this.paused) this.resume();
    this.onState();
  };
  Runner.prototype.stop = function () {
    if (!this.active) return;
    this.cancelled = true;
    this.resume();
  };

  /**
   * Wire the standard playback controls: #btnPause, #btnNext, #btnStop, #chkStep.
   * Returns update() which refreshes their state; call it from the runner's onState.
   */
  function bindPlayback(runner) {
    var $ = function (id) { return document.getElementById(id); };
    $('btnPause').addEventListener('click', function () { runner.togglePause(); });
    $('btnNext').addEventListener('click', function () { runner.resume(); });
    $('btnStop').addEventListener('click', function () { runner.stop(); });
    $('chkStep').addEventListener('change', function (e) { runner.setStepMode(e.target.checked); });
    return function update() {
      $('btnPause').disabled = !runner.active || runner.stepMode;
      $('btnPause').textContent = t(runner.paused ? 'btn.resume' : 'btn.pause');
      $('btnNext').disabled = !(runner.active && runner.wake);
      $('btnStop').disabled = !runner.active;
    };
  }

  /* ------------------------------------------------------------ page chrome */
  function initPage() {
    var btnFull = document.getElementById('btnFull');
    function fullLabel() {
      if (btnFull) btnFull.textContent = t(document.fullscreenElement ? 'btn.exitFullscreen' : 'btn.fullscreen');
    }
    if (btnFull) {
      btnFull.addEventListener('click', function () {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen().catch(function () {});
      });
      document.addEventListener('fullscreenchange', fullLabel);
    }
    var dlg = document.getElementById('historyDlg');
    if (dlg) {
      document.getElementById('btnHistory').addEventListener('click', function () { dlg.showModal(); });
      document.getElementById('btnCloseHist').addEventListener('click', function () { dlg.close(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    }
    I18N.onChange(fullLabel);
    fullLabel();
  }

  /* ------------------------------------------------------------ svg */
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }

  window.UI = {
    t: t, fmt: fmt, sleep: sleep, mod: mod,
    LogView: LogView, Runner: Runner, Cancelled: Cancelled, bindPlayback: bindPlayback,
    initPage: initPage, svgEl: svgEl
  };
})();
