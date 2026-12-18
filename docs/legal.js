(()=>{'use strict';
const root=document.body.dataset.siteRoot||'';
const key='md-legal-notice-v1';
if(document.body.classList.contains('mdLegalPage')){
 const button=document.getElementById('mdLegalTheme');
 let light=false;try{light=localStorage.getItem('md-studio-theme')==='light';}catch(_){}
 document.documentElement.classList.toggle('light',light);
 button?.addEventListener('click',()=>{light=!light;document.documentElement.classList.toggle('light',light);try{localStorage.setItem('md-studio-theme',light?'light':'dark');}catch(_){}});
}
const footer=document.querySelector('footer');
const links=footer?.querySelector('.mdLegalLinks');
if(links&&footer.querySelector('.mdFooterShell'))footer.append(links);
try{if(localStorage.getItem(key)==='1')return;}catch(_){try{if(sessionStorage.getItem(key)==='1')return;}catch(__){}}
const notice=document.createElement('aside');notice.className='mdLegalNotice';notice.setAttribute('aria-label','Cookies and browser storage');notice.setAttribute('role','region');
const title=document.createElement('strong');title.textContent='Cookies & browser storage';
const description=document.createElement('p');description.textContent='This website uses browser storage to remember preferences and support community features. Hosting providers may also use cookies or similar technologies. Read our Cookie Policy for details. Acknowledging this notice does not give consent to optional tracking.';
const actions=document.createElement('div');actions.className='mdLegalNoticeActions';
const policy=document.createElement('a');policy.href=root+'legal/cookie-policy/';policy.textContent='Cookie Policy';
const close=document.createElement('button');close.type='button';close.textContent='Got it';close.addEventListener('click',()=>{try{localStorage.setItem(key,'1');}catch(_){try{sessionStorage.setItem(key,'1');}catch(__){}}notice.remove();});
actions.append(policy,close);notice.append(title,description,actions);document.body.append(notice);
})();
