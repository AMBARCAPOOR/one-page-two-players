# Folds the page, its code, data, picture and typefaces into one file: ../index.html. Run from this folder: python3 make_page.py
import base64, os, re, json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
def face(name, p, w): return "@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}" % (name, w, b64('fonts/' + p))
def sub(s, a, b):
    assert s.count(a) == 1, a[:70]
    return s.replace(a, b)
def fonts(s, css):
    s, n = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>', lambda m: '<style>' + css + '</style>', s)
    assert n == 1
    return s
js = lambda t: t.replace('</script', '<\\/script')
data = lambda i, text: f'<script type="application/json" id="{i}">' + text.replace('</', '<\\/') + '</script>'
def finish(s, name):
    s = sub(s, '<!DOCTYPE html>\n', f'<!DOCTYPE html>\n<!-- {name} | v1 | 12_24_2026 | self-contained copy, works offline -->\n')
    open('../index.html', 'w').write(s)
    print('wrote ../index.html', round(len(s) / 1e6, 2), 'MB')

s = fonts(open('site/index.html').read(), face('Bodoni Moda', 'bodoni-moda-latin-opsz-normal.woff2', '400 900') + face('Libre Franklin', 'libre-franklin-latin-wght-normal.woff2', '100 900'))
s = sub(s, '<script src="canon.js"></script>', '<script>' + js(open('site/canon.js').read()) + '</script>')
finish(s, 'One page, two players')
