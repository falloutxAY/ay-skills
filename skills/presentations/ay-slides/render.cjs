const fs = require('node:fs');
const path = require('node:path');

const [input, output, ...options] = process.argv.slice(2);
if (!input || !output || !/\.(html|pptx)$/i.test(output) || options.some(o => o !== '--dark')) {
  throw Error('Usage: node render.cjs deck.json|deck.html output.html|output.pptx [--dark]');
}
if (path.resolve(input) === path.resolve(output)) throw Error('Use a separate output file.');
const source = fs.readFileSync(input, 'utf8');
const embedded = /\.html$/i.test(input);
const json = embedded ? source.match(/<script id="ay-slides" type="application\/json">([\s\S]*?)<\/script>/)?.[1] : source;
if (!json) throw Error('Expected HTML created by ay-slides.');
const {slides} = JSON.parse(json);
if (!Array.isArray(slides) || !slides.length) throw Error('Expected a nonempty slides array.');
const dark = options.includes('--dark');
const palettes = [['FAFAF8','17212A','2457A7','505D6A'],['14191E','F5F3ED','94BEFF','B9C3D0']];
const colors = palettes[Number(dark)];
const [paper, ink, blue, muted] = colors;
const valid = value => typeof value === 'string' && value.trim().length > 0;

function layout(s, index) {
  const items = [];
  function check(ok, message) {
    if (!ok) throw Error(`Slide ${index + 1}: ${message}`);
  }
  check(valid(s?.title), 'missing title');
  for (const key of ['source','notes','body','label']) {
    if (s[key] !== undefined) check(valid(s[key]), `invalid ${key}`);
  }
  const add = (type,x,y,w,h,props={}) => items.push({type,x,y,w,h,...props});
  function text(str,x,y,w,h,size,props={}) {
    check(valid(str), 'empty text block');
    add('text',x,y,w,h,{str,size,color:ink,...props});
  }
  function image(x,y,w,h,cover=false) {
    check(valid(s.image) && valid(s.alt), 'supply image and alt text');
    if (!embedded) {
      const root = fs.realpathSync(path.dirname(input));
      const file = fs.realpathSync(path.resolve(root,s.image));
      const relative = path.relative(root,file);
      check(!relative.startsWith('..') && !path.isAbsolute(relative), 'keep images beside the deck');
      const ext = path.extname(file).toLowerCase();
      check(['.png','.jpg','.jpeg'].includes(ext), 'use PNG or JPEG');
      s.image = `data:image/${ext === '.png' ? 'png' : 'jpeg'};base64,${fs.readFileSync(file).toString('base64')}`;
    }
    check(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(s.image), 'invalid embedded image');
    add('image',x,y,w,h,{cover});
  }
  const heading = () => text(s.title,60,90,1160,145,54,{bold:true});
  const center = {align:'center',bold:true};
  if (!['cover','photo','number','section'].includes(s.layout)) {
    add('rule',60,38,1160,2);
    if (s.label) text(s.label,60,48,1020,32,19,{bold:true,color:blue});
    text(String(index+1).padStart(2,'0'),1110,48,110,32,19,{align:'right'});
  }
  switch (s.layout) {
    case 'cover': {
      const left = s.image ? 652 : 80;
      if (s.image) image(0,0,592,720,true);
      if (s.label) text(s.label,left,76,1210-left,52,21,{color:blue,bold:true});
      text(s.title,left,150,1210-left,300,s.image ? 87 : 97,{serif:true});
      if (s.body) text(s.body,left,480,1210-left,144,32,{serif:true,italic:true});
      break;
    }
    case 'photo':
      check(valid(s.source), 'credit the photograph in source');
      image(0,0,1280,565,true);
      text(s.title,60,572,1160,80,36,{bold:true});
      break;
    case 'number':
      text(s.value,30,85,1220,245,173,{...center,color:blue});
      text(s.title,80,360,1120,150,56,center);
      if (s.body) text(s.body,100,526,1080,100,32,{align:'center'});
      break;
    case 'section':
    case 'statement':
    case 'quote':
      text(s.title,60,135,1150,318,70,{bold:s.layout!=='quote',serif:s.layout==='quote'});
      if (s.body) text(s.body,60,477,1080,150,33,{color:muted});
      break;
    case 'chart':
    case 'image':
      text(s.title,60,122,480,285,49,{bold:true});
      if (s.body) text(s.body,60,430,470,180,29,{color:blue});
      if (s.layout==='image') image(573,110,647,515);
      else {
        check(valid(s.body) && valid(s.source), 'chart needs units in body and a source');
        check(Array.isArray(s.labels) && s.labels.every(valid) && s.labels.length>=2 && s.labels.length<=6 &&
          Array.isArray(s.values) && s.values.length===s.labels.length &&
          s.values.every(v=>Number.isFinite(v) && v>=0) && Math.max(...s.values)>0,
          'use 2-6 matching labels and nonnegative numbers with a positive maximum');
        add('chart',570,125,640,475);
      }
      break;
    case 'table':
      heading();
      check(Array.isArray(s.rows) && s.rows.length>=2 && s.rows.length<=7 &&
        s.rows.every(row=>Array.isArray(row) && row.length===s.rows[0].length &&
          row.length>=2 && row.length<=4 && row.every(valid)), 'use a header and 1-6 equal rows of 2-4 strings');
      add('table',60,260,1160,365);
      break;
    case 'flow': {
      heading();
      check(Array.isArray(s.steps) && s.steps.every(valid) && s.steps.length>=2 && s.steps.length<=4,
        'use 2-4 short steps');
      const width=1210/s.steps.length;
      s.steps.forEach((step,j)=>{
        text(step,60+j*width,265,width-50,218,34,center);
        if(j) text('→',j*width+10,265,50,218,39,{...center,color:blue});
      });
      if(s.body) text(s.body,60,500,1160,110,30,{color:muted});
      break;
    }
    case 'text':
      heading();
      text(s.body,60,265,1080,350,34);
      break;
    default: check(false,`unknown layout: ${s.layout}`);
  }
  if (s.source) text(s.source,s.layout==='cover' && s.image ? 652 : 60,648,
    s.layout==='cover' && s.image ? 558 : 1160,58,19,{color:muted});
  return items;
}
const pages=slides.map(layout);
function html() {
  const template=fs.readFileSync(path.join(__dirname,'player.html'),'utf8');
  const data=JSON.stringify({slides,pages,palettes,dark}).replaceAll('<','\\u003c');
  fs.writeFileSync(output,template.replace('/*DATA*/',()=>data));
}

