// Shared localStorage helpers for the Sprint 4 browser prototype.
const QB_MENU_KEY='quickbite-staff-menu-v1';
const QB_CART_KEY='quickbite-s4-cart-v1';
const QB_ORDERS_KEY='quickbite-s4-orders-v1';
const QB_STARTER=[{id:'sample-1',name:'Chicken Wrap',category:'Main',price:12.99,description:'Grilled chicken, lettuce and house sauce.',available:true},{id:'sample-2',name:'French Fries',category:'Side',price:4.99,description:'Golden crispy fries.',available:true},{id:'sample-3',name:'Mango Smoothie',category:'Drink',price:5.49,description:'Refreshing mango smoothie.',available:false}];
function qbRead(key,fallback){try{const raw=localStorage.getItem(key);if(raw===null)return structuredClone(fallback);const data=JSON.parse(raw);return Array.isArray(data)?data:structuredClone(fallback);}catch{return JSON.parse(JSON.stringify(fallback));}}
function qbWrite(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}
function qbMenu(){return qbRead(QB_MENU_KEY,QB_STARTER);}
function qbMoney(n){return Number(n).toLocaleString('en-CA',{style:'currency',currency:'CAD'});}
function qbCart(){return qbRead(QB_CART_KEY,[]);}
function qbAddAvailableToCart(requests){const menu=qbMenu(),cart=qbCart(),skipped=[];let added=0;for(const req of requests){const item=menu.find(x=>x.id===req.id);if(!item||!item.available){skipped.push(req.name||item?.name||'Unavailable item');continue;}const qty=Number(req.qty);if(!Number.isInteger(qty)||qty<=0)continue;const existing=cart.find(x=>x.id===item.id);if(existing)existing.qty+=qty;else cart.push({id:item.id,qty});added+=qty;}if(!qbWrite(QB_CART_KEY,cart))return {error:'Could not save cart.',added:0,skipped};return {added,skipped};}
