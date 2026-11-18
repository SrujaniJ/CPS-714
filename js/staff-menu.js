const STORAGE_KEY = 'quickbite-staff-menu-v1';
const starterItems = menuItems.map(item => ({
  ...item,
  available: true
}));
function loadItems(){try{const raw=localStorage.getItem(STORAGE_KEY);if(raw!==null){const parsed=JSON.parse(raw);if(Array.isArray(parsed))return parsed;}}catch(e){console.warn('Could not load menu:',e);}return starterItems.map(item=>({...item}));}
let items=loadItems();
const form=document.getElementById('menu-form');const list=document.getElementById('menu-list');const message=document.getElementById('form-message');const search=document.getElementById('search');
function saveItems(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(items));return true;}catch(e){showMessage('Unable to save changes in this browser.','error');return false;}}
function showMessage(text,type='success'){message.textContent=text;message.className='message '+type;}
function render(){list.replaceChildren();document.getElementById('item-count').textContent=`${items.length} item${items.length===1?'':'s'}`;const query=search.value.trim().toLowerCase();const visible=items.filter(item=>`${item.name} ${item.category} ${item.description}`.toLowerCase().includes(query));if(!visible.length){const p=document.createElement('p');p.className='empty';p.textContent='No menu items found.';list.append(p);return;}visible.forEach(item=>{const article=document.createElement('article');article.className='menu-item';const info=document.createElement('div');const tag=document.createElement('span');tag.className='tag';tag.textContent=item.category;const title=document.createElement('h3');title.textContent=item.name;const desc=document.createElement('p');desc.textContent=item.description||'No description';const availability=document.createElement('p');availability.textContent=item.available?'Available':'Unavailable';if(!item.available)availability.className='unavailable';info.append(tag,title,desc,availability);const right=document.createElement('div');right.className='item-actions';const price=document.createElement('span');price.className='price';price.textContent=Number(item.price).toLocaleString('en-CA',{style:'currency',currency:'CAD'});const buttons=document.createElement('div');buttons.className='buttons';const edit=document.createElement('button');edit.textContent='Edit';edit.type='button';edit.addEventListener('click',()=>startEdit(item.id));const del=document.createElement('button');del.textContent='Delete';del.type='button';del.className='delete';del.addEventListener('click',()=>deleteItem(item.id));const toggle=document.createElement('button');toggle.type='button';toggle.className='availability-toggle';toggle.textContent=item.available?'Mark sold out':'Mark available';toggle.setAttribute('aria-label',`${item.available?'Mark sold out':'Mark available'}: ${item.name}`);toggle.addEventListener('click',()=>toggleAvailability(item.id));buttons.append(toggle,edit,del);right.append(price,buttons);article.append(info,right);list.append(article);});}
function resetForm(){form.reset();document.getElementById('edit-id').value='';document.getElementById('form-title').textContent='Add a menu item';document.getElementById('save-button').textContent='Add item';document.getElementById('cancel-button').hidden=true;}
function startEdit(id){const item=items.find(i=>i.id===id);if(!item)return;document.getElementById('edit-id').value=id;
document.getElementById('item-restaurant').value=item.restaurantId;document.getElementById('item-name').value=item.name;document.getElementById('item-category').value=item.category;document.getElementById('item-price').value=item.price;document.getElementById('item-description').value=item.description;document.getElementById('item-available').checked=item.available;document.getElementById('form-title').textContent='Edit menu item';document.getElementById('save-button').textContent='Save changes';document.getElementById('cancel-button').hidden=false;showMessage('');document.getElementById('item-name').focus();}
function deleteItem(id){const item=items.find(i=>i.id===id);if(!item||!confirm(`Delete "${item.name}"?`))return;const previous=items;items=items.filter(i=>i.id!==id);if(!saveItems()){items=previous;return;}if(document.getElementById('edit-id').value===id)resetForm();showMessage('Item deleted.');render();}
form.addEventListener('submit',event=>{event.preventDefault();const name=document.getElementById('item-name').value.trim();const category=document.getElementById('item-category').value;const priceText=document.getElementById('item-price').value;const price=Number(priceText);const description=document.getElementById('item-description').value.trim();const available=document.getElementById('item-available').checked;const id=document.getElementById('edit-id').value;if(!name){showMessage('Enter an item name.','error');return;}if(!priceText||!Number.isFinite(price)||price<=0){showMessage('Enter a price greater than $0.','error');return;}const previous=items.map(item=>({...item}));if(id){const index=items.findIndex(item=>item.id===id);if(index<0){showMessage('Item no longer exists.','error');return;}items[index]={
    ...items[index],
    restaurantId: Number(document.getElementById('item-restaurant').value),
    name,
    category,
    price,
    description,
    available
};}else{items.push({
    id: Math.max(0, ...items.map(item => Number(item.id) || 0)) + 1,
    restaurantId: Number(document.getElementById('item-restaurant').value),
    name,
    category,
    price,
    description,
    available
});}if(!saveItems()){items=previous;return;}resetForm();showMessage(id?'Item updated successfully.':'Item added successfully.');render();});
document.getElementById('cancel-button').addEventListener('click',()=>{resetForm();showMessage('');});search.addEventListener('input',render);render();

function toggleAvailability(id){const item=items.find(i=>i.id===id);if(!item)return;item.available=!item.available;if(!saveItems()){item.available=!item.available;return;}showMessage(`${item.name} is now ${item.available?'available':'sold out'}.`);render();}
