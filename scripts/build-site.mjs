import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const output = 'dist';

// Hide the Blog tab only in navigation; preserve blog.html and its articles.
function withoutBlogNavigation(html) {
  return html.replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, (nav) =>
    nav
      .replace(/href\s*=\s*(["'])https:\/\/oscuridadylibertad\.hotmart\.host\/especialista-trata\1/gi, 'href="/cursos.html"')
      .replace(/<li\b[^>]*>\s*<a\b[^>]*href\s*=\s*["'](?:\.\/|\/)?blog\.html(?:[?#][^"']*)?["'][^>]*>[\s\S]*?<\/a>\s*<\/li>/gi, '')
      .replace(/<a\b[^>]*href\s*=\s*["'](?:\.\/|\/)?blog\.html(?:[?#][^"']*)?["'][^>]*>[\s\S]*?<\/a>/gi, '')
  );
}


function enhanceHomePage(html) {
  // Retain original embedded artwork for externalizePageImages.
  const images = html.match(/<img [^>]+>/g);
  if (!images || images.length !== 4) throw new Error('Review homepage artwork before publishing');
  const [portrait, memoir, sugus, novel] = images;
  html = html.replace("<script type=\"application/ld+json\">{\"@context\": \"https://schema.org\", \"@type\": \"Person\", \"name\": \"Aris Gómez\", \"jobTitle\": \"Escritora y conferenciante\", \"description\": \"Autora de Aris: de la oscuridad a la libertad y La vida psicológica es un SUGUS.\", \"url\": \"https://arisgomez.com/\", \"image\": \"https://arisgomez.com/autora.png\"}</script>", "<script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"Person\",\"@id\":\"https://www.arisgomez.com/#aris-gomez\",\"name\":\"Aris Gómez Olalla\",\"alternateName\":[\"Aris Gómez\",\"ARIS G\"],\"jobTitle\":[\"Escritora\",\"Letrista\",\"Compositora\"],\"description\":\"Escritora, autora de ARIS: De la oscuridad a la libertad, La vida psicológica es un SUGUS, El polígamo y El silencio del hombre, y creadora musical como ARIS G.\",\"url\":\"https://www.arisgomez.com/\",\"image\":\"https://www.arisgomez.com/autora.png\",\"sameAs\":[\"https://www.instagram.com/arisgolalla/\",\"https://www.instagram.com/arisgomezautora/\",\"https://www.instagram.com/arisgmusic/\",\"https://isni.org/isni/0000000532441983\",\"https://www.wikidata.org/wiki/Q139817546\"],\"mainEntityOfPage\":{\"@id\":\"https://www.arisgomez.com/\"},\"subjectOf\":[{\"@id\":\"https://www.arisgomez.com/musica.html#pagina\"},{\"@id\":\"https://www.arisgomez.com/aris-g.html#perfil\"}],\"identifier\":{\"@type\":\"PropertyValue\",\"propertyID\":\"ISNI\",\"value\":\"0000000532441983\",\"url\":\"https://isni.org/isni/0000000532441983\"}}</script>");
  const head = html.split('<style')[0]
    .replace('family=Cormorant+Garamond:wght@300;400;500;600;700&display', 'family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Manrope:wght@400;500;600&display')
    .replaceAll('Descubre la web oficial de Aris Gómez Olalla, escritora y artista ARIS G. Conoce sus libros, su biografía, su música y sus proyectos.', 'Sitio oficial de Aris Gómez Olalla. Descubre sus libros, el prólogo de Mabel Lozano, la música de ARIS G y sus entrevistas en televisión.');
  const menu = html.split('<body>')[1].split('<main')[0].replace('<header>', '<header class="site-header">');
  return head + `<style>

:root{--gold:#e7c58c;--paper:#fff6e8;--muted:#d4c7d2;--line:#e7c58c40;--serif:'Cormorant Garamond',Georgia,serif;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;color:var(--paper);background:radial-gradient(ellipse 75% 850px at 85% 0,#2c172f,transparent),#0e0912;font:400 15px/1.7 Manrope,Arial,sans-serif}
a{color:inherit;text-underline-offset:4px}a:hover{color:var(--gold)}button{cursor:pointer;background:none;color:inherit;font:inherit;border:0}
:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
[hidden]{display:none!important}
img{display:block;max-width:100%}figure,h1,h2,h3,p{margin:0}
h1,h2,h3{font:500 clamp(36px,4vw,56px)/1.04 var(--serif);letter-spacing:-.025em;text-wrap:balance}
em{color:var(--gold)}
.skip{position:absolute;top:-150px;background:#100b13;padding:10px;z-index:5}.skip:focus{top:0}
.site-header{background:#0b070f;border-bottom:1px solid var(--line)}
.site-header ul{display:flex;flex-wrap:wrap;list-style:none;padding:14px 12px;gap:2px clamp(14px,2.4vw,36px);margin:0;justify-content:center}
.site-header a{display:block;padding:7px 0;font-size:13px;text-decoration:none}
[aria-current]{color:var(--gold);box-shadow:0 1px var(--gold)}
main,footer{width:min(1160px,91%);margin:auto}
[id]{scroll-margin-top:24px}
.eyebrow,.ag-coverage-kicker,.mast-bar h2,.amazon-feature-kicker{font:600 11px/1.6 Manrope,sans-serif;letter-spacing:.15em;text-transform:uppercase;color:var(--gold)}
.heading,.links,.press-actions,.section-heading,.mast-bar,.mast-controls,.filters,footer{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.heading,.section-heading,.mast-bar,footer{justify-content:space-between}
.heading{padding:34px 0 28px}.heading h1{font-size:clamp(46px,5vw,68px);font-weight:400}.heading .eyebrow{letter-spacing:.24em}
.links,.press-actions{font-size:13px;font-weight:600;gap:16px 24px}
.links a,.press-actions a,.button,footer a{text-decoration:none}
.button{display:inline-flex;align-items:center;justify-content:center;padding:11px 20px;min-height:44px;border-radius:30px;font:600 13px/1.5 Manrope,sans-serif;border:1px solid var(--line);color:var(--gold)}
.primary,.button:hover{background:var(--gold);color:#1b1120}.primary:hover{background:#fff0d6;color:#120c17}



main{width:min(1160px,91%)}
.front{display:grid;grid-template-columns:52% 48%;position:relative;align-items:center;margin-top:24px;padding:clamp(34px,4vw,60px) 0}
.portrait{position:absolute;inset:0 0 0 46%;margin:0;mask-image:linear-gradient(to right,transparent,#000 30%);overflow:hidden;border-radius:0 12px 12px 0}
.portrait img{width:100%;height:100%;object-fit:cover;object-position:50% 27%}
.identity,.story{position:relative;grid-column:1}
h1{font-size:clamp(66px,7vw,100px);line-height:1;margin:14px 0 20px;letter-spacing:-.045em}
.identity .eyebrow{letter-spacing:.23em}
.story>p{max-width:45ch;color:var(--muted);font-size:clamp(16px,1.3vw,19px);text-wrap:pretty}
.story .links{margin:24px 0 36px}
.quote{display:block;color:inherit;text-decoration:none;padding-left:20px;border-left:2px solid var(--gold);max-width:460px}
blockquote{margin:0 0 10px;font:italic 500 clamp(23px,2vw,29px)/1.16 var(--serif)}
.quote strong{font:500 24px/1.2 var(--serif);color:var(--gold)}
.quote small{display:block;font-size:12px;margin-top:4px;color:var(--muted)}
.section-heading{margin:54px 0 24px;align-items:baseline}
.shelf{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(16px,2vw,30px)}
.shelf article{min-width:0}
.shelf a,.music a,.media a{text-decoration:none}
.cover{background:radial-gradient(ellipse at 50% 30%,#443047,#1d1322);border:1px solid var(--line);border-radius:8px;display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr);place-items:center;aspect-ratio:4/5;padding:11%}
.cover img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(4px 9px 9px #08040988);min-height:0}
.shelf a:hover .cover{border-color:var(--gold)}
.shelf .eyebrow{display:block;margin:16px 0 5px}
.shelf h3,.media h3{font-size:clamp(25px,2.25vw,33px);line-height:1.1}
.shelf p,.music p,.media p,.games p{color:var(--muted);font-size:14px;margin-top:9px}
.shelf article>a.buy{display:inline-block;text-decoration:underline;color:var(--gold);font-size:13px;margin-top:10px}
.music{margin:56px 0 32px;display:grid;grid-template-columns:1fr 24% 24%;align-items:center;gap:3%;background:linear-gradient(125deg,#2c1a30,#17101c);border:1px solid var(--line);border-radius:10px;padding:clamp(22px,3vw,44px)}
.music h2{margin:10px 0;font-size:clamp(54px,5vw,76px)}
.music p{max-width:40ch;margin-bottom:20px}
.album img{width:100%;height:auto;aspect-ratio:1;object-fit:contain;border-radius:5px;margin-bottom:10px}
.album{font-size:14px}
.games,footer{border-block:1px solid var(--line);padding:24px 0;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.games h3{font-size:34px}
.media{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:48px}
.media a{display:flex;align-items:center;gap:22px;border:1px solid var(--line);border-radius:8px;overflow:hidden;padding-right:14px;background:#1a1120}
.media img{flex:none;width:34%;object-fit:cover;align-self:stretch;min-height:184px;max-height:215px;object-position:50% 30%}
.media h3{margin:8px 0}
.media a:hover{border-color:var(--gold)}
footer{color:var(--muted);font-size:13px;border-bottom:0}
@media(max-width:900px){.shelf{grid-template-columns:1fr 1fr}.media{grid-template-columns:1fr}.story{padding-right:14px}.portrait{left:49%}.identity .eyebrow{letter-spacing:.1em}}
@media(max-width:700px){
.site-header a{font-size:12px}.site-header ul{padding:9px}
.front{grid-template-columns:50% 50%;padding:0;margin-top:16px}
.portrait{position:static;grid-column:2;grid-row:1;aspect-ratio:4/5;border-radius:0 8px 8px 0}
.identity{grid-row:1;z-index:1}
.identity .eyebrow{font-size:10px;max-width:17ch}
h1{font-size:clamp(48px,13vw,78px);margin:10px 0}h1 em{display:block}
.story{grid-column:1/-1;padding:0;margin-top:18px}.story .links{margin:18px 0 24px;gap:16px}
.quote{padding-left:14px}.section-heading{margin:36px 0 18px;gap:12px}
.music{grid-template-columns:1fr 1fr;gap:20px 14px;margin:34px 0 22px}.music>div{grid-column:1/-1}
.album{font-size:12px}.media a{gap:14px}.media p{font-size:13px}.media a>div{padding-block:14px}
.shelf .eyebrow{font-size:10px;letter-spacing:.08em}.shelf{row-gap:26px}
}
</style></head><body>${menu}
<main id="contenido">
<section class="front" aria-labelledby="nombre">
<div class="identity"><p class="eyebrow">Escritora · Letrista · Compositora</p><h1 id="nombre">Aris <em>Gómez</em></h1></div>
<figure class="portrait">${portrait}</figure>
<div class="story"><p>Soy Aris Gómez Olalla. En mi primer libro conté mi historia en tercera persona. En <i>El silencio del hombre</i> hablo en primera persona sobre la trata y la libertad de volver a decidir.</p>
<div class="links"><a class="button primary" href="libros.html">Descubrir mis libros →</a><a href="biografia.html" id="sobre-aris">Mi historia ↗</a></div>
<a class="quote" href="aris-de-la-oscuridad-a-la-libertad.html#mabel-lozano-prologo"><blockquote>«Ha sabido transformar todo su dolor en luz para iluminar un nuevo camino».</blockquote><strong id="home-prologue-name">Mabel Lozano</strong><small>Prólogo de <i>Aris: De la oscuridad a la libertad</i> ↗</small></a>
</div></section>
<section aria-labelledby="mis-libros">
<div class="section-heading"><h2 id="mis-libros">Mis <em>libros</em></h2><a class="button" href="libros.html">Ver todos →</a></div>
<div class="shelf">
<article><a href="aris-de-la-oscuridad-a-la-libertad.html"><div class="cover">${memoir}</div><span class="eyebrow">Memorias</span><h3 id="libro-aris-titulo">Aris: De la oscuridad a la libertad</h3></a><p>Con prólogo de Mabel Lozano.</p></article>
<article id="el-silencio-inicio"><a href="el-silencio-del-hombre.html"><div class="cover"><img src="assets/el-silencio-del-hombre-portada.jpg" width="640" height="960" loading="lazy" alt="Portada de El silencio del hombre"></div><span class="eyebrow" id="silencio-inicio-coleccion">Ensayo testimonial</span><h3 id="silencio-inicio-titulo">El silencio del hombre</h3></a><p>La mente oculta del proxeneta.</p><a class="buy" href="https://www.amazon.es/dp/B0HVPGCY5S" aria-label="Comprar El silencio del hombre en Amazon">Comprar en Amazon ↗</a></article>
<article><a href="el-poligamo.html"><div class="cover">${novel}</div><span class="eyebrow" id="narrativa-inicio-titulo">Novela</span><h3 id="poligamo-inicio-titulo">El polígamo</h3></a><p>Cuatro mujeres. Cuatro vidas. Una sola mentira.</p></article>
<article><a href="la-vida-psicologica-es-un-sugus.html"><div class="cover">${sugus}</div><span class="eyebrow">Humor</span><h3 id="coleccion-titulo">La vida psicológica es un SUGUS</h3></a><p>Las emociones cotidianas, contadas con humor.</p></article>
</div></section>

<section class="music" aria-labelledby="novedades-titulo">
<div><span class="eyebrow">Música</span><h2 id="novedades-titulo">ARIS <em>G</em></h2><p>Con el nombre de ARIS G firmo las letras y la composición de mis canciones. Las voces se generan con inteligencia artificial.</p><a class="button primary" href="aris-g.html">Escuchar ARIS G →</a></div>
<a class="album" href="navidad-sin-filtro.html"><img src="https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/a4/5b/c1/a45bc1af-40fe-4711-471a-e8fe083e2039/artwork.jpg/600x600bb.jpg" alt="" width="600" height="600" loading="lazy">Navidad sin filtro ↗</a>
<a class="album" href="love-frecuency.html"><img src="assets/love-frecuency-cover.jpg" alt="" width="500" height="500" loading="lazy">Love Frecuency ↗</a>
</section>
<section aria-labelledby="ag-home-signature-heading">
<div class="section-heading"><h2 id="ag-home-signature-heading">En los <em>medios</em></h2><a href="prensa-contacto.html" class="button">Solicitar entrevista ↗</a></div>
<div class="media">
<a href="medios-audiovisuales.html"><img src="https://d2ol7oe51mr4n9.cloudfront.net/user_3HpgCbp8PHQ2zTf1E8xLh22Xn4l/f1c99af0-d577-4ab3-ba13-9a97632c7536.jpg" alt="Aris y Jesús besándose, con un ramo de flores, en una fotografía de pareja" loading="lazy" decoding="async"><div><span class="eyebrow">Televisión</span><h3>Y ahora Sonsoles</h3><p>La pedida de mano en Antena 3 y otras apariciones en televisión.</p></div></a>
<a href="prensa.html"><img src="https://d2ol7oe51mr4n9.cloudfront.net/user_3HpgCbp8PHQ2zTf1E8xLh22Xn4l/ed651ae4-0be6-40e6-905f-25cec6f9e0cc.png" alt="Aris Gómez Olalla con traje blanco y moño alto" loading="lazy"><div><span class="eyebrow">Prensa</span><h3>Sala de prensa</h3><p>Entrevistas, reportajes y biografía para medios.</p></div></a>
</div></section>
<section class="games"><div><span class="eyebrow">Cuadernos de juegos</span><h3>A mi ritmo</h3><p>48 juegos de observación. Disponible en español e inglés.</p></div><a class="button" href="juegos.html">Ver los cuadernos →</a></section>
</main><footer><p>© 2026 Aris Gómez</p><a href="prensa-ultimas-publicaciones.html">Últimas publicaciones</a><a href="contacto.html">Contacto</a></footer></body></html>`;
}

// Keep the original artwork byte-for-byte, but serve separately so lazy images no longer inflate the HTML.
async function externalizePageImages(html) {
  const pattern = /src="data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)"/g;
  const images = [...html.matchAll(pattern)];
  if (!images.length) return html;
  const folder = path.join(output, 'assets', 'home-images');
  await mkdir(folder, { recursive: true });
  for (const match of images) {
    const data = Buffer.from(match[2], 'base64');
    const hash = createHash('sha256').update(data).digest('hex').slice(0, 16);
    const name = hash + (match[1] === 'jpeg' ? '.jpg' : '.' + match[1]);
    await writeFile(path.join(folder, name), data);
    html = html.replace(match[0], 'src="/assets/home-images/' + name + '"');
  }
  return html;
}


function enhanceBiography(html) {
  // Reuse the existing original portrait embedded in the biography.
  const portrait = html.match(/<figure class="portrait">[\s\S]*?<\/figure>/i)?.[0] || '<figure class="portrait"><img src="/autora.png" alt="Retrato de Aris Gómez Olalla" loading="eager"></figure>';
  const page = String.raw`
<main id="contenido" class="ag-bio">
  <section class="ag-bio-hero" aria-labelledby="ag-bio-title">
    <div class="ag-bio-hero-copy">
      <p class="ag-bio-eyebrow">BIOGRAFÍA OFICIAL</p>
      <h1 id="ag-bio-title">Aris Gómez<br><em>Olalla</em></h1>
      <p class="ag-bio-intro">Escritora, letrista y compositora. Una vida, muchas formas de contarla.</p>
      <p class="ag-bio-about">Nacida en Madrid, Aris Gómez Olalla es autora de obras testimoniales, narrativa y reflexión emocional. Su trayectoria une literatura, concienciación social y composición musical a través de su proyecto <strong><a href="/aris-g.html">ARIS G</a></strong>.</p>
      <div class="ag-bio-actions">
        <a href="/libros.html" class="ag-bio-btn ag-bio-btn-solid">Explorar mis libros <span aria-hidden="true">↗</span></a>
        <a href="/aris-g.html" class="ag-bio-btn">Descubrir ARIS G <span aria-hidden="true">↗</span></a>
        <a href="/prensa.html" class="ag-bio-btn">Prensa y entrevistas <span aria-hidden="true">↗</span></a>
      </div>
      <div class="ag-bio-identities"><span>LITERATURA</span><span>COMPOSICIÓN</span><span>PROYECTOS ARTÍSTICOS</span></div>
    </div>
    <div class="ag-bio-photo">
      ${portrait}
      <div class="ag-bio-photo-caption"><span>ARIS GÓMEZ</span><span>Autora y artista</span></div>
    </div>
  </section>
  <section class="ag-bio-statement" aria-labelledby="ag-bio-vision">
    <p class="ag-bio-eyebrow">FECHAS DESTACADAS</p>
    <h2 id="ag-bio-vision">Mi trayectoria <em>en 2026</em></h2>
    <ol class="ag-milestones">
      <li><time datetime="2026-05-07">7 mayo 2026</time><a href="/aris-de-la-oscuridad-a-la-libertad.html">Mi primer libro</a><p>Círculo Rojo publica <cite>Aris: de la oscuridad a la libertad</cite>.</p></li>
      <li><time datetime="2026-08-16">16 agosto 2026</time><a href="/medios-audiovisuales.html">En Antena 3</a><p>Una aparición en <cite>Y ahora Sonsoles</cite> junto a Jesús.</p></li>
      <li><time datetime="2026-12">Diciembre 2026</time><a href="/aris-g.html">Dos álbumes de ARIS G</a><p><a href="/love-frecuency.html">LOVE FRECUENCY</a> el día 4 y <a href="/navidad-sin-filtro.html">Navidad sin filtro</a> el 15.</p></li>
      <li><time datetime="2026-12-17">17 diciembre 2026</time><a href="/prensa-ultimas-publicaciones.html">En la prensa</a><p><cite>Faro de Vigo</cite> publica mi testimonio. Consulta la cobertura y las fuentes originales.</p></li>
    </ol>
  </section>
  <section class="ag-bio-path" aria-labelledby="ag-bio-path-title">
    <div class="ag-bio-section-head">
      <div><p class="ag-bio-eyebrow">TRAYECTORIA CREATIVA</p><h2 id="ag-bio-path-title">Tres formas de dejar huella</h2></div>
      <p>Libros, canciones y presencia en medios se conectan a través de una misma identidad artística.</p>
    </div>
    <div class="ag-bio-path-grid">
      <article class="ag-bio-path-item">
        <span class="ag-bio-number">01 / LITERATURA</span>
        <h3>La palabra escrita</h3>
        <p>Aris Gómez Olalla, que publica también como Aris Gómez, es autora de <cite><a href="/aris-de-la-oscuridad-a-la-libertad.html">ARIS: De la oscuridad a la libertad</a></cite>, autobiografía narrada en tercera persona publicada por Círculo Rojo; <cite><a href="/la-vida-psicologica-es-un-sugus.html">La vida psicológica es un SUGUS</a></cite>, sobre las emociones; y <cite><a href="/el-poligamo.html">El polígamo</a></cite>, novela de secretos y suspense. En <cite><a href="/el-silencio-del-hombre.html">El silencio del hombre: La mente oculta del proxeneta</a></cite>, ensayo testimonial, reflexiona en primera persona sobre el control, la trata y la recuperación de la propia libertad.</p>
        <a href="/libros.html">Ver publicaciones <span aria-hidden="true">↗</span></a>
      </article>
      <article class="ag-bio-path-item">
        <span class="ag-bio-number">02 / MÚSICA</span>
        <h3>La palabra que suena</h3>
        <p>Aris Gómez Olalla es letrista y compositora, no cantante. <strong>ARIS G</strong> es su proyecto musical: escribe las letras y compone las canciones, y emplea inteligencia artificial para producirlas y generar las voces. Su discografía incluye <cite><a href="/love-frecuency.html">LOVE FRECUENCY</a></cite>, un álbum dedicado a MK MAIK, y <cite><a href="/navidad-sin-filtro.html">NAVIDAD SIN FILTRO</a></cite>, nueve canciones navideñas en español e inglés.</p>
        <a href="/aris-g.html">Ver discografía <span aria-hidden="true">↗</span></a>
      </article>
      <article class="ag-bio-path-item">
        <span class="ag-bio-number">03 / COMUNICACIÓN</span>
        <h3>Más allá de las páginas</h3>
        <p>Sus <a href="/medios-audiovisuales.html">entrevistas y apariciones en televisión</a> y las <a href="/prensa-ultimas-publicaciones.html">publicaciones recientes en prensa</a> acercan su trayectoria literaria y su labor de concienciación a nuevos públicos.</p>
        <a href="/prensa.html">Ver prensa <span aria-hidden="true">↗</span></a>
      </article>
    </div>
  </section>
  <aside class="ag-bio-editorial" aria-label="Colaboración editorial">
    <div><span class="ag-bio-eyebrow">UNA VOZ EN EL PRÓLOGO</span><h2>Una obra acompañada por Mabel Lozano</h2></div>
    <div><p>La cineasta y escritora <strong>Mabel Lozano</strong> firma el prólogo de <cite>ARIS: De la oscuridad a la libertad</cite>. Su aportación acompaña este testimonio autobiográfico de Aris Gómez, narrado en tercera persona.</p><a href="/aris-de-la-oscuridad-a-la-libertad.html">Conocer la obra <span aria-hidden="true">↗</span></a></div>
  </aside>
  <section class="ag-bio-outro" aria-labelledby="ag-bio-outro-title">
    <p class="ag-bio-eyebrow">EL SIGUIENTE CAPÍTULO</p>
    <h2 id="ag-bio-outro-title">Las historias continúan.</h2>
    <p>Para conocer mis proyectos, publicaciones y propuestas de colaboración.</p>
    <a class="ag-bio-btn ag-bio-btn-solid" href="/contacto.html">Contactar <span aria-hidden="true">↗</span></a>
  </section>
</main>`;
  const css = String.raw`<style id="ag-bio-premium">
.ag-bio{--ag-gold:#dec395;--ag-text:#eee3d4;--ag-muted:#cdbfae;--ag-stroke:rgba(225,196,143,.25);font-family:'Cormorant Garamond',Georgia,serif;color:var(--ag-text);width:min(1200px,calc(100% - 72px));margin:0 auto}
.ag-bio *{box-sizing:border-box}.ag-bio a:focus-visible{outline:2px solid #fff2d0;outline-offset:5px}
.ag-bio-eyebrow{font:600 11px/1.6 system-ui,sans-serif!important;letter-spacing:.2em;color:var(--ag-gold)!important;margin:0 0 20px!important}
.ag-bio h1,.ag-bio h2,.ag-bio h3{font-family:'Cormorant Garamond',Georgia,serif!important;font-weight:400!important;letter-spacing:-.02em;color:#fff1da!important}
.ag-bio h1{font-size:clamp(51px,6vw,91px)!important;line-height:1.02!important;margin:0 0 28px!important}
.ag-bio h1 em,.ag-bio h2 em{font-weight:400;color:var(--ag-gold)}
.ag-bio h2{font-size:clamp(38px,4.5vw,62px)!important;line-height:1.08!important;margin:0!important}
.ag-bio h3{font-size:clamp(30px,3vw,42px)!important;line-height:1.12!important;margin:18px 0!important}
.ag-bio p{color:var(--ag-muted)}.ag-bio a{color:#f5dba9}
.ag-bio-hero{display:grid;grid-template-columns:minmax(0,1.14fr) minmax(0,.86fr);gap:clamp(40px,6vw,105px);align-items:center;padding:clamp(60px,8vw,108px) 0 100px}
.ag-bio-intro{max-width:630px;font-size:clamp(24px,2.6vw,32px);line-height:1.35;color:#f7ecda!important;margin:0 0 24px!important}
.ag-bio-about{font-size:21px;line-height:1.6;max-width:580px;margin:0 0 30px!important}
.ag-bio-actions{display:flex;flex-wrap:wrap;gap:12px;margin:28px 0 44px}
.ag-bio-btn{display:inline-flex;align-items:center;justify-content:center;gap:16px;min-height:52px;padding:12px 25px;border:1px solid var(--ag-gold);border-radius:100px;text-decoration:none!important;color:#f3d7a4!important;background:transparent;font:600 15px/1.4 system-ui,sans-serif;transition:background .2s,color .2s}
.ag-bio-btn-solid{background:var(--ag-gold);color:#1a1019!important}
.ag-bio-btn:hover{background:#fff0c9;color:#1a1019!important}
.ag-bio-identities{display:flex;flex-wrap:wrap;gap:10px 23px;padding-top:22px;border-top:1px solid var(--ag-stroke)}
.ag-bio-identities span{font:500 10px/1.6 system-ui,sans-serif;letter-spacing:.1em;color:#bca98f}
.ag-bio-photo{position:relative;max-width:470px;width:100%;justify-self:end;padding:0 0 22px 20px}
.ag-bio-photo::before{content:'';position:absolute;inset:22px 0 0 0;border:1px solid rgba(225,196,143,.43);pointer-events:none}
.ag-bio-photo .portrait{position:relative;z-index:1;width:100%;max-width:none;margin:0;display:block}
.ag-bio-photo .portrait img{display:block;width:100%;height:auto;max-height:690px;object-fit:cover;object-position:center top;aspect-ratio:3/4;border:0;border-radius:0;box-shadow:0 25px 75px rgba(0,0,0,.4)}
.ag-bio-photo-caption{display:flex;justify-content:space-between;gap:12px;padding:13px 8px 0 0;font:500 10px/1.5 system-ui,sans-serif;letter-spacing:.13em;color:#c6b194}
.ag-bio-statement{border-top:1px solid var(--ag-stroke);padding:80px 0 90px}
.ag-bio-statement h2{max-width:900px}
.ag-milestones{list-style:none;padding:0;margin:48px 0 0;display:grid;grid-template-columns:repeat(4,1fr)}
.ag-milestones li{position:relative;padding:26px 20px 0 0;border-top:1px solid #aa9260}
.ag-milestones li:before{content:"";position:absolute;top:-5px;left:0;width:9px;height:9px;border-radius:50%;background:#efd397}
.ag-milestones time{display:block;color:#ecd294;font:500 12px system-ui;letter-spacing:.08em;text-transform:uppercase;margin-bottom:12px}
.ag-milestones li>a{font-size:clamp(23px,2vw,30px);color:#fff1cf;line-height:1.15}
.ag-milestones p{font-size:19px;line-height:1.45;margin:10px 0;color:#e3d6d3}
.ag-milestones p a,.ag-milestones li>a:hover{color:#f3d9a1;text-decoration:underline}
@media(max-width:940px){.ag-milestones{grid-template-columns:1fr 1fr;row-gap:32px}}
@media(max-width:600px){.ag-milestones{display:block;margin-left:6px}.ag-milestones li{border:0;border-left:1px solid #aa9260;padding:0 0 22px 22px}.ag-milestones li:before{left:-5px;top:4px}}
.ag-bio-statement-text p{font-size:clamp(21px,2vw,25px);line-height:1.55;margin:0}
.ag-bio-path{padding:80px 0 90px;border-top:1px solid var(--ag-stroke)}
.ag-bio-section-head{display:grid;grid-template-columns:1.4fr .6fr;gap:40px;align-items:end;margin-bottom:43px}
.ag-bio-section-head>p{font-size:21px;line-height:1.45;margin:0}
.ag-bio-path-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.ag-bio-path-item{display:flex;flex-direction:column;min-height:400px;padding:32px 27px;border:1px solid var(--ag-stroke);background:linear-gradient(140deg,rgba(255,255,255,.045),rgba(117,78,112,.055))}
.ag-bio-number{font:600 11px/1.4 system-ui,sans-serif;letter-spacing:.14em;color:var(--ag-gold)}
.ag-bio-path-item p{font-size:20px;line-height:1.6;margin:0 0 32px}
.ag-bio-path-item a,.ag-bio-editorial a{margin-top:auto;display:inline-flex;align-items:center;gap:9px;font:600 14px/1.5 system-ui,sans-serif;text-decoration:none;border-bottom:1px solid currentColor;width:max-content;max-width:100%;padding-bottom:6px}
.ag-bio-path-item p a{display:inline;margin:0;padding:0;width:auto;font:inherit;border:0;text-decoration:underline;text-underline-offset:3px}
.ag-bio-editorial{display:grid;grid-template-columns:1fr 1fr;gap:65px;align-items:start;padding:60px 50px;margin:5px 0 90px;border:1px solid var(--ag-stroke);background:radial-gradient(ellipse at 100% 5%,rgba(104,66,117,.25),transparent 65%),#120c19}
.ag-bio-editorial h2{font-size:clamp(35px,4vw,50px)!important}
.ag-bio-editorial p{font-size:23px;line-height:1.55;margin:0 0 23px}
.ag-bio-editorial strong{color:#fff1da}
.ag-bio-outro{text-align:center;padding:70px 15px 100px;border-top:1px solid var(--ag-stroke)}
.ag-bio-outro p:not(.ag-bio-eyebrow){font-size:23px;line-height:1.5;margin:20px 0 30px}
@media(max-width:900px){.ag-bio{width:min(100% - 42px,1200px)}.ag-bio-hero{gap:36px}.ag-bio-path-grid{grid-template-columns:1fr 1fr}.ag-bio-path-item{min-height:340px}.ag-bio-editorial{gap:35px;padding:42px 35px}}
@media(max-width:680px){.ag-bio{width:calc(100% - 36px)}.ag-bio-hero{grid-template-columns:1fr;padding:52px 0 65px}.ag-bio h1{font-size:clamp(48px,11vw,65px)!important}.ag-bio-photo{max-width:420px;justify-self:center;padding-left:14px}.ag-bio-statement,.ag-bio-path{padding:55px 0}.ag-bio-statement-text,.ag-bio-section-head,.ag-bio-path-grid,.ag-bio-editorial{grid-template-columns:1fr}.ag-bio-statement-text{gap:20px;margin-top:30px}.ag-bio-path-item{min-height:290px}.ag-bio-section-head{gap:18px}.ag-bio-editorial{margin-bottom:45px;padding:30px 23px;gap:20px}.ag-bio-outro{padding:55px 0 75px}}
@media(prefers-reduced-motion:reduce){.ag-bio-btn{transition:none}}
</style>`;
  let result = html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i, page);
  if (result === html) throw new Error('Biography main content not found');
  result = result.replace(/<\/head>/i, css + '</head>');
  const description = 'Biografía oficial de Aris Gómez Olalla, escritora, letrista y compositora. Conoce sus libros, su proyecto musical ARIS G, su trayectoria y sus entrevistas.';
  result = result.replace(/<meta\s+name=["']description["'][^>]*>/i, '<meta name="description" content="' + description + '">');
  result = result.replace(/(<meta (?:name|property)="(?:og:description|twitter:description)" content=")[^"]*"/gi, '$1' + description + '"');
  return result;
}


function enhanceBooks(html) {
  html = html.replace("Mi historia de supervivencia y reconstrucción, contada en primera persona.", "Mi historia de supervivencia y reconstrucción, narrada en tercera persona.");
  // Preserve the full book catalog, imagery, purchase links and existing metadata.
  const css = `<style id="ag-books-premium-design">
body.ag-books-premium{background:radial-gradient(ellipse at 85% 0%,#28102e,transparent 45%),linear-gradient(145deg,#07040a,#180c1e 54%,#07040a)}
.ag-books-premium main{width:min(1140px,92%);margin:0 auto 72px}
.ag-books-premium .gallery-intro{padding:clamp(28px,4vw,54px) 0}
.ag-books-premium .kicker{font:600 11px/1.6 system-ui,sans-serif;letter-spacing:.18em;color:#dfc395;margin-bottom:12px}
.ag-books-premium main h1{font-size:clamp(48px,6vw,78px);letter-spacing:-.03em;color:#fff0d3}
.book-index{display:flex;justify-content:center;flex-wrap:wrap;gap:0 24px;margin-top:12px}
.book-index a{padding:10px 0;font-size:18px;text-decoration:underline;text-underline-offset:6px;text-decoration-color:#947d58}
.ag-books-premium main :is(section,article){scroll-margin-top:24px}
.ag-books-premium .obra-principal{max-width:none;grid-template-columns:2fr 3fr;padding:clamp(25px,4vw,54px);gap:clamp(24px,5vw,64px)}
.ag-books-premium .obra-portada{width:min(100%,276px)}
.ag-books-premium main h2{color:#fff0d3}
.ag-books-premium .obra-texto h2{font-size:clamp(56px,6.6vw,82px);margin:0 0 16px}
.ag-books-premium .obra-texto h2 span{font-size:clamp(30px,3.8vw,46px);margin-top:7px}
.ag-books-premium .obra-texto p:not(.kicker),.shelf .serie-libro p{font-size:clamp(19px,1.65vw,22px);line-height:1.45;margin:0 0 14px}
.prologue-credit{display:block;width:fit-content;padding:12px 0;margin:20px 0;border-block:1px solid var(--line);text-decoration:none;color:#f1d59e}
.prologue-credit span{display:block;font:600 11px/1.5 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.17em}
.prologue-credit strong{font-size:clamp(30px,3.2vw,40px);font-weight:500;line-height:1.2}
.prologue-credit:hover strong{text-decoration:underline;text-underline-offset:5px}
.ag-books-premium main .btn{font:600 18px/1.25 'Cormorant Garamond',Georgia,serif;padding:12px 19px;min-height:48px;cursor:pointer}
.ag-books-premium main .btn-primary{background:#e8d39a;border-color:#e8d39a;color:#15091a}
.ag-books-premium main .btn:hover{background:#fff0d3;color:#15091a}
.ag-books-premium main :focus-visible{outline:2px solid #fff0d3;outline-offset:4px}
.shelf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;margin-top:30px;align-items:start}
.shelf .serie-psicologia{margin:0;max-width:none;padding:26px 20px;width:100%;border:1px solid var(--line);border-radius:20px;background:#ffffff05;text-align:center}
.shelf .serie-cabecera{margin:0 0 21px}
.shelf .serie-cabecera h2{font:600 11px/1.6 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#dfc395;margin:0}
.shelf .serie-libro{display:block;margin:0;max-width:none;background:none;border:0;padding:0}
.shelf .serie-portada{width:min(74%,185px);margin:0 auto 26px}
.shelf .serie-portada img{width:100%;height:auto;object-fit:contain}
@media(min-width:941px){
.shelf .serie-portada{height:296px;display:grid;align-items:center}
.shelf .serie-libro>div:last-child{display:flex;flex-direction:column;min-height:345px}
.shelf .buttons{margin-top:auto!important;padding-top:10px;width:100%}
}
.shelf .serie-libro h3{font-size:clamp(29px,2.7vw,36px);line-height:1.08;min-height:2.16em;margin:0 0 13px;color:#fff0d3;text-wrap:balance}
.shelf .buttons{flex-direction:column;margin:20px auto 0;max-width:320px}
.shelf .buttons .btn{width:100%}
.shelf .sugus-personajes summary{border:0;padding:6px;font-size:18px;text-decoration:underline;text-underline-offset:4px}
@media(max-width:940px){
.shelf{grid-template-columns:1fr}
.shelf .serie-libro{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);text-align:left}
.shelf .serie-portada{margin:auto;width:min(100%,194px)}
.shelf .serie-libro h3{min-height:0}
.shelf .buttons{margin-left:0}
}
@media(max-width:680px){
.ag-books-premium .obra-principal,.shelf .serie-libro{grid-template-columns:1fr;text-align:center}
.ag-books-premium .obra-principal{padding:24px 18px}
.ag-books-premium .obra-portada{width:min(66%,208px)}
.ag-books-premium .buttons{flex-direction:column;margin:20px auto 0;max-width:320px}
.ag-books-premium main .buttons .btn{width:100%}
.prologue-credit{margin:16px auto}
.book-index{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}
.book-index a{line-height:1.25;font-size:17px}
.shelf .serie-portada{width:min(64%,180px)}
.shelf .serie-libro{gap:24px}
.shelf .serie-psicologia{padding:24px 18px}
}
</style>`;
  let result=html.replace(/<body\b([^>]*)>/i, (tag,attrs) => {
    if (/\bclass\s*=\s*["']/i.test(attrs)) return tag.replace(/\bclass\s*=\s*(["'])(.*?)\1/i, (_match, quote, classes) => 'class='+quote+classes+' ag-books-premium'+quote);
    return '<body'+attrs+' class="ag-books-premium">';
  });
  const catalogTitle = 'Libros de Aris Gómez Olalla | Obras y dónde comprarlas';
  const catalogDescription = 'Descubre los libros de Aris Gómez Olalla: El silencio del hombre, El polígamo, ARIS: De la oscuridad a la libertad y La vida psicológica es un SUGUS. Consulta las sinopsis y dónde comprarlos.';
  result = result
    .replace(/<title>[^<]*<\/title>/i, '<title>' + catalogTitle + '</title>')
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/gi, (_tag, prefix) => prefix + catalogTitle + '"')
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/gi, (_tag, prefix) => prefix + catalogDescription + '"');
  const silencioCard = `<section class="serie-psicologia" id="el-silencio-del-hombre" aria-labelledby="silencio-coleccion">
  <div class="serie-cabecera">
    <p class="kicker">Ya disponible</p>
    <h2 id="silencio-coleccion">Ensayo testimonial</h2>
  </div>
  <article class="serie-libro" aria-labelledby="silencio-titulo">
    <div class="serie-portada"><a href="el-silencio-del-hombre.html" aria-label="Ver la ficha de El silencio del hombre"><img src="assets/el-silencio-del-hombre-portada.jpg" width="640" height="960" loading="lazy" decoding="async" alt="Un hombre en sombra se cubre la boca con la mano" style="display:block;width:100%;height:auto;border-radius:6px"></a></div>
    <div>
      <h3 id="silencio-titulo">El silencio del hombre</h3>
      <p>La mente oculta del proxeneta</p>
      <p>La experiencia de Aris Gómez contada en primera persona, dos interludios sobre la trata y quince pausas de reflexión para la lectora.</p>
      <a class="btn btn-outline" href="el-silencio-del-hombre.html">Ver la ficha de El silencio del hombre</a>
      <a class="btn btn-outline" style="margin-top:8px" href="https://www.amazon.es/dp/B0HVPGCY5S" aria-label="Comprar El silencio del hombre en Amazon">Comprar en Amazon <span aria-hidden="true">↗</span></a>
    </div>
  </article>
</section>`;
  const bookMarker = '<section class="serie-psicologia" id="el-poligamo"';
  // The catalog already contains the editorial card; only insert a fallback when absent.
  if (!/<section\b[^>]*\bid=["']el-silencio-del-hombre["']/i.test(result)) {
    if (!result.includes(bookMarker)) throw new Error('Book catalog insertion point not found');
    result = result.replace(bookMarker, () => silencioCard + '\n' + bookMarker);
  }
  result = result.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i, main => {
    const shelf = main.indexOf('<section class="serie-psicologia"');
    if (shelf < 0) throw new Error('Book shelf missing');
    const feature = main.slice(0,shelf)
      .replace('Aris Gómez · Autora', 'Aris Gómez Olalla')
      .replace('</h1>', `</h1>
        <div class="book-index" role="navigation" aria-label="Ir a un libro">
          <a href="#memorias">Mis memorias</a><a href="#el-silencio-del-hombre">El silencio del hombre</a>
          <a href="#el-poligamo">El polígamo</a><a href="#sugus">SUGUS</a>
        </div>`)
      .replace('class="obra-principal"', 'class="obra-principal" id="memorias"')
      .replace('Mi primer libro · Memorias', 'Memorias · Círculo Rojo')
      .replace('Mi historia de supervivencia y reconstrucción, narrada en tercera persona.</p>', `En mi primer libro cuento en tercera persona cómo fui recuperando la libertad de decidir sobre mi vida.</p>
        <a class="prologue-credit" href="aris-de-la-oscuridad-a-la-libertad.html#mabel-lozano-prologo"><span>Prólogo de</span><strong>Mabel Lozano <span aria-hidden="true" style="display:inline;font-size:18px">↗</span></strong></a>`)
      .replace(/<button class="btn btn-outline ficha-libro"[^>]*>Descubrir mi historia<\/button>/, '<a class="btn btn-outline" href="https://www.fnac.es/a13174609/Aris-Gomez-Olalla-Aris-De-La-Oscuridad-A-La-Libertad">Comprar en Fnac</a>')
      .replace('<img ', '<img fetchpriority="high" ');
    const books = main.slice(shelf)
      .replace(/<div class="serie-cabecera">[\s\S]*?<\/div>/g, header => {
        const labels = {'ensayo-titulo':'Ensayo testimonial','narrativa-titulo':'Novela de suspense','psicologia-titulo':'Psicología sin filtros'};
        for (const [id,label] of Object.entries(labels)) {
          if (header.includes('id="'+id+'"')) return '<div class="serie-cabecera"><h2 id="'+id+'">'+label+'</h2></div>';
        }
        return header;
      })
      .replace('aria-labelledby="psicologia-titulo"', 'id="sugus" aria-labelledby="psicologia-titulo"')
      .replace('La mente oculta del proxeneta. Una puerta abierta no siempre es una salida.', '<em>La mente oculta del proxeneta</em>')
      .replace('Disponible en Kindle, tapa blanda y tapa dura.', 'Un testimonio en primera persona sobre la trata y el control.')
      .replace('El Polígamo</h3>', 'El polígamo</h3>')
      .replace('Cuatro mujeres. Cuatro vidas. Una sola mentira.', 'Clara, Valeria, Inés y Lucía creen conocer al hombre que aman. Ninguna sabe que sus cuatro historias están unidas por la misma mentira.')
      .replace('Cada emoción tiene su propio sabor.', '¿Qué escondemos bajo el envoltorio? Una mirada con humor a nuestras emociones y relaciones a través de 22 personajes.')
      .replace('width="1024" height="1536"', 'width="1024" height="1536" loading="lazy" decoding="async"')
      .replace(/<div class="buttons">[\s\S]*?<\/div>/g, group => {
        if (!group.includes('el-poligamo.html')) return group;
        return `<div class="buttons"><a class="btn btn-primary" href="el-poligamo.html">Ver página del libro ↗</a>
          <a class="btn btn-outline" href="https://editorial.talondeaquiles.es/product/el-poligamo/">Comprar en Talón de Aquiles</a></div>`;
      })
      .replace('</main>', '</div></main>');
    return (feature + '<div class="shelf">' + books)
      .replace(/Ver página del libro\s*↗?/g, 'Ver ficha del libro')
      .replace(/href="([^"]+\.html)">Ver ficha del libro/g, (link, file) => {
        const name = {'aris-de-la-oscuridad-a-la-libertad.html':'Aris: De la oscuridad a la libertad','el-silencio-del-hombre.html':'El silencio del hombre','el-poligamo.html':'El polígamo','la-vida-psicologica-es-un-sugus.html':'La vida psicológica es un SUGUS'}[file];
        return name ? 'href="'+file+'" aria-label="Ver ficha del libro '+name+'">Ver ficha del libro' : link;
      });
  });
  result=result.replace(/<\/head>/i,css+'</head>');
  // Match the catalogue's entity IDs to the standalone book detail pages.
  result = result.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (tag, raw) => {
    let data;
    try { data = JSON.parse(raw); } catch { return tag; }
    const books = data['@type'] === 'CollectionPage'
      ? (data.mainEntity?.itemListElement || []).map(x => x.item)
      : data['@type'] === 'Book' ? [data] : [];
    for (const book of books) {
      if (!book || book['@type'] !== 'Book' || !book.url) continue;
      book['@id'] = book.url + '#libro';
      if (book.author) {
        book.author['@id'] = 'https://www.arisgomez.com/#aris-gomez';
        book.author.url = 'https://www.arisgomez.com/biografia.html';
      }
      if (book.image === 'https://arisgomez.com/el-poligamo-portada.jpg') {
        book.image = 'https://www.arisgomez.com/el-poligamo-portada.jpg';
      }
    }
    return '<script type="application/ld+json">' + JSON.stringify(data) + '</script>';
  });
  return result;
}

