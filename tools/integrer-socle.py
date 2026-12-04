#!/usr/bin/env python3
"""Recopie le socle (app/socle/*) DANS app/index.html (entre les repères SOCLE), puis copie la page
en index.html à la racine (fichier à publier ou à ouvrir sur le téléphone : un seul fichier).
Usage : python3 tools/integrer-socle.py"""
import pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
A = R / 'app'
idx = A / 'index.html'
s = idx.read_text(encoding='utf-8')
css = (A / 'socle' / 'socle.css').read_text(encoding='utf-8')
js = ((A / 'socle' / 'socle.js').read_text(encoding='utf-8') + '\n' + (A / 'socle' / 'hote-pointage.js').read_text(encoding='utf-8')).replace('</script', '<\\/script')
bloc_css = '<!-- SOCLE:CSS -->\n<style>\n' + css + '\n</style>\n<!-- /SOCLE:CSS -->'
bloc_js = '<!-- SOCLE:JS -->\n<script>\n' + js + '\n</script>\n<!-- /SOCLE:JS -->'
if '<!-- SOCLE:CSS -->' in s:
    s = re.sub(r'<!-- SOCLE:CSS -->.*?<!-- /SOCLE:CSS -->', lambda m: bloc_css, s, flags=re.S)
    s = re.sub(r'<!-- SOCLE:JS -->.*?<!-- /SOCLE:JS -->', lambda m: bloc_js, s, flags=re.S)
else:
    i = s.index('</head>'); s = s[:i] + bloc_css + '\n' + s[i:]
    i = s.rindex('</body>') if '</body>' in s else len(s); s = s[:i] + bloc_js + '\n' + s[i:]
idx.write_text(s, encoding='utf-8')
(R / 'index.html').write_text(s, encoding='utf-8')
print('Socle intégré dans app/index.html et index.html')
