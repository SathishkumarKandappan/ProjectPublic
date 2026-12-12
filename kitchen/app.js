import {dishes as november23Dishes} from './dishes-nov23.js?v=33';
import {buildCreativeIdeas as buildNovember23CreativeIdeas} from './creative-nov23.js?v=33';
import {buildMealPackages as buildNovember23MealPackages,mornings as november23Mornings} from './packages-nov23.js?v=33';
import {dishes as november18Dishes} from './dishes-nov18.js?v=33';
import {buildCreativeIdeas as buildNovember18CreativeIdeas} from './creative-nov18.js?v=33';
import {buildMealPackages as buildNovember18MealPackages,mornings as november18Mornings} from './packages-nov18.js?v=33';
import {searchDishes} from './search.js?v=33';
import {buildCreativeIdeas as buildArchivedCreativeIdeas} from './creative-archive.js?v=33';
import {buildMealPackages as buildArchivedMealPackages,mornings as archivedMornings} from './packages-archive.js?v=33';
import {dishes as originalArchivedDishes} from './dishes-archive.js?v=33';
import {buildCreativeIdeas} from './creative.js?v=33';
import {defaults} from './seed.js';
import {supplierSeed} from './supplier-seed.js';
import {pdfRates} from './pdf-rates.js';
import {retailerPrices,retailerQuote,otherQuote} from './retailers.js?v=33';
import {todayIST,marketAsOf,comparePrices} from './model.js';
import {dishes,dailyIdeas} from './dishes.js?v=33';
import {estimateDish} from './costing.js';
import {buildMealPackages,mornings,lunchRice,dailyButtermilk,mixedRiceOptions,rotiCurdRice} from './packages.js?v=33';
const archivedDishes=[...originalArchivedDishes,...november18Dishes,...november23Dishes];
const $=selector=>document.querySelector(selector);
const money=n=>n==null?'—':new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);
const quoteDate=q=>q?.date||q?.observed||q?.effectiveDate||null;
const isSelectedDate=q=>quoteDate(q)===selectedDate;
const dateLabel=date=>new Date(date+'T12:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
let selectedDate=todayIST(),dishType='Curry',mealKind='indian',requestId=0;
let records=defaults.filter(x=>x.price!==null).map(x=>({...x,source:x.source||'Reference snapshot'}));
let saved={items:[],quotes:[]};try{saved=JSON.parse(localStorage.getItem('kitchen-ledger-v2'))||saved;}catch{}
let supplierQuotes=[...supplierSeed,...pdfRates];
let refreshController;
const localQuotes=(saved.quotes||[]).filter(q=>Number.isFinite(q.price)&&q.price>=0&&q.date);
const catalog=new Map(defaults.map(x=>[x.name,{name:x.name,unit:x.unit}]));
for(const q of supplierQuotes)if(!catalog.has(q.name))catalog.set(q.name,{name:q.name,unit:q.unit});
for(const q of retailerPrices)if(!catalog.has(q.name))catalog.set(q.name,{name:q.name,unit:q.unit});
for(const x of saved.items||[])if(!catalog.has(x.name)&&x.name&&x.unit)catalog.set(x.name,{name:x.name,unit:x.unit});
function supplierFor(name,unit){
 const candidates=[...localQuotes.map(q=>({...q,effectiveDate:q.date,sourceKind:'local_supplier'})),...supplierQuotes].filter(q=>q.name===name&&(!q.effectiveDate||q.effectiveDate<=selectedDate)&&!(selectedDate>='2026-12-12'&&(q.sourceKind!=='local_supplier'&&q.activeSupplier!==true||q.sourceKind==='local_supplier'&&q.effectiveDate<'2026-12-12'))).sort((a,b)=>(b.effectiveDate||'').localeCompare(a.effectiveDate||'')||Number(!!a.planningReference)-Number(!!b.planningReference));
 return candidates.find(q=>q.unit===unit)||candidates[0]||null;
}
const dishQuoteCache=new Map();
function quoteForDish(name,unit){const key=selectedDate+'|'+name+'|'+unit;if(!dishQuoteCache.has(key))dishQuoteCache.set(key,findQuoteForDish(name,unit));return dishQuoteCache.get(key);}
function findQuoteForDish(name,unit){
 if(name==='Curd'&&unit==='litre'&&new Date(selectedDate+'T12:00:00Z').getUTCDay()!==1){const milk=quoteForDish('Milk','litre');return milk?{...milk,source:(milk.source||'Milk price')+' · Nandini milk set as curd (estimated 1:1 yield)'}:null;}
 const supplier=supplierFor(name,unit);if(supplier?.unit===unit&&(supplier.effectiveDate||selectedDate===todayIST()))return {...supplier,referenceOnly:!!supplier.planningReference};
 const market=marketAsOf(records,name,unit,selectedDate),choices=[];if(market&&isSelectedDate(market)&&!/wholesale/i.test(market.basis||''))choices.push({...market,unit});
 for(const retailer of ['Blinkit','BigBasket','Instamart']){const r=retailerQuote(retailer,name,unit,selectedDate);if(r&&isSelectedDate(r))choices.push({...r,date:r.observed});}
 const extra=otherQuote(name,unit,selectedDate);if(extra&&isSelectedDate(extra))choices.push({...extra,date:extra.observed});if(choices.length)return choices.sort((a,b)=>a.price-b.price)[0];
 const references=[market,extra].filter(q=>q&&q.unit===unit&&quoteDate(q)<=selectedDate&&!/wholesale/i.test(q.basis||''));references.sort((a,b)=>quoteDate(b).localeCompare(quoteDate(a)));return references.length?{...references[0],date:quoteDate(references[0]),referenceOnly:true,source:(references[0].source||references[0].retailer||'Price')+' · older reference, not verified for selected date'}:null;
}
function priceCell(quote,unit,tone,date,ongoingSupplier=false){const cell=document.createElement('td'),price=document.createElement('b');price.textContent=quote?money(quote.price):'No dated quote';price.className=tone||'neutral';cell.append(price);if(quote){const suffix=document.createElement('span');suffix.className='unit';suffix.textContent=' / '+unit;const stamp=document.createElement('small');stamp.textContent=date;cell.append(suffix,stamp);cell.title=quote.source||'';if(!ongoingSupplier&&quoteDate(quote)&&!isSelectedDate(quote)){cell.classList.add('stale-price');const badge=document.createElement('small');badge.className='reference-label';badge.textContent='Not verified for '+dateLabel(selectedDate)+' · last recorded '+dateLabel(quoteDate(quote));cell.prepend(badge);price.className='neutral';}}return cell;}
function retailerCell(quote,tone,requested){if(!quote)return priceCell(null,'kg','neutral','');const cell=priceCell(quote,quote.unit,tone,(quote.manualCheckedAt?'Manual reference checked ':quote.basis==='Search-indexed reference'?'Search reference checked ':'Listed ')+dateLabel(quote.observed));const value=cell.querySelector('b');const link=document.createElement('a');link.href=quote.url;link.target='_blank';link.rel='noopener';link.title=`${quote.product} · ${quote.pack} for ${money(quote.packQuantity)} · public listed reference`;value.replaceWith(link);link.append(value);const product=document.createElement('small');product.textContent=quote.retailer+' · '+quote.product+(quote.location?' · '+quote.location:'');cell.append(product);if(quote.manualCheckedAt){const note=document.createElement('small');note.textContent='Price-effective date not supplied';cell.append(note);}if(requested&&quote.retailer!==requested){const reference=document.createElement('small');reference.className='reference-label';reference.textContent=requested+' quote not verified · '+quote.retailer+' reference';cell.prepend(reference);}return cell;}
function renderPrices(){$('#priceRows').replaceChildren(...[...catalog.values()].map(item=>{
 const marketRecord=marketAsOf(records,item.name,item.unit,selectedDate),reference=otherQuote(item.name,item.unit,selectedDate)||otherQuote(item.name,null,selectedDate),market=marketRecord||reference,supplier=supplierFor(item.name,item.unit),retailers=['Blinkit','BigBasket','Instamart'].map(r=>retailerQuote(r,item.name,item.unit,selectedDate)||retailerQuote(r,item.name,null,selectedDate)||reference);
 const quotes=[market,supplier,...retailers],comparable=quotes.filter(q=>q&&q.unit===item.unit&&(q===supplier||!quoteDate(q)||isSelectedDate(q))).map(q=>q.price),low=Math.min(...comparable),high=Math.max(...comparable);
 const tone=q=>q&&q.unit===item.unit&&(q===supplier||!quoteDate(q)||isSelectedDate(q))&&low!==high?(q.price===low?'cheap':q.price===high?'expensive':'neutral'):'neutral';
 const row=document.createElement('tr'),name=document.createElement('td');name.textContent=item.name;if(['Milk','Curd'].includes(item.name)){const brand=document.createElement('small');brand.textContent='Nandini only';name.append(brand);}
 const supplierDate=supplier?.planningReference?'Planned '+dateLabel(supplier.plannedFor)+' · not a completed purchase':supplier?.effectiveDate?dateLabel(supplier.effectiveDate):supplier?.basis==='Budget-derived reference'?`PDF budget · p. ${supplier.page} · undated`:'Undated';
 const marketCell=priceCell(market,market?.unit||item.unit,tone(market),marketRecord?(/wholesale/i.test(marketRecord.basis||'')?'Govt wholesale · '+(marketRecord.market||'')+' · ':'')+dateLabel(marketRecord.date):reference?'Online reference · '+reference.retailer+' · '+dateLabel(reference.observed):'');
 const govt=marketAsOf(records.filter(q=>/wholesale/i.test(q.basis||'')),item.name,item.unit,selectedDate);
 if(govt&&govt!==marketRecord){const detail=document.createElement('small');const link=document.createElement('a');link.href=govt.url;link.target='_blank';link.rel='noopener';link.textContent='Govt wholesale '+money(govt.price)+'/'+govt.unit+' · '+govt.market+' · '+dateLabel(govt.date);detail.append(link);marketCell.append(detail);}
 const supplierCell=priceCell(supplier,supplier?.unit,tone(supplier),supplierDate,true);if(!supplier)supplierCell.querySelector('b').textContent='Not in current supplier list';if(supplier?.sourceUrl){const link=document.createElement('a');link.href=supplier.sourceUrl;link.target='_blank';link.rel='noopener';link.textContent='Supplier sheet · '+(supplier.sheet||'user confirmed');const small=document.createElement('small');small.append(link);supplierCell.append(small);}
 row.append(name,marketCell,supplierCell,...retailers.map((q,i)=>retailerCell(q,tone(q),['Blinkit','BigBasket','Instamart'][i])),retailerCell(reference,null));return row;
}));}
function renderDishes(){
 if(dishType==='Reference'){
  const target=$('#dishList');target.replaceChildren();
  const note=document.createElement('p');note.className='collection-note';note.textContent='Old Menu Reference · All 816 previous dishes, 108 Creative Corner ideas and 200 meal packages. Previous collections retained in full. Original recipes retained for comparison; ingredient cost estimates use the selected date.';target.append(note);
  for(const type of ['Curry','Palya','Snack','International Curry/Main Course','International Palya','International Snacks']){
   const group=document.createElement('div');group.className='reference-group';
   const rows=archivedDishes.filter(d=>d.type===type).map(d=>({...d,archived:true}));
   renderDishCards(rows,group);
   const label=document.createElement('p');label.className='collection-note';label.textContent=(type==='Snack'?'Snacks':type)+' · '+rows.length+' previous dishes';target.append(label,group);
  }
  const creative=document.createElement('div');creative.className='reference-group';
  const ideas=[...buildArchivedCreativeIdeas(quoteForDish,{date:selectedDate}),...buildNovember18CreativeIdeas(quoteForDish,{date:selectedDate}),...buildNovember23CreativeIdeas(quoteForDish,{date:selectedDate})].map(d=>({...d,archived:true}));renderDishCards(ideas,creative);
  const creativeLabel=document.createElement('p');creativeLabel.className='collection-note';creativeLabel.textContent='Previous Creative Corner · '+ideas.length+' price-based ideas';target.append(creativeLabel,creative);
  if(!ideas.length){const empty=document.createElement('p');empty.className='collection-note';empty.textContent='Choose a date with ingredient prices to generate previous Creative Corner ideas.';target.append(empty);}
  const meals=document.createElement('div');meals.className='reference-group';
  const packages=[...buildArchivedMealPackages(quoteForDish,selectedDate),...buildNovember18MealPackages(quoteForDish,selectedDate,{kind:'indian'}),...buildNovember18MealPackages(quoteForDish,selectedDate,{kind:'fusion'}),...buildNovember23MealPackages(quoteForDish,selectedDate,{kind:'indian'}),...buildNovember23MealPackages(quoteForDish,selectedDate,{kind:'fusion'})];renderMealPackages(meals,packages);
  const mealLabel=document.createElement('p');mealLabel.className='collection-note';mealLabel.textContent='Previous Meal Packages · '+packages.length+' previous Indian and fusion menus';target.append(mealLabel,meals);
  return;
 }

 const featured=dailyIdeas(quoteForDish,{date:selectedDate,type:dishType});
 const all=dailyIdeas(quoteForDish,{date:selectedDate,type:dishType,all:true});
 const ordered=[...featured,...all.filter(d=>!featured.some(f=>f.id===d.id))];
 renderDishCards(ordered,$('#dishList'));
 const note=document.createElement('p');note.className='collection-note';note.textContent=ordered.length+' '+(dishType==='Snack'?'snacks':dishType==='Palya'?'vegetable sides':dishType==='Curry'?'curries':dishType.toLowerCase())+' · '+new Set(ordered.map(d=>d.state)).size+' culinary associations · Budget picks rotate with date and prices';$('#dishList').prepend(note);
}
function renderCreativeCorner(){
 const ideas=buildCreativeIdeas(quoteForDish,{date:selectedDate});
 renderDishCards(ideas,$('#creativeList'));
 if(!ideas.length){const note=document.createElement('p');note.className='cost-note';note.textContent='Choose a date with recorded ingredient prices to create budget-friendly ideas.';$('#creativeList').append(note);}
}
function renderDishCards(ordered,target){
 target.replaceChildren(...ordered.map(d=>{
   const estimate=estimateDish(d,quoteForDish),card=document.createElement('details');card.className='dish';
   const summary=document.createElement('summary');
   const identity=document.createElement('div');identity.className='dish-identity';const state=document.createElement('small');state.className='dish-state';state.textContent=(d.archived?'Archived · '+(/ragi.*(ganji|kanji|ambali)/i.test(d.name)&&!d.ingredients.includes('Jaggery')?'not served · ':''):'')+(d.searchCategory?d.searchCategory+' · ':'')+(d.creative?d.type+' idea · Original · '+d.state+'-inspired':d.state)+(!d.archived&&d.introduced&&d.introduced<=selectedDate&&(Date.parse(selectedDate)-Date.parse(d.introduced))/86400000<30?' · New':'');const name=document.createElement('span');name.className='dish-name';name.textContent=d.name;const preview=document.createElement('small');preview.className='dish-preview';preview.textContent=d.ingredients.slice(0,3).join(' · ');identity.append(state,name,preview);
   const cost=document.createElement('div');cost.className='dish-cost';const price=document.createElement('strong');price.textContent=!estimate.basePriced?'Price needed':(estimate.missing?'From ':'Est. ')+money(estimate.perPortion);const label=document.createElement('small');label.textContent=!estimate.basePriced?'main ingredient unpriced':estimate.missing?`/ portion · ${estimate.missing} quote(s) needed`:(estimate.ingredients.some(i=>i.quote?.referenceOnly)?'/ portion · older/planned price references':'/ portion · ingredient estimate');cost.append(price,label);summary.append(identity,cost);
   if(d.creative)label.textContent='/ portion · '+(estimate.missing?'from ':'')+money(estimate.perPortion*200)+' for 200'+(estimate.missing?' · '+estimate.missing+' prices needed':'');
   const content=document.createElement('div');content.className='dish-content';const description=document.createElement('p');description.className='dish-description';description.textContent=d.description;
   if(d.creative){description.textContent+=' '+d.reason+' '+d.base+': '+money(d.basePrice)+'/kg.';}
   const title=document.createElement('div');title.className='ingredient-heading';title.textContent='SAMPLE INGREDIENTS · 10 PORTIONS';const list=document.createElement('div');list.className='ingredient-list';
   for(const i of estimate.ingredients){const row=document.createElement('div');row.className='ingredient-row';const ingredient=document.createElement('div');const ingredientName=document.createElement('span');ingredientName.textContent=i.name;const quantity=document.createElement('small');quantity.textContent=`${Number(i.quantity.toFixed(3))} ${i.unit}`;ingredient.append(ingredientName,quantity);
     const rate=document.createElement('div');rate.className='ingredient-rate';const amount=document.createElement('span');amount.textContent=i.quote?`${money(i.quote.price)}/${i.unit}`:'Quote needed';const source=document.createElement('small');source.textContent=i.quote?`${i.quote.source||'Price reference'} · ${i.quote.date?dateLabel(i.quote.date):i.quote.effectiveDate?dateLabel(i.quote.effectiveDate):'undated'}`:'Not included in subtotal';rate.append(amount,source);
     const total=document.createElement('span');total.className='ingredient-cost';total.textContent=money(i.cost);row.append(ingredient,rate,total);list.append(row);}
   const subtotal=document.createElement('div');subtotal.className='dish-subtotal';const subtotalLabel=document.createElement('span');subtotalLabel.textContent=estimate.missing?'Priced ingredients subtotal':'Sample ingredient subtotal';const subtotalAmount=document.createElement('strong');subtotalAmount.textContent=money(estimate.subtotal);subtotal.append(subtotalLabel,subtotalAmount);
   const note=document.createElement('p');note.className='cost-note';note.textContent='Illustrative quantities for 10 portions; adjust for recipe yield and student ages. Additional spices, toppings, fuel, labour and wastage are excluded.'+(estimate.missing?' Missing prices are excluded; this is a partial estimate.':'');
   if(d.creative){const method=document.createElement('ol');method.className='creative-method';for(const step of d.steps){const li=document.createElement('li');li.textContent=step;method.append(li);}content.append(description,method);note.textContent='Original kitchen concept; try a small batch first. '+note.textContent;}
   content.append(...(d.creative?[]:[description]),title,list,subtotal,note);card.append(summary,content);return card;
 }));
}
function renderMealPackages(target=$('#mealList'),packages=buildMealPackages(quoteForDish,selectedDate,{kind:mealKind})){
 target.replaceChildren(...packages.map((pack,index)=>{
  const card=document.createElement('article');card.className='dish meal-card';const summary=document.createElement('div');summary.className='meal-card-head';
  const identity=document.createElement('div');identity.className='dish-identity';const label=document.createElement('small');label.className='dish-state';label.textContent=(pack.cuisine||'Previous Indian menu')+' · MORNING · LUNCH · EVENING';const name=document.createElement('span');name.className='dish-name';name.textContent='Meal package '+(index+1);identity.append(label,name);
  const cost=document.createElement('div');cost.className='dish-cost';const price=document.createElement('strong');price.textContent=!pack.basePriced?'Price needed':(pack.missing?'From ':'Est. ')+money(pack.perPortion);const perPerson=document.createElement('small');perPerson.textContent='/ person · '+money(pack.totalForGroup)+' / 200'+(pack.missing?' · incomplete':pack.withinBudget?' · estimate within '+money(pack.budget):' · over '+money(pack.budget));if(pack.usesReferences)perPerson.textContent+=' · uses older/planned prices';if(pack.budgetGap>0)perPerson.textContent+=' · gap '+money(pack.budgetGap);price.className=pack.missing?'neutral':pack.withinBudget?'cheap':'expensive';cost.append(price,perPerson);summary.append(identity,cost);
  const content=document.createElement('div');content.className='dish-content';
  const menu=document.createElement('div');menu.className='meal-menu';
  const slots=[{name:'Morning snack',items:[pack.components[0]]},{name:'Lunch',items:pack.components.slice(1,5)},{name:'Evening snack',items:[pack.components[5]]}];
  for(const slot of slots){const row=document.createElement('div');row.className='meal-slot';const label=document.createElement('small');label.textContent=slot.name;const names=document.createElement('p');names.textContent=slot.items.map(i=>i.dish.name+(i.dish.state?' ('+i.dish.state+')':'')).join(' + ');const price=document.createElement('span');const complete=slot.items.every(i=>i.estimate.basePriced),partial=slot.items.some(i=>i.estimate.missing);price.textContent=complete?(partial?'From ':'')+money(slot.items.reduce((sum,i)=>sum+i.estimate.perPortion,0))+' / person':'Price needed';row.append(label,names,price);menu.append(row);}
  const detail=document.createElement('details');detail.className='package-ingredients';const triangle=document.createElement('summary');triangle.textContent='Ingredients for 10 people';const list=document.createElement('div');
  for(const ingredient of pack.ingredients){const row=document.createElement('div');row.className='ingredient-row';const name=document.createElement('div');name.textContent=ingredient.name;const qty=document.createElement('small');qty.textContent=Number(ingredient.quantity.toFixed(3))+' '+ingredient.unit;name.append(qty);const rate=document.createElement('div');rate.className='ingredient-rate';rate.textContent=ingredient.quote?money(ingredient.quote.price)+'/'+ingredient.unit:'Quote needed';const source=document.createElement('small');source.textContent=ingredient.quote?(ingredient.quote.source||'Reference price')+' · '+(ingredient.quote.date?dateLabel(ingredient.quote.date):ingredient.quote.effectiveDate?dateLabel(ingredient.quote.effectiveDate):'undated'):'Excluded from subtotal';rate.append(source);const value=document.createElement('span');value.className='ingredient-cost';value.textContent=money(ingredient.cost);row.append(name,rate,value);list.append(row);}
  detail.append(triangle,list);if(pack.balance){const balance=document.createElement('p');balance.className='cost-note';balance.textContent='Lunch food-group plan: '+pack.balance.dryPulseGPerPerson.toFixed(0)+' g dry pulses, '+pack.balance.vegetableGPerPerson.toFixed(0)+' g raw non-starchy vegetables and '+pack.balance.dryGrainGPerPerson.toFixed(0)+' g dry grain per person, plus dairy. '+pack.balance.note;detail.append(balance);}const note=document.createElement('p');note.className='cost-note';note.textContent='Budget '+money(pack.budget)+' for '+pack.people+' people ('+money(pack.budget/pack.people)+' each). '+(pack.planning||'Archived recipe collection; quantities and price estimates are retained for reference.')+' Daily homemade buttermilk is included: estimated 2 × '+(pack.balance?'50':'100')+' ml per person, 1 part curd to 3 parts water. Monday uses purchased Nandini curd; other days use Nandini milk to set curd with an estimated 1:1 yield. Roti options include curd rice; mixed and curd rice use boiled white rice at the user-confirmed ₹45/kg supplier rate. Sweet ragi ganji only, with or without milk. Quantities are illustrative; adjust for student ages. Ingredients only: fuel, labour and wastage excluded.'+(pack.missing?' '+pack.missing+' ingredient prices are missing.':'');detail.append(note);content.append(menu,detail);card.append(summary,content);return card;
 }));
}
function renderSearch(){
 const query=$('#dishSearch').value.trim();if(!query)return;
 const catalog=[...dishes,...buildCreativeIdeas(quoteForDish,{date:selectedDate}),...mornings,lunchRice,...mixedRiceOptions,rotiCurdRice,dailyButtermilk(selectedDate),...[...archivedMornings,...november18Mornings,...november23Mornings].map(d=>({...d,archived:true})),...archivedDishes.map(d=>({...d,archived:true})),...buildNovember23CreativeIdeas(quoteForDish,{date:selectedDate}).map(d=>({...d,archived:true})),...buildNovember18CreativeIdeas(quoteForDish,{date:selectedDate}).map(d=>({...d,archived:true})),...buildArchivedCreativeIdeas(quoteForDish,{date:selectedDate}).map(d=>({...d,archived:true}))];
 const results=searchDishes(catalog,query).map(d=>({...d,searchCategory:d.creative?'Creative idea':d.type==='Snack'?'Snack':d.type}));
 renderDishCards(results,$('#searchResults'));
 const note=document.createElement('p');note.className='collection-note';note.setAttribute('role','status');note.textContent=results.length?results.length+' matching dishes across Indian, international and old menus · Names, ingredients and places · Costs use the selected date':'No matching dishes. Try an ingredient such as potato, chickpea, ragi or curd.';$('#searchResults').prepend(note);
}
function render(){dishQuoteCache.clear();renderPrices();if($('#dishSearch').value.trim()){renderSearch();return;}renderDishes();if(!$('#mealList').hidden)renderMealPackages();if(!$('#creativeList').hidden)renderCreativeCorner();}

async function refreshPrices(){
 const request=++requestId,date=selectedDate;
 refreshController?.abort();const controller=new AbortController();refreshController=controller;
 const status=$('#refreshStatus');status.textContent='Refreshing prices…';
 $('#priceDate').setAttribute('aria-busy','true');
 const timeout=setTimeout(()=>controller.abort(),20000);
 const root='./';
 const validQuote=r=>r&&typeof r.name==='string'&&typeof r.unit==='string'&&Number.isFinite(r.price)&&r.price>=0;
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+'T12:00:00Z'))&&d<=todayIST();
 const read=async(file,field,validate)=>{
  const response=await fetch(root+file+'?date='+encodeURIComponent(date)+'&t='+Date.now(),{cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error('Feed unavailable');const feed=await response.json();
  if(!Array.isArray(feed[field])||!feed[field].length||!feed[field].every(validate))throw Error('Invalid price feed');
  return feed[field];
 };
 try{
  const results=await Promise.allSettled([
   read('market.json','records',r=>validQuote(r)&&validDate(r.date)),
   read('supplier.json','quotes',r=>validQuote(r)&&(!r.effectiveDate||validDate(r.effectiveDate))),
   Promise.all(['retailer-prices.json','manual-latest.json','manual-2026-11-23.json'].map(file=>read(file,'quotes',r=>validQuote(r)&&validDate(r.observed)&&typeof r.retailer==='string'&&typeof r.url==='string'&&r.url.startsWith('https://')))).then(feeds=>[...new Map(feeds.flat().map(q=>[[q.retailer,q.name,q.unit,q.observed,q.url].join('|'),q])).values()]),
   fetch(root+'update-status.json?t='+Date.now(),{cache:'no-store',signal:controller.signal}).then(async response=>{if(!response.ok)throw Error('Status unavailable');return response.json();})
  ]);
  if(request!==requestId)return;
  if(results[0].status==='fulfilled')records=results[0].value;
  if(results[1].status==='fulfilled')supplierQuotes=results[1].value;
  if(results[2].status==='fulfilled')retailerPrices.splice(0,retailerPrices.length,...results[2].value);
  for(const q of [...records,...supplierQuotes,...retailerPrices])if(!catalog.has(q.name))catalog.set(q.name,{name:q.name,unit:q.unit});
  const failed=results.slice(0,3).map((r,i)=>r.status==='rejected'?['Market','Supplier','Online'][i]:null).filter(Boolean);
  $('#error').hidden=!failed.length;
  $('#error').textContent=failed.length?failed.join(', ')+' refresh failed. Keeping previously loaded prices for these sources.':'';
  const time=new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
  status.textContent=(failed.length===3?'Refresh failed':failed.length?'Partly refreshed':'Prices reloaded')+' · '+time+' IST · quote dates shown below';
  clearTimeout(timeout);
  const update=results[3].status==='fulfilled'?results[3].value:null;
  const lastCheck=[update?.checkedAt,update?.extraSources?.checkedAt,update?.manualCheckedAt].filter(d=>d&&!Number.isNaN(Date.parse(d))).sort().at(-1);
  const checked=lastCheck?new Date(lastCheck).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' IST':null;
  const datedMarket=new Set(records.filter(q=>q.date===date).map(q=>q.name)).size;
  const datedOnline=new Set(retailerPrices.filter(q=>q.observed===date).map(q=>q.name)).size;
  const supplierCount=new Set(supplierQuotes.filter(q=>q.activeSupplier&&(!q.effectiveDate||q.effectiveDate<=date)).map(q=>q.name+'|'+q.unit)).size;status.textContent=(failed.length?'Some sources could not reload · ':'')+dateLabel(date)+' · '+supplierCount+' supplier rates from the weekly sheet'+(update?.supplierReview?.checkedAt?' (checked '+dateLabel(update.supplierReview.checkedAt)+')':'')+' · '+datedMarket+' market and '+datedOnline+' online items dated this day. Older online prices remain labelled references.';
 }finally{
  clearTimeout(timeout);
  if(request===requestId){$('#priceDate').removeAttribute('aria-busy');render();}
 }
}
$('#priceDate').max=todayIST();$('#priceDate').value=selectedDate;$('#priceDate').addEventListener('change',()=>{const input=$('#priceDate');if(!input.value||!input.validity.valid){input.reportValidity();return;}selectedDate=input.value;render();refreshPrices();});
const tabs=[...document.querySelectorAll('[data-type]')];
function selectTab(button){$('#dishSearch').value='';$('#searchResults').hidden=true;button.scrollIntoView?.({block:'nearest',inline:'nearest'});const type=button.dataset.type,isPrice=type==='Price',isMeal=type==='MealIndian'||type==='MealFusion',isCreative=type==='Creative';if(!isPrice&&!isMeal&&!isCreative)dishType=type;$('#pricePanel').hidden=!isPrice;$('#dishList').hidden=isPrice||isMeal||isCreative;$('#mealList').hidden=!isMeal;$('#creativeList').hidden=!isCreative;for(const tab of tabs){const active=tab===button;tab.classList.toggle('active',active);tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;}if(isMeal){mealKind=type==='MealIndian'?'indian':'fusion';$('#mealList').setAttribute('aria-labelledby',button.id);renderMealPackages();}else if(isCreative)renderCreativeCorner();else if(!isPrice){$('#dishList').setAttribute('aria-labelledby',button.id);renderDishes();}}

for(const button of tabs){button.addEventListener('click',()=>selectTab(button));button.addEventListener('keydown',event=>{const index=tabs.indexOf(button);let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();tabs[next].focus();selectTab(tabs[next]);});}
$('#dishSearch').addEventListener('input',()=>{
 const searching=Boolean($('#dishSearch').value.trim());$('#searchResults').hidden=!searching;
 if(searching){for(const id of ['pricePanel','dishList','creativeList','mealList'])$('#'+id).hidden=true;renderSearch();}
 else selectTab(tabs.find(t=>t.getAttribute('aria-selected')==='true')||tabs[0]);
});
render();refreshPrices();





