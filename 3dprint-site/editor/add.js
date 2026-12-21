'use strict';
const $=id=>document.getElementById(id);
let category='decor',items=[],samples=[],mobile=[],selected,prepared='',version=0;
async function get(path){
 const r=await fetch(path,{cache:'no-store'});
 if(!r.ok)throw Error();
 return r.json();
}
function reset(){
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
 reset();version++;category=cat;
 const toys=cat==='decor';
 $('card').reset();setPhoto(null);
 $('toys').setAttribute('aria-pressed',toys);
 $('parts').setAttribute('aria-pressed',!toys);
 $('pricing').hidden=!toys;$('price').disabled=!toys;
 $('visit').href='../order.html#'+(toys?'toys':'parts');
 const list=items.filter(i=>i.category===cat && i.hidden!==true);
 $('count').textContent='Мои работы · '+list.length;
 $('rail').replaceChildren(...list.map(i=>{
 const f=document.createElement('figure'),pic=new Image(),caption=document.createElement('figcaption');
 pic.src=i.preview||'../'+i.image;pic.alt='';caption.textContent=i.name;f.append(pic,caption);return f;
 }));
 const sample=samples.find(i=>i.category===cat);
 $('sample').hidden=!sample||items.some(i=>i.id===sample.id||i.name===sample.name||(sample.id===9212&&i.id===1797838256226));
 $('sample').textContent=toys?'Черепашка':'Шкив';
 $('sample').onclick=()=>{
 reset();version++;$('file').value='';setPhoto(sample);$('title').value=sample.name;
 $('price').value=parseInt(sample.price)||'';$('desc').value=sample.description;
 };
}
$('card').oninput=reset;
$('file').onchange=async()=>{
 const file=$('file').files[0],n=++version;
 setPhoto(null);
 if(!file)return;
 try{
 if(file.size>25000000)throw Error();
 const img=await createImageBitmap(file);
 if(n!==version){img.close();return}
 const scale=Math.min(1,960/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
 canvas.width=img.width*scale;canvas.height=img.height*scale;
 const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close();
 setPhoto({id:Date.now(),preview:canvas.toDataURL('image/jpeg',.84)});
 }catch{$('msg').textContent='Выберите другое фото до 25 МБ.'}
};
$('card').onsubmit=async e=>{
 e.preventDefault();reset();
 const name=$('title').value.trim(),n=version;
 if(!selected||!name){$('msg').textContent='Выберите фото и укажите название.';return}
 const work={...selected,category,name,description:$('desc').value.trim(),price:category==='decor'?$('price').value+' ₽':''};
 try{
 const [base,latest]=await Promise.all([get('../catalog.json'),get('../mobile.json')]);
 if(n!==version)return;
 if(JSON.stringify(latest.items)!==JSON.stringify(mobile))throw Error('Список изменился. Обновите страницу.');
 if([...base.items,...mobile].some(i=>i.id===work.id||(work.id===9212&&i.id===1797838256226)||i.name.toLowerCase()===name.toLowerCase()))throw Error('Такая работа уже есть на сайте.');
 prepared=JSON.stringify({items:[...mobile,work]},null,2);
 const blob=new Blob([prepared],{type:'application/json'});
 if(blob.size>5000000)throw Error('Список слишком большой. Добавьте работу через компьютер.');
 $('download').href=URL.createObjectURL(blob);
 $('confirm').hidden=false;$('confirm').scrollIntoView({behavior:'smooth'});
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
