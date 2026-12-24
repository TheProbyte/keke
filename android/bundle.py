"""Bundle the web game so Android WebView never fetches a cross-origin font."""
import base64
from pathlib import Path
import sys

root = Path('web')
dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
html = (root/'index.html').read_text()
css = (root/'style.css').read_text()
for path in root.glob('*.woff2'):
    encoded = base64.b64encode(path.read_bytes()).decode()
    css = css.replace(path.name, 'data:font/woff2;base64,' + encoded)
for path in root.glob('*-LICENSE'):
    (dest/path.name).write_bytes(path.read_bytes())
html = html.replace('<link rel="stylesheet" href="style.css" />', '<style>' + css + '</style>')
for path in root.glob('*.js'):
    html = html.replace(f'<script src="{path.name}"></script>', '<script>' + path.read_text() + '</script>')
(dest/'music').mkdir(exist_ok=True)
for path in (root/'music').glob('*.ogg'):
    (dest/'music'/path.name).write_bytes(path.read_bytes())
assert 'href="style.css"' not in html and 'script src=' not in html and 'woff2;base64,' in html
(dest/'index.html').write_text(html)
