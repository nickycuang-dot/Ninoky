const $ = id => document.getElementById(id);
const STORAGE_KEY = 'stocktrack_data_v1';
const seed = {
  products: [
    {id:'p1',code:'BRG001',name:'Mouse Wireless',category:'Elektronik',stock:25,min:5,price:85000},
    {id:'p2',code:'BRG002',name:'Keyboard Mechanical',category:'Elektronik',stock:12,min:5,price:275000},
    {id:'p3',code:'BRG003',name:'Monitor 24 Inch',category:'Elektronik',stock:0,min:2,price:1450000},
    {id:'p4',code:'BRG004',name:'Headset',category:'Aksesoris',stock:3,min:5,price:150000},
    {id:'p5',code:'BRG005',name:'Buku Catatan',category:'ATK',stock:40,min:10,price:12000}
  ],
  transactions: [
    {id:'t1',productId:'p1',name:'Mouse Wireless',type:'in',qty:25,note:'Stok awal',date:new Date(Date.now()-86400000*2).toISOString()},
    {id:'t2',productId:'p2',name:'Keyboard Mechanical',type:'in',qty:12,note:'Stok awal',date:new Date(Date.now()-86400000).toISOString()},
    {id:'t3',productId:'p4',name:'Headset',type:'out',qty:2,note:'Pemakaian',date:new Date().toISOString()}
  ]
};
let data;
try { data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || seed; } catch { data = seed; }
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => Number(n||0).toLocaleString('id-ID');
const dateFmt = d => new Date(d).toLocaleString('id-ID',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const statusOf = p => p.stock <= 0 ? 'out' : p.stock <= p.min ? 'low' : 'available';
const statusLabel = s => ({available:'Tersedia',low:'Menipis',out:'Habis'}[s]);
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2500)}
function showPage(name){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));$(name+'Page').classList.add('active');document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.page===name));$('pageTitle').textContent=({dashboard:'Dashboard',inventory:'Data Barang',transactions:'Stok Masuk / Keluar',reports:'Laporan'})[name];$('sidebar').classList.remove('open');render()}
document.querySelectorAll('.nav-link').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));
$('mobileMenu').onclick=()=>$('sidebar').classList.toggle('open');
$('today').textContent=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function render(){
 const products=data.products, tx=[...data.transactions].sort((a,b)=>new Date(b.date)-new Date(a.date));
 const units=products.reduce((s,p)=>s+Number(p.stock),0), low=products.filter(p=>statusOf(p)==='low').length, out=products.filter(p=>statusOf(p)==='out').length;
 $('totalProducts').textContent=fmt(products.length);$('totalUnits').textContent=fmt(units);$('lowStock').textContent=fmt(low);$('outStock').textContent=fmt(out);
 $('reportProducts').textContent=fmt(products.length);$('reportUnits').textContent=fmt(units);$('reportIn').textContent=fmt(tx.filter(t=>t.type==='in').length);$('reportOut').textContent=fmt(tx.filter(t=>t.type==='out').length);
 const alerts=products.filter(p=>statusOf(p)!=='available');
 $('alertTable').innerHTML=alerts.length?alerts.map(p=>`<tr><td><span class="product-name">${esc(p.name)}</span><br><span class="code">${esc(p.code)}</span></td><td>${esc(p.category)}</td><td><b>${fmt(p.stock)}</b></td><td><span class="status ${statusOf(p)}">${statusLabel(statusOf(p))}</span></td></tr>`).join(''):'<tr><td colspan="4" class="empty">Semua stok dalam kondisi aman 🎉</td></tr>';
 $('recentActivity').innerHTML=tx.slice(0,5).map(t=>`<div class="activity-item"><div class="activity-symbol ${t.type}">${t.type==='in'?'↓':'↑'}</div><div class="activity-info"><strong>${esc(t.name)}</strong><small>${dateFmt(t.date)} · ${t.type==='in'?'Stok masuk':'Stok keluar'}</small></div><div class="activity-qty">${t.type==='in'?'+':'−'}${fmt(t.qty)}</div></div>`).join('')||'<div class="empty">Belum ada transaksi.</div>';
 renderInventory();renderTransactions();renderCategories();
}
function renderInventory(){
 const q=$('searchInput').value.toLowerCase(),cat=$('categoryFilter').value,st=$('statusFilter').value;
 const cats=[...new Set(data.products.map(p=>p.category))].sort(),old=$('categoryFilter').value;
 $('categoryFilter').innerHTML='<option value="">Semua kategori</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');$('categoryFilter').value=cats.includes(old)?old:'';
 const list=data.products.filter(p=>(p.name.toLowerCase().includes(q)||p.code.toLowerCase().includes(q))&&(!cat||p.category===cat)&&(!st||statusOf(p)===st));
 $('inventoryTable').innerHTML=list.length?list.map(p=>`<tr><td class="code">${esc(p.code)}</td><td class="product-name">${esc(p.name)}</td><td>${esc(p.category)}</td><td><b>${fmt(p.stock)}</b></td><td>${fmt(p.min)}</td><td><span class="status ${statusOf(p)}">${statusLabel(statusOf(p))}</span></td><td><button class="action-btn" data-edit="${p.id}">Edit</button><button class="action-btn delete" data-delete="${p.id}">Hapus</button></td></tr>`).join(''):'<tr><td colspan="7" class="empty">Barang tidak ditemukan.</td></tr>';
 $('inventoryCount').textContent=`Menampilkan ${list.length} dari ${data.products.length} barang`;
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openModal(b.dataset.edit));document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>deleteProduct(b.dataset.delete));
}
function renderTransactions(){
 $('transactionProduct').innerHTML=data.products.map(p=>`<option value="${p.id}">${esc(p.code)} — ${esc(p.name)} (stok: ${p.stock})</option>`).join('');
 const tx=[...data.transactions].sort((a,b)=>new Date(b.date)-new Date(a.date));
 $('transactionTable').innerHTML=tx.length?tx.map(t=>`<tr><td>${dateFmt(t.date)}</td><td class="product-name">${esc(t.name)}</td><td><span class="status ${t.type==='in'?'available':'low'}">${t.type==='in'?'Masuk':'Keluar'}</span></td><td><b>${t.type==='in'?'+':'−'}${fmt(t.qty)}</b></td><td>${esc(t.note||'—')}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">Belum ada transaksi.</td></tr>';
}
function renderCategories(){
 const map={};data.products.forEach(p=>{map[p.category]=(map[p.category]||0)+Number(p.stock)});const entries=Object.entries(map).sort((a,b)=>b[1]-a[1]),max=Math.max(1,...entries.map(e=>e[1]));
 $('categoryReport').innerHTML=entries.length?entries.map(([name,val])=>`<div class="category-line"><span>${esc(name)}</span><div class="bar-track"><div class="bar-fill" style="width:${val/max*100}%"></div></div><span class="category-value">${fmt(val)}</span></div>`).join(''):'<div class="empty">Belum ada data kategori.</div>';
}
$('searchInput').addEventListener('input',renderInventory);$('categoryFilter').addEventListener('change',renderInventory);$('statusFilter').addEventListener('change',renderInventory);
function openModal(id){
 $('productForm').reset();$('editId').value='';$('productStock').value=0;$('productMinimum').value=5;$('modalTitle').textContent='Tambah Barang';
 if(id){const p=data.products.find(x=>x.id===id);if(!p)return;$('modalTitle').textContent='Edit Barang';$('editId').value=p.id;$('productCode').value=p.code;$('productName').value=p.name;$('productCategory').value=p.category;$('productStock').value=p.stock;$('productMinimum').value=p.min;$('productPrice').value=p.price||''}
 $('productModal').classList.add('show');
}
function closeModal(){$('productModal').classList.remove('show')}
$('addProduct').onclick=$('quickAdd').onclick=()=>openModal();$('closeModal').onclick=$('cancelModal').onclick=closeModal;
$('productModal').addEventListener('click',e=>{if(e.target===$('productModal'))closeModal()});
$('productForm').onsubmit=e=>{
 e.preventDefault();const id=$('editId').value,code=$('productCode').value.trim(),name=$('productName').value.trim();
 if(data.products.some(p=>p.code.toLowerCase()===code.toLowerCase()&&p.id!==id)){toast('Kode barang sudah digunakan.');return}
 const item={id:id||'p'+Date.now(),code,name,category:$('productCategory').value.trim(),stock:Number($('productStock').value),min:Number($('productMinimum').value),price:Number($('productPrice').value)||0};
 if(id){const index=data.products.findIndex(p=>p.id===id);data.products[index]=item}else{data.products.push(item);if(item.stock>0)data.transactions.push({id:'t'+Date.now(),productId:item.id,name:item.name,type:'in',qty:item.stock,note:'Stok awal',date:new Date().toISOString()})}
 save();closeModal();render();toast(id?'Data barang diperbarui.':'Barang berhasil ditambahkan.');
};
function deleteProduct(id){const p=data.products.find(x=>x.id===id);if(!p)return;if(!confirm(`Hapus barang "${p.name}"? Riwayat transaksi tetap disimpan.`))return;data.products=data.products.filter(x=>x.id!==id);save();render();toast('Barang dihapus.')}
$('transactionForm').onsubmit=e=>{
 e.preventDefault();const p=data.products.find(x=>x.id===$('transactionProduct').value),type=$('transactionType').value,qty=Number($('transactionQty').value),note=$('transactionNote').value.trim();
 if(!p||!Number.isInteger(qty)||qty<1){toast('Masukkan jumlah yang valid.');return}
 if(type==='out'&&qty>p.stock){toast('Stok tidak mencukupi.');return}
 p.stock+=type==='in'?qty:-qty;data.transactions.push({id:'t'+Date.now(),productId:p.id,name:p.name,type,qty,note,date:new Date().toISOString()});save();$('transactionForm').reset();render();toast('Transaksi berhasil disimpan.');
};
$('exportCsv').onclick=()=>{
 const rows=[['Kode','Nama Barang','Kategori','Stok','Batas Minimum','Harga Satuan','Status'],...data.products.map(p=>[p.code,p.name,p.category,p.stock,p.min,p.price,statusLabel(statusOf(p))])];
 const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');
 const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='laporan-stocktrack.csv';a.click();URL.revokeObjectURL(url);toast('Laporan CSV berhasil diekspor.');
};
save();render();
