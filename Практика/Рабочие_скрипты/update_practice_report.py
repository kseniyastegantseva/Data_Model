from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_ROW_HEIGHT_RULE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from pathlib import Path
D=Document('Отчёт_практика_библиотека_черновик.docx');sec=D.sections[0];sec.header_distance=sec.footer_distance=Cm(1.25)
for name in ['Heading 1','Heading 2']:
 s=D.styles[name];s.font.name='Times New Roman';s.font.color.rgb=RGBColor(0,0,0);s.font.bold=True;s.paragraph_format.space_before=Pt(22);s.paragraph_format.space_after=Pt(22);s.paragraph_format.keep_with_next=True
s=D.styles['Heading 1'];s.font.size=Pt(16);s.paragraph_format.first_line_indent=Cm(0);s.paragraph_format.alignment=WD_ALIGN_PARAGRAPH.CENTER;s.paragraph_format.page_break_before=True
s=D.styles['Heading 2'];s.font.size=Pt(14);s.paragraph_format.first_line_indent=Cm(1.25);s.paragraph_format.alignment=WD_ALIGN_PARAGRAPH.LEFT
hy=OxmlElement('w:autoHyphenation');hy.set(qn('w:val'),'true');D.settings.element.append(hy)
for p in D.paragraphs:
 if '[отчество уточняется]' in p.text:
  for r in p.runs:r.text=r.text.replace(' [отчество уточняется]','')
 if p.text.startswith('Для описания деятельности и границ системы подготовлены'):
  p.text='Функциональная модель IDEF0 и модель архитектуры C4 представлены в приложении Б. На рисунке Б.1 показаны контекстная диаграмма A–0 и основные функции A0: обработка запроса, оформление выдачи и приём возврата. Входами служат запрос, сведения о читателе и возвращаемый экземпляр; управление задают правила библиотеки и правила выдачи и возврата. Механизмы выполнения – программное обеспечение и персонал.'
  q=D.add_paragraph('Декомпозиции на рисунках Б.2–Б.4 уточняют поиск книги и экземпляра, оформление выдачи, изменение статуса экземпляра и возврат. Эти схемы описывают исходные процессы библиотечной системы; бронирование в интерактивном прототипе дополняет их сценарием заявки и подлежит согласованию с моделью при последующей реализации.');p._p.addnext(q._p)
  r=D.add_paragraph('Контекст системы на рисунке Б.5 включает читателя, сотрудника библиотеки и АИС «Библиотека». На уровне контейнеров (рисунок Б.6) выделены интерфейсы пользователей, сервер приложения, сервис поиска каталога и база данных. Компонентное представление приведено на рисунке Б.7. Эти схемы фиксируют проектное представление архитектуры и не подтверждают реализацию перечисленных компонентов.');q._p.addnext(r._p)
 if p.text.startswith('Дата обращения'):pass
 for r in p.runs:
  if '—' in r.text:r.text=r.text.replace('—','–')
for i,t in enumerate(D.tables):
 for row in t.rows:
  row.height=Cm(.8);row.height_rule=WD_ROW_HEIGHT_RULE.AT_LEAST
 if t.rows:
  trPr=t.rows[0]._tr.get_or_add_trPr();hdr=OxmlElement('w:tblHeader');hdr.set(qn('w:val'),'true');trPr.append(hdr)
for p in D.paragraphs:
 if p.text=='Таблица 1 – Пользовательские роли':
  x=D.add_paragraph('Цели и основные действия двух ролей представлены в таблице 1.');p._p.addprevious(x._p)
 if p.text.startswith('Выбор роли для демонстрационного входа'):
  pass