function artistPage(page) {
  const finder = page.match(/<section class="music-discover" aria-labelledby="finder-title">[\s\S]*?<\/section>/)?.[0];
  if (finder && page.includes('<section class="music-catalog"')) {
    page = page.replace(finder, '').replace('<section class="music-catalog"', () => finder + '\n<section class="music-catalog"');
  }
  return page.replace('Detrás de la música</h2>', 'Créditos y colaboraciones</h2>')
    .replace('>Créditos y colaboraciones</a>', '>Ver mis créditos</a>')
    .replace('>Contacto profesional</a>', '>Proponer una colaboración</a>')
    .replace('Su trabajo como letrista incluye también canciones interpretadas por otros artistas.', 'También escribe letras para otros artistas, entre ellos MK MAIK. Para proponer una colaboración, indica el estilo musical y la fase en que se encuentra el proyecto.')
    .replace('<a class="explore-link" href="#catalogo">', '<a class="explore-link" href="#finder-title">Buscar una canción ↓</a> <a class="explore-link" href="#catalogo">')
    .replace('<section class="music-discover" aria-labelledby="finder-title">', `<section class="music-discover" aria-labelledby="finder-title" style="scroll-margin-top:120px">`)
    .replace('<h2 id="finder-title">','<h2 id="finder-title" style="scroll-margin-top:120px">')
    .replace('<a class="explore-link" href="navidad-sin-filtro.html">', `<div style="margin-top:20px;min-width:0"><p class="kicker">Canción destacada · Bésame en Navidad</p>
      <iframe title="Bésame en Navidad de ARIS G en Spotify" src="https://open.spotify.com/embed/track/4l4hhw37UVNOHizZFiHlW4?theme=0" width="100%" height="152" style="display:block;border:0;border-radius:12px;margin:12px 0" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe></div>
      <a class="explore-link" href="navidad-sin-filtro.html">`);
}

