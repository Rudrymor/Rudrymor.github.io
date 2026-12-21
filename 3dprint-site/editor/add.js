'use strict';
const $=id=>document.getElementById(id);
let photoVersion=0, publicationTarget=null, currentWork=null;
let category='decor',items=[],samples=[],mobile=[],selected,prepared='',version=0;
async function get(path){
 const r=await fetch(path,{cache:'no-store'});
 if(!r.ok)throw Error();
 return r.json();
}
function reset(){
 publicationTarget=null;
 $('confirm').hidden=true;$('msg').textContent='';
 if($('download').href)URL.revokeObjectURL($('download').href);
 prepared='';
}
function setPhoto(item){
 selected=item;
 $('photo').hidden=!item;
 if(item)$('photo').src=item.preview||'../'+item.image;
}
function show(cat){
 reset();photoVersion++;version++;category=cat;currentWork=null;$('manage').hidden=true;$('card').hidden=false;
 const toys=cat==='decor';
 $('card').reset();setPhoto(null);
 $('toys').setAttribute('aria-pressed',toys);
 $('parts').setAttribute('aria-pressed',!toys);
 $('pricing').hidden=!toys;$('price').disabled=!toys;
 $('visit').href='../order.html#'+(toys?'toys':'parts');
 const list=items.filter(i=>i.category===cat);
 $('count').textContent='Мои работы · '+list.length;
 $('rail').replaceChildren(...list.map(i=>{
 const f=document.createElement('figure'),pic=new Image(),caption=document.createElement('span'),btn=document.createElement('button');
 pic.src=i.preview||'../'+i.image;pic.alt='';caption.textContent=i.name;btn.type='button';btn.append(pic,caption);btn.setAttribute('aria-pressed','false');
 btn.title='Управление работой «'+i.name+'»';
 if(i.hidden){const tag=document.createElement('small');tag.textContent='Снята с сайта';btn.append(tag);btn.className='off'}
 btn.onclick=()=>selectWork(i,btn);f.append(btn);return f;
 }));
 const sample=samples.find(i=>i.category===cat);
 $('sample').hidden=!sample||items.some(i=>i.id===sample.id||i.name===sample.name||(sample.id===9212&&i.id===1797838256226));
 $('sample').textContent=toys?'Черепашка':'Шкив';
 $('sample').onclick=()=>{
 reset();photoVersion++;version++;$('file').value='';setPhoto(sample);$('title').value=sample.name;
 $('price').value=parseInt(sample.price)||'';$('desc').value=sample.description;
 };
}
function selectWork(work,btn){
 reset();version++;currentWork=work;
 for(const el of $('rail').querySelectorAll('button'))el.setAttribute('aria-pressed',el===btn);
 $('card').hidden=true;$('manage').hidden=false;
 $('work-name').textContent=work.name;
 $('work-text').textContent=work.description||'';
 $('work-price').textContent=work.category==='decor'?work.price||'':'';
 $('work-image').src=work.preview||'../'+work.image;
 $('visibility').textContent=work.hidden?'Вернуть на сайт':'Снять с сайта';
 $('visibility').title=work.hidden?'Вернуть в ленту ту же работу с фотографией.':'Скрыть из ленты. Работу можно будет вернуть.';
}
$('new-work').onclick=()=>{
 reset();version++;currentWork=null;$('manage').hidden=true;$('card').hidden=false;
 for(const el of $('rail').querySelectorAll('button'))el.setAttribute('aria-pressed','false');
};
function prepare(work,action,file,data){
 const text=JSON.stringify(data,null,2);
 const blob=new Blob([text],{type:'application/json'});
 if(blob.size>5000000)throw Error('Список слишком большой. Используйте редактор на компьютере.');
 prepared=text;publicationTarget={work,action,file};
 $('download').href=URL.createObjectURL(blob);$('download').download=file;
 $('filename').textContent=file;
 $('edit-file').href='https://github.com/Rudrymor/Rudrymor.github.io/edit/main/3dprint-site/'+file;
 $('upload-file').title='Загрузить '+file+' в GitHub под тем же именем';
 $('verify').textContent=action==='add'?'Проверить публикацию':'Проверить изменение';
 $('verify').title='Проверить, появилось ли изменение на сайте';
 $('confirm').hidden=false;requestAnimationFrame(()=>$('confirm').scrollIntoView({block:'start'}));
}
async function manage(action){
 const work=currentWork;
 if(!work)return;
 if(action==='delete'&&!window.confirm('Удалить «'+work.name+'» из каталога сайта? После подтверждения в GitHub вернуть карточку одной кнопкой будет нельзя. Отдельный файл фотографии останется в репозитории.'))return;
 reset();const n=++version;
 $('msg').textContent='Сверяем каталог…';
 try{
 const [base,extra]=await Promise.all([get('../catalog.json'),get('../mobile.json')]);
 if(n!==version)return;
 const matches=base.items.concat(extra.items).filter(x=>x.id===work.id);
 if(matches.length!==1||JSON.stringify(matches[0])!==JSON.stringify(work))throw Error('Карточка изменилась. Обновите страницу и выберите работу заново.');
 const fromPhone=extra.items.includes(matches[0]),data=fromPhone?extra:base;
 if(action==='delete')data.items=data.items.filter(x=>x.id!==work.id);
 else if(action==='show')delete matches[0].hidden;
 else matches[0].hidden=true;
 $('msg').textContent='';
 prepare(work,action,fromPhone?'mobile.json':'catalog.json',data);
 }catch(e){if(n===version)$('msg').textContent=e.message||'Не удалось загрузить каталог. Попробуйте ещё раз.'}
}
$('visibility').onclick=()=>manage(currentWork.hidden?'show':'hide');
$('delete-work').onclick=()=>manage('delete');
$('card').oninput=()=>{version++;reset()};
$('file').onchange=async()=>{
 version++;const file=$('file').files[0],n=++photoVersion;
 setPhoto(null);
 if(!file)return;
 try{
 if(file.size>25000000)throw Error();
 const img=await createImageBitmap(file);
 if(n!==photoVersion){img.close();return}
 const scale=Math.min(1,960/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
 canvas.width=img.width*scale;canvas.height=img.height*scale;
 const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close();
 setPhoto({id:Date.now(),preview:canvas.toDataURL('image/jpeg',.84)});
 }catch{$('msg').textContent='Выберите другое фото до 25 МБ.'}
};
$('card').onsubmit=async e=>{
 e.preventDefault();reset();
 const name=$('title').value.trim(),n=++version;
 if(!selected||!name){$('msg').textContent='Выберите фото и укажите название.';return}
 const work={...selected,category,name,description:$('desc').value.trim(),price:category==='decor'?$('price').value+' ₽':''};
 try{
 const [base,latest]=await Promise.all([get('../catalog.json'),get('../mobile.json')]);
 if(n!==version)return;
 if(JSON.stringify(latest.items)!==JSON.stringify(mobile))throw Error('Список изменился. Обновите страницу.');
 if([...base.items,...mobile].some(i=>i.id===work.id||(work.id===9212&&i.id===1797838256226)||i.name.toLowerCase()===name.toLowerCase()))throw Error('Такая работа уже есть на сайте.');
 prepare(work,'add','mobile.json',{...latest,items:[...mobile,work]});
 }catch(err){$('msg').textContent=err.message||'Обновите страницу и повторите попытку.'}
};
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(prepared);$('copy').textContent='Скопировано ✓'}
 catch{$('copy').textContent='Скачайте файл по ссылке ниже'}
};
(async()=>{
 try{
 const [base,extra,res]=await Promise.all([get('../catalog.json'),get('../mobile.json'),get('samples.json')]);
 mobile=extra.items;items=base.items.concat(mobile);samples=res;
 $('toys').onclick=()=>show('decor');$('parts').onclick=()=>show('techno');
 show(location.hash==='#parts'?'techno':'decor');
 $('sample').disabled=$('save').disabled=false;
 }catch{$('msg').textContent='Не удалось загрузить каталог. Обновите страницу.'}
})();
