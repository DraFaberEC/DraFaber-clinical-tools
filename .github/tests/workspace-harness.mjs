import {createClinicalWorkspace} from '../../lib/clinical-workspace-v1.js';
const root=document.querySelector('#app');const paths={document:'<rect x="5" y="5" width="14" height="14"/>'};
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function icon(k){const span=el('span','iconbox');span.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[k]||paths.document)+'</svg>';return span}
function button(t,fn,cls=''){const b=el('button',cls,t);b.type='button';b.addEventListener('click',fn);return b}
function anchor(t,url,cls='entrylink'){const a=el('a',cls,t);a.href=url;a.rel='noopener noreferrer';return a}
function panel(title,cls=''){const s=el('section','panel '+cls);if(title)s.append(el('h2','',title));return s}
function draw(node){document.body.classList.toggle('patient-app-view',node.classList.contains('patient-app-shell'));root.replaceChildren(node);window.scrollTo(0,0)}
function nav(back,label='Volver'){const n=el('div','navline');n.append(button(label,back,'secondary'));return n}
function text(s,t,c='muted'){s.append(el('p',c,t))}
function tile(n,i,fn,sub){const b=button('',fn||(()=>{}),'module');b.append(icon(i),el('span','',n));if(sub)b.append(el('small','',sub));b.disabled=!fn;return b}
function grid(items){const g=el('div','grid');for(const x of items)g.append(tile(...x));return g}function value(s,k,v){const n=el('div','labelval');n.append(el('small','',k),el('strong','',String(v??'No informado')));s.append(n)}

const ws=createClinicalWorkspace({el,icon,button,panel,nav,text,grid,value,draw,canUse:()=>true,onExit:()=>{}});ws.home();
