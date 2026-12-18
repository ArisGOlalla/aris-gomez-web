document.querySelectorAll('nav.ag-nav details').forEach(menu => {
  const close=()=>{menu.open=false;};
  document.addEventListener('pointerdown', e=>{if(menu.open&&!menu.contains(e.target))close();});
  menu.addEventListener('keydown', e=>{
    if(e.key==='Escape'&&menu.open){e.preventDefault();close();menu.querySelector('summary').focus();}
  });
});