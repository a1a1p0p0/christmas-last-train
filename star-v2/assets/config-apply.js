// star-v2: apply CARD_CONFIG (+ #c= hash / ?to=&from= overrides) before app module runs.
(function(){
  var cfg=window.CARD_CONFIG||{};
  try{
    var m=location.hash.match(/[#&]c=([A-Za-z0-9_-]+)/);
    if(m){var b64=m[1].replace(/-/g,'+').replace(/_/g,'/');
      while(b64.length%4)b64+='=';
      var over=JSON.parse(decodeURIComponent(escape(atob(b64))));
      for(var k in over)cfg[k]=over[k];}
  }catch(e){}
  try{
    var q=new URLSearchParams(location.search);
    if(q.get('to'))cfg.to=q.get('to');
    if(q.get('from'))cfg.from=q.get('from');
  }catch(e){}
  window.CARD_CONFIG=cfg;
  try{window.__LOW=new URLSearchParams(location.search).has('low');}catch(e){}
  var gift={to:cfg.to||'',from:cfg.from||'',message:'',lang:'zh'};
  var node=document.createElement('script');
  node.type='application/json';node.id='gift-message';
  node.textContent=JSON.stringify(gift);
  document.head.appendChild(node);
  function applyDom(){
    var img=document.getElementById('mountains');
    if(img&&window.__EMBEDDED__)img.src=window.__EMBEDDED__.solstice;
    var to=document.getElementById('to-line');
    if(to)to.textContent='TO · '+(cfg.to||'你');
    var title=document.getElementById('card-title');
    if(title&&cfg.title)title.textContent=cfg.title;
    var sub=document.getElementById('card-subtitle');
    if(sub&&cfg.subtitle)sub.textContent=cfg.subtitle;
    document.title=(cfg.title||'今晚，星星为你亮起')+(cfg.to?' · 给'+cfg.to:'');
  }
  applyDom();
  document.addEventListener('DOMContentLoaded',applyDom);
})();
