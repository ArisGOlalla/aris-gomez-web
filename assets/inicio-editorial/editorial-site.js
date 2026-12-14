'use strict';
const edMenu=document.querySelector('#editorial-header .ed-more');
if(edMenu){
 document.addEventListener('click',e=>{if(edMenu.open&&!edMenu.contains(e.target)) edMenu.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&edMenu.open){edMenu.open=false;edMenu.querySelector('summary').focus()}});
}
