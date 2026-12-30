/* shared by all four door pages: back-to-top button with scroll ring (DE/EN label) */
(function(){
  if (window.__kvExtras) return; window.__kvExtras = 1;
  var de = false; try { de = (window.parent && window.parent.KV_LANG) === 'de'; } catch (e) {}
  var st = document.createElement('style');
  st.textContent = '#kvTop{position:fixed;right:24px;bottom:24px;z-index:9996;width:56px;height:56px;border-radius:50%;border:0;padding:0;background:#15181F;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.28);opacity:0;pointer-events:none;transform:translateY(10px);transition:opacity .3s,transform .3s}'
    + '#kvTop.show{opacity:1;pointer-events:auto;transform:none}#kvTop:focus-visible{outline:3px solid #D2AB57;outline-offset:3px}'
    + '#kvTop svg.ring{position:absolute;inset:0;transform:rotate(-90deg)}#kvTop svg.arr{position:absolute;left:50%;top:50%;margin:-10px 0 0 -10px}'
    + '@media (max-width:820px){#kvTop{right:16px;bottom:16px;width:48px;height:48px}#kvTop svg.ring{width:48px;height:48px}}';
  document.head.appendChild(st);
  var b = document.createElement('button'); b.id = 'kvTop'; b.type = 'button'; b.setAttribute('aria-label', de ? 'Nach oben' : 'Back to top');
  b.innerHTML = '<svg class="ring" width="56" height="56" viewBox="0 0 56 56"><circle cx="28" cy="28" r="25" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="3"/><circle id="kvRing" cx="28" cy="28" r="25" fill="none" stroke="#EAE4DA" stroke-width="3" stroke-linecap="round" stroke-dasharray="157.08" stroke-dashoffset="157.08"/></svg><svg class="arr" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(b);
  var ring = b.querySelector('#kvRing');
  b.addEventListener('click', function(){ window.scrollTo({ top: 0, behavior: 'smooth' }); });
  function upd(){
    var de_ = document.documentElement, max = de_.scrollHeight - window.innerHeight, y = window.scrollY || de_.scrollTop, p = max > 0 ? Math.min(1, y / max) : 0;
    ring.style.strokeDashoffset = String(157.08 * (1 - p)); b.classList.toggle('show', y > window.innerHeight * 0.4);
  }
  window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); setInterval(upd, 400); upd();
})();

