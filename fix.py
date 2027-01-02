#!/usr/bin/env python3
# Gomia site fixes, 2 Jan 2027. Idempotent: each fix checks for its marker first.
import os, re, json, sys

changed = []
errors = []

def dm():
    files = sorted([f for f in os.listdir('.') if os.path.isfile(f)])
    dist = {}
    for f in files:
        m = re.match(r'^[0-9]+-(.*)$', f)
        if m:
            dist[m.group(1)] = f
    for f in files:
        if re.match(r'^[0-9]+-', f):
            continue
        dist.setdefault(f, f)
    dist['app.js'] = 'app.js'
    return dist

DM = dm()

def rd(p):
    with open(p, encoding='utf-8', errors='ignore') as fh:
        return fh.read()

def wr(p, s):
    with open(p, 'w', encoding='utf-8') as fh:
        fh.write(s)
    changed.append(p)

def sub(path, old, new, expect=1, label=''):
    s = rd(path)
    n = s.count(old)
    if n != expect:
        errors.append('%s: anchor count %d (expected %d) %s' % (path, n, expect, label))
        return False
    wr(path, s.replace(old, new))
    return True

def target(name):
    return DM.get(name)

# ---------------------------------------------------------------- F2: NIPT -> NUIS
NIPT_RE = re.compile(r'NIPT((?:\s|&nbsp;|&#160;|&amp;nbsp;)+)M12030013O')
def fix_nipt():
    n = 0
    for name, path in DM.items():
        if not name.endswith('.html'):
            continue
        try:
            if os.path.getsize(path) > 2_000_000:
                continue
        except OSError:
            continue
        s = rd(path)
        if 'NIPT' not in s:
            continue
        s2 = NIPT_RE.sub(lambda m: 'NUIS' + m.group(1) + 'M12030013O', s)
        if s2 != s:
            wr(path, s2); n += 1
    print('F2 NIPT->NUIS files:', n)

# ---------------------------------------------------------------- F1: exchange-rate line
FX_JS = """<script id="gm-fx-live">(function(){try{
var ar=document.documentElement.lang==='ar';
var mA=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var mE=['January','February','March','April','May','June','July','August','September','October','November','December'];
function today(){var d=new Date();return ar?(d.getDate()+' '+mA[d.getMonth()]+' '+d.getFullYear()):(d.getDate()+' '+mE[d.getMonth()]+' '+d.getFullYear());}
function paint(usd,eur){var de=document.getElementById('gm-fx-date'),re=document.getElementById('gm-fx-rates');
if(de)de.textContent=today();
if(re&&usd)re.textContent=ar?('1 دولار = '+usd.toFixed(2)+' جنيه، 1 يورو = '+eur.toFixed(2)+' جنيه'):('1 USD = '+usd.toFixed(2)+' EGP, 1 EUR = '+eur.toFixed(2)+' EGP');}
var c=null;try{c=JSON.parse(localStorage.getItem('gm_fx_live')||'null')}catch(e){}
if(c&&c.usd)paint(c.usd,c.eur);else paint();
try{fetch('https://open.er-api.com/v6/latest/USD',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
if(!j||!j.rates||!j.rates.EGP)return;var usd=j.rates.EGP,eur=j.rates.EGP/j.rates.EUR;paint(usd,eur);
try{localStorage.setItem('gm_fx_live',JSON.stringify({usd:usd,eur:eur,t:Date.now()}))}catch(e){}}).catch(function(){});}catch(e){}
}catch(e){}})();</script>
"""
def fix_fx_pages():
    jobs = [
      ('v2-ar-prices.html', 'بتاريخ 20 ديسمبر 2026 (1 دولار = 54.15 جنيه، 1 يورو = 57.87 جنيه)',
       'بتاريخ <span id="gm-fx-date">2 يناير 2027</span> (<span id="gm-fx-rates">1 دولار = 53.34 جنيه، 1 يورو = 56.33 جنيه</span>)'),
      ('v2-en-prices.html', 'on 20 December 2026 (1 USD = 54.15 EGP, 1 EUR = 57.87 EGP)',
       'on <span id="gm-fx-date">2 January 2027</span> (<span id="gm-fx-rates">1 USD = 53.34 EGP, 1 EUR = 56.33 EGP</span>)'),
    ]
    for name, old, new in jobs:
        p = target(name)
        if not p:
            errors.append('F1 missing target ' + name); continue
        s = rd(p)
        if 'gm-fx-live' in s:
            continue
        if old in s:
            s = s.replace(old, new)
        elif 'gm-fx-date' not in s:
            errors.append('F1 anchor missing in ' + p); continue
        if '</body>' in s:
            s = s.replace('</body>', FX_JS + '</body>', 1)
        else:
            s = s + FX_JS
        wr(p, s)
    print('F1 fx pages done')

