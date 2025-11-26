const state={image:null,captionHeight:0,fontSize:20,fontColor:'#ffffff',strokeColor:'#000000',fontFamily:'system',fontWeight:'normal',bgColor:'#000000',bgOpacity:0.6,bgRadius:6,bgPadding:12,lineGap:0,align:'center',lines:[]}
const fileInput=document.getElementById('fileInput')
const fileName=document.getElementById('fileName')
const captionHeightInput=document.getElementById('captionHeight')
const fontSizeInput=document.getElementById('fontSize')
const fontColorInput=document.getElementById('fontColor')
const strokeColorInput=document.getElementById('strokeColor')
const fontFamilySelect=document.getElementById('fontFamily')
const fontWeightSelect=document.getElementById('fontWeight')
const captionStyleSelect=document.getElementById('captionStyle')
const bgColorInput=document.getElementById('bgColor')
const bgOpacityInput=document.getElementById('bgOpacity')
const bgRadiusInput=document.getElementById('bgRadius')
const bgPaddingInput=document.getElementById('bgPadding')
const linesTextarea=document.getElementById('lines')
const downloadBtn=document.getElementById('downloadBtn')
const resetBtn=document.getElementById('resetBtn')
const errorBox=document.getElementById('error')
const canvas=document.getElementById('canvas')
const empty=document.getElementById('empty')
let drawTimer=null
function setFont(ctx){const fam=state.fontFamily==='system'?"-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,'Noto Sans',sans-serif":state.fontFamily;ctx.font=`${state.fontWeight} ${state.fontSize}px ${fam}`}
function roundedRect(ctx,x,y,w,h,r){const rr=Math.min(r,Math.min(w,h)/2);ctx.beginPath();ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath()}
function parseLines(){const raw=(linesTextarea.value||'').split(/\n/).map(s=>s.trim()).filter(s=>s.length>0);state.lines=raw}
function clamp(n,min,max){return Math.max(min,Math.min(max,n))}
function measureLine(ctx,text){const m=ctx.measureText(text);return Math.ceil(m.width)}
function draw(){if(!state.image){canvas.style.display='none';empty.style.display='flex';return}
  const w=state.image.width,h=state.image.height
  const src=document.createElement('canvas')
  src.width=w;src.height=h
  const sctx=src.getContext('2d')
  sctx.drawImage(state.image,0,0,w,h)

  setFont(sctx)
  const lines=state.lines.slice()
  if(lines.length===0){errorBox.textContent='请输入字幕内容'}else{errorBox.textContent=''}

  const rowHeight=state.fontSize+state.bgPadding*2
  const captionOffset=clamp(state.captionHeight,0,Math.floor(h/2))
  const sourceRowY=clamp(h-rowHeight-captionOffset,0,h-rowHeight)

  const extraHeight=Math.max(0,lines.length-1)*rowHeight
  canvas.width=w;canvas.height=h+extraHeight
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,canvas.width,canvas.height)

  // 绘制原图
  ctx.drawImage(src,0,0)

  // 绘制第一行遮罩与文字（在原图内）
  if(lines.length>0){
    const cy=sourceRowY+rowHeight/2
    if(state.bgOpacity>0){ctx.globalAlpha=state.bgOpacity;ctx.fillStyle=state.bgColor;roundedRect(ctx,0,sourceRowY,w,rowHeight,state.bgRadius);ctx.fill();ctx.globalAlpha=1}
    ctx.textAlign='center';ctx.textBaseline='middle';setFont(ctx)
    ctx.fillStyle=state.fontColor;ctx.strokeStyle=state.strokeColor
    ctx.lineWidth=Math.max(1,Math.round(state.fontSize*0.06))
    ctx.fillText(lines[0],w/2,cy)
    if(ctx.lineWidth>0)ctx.strokeText(lines[0],w/2,cy)
  }

  // 后续行：复制同一条带到下方并叠加遮罩与文字
  for(let i=1;i<lines.length;i++){
    const destY=h+(i-1)*rowHeight
    ctx.drawImage(src,0,sourceRowY,w,rowHeight,0,destY,w,rowHeight)
    if(state.bgOpacity>0){ctx.globalAlpha=state.bgOpacity;ctx.fillStyle=state.bgColor;roundedRect(ctx,0,destY,w,rowHeight,state.bgRadius);ctx.fill();ctx.globalAlpha=1}
    ctx.textAlign='center';ctx.textBaseline='middle';setFont(ctx)
    ctx.fillStyle=state.fontColor;ctx.strokeStyle=state.strokeColor
    ctx.lineWidth=Math.max(1,Math.round(state.fontSize*0.06))
    ctx.fillText(lines[i],w/2,destY+rowHeight/2)
    if(ctx.lineWidth>0)ctx.strokeText(lines[i],w/2,destY+rowHeight/2)
  }

  canvas.style.display='block';empty.style.display='none'
}
function scheduleDraw(){if(drawTimer)clearTimeout(drawTimer);drawTimer=setTimeout(draw,150)}
fileInput.addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f){fileName.textContent='未选择文件';return}if(!/image\/(png|jpeg)/.test(f.type)){errorBox.textContent='仅支持 PNG 或 JPEG';return}fileName.textContent=f.name;const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{state.image=img;scheduleDraw()};img.src=reader.result};reader.readAsDataURL(f)})
captionHeightInput.addEventListener('input',()=>{state.captionHeight=clamp(parseInt(captionHeightInput.value||'0',10),0,9999);scheduleDraw()})
fontSizeInput.addEventListener('input',()=>{state.fontSize=clamp(parseInt(fontSizeInput.value||'20',10),10,120);scheduleDraw()})
fontColorInput.addEventListener('input',()=>{state.fontColor=fontColorInput.value;scheduleDraw()})
strokeColorInput.addEventListener('input',()=>{state.strokeColor=strokeColorInput.value;scheduleDraw()})
fontFamilySelect.addEventListener('change',()=>{state.fontFamily=fontFamilySelect.value;scheduleDraw()})
fontWeightSelect.addEventListener('change',()=>{state.fontWeight=fontWeightSelect.value;scheduleDraw()})
captionStyleSelect.addEventListener('change',()=>{applyPreset(captionStyleSelect.value);syncPresetInputs();scheduleDraw()})
bgColorInput.addEventListener('input',()=>{state.bgColor=bgColorInput.value;scheduleDraw()})
bgOpacityInput.addEventListener('input',()=>{state.bgOpacity=parseFloat(bgOpacityInput.value||'0');scheduleDraw()})
bgRadiusInput.addEventListener('input',()=>{state.bgRadius=parseInt(bgRadiusInput.value||'0',10);scheduleDraw()})
bgPaddingInput.addEventListener('input',()=>{state.bgPadding=parseInt(bgPaddingInput.value||'0',10);scheduleDraw()})
linesTextarea.addEventListener('input',()=>{parseLines();scheduleDraw()})
downloadBtn.addEventListener('click',()=>{if(!state.image){errorBox.textContent='请先上传图片';return}parseLines();draw();canvas.toBlob(b=>{if(!b){return}const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download='caption.png';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)})})
resetBtn.addEventListener('click',()=>{fileInput.value='';fileName.textContent='未选择文件';captionHeightInput.value='0';fontSizeInput.value='20';fontColorInput.value='#ffffff';strokeColorInput.value='#000000';fontFamilySelect.value='system';fontWeightSelect.value='normal';linesTextarea.value='';state.image=null;state.captionHeight=0;state.fontSize=20;state.fontColor='#ffffff';state.strokeColor='#000000';state.fontFamily='system';state.fontWeight='normal';state.lines=[];applyPreset('default');syncPresetInputs();canvas.style.display='none';empty.style.display='flex';errorBox.textContent=''})
parseLines()
applyPreset('default')
syncPresetInputs()

function applyPreset(name){
  switch(name){
    case 'whitebar':
      state.bgColor='#ffffff';state.bgOpacity=0.6;state.bgRadius=0;state.bgPadding=12;break
    case 'nooverlay':
      state.bgColor='#000000';state.bgOpacity=0;state.bgRadius=0;state.bgPadding=8;break
    case 'compact-rounded':
      state.bgColor='#000000';state.bgOpacity=0.7;state.bgRadius=16;state.bgPadding=8;break
    case 'default':
    default:
      state.bgColor='#000000';state.bgOpacity=0.6;state.bgRadius=6;state.bgPadding=12;break
  }
}

function syncPresetInputs(){
  bgColorInput.value=state.bgColor
  bgOpacityInput.value=String(state.bgOpacity)
  bgRadiusInput.value=String(state.bgRadius)
  bgPaddingInput.value=String(state.bgPadding)
}
