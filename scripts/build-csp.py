import base64
import hashlib
import re
from html.parser import HTMLParser
from pathlib import Path


PAGES = (
    'index.html',
    'app/index.html',
    'bascont/index.html',
    'correos_cor/index.html',
    'gestor/index.html',
)


class InlineAttributeCollector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.handlers = set()
        self.inline_content = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag.lower() == 'script' and not attributes.get('src'):
            self.inline_content.append('inline script')
        for name, value in attrs:
            if name and value is not None and name.lower() == 'style':
                self.inline_content.append('style attribute')
            if name and value is not None and name.lower().startswith('on'):
                self.handlers.add(value.strip())


def source_hash(value):
    digest = hashlib.sha256(value.encode('utf-8')).digest()
    return "'sha256-" + base64.b64encode(digest).decode('ascii') + "'"


collector = InlineAttributeCollector()
for page in PAGES:
    collector.feed(Path(page).read_text(encoding='utf-8'))

if collector.inline_content:
    raise SystemExit('CSP build refuses inline scripts or style attributes: ' + ', '.join(collector.inline_content))

handler_hashes = ' '.join(sorted(source_hash(value) for value in collector.handlers))
policy = (
    "default-src 'self'; "
    "script-src 'self' https://challenges.cloudflare.com https://www.google.com https://www.gstatic.com; "
    f"script-src-attr 'unsafe-hashes' {handler_hashes}; "
    "style-src 'self'; "
    "style-src-attr 'none'; "
    "font-src 'self' data:; "
    "img-src 'self' data: https://www.google.com https://www.gstatic.com; "
    "connect-src 'self' https://challenges.cloudflare.com https://www.google.com https://www.gstatic.com; "
    "frame-src https://challenges.cloudflare.com https://www.google.com; "
    "worker-src 'self' blob:; "
    "manifest-src 'self'; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "frame-ancestors 'none'; "
    "form-action 'self'; "
    "upgrade-insecure-requests"
)

htaccess = Path('.htaccess')
contents = htaccess.read_text(encoding='utf-8')
updated, replacements = re.subn(
    r'^\s*Header always set Content-Security-Policy "[^"]*"\s*$',
    f'  Header always set Content-Security-Policy "{policy}"',
    contents,
    count=1,
    flags=re.M,
)
if replacements != 1:
    raise SystemExit('Expected exactly one Content-Security-Policy header in .htaccess.')

htaccess.write_text(updated, encoding='utf-8')
print(f'Updated CSP with {len(collector.handlers)} explicit inline-handler hashes.')