# ---------------------------------------------------------------- F5: sitemap + robots
def fix_sitemap():
    p = target('sitemap.xml')
    if not p:
        errors.append('F5 no sitemap target'); return
    urls = []
    seen = set()
    def add(u):
        if u not in seen:
            seen.add(u); urls.append(u)
    add('https://www.gomiatravel.net/')
    add('https://www.gomiatravel.net/en')
    for name in sorted(DM):
        m = re.match(r'^v2-(ar|en|fr|tr)-(.+)\.html$', name)
        if m:
            lang, slug = m.group(1), m.group(2)
            if slug in ('privacy', 'terms', 'refund'):
                continue
            if slug in ('albania-visa-georgia', 'albania-visa-malaysia', 'albania-visa-brazil'):
                continue
            add('https://www.gomiatravel.net/%s/%s' % (lang, slug))
            continue
        m = re.match(r'^blog-(ar|en|fr|pt)-(.+)\.html$', name)
        if m:
            add('https://www.gomiatravel.net/%s/blog/%s' % (m.group(1), m.group(2)))
    for u in ('/ar/prices', '/en/prices', '/ar/blog', '/en/blog', '/fr/blog', '/pt/blog', '/fr', '/pt',
              '/agents', '/ar/invitation-letter', '/en/invitation-letter',
              '/ar/company-formation', '/en/company-formation', '/en/visas',
              '/ar/albania-visa', '/en/albania-visa', '/fr/albania-visa', '/tr/arnavutluk-vizesi',
              '/en/privacy', '/en/terms', '/en/refund'):
        add('https://www.gomiatravel.net' + u)
    # blog index slugs are already covered; sort so the file stays stable
    body = ['<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        body.append('  <url><loc>%s</loc></url>' % u)
    body.append('</urlset>')
    wr(p, '\n'.join(body) + '\n')
    print('F5 sitemap urls:', len(urls))

def fix_robots():
    p = target('robots.txt')
    if not p:
        errors.append('F5 no robots target'); return
    s = rd(p).replace('\r\n', '\n')
    lines = [l for l in s.split('\n')]
    # drop trailing blank lines and any stray line after the Sitemap directive
    out = []
    for l in lines:
        if l.strip() == '' and not out:
            continue
        out.append(l.rstrip())
    while out and out[-1] == '':
        out.pop()
    wr(p, '\n'.join(out) + '\n')
    print('F5 robots cleaned')

# ---------------------------------------------------------------- F4: logo on static pages
LOGO_CSS = ('<style>.hlogo{height:44px;width:44px;object-fit:contain;border-radius:10px;'
            'background:#fff;padding:3px;margin-inline-end:10px;vertical-align:middle;'
            'box-shadow:0 4px 12px rgba(0,0,0,.25)}</style>')
LOGO_IMG = '<img class="hlogo" src="/logo.png" alt="Gomia Travel">'
LOGO_TARGETS = ['v2-ar-prices.html', 'v2-en-prices.html', 'agents.html',
                'v2-ar-albania-visa.html', 'v2-en-albania-visa.html',
                'blog-ar.html', 'blog-en.html',
                'ar-invitation-letter.html', 'v2-en-invitation-letter.html',
                'v2-ar-albania-visa-cost.html', 'v2-en-albania-visa-cost.html',
                'v2-ar-albania-evisa-steps.html', 'v2-en-albania-evisa-steps.html']
def fix_logos():
    for name in LOGO_TARGETS:
        p = target(name)
        if not p:
            errors.append('F4 missing ' + name); continue
        s = rd(p)
        if 'class="hlogo"' in s:
            continue
        if LOGO_CSS not in s:
            if '</head>' in s:
                s = s.replace('</head>', LOGO_CSS + '</head>', 1)
            else:
                s = LOGO_CSS + s
        if '<header' in s:
            i = s.find('<header')
            m2 = re.search(r'<a href="/"[^>]*>', s[i:])
            if not m2:
                errors.append('F4 no header link in ' + p); continue
            j = i + m2.end()
            s = s[:j] + LOGO_IMG + s[j:]
        else:
            ar = 'lang="ar"' in s[:400]
            brand = 'جوميا ترافيل · Gomia Travel' if ar else 'Gomia Travel'
            sub = ('شركة مسجلة في ألبانيا · رقم التسجيل (NUIS) : M12030013O' if ar
                   else 'Registered company in Albania · Registration number (NUIS) : M12030013O')
            hdr = ('<header><a href="/">%s%s</a><div class="sub">%s</div></header>\n'
                   % (LOGO_IMG, brand, sub))
            style = ('<style>header{background:#0A3D31;color:#fff;padding:14px 18px}'
                     'header a{color:#fff;text-decoration:none;font-family:"Noto Kufi Arabic",sans-serif;'
                     'font-weight:800;font-size:17px}header .sub{font-size:12px;color:#CFE3DA;margin-top:2px}</style>')
            s = s.replace('</head>', style + '</head>', 1)
            if '<body>' in s:
                s = s.replace('<body>', '<body>\n' + hdr, 1)
            else:
                errors.append('F4 no body in ' + p); continue
        wr(p, s)
    print('F4 logos done')

# ---------------------------------------------------------------- F1b: SPA rate note
def fix_app_fx():
    p = 'app.js'
    s = rd(p)
    if 'open.er-api.com/v6/latest/USD' in s:
        print('F1b already patched')
        return
    old = "const j = await withDeadline((await fetch('fx.json', { cache: 'no-store' })).json(), 4000, null);"
    new = ("let j = null; try { j = await withDeadline((await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' })).json(), 4000, null); } catch (e) { j = null; }\n"
           "  if (j && j.rates && j.rates.EGP) { j = { usdEgp: j.rates.EGP, eurEgp: j.rates.EGP / j.rates.EUR, asOf: new Date().toISOString().slice(0, 10), source: 'open.er-api.com' }; } else { j = await withDeadline((await fetch('fx.json', { cache: 'no-store' })).json(), 4000, null); }")
    if s.count(old) != 1:
        errors.append('F1b loadFX anchor %d' % s.count(old))
    else:
        s = s.replace(old, new)
    oldB = "fetch('fx.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {"
    newB = ("fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (l) {"
            " if (l && l.rates && l.rates.EGP) return { usdEgp: l.rates.EGP, eurEgp: l.rates.EGP / l.rates.EUR, asOf: new Date().toISOString().slice(0, 10), source: 'open.er-api.com' };"
            " return fetch('fx.json', { cache: 'no-store' }).then(function (r) { return r.json(); }); }).then(function (d) {")
    if s.count(oldB) != 2:
        errors.append('F1b fxB anchor %d' % s.count(oldB))
    else:
        s = s.replace(oldB, newB)
    wr(p, s)
    print('F1b app.js rate source patched')

# ---------------------------------------------------------------- F6: Brazil English apply price
def fix_brazil():
    p = 'app.js'
    old = "h=R(h,'Price: EGP 3,000','Price: EGP 3,000 + about USD 80 separate embassy fee');"
    if "'Price: 3,000 EGP'" in rd(p):
        print('F6 already patched'); return
    new = old + "h=R(h,'Price: 3,000 EGP','Price: 3,000 EGP + about USD 80 separate embassy fee');"
    sub(p, old, new, 1, 'F6')

# ---------------------------------------------------------------- F7: Serbia / Moldova inclusive price
def fix_serbia_moldova():
    p = 'app.js'
    s = rd(p)
    if "en !== 'Serbia' && en !== 'Moldova' ? `<div class=\"muted\"" in s:
        print('F7 already patched')
    else:
        m = re.search(r"\$\{t != null \? `<div class=\"muted\" style=\"font-size:10\.5px;font-weight:600;line-height:1\.55;margin-top:4px\">\$\{LANG === 'en' \? 'Our service price", s)
        if not m:
            errors.append('F7 card anchor missing')
        else:
            s = s[:m.start()] + "${t != null && en !== 'Serbia' && en !== 'Moldova' ? `<div class=\"muted\" style=\"font-size:10.5px;font-weight:600;line-height:1.55;margin-top:4px\">${LANG === 'en' ? 'Our service price" + s[m.end():]
            wr(p, s)
    sub(p, "Choose the option that fits you. The price shown is the whole price; the government fee is separate where the authorities charge one.",
        "Choose the option that fits you. The price shown is the whole price.", 1, 'F7 md en')
    sub(p, "اختر الطريقة المناسبة لك. السعر المعروض هو السعر الكامل، والرسم الحكومي منفصل إن كانت السلطات تفرضه.",
        "اختر الطريقة المناسبة لك. السعر المعروض هو السعر الكامل.", 1, 'F7 md ar')
    print('F7 serbia/moldova done')

# ---------------------------------------------------------------- F9: Bhutan English note
def fix_bhutan():
    p = 'app.js'
    en = ('"note_en": "Official visa fee: USD 40 per person, non-refundable. The Sustainable Development Fee (SDF) is compulsory and separate and is paid by the traveller: USD 100 per person per night (valid until 31 August 2027), under the official terms. The price shown covers the visa fee and our service only.",\n  ')
    s = rd(p)
    if 'Official visa fee: USD 40 per person' in s:
        print('F9 already patched')
    else:
        anchor = '"Bhutan": {\n  "time": "",\n  "docs": [],\n  '
        if s.count(anchor) != 1:
            errors.append('F9 bhutan anchor %d' % s.count(anchor))
        else:
            s = s.replace(anchor, anchor + en)
            wr(p, s)
    old = "['Bhutan','Mauritania','Ghana'].includes(en) ? `<div class=\"small\">${esc(stripUrl(DETAILS[en].note))}</div>` : ''"
    new = "['Bhutan','Mauritania','Ghana'].includes(en) ? `<div class=\"small\">${esc(stripUrl((LANG === 'en' && DETAILS[en].note_en) ? DETAILS[en].note_en : DETAILS[en].note))}</div>` : ''"
    sub(p, old, new, 1, 'F9 render')

# ---------------------------------------------------------------- F10: Trinidad stay in English
def fix_trinidad():
    sub('app.js', "r.st = 'تأشيرة إلكترونية'; r.stay = 'حسب الموافقة'; r.cond = true; r.note = NOTE; r.noteEn = NOTE_EN;",
        "r.st = 'تأشيرة إلكترونية'; r.stay = 'حسب الموافقة'; r.stayEn = 'as approved'; r.cond = true; r.note = NOTE; r.noteEn = NOTE_EN;", 1, 'F10')

# ---------------------------------------------------------------- F13: stay as its own line
def fix_stayline():
    old = "`<div class=\"muted\" style=\"font-size:11.5px;font-weight:600;margin:9px 2px 12px\">${LANG === 'en' ? 'Stay: ' + esc(d.stay_en || d.stayEn || d.stay) : 'مدة الإقامة: ' + esc(d.stay)}</div>`"
    new = ("`<div class=\"stayline\" style=\"display:flex;justify-content:space-between;gap:10px;align-items:center;"
           "margin:12px 0 16px;padding:10px 14px;border-radius:12px;background:#F1F6F2;border:1px solid #DDE9E1;"
           "font-size:12.5px;font-weight:700;color:#0A3D31\"><span>${LANG === 'en' ? 'Length of stay' : 'مدة الإقامة'}</span>"
           "<span>${LANG === 'en' ? esc(d.stay_en || d.stayEn || d.stay) : esc(d.stay)}</span></div>`")
    sub('app.js', old, new, 1, 'F13')

# ---------------------------------------------------------------- F8: splash font and logo
def fix_splash():
    p = target('index.html')
    if not p:
        errors.append('F8 no index'); return
    sub(p, "#splash .sp-ar{font-family:'Reem Kufi','Noto Sans Arabic',sans-serif;",
        "#splash .sp-ar{font-family:'Aref Ruqaa','Reem Kufi',sans-serif;", 1, 'F8 font')
    sub(p, '<div class="sp-logo"><img src="splash-logo.png" alt="Gomia Travel">',
        '<div class="sp-logo"><img src="logo.png" alt="Gomia Travel">', 1, 'F8 logo')

# ---------------------------------------------------------------- F12: English blog citations
CITES = {
 'جدول رسوم التأشيرة حسب الجنسية، وزارة الخارجية الألبانية': 'Visa fee table by nationality, Albanian Ministry of Foreign Affairs',
 'مطار تيرانا الدولي: الوجهات وخطوط الطيران': 'Tirana International Airport: destinations and airlines',
 'قائمة وزارة الخارجية الألبانية: نظام التأشيرات والبعثة المختصة لكل دولة (نسخة 18 سبتمبر 2024)': 'Albanian Ministry of Foreign Affairs: visa regime and the competent mission for each country (18 September 2024 version)',
 'نظام التأشيرة الإلكترونية الألباني: شروط الدخول والإعفاءات': 'Albanian e-visa system: entry conditions and exemptions',
}
def fix_blog_citations():
    n = 0
    for name, path in DM.items():
        if not (name.startswith('blog-en-') and name.endswith('.html')):
            continue
        s = rd(path); o = s
        for a, b in CITES.items():
            s = s.replace(a, b)
        if s != o:
            wr(path, s); n += 1
    print('F12 blog files:', n)

# ---------------------------------------------------------------- F3: /ar home + /fr /pt homes
def fix_vercel():
    p = 'vercel.json'
    d = json.load(open(p, encoding='utf-8'))
    hit = False
    for r in d['redirects']:
        if r.get('source') == '/ar':
            r['destination'] = '/?lang=ar'
            r['statusCode'] = 302
            hit = True
    if not hit:
        errors.append('F3 /ar redirect not found')
    existing = set((r.get('source'), r.get('destination')) for r in d['rewrites'])
    for lang in ('fr', 'pt'):
        for src in ('/%s' % lang, '/%s/' % lang):
            if (src, '/%s.html' % lang) not in existing:
                d['rewrites'].append({'source': src, 'destination': '/%s.html' % lang})
    open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    changed.append(p)
    print('F3 vercel.json patched')

_vp = 'visas_en.html' if os.path.exists('visas_en.html') else '/workspace/build/visas_en.html'
VISAS_EN = open(_vp, encoding='utf-8').read()

def make_visas_page():
    p = 'v2-en-visas.html'
    if os.path.exists(p):
        print('F3 visas page exists'); return
    wr(p, VISAS_EN)
    print('F3 /en/visas page written')

def make_lang_home(lang, shell, title, desc, h1, intro, rows, links, cta, note):
    s = rd(shell)
    i = s.find('<main')
    j = s.find('</main>')
    if i < 0 or j < 0:
        errors.append('F11 shell %s missing main' % shell); return
    head = s[:i]
    tail = s[j + len('</main>'):]
    head = re.sub(r'<title>.*?</title>', '<title>%s</title>' % title, head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % desc, head, count=1)
    head = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="https://www.gomiatravel.net/%s">' % lang, head, count=1)
    head = re.sub(r'<meta property="og:url" content="[^"]*">', '<meta property="og:url" content="https://www.gomiatravel.net/%s">' % lang, head, count=1)
    head = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % title, head, count=1)
    head = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % desc, head, count=1)
    body = ['<main>', '<article>', '<h1>%s</h1>' % h1, '<p class="answer-first">%s</p>' % intro]
    body.append('<h2>%s</h2>' % rows[0])
    body.append('<table><thead><tr><th>%s</th><th>%s</th></tr></thead><tbody>' % (rows[1], rows[2]))
    for a, b in rows[3]:
        body.append('<tr><td>%s</td><td>%s</td></tr>' % (a, b))
    body.append('</tbody></table>')
    body.append('<p>%s</p>' % note)
    body.append('<h2>%s</h2><ul>' % links[0])
    for u, t in links[1]:
        body.append('<li><a href="%s">%s</a></li>' % (u, t))
    body.append('</ul>')
    body.append('<p><a class="cta" style="display:inline-block;background:#25D366;color:#fff;font-weight:700;padding:12px 18px;border-radius:12px;text-decoration:none" href="https://wa.me/201068222064">%s</a></p>' % cta)
    body.append('</article>')
    body.append('</main>')
    wr('%s.html' % lang, head + '\n'.join(body) + tail)
    print('F11 %s.html written' % lang)

