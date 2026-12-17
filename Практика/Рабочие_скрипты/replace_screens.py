from pathlib import Path
import hashlib
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

base = Path('screens_practice')
old = {hashlib.sha256(p.read_bytes()).hexdigest(): p.stem for p in (base / 'cropped').glob('*.png')}
doc = Document('ИУ5-34Б_Стеганцева_Отчёт_по_практике_со_скриншотами.docx')
replaced = []
for shape in doc.inline_shapes:
    blips = shape._inline.xpath('.//a:blip')
    if not blips:
        continue
    blip = blips[0]
    rid = blip.get(qn('r:embed'))
    digest = hashlib.sha256(doc.part.related_parts[rid].blob).hexdigest()
    name = old.get(digest)
    if not name:
        continue
    path = base / 'clean' / (name + '.jpg')
    if not path.exists():
        raise RuntimeError(f'Missing screen: {name}')
    new_rid, _ = doc.part.get_or_add_image(str(path))
    blip.set(qn('r:embed'), new_rid)
    fill = blip.getparent()
    rect = fill.find(qn('a:srcRect'))
    if rect is None:
        rect = OxmlElement('a:srcRect')
        blip.addnext(rect)
    for key, value in {'l': 8416, 't': 11980, 'r': 8840, 'b': 7335}.items():
        rect.set(key, str(value))
    replaced.append(name)
if len(replaced) != 19:
    raise RuntimeError(f'Expected 19 replacements, got {len(replaced)}: {replaced}')
out = 'ИУ5-34Б_Стеганцева_Отчёт_без_курсора.docx'
doc.save(out)
print(out, len(replaced), replaced)