/* back / next-door handling, shared by all door pages: delegated clicks (survive re-renders), postMessage fallback, 3 s auto-advance */
(function(){
  if (window.__kvNav) return; window.__kvNav = 1;
  var de = false; try { de = (window.parent && window.parent.KV_LANG) === 'de'; } catch (e) {}
  function post(m){ try { window.parent.postMessage(m, '*'); } catch (e) {} }
  function closeDoor(){ try { if (window.parent && window.parent.KV_closeDoor) { window.parent.KV_closeDoor(); return; } } catch (e) {} post({ kv: 'close' }); }
  function nextDoor(i){ try { if (window.parent && window.parent.KV_nextDoor) { window.parent.KV_nextDoor(i); return; } } catch (e) {} post({ kv: 'next', i: i }); }
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target : (e.target && e.target.parentElement);
    if (!t || !t.closest) return;
    var b = t.closest('a.back, a.rs-back'); if (b) { e.preventDefault(); e.stopPropagation(); closeDoor(); return; }
    var p = t.closest('.kvp'); if (p) { e.preventDefault(); e.stopPropagation(); paused = !paused; if (!paused && cd) cd.t0 = performance.now() - cd.done; draw(); return; }
    var n = t.closest('a.nxt'); if (n) { e.preventDefault(); e.stopPropagation(); go(n); }
  }, true);
  var st = document.createElement('style');
  st.textContent = '.kvp{display:none;position:relative;width:34px;height:34px;padding:0;border:0;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(23,25,31,.12),0 6px 12px -6px rgba(23,25,31,.4);cursor:pointer;flex:none}.kvp.on{display:block}.kvp svg{position:absolute;inset:0;transform:rotate(-90deg)}.kvp i{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:10px;height:12px;border-left:3px solid #17191F;border-right:3px solid #17191F;box-sizing:border-box}.kvp.paused i{width:0;height:0;border:0;border-left:10px solid #17191F;border-top:6px solid transparent;border-bottom:6px solid transparent;margin-left:2px}.kvp:focus-visible{outline:3px solid #B8893E;outline-offset:3px}';
  document.head.appendChild(st);
  var paused = false, cd = null, since = 0, going = false, btn = null, ringEl = null;
  function go(n){ if (going) return; going = true; nextDoor(+n.getAttribute('data-next')); setTimeout(function(){ going = false; }, 6000); }
  function ensure(){
    var w = document.querySelector('.nxw'); if (!w) { btn = null; return null; }
    var cur = w.querySelector('.kvp');
    if (!cur) {
      cur = document.createElement('button'); cur.type = 'button'; cur.className = 'kvp';
      cur.setAttribute('aria-label', de ? 'Countdown anhalten oder fortsetzen' : 'Pause or resume the countdown');
      cur.innerHTML = '<svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="14.5" fill="none" stroke="rgba(23,25,31,.12)" stroke-width="3"/><circle class="kvc" cx="17" cy="17" r="14.5" fill="none" stroke="#B8893E" stroke-width="3" stroke-linecap="round" stroke-dasharray="91.1" stroke-dashoffset="91.1"/></svg><i></i>';
      w.insertBefore(cur, w.firstChild);
    }
    btn = cur; ringEl = cur.querySelector('.kvc'); return w;
  }
  function draw(){
    if (!btn) return; btn.classList.toggle('on', !!cd); btn.classList.toggle('paused', paused && !!cd);
    var p = cd ? Math.min(1, cd.done / 3000) : 0; if (ringEl) ringEl.style.strokeDashoffset = String(91.1 * (1 - p));
  }
  function atEnd(){ var d = document.documentElement; return window.scrollY + window.innerHeight >= d.scrollHeight - 8 && d.scrollHeight > window.innerHeight + 40; }
  function tick(now){
    var w = ensure();
    if (w) {
      if (atEnd()) {
        if (!since) since = now;
        if (!cd && !paused && now - since >= 3000) cd = { t0: now, done: 0 };
        if (cd && !paused) { cd.done = now - cd.t0; if (cd.done >= 3000) { cd.done = 3000; draw(); var n = w.querySelector('a.nxt'); cd = null; since = 0; paused = false; if (n) go(n); draw(); requestAnimationFrame(tick); return; } }
        else if (cd && paused) { cd.t0 = now - cd.done; }
      } else { since = 0; cd = null; paused = false; }
      draw();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* mobile: thin progress line under each swipeable strip */
(function(){function go(){if(innerWidth>820)return;document.querySelectorAll('.stage .track').forEach(function(t){if(t.__kv)return;t.__kv=1;var b=document.createElement('div');b.className='kvbar';b.innerHTML='<i></i>';t.parentNode.insertBefore(b,t.nextSibling);var i=b.firstChild;function u(){var m=t.scrollWidth-t.clientWidth;var r=m>0?t.scrollLeft/m:0;var w=Math.min(1,t.clientWidth/t.scrollWidth);i.style.width=(w*100)+'%';i.style.marginLeft=(r*(100-w*100))+'%';}t.addEventListener('scroll',u,{passive:true});u();});}
if(document.readyState!=='loading')setTimeout(go,300);else addEventListener('DOMContentLoaded',function(){setTimeout(go,300)});addEventListener('load',function(){setTimeout(go,600)});})();

/* videos get their address after the template has rendered (avoids 404s for unrendered placeholders) */
(function(){function fix(){document.querySelectorAll('video[data-s]').forEach(function(v){var s=v.getAttribute('data-s');if(!s||s.indexOf('{{')>-1||v.__kv)return;v.__kv=1;var p=v.getAttribute('data-p');if(p&&p.indexOf('{{')<0)v.poster=p;v.src=s;var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});});}
new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-s']});fix();setInterval(fix,1500);})();

(function(){function fi(){document.querySelectorAll('img[data-i]').forEach(function(m){var s=m.getAttribute('data-i');if(s&&s.indexOf('{{')<0&&m.getAttribute('src')!==s)m.src=s;});}
new MutationObserver(fi).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-i']});fi();})();
/* EN/DE text layer for the door pages */
(function(){var s=document.createElement('script');s.src='./door-i18n.js';document.head.appendChild(s);})();
