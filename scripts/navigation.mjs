const primary = [
  ['index.html','Inicio'], ['biografia.html','Biografía','mobile-more'], ['libros.html','Libros'],
  ['musica.html','Música'], ['prensa.html','Prensa'], ['contacto.html','Contacto','mobile-more']
];
const extra = [
  ['biografia.html','Biografía','mobile-only'], ['juegos.html','Juegos y cuadernos'],
  ['cursos.html','Cursos'], ['Relatos.html','Relatos'], ['medios-audiovisuales.html','Televisión'],
  ['contacto.html','Contacto','mobile-only']
];
const sections = {
  'aris-de-la-oscuridad-a-la-libertad.html':'libros.html','el-silencio-del-hombre.html':'libros.html',
  'el-poligamo.html':'libros.html','la-vida-psicologica-es-un-sugus.html':'libros.html',
  'el-poligamo-netflix-opinion.html':'libros.html',
  'aris-g.html':'musica.html','love-frecuency.html':'musica.html','lanzamientos-independientes.html':'musica.html',
  'prensa-biografia.html':'prensa.html','prensa-archivo.html':'prensa.html','prensa-contacto.html':'prensa.html',
  'prensa-ultimas-publicaciones.html':'prensa.html'
};
export function primaryNavigation(page, file) {
  function item([href,label,visibility]) {
    const current = href === file ? ' aria-current="page"' : href === sections[file] ? ' aria-current="true"' : '';
    return '<li'+(visibility?' class="ag-nav-'+visibility+'"':'')+'><a href="/'+href+'"'+current+'>'+label+'</a></li>';
  }
  const inExtra=extra.some(([href,label,vis])=>href===file&&vis!=='mobile-only');
  const inMobileExtra=extra.some(([href])=>href===file);
  const flags=(inExtra?' ag-nav-current-extra':'')+(inMobileExtra?' ag-nav-current-mobile':'');
  const nav = '<nav class="ag-nav" aria-label="Navegación principal"><ul class="ag-nav-main">'+
    primary.map(item).join('')+'<li class="ag-nav-more'+flags+'"><details><summary>Más <span aria-hidden="true">⌄</span></summary>'+
    '<ul class="ag-nav-dropdown">'+extra.map(item).join('')+'</ul></details></li></ul></nav>';
  // Keep the existing header, its brand styles and any article-specific navigation.
  const bodyStart=page.search(/<body\b/i);
  const mainStart=page.search(/<main\b/i);
  const end=mainStart>=0?mainStart:page.length;
  const before=page.slice(bodyStart,end);
  if(bodyStart<0||!/<nav\b[^>]*>[\s\S]*?<\/nav>/i.test(before)) return page;
  const updated=before.replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/i,()=>nav);
  return (page.slice(0,bodyStart)+updated+page.slice(end))
    .replace(/<\/head>/i,'<link rel="stylesheet" href="/assets/navegacion-principal.css"></head>')
    .replace(/<\/body>/i,'<script src="/assets/navegacion-principal.js" defer></script></body>');
}