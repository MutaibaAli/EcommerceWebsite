
const CART_KEY="ec_cart_v1";

function readCart(){ try{return JSON.parse(localStorage.getItem(CART_KEY))||[]}catch{return[]} }
function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartCount(); }
function addToCart(id, qty=1){ const c=readCart(); const f=c.find(i=>i.id===id); if(f) f.qty+=qty; else c.push({id,qty}); saveCart(c); alert("Added to cart!"); }
function removeFromCart(id){ saveCart(readCart().filter(i=>i.id!==id)); }
function setQty(id, qty){ const c=readCart(); const it=c.find(i=>i.id===id); if(it){ it.qty=Math.max(1,qty||1); saveCart(c);} }
function cartTotal(){ return readCart().reduce((s,i)=>{ const p=PRODUCTS.find(p=>p.id===i.id); return s+(p?.price||0)*i.qty; },0); }
function updateCartCount(){ const el=document.querySelector("[data-cart-count]"); if(!el) return; el.textContent = readCart().reduce((s,i)=>s+i.qty,0); }

function money(n){ return `$${n.toFixed(2)}` }
function stars(r){ const s='★★★★★☆☆☆☆☆'.slice(5-Math.round(r),10-Math.round(r)); return s; }

function cardHTML(p, link=false){
  return `<div class="card">
    <img src="${p.img}" alt="${p.title}">
    <div class="pad">
      <div class="row"><strong>${p.title}</strong><span class="pill">${p.category}</span></div>
      <div class="small">Rating: ${stars(p.rating)} ${p.rating.toFixed(1)}/5</div>
      <div class="row"><div class="price">${money(p.price)}</div>${link?`<a class="btn secondary" href="product.html?id=${p.id}">View</a>`:`<button class="btn" data-add="${p.id}">Add to Cart</button>`}</div>
    </div>
  </div>`;
}
function bindAdd(scope=document){ scope.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(Number(b.dataset.add),1))); }

// Navbar + hamburger
function initNav(){
  updateCartCount();
  const ham = document.querySelector(".hamburger");
  if(ham) ham.addEventListener("click", ()=> document.body.classList.toggle("mobile-open"));
  // mobile menu container (below navbar)
  let mm = document.querySelector(".mobile-menu");
  if(!mm){
    mm = document.createElement("div"); mm.className="mobile-menu container";
    mm.innerHTML = `<a href="index.html">Home</a>
    <a href="shop.html">Shop</a>
    <a href="about.html">About Us</a>
    <a href="contact.html">Contact</a>
    <a href="cart.html">Cart</a>
    <a href="checkout.html">Checkout</a>
    <button class="btn secondary" data-auth-open>Login / Sign Up</button>`;
    document.querySelector(".navbar").appendChild(mm);
  }
  // Ensure Auth trigger exists in desktop too
  const actions = document.querySelector(".nav-actions");
  if(actions && !actions.querySelector("[data-auth-open]")){
    const btn=document.createElement("button"); btn.className="btn secondary"; btn.setAttribute("data-auth-open",""); btn.textContent="Login / Sign Up"; actions.appendChild(btn);
  }
  ensureAuthModal(); wireAuthModal();
}

// Auth modal
function ensureAuthModal(){
  if(document.getElementById("authModal")) return;
  const div=document.createElement("div"); div.id="authModal"; div.className="modal"; div.innerHTML=`
    <div class="modal-card">
      <button class="modal-close" aria-label="Close">✕</button>
      <div class="tabs"><button class="tab active" data-tab="login">Login</button><button class="tab" data-tab="signup">Sign Up</button></div>
      <form id="loginForm" class="form active" novalidate>
        <h3>Login</h3>
        <label class="small">Email<input type="email" required placeholder="you@example.com"></label>
        <label class="small">Password<input type="password" required minlength="6" placeholder="••••••"></label>
        <button type="submit" class="btn">Login</button>
      </form>
      <form id="signupForm" class="form" novalidate>
        <h3>Sign Up</h3>
        <label class="small">Full Name<input type="text" required placeholder="John Doe"></label>
        <label class="small">Email<input type="email" required placeholder="you@example.com"></label>
        <label class="small">Password<input type="password" required minlength="6" placeholder="At least 6 characters"></label>
        <button type="submit" class="btn">Create Account</button>
      </form>
    </div>`;
  document.body.appendChild(div);
}
function wireAuthModal(){
  const modal=document.getElementById("authModal");
  const openers=document.querySelectorAll("[data-auth-open]");
  const close=()=>modal.classList.remove("show");
  const open=()=>modal.classList.add("show");
  const closeBtn=modal.querySelector(".modal-close");
  openers.forEach(b=>b.addEventListener("click",open));
  closeBtn.addEventListener("click",close);
  modal.addEventListener("click",(e)=>{ if(e.target===modal) close(); });
  const tabs=modal.querySelectorAll(".tab");
  const loginForm=modal.querySelector("#loginForm");
  const signupForm=modal.querySelector("#signupForm");
  tabs.forEach(t=>t.addEventListener("click",()=>{
    tabs.forEach(x=>x.classList.remove("active")); t.classList.add("active");
    const isLogin=t.dataset.tab==="login";
    loginForm.classList.toggle("active",isLogin);
    signupForm.classList.toggle("active",!isLogin);
  }));
  loginForm.addEventListener("submit",e=>{ e.preventDefault(); alert("Logged in "); close(); });
  signupForm.addEventListener("submit",e=>{ e.preventDefault(); alert("Account created (demo)"); close(); });
}

// Pages
function initHome(){
  const list=document.getElementById("featured");
  if(!list) return;
  const picks=PRODUCTS.slice(0,3);
  list.innerHTML=picks.map(p=>cardHTML(p)).join("");
  bindAdd(list);
}
function initShop(){
  const grid=document.getElementById("shop-grid"); if(!grid) return;
  const catSel=document.getElementById("filter-category");
  const sortSel=document.getElementById("sort-by");
  const priceSel=document.getElementById("filter-price");
  function render(){
    let items=[...PRODUCTS];
    const cat=catSel.value, price=priceSel.value, sort=sortSel.value;
    if(cat!=='All') items=items.filter(p=>p.category===cat);
    if(price!=='All'){
      const [a,b]=price.split('-');
      const min=Number(a), max=b.includes('+')?Infinity:Number(b);
      items=items.filter(p=>p.price>=min && p.price<=max);
    }
    if(sort==='price-asc') items.sort((a,b)=>a.price-b.price);
    if(sort==='price-desc') items.sort((a,b)=>b.price-a.price);
    if(sort==='rating-desc') items.sort((a,b)=>b.rating-a.rating);
    grid.innerHTML=items.map(p=>cardHTML(p,true)).join("");
  }
  [catSel,sortSel,priceSel].forEach(el=>el.addEventListener('change',render));
  render();
}
function initProduct(){
  const wrap=document.getElementById("product-detail"); if(!wrap) return;
  const id=Number(new URLSearchParams(location.search).get("id"))||2;
  const p=PRODUCTS.find(x=>x.id===id) || PRODUCTS[1];
  wrap.innerHTML=`
    <div class="grid" style="grid-template-columns:1.1fr .9fr">
      <div class="card"><img src="${p.img}" alt="${p.title}"><div class="pad small">Gallery: <span class="pill">1 image</span></div></div>
      <div class="card"><div class="pad">
        <h2 class="section-title" style="margin:0">${p.title}</h2>
        <div class="small">Category: ${p.category} • Rating: ${stars(p.rating)} ${p.rating.toFixed(1)}/5</div>
        <p class="small">Experience premium quality with ${p.title}. Shop the Latest Trends & Essentials</p>
        <div class="row"><div class="price">${money(p.price)}</div><span class="pill">In Stock</span></div>
        <div class="row"><label class="small">Quantity</label><input id="qty" type="number" min="1" value="1" style="max-width:100px"></div>
        <div class="row"><button class="btn" id="add-detail">Add to Cart</button><a class="btn secondary" href="cart.html">Go to Cart</a></div>
      </div></div>
    </div>`;
  document.getElementById("add-detail").addEventListener("click",()=>{
    const q=Number(document.getElementById("qty").value)||1; addToCart(p.id,q);
  });
}
function initCart(){
  const tbody=document.getElementById("cart-body"); if(!tbody) return;
  function render(){
    const cart=readCart();
    if(cart.length===0){ tbody.innerHTML=`<tr><td colspan="5" class="small">Your cart is empty.</td></tr>`; }
    else{
      tbody.innerHTML=cart.map(it=>{
        const p=PRODUCTS.find(x=>x.id===it.id);
        return `<tr>
          <td><img class="thumb" src="${p.img}" alt="${p.title}"></td>
          <td>${p.title}</td>
          <td><input type="number" min="1" value="${it.qty}" data-qty="${p.id}" style="max-width:80px"></td>
          <td>${money(p.price*it.qty)}</td>
          <td><button class="btn secondary" data-remove="${p.id}">Remove</button></td>
        </tr>`;
      }).join("");
    }
    document.getElementById("cart-total").textContent=money(cartTotal());
    tbody.querySelectorAll("[data-qty]").forEach(i=>i.addEventListener("change",()=>{ setQty(Number(i.dataset.qty), Number(i.value)); render(); }));
    tbody.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{ removeFromCart(Number(b.dataset.remove)); render(); }));
  }
  render();
}
function initCheckout(){
  const form=document.getElementById("checkout-form"); if(!form) return;
  document.getElementById("pay-total").textContent = money(cartTotal());
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(readCart().length===0){ alert("Your cart is empty."); return; }
    const data=Object.fromEntries(new FormData(form).entries());
    localStorage.removeItem(CART_KEY); updateCartCount();
    alert(`Order placed!\nThank you, ${data.fullname}.\nA confirmation will be sent to ${data.email}.`);
    location.href="index.html";
  });
}

document.addEventListener("DOMContentLoaded",()=>{
  initNav();
  const page=document.body.dataset.page;
  if(page==='home') initHome();
  if(page==='shop') initShop();
  if(page==='product') initProduct();
  if(page==='cart') initCart();
  if(page==='checkout') initCheckout();
});
