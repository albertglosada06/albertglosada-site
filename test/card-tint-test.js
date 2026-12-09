/* TEST: tint strength of the home card icons. Inert unless the URL has ?tint=<5-40> (percent). Temporary: remove after the pick. */
(function(){try{
var m=/[?&]tint=(\d{1,2})(?!\d)/.exec(location.search);if(!m)return;var a=(+m[1]/100).toString().replace(/^0/,"");
function put(){var cs=getComputedStyle(document.documentElement);var l=cs.getPropertyValue("--ag-i-card-layers"),c=cs.getPropertyValue("--ag-i-card-chart");if(!l||!c)return false;
var f=function(u){return u.replace(/fill-opacity=%22\.25%22/g,"fill-opacity=%22"+a+"%22")};
var st=document.getElementById("ag-tint-test")||document.createElement("style");st.id="ag-tint-test";st.textContent=":root:root:root{--ag-i-card-layers:"+f(l)+";--ag-i-card-chart:"+f(c)+"}";if(!st.parentNode)document.body.appendChild(st);return true}
var n=0,t=setInterval(function(){n++;var r=document.querySelector("article.notion-root");var h=r&&Object.keys(r).some(function(k){return k.indexOf("__reactFiber")===0});if((h||n>40)&&!document.getElementById("ag-tint-test"))put();if(n>120)clearInterval(t)},100);
}catch(e){}})();
