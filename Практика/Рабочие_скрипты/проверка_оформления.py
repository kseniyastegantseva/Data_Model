from pathlib import Path
from docx import Document
from docx.shared import Cm, Pt
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_ROW_HEIGHT_RULE
src=Path('ИУ5-34Б_Стеганцева_Отчёт_по_практике_рабочий.docx'); d=Document(src)
for p in d.paragraphs:
 if p.style.name.startswith('Heading') or p.text.startswith(('Рисунок ','Таблица ')):
  pp=p._p.get_or_add_pPr(); x=OxmlElement('w:suppressAutoHyphens');pp.append(x)
 if p.text in ('АННОТАЦИЯ','СОДЕРЖАНИЕ'):
  x=OxmlElement('w:outlineLvl'); x.set(qn('w:val'),'9');p._p.get_or_add_pPr().append(x)
 if p.text.startswith('Таблица '):
  p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.alignment=WD_ALIGN_PARAGRAPH.LEFT;p.paragraph_format.line_spacing=1;p.paragraph_format.keep_with_next=True
 if p.text.startswith('Рисунок '):
  p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.line_spacing=1
for table in d.tables:
 for row in table.rows:
  row.height=Cm(.8);row.height_rule=WD_ROW_HEIGHT_RULE.AT_LEAST
  trpr=row._tr.get_or_add_trPr(); trpr.append(OxmlElement('w:cantSplit'))
 for i,row in enumerate(table.rows):
  for cell in row.cells:
   for p in cell.paragraphs:
    p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.line_spacing=1
    for run in p.runs:run.font.name='Times New Roman';run.font.size=Pt(12)
 if table.rows:
  trpr=table.rows[0]._tr.get_or_add_trPr()
  if trpr.find(qn('w:tblHeader')) is None:trpr.append(OxmlElement('w:tblHeader'))
sec=d.sections[0];sec.header_distance=sec.footer_distance=Cm(1.25)
out=Path('ИУ5-34Б_Стеганцева_Отчёт_по_практике_проверка_оформления.docx');d.save(out)
print('created',out.resolve(),'images',len(d.inline_shapes),'tables',len(d.tables))
