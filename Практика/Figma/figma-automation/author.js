(async()=>{let tmp=[];try{
const p=figma.currentPage;await p.loadAsync();
const [base,b,s,m,add]=await Promise.all(['10:510','10:1117','271:575','271:659','199:291'].map(id=>figma.getNodeByIdAsync(id)))
if(s.parent.id!==p.id||!s.children.some(n=>n.name==='Затемнение')||add.reactions[0].actions[0].destinationId!==s.id)throw Error('Проверить экран 35')
const copy=(n,parent)=>{let x=n.x,y=n.y,c=n.clone();parent.appendChild(c);c.x=x;c.y=y;return c}
const edit=async(n,v)=>{if(!v)throw Error(n.name+" "+n.x+" "+n.y);await figma.loadFontAsync(n.fontName);n.characters=v}
const link=async(n,t,mode='NAVIGATE')=>{await n.setReactionsAsync([{trigger:{type:'ON_CLICK'},actions:[{type:'NODE',navigation:mode,destinationId:t.id,transition:null}]}]);if(n.reactions[0].actions[0].destinationId!==t.id)throw Error(n.name)}
function stage(y,name){let f=base.clone();tmp.push(f);f.x=s.x;f.y=y;f.name=name;return f}
let good=stage(1000,'36 - Добавление автора - исправленная фамилия'),done=stage(2000,'37 - Авторы - запись добавлена')
let table=done.children.find(n=>n.name==='Контейнер таблицы');table.resize(table.width,248)
let vals=['4','Пушкин','Александр','Сергеевич','Россия']
for(let n of done.children.slice()){
if(n.y>=472&&n.x>=298&&n.y!==474){n.y+=50;if(n.type==='TEXT')await edit(n,'Показано записей: 4')}
if(n.x>298&&Math.round(n.y)===424&&n.type==='TEXT'){let c=copy(n,done);c.y+=50;await edit(c,vals[[312,388,646,876,1146].indexOf(Math.round(n.x))])}
if(n.y===408&&n.type==='RECTANGLE')copy(n,done).y+=50
if(n.name.includes('Добавить запись'))await link(n,s)
}
if(!done.children.some(n=>n.characters==='Пушкин'))throw Error('Строка')
for(let n of good.children)if(n.x>=258)n.remove()
await link(good.children.find(n=>n.name==='Авторы'),base)
let labels=['Фамилия *','Имя *','Отчество','Страна'], values=['Пушкин','Александр','Сергеевич','Россия']
for(let src of b.children.filter(n=>n.x>=298&&Math.round(n.y)!==304)){
let n=copy(src,good)
if(n.y>=398)n.y-=94
if(n.y===194)n.resize(n.width,416)
if(n.type==='TEXT'){
let v=({30:'КАТАЛОГ / НОВЫЙ АВТОР',81:'Добавление автора',218:'Сведения об авторе',257:'Укажите фамилию, имя, отчество и страну автора.'})[n.y]
if(v){await figma.loadFontAsync(n.fontName);n.textAutoResize='WIDTH_AND_HEIGHT';await edit(n,v)}}
if(n.type==='INSTANCE'){
if(src.y>600){if(n.x<1100)await link(n,base);else{await edit(n.children[0],'Сохранить автора');n.name='Сохранить автора';await link(n,done)}}
else{let i=(n.y<350?0:2)+(n.x<700?0:1);n.name='Поле '+labels[i];await n.setReactionsAsync([]);await edit(n.children[0],labels[i]);await edit(n.children[2],values[i]);n.children[2].fills=base.children.find(a=>a.name==='Толстой').fills}
}}
let bad=good.clone();tmp.push(bad)
let surname=bad.children.find(n=>n.name==='Поле Фамилия *')
await edit(surname.children[2],'Пушк1н');await link(surname,good)
await link(bad.children.find(n=>n.name==='Сохранить автора'),m,'OVERLAY')
if(!m.children.some(n=>n.reactions.length&&n.reactions[0].actions[0].type==='CLOSE'))throw Error('Закрытие')
for(let f of [good,done])if(p.children.some(n=>!tmp.includes(n)&&n.x<f.x+1440&&n.x+n.width>f.x&&n.y<f.y+900&&n.y+n.height>f.y))throw Error('Пересечение')
let old=s.children.slice()
for(let n of bad.children.slice())s.appendChild(n)
tmp=[];old.forEach(n=>n.remove());bad.remove()
p.selection=[s];figma.viewport.scrollAndZoomIntoView([s]);figma.closePlugin('Готово '+good.id+' '+done.id)
}catch(e){tmp.forEach(n=>n.remove());figma.closePlugin(String(e))}})()




