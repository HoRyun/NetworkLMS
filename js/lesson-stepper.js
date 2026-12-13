/* Shared step-by-step player for the lesson visualization tab (lessons/<slug>/index.html).
 * Each page keeps its own STEPS data and passes it in; this file only moves between steps.
 * Page markup it needs: #topo, #stepPrev, #stepNext, #stepCount, #stepCaption, #macState.
 */
(function () {
  'use strict';

  function byId(id) { return document.getElementById(id); }

  function setClass(ids, base, states) {
    (ids || []).forEach(function (id) {
      var state = states && states[id];
      byId(id).setAttribute('class', base + (state ? ' ' + state : ''));
    });
  }

  /* options: { steps, links, nodes, render(step) }
   * links / nodes: element ids; step.links[id] / step.nodes[id] add a class to 'link' / 'box'.
   * render: optional page callback for anything else the step changes. */
  function mount(options) {
    var steps = options.steps;
    var index = 0;

    function show() {
      var s = steps[index];
      setClass(options.links, 'link', s.links);
      setClass(options.nodes, 'box', s.nodes);
      if (options.render) options.render(s);
      byId('stepCaption').textContent = s.caption;
      byId('macState').textContent = s.mac;
      byId('stepCount').textContent = (index + 1) + ' / ' + steps.length;
      byId('stepPrev').disabled = index === 0;
      byId('stepNext').disabled = index === steps.length - 1;
    }

    function go(d) {
      var n = index + d;
      if (n < 0 || n >= steps.length) return;
      index = n;
      show();
    }

    byId('stepPrev').addEventListener('click', function () { go(-1); });
    byId('stepNext').addEventListener('click', function () { go(1); });
    byId('topo').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    show();
  }

  window.lessonStepper = { mount: mount };
})();
