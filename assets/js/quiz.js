/*
 * Optional short quiz for a device page.
 * A page opts in by loading its own quiz.js (data) before this file:
 *
 *   window.QUIZ_DATA = {
 *     en: [ { q: '...', options: ['...', '...', '...', '...'], answer: 0, explain: '...' }, ... ],
 *     ru: [ same questions, same order ]
 *   };
 *
 * This script adds a "Quiz" button to the top bar and runs the quiz in a dialog:
 * one question at a time, options shuffled, feedback with an explanation, score at the end.
 * Works from file:// (no modules, no fetch).
 */
(function () {
  'use strict';
  var DATA = window.QUIZ_DATA;
  if (!DATA || !DATA.en || !DATA.en.length) return;
  var t = I18N.t;

  function el(tag, cls, parent, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function list() { return DATA[I18N.lang] || DATA.en; }

  /* ---------- button in the top bar ---------- */
  var actions = document.querySelector('.topbar .actions');
  if (!actions) return;
  var btn = el('button', 'btn', null);
  btn.type = 'button';
  btn.id = 'btnQuiz';
  btn.setAttribute('data-i18n', 'quiz.btn');
  btn.textContent = t('quiz.btn');
  var hist = document.getElementById('btnHistory');
  actions.insertBefore(btn, hist ? hist.nextSibling : actions.firstChild);

  /* ---------- dialog ---------- */
  var dlg = el('dialog', 'quiz-dlg', document.body);
  dlg.id = 'quizDlg';
  var head = el('div', 'dlg-head', dlg);
  var title = el('h2', null, head);
  var close = el('button', 'btn small', head);
  close.type = 'button';
  close.addEventListener('click', function () { dlg.close(); });
  var body = el('div', 'dlg-body quiz', dlg);

  // state: question index, chosen option (original index) per question, shuffled order per question
  var st = null;
  function start() {
    st = {
      i: 0,
      chosen: [],
      order: list().map(function (q) { return shuffle(q.options.map(function (_, k) { return k; })); })
    };
  }

  function render() {
    var qs = list();
    title.textContent = t('quiz.title');
    close.textContent = t('btn.close');
    body.innerHTML = '';
    if (st.i >= qs.length) return renderResult(qs);

    var q = qs[st.i];
    var chosen = st.chosen[st.i];
    var answered = chosen != null;

    var bar = el('div', 'quiz-progress', body);
    qs.forEach(function (_, k) {
      var dot = el('span', 'quiz-dot', bar);
      if (k < st.i) dot.classList.add(st.chosen[k] === qs[k].answer ? 'ok' : 'bad');
      if (k === st.i) dot.classList.add('cur');
    });
    el('span', 'quiz-count', bar, t('quiz.progress', { n: st.i + 1, total: qs.length }));

    el('p', 'quiz-q', body, q.q);
    var opts = el('div', 'quiz-opts', body);
    st.order[st.i].forEach(function (k, pos) {
      var b = el('button', 'quiz-opt', opts);
      b.type = 'button';
      el('span', 'quiz-letter', b, 'ABCD'.charAt(pos) || String(pos + 1));
      el('span', null, b, q.options[k]);
      if (answered) {
        b.disabled = true;
        if (k === q.answer) b.classList.add('ok');
        else if (k === chosen) b.classList.add('bad');
      } else {
        b.addEventListener('click', function () { st.chosen[st.i] = k; render(); });
      }
    });

    if (answered) {
      var right = chosen === q.answer;
      var fb = el('div', 'quiz-feedback ' + (right ? 'ok' : 'bad'), body);
      el('strong', null, fb, t(right ? 'quiz.correct' : 'quiz.wrong'));
      if (q.explain) el('span', null, fb, ' ' + q.explain);
      var nav = el('div', 'quiz-nav', body);
      var next = el('button', 'btn primary', nav, t(st.i === qs.length - 1 ? 'quiz.finish' : 'quiz.next'));
      next.type = 'button';
      next.addEventListener('click', function () { st.i++; render(); });
      next.focus();
    }
  }

  function renderResult(qs) {
    var score = qs.reduce(function (s, q, k) { return s + (st.chosen[k] === q.answer ? 1 : 0); }, 0);
    var box = el('div', 'quiz-result', body);
    el('div', 'quiz-score', box, t('quiz.result', { score: score, total: qs.length }));
    var ratio = score / qs.length;
    el('p', null, box, t(ratio === 1 ? 'quiz.msg.all' : ratio >= 0.6 ? 'quiz.msg.good' : 'quiz.msg.low'));
    var review = el('ol', 'quiz-review', body);
    qs.forEach(function (q, k) {
      var li = el('li', st.chosen[k] === q.answer ? 'ok' : 'bad', review);
      el('div', 'quiz-rq', li, q.q);
      el('div', 'quiz-ra', li, t('quiz.rightAnswer') + ' ' + q.options[q.answer]);
    });
    var nav = el('div', 'quiz-nav', body);
    var again = el('button', 'btn primary', nav, t('quiz.again'));
    again.type = 'button';
    again.addEventListener('click', function () { start(); render(); });
  }

  btn.addEventListener('click', function () {
    if (!st || st.i >= list().length) start();
    render();
    dlg.showModal();
  });
  I18N.onChange(function () { if (st) render(); });
})();
