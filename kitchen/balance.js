// Explicit food-group planning checks; not an age-specific nutritional assessment.
import {sampleQuantity} from './costing.js';
export const pulseNames=new Set(['Toor dal','Moong dal','Chana dal','Urad dal','Masoor dal','Black channa','Kabuli channa','Rajma','Horse gram','Black soybeans','Whole green gram','Cowpeas','Whole masoor dal','Whole brown masoor dal','Dried yellow peas','Dried white peas']);
export const vegetableNames=new Set(['Tomato','Onion (big)','Carrot','Beetroot','French beans','Cabbage','Cauliflower','Brinjal','Okra','Pumpkin','Ash gourd','Bottle gourd','Cucumber','Spinach','Radish','Ridge gourd','Bitter gourd','Green peas','Drumstick','Ivy gourd','Chayote','Snake gourd','Broad beans','Capsicum','Raw papaya','Mangalore cucumber','Red amaranth','Mustard greens','Collard greens','Moringa leaves','Fenugreek leaves','Radish greens','Chickpea greens','Mushroom']);
export function ingredientKg(d,n){const a=d.quantities?.[n]||sampleQuantity(n,d.type,n===d.base);return a.unit==='kg'?a.quantity:0;}
export function pulseKg(d){return d.ingredients.filter(n=>pulseNames.has(n)).reduce((s,n)=>s+ingredientKg(d,n),0);}
export function vegetableKg(d){return d.ingredients.filter(n=>vegetableNames.has(n)).reduce((s,n)=>s+ingredientKg(d,n),0);}
export function enrichDish(d){const curry=d.type==='Curry'||d.type==='International Curry/Main Course',side=d.type==='Palya'||d.type==='International Palya';if(!curry&&!side)return d;
 const minimum=curry?.25:.1,current=pulseKg(d);if(current>=minimum)return d;
 const ingredients=[...d.ingredients],quantities={...d.quantities},pulse=ingredients.find(n=>pulseNames.has(n))||'Masoor dal';if(!ingredients.includes(pulse))ingredients.push(pulse);quantities[pulse]={quantity:ingredientKg(d,pulse)+(minimum-current),unit:'kg'};
 // For an added ingredient, start at zero rather than sampleQuantity's default.
 if(!d.ingredients.includes(pulse))quantities[pulse]={quantity:minimum-current,unit:'kg'};
 return {...d,id:d.id+'-pulse',name:d.name+' · dal-enriched',ingredients,quantities,description:d.description+' School-kitchen dal enrichment: fully cook '+pulse.toLowerCase()+' separately and fold into this preparation. The sample basket includes at least '+(minimum*100)+' g dry pulses per person.',introduced:'2026-12-12'};
}
export function balanceFor(components){const lunch=components.filter(c=>c.slot.startsWith('Lunch')),grams=(names)=>lunch.reduce((s,c)=>s+c.dish.ingredients.filter(n=>names.has(n)).reduce((v,n)=>v+ingredientKg(c.dish,n),0),0)*100;
 const pulses=grams(pulseNames),vegetables=grams(vegetableNames),grain=grams(new Set(['Red rice','Boiled white rice','Wheat flour'])),dairy=lunch.some(c=>c.dish.ingredients.some(n=>['Milk','Curd'].includes(n)));
 return {dryPulseGPerPerson:pulses,vegetableGPerPerson:vegetables,dryGrainGPerPerson:grain,dairy,passes:pulses>=25-1e-8&&vegetables>=75-1e-8&&grain>=40-1e-8&&dairy,note:'Planning food groups only: at least 25 g dry pulses, 75 g raw non-starchy vegetables, 40 g dry grain and dairy at lunch. Portions need review for student ages; nutrient adequacy is not certified.'};}
