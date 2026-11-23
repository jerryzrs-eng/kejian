/* 第二章 电磁感应：章节入口。实验定义分别在 labs-lenz / labs-faraday / labs-apply 中，
   共享实验面板只负责滑杆、按钮、数据表与函数图像，不规定物理变量语义。 */
Courseware.chapters['sc2.2'] = function (api) {
  'use strict';
  var $ = api.$, $$ = api.$$;
  var D = Courseware.sc22.draw(api), panels = null;
  var C = { update: function (L, mode) { return panels.update(L, mode); } };
  var LABS = Object.assign({}, Courseware.sc22.labsLenz(api, D, C), Courseware.sc22.labsFaraday(api, D, C), Courseware.sc22.labsApply(api, D, C));
  Object.keys(LABS).forEach(function (key) {
    var c = LABS[key];
    if (c.rows) c.rows.forEach(function (row) { if (!row.gt) row.gt = row.name.replace(/ \/ [^/]*$/, ''); });
  });
  panels = Courseware.createLabPanel({ definitions: LABS, helpers: api });

  var SECTIONS = [['l-question', '楞次定律'], ['f-question', '法拉第电磁感应定律'], ['induced-field', '涡流、电磁阻尼和电磁驱动'], ['mutual', '互感和自感']];
  function buildStatic(root) {
    $$('.secMap', root).forEach(function (m) {
      if (!m.childElementCount) SECTIONS.forEach(function (a, i) { m.insertAdjacentHTML('beforeend', '<button class="sec" data-sid="' + a[0] + '"><b>' + (i + 1) + '</b>' + a[1] + '</button>'); });
      m.addEventListener('click', function (e) { var b = e.target.closest('.sec'); if (!b) return; var i = api.indexOf(b.getAttribute('data-sid')); if (i >= 0) api.go(i, 0); });
    });
  }
  return {
    mount: function (slide) {
      var region = $('[data-course-content]', slide); if (!region) return [];
      buildStatic(region);
      return $$('.labhost', region).map(function (host) {
        var L = panels.mount(host, host.getAttribute('data-lab')), activity = panels.activity(L), reveal = activity.reveal;
        // 揭晓时同时刷新数据表：部分结论在揭晓前以“?”显示。
        activity.reveal = function (on) { reveal(on); panels.update(L, 'tags'); };
        return activity;
      });
    }
  };
};
