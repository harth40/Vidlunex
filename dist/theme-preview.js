"use strict";
// Reference canvas matches the measured 408 × 864 UEZY screenshots.
// Only decorative assets vary; the coordinates are shared by all ten themes.
window.uezyThemePreview = (() => {
  const ns='http://www.w3.org/2000/svg';
  let serial=0;
  function node(tag,attrs={},copy){const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,String(v));if(copy!==undefined)n.textContent=copy;return n;}
  function phone(item,screen='home',small=false){
    const uid='uezy-'+(++serial),svg=node('svg',{viewBox:'0 0 408 864',role:'img','aria-label':item.name+' — '+({home:'الرئيسية',tabs:'التبويبات',settings:'الإعدادات',web:'التصفح'}[screen]),class:'uezy-phone',direction:'ltr'});
    const [base,pane,accent,ink]=item.colors;
    const defs=node('defs'),clip=node('clipPath',{id:uid+'-clip'});
    clip.append(node('rect',{x:15,y:16,width:377,height:818,rx:42}));defs.append(clip);
    const material=node('pattern',{id:uid+'-material',width:60,height:30,patternUnits:'userSpaceOnUse'});
    material.append(node('image',{href:'/skins/'+item.id+'/linen.png',width:60,height:30}));defs.append(material);svg.append(defs);
    svg.append(node('rect',{x:4,y:4,width:400,height:856,rx:57,fill:'#080b10',stroke:'#62707a','stroke-width':3}));
    const canvas=node('g',{'clip-path':'url(#'+uid+'-clip)'});svg.append(canvas);
    const art='/media/'+item.art+'.webp';
    const rect=(g,x,y,w,h,r,fill,extra={})=>{const n=node('rect',{x,y,width:w,height:h,rx:r,fill,...extra});g.append(n);return n;};
    const text=(g,copy,x,y,size=14,color=ink,anchor='end',weight=400)=>{const n=node('text',{x,y,'font-size':size,fill:color,'text-anchor':anchor,'font-family':'Vidia, Arial, sans-serif','font-weight':weight},copy);g.append(n);return n;};
    const image=(g,href,x,y,w,h)=>{const n=node('image',{href,x,y,width:w,height:h,preserveAspectRatio:'xMidYMid meet'});g.append(n);return n;};
    const skin=(g,x,y,w,h,r=18,decorate=true)=>{
      const group=node('g'),clipId=uid+'-surface-'+(++serial),mask=node('clipPath',{id:clipId});
      mask.append(node('rect',{x,y,width:w,height:h,rx:r}));defs.append(mask);group.setAttribute('clip-path','url(#'+clipId+')');g.append(group);
      rect(group,x,y,w,h,r,'url(#'+uid+'-material)');
      if(w>=200&&h<=100){
        const bar=r>=25,sourceHeight=bar?181:212,cap=Math.min(w/4,h*.8),sourceCap=250;
        const patch=(sx,sw,dx,dw)=>{const crop=node('svg',{x:dx,y,width:dw,height:h,viewBox:sx+' 0 '+sw+' '+sourceHeight,preserveAspectRatio:'none'});crop.append(node('image',{href:'/skins/'+item.id+'/'+(bar?'bar.png':'surface.png'),width:1230,height:sourceHeight}));group.append(crop);};
        patch(decorate&&!bar?0:400,sourceCap,x,cap);patch(sourceCap,1230-2*sourceCap,x+cap,w-2*cap);patch(650,sourceCap,x+w-cap,cap);
        rect(group,x+1,y+1,w-2,h-2,Math.max(1,r-1),'none',{stroke:'#c9a66c','stroke-width':1});
      }else{
        rect(group,x+1,y+1,w-2,h-2,Math.max(1,r-1),'none',{stroke:'#c7a36d','stroke-width':1.2});
        rect(group,x+4,y+4,w-8,h-8,Math.max(1,r-4),'none',{stroke:'#b18c56','stroke-width':.65,'stroke-dasharray':'3 2','stroke-opacity':.8});
      }
      return group;
    };
    const icon=(g,kind,x,y,size=26)=>image(g,'/skins/'+item.id+'/icons/'+kind+'.png',x,y,size,size);
    function wallpaper(g){g.append(node('image',{href:art,x:15,y:16,width:377,height:818,preserveAspectRatio:'xMidYMid slice'}));}
    function home(g){
      wallpaper(g);
      rect(g,16,169,376,61,0,'#000',{'fill-opacity':.28});
      image(g,'/media/uezy-orb.png',31,177,52,52);text(g,'UEZY Browser',93,208,24,'#fff','start',500);
      icon(g,'palette',322,177,30);text(g,'الخلفيات والثيمات',338,217,10,'#fff','middle');
      skin(g,27,233,350,41,28);image(g,'/skins/'+item.id+'/ornament.png',64,241,24,23);icon(g,'search',33,241,25);icon(g,'microphone',341,240,27);text(g,'ابحث أو أدخل عنوان موقع',327,258,15);
      rect(g,27,283,350,42,1,'#fff');text(g,'مساحة الإعلان',202,309,13,'#59616a','middle');
      for(const [x,title,symbol,color]of [[27,'Google','G','#4285f4'],[147,'YouTube','▶','#ff2534']]){
        rect(g,x,335,114,348,19,'#000',{'fill-opacity':.16,stroke:accent,'stroke-opacity':.8,'stroke-width':1});
        text(g,symbol,x+57,512,31,color,'middle',700);text(g,title,x+57,532,14,'#fff','middle',500);
      }
      skin(g,267,335,110,348,18);text(g,'المواقع المحفوظة',322,351,11,ink,'middle',600);
      const sites=[['Pinterest','#e60023','P'],['Wikipedia','#f2f2f2','W'],['Gmail','#ea4335','M'],['Reddit','#ff4500','●'],['GitHub','#bfcad1','●'],['Twitch','#9146ff','T'],['Spotify','#1ed760','≋'],['Maps','#4285f4','◆']];
      sites.forEach(([name,color,letter],i)=>{const y=361+i*32;skin(g,272,y,101,27,13);text(g,name,315,y+18,11,ink,'middle');rect(g,352,y+5,17,17,8,color);text(g,letter,360,y+17,11,name==='Wikipedia'?'#333':'#fff','middle',700);});
      text(g,'+',322,669,23,ink,'middle');text(g,'الصفحات المحفوظة',374,703,13,'#fff','end',600);
      skin(g,27,715,350,51,18);icon(g,'star',342,727,27);text(g,'احفظ صفحة',337,746,15);
      skin(g,24,778,357,46,28);
      [['more','المزيد'],['tools','الأدوات'],['add','جديد'],['tabs','علامات التبويب'],['back','رجوع']].forEach(([kind,label],i)=>{const x=60+i*71;icon(g,kind,x-14,779,28);text(g,label,x,816,9,ink,'middle');});
    }
    function tabs(g){
      wallpaper(g);skin(g,28,65,37,37,19);text(g,'1▢',47,89,14,ink,'middle');
      skin(g,73,65,304,36,26);text(g,'البحث في علامات التبويب',343,88,12);icon(g,'search',347,69,28);
      skin(g,206,110,171,200,21);icon(g,'close',215,117,27);text(g,'UEZY Browser',294,135,12,ink,'middle',600);image(g,'/media/uezy-orb.png',349,117,25,25);
      const preview=node('svg',{x:211,y:151,width:161,height:153,viewBox:'0 130 408 386',preserveAspectRatio:'xMidYMid slice'});home(preview);g.append(preview);
      skin(g,125,731,153,37,26);icon(g,'private',157,738,22);text(g,'خفي',154,753,12);icon(g,'tabs',245,737,24);text(g,'عادي',242,753,12);
      skin(g,28,776,348,46,27);text(g,'تم',43,804,14,ink,'middle');icon(g,'add',185,783,32);text(g,'إغلاق الكل',366,805,15,item.tone==='light'?'#ad2437':'#ff8c99');
    }
    function settings(g){
      home(g);rect(g,15,16,377,818,0,'#000',{'fill-opacity':.6});skin(g,16,211,373,618,28);
      rect(g,186,219,36,3,2,accent);skin(g,31,230,343,47,20,false);image(g,'/skins/'+item.id+'/ornament.png',86,237,36,30);icon(g,'close',47,239,29);text(g,'الإعدادات',367,258,20,ink,'end',600);
      const row=(y,title,sub,kind,decorate=true)=>{skin(g,31,y,343,56,18,decorate);icon(g,kind,329,y+8,40);text(g,title,323,y+23,15,ink,'end',600);if(sub)text(g,sub,323,y+42,11);};
      row(286,'لغة التطبيق','العربية','globe');
      skin(g,31,350,343,56,18,false);text(g,'زر الترجمة العائم',362,373,15,ink,'end',600);text(g,'اضغط لفتح أدوات الترجمة · اسحب لتحريك الزر',362,392,10);rect(g,43,373,29,14,7,accent,{'fill-opacity':.4});rect(g,43,370,20,20,10,accent);
      skin(g,31,414,343,40,14);text(g,'حجم الزر · صغير',202,439,12,ink,'middle');row(462,'تخصيص الرئيسية','الأقسام وحجم الاختصارات والخلفية','home');
      text(g,'تخصيص واجهة المتصفح',370,552,12);row(567,'المظهر',item.tone==='light'?'فاتح':'داكن','palette');row(631,'محرك البحث','','search',false);text(g,'Google',48,666,12,ink,'start');row(696,'حجم النص في المواقع','100%','text');
      text(g,'الحماية من الإعلانات',370,786,13,ink,'end',600);skin(g,31,801,343,56,18);
    }
    function web(g){
      wallpaper(g);skin(g,22,65,364,44,26);icon(g,'lock',28,72,29);text(g,'www.google.com',204,93,14,ink,'middle',600);icon(g,'refresh',348,73,28);
      rect(g,16,122,376,643,0,'#fbfcff');text(g,'محتوى صفحة الويب',204,340,20,'#5e6875','middle');text(g,'يبقى محتوى المواقع كما هو',204,373,13,'#778290','middle');
      skin(g,24,778,357,46,28);['back','forward','add','tabs','more'].forEach((kind,i)=>icon(g,kind,45+71*i,784,32));
    }
    ({home,tabs,settings,web}[screen]||home)(canvas);
    rect(canvas,15,16,377,42,0,'#000',{'fill-opacity':.28});text(canvas,'8:18',29,43,12,'#fff','start');text(canvas,'▴ ▴ ▰',369,43,12,'#fff');rect(svg,192,29,20,20,10,'#02050b',{stroke:'#343c47','stroke-width':2});rect(svg,157,838,94,4,2,'#eef4fa');
    return svg;
  }
  function stage(item){
    const wrap=document.createElement('div');wrap.className='theme-stage';
    const controls=document.createElement('div');controls.className='screen-tabs';controls.setAttribute('role','group');controls.setAttribute('aria-label','واجهة المعاينة');
    const canvas=document.createElement('div');canvas.className='theme-screen';
    function show(screen){
      if(screen==='design'){const img=document.createElement('img');img.src='/media/'+item.art+'-preview.png';img.alt='الثيم كاملًا: الرئيسية والتبويبات والإعدادات';img.className='design-reference';canvas.replaceChildren(img);}
      else canvas.replaceChildren(phone(item,screen));
      for(const b of controls.children)b.setAttribute('aria-pressed',String(b.dataset.screen===screen));
    }
    for(const [key,label]of [['design','الثيم كاملًا'],['home','الرئيسية'],['tabs','التبويبات'],['settings','الإعدادات'],['web','التصفح']]){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.screen=key;b.addEventListener('click',()=>show(key));controls.append(b);}
    wrap.append(controls,canvas);show('design');return wrap;
  }
  return {phone,stage};
})();
