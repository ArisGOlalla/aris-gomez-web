// One editorial identity for all public pages; retain page-specific content and logic.
const groups = {
  'index.html':'Inicio','biografia.html':'Biografía','libros.html':'Libros',
  'aris-de-la-oscuridad-a-la-libertad.html':'Libros','el-silencio-del-hombre.html':'Libros',
  'el-poligamo.html':'Libros','la-vida-psicologica-es-un-sugus.html':'Libros',
  'musica.html':'Música','aris-g.html':'Música','love-frecuency.html':'Música',
  'psicologia-sin-filtro.html':'Música','lanzamientos-independientes.html':'Música',
  'prensa.html':'Prensa','prensa-biografia.html':'Prensa','prensa-archivo.html':'Prensa',
  'prensa-contacto.html':'Prensa','prensa-ultimas-publicaciones.html':'Prensa',
  'juegos.html':'Juegos','cursos.html':'Cursos','Relatos.html':'Relatos',
  'medios-audiovisuales.html':'Televisión','contacto.html':'Contacto'
};
const mainLinks=[['index.html','Inicio'],['biografia.html','Biografía'],['libros.html','Libros'],['musica.html','Música'],['prensa.html','Prensa']];
const moreLinks=[['juegos.html','Juegos'],['cursos.html','Cursos'],['Relatos.html','Relatos'],['medios-audiovisuales.html','Televisión']];
function header(file, mainId) {
  function link([href,label], cls='') {
    const current=groups[file]===label ? (file===href?'page':'true') : '';
    return `<a href="${href}"${cls?' class="'+cls+'"':''}${current?' aria-current="'+current+'"':''}>${label}</a>`;
  }
  return `<a class="ed-skip" href="#${mainId}">Saltar al contenido</a>
<div id="ed-top" aria-hidden="true"></div>
<a class="ruta-top" href="el-silencio-del-hombre.html">Descubre <strong>El silencio del hombre</strong> <span aria-hidden="true">→</span></a>
<header id="editorial-header">
  <nav class="ed-nav" aria-label="Menú principal">
    <a class="ed-wordmark" href="index.html" aria-label="Aris Gómez, inicio">Aris<span>Gómez</span><i>.</i></a>
    <div class="ed-desktop">${mainLinks.map(x=>link(x)).join('')}</div>
    <div class="ed-nav-end">
      <details class="ed-more"><summary>Explorar <span class="ed-chevron" aria-hidden="true"></span></summary>
        <div class="ed-drop">${mainLinks.map(x=>link(x,'ed-mobile')).join('')}${moreLinks.map(x=>link(x)).join('')}${link(['contacto.html','Contacto'],'ed-mobile')}</div>
      </details><a class="ed-contact" href="contacto.html"${file==='contacto.html'?' aria-current="page"':''}>Contacto</a>
    </div>
  </nav>
</header>
`;
}
const footer=`<footer id="editorial-footer">
  <div class="ed-container">
    <div class="ed-footer-grid">
      <div class="ed-brand"><a class="ed-wordmark" href="index.html">Aris<span>Gómez</span><i>.</i></a><p>Escritora y autora musical.</p><p class="ed-isni">ISNI: <a href="https://isni.org/isni/0000000532441983">0000 0005 3244 1983</a></p></div>
      <div><p>Descubre</p><a href="libros.html">Libros</a><a href="musica.html">Música</a><a href="biografia.html">Biografía</a><a href="juegos.html">Juegos</a><a href="cursos.html">Cursos</a></div>
      <div><p>Más historias</p><a href="Relatos.html">Relatos</a><a href="medios-audiovisuales.html">Televisión</a><a href="blog.html">Artículos y reflexiones</a><a href="prensa-archivo.html">Archivo de prensa</a><a href="aris-g.html">Discografía de ARIS G</a></div>
      <div><p>Conecta</p><a href="https://www.instagram.com/arisgolalla/">Instagram</a><a href="https://www.instagram.com/arisgomezautora/">Instagram autora</a><a href="prensa.html">Prensa</a><a href="contacto.html">Contacto</a></div>
    </div>
    <div class="ed-footer-bottom"><p>© 2026 Aris Gómez · Sitio oficial</p><a href="#ed-top">Volver arriba ↑</a></div>
  </div>
</footer>`;
export function editorialShell(page,file) {
  // Replace only the header above the main content, never article headers.
  const beforeMain=page.match(/(<body\b[^>]*>)([\s\S]*?)(<main\b[^>]*>)/i);
  if (!beforeMain || !/<header\b/i.test(beforeMain[2])) throw Error('Editorial shell: no main header on '+file);
  let main=beforeMain[3];
  const mainId=main.match(/\bid=["']([^"']+)["']/i)?.[1] || 'contenido';
  if (!/\bid=/i.test(main)) main=main.replace('>',' id="contenido">');
  const body=beforeMain[1].replace('>',` data-editorial-page="${file.replace(/\.html$/i,'').toLowerCase()}">`);
  page=page.replace(beforeMain[0],()=>body+'\n'+header(file,mainId)+main);
  if (!/<footer\b[\s\S]*?<\/footer>/i.test(page)) throw Error('Editorial shell: missing footer on '+file);
  page=page.replace(/<footer\b[\s\S]*?<\/footer>/i,()=>footer);
  // Keep the author's preferred portrait for author-image metadata; leave book/album artwork intact.
  page=page.replaceAll('https://www.arisgomez.com/autora.png','https://www.arisgomez.com/assets/inicio-editorial/retrato-aris.webp');
  // Keep the preferred portrait local and consistent on the press landing and contact pages.
  if (['prensa.html','prensa-biografia.html','prensa-contacto.html'].includes(file)) {
    page=page.replace(/<img\b[^>]*ed651ae4-0be6-40e6-905f-25cec6f9e0cc\.png[^>]*>/i,
      '<img src="assets/inicio-editorial/retrato-aris.webp" width="1179" height="1747" alt="Retrato profesional de Aris Gómez Olalla con americana blanca" loading="eager" decoding="async">');
  }
  if (file==='la-vida-psicologica-es-un-sugus.html') {
    page=page.replace(/(<main\b[^>]*>)([\s\S]*?)(<section class="book-context")/i,
      (all,open,content,next)=>open+'<section class="ed-sugus-hero"><div>'+content+'</div><img src="assets/inicio-editorial/sugus-libro.webp" alt="Portada de La vida psicológica es un SUGUS" width="720" height="1080" fetchpriority="high"></section>'+next);
  }
  page=page.replace(/<\/head>/i,'<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/inicio-editorial/editorial-site.css"><link rel="stylesheet" href="assets/inicio-editorial/rutas.css"></head>');
  return page.replace(/<\/body>/i,'<script src="assets/inicio-editorial/editorial-site.js" defer></script></body>');
}
