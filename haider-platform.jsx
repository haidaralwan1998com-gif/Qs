import { useState, useEffect, useRef } from "react";

const ADMIN_EMAIL = "haidar@eng-haidar.com";
const ADMIN_PASS  = "Admin@2024";
const ADMIN_USER  = { id:"admin", name:"Eng. Haidar", email:ADMIN_EMAIL, role:"admin", status:"active" };

const REBAR = [
  {d:6,w:0.222},{d:8,w:0.395},{d:10,w:0.617},{d:12,w:0.888},
  {d:14,w:1.208},{d:16,w:1.578},{d:18,w:2.0},{d:20,w:2.466},
  {d:22,w:2.984},{d:25,w:3.854},{d:28,w:4.834},{d:32,w:6.313}
];

// صور العناصر من Unsplash
const IMGS = {
  concrete: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&q=80",
  excavation: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=900&q=80",
  brickwork: "https://images.unsplash.com/photo-1590856029826-c7a73142bbf1?w=900&q=80",
  rebar: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&q=80",
  plastering: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=80",
  formwork: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&q=80",
  finishes: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=80",
  hero: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1600&q=80",
};

async function stg(key, val, shared=false) {
  try { await window.storage.set(key, JSON.stringify(val), shared); } catch(_) {}
}
async function ldg(key, def, shared=false) {
  try { const r=await window.storage.get(key,shared); return r?JSON.parse(r.value):def; }
  catch(_){ return def; }
}

const V=`--bg:#080e1a;--sb:#0c1220;--card:#111928;--card2:#161f30;--bd:#1e2c42;--bd2:#253348;--acc:#e8a020;--acl:#f5bc45;--tx:#e2eaf6;--tm:#6b85a3;--ok:#1db87a;--err:#e03e3e;--warn:#d97706;--r:12px;--r2:8px;`;

const css={
  card:{background:'var(--card)',border:'1px solid var(--bd)',borderRadius:'var(--r)',padding:22,marginBottom:16},
  cardHd:{fontSize:14,fontWeight:700,color:'var(--acc)',marginBottom:18,paddingBottom:12,borderBottom:'1px solid var(--bd)',display:'flex',alignItems:'center',gap:8},
  inp:{width:'100%',padding:'11px 14px',background:'rgba(8,14,26,.9)',border:'1px solid var(--bd2)',borderRadius:'var(--r2)',color:'var(--tx)',fontFamily:"'Cairo',sans-serif",fontSize:14,outline:'none',transition:'border .2s'},
  lbl:{display:'block',marginBottom:6,fontSize:12,color:'var(--tm)',fontWeight:600,letterSpacing:.3},
  btn:(v='acc')=>{
    const bg=v==='acc'?'linear-gradient(135deg,var(--acc),var(--acl))':v==='ok'?'var(--ok)':v==='err'?'var(--err)':v==='warn'?'var(--warn)':'rgba(30,44,66,.8)';
    return{padding:'10px 22px',border:v==='ghost'?'1px solid var(--bd2)':'none',borderRadius:'var(--r2)',fontFamily:"'Cairo',sans-serif",fontSize:13,fontWeight:700,cursor:'pointer',background:bg,color:v==='acc'?'#080e1a':'var(--tx)',transition:'all .18s',whiteSpace:'nowrap'};
  },
  resBox:{background:'linear-gradient(135deg,var(--card2),var(--sb))',border:'1px solid var(--acc)',borderRadius:'var(--r)',padding:18,marginTop:18},
  resRow:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:'1px solid rgba(232,160,32,.12)'},
};
const g3={display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14};
const g2={display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:14};
const ga={display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(155px,1fr))',gap:12};

/* ── helpers ── */
function FG({label,children,mb=14}){return <div style={{marginBottom:mb}}><label style={css.lbl}>{label}</label>{children}</div>;}
function Inp({label,mb,...p}){return <FG label={label} mb={mb}><input style={css.inp} {...p}/></FG>;}
function Sel({label,opts,...p}){return <FG label={label}><select style={{...css.inp}} {...p}>{opts.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></FG>;}

/* ── صورة العنصر ── */
function SectionImg({src,alt}){
  return(
    <div style={{width:'100%',height:180,borderRadius:'var(--r)',overflow:'hidden',marginBottom:16,position:'relative',border:'1px solid var(--bd)'}}>
      <img src={src} alt={alt||''} style={{width:'100%',height:'100%',objectFit:'cover',opacity:.75}}/>
      <div style={{position:'absolute',inset:0,background:'linear-gradient(to top,rgba(8,14,26,.85) 0%,transparent 60%)'}}/>
      <div style={{position:'absolute',bottom:12,right:16,fontSize:13,fontWeight:700,color:'var(--acl)',textShadow:'0 2px 8px rgba(0,0,0,.8)'}}>{alt}</div>
    </div>
  );
}

/* ── حقل حجم السيارة الاختياري ── */
function TruckSizeInput({label,id,defaultVal}){
  return(
    <div style={{display:'flex',alignItems:'center',gap:8,background:'rgba(232,160,32,.06)',borderRadius:8,padding:'8px 12px',border:'1px dashed rgba(232,160,32,.25)'}}>
      <span style={{fontSize:18}}>🚛</span>
      <div style={{flex:1}}>
        <div style={{fontSize:10,color:'var(--warn)',fontWeight:700,marginBottom:3}}>{label}</div>
        <input id={id} type="number" defaultValue={defaultVal} min="1" style={{...css.inp,padding:'5px 10px',fontSize:12,width:'100%'}}/>
      </div>
      <span style={{fontSize:11,color:'var(--tm)',whiteSpace:'nowrap'}}>م³ / سيارة</span>
    </div>
  );
}
function TruckSizeBagInput({label,id,defaultVal,unit='كيس'}){
  return(
    <div style={{display:'flex',alignItems:'center',gap:8,background:'rgba(232,160,32,.06)',borderRadius:8,padding:'8px 12px',border:'1px dashed rgba(232,160,32,.25)'}}>
      <span style={{fontSize:18}}>🚛</span>
      <div style={{flex:1}}>
        <div style={{fontSize:10,color:'var(--warn)',fontWeight:700,marginBottom:3}}>{label}</div>
        <input id={id} type="number" defaultValue={defaultVal} min="1" style={{...css.inp,padding:'5px 10px',fontSize:12,width:'100%'}}/>
      </div>
      <span style={{fontSize:11,color:'var(--tm)',whiteSpace:'nowrap'}}>{unit} / سيارة</span>
    </div>
  );
}

/* ── عدد السيارات ── */
function TruckSection({trucks}){
  if(!trucks?.length) return null;
  return(
    <div style={{marginTop:14,paddingTop:12,borderTop:'1px dashed rgba(232,160,32,.3)'}}>
      <div style={{fontSize:11,color:'var(--warn)',fontWeight:700,marginBottom:8}}>🚛 عدد السيارات المطلوبة</div>
      {trucks.map((t,i)=>(
        <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 12px',background:'rgba(232,160,32,.07)',borderRadius:8,marginBottom:6,border:'1px dashed rgba(232,160,32,.25)'}}>
          <div>
            <span style={{fontSize:13,fontWeight:700,color:'var(--acl)'}}>{t.icon} {t.label}</span>
            {t.note&&<span style={{fontSize:10,color:'var(--tm)',marginRight:8}}> ({t.note})</span>}
          </div>
          <div style={{display:'flex',alignItems:'baseline',gap:4}}>
            <span style={{fontSize:22,fontWeight:900,color:'var(--acc)'}}>{t.count}</span>
            <span style={{fontSize:11,color:'var(--tm)'}}>سيارة</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function ResBox({rows,trucks,title,std}){
  if(!rows?.length) return null;
  return(
    <div style={css.resBox}>
      {rows.map((r,i)=>(
        <div key={i} style={{...css.resRow,borderBottom:i===rows.length-1&&!trucks?.length?'none':css.resRow.borderBottom}}>
          <span style={{fontSize:12,color:'var(--tm)'}}>{r.l}</span>
          <span style={{fontSize:15,fontWeight:700,color:'var(--acc)'}}>{r.v}{r.u&&<span style={{fontSize:11,color:'var(--tm)',fontWeight:400}}> {r.u}</span>}</span>
        </div>
      ))}
      <TruckSection trucks={trucks}/>
      {title&&std&&<ExcelBtn rows={rows} title={title} std={std}/>}
    </div>
  );
}

/* ── صندوق المعلومات الهندسية ── */
function InfoBox({items}){
  const [open,setOpen]=useState(false);
  if(!items?.length) return null;
  return(
    <div style={{marginTop:14,borderRadius:10,overflow:'hidden',border:'1px solid rgba(29,184,122,.25)'}}>
      <button onClick={()=>setOpen(p=>!p)} style={{width:'100%',padding:'10px 14px',background:'rgba(29,184,122,.08)',border:'none',cursor:'pointer',display:'flex',justifyContent:'space-between',alignItems:'center',fontFamily:"'Cairo',sans-serif"}}>
        <span style={{fontSize:12,fontWeight:700,color:'var(--ok)',display:'flex',alignItems:'center',gap:6}}>
          <span style={{fontSize:16}}>💡</span> معلومات هندسية مفيدة
        </span>
        <span style={{fontSize:14,color:'var(--ok)',transition:'transform .2s',display:'inline-block',transform:open?'rotate(180deg)':'rotate(0deg)'}}>▼</span>
      </button>
      {open&&(
        <div style={{background:'rgba(8,14,26,.7)',padding:'4px 0'}}>
          {items.map((item,i)=>(
            <div key={i} style={{display:'flex',gap:12,padding:'10px 14px',borderBottom:i<items.length-1?'1px solid rgba(29,184,122,.1)':'none',alignItems:'flex-start'}}>
              <span style={{fontSize:18,flexShrink:0,marginTop:1}}>{item.icon}</span>
              <div>
                <div style={{fontSize:12,fontWeight:700,color:'var(--acl)',marginBottom:3}}>{item.title}</div>
                <div style={{fontSize:11,color:'var(--tm)',lineHeight:1.75}}>{item.body}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Tabs({items,active,set}){
  return <div style={{display:'flex',gap:3,background:'var(--sb)',borderRadius:10,padding:4,marginBottom:18,flexWrap:'wrap'}}>
    {items.map(([k,l,badge])=>(
      <button key={k} onClick={()=>set(k)} style={{padding:'7px 14px',borderRadius:7,border:'none',cursor:'pointer',fontSize:12,fontWeight:600,fontFamily:"'Cairo',sans-serif",position:'relative',background:active===k?'var(--card2)':'transparent',color:active===k?'var(--acc)':'var(--tm)',transition:'all .15s'}}>
        {l}{badge>0&&<span style={{position:'absolute',top:2,left:2,background:'var(--err)',color:'white',borderRadius:'50%',width:14,height:14,fontSize:9,display:'flex',alignItems:'center',justifyContent:'center',fontWeight:900}}>{badge}</span>}
      </button>
    ))}
  </div>;
}
function Badge({status}){
  const map={active:['نشط','var(--ok)','rgba(29,184,122,.15)'],pending:['معلق','var(--warn)','rgba(217,119,6,.15)'],rejected:['مرفوض','var(--err)','rgba(224,62,62,.15)'],kicked:['مطرود','#6b85a3','rgba(107,133,163,.15)']};
  const [l,c,bg]=map[status]||map.pending;
  return <span style={{padding:'3px 10px',borderRadius:20,fontSize:11,fontWeight:700,color:c,background:bg}}>{l}</span>;
}
function Toast({msg,vis}){
  return <div style={{position:'fixed',bottom:20,left:'50%',transform:`translateX(-50%) translateY(${vis?0:70}px)`,opacity:vis?1:0,transition:'all .3s',zIndex:9999,background:'var(--card2)',border:'1px solid var(--bd2)',borderRadius:30,padding:'11px 26px',fontSize:13,fontWeight:700,color:'var(--tx)',boxShadow:'0 8px 32px rgba(0,0,0,.5)',whiteSpace:'nowrap',pointerEvents:'none'}}>{msg}</div>;
}
function Confirm({icon,title,msg,onOk,onCancel,danger=true}){
  return <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.8)',zIndex:800,display:'flex',alignItems:'center',justifyContent:'center'}}>
    <div style={{background:'var(--card)',border:'1px solid var(--bd)',borderRadius:16,padding:32,width:340,maxWidth:'90vw',textAlign:'center'}}>
      <div style={{fontSize:44,marginBottom:10}}>{icon}</div>
      <h4 style={{fontSize:17,color:'var(--tx)',marginBottom:8}}>{title}</h4>
      <p style={{fontSize:13,color:'var(--tm)',marginBottom:24,lineHeight:1.6}}>{msg}</p>
      <div style={{display:'flex',gap:10,justifyContent:'center'}}>
        <button style={{...css.btn('ghost'),minWidth:80}} onClick={onCancel}>إلغاء</button>
        <button style={{...css.btn(danger?'err':'ok'),minWidth:80}} onClick={onOk}>تأكيد</button>
      </div>
    </div>
  </div>;
}

/* ══ AUTH ══════════════════════════════════════ */
function LoginScreen({onLogin,toast}){
  const [email,setEmail]=useState('');
  const [pass,setPass]=useState('');
  const [sp,setSp]=useState(false);
  const [tab,setTab]=useState('login');
  const [reg,setReg]=useState({name:'',email:'',pass:'',pass2:''});
  const [regDone,setRegDone]=useState(false);

  async function doLogin(){
    if(!email||!pass){toast('⚠️ أدخل الإيميل وكلمة المرور');return;}
    if(email.trim()===ADMIN_EMAIL&&pass===ADMIN_PASS){onLogin(ADMIN_USER);return;}
    const users=await ldg('hd-users',[],true);
    const u=users.find(u=>u.email.toLowerCase()===email.trim().toLowerCase());
    if(!u){toast('❌ الإيميل مو مسجل');return;}
    if(u.pass!==pass){toast('❌ كلمة المرور غلط');return;}
    if(u.status==='pending'){toast('⏳ طلبك بعد ما انقبل، انتظر المدير');return;}
    if(u.status==='rejected'){toast('❌ المدير رفض طلبك');return;}
    if(u.status==='kicked'){toast('🚫 اتطردت من المنصة');return;}
    onLogin(u);
  }
  async function doRegister(){
    if(!reg.name.trim()||!reg.email.trim()||!reg.pass){toast('⚠️ أكمل جميع الحقول');return;}
    if(reg.pass!==reg.pass2){toast('❌ كلمتا المرور ما تطابقن');return;}
    if(reg.pass.length<6){toast('⚠️ كلمة المرور 6 أحرف على الأقل');return;}
    if(reg.email.trim()===ADMIN_EMAIL){toast('❌ هذا الإيميل محجوز');return;}
    const users=await ldg('hd-users',[],true);
    if(users.find(u=>u.email.toLowerCase()===reg.email.trim().toLowerCase())){toast('❌ هذا الإيميل مسجل من قبل');return;}
    const newUser={id:'u'+Date.now(),name:reg.name.trim(),email:reg.email.trim(),pass:reg.pass,role:'member',status:'pending',joinDate:new Date().toLocaleDateString('ar-IQ')};
    await stg('hd-users',[...users,newUser],true);
    setRegDone(true);
  }
  const iStyle=(v)=>({...css.inp,borderColor:v?'var(--bd2)':'var(--bd)'});
  return(
    <div style={{minHeight:'100vh',display:'flex',fontFamily:"'Cairo',sans-serif",direction:'rtl'}}>
      {/* Left panel - image */}
      <div style={{flex:1,display:'none',position:'relative',overflow:'hidden'}} className="login-img-panel">
        <img src={IMGS.hero} alt="بناء" style={{width:'100%',height:'100%',objectFit:'cover'}}/>
        <div style={{position:'absolute',inset:0,background:'linear-gradient(135deg,rgba(8,14,26,.92),rgba(8,14,26,.6))'}}/>
        <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:40}}>
          <div style={{width:80,height:80,background:'linear-gradient(135deg,var(--acc),var(--acl))',borderRadius:24,display:'flex',alignItems:'center',justifyContent:'center',fontSize:42,marginBottom:24,boxShadow:'0 0 40px rgba(232,160,32,.4)'}}>🏗️</div>
          <h1 style={{fontSize:32,fontWeight:900,color:'var(--acc)',textAlign:'center',lineHeight:1.3,marginBottom:12}}>منصة Eng. Haidar</h1>
          <p style={{fontSize:15,color:'rgba(226,234,246,.7)',textAlign:'center',lineHeight:1.8,maxWidth:320}}>حساب الكميات الإنشائية في إدارة Eng. Haidar — دقيقة، سريعة، وحسب المواصفة العراقية</p>
          <div style={{marginTop:32,display:'flex',gap:20,flexWrap:'wrap',justifyContent:'center'}}>
            {['🧱 الكونكريت','⚙️ الحديد','⛏️ الحفريات','✨ الإنهائات'].map((f,i)=>(
              <div key={i} style={{background:'rgba(232,160,32,.15)',border:'1px solid rgba(232,160,32,.3)',borderRadius:20,padding:'6px 16px',fontSize:13,color:'var(--acl)',fontWeight:600}}>{f}</div>
            ))}
          </div>
        </div>
      </div>
      {/* Right panel - form */}
      <div style={{width:'100%',maxWidth:460,background:'var(--bg)',display:'flex',alignItems:'center',justifyContent:'center',padding:24}}>
        <div style={{width:'100%'}}>
          <div style={{textAlign:'center',marginBottom:28}}>
            <div style={{width:64,height:64,margin:'0 auto 12px',background:'linear-gradient(135deg,var(--acc),var(--acl))',borderRadius:18,display:'flex',alignItems:'center',justifyContent:'center',fontSize:30,boxShadow:'0 0 28px rgba(232,160,32,.35)'}}>🏗️</div>
            <h1 style={{fontSize:20,fontWeight:900,color:'var(--acc)',margin:0}}>منصة Eng. Haidar</h1>
            <p style={{fontSize:11,color:'var(--tm)',marginTop:4}}>حساب الكميات الإنشائية في العراق</p>
          </div>
          <div style={{background:'var(--card)',border:'1px solid var(--bd)',borderRadius:18,padding:26,boxShadow:'0 20px 60px rgba(0,0,0,.5)'}}>
            <div style={{display:'flex',background:'var(--sb)',borderRadius:10,padding:4,marginBottom:20,gap:4}}>
              {[['login','🔐 دخول'],['register','📝 طلب انضمام']].map(([k,l])=>(
                <button key={k} onClick={()=>{setTab(k);setRegDone(false);}} style={{flex:1,padding:'8px',borderRadius:7,border:'none',cursor:'pointer',fontSize:13,fontWeight:700,fontFamily:"'Cairo',sans-serif",background:tab===k?'var(--card2)':'transparent',color:tab===k?'var(--acc)':'var(--tm)',transition:'all .15s'}}>{l}</button>
              ))}
            </div>
            {tab==='login'&&<>
              <FG label="الإيميل" mb={12}><input style={iStyle(email)} value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="example@email.com"/></FG>
              <FG label="كلمة المرور" mb={18}>
                <div style={{position:'relative'}}>
                  <input style={{...iStyle(pass),paddingLeft:40}} value={pass} onChange={e=>setPass(e.target.value)} type={sp?'text':'password'} placeholder="••••••••" onKeyDown={e=>e.key==='Enter'&&doLogin()}/>
                  <button onClick={()=>setSp(p=>!p)} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:15,color:'var(--tm)'}}>{sp?'🙈':'👁️'}</button>
                </div>
              </FG>
              <button style={{...css.btn('acc'),width:'100%',padding:'12px'}} onClick={doLogin}>دخول ◀</button>
              <div style={{marginTop:14,padding:10,background:'rgba(232,160,32,.07)',borderRadius:8,fontSize:10,color:'var(--tm)',textAlign:'center',lineHeight:1.7}}>👤 المدير: <span style={{color:'var(--acc)',fontWeight:700}}>{ADMIN_EMAIL}</span></div>
            </>}
            {tab==='register'&&!regDone&&<>
              <FG label="الاسم الكامل" mb={12}><input style={css.inp} value={reg.name} onChange={e=>setReg(p=>({...p,name:e.target.value}))} placeholder="اكتب اسمك الكامل"/></FG>
              <FG label="الإيميل" mb={12}><input style={css.inp} type="email" value={reg.email} onChange={e=>setReg(p=>({...p,email:e.target.value}))} placeholder="email@example.com"/></FG>
              <div style={g2}>
                <FG label="كلمة المرور" mb={12}><input style={css.inp} type="password" value={reg.pass} onChange={e=>setReg(p=>({...p,pass:e.target.value}))} placeholder="6 أحرف على الأقل"/></FG>
                <FG label="تأكيد كلمة المرور" mb={12}><input style={css.inp} type="password" value={reg.pass2} onChange={e=>setReg(p=>({...p,pass2:e.target.value}))} placeholder="أعد كتابة"/></FG>
              </div>
              <button style={{...css.btn('ok'),width:'100%',padding:'12px'}} onClick={doRegister}>📤 أرسل طلب الانضمام</button>
            </>}
            {tab==='register'&&regDone&&(
              <div style={{textAlign:'center',padding:'20px 0'}}>
                <div style={{fontSize:50,marginBottom:12}}>⏳</div>
                <h3 style={{color:'var(--ok)',marginBottom:8,fontSize:16}}>انبعث طلبك بنجاح!</h3>
                <p style={{color:'var(--tm)',fontSize:13,lineHeight:1.7}}>راح يراجع طلبك <strong style={{color:'var(--acc)'}}>Eng. Haidar</strong>.<br/>بعد الموافقة تكدر تدخل.</p>
                <button style={{...css.btn('ghost'),marginTop:16}} onClick={()=>{setTab('login');setRegDone(false);}}>ارجع للدخول</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`.login-img-panel{display:block !important} @media(max-width:700px){.login-img-panel{display:none !important}}`}</style>
    </div>
  );
}

/* ══ بانر الصفحة ══════════════════════════════ */
function PageBanner({title,img,children}){
  return(
    <div style={{marginBottom:20}}>
      <div style={{width:'100%',height:160,borderRadius:16,overflow:'hidden',position:'relative',border:'1px solid var(--bd)',marginBottom:16}}>
        <img src={img} alt={title} style={{width:'100%',height:'100%',objectFit:'cover',opacity:.6}}/>
        <div style={{position:'absolute',inset:0,background:'linear-gradient(to left,rgba(8,14,26,.95) 30%,rgba(8,14,26,.4))'}}/>
        <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',paddingRight:24}}>
          <div>
            <h2 style={{fontSize:26,fontWeight:900,color:'var(--acl)',margin:0,textShadow:'0 2px 12px rgba(0,0,0,.8)'}}>{title}</h2>
            <div style={{fontSize:11,color:'rgba(232,160,32,.7)',marginTop:4}}>حسب المواصفة العراقية | إدارة Eng. Haidar</div>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

/* ══ الكونكريت ══════════════════════════════════ */
function ConcretePage({onSave,toast,std}){
  const [tab,setTab]=useState('saqf');
  const [res,setRes]=useState({});
  const MIX={cement:6.5,sand:0.44,gravel:0.88};
  const rv=id=>{const el=document.getElementById('c_'+id);return el?+el.value:0;};
  const tv=id=>{const el=document.getElementById('t_'+id);return el?+el.value||1:1;};

  function calc(type){
    let vol=0,baseRows=[],title='';
    if(type==='saqf'){const L=rv('rl'),W=rv('rw'),T=rv('rt'),N=rv('rn')||1,ded=rv('rd');const area=L*W*N-ded;vol=area*T;title=`سقف ${L}×${W}م`;baseRows=[{l:'المساحة الصافية',v:area.toFixed(2),u:'م²'}];}
    else if(type==='amood'){const L=rv('al'),W=rv('aw'),H=rv('ah'),N=rv('an')||1;vol=L*W*H*N;title=`عمد ${N} عمود`;baseRows=[{l:'عدد الأعمدة',v:N,u:'عمود'}];}
    else if(type==='jiser'){const L=rv('jl'),W=rv('jw'),H=rv('jh'),N=rv('jn')||1;vol=L*W*H*N;title=`جسور ${N}`;baseRows=[{l:'عدد الجسور',v:N,u:'جسر'}];}
    else if(type==='qaeida'){const L=rv('ql'),W=rv('qw'),H=rv('qh'),N=rv('qn')||1;vol=L*W*H*N;title=`قواعد ${N}`;baseRows=[{l:'عمق القاعدة',v:rv('qh'),u:'م'}];}
    else if(type==='jdar'){const L=rv('wl'),H=rv('wh'),T=rv('wt'),N=rv('wn')||1,ded=rv('wd');vol=L*H*T*N-ded;title='جدران خرسانية';baseRows=[{l:'الطول الكلي',v:L*N,u:'م'}];}
    else if(type==='daraj'){const steps=rv('ds'),W=rv('dw'),tr=rv('dt'),ri=rv('dr'),sl=rv('dsl');vol=(0.5*tr*ri*steps*W)+(sl*tr*steps*W);title=`درج ${steps} درجة`;baseRows=[{l:'عدد الدرجات',v:steps,u:'درجة'}];}
    if(vol<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const sand=vol*MIX.sand, gravel=vol*MIX.gravel, cement=vol*MIX.cement;
    const tSand=tv('cs'), tGravel=tv('cg'), tCem=tv('cc');
    const rows=[...baseRows,
      {l:'📦 الحجم الكلي',v:vol.toFixed(3),u:'م³'},
      {l:'🏭 أسمنت (1:2:4)',v:cement.toFixed(1),u:'كيس 50كغ'},
      {l:'🏔️ رمل',v:sand.toFixed(2),u:'م³'},
      {l:'🪨 حصى (چص)',v:gravel.toFixed(2),u:'م³'},
    ];
    const trucks=[
      {icon:'🏔️',label:'رمل',count:Math.ceil(sand/tSand),note:`سيارة=${tSand}م³`},
      {icon:'🪨',label:'حصى (چص)',count:Math.ceil(gravel/tGravel),note:`سيارة=${tGravel}م³`},
      {icon:'🏭',label:'أسمنت',count:Math.ceil(cement/tCem),note:`لوري=${tCem}كيس`},
    ];
    setRes(p=>({...p,[type]:{rows,trucks}}));
    onSave(title,'concrete-'+type,rows);
  }

  const TruckCfg=()=>(
    <div style={{...css.card,marginBottom:10}}>
      <div style={{fontSize:12,color:'var(--warn)',fontWeight:700,marginBottom:10}}>🚛 تخصيص حجم السيارة (اختياري)</div>
      <div style={g3}>
        <TruckSizeInput label="سيارة الرمل" id="t_cs" defaultVal={10}/>
        <TruckSizeInput label="سيارة الحصى" id="t_cg" defaultVal={10}/>
        <TruckSizeBagInput label="لوري الأسمنت" id="t_cc" defaultVal={300} unit="كيس"/>
      </div>
    </div>
  );

  return (
    <PageBanner title="🧱 حساب الكونكريت" img={IMGS.concrete}>
      <TruckCfg/>
      <Tabs items={[['saqf','سقف (روف)'],['amood','عمد'],['jiser','جسور'],['qaeida','قواعد'],['jdar','جدران'],['daraj','درج']]} active={tab} set={setTab}/>
      {tab==='saqf'&&<div style={css.card}><div style={css.cardHd}>📐 بيانات السقف (الروف)</div><div style={g3}>
        <Inp label="الطول (م)" id="c_rl" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="c_rw" type="number" step="0.01" placeholder="0"/>
        <Inp label="السماكة (م)" id="c_rt" type="number" step="0.01" defaultValue="0.20"/>
        <Inp label="عدد الطوابق" id="c_rn" type="number" defaultValue="1" min="1"/>
        <Inp label="خصومات (م²)" id="c_rd" type="number" step="0.01" defaultValue="0"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('saqf')}>احسب ▶</button>
      <ResBox rows={res.saqf?.rows} trucks={res.saqf?.trucks} title="تسليح سقف" std={std}/>
      <InfoBox items={[
        {icon:'📏',title:'السماكات المعتمدة حسب المواصفة العراقية',body:'السقف المصمت: 20سم كحد أدنى — السقف الخضخض (الهولو): 25-30سم — بلاطة السطح: 12-15سم. زيادة 2سم تزيد الوزن تقريباً 480كغ/م².'},
        {icon:'🧪',title:'نسبة خلط الكونكريت 1:2:4',body:'هي الخلطة الأكثر استخداماً في العراق للمنشآت العادية: 1 جزء أسمنت + 2 رمل + 4 حصى. تعطي مقاومة 20-25 MPa. للمنشآت الثقيلة استخدم 1:1.5:3.'},
        {icon:'⚠️',title:'تنبيهات السقف',body:'لا تسكب الكونكريت بدرجات حرارة أعلى من 38° بدون مضافات. اضف ماء التبريد في فصل الصيف. الصب يكون متواصل بدون توقف لمنع فواصل البرودة.'},
        {icon:'💧',title:'نسبة الماء للأسمنت (w/c)',body:'حافظ على نسبة w/c بين 0.45-0.55 للكونكريت العادي. الماء الزائد يضعف المقاومة — كل 10% ماء زيادة = نقص 15% في المقاومة.'},
      ]}/></div>}

      {tab==='amood'&&<div style={css.card}><div style={css.cardHd}>📐 بيانات الأعمدة (عمد)</div><div style={g3}>
        <Inp label="الطول (م)" id="c_al" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="c_aw" type="number" step="0.01" placeholder="0"/>
        <Inp label="الارتفاع (م)" id="c_ah" type="number" step="0.01" placeholder="0"/>
        <Inp label="عدد الأعمدة" id="c_an" type="number" defaultValue="1" min="1"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('amood')}>احسب ▶</button>
      <ResBox rows={res.amood?.rows} trucks={res.amood?.trucks} title="أعمدة كونكريت" std={std}/>
      <InfoBox items={[
        {icon:'📐',title:'الأبعاد الدنيا للأعمدة في العراق',body:'الحد الأدنى للعمود: 25×25سم للمباني الخفيفة. 30×30سم للمباني الطابقية. 40×40سم لثلاثة طوابق وما فوق. الأعمدة الدائرية: قطر لا يقل عن 30سم.'},
        {icon:'🔩',title:'نسبة التسليح للأعمدة',body:'نسبة الحديد في العمود: 1% كحد أدنى و 4% كحد أعلى من مساحة المقطع. مثال: عمود 30×30سم = 900سم²، الحديد = 9-36سم². استخدم أسياخ لا تقل عن Ø12.'},
        {icon:'⚙️',title:'الكانات (الروابط)',body:'المسافة بين الكانات: 20سم للأعمدة العادية. 10سم في منطقة الوصل مع القاعدة والجسر. قطر الكانة لا يقل عن Ø8. الكانة تمنع الانبعاج الجانبي.'},
        {icon:'💡',title:'نصيحة عملية',body:'قبل سكب الأعمدة، تأكد من تنظيف قاع الكوفاج من الماء والمواد الغريبة. افحص استقامة العمود بالشاقول قبل الصب. اسكب الكونكريت على طبقات لا تتجاوز 50سم.'},
      ]}/></div>}

      {tab==='jiser'&&<div style={css.card}><div style={css.cardHd}>📐 بيانات الجسور (بيمات)</div><div style={g3}>
        <Inp label="الطول (م)" id="c_jl" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="c_jw" type="number" step="0.01" placeholder="0"/>
        <Inp label="الارتفاع (م)" id="c_jh" type="number" step="0.01" placeholder="0"/>
        <Inp label="عدد الجسور" id="c_jn" type="number" defaultValue="1" min="1"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('jiser')}>احسب ▶</button>
      <ResBox rows={res.jiser?.rows} trucks={res.jiser?.trucks} title="جسور كونكريت" std={std}/>
      <InfoBox items={[
        {icon:'📏',title:'تحديد ارتفاع الجسر (البيمة)',body:'القاعدة العامة: ارتفاع الجسر = 1/12 من البحر (الامتداد). مثال: بيمة بامتداد 6م → ارتفاع = 50سم. العرض عادةً 25-30سم. هذه قاعدة أولية تحتاج تأكيداً هندسياً.'},
        {icon:'🔩',title:'الغطاء الكونكريتي للجسور',body:'الغطاء للبيئة الداخلية: 2.5سم. للبيئة الخارجية: 4سم. للبيئة الرطبة أو التربة: 5سم. الغطاء يحمي الحديد من الصدأ ويضمن نقل الحمل.'},
        {icon:'⚠️',title:'فواصل الصب',body:'يفضل صب الجسور مع السقف دفعة واحدة لضمان التماسك. إذا اضطررت لفاصل: ضع الفاصل في منتصف البحر (ليس عند الأعمدة) وخشن السطح قبل الصب التالي.'},
        {icon:'💡',title:'جسور التحمل مقابل الجسور الثانوية',body:'جسور التحمل الرئيسية تنقل الأحمال للأعمدة مباشرةً — يجب تسليحها بأسياخ قطر Ø16 وما فوق. الجسور الثانوية (الريبات) تنقل الأحمال للجسور الرئيسية — Ø12 كافية في الغالب.'},
      ]}/></div>}

      {tab==='qaeida'&&<div style={css.card}><div style={css.cardHd}>📐 بيانات القواعد (الأساسات)</div><div style={g3}>
        <Inp label="الطول (م)" id="c_ql" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="c_qw" type="number" step="0.01" placeholder="0"/>
        <Inp label="السماكة (م)" id="c_qh" type="number" step="0.01" placeholder="0"/>
        <Inp label="عدد القواعد" id="c_qn" type="number" defaultValue="1" min="1"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('qaeida')}>احسب ▶</button>
      <ResBox rows={res.qaeida?.rows} trucks={res.qaeida?.trucks} title="قواعد كونكريت" std={std}/>
      <InfoBox items={[
        {icon:'🏗️',title:'أعماق الأساسات في العراق',body:'التربة الطينية العادية: عمق 1.5-2م. التربة الرملية: 1-1.5م. الأراضي الزراعية الطرية: 2.5م وما فوق. يجب الوصول لطبقة التربة الصلبة البكر.'},
        {icon:'🔍',title:'فحص التربة قبل البناء',body:'الطريقة البسيطة: احفر 2م وافحص اللون — التربة البنية الداكنة أو السوداء غير جيدة. الصفراء أو الرملية أفضل. اللون الرمادي الزراعي يحتاج عمق أكبر. تقرير التربة ضروري للمباني الكبيرة.'},
        {icon:'⚠️',title:'بلاطة التسوية (الرصانة)',body:'دائماً ضع بلاطة تسوية 10سم بدون تسليح (أو تسليح خفيف) تحت القاعدة مباشرةً. تمنع تلوث كونكريت القاعدة بالتراب وتوفر سطحاً نظيفاً للعمل.'},
        {icon:'💧',title:'عزل الأساسات عن الرطوبة',body:'الأرض العراقية مالحة في كثير من المناطق. استخدم إضافات مقاومة للكبريتات (سمنت مقاوم). ضع عزل بيتومين على جوانب القاعدة في المناطق الرطبة. أضف Sika أو مكافئ للكونكريت.'},
      ]}/></div>}

      {tab==='jdar'&&<div style={css.card}><div style={css.cardHd}>📐 جدران الكونكريت</div><div style={g3}>
        <Inp label="الطول (م)" id="c_wl" type="number" step="0.01" placeholder="0"/>
        <Inp label="الارتفاع (م)" id="c_wh" type="number" step="0.01" placeholder="0"/>
        <Inp label="السماكة (م)" id="c_wt" type="number" step="0.01" defaultValue="0.20"/>
        <Inp label="العدد" id="c_wn" type="number" defaultValue="1" min="1"/>
        <Inp label="خصم الفتحات (م³)" id="c_wd" type="number" step="0.01" defaultValue="0"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('jdar')}>احسب ▶</button>
      <ResBox rows={res.jdar?.rows} trucks={res.jdar?.trucks} title="جدران كونكريت" std={std}/>
      <InfoBox items={[
        {icon:'📏',title:'سماكات الجدران الخرسانية',body:'جدار الدور البدروم (القبو): 25-30سم. جدار الاستناد (الساند للتربة): 30سم فأكثر. الجدار الحامل: 20سم كحد أدنى. الجدران الحاجزة غير الحاملة: 15سم.'},
        {icon:'🔩',title:'تسليح الجدران',body:'الجدران الحاملة: شبكة تسليح Ø12 كل 20سم في الاتجاهين. جدران الاستناد: تسليح بقاعدة بسبب عزم الانقلاب — استشر المهندس. الجدران غير الحاملة: Ø10 كل 25سم كافية.'},
        {icon:'💡',title:'فتحات الأبواب والنوافذ',body:'يجب دائماً حذف مساحة الفتحات من الحساب (خصومات). أضف جسر (عتبة) فوق كل فتحة بعرض أكبر من الفتحة بـ25سم على الجانبين. سماكة العتبة = 1/10 من عرض الفتحة كحد أدنى.'},
      ]}/></div>}

      {tab==='daraj'&&<div style={css.card}><div style={css.cardHd}>📐 بيانات الدرج</div><div style={g3}>
        <Inp label="عدد الدرجات" id="c_ds" type="number" placeholder="10" min="1"/>
        <Inp label="عرض الدرجة (م)" id="c_dw" type="number" step="0.01" defaultValue="1.20"/>
        <Inp label="وطا الدرجة/الخطوة (م)" id="c_dt" type="number" step="0.01" defaultValue="0.25"/>
        <Inp label="ارتفاع الدرجة/النهضة (م)" id="c_dr" type="number" step="0.01" defaultValue="0.17"/>
        <Inp label="سماكة سقيفة الدرج (م)" id="c_dsl" type="number" step="0.01" defaultValue="0.15"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('daraj')}>احسب ▶</button>
      <ResBox rows={res.daraj?.rows} trucks={res.daraj?.trucks} title="درج كونكريت" std={std}/>
      <InfoBox items={[
        {icon:'📐',title:'القانون الذهبي لتصميم الدرج',body:'المعادلة المعتمدة: 2 × نهضة + خطوة = 60-65سم. مثال: نهضة 17سم → خطوة = 26-31سم. النهضة المريحة: 15-18سم. الخطوة المريحة: 25-30سم. أقل من 15سم أو أكثر من 20سم غير مريح.'},
        {icon:'📏',title:'عرض الدرج',body:'درج المسكن الخاص: 1.0-1.2م كحد أدنى. درج المباني العامة: 1.5م فأكثر. درج الطوارئ: 1.0م. يحسب العرض بدون الدرابزين. الدرابزين لا يقل ارتفاعه عن 90سم.'},
        {icon:'⚠️',title:'سماكة سقيفة الدرج',body:'سقيفة الدرج تحتاج تسليحاً خاصاً — الحمل الميل يسبب عزوماً مركبة. السماكة الدنيا: 15سم. تسليح السقيفة: Ø12 كل 15سم في اتجاه الامتداد. لا تنس تسليح الطرف العلوي والسفلي للدرج.'},
        {icon:'💡',title:'التسليح عند بداية ونهاية الدرج',body:'النقطة الأكثر إجهاداً هي عند اتصال الدرج بالسقف والأرضية. يجب تمديد التسليح أفقياً داخل البلاطة لا يقل عن 40سم (طول التثبيت). أضف أسياخ إضافية عند نقاط الاتصال.'},
      ]}/></div>}
    </PageBanner>
  );
}

/* ══ الحفريات ══════════════════════════════════ */
function ExcavationPage({onSave,toast,std}){
  const [tab,setTab]=useState('khandaq');
  const [res,setRes]=useState({});
  const rv=id=>{const el=document.getElementById('e_'+id);return el?+el.value:0;};
  const sv=id=>{const el=document.getElementById('e_'+id);return el?el.value:'0';};
  const tv=id=>{const el=document.getElementById('t_'+id);return el?+el.value||1:1;};

  function calc(type){
    let rows=[],trucks=[],title='';
    const tFill=tv('ef');
    if(type==='khandaq'){
      const L=rv('l'),W=rv('w'),H=rv('h'),sl=+sv('sl');const vol=L*H*(W+sl*H);
      title=`حفر خندق ${L}×${W}×${H}م`;
      rows=[{l:'حجم الحفر',v:vol.toFixed(3),u:'م³'},{l:'مع الانتفاش 25%',v:(vol*1.25).toFixed(3),u:'م³'}];
      trucks=[{icon:'🚚',label:'تراب حفر (نقل)',count:Math.ceil(vol*1.25/tFill),note:`سيارة=${tFill}م³`}];
    } else if(type==='mantaqa'){
      const L=rv('al'),W=rv('aw'),H=rv('ah');const vol=L*W*H;
      title=`حفر منطقة ${L}×${W}م`;
      rows=[{l:'حجم الحفر',v:vol.toFixed(3),u:'م³'},{l:'مع الانتفاش 25%',v:(vol*1.25).toFixed(3),u:'م³'}];
      trucks=[{icon:'🚚',label:'تراب حفر (نقل)',count:Math.ceil(vol*1.25/tFill),note:`سيارة=${tFill}م³`}];
    } else if(type==='radm'){
      const exc=rv('be'),str=rv('bs'),f=rv('bf')||1.25;const net=exc-str;
      title='ردم (تطمية)';
      rows=[{l:'حجم الردم الصافي',v:net.toFixed(3),u:'م³'},{l:'مع الانتفاش',v:(net*f).toFixed(3),u:'م³'}];
      trucks=[{icon:'🚚',label:'تراب ردم',count:Math.ceil(net*f/tFill),note:`سيارة=${tFill}م³`}];
    }
    if(!rows.length){toast('⚠️ ادخل قيم صحيحة');return;}
    setRes(p=>({...p,[type]:{rows,trucks}}));
    onSave(title,'excavation-'+type,rows);
  }

  return(
    <PageBanner title="⛏️ الحفريات والردم" img={IMGS.excavation}>
      <div style={{...css.card,marginBottom:10}}>
        <div style={{fontSize:12,color:'var(--warn)',fontWeight:700,marginBottom:10}}>🚛 تخصيص حجم سيارة التراب</div>
        <TruckSizeInput label="سيارة التراب/الردم" id="t_ef" defaultVal={12}/>
      </div>
      <Tabs items={[['khandaq','حفر خندق'],['mantaqa','حفر منطقة'],['radm','الردم']]} active={tab} set={setTab}/>
      {tab==='khandaq'&&<div style={css.card}><div style={css.cardHd}>📐 حفر خندق (قناة)</div><div style={g3}>
        <Inp label="الطول (م)" id="e_l" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="e_w" type="number" step="0.01" placeholder="0"/>
        <Inp label="العمق (م)" id="e_h" type="number" step="0.01" placeholder="0"/>
        <Sel label="ميل جانب الحفر" id="e_sl" opts={[['0','عمودي'],['0.25','1:4'],['0.5','1:2'],['1','1:1']]}/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('khandaq')}>احسب ▶</button>
      <ResBox rows={res.khandaq?.rows} trucks={res.khandaq?.trucks} title="حفر خندق" std={std}/>
      <InfoBox items={[
        {icon:'📐',title:'متى تستخدم الحفر الميل؟',body:'الحفر العمودي (بدون ميل): مناسب للتربة الطينية المتماسكة وعمق أقل من 1.5م. الحفر المائل ضروري: في التربة الرملية أو الهشة، وعند الأعماق 1.5م فأكثر، لمنع انهيار جانب الحفر.'},
        {icon:'⚠️',title:'الانتفاش — لماذا 25%؟',body:'التراب المستخرج ينتفش (يتمدد) بنسبة 20-30% لأن البنية المتماسكة تكسرت. التربة الطينية: 20-25%. التربة الرملية: 10-15%. الصخر: 30-50%. دائماً احسب الانتفاش عند حساب عدد السيارات.'},
        {icon:'💡',title:'أسلوب الحفر الاقتصادي',body:'ابدأ الحفر من المنتصف للخارج لتسهيل إخراج التراب. حافظ على منحدر للوصول يساوي 1:6 (ارتفاع : طول). هذا يوفر وقت إخراج معدات الحفر ويقلل التكلفة.'},
        {icon:'🚧',title:'سلامة العمال في الحفريات',body:'لا تدخل خندق عمقه أكثر من 1.2م بدون دعم جانبي. ضع بدالات خشبية (شالمان) للخنادق أعمق من 1.5م. ابعد المواد المستخرجة 60سم عن حافة الحفر. احذر من هبوط التربة بعد الأمطار.'},
      ]}/></div>}
      {tab==='mantaqa'&&<div style={css.card}><div style={css.cardHd}>📐 حفر منطقة (سطح)</div><div style={g3}>
        <Inp label="الطول (م)" id="e_al" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="e_aw" type="number" step="0.01" placeholder="0"/>
        <Inp label="العمق (م)" id="e_ah" type="number" step="0.01" placeholder="0"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('mantaqa')}>احسب ▶</button>
      <ResBox rows={res.mantaqa?.rows} trucks={res.mantaqa?.trucks} title="حفر منطقة" std={std}/>
      <InfoBox items={[
        {icon:'📊',title:'تسلسل العمل في حفر المنطقة',body:'1- ازل التربة السطحية الزراعية (30-50سم) واحتفظ بها للردم المبدئي. 2- استخدم بلدوزر للحفر الأولي. 3- حمّال للتحميل والنقل. 4- بوبكات للتشكيل الدقيق. هذا التسلسل يوفر 30% من التكلفة.'},
        {icon:'💰',title:'تقدير تكلفة الحفر في العراق',body:'الحفر بالحمّال والبوبكات: 3,000-5,000 دينار/م³. النقل داخل المدينة: 25,000-40,000 دينار/سيارة (حسب المسافة). الأسعار تختلف حسب المحافظة والموسم.'},
        {icon:'⚠️',title:'الحفر بالقرب من المنشآت القائمة',body:'إذا كنت تحفر بجانب بناية قائمة: لا تحفر أعمق من أساسات الجار. ضع دعامات جانبية (شورة). استشر مهندس إنشائي إذا كان العمق يتجاوز عمق أساس الجار. الإهمال قد يؤدي لانهيار البناية المجاورة.'},
      ]}/></div>}
      {tab==='radm'&&<div style={css.card}><div style={css.cardHd}>📐 حساب الردم (التطمية)</div><div style={g3}>
        <Inp label="حجم الحفر (م³)" id="e_be" type="number" step="0.01" placeholder="0"/>
        <Inp label="حجم الهيكل (م³)" id="e_bs" type="number" step="0.01" placeholder="0"/>
        <Inp label="معامل الانتفاش" id="e_bf" type="number" step="0.01" defaultValue="1.25"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('radm')}>احسب ▶</button>
      <ResBox rows={res.radm?.rows} trucks={res.radm?.trucks} title="ردم" std={std}/>
      <InfoBox items={[
        {icon:'🔧',title:'طريقة الردم الصحيحة',body:'الردم يكون على طبقات لا تتجاوز 30سم مع الدمك. استخدم رامر (هراسة) أو لوح ميكانيكي. الردم العشوائي دفعة واحدة يسبب هبوط لاحق للأرضيات. الدمك يصل الكثافة لـ95% من الاختبار المعياري.'},
        {icon:'💧',title:'رطوبة التراب عند الردم',body:'التراب الجاف لا يُدمك جيداً — بلّله قليلاً قبل الدمك. التراب الطري الممتلئ بالماء لا يُدمك أيضاً — انتظر حتى يجف نسبياً. المحتوى المثالي للرطوبة: 12-18% للتربة الطينية.'},
        {icon:'⚠️',title:'مواد الردم الممنوعة',body:'لا تستخدم للردم: تراب زراعي عضوي، مخلفات بناء، تراب ملوث بالنفط. استخدم تراب نظيف خالٍ من العضويات. الردم بالمواد الغير مناسبة يسبب هبوط البناية بعد سنوات.'},
        {icon:'💡',title:'متى تجلب تراب خارجي للردم؟',body:'إذا كان تراب الموقع: طينياً انتفاشياً، أو زراعياً، أو ملوثاً — اجلب تراب رملي من الخارج. تكلفة جلب التراب الجيد أرخص بكثير من إصلاح هبوط الأرضيات لاحقاً.'},
      ]}/></div>}
    </PageBanner>
  );
}

/* ══ الطابوق + اللوك ══════════════════════════ */
function BrickworkPage({onSave,toast,std}){
  const [tab,setTab]=useState('tabooq');
  const [res,setRes]=useState({});
  const tv=id=>{const el=document.getElementById('t_'+id);return el?+el.value||1:1;};

  function calcTabooq(){
    const L=+document.getElementById('bk_l').value||0, H=+document.getElementById('bk_h').value||0,
          t=document.getElementById('bk_t').value,
          op=+document.getElementById('bk_op').value||0, oa=+document.getElementById('bk_oa').value||2;
    const area=L*H-op*oa;
    if(area<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const d={'0.1':{b:50,c:0.17,s:0.018},'0.2':{b:100,c:0.34,s:0.036},'0.3':{b:150,c:0.51,s:0.054}}[t]||{b:100,c:0.34,s:0.036};
    const numBrick=Math.ceil(area*d.b), numCem=Math.ceil(area*d.c), sand=area*d.s;
    const tBrick=tv('bk'), tSand=tv('bs'), tCem=tv('bc');
    const rows=[{l:'المساحة الصافية',v:area.toFixed(2),u:'م²'},{l:'عدد الطابوق',v:numBrick.toLocaleString(),u:'طابوقة'},{l:'أسمنت',v:numCem,u:'كيس 50كغ'},{l:'رمل',v:sand.toFixed(3),u:'م³'}];
    const trucks=[
      {icon:'🧱',label:'طابوق',count:Math.ceil(numBrick/tBrick),note:`سيارة=${tBrick.toLocaleString()}طابوقة`},
      {icon:'🏔️',label:'رمل',count:Math.ceil(sand/tSand),note:`سيارة=${tSand}م³`},
      {icon:'🏭',label:'أسمنت',count:Math.ceil(numCem/tCem),note:`لوري=${tCem}كيس`},
    ];
    setRes(p=>({...p,tabooq:{rows,trucks}}));
    onSave(`طابوق ${area.toFixed(1)}م²`,'brickwork',rows);
  }

  function calcLok(){
    const L=+document.getElementById('lk_l').value||0, H=+document.getElementById('lk_h').value||0,
          op=+document.getElementById('lk_op').value||0, oa=+document.getElementById('lk_oa').value||2,
          type=document.getElementById('lk_t').value;
    const area=L*H-op*oa;
    if(area<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    // اللوك: 33 قطعة/م² (سماكة 20سم) أو 22 قطعة/م² (سماكة 30سم)
    const d={
      '20':{b:33,c:0.28,s:0.024,label:'لوك 20سم'},
      '30':{b:22,c:0.35,s:0.030,label:'لوك 30سم'},
      '40':{b:17,c:0.40,s:0.034,label:'لوك 40سم'},
    }[type]||{b:33,c:0.28,s:0.024,label:'لوك'};
    const numLok=Math.ceil(area*d.b), numCem=Math.ceil(area*d.c), sand=area*d.s;
    const tLok=tv('lk'), tSand=tv('ls'), tCem=tv('lc');
    const rows=[
      {l:'المساحة الصافية',v:area.toFixed(2),u:'م²'},
      {l:`عدد اللوك (${d.label})`,v:numLok.toLocaleString(),u:'قطعة'},
      {l:'أسمنت',v:numCem,u:'كيس 50كغ'},
      {l:'رمل',v:sand.toFixed(3),u:'م³'},
    ];
    const trucks=[
      {icon:'🏗️',label:'لوك',count:Math.ceil(numLok/tLok),note:`سيارة=${tLok.toLocaleString()}قطعة`},
      {icon:'🏔️',label:'رمل',count:Math.ceil(sand/tSand),note:`سيارة=${tSand}م³`},
      {icon:'🏭',label:'أسمنت',count:Math.ceil(numCem/tCem),note:`لوري=${tCem}كيس`},
    ];
    setRes(p=>({...p,lok:{rows,trucks}}));
    onSave(`لوك ${area.toFixed(1)}م²`,'lok',rows);
  }

  return(
    <PageBanner title="🧱 الطابوق واللوك" img={IMGS.brickwork}>
      <Tabs items={[['tabooq','طابوق'],['lok','لوك (بلوك)']]} active={tab} set={setTab}/>

      {tab==='tabooq'&&<>
        <div style={{...css.card,marginBottom:10}}>
          <div style={{fontSize:12,color:'var(--warn)',fontWeight:700,marginBottom:10}}>🚛 تخصيص حجم السيارة</div>
          <div style={g3}>
            <TruckSizeBagInput label="سيارة الطابوق" id="t_bk" defaultVal={5000} unit="طابوقة"/>
            <TruckSizeInput label="سيارة الرمل" id="t_bs" defaultVal={10}/>
            <TruckSizeBagInput label="لوري الأسمنت" id="t_bc" defaultVal={300} unit="كيس"/>
          </div>
        </div>
        <div style={css.card}><div style={css.cardHd}>📐 بيانات جدار الطابوق</div><div style={g3}>
          <Inp label="الطول الكلي للجدار (م)" id="bk_l" type="number" step="0.01" placeholder="0"/>
          <Inp label="الارتفاع (م)" id="bk_h" type="number" step="0.01" placeholder="0"/>
          <Sel label="سماكة الجدار" id="bk_t" opts={[['0.1','نص طابوق (10سم)'],['0.2','طابوق (20سم)'],['0.3','طابوق ونص (30سم)']]}/>
          <Inp label="عدد الفتحات (نوافذ+أبواب)" id="bk_op" type="number" defaultValue="0" min="0"/>
          <Inp label="مساحة الفتحة الواحدة (م²)" id="bk_oa" type="number" step="0.01" defaultValue="2.0"/>
        </div><button style={{...css.btn(),marginTop:8}} onClick={calcTabooq}>احسب ▶</button>
        <ResBox rows={res.tabooq?.rows} trucks={res.tabooq?.trucks} title="طابوق" std={std}/>
        <InfoBox items={[
          {icon:'🧱',title:'مواصفات الطابوق العراقي',body:'الطابوق العراقي القياسي: 24×11.5×7سم. مقاومة الضغط: لا تقل عن 10 MPa (طابوق A) أو 7 MPa (طابوق B). الطابوق المحروق الجيد صوته رنّان عند الطرق — الطابوق الرديء صوته أجوف.'},
          {icon:'🔧',title:'الشغل الصحيح للطابوق',body:'الملاط (الدبش) لا يتجاوز سماكة 1سم. السطور أفقية ومستقيمة (استخدم خيط الشاقول). الربطة المتبادلة إلزامية — لا يجوز محاذاة الفواصل العمودية. بلّل الطابوق قبل الفرش لمنع امتصاصه ماء الملاط.'},
          {icon:'💧',title:'الملاط المناسب للطابوق',body:'الملاط العادي 1:3 (أسمنت:رمل): للجدران الداخلية. ملاط 1:4 + إضافة: للجدران الخارجية المعرضة للمطر. لا تستخدم ملاطاً بدون أسمنت (الجير وحده) للجدران الحاملة. الجير يُضاف للملاط لتحسين اللدونة فقط.'},
          {icon:'⚠️',title:'ارتفاع الجدار بدون دعم',body:'جدار نص طابوق (10سم): لا يتجاوز 3م ارتفاع بدون دعم جانبي. طابوق كامل (20سم): حتى 4م. إذا زاد الارتفاع، أضف أعمدة أو أساور خرسانية كل 3م. الجدران المرتفعة بدون دعم تنكسر بالرياح.'},
          {icon:'💡',title:'ربط الطابوق بالهيكل الخرساني',body:'استخدم دبابيس حديد (قضبان Ø6 طول 50سم) مدفونة في الكونكريت كل 50سم ارتفاع لربط الجدار بالأعمدة. ضع قطاع بيتومين أو سيلر بين الطابوق والسقف لامتصاص الحمل والحرارة. هذا يمنع تشقق الجدار.'},
        ]}/></div>
      </>}

      {tab==='lok'&&<>
        <div style={{...css.card,marginBottom:10}}>
          <div style={{fontSize:12,color:'var(--warn)',fontWeight:700,marginBottom:10}}>🚛 تخصيص حجم السيارة</div>
          <div style={g3}>
            <TruckSizeBagInput label="سيارة اللوك" id="t_lk" defaultVal={3000} unit="قطعة"/>
            <TruckSizeInput label="سيارة الرمل" id="t_ls" defaultVal={10}/>
            <TruckSizeBagInput label="لوري الأسمنت" id="t_lc" defaultVal={300} unit="كيس"/>
          </div>
        </div>
        <div style={css.card}><div style={css.cardHd}>📐 بيانات جدار اللوك (البلوك)</div><div style={g3}>
          <Inp label="الطول الكلي للجدار (م)" id="lk_l" type="number" step="0.01" placeholder="0"/>
          <Inp label="الارتفاع (م)" id="lk_h" type="number" step="0.01" placeholder="0"/>
          <Sel label="سماكة اللوك" id="lk_t" opts={[['20','لوك 20سم'],['30','لوك 30سم'],['40','لوك 40سم']]}/>
          <Inp label="عدد الفتحات (نوافذ+أبواب)" id="lk_op" type="number" defaultValue="0" min="0"/>
          <Inp label="مساحة الفتحة الواحدة (م²)" id="lk_oa" type="number" step="0.01" defaultValue="2.0"/>
        </div><button style={{...css.btn(),marginTop:8}} onClick={calcLok}>احسب ▶</button>
        <ResBox rows={res.lok?.rows} trucks={res.lok?.trucks} title="لوك بلوك" std={std}/>
        <InfoBox items={[
          {icon:'🏗️',title:'مميزات اللوك (البلوك) في البناء العراقي',body:'اللوك أخف وزناً من الطابوق بـ40%. أسرع في التركيب لأن قطعته أكبر. عزل حراري أفضل بسبب الفراغات الداخلية. مناسب جداً للجدران الخارجية في المناخ الحار.'},
          {icon:'📏',title:'مقاسات اللوك القياسية في العراق',body:'اللوك 20سم: 40×20×20سم — للجدران الخارجية والحاملة. اللوك 30سم: 40×30×20سم — للجدران الخارجية بعزل أفضل. اللوك 10سم: للجدران الحاجزة الداخلية فقط. الوزن: 8-15كغ/قطعة.'},
          {icon:'🔧',title:'أخطاء شائعة في البناء باللوك',body:'خطأ1: عدم بلّ اللوك قبل الفرش — يمتص ماء الملاط ويضعفه. خطأ2: الملاط السميك أكثر من 1.5سم. خطأ3: عدم ملء الخلايا الرأسية بالملاط. خطأ4: عدم ربط اللوك بالأعمدة بدبابيس حديد.'},
          {icon:'💡',title:'اللوك الأوتوكلاف (AAC) — الخيار الأفضل',body:'اللوك الرغوي (خفيف الوزن) المعالج بالبخار: عزل حراري ممتاز، خفيف (600كغ/م³ مقابل 2000كغ/م³ للطابوق)، سهل القطع بالمنشار. يقلل أحمال الهيكل ويوفر في التبريد والتدفئة على المدى الطويل.'},
        ]}/></div>
      </>}
    </PageBanner>
  );
}

/* ══ الحديد ══════════════════════════════════ */
function RebarPage({onSave,toast,std}){
  const [tab,setTab]=useState('wazn');
  const [res,setRes]=useState({});
  const dOpts=REBAR.map(r=>[String(r.d),`Ø${r.d} — ${r.w}كغ/م`]);

  function calcWazn(){
    const d=+document.getElementById('rb_d').value, L=+document.getElementById('rb_l').value, N=+document.getElementById('rb_n').value||1;
    const rod=REBAR.find(r=>r.d===d)||REBAR[3]; const total=L*N, wt=total*rod.w;
    if(L<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const rows=[{l:'الطول الكلي',v:total.toFixed(1),u:'م'},{l:'الوزن',v:wt.toFixed(2),u:'كغ'},{l:'بالطن',v:(wt/1000).toFixed(3),u:'طن'}];
    setRes(p=>({...p,wazn:{rows,trucks:[]}}));
    onSave(`حديد Ø${d} - ${wt.toFixed(1)}كغ`,'rebar',rows);
  }
  function calcSaqf(){
    const L=+document.getElementById('rb_sl').value, W=+document.getElementById('rb_sw').value,
          sp=+document.getElementById('rb_sp').value/100, d=+document.getElementById('rb_sd').value;
    if(L<=0||W<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const rod=REBAR.find(r=>r.d===d)||REBAR[3];
    const bX=Math.ceil(W/sp)+1, bY=Math.ceil(L/sp)+1;
    const totL=bX*(L+0.3)*2+bY*(W+0.3)*2, wt=totL*rod.w;
    const rows=[{l:'عدد الأسياخ',v:(bX+bY)*2,u:'سيخ'},{l:'الطول الكلي',v:totL.toFixed(1),u:'م'},{l:'الوزن',v:wt.toFixed(1),u:'كغ'},{l:'كثافة الحديد',v:(wt/(L*W)).toFixed(1),u:'كغ/م²'}];
    setRes(p=>({...p,saqf:{rows,trucks:[]}}));
    onSave(`حديد سقف ${L}×${W}م`,'rebar-saqf',rows);
  }

  return(
    <PageBanner title="⚙️ حساب الحديد" img={IMGS.rebar}>
      <Tabs items={[['wazn','وزن الحديد'],['saqf','حديد سقف']]} active={tab} set={setTab}/>
      {tab==='wazn'&&<div style={css.card}><div style={css.cardHd}>⚙️ حساب الوزن</div><div style={g3}>
        <Sel label="القطر (مم)" id="rb_d" opts={dOpts}/>
        <Inp label="الطول (م)" id="rb_l" type="number" step="0.01" placeholder="0"/>
        <Inp label="عدد الأسياخ" id="rb_n" type="number" defaultValue="1" min="1"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={calcWazn}>احسب ▶</button>
      <ResBox rows={res.wazn?.rows} trucks={res.wazn?.trucks} title="وزن حديد" std={std}/>
      <InfoBox items={[
        {icon:'⚙️',title:'أقطار الحديد واستخداماتها في العراق',body:'Ø6-8: كانات وتسليح ثانوي فقط. Ø10-12: تسليح الألواح والجدران. Ø14-16: تسليح الجسور والأعمدة المتوسطة. Ø18-25: الأعمدة الرئيسية والجسور الكبيرة. Ø28-32: للمنشآت الثقيلة والجسور العملاقة.'},
        {icon:'📦',title:'وزن الحزمة والطن',body:'السيخ القياسي في العراق: 12م طول. الحزمة: عادةً 2-3 طن (100-150 سيخ حسب القطر). الطن من Ø12 = حوالي 94 سيخ. الطن من Ø16 = حوالي 54 سيخ. هذا يساعد في تحديد عدد اللودرات.'},
        {icon:'⚠️',title:'فحص جودة الحديد في الموقع',body:'افحص شهادة المختبر (Mill Certificate). الحديد الجيد: خطوط بروزات واضحة، بدون صدأ شديد، قطر منتظم. الحديد المزيف: أقطار أصغر من المكتوب، بدون بروزات، هش عند الثني. تحقق من الوزن: كيس 50م من Ø12 يجب أن يكون ≈44.4كغ.'},
        {icon:'💡',title:'نسبة الهدر في الحديد',body:'الهدر المعتاد في المشاريع: 3-5% للمشاريع المنظمة، 8-15% للمشاريع العشوائية. مصادر الهدر: القطع الزائد، السرقة، الصدأ، الخطأ في الأطوال. برمج بدق لتقليل الهدر وادخل نسبة 5% إضافة على الكميات المحسوبة.'},
      ]}/></div>}
      {tab==='saqf'&&<div style={css.card}><div style={css.cardHd}>⚙️ تسليح السقف</div><div style={g3}>
        <Inp label="الطول (م)" id="rb_sl" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="rb_sw" type="number" step="0.01" placeholder="0"/>
        <Inp label="المسافة بين الأسياخ (سم)" id="rb_sp" type="number" defaultValue="15" min="5"/>
        <Sel label="القطر" id="rb_sd" opts={dOpts}/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={calcSaqf}>احسب ▶</button>
      <ResBox rows={res.saqf?.rows} trucks={res.saqf?.trucks} title="تسليح سقف" std={std}/>
      <InfoBox items={[
        {icon:'📐',title:'التباعد المناسب للتسليح حسب المواصفة',body:'للبلاطات ذات الامتداد حتى 4م: Ø10 كل 20سم. للبلاطات 4-6م: Ø12 كل 15-20سم. للبلاطات 6م فأكثر: Ø14 كل 12-15سم. التسليح يكون في الاتجاهين (شبكة). التسليح الأسفل في اتجاه البحر الأصغر.'},
        {icon:'🔩',title:'الغطاء الكونكريتي للحديد في الأسقف',body:'الغطاء في الأسقف: 2.5سم (داخلي) أو 3سم (خارجي). استخدم كراسي حديد (كيلانات) أو بلوكات بلاستيكية للحفاظ على الغطاء أثناء الصب. الغطاء الغير كافي يؤدي لصدأ الحديد وتقشر الخرسانة.'},
        {icon:'💡',title:'التسليح العلوي والسفلي',body:'السقف العادي المستمر: التسليح الأسفل في منتصف البحر يقاوم الشد. التسليح الأعلى فوق الأعمدة (منطقة العزم السالب) لا يقل عن 50% من تسليح الأسفل. نسيان هذه القاعدة يسبب تشققات فوق الأعمدة.'},
        {icon:'⚠️',title:'مناطق التقوية الإضافية',body:'ضع تسليحاً إضافياً في: زوايا الفتحات (نوافذ/أبواب) بزاوية 45° — أسياخ Ø12 طول 60سم. حافة السقف المشرفة على الخارج. مناطق تركيز الأحمال (الجدران الحاملة). هذه المناطق هي أكثر مناطق التشقق شيوعاً.'},
      ]}/></div>}
    </PageBanner>
  );
}

/* ══ اللياسة ══════════════════════════════════ */
function PlasteringPage({onSave,toast,std}){
  const [tab,setTab]=useState('lyasa');
  const [res,setRes]=useState({});
  const tv=id=>{const el=document.getElementById('t_'+id);return el?+el.value||1:1;};

  function calcLyasa(){
    const area=+document.getElementById('p_area').value||0,
          thick=+document.getElementById('p_thick').value/100,
          ratio=+document.getElementById('p_type').value;
    if(area<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const vol=area*thick, cement=vol*ratio/0.035, sand=vol*(1-ratio);
    const tSand=tv('ps');
    const rows=[{l:'المساحة',v:area.toFixed(1),u:'م²'},{l:'الحجم',v:vol.toFixed(3),u:'م³'},{l:'أسمنت',v:Math.ceil(cement),u:'كيس'},{l:'رمل',v:sand.toFixed(3),u:'م³'}];
    const trucks=[{icon:'🏔️',label:'رمل',count:Math.ceil(sand/tSand),note:`سيارة=${tSand}م³`}];
    setRes(p=>({...p,lyasa:{rows,trucks}}));
    onSave(`لياسة ${area}م²`,'plastering',rows);
  }
  function calcBallat(){
    const area=+document.getElementById('t_area').value||0;
    const sizeEl=document.getElementById('t_w');
    const size=sizeEl?+sizeEl.value:0.40;
    const loss=+document.getElementById('t_loss').value/100||0.1;
    if(area<=0||size<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const tiles=Math.ceil(area*(1+loss)/(size*size));
    const boxes=Math.ceil(tiles/Math.max(1,Math.round(1/(size*size))));
    const tBox=tv('tb');
    const rows=[{l:'المساحة',v:area.toFixed(1),u:'م²'},{l:'عدد البلاط',v:tiles,u:'قطعة'},{l:'صناديق تقريبية',v:boxes,u:'صندوق'}];
    const trucks=[{icon:'🚐',label:'صناديق بلاط',count:Math.ceil(boxes/tBox),note:`بيك أب=${tBox}صندوق`}];
    setRes(p=>({...p,ballat:{rows,trucks}}));
    onSave(`بلاط ${area}م²`,'tiling',rows);
  }

  return(
    <PageBanner title="🪣 اللياسة والبلاط" img={IMGS.plastering}>
      <Tabs items={[['lyasa','لياسة الجص'],['ballat','بلاط (قيشاني)']]} active={tab} set={setTab}/>
      {tab==='lyasa'&&<>
        <div style={{...css.card,marginBottom:10}}>
          <div style={{fontSize:12,color:'var(--warn)',fontWeight:700,marginBottom:10}}>🚛 تخصيص حجم سيارة الرمل</div>
          <TruckSizeInput label="سيارة الرمل" id="t_ps" defaultVal={10}/>
        </div>
        <div style={css.card}><div style={css.cardHd}>🪣 حساب اللياسة</div><div style={g3}>
          <Inp label="المساحة (م²)" id="p_area" type="number" step="0.01" placeholder="0"/>
          <Inp label="السماكة (مم)" id="p_thick" type="number" defaultValue="15" min="5"/>
          <Sel label="نسبة الخلط" id="p_type" opts={[['0.25','1:3 (داخلي)'],['0.2','1:4 (عادي)'],['0.17','1:5 (خارجي)']]}/>
        </div><button style={{...css.btn(),marginTop:8}} onClick={calcLyasa}>احسب ▶</button>
        <ResBox rows={res.lyasa?.rows} trucks={res.lyasa?.trucks} title="لياسة" std={std}/>
        <InfoBox items={[
          {icon:'🪣',title:'خطوات اللياسة الصحيحة',body:'1- نظف السطح ورطّبه جيداً. 2- ضع طبقة الكلس الأولى (الخشن) 10-12مم. 3- بعد جفاف أولي (24-48 ساعة) ضع طبقة التشطيب الناعمة 3-5مم. 4- رطّب اللياسة لمدة 3 أيام للمعالجة. هذا يمنع التشققات.'},
          {icon:'📐',title:'السماكات المناسبة',body:'لياسة الكونكريت: 10-15مم (الكونكريت أملس يحتاج تخشين أو مواد لاصقة). لياسة الطابوق: 12-20مم. لياسة الجدران الخارجية: 20-25مم. أكثر من 25مم يحتاج شبك معدني لمنع التشقق والتساقط.'},
          {icon:'⚠️',title:'أخطاء شائعة في اللياسة',body:'لياسة السطح الجاف بدون بلّ. الملاط السميك جداً دفعة واحدة. اللياسة في الشمس المباشرة أو درجات حرارة أعلى من 35°. عدم معالجة (ريّ) اللياسة بعد التنفيذ. هذه الأخطاء تسبب تشققات وتساقط.'},
          {icon:'💡',title:'الرمل المناسب للملاط',body:'استخدم رملاً ناعماً نظيفاً خالياً من الطين والملح. الرمل الحاوي على طين يسبب تشقق اللياسة عند الجفاف. اختبر الرمل: اعجنه بالماء — إذا تشكّل كرة ولم تتفتت فيه طين.'},
        ]}/></div>
      </>}
      {tab==='ballat'&&<>
        <div style={{...css.card,marginBottom:10}}>
          <div style={{fontSize:12,color:'var(--warn)',fontWeight:700,marginBottom:10}}>🚛 تخصيص حجم البيك أب</div>
          <TruckSizeBagInput label="بيك أب الصناديق" id="t_tb" defaultVal={50} unit="صندوق"/>
        </div>
        <div style={css.card}><div style={css.cardHd}>🏷️ حساب البلاط (قيشاني)</div><div style={g3}>
          <Inp label="المساحة (م²)" id="t_area" type="number" step="0.01" placeholder="0"/>
          <Sel label="حجم البلاطة" id="t_w" opts={[['0.30','30×30سم'],['0.40','40×40سم'],['0.45','45×45سم'],['0.60','60×60سم'],['0.80','80×80سم']]}/>
          <Inp label="نسبة الهدر %" id="t_loss" type="number" defaultValue="10" min="0"/>
        </div><button style={{...css.btn(),marginTop:8}} onClick={calcBallat}>احسب ▶</button>
        <ResBox rows={res.ballat?.rows} trucks={res.ballat?.trucks} title="بلاط" std={std}/>
        <InfoBox items={[
          {icon:'🏷️',title:'اختيار البلاط المناسب',body:'أرضيات المنزل: بورسلان مصنّف R9-R10 (مقاومة انزلاق). المطبخ والحمام: R11 فأكثر (ضد الانزلاق). الواجهات الخارجية: بلاط مصنّف للصقيع (frost resistant). السلالم: أحجار بروز أو بلاط مشقق.'},
          {icon:'🔧',title:'كيفية فرش البلاط بشكل صحيح',body:'الفرشة تحت البلاط: 3-4سم رمل + أسمنت بنسبة 1:4 مرطّبة (نصف جافة). استخدم شريط قياس وخيوط لضمان الاستقامة. ابدأ من المنتصف للخارج. البلاط 60×60 يحتاج لاصق خلف الفرشة لمنع الفراغ.'},
          {icon:'⚠️',title:'فواصل التمدد الحراري',body:'لازم تترك فواصل تمدد (سيلكون أو فوم) كل 6-8م في الأرضيات الكبيرة. البلاط يتمدد ويتقلص مع الحرارة — بدون فواصل يتطقطق وينكسر في الصيف. ضع فاصل في زوايا الغرف عند تقاطع الجدار بالأرضية.'},
          {icon:'💡',title:'نسبة الهدر — متى تزيد؟',body:'10%: أرضيات مستطيلة بدون قطعيات كثيرة. 15%: غرف ذات زوايا وتشكيلات. 20%: بلاط مائل 45° أو تصاميم معقدة. 25%+: بلاط مسدس أو أشكال خاصة. احسب دائماً هدراً إضافياً للكسر والفرز.'},
        ]}/></div>
      </>}
    </PageBanner>
  );
}

/* ══ الشدات ══════════════════════════════════ */
function FormworkPage({onSave,toast,std}){
  const [tab,setTab]=useState('saqf');
  const [res,setRes]=useState({});
  function calc(type){
    let rows=[],title='';
    if(type==='saqf'){const L=+document.getElementById('fw_l').value||0,W=+document.getElementById('fw_w').value||0,N=+document.getElementById('fw_n').value||1;const a=L*W*N;if(a<=0){toast('⚠️ ادخل قيم صحيحة');return;}rows=[{l:'المساحة',v:a.toFixed(2),u:'م²'},{l:'ألواح خشب (2×1م)',v:Math.ceil(a/2),u:'لوح'},{l:'دعامات حديد',v:Math.ceil(a/2.5),u:'دعامة'}];title=`شدة سقف ${a.toFixed(1)}م²`;}
    else if(type==='amood'){const L=+document.getElementById('fw_cl').value||0,W=+document.getElementById('fw_cw').value||0,H=+document.getElementById('fw_ch').value||0,N=+document.getElementById('fw_cn').value||1;const a=(L+W)*2*H*N;if(a<=0){toast('⚠️ ادخل قيم صحيحة');return;}rows=[{l:'المساحة',v:a.toFixed(2),u:'م²'},{l:'ألواح خشب',v:Math.ceil(a/2),u:'لوح'}];title=`شدة أعمدة ${N}عمود`;}
    else if(type==='jiser'){const L=+document.getElementById('fw_bl').value||0,W=+document.getElementById('fw_bw').value||0,H=+document.getElementById('fw_bh').value||0,N=+document.getElementById('fw_bn').value||1;const a=(W+H*2)*L*N;if(a<=0){toast('⚠️ ادخل قيم صحيحة');return;}rows=[{l:'المساحة',v:a.toFixed(2),u:'م²'},{l:'ألواح خشب',v:Math.ceil(a/2),u:'لوح'}];title=`شدة جسور ${N}`;}
    if(!rows.length) return;
    setRes(p=>({...p,[type]:{rows,trucks:[]}}));
    onSave(title,'formwork-'+type,rows);
  }
  return(
    <PageBanner title="🪵 الشدات الخشبية" img={IMGS.formwork}>
      <Tabs items={[['saqf','شدة سقف'],['amood','شدة عمد'],['jiser','شدة جسور']]} active={tab} set={setTab}/>
      {tab==='saqf'&&<div style={css.card}><div style={css.cardHd}>📐 شدة السقف (الروف)</div><div style={g3}>
        <Inp label="الطول (م)" id="fw_l" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="fw_w" type="number" step="0.01" placeholder="0"/>
        <Inp label="العدد" id="fw_n" type="number" defaultValue="1" min="1"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('saqf')}>احسب ▶</button>
      <ResBox rows={res.saqf?.rows} trucks={res.saqf?.trucks} title="تسليح سقف" std={std}/>
      <InfoBox items={[
        {icon:'🪵',title:'مدة إبقاء الشدة (فترة النزع)',body:'شدة الأسقف: لا تنزع قبل 14 يوم صيفاً و21 يوم شتاءً. شدة الجوانب (الأعمدة): 24-48 ساعة. شدة الأسفل للجسور: 21-28 يوم. هذه الأوقات حسب درجة حرارة معتدلة 20-25°.'},
        {icon:'⚠️',title:'الفقاعات والتجاويف في الكونكريت',body:'نتيجة شدة غير محكمة أو دمك غير كافٍ. لمعالجتها: نظّف الفقاعة، بلّل السطح، أملأ بملاط 1:2 (أسمنت:رمل) مع مادة لاصقة. لا تستخدم كونكريت سائلاً لملء الفقاعات.'},
        {icon:'💡',title:'تقليل تكلفة الشدة',body:'استأجر الشدة بدلاً من الشراء لمشروع واحد. الشدة المعدنية (الكوبليت) أفضل من الخشبية للاستخدام المتكرر. يمكن إعادة استخدام الخشب 3-5 مرات إذا خُزّن بشكل صحيح. ضع نيلة (شمع) على الخشب لسهولة النزع.'},
        {icon:'🔧',title:'الدعامات والأحجار',body:'المسافة بين الدعامات: 80-100سم للسقف العادي. استخدم رؤوس دعامات قابلة للتعديل. الدعامات يجب أن تكون رأسية تماماً. ضع صفيحة خشبية تحت كل دعامة لتوزيع الحمل على الأرضية.'},
      ]}/></div>}
      {tab==='amood'&&<div style={css.card}><div style={css.cardHd}>📐 شدة الأعمدة</div><div style={g3}>
        <Inp label="الطول (م)" id="fw_cl" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="fw_cw" type="number" step="0.01" placeholder="0"/>
        <Inp label="الارتفاع (م)" id="fw_ch" type="number" step="0.01" placeholder="0"/>
        <Inp label="العدد" id="fw_cn" type="number" defaultValue="1" min="1"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('amood')}>احسب ▶</button>
      <ResBox rows={res.amood?.rows} trucks={res.amood?.trucks} title="أعمدة كونكريت" std={std}/>
      <InfoBox items={[
        {icon:'📐',title:'ضبط استقامة الأعمدة',body:'استخدم شاقولاً أو مستوى ليزر للتأكد من رأسية العمود في الاتجاهين. الانحراف المسموح: 1سم لكل 3م ارتفاع كحد أقصى. الأعمدة المائلة تسبب مشاكل في توزيع الأحمال وتشويه المبنى.'},
        {icon:'🔧',title:'ربط الكوفاج بإحكام',body:'استخدم تربيطات (كلابات) معدنية كل 30-40سم. الضغط الجانبي للكونكريت الطازج كبير جداً — الكوفاج الفضفاض ينفجر أثناء الصب. صب الكونكريت على طبقات 50سم مع الدمك لتقليل الضغط.'},
      ]}/></div>}
      {tab==='jiser'&&<div style={css.card}><div style={css.cardHd}>📐 شدة الجسور (البيمات)</div><div style={g3}>
        <Inp label="الطول (م)" id="fw_bl" type="number" step="0.01" placeholder="0"/>
        <Inp label="العرض (م)" id="fw_bw" type="number" step="0.01" placeholder="0"/>
        <Inp label="الارتفاع (م)" id="fw_bh" type="number" step="0.01" placeholder="0"/>
        <Inp label="العدد" id="fw_bn" type="number" defaultValue="1" min="1"/>
      </div><button style={{...css.btn(),marginTop:8}} onClick={()=>calc('jiser')}>احسب ▶</button>
      <ResBox rows={res.jiser?.rows} trucks={res.jiser?.trucks} title="جسور كونكريت" std={std}/>
      <InfoBox items={[
        {icon:'📏',title:'تحديب الشدة (Precamber)',body:'للجسور ذات الامتداد أكثر من 6م: ارفع منتصف الشدة بمقدار 1/500 من البحر. مثال: جسر 8م → ارفع المنتصف 1.6سم. هذا يعوّض الهطول الطبيعي للجسر تحت وزنه. بدونه قد يبدو الجسر منحنياً للأسفل بصرياً.'},
        {icon:'⚠️',title:'شدة الجانب مقابل شدة الأسفل',body:'شدة جانب الجسر: يمكن نزعها بعد 24-48 ساعة من الصب. شدة أسفل الجسر: لا تنزع قبل 21-28 يوم أو حتى يصل الكونكريت 75% من مقاومته. نزع الشدة مبكراً يسبب تشقق أو انهيار الجسر.'},
      ]}/></div>}
    </PageBanner>
  );
}

/* ══ السيراميك والإنهائات ════════════════════ */
function FinishesPage({onSave,toast,std}){
  const [tab,setTab]=useState('seram');
  const [res,setRes]=useState({});
  const tv=id=>{const el=document.getElementById('t_'+id);return el?+el.value||1:1;};

  function calcSeram(){
    const area=+document.getElementById('s_area').value||0;
    const size=+document.getElementById('s_size').value||0.60;
    const lossP=+document.getElementById('s_loss').value||10;
    if(area<=0||size<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const lossF=1+lossP/100;
    const tiles=Math.ceil(area*lossF/(size*size));
    const adhesive=Math.ceil(area/5);
    const grout=Math.ceil(area/10);
    const tBox=tv('sb');
    const boxes=Math.ceil(tiles/Math.max(1,Math.round(1/(size*size))));
    const rows=[
      {l:'المساحة الصافية',v:area.toFixed(1),u:'م²'},
      {l:`مع هدر ${lossP}%`,v:(area*lossF).toFixed(1),u:'م²'},
      {l:'عدد بلاطات السيراميك',v:tiles,u:'قطعة'},
      {l:'أكياس لاصق سيراميك (25كغ)',v:adhesive,u:'كيس'},
      {l:'أكياس روبة/فيوجي (5كغ)',v:grout,u:'كيس'},
    ];
    const trucks=[{icon:'🚐',label:'سيراميك (بيك أب)',count:Math.ceil(boxes/tBox),note:`بيك أب=${tBox}صندوق`}];
    setRes(p=>({...p,seram:{rows,trucks}}));
    onSave(`سيراميك ${area}م²`,'finishes-seram',rows);
  }

  function calcMarble(){
    const area=+document.getElementById('mr_area').value||0;
    const size=+document.getElementById('mr_size').value||0.60;
    const lossP=+document.getElementById('mr_loss').value||8;
    if(area<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const pieces=Math.ceil(area*(1+lossP/100)/(size*size));
    const sandM3=+(area*0.02).toFixed(3);
    const cemBags=Math.ceil(area*0.025);
    const tSand=tv('ms');
    const rows=[{l:'المساحة',v:area.toFixed(1),u:'م²'},{l:`مع هدر ${lossP}%`,v:(area*(1+lossP/100)).toFixed(1),u:'م²'},{l:'عدد البلاطات',v:pieces,u:`قطعة (${size}×${size}م)`},{l:'أسمنت (فرشة)',v:cemBags,u:'كيس'},{l:'رمل ناعم',v:sandM3,u:'م³'}];
    const trucks=[{icon:'🏔️',label:'رمل ناعم',count:Math.ceil(sandM3/tSand),note:`سيارة=${tSand}م³`}];
    setRes(p=>({...p,marble:{rows,trucks}}));
    onSave(`رخام ${area}م²`,'finishes-marble',rows);
  }

  function calcPaint(){
    const area=+document.getElementById('pt_area').value||0;
    const coats=+document.getElementById('pt_coats').value||2;
    const cov=+document.getElementById('pt_cov').value||12;
    const type=document.getElementById('pt_type').value;
    if(area<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const liters=Math.ceil(area*coats/cov);
    const gallons=Math.ceil(liters/16);
    const typeLabel={interior:'داخلي (بلاستيك)',exterior:'خارجي (مقاوم للطقس)',primer:'بروم (أستر)'}[type]||type;
    const rows=[
      {l:'نوع الدهن',v:typeLabel,u:''},
      {l:'المساحة',v:area.toFixed(1),u:'م²'},
      {l:'عدد الطبقات',v:coats,u:'طبقة'},
      {l:'كمية الدهن',v:liters,u:'لتر'},
      {l:'جالونات (16لتر)',v:gallons,u:'جالون'},
    ];
    setRes(p=>({...p,paint:{rows,trucks:[]}}));
    onSave(`دهن ${typeLabel} ${area}م²`,'finishes-paint',rows);
  }

  function calcWhitewash(){
    const area=+document.getElementById('ww_area').value||0;
    const coats=+document.getElementById('ww_coats').value||2;
    const type=document.getElementById('ww_type').value;
    if(area<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    // البياض: 2كغ جير/م²/طبقة تقريباً
    const kg=Math.ceil(area*coats*2);
    const bags=Math.ceil(kg/25); // كيس 25كغ
    const additive=type==='exterior'?Math.ceil(area*coats*0.05):0; // ملصق خارجي
    const typeLabel=type==='interior'?'داخلي':'خارجي (مع ملصق)';
    const rows=[
      {l:'نوع البياض',v:typeLabel,u:''},
      {l:'المساحة',v:area.toFixed(1),u:'م²'},
      {l:'عدد الطبقات',v:coats,u:'طبقة'},
      {l:'جير أبيض',v:kg,u:'كغ'},
      {l:'أكياس جير (25كغ)',v:bags,u:'كيس'},
      ...(additive>0?[{l:'ملصق خارجي',v:additive,u:'لتر'}]:[]),
    ];
    setRes(p=>({...p,whitewash:{rows,trucks:[]}}));
    onSave(`بياض ${typeLabel} ${area}م²`,'finishes-whitewash',rows);
  }

  function calcGypsum(){
    const area=+document.getElementById('g_area').value||0;
    const thick=+document.getElementById('g_thick').value||10;
    const type=document.getElementById('g_type').value;
    if(area<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const kg=Math.ceil(area*(thick/10)*1.2);
    const bags=Math.ceil(kg/40);
    const typeLabel=type==='interior'?'داخلي':'خارجي (جبس سيمنتي)';
    const rows=[{l:'نوع الجبس',v:typeLabel,u:''},{l:'المساحة',v:area.toFixed(1),u:'م²'},{l:'كمية الجبس',v:kg,u:'كغ'},{l:'أكياس جبس (40كغ)',v:bags,u:'كيس'}];
    setRes(p=>({...p,gypsum:{rows,trucks:[]}}));
    onSave(`جبس ${area}م²`,'finishes-gypsum',rows);
  }

  function calcInsulation(){
    const area=+document.getElementById('in_area').value||0;
    const type=document.getElementById('in_type').value;
    if(area<=0){toast('⚠️ ادخل قيم صحيحة');return;}
    const lossF=1.1;
    let unit='لفافة', count=0, label='';
    if(type==='bitumen'){count=Math.ceil(area*lossF/10);unit='لفافة (10م²)';label='عزل بيتومين';}
    else if(type==='foam'){count=Math.ceil(area*lossF);unit='م² (رش)';label='فوم عازل';}
    else if(type==='eps'){count=Math.ceil(area*lossF/(0.6*1.2));unit='لوح (60×120سم)';label='ستايروبور';}
    const rows=[{l:'المساحة',v:area.toFixed(1),u:'م²'},{l:label,v:count,u:unit}];
    setRes(p=>({...p,insulation:{rows,trucks:[]}}));
    onSave(`عزل ${area}م²`,'finishes-insulation',rows);
  }

  return(
    <PageBanner title="✨ السيراميك والإنهائات" img={IMGS.finishes}>
      <Tabs items={[['seram','سيراميك'],['marble','رخام/موزاييك'],['paint','دهن (لبغ)'],['whitewash','بياض'],['gypsum','جبس (جبسة)'],['insulation','عزل']]} active={tab} set={setTab}/>

      {tab==='seram'&&<>
        <div style={{...css.card,marginBottom:10}}>
          <div style={{fontSize:12,color:'var(--warn)',fontWeight:700,marginBottom:10}}>🚛 تخصيص حجم البيك أب</div>
          <TruckSizeBagInput label="بيك أب السيراميك" id="t_sb" defaultVal={50} unit="صندوق"/>
        </div>
        <div style={css.card}><div style={css.cardHd}>🪟 حساب السيراميك والبورسلان</div>
          <div style={g3}>
            <Inp label="المساحة الكلية (م²)" id="s_area" type="number" step="0.01" placeholder="0"/>
            <Sel label="حجم البلاطة" id="s_size" opts={[['0.30','30×30سم'],['0.40','40×40سم'],['0.45','45×45سم'],['0.60','60×60سم'],['0.80','80×80سم'],['0.90','90×90سم']]}/>
            <Inp label="نسبة الهدر %" id="s_loss" type="number" defaultValue="10" min="5"/>
          </div>
          <div style={{fontSize:11,color:'var(--tm)',padding:'6px 0'}}>📌 لاصق سيراميك: كيس 25كغ / 5م² · روبة فيوجي: كيس 5كغ / 10م²</div>
          <button style={{...css.btn(),marginTop:4}} onClick={calcSeram}>احسب ▶</button>
          <ResBox rows={res.seram?.rows} trucks={res.seram?.trucks} title="سيراميك" std={std}/>
          <InfoBox items={[
            {icon:'🪟',title:'اختيار السيراميك والبورسلان',body:'البورسلان أصلب وأقل امتصاصاً للماء من السيراميك. السيراميك مناسب للجدران والمناطق الجافة. تحقق من درجة PEI: 1-2 للجدران، 3 للأحمال الخفيفة، 4-5 للممرات والتجاري.'},
            {icon:'🔧',title:'تقنية الفرش الصحيحة',body:'استخدم مشط لاصق (notched trowel): 6مم للبلاط الصغير، 10مم للكبير. ضع اللاصق على الأرضية والبلاطة معاً (Double Bonding) للبلاط 60سم وأكبر. تغطية اللاصق يجب أن تكون 80% فأكثر.'},
            {icon:'📐',title:'فواصل الروبة (الفيوجي)',body:'اترك فواصل 2-3مم للبلاط الصغير، 3-5مم للكبير. ملأ بالفيوجي بعد 24-48 ساعة. استخدم فيوجي مقاوم للفطريات (anti-mold) للحمامات والمطابخ.'},
            {icon:'💡',title:'فواصل التمدد الحراري',body:'اترك فواصل تمدد (سيلكون) كل 6-8م في الأرضيات الكبيرة. البلاط يتمدد مع الحرارة — بدون فواصل يتطقطق وينكسر في الصيف العراقي الحار. ضع فاصل في زوايا الغرف.'},
          ]}/></div>
      </>}

      {tab==='marble'&&<>
        <div style={{...css.card,marginBottom:10}}>
          <div style={{fontSize:12,color:'var(--warn)',fontWeight:700,marginBottom:10}}>🚛 تخصيص حجم سيارة الرمل</div>
          <TruckSizeInput label="سيارة رمل ناعم" id="t_ms" defaultVal={10}/>
        </div>
        <div style={css.card}><div style={css.cardHd}>🪨 رخام وموزاييك</div>
          <div style={g3}>
            <Inp label="المساحة (م²)" id="mr_area" type="number" step="0.01" placeholder="0"/>
            <Sel label="حجم البلاطة" id="mr_size" opts={[['0.30','30×30سم'],['0.40','40×40سم'],['0.60','60×60سم'],['0.80','80×80سم']]}/>
            <Inp label="نسبة الهدر %" id="mr_loss" type="number" defaultValue="8" min="3"/>
          </div>
          <button style={{...css.btn(),marginTop:8}} onClick={calcMarble}>احسب ▶</button>
          <ResBox rows={res.marble?.rows} trucks={res.marble?.trucks} title="رخام" std={std}/>
          <InfoBox items={[
            {icon:'🪨',title:'أنواع الرخام وملاءمتها',body:'رخام كرارة: الأشهر في العراق، متين ومناسب للأرضيات. رخام تراورتين: جميل لكن مسامي يحتاج تلميع دوري. موزاييك محلي: اقتصادي وجيد للممرات والمداخل. الرخام الأسود والداكن يظهر الخدوش أكثر من الفاتح.'},
            {icon:'🔧',title:'الفرشة تحت الرخام',body:'الفرشة: 3-4سم خلطة أسمنت:رمل 1:4 شبه جافة (نصف بلل). بلّل الأرضية قبل وضع الفرشة. اعجن الفرشة حتى تماسك بدون رطوبة زائدة. اضغط الرخامة بإيقاع خفيف لإخراج الهواء. السطح يجب أن يكون مستوياً تماماً.'},
            {icon:'💡',title:'تلميع الرخام وصيانته',body:'الرخام يحتاج تلميع دوري كل 2-3 سنوات للحفاظ على لمعانه. استخدم مواد تلميع مخصصة للرخام. لا تستخدم حامض (خل، ليمون) لتنظيف الرخام — يتلف السطح. الرخام الخارجي يحتاج مادة حماية (sealer) سنوياً.'},
            {icon:'⚠️',title:'أخطاء شائعة في فرش الرخام',body:'فرش الرخام قبل انتهاء الكونكريت الحامل — يؤدي للتشقق. ترك فراغات تحت الرخامة — يسبب كسرها لاحقاً. عدم ترك فواصل تمدد — يسبب الانقلاع في الصيف.'},
          ]}/></div>
      </>}

      {tab==='paint'&&<div style={css.card}><div style={css.cardHd}>🎨 الدهن والطلاء (اللبغ)</div>
        <div style={{background:'rgba(232,160,32,.07)',borderRadius:10,padding:12,marginBottom:14,border:'1px solid rgba(232,160,32,.2)'}}>
          <div style={{fontSize:12,fontWeight:700,color:'var(--acl)',marginBottom:10}}>📌 اختر نوع الدهن</div>
          <div style={g3}>
            {[['interior','🏠 داخلي (بلاستيك)'],['exterior','🌧️ خارجي (واجهات)'],['primer','🔧 بروم (أستر)']].map(([v,l])=>{
              const el=()=>document.getElementById('pt_type');
              return <button key={v} style={{...css.btn(res.paint?.type===v?'acc':'ghost'),padding:'10px 8px',fontSize:12,width:'100%'}} onClick={()=>{const s=document.getElementById('pt_type');if(s)s.value=v;setRes(p=>({...p,paint:{...p.paint,type:v}}));}}>{l}</button>;
            })}
          </div>
          <select id="pt_type" defaultValue="interior" style={{display:'none'}}><option value="interior">داخلي</option><option value="exterior">خارجي</option><option value="primer">بروم</option></select>
        </div>
        <div style={g3}>
          <Inp label="المساحة (م²)" id="pt_area" type="number" step="0.01" placeholder="0"/>
          <Sel label="عدد الطبقات" id="pt_coats" opts={[['1','طبقة واحدة'],['2','طبقتين (عادي)'],['3','3 طبقات (ممتاز)']]}/>
          <Sel label="تغطية الدهن" id="pt_cov" opts={[['10','10م²/لتر (اقتصادي)'],['12','12م²/لتر (متوسط)'],['15','15م²/لتر (ممتاز)']]}/>
        </div>
        <button style={{...css.btn(),marginTop:8}} onClick={calcPaint}>احسب ▶</button>
        <ResBox rows={res.paint?.rows} trucks={res.paint?.trucks} title="دهن" std={std}/>
        <InfoBox items={[
          {icon:'🎨',title:'تسلسل الدهان الصحيح',body:'1- إصلاح الشقوق بالفيلر (بوتشي). 2- طبقة بروم (أستر/primer) — تثبت السطح وتحسن التصاق الدهان. 3- طبقتان أو ثلاث من الدهان. انتظر 4-6 ساعات بين الطبقات. بدون البروم، الدهان يتقشر خلال سنة.'},
          {icon:'🌧️',title:'الدهان الخارجي — نصائح مهمة',body:'استخدم دهاناً خارجياً مخصصاً (elastomeric) يتحمل الشمس والمطر. العراق شمسه قوية — الألوان الداكنة تتبهت أسرع. اللون الأبيض وشبه الأبيض أفضل للواجهات الخارجية من حيث الثبات والانعكاس الحراري.'},
          {icon:'⚠️',title:'أخطاء شائعة في الدهان',body:'الدهان على سطح رطب — يتقشر في أسابيع. عدم وضع البروم على الجدار الجديد. تمييع الدهان بماء زائد — يضعف التغطية. الدهان في الشمس المباشرة أو درجات حرارة أعلى من 40° — يجف سريعاً ويترك خطوط.'},
          {icon:'💡',title:'حساب الكمية بدقة',body:'دائماً أضف 10-15% هدر على الكمية المحسوبة للحوائط، الزوايا، والصب الزائد. الأسطح الخشنة (كونكريت مكشوف، طابوق) تستهلك دهاناً أكثر بـ20-30% من الأسطح الملساء.'},
        ]}/></div>}

      {tab==='whitewash'&&<div style={css.card}><div style={css.cardHd}>🤍 البياض (جير)</div>
        <div style={{background:'rgba(232,160,32,.07)',borderRadius:10,padding:12,marginBottom:14,border:'1px solid rgba(232,160,32,.2)'}}>
          <div style={{fontSize:12,fontWeight:700,color:'var(--acl)',marginBottom:10}}>📌 اختر نوع البياض</div>
          <div style={g2}>
            {[['interior','🏠 بياض داخلي'],['exterior','🌧️ بياض خارجي']].map(([v,l])=>(
              <button key={v} style={{...css.btn(res.whitewash?.wtype===v?'acc':'ghost'),padding:'10px 8px',fontSize:12,width:'100%'}} onClick={()=>{const s=document.getElementById('ww_type');if(s)s.value=v;setRes(p=>({...p,whitewash:{...p.whitewash,wtype:v}}));}}>{l}</button>
            ))}
          </div>
          <select id="ww_type" defaultValue="interior" style={{display:'none'}}><option value="interior">داخلي</option><option value="exterior">خارجي</option></select>
        </div>
        <div style={{padding:'10px 12px',background:'rgba(255,255,255,.04)',borderRadius:8,marginBottom:14,fontSize:12,color:'var(--tm)',lineHeight:1.8}}>
          📌 <strong style={{color:'var(--acl)'}}>البياض الداخلي:</strong> جير أبيض مذاب بالماء — 2كغ/م²/طبقة<br/>
          📌 <strong style={{color:'var(--acl)'}}>البياض الخارجي:</strong> جير + ملصق (PVA) لمقاومة الطقس
        </div>
        <div style={g2}>
          <Inp label="المساحة (م²)" id="ww_area" type="number" step="0.01" placeholder="0"/>
          <Sel label="عدد الطبقات" id="ww_coats" opts={[['1','طبقة واحدة'],['2','طبقتين'],['3','3 طبقات']]}/>
        </div>
        <button style={{...css.btn(),marginTop:8}} onClick={calcWhitewash}>احسب ▶</button>
        <ResBox rows={res.whitewash?.rows} trucks={res.whitewash?.trucks} title="بياض" std={std}/>
        <InfoBox items={[
          {icon:'🤍',title:'طريقة تحضير البياض (الجير)',body:'لكل 25كغ جير: أضف 3-4 لتر ماء تدريجياً مع التقليب. انتظر 24 ساعة حتى يهدأ الجير ويبرد. مرر المزيج من شاش لإزالة الكتل. القوام الصحيح: مثل اللبن السائل. بياض كثيف جداً يتشقق — رقيق جداً لا يغطي.'},
          {icon:'🌧️',title:'البياض الخارجي — تقنية الثبات',body:'أضف 200-300مل PVA (غراء بنّاء) لكل دلو جير. PVA يربط الجير بالسطح ويمنعه من الطيران مع المطر والرياح. أضف كذلك ملح الطعام (ملعقة كبيرة/دلو) لزيادة الثبات. الجير الخارجي يدوم 1-2 سنة.'},
          {icon:'💡',title:'مزايا البياض بالجير',body:'رخيص جداً مقارنة بالدهان. مضاد طبيعي للفطريات والبكتيريا. يعكس حرارة الشمس أكثر من الدهان. مناسب للمزارع والمباني الريفية والمخازن. يمكن تطبيقه مباشرة على الطابوق أو الكونكريت بدون بروم.'},
          {icon:'⚠️',title:'عدم ملاءمة البياض',body:'لا يصلح البياض بالجير للغرف ذات الرطوبة العالية — يتلف ويتساقط. للحمامات والمطابخ: استخدم دهان مائي مقاوم للرطوبة أو بلاط. البياض على الحديد يسبب صدأه لاحقاً — لا تضعه على أسطح معدنية.'},
        ]}/></div>}

      {tab==='gypsum'&&<div style={css.card}><div style={css.cardHd}>🏠 الجبس (الجبسة)</div>
        <div style={{background:'rgba(232,160,32,.07)',borderRadius:10,padding:12,marginBottom:14,border:'1px solid rgba(232,160,32,.2)'}}>
          <div style={{fontSize:12,fontWeight:700,color:'var(--acl)',marginBottom:10}}>📌 اختر نوع الجبس</div>
          <div style={g2}>
            {[['interior','🏠 جبس داخلي'],['exterior','🌧️ جبس خارجي (سيمنتي)']].map(([v,l])=>(
              <button key={v} style={{...css.btn(res.gypsum?.gtype===v?'acc':'ghost'),padding:'10px 8px',fontSize:12,width:'100%'}} onClick={()=>{const s=document.getElementById('g_type');if(s)s.value=v;setRes(p=>({...p,gypsum:{...p.gypsum,gtype:v}}));}}>{l}</button>
            ))}
          </div>
          <select id="g_type" defaultValue="interior" style={{display:'none'}}><option value="interior">داخلي</option><option value="exterior">خارجي</option></select>
        </div>
        <div style={g2}>
          <Inp label="المساحة (م²)" id="g_area" type="number" step="0.01" placeholder="0"/>
          <Inp label="السماكة (مم)" id="g_thick" type="number" defaultValue="10" min="5"/>
        </div>
        <button style={{...css.btn(),marginTop:8}} onClick={calcGypsum}>احسب ▶</button>
        <ResBox rows={res.gypsum?.rows} trucks={res.gypsum?.trucks} title="جبس" std={std}/>
        <InfoBox items={[
          {icon:'🏠',title:'الجبس الداخلي — طريقة التطبيق',body:'رطّب السطح جيداً قبل وضع الجبس. اخلط الجبس بالماء: ماء أولاً ثم الجبس (وليس العكس). يبدأ الجبس بالتصلب بعد 15-20 دقيقة — أعد الجزء الذي تستطيع إنهاءه. سوّ السطح بالمسطرين. الجبس الجيد أبيض ناعم بدون كتل.'},
          {icon:'🌧️',title:'الجبس الخارجي (البياض السيمنتي)',body:'الجبس العادي لا يصلح للخارج — يذوب مع المطر. الخارجي يستخدم: ملاط أسمنت + رمل ناعم + مبيّض. نسبة 1:2 (أسمنت:رمل ناعم) مع مبيّض 15% من وزن الأسمنت. يعطي سطحاً أبيض ناعماً ومقاوماً للطقس.'},
          {icon:'💡',title:'تشطيبات ما بعد الجبس',body:'انتظر 7 أيام على الأقل قبل الدهان فوق الجبس. الجبس الرطب لا يقبل الدهان — ينفش ويتقشر. قبل الدهان: ضع طبقة بروم (sealer) لإغلاق مسامات الجبس وتوفير الدهان.'},
          {icon:'⚠️',title:'أخطاء في الجبس تسبب التشقق',body:'جبس سميك جداً (أكثر من 15مم) في طبقة واحدة. جبس على سطح ملوّس أو دهن قديم بدون تنظيف. صب سريع يسخّن الجبس. عدم ري الجبس — الجفاف السريع يشقق السطح. ترك فراغات هوائية خلف الطبقة.'},
        ]}/></div>}

      {tab==='insulation'&&<div style={css.card}><div style={css.cardHd}>🛡️ عزل الأسطح</div>
        <div style={g2}>
          <Inp label="المساحة (م²)" id="in_area" type="number" step="0.01" placeholder="0"/>
          <Sel label="نوع العزل" id="in_type" opts={[['bitumen','بيتومين (شريط)'],['foam','فوم (رش)'],['eps','ستايروبور (ألواح)']]}/>
        </div>
        <button style={{...css.btn(),marginTop:8}} onClick={calcInsulation}>احسب ▶</button>
        <ResBox rows={res.insulation?.rows} trucks={res.insulation?.trucks} title="عزل" std={std}/>
        <InfoBox items={[
          {icon:'🛡️',title:'مقارنة أنواع العزل',body:'بيتومين: الأرخص والأكثر انتشاراً في العراق — مقاوم للماء ممتاز. الفوم المرشوش: عزل حراري وصوتي ممتاز لكن أغلى وصعب الإصلاح. الستايروبور: عزل حراري جيد وسهل التركيب لكن يحتاج حماية من الشمس.'},
          {icon:'🔧',title:'طريقة تركيب البيتومين',body:'نظّف السطح وجففه تماماً. طبّق طبقة أسفلت سائل (رواية) أولاً وانتظر جفافها. سخّن شريط البيتومين بمشعل ولصقه مع التداخل 10سم بين الأشرطة. الزوايا والحافات تحتاج قطعة إضافية (رقعة). فحص المائية: صب ماء وانتظر 24 ساعة.'},
          {icon:'⚠️',title:'أخطاء عزل الأسطح',body:'ترك فجوات في مناطق الأنابيب والحمامات. عدم رفع العزل على الجدار (يجب رفعه 15-20سم). تغطية العزل بدون طبقة حماية (حصمة أو بلاط) — الشمس تتلف البيتومين خلال 2-3 سنوات. تحميل السطح قبل جفاف العزل.'},
          {icon:'💡',title:'العزل الحراري — ضرورة لا رفاهية',body:'في بغداد يصل الصيف 50°+ — السطح غير المعزول يحوّل السقف لموقد. العزل الحراري بالستايروبور أو الفوم يقلل فاتورة التبريد بـ30-40%. يسترد تكلفته خلال 3-5 سنوات من توفير الكهرباء. هذا استثمار وليس ترف.'},
        ]}/></div>}
    </PageBanner>
  );
}

/* ══ ADMIN PANEL ══════════════════════════════ */
function AdminPanel({users,setUsers,requests,setRequests,toast}){
  const [tab,setTab]=useState('pending');
  const [confirm,setConfirm]=useState(null);
  const pending=users.filter(u=>u.status==='pending');
  const active=users.filter(u=>u.status==='active');
  const others=users.filter(u=>u.status==='rejected'||u.status==='kicked');
  const pendingReqs=requests.filter(r=>r.status==='pending');

  async function updateUser(id,status){
    const updated=users.map(u=>u.id===id?{...u,status}:u);
    setUsers(updated); await stg('hd-users',updated,true);
    toast({active:'✅ تم قبول العضو',rejected:'❌ تم رفض العضو',kicked:'🚫 تم طرد العضو'}[status]||'تم');
  }
  async function resolveReq(id,status){
    const updated=requests.map(r=>r.id===id?{...r,status,resolvedAt:new Date().toLocaleString('ar-IQ')}:r);
    setRequests(updated); await stg('hd-requests',updated,true);
    toast(status==='approved'?'✅ تم قبول الطلب':'❌ تم رفض الطلب');
  }

  const MemberCard=({u})=>(
    <div style={{background:'var(--card2)',border:'1px solid var(--bd)',borderRadius:10,padding:16,marginBottom:10,display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:10}}>
      <div>
        <div style={{fontWeight:700,fontSize:14,color:'var(--tx)'}}>{u.name}</div>
        <div style={{fontSize:12,color:'var(--tm)',marginTop:3}}>📧 {u.email}</div>
        <div style={{fontSize:11,color:'var(--tm)',marginTop:2}}>📅 {u.joinDate}</div>
      </div>
      <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
        <Badge status={u.status}/>
        {u.status==='pending'&&<>
          <button style={{...css.btn('ok'),padding:'6px 14px',fontSize:12}} onClick={()=>updateUser(u.id,'active')}>✅ قبول</button>
          <button style={{...css.btn('err'),padding:'6px 14px',fontSize:12}} onClick={()=>setConfirm({icon:'❌',title:'رفض العضو',msg:`تريد ترفض "${u.name}"؟`,onOk:()=>{updateUser(u.id,'rejected');setConfirm(null);}})}>رفض</button>
        </>}
        {u.status==='active'&&<button style={{...css.btn('err'),padding:'6px 14px',fontSize:12}} onClick={()=>setConfirm({icon:'🚫',title:'طرد العضو',msg:`تريد تطرد "${u.name}"؟`,onOk:()=>{updateUser(u.id,'kicked');setConfirm(null);}})}>🚫 طرد</button>}
        {(u.status==='kicked'||u.status==='rejected')&&<button style={{...css.btn('ok'),padding:'6px 14px',fontSize:12}} onClick={()=>updateUser(u.id,'active')}>↩️ إعادة قبول</button>}
      </div>
    </div>
  );

  return <div>
    {confirm&&<Confirm {...confirm} onCancel={()=>setConfirm(null)}/>}
    <h2 style={{fontSize:22,fontWeight:900,marginBottom:20,display:'flex',alignItems:'center',gap:10,color:'var(--tx)'}}>🛡️ لوحة الإدارة</h2>
    <Tabs items={[['pending','طلبات الانضمام',pending.length],['active','الأعضاء النشطين',0],['memberReqs','طلبات الأعضاء',pendingReqs.length],['others','المرفوضين/المطرودين',0]]} active={tab} set={setTab}/>
    {tab==='pending'&&<div>{pending.length===0?<div style={{...css.card,textAlign:'center',color:'var(--tm)',padding:40}}>🎉 ما كو طلبات جديدة</div>:pending.map(u=><MemberCard key={u.id} u={u}/>)}</div>}
    {tab==='active'&&<div>
      <div style={{...css.card,marginBottom:12,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <span style={{color:'var(--tm)',fontSize:13}}>👥 مجموع الأعضاء النشطين</span>
        <span style={{fontSize:20,fontWeight:900,color:'var(--acc)'}}>{active.length}</span>
      </div>
      {active.length===0?<div style={{...css.card,textAlign:'center',color:'var(--tm)',padding:40}}>ما كو أعضاء نشطين</div>:active.map(u=><MemberCard key={u.id} u={u}/>)}
    </div>}
    {tab==='memberReqs'&&<div>
      {requests.length===0?<div style={{...css.card,textAlign:'center',color:'var(--tm)',padding:40}}>ما كو طلبات</div>
      :requests.sort((a,b)=>b.id-a.id).map(req=>(
        <div key={req.id} style={{background:'var(--card2)',border:`1px solid ${req.status==='pending'?'var(--bd2)':req.status==='approved'?'rgba(29,184,122,.4)':'rgba(224,62,62,.4)'}`,borderRadius:10,padding:16,marginBottom:10}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:10}}>
            <div style={{flex:1}}>
              <div style={{fontWeight:700,fontSize:14,color:'var(--tx)'}}>👤 {req.memberName}</div>
              <div style={{fontSize:13,color:'var(--acc)',marginTop:4,fontWeight:600}}>📋 {req.subject}</div>
              <div style={{fontSize:13,color:'var(--tx)',marginTop:8,background:'rgba(0,0,0,.3)',padding:'10px 14px',borderRadius:8,lineHeight:1.7}}>{req.message}</div>
              <div style={{fontSize:11,color:'var(--tm)',marginTop:6}}>📅 {req.date}</div>
              {req.resolvedAt&&<div style={{fontSize:11,color:'var(--ok)',marginTop:2}}>✔️ راجعها المدير: {req.resolvedAt}</div>}
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:6,minWidth:110,alignItems:'flex-end'}}>
              <Badge status={req.status==='pending'?'pending':req.status==='approved'?'active':'rejected'}/>
              {req.status==='pending'&&<>
                <button style={{...css.btn('ok'),padding:'6px 14px',fontSize:12,width:'100%'}} onClick={()=>resolveReq(req.id,'approved')}>✅ قبول</button>
                <button style={{...css.btn('err'),padding:'6px 14px',fontSize:12,width:'100%'}} onClick={()=>resolveReq(req.id,'rejected')}>❌ رفض</button>
              </>}
            </div>
          </div>
        </div>
      ))}
    </div>}
    {tab==='others'&&<div>{others.length===0?<div style={{...css.card,textAlign:'center',color:'var(--tm)',padding:40}}>ما كو مرفوضين أو مطرودين</div>:others.map(u=><MemberCard key={u.id} u={u}/>)}</div>}
  </div>;
}

/* ══ MEMBER REQUEST ═══════════════════════════ */
function MemberRequestPage({user,requests,setRequests,toast}){
  const [subj,setSubj]=useState('');
  const [msg,setMsg]=useState('');
  const myReqs=requests.filter(r=>r.memberId===user.id).sort((a,b)=>b.id-a.id);
  async function send(){
    if(!subj.trim()||!msg.trim()){toast('⚠️ اكمل جميع الحقول');return;}
    const req={id:Date.now(),memberId:user.id,memberName:user.name,subject:subj.trim(),message:msg.trim(),date:new Date().toLocaleString('ar-IQ'),status:'pending'};
    const updated=[req,...requests];
    setRequests(updated); await stg('hd-requests',updated,true);
    setSubj('');setMsg('');toast('✅ انبعث طلبك للمدير');
  }
  return <div>
    <h2 style={{fontSize:22,fontWeight:900,marginBottom:20,display:'flex',alignItems:'center',gap:10,color:'var(--tx)'}}>📩 تواصل مع المدير</h2>
    <div style={css.card}>
      <div style={css.cardHd}>📝 ابعث طلب جديد</div>
      <FG label="موضوع الطلب" mb={12}><input style={css.inp} value={subj} onChange={e=>setSubj(e.target.value)} placeholder="اكتب موضوع طلبك..."/></FG>
      <FG label="تفاصيل الطلب" mb={16}><textarea style={{...css.inp,minHeight:110,resize:'vertical'}} value={msg} onChange={e=>setMsg(e.target.value)} placeholder="اكتب تفاصيل طلبك هنا..."/></FG>
      <button style={{...css.btn('acc')}} onClick={send}>📤 ابعث الطلب</button>
    </div>
    {myReqs.length>0&&<div style={css.card}>
      <div style={css.cardHd}>📋 طلباتي السابقة</div>
      {myReqs.map(r=>(
        <div key={r.id} style={{background:'var(--card2)',border:'1px solid var(--bd)',borderRadius:8,padding:14,marginBottom:10}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
            <span style={{fontWeight:700,fontSize:13,color:'var(--tx)'}}>{r.subject}</span>
            <Badge status={r.status==='pending'?'pending':r.status==='approved'?'active':'rejected'}/>
          </div>
          <div style={{fontSize:12,color:'var(--tm)'}}>{r.message.substring(0,100)}{r.message.length>100?'...':''}</div>
          <div style={{fontSize:11,color:'var(--tm)',marginTop:6}}>📅 {r.date}</div>
          {r.resolvedAt&&<div style={{fontSize:11,color:'var(--ok)',marginTop:2}}>✔️ راجعها المدير: {r.resolvedAt}</div>}
        </div>
      ))}
    </div>}
  </div>;
}

/* ══ DASHBOARD ════════════════════════════════ */
function Dashboard({history,users,goTo,isAdmin}){
  const recent=[...history].reverse().slice(0,5);
  const stats=[
    {icon:'📁',v:history.length,l:'مجموع الحسابات'},
    {icon:'🧱',v:history.filter(h=>h.type.startsWith('concrete')).length,l:'الكونكريت'},
    {icon:'⚙️',v:history.filter(h=>h.type.startsWith('rebar')).length,l:'الحديد'},
    {icon:'👥',v:users.filter(u=>u.status==='active').length,l:'الأعضاء النشطين'},
  ];

  return <div>
    {/* Hero Banner */}
    <div style={{width:'100%',minHeight:220,borderRadius:20,overflow:'hidden',position:'relative',marginBottom:24,border:'1px solid var(--bd)'}}>
      <img src={IMGS.hero} alt="منصة Eng. Haidar" style={{width:'100%',height:'100%',objectFit:'cover',position:'absolute',inset:0,opacity:.5}}/>
      <div style={{position:'absolute',inset:0,background:'linear-gradient(135deg,rgba(8,14,26,.97) 40%,rgba(8,14,26,.6))'}}/>
      <div style={{position:'relative',padding:'30px 28px',display:'flex',alignItems:'center',gap:20,minHeight:220}}>
        <div style={{width:70,height:70,background:'linear-gradient(135deg,var(--acc),var(--acl))',borderRadius:20,display:'flex',alignItems:'center',justifyContent:'center',fontSize:36,flexShrink:0,boxShadow:'0 0 40px rgba(232,160,32,.5)'}}>🏗️</div>
        <div>
          <div style={{fontSize:11,color:'rgba(232,160,32,.7)',fontWeight:700,marginBottom:4,letterSpacing:1}}>✦ إدارة Eng. Haidar ✦</div>
          <h1 style={{fontSize:28,fontWeight:900,color:'var(--acl)',margin:0,lineHeight:1.2,textShadow:'0 2px 20px rgba(232,160,32,.4)'}}>حساب الكميات الإنشائية</h1>
          <p style={{fontSize:14,color:'rgba(226,234,246,.65)',marginTop:8,lineHeight:1.6,maxWidth:420}}>نظام متكامل للكميات الإنشائية — كونكريت، حديد، طابوق، لوك، إنهائات وأكثر</p>
          <div style={{marginTop:12,display:'flex',gap:8,flexWrap:'wrap'}}>
            {['🧱 كونكريت','⚙️ حديد','⛏️ حفريات','🧱 طابوق','✨ إنهائات','🪟 سيراميك'].map((f,i)=>(
              <span key={i} style={{background:'rgba(232,160,32,.12)',border:'1px solid rgba(232,160,32,.25)',borderRadius:20,padding:'4px 12px',fontSize:11,color:'var(--acl)',fontWeight:600}}>{f}</span>
            ))}
          </div>
        </div>
      </div>
    </div>

    {/* Stats */}
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:14,marginBottom:20}}>
      {stats.map((s,i)=>(
        <div key={i} style={{background:'var(--card)',border:'1px solid var(--bd)',borderRadius:'var(--r)',padding:20,position:'relative',overflow:'hidden'}}>
          <div style={{position:'absolute',top:0,right:0,width:3,height:'100%',background:'var(--acc)'}}/>
          <div style={{fontSize:26,marginBottom:6}}>{s.icon}</div>
          <div style={{fontSize:24,fontWeight:900,color:'var(--acc)'}}>{s.v}</div>
          <div style={{fontSize:11,color:'var(--tm)',marginTop:3}}>{s.l}</div>
        </div>
      ))}
    </div>

    {/* Quick access with images */}
    <div style={css.card}>
      <div style={css.cardHd}>⚡ وصول سريع</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12}}>
        {[
          ['concrete','🧱','الكونكريت',IMGS.concrete],
          ['excavation','⛏️','الحفريات',IMGS.excavation],
          ['brickwork','🧱','الطابوق واللوك',IMGS.brickwork],
          ['rebar','⚙️','الحديد',IMGS.rebar],
          ['plastering','🪣','اللياسة',IMGS.plastering],
          ['formwork','🪵','الشدات',IMGS.formwork],
          ['finishes','✨','السيراميك والإنهائات',IMGS.finishes],
        ].map(([p,icon,label,img])=>(
          <button key={p} onClick={()=>goTo(p)} style={{background:'var(--card2)',border:'1px solid var(--bd)',borderRadius:10,overflow:'hidden',cursor:'pointer',padding:0,textAlign:'right',transition:'all .18s',display:'flex',flexDirection:'column'}}>
            <div style={{width:'100%',height:80,overflow:'hidden',position:'relative'}}>
              <img src={img} alt={label} style={{width:'100%',height:'100%',objectFit:'cover',opacity:.6,transition:'opacity .2s'}}/>
              <div style={{position:'absolute',inset:0,background:'linear-gradient(to top,rgba(8,14,26,.8),transparent)'}}/>
            </div>
            <div style={{padding:'10px 12px',display:'flex',alignItems:'center',gap:6}}>
              <span style={{fontSize:18}}>{icon}</span>
              <span style={{fontSize:12,fontWeight:700,color:'var(--tx)',fontFamily:"'Cairo',sans-serif"}}>{label}</span>
            </div>
          </button>
        ))}
      </div>
    </div>

    {recent.length>0&&<div style={css.card}>
      <div style={css.cardHd}>🕒 آخر الحسابات</div>
      {recent.map(h=>(
        <div key={h.id} style={{background:'var(--card2)',border:'1px solid var(--bd)',borderRadius:8,padding:12,marginBottom:8,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div>
            <div style={{fontSize:13,fontWeight:700,color:'var(--tx)'}}>{h.title}</div>
            <div style={{fontSize:11,color:'var(--tm)',marginTop:3}}>📅 {h.date} · 🔖 {h.type}</div>
          </div>
        </div>
      ))}
    </div>}
  </div>;
}

/* ══════════════════════════════════════════════
   مكوّن اختيار المواصفة (عراقية / ASTM / BS)
══════════════════════════════════════════════ */
const STD_DATA = {
  IQ: {
    label:'🇮🇶 عراقية',short:'IQ',
    concrete:{mix:'1:2:4',minStrength:20,cover:{slab:25,beam:35,col:35,found:50},curing:7},
    rebar:{minDia:6,maxSpacing:250,lapFactor:40},
    brick:{minCompressive:10,mortarRatio:'1:3'},
    notes:'المواصفة القياسية العراقية IQS',
  },
  ASTM: {
    label:'🇺🇸 ASTM',short:'ASTM',
    concrete:{mix:'ACI 318',minStrength:21,cover:{slab:19,beam:38,col:38,found:76},curing:7},
    rebar:{minDia:6,maxSpacing:450,lapFactor:40},
    brick:{minCompressive:17,mortarRatio:'Type S'},
    notes:'American Society for Testing and Materials',
  },
  BS: {
    label:'🇬🇧 BS/Euro',short:'BS',
    concrete:{mix:'C20/25',minStrength:25,cover:{slab:25,beam:35,col:35,found:50},curing:7},
    rebar:{minDia:8,maxSpacing:300,lapFactor:38},
    brick:{minCompressive:15,mortarRatio:'1:3:12'},
    notes:'British Standard / Eurocode',
  },
};

function StandardsBadge({std,setStd}){
  const [open,setOpen]=useState(false);
  const cur=STD_DATA[std];
  return(
    <div style={{position:'relative',display:'inline-block'}}>
      <button onClick={()=>setOpen(p=>!p)} style={{display:'flex',alignItems:'center',gap:6,padding:'6px 12px',background:'rgba(232,160,32,.12)',border:'1px solid rgba(232,160,32,.3)',borderRadius:20,cursor:'pointer',fontFamily:"'Cairo',sans-serif"}}>
        <span style={{fontSize:12,fontWeight:700,color:'var(--acl)'}}>{cur.label}</span>
        <span style={{fontSize:10,color:'var(--tm)'}}>{cur.notes}</span>
        <span style={{fontSize:12,color:'var(--acc)'}}>▼</span>
      </button>
      {open&&(
        <div style={{position:'absolute',top:'calc(100% + 6px)',right:0,background:'var(--card)',border:'1px solid var(--bd)',borderRadius:12,padding:8,zIndex:500,minWidth:200,boxShadow:'0 12px 40px rgba(0,0,0,.5)'}}>
          {Object.entries(STD_DATA).map(([k,v])=>(
            <button key={k} onClick={()=>{setStd(k);setOpen(false);}} style={{width:'100%',padding:'9px 14px',border:'none',borderRadius:8,cursor:'pointer',fontFamily:"'Cairo',sans-serif",background:std===k?'rgba(232,160,32,.15)':'transparent',color:std===k?'var(--acl)':'var(--tx)',fontSize:12,fontWeight:std===k?700:400,textAlign:'right',display:'flex',alignItems:'center',gap:8,marginBottom:2}}>
              <span style={{fontSize:16}}>{v.label.split(' ')[0]}</span>
              <div style={{flex:1}}>
                <div style={{fontWeight:700}}>{v.label}</div>
                <div style={{fontSize:10,color:'var(--tm)'}}>{v.notes}</div>
              </div>
              {std===k&&<span style={{color:'var(--ok)'}}>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══ تصدير Excel / BOQ ═══════════════════════ */
function exportToExcel(title, items, std){
  // نبني ملف CSV محسّن يُفتح كـ Excel
  const stdLabel = STD_DATA[std]?.label || std;
  const now = new Date().toLocaleDateString('ar-IQ');
  const rows = [
    ['\uFEFF' + 'منصة حساب الكميات الإنشائية | Eng. Haidar'],
    ['العنوان:', title],
    ['المواصفة:', stdLabel],
    ['التاريخ:', now],
    [''],
    ['#', 'البند', 'الكمية', 'الوحدة'],
    ...items.map((r,i)=>[i+1, r.l, r.v, r.u||'']),
    [''],
    ['ملاحظة:', `تم الإنشاء بواسطة منصة حساب الكميات الإنشائية - Eng. Haidar (${stdLabel})`],
  ];
  const csv = rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\r\n');
  const blob = new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href=url; a.download=`BOQ_${title.replace(/\s+/g,'_')}.csv`;
  document.body.appendChild(a); a.click();
  setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
}

function ExcelBtn({rows,title,std}){
  if(!rows?.length) return null;
  return(
    <button style={{...css.btn('ok'),marginTop:10,width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:8,padding:'11px 16px'}}
      onClick={()=>exportToExcel(title,rows,std)}>
      <span style={{fontSize:18}}>📊</span>
      <span>تصدير BOQ إلى Excel</span>
    </button>
  );
}

/* ══ صفحة قراءة المخططات بالذكاء الاصطناعي ═══ */
function AIBOQPage({onSave,toast,std}){
  const [img,setImg]=useState(null);
  const [imgB64,setImgB64]=useState(null);
  const [imgMime,setImgMime]=useState('image/jpeg');
  const [prompt,setPrompt]=useState('');
  const [loading,setLoading]=useState(false);
  const [result,setResult]=useState(null);
  const [mode,setMode]=useState('drawing');
  const [dragging,setDragging]=useState(false);
  const stdInfo=STD_DATA[std];

  function processFile(f){
    if(!f) return;
    if(!f.type.startsWith('image/')){toast('⚠️ ارفع صورة فقط (PNG, JPG, WEBP)');return;}
    if(f.size>10*1024*1024){toast('⚠️ حجم الصورة كبير جداً — يجب أن تكون أقل من 10MB');return;}
    const mime=f.type||'image/jpeg';
    setImgMime(mime);
    const url=URL.createObjectURL(f);
    setImg(url);
    const reader=new FileReader();
    reader.onload=ev=>{
      const b64=ev.target.result.split(',')[1];
      setImgB64(b64);
    };
    reader.onerror=()=>toast('❌ فشل قراءة الملف');
    reader.readAsDataURL(f);
  }

  function onFileInput(e){ processFile(e.target.files?.[0]); }

  function onDrop(e){
    e.preventDefault(); setDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  }

  async function analyze(){
    if(mode==='drawing'&&!imgB64){toast('⚠️ ارفع صورة المخطط أولاً');return;}
    if(mode==='description'&&!prompt.trim()){toast('⚠️ اكتب وصف المشروع');return;}
    setLoading(true);setResult(null);
    try{
      const sysPrompt=`أنت مهندس كميات خبير متخصص في المواصفة ${stdInfo.label} (${stdInfo.notes}).
مهمتك: تحليل مخططات/أوصاف البناء واستخراج جدول الكميات (BOQ) الإنشائية.
أجب دائماً بـ JSON فقط بهذا الشكل بدون أي نص خارج الـ JSON:
{
  "project": "اسم/وصف المشروع",
  "standard": "${std}",
  "items": [
    {"id":"1","desc":"وصف البند","unit":"م³","qty": 0,"notes":"ملاحظة"}
  ],
  "summary": "ملخص قصير",
  "warnings": ["تحذير1"]
}
البنود يجب أن تشمل: الحفريات، الكونكريت (بأنواعه)، الحديد، الطابوق/اللوك، اللياسة، الإنهائات.
استخدم وحدات ${std==='IQ'?'عراقية (م، م²، م³، كغ، طن، كيس)':std==='ASTM'?'أمريكية (m, m², m³, kg, ton)':'متري (m, m², m³, kg, T)'}.`;

      const userContent = mode==='drawing'
        ? [{type:'image',source:{type:'base64',media_type:imgMime,data:imgB64}},{type:'text',text:`حلل هذا المخطط واستخرج كميات BOQ كاملة حسب ${stdInfo.label}. ${prompt?'ملاحظة إضافية: '+prompt:''}`}]
        : [{type:'text',text:`استخرج كميات BOQ لهذا المشروع حسب ${stdInfo.label}:\n${prompt}`}];

      const resp=await fetch('https://api.anthropic.com/v1/messages',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          model:'claude-sonnet-4-20250514',
          max_tokens:2000,
          system:sysPrompt,
          messages:[{role:'user',content:userContent}]
        })
      });
      const data=await resp.json();
      if(data.error){toast('❌ '+data.error.message);setLoading(false);return;}
      const text=data.content?.map(b=>b.text||'').join('').trim();
      const clean=text.replace(/```json|```/g,'').trim();
      const parsed=JSON.parse(clean);
      setResult(parsed);
      if(parsed.items?.length){
        const rows=parsed.items.map(it=>({l:it.desc,v:it.qty,u:it.unit}));
        onSave(`BOQ: ${parsed.project}`,'ai-boq',rows);
        toast('✅ تم استخراج '+parsed.items.length+' بند بنجاح');
      }
    }catch(e){
      toast('❌ خطأ في التحليل — حاول مرة أخرى');
      console.error(e);
    }
    setLoading(false);
  }

  return(
    <div>
      {/* Hero */}
      <div style={{width:'100%',minHeight:130,borderRadius:16,overflow:'hidden',position:'relative',border:'1px solid var(--bd)',background:'var(--card2)',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:16}}>
        {img
          ?<img src={img} alt="مخطط" style={{width:'100%',maxHeight:180,objectFit:'contain'}}/>
          :<div style={{textAlign:'center',padding:20,color:'var(--tm)'}}>
            <div style={{fontSize:44,marginBottom:6}}>🤖</div>
            <div style={{fontSize:15,fontWeight:700,color:'var(--acl)'}}>قراءة المخططات بالذكاء الاصطناعي</div>
            <div style={{fontSize:11,marginTop:3}}>استخرج BOQ كامل من صور المخططات الهندسية</div>
          </div>}
        <div style={{position:'absolute',bottom:0,right:0,left:0,background:'linear-gradient(to top,rgba(8,14,26,.9),transparent)',padding:'10px 14px'}}>
          <div style={{fontSize:10,color:'var(--acl)',fontWeight:700}}>🤖 AI | BOQ | حساب الكميات الإنشائية | Eng. Haidar — {stdInfo.label}</div>
        </div>
      </div>

      <div style={css.card}>
        <div style={css.cardHd}>🤖 استخراج BOQ بالذكاء الاصطناعي</div>

        {/* Mode tabs */}
        <div style={{display:'flex',gap:4,marginBottom:16,background:'var(--sb)',borderRadius:10,padding:4}}>
          {[['drawing','🗺️ رفع مخطط'],['description','📝 وصف المشروع']].map(([k,l])=>(
            <button key={k} onClick={()=>{setMode(k);setImg(null);setImgB64(null);setResult(null);}}
              style={{flex:1,padding:'8px',borderRadius:7,border:'none',cursor:'pointer',fontSize:12,fontWeight:700,fontFamily:"'Cairo',sans-serif",background:mode===k?'var(--card2)':'transparent',color:mode===k?'var(--acc)':'var(--tm)',transition:'all .15s'}}>{l}</button>
          ))}
        </div>

        {/* ── منطقة رفع الملف ── */}
        {mode==='drawing'&&(
          <div style={{marginBottom:14}}>
            {/* Drag & drop zone */}
            <div
              onDragOver={e=>{e.preventDefault();setDragging(true);}}
              onDragLeave={()=>setDragging(false)}
              onDrop={onDrop}
              style={{
                background:dragging?'rgba(232,160,32,.15)':'rgba(232,160,32,.05)',
                border:`2px dashed ${dragging?'var(--acl)':'rgba(232,160,32,.35)'}`,
                borderRadius:14,padding:24,textAlign:'center',
                transition:'all .2s',marginBottom:10,
              }}>
              {img
                ?<div>
                  <div style={{fontSize:13,color:'var(--ok)',fontWeight:700,marginBottom:6}}>✅ تم رفع الصورة بنجاح</div>
                  <img src={img} alt="preview" style={{maxHeight:100,maxWidth:'100%',borderRadius:8,objectFit:'contain',marginBottom:8}}/>
                  <div style={{fontSize:11,color:'var(--tm)'}}>اسحب صورة جديدة أو اضغط الزر أدناه لتغييرها</div>
                </div>
                :<div>
                  <div style={{fontSize:36,marginBottom:8}}>📐</div>
                  <div style={{fontSize:13,fontWeight:700,color:'var(--acl)',marginBottom:4}}>اسحب صورة المخطط وأفلتها هنا</div>
                  <div style={{fontSize:11,color:'var(--tm)',marginBottom:12}}>PNG • JPG • WEBP • BMP — حتى 10MB</div>
                </div>}
            </div>

            {/* ✅ label trick — always works in iframes */}
            <label style={{
              display:'flex',alignItems:'center',justifyContent:'center',gap:8,
              padding:'11px 20px',background:'rgba(232,160,32,.12)',
              border:'1px solid rgba(232,160,32,.4)',borderRadius:10,
              cursor:'pointer',fontFamily:"'Cairo',sans-serif",
              fontSize:13,fontWeight:700,color:'var(--acl)',
              transition:'all .18s',
            }}>
              <span style={{fontSize:18}}>📁</span>
              {img ? 'تغيير الصورة' : 'اختر صورة من جهازك'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/bmp"
                style={{
                  position:'absolute',
                  width:1,height:1,
                  opacity:0,overflow:'hidden',
                  clip:'rect(0,0,0,0)',
                  whiteSpace:'nowrap',
                }}
                onChange={onFileInput}
              />
            </label>

            {imgB64&&(
              <div style={{marginTop:8,padding:'6px 12px',background:'rgba(29,184,122,.1)',border:'1px solid rgba(29,184,122,.3)',borderRadius:8,fontSize:11,color:'var(--ok)',fontWeight:600}}>
                ✅ الصورة جاهزة للتحليل — الحجم: {Math.round(imgB64.length*0.75/1024)}KB
              </div>
            )}
          </div>
        )}

        {/* Notes / description */}
        <div style={{marginBottom:14}}>
          <label style={css.lbl}>{mode==='drawing'?'ملاحظات للذكاء الاصطناعي (اختياري)':'وصف المشروع بالتفصيل *'}</label>
          <textarea value={prompt} onChange={e=>setPrompt(e.target.value)}
            style={{...css.inp,minHeight:90,resize:'vertical'}}
            placeholder={mode==='drawing'
              ?'مثال: مبنى سكني طابقين 200م²، استخرج كميات الكونكريت والحديد والطابوق...'
              :'مثال: فيلا سكنية طابقين، أرضية 15×12م، ارتفاع كل طابق 3م، جدران خارجية طابوق 20سم، سقف 20سم...'
            }/>
        </div>

        {/* Standard info */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14,padding:'10px 14px',background:'rgba(29,184,122,.07)',border:'1px solid rgba(29,184,122,.2)',borderRadius:10}}>
          <div>
            <div style={{fontSize:12,fontWeight:700,color:'var(--ok)'}}>🔧 المواصفة المستخدمة في التحليل</div>
            <div style={{fontSize:11,color:'var(--tm)',marginTop:2}}>{stdInfo.label} — {stdInfo.notes}</div>
          </div>
          <span style={{fontSize:24}}>{std==='IQ'?'🇮🇶':std==='ASTM'?'🇺🇸':'🇬🇧'}</span>
        </div>

        {/* Analyze button */}
        <button
          style={{...css.btn('acc'),width:'100%',padding:'13px',fontSize:14,display:'flex',alignItems:'center',justifyContent:'center',gap:8,opacity:loading?.7:1}}
          onClick={analyze}
          disabled={loading}>
          {loading
            ?<><span style={{animation:'spin 1s linear infinite',display:'inline-block'}}>⚙️</span> جاري التحليل...</>
            :<><span>🤖</span> استخرج BOQ الآن</>}
        </button>
      </div>

      {/* Results */}
      {result&&(
        <div style={css.card}>
          <div style={css.cardHd}>
            <span>📋 نتائج BOQ</span>
            <span style={{marginRight:'auto',fontSize:11,color:'var(--ok)',fontWeight:600}}>✅ {result.items?.length} بند</span>
          </div>

          {result.project&&(
            <div style={{background:'rgba(232,160,32,.08)',borderRadius:10,padding:12,marginBottom:14}}>
              <div style={{fontSize:13,fontWeight:700,color:'var(--acl)',marginBottom:4}}>🏗️ {result.project}</div>
              <div style={{fontSize:11,color:'var(--tm)'}}>{result.summary}</div>
            </div>
          )}

          {result.warnings?.length>0&&(
            <div style={{background:'rgba(224,62,62,.08)',border:'1px solid rgba(224,62,62,.2)',borderRadius:10,padding:12,marginBottom:14}}>
              <div style={{fontSize:11,fontWeight:700,color:'var(--err)',marginBottom:6}}>⚠️ تحذيرات</div>
              {result.warnings.map((w,i)=><div key={i} style={{fontSize:11,color:'var(--tm)',marginBottom:3}}>• {w}</div>)}
            </div>
          )}

          <div style={{background:'linear-gradient(135deg,var(--card2),var(--sb))',border:'1px solid var(--acc)',borderRadius:12,overflow:'hidden',overflowX:'auto'}}>
            <div style={{display:'grid',gridTemplateColumns:'3fr 1fr 1fr 2fr',background:'rgba(232,160,32,.15)',padding:'8px 14px',gap:8,minWidth:380}}>
              {['البند','الكمية','الوحدة','ملاحظة'].map((h,i)=>(
                <div key={i} style={{fontSize:11,fontWeight:700,color:'var(--acl)'}}>{h}</div>
              ))}
            </div>
            {result.items?.map((item,i)=>(
              <div key={i} style={{display:'grid',gridTemplateColumns:'3fr 1fr 1fr 2fr',padding:'9px 14px',gap:8,borderTop:'1px solid rgba(232,160,32,.1)',background:i%2===0?'transparent':'rgba(255,255,255,.02)',minWidth:380}}>
                <div style={{fontSize:12,color:'var(--tx)',fontWeight:600}}>{item.id}. {item.desc}</div>
                <div style={{fontSize:13,fontWeight:700,color:'var(--acc)'}}>{item.qty}</div>
                <div style={{fontSize:11,color:'var(--tm)'}}>{item.unit}</div>
                <div style={{fontSize:10,color:'var(--tm)'}}>{item.notes}</div>
              </div>
            ))}
          </div>

          <ExcelBtn rows={result.items?.map(it=>({l:it.desc,v:it.qty,u:it.unit}))} title={result.project||'BOQ'} std={std}/>
        </div>
      )}

      {/* Instructions */}
      <div style={css.card}>
        <div style={css.cardHd}>💡 تعليمات الاستخدام</div>
        <div style={{display:'grid',gap:10}}>
          {[
            {icon:'📁',t:'رفع صورة المخطط',b:'اضغط "اختر صورة من جهازك" أو اسحب الصورة مباشرة للمنطقة المحددة. مدعوم: PNG، JPG، WEBP، BMP حتى 10MB.'},
            {icon:'📝',t:'وصف المشروع (بديل)',b:'إذا لم يكن لديك مخطط، اختر "وصف المشروع" واكتب تفاصيل البناء: المساحة، الطوابق، نوع الجدران، إلخ.'},
            {icon:'🔧',t:'اختيار المواصفة',b:'اختر المواصفة المطلوبة من أعلى الصفحة (عراقية/ASTM/BS) وسيطبقها الذكاء الاصطناعي في التحليل.'},
            {icon:'📊',t:'تصدير Excel',b:'بعد ظهور النتائج اضغط "تصدير BOQ إلى Excel" لتحميل الجدول كملف CSV يفتح في Excel أو Google Sheets.'},
          ].map((it,i)=>(
            <div key={i} style={{display:'flex',gap:10,padding:'10px 12px',background:'rgba(8,14,26,.5)',borderRadius:8,border:'1px solid var(--bd)'}}>
              <span style={{fontSize:20,flexShrink:0}}>{it.icon}</span>
              <div>
                <div style={{fontSize:12,fontWeight:700,color:'var(--acl)',marginBottom:3}}>{it.t}</div>
                <div style={{fontSize:11,color:'var(--tm)',lineHeight:1.7}}>{it.b}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══ SIDEBAR ══════════════════════════════════ */
function Sidebar({page,setPage,user,onLogout,pendingUsers,pendingReqs,mobileOpen,setMobileOpen}){
  const isAdmin=user?.role==='admin';
  const nav=isAdmin?[
    ['dashboard','🏠','الرئيسية',0],['concrete','🧱','الكونكريت',0],
    ['excavation','⛏️','الحفريات',0],['brickwork','🧱','الطابوق واللوك',0],
    ['rebar','⚙️','الحديد',0],['plastering','🪣','اللياسة',0],
    ['formwork','🪵','الشدات',0],['finishes','✨','الإنهائات',0],
    ['aiboq','🤖','AI قراءة المخططات',0],
    ['admin','🛡️','الإدارة',pendingUsers+pendingReqs],
  ]:[
    ['dashboard','🏠','الرئيسية',0],['concrete','🧱','الكونكريت',0],
    ['excavation','⛏️','الحفريات',0],['brickwork','🧱','الطابوق واللوك',0],
    ['rebar','⚙️','الحديد',0],['plastering','🪣','اللياسة',0],
    ['formwork','🪵','الشدات',0],['finishes','✨','الإنهائات',0],
    ['aiboq','🤖','AI قراءة المخططات',0],
    ['myreqs','📩','تواصل مع المدير',0],
  ];
  const content=(
    <div style={{width:210,background:'var(--sb)',borderLeft:'1px solid var(--bd)',display:'flex',flexDirection:'column',height:'100%'}}>
      <div style={{padding:'18px 16px 14px',borderBottom:'1px solid var(--bd)',textAlign:'center'}}>
        <div style={{width:44,height:44,margin:'0 auto 8px',background:'linear-gradient(135deg,var(--acc),var(--acl))',borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,boxShadow:'0 0 20px rgba(232,160,32,.3)'}}>🏗️</div>
        <div style={{fontSize:13,fontWeight:900,color:'var(--acc)',lineHeight:1.2}}>Eng. Haidar</div>
        <div style={{fontSize:10,color:'var(--tm)',marginTop:2}}>حساب الكميات الإنشائية</div>
        <div style={{fontSize:11,color:'var(--tm)',marginTop:4,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user?.name}</div>
        {isAdmin&&<div style={{marginTop:6,display:'inline-block',background:'rgba(232,160,32,.15)',color:'var(--acc)',padding:'2px 10px',borderRadius:20,fontSize:10,fontWeight:700}}>مدير النظام</div>}
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'6px 0'}}>
        {nav.map(([p,icon,label,badge])=>(
          <button key={p} onClick={()=>{setPage(p);setMobileOpen(false);}} style={{width:'100%',padding:'10px 16px',border:'none',background:page===p?'rgba(232,160,32,.1)':'transparent',borderRight:page===p?'3px solid var(--acc)':'3px solid transparent',color:page===p?'var(--acc)':'var(--tm)',cursor:'pointer',fontSize:12,fontFamily:"'Cairo',sans-serif",fontWeight:page===p?700:400,display:'flex',alignItems:'center',gap:10,transition:'all .15s',position:'relative'}}>
            <span style={{fontSize:15}}>{icon}</span>
            <span style={{flex:1,textAlign:'right'}}>{label}</span>
            {badge>0&&<span style={{background:'var(--err)',color:'white',borderRadius:10,padding:'1px 6px',fontSize:10,fontWeight:900,minWidth:18,textAlign:'center'}}>{badge}</span>}
          </button>
        ))}
      </div>
      <div style={{padding:12,borderTop:'1px solid var(--bd)'}}>
        <button style={{...css.btn('err'),width:'100%',fontSize:12,padding:'9px'}} onClick={onLogout}>🚪 تسجيل خروج</button>
      </div>
    </div>
  );
  return <>
    <div style={{display:'none',position:'sticky',top:0,height:'100vh'}} className="desktop-sidebar">{content}</div>
    {mobileOpen&&<div style={{position:'fixed',inset:0,zIndex:700,display:'flex',direction:'rtl'}} onClick={()=>setMobileOpen(false)}>
      <div onClick={e=>e.stopPropagation()} style={{height:'100%'}}>{content}</div>
      <div style={{flex:1,background:'rgba(0,0,0,.6)'}}/>
    </div>}
    <style>{`.desktop-sidebar{display:block !important} @media(max-width:700px){.desktop-sidebar{display:none !important}}`}</style>
  </>;
}

/* ══ MAIN APP ══════════════════════════════════ */
export default function App(){
  const [user,setUser]=useState(null);
  const [loading,setLoading]=useState(true);
  const [page,setPage]=useState('dashboard');
  const [history,setHistory]=useState([]);
  const [users,setUsers]=useState([]);
  const [requests,setRequests]=useState([]);
  const [toast,setToast]=useState({msg:'',vis:false});
  const [mobileOpen,setMobileOpen]=useState(false);
  const [std,setStd]=useState('IQ'); // IQ / ASTM / BS
  const tmr=useRef(null);

  useEffect(()=>{
    (async()=>{
      const [u,h,r]=await Promise.all([ldg('hd-users',[],true),ldg('hd-history',[]),ldg('hd-requests',[],true)]);
      setUsers(u);setHistory(h);setRequests(r);setLoading(false);
    })();
  },[]);

  useEffect(()=>{
    if(!user) return;
    const iv=setInterval(async()=>{
      const [u,r]=await Promise.all([ldg('hd-users',[],true),ldg('hd-requests',[],true)]);
      setUsers(u);setRequests(r);
    },15000);
    return ()=>clearInterval(iv);
  },[user]);

  function showToast(msg){clearTimeout(tmr.current);setToast({msg,vis:true});tmr.current=setTimeout(()=>setToast(p=>({...p,vis:false})),3000);}
  async function saveCalc(title,type,rows){const e={id:Date.now(),title,type,rows,date:new Date().toLocaleDateString('ar-IQ')};const updated=[...history,e];setHistory(updated);await stg('hd-history',updated);}
  function handleLogout(){setUser(null);setPage('dashboard');}

  const isAdmin=user?.role==='admin';
  const pendingUsers=users.filter(u=>u.status==='pending').length;
  const pendingReqs=requests.filter(r=>r.status==='pending').length;

  if(loading) return(
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--bg)',fontFamily:"'Cairo',sans-serif"}}>
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:40,marginBottom:12,animation:'spin 1s linear infinite'}}>⚙️</div>
        <div style={{color:'var(--acc)',fontWeight:700,fontSize:16}}>منصة Eng. Haidar</div>
        <div style={{color:'var(--tm)',fontSize:12,marginTop:4}}>منصة حساب الكميات الإنشائية | Eng. Haidar</div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if(!user) return <>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');*{box-sizing:border-box;margin:0;padding:0}:root{${V}}`}</style>
    <LoginScreen onLogin={setUser} toast={showToast}/>
    <Toast msg={toast.msg} vis={toast.vis}/>
  </>;

  const pages={
    dashboard:<Dashboard history={history} users={users} goTo={setPage} isAdmin={isAdmin} std={std}/>,
    concrete:<ConcretePage onSave={saveCalc} toast={showToast} std={std}/>,
    excavation:<ExcavationPage onSave={saveCalc} toast={showToast} std={std}/>,
    brickwork:<BrickworkPage onSave={saveCalc} toast={showToast} std={std}/>,
    rebar:<RebarPage onSave={saveCalc} toast={showToast} std={std}/>,
    plastering:<PlasteringPage onSave={saveCalc} toast={showToast} std={std}/>,
    formwork:<FormworkPage onSave={saveCalc} toast={showToast} std={std}/>,
    finishes:<FinishesPage onSave={saveCalc} toast={showToast} std={std}/>,
    aiboq:<AIBOQPage onSave={saveCalc} toast={showToast} std={std}/>,
    admin:isAdmin?<AdminPanel users={users} setUsers={setUsers} requests={requests} setRequests={setRequests} toast={showToast}/>:null,
    myreqs:!isAdmin?<MemberRequestPage user={user} requests={requests} setRequests={setRequests} toast={showToast}/>:null,
  };

  return <>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');*{box-sizing:border-box;margin:0;padding:0}:root{${V}}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:var(--bg)}::-webkit-scrollbar-thumb{background:var(--bd2);border-radius:3px}`}</style>
    <div style={{fontFamily:"'Cairo',sans-serif",direction:'rtl',background:'var(--bg)',color:'var(--tx)',minHeight:'100vh',display:'flex'}}>
      <Sidebar page={page} setPage={setPage} user={user} onLogout={handleLogout} pendingUsers={pendingUsers} pendingReqs={pendingReqs} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}/>
      <div style={{flex:1,display:'flex',flexDirection:'column',minHeight:'100vh',overflow:'hidden'}}>
        <div style={{display:'none',padding:'10px 16px',background:'var(--sb)',borderBottom:'1px solid var(--bd)',alignItems:'center',justifyContent:'space-between'}} className="mobile-bar">
          <button onClick={()=>setMobileOpen(true)} style={{background:'none',border:'none',color:'var(--acc)',fontSize:22,cursor:'pointer'}}>☰</button>
          <span style={{fontWeight:900,color:'var(--acc)',fontSize:12}}>🏗️ حساب الكميات الإنشائية</span>
          <StandardsBadge std={std} setStd={setStd}/>
        </div>
        {/* Desktop topbar */}
        <div style={{padding:'10px 20px',background:'var(--sb)',borderBottom:'1px solid var(--bd)',display:'flex',alignItems:'center',justifyContent:'space-between'}} className="desktop-topbar">
          <div style={{fontSize:12,color:'var(--tm)'}}>مرحباً، <span style={{color:'var(--acl)',fontWeight:700}}>{user.name}</span></div>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <StandardsBadge std={std} setStd={setStd}/>
          </div>
        </div>
        <div style={{flex:1,padding:'24px 20px',overflowY:'auto'}}>{pages[page]||pages['dashboard']}</div>
      </div>
      <Toast msg={toast.msg} vis={toast.vis}/>
    </div>
    <style>{`@media(max-width:700px){.mobile-bar{display:flex !important}.desktop-topbar{display:none !important}}`}</style>
  </>;
}
