/* Eventos Jiro · lógica del sitio (catálogo, cotización, galería). Datos editables en buildData(). */
DC.define('Foto', 'tpl-foto', function () {

class Component extends DCLogic {
  renderVals() {
    const p = this.props;
    const src = p.src == null ? 'img:montaje-tiffany-turquesa' : String(p.src);
    const ico = p.ico || 'silla';
    const s = Number(p.s) || 64;
    const z = Number(p.z) || 1;
    const cap = p.caption ? String(p.caption) : '';
    const tag = p.tag == null ? 'Foto real' : String(p.tag);
    const real = tag.toLowerCase().indexOf('real') >= 0;
    const i = {};
    ['silla', 'mesa', 'sofa', 'copa', 'plato', 'buffet', 'carpa', 'luz', 'flor', 'arco', 'mantel', 'vela'].forEach(k => { i[k] = k === ico; });
    return {
      src: src, hasSrc: src.length > 0, noSrc: src.length === 0, pos: p.pos || '50% 50%', z: z, hz: (z * 1.05).toFixed(3),
      bg: src.length > 0 ? '#171717' : '#121212', h: p.h || '240px', r: p.r || '16px', ri: Math.max(0, (parseInt(p.r, 10) || 16) - 8) + 'px',
      ring: Math.round(s * 2.4) + 'px', iz: s + 'px', i: i,
      caption: cap, hasCap: cap.length > 0, tag: tag, hasTag: tag.length > 0,
      tagC: real ? '#080808' : '#F5D77B', tagBg: real ? '#D4AF37' : 'rgba(8,8,8,0.7)',
      label: (cap || tag || 'Fotografía') + (src.length ? '' : ' (imagen ilustrativa)')
    };
  }
}

return Component; });
DC.define('Main', 'tpl-mobile', function () {

class Component extends DCLogic {
  constructor() {
    super(...arguments);
    this.D = this.buildData();
    this.applyData();
    this.scrollEl = null;
    this.state = {
      page: 'home', menu: false, sheet: false, mega: false,
      q: '', cat: 'todas', sort: 'rel', onlyReal: false,
      pid: 'silla-crossback', img: 0, qty: 10,
      list: [],
      f: { tipo: '', fecha: '', ubic: '', prov: 'Santo Domingo', inv: '', nombre: '', tel: '', notas: '' }, folio: '',
      errors: {}, ready: false,
      gcat: 'todas', light: -1, toast: null,
      cf: { nombre: '', tel: '', msg: '' }, cfErr: {}, cfReady: false
    };
  }
  componentDidUpdate(pp, ps) {
    if (ps.page !== this.state.page || ps.pid !== this.state.pid) {
      if (this.scrollEl) this.scrollEl.scrollTop = 0;
      else { try { window.scrollTo(0, 0); } catch (err) {} }
    }
  }
  componentWillUnmount() { clearTimeout(this.tt); }
  buildData() {
    const IMG = {
      tiffany: 'img:montaje-tiffany-turquesa', salon: 'img:salon-jiro',
      sillas: 'img:sillas-crossback-ghost-jardin', buffet: 'img:buffet-chafing-piscina',
      logo: 'img:logo-eventos-jiro', mesaBlanca: 'img:mesa-redonda-plegable-blanca',
      mesaMadera: 'img:mesa-redonda-madera', imperial: 'img:mesa-imperial-playa',
      boho: 'img:decoracion-boho', fundas: 'img:fundas-lazos-azul',
      salonAzul: 'img:salon-jiro-sillas-azules', verdeDorado: 'img:mesa-verde-dorado', lavanda: 'img:toldo-telas-lavanda', jardinLuces: 'img:evento-jardin-luces',
      cubiertos: 'img:cubiertos-dorados', chargers: 'img:platos-presentacion-dorados', vajillaDorada: 'img:vajilla-borde-dorado', copasDoradas: 'img:copas-doradas',
      mantelDorado: 'img:mantel-satin-dorado', tul: 'img:lazos-tul-sillas-tiffany', logoTag: 'img:detalle-logo-jiro', floral: 'img:vajilla-floral-mesa-madera'
    };
    const P = (id, n, c, d, p, o) => Object.assign({ id: id, n: n, c: c, d: d, p: p, u: 'por unidad', img: '', pos: '50% 50%', z: 1, ico: 'silla', tag: 'demo', stock: '', min: 1, feat: false, hidden: false }, o || {});
    const products = [
      P('silla-crossback', 'Silla Crossback', 'mobiliario', 'Respaldo en X de estilo rústico elegante, en acabado blanco. Ideal para bodas, jardines y montajes en villas.', 150, { img: IMG.sillas, pos: '16% 64%', z: 2, tag: 'real', stock: '50 unidades en inventario', feat: true, min: 10 }),
      P('silla-ghost', 'Silla Ghost (Iglú) acrílica', 'mobiliario', 'Silla transparente de policarbonato que aporta un toque moderno y ligero a cualquier mesa.', 175, { img: IMG.sillas, pos: '50% 64%', z: 2, tag: 'real', stock: '40 unidades en inventario', feat: true, min: 10 }),
      P('silla-jardin', 'Silla de jardín blanca', 'mobiliario', 'Silla plegable de resina blanca, cómoda y versátil para ceremonias al aire libre y recepciones.', 90, { img: IMG.sillas, pos: '84% 64%', z: 2, tag: 'real', stock: '40 unidades en inventario', min: 10 }),
      P('silla-tiffany', 'Silla Tiffany', 'mobiliario', 'La silla clásica de banquetes y bodas, con cojín. Elegancia atemporal para cualquier montaje.', 95, { img: IMG.tiffany, pos: '22% 80%', z: 1.7, tag: 'real', feat: true, min: 10 }),
      P('silla-banquete', 'Silla de banquete azul', 'mobiliario', 'Silla acolchada con estructura plateada, cómoda para conferencias, graduaciones y cenas de gala.', 120, { img: IMG.salonAzul, pos: '50% 86%', z: 1.6, tag: 'real', min: 10, feat: true }),
      P('silla-plegable', 'Silla plegable de metal', 'mobiliario', 'Práctica y resistente para conferencias, actividades y eventos de gran capacidad.', 45, { ico: 'silla', min: 10 }),
      P('mesa-redonda-blanca', 'Mesa redonda plegable', 'mobiliario', 'Mesa de banquete de superficie blanca y patas plegables, lista para vestir con mantelería.', 350, { img: IMG.mesaBlanca, tag: 'real', feat: true }),
      P('mesa-redonda-madera', 'Mesa redonda de madera', 'mobiliario', 'Superficie de madera con estructura metálica plegable, para montajes con o sin mantel.', 450, { img: IMG.mesaMadera, pos: '50% 40%', tag: 'ref' }),
      P('mesa-rectangular', 'Mesa rectangular', 'mobiliario', 'Mesa de 2.40 m para buffet, mesa principal o montajes de conferencia.', 400, { ico: 'mesa' }),
      P('mesa-imperial', 'Mesa imperial vestida', 'mobiliario', 'Mesas unidas en una sola línea con mantel y centros: el montaje protagonista de bodas y cenas.', 2500, { u: 'por tramo de 8 personas', img: IMG.imperial, pos: '55% 50%', tag: 'real', feat: true }),
      P('mesa-madera', 'Mesa de madera rústica', 'mobiliario', 'Madera natural para montajes campestres y bohemios, sin necesidad de mantel.', 1200, { img: IMG.floral, pos: '50% 55%', z: 1, tag: 'ref' }),
      P('mesa-coctel', 'Mesa alta tipo cóctel', 'mobiliario', 'Mesa alta con funda ajustada para recepciones, cócteles y networking.', 450, { ico: 'mesa' }),
      P('sofa', 'Sofá para eventos', 'mobiliario', 'Sofá tapizado de tres plazas para zonas de descanso, fotos o mesa de novios.', 3500, { ico: 'sofa' }),
      P('lounge', 'Mobiliario lounge', 'mobiliario', 'Sofá, butacas y mesa de centro para crear áreas lounge con estilo.', 6500, { u: 'por set', ico: 'sofa' }),
      P('mantel-dorado', 'Mantel de satín dorado', 'decoracion', 'Mantelería dorada con caída al piso para mesas de gala, mesa principal y escenarios.', 450, { img: IMG.mantelDorado, pos: '50% 70%', tag: 'ref', feat: true }),
      P('mantel', 'Mantel de satín', 'decoracion', 'Mantelería con caída al piso en varios colores, como el turquesa de este montaje.', 300, { img: IMG.tiffany, pos: '50% 62%', z: 1.5, tag: 'real', feat: true }),
      P('camino', 'Camino de mesa', 'decoracion', 'Caminos de satín, lino o yute que aportan textura y color, como el verde con borde dorado de este montaje.', 150, { img: IMG.verdeDorado, pos: '50% 50%', z: 1.5, tag: 'ref' }),
      P('fundas', 'Fundas para sillas', 'decoracion', 'Fundas blancas ajustables que visten la silla y unifican todo el montaje.', 80, { img: IMG.fundas, pos: '30% 75%', z: 1.4, tag: 'real', min: 10 }),
      P('lazos', 'Lazos de tul para sillas', 'decoracion', 'Caídas de tul con flores para el respaldo de las sillas, en el color de tu evento.', 120, { img: IMG.tul, pos: '50% 45%', tag: 'ref', min: 10 }),
      P('lazos-satin', 'Lazos de satín', 'decoracion', 'Lazos de satín para complementar las fundas de las sillas.', 40, { img: IMG.fundas, pos: '55% 85%', z: 1.9, tag: 'real', min: 10 }),
      P('centros', 'Centros de mesa altos', 'decoracion', 'Arreglos altos sobre base de cristal que elevan la mirada y llenan el salón.', 1500, { img: IMG.tiffany, pos: '48% 18%', z: 1.8, tag: 'real', feat: true }),
      P('arreglos', 'Arreglos florales', 'decoracion', 'Composiciones con flores y pampas a la medida de tu paleta y temática.', 2200, { img: IMG.boho, pos: '50% 35%', z: 1.4, tag: 'real' }),
      P('candelabros', 'Velas y candelabros', 'decoracion', 'Velas en cristal y candelabros para mesas de gala y cenas íntimas.', 250, { img: IMG.verdeDorado, pos: '55% 22%', z: 2, tag: 'ref' }),
      P('bases', 'Bases decorativas', 'decoracion', 'Bases y pedestales dorados para centros de mesa, pasteles y arreglos.', 600, { ico: 'flor' }),
      P('copa-dorada', 'Copa dorada labrada', 'cristaleria', 'Copa de tallo dorado con relieve para brindis y mesas de lujo.', 75, { img: IMG.copasDoradas, pos: '50% 40%', tag: 'ref', min: 10, feat: true }),
      P('copa-vino', 'Copa de cristal', 'cristaleria', 'Copa de cristal transparente de tallo largo para vino o agua.', 35, { img: IMG.floral, pos: '72% 18%', z: 1.8, tag: 'ref', min: 24 }),
      P('copa-champan', 'Copa de champán', 'cristaleria', 'Copa flauta para brindis y recepciones.', 35, { ico: 'copa', min: 24 }),
      P('vasos', 'Vasos de cristal', 'cristaleria', 'Vasos para agua, jugos y cócteles.', 25, { ico: 'copa', min: 24 }),
      P('plato-presentacion', 'Plato de presentación dorado', 'cristaleria', 'Bajo plato dorado texturizado que enmarca cada puesto y eleva la mesa.', 60, { img: IMG.chargers, pos: '50% 40%', tag: 'ref', feat: true, min: 10 }),
      P('vajilla', 'Vajilla con borde dorado', 'cristaleria', 'Plato blanco con filo dorado por comensal, ideal con cubiertos dorados.', 120, { u: 'por puesto', img: IMG.vajillaDorada, pos: '50% 50%', tag: 'ref', min: 10 }),
      P('vajilla-floral', 'Vajilla floral verde', 'cristaleria', 'Plato llano y de pan con estampado floral verde para montajes campestres.', 150, { u: 'por puesto', img: IMG.floral, pos: '50% 50%', z: 1.2, tag: 'ref', min: 10 }),
      P('cubiertos', 'Cubiertos dorados', 'cristaleria', 'Tenedor, cuchillo y cuchara dorados con mango labrado, por comensal.', 75, { u: 'por puesto', img: IMG.cubiertos, pos: '50% 50%', tag: 'ref', min: 10, feat: true }),
      P('jarras', 'Jarras y accesorios', 'cristaleria', 'Jarras de cristal, hieleras y bandejas para el servicio de mesa.', 150, { ico: 'copa' }),
      P('chafing', 'Chafing dish', 'buffet', 'Calentador de acero inoxidable con tapa para mantener los alimentos a temperatura.', 900, { img: IMG.buffet, pos: '62% 22%', z: 1.9, tag: 'real', feat: true }),
      P('mesa-buffet', 'Mesa de buffet vestida', 'buffet', 'Mesa con mantel negro ajustado, lista para el montaje de buffet.', 800, { img: IMG.buffet, pos: '60% 32%', z: 1.3, tag: 'real' }),
      P('bandejas', 'Bandejas de buffet', 'buffet', 'Bandejas de acero y espejo para servir pasapalos y postres.', 200, { ico: 'plato' }),
      P('dispensador', 'Dispensador de bebidas', 'buffet', 'Dispensador de cristal con grifo para jugos, agua saborizada y limonadas.', 650, { ico: 'copa' }),
      P('estacion', 'Estación gastronómica', 'buffet', 'Estación temática para carving, pastas o postres, con montaje y decoración.', 4500, { ico: 'buffet' }),
      P('equipos-servicio', 'Equipos de servicio', 'buffet', 'Pinzas, cucharones, soportes y utensilios para un buffet completo.', 300, { u: 'por set', ico: 'buffet' }),
      P('carpa', 'Carpa para eventos', 'estructuras', 'Estructura con lona blanca para recepciones al aire libre.', 15000, { ico: 'carpa' }),
      P('toldo', 'Toldo con telas decorativas', 'estructuras', 'Toldo vestido con caídas de tela para ceremonias y recepciones al aire libre.', 8500, { img: IMG.lavanda, pos: '50% 35%', tag: 'ref', feat: true }),
      P('pista', 'Pista de baile', 'estructuras', 'Piso modular de alto brillo para la pista principal.', 900, { u: 'por m²', ico: 'luz' }),
      P('tarima', 'Tarima', 'estructuras', 'Tarima modular con faldón para mesa principal, orquesta o discursos.', 650, { u: 'por m²', ico: 'carpa' }),
      P('arco', 'Arco decorativo', 'estructuras', 'Arco para ceremonias con telas y flores: el punto focal de bodas y fotos.', 6500, { img: IMG.boho, pos: '50% 10%', z: 1.6, tag: 'real', feat: true }),
      P('backdrop', 'Backdrop', 'estructuras', 'Fondo decorativo personalizado para mesa principal y zona de fotos.', 5500, { ico: 'arco' }),
      P('columnas', 'Columnas decorativas', 'estructuras', 'Columnas para enmarcar entradas, pasillos y mesas principales.', 1200, { ico: 'arco' }),
      P('iluminacion', 'Iluminación ambiental', 'estructuras', 'Bolas de espejo, luces de color y telas para crear atmósfera de fiesta.', 2500, { u: 'por set', img: IMG.jardinLuces, pos: '50% 30%', tag: 'ref' }),
      P('salon', 'Salón de eventos Eventos Jiro (hasta 110 personas)', 'salon', 'Alquiler del salón para celebraciones sociales y empresariales.', 0, { u: 'por evento', img: IMG.salonAzul, tag: 'real', hidden: true })
    ];
    return {
      IMG: IMG,
      WA1: '18098474966', WA2: '18493770100',
      products: products,
      tags: { real: 'Foto real', ref: 'Imagen de referencia', demo: 'Imagen ilustrativa' },
      cats: [
        { id: 'mobiliario', label: 'Mobiliario', img: IMG.tiffany, pos: '50% 75%', z: 1 },
        { id: 'decoracion', label: 'Mantelería y decoración', img: IMG.verdeDorado, pos: '50% 50%', z: 1 },
        { id: 'cristaleria', label: 'Cristalería y vajillas', img: IMG.copasDoradas, pos: '50% 40%', z: 1 },
        { id: 'buffet', label: 'Buffet y equipos', img: IMG.buffet, pos: '60% 30%', z: 1.2 },
        { id: 'estructuras', label: 'Estructuras y equipamiento', img: IMG.lavanda, pos: '50% 40%', z: 1 }
      ],
      services: [
        { t: 'Bodas y ceremonias', img: IMG.lavanda, pos: '50% 50%', tipo: 'Boda', d: 'Ceremonias y recepciones con mesas imperiales, sillas, mantelería, arcos y decoración floral.' },
        { t: 'Cumpleaños y celebraciones', img: IMG.fundas, pos: '50% 60%', tipo: 'Cumpleaños', d: 'Mesas vestidas, sillas con fundas y lazos, centros y ambientación en los colores de tu fiesta.' },
        { t: 'Eventos corporativos', img: IMG.salonAzul, pos: '50% 45%', tipo: 'Evento corporativo', d: 'Conferencias, lanzamientos y cenas de empresa con un montaje ordenado, puntual y elegante.' },
        { t: 'Decoración y ambientación', img: IMG.boho, pos: '50% 45%', tipo: 'Decoración', d: 'Flores, telas, iluminación y detalles que convierten cualquier espacio en un escenario.' },
        { t: 'Alquiler de mobiliario', img: IMG.sillas, pos: '50% 58%', tipo: 'Alquiler de mobiliario', d: 'Sillas Crossback, Ghost, de jardín y Tiffany, mesas redondas, imperiales y mobiliario lounge.' },
        { t: 'Buffet y equipamiento gastronómico', img: IMG.buffet, pos: '55% 40%', tipo: 'Buffet', d: 'Chafing dishes, mesas de buffet, platos de presentación, cristalería y vajillas para tu servicio.' }
      ],
      gallery: [
        { c: 'bodas', t: 'Recepción con telas lavanda y mesas redondas', img: IMG.lavanda, tag: 'Imagen de referencia', ico: '' },
        { c: 'especiales', t: 'Mesa imperial frente al mar', img: IMG.imperial, tag: 'Foto real', ico: '' },
        { c: 'decoracion', t: 'Mesa negra con camino verde y platos dorados', img: IMG.verdeDorado, tag: 'Imagen de referencia', ico: '' },
        { c: 'decoracion', t: 'Ambientación bohemia con pampas y arco de telas', img: IMG.boho, tag: 'Foto real', ico: '' },
        { c: 'empresariales', t: 'Salón Eventos Jiro con sillas de banquete', img: IMG.salonAzul, tag: 'Foto real', ico: '' },
        { c: 'bodas', t: 'Montaje con sillas Tiffany y mantelería turquesa', img: IMG.tiffany, tag: 'Foto real', ico: '' },
        { c: 'especiales', t: 'Fiesta en jardín con bolas de espejo', img: IMG.jardinLuces, tag: 'Imagen de referencia', ico: '' },
        { c: 'empresariales', t: 'Mesa de gala con mantel de satín dorado', img: IMG.mantelDorado, tag: 'Imagen de referencia', ico: '' },
        { c: 'buffet', t: 'Buffet junto a la piscina, mesa negra y dorada', img: IMG.buffet, tag: 'Foto real', ico: '' },
        { c: 'bodas', t: 'Sillas Tiffany con caídas de tul y flores', img: IMG.tul, tag: 'Imagen de referencia', ico: '' },
        { c: 'mesas', t: 'Vajilla floral sobre mesa de madera', img: IMG.floral, tag: 'Imagen de referencia', ico: '' },
        { c: 'decoracion', t: 'Detalle personalizado Eventos Jiro', img: IMG.logoTag, tag: 'Foto real', ico: '' },
        { c: 'cumple', t: 'Sillas con fundas blancas y lazos azul rey', img: IMG.fundas, tag: 'Foto real', ico: '' },
        { c: 'especiales', t: 'Ceremonia en el salón Eventos Jiro', img: IMG.salon, tag: 'Foto real', ico: '' },
        { c: 'mesas', t: 'Sillas Crossback, Ghost y de jardín', img: IMG.sillas, tag: 'Foto real', ico: '' },
        { c: 'mesas', t: 'Cubiertos dorados sobre vajilla de filo dorado', img: IMG.cubiertos, tag: 'Imagen de referencia', ico: '' }
      ],
      gcats: [
        { id: 'todas', l: 'Todas' }, { id: 'bodas', l: 'Bodas' }, { id: 'empresariales', l: 'Eventos empresariales' }, { id: 'cumple', l: 'Cumpleaños' },
        { id: 'especiales', l: 'Montajes especiales' }, { id: 'decoracion', l: 'Decoración' }, { id: 'buffet', l: 'Buffet' }, { id: 'mesas', l: 'Mesas y sillas' }
      ],
      steps: [
        { num: '01', t: 'Explora el catálogo', d: 'Mobiliario, mantelería, cristalería, buffet y estructuras en un solo lugar.' },
        { num: '02', t: 'Arma tu lista', d: 'Agrega productos y ajusta las cantidades que necesitas.' },
        { num: '03', t: 'Cuéntanos tu evento', d: 'Fecha, ubicación y tipo de celebración.' },
        { num: '04', t: 'Envía por WhatsApp', d: 'Te respondemos con disponibilidad y precio final.' }
      ],
      tipos: ['Boda', 'Cumpleaños', 'Quinceañero', 'Baby shower', 'Graduación', 'Evento corporativo', 'Cena privada', 'Decoración', 'Alquiler de mobiliario', 'Buffet', 'Otro']
    };
  }
  applyData() {
    // Datos editables desde el panel (Pages CMS): data/catalogo.json, data/galeria.json, data/sitio.json
    const X = window.JIRO_DATA || {}, D = this.D;
    const clean = s => s ? String(s).trim().replace(/^\//, '') : '';
    const slug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (X.catalogo && Array.isArray(X.catalogo.productos) && X.catalogo.productos.length) {
      const seen = {};
      D.products = X.catalogo.productos.filter(q => q && q.nombre).map((q, i) => {
        let id = q.id || slug(q.nombre) || ('p' + i); if (seen[id]) id = id + '-' + i; seen[id] = 1;
        const foto = clean(q.foto);
        return { id: id, n: String(q.nombre), c: q.categoria || 'mobiliario', d: q.descripcion || '', p: Number(q.precio) || 0, u: q.unidad || 'por unidad',
          img: foto, pos: q.encuadre || '50% 50%', z: Number(q.zoom) || 1, ico: q.icono || 'silla', tag: foto ? (q.tipo_foto === 'ref' ? 'ref' : 'real') : 'demo',
          stock: q.inventario || '', min: Math.max(1, parseInt(q.minimo, 10) || 1), feat: !!q.destacado, hidden: !!q.oculto };
      });
    }
    if (X.galeria && Array.isArray(X.galeria.fotos) && X.galeria.fotos.filter(g => g && g.foto).length) {
      D.gallery = X.galeria.fotos.filter(g => g && g.foto).map(g => ({ c: g.categoria || 'especiales', t: g.titulo || '', img: clean(g.foto), tag: g.etiqueta || 'Foto real', ico: '' }));
    }
    if (X.sitio) { if (X.sitio.horario) D.horario = String(X.sitio.horario); if (X.sitio.ubicacion) D.ubicacion = String(X.sitio.ubicacion); }
  }
  norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  money(n) { return 'RD$ ' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  dmy(iso) { if (!iso) return '—'; const a = String(iso).split('-'); return a.length === 3 ? a[2] + '/' + a[1] + '/' + a[0] : iso; }
  prod(id) { return this.D.products.find(x => x.id === id) || this.D.products[0]; }
  catLabel(id) { const c = this.D.cats.find(x => x.id === id); return c ? c.label : 'Salón'; }
  wa(msg, num) { return 'https://wa.me/' + (num || this.D.WA1) + '?text=' + encodeURIComponent(msg); }
  go(page, extra) { this.setState(Object.assign({ page: page, menu: false, sheet: false, mega: false, light: -1 }, extra || {})); }
  openP(id) { const p = this.prod(id); this.go('detalle', { pid: id, img: 0, qty: p.min }); }
  notify(msg, action) { clearTimeout(this.tt); this.setState({ toast: { msg: msg, action: action || null } }); this.tt = setTimeout(() => this.setState({ toast: null }), 2800); }
  add(id, qty) {
    const p = this.prod(id); const n = Math.max(1, parseInt(qty, 10) || 1);
    const list = this.state.list.slice(); const i = list.findIndex(x => x.id === id);
    if (i >= 0) list[i] = { id: id, qty: list[i].qty + n }; else list.push({ id: id, qty: n });
    this.setState({ list: list, ready: false });
    this.notify(n + ' × ' + p.n + ' agregado a tu cotización', 'list');
  }
  setQty(id, v) { const n = Math.max(1, Math.min(9999, parseInt(v, 10) || 1)); this.setState({ list: this.state.list.map(x => x.id === id ? { id: id, qty: n } : x), ready: false }); }
  removeItem(id) { const p = this.prod(id); this.setState({ list: this.state.list.filter(x => x.id !== id), ready: false }); this.notify(p.n + ' se quitó de tu cotización'); }
  filtered() {
    const s = this.state, q = this.norm(s.q.trim());
    const list = this.D.products.filter(p => !p.hidden && (s.cat === 'todas' || p.c === s.cat) && (!s.onlyReal || p.tag === 'real') && (!q || this.norm(p.n + ' ' + p.d + ' ' + this.catLabel(p.c)).indexOf(q) >= 0));
    if (s.sort === 'asc') list.sort((a, b) => a.p - b.p);
    else if (s.sort === 'desc') list.sort((a, b) => b.p - a.p);
    else if (s.sort === 'name') list.sort((a, b) => a.n.localeCompare(b.n, 'es'));
    else list.sort((a, b) => (b.tag === 'real' ? 2 : b.tag === 'ref' ? 1 : 0) - (a.tag === 'real' ? 2 : a.tag === 'ref' ? 1 : 0));
    return list;
  }
  gvm(i) { const g = this.D.gallery[i] || this.D.gallery[0] || { t: '', img: '' }; return { t: g.t, img: g.img, open: () => this.go('galeria', { gcat: 'todas', light: i }) }; }
  askMsg(p) { return 'Hola EVENTOS JIRO, quiero consultar la disponibilidad de: ' + p.n + (this.state.f.fecha ? ' para el ' + this.dmy(this.state.f.fecha) : '') + '.'; }
  vm(p) {
    const inList = !!this.state.list.find(x => x.id === p.id);
    return {
      id: p.id, n: p.n, cl: this.catLabel(p.c), d: p.d, u: p.u, img: p.img, pos: p.pos, z: p.z, ico: p.ico,
      tag: this.D.tags[p.tag], isDemo: p.tag === 'demo', stock: p.stock, hasStock: !!p.stock,
      price: p.p ? 'Desde ' + this.money(p.p) : 'Precio a consultar', addL: inList ? 'En tu cotización' : 'Agregar a cotización',
      addCls: inList ? '' : 'gbtn', addBg: inList ? '#171717' : '#D4AF37', addFg: inList ? '#F5D77B' : '#080808',
      open: () => this.openP(p.id), add: () => this.add(p.id, p.min), ask: this.wa(this.askMsg(p))
    };
  }
  quoteMsg() {
    const s = this.state, f = s.f;
    const lines = s.list.map(x => { const p = this.prod(x.id); return '• ' + x.qty + ' × ' + p.n + ' (' + p.u + ')'; });
    return 'Hola EVENTOS JIRO, quiero solicitar una cotización.\n\n' +
      (lines.length ? 'Productos:\n' + lines.join('\n') + '\n\n' : '') +
      'Tipo de celebración: ' + (f.tipo || '—') + '\nFecha del evento: ' + this.dmy(f.fecha) + '\nUbicación: ' + f.ubic + ', ' + f.prov +
      (f.inv ? '\nInvitados aproximados: ' + f.inv : '') + '\nNombre: ' + f.nombre + (f.tel ? '\nWhatsApp: ' + f.tel : '') + (f.notas ? '\nComentarios: ' + f.notas : '') + (s.folio ? '\n\nFolio: ' + s.folio : '');
  }
  setF(k, v) { const f = Object.assign({}, this.state.f); f[k] = v; const e = Object.assign({}, this.state.errors); delete e[k]; delete e.items; this.setState({ f: f, errors: e, ready: false }); }
  prepare(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    const s = this.state, f = s.f, e = {};
    if (!s.list.length && !f.notas.trim()) e.items = 'Agrega al menos un producto o describe lo que necesitas en comentarios.';
    if (!f.tipo) e.tipo = 'Elige el tipo de celebración.';
    if (!f.fecha) e.fecha = 'Indica la fecha del evento.';
    else if (f.fecha < new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10)) e.fecha = 'La fecha debe ser a partir de hoy.';
    if (!f.ubic.trim()) e.ubic = 'Indica el lugar o sector del evento.';
    if (!f.nombre.trim()) e.nombre = 'Escribe tu nombre.';
    if (String(f.tel || '').replace(/\D/g, '').length < 10) e.tel = 'Escribe tu WhatsApp de 10 dígitos, ej. 809 000 0000.';
    if (Object.keys(e).length) { this.setState({ errors: e, ready: false }); this.notify('Revisa los campos marcados'); return; }
    this.setState({ errors: {}, ready: true });
    this.notify('Tu solicitud está lista para enviar');
    this.saveQuote();
  }
  saveQuote() {
    // Guarda la cotización en el panel (Supabase). Si falla, el envío por WhatsApp funciona igual.
    const S = window.JIRO_SB; if (!S || !window.fetch) return;
    const s = this.state, f = s.f;
    const p = { nombre: f.nombre.trim(), telefono: f.tel, tipo_evento: f.tipo, fecha_evento: f.fecha, provincia: f.prov, lugar: f.ubic, invitados: String(f.inv || '').replace(/\D/g, '').slice(0, 6), comentarios: f.notas, items: s.list.map(x => ({ producto_id: x.id, cantidad: x.qty })) };
    const sig = JSON.stringify(p);
    if (sig === this.lastSig && s.folio) return;
    this.lastSig = sig;
    fetch(S.url + '/rest/v1/rpc/crear_cotizacion', { method: 'POST', headers: { apikey: S.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p: p }) })
      .then(r => r.ok ? r.json() : null).then(folio => { if (folio) this.setState({ folio: String(folio) }); }).catch(() => {});
  }
  renderVals() {
    const s = this.state, D = this.D, IMG = D.IMG;
    const page = s.page;
    const chip = on => on ? { bg: '#D4AF37', fg: '#080808', bd: '#D4AF37' } : { bg: 'transparent', fg: '#171717', bd: '#D8CFB8' };
    const chipD = on => on ? { bg: '#D4AF37', fg: '#080808', bd: '#D4AF37' } : { bg: 'transparent', fg: '#FAF8F3', bd: '#3A3426' };
    const list = this.filtered();
    const visible = D.products.filter(p => !p.hidden);
    const catChips = [{ id: 'todas', label: 'Todo' }].concat(D.cats).map(x => Object.assign({ label: x.label, on: s.cat === x.id, pick: () => this.setState({ cat: x.id }) }, chip(s.cat === x.id)));

    const P = this.prod(s.pid);
    const montage = { mobiliario: IMG.tiffany, decoracion: IMG.boho, cristaleria: IMG.buffet, buffet: IMG.buffet, estructuras: IMG.imperial, salon: IMG.salon }[P.c];
    const views = [{ src: P.img, pos: P.pos, z: P.z, ico: P.ico, tag: D.tags[P.tag], cap: P.n }, { src: montage, pos: '50% 50%', z: 1, ico: P.ico, tag: 'Foto real', cap: 'Montaje de referencia' }];
    const v = views[s.img] || views[0];
    const dt = Object.assign(this.vm(P), {
      main: v, thumbs: views.map((x, i) => Object.assign({}, x, { on: i === s.img, bd: i === s.img ? '#D4AF37' : 'transparent', pick: () => this.setState({ img: i }) })),
      min: P.min, tagNote: P.tag === 'demo' ? 'Producto de demostración: imagen ilustrativa, no forma parte del inventario confirmado.' : (P.tag === 'ref' ? 'Imagen de referencia del modelo. Confirma acabado y disponibilidad por WhatsApp.' : 'Fotografía real de Eventos Jiro.'),
      ref: P.p ? 'Referencia: ' + this.money(P.p * (parseInt(s.qty, 10) || 0)) : 'Precio a consultar'
    });
    const related = visible.filter(x => x.c === P.c && x.id !== P.id).slice(0, 6).map(x => this.vm(x));

    const lines = s.list.map(x => {
      const p = this.prod(x.id);
      return { n: p.n, img: p.img, pos: p.pos, z: p.z, ico: p.ico, qty: x.qty, unit: p.p ? this.money(p.p) + ' ' + p.u : 'Precio a consultar', total: p.p ? this.money(p.p * x.qty) : 'A consultar',
        open: () => p.hidden ? this.go('salon') : this.openP(p.id), remove: () => this.removeItem(p.id), inc: () => this.setQty(p.id, x.qty + 1), dec: () => this.setQty(p.id, x.qty - 1), onQty: e => this.setQty(p.id, e.target.value) };
    });
    const refTotal = s.list.reduce((a, x) => a + this.prod(x.id).p * x.qty, 0);
    const pieces = s.list.reduce((a, x) => a + x.qty, 0);
    const er = s.errors; const bdc = k => er[k] ? '#B3261E' : '#D8CFB8';
    const on = {}; ['tipo', 'fecha', 'ubic', 'prov', 'inv', 'nombre', 'tel', 'notas'].forEach(k => { on[k] = e => this.setF(k, e.target.value); });

    const gl = D.gallery.filter(g => s.gcat === 'todas' || g.c === s.gcat);
    const gcl = id => (D.gcats.find(g => g.id === id) || {}).l || '';
    const gItems = gl.map((g, i) => ({ t: g.t, img: g.img, ico: g.ico || 'flor', tag: g.tag, cl: gcl(g.c), h: (i % 3 === 0 ? 250 : 180) + 'px', hd: (i % 3 === 0 ? 420 : 300) + 'px', open: () => this.setState({ light: i }) }));
    const lb = s.light >= 0 && s.light < gl.length ? gl[s.light] : null;

    const cf = s.cf, cfe = s.cfErr;
    const cfMsg = 'Hola EVENTOS JIRO, mi nombre es ' + cf.nombre + (cf.tel ? ' (tel. ' + cf.tel + ')' : '') + '.\n' + cf.msg;

    const NAV = [['home', 'Inicio'], ['servicios', 'Servicios'], ['catalogo', 'Catálogo'], ['galeria', 'Galería'], ['salon', 'Nuestro salón'], ['nosotros', 'Nosotros'], ['contacto', 'Contacto']];
    const cur = id => page === id || (id === 'catalogo' && page === 'detalle');
    const tabDefs = [['home', 'Inicio'], ['catalogo', 'Catálogo'], ['cotizacion', 'Cotización'], ['galeria', 'Galería'], ['contacto', 'Contacto']];
    const horario = this.D.horario || this.props.horario || 'Lunes a sábado · [hora de apertura] – [hora de cierre]';
    const ubicacion = this.D.ubicacion || this.props.ubicacion || '[Sector y ciudad] · República Dominicana';

    return {
      setScroll: el => { this.scrollEl = el; },
      IMG: IMG, horario: horario, ubicacion: ubicacion,
      isHome: page === 'home', isServicios: page === 'servicios', isCatalogo: page === 'catalogo', isDetalle: page === 'detalle', isCotizacion: page === 'cotizacion', isGaleria: page === 'galeria', isSalon: page === 'salon', isNosotros: page === 'nosotros', isContacto: page === 'contacto',
      goHome: () => this.go('home'), goServicios: () => this.go('servicios'), goCatalogo: () => this.go('catalogo'), goCotizacion: () => this.go('cotizacion'), goGaleria: () => this.go('galeria'), goSalon: () => this.go('salon'), goNosotros: () => this.go('nosotros'), goContacto: () => this.go('contacto'),
      menu: s.menu, openMenu: () => this.setState({ menu: true }), closeMenu: () => this.setState({ menu: false }),
      navItems: NAV.map(n => ({ label: n[1], cur: cur(n[0]) ? 'page' : 'false', color: cur(n[0]) ? '#D4AF37' : '#FAF8F3', go: () => this.go(n[0]) })),
      navDesk: NAV.map(n => ({ label: n[1], cur: cur(n[0]) ? 'page' : 'false', color: cur(n[0]) ? '#D4AF37' : '#EDE6D6', bar: cur(n[0]) ? '#D4AF37' : 'transparent', go: () => this.go(n[0]) })),
      tabs: tabDefs.map(t => ({ label: t[1], cur: cur(t[0]) ? 'page' : 'false', color: cur(t[0]) ? '#D4AF37' : '#A39B88', go: () => this.go(t[0]), isHome: t[0] === 'home', isCat: t[0] === 'catalogo', isCot: t[0] === 'cotizacion', isGal: t[0] === 'galeria', isCon: t[0] === 'contacto', badge: t[0] === 'cotizacion' && s.list.length > 0 })),
      listN: s.list.length, hasList: s.list.length > 0, listEmpty: s.list.length === 0,
      waGeneral: this.wa('Hola EVENTOS JIRO, quiero información para organizar un evento.'),
      waGeneral2: this.wa('Hola EVENTOS JIRO, quiero información para organizar un evento.', D.WA2),
      waSalon: this.wa('Hola EVENTOS JIRO, quiero información sobre el salón de eventos (capacidad 110 personas)' + (s.f.fecha ? ' para el ' + this.dmy(s.f.fecha) : '') + '.'),
      addSalon: () => { if (!s.list.find(x => x.id === 'salon')) this.add('salon', 1); this.go('cotizacion'); },

      q: s.q, hasQ: s.q.length > 0, onQ: e => this.setState({ q: e.target.value }), clearQ: () => this.setState({ q: '' }),
      doSearch: e => { e.preventDefault(); this.go('catalogo'); },
      services: D.services.map(x => ({ t: x.t, d: x.d, img: x.img, pos: x.pos, ask: this.wa('Hola EVENTOS JIRO, quiero información sobre ' + x.t.toLowerCase() + '.'), cot: () => { this.setF('tipo', x.tipo); this.go('cotizacion'); } })),
      homeCats: D.cats.map(x => ({ label: x.label, img: x.img, pos: x.pos, z: x.z, count: visible.filter(p => p.c === x.id).length + ' productos', pick: () => this.go('catalogo', { cat: x.id }) })),
      featured: visible.filter(p => p.feat).slice(0, 8).map(p => this.vm(p)),
      g0: this.gvm(0), g1: this.gvm(1), g2: this.gvm(2), g3: this.gvm(3),
      steps: D.steps, totalProducts: visible.length,
      homeGallery: D.gallery.slice(0, 5).map((g, i) => ({ t: g.t, img: g.img, tag: g.tag, h: (i === 0 ? 260 : 170) + 'px', open: () => this.go('galeria', { gcat: 'todas', light: i }) })),

      catChips: catChips, catChipsD: [{ id: 'todas', label: 'Todo el catálogo' }].concat(D.cats).map(x => ({ label: x.label, count: x.id === 'todas' ? visible.length : visible.filter(p => p.c === x.id).length, on: s.cat === x.id, bg: s.cat === x.id ? '#080808' : 'transparent', fg: s.cat === x.id ? '#F5D77B' : '#171717', pick: () => this.setState({ cat: x.id }) })),
      results: list.map(p => this.vm(p)), hasResults: list.length > 0, noResults: list.length === 0, resultCount: list.length,
      resultText: list.length + (list.length === 1 ? ' producto' : ' productos') + (s.cat === 'todas' ? '' : ' en ' + this.catLabel(s.cat)),
      sort: s.sort, onSort: e => this.setState({ sort: e.target.value }),
      onlyReal: s.onlyReal, onReal: e => this.setState({ onlyReal: e.target.checked }),
      sheet: s.sheet, openSheet: () => this.setState({ sheet: true }), closeSheet: () => this.setState({ sheet: false }),
      clearAll: () => this.setState({ q: '', cat: 'todas', onlyReal: false, sort: 'rel' }),
      filterBtn: (s.cat !== 'todas' || s.onlyReal) ? 'Filtros activos' : 'Filtros',

      dt: dt, related: related, qty: s.qty,
      onQty: e => this.setState({ qty: e.target.value }),
      qtyInc: () => this.setState({ qty: (parseInt(s.qty, 10) || 0) + 1 }),
      qtyDec: () => this.setState({ qty: Math.max(1, (parseInt(s.qty, 10) || 1) - 1) }),
      addDetail: () => this.add(P.id, s.qty),

      lines: lines, pieces: pieces, refTotal: this.money(refTotal), emptyList: () => { this.setState({ list: [], ready: false }); this.notify('Vaciaste tu lista'); },
      f: s.f, on: on, tipos: D.tipos.map(t => ({ t: t })),
      er: { items: er.items || '', tipo: er.tipo || '', fecha: er.fecha || '', ubic: er.ubic || '', nombre: er.nombre || '', tel: er.tel || '' },
      erB: { items: !!er.items, tipo: !!er.tipo, fecha: !!er.fecha, ubic: !!er.ubic, nombre: !!er.nombre, tel: !!er.tel },
      bd: { tipo: bdc('tipo'), fecha: bdc('fecha'), ubic: bdc('ubic'), nombre: bdc('nombre'), tel: bdc('tel') },
      prepare: e => this.prepare(e), ready: s.ready, notReady: !s.ready,
      waQuote: this.wa(this.quoteMsg()), waQuote2: this.wa(this.quoteMsg(), D.WA2), quotePreview: this.quoteMsg(),
      editQuote: () => this.setState({ ready: false }),

      gChips: D.gcats.map(x => Object.assign({ label: x.l, on: s.gcat === x.id, pick: () => this.setState({ gcat: x.id, light: -1 }) }, chip(s.gcat === x.id))),
      gChipsD: D.gcats.map(x => Object.assign({ label: x.l, on: s.gcat === x.id, pick: () => this.setState({ gcat: x.id, light: -1 }) }, chipD(s.gcat === x.id))),
      gCol1: gItems.filter((g, i) => i % 2 === 0), gCol2: gItems.filter((g, i) => i % 2 === 1),
      g3a: gItems.filter((g, i) => i % 3 === 0), g3b: gItems.filter((g, i) => i % 3 === 1), g3c: gItems.filter((g, i) => i % 3 === 2),
      noGallery: gItems.length === 0,
      hasLight: !!lb, lb: lb ? { t: lb.t, img: lb.img, ico: lb.ico || 'flor', tag: lb.tag, cl: gcl(lb.c), pos: (s.light + 1) + ' / ' + gl.length } : { t: '', img: '', ico: 'flor', tag: '', cl: '', pos: '' },
      closeLight: () => this.setState({ light: -1 }),
      lightPrev: () => this.setState({ light: (s.light - 1 + gl.length) % gl.length }),
      lightNext: () => this.setState({ light: (s.light + 1) % gl.length }),

      cf: cf, cfReady: s.cfReady, cfNotReady: !s.cfReady, cfWa: this.wa(cfMsg),
      cfE: { nombre: cfe.nombre || '', msg: cfe.msg || '', tel: cfe.tel || '' }, cfEB: { nombre: !!cfe.nombre, msg: !!cfe.msg, tel: !!cfe.tel },
      cfBd: { nombre: cfe.nombre ? '#B3261E' : '#D8CFB8', msg: cfe.msg ? '#B3261E' : '#D8CFB8', tel: cfe.tel ? '#B3261E' : '#D8CFB8' },
      onCf: { nombre: e => this.setState({ cf: Object.assign({}, cf, { nombre: e.target.value }), cfReady: false, cfErr: Object.assign({}, cfe, { nombre: '' }) }), tel: e => this.setState({ cf: Object.assign({}, cf, { tel: e.target.value }), cfReady: false, cfErr: Object.assign({}, cfe, { tel: '' }) }), msg: e => this.setState({ cf: Object.assign({}, cf, { msg: e.target.value }), cfReady: false, cfErr: Object.assign({}, cfe, { msg: '' }) }) },
      sendContact: e => {
        e.preventDefault(); const x = {};
        if (!cf.nombre.trim()) x.nombre = 'Escribe tu nombre.';
        if (cf.tel && cf.tel.replace(/\D/g, '').length < 10) x.tel = 'Escribe un teléfono de 10 dígitos.';
        if (!cf.msg.trim()) x.msg = 'Escribe tu mensaje.';
        if (Object.keys(x).length) { this.setState({ cfErr: x, cfReady: false }); return; }
        this.setState({ cfErr: {}, cfReady: true });
      },

      hasToast: !!s.toast, toastMsg: s.toast ? s.toast.msg : '', toastList: !!(s.toast && s.toast.action === 'list')
    };
  }
}


return Component; }, 'tpl-desktop');
(function () {
  var v = '?v=' + Date.now();
  function get(u) { return fetch(u + v, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  var go = function () { DC.mount('Main', document.getElementById('app'), 960); };
  if (!window.fetch) return go();
  var SB = window.JIRO_SB = { url: 'https://adusbvfmfudystdoddfy.supabase.co', key: 'sb_publishable_ho7iA2jyoIzFjHEC9qiZBw_ffmyFV8D' };
  function sb(path) { return fetch(SB.url + '/rest/v1/' + path, { headers: { apikey: SB.key } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  var timeout = new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 6000); });
  Promise.race([Promise.all([sb('productos?select=*&order=orden.asc,nombre.asc'), sb('galeria?select=*&order=orden.asc,id.asc'), sb('sitio?select=horario,ubicacion&id=eq.1')]), timeout])
    .then(function (a) {
      window.JIRO_DATA = {
        catalogo: { productos: a[0].map(function (r) { return { id: r.id, nombre: r.nombre, categoria: r.categoria, descripcion: r.descripcion, precio: Number(r.precio), unidad: r.unidad, foto: r.foto, tipo_foto: r.tipo_foto, encuadre: r.encuadre, zoom: Number(r.zoom), icono: r.icono, inventario: r.inventario_texto, minimo: r.minimo, destacado: r.destacado, oculto: r.oculto }; }) },
        galeria: { fotos: a[1].map(function (r) { return { foto: r.foto, titulo: r.titulo, categoria: r.categoria, etiqueta: r.etiqueta }; }) },
        sitio: a[2][0] || null
      };
    })
    .catch(function () {
      return Promise.all([get('data/catalogo.json'), get('data/galeria.json'), get('data/sitio.json')])
        .then(function (a) { window.JIRO_DATA = { catalogo: a[0], galeria: a[1], sitio: a[2] }; });
    })
    .catch(function () {}).then(go);
})();
