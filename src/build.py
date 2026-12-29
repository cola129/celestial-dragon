"""Собирает index.html из частей в этой папке."""
from pathlib import Path

here = Path(__file__).resolve().parent
parts = ['eng', 'veg', 'arch', 'trees', 'gnd', 'land', 'wx', 'skins', 'foes', 'levels', 'game']
js = '\n'.join((here / f'{p}.js').read_text('utf-8') for p in parts)
html = (here / 'head.html').read_text('utf-8') + '\n' + js + '\n</script></body></html>\n'
(here.parent / 'index.html').write_text(html, 'utf-8')