function completeMenu(page) {
  return page.replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/i, nav => {
    if (!nav.includes('libros.html') || !nav.includes('prensa.html')) return nav;
    const insert = (file, title, before) => {
      if (nav.includes(file)) return;
      const marker = '<li><a href="' + before + '">';
      nav = nav.replace(marker, '<li><a href="' + file + '">' + title + '</a></li>' + marker);
    };
    insert('juegos.html','Juegos','musica.html');
    insert('medios-audiovisuales.html','Televisión','prensa.html');
    insert('Relatos.html','Relatos','medios-audiovisuales.html');
    insert('cursos.html','Cursos','Relatos.html');
    return nav;
  });
}

// Only send the service name. Never include the destination URL or search input.
const analytics = `<script>
window.va = window.va || function(){ (window.vaq = window.vaq || []).push(arguments) };
document.addEventListener('click', function(e){
  const link = e.target.closest('a[href]');
  if (!link) return;
  const service = {'open.spotify.com':'Spotify','music.apple.com':'Apple Music','www.amazon.es':'Amazon','music.amazon.com':'Amazon Music','music.amazon.es':'Amazon Music'}[link.hostname];
  if (service) window.va('event',{name:'Salida a plataforma',data:{plataforma:service}});
},true);
</script><script defer src="/_vercel/insights/script.js"></script>`;

