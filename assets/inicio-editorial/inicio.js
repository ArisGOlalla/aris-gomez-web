'use strict';
const filterGroup=document.querySelector('.book-filter');
if(filterGroup){
  const buttons=[...filterGroup.querySelectorAll('button[data-filter]')];
  const cards=[...document.querySelectorAll('.book-card[data-category]')];
  const status=document.getElementById('filter-status');
  filterGroup.classList.add('is-enabled');
  buttons.forEach(button=>button.addEventListener('click',()=>{
    const category=button.dataset.filter;
    buttons.forEach(b=>{const selected=b===button;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));});
    let count=0;
    cards.forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category;if(!card.hidden)count++;});
    status.textContent=`${count} ${count===1?'libro':'libros'}`;
  }));
}
const menu=document.querySelector('.nav-more');
if(menu){document.addEventListener('click',event=>{if(menu.open&&!menu.contains(event.target))menu.open=false;});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});}
if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-entered');observer.unobserve(entry.target);}});},{threshold:.17});
  document.querySelectorAll('.reveal').forEach(element=>observer.observe(element));
}