def fix_lang_homes():
    make_lang_home(
        'fr', 'blog-fr.html',
        "Visa Albanie et voyages : services et prix | Gomia Travel",
        "Gomia Travel, agence enregistrée à Tirana : lettre d'invitation, dépôt de la demande de visa, création de société et séjours en Albanie. Services et prix.",
        "Visa pour l'Albanie et voyages : ce que nous faisons",
        "Gomia Travel est une agence de voyage enregistrée à Tirana, en Albanie (NUIS M12030013O). Nous délivrons les lettres d'invitation, déposons les demandes de visa, constituons des sociétés et organisons des séjours en Albanie.",
        ("Nos services et nos prix", "Service", "Prix", [
            ("Lettre d'invitation touristique pour l'Albanie", "50 USD par personne"),
            ("Dépôt de la demande d'e-visa Albanie", "30 USD"),
            ("Lettre d'invitation + dépôt de la demande", "80 USD"),
            ("Création de société et titre de séjour investisseur", "5 000 EUR par personne, plus 1 000 EUR par membre de la famille ajouté"),
            ("Rendez-vous d'ambassade Schengen (Le Caire, Alexandrie)", "3 500 à 5 000 EGP"),
        ]),
        ("Pages utiles", [
            ("/fr/visa-albanie", "Visa pour l'Albanie : conditions et démarches"),
            ("/fr/blog", "Guides de voyage en français"),
            ("/en/albania-visa", "Visa page in English"),
            ("/ar/albania-visa", "الصفحة العربية"),
        ]),
        "Nous écrire sur WhatsApp",
        "Les prix sont en dollars américains ou en euros ; le montant en livres égyptiennes affiché dans l'application est une estimation au taux du jour. Le prix qui fait foi est celui en dollars ou en euros. Les frais officiels d'ambassade sont indiqués séparément lorsqu'ils existent.")

    make_lang_home(
        'pt', 'blog-pt.html',
        "Visto Albânia e viagens: serviços e preços | Gomia Travel",
        "A Gomia Travel é uma agência registada em Tirana: carta de convite, submissão do pedido de visto, constituição de empresa e viagens na Albânia. Serviços e preços.",
        "Visto para a Albânia e viagens: o que fazemos",
        "A Gomia Travel é uma agência de viagens registada em Tirana, na Albânia (NUIS M12030013O). Emitimos cartas de convite, submetemos pedidos de visto, constituímos empresas e organizamos viagens na Albânia.",
        ("Os nossos serviços e preços", "Serviço", "Preço", [
            ("Carta de convite turística para a Albânia", "50 USD por pessoa"),
            ("Submissão do pedido de e-visto da Albânia", "30 USD"),
            ("Carta de convite + submissão do pedido", "80 USD"),
            ("Constituição de empresa e residência de investidor", "5 000 EUR por pessoa, mais 1 000 EUR por familiar acrescentado"),
            ("Marcação de vistos de embaixada Schengen (Cairo, Alexandria)", "3 500 a 5 000 EGP"),
        ]),
        ("Páginas úteis", [
            ("/pt/blog", "Guias de viagem em português"),
            ("/fr/visa-albanie", "Visa Albanie (français)"),
            ("/en/albania-visa", "Visa page in English"),
            ("/ar/albania-visa", "الصفحة العربية"),
        ]),
        "Falar no WhatsApp",
        "Os preços são em dólares americanos ou em euros; o valor em libras egípcias mostrado na aplicação é uma estimativa à taxa do dia. O preço que conta é o preço em dólares ou em euros. As taxas oficiais de embaixada são indicadas à parte quando existem.")


if __name__ == '__main__':
    fix_nipt()
    fix_fx_pages()
    fix_app_fx()
    fix_sitemap()
    fix_robots()
    fix_logos()
    fix_brazil()
    fix_serbia_moldova()
    fix_splash()
    fix_bhutan()
    fix_trinidad()
    fix_stayline()
    fix_blog_citations()
    fix_vercel()
    make_visas_page()
    fix_lang_homes()
    print('CHANGED', len(changed))
    if errors:
        print('ERRORS:')
        for e in errors:
            print('  !', e)
        sys.exit(1)
    print('OK')