async function build(directory = '.') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ['dist', 'scripts', 'node_modules', 'vercel.json'].includes(entry.name)) continue;
    const file = path.join(directory, entry.name);
    const target = path.join(output, file);
    if (entry.isDirectory()) {
      await mkdir(target, { recursive: true });
      await build(file);
    } else if (/\.html$/i.test(entry.name)) {
      const html = await readFile(file, 'utf8');
      let page = withoutBlogNavigation(html);
      if (directory === '.' && entry.name === 'index.html') page = await externalizePageImages(enhanceHomePage(page));
      if (directory === '.' && entry.name === 'biografia.html') page = enhanceBiography(page);
      if (directory === '.' && entry.name === 'libros.html') page = await externalizePageImages(enhanceBooks(page));
      // Keep public editorial pages discoverable without restoring the hidden Blog menu tab.
      if (directory === '.' && ['index.html','biografia.html','libros.html'].includes(entry.name)) {
        page = page.replace(/<\/footer>/i, '<p><a href="/blog.html">Artículos y reflexiones de Aris Gómez</a> · <a href="/prensa-archivo.html">Archivo de publicaciones en prensa</a></p></footer>');
      }
      if (directory === '.' && /^articulo[1-6]\.html$/.test(entry.name)) {
        const related = [
          ['articulo1.html','Cómo transformar el dolor en fortaleza'],
          ['articulo2.html','Aprender a perdonar para avanzar'],
          ['articulo3.html','La importancia de reconstruir la autoestima'],
          ['articulo4.html','Mi experiencia tras la Operación Manguera y el Caso Torbe'],
          ['articulo5.html','De la oscuridad a la libertad: el origen de mi historia'],
          ['articulo6.html','Reconstruirse después de una relación destructiva']
        ];
        const links = related.filter(([file]) => file !== entry.name).map(([file,title]) => '<li><a href="/'+file+'">'+title+'</a></li>').join('');
        page = page.replace(/<\/article>\s*<\/main>/i, '<section aria-label="Lecturas relacionadas"><h2>Lecturas relacionadas</h2><ul>'+links+'</ul><p><a href="/blog.html">Todos los artículos de Aris Gómez</a></p></section></article></main>');
        if (!/<meta\s+name=["']robots["']/i.test(page)) page = page.replace(/<\/head>/i, '<meta name="robots" content="index,follow,max-image-preview:large"></head>');
      }
      // Normalize only canonical tags for these public pages to match the sitemap.
      if (directory === '.' && ['libros.html','Relatos.html'].includes(entry.name)) {
        page = page.replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi, '<link rel="canonical" href="https://www.arisgomez.com/'+entry.name+'">');
      }
      if (directory === '.') {
        page = completeMenu(page);
        if (entry.name === 'aris-g.html') page = artistPage(page);
        if (entry.name === 'el-poligamo.html') page = page.replace('</main>', `<section class="reading-section wrap" aria-labelledby="otras-lecturas"><h2 id="otras-lecturas">Para seguir leyendo</h2><p>Si te interesa cómo influyen los secretos en una relación, en <a href="la-vida-psicologica-es-un-sugus.html">La vida psicológica es un SUGUS</a> exploro las emociones cotidianas desde el humor. En <a href="el-silencio-del-hombre.html">El silencio del hombre</a> abordo el control y la libertad desde el testimonio personal.</p></section></main>`);
        if (!page.includes('/_vercel/insights/') && /<a [^>]*href="https:\/\/(open\.spotify\.com|music\.apple\.com|www\.amazon\.es|music\.amazon\.)/.test(page)) {
          page = page.replace('</body>', analytics + '</body>');
        }
      }
      await writeFile(target, page);
    } else {
      await cp(file, target);
    }
  }
}

