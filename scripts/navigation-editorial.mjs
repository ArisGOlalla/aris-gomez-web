const routes = {
  "inicio": [
    "index.html",
    "Inicio"
  ],
  "bio": [
    "biografia.html",
    "Biografía"
  ],
  "libros": [
    "libros.html",
    "Libros"
  ],
  "musica": [
    "musica.html",
    "Música"
  ],
  "prensa": [
    "prensa.html",
    "Prensa"
  ],
  "contacto": [
    "contacto.html",
    "Contacto"
  ],
  "relatos": [
    "Relatos.html",
    "Relatos"
  ],
  "juegos": [
    "juegos.html",
    "Juegos y cuadernos"
  ],
  "cursos": [
    "cursos.html",
    "Cursos"
  ],
  "tv": [
    "medios-audiovisuales.html",
    "Televisión"
  ]
};
const parentSections = {
  "aris-de-la-oscuridad-a-la-libertad.html": "libros.html",
  "el-silencio-del-hombre.html": "libros.html",
  "el-poligamo.html": "libros.html",
  "la-vida-psicologica-es-un-sugus.html": "libros.html",
  "el-poligamo-netflix-opinion.html": "libros.html",
  "psicologia-sin-filtro.html": "libros.html",
  "aris-g.html": "musica.html",
  "love-frecuency.html": "musica.html",
  "lanzamientos-independientes.html": "musica.html",
  "prensa-biografia.html": "prensa.html",
  "prensa-archivo.html": "prensa.html",
  "prensa-contacto.html": "prensa.html",
  "prensa-ultimas-publicaciones.html": "prensa.html"
};
export function editorialNavigation(page, file) {
  function links(keys, category) {
    return '<ul class="ag-menu-links'+(category?' '+category:'')+'">'+keys.map(key=>{
      const [path,label]=routes[key];
      const selected=path===file?' aria-current="page"':'';
      const parent=path===parentSections[file]?' class="ag-menu-parent"':'';
      return '<li><a href="'+(key==='inicio'?'/':'/'+path)+'"'+selected+parent+'>'+label+'</a></li>';
    }).join('')+'</ul>';
  }
  const groups = [
    ['Aris Gómez',['inicio','bio','contacto']], ['Obra',['libros','relatos','musica']],
    ['Recursos',['juegos','cursos']], ['En los medios',['prensa','tv']]
  ];
  const desktop = '<div class="ag-menu-desktop">'+links(['inicio','bio','libros','musica','prensa','contacto'],'ag-menu-primary')+
    links(['relatos','juegos','cursos','tv'],'ag-menu-secondary')+'</div>';
  const mobile = '<div class="ag-menu-mobile">'+links(['libros','musica','prensa'],'ag-menu-shortcuts')+
    '<details class="ag-menu-details"><summary><span class="ag-menu-icon" aria-hidden="true"></span>Menú</summary><div class="ag-menu-panel">'+
    groups.map(([title,keys])=>'<div class="ag-menu-group"><p>'+title+'</p>'+links(keys)+'</div>').join('')+
    '</div></details></div>';
  const replacement = '<nav class="ag-menu" aria-label="Navegación principal">'+desktop+mobile+'</nav>';
  const start=page.search(/<body\b/i);
  const end=page.search(/<main\b/i);
  if(start<0||end<=start) throw new Error('Navigation wrapper not found: '+file);
  const top=page.slice(start,end);
  if(!/<nav\b[^>]*>[\s\S]*?<\/nav>/i.test(top)) throw new Error('Main navigation not found: '+file);
  return (page.slice(0,start)+top.replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/i,()=>replacement)+page.slice(end))
    .replace(/<\/head>/i,'<link rel="stylesheet" href="/assets/menu-editorial.css"></head>')
    .replace(/<\/body>/i,'<script src="/assets/menu-editorial.js" defer></script></body>');
}