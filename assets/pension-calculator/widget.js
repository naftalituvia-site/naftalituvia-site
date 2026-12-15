import { defaults, example, fields, project, validate } from './projection.js';

const coding = (node, text) => { node.textContent = text; };
const money = new Intl.NumberFormat('he-IL',{style:'currency',currency:'ILS',maximumFractionDigits:0});
const num = new Intl.NumberFormat('he-IL',{maximumFractionDigits:2});
const defTitle = 'הקצבה החודשית המשוערת';
const bdi = (value) => { const b=document.createElement('bdi'); b.textContent=value; return b; };
const element = (type, className, children=[]) => { const n=document.createElement(type); if(className)n.className=className; n.append(...children);return n; };
const details = '<details class="pn-details"><summary>הנחות החישוב</summary><p class="pn-hint pn-details-note">ערכי פתיחה להדמיה בלבד: תשואה שנתית ריאלית נטו של <bdi>3.74%</bdi> ומקדם המרה של <bdi>200</bdi>.</p><div class="pn-grid" data-assumptions></div></details>';

export function mountCalculator(host) {
  if(!host || host.dataset.mounted === 'true')return;
  host.dataset.mounted='true';
  host.classList.add('nt-pension');
  host.setAttribute('dir','rtl');
  host.setAttribute('lang','he');
  host.setAttribute('aria-labelledby','nt-pension-title');
  host.innerHTML = `
   <div class="pn-launch">
    <div class="pn-launch-copy"><h2 id="nt-pension-title">מחשבון פנסיה לגיל פרישה</h2><p>בדוק מה יכולה להיות הקצבה החודשית שלך, או כמה צריך לחסוך כדי להגיע ליעד.</p></div>
    <button type="button" class="pn-launch-button" aria-expanded="false" aria-controls="nt-pension-panel"><span>פתח את המחשבון</span><svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none"><path d="m5 8 5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
   </div>
   <div id="nt-pension-panel" hidden>
   <div class="pn-layout">
    <div class="pn-form" role="group" aria-label="נתונים לחישוב">
      <div class="pn-options" role="group" aria-label="מה לחשב">
        <button type="button" data-mode="deposit" aria-pressed="true">קצבה לפי הפקדה</button><button type="button" data-mode="target" aria-pressed="false">הפקדה לפי יעד</button>
      </div>
      <div class="pn-grid pn-core-fields"></div>${details}
      <div class="pn-actions"><button type="button" data-run data-variant="primary">חשב</button><button type="button" data-example data-variant="secondary">טען דוגמה</button><button type="button" data-reset data-variant="ghost">אפס</button></div>
    </div>
    <section class="pn-result" aria-labelledby="pn-result-title">
      <div class="pn-result-top"><svg class="pn-icon" width="23" height="23" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v15h16M7 15l4-4 3 2 6-7m-5 0h5v5"/></svg><span>אומדן · בערכי היום</span></div>
      <h3 id="pn-result-title" tabindex="-1">${defTitle}</h3>
      <div aria-live="polite" aria-atomic="true" class="pn-result-content"></div>
    </section>
   </div>
   <details class="pn-method"><summary>מה החישוב כולל?</summary>
    <p>זהו אומדן עצמאי. הצבירה צומחת לפי התשואה שהוזנה, בהנחה שההפקדה קבועה ומתווספת בסוף כל חודש. הקצבה מחושבת מחלוקת הצבירה במקדם ההמרה. חישוב ההפקדה ליעד מביא בחשבון את החיסכון הקיים ומעוגל כלפי מעלה לשקל.</p>
    <p>המחשבון אינו מחשב מס, קצבת ביטוח לאומי, תקרות הפקדה, זכאות, או כיסוי לנכות ולשאירים. התשואה והמקדם להמחשה בלבד; המקדם בפועל תלוי בנתונים האישיים ובתקנון הקרן.</p>
    <a href="https://www.menoramivt.co.il/article/retirement-qa" target="_blank" rel="noopener noreferrer">איך מחושבת קצבה בקרן פנסיה</a>
   </details>
   <p class="pn-notice">אומדן בלבד, לא תחליף לייעוץ פנסיוני. הנתונים אינם נשמרים או נשלחים על ידי המחשבון.</p>
   <button type="button" class="pn-close-bottom">סגור את המחשבון</button>
   </div>
   <div class="pn-portal-row"><a class="pn-portal" href="https://portal.roeto.co.il/nova/" target="_blank" rel="noopener noreferrer">כניסה ללקוחות קיימים</a></div>`;
  const get = s=>host.querySelector(s);
  const launch=get('.pn-launch-button'), panel=get('#nt-pension-panel');
  function toggle(open, returnFocus=false) {
    panel.hidden=!open;
    launch.setAttribute('aria-expanded', String(open));
    coding(launch.querySelector('span'), open?'סגור את המחשבון':'פתח את המחשבון');
    host.dataset.expanded=String(open);
    if(returnFocus)launch.focus();
  }
  launch.addEventListener('click',()=>toggle(panel.hidden));
  get('.pn-close-bottom').addEventListener('click',()=>toggle(false,true));
  const form=get('.pn-form'), core=get('.pn-core-fields'), options=get('[data-assumptions]'), disclosure=get('.pn-details'), answer=get('.pn-result-content'), title=get('#pn-result-title');
  const inputs={}; let mode='deposit', raw={...defaults}, sample=false, result=null, dirty=false;
  function field(key){
    const spec=fields[key], id=`pn-${key}`;
    const label=element('label','',[spec.label]);label.htmlFor=id;
    const input=element('input',''); Object.assign(input,{id,dir:'ltr',type:'text',inputMode:spec.integer?'numeric':'decimal',maxLength:18,autocomplete:'off',value:raw[key]});
    input.setAttribute('aria-describedby',`${id}-hint`);input.setAttribute('aria-invalid','false');
    const shell=element('div','pn-input-shell',[input]);
    if(spec.symbol){const symbol=element('span','',[spec.symbol]);symbol.setAttribute('aria-hidden','true');shell.append(symbol);}
    const hint=element('p','pn-hint',[spec.hint]);hint.id=`${id}-hint`;
    const error=element('p','pn-error');error.id=`${id}-error`;error.setAttribute('role','alert');error.hidden=true;
    const wrap=element('div','pn-field',[label,shell,hint,error]);inputs[key]={input,error,wrap};
    input.addEventListener('input',()=>{raw[key]=input.value;mark(key);sample=false;if(result)dirty=true;result=null;renderResult();});
    return wrap;
  }
  function mark(key,message){
    const slot=inputs[key];if(!slot)return;const {input,error}=slot;
    input.setAttribute('aria-invalid',String(Boolean(message)));
    input.setAttribute('aria-describedby',`${input.id}-hint${message?` ${error.id}`:''}`);
    error.hidden=!message;coding(error,message||'');
  }
  function updateModes(){
    for(const b of host.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
    coding(title,mode==='target'?'החיסכון החודשי הדרוש':defTitle);
    core.replaceChildren(...['age','retire','balance',mode].map(field));
  }
  function renderResult(){
    answer.replaceChildren();
    if(!result){answer.append(element('p','pn-empty',[dirty?'הנתונים השתנו. לחץ על ״חשב״ לעדכון האומדן.':'הזן את הנתונים או טען דוגמה כדי לראות אומדן.']));return;}
    const {m,v}=result, target=mode==='target';
    if(target && m.needed===null){answer.append(element('p','pn-empty',['גיל תחילת הקצבה זהה לגיל היום, ואין זמן להפקדות נוספות. אפשר לנסות יעד נמוך יותר או גיל מאוחר יותר.']));}
    else {
      answer.append(element('p','pn-number',[bdi(money.format(target?m.needed:m.pension))]),element('p','pn-unit',[target?'לחודש, נטו לחיסכון':'לחודש, ברוטו לפני מס']));
      if(target && m.needed===0)answer.append(element('p','pn-zero',['לפי ההנחות שנבחרו, החיסכון הקיים צפוי להספיק ליעד ללא הפקדה נוספת.']));
    }
    const rows=[[target?'צבירה דרושה ליעד':'צבירה משוערת בתחילת הקצבה',money.format(target?m.targetCapital:m.capital)]];
    if(target)rows.push(['קצבה ללא הפקדות נוספות',money.format(m.pensionWithoutDeposits)]);
    rows.push(['שנים עד תחילת הקצבה',num.format(m.years)],['תשואה נטו ומקדם',`${num.format(v.rate)}% · ${num.format(v.factor)}`]);
    answer.append(element('dl','pn-breakdown',rows.map(([label,value])=>element('div','',[element('dt','',[label]),element('dd','',[bdi(value)])]))));
    if(sample)answer.append(element('p','pn-sample',['דוגמה להמחשה בלבד']));
  }
  function applyRaw(){for(const key of ['age','retire','balance',mode,'rate','factor']){inputs[key].input.value=raw[key];mark(key);}}
  function calculate(){
    const {values,errors}=validate(raw,mode);const first=Object.keys(errors)[0];
    for(const key of ['age','retire','balance',mode,'rate','factor'])mark(key,errors[key]);
    if(first){if(errors.rate||errors.factor)disclosure.open=true;result=null;renderResult();inputs[first].input.focus();return;}
    dirty=false;result={m:project(values,mode),v:values};renderResult();title.focus();
  }
  get('[data-run]').addEventListener('click',calculate);
  form.addEventListener('keydown',e=>{if(e.key==='Enter' && e.target instanceof HTMLInputElement){e.preventDefault();calculate();}});
  for(const b of host.querySelectorAll('[data-mode]'))b.addEventListener('click',()=>{if(mode===b.dataset.mode)return;mode=b.dataset.mode;result=null;dirty=false;updateModes();mark('rate');mark('factor');renderResult();});
  get('[data-example]').addEventListener('click',()=>{raw={...example};sample=true;applyRaw();calculate();});
  get('[data-reset]').addEventListener('click',()=>{raw={...defaults};mode='deposit';sample=false;result=null;dirty=false;disclosure.open=false;updateModes();applyRaw();renderResult();inputs.age.input.focus();});
  options.append(field('rate'),field('factor'));updateModes();renderResult();
}
