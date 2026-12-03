(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = "gullyDashProfileV1";
  const ACCOUNTS_KEY = "gullyDashAccountsV1";
  const ACTIVE_ACCOUNT_KEY = "gullyDashActiveAccountV1";
  const defaultProfile = {
    name: "Guest runner", city: "", email: "", password: "", coins: 0, bestScore: 0,
    sound: true, base: "boy", ownedCharacters: ["gully-kid"], equippedCharacter: "gully-kid",
    ownedItems: ["tee", "shorts", "sneakers", "none"], equippedItems: {tops:"tee",bottoms:"shorts",shoes:"sneakers",headwear:"none",extras:"none"},
    dailyClaimDate: "", localScores: []
  };
  const accounts = loadAccounts();
  let profile = loadProfile();
  function loadAccounts() {
    try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "{}") || {}; }
    catch (error) { console.error("Could not load saved Gully Dash accounts.", error); return {}; }
  }
  function loadProfile() {
    try {
      const activeEmail = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
      const saved = activeEmail && accounts[activeEmail] ? accounts[activeEmail].profile : JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return { ...defaultProfile, ...saved, equippedItems: { ...defaultProfile.equippedItems, ...(saved.equippedItems || {}) } };
    }
    catch (error) { console.error("Could not load the saved Gully Dash profile.", error); return { ...defaultProfile }; }
  }
  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      if (profile.email) {
        if (accounts[profile.email]) accounts[profile.email].profile = profile;
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
        localStorage.setItem(ACTIVE_ACCOUNT_KEY, profile.email);
      }
    }
    catch (error) { console.error("Could not save the Gully Dash profile.", error); showToast("Couldn't save your profile on this device."); }
    refreshProfileUI();
  }
  function refreshProfileUI() {
    $("#sideName").textContent = profile.name || "Guest runner";
    $("#sideCity").textContent = profile.city || "Add your neighborhood";
    $("#coinBalance").textContent = profile.coins;
    $("#homeCoins").innerHTML = `${profile.coins} <i>coins</i>`;
    $("#wardrobeCoins").textContent = profile.coins;
    $("#shopCoins").textContent = profile.coins;
    $("#bestScore").innerHTML = `${profile.bestScore} <i>pts</i>`;
    $("#homeArea").textContent = profile.city || "Set your area";
    $("#dailyButton").querySelector("small").textContent = profile.dailyClaimDate === new Date().toLocaleDateString() ? "Come back tomorrow" : "Tap to collect!";
    $("#soundToggle").classList.toggle("off", !profile.sound);
    $("#soundLabel").textContent = profile.sound ? "Sound on" : "Sound off";
    $("#authButton").innerHTML = profile.email ? "My profile <span>✎</span>" : "Sign in <span>→</span>";
    $("#avatarName").textContent = profile.name === "Guest runner" ? "Gully superstar" : profile.name;
    $("#avatarFace").textContent = profile.base === "girl" ? "👧🏽" : "🧒🏽";
    $("#avatarOutfit").textContent = itemById(profile.equippedItems.tops)?.emoji || "👕";
    $("#avatarHat").textContent = itemById(profile.equippedItems.headwear)?.emoji === "—" ? "" : itemById(profile.equippedItems.headwear)?.emoji || "";
    $("#avatarShoes").textContent = itemById(profile.equippedItems.shoes)?.emoji || "👟";
    $("#avatarBottom").textContent = itemById(profile.equippedItems.bottoms)?.emoji || "🩳";
    const extra=itemById(profile.equippedItems.extras)?.emoji;
    $("#avatarExtra").textContent = extra === "—" ? "" : extra || "";
    $("#avatarDisplay").dataset.character = characterById(profile.equippedCharacter)?.emoji || "🧒🏽";
    $$(".base-choice").forEach(button => button.classList.toggle("active", button.dataset.base === profile.base));
    renderCharacters();
    renderLeaderboard(currentBoard);
  }
  const categories = {
    tops: [
      {id:"tee",name:"Gully tee",emoji:"👕",price:0},{id:"hoodie",name:"Cozy hoodie",emoji:"🧥",price:120},
      {id:"kurta",name:"Festive kurta",emoji:"🥻",price:180},{id:"jersey",name:"Cricket jersey",emoji:"🏏",price:150},
      {id:"jacket",name:"Cool jacket",emoji:"🦺",price:230},{id:"festive",name:"Festive fit",emoji:"🎽",price:260},
      {id:"raincoat",name:"Monsoon pop",emoji:"🌈",price:200},{id:"super",name:"Super dash cape",emoji:"🦸",price:350}
    ],
    headwear: [
      {id:"none",name:"No hat",emoji:"—",price:0},{id:"cap",name:"Sunny cap",emoji:"🧢",price:80},
      {id:"turban",name:"Colorful pagri",emoji:"👳",price:150},{id:"crown",name:"Gully crown",emoji:"👑",price:260},
      {id:"helmet",name:"Cricket helmet",emoji:"⛑️",price:180},{id:"bucket",name:"Bucket hat",emoji:"👒",price:120}
    ],
    bottoms: [
      {id:"shorts",name:"Comfy shorts",emoji:"🩳",price:0},{id:"jeans",name:"Denim dashers",emoji:"👖",price:120},
      {id:"dhoti",name:"Festive dhoti",emoji:"🥻",price:170},{id:"track",name:"Track pants",emoji:"👖",price:140}
    ],
    shoes: [
      {id:"sneakers",name:"Fast sneakers",emoji:"👟",price:0},{id:"boots",name:"Dash boots",emoji:"🥾",price:170},
      {id:"color",name:"Rainbow kicks",emoji:"👞",price:200},{id:"slides",name:"Super slides",emoji:"🩴",price:110}
    ],
    extras: [
      {id:"none",name:"No extras",emoji:"—",price:0},{id:"shades",name:"Sunny shades",emoji:"🕶️",price:100},
      {id:"whistle",name:"Lucky whistle",emoji:"📿",price:90},{id:"backpack",name:"Snack pack",emoji:"🎒",price:150},
      {id:"cricket",name:"Cricket bat",emoji:"🏏",price:180},{id:"stars",name:"Star sparkle",emoji:"✨",price:220}
    ]
  };
  const characters = [
    {id:"gully-kid",name:"Gully Kid",emoji:"🧒🏽",tag:"The cheerful dash champ",price:0},
    {id:"chai-bhai",name:"Chai Bhai",emoji:"🧔🏽",tag:"The mustachioed shopkeeper",price:350},
    {id:"kid-cop",name:"Captain Courage",emoji:"👮🏽‍♀️",tag:"The bravest kid-cop around",price:420},
    {id:"snack-squad",name:"Munch & Momo",emoji:"🍱",tag:"The snack-loving duo",price:500},
    {id:"professor",name:"Professor Puzzler",emoji:"🧑🏽‍🏫",tag:"A witty whiz with a plan",price:460},
    {id:"cricket-star",name:"Gully Sixer",emoji:"🏏",tag:"Street-cricket superstar",price:390},
    {id:"gadget-kid",name:"Gizmo Genius",emoji:"🤖",tag:"Gadget kid from tomorrow",price:520},
    {id:"patang-pro",name:"Patang Pro",emoji:"🪁",tag:"A kite-flying action ace",price:440}
  ];
  function itemById(id) { return Object.values(categories).flat().find(item => item.id === id); }
  function characterById(id) { return characters.find(character => character.id === id); }
  let activeCategory = "tops";
  let currentBoard = "global";

  function renderWardrobe() {
    const container = $("#wardrobeItems");
    container.innerHTML = "";
    categories[activeCategory].forEach(item => {
      const owned = profile.ownedItems.includes(item.id);
      const selected = profile.equippedItems[activeCategory] === item.id;
      const button = document.createElement("button");
      button.className = `wardrobe-item ${owned ? "owned" : ""} ${selected ? "selected" : ""}`;
      button.innerHTML = `<span class="item-emoji">${item.emoji}</span><small>${item.name}</small>${owned ? "" : `<span class="item-price">🪙 ${item.price}</span>`}`;
      button.addEventListener("click", () => {
        if (!owned) { if (!spendCoins(item.price)) return; profile.ownedItems.push(item.id); }
        profile.equippedItems[activeCategory] = item.id;
        saveProfile(); renderWardrobe(); showToast(owned ? `${item.name} selected!` : `${item.name} unlocked and equipped!`);
      });
      container.append(button);
    });
  }
  function renderCharacters() {
    const grid = $("#characterGrid");
    if (grid) {
      grid.innerHTML = "";
      characters.forEach(character => {
        const owned = profile.ownedCharacters.includes(character.id);
        const equipped = profile.equippedCharacter === character.id;
        const card = document.createElement("article");
        card.className = "character-card";
        const actionText = equipped ? "✓ YOUR RUNNER" : owned ? "EQUIP THIS PAL" : `🪙 ${character.price} · UNLOCK`;
        card.innerHTML = `<div class="character-portrait">${character.emoji}</div><h3>${character.name}</h3><p>${character.tag}</p><button class="character-action ${equipped ? "equipped" : owned ? "owned" : ""}">${actionText}</button>`;
        $(".character-action", card).addEventListener("click", () => {
          if (!owned) { if (!spendCoins(character.price)) return; profile.ownedCharacters.push(character.id); }
          profile.equippedCharacter = character.id; saveProfile(); showToast(`${character.name} is ready to dash!`);
        });
        grid.append(card);
      });
    }
    const mini = $("#miniCharacters");
    if (mini) mini.innerHTML = characters.slice(1,5).map(character => `<div class="mini-character"><span>${character.emoji}</span><strong>${character.name}</strong><small>${character.tag}</small></div>`).join("");
  }
  function demoScores() {
    const area = (profile.city || "Mumbai").split(",")[0];
    return [
      {name:"Mili Sparkle",city:area,avatar:"👧🏽",score:4820},
      {name:"Aarav Dash",city:"Pune",avatar:"🧒🏽",score:3910},
      {name:"Tara Twirl",city:area,avatar:"👧🏻",score:3280},
      {name:"Kabir Kite",city:"Jaipur",avatar:"🧒🏻",score:2760},
      {name:"Chiku Champ",city:"Delhi",avatar:"👦🏽",score:2140}
    ];
  }
  function renderLeaderboard(board) {
    const list = $("#leaderboardList");
    if (!list) return;
    const live = profile.localScores || [];
    let scores = board === "local" ? [...demoScores().filter(row => row.city.toLowerCase() === (profile.city || "").split(",")[0].toLowerCase()), ...live] : [...demoScores(), ...live];
    scores.sort((a,b) => b.score - a.score);
    if (!profile.email && profile.bestScore) scores.push({name:profile.name,city:profile.city || "Your neighborhood",avatar:"🧒🏽",score:profile.bestScore,isYou:true});
    scores.sort((a,b) => b.score-a.score);
    if (board === "local" && !profile.city) {
      $("#leaderboardLocation").textContent = "Add your city or neighborhood to see nearby runners.";
      list.innerHTML = `<div class="empty-leaderboard">📍<strong>Your gully's leaderboard is ready!</strong><small>Set your area in your profile to find nearby runners.</small><button class="text-button" id="leaderAreaButton">ADD YOUR AREA →</button></div>`;
      $("#leaderAreaButton")?.addEventListener("click", openProfile);
      return;
    }
    $("#leaderboardLocation").textContent = board === "local" ? `🏘️ Sample runners around ${profile.city.split(",")[0]}` : "Sample global runners · live sync needs a game server.";
    if (board === "local") scores = scores.filter(row => row.city.toLowerCase() === profile.city.split(",")[0].toLowerCase());
    if (!navigator.onLine && board === "local") scores = [];
    list.innerHTML = scores.length ? scores.slice(0,7).map((row,index) => `<div class="leader-row"><span class="leader-rank ${index===0?"gold":""}">${index===0?"🥇":index===1?"🥈":index===2?"🥉":`#${index+1}`}</span><span class="leader-avatar">${row.avatar}</span><span class="leader-details"><strong>${escapeHTML(row.name)} ${row.isYou?'<i class="you-tag">YOU</i>':""}</strong><small>${escapeHTML(row.city)}</small></span><span class="leader-score">${row.score.toLocaleString()} pts</span></div>`).join("") : `<div class="empty-leaderboard">📡<strong>Connect to see who's dashing nearby!</strong><small>Your neighborhood leaderboard updates when you're online.</small></div>`;
  }
  function escapeHTML(value) { return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char])); }
  function spendCoins(price) {
    if (profile.coins < price) { showToast(`You need ${price - profile.coins} more coins. Collect some on your next dash!`); return false; }
    profile.coins -= price; return true;
  }
  function showToast(message) {
    const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
    clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function navigate(page) {
    $$(".page").forEach(section => section.classList.toggle("active", section.id === `page-${page}`));
    $$(".nav-link").forEach(button => button.classList.toggle("active", button.dataset.page === page));
    const copy = {home:["☀️","A fresh day on the gully!"],wardrobe:["👕","Make the gully runway yours!"],shop:["🛍️","Meet your new favorite dash buddy!"],leaderboard:["🏆","Big cheers for every runner!"]}[page] || ["☀️","A fresh day on the gully!"];
    $("#crumbIcon").textContent = copy[0]; $("#crumbText").textContent = copy[1];
    if (page === "wardrobe") renderWardrobe();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  $$("[data-page]").forEach(button => button.addEventListener("click", event => { event.preventDefault(); navigate(button.dataset.page); }));
  $$(".wardrobe-tab").forEach(button => button.addEventListener("click", () => {
    activeCategory = button.dataset.category; $$(".wardrobe-tab").forEach(tab => tab.classList.toggle("active", tab === button)); renderWardrobe();
  }));
  $$(".base-choice").forEach(button => button.addEventListener("click", () => { profile.base = button.dataset.base; saveProfile(); }));
  $$(".leaderboard-tab").forEach(button => button.addEventListener("click", () => {
    currentBoard = button.dataset.board; $$(".leaderboard-tab").forEach(tab => tab.classList.toggle("active",tab===button)); renderLeaderboard(currentBoard);
  }));
  $("#soundToggle").addEventListener("click", () => { profile.sound = !profile.sound; saveProfile(); });
  $("#profileButton").addEventListener("click", openProfile);
  $("#authButton").addEventListener("click", openProfile);
  $("#setAreaButton").addEventListener("click", openProfile);
  $("#walletButton").addEventListener("click", () => navigate("shop"));
  $("#shopCoinPlus").addEventListener("click", () => navigate("shop"));
  let authMode = "signup";
  function openProfile() {
    if (profile.email) {
      openModal({emoji:"🧒🏽",eyebrow:"YOUR SAVED RUNNER PROFILE",title:`Hello, ${profile.name}!`,description:`${profile.email}${profile.city ? ` · ${profile.city}` : ""}`,html:`<div class="modal-ad">🏆 Best dash: ${profile.bestScore.toLocaleString()} points<br>🪙 Wallet: ${profile.coins} coins<br>🔒 Your profile is saved on this device.</div><button class="modal-primary" id="editProfile">EDIT MY PROFILE</button><button class="modal-switch" id="signOut">Sign out of this device</button>`});
      $("#editProfile").addEventListener("click", () => { authMode="edit"; renderAuthForm(); });
      $("#signOut").addEventListener("click", () => { localStorage.removeItem(ACTIVE_ACCOUNT_KEY);profile={...defaultProfile};saveProfile();closeModal();showToast("Signed out. Your saved profile is safe on this device."); });
    } else { authMode = "signup"; renderAuthForm(); }
  }
  function renderAuthForm() {
    const isSignup = authMode === "signup";
    openModal({emoji:"🧒🏽",eyebrow:"YOUR GULLY PROFILE",title:isSignup?"Welcome to the gully!":authMode==="signin"?"Welcome back, runner!":"Edit your runner profile",description:isSignup?"Create a profile to save your adventures, coin wallet, and neighborhood ranks.":"Your account stays safely saved on this device.",html:`<form id="profileForm" class="form-fields">${isSignup||authMode==="edit"?`<label>Your runner name<input name="name" maxlength="24" required value="${escapeHTML(profile.name === "Guest runner" ? "" : profile.name)}" placeholder="e.g. Chiku Champ"></label>`:""}<label>Email address<input name="email" type="email" required value="${escapeHTML(profile.email)}" placeholder="you@example.com" ${authMode==="edit"?"readonly":""}></label>${isSignup?`<label>Create a password<input name="password" type="password" required minlength="6" placeholder="At least 6 characters"></label>`:authMode==="signin"?`<label>Password<input name="password" type="password" required minlength="6" placeholder="Your password"></label>`:""}${isSignup||authMode==="edit"?`<label>City or neighborhood<input name="city" maxlength="40" value="${escapeHTML(profile.city)}" placeholder="e.g. Bandra, Mumbai"></label>`:""}<button class="modal-primary" type="submit">${isSignup?"CREATE MY FREE PROFILE":authMode==="signin"?"SIGN IN":"SAVE PROFILE"}</button></form>${authMode!=="edit"?`<button class="modal-switch" id="authSwitch">${isSignup?"Already have a profile? Sign in":"New to the gully? Create a profile"}</button>`:`<button class="modal-switch" id="authSwitch">Back to my profile</button>`}<button class="modal-switch" id="guestContinue">Maybe later — keep playing as guest</button><div class="modal-note">Demo accounts and progress are saved on this device only. Use a unique password; this is not a secure production login.</div>`});
    $("#profileForm").addEventListener("submit", async event => {
      event.preventDefault(); const data = new FormData(event.currentTarget);
      const email = String(data.get("email")).trim().toLowerCase();
      const password = String(data.get("password") || "");
      if (authMode === "signup") {
        if (accounts[email]) { showToast("That email already has a profile here. Try signing in."); return; }
        try { const credential=await createCredential(password);accounts[email] = {...credential,profile:{...defaultProfile,name:String(data.get("name")).trim(),email,city:String(data.get("city")).trim()}}; }
        catch (error) { console.error("Could not create account credentials.",error);showToast("Secure sign-in is unavailable in this browser.");return; }
        profile=accounts[email].profile;
      } else if (authMode === "signin") {
        const account=accounts[email];
        if (!account) { showToast("No saved profile found for that email on this device.");return; }
        try { if(!await verifyCredential(password,account)){showToast("That password doesn't match this saved profile.");return;} }
        catch(error){console.error("Could not verify account credentials.",error);showToast("Secure sign-in is unavailable in this browser.");return;}
        profile={...defaultProfile,...account.profile,equippedItems:{...defaultProfile.equippedItems,...account.profile.equippedItems}};
      } else {
        profile.name=String(data.get("name")).trim();profile.city=String(data.get("city")).trim();
      }
      saveProfile();closeModal();showToast(`Welcome to the gully, ${profile.name}!`);
    });
    $("#authSwitch").addEventListener("click",()=>{authMode=authMode==="edit"?"profile":authMode==="signup"?"signin":"signup";if(authMode==="profile"){closeModal();openProfile()}else renderAuthForm()});
    $("#guestContinue").addEventListener("click",closeModal);
  }
  async function derivePasswordHash(password,salt) {
    if (!window.crypto?.subtle) throw new Error("Web Crypto is unavailable.");
    const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
    const bytes=await crypto.subtle.deriveBits({name:"PBKDF2",salt:Uint8Array.from(salt.match(/.{2}/g),part=>parseInt(part,16)),iterations:150000,hash:"SHA-256"},key,256);
    return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,"0")).join("");
  }
  async function createCredential(password){const salt=[...crypto.getRandomValues(new Uint8Array(16))].map(byte=>byte.toString(16).padStart(2,"0")).join("");return{salt,passwordHash:await derivePasswordHash(password,salt)}}
  async function verifyCredential(password,account){const hash=await derivePasswordHash(password,account.salt);let mismatch=hash.length^account.passwordHash.length;for(let i=0;i<Math.min(hash.length,account.passwordHash.length);i++)mismatch|=hash.charCodeAt(i)^account.passwordHash.charCodeAt(i);return mismatch===0}

  const backdrop = $("#modalBackdrop");
  function openModal({emoji="✨",eyebrow="GULLY DASH",title,description,html}) {
    $("#modalEmoji").textContent=emoji;$("#modalEyebrow").textContent=eyebrow;$("#modalTitle").textContent=title;$("#modalDescription").textContent=description;$("#modalBody").innerHTML=html;backdrop.classList.remove("hidden");
  }
  function closeModal(){if(game.state==="booster-ad"){game.state="running";game.last=performance.now();if(!raf)raf=requestAnimationFrame(drawScene)}if(game.pendingRevive)cancelReviveAd();backdrop.classList.add("hidden")}
  $("#modalClose").addEventListener("click",closeModal);
  backdrop.addEventListener("click",event=>{if(event.target===backdrop)closeModal()});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"){closeModal();if(game.state!=="idle")game.pause()}});

  function updateNetwork() {
    const online = navigator.onLine;
    const pill=$(".network-pill");pill.classList.toggle("online",online);
    $("#networkText").textContent=online?"You're online":"You're offline";
    $("#bannerConnect").textContent=online?"DATA CONNECTED ✓":"TURN ON DATA →";
    $("#leaderConnect").textContent=online?"SAMPLE RANKS · PREVIEW":"CONNECT TO DATA →";
    $("#gameBannerConnect").textContent=online?"DATA CONNECTED ✓":"TURN ON DATA →";
    $("#homeAdSlot").classList.toggle("hidden",!online);
    $("#homePromoMessage").classList.toggle("hidden",online);
    $("#homeBanner").querySelector(".banner-star").classList.toggle("hidden",online);
    $("#bannerConnect").classList.toggle("hidden",online);
    if(game.state==="over"){
      if(!online&&game.pendingRevive)closeModal();
      $("#offlinePrompt").classList.toggle("hidden",online);
      $("#reviveButton").disabled=game.revives<=0||!online;
      $("#reviveButton").textContent=game.revives<=0?"NO REVIVES LEFT THIS RUN":online?"▶ WATCH A 15-SECOND AD & REVIVE":"📡 TURN ON DATA TO REVIVE";
      setGameBannerMode(online);
    }
    renderLeaderboard(currentBoard);
  }
  function setGameBannerMode(online){
    $("#gameAdSlot").classList.toggle("hidden",!online);
    $("#gamePromoMessage").classList.toggle("hidden",online);
    $("#gameBannerConnect").classList.toggle("hidden",online);
    $("#gameBannerIcon").classList.toggle("hidden",online);
    $("#gameAdLabel").classList.toggle("hidden",online);
  }
  window.addEventListener("online",updateNetwork);window.addEventListener("offline",updateNetwork);
  [$("#bannerConnect"),$("#leaderConnect"),$("#gameBannerConnect")].forEach(button=>button.addEventListener("click",()=>showToast(navigator.onLine?"You're connected! Live rank syncing needs a game server.":"Open your device settings to turn on Wi-Fi or mobile data.")));
  $("#dailyButton").addEventListener("click",()=>{
    const today=new Date().toLocaleDateString();
    if(profile.dailyClaimDate===today){showToast("Your daily surprise has already been collected. Come back tomorrow!");return}
    profile.dailyClaimDate=today;profile.coins+=50;saveProfile();showToast("Surprise! 50 shiny coins for your wallet! 🪙");
  });
  $$(".coin-pack").forEach(button=>button.addEventListener("click",()=>{
    const amount=Number(button.dataset.pack);
    openModal({emoji:"🪙",eyebrow:"COIN STORE · DEMO CHECKOUT",title:"A little coin treasure?",description:`Get ${amount.toLocaleString()} coins to unlock characters and outfits.`,html:`<div class="modal-ad">🔒 <strong>Demo payment checkout</strong>This prototype does not process payments. A real checkout provider can be securely connected here.</div><button class="modal-primary" id="demoPurchase">TRY DEMO: ADD ${amount.toLocaleString()} COINS</button><div class="modal-note">No real money will be charged.</div>`});
    $("#demoPurchase").addEventListener("click",()=>{profile.coins+=amount;saveProfile();closeModal();showToast(`${amount.toLocaleString()} demo coins added!`)});
  }));
  $("#rewardCoins").addEventListener("click",()=>{
    if(!navigator.onLine){showToast("📡 Turn on data for rewarded-ad coin bonuses.");return}
    openModal({emoji:"🎬",eyebrow:"REWARDED AD · DEMO PLACEHOLDER",title:"A little bonus for your wallet!",description:"Watch a rewarded ad to earn 40 coins. Ads are only available while you're online.",html:`<div class="modal-ad">Adsterra / Monetag rewarded-ad integration placeholder.<strong>No external ads are loaded in this demo.</strong></div><button class="modal-primary" id="claimAdCoins">DEMO: CLAIM 40 BONUS COINS</button>`});
    $("#claimAdCoins").addEventListener("click",()=>{profile.coins+=40;saveProfile();closeModal();showToast("40 bonus coins added to your wallet! 🪙")});
  });

  const canvas=$("#gameCanvas"),ctx=canvas.getContext("2d");
  const game={state:"idle",lane:1,targetLane:1,score:0,coins:0,creditedCoins:0,distance:0,speed:1,obstacles:[],pickups:[],last:0,spawn:0,pickupSpawn:0,playerY:0,jumpTime:0,slideTime:0,revives:2,protection:0,magnet:0,multiplier:0,shield:0,invuln:0,animation:0,introTime:0,adTimer:null,pendingRevive:false};
  let audioContext=null;
  function playSfx(kind){
    if(!profile.sound)return;
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
    audioContext ||= new Audio();
    if(audioContext.state==="suspended")audioContext.resume();
    const notes={coin:[880,.09],jump:[520,.12],power:[660,.18],caught:[180,.3]};
    const [frequency,duration]=notes[kind]||notes.power,oscillator=audioContext.createOscillator(),gain=audioContext.createGain();
    oscillator.type=kind==="caught"?"triangle":"sine";oscillator.frequency.setValueAtTime(frequency,audioContext.currentTime);
    if(kind==="coin")oscillator.frequency.exponentialRampToValueAtTime(1320,audioContext.currentTime+duration);
    gain.gain.setValueAtTime(.055,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);
    oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start();oscillator.stop(audioContext.currentTime+duration);
  }
  let width=0,height=0,raf=0;
  function resizeCanvas(){const ratio=Math.min(window.devicePixelRatio||1,2);width=window.innerWidth;height=window.innerHeight;canvas.width=Math.floor(width*ratio);canvas.height=Math.floor(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)}
  window.addEventListener("resize",resizeCanvas);resizeCanvas();
  function setGameOverlay(id){["introOverlay","pauseOverlay","caughtOverlay"].forEach(overlay=>$("#"+overlay).classList.toggle("hidden",overlay!==id))}
  function openGame(){const screen=$("#gameScreen");screen.classList.add("active");screen.setAttribute("aria-hidden","false");game.state="ready";game.lane=1;game.targetLane=1;game.obstacles=[];game.pickups=[];game.distance=0;game.score=0;game.coins=0;game.creditedCoins=0;game.speed=1;game.revives=2;game.invuln=0;game.protection=0;game.magnet=0;game.multiplier=0;game.shield=0;$("#runScore").textContent="0";$("#runCoins").textContent="0";$("#gameAdBanner").classList.add("hidden");$("#adSlot").hidden=true;setGameOverlay("introOverlay");if(!raf)raf=requestAnimationFrame(drawScene)}
  function startRun(){game.state="intro";game.introTime=0;game.last=performance.now();game.lane=1;game.targetLane=1;$("#gameAdBanner").classList.add("hidden");setGameOverlay("");}
  function pauseGame(){if(game.state!=="running")return;game.state="paused";setGameOverlay("pauseOverlay")}
  function resumeGame(){if(game.state!=="paused")return;game.state="running";game.last=performance.now();setGameOverlay("")}
  function exitGame(){clearTimeout(game.adTimer);game.state="idle";$("#gameScreen").classList.remove("active");$("#gameScreen").setAttribute("aria-hidden","true");if(raf){cancelAnimationFrame(raf);raf=0}navigate("home")}
  function shiftLane(direction){if(game.state==="running")game.targetLane=Math.max(0,Math.min(2,game.targetLane+direction))}
  function jumpOrSlide(type){if(game.state!=="running")return;if(type==="jump"&&game.slideTime<=0){game.jumpTime=.76;playSfx("jump")}if(type==="slide"&&game.jumpTime<=0)game.slideTime=.62}
  function showCaught(){game.state="over";playSfx("caught");game.invuln=0;const score=Math.floor(game.score);$("#finalScore").textContent=score.toLocaleString();$("#finalCoins").textContent=game.coins;$("#caughtTitle").textContent=score>0?"What a dash!":"Ready, set, try again!";$("#caughtDescription").textContent=score>0?"Inspector Whistle almost needs a rest after that chase!":"Every gully legend starts with a first run.";$("#caughtEmoji").textContent=score>0?"😵‍💫":"🏃";$("#reviveCount").textContent=`${game.revives}/2`;$("#revivesLeft").textContent=`${game.revives} revive${game.revives===1?"":"s"} left this run`;$("#reviveButton").disabled=game.revives<=0||!navigator.onLine;$("#reviveButton").textContent=game.revives<=0?"NO REVIVES LEFT THIS RUN":!navigator.onLine?"📡 TURN ON DATA TO REVIVE":"▶ WATCH A 15-SECOND AD & REVIVE";$("#reviveFoot").textContent=game.revives<=0?"Dash again for two more chances!":"Clear the track & get a 3-second head start!";$("#reviveBox").classList.toggle("hidden",game.revives<=0);$("#offlinePrompt").classList.toggle("hidden",navigator.onLine);setGameBannerMode(navigator.onLine);$("#gameAdBanner").classList.remove("hidden");setGameOverlay("caughtOverlay");profile.bestScore=Math.max(profile.bestScore,score);profile.coins+=game.coins-game.creditedCoins;game.creditedCoins=game.coins;if(profile.city){const area=profile.city.split(",")[0].trim(),existing=profile.localScores.find(row=>row.email===profile.email&&String(row.city||"").toLowerCase()===area.toLowerCase());if(existing)existing.score=Math.max(existing.score,score);else profile.localScores.push({email:profile.email,name:profile.name,city:area,avatar:profile.base==="girl"?"👧🏽":"🧒🏽",score})}saveProfile();}
  function revive(){if(game.state!=="over"||game.revives<=0||!navigator.onLine)return;game.revives--;game.pendingRevive=true;$("#reviveButton").disabled=true;$("#reviveButton").textContent="▶ AD PLAYING · 15";let remaining=15;$("#adSlot").hidden=false;openModal({emoji:"📺",eyebrow:"REWARDED AD · DEMO PLACEHOLDER",title:"A little break, then dash!",description:"This 15-second countdown is a demo. A live game must wait for an ad provider to confirm a completed rewarded ad.",html:`<div class="modal-ad">Adsterra / Monetag rewarded-ad integration placeholder.<strong id="adCountdown">15 seconds</strong>The revive is granted when the demo countdown finishes.</div><button class="modal-switch" id="cancelAd">Cancel</button>`});
    const ticker=()=>{remaining--;$("#adCountdown").textContent=`${remaining} seconds`;$("#reviveButton").textContent=`▶ AD PLAYING · ${remaining}`;if(remaining<=0){clearInterval(game.adTimer);completeRevive()}};game.adTimer=setInterval(ticker,1000);
    $("#cancelAd").addEventListener("click",closeModal);
  }
  function cancelReviveAd(){clearInterval(game.adTimer);game.pendingRevive=false;game.revives++;$("#reviveButton").disabled=false;$("#reviveButton").textContent="▶ WATCH A 15-SECOND AD & REVIVE";$("#reviveCount").textContent=`${game.revives}/2`;$("#revivesLeft").textContent=`${game.revives} revives left this run`;$("#adSlot").hidden=true}
  function completeRevive(){if(game.state!=="over"||!game.pendingRevive)return;clearInterval(game.adTimer);game.pendingRevive=false;closeModal();$("#adSlot").hidden=true;game.state="running";game.obstacles=[];game.invuln=3;game.protection=3;game.distance+=300;game.last=performance.now();$("#reviveButton").disabled=false;setGameOverlay("");showToast("You're back! Clear track, 3-second head start! 💛")}
  $("#reviveButton").addEventListener("click",revive);
  $("#playButton").addEventListener("click",openGame);$("#startRun").addEventListener("click",startRun);
  $("#exitGame").addEventListener("click",exitGame);$("#pauseButton").addEventListener("click",pauseGame);
  $("#resumeRun").addEventListener("click",resumeGame);$("#pauseQuit").addEventListener("click",exitGame);
  $("#runAgain").addEventListener("click",openGame);$("#homeFromGame").addEventListener("click",exitGame);
  document.addEventListener("keydown",event=>{
    if(!$("#gameScreen").classList.contains("active")||["INPUT","TEXTAREA"].includes(event.target.tagName))return;
    if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"," "].includes(event.key))event.preventDefault();
    if(event.key==="ArrowLeft"||event.key==="a"||event.key==="A")shiftLane(-1);
    else if(event.key==="ArrowRight"||event.key==="d"||event.key==="D")shiftLane(1);
    else if(event.key==="ArrowUp"||event.key==="w"||event.key==="W"||event.key===" ")jumpOrSlide("jump");
    else if(event.key==="ArrowDown"||event.key==="s"||event.key==="S")jumpOrSlide("slide");
    else if(event.key==="Escape")pauseGame();
  });
  let touchStart=null;
  canvas.addEventListener("touchstart",event=>{const touch=event.changedTouches[0];touchStart={x:touch.clientX,y:touch.clientY}},{passive:true});
  canvas.addEventListener("touchend",event=>{if(!touchStart)return;const touch=event.changedTouches[0],dx=touch.clientX-touchStart.x,dy=touch.clientY-touchStart.y;if(Math.max(Math.abs(dx),Math.abs(dy))>24){if(Math.abs(dx)>Math.abs(dy))shiftLane(dx>0?1:-1);else jumpOrSlide(dy<0?"jump":"slide")}touchStart=null},{passive:true});
  function spawnObstacle(){const lane=Math.floor(Math.random()*3),types=["barricade","stall","barrel"];game.obstacles.push({lane,type:types[Math.floor(Math.random()*types.length)],z:1.1});}
  function spawnPickup(){const lane=Math.floor(Math.random()*3),isPower=Math.random()<.14;let type=isPower?["magnet","multiplier","shield","ad"][Math.floor(Math.random()*4)]:"coin";game.pickups.push({lane,type,z:1.08,collected:false})}
  function perspective(z){return Math.max(0,Math.min(1,z))}
  function laneX(lane,z){const p=perspective(z),roadWidth=width*(.13+p*.6);return width/2+(lane-1)*(roadWidth/3)}
  function roadY(z){const p=perspective(z);return height*(.40+p*.63)}
  function drawScene(now=performance.now()){
    const dt=Math.min(.05,Math.max(0,(now-game.last)/1000||0));game.animation+=dt;game.last=now;
    drawBackground();
    if(game.state==="running")updateGame(dt);
    drawTrack();
    if(game.state==="intro"){game.introTime+=dt;drawIntroScene();if(game.introTime>=3.6){game.state="running";game.spawn=450;game.pickupSpawn=180;game.last=now}}
    else{drawObjects();drawPlayer();drawPolice()}
    if(game.state==="running"){const mult=game.multiplier>0?2:1;game.score+=dt*(22+game.speed*5)*mult;$("#runScore").textContent=Math.floor(game.score).toLocaleString();$("#runCoins").textContent=game.coins;updatePowerupUI()}
    if(game.state==="running"||game.state==="intro"||game.state==="ready"||game.state==="over"||game.state==="paused")raf=requestAnimationFrame(drawScene);else raf=0;
  }
  function drawIntroScene(){
    const t=Math.min(1,game.introTime/3.6),ease=value=>value*value*(3-2*value),doorOpen=Math.max(0,Math.min(1,(t-.12)*2.1));
    const x=width*.12,y=height*.36,w=width*.27,h=height*.43;
    ctx.save();ctx.fillStyle="#df9368";ctx.fillRect(x,y,w,h);ctx.fillStyle="#bd7659";ctx.beginPath();ctx.moveTo(x-12,y+5);ctx.lineTo(x+w*.5,y-25);ctx.lineTo(x+w+12,y+5);ctx.closePath();ctx.fill();
    ctx.fillStyle="#fff0c8";ctx.font=`bold ${Math.max(10,width*.018)}px sans-serif`;ctx.textAlign="center";ctx.fillText("GULLY LOCK-UP",x+w*.5,y+24);
    const gateX=x+w*.29,gateY=y+45,gateW=w*.49,gateH=h-55;
    ctx.fillStyle="#493e50";ctx.fillRect(gateX,gateY,gateW,gateH);
    ctx.save();ctx.translate(gateX,gateY);ctx.rotate(-doorOpen*1.12);ctx.fillStyle="#e9b875";ctx.fillRect(0,0,gateW,gateH);ctx.fillStyle="#875947";ctx.fillRect(0,0,gateW,7);ctx.fillRect(0,gateH-7,gateW,7);for(let i=1;i<6;i++){ctx.fillRect(gateW*i/6-2,5,4,gateH-10)}ctx.fillStyle="#efcb8d";ctx.fillRect(gateW*.1,gateH*.42,gateW*.8,4);ctx.restore();
    ctx.fillStyle="#755447";ctx.beginPath();ctx.ellipse(x+w*.5,height*.83,w*.7,10,0,0,Math.PI*2);ctx.fill();
    if(t<.78){const sneaking=ease(Math.max(0,(t-.18)/.56)),runnerX=x+w*.55+sneaking*width*.26,runnerY=height*.83+Math.sin(game.animation*8)*3;ctx.save();ctx.translate(runnerX,runnerY);ctx.rotate(t<.5?-.14:0);ctx.font=`${Math.max(42,width*.07)}px sans-serif`;ctx.textAlign="center";ctx.textBaseline="bottom";ctx.fillText(characterById(profile.equippedCharacter)?.emoji||"🧒🏽",0,0);ctx.font=`${Math.max(16,width*.025)}px sans-serif`;ctx.fillText("🤫",width*.04,-height*.075);ctx.restore()}
    const chase=ease(Math.max(0,(t-.45)/.55)),copX=width*.81-chase*width*.19,copY=height*.84+Math.sin(game.animation*9)*3;
    ctx.save();ctx.textAlign="center";ctx.textBaseline="bottom";ctx.font=`${Math.max(37,width*.06)}px sans-serif`;ctx.fillText("👮🏽",copX,copY);if(t>.48){ctx.font=`${Math.max(18,width*.025)}px sans-serif`;ctx.fillText("📯",copX-width*.035,copY-height*.07);ctx.fillStyle="#fff8d8";ctx.font=`bold ${Math.max(10,width*.015)}px sans-serif`;ctx.fillText("HEY! HALT!",copX,copY-height*.12)}ctx.restore();
    ctx.restore();
  }
  function drawBackground(){
    const sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,"#81cfd5");sky.addColorStop(.52,"#f8d59b");sky.addColorStop(.53,"#eab178");sky.addColorStop(1,"#d38969");ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
    ctx.fillStyle="#ffe397";ctx.beginPath();ctx.arc(width*.78,height*.17,Math.min(width,height)*.075,0,Math.PI*2);ctx.fill();
    drawCloud(width*.13,height*.17,1);drawCloud(width*.48,height*.11,.7);
    const horizon=height*.4;
    for(let i=0;i<8;i++){const bw=width/8+5,bx=i*bw+(i%2?0:-7),bh=height*(.13+(i*17%18)/100);ctx.fillStyle=["#e8a56e","#f4c778","#89bfa3","#e68a6e","#e8c277","#91c9b2"][i%6];ctx.fillRect(bx,horizon-bh,bw-3,bh);ctx.fillStyle="#a65e55";ctx.fillRect(bx-3,horizon-bh-6,bw,7);for(let wx=bx+8;wx<bx+bw-5;wx+=17){ctx.fillStyle="#fff0bd";ctx.fillRect(wx,horizon-bh+12,7,10);ctx.fillRect(wx,horizon-bh+32,7,10)}}
    ctx.fillStyle="#428b75";ctx.fillRect(0,horizon-4,width,8);
    drawShop(width*.04,horizon+6,.85);drawShop(width*.79,horizon+6,.9);
  }
  function drawCloud(x,y,s){ctx.fillStyle="#fff7dbb8";ctx.beginPath();ctx.ellipse(x,y,28*s,10*s,0,0,Math.PI*2);ctx.ellipse(x-14*s,y+1*s,13*s,10*s,0,0,Math.PI*2);ctx.ellipse(x+13*s,y+1*s,15*s,12*s,0,0,Math.PI*2);ctx.fill()}
  function drawShop(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="#f1b56c";ctx.fillRect(0,-54,70,55);ctx.fillStyle="#df6c55";ctx.fillRect(-3,-59,76,11);ctx.fillStyle="#fff0c4";ctx.fillRect(8,-43,12,16);ctx.fillRect(33,-43,12,16);ctx.fillStyle="#66a982";ctx.fillRect(50,-28,13,28);ctx.fillStyle="#cb8053";ctx.fillRect(0,-13,70,10);ctx.restore()}
  function drawTrack(){
    const top=height*.4,bottom=height*1.1;ctx.fillStyle="#b76e58";ctx.beginPath();ctx.moveTo(width*.43,top);ctx.lineTo(width*.57,top);ctx.lineTo(width*1.05,bottom);ctx.lineTo(-width*.05,bottom);ctx.closePath();ctx.fill();
    ctx.fillStyle="#d79470";ctx.beginPath();ctx.moveTo(width*.43,top);ctx.lineTo(width*.57,top);ctx.lineTo(width*.64,bottom);ctx.lineTo(width*.36,bottom);ctx.closePath();ctx.fill();
    for(const boundary of [.333,.666]){const xTop=width*(.43+.14*boundary),xBottom=width*(boundary-.05);ctx.strokeStyle="#fff0c08c";ctx.lineWidth=2;ctx.setLineDash([12,12]);ctx.beginPath();ctx.moveTo(xTop,top);ctx.lineTo(xBottom,bottom);ctx.stroke();ctx.setLineDash([])}
    for(let i=0;i<15;i++){const z=((i/15+game.distance*.0008)%1),y=top+(bottom-top)*z;ctx.fillStyle="#95624940";ctx.fillRect(width*(.39-z*.35),y,width*(.22+z*.7),2+z*2)}
    ctx.fillStyle="#c47652";ctx.fillRect(0,height*.91,width,height*.09);
  }
  function drawObjects(){
    for(const obstacle of game.obstacles){const x=laneX(obstacle.lane,obstacle.z),y=roadY(obstacle.z),s=.22+obstacle.z*1.25;ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      if(obstacle.type==="barricade"){ctx.fillStyle="#f3bf53";ctx.fillRect(-30,-31,60,30);ctx.fillStyle="#f6eee0";for(let i=-22;i<25;i+=20){ctx.save();ctx.translate(i,-17);ctx.rotate(-.5);ctx.fillRect(-4,-13,9,28);ctx.restore()}ctx.fillStyle="#754d43";ctx.fillRect(-34,-4,68,6)}
      if(obstacle.type==="stall"){ctx.fillStyle="#bd7652";ctx.fillRect(-29,-25,58,27);ctx.fillStyle="#e66252";ctx.beginPath();ctx.moveTo(-37,-24);ctx.lineTo(-28,-46);ctx.lineTo(28,-46);ctx.lineTo(37,-24);ctx.closePath();ctx.fill();ctx.fillStyle="#ffe5a9";for(let i=-23;i<28;i+=18)ctx.fillRect(i,-44,7,18);ctx.fillStyle="#74a774";ctx.fillRect(-23,-19,46,7);ctx.fillStyle="#eebf58";ctx.fillRect(-20,-12,9,7);ctx.fillRect(0,-12,9,7)}
      if(obstacle.type==="barrel"){ctx.fillStyle="#e18c46";ctx.beginPath();ctx.roundRect(-22,-45,44,47,8);ctx.fill();ctx.fillStyle="#ffe2a1";ctx.fillRect(-20,-34,40,6);ctx.fillRect(-20,-14,40,6)}
      ctx.restore();
    }
    for(const pickup of game.pickups){const x=laneX(pickup.lane,pickup.z),y=roadY(pickup.z)-25*pickup.z,scale=.35+pickup.z*.8;ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(Math.sin(game.animation*4)*.1);if(pickup.type==="coin"){ctx.fillStyle="#ffd451";ctx.strokeStyle="#da9c27";ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle="#a57020";ctx.font="bold 15px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("₹",0,1)}else{const icon={magnet:"🧲",multiplier:"2×",shield:"🛡️",ad:"📺"}[pickup.type];ctx.fillStyle=pickup.type==="ad"?"#a87cf1":"#fff7de";ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.fill();ctx.font="21px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(icon,0,1);if(pickup.type==="ad"){ctx.strokeStyle="#e6ccff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,23,0,Math.PI*2);ctx.stroke()}}ctx.restore()}
  }
  function drawPlayer(){
    const x=laneX(game.lane,.95),base=height*.89-(game.playerY?Math.sin(game.playerY/0.76*Math.PI)*height*.2:0),scale=Math.min(1.25,width/440);
    ctx.save();ctx.translate(x,base);ctx.scale(scale,scale);if(game.invuln>0&&Math.floor(game.animation*12)%2)ctx.globalAlpha=.5;
    const sliding=game.slideTime>0,character=characterById(profile.equippedCharacter)?.emoji||"🧒🏽";
    if(sliding){ctx.font="60px sans-serif";ctx.textAlign="center";ctx.fillText(character,0,-12);ctx.fillStyle="#f47b50";ctx.fillRect(-24,-8,48,13)}
    else{ctx.font="59px sans-serif";ctx.textAlign="center";ctx.fillText(character,0,-10);ctx.font="24px sans-serif";ctx.fillText(itemById(profile.equippedItems.tops)?.emoji||"👕",0,13);ctx.font="18px sans-serif";ctx.fillText(itemById(profile.equippedItems.bottoms)?.emoji||"🩳",0,26);ctx.font="19px sans-serif";ctx.fillText(itemById(profile.equippedItems.shoes)?.emoji||"👟",0,39);const hat=itemById(profile.equippedItems.headwear)?.emoji,extra=itemById(profile.equippedItems.extras)?.emoji;if(hat&&hat!=="—"){ctx.font="22px sans-serif";ctx.fillText(hat,0,-48)}if(extra&&extra!=="—"){ctx.font="18px sans-serif";ctx.fillText(extra,31,9)}}
    if(game.shield>0){ctx.strokeStyle="#77ddff";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-23,41,52,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#b8f3ff20";ctx.fill()}
    ctx.restore();
  }
  function drawPolice(){const chaseX=laneX(game.lane,.84),y=height*.89;ctx.save();ctx.globalAlpha=game.state==="running"?.85:.78;ctx.font="37px sans-serif";ctx.textAlign="center";ctx.fillText("👮🏽",chaseX,y+28+Math.sin(game.animation*9)*3);ctx.restore()}
  function updateGame(dt){
    game.distance+=dt*(.48+game.speed*.1);game.speed=Math.min(2.2,1+game.distance*.0007);game.lane+=(game.targetLane-game.lane)*Math.min(1,dt*12);
    game.jumpTime=Math.max(0,game.jumpTime-dt);game.slideTime=Math.max(0,game.slideTime-dt);game.invuln=Math.max(0,game.invuln-dt);game.protection=Math.max(0,game.protection-dt);game.magnet=Math.max(0,game.magnet-dt);game.multiplier=Math.max(0,game.multiplier-dt);game.shield=Math.max(0,game.shield-dt);
    const speed=.34+game.speed*.13;
    game.spawn-=dt*1000;if(game.spawn<=0){spawnObstacle();game.spawn=600+Math.random()*800-game.speed*100}
    game.pickupSpawn-=dt*1000;if(game.pickupSpawn<=0){spawnPickup();game.pickupSpawn=420+Math.random()*550}
    for(const obstacle of game.obstacles){obstacle.z-=dt*speed;if(obstacle.z<.12&&obstacle.z>0&&Math.round(game.lane)===obstacle.lane&&game.invuln<=0&&game.protection<=0){const jumped=game.jumpTime>.2&&obstacle.type!=="stall",slid=game.slideTime>.16&&obstacle.type==="stall";if(!jumped&&!slid){if(game.shield>0){game.shield=0;game.invuln=.8;obstacle.z=-1;showToast("Speed Shield saved the day! 🛡️")}else{showCaught();return}}} }
    game.obstacles=game.obstacles.filter(item=>item.z>-.05);
    for(const pickup of game.pickups){pickup.z-=dt*speed;const inReach=Math.abs(pickup.z-.07)<.08,magnetReach=game.magnet>0&&pickup.type==="coin"&&pickup.z<.65;if(!pickup.collected&&(magnetReach||(inReach&&Math.round(game.lane)===pickup.lane))){pickup.collected=true;if(pickup.type==="coin"){game.coins+=game.magnet>0?2:1;playSfx("coin")}else if(pickup.type==="magnet"){game.magnet=8;playSfx("power");showToast("Coin Magnet! Coins come to you! 🧲")}else if(pickup.type==="multiplier"){game.multiplier=8;playSfx("power");showToast("2× score! Double the dash points! ⭐")}else if(pickup.type==="shield"){game.shield=8;playSfx("power");showToast("Speed Shield! You're protected! 🛡️")}else if(pickup.type==="ad"){game.pickups=game.pickups.filter(other=>other.z<.12||other===pickup);if(navigator.onLine)openBoosterAd();else showToast("📡 Turn on data to activate this Ad Booster!")} }}
    game.pickups=game.pickups.filter(item=>item.z>-.08&&!item.collected);
  }
  function updatePowerupUI(){const active=game.magnet||game.multiplier||game.shield;$("#powerupPill").classList.toggle("hidden",!active);if(active){const type=game.magnet?"Coin Magnet":game.multiplier?"2× Score":"Speed Shield";$("#powerupPill span").textContent=type;$("#powerupTimer").textContent=Math.ceil(Math.max(game.magnet,game.multiplier,game.shield))}}
  function openBoosterAd(){game.state="booster-ad";openModal({emoji:"📺",eyebrow:"SPECIAL AD BOOSTER",title:"A bonus dash boost!",description:"Watch a rewarded ad to activate your glowing track pickup.",html:`<div class="modal-ad">Adsterra / Monetag rewarded-ad integration placeholder.<strong>In this demo, no external ads are loaded.</strong></div><button class="modal-primary" id="activateBooster">DEMO: CLAIM BOOSTER</button><button class="modal-switch" id="skipBooster">Skip this booster</button>`});$("#activateBooster").addEventListener("click",()=>{game.state="running";closeModal();game.multiplier=10;game.invuln=1.5;game.last=performance.now();if(!raf)raf=requestAnimationFrame(drawScene);playSfx("power");showToast("Ad Booster activated! 2× points for 10 seconds! ✨")});$("#skipBooster").addEventListener("click",closeModal)}
  function drawPoliceInBackground(){}

  refreshProfileUI();renderWardrobe();updateNetwork();
  // Keep the decorative runner still until a run starts.
})();
