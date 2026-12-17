(async()=>{try{let p=figma.currentPage;await figma.loadAllPagesAsync();let R=p.children.filter(n=>n.type==='FRAME'),num=n=>parseInt(n.name),F=i=>R.find(n=>num(n)===i),acts=n=>(n.reactions||[]).flatMap(r=>r.actions||[r.action]),dest=n=>acts(n).map(a=>R.find(t=>t.id===a.destinationId)).map(t=>t?num(t)||'M':'?').join(','),label=n=>n.type==='INSTANCE'?n.findAll(t=>t.type==='TEXT').map(t=>t.characters).join('/'):n.name,show=s=>figma.showUI('<pre>'+s.replace(/</g,'&lt;')+'</pre>',{width:750,height:490});
if(!F(37)||p.children.some(n=>n.getPluginData('routes')))throw Error('Проверить страницу или повторный запуск')
let count=0,N=0,queue=[],created=[],x=Math.max(...p.children.map(n=>n.x+n.width))+160
let font=style=>({family:'Inter',style});for(let style of ['Regular','Semi Bold'])await figma.loadFontAsync(font(style))
let paint=h=>[{type:'SOLID',color:{r:(h>>16)/255,g:((h>>8)&255)/255,b:(h&255)/255}}]
function box(parent,w,h,X,Y,c,name){
let n=figma.createFrame();parent.appendChild(n);n.name=name;n.resize(w,h);n.x=X;n.y=Y;n.cornerRadius=8;n.fills=paint(c);return n}
function txt(n,s,X,Y,z=15,b=false,c=0x392c2e){let t=figma.createText();n.appendChild(t);t.fontName=font(b?'Semi Bold':'Regular');t.fontSize=z;t.characters=s;t.fills=paint(c);t.x=X;t.y=Y;return t}
function panel(title,sub,h=210,w=520){
let n=box(p,w,h,x+Math.floor(N/12)*880,N%12*620,0xffffff,title+' · '+sub);N++;created.push(n);n.setPluginData('routes','1');n.cornerRadius=14;n.effects=F(35)?R.find(a=>!num(a)).effects:[];txt(n,title,26,23,21,true,0x651e32);txt(n,sub,26,61,14,false,0x755f59);return n}
function link(n,t,mode='OVERLAY'){if(n&&!acts(n).length)queue.push([n,t,mode])}
function button(n,s,t,alt=false,mode='NAVIGATE'){
let a=box(n,154,42,n.width-(alt?346:180),n.height-66,alt?0xf5eeeb:0x89364b,s)
let v=txt(a,s,0,12,14,true,alt?0x78283c:0xffffff);v.x=(154-v.width)/2;link(a,t,mode)}
function note(title,msg){let n=panel(title,msg,166);button(n,'Закрыть');return n}
let backup=panel('Резервное копирование','База данных библиотеки',228)
txt(backup,'Документы / backups / library.sqlite',26,103)
button(backup,'Отмена',null,true);button(backup,'Создать копию',note('Копия создана','Файл library.sqlite сохранён в папке backups.'),'','SWAP')
let find=(r,re)=>r.children.find(n=>n.type==='INSTANCE'&&re.test(label(n)))
for(let r of R){link(r.children.find(n=>n.type==='TEXT'&&n.x<258&&/Резервное копирование/.test(n.characters)),backup)
for(let n of r.children.filter(n=>n.type==='INSTANCE'&&/^(Назад|Далее)$/.test(label(n))&&!acts(n).length))n.opacity=.42}
for(let n of F(1).children.filter(n=>n.x>=298&&n.y>=370&&n.y<500))link(n,F([2,6,7,9][Math.floor((n.x-298)/280)]),'NAVIGATE')
link(find(F(11),/Сохранить/),note('Заполните обязательные поля','Укажите название книги, жанр и издательство.'))
link(find(F(17),/Выполнить/),note('Запрос не введён','Введите SQL-запрос перед выполнением.'))
for(let i of [12,17]){let n=find(F(i),i===12?/Выполнить/:/Очистить/);if(n&&!acts(n).length)n.opacity=.45}
for(let [i,j] of [[18,28],[27,13],[32,14],[33,21]])for(let n of F(i).children.filter(n=>n.type==='INSTANCE'&&/Обзор|^3\./.test(label(n))))link(n,F(j),'NAVIGATE')
for(let i of [19,20,29,30,31,34]){let n=find(F(i),/^Начать/);if(n&&!acts(n).length)n.opacity=.45}
for(let i of [3,4,5,6,7,8,9,10,37]){
let r=F(i),texts=r.children.filter(n=>n.type==='TEXT'&&n.x>=298),title=texts.find(n=>n.y===81).characters
let cells=y=>texts.filter(n=>Math.abs(n.y-y)<4).sort((a,b)=>a.x-b.x).map(n=>n.characters)
let hdr=cells(275),rows=[324,374,424,474].map(cells).filter(a=>a[0]&&a[0]!=='—')
if(!rows.length)throw Error(title)
let col=i===9?7:1,term=rows[0][col],filterCol=[3,5,6,8,9,37].includes(i)?hdr.length-1:1
for(let k=0;k<3;k++){
let a=k===0?rows.filter(v=>v[col]===term):k===1?rows.filter(v=>v[filterCol]===rows[0][filterCol]):rows.slice().sort((a,b)=>Number(b[0])-Number(a[0]))
let sub=['Поиск по таблице','Фильтры','Сортировка'][k],q=[term,hdr[filterCol]+' = '+rows[0][filterCol],'ID по убыванию'][k]
let n=panel(title+' · '+sub,q,182+44*a.length,750)
a.forEach((v,j)=>{let line=box(n,698,40,26,94+44*j,0xfaf6ef,'Запись '+v[0]);let t=txt(line,v.join('    ·    '),12,11,14);if(t.width>674)t.fontSize=12})
button(n,'Сбросить');link(find(r,[/Поиск/,/Фильтры/,/Сортировка/][k]),n)}
if(i===3||i===37)continue
let fields=hdr.slice(1),form=panel('Добавить запись · '+title,'Заполните поля новой записи',184+Math.ceil(fields.length/2)*94,720)
fields.forEach((s,j)=>{let X=26+340*(j%2),Y=98+94*Math.floor(j/2);txt(form,s,X,Y,14,true);let field=box(form,326,44,X,Y+24,0xfaf6ef,s);txt(field,'Введите значение',12,13,14,false,0x806d66)})
let filled=form.clone();filled.y=N%12*620;filled.x=x+Math.floor(N++/12)*880;created.push(filled);filled.name=title+' · заполненная форма'
let vals={4:['Поэзия'],5:['Наука','Москва'],6:['Война и мир','INV-005','Зал 1, полка 3','Доступен'],7:['Волкова','Вера','Ивановна','—','vera@example.com'],8:['Крылова','Ирина','Вадимовна','Библиотекарь'],9:['1','2','1','2026-11-01','2026-11-15','—','Активна'],10:['Война и мир','Первый том']}[i]
filled.children.filter(n=>n.type==='FRAME').forEach((n,j)=>{n.children[0].characters=vals[j];n.children[0].fills=paint(0x392c2e)})
for(let n of form.children.filter(n=>n.type==='FRAME'))link(n,filled,'SWAP')
button(form,'Отмена',null,true);button(form,'Сохранить',note('Поля не заполнены','Заполните сведения о новой записи.'),false,'OVERLAY')
button(filled,'Отмена',null,true);button(filled,'Сохранить',note('Запись добавлена',title+' · '+vals.slice(0,2).join(' · ')),false,'SWAP')
link(find(r,/Добавить запись/),form)
}
for(let [n,t,mode] of queue){let a=t?{type:'NODE',destinationId:t.id,navigation:mode,transition:null}:{type:'CLOSE'};await n.setReactionsAsync([{trigger:{type:'ON_CLICK'},actions:[a]}]);count++}
let all=p.findAll(n=>n.reactions&&n.reactions.length),ids=new Set(p.findAll().map(n=>n.id)),bad=all.filter(n=>acts(n).some(a=>a.destinationId&&!ids.has(a.destinationId)))
let seen=new Set([F(1)]);for(let r of seen)for(let n of r.findAll(n=>n.reactions&&n.reactions.length))for(let a of acts(n)){let t=p.children.find(n=>n.id===a.destinationId);if(t&&t.type==='FRAME')seen.add(t)}
p.selection=[F(3)];figma.viewport.scrollAndZoomIntoView([F(3)])
show('Links '+count+' total '+all.length+' broken '+bad.length+' unreachable '+p.children.filter(n=>n.type==='FRAME'&&!seen.has(n)).map(n=>n.name).join('|'))
}catch(e){figma.closePlugin(String(e))}})()