async function powerpoint() {
  const Pptx=require('pptxgenjs');
  const ppt=new Pptx();
  ppt.layout='LAYOUT_WIDE';
  ppt.title=slides[0].title;
  for(const [n,items] of pages.entries()) {
    const s=slides[n], slide=ppt.addSlide();
    slide.background={color:paper};
    if(s.notes) slide.addNotes(s.notes);
    for(const i of items) {
      const box={x:i.x/96,y:i.y/96,w:i.w/96,h:i.h/96};
      switch(i.type){
        case 'text':
          slide.addText(i.str,{...box,fontFace:i.serif?'Georgia':'Arial',fontSize:i.size*.75,
            bold:i.bold,italic:i.italic,color:i.color,align:i.align||'left',margin:0,
            paraSpaceAfter:0,valign:'middle'});
          break;
        case 'rule':
          slide.addShape(ppt.ShapeType.line,{...box,h:0,line:{color:ink,width:1.5}});
          break;
        case 'image': {
          const {imageSize}=require('image-size');
          const {width,height}=imageSize(Buffer.from(s.image.split(',')[1],'base64'));
          slide.addImage({...box,w:width/96,h:height/96,data:s.image,altText:s.alt,
            sizing:{type:i.cover?'cover':'contain',w:box.w,h:box.h}});
          break;
        }
        case 'chart':
          slide.addChart(ppt.ChartType.bar,[{name:s.body,labels:s.labels,values:s.values}],{
            ...box,barDir:'bar',catAxisOrientation:'maxMin',showValue:true,dataLabelPosition:'outEnd',
            dataLabelColor:ink,dataLabelFormatBold:true,dataLabelFormatFontSize:17,
            catAxisLabelColor:ink,catAxisLabelFontSize:16,valAxisHidden:true,valAxisMinVal:0,
            valAxisMaxVal:Math.max(...s.values)*1.25,valGridLine:{style:'none'},
            catAxisLineShow:false,chartColors:[blue],showLegend:false
          });
          break;
        case 'table':
          slide.addTable(s.rows.map((row,r)=>row.map(t=>({text:t,options:{bold:!r,color:r?ink:blue}}))),{
            ...box,colW:Array(s.rows[0].length).fill(box.w/s.rows[0].length),rowH:box.h/s.rows.length,
            fontFace:'Arial',fontSize:18,margin:[0,.1,0,0],
            border:[{type:'solid',pt:.6,color:muted},...Array(3).fill({type:'none'})],autoPage:false,valign:'middle'
          });
          break;
      }
    }
  }
  await ppt.writeFile({fileName:output});
}
if (/\.html$/i.test(output)) html();
else powerpoint().catch(error=>{console.error(error);process.exitCode=1;});
