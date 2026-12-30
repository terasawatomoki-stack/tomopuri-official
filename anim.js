(()=>{
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window))return;
  document.documentElement.classList.add('tp-anim');
  var els=[].slice.call(document.querySelectorAll('.panel,.item,.card'));
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      var t=e.target,sibs=t.parentNode?[].indexOf.call(t.parentNode.children,t):0;
      t.style.animationDelay=Math.min(sibs,6)*70+'ms';t.classList.add('tp-in');io.unobserve(t);
    });
  },{threshold:.08});
  els.forEach(function(e){io.observe(e);});
})();
