"use strict";
// Classroom UI prototype: only invented sample orders. No payment is processed.
const PROFILE_KEY = "quickbite_s3_profile";
const DRAFT_KEY = "quickbite_s3_reorder_draft";
const sampleOrders = [
  {id:"QB-1024",date:"2026-10-15",status:"Delivered",items:[{name:"Chicken Burger",quantity:2,price:12.50},{name:"Fries",quantity:1,price:4.00}]},
  {id:"QB-1018",date:"2026-10-08",status:"Delivered",items:[{name:"Veggie Pizza",quantity:1,price:16.00},{name:"Orange Juice",quantity:2,price:3.50}]},
  {id:"QB-1009",date:"2026-09-28",status:"Delivered",items:[{name:"Chicken Wrap",quantity:1,price:10.00}]}
];
const $ = id => document.getElementById(id);
const money = amount => "$" + amount.toFixed(2);
const total = items => items.reduce((sum,item)=>sum+item.price*item.quantity,0);
function readSaved(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
function save(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}
const savedProfile=readSaved(PROFILE_KEY);
if(savedProfile && typeof savedProfile==="object"){
  $("profile-name").value=savedProfile.name||"";
  $("profile-email").value=savedProfile.email||"";
  $("profile-phone").value=savedProfile.phone||"";
}
$("profile-form").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("profile-name").value.trim(),email=$("profile-email").value.trim(),phone=$("profile-phone").value.trim();
  const msg=$("profile-message");msg.classList.remove("error");
  if(!name||!email||!phone){msg.textContent="Please complete all profile fields.";msg.classList.add("error");return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){msg.textContent="Enter a valid email address.";msg.classList.add("error");return;}
  if(!/^[+\d() .-]{7,25}$/.test(phone)){msg.textContent="Enter a valid phone number.";msg.classList.add("error");return;}
  msg.textContent=save(PROFILE_KEY,{name,email,phone})?"Profile saved in this browser.":"Unable to save profile in this browser.";
});
function renderOrders(){
  const list=$("order-list");list.replaceChildren();
  sampleOrders.forEach(order=>{
    const article=document.createElement("article");article.className="order";
    const top=document.createElement("div");top.className="order-top";
    const heading=document.createElement("strong");heading.textContent=`Order ${order.id} · ${order.date}`;
    const status=document.createElement("span");status.className="status";status.textContent=order.status;
    top.append(heading,status);article.append(top);
    const items=document.createElement("ul");
    order.items.forEach(item=>{const li=document.createElement("li");li.textContent=`${item.quantity} × ${item.name} — ${money(item.price*item.quantity)}`;items.append(li);});
    article.append(items);
    const amount=document.createElement("p");amount.textContent=`Total: ${money(total(order.items))}`;article.append(amount);
    const button=document.createElement("button");button.type="button";button.textContent="Reorder";
    button.addEventListener("click",()=>reorder(order));article.append(button);list.append(article);
  });
}
function renderDraft(items){
  const panel=$("draft-cart"),list=$("draft-items");list.replaceChildren();
  if(!Array.isArray(items)||!items.length){panel.hidden=true;return;}
  items.forEach(item=>{const li=document.createElement("li");li.textContent=`${item.quantity} × ${item.name} — ${money(item.quantity*item.price)}`;list.append(li);});
  $("draft-total").textContent=`Draft total: ${money(total(items))}`;panel.hidden=false;
}
function reorder(order){
  const items=order.items.map(item=>({...item}));
  if(!save(DRAFT_KEY,items)){$("reorder-message").textContent="Unable to save reorder draft.";return;}
  renderDraft(items);
  $("reorder-message").textContent=`Items from ${order.id} added to your reorder draft. No order was placed.`;
}
$("clear-draft").addEventListener("click",()=>{try{localStorage.removeItem(DRAFT_KEY);}catch{}renderDraft([]);$("reorder-message").textContent="Reorder draft cleared.";});
renderOrders();renderDraft(readSaved(DRAFT_KEY));