# Add entity specification immediately before data-scheme subsection.
anchor=next(p for p in D.paragraphs if p.text=='3.2 Даталогическая схема')
sub=D.add_heading('3.2 Спецификация основных сущностей',level=2);anchor._p.addprevious(sub._p)
x=D.add_paragraph('Состав основных сущностей и их назначение приведены в таблице 2. Сведения о книгах используются в каталоге и карточках; экземпляры нужны при подготовке книги к выдаче; данные читателя и сотрудника участвуют в учёте выдачи.');anchor._p.addprevious(x._p)
caption=D.add_paragraph('Таблица 2 – Спецификация сущностей модели данных');caption.paragraph_format.first_line_indent=Cm(0);caption.paragraph_format.keep_with_next=True;anchor._p.addprevious(caption._p)
rows=[('Сущность','Основные атрибуты и назначение'),('Книга','Идентификатор, название, год издания, жанр, издательство.'),('Автор','Идентификатор, фамилия, имя, отчество, страна; связь с книгами.'),('Жанр','Идентификатор и название жанра.'),('Издательство','Идентификатор, название и город.'),('Экземпляр','Идентификатор, книга, инвентарный номер, местоположение и статус.'),('Читатель','Идентификатор, фамилия, имя, отчество, телефон и электронная почта.'),('Сотрудник','Идентификатор, фамилия, имя, отчество и должность.'),('Выдача','Идентификатор, экземпляр, читатель, сотрудник, даты выдачи и возврата, статус.')]
t=D.add_table(rows=0,cols=2);t.style='Table Grid'
for row in rows:
 cells=t.add_row().cells
 for c,text in zip(cells,row):
  c.text=text
  for para in c.paragraphs:
   para.paragraph_format.first_line_indent=Cm(0);para.paragraph_format.line_spacing=1
   for rr in para.runs:rr.font.name='Times New Roman';rr.font.size=Pt(12)
 t.rows[-1].height=Cm(.8);t.rows[-1].height_rule=WD_ROW_HEIGHT_RULE.AT_LEAST
anchor._p.addprevious(t._tbl);anchor.text='3.3 Даталогическая схема'
for p in D.paragraphs:
 if p.text=='Таблица 2 – План проверки прототипа':p.text='Таблица 3 – План проверки прототипа'
 if 'В таблице 2 приведён план проверки' in p.text:
  for r in p.runs:r.text=r.text.replace('таблице 2','таблице 3')
# show original PDF sheets in appendix, one image per page
D.add_heading('ПРИЛОЖЕНИЕ Б',level=1)
p=D.add_paragraph('ФУНКЦИОНАЛЬНАЯ МОДЕЛЬ И МОДЕЛЬ АРХИТЕКТУРЫ');p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.first_line_indent=Cm(0);p.runs[0].bold=True
schemes = Path(__file__).resolve().parents[1] / 'Схемы'
items=[('IDEF0/scheme_idef_1.png','Контекстная диаграмма A–0 и основные функции A0'),('IDEF0/scheme_idef_2.png','Декомпозиции функций A1 и A2'),('IDEF0/scheme_idef_3.png','Декомпозиции функций A22 и A222'),('IDEF0/scheme_idef_4.png','Декомпозиции функций A3 и A32'),('C4/scheme_c4_1.png','Контекст системы в модели C4'),('C4/scheme_c4_2.png','Контейнеры системы в модели C4'),('C4/scheme_c4_3.png','Компоненты системы в модели C4')]
for i,(file,cap) in enumerate(items,1):
 if i>1:D.add_page_break()
 p=D.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.keep_with_next=True
 p.add_run().add_picture(str(schemes / file),height=Cm(19.2) if i<=4 else None,width=None if i<=4 else Cm(16.5))
 p=D.add_paragraph(f'Рисунок Б.{i} – {cap}');p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.first_line_indent=Cm(0);p.paragraph_format.line_spacing=1
# Remove outdated claim that diagrams still have to be inserted.
for p in D.paragraphs:
 for r in p.runs:
  if 'включить модели IDEF0 и C4,' in r.text:r.text=r.text.replace('включить модели IDEF0 и C4, ', '').replace('включить модели IDEF0 и C4,','')
out=Path.cwd()/'ИУ5-34Б_Стеганцева_Отчёт_по_практике_рабочий.docx';D.save(out);print(out)
