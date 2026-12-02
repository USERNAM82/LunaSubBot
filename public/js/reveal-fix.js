(function(){
"use strict";
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.05,rootMargin:"0px 0px -4% 0px"});
function scan(){document.querySelectorAll(".rv:not(.in)").forEach(function(e){if(!e._rv){e._rv=1;io.observe(e)}})}
scan();setTimeout(scan,600);setTimeout(scan,2000);
})();
