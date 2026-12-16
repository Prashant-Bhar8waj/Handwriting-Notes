ObjC.import('Foundation');
var MAIN = $.NSProcessInfo.processInfo.environment.objectForKey('PLUGIN_MAIN_JS').js;   /* set by test_plugin.sh */
var src = $.NSString.stringWithContentsOfFileEncodingError(MAIN, 4, null).js;
var log = [], handlers = [];
function El(tag) { var e = { tag: tag, style: {}, dataset: {}, children: [], classList: { add: function(){}, contains: function(){ return false } }, clientWidth: 800, clientHeight: 450, isConnected: true, textContent: '', value: '0',
  appendChild: function(c){ this.children.push(c); return c }, addEventListener: function(t, f){ handlers.push({el: this, t: t, f: f}) },
  getContext: function(){ return new Proxy({}, { get: function(o, k){ return k in o ? o[k] : function(){} }, set: function(o, k, v){ o[k] = v; return true } }) } }; return e; }
var document = { createElement: El, body: { classList: { contains: function(){ return false } } } };
var window = { devicePixelRatio: 2, setInterval: function(){ return 1 }, clearInterval: function(){} };
var getComputedStyle = function(){ return { getPropertyValue: function(){ return '' } } };
var m = { exports: null };
try {
  new Function('require', 'module', 'document', 'window', 'getComputedStyle', src + '; module.T = {FORMULAS: FORMULAS, formulaWidget: formulaWidget, reviewBlock: reviewBlock, reviewList: reviewList, distortion: distortion, triangulation: triangulation, icp: icp, undistort: undistort, pivot: pivot, view3d: view3d, SCENES: SCENES, reviewTable: reviewTable, FORMULAS3D: FORMULAS3D};')(function(){ return { Plugin: function(){} } }, m, document, window, getComputedStyle);
  var T = m.T;
  for (var k in T.FORMULAS) { handlers = []; var root = El('div'); T.formulaWidget(root, T.FORMULAS[k]); var n = 0;
    handlers.forEach(function(h){ if (h.t === 'input') { h.el.value = h.el.min; h.f(); h.el.value = h.el.max; h.f(); n++ } if (h.t === 'click') { h.f(); n++ } }); log.push('formula ' + k + ' ok, ' + n + ' controls exercised'); }
  for (var k3 in T.FORMULAS3D) { handlers = []; T.formulaWidget(El('div'), T.FORMULAS3D[k3], true); var n3 = 0; handlers.forEach(function(h){ if (h.t === 'input') { h.el.value = h.el.min; h.f(); h.el.value = h.el.max; h.f(); n3++ } if (h.t === 'click') { h.f(); n3++ } if (h.t === 'pointerdown') h.f({clientX: 10, clientY: 10, pointerId: 1, preventDefault: function(){}}); if (h.t === 'pointermove') h.f({clientX: 120, clientY: 60}); if (h.t === 'pointerup') h.f({}) }); log.push('formula3d ' + k3 + ' ok, ' + n3 + ' controls exercised'); }
  handlers = []; T.distortion(El('div')); T.triangulation(El('div')); T.icp(El("div"), { registerInterval: function(){} }); T.undistort(El("div")); T.pivot(El("div")); handlers.forEach(function(h){ if (h.t === 'input' || h.t === 'click') h.f() }); log.push('old three drawings ok');
  var plugin = { data: { reviews: {} }, saveData: function(){ return Promise.resolve() }, app: { vault: { getAbstractFileByPath: function(){ return {} }, getMarkdownFiles: function(){ return [{path:'a/b.md', basename:'b'}, {path:'a/c.md', basename:'c'}, {path:'Z/n.md', basename:'n'}, {path:'Test/x.md', basename:'x'}] } }, workspace: { openLinkText: function(){} } } };
  handlers = []; T.reviewBlock(plugin, El('div'), 'a/b.md'); handlers.forEach(function(h){ if (h.t === 'click') h.f() }); log.push('review block ok');
  plugin.data.reviews = { 'a/b.md': { step: 1, due: '2026-12-10', last: '2026-12-07' }, 'a/c.md': { step: 0, due: '2027-01-02', last: '2026-12-16' } };
  handlers = []; T.reviewList(plugin, El('div')); log.push('review list ok');
  handlers = []; T.reviewTable(plugin, El('div')); log.push('review table ok');
  for (var sn in T.SCENES) { handlers = []; T.view3d(El('div'), sn); handlers.forEach(function(h){ if (h.t === 'input') { h.el.value = h.el.min; h.f(); h.el.value = h.el.max; h.f() } if (h.t === 'click') h.f(); if (h.t === 'pointerdown') h.f({clientX: 10, clientY: 10, pointerId: 1, preventDefault: function(){}}); if (h.t === 'pointermove') h.f({clientX: 90, clientY: 40}); if (h.t === 'pointerup') h.f({}) }); log.push('view3d ' + sn + ' ok') }
} catch (e) { log.push('ERROR: ' + e + ' @ line ' + e.line); }
log.join('\n');
