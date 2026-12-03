/* Panel de administración — EVENTOS JIRO
   Supabase: base de datos, usuarios y fotos. */
(function () {
  'use strict';
  var SB_URL = 'https://adusbvfmfudystdoddfy.supabase.co';
  var SB_KEY = 'sb_publishable_ho7iA2jyoIzFjHEC9qiZBw_ffmyFV8D';
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

  var CATS = { mobiliario: 'Mobiliario', decoracion: 'Decoración', cristaleria: 'Cristalería y vajilla', buffet: 'Buffet', estructuras: 'Estructuras', salon: 'Salón' };
  var GCATS = { bodas: 'Bodas', empresariales: 'Empresariales', cumple: 'Cumpleaños', especiales: 'Especiales', decoracion: 'Decoración', buffet: 'Buffet', mesas: 'Mesas' };
  var EST_COT = { nueva: 'Nueva', revision: 'En revisión', enviada: 'Enviada', aprobada: 'Aprobada', rechazada: 'Rechazada' };
  var EST_RES = { pendiente: 'Pendiente', confirmada: 'Confirmada', completada: 'Completada', cancelada: 'Cancelada' };
  var EST_ENT = { programada: 'Programada', ruta: 'En ruta', hecha: 'Hecha' };
  var CANALES = { web: 'Web', whatsapp: 'WhatsApp', llamada: 'Llamada', presencial: 'Presencial', instagram: 'Instagram' };
  var ROLES = { admin: 'Administrador', ventas: 'Ventas', almacen: 'Almacén' };
  var TIPOS = ['Boda', 'Cumpleaños', 'Quinceañero', 'Baby shower', 'Graduación', 'Evento empresarial', 'Bautizo / Comunión', 'Aniversario', 'Cena privada', 'Otro'];
  var VIEWS = [['resumen', 'Resumen'], ['cotizaciones', 'Cotizaciones'], ['reservas', 'Reservas'], ['entregas', 'Entregas'], ['productos', 'Productos e inventario'], ['galeria', 'Galería'], ['clientes', 'Clientes'], ['ajustes', 'Ajustes']];

  var S = { user: null, me: null, view: 'resumen', prods: [], gal: [], cots: [], res: [], admins: [], invs: [], sitio: {}, f: { cot: 'nueva', res: 'activas', q: '', cat: '', day: '', pdate: '' }, edit: null, authTab: 'login', recovery: false };

  /* ---------- utilidades ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
  function money(n) { return 'RD$ ' + num(n).toLocaleString('es-DO', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return iso(new Date()); }
  function addDays(s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); }
  function fd(s, long) { if (!s) return '—'; var d = new Date(String(s).slice(0, 10) + 'T12:00:00'); return d.toLocaleDateString('es-DO', long ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function ago(ts) { var m = Math.round((Date.now() - new Date(ts).getTime()) / 60000); if (m < 1) return 'ahora'; if (m < 60) return 'hace ' + m + ' min'; var h = Math.round(m / 60); if (h < 24) return 'hace ' + h + ' h'; var d = Math.round(h / 24); return d < 30 ? 'hace ' + d + ' d' : fd(ts); }
  function digits(t) { return String(t || '').replace(/\D/g, ''); }
  function wa(tel, msg) { var d = digits(tel); if (d.length === 10) d = '1' + d; return d ? 'https://wa.me/' + d + (msg ? '?text=' + encodeURIComponent(msg) : '') : ''; }
  function maps(q) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q || ''); }
  function img(f) { if (!f) return ''; return /^https?:/.test(f) ? f : '../' + String(f).replace(/^\//, ''); }
  function slug(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function opts(map, sel) { return Object.keys(map).map(function (k) { return '<option value="' + esc(k) + '"' + (k === sel ? ' selected' : '') + '>' + esc(map[k]) + '</option>'; }).join(''); }
  function st(k, map) { return '<span class="st ' + esc(k) + '">' + esc((map && map[k]) || k) + '</span>'; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function prod(id) { for (var i = 0; i < S.prods.length; i++) if (S.prods[i].id === id) return S.prods[i]; return null; }
  function itemsTotal(items) { return (items || []).reduce(function (a, x) { return a + num(x.precio) * num(x.cantidad); }, 0); }
  function itemsText(items) { return (items || []).map(function (x) { return num(x.cantidad) + ' × ' + x.nombre; }).join(', '); }

  var tt;
  function toast(msg, err) {
    var el = document.createElement('div'); el.className = 'toast' + (err ? ' err' : ''); el.textContent = msg;
    document.body.appendChild(el); clearTimeout(tt); tt = setTimeout(function () { el.remove(); }, err ? 5000 : 2600);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 6000);
  }
  function fail(e) { console.error(e); toast((e && (e.message || e.error_description)) || 'Ocurrió un error', true); }
  function q(p) { return p.then(function (r) { if (r.error) throw r.error; return r.data; }); }

  /* ---------- disponibilidad ---------- */
  // Unidades comprometidas de un producto en reservas activas que se cruzan con [desde, hasta]
  function comprometido(pid, desde, hasta, excluir) {
    if (!desde) return 0; hasta = hasta || desde;
    return S.res.reduce(function (a, r) {
      if (r.id === excluir || (r.estado !== 'pendiente' && r.estado !== 'confirmada')) return a;
      if (r.fecha_devolucion < desde || r.fecha_entrega > hasta) return a;
      return a + (r.items || []).reduce(function (b, x) { return b + (x.producto_id === pid ? num(x.cantidad) : 0); }, 0);
    }, 0);
  }
  function dispo(pid, desde, hasta, excluir) {
    var p = prod(pid); if (!p || p.stock == null) return null;
    return p.stock - comprometido(pid, desde, hasta, excluir);
  }

  /* ---------- fotos ---------- */
  function compress(file) {
    return new Promise(function (ok, ko) {
      if (!/^image\//.test(file.type)) return ko(new Error('El archivo no es una imagen'));
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var max = 1600, sc = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
        var c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * sc); c.height = Math.round(im.naturalHeight * sc);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) {
          if (b && b.type === 'image/webp') return ok(b);
          c.toBlob(function (j) { j ? ok(j) : ko(new Error('No se pudo procesar la foto')); }, 'image/jpeg', 0.86);
        }, 'image/webp', 0.86);
      };
      im.onerror = function () { URL.revokeObjectURL(u); ko(new Error('No se pudo leer la foto (usa JPG, PNG o WEBP)')); };
      im.src = u;
    });
  }
  function upload(file, folder) {
    return compress(file).then(function (b) {
      var ext = b.type === 'image/webp' ? 'webp' : 'jpg';
      var path = folder + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.' + ext;
      return q(sb.storage.from('fotos').upload(path, b, { contentType: b.type, cacheControl: '31536000', upsert: false })).then(function () {
        return sb.storage.from('fotos').getPublicUrl(path).data.publicUrl;
      });
    });
  }
  function pickFiles(multiple) {
    return new Promise(function (ok) {
      var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; if (multiple) i.multiple = true;
      i.onchange = function () { ok([].slice.call(i.files || [])); }; i.click();
    });
  }

  /* ---------- datos ---------- */
  function loadAll() {
    return Promise.all([
      q(sb.from('productos').select('*').order('orden').order('nombre')),
      q(sb.from('galeria').select('*').order('orden').order('id')),
      q(sb.from('sitio').select('*').eq('id', 1).maybeSingle()),
      q(sb.from('cotizaciones').select('*').order('created_at', { ascending: false }).limit(1000)),
      q(sb.from('reservas').select('*').order('fecha_entrega', { ascending: false }).limit(1000))
    ]).then(function (a) { S.prods = a[0]; S.gal = a[1]; S.sitio = a[2] || {}; S.cots = a[3]; S.res = a[4]; });
  }
  function loadUsers() {
    return Promise.all([q(sb.from('admins').select('*').order('email')), q(sb.from('admin_invitaciones').select('*').order('creada'))])
      .then(function (a) { S.admins = a[0]; S.invs = a[1]; });
  }

  /* ---------- autenticación ---------- */
  function renderAuth(msg, isErr) {
    var t = S.recovery ? 'reset' : S.authTab;
    var body = '';
    if (t === 'reset') {
      body = '<p class="s">Escribe tu nueva contraseña.</p><form data-form="reset"><label>Nueva contraseña<input type="password" name="pw" minlength="8" required autocomplete="new-password"></label><button class="btn gold">Guardar contraseña</button></form>';
    } else {
      body = '<div class="tabs"><button data-act="atab" data-t="login" class="' + (t === 'login' ? 'on' : '') + '">Entrar</button><button data-act="atab" data-t="signup" class="' + (t === 'signup' ? 'on' : '') + '">Crear cuenta</button><button data-act="atab" data-t="forgot" class="' + (t === 'forgot' ? 'on' : '') + '">Olvidé</button></div>';
      if (t === 'login') body += '<form data-form="login"><label>Correo<input type="email" name="email" required autocomplete="email"></label><label>Contraseña<input type="password" name="pw" required autocomplete="current-password"></label><button class="btn gold">Entrar al panel</button></form>';
      if (t === 'signup') body += '<form data-form="signup"><label>Correo invitado<input type="email" name="email" required autocomplete="email"></label><label>Código de invitación<input name="code" inputmode="numeric" maxlength="6" required placeholder="6 dígitos"></label><label>Crea tu contraseña<input type="password" name="pw" minlength="8" required autocomplete="new-password" placeholder="Mínimo 8 caracteres"></label><button class="btn gold">Crear cuenta</button></form>';
      if (t === 'forgot') body += '<form data-form="forgot"><label>Correo<input type="email" name="email" required autocomplete="email"></label><button class="btn gold">Enviar enlace</button></form>';
    }
    $('#root').innerHTML = '<div class="auth"><div class="box"><img src="../assets/img/logo-eventos-jiro.webp" alt=""><h1>Panel administrativo</h1><p class="s">EVENTOS JIRO · El lujo del prestigio</p>' + body +
      '<div class="msg" style="color:' + (isErr ? '#ff8a80' : '#F5D77B') + '">' + esc(msg || '') + '</div></div></div>';
  }
  var FORMS = {
    login: function (f) {
      return q(sb.auth.signInWithPassword({ email: f.elements.email.value.trim(), password: f.elements.pw.value })).then(boot)
        .catch(function (e) { renderAuth(/invalid/i.test(e.message) ? 'Correo o contraseña incorrectos.' : e.message, true); });
    },
    signup: function (f) {
      var email = f.elements.email.value.trim().toLowerCase(), pw = f.elements.pw.value, code = f.elements.code.value.trim();
      return q(sb.auth.signUp({ email: email, password: pw, options: { data: { codigo: code }, emailRedirectTo: location.origin + location.pathname } }))
        .then(function () { return q(sb.auth.signInWithPassword({ email: email, password: pw })); })
        .then(boot)
        .catch(function (e) {
          var m = e.message || '';
          if (/invitaci|database error/i.test(m)) m = 'Ese correo no tiene invitación o el código no coincide. Pídele una invitación al administrador.';
          else if (/already/i.test(m)) m = 'Ese correo ya tiene cuenta. Usa "Entrar".';
          renderAuth(m, true);
        });
    },
    forgot: function (f) {
      return q(sb.auth.resetPasswordForEmail(f.elements.email.value.trim(), { redirectTo: location.origin + location.pathname }))
        .then(function () { renderAuth('Si el correo tiene cuenta, te llegará un enlace para cambiar la contraseña.'); })
        .catch(function (e) { renderAuth(e.message, true); });
    },
    reset: function (f) {
      return q(sb.auth.updateUser({ password: f.elements.pw.value })).then(function () { S.recovery = false; history.replaceState(null, '', location.pathname); toast('Contraseña actualizada'); boot(); })
        .catch(function (e) { renderAuth(e.message, true); });
    }
  };

  function boot() {
    return sb.auth.getSession().then(function (r) {
      var ses = r.data && r.data.session;
      if (!ses) { S.user = null; return renderAuth(); }
      if (S.recovery) return renderAuth();
      S.user = ses.user;
      return q(sb.from('admins').select('*').eq('user_id', ses.user.id).maybeSingle()).then(function (me) {
        if (!me) {
          $('#root').innerHTML = '<div class="auth"><div class="box"><img src="../assets/img/logo-eventos-jiro.webp" alt=""><h1>Sin acceso</h1><p class="s">La cuenta ' + esc(ses.user.email) + ' no tiene permiso para el panel.</p><button class="btn gold" data-act="logout">Salir</button></div></div>';
          return;
        }
        S.me = me;
        $('#root').innerHTML = '<div class="loading"><span class="spin"></span></div>';
        return loadAll().then(function () { var h = location.hash.slice(1); if (VIEWS.some(function (v) { return v[0] === h; })) S.view = h; render(); });
      });
    }).catch(fail);
  }

  /* ---------- layout ---------- */
  function render() {
    var nuevas = S.cots.filter(function (c) { return c.estado === 'nueva'; }).length;
    var hoy = today(), ent = S.res.filter(function (r) { return r.estado !== 'cancelada' && ((r.fecha_entrega === hoy && r.estado_entrega !== 'hecha') || (r.fecha_devolucion === hoy && r.estado_recogida !== 'hecha')); }).length;
    var nav = VIEWS.map(function (v) {
      var b = v[0] === 'cotizaciones' && nuevas ? '<span class="badge">' + nuevas + '</span>' : v[0] === 'entregas' && ent ? '<span class="badge">' + ent + '</span>' : '';
      return '<button data-act="go" data-v="' + v[0] + '" class="' + (S.view === v[0] ? 'on' : '') + '">' + v[1] + b + '</button>';
    }).join('');
    var y = window.scrollY;
    $('#root').innerHTML = '<header class="top"><img src="../assets/img/logo-eventos-jiro.webp" alt=""><div class="brand">EVENTOS JIRO</div><div class="sp"></div>' +
      '<div class="who">' + esc(S.me.email) + '<br>' + esc(ROLES[S.me.rol] || S.me.rol) + '</div>' +
      '<a class="btn sm dark" href="../" target="_blank" rel="noopener">Ver web</a><button class="btn sm dark" data-act="logout">Salir</button></header>' +
      '<div class="shell"><nav class="nav">' + nav + '</nav><main id="main">' + (V[S.view] || V.resumen)() + '</main></div>';
    window.scrollTo(0, y);
    var on = $('.nav .on'); if (on && on.scrollIntoView && window.innerWidth < 960) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function head(title, sub, right) { return '<div class="head"><h2>' + title + '</h2>' + (right || '') + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>'; }
  function empty(t) { return '<div class="empty">' + t + '</div>'; }

  function cotRow(c) {
    return '<div class="row" data-act="cot" data-id="' + c.id + '"><div class="main"><div><span class="folio">' + esc(c.folio) + '</span> · <span class="mini">' + ago(c.created_at) + ' · ' + esc(CANALES[c.canal] || c.canal) + '</span></div>' +
      '<div class="t">' + esc(c.nombre) + (c.tipo_evento ? ' — ' + esc(c.tipo_evento) : '') + '</div><div class="m">' + fd(c.fecha_evento) + (c.lugar ? ' · ' + esc(c.lugar) : '') + ' · ' + (c.items || []).length + ' productos</div></div>' +
      '<div class="r"><b>' + money(c.total_ref) + '</b>' + st(c.estado, EST_COT) + '</div></div>';
  }
  function resRow(r) {
    var debe = num(r.total) - num(r.pagado);
    return '<div class="row" data-act="res" data-id="' + r.id + '"><div class="main"><div><span class="folio">' + esc(r.folio) + '</span> · <span class="mini">' + fd(r.fecha_entrega) + (r.fecha_devolucion !== r.fecha_entrega ? ' → ' + fd(r.fecha_devolucion) : '') + '</span></div>' +
      '<div class="t">' + esc(r.nombre) + (r.tipo_evento ? ' — ' + esc(r.tipo_evento) : '') + '</div><div class="m">' + esc(r.lugar || 'Sin lugar') + (r.chofer ? ' · Chofer: ' + esc(r.chofer) : '') + '</div></div>' +
      '<div class="r"><b>' + money(r.total) + '</b>' + (debe > 0 && r.estado !== 'cancelada' ? '<div class="warn">Debe ' + money(debe) + '</div>' : '<div class="ok">Pagado</div>') + st(r.estado, EST_RES) + '</div></div>';
  }

  /* ---------- vistas ---------- */
  var V = {};
  V.resumen = function () {
    var hoy = today(), en30 = addDays(hoy, 30);
    var nuevas = S.cots.filter(function (c) { return c.estado === 'nueva'; });
    var activas = S.res.filter(function (r) { return r.estado === 'pendiente' || r.estado === 'confirmada'; });
    var prox = activas.filter(function (r) { return r.fecha_entrega >= hoy && r.fecha_entrega <= en30; }).sort(function (a, b) { return a.fecha_entrega < b.fecha_entrega ? -1 : 1; });
    var hoyN = S.res.filter(function (r) { return r.estado !== 'cancelada' && (r.fecha_entrega === hoy || r.fecha_devolucion === hoy); }).length;
    var cobrar = activas.reduce(function (a, r) { return a + Math.max(0, num(r.total) - num(r.pagado)); }, 0);
    var mes = hoy.slice(0, 7), cotMes = S.cots.filter(function (c) { return String(c.created_at).slice(0, 7) === mes; }).length;
    return head('Hola' + (S.me.email ? ', ' + esc(S.me.email.split('@')[0]) : ''), fd(hoy, true) + ' · ' + cotMes + ' cotizaciones este mes') +
      '<div class="kpis"><div class="kpi" data-act="go" data-v="cotizaciones"><b>' + nuevas.length + '</b><span>Cotizaciones nuevas</span></div>' +
      '<div class="kpi" data-act="go" data-v="reservas"><b>' + prox.length + '</b><span>Eventos próximos 30 días</span></div>' +
      '<div class="kpi" data-act="go" data-v="entregas"><b>' + hoyN + '</b><span>Entregas y recogidas hoy</span></div>' +
      '<div class="kpi" data-act="go" data-v="reservas"><b style="font-size:26px">' + money(cobrar) + '</b><span>Por cobrar</span></div></div>' +
      '<div class="grid2"><div class="card"><h3>Cotizaciones por atender</h3><div class="list">' + (nuevas.slice(0, 6).map(cotRow).join('') || empty('No hay cotizaciones nuevas.')) + '</div></div>' +
      '<div class="card"><h3>Próximos eventos</h3><div class="list">' + (prox.slice(0, 6).map(resRow).join('') || empty('No hay eventos en los próximos 30 días.')) + '</div></div></div>';
  };

  V.cotizaciones = function () {
    var f = S.f.cot, s = S.f.q.toLowerCase();
    var cnt = { todas: S.cots.length }; Object.keys(EST_COT).forEach(function (k) { cnt[k] = S.cots.filter(function (c) { return c.estado === k; }).length; });
    var list = S.cots.filter(function (c) { return (f === 'todas' || c.estado === f) && (!s || (c.nombre + ' ' + c.folio + ' ' + c.telefono + ' ' + c.lugar + ' ' + c.tipo_evento).toLowerCase().indexOf(s) >= 0); });
    var chips = [['todas', 'Todas']].concat(Object.keys(EST_COT).map(function (k) { return [k, EST_COT[k]]; })).map(function (c) {
      return '<button data-act="fcot" data-k="' + c[0] + '" class="' + (f === c[0] ? 'on' : '') + '">' + c[1] + '<small>' + cnt[c[0]] + '</small></button>';
    }).join('');
    return head('Cotizaciones', 'Las solicitudes de la web llegan aquí automáticamente.', '<button class="btn gold" data-act="newcot">+ Nueva cotización</button>') +
      '<div class="bar"><input class="in" data-filter="q" placeholder="Buscar por nombre, folio, teléfono o lugar" value="' + esc(S.f.q) + '"></div>' +
      '<div class="chips">' + chips + '</div><div class="list">' + (list.map(cotRow).join('') || empty('No hay cotizaciones en esta vista.')) + '</div>';
  };

  V.reservas = function () {
    var f = S.f.res, s = S.f.q.toLowerCase(), hoy = today();
    var list = S.res.filter(function (r) {
      var ok = f === 'todas' ? true : f === 'activas' ? (r.estado === 'pendiente' || r.estado === 'confirmada') : f === 'deuda' ? (r.estado !== 'cancelada' && num(r.total) - num(r.pagado) > 0) : r.estado === f;
      return ok && (!s || (r.nombre + ' ' + r.folio + ' ' + r.telefono + ' ' + r.lugar).toLowerCase().indexOf(s) >= 0);
    });
    if (f === 'activas') list.sort(function (a, b) { var A = a.fecha_entrega < hoy, B = b.fecha_entrega < hoy; if (A !== B) return A ? 1 : -1; return a.fecha_entrega < b.fecha_entrega ? -1 : 1; });
    var chips = [['activas', 'Activas'], ['deuda', 'Con balance'], ['completada', 'Completadas'], ['cancelada', 'Canceladas'], ['todas', 'Todas']].map(function (c) {
      return '<button data-act="fres" data-k="' + c[0] + '" class="' + (f === c[0] ? 'on' : '') + '">' + c[1] + '</button>';
    }).join('');
    return head('Reservas', 'Eventos confirmados, pagos y fechas de entrega.', '<button class="btn gold" data-act="newres">+ Nueva reserva</button>') +
      '<div class="bar"><input class="in" data-filter="q" placeholder="Buscar por nombre, folio, teléfono o lugar" value="' + esc(S.f.q) + '"></div>' +
      '<div class="chips">' + chips + '</div><div class="list">' + (list.map(resRow).join('') || empty('No hay reservas en esta vista.')) + '</div>';
  };

  V.entregas = function () {
    var d = S.f.day || today(), hoy = today(), days = '';
    for (var i = -1; i < 14; i++) {
      var x = addDays(hoy, i), n = S.res.filter(function (r) { return r.estado !== 'cancelada' && (r.fecha_entrega === x || r.fecha_devolucion === x); }).length;
      var dd = new Date(x + 'T12:00:00');
      days += '<button data-act="day" data-d="' + x + '" class="' + (x === d ? 'on' : '') + '">' + (i === 0 ? 'Hoy' : dd.toLocaleDateString('es-DO', { weekday: 'short' })) + '<b>' + dd.getDate() + '</b>' + (n ? '<i>' + n + '</i>' : '<i>&nbsp;</i>') + '</button>';
    }
    var act = S.res.filter(function (r) { return r.estado !== 'cancelada'; });
    var ent = act.filter(function (r) { return r.fecha_entrega === d; }).sort(function (a, b) { return (a.hora_entrega || '') < (b.hora_entrega || '') ? -1 : 1; });
    var rec = act.filter(function (r) { return r.fecha_devolucion === d; }).sort(function (a, b) { return (a.hora_recogida || '') < (b.hora_recogida || '') ? -1 : 1; });
    function card(r, tipo) {
      var k = tipo === 'e' ? r.estado_entrega : r.estado_recogida, hora = tipo === 'e' ? r.hora_entrega : r.hora_recogida;
      var next = k === 'programada' ? 'ruta' : k === 'ruta' ? 'hecha' : '';
      return '<div class="card" style="margin-bottom:10px"><div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1"><span class="folio">' + esc(r.folio) + '</span> · <b>' + esc(hora || '—') + '</b>' +
        '<div style="font-weight:600;font-size:16px;margin-top:2px">' + esc(r.nombre) + '</div><div class="mini">' + esc(r.lugar || 'Sin lugar') + (r.chofer ? ' · Chofer: ' + esc(r.chofer) : ' · <span class="warn">Sin chofer</span>') + '</div>' +
        '<div class="mini" style="margin-top:6px">' + esc(itemsText(r.items) || 'Sin productos') + '</div></div>' + st(k, EST_ENT) + '</div>' +
        '<div class="acts" style="margin-top:10px">' + (next ? '<button class="btn sm gold" data-act="adv" data-id="' + r.id + '" data-t="' + tipo + '" data-n="' + next + '">Marcar ' + EST_ENT[next].toLowerCase() + '</button>' : '') +
        (r.telefono ? '<a class="btn sm wa" target="_blank" rel="noopener" href="' + esc(wa(r.telefono, 'Hola ' + r.nombre + ', le escribimos de EVENTOS JIRO sobre la ' + (tipo === 'e' ? 'entrega' : 'recogida') + ' de su reserva ' + r.folio + '.')) + '">WhatsApp</a>' : '') +
        (r.lugar ? '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(maps(r.lugar)) + '">Mapa</a>' : '') +
        '<button class="btn sm" data-act="res" data-id="' + r.id + '">Abrir</button></div></div>';
    }
    return head('Entregas y recogidas', fd(d, true), '<input type="date" class="in" style="width:auto" data-filter="day" value="' + d + '">') +
      '<div class="day">' + days + '</div><div class="grid2"><div><h3 style="font-size:22px;margin-bottom:10px">Entregas (' + ent.length + ')</h3>' +
      (ent.map(function (r) { return card(r, 'e'); }).join('') || empty('Sin entregas este día.')) + '</div><div><h3 style="font-size:22px;margin-bottom:10px">Recogidas (' + rec.length + ')</h3>' +
      (rec.map(function (r) { return card(r, 'r'); }).join('') || empty('Sin recogidas este día.')) + '</div></div>';
  };

  V.productos = function () {
    var s = S.f.q.toLowerCase(), c = S.f.cat, d = S.f.pdate || today();
    var list = S.prods.filter(function (p) { return (!c || p.categoria === c) && (!s || (p.nombre + ' ' + p.descripcion + ' ' + p.id).toLowerCase().indexOf(s) >= 0); });
    var cards = list.map(function (p) {
      var disp = p.stock == null ? null : p.stock - comprometido(p.id, d, d);
      var tags = (p.oculto ? '<span>Oculto</span>' : '') + (p.destacado ? '<span>★ Destacado</span>' : '') + (p.foto ? '<span>' + (p.tipo_foto === 'ref' ? 'Referencia' : 'Foto real') + '</span>' : '');
      return '<div class="pc" data-act="prod" data-id="' + esc(p.id) + '"><div class="ph" style="' + (p.foto ? 'background-image:url(&quot;' + esc(img(p.foto)) + '&quot;);background-position:' + esc(p.encuadre || '50% 50%') : '') + '">' + (p.foto ? '' : 'Sin foto') + '<div class="tg">' + tags + '</div></div>' +
        '<div class="b"><div class="n">' + esc(p.nombre) + '</div><div class="p">' + (num(p.precio) ? money(p.precio) : 'A cotizar') + ' <span class="s">' + esc(p.unidad) + '</span></div>' +
        '<div class="s">' + (p.stock == null ? 'Inventario sin controlar' : 'Stock ' + p.stock + ' · <b class="' + (disp <= 0 ? 'bad' : disp < p.stock ? 'warn' : 'ok') + '">' + disp + ' libres</b>') + '</div></div></div>';
    }).join('');
    return head('Productos e inventario', 'Cambia precios, fotos y stock. Los cambios salen en la web al instante.', '<button class="btn gold" data-act="newprod">+ Nuevo producto</button>') +
      '<div class="bar"><input class="in" data-filter="q" placeholder="Buscar producto" value="' + esc(S.f.q) + '"><select class="in" data-filter="cat" style="flex:0 1 220px"><option value="">Todas las categorías</option>' + opts(CATS, c) + '</select>' +
      '<label class="mini" style="display:flex;align-items:center;gap:6px">Libres el<input type="date" class="in" style="width:auto" data-filter="pdate" value="' + d + '"></label></div>' +
      '<div class="mini" style="margin-bottom:10px">' + list.length + ' productos · "libres" descuenta lo reservado (pendiente o confirmado) para esa fecha.</div>' +
      '<div class="pgrid">' + (cards || empty('No hay productos.')) + '</div>';
  };

  V.galeria = function () {
    var cards = S.gal.map(function (g) {
      return '<div class="pc" data-act="gal" data-id="' + g.id + '"><div class="ph" style="background-image:url(&quot;' + esc(img(g.foto)) + '&quot;)"><div class="tg"><span>' + esc(GCATS[g.categoria] || g.categoria) + '</span></div></div><div class="b"><div class="n" style="font-size:13px">' + esc(g.titulo || 'Sin título') + '</div><div class="s">' + esc(g.etiqueta) + '</div></div></div>';
    }).join('');
    return head('Galería', 'Fotos de la sección "Nuestros eventos" de la web.', '<button class="btn gold" data-act="galup">+ Subir fotos</button>') +
      '<div class="gg">' + (cards || empty('No hay fotos.')) + '</div>';
  };

  function clientes() {
    var m = {};
    function add(x, k) {
      var key = digits(x.telefono).slice(-10) || ('n:' + slug(x.nombre)); if (!key || key === 'n:') return;
      var c = m[key] || (m[key] = { key: key, nombre: x.nombre, telefono: x.telefono, cots: [], res: [], total: 0, ultima: '' });
      if (!c.telefono && x.telefono) c.telefono = x.telefono;
      c[k].push(x); if (k === 'res' && x.estado !== 'cancelada') c.total += num(x.total);
      var f = x.fecha_evento || x.fecha_entrega || ''; if (f > c.ultima) c.ultima = f;
    }
    S.cots.forEach(function (x) { add(x, 'cots'); }); S.res.forEach(function (x) { add(x, 'res'); });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return a.ultima < b.ultima ? 1 : -1; });
  }
  V.clientes = function () {
    var s = S.f.q.toLowerCase();
    var list = clientes().filter(function (c) { return !s || (c.nombre + ' ' + c.telefono).toLowerCase().indexOf(s) >= 0; });
    return head('Clientes', 'Se arma solo con las cotizaciones y reservas.') +
      '<div class="bar"><input class="in" data-filter="q" placeholder="Buscar cliente" value="' + esc(S.f.q) + '"></div><div class="list">' +
      (list.map(function (c) {
        return '<div class="row" data-act="cli" data-k="' + esc(c.key) + '"><div class="main"><div class="t">' + esc(c.nombre) + '</div><div class="m">' + esc(c.telefono || 'Sin teléfono') + ' · ' + c.cots.length + ' cotizaciones · ' + c.res.length + ' reservas</div></div>' +
          '<div class="r"><b>' + money(c.total) + '</b><span class="mini">Último evento: ' + fd(c.ultima) + '</span></div></div>';
      }).join('') || empty('Todavía no hay clientes.')) + '</div>';
  };

  V.ajustes = function () {
    var isAdm = S.me.rol === 'admin';
    var users = S.admins.map(function (a) {
      return '<div class="row" style="cursor:default"><div class="main"><div class="t">' + esc(a.email) + (a.user_id === S.me.user_id ? ' (tú)' : '') + '</div><div class="m">' + esc(ROLES[a.rol] || a.rol) + '</div></div>' +
        (isAdm && a.user_id !== S.me.user_id ? '<button class="btn sm del" data-act="deladm" data-id="' + a.user_id + '">Quitar acceso</button>' : '') + '</div>';
    }).join('');
    var invs = S.invs.map(function (i) {
      return '<div class="row" style="cursor:default"><div class="main"><div class="t">' + esc(i.email) + '</div><div class="m">' + esc(ROLES[i.rol] || i.rol) + ' · Código <b style="font-size:16px;letter-spacing:2px;color:#080808">' + esc(i.codigo) + '</b></div></div>' +
        '<a class="btn sm wa" target="_blank" rel="noopener" href="' + esc('https://wa.me/?text=' + encodeURIComponent(invMsg(i))) + '">Enviar</a>' +
        (isAdm ? '<button class="btn sm del" data-act="delinv" data-e="' + esc(i.email) + '">Borrar</button>' : '') + '</div>';
    }).join('');
    return head('Ajustes') +
      '<div class="grid2"><div class="card"><h3>Datos de la web</h3><form data-form="sitio" class="fg"><label class="full">Horario<input class="in" name="horario" value="' + esc(S.sitio.horario) + '"></label>' +
      '<label class="full">Ubicación<input class="in" name="ubicacion" value="' + esc(S.sitio.ubicacion) + '"></label><div class="full"><button class="btn gold">Guardar</button></div></form>' +
      '<div class="sec">Mi contraseña</div><form data-form="pw" class="fg"><label class="full">Nueva contraseña<input class="in" type="password" name="pw" minlength="8" required autocomplete="new-password"></label><div class="full"><button class="btn">Cambiar contraseña</button></div></form></div>' +
      '<div class="card"><h3>Usuarios del panel</h3><div class="list">' + users + '</div>' +
      (isAdm ? '<div class="sec">Invitar a alguien</div><form data-form="inv" class="fg"><label>Correo<input class="in" type="email" name="email" required></label><label>Rol<select class="in" name="rol">' + opts(ROLES, 'ventas') + '</select></label><div class="full"><button class="btn gold">Crear invitación</button></div></form>' +
        '<p class="mini">La persona entra a eventosjiro.com/admin, toca "Crear cuenta" y usa su correo con el código.</p>' : '') +
      (invs ? '<div class="sec">Invitaciones pendientes</div><div class="list">' + invs + '</div>' : '') + '</div></div>';
  };
  function invMsg(i) { return 'Hola, te invito al panel de EVENTOS JIRO.\n\n1. Entra a ' + location.origin + location.pathname + '\n2. Toca "Crear cuenta"\n3. Correo: ' + i.email + '\n4. Código: ' + i.codigo + '\n5. Crea tu contraseña'; }

  /* ---------- modales ---------- */
  function modal(title, body) {
    $('#modal').innerHTML = '<div class="ov" data-act="ovclose"><div class="md" role="dialog" aria-modal="true"><div class="mh"><h3>' + title + '</h3><button class="x" data-act="close" aria-label="Cerrar">×</button></div><div class="mb">' + body + '</div></div></div>';
    document.body.style.overflow = 'hidden';
  }
  function closeModal() { $('#modal').innerHTML = ''; document.body.style.overflow = ''; S.edit = null; }
  function rerenderModal() { var md = $('.md'), y = md ? md.scrollTop : 0; if (S.edit) { if (S.edit._t === 'cot') cotModal(); else if (S.edit._t === 'res') resModal(); else if (S.edit._t === 'prod') prodModal(); else if (S.edit._t === 'gal') galModal(); } var m2 = $('.md'); if (m2) m2.scrollTop = y; }
  function fld(label, k, v, type, extra) { return '<label' + (extra && extra.full ? ' class="full"' : '') + '>' + label + '<input class="in" data-f="' + k + '" type="' + (type || 'text') + '" value="' + esc(v == null ? '' : v) + '"' + (extra && extra.attrs ? ' ' + extra.attrs : '') + '></label>'; }
  function sel(label, k, map, v, full) { return '<label' + (full ? ' class="full"' : '') + '>' + label + '<select class="in" data-f="' + k + '">' + opts(map, v) + '</select></label>'; }
  function tipoSel(v) { var m = {}; TIPOS.forEach(function (t) { m[t] = t; }); if (v && !m[v]) m[v] = v; return sel('Tipo de evento', 'tipo_evento', Object.assign({ '': '—' }, m), v || ''); }

  function itemsEditor(e, desde, hasta, excl) {
    var rows = (e.items || []).map(function (x, i) {
      var d = dispo(x.producto_id, desde, hasta, excl);
      var dtxt = d == null ? '<span class="mini">—</span>' : '<b class="' + (d < num(x.cantidad) ? 'bad' : 'ok') + '">' + d + '</b>';
      return '<tr><td><div style="font-weight:600">' + esc(x.nombre) + '</div><div class="mini">' + esc(x.unidad || '') + '</div></td><td><input type="number" min="0" step="1" data-it="' + i + '" data-k="cantidad" value="' + esc(x.cantidad) + '"></td>' +
        '<td><input type="number" min="0" step="any" data-it="' + i + '" data-k="precio" value="' + esc(x.precio) + '"></td><td>' + dtxt + '</td><td style="text-align:right;white-space:nowrap">' + money(num(x.cantidad) * num(x.precio)) + '</td><td><button class="x" data-act="itdel" data-i="' + i + '" aria-label="Quitar">×</button></td></tr>';
    }).join('');
    var popts = S.prods.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nombre) + ' — ' + (num(p.precio) ? money(p.precio) : 'a cotizar') + '</option>'; }).join('');
    var short = (e.items || []).some(function (x) { var d = dispo(x.producto_id, desde, hasta, excl); return d != null && d < num(x.cantidad); });
    return '<div style="overflow-x:auto"><table class="items"><thead><tr><th>Producto</th><th>Cant.</th><th>Precio RD$</th><th>Libres</th><th style="text-align:right">Subtotal</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="6" class="mini" style="padding:14px 4px">Sin productos.</td></tr>') + '</tbody></table></div>' +
      (short ? '<div class="note" style="margin-top:8px;background:#FBE5E3;border-color:#f0c4bf;color:#8a1f18">Hay productos con menos unidades libres de las pedidas para esas fechas.</div>' : '') +
      '<div class="bar" style="margin-top:10px"><select class="in" id="addp">' + popts + '</select><input class="in" id="addq" type="number" min="1" value="1" style="flex:0 0 90px;min-width:0"><button class="btn" data-act="itadd">Agregar</button></div>';
  }

  function cotMsg(c) {
    var lines = (c.items || []).map(function (x) { return '• ' + num(x.cantidad) + ' × ' + x.nombre + ' — ' + money(num(x.cantidad) * num(x.precio)); });
    return 'Hola ' + c.nombre + ', gracias por escribir a EVENTOS JIRO.\n\nCotización ' + (c.folio || '') + (c.fecha_evento ? ' para el ' + fd(c.fecha_evento, true) : '') + ':\n' + lines.join('\n') +
      '\n\nTotal: ' + money(itemsTotal(c.items)) + '\n\nIncluye entrega y recogida en ' + (c.lugar || 'el lugar del evento') + '. ¿Le confirmamos la reserva?';
  }

  function cotModal() {
    var e = S.edit;
    var body = '<div class="fg">' + fld('Nombre del cliente', 'nombre', e.nombre) + fld('WhatsApp / teléfono', 'telefono', e.telefono, 'tel') + tipoSel(e.tipo_evento) +
      fld('Fecha del evento', 'fecha_evento', e.fecha_evento, 'date') + fld('Lugar', 'lugar', e.lugar) + fld('Provincia', 'provincia', e.provincia) +
      fld('Invitados', 'invitados', e.invitados, 'number') + sel('Canal', 'canal', CANALES, e.canal) +
      '<label class="full">Comentarios del cliente<textarea class="in" data-f="comentarios">' + esc(e.comentarios) + '</textarea></label></div>' +
      '<div class="sec">Productos</div>' + itemsEditor(e, e.fecha_evento, e.fecha_evento) +
      '<div class="tot"><span>Total</span><b>' + money(itemsTotal(e.items)) + '</b></div>' +
      '<div class="sec">Seguimiento</div><div class="fg">' + sel('Estado', 'estado', EST_COT, e.estado) +
      '<label class="full">Notas internas<textarea class="in" data-f="notas_internas" placeholder="Solo las ve el equipo">' + esc(e.notas_internas) + '</textarea></label></div>' +
      '<div class="acts"><button class="btn gold" data-act="cotsave">Guardar</button>' +
      (e.telefono ? '<a class="btn wa" target="_blank" rel="noopener" href="' + esc(wa(e.telefono, cotMsg(e))) + '">Enviar por WhatsApp</a>' : '') +
      (e.id ? '<button class="btn dark" data-act="cot2res">Convertir en reserva</button>' : '') + '<span class="sp"></span>' +
      (e.id ? '<button class="btn del" data-act="cotdel">Eliminar</button>' : '') + '</div>';
    modal(e.id ? 'Cotización ' + esc(e.folio) : 'Nueva cotización', body);
  }

  function resModal() {
    var e = S.edit, debe = num(e.total) - num(e.pagado);
    var cot = e.cotizacion_id ? S.cots.filter(function (c) { return c.id === e.cotizacion_id; })[0] : null;
    var body = (cot ? '<div class="note" style="margin-bottom:12px">Viene de la cotización <a href="#" data-act="cot" data-id="' + cot.id + '"><b>' + esc(cot.folio) + '</b></a>.</div>' : '') +
      '<div class="fg">' + fld('Nombre del cliente', 'nombre', e.nombre) + fld('WhatsApp / teléfono', 'telefono', e.telefono, 'tel') + tipoSel(e.tipo_evento) + fld('Lugar de entrega', 'lugar', e.lugar) +
      fld('Fecha de entrega', 'fecha_entrega', e.fecha_entrega, 'date') + fld('Hora de entrega', 'hora_entrega', e.hora_entrega, 'time') +
      fld('Fecha de recogida', 'fecha_devolucion', e.fecha_devolucion, 'date') + fld('Hora de recogida', 'hora_recogida', e.hora_recogida, 'time') + '</div>' +
      '<div class="sec">Productos</div>' + itemsEditor(e, e.fecha_entrega, e.fecha_devolucion, e.id) +
      '<div class="tot"><span>Suma de productos: ' + money(itemsTotal(e.items)) + '</span><button class="btn sm" data-act="recalc">Usar como total</button></div>' +
      '<div class="sec">Pago</div><div class="fg">' + fld('Total acordado RD$', 'total', e.total, 'number', { attrs: 'step="any" min="0"' }) + fld('Pagado RD$', 'pagado', e.pagado, 'number', { attrs: 'step="any" min="0"' }) +
      '<div class="full" style="font-size:16px">Balance: <b class="' + (debe > 0 ? 'warn' : 'ok') + '">' + money(debe) + '</b></div></div>' +
      '<div class="sec">Logística y estado</div><div class="fg">' + sel('Estado de la reserva', 'estado', EST_RES, e.estado) + fld('Chofer / responsable', 'chofer', e.chofer) +
      sel('Entrega', 'estado_entrega', EST_ENT, e.estado_entrega) + sel('Recogida', 'estado_recogida', EST_ENT, e.estado_recogida) +
      '<label class="full">Notas<textarea class="in" data-f="notas">' + esc(e.notas) + '</textarea></label></div>' +
      '<div class="acts"><button class="btn gold" data-act="ressave">Guardar</button>' +
      (e.telefono && e.id ? '<a class="btn wa" target="_blank" rel="noopener" href="' + esc(wa(e.telefono, 'Hola ' + e.nombre + ', su reserva ' + e.folio + ' con EVENTOS JIRO está ' + (EST_RES[e.estado] || '').toLowerCase() + '.\nEntrega: ' + fd(e.fecha_entrega, true) + ' ' + (e.hora_entrega || '') + '\nRecogida: ' + fd(e.fecha_devolucion, true) + ' ' + (e.hora_recogida || '') + '\nTotal: ' + money(e.total) + ' · Pagado: ' + money(e.pagado) + ' · Balance: ' + money(debe))) + '">WhatsApp</a>' : '') +
      '<span class="sp"></span>' + (e.id ? '<button class="btn del" data-act="resdel">Eliminar</button>' : '') + '</div>';
    modal(e.id ? 'Reserva ' + esc(e.folio) : 'Nueva reserva', body);
  }

  function prodModal() {
    var e = S.edit, isNew = !e._orig;
    var ph = e.foto ? '<div class="ph" style="background-image:url(&quot;' + esc(img(e.foto)) + '&quot;);background-position:' + esc(e.encuadre || '50% 50%') + '"></div>' : '<div class="ph">Sin foto</div>';
    var used = S.res.filter(function (r) { return (r.estado === 'pendiente' || r.estado === 'confirmada') && r.fecha_devolucion >= today() && (r.items || []).some(function (x) { return x.producto_id === e.id; }); })
      .sort(function (a, b) { return a.fecha_entrega < b.fecha_entrega ? -1 : 1; }).slice(0, 8);
    var body = '<div class="photo">' + ph + '<div style="display:flex;flex-direction:column;gap:8px"><button class="btn gold" data-act="prodfoto">' + (e.foto ? 'Cambiar foto' : 'Subir foto') + '</button>' +
      (e.foto ? '<button class="btn del sm" data-act="prodnofoto">Quitar foto</button>' : '') + '<span class="mini">Se optimiza sola antes de subir.</span></div></div>' +
      '<div class="fg" style="margin-top:14px">' + fld('Nombre', 'nombre', e.nombre, 'text', { full: true }) + sel('Categoría', 'categoria', CATS, e.categoria) +
      fld('Precio de referencia RD$', 'precio', e.precio, 'number', { attrs: 'step="any" min="0"' }) + fld('Unidad', 'unidad', e.unidad, 'text', { attrs: 'list="unidades"' }) +
      fld('Cantidad mínima', 'minimo', e.minimo, 'number', { attrs: 'min="1"' }) +
      '<label class="full">Descripción<textarea class="in" data-f="descripcion">' + esc(e.descripcion) + '</textarea></label></div>' +
      '<datalist id="unidades"><option>por unidad</option><option>por puesto</option><option>por set</option><option>por m²</option><option>por evento</option></datalist>' +
      '<div class="sec">Inventario</div><div class="fg">' + fld('Unidades en almacén (vacío = sin controlar)', 'stock', e.stock, 'number', { attrs: 'min="0"' }) +
      fld('Texto de inventario en la web', 'inventario_texto', e.inventario_texto, 'text', { attrs: 'placeholder="Ej. 50 unidades en inventario"' }) + '</div>' +
      (used.length ? '<div class="mini" style="margin-top:8px"><b>Reservado próximamente:</b> ' + used.map(function (r) { var n = (r.items || []).filter(function (x) { return x.producto_id === e.id; }).reduce(function (a, x) { return a + num(x.cantidad); }, 0); return n + ' el ' + fd(r.fecha_entrega) + ' (' + esc(r.folio) + ')'; }).join(' · ') + '</div>' : '') +
      '<div class="sec">Cómo se ve en la web</div><div class="fg">' + sel('Tipo de foto', 'tipo_foto', { real: 'Foto real', ref: 'Imagen de referencia' }, e.tipo_foto) +
      fld('Encuadre (x% y%)', 'encuadre', e.encuadre, 'text', { attrs: 'placeholder="50% 50%"' }) + fld('Zoom', 'zoom', e.zoom, 'number', { attrs: 'step="0.1" min="1" max="3"' }) +
      fld('Orden', 'orden', e.orden, 'number') +
      '<label class="ck"><input type="checkbox" data-f="destacado"' + (e.destacado ? ' checked' : '') + '>Destacado en inicio</label><label class="ck"><input type="checkbox" data-f="oculto"' + (e.oculto ? ' checked' : '') + '>Ocultar de la web</label></div>' +
      '<div class="acts"><button class="btn gold" data-act="prodsave">Guardar</button><span class="sp"></span>' + (isNew ? '' : '<button class="btn del" data-act="proddel">Eliminar</button>') + '</div>';
    modal(isNew ? 'Nuevo producto' : esc(e.nombre), body);
  }

  function galModal() {
    var e = S.edit;
    var body = '<div class="photo"><div class="ph" style="background-image:url(&quot;' + esc(img(e.foto)) + '&quot;)"></div><button class="btn" data-act="galfoto">Reemplazar foto</button></div>' +
      '<div class="fg" style="margin-top:14px">' + fld('Título', 'titulo', e.titulo, 'text', { full: true }) + sel('Categoría', 'categoria', GCATS, e.categoria) +
      sel('Etiqueta', 'etiqueta', { 'Foto real': 'Foto real', 'Imagen de referencia': 'Imagen de referencia' }, e.etiqueta) + fld('Orden', 'orden', e.orden, 'number') + '</div>' +
      '<div class="acts"><button class="btn gold" data-act="galsave">Guardar</button><span class="sp"></span><button class="btn del" data-act="galdel">Eliminar</button></div>';
    modal('Foto de galería', body);
  }

  function cliModal(key) {
    var c = clientes().filter(function (x) { return x.key === key; })[0]; if (!c) return;
    modal(esc(c.nombre), '<div class="acts" style="margin-top:0">' + (c.telefono ? '<a class="btn wa" target="_blank" rel="noopener" href="' + esc(wa(c.telefono, 'Hola ' + c.nombre + ', le saludamos de EVENTOS JIRO.')) + '">WhatsApp ' + esc(c.telefono) + '</a>' : '') +
      '<button class="btn gold" data-act="newcot" data-k="' + esc(key) + '">+ Nueva cotización</button></div>' +
      '<div class="sec">Reservas (' + c.res.length + ') · ' + money(c.total) + '</div><div class="list">' + (c.res.map(resRow).join('') || '<div class="mini">Ninguna.</div>') + '</div>' +
      '<div class="sec">Cotizaciones (' + c.cots.length + ')</div><div class="list">' + (c.cots.map(cotRow).join('') || '<div class="mini">Ninguna.</div>') + '</div>');
  }

  /* ---------- guardar ---------- */
  var COT_F = ['nombre', 'telefono', 'tipo_evento', 'fecha_evento', 'provincia', 'lugar', 'invitados', 'comentarios', 'items', 'estado', 'canal', 'notas_internas'];
  var RES_F = ['cotizacion_id', 'nombre', 'telefono', 'tipo_evento', 'lugar', 'fecha_entrega', 'fecha_devolucion', 'hora_entrega', 'hora_recogida', 'items', 'total', 'pagado', 'estado', 'chofer', 'estado_entrega', 'estado_recogida', 'notas'];
  var PROD_F = ['nombre', 'categoria', 'descripcion', 'precio', 'unidad', 'foto', 'tipo_foto', 'encuadre', 'zoom', 'icono', 'inventario_texto', 'stock', 'minimo', 'destacado', 'oculto', 'orden'];
  function pick(o, ks) { var r = {}; ks.forEach(function (k) { r[k] = o[k] === '' ? null : o[k]; }); return r; }
  function normItems(items) { return (items || []).filter(function (x) { return num(x.cantidad) > 0; }).map(function (x) { return { producto_id: x.producto_id, nombre: x.nombre, unidad: x.unidad || '', cantidad: Math.round(num(x.cantidad)), precio: num(x.precio) }; }); }
  function busy(on) { [].forEach.call(document.querySelectorAll('.md .acts .btn'), function (b) { b.disabled = on; }); }

  function saveCot() {
    var e = S.edit; if (!String(e.nombre || '').trim()) return toast('Escribe el nombre del cliente', true);
    var row = pick(e, COT_F); row.items = normItems(e.items); row.total_ref = itemsTotal(row.items);
    row.invitados = e.invitados === '' || e.invitados == null ? null : Math.round(num(e.invitados));
    ['telefono', 'tipo_evento', 'provincia', 'lugar', 'comentarios', 'notas_internas'].forEach(function (k) { if (row[k] == null) row[k] = ''; });
    busy(true);
    var p = e.id ? sb.from('cotizaciones').update(row).eq('id', e.id).select().single() : sb.from('cotizaciones').insert(row).select().single();
    return q(p).then(function (d) {
      var i = S.cots.findIndex(function (c) { return c.id === d.id; }); if (i >= 0) S.cots[i] = d; else S.cots.unshift(d);
      toast('Cotización ' + d.folio + ' guardada'); S.edit = Object.assign(clone(d), { _t: 'cot' }); cotModal(); render(); return d;
    }).catch(function (er) { busy(false); fail(er); });
  }
  function saveRes() {
    var e = S.edit;
    if (!String(e.nombre || '').trim()) return toast('Escribe el nombre del cliente', true);
    if (!e.fecha_entrega || !e.fecha_devolucion) return toast('Pon las fechas de entrega y recogida', true);
    if (e.fecha_devolucion < e.fecha_entrega) return toast('La recogida no puede ser antes de la entrega', true);
    var row = pick(e, RES_F); row.items = normItems(e.items); row.total = num(e.total); row.pagado = num(e.pagado);
    ['telefono', 'tipo_evento', 'lugar', 'chofer', 'notas', 'hora_entrega', 'hora_recogida'].forEach(function (k) { if (row[k] == null) row[k] = ''; });
    busy(true);
    var p = e.id ? sb.from('reservas').update(row).eq('id', e.id).select().single() : sb.from('reservas').insert(row).select().single();
    return q(p).then(function (d) {
      var i = S.res.findIndex(function (r) { return r.id === d.id; }); if (i >= 0) S.res[i] = d; else S.res.unshift(d);
      toast('Reserva ' + d.folio + ' guardada'); S.edit = Object.assign(clone(d), { _t: 'res' }); resModal(); render(); return d;
    }).catch(function (er) { busy(false); fail(er); });
  }
  function saveProd() {
    var e = S.edit, isNew = !e._orig;
    if (!String(e.nombre || '').trim()) return toast('Escribe el nombre del producto', true);
    var row = pick(e, PROD_F);
    row.precio = num(e.precio); row.zoom = num(e.zoom) || 1; row.minimo = Math.max(1, Math.round(num(e.minimo)) || 1); row.orden = Math.round(num(e.orden));
    row.stock = e.stock === '' || e.stock == null ? null : Math.max(0, Math.round(num(e.stock)));
    row.destacado = !!e.destacado; row.oculto = !!e.oculto;
    ['descripcion', 'foto', 'encuadre', 'icono', 'inventario_texto', 'unidad'].forEach(function (k) { if (row[k] == null) row[k] = ''; });
    if (!row.encuadre) row.encuadre = '50% 50%'; if (!row.unidad) row.unidad = 'por unidad';
    if (isNew) {
      var base = slug(e.nombre) || 'producto', id = base, n = 2; while (prod(id)) id = base + '-' + n++;
      row.id = id;
    }
    busy(true);
    var p = isNew ? sb.from('productos').insert(row).select().single() : sb.from('productos').update(row).eq('id', e.id).select().single();
    return q(p).then(function (d) {
      var i = S.prods.findIndex(function (x) { return x.id === d.id; }); if (i >= 0) S.prods[i] = d; else S.prods.push(d);
      toast('Producto guardado · ya está en la web'); closeModal(); render();
    }).catch(function (er) { busy(false); fail(er); });
  }

  /* ---------- acciones ---------- */
  var ACT = {
    atab: function (d) { S.authTab = d.t; renderAuth(); },
    logout: function () { sb.auth.signOut().then(function () { S.me = null; closeModal(); renderAuth(); }); },
    go: function (d) { S.view = d.v; S.f.q = ''; history.replaceState(null, '', '#' + d.v); closeModal(); render(); window.scrollTo(0, 0);
      if (d.v === 'ajustes') loadUsers().then(render).catch(fail); },
    close: closeModal,
    ovclose: function (d, el, ev) { if (ev.target === el) closeModal(); },
    fcot: function (d) { S.f.cot = d.k; render(); },
    fres: function (d) { S.f.res = d.k; render(); },
    day: function (d) { S.f.day = d.d; render(); },
    cot: function (d, el, ev) { ev.preventDefault(); var c = S.cots.filter(function (x) { return x.id === d.id; })[0]; if (!c) return; S.edit = Object.assign(clone(c), { _t: 'cot' }); cotModal(); },
    res: function (d) { var r = S.res.filter(function (x) { return x.id === d.id; })[0]; if (!r) return; S.edit = Object.assign(clone(r), { _t: 'res' }); resModal(); },
    cli: function (d) { cliModal(d.k); },
    newcot: function (d) {
      var c = d.k ? clientes().filter(function (x) { return x.key === d.k; })[0] : null;
      S.edit = { _t: 'cot', nombre: c ? c.nombre : '', telefono: c ? c.telefono : '', tipo_evento: '', fecha_evento: '', provincia: 'Santo Domingo', lugar: '', invitados: '', comentarios: '', items: [], estado: 'nueva', canal: 'whatsapp', notas_internas: '' };
      cotModal();
    },
    newres: function () {
      var t = today();
      S.edit = { _t: 'res', nombre: '', telefono: '', tipo_evento: '', lugar: '', fecha_entrega: t, fecha_devolucion: addDays(t, 1), hora_entrega: '08:00', hora_recogida: '10:00', items: [], total: 0, pagado: 0, estado: 'pendiente', chofer: '', estado_entrega: 'programada', estado_recogida: 'programada', notas: '' };
      resModal();
    },
    itdel: function (d) { S.edit.items.splice(+d.i, 1); rerenderModal(); },
    itadd: function () {
      var p = prod($('#addp').value), n = Math.max(1, Math.round(num($('#addq').value))); if (!p) return;
      var ex = S.edit.items.filter(function (x) { return x.producto_id === p.id; })[0];
      if (ex) ex.cantidad = num(ex.cantidad) + n; else S.edit.items.push({ producto_id: p.id, nombre: p.nombre, unidad: p.unidad, cantidad: n, precio: num(p.precio) });
      rerenderModal();
    },
    recalc: function () { S.edit.total = itemsTotal(S.edit.items); rerenderModal(); },
    cotsave: saveCot,
    ressave: saveRes,
    cotdel: function () {
      if (!confirm('¿Eliminar la cotización ' + S.edit.folio + '? No se puede deshacer.')) return;
      var id = S.edit.id; q(sb.from('cotizaciones').delete().eq('id', id)).then(function () { S.cots = S.cots.filter(function (c) { return c.id !== id; }); closeModal(); render(); toast('Cotización eliminada'); }).catch(fail);
    },
    resdel: function () {
      if (!confirm('¿Eliminar la reserva ' + S.edit.folio + '? Mejor márcala como cancelada si quieres guardar el historial.')) return;
      var id = S.edit.id; q(sb.from('reservas').delete().eq('id', id)).then(function () { S.res = S.res.filter(function (r) { return r.id !== id; }); closeModal(); render(); toast('Reserva eliminada'); }).catch(fail);
    },
    cot2res: function () {
      var c = S.edit;
      var p = saveCot(); if (!p) return;
      p.then(function (saved) {
        if (!saved) return;
        var exist = S.res.filter(function (r) { return r.cotizacion_id === saved.id; })[0];
        if (exist && !confirm('Esta cotización ya tiene la reserva ' + exist.folio + '. ¿Crear otra?')) { S.edit = Object.assign(clone(exist), { _t: 'res' }); return resModal(); }
        var f = saved.fecha_evento || today();
        var row = { cotizacion_id: saved.id, nombre: saved.nombre, telefono: saved.telefono || '', tipo_evento: saved.tipo_evento || '', lugar: [saved.lugar, saved.provincia].filter(Boolean).join(', '),
          fecha_entrega: f, fecha_devolucion: addDays(f, 1), hora_entrega: '08:00', hora_recogida: '10:00', items: saved.items || [], total: num(saved.total_ref), pagado: 0, estado: 'pendiente', notas: saved.comentarios || '' };
        return q(sb.from('reservas').insert(row).select().single()).then(function (r) {
          S.res.unshift(r);
          return q(sb.from('cotizaciones').update({ estado: 'aprobada' }).eq('id', saved.id).select().single()).then(function (c2) {
            var i = S.cots.findIndex(function (x) { return x.id === c2.id; }); if (i >= 0) S.cots[i] = c2;
            toast('Reserva ' + r.folio + ' creada'); S.edit = Object.assign(clone(r), { _t: 'res' }); resModal(); render();
          });
        });
      }).catch(fail);
      void c;
    },
    adv: function (d) {
      var k = d.t === 'e' ? 'estado_entrega' : 'estado_recogida', upd = {}; upd[k] = d.n;
      var r = S.res.filter(function (x) { return x.id === d.id; })[0];
      if (d.t === 'r' && d.n === 'hecha' && r && r.estado !== 'cancelada') upd.estado = 'completada';
      if (d.t === 'e' && r && r.estado === 'pendiente') upd.estado = 'confirmada';
      q(sb.from('reservas').update(upd).eq('id', d.id).select().single()).then(function (x) {
        var i = S.res.findIndex(function (y) { return y.id === x.id; }); S.res[i] = x; render(); toast((d.t === 'e' ? 'Entrega' : 'Recogida') + ': ' + EST_ENT[d.n]);
      }).catch(fail);
    },
    prod: function (d) { var p = prod(d.id); if (!p) return; S.edit = Object.assign(clone(p), { _t: 'prod', _orig: true }); prodModal(); },
    newprod: function () {
      var mx = S.prods.reduce(function (a, p) { return Math.max(a, p.orden || 0); }, 0);
      S.edit = { _t: 'prod', nombre: '', categoria: S.f.cat || 'mobiliario', descripcion: '', precio: 0, unidad: 'por unidad', foto: '', tipo_foto: 'real', encuadre: '50% 50%', zoom: 1, icono: 'silla', inventario_texto: '', stock: '', minimo: 1, destacado: false, oculto: false, orden: mx + 10 };
      prodModal();
    },
    prodsave: saveProd,
    proddel: function () {
      if (!confirm('¿Eliminar "' + S.edit.nombre + '" de la web? Si solo quieres esconderlo, usa "Ocultar de la web".')) return;
      var id = S.edit.id; q(sb.from('productos').delete().eq('id', id)).then(function () { S.prods = S.prods.filter(function (p) { return p.id !== id; }); closeModal(); render(); toast('Producto eliminado'); }).catch(fail);
    },
    prodfoto: function (d, el) {
      pickFiles(false).then(function (fs) {
        if (!fs.length) return; el.disabled = true; el.innerHTML = '<span class="spin"></span> Subiendo…';
        return upload(fs[0], 'productos').then(function (url) { S.edit.foto = url; S.edit.encuadre = '50% 50%'; S.edit.zoom = 1; rerenderModal(); toast('Foto lista · toca Guardar'); });
      }).catch(function (e) { fail(e); rerenderModal(); });
    },
    prodnofoto: function () { S.edit.foto = ''; rerenderModal(); },
    gal: function (d) { var g = S.gal.filter(function (x) { return String(x.id) === d.id; })[0]; if (!g) return; S.edit = Object.assign(clone(g), { _t: 'gal' }); galModal(); },
    galup: function (d, el) {
      pickFiles(true).then(function (fs) {
        if (!fs.length) return; el.disabled = true;
        var mn = S.gal.reduce(function (a, g) { return Math.min(a, g.orden || 0); }, 0), done = 0;
        return fs.reduce(function (pr, f, i) {
          return pr.then(function () {
            el.innerHTML = '<span class="spin"></span> ' + (++done) + ' de ' + fs.length;
            return upload(f, 'galeria').then(function (url) {
              return q(sb.from('galeria').insert({ foto: url, titulo: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), categoria: 'especiales', etiqueta: 'Foto real', orden: mn - 10 * (fs.length - i) }).select().single());
            }).then(function (row) { S.gal.unshift(row); });
          });
        }, Promise.resolve()).then(function () { S.gal.sort(function (a, b) { return a.orden - b.orden; }); render(); toast(fs.length + ' foto(s) publicadas · toca cada una para ponerle título'); });
      }).catch(function (e) { fail(e); render(); });
    },
    galfoto: function (d, el) {
      pickFiles(false).then(function (fs) {
        if (!fs.length) return; el.disabled = true; el.innerHTML = '<span class="spin"></span> Subiendo…';
        return upload(fs[0], 'galeria').then(function (url) { S.edit.foto = url; rerenderModal(); toast('Foto lista · toca Guardar'); });
      }).catch(function (e) { fail(e); rerenderModal(); });
    },
    galsave: function () {
      var e = S.edit; busy(true);
      q(sb.from('galeria').update({ titulo: e.titulo || '', categoria: e.categoria, etiqueta: e.etiqueta, orden: Math.round(num(e.orden)), foto: e.foto }).eq('id', e.id).select().single()).then(function (g) {
        var i = S.gal.findIndex(function (x) { return x.id === g.id; }); S.gal[i] = g; S.gal.sort(function (a, b) { return a.orden - b.orden || a.id - b.id; }); closeModal(); render(); toast('Foto guardada');
      }).catch(function (er) { busy(false); fail(er); });
    },
    galdel: function () {
      if (!confirm('¿Quitar esta foto de la galería?')) return;
      var id = S.edit.id; q(sb.from('galeria').delete().eq('id', id)).then(function () { S.gal = S.gal.filter(function (g) { return g.id !== id; }); closeModal(); render(); toast('Foto eliminada'); }).catch(fail);
    },
    deladm: function (d) {
      var a = S.admins.filter(function (x) { return x.user_id === d.id; })[0];
      if (!a || !confirm('¿Quitarle el acceso al panel a ' + a.email + '?')) return;
      q(sb.from('admins').delete().eq('user_id', d.id)).then(loadUsers).then(render).then(function () { toast('Acceso quitado'); }).catch(fail);
    },
    delinv: function (d) {
      if (!confirm('¿Borrar la invitación de ' + d.e + '?')) return;
      q(sb.from('admin_invitaciones').delete().eq('email', d.e)).then(loadUsers).then(render).catch(fail);
    }
  };

  var FORMS2 = {
    sitio: function (f) {
      return q(sb.from('sitio').upsert({ id: 1, horario: f.elements.horario.value.trim(), ubicacion: f.elements.ubicacion.value.trim() }).select().single()).then(function (d) { S.sitio = d; toast('Guardado · ya está en la web'); }).catch(fail);
    },
    pw: function (f) { return q(sb.auth.updateUser({ password: f.elements.pw.value })).then(function () { f.reset(); toast('Contraseña cambiada'); }).catch(fail); },
    inv: function (f) {
      var email = f.elements.email.value.trim().toLowerCase();
      if (S.admins.some(function (a) { return a.email === email; })) return toast('Ese correo ya tiene acceso', true);
      return q(sb.from('admin_invitaciones').upsert({ email: email, rol: f.elements.rol.value }).select().single()).then(function (i) {
        f.reset(); return loadUsers().then(function () { render(); window.open('https://wa.me/?text=' + encodeURIComponent(invMsg(i)), '_blank'); toast('Invitación creada · código ' + i.codigo); });
      }).catch(fail);
    }
  };

  /* ---------- eventos ---------- */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]'); if (!el) return;
    var fn = ACT[el.dataset.act]; if (!fn) return;
    if (el.tagName === 'BUTTON' || el.tagName === 'A' && el.getAttribute('href') === '#') ev.preventDefault();
    if (el.dataset.act === 'ovclose' && ev.target !== el) return;
    ev.stopPropagation();
    fn(el.dataset, el, ev);
  });
  document.addEventListener('submit', function (ev) {
    var f = ev.target, k = f.dataset.form; if (!k) return; ev.preventDefault();
    var fn = FORMS[k] || FORMS2[k]; if (!fn) return;
    var b = f.querySelector('button'), t = b && b.innerHTML; if (b) { b.disabled = true; b.innerHTML = '<span class="spin"></span>'; }
    Promise.resolve(fn(f)).then(function () { if (b && b.isConnected) { b.disabled = false; b.innerHTML = t; } });
  });
  function onField(ev) {
    var el = ev.target;
    if (el.dataset.f && S.edit) {
      S.edit[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value;
      if (ev.type === 'change' && (el.dataset.f === 'fecha_evento' || el.dataset.f === 'fecha_entrega' || el.dataset.f === 'fecha_devolucion' || el.dataset.f === 'pagado' || el.dataset.f === 'total' || el.dataset.f === 'foto')) rerenderModal();
      if (ev.type === 'change' && el.dataset.f === 'fecha_entrega' && S.edit.fecha_devolucion && S.edit.fecha_devolucion < el.value) { S.edit.fecha_devolucion = el.value; rerenderModal(); }
    } else if (el.dataset.it != null && S.edit && ev.type === 'change') {
      S.edit.items[+el.dataset.it][el.dataset.k] = num(el.value); rerenderModal();
    } else if (el.dataset.filter) {
      S.f[el.dataset.filter] = el.value;
      if (el.dataset.filter === 'q' && ev.type === 'input') {
        clearTimeout(onField.t); onField.t = setTimeout(function () { var pos = el.selectionStart; render(); var n = $('[data-filter=q]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }, 180);
      } else if (ev.type === 'change') render();
    }
  }
  document.addEventListener('input', onField);
  document.addEventListener('change', onField);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.ov')) closeModal(); });

  // Actualiza solo cada minuto si la pestaña está visible y no hay nada abierto
  setInterval(function () {
    if (!S.me || document.hidden || S.edit || $('.ov')) return;
    loadAll().then(function () { var a = document.activeElement; if (!a || !a.dataset || !a.dataset.filter) render(); }).catch(function () {});
  }, 60000);

  sb.auth.onAuthStateChange(function (evt) {
    if (evt === 'PASSWORD_RECOVERY') { S.recovery = true; renderAuth(); }
    if (evt === 'SIGNED_OUT') { S.me = null; }
  });
  window.JIRO_ADMIN = { S: S, ACT: ACT }; // para pruebas
  boot();
})();