await mkdir(output, { recursive: true });
await build();

// Share covers and purchase links with the catalogue.
const catalogPath=path.join(output,'libros.html');
let catalog=await readFile(catalogPath,'utf8');
// Add the matching ISBN listings to the memoir's catalogue dialog and detail page.
const memoirRetailers = [
  ['www.casadellibro.com', 'Casa del Libro', 'https://www.casadellibro.com/libro-aris-de-la-oscuridad-a-la-libertad/9791370463540/18281699'],
  ['www.agapea.com', 'Agapea', 'https://www.agapea.com/libros/ARIS-DE-LA-OSCURIDAD-A-LA-LIBERTAD-9791370463540-i.htm']
];
catalog = catalog.replace(/(<dialog\b[^>]*id="dialog-aris"[\s\S]*?<\/dialog>)/, dialog => {
  const buttons = memoirRetailers.map(([,name,url]) => `<a class="btn btn-outline" href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join('');
  return dialog.replace(/(<div class="buttons">[\s\S]*?)(<\/div>)/, (_match,start,end) => start + buttons + end)
    .replace('FNAC y Buscalibre. La obra', 'FNAC, Buscalibre, Casa del Libro y Agapea. La obra');
});
const titles=[
 ['aris-de-la-oscuridad-a-la-libertad','memorias','ARIS','De la oscuridad a la libertad','Memorias · Círculo Rojo','206 páginas · Mayo de 2026','Una autobiografía narrada en tercera persona sobre el camino que recorrió Aris para recuperar la libertad de decidir.','sobre-aris','aris'],
 ['el-silencio-del-hombre','el-silencio-del-hombre','El silencio del hombre','La mente oculta del proxeneta','Ensayo testimonial','15 capítulos · 208 páginas en papel','Una puerta abierta no siempre es una salida. ¿Qué ocurre cuando quien dice cuidarte empieza a controlar cada uno de tus pasos?','sinopsis'],
 ['el-poligamo','el-poligamo','El polígamo','','Novela de suspense · Talón de Aquiles','Tapa blanda · 70 páginas · ISBN 979-13-88603-72-3','Clara, Valeria, Inés y Lucía creen conocer al hombre que aman. ¿Qué pasará cuando descubran que es el mismo?','sinopsis','poligamo'],
 ['la-vida-psicologica-es-un-sugus','sugus','La vida psicológica es un SUGUS','','Psicología cotidiana · Humor','22 personajes · 2026','BIEN sonríe para que nadie pregunte demasiado. MINIMÍN siempre encuentra pequeño el dolor ajeno. ¿A cuál de los dos te has encontrado hoy?','sobre-sugus','sugus']
].map(([slug,anchor,title,sub,genre,format,lead,intro,dialog])=>{
 const img=catalog.split('id="'+anchor+'"')[1].match(/<img [^>]+>/)[0].replace(/ (loading|fetchpriority)="[^"]+"/g,'');
 return {slug,anchor,title,sub,genre,format,lead,intro,dialog,img};
});
const css=`
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at 75% 4%,#2b122f,transparent 42%),#0c0610;color:#e5d8cd;font:400 21px/1.58 'Cormorant Garamond',Georgia,serif}
a{color:#f2d69f;text-underline-offset:4px}a:hover{color:white}:focus-visible{outline:2px solid #fff0c8;outline-offset:5px}
.skip{position:absolute;left:8px;top:-150px;background:#120818;padding:10px;z-index:5}.skip:focus{top:8px}
header,footer{background:#09050c;border-bottom:1px solid #dfbe8a38}
nav ul,.choices{display:flex;flex-wrap:wrap;gap:12px}
nav ul{margin:auto;justify-content:center;padding:22px;gap:10px 28px;list-style:none;font-size:18px}
nav a,.button,.trail a,.related a{text-decoration:none}nav a[aria-current]{border-bottom:1px solid}
main{width:min(1120px,91%);margin:auto}
.trail,footer,.format,small,.eyebrow,.author,.button{font:500 14px/1.6 Manrope,system-ui,sans-serif}
.trail{padding:25px 0}
.feature{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,6fr);align-items:center;gap:clamp(30px,5vw,75px);padding:clamp(28px,5vw,58px);background:linear-gradient(120deg,#fbd2950d,#34183d38);border:1px solid #f3d09d38;border-radius:22px}
.feature img,.related img{display:block;width:min(100%,310px);height:auto;margin:auto;box-shadow:0 20px 34px #0008;border-radius:3px 8px 8px 3px}
small,.eyebrow{font-size:11px;text-transform:uppercase;letter-spacing:.17em;color:#e5c28c}
h1,h2,h3{font-weight:500;line-height:1.08;color:#fff0d3;text-wrap:balance;overflow-wrap:break-word}
h1{font-size:clamp(43px,5.2vw,72px);margin:14px 0 16px;letter-spacing:-.03em}
h1 span{display:block;font-size:.57em;letter-spacing:0;margin-top:8px}
.copy>p{margin:18px 0;line-height:1.42}.copy .format{color:#d7c6ba;font-size:13px}
.byline{display:block;width:fit-content;font-size:32px;text-decoration:none;line-height:1.15;padding-left:16px;border-left:2px solid #ddbd86}.byline small{display:block}
.button{display:inline-flex;align-items:center;justify-content:center;text-align:center;min-height:48px;padding:12px 21px;border-radius:32px;border:1px solid #dfc395}
.primary,.button:hover{background:#eed4a3;color:#170b18}
section:not(.feature){width:min(100%,760px);margin:0 auto;padding:clamp(36px,5vw,64px) 0;border-bottom:1px solid #d6bd8538}
h2{font-size:clamp(33px,4vw,49px);margin:12px 0 24px}h3{font-size:28px;margin:29px 0 12px}p{margin:0 0 18px}
blockquote{margin:26px 0;font-size:clamp(28px,3vw,38px);font-style:italic;line-height:1.25;color:#f8db9c}
[id]{scroll-margin-top:26px}.editions,.related{text-align:center}.editions .choices{justify-content:center}.pol-actions{margin-bottom:18px}
.related>div{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}.related img{width:124px;margin:10px auto 22px}.related a{font-size:21px;line-height:1.24}
footer{text-align:center;padding:28px}
@media(max-width:760px){
nav ul{font-size:16px;padding:16px 10px;gap:9px 16px}
.feature{grid-template-columns:minmax(0,1fr);padding:24px 18px;text-align:center;gap:20px}
.feature img{width:min(60%,195px)}.byline{margin:auto;padding:10px 0;border:0;border-block:1px solid #d6bd8555}
body{font-size:20px}.trail{padding:15px 0}.choices .button{flex:1 1 190px}
.related>div{grid-template-columns:1fr}.related a{display:flex;align-items:center;text-align:left;gap:22px}.related img{width:74px;margin:0}}
`;
for(const book of titles){
 const {slug,anchor,title,sub,genre,format,lead,intro,dialog,img}=book;
 const file=path.join(output,slug+'.html');
 let page=await readFile(file,'utf8');
 const original=page.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
 const aris=dialog==='aris',sugus=dialog==='sugus',pol=dialog==='poligamo';
 const extra=aris?'<a class="byline" href="#mabel-lozano-prologo"><small>Prólogo de</small>Mabel Lozano ↘</a>':sugus?'<a href="libros.html#personajes">Conoce a los 22 personajes ↗</a>':pol?'<a href="#origen-novela">El origen de la novela ↓</a>':'<a href="#sobre-el-libro">Preguntas sobre el libro ↓</a>';
 let reading=original.slice(original.indexOf(sugus?'<section class="book-context"':'<section class="reading-section'));
 let purchase='',buy='Elegir edición en Amazon',target='#comprar';
 if(aris){
   reading=reading.split('<section class="closing"')[0].replace('Una historia que merece ser contada','Sinopsis de <em>ARIS</em>')
     .replace(/<h3>Mabel Lozano y sus libros[\s\S]*?<\/section>/,'<h3>La música del libro</h3><p>La canción <a href="musica.html#creditos-muso-guerrera">Guerrera</a>, con letra de Aris Gómez e interpretada por MK MAIK, acompaña la historia.</p></section>');
   buy='Elegir librería';
   const options=catalog.split('id="dialog-aris"')[1].split('</dialog>')[0];
   const names={'www.fnac.es':'Fnac','www.elcorteingles.es':'El Corte Inglés','libros.cc':'Libros.cc','www.buscalibre.es':'Buscalibre','www.amazon.es':'Buscar en Amazon',...Object.fromEntries(memoirRetailers.map(([host,name])=>[host,name]))};
   const links=[...options.matchAll(/href="(https:[^"]+)"/g)].map(m=>m[1]);
   purchase='<section class="editions" id="comprar"><h2>Dónde comprar el libro</h2><p>Círculo Rojo · ISBN 979-13-7046-354-0</p><div class="choices">'+Object.entries(names).map(([host,name])=>{
    const url=links.find(u=>new URL(u).hostname===host);
    return url?'<a class="button" href="'+url+'">'+name+' ↗</a>':'';
   }).join('')+'</div></section>';
 }else if(pol){
   target=original.match(/class="button primary" href="([^"]+)"/)[1];
   buy='Comprar en Talón de Aquiles';
   reading=reading.split('<section class="reading-section wrap" aria-labelledby="otras-lecturas">')[0];
 }else{
   if(sugus) reading=reading.split('</section>')[0]+'</section>';
   const editions=[...original.matchAll(/<a class="button[^"]*" href="(https:\/\/www.amazon.es\/dp\/[^"]+)"[^>]*>([^<]+)<\/a>/g)];
   if(editions.length!==3)throw Error('Check editions for '+slug);
   purchase='<section id="comprar" class="editions"><h2>Comprar en Amazon</h2><p>Elige una edición para consultar su precio.</p><div class="choices">'+editions.map(([,url,label])=>'<a class="button" href="'+url+'">'+label.replace('Comprar ','').replace(/^t/,'T')+' ↗</a>').join('')+'</div></section>';
   if(slug==='el-silencio-del-hombre') purchase=purchase.replace('</section>', '<p style="margin-top:24px">Otra opción de compra: <a href="https://www.thriftbooks.com/w/el-silencio-del-hombre-la-mente-oculta-del-proxeneta-spanish-edition_aris-gmez/61207981/">ThriftBooks (EE. UU.) · tapa blanda ↗</a>. Consulta disponibilidad y envío en la librería.</p></section>');
 }
 const hero=`<main id="contenido"><div class="trail"><a href="libros.html#${anchor}">← Todos los libros</a></div>
 <section class="feature" aria-labelledby="book-title">${img.replace('<img ','<img fetchpriority="high" ')}
 <div class="copy"><small>${genre}</small>
 <h1 id="book-title">${title}${sub?'<span>'+sub+'</span>':''}</h1>
 <a class="author" href="biografia.html">Aris Gómez Olalla</a>
 <p>${lead}</p>${extra}<p class="format">${format}</p>
 <div class="choices"><a class="button primary" href="${target}">${buy}</a><a class="button" href="#${intro}">Leer sinopsis</a></div></div></section>`;
 const more=titles.filter(x=>x!==book).map(x=>'<a href="'+x.slug+'.html">'+x.img.replace('<img ','<img loading="lazy" ').replace(/alt="[^"]*"/,'alt=""')+'<span>'+x.title+(x.sub?' · '+x.sub:'')+'</span></a>').join('');
 const related='<section class="related"><h2>Más libros de Aris Gómez</h2><div>'+more+'</div></section>';
 page=page.replace(/<main[^>]*>[\s\S]*?<\/main>/,()=>hero+reading+purchase+related+'</main>').replace(/<style>[\s\S]*?<\/style>/,()=>'<style>'+css+'</style>');
 if(!page.includes('class="skip"'))page=page.replace('<body>','<body><a class="skip" href="#contenido">Saltar al contenido</a>');
 await writeFile(file,page);
 if(dialog){
   const start=catalog.indexOf('id="dialog-'+dialog+'"');
   const pos=catalog.indexOf('<div class="book-heading">',start);
   if(start<0||pos<0)throw Error('Missing quick view: '+dialog);
   const preview='<div class="preview-art">'+img.replace('<img ','<img loading="lazy" ')+'<div><a href="'+slug+'.html">Ver ficha completa ↗</a>'+(aris?'<a href="'+slug+'.html#mabel-lozano-prologo">Prólogo de Mabel Lozano ↗</a>':'')+'</div></div>';
   catalog=catalog.slice(0,pos)+preview+catalog.slice(pos);
 }
}
catalog=catalog.replace('<details class="sugus-personajes">','<details class="sugus-personajes" id="personajes">')
 .replace('</head>',`<style>.preview-art{display:flex;align-items:center;gap:clamp(14px,4vw,36px);padding-bottom:22px;border-bottom:1px solid var(--line);margin-bottom:22px}.preview-art img{width:clamp(76px,20vw,120px);height:auto;box-shadow:0 10px 24px #0006}.preview-art a{display:block;color:#edd09f;font-size:clamp(18px,3vw,24px);line-height:1.25;padding:10px 0;text-underline-offset:4px}.book-dialog .buttons .btn{min-height:46px}@media(max-width:600px){.book-dialog .buttons .btn{width:100%}}</style></head>`)
 .replace('</body>',`<script>function showCharacters(){if(location.hash==='#personajes')document.getElementById('personajes').open=true}showCharacters();window.addEventListener('hashchange',showCharacters)</script></body>`);
await writeFile(catalogPath,catalog);

// Use the homepage's menu appearance consistently after generating every page.
const primaryMenuSelector = 'nav:is([aria-label="Menú principal"],[aria-label="Navegación principal"])';
const primaryMenuStyles = `
body>header:has(> ${primaryMenuSelector}){background:#0b070f!important;border-bottom:1px solid #e7c58c40!important;padding:0!important;margin:0!important;position:static!important}
${primaryMenuSelector}{box-sizing:border-box!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important}
${primaryMenuSelector}>ul{box-sizing:border-box!important;display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;list-style:none!important;padding:14px 12px!important;gap:2px clamp(14px,2.4vw,36px)!important;margin:0!important}
${primaryMenuSelector}>ul>li{margin:0!important;padding:0!important;list-style:none!important}
${primaryMenuSelector}>ul>li>a{display:block!important;padding:7px 0!important;margin:0!important;font:400 13px/1.7 Manrope,system-ui,sans-serif!important;letter-spacing:normal!important;text-transform:none!important;white-space:nowrap!important;color:#fff6e8!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;text-decoration:none!important}
${primaryMenuSelector}>ul>li>a:is(:hover,[aria-current]){color:#e7c58c!important}
${primaryMenuSelector}>ul>li>a[aria-current]{box-shadow:0 1px #e7c58c!important}
${primaryMenuSelector}>details.mobile-nav{display:none!important}
@media(max-width:700px){${primaryMenuSelector}>ul{padding:9px!important}${primaryMenuSelector}>ul>li>a{font-size:12px!important}}
`;
for (const entry of await readdir(output, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
  const file = path.join(output, entry.name);
  const html = await readFile(file, 'utf8');
  if (!/<nav\b[^>]*aria-label="(?:Menú|Navegación) principal"/.test(html)) continue;
  const hasManrope = /<link\b[^>]*fonts\.googleapis\.com\/css2?\?[^>]*family=Manrope\b/i.test(html);
  const font = hasManrope ? '' : '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&amp;display=swap">\n';
  const style = '<style id="primary-menu-font">' + primaryMenuStyles + '</style>\n';
  if (!/<\/head>/i.test(html)) throw new Error('Missing head in ' + entry.name);
  await writeFile(file, html.replace(/<\/head>/i, (head) => font + style + head));
}

// Track ordinary page views on every public URL, independently of outbound events.
// Limit coverage to the sitemap; do not instrument unpublished or private files.
const pageViewAnalytics = `<script>
window.va = window.va || function(){ (window.vaq = window.vaq || []).push(arguments) };
</script><script defer src="/_vercel/insights/script.js"></script>`;
const publicSitemap = await readFile(path.join(output, 'sitemap.xml'), 'utf8');
for (const [, location] of publicSitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
  const url = new URL(location);
  if (url.origin !== 'https://www.arisgomez.com') continue;
  const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  if (!/^[\w-]+\.html$/i.test(name)) continue;
  const file = path.join(output, name);
  const html = await readFile(file, 'utf8');
  if (html.includes('/_vercel/insights/script.js')) continue;
  if (!/<\/body>/i.test(html)) throw new Error('Missing body in ' + name);
  await writeFile(file, html.replace(/<\/body>/i, body => pageViewAnalytics + body));
}
