/* Only for GitHub Pages preview. This file is excluded from the Shopify theme. */
(() => {
 'use strict';
 const config=window.TEA_PREVIEW, products=config.products, base=config.base, key='1643-ritual-preview-v1';
 const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100)+' USD';
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const load=()=>{try{return JSON.parse(localStorage.getItem(key))||[]}catch{return[]}};
 const save=cart=>{try{localStorage.setItem(key,JSON.stringify(cart))}catch{} updateCount(cart)};
 const get=id=>{for(const product of products){const variant=product.variants.find(v=>String(v.id)===String(id));if(variant)return{product,variant}}return null};
 const updateCount=cart=>document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=cart.reduce((s,i)=>s+i.qty,0));
 updateCount(load());
 document.querySelectorAll('[data-product-form]').forEach(form=>{
   const requested=new URL(location.href).searchParams.get('variant'), select=form.querySelector('[name=id]');
   if(requested&&[...select.options].some(o=>o.value===requested)){select.value=requested;select.dispatchEvent(new Event('change',{bubbles:true}))}
   form.addEventListener('submit',event=>{
     event.preventDefault();event.stopImmediatePropagation();if(!form.reportValidity())return;
     const id=select.value, qty=Number(form.querySelector('[name=quantity]').value);if(!get(id)||!Number.isInteger(qty)||qty<1)return;
     const cart=load();let item=cart.find(i=>String(i.id)===id);if(item)item.qty+=qty;else cart.push({id,qty});save(cart);
     form.querySelector('[data-product-status]').textContent='Added to your preview bag.';
     const notice=document.querySelector('.cart-notice');notice.querySelector('[data-cart-message]').textContent='Added to your preview bag.';notice.hidden=false;
   },true);
 });
 function renderCart(){
   const page=document.querySelector('.cart-page');if(!page)return;const cart=load().filter(item=>get(item.id));
   const header=page.querySelector('.heading-row').outerHTML;
   if(!cart.length){page.innerHTML=header+`<div class="empty-state"><p>Your next tea ritual starts here.</p><a class="button" href="${base}/shop.html">Shop teas</a></div>`;return;}
   page.innerHTML=header+`<div class="cart-layout"><div class="cart-lines">${cart.map(item=>{const {product:p,variant:v}=get(item.id);const image=v.weight===49?p.small:p.large;return `<div class="cart-line"><a class="cart-line-image" href="${base}${p.url}?variant=${v.id}"><img src="${base}/assets/${image}" alt="${escape(p.title)} — ${escape(v.title)}" width="200" height="150"></a><div class="cart-line-detail"><h2><a href="${base}${p.url}?variant=${v.id}">${escape(p.title)}</a></h2><p>${escape(v.title)}</p><span>${money(v.price)}</span><div class="cart-line-controls"><div class="quantity"><button type="button" data-demo-minus="${v.id}" aria-label="Decrease quantity">−</button><input type="number" min="1" step="1" value="${item.qty}" aria-label="Quantity — ${escape(p.title)}" data-demo-qty="${v.id}"><button type="button" data-demo-plus="${v.id}" aria-label="Increase quantity">+</button></div><button type="button" class="text-button" data-demo-remove="${v.id}">Remove</button></div></div><strong class="line-total">${money(v.price*item.qty)}</strong></div>`}).join('')}</div><div class="cart-summary"><h2>Order summary</h2><p class="cart-subtotal">Subtotal<strong>${money(cart.reduce((s,i)=>s+get(i.id).variant.price*i.qty,0))}</strong></p><p class="muted">This is a preview bag. Orders and payments will be available in the Shopify store.</p><button type="button" class="button checkout-button" data-preview-checkout>Checkout preview</button><p data-checkout-note role="status"></p></div></div>`;
 }
 renderCart();
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-demo-minus],[data-demo-plus],[data-demo-remove],[data-preview-checkout]');if(!button)return;
  if(button.hasAttribute('data-preview-checkout')){document.querySelector('[data-checkout-note]').textContent='Payments are disabled in this preview. No order has been placed.';return;}
  const cart=load(),id=button.dataset.demoMinus||button.dataset.demoPlus||button.dataset.demoRemove;const item=cart.find(i=>String(i.id)===id);if(!item)return;
  if(button.hasAttribute('data-demo-remove'))cart.splice(cart.indexOf(item),1);else item.qty=Math.max(1,item.qty+(button.hasAttribute('data-demo-plus')?1:-1));save(cart);renderCart();
 });
 document.addEventListener('change',event=>{if(!event.target.matches('[data-demo-qty]'))return;const input=event.target, cart=load(),item=cart.find(i=>String(i.id)===input.dataset.demoQty);if(item){item.qty=Math.max(1,Math.floor(Number(input.value)||1));save(cart);renderCart()}});
 document.querySelectorAll('.newsletter-form,.contact-form').forEach(form=>form.addEventListener('submit',event=>{event.preventDefault();event.stopImmediatePropagation();if(!form.reportValidity())return;let note=form.querySelector('[data-demo-message]');if(!note){note=document.createElement('p');note.dataset.demoMessage='';note.role='status';form.append(note)}note.textContent='Preview only — this message has not been sent. The live form connects through Shopify.'},true));
 document.querySelectorAll('.footer-localization form').forEach(form=>form.addEventListener('submit',event=>{event.preventDefault();let note=form.querySelector('[role=status]');if(!note){note=document.createElement('p');note.role='status';form.append(note)}note.textContent='Language and country selection connect through Shopify on the live store.'}));
 const category=new URL(location.href).searchParams.get('category');
 if(category){const groups={floral:['YX01','QG01'],'grain-root':['YW01','QS01'],'fresh-herbal':['LY01']};const allowed=groups[category]||[];document.querySelectorAll('.product-grid .product-card').forEach(card=>{const p=products.find(p=>card.querySelector('a')?.getAttribute('href').includes(p.url));if(p&&!allowed.includes(p.sku))card.remove()});const count=document.querySelector('.results-count');if(count)count.textContent=document.querySelectorAll('.product-grid .product-card').length+' products';document.querySelectorAll('.tag-filters a').forEach(a=>{a.removeAttribute('aria-current');if(a.href.includes('category='+category))a.setAttribute('aria-current','page')})}
 const sort=document.querySelector('[data-auto-submit]');
 if(sort)sort.addEventListener('change',event=>{event.stopImmediatePropagation();const cards=[...document.querySelectorAll('.product-grid .product-card')];const lookup=card=>products.find(p=>card.querySelector('a')?.getAttribute('href').includes(p.handle));cards.sort((a,b)=>{const pa=lookup(a),pb=lookup(b);if(sort.value==='title-ascending')return pa.title.localeCompare(pb.title);if(sort.value==='price-ascending')return pa.price-pb.price;if(sort.value==='price-descending')return pb.price-pa.price;return pa.id-pb.id});cards.forEach(card=>card.parentElement.append(card))},true);
 const searchForm=document.querySelector('.search-form');
 if(searchForm){const q=new URL(location.href).searchParams.get('q')||'';searchForm.querySelector('[name=q]').value=q;if(q){const results=products.filter(p=>(p.title+' '+p.ingredients+' '+p.description).toLowerCase().includes(q.toLowerCase()));const target=document.createElement('div');target.className='product-grid';target.innerHTML=results.length?results.map(p=>`<article class="product-card"><a class="product-card-image" href="${base}${p.url}"><img src="${base}/assets/${p.large}" alt="${escape(p.title)}"></a><div class="product-card-info"><p class="product-card-notes">${escape(p.notes)}</p><h3><a href="${base}${p.url}">${escape(p.title)}</a></h3><p class="product-card-bottom">From ${money(p.price)}</p></div></article>`).join(''):'<p class="empty-state">No results. Try a tea name or ingredient.</p>';document.querySelector('main .wrap').append(target)}}
})();
