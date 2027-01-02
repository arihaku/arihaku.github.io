const $ = id => document.getElementById(id);
const openModal = el => { if (el && !el.open) el.showModal(); };
const makeId = () => globalThis.crypto?.randomUUID?.() ?? ("box-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8));
const topics = {
  baby: {label:"赤ちゃん・歌", child:"あかちゃんの うた", picture:"peek"},
  movement: {label:"手・体あそび", child:"てと からだ", picture:"hands"},
  sounds: {label:"音・ことば", child:"おとと ことば", picture:"bell"},
  english: {label:"おうち英語", child:"えいご", picture:0},
  phonics: {label:"英語の音", child:"えいごの おと", picture:"letter-a"},
  animals: {label:"動物", child:"どうぶつ", picture:"otter"},
  vehicles: {label:"乗り物", child:"のりもの", picture:"car"},
  food: {label:"食べ物", child:"たべもの", picture:"bento"},
  colors: {label:"色あそび", child:"いろあそび", picture:"cups"},
  story: {label:"おはなし", child:"おはなし", picture:5},
  kana: {label:"ひらがな", child:"ひらがな", picture:1},
  numbers: {label:"数・かたち", child:"かずと かたち", picture:11},
  habits: {label:"生活習慣", child:"まいにちの したく", picture:3}
};
const filters = {all:{label:"すべて"},...topics,favorites:{label:"お気に入り"}};
function searchKey(text) {
  return text.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, char => String.fromCharCode(char.charCodeAt(0)-96));
}
function searchTerms(value) {
  return searchKey(value).split(/[\s、,]+/).filter(Boolean);
}
function matchesSearch(video,terms) {
  if (!terms.length) return true;
  const fields = [video.title,video.channel,topics[video.topic].label,topics[video.topic].child,
    video.pictureLabel,video.play.name,...video.play.keywords,...(channelAliases[video.channel] ?? [])];
  const comparable = fields.map(field=>searchKey(field).replace(/\s+/g,""));
  return terms.every(term=>comparable.some(field=>field.includes(term)));
}
const collections = {
  "おやこチューブ":["広告なしオリジナル動画","▸"],
  "シナぷしゅch":["赤ちゃんと歌・ふれあい","♫"],
  "メイシーちゃん（Maisy）":["英語で楽しむ身近なできごと","Aa"],
  "ピンキッツ・ベイビーシャーク":["動物・乗り物・食べ物の歌","♫"],
  "Alphablocks":["英語の文字と音をつなげる","ABC"],
  "Super Simple 日本語":["日本語の歌とまねっこ遊び","♫"],
  "うたスタ クラップクラップ":["親子でできる手遊び","✦"],
  "おどりっぴぃのおへや":["食べ物の歌とダンス","♫"],
  "アンパンマン【アニメ公式】":["おはなし・ごっこ遊び","▤"],
  "しまじろうチャンネル":["ひらがな・数・生活習慣","あ"],
  "BabyBus 日本語":["暮らしのルール","✦"],
  "Super Simple Songs":["まねしやすい英語の歌","Aa"],
  "Ms Rachel":["英語の語りかけ・身ぶり","Hi"],
  "Dream English Kids":["体を動かす英語の歌","↟"],
  "Numberblocks":["ブロックで学ぶ数と数え方","123"],
  "CoComelon":["いつもの生活を英語の歌で","♪"],
  "おさるのジョージ":["身近なことを発見するお話","★"],
  "Peppa Pig":["英語で楽しむ家族のお話","Aa"]
};
const channelAliases = {
  "メイシーちゃん（Maisy）":["メイジー","メイジ","Maisy Mouse","英語"],
  "ピンキッツ・ベイビーシャーク":["Pinkfong","Baby Shark","ピンクフォン"],
  "Alphablocks":["アルファブロックス","フォニックス","phonics","英語"],
  "おどりっぴぃのおへや":["うたスタ"],
  "BabyBus 日本語":["ベビーバス","ベイビーバス"],
  "Peppa Pig":["ペッパピッグ","ペッパ"],
  "おさるのジョージ":["Curious George","ジョージ"],
  "Ms Rachel":["ミスレイチェル","レイチェル"]
};
const featuredSeries = [
  ["シナぷしゅch","シナぷしゅ","peek"],
  ["メイシーちゃん（Maisy）","メイシーちゃん","bath"],
  ["しまじろうチャンネル","しまじろう","cups"],
  ["アンパンマン【アニメ公式】","アンパンマン",5],
  ["BabyBus 日本語","ベビーバス","firetruck"],
  ["おさるのジョージ","ジョージ","cake"],
  ["ピンキッツ・ベイビーシャーク","ピンキッツ","otter"],
  ["Super Simple Songs","英語のうた","schoolbus"]
];
const starterBaskets = [
  {id:"preset-evening", name:"夜のしたく", subtitle:"おかたづけ → 手洗い → 歯みがき", picture:"3", ids:["tR_85MOIb5U","eMAAmivsXN4","Ixc4ajY2HJw"]},
  {id:"preset-outing", name:"お出かけ・新幹線・外食", subtitle:"ぐずり対策＋圏外OKオリジナル入り", picture:"train", ids:["3qJ0A1VED78","CaqHOvgAnO0","2iAu2j49Fe4","oyako-donuts"]},
  {id:"preset-baby", name:"0〜1歳・赤ちゃん低刺激", subtitle:"シナぷしゅ・メイシー・Ms Rachel", picture:"4", ids:["2iAu2j49Fe4","RGrkmj5Cznk","cq7WZs973GE","zmEv7vTOQGE"]},
  {id:"preset-anpanman", name:"アンパンマン体操・うた", subtitle:"定番ソング＆たいそう", picture:"5", ids:["CaqHOvgAnO0","y6lqPw8T9G4","5mLape5F0Fw","GUTHk7IjI6A"]},
  {id:"preset-morning", name:"朝のしたく", subtitle:"シナぷしゅ・しまじろう・手あらい", picture:"3", ids:["2iAu2j49Fe4","Ixc4ajY2HJw","eMAAmivsXN4"]},
  {id:"preset-vehicles", name:"のりもの・電車だいすき", subtitle:"列車・きしゃ・しょうぼうしゃ", picture:"train", ids:["3qJ0A1VED78","UEF-E_MJBJk","Bz_DOwSBkpU","SWSbejC47hk"]},
  {id:"preset-english", name:"英語で手遊び", subtitle:"まねしやすい英語のうた", picture:"0", ids:["fN1Cyr0ZK9M","eBVqcTEC3zQ","hXxHonmYz6c","P0cpO-TM7mc"]},
  {id:"preset-kana", name:"ひらがなと数", subtitle:"しまじろう・数あそび", picture:"1", ids:["wuNoaCuz_Ds","m7lOyan13uw","GnVLJowv6eU"]},
  {id:"preset-nums", name:"はじめての数とかたち", subtitle:"広告なしオリジナル", picture:"donuts", ids:["oyako-donuts","oyako-shapes"]}
];

const storageKey = "oyako-pocket-v1";
const guideKey = "oyako-guide-seen-v1";
let preferences;
try { preferences = JSON.parse(localStorage.getItem(storageKey)); } catch {}
if (!preferences || typeof preferences !== "object" || Array.isArray(preferences)) {
  preferences = {allowed:null, favorites:[], limit:null, day:"", opened:0};
}
if (!Array.isArray(preferences.favorites)) preferences.favorites = [];
if (typeof preferences.day !== "string") preferences.day = "";
if (!Number.isFinite(preferences.opened) || preferences.opened < 0) preferences.opened = 0;
// Migrate legacy allowYouTube:false and pre-v47 autoNext:false so videos play continuously without friction
let migrated = false;
if (preferences.allowYouTube === false) {
  preferences.allowYouTube = true;
  migrated = true;
}
if (!preferences.v50AutoNextMigrated) {
  preferences.autoNext ??= true;
  preferences.v50AutoNextMigrated = true;
  migrated = true;
}
if (!preferences.v51ParentLockDefault) {
  preferences.parentLock ??= true;
  preferences.v51ParentLockDefault = true;
  migrated = true;
}
if (!preferences.v63ParentLockEnforce) {
  preferences.parentLock = true;
  preferences.v63ParentLockEnforce = true;
  migrated = true;
}
if (migrated) {
  try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch {}
}
const isParentLockEnabled = () => preferences.parentLock !== false;
document.body.classList.toggle("child", Boolean(preferences.childMode));

let videos = [];
let filter = "all";
let channelFilter = "";
let originalOnly = false;
let favoriteView = false;
let activeAddingFolderId = null;
let answer = 0;
let limitRefreshTimer;
const today = () => new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo"}).format();

function currentCheck(video) {
  return Boolean(video.embedCheckedAt);
}
function youtubeReady(video) {
  return ["https:", "http:"].includes(location.protocol) && currentCheck(video) &&
    video.embedVerified === true && video.madeForKids === true && video.regionJP === true;
}
function canHandOver(video) {
  return video.source === "original" || youtubeReady(video);
}
function boxVideos(box) {
  const byId = new Map(videos.map(v => [v.id, v]));
  return [...new Set(box?.cards ?? [])].map(id => byId.get(id)).filter(v => v && canHandOver(v));
}
function activeBox() {
  return preferences.baskets?.find(box=>box.id===preferences.activeBasket) ?? {cards:preferences.allowed};
}
function activeAddingFolder() {
  if (!activeAddingFolderId) return null;
  return preferences.baskets?.find(box => box.id === activeAddingFolderId) ?? null;
}
function permitted(video) {
  return !preferences.childMode || Boolean(preferences.allowed?.includes(video.id) && canHandOver(video));
}
function inChildShelf(video) {
  return permitted(video) && (!favoriteView || preferences.favorites.includes(video.id));
}
function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}
function button(label, action, className) {
  const node = element("button",label,className);
  node.type = "button";
  node.addEventListener("click",action);
  return node;
}
function createThumb(video, extraClass = "") {
  const cls = ["picture", extraClass, "art-" + (video?.picture ?? 0)].filter(Boolean).join(" ");
  const node = element("span", "", cls);
  node.setAttribute("aria-hidden", "true");
  if (video && video.source !== "original") {
    node.classList.add("has-thumb");
    const img = document.createElement("img");
    img.className = "yt-thumb";
    img.src = `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/mqdefault.jpg`;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.onerror = () => {
      img.remove();
      node.classList.remove("has-thumb");
    };
    node.append(img);
  }
  return node;
}
function fillThumbElement(el, video, extraClass = "") {
  el.replaceChildren();
  el.className = ["picture", extraClass, "art-" + (video?.picture ?? 0)].filter(Boolean).join(" ");
  if (video && video.source !== "original") {
    el.classList.add("has-thumb");
    const img = document.createElement("img");
    img.className = "yt-thumb";
    img.src = `https://i.ytimg.com/vi/${encodeURIComponent(video.id)}/mqdefault.jpg`;
    img.alt = "";
    img.decoding = "async";
    img.onerror = () => {
      img.remove();
      el.classList.remove("has-thumb");
    };
    el.append(img);
  }
}
async function json(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(path);
  return res.json();
}
function save(next = preferences) {
  try {
    localStorage.setItem(storageKey,JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}
function dailyLimit(base = preferences.limit) {
  if (!base) return null;
  return base + (preferences.extraDay === today() ? preferences.extraCount ?? 0 : 0);
}
function activeBasketName() {
  return preferences.baskets?.find(box => box.id === preferences.activeBasket)?.name || "マイフォルダ";
}
function shortChannelLabel(name) {
  return featuredSeries.find(([full])=>full===name)?.[1] ?? name.split("（")[0].split("【")[0];
}
function autoBoxName(ids) {
  const chosen = videos.filter(v=>ids.includes(v.id));
  const channels = [...new Set(chosen.map(v=>v.channel))];
  if (channels.length === 1) return shortChannelLabel(channels[0]) + "フォルダ";
  return "きょうの フォルダ";
}

function browseChannel(name) {
  $("channel-browser").close();
  resetLibraryFilters();
  channelFilter = name;
  if (preferences.lastChannel !== name && save({...preferences,lastChannel:name})) preferences.lastChannel = name;
  showLibrary();
}

function startAddingToFolder(folderId) {
  if (preferences.childMode) return;
  activeAddingFolderId = folderId;
  quickPicks.clear();
  resetLibraryFilters();
  showLibrary();
}

function clampName(value, max = 30) {
  return Array.from(String(value ?? "").trim())
    .filter(ch => ch.length > 1 || ch.charCodeAt(0) < 0xD800 || ch.charCodeAt(0) > 0xDFFF)
    .slice(0, max)
    .join("");
}

function buildFolderShareUrl(name, ids) {
  const base = ["https:", "http:"].includes(location.protocol)
    ? location.origin + location.pathname
    : "https://oyakotube.com/";
  const url = new URL(base);
  url.searchParams.set("openExternalBrowser", "1");
  const safeName = clampName(name || "マイフォルダ", 30);
  url.hash = "cards=" + ids.join(",") + (safeName ? "&name=" + encodeURIComponent(safeName) : "");
  return url.href;
}

function buildLineShareUrl(name, ids) {
  const safeName = clampName(name || "マイフォルダ", 30) || "マイフォルダ";
  const shareUrl = buildFolderShareUrl(safeName, ids);
  const shareText = `おやこチューブで作った「${safeName}」（${ids.length}本）のフォルダを送るね！保存すると、選んだ順にカードが並ぶよ。`;
  return `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
}

function renderMyFolders() {
  const grid = $("folder-grid");
  const empty = $("folder-empty");
  if (!grid || !empty) return;
  const section = $("my-folders-section");
  const catalogFailed = !$("catalog-error").hidden;
  section.hidden = catalogFailed || Boolean(preferences.childMode);
  if (section.hidden) return;

  const boxes = preferences.baskets ?? [];
  empty.hidden = boxes.length > 0;
  grid.hidden = boxes.length === 0;
  if (!boxes.length) {
    grid.replaceChildren();
    return;
  }

  const cards = boxes.map(box => {
    const items = boxVideos(box);
    const card = element("article", "", "folder-card");
    const head = element("div", "", "folder-head");
    const thumbWrap = element("div", "", "folder-thumb");
    if (items.length) {
      thumbWrap.append(createThumb(items[0]));
    } else {
      thumbWrap.textContent = "📁";
      thumbWrap.setAttribute("aria-hidden", "true");
    }
    const meta = element("div", "", "folder-meta");
    meta.append(
      element("strong", box.name),
      element("span", items.length ? `${items.length}本の動画` : "まだ動画がありません", "folder-count")
    );
    head.append(thumbWrap, meta);

    const actions = element("div", "", items.length ? "folder-actions" : "folder-actions is-empty");
    if (items.length) {
      const playBtn = button("▶ 子どもに渡す", () => startSavedBox(box), "primary folder-play-btn");
      const lineLink = element("a", "LINEで送る", "folder-line-btn");
      lineLink.href = buildLineShareUrl(box.name, items.map(v => v.id));
      lineLink.target = "_blank";
      lineLink.rel = "noopener noreferrer";
      lineLink.setAttribute("aria-label", `「${box.name}」をLINEで送る`);
      actions.append(
        playBtn,
        button("＋ 追加", () => startAddingToFolder(box.id), "folder-add-btn"),
        button("編集", () => openParent(box.id), "folder-edit-btn"),
        lineLink
      );
    } else {
      actions.append(
        button("＋ 動画を入れる", () => startAddingToFolder(box.id), "primary"),
        button("名前変更・編集", () => openParent(box.id), "folder-edit-btn")
      );
    }

    card.append(head, actions);
    return card;
  });
  grid.replaceChildren(...cards);
}

function renderHomePresets() {
  const nodes = starterBaskets.flatMap(preset => {
    const cards = boxVideos({cards:preset.ids});
    if (!cards.length) return [];
    const node = button("", () => openQuickPreview({
      mode: "preset",
      name: preset.name,
      ids: cards.map(v => v.id)
    }), "preset-card");
    const art = createThumb(cards[0]);
    const title = element("strong", `${preset.name}（${cards.length}本）`);
    const sub = element("span", preset.subtitle, "preset-sub");
    const go = element("span", "›", "preset-go");
    go.setAttribute("aria-hidden", "true");
    node.append(art, title, go, sub);
    return [node];
  });
  $("quick-presets").replaceChildren(...nodes);
  $("quick-presets-section").hidden = !nodes.length || Boolean(preferences.childMode);
}

function renderChannels() {
  const counts = new Map();
  for (const video of videos.filter(permitted)) {
    if (preferences.hiddenChannels?.includes(video.channel)) continue;
    counts.set(video.channel,(counts.get(video.channel) ?? 0)+1);
  }
  const terms = searchTerms($("channel-search").value);
  const nodes = Object.entries(collections).flatMap(([name,[subtitle,symbol]],index) => {
    const count = counts.get(name);
    if (!count) return [];
    const keys = [name,...(channelAliases[name] ?? [])].map(searchKey);
    if (!terms.every(term=>keys.some(key=>key.includes(term)))) return [];
    const node = button("",()=>browseChannel(name),"channel channel-"+index);
    node.setAttribute("aria-pressed",String(channelFilter === name));
    const mark = element("span",symbol,"channel-mark");
    mark.setAttribute("aria-hidden","true");
    node.append(mark,element("strong",name),element("span",subtitle,"channel-description"),element("span",count+"本","channel-count"));
    return node;
  });
  $("channels").replaceChildren(...nodes);
  $("channel-empty").hidden = nodes.length > 0;
  const recent = preferences.lastChannel;
  const series = featuredSeries.filter(([name])=>name!==recent);
  if (counts.has(recent)) {
    const item = featuredSeries.find(([name])=>name===recent);
    series.unshift(item ?? [recent,shortChannelLabel(recent),videos.find(v=>v.channel===recent).picture]);
  }
  const featured = series.slice(0,8).flatMap(([name,label])=>{
    if (!counts.has(name)) return [];
    const repVideo = videos.find(v => v.channel === name);
    const node = button("",()=>browseChannel(name),"series-link");
    const art = createThumb(repVideo);
    const count = counts.get(name)+"本";
    node.append(art,element("strong",label),element("span",name===recent ? "前回 · "+count : count,"series-count"));
    return [node];
  });
  $("featured-series").replaceChildren(...featured);
  $("series").hidden = !featured.length || Boolean(preferences.childMode);
}

function renderToday() {
  const choices = videos.filter(v=>permitted(v) && canHandOver(v));
  const dateIndex = Math.floor(Date.parse(today()) / 86400000);
  const pick = choices[dateIndex % choices.length];
  $("today-card").hidden = !pick;
  if (!pick) return;
  $("today-title").textContent = pick.title;
  $("today-detail").textContent = topics[pick.topic].label + " ・ あそび " + pick.play.minutes + "分";
  $("today-open").onclick = () => openCard(pick);
}

function updateWatchCount() {
  const day = today();
  const count = preferences.day === day ? preferences.opened : 0;
  if ($("parent").open && !$("controls").hidden) updateDraftLimit(count);
  if ($("handoff-preview").open) updatePreviewLimitUI(count);
  const limit = dailyLimit();
  const finished = Boolean(preferences.childMode && limit && count >= limit);
  const remaining = limit ? Math.max(0, limit - count) : null;
  const hasBox = !$("resume-card").hidden;
  $("home-remaining").hidden = !hasBox || remaining === null;
  $("home-remaining").textContent = remaining === 0
    ? "今日は上限に達しました（メニューから回数を変更できます）"
    : `今日はあと ${remaining}回 見られます`;
  $("resume-box").disabled = remaining === 0;
  for (const start of document.querySelectorAll("[data-week-box], .folder-play-btn")) {
    start.disabled = remaining === 0;
  }
  $("counter").textContent = preferences.childMode && limit ? `きょう ${count} / ${limit} かい` : "";
  $("box-favorites").hidden = finished || !preferences.childMode || !videos.some(v=>permitted(v) && preferences.favorites.includes(v.id));
  $("box-favorites").setAttribute("aria-pressed",String(favoriteView));
  $("box-favorites").textContent = favoriteView ? "ぜんぶ みる" : "★ おきにいり";
  const finishedTitle = $("limit-finished-title");
  const focusWasOnFinished = document.activeElement === finishedTitle;
  $("limit-finished").hidden = !finished;
  $("shelf-summary").hidden = finished;
  $("cards").hidden = finished;
  $("category-nav").hidden = finished || $("category-nav").childElementCount < 2;
  const playableSeq = preferences.childMode ? childSequence().filter(v => canHandOver(v)) : [];
  $("child-play-all-bar").hidden = finished || !preferences.childMode || preferences.autoNext === false || playableSeq.length < 2;
  if (!$("child-play-all-bar").hidden) {
    $("child-play-all").textContent = `▶ ぜんぶ れんぞくで みる（${playableSeq.length}ほん）`;
  }
  if (!finished && focusWasOnFinished) $("library-title").focus();

  clearTimeout(limitRefreshTimer);
  if (hasBox || (count > 0 && ($("parent").open || $("handoff-preview").open || (preferences.childMode && limit)))) {
    const nextMidnight = Date.parse(day+"T00:00:00+09:00") + 86400000;
    limitRefreshTimer = setTimeout(()=>{
      renderWeekday();
      updateWatchCount();
    }, Math.max(1,nextMidnight-Date.now()));
  }
}

function renderSavedBoxes() {
  const active = activeBox();
  const activeCards = boxVideos(active);
  const canResume = !preferences.childMode && activeCards.length > 0;
  $("resume-card").hidden = !canResume;
  if (canResume) {
    $("resume-box").textContent = `▶ 「${activeBasketName()}」を子どもに渡す（${activeCards.length}本）`;
  }
  $("open-channels").classList.toggle("primary", !canResume);
  $("menu-weekday").hidden = !weekdayBoxes().length;
  renderMyFolders();
}

const quickPicks = new Set();
function isVideoPicked(videoId) {
  const folder = activeAddingFolder();
  if (folder) return folder.cards.includes(videoId);
  return quickPicks.has(videoId);
}
function toggleVideoPick(videoId) {
  const folder = activeAddingFolder();
  if (folder) {
    if (folder.cards.includes(videoId)) folder.cards = folder.cards.filter(id => id !== videoId);
    else folder.cards.push(videoId);
    save();
    refreshQuickPicks();
    return;
  }
  if (quickPicks.has(videoId)) quickPicks.delete(videoId);
  else quickPicks.add(videoId);
  refreshQuickPicks();
}
function refreshQuickPicks() {
  const folder = activeAddingFolder();
  for (const toggle of document.querySelectorAll("[data-pick]")) {
    const selected = isVideoPicked(toggle.dataset.pick);
    toggle.setAttribute("aria-pressed",String(selected));
    toggle.textContent = selected ? (folder ? "✓ 追加済み" : "✓ 選んだ") : (folder ? "＋ フォルダに追加" : "＋ 選ぶ");
    toggle.setAttribute("aria-label",toggle.dataset.label + (selected ? "を外す" : "を選ぶ"));
    toggle.closest(".card").classList.toggle("picked",selected);
  }
  const banner = $("active-folder-banner");
  if (folder && !preferences.childMode && !document.body.classList.contains("setup")) {
    const count = boxVideos(folder).length;
    banner.hidden = false;
    $("active-folder-name").textContent = `「${folder.name}」（現在 ${count}本）`;
    $("quick-review").hidden = false;
    $("quick-clear").textContent = "完了";
    $("quick-save-folder").textContent = "確認";
    $("quick-handoff").disabled = count === 0;
    $("quick-handoff").textContent = count ? `子どもに渡す（${count}本）` : "動画を選んでください";
  } else {
    banner.hidden = true;
    $("quick-review").hidden = preferences.childMode || !quickPicks.size;
    $("quick-clear").textContent = "解除";
    $("quick-save-folder").textContent = "フォルダに保存";
    $("quick-handoff").disabled = false;
    $("quick-handoff").textContent = `確認して渡す（${quickPicks.size}本）`;
  }
  const shown = $("cards").querySelectorAll("[data-pick]");
  $("pick-channel").hidden = !channelFilter || !shown.length || preferences.childMode;
  $("pick-channel").disabled = [...shown].every(pick=>isVideoPicked(pick.dataset.pick));
  $("pick-channel").textContent = $("pick-channel").disabled ? "全部えらび済み" : `全部えらぶ（${shown.length}本）`;
}
function pickButton(video) {
  const pick = button("",()=>toggleVideoPick(video.id),"pick-button");
  pick.dataset.pick = video.id;
  pick.dataset.label = video.title;
  return pick;
}

$("pick-channel").onclick = ()=>{
  if (preferences.childMode || !channelFilter) return;
  const folder = activeAddingFolder();
  for (const pick of $("cards").querySelectorAll("[data-pick]")) {
    if (folder) {
      if (!folder.cards.includes(pick.dataset.pick)) folder.cards.push(pick.dataset.pick);
    } else {
      quickPicks.add(pick.dataset.pick);
    }
  }
  if (folder) save();
  refreshQuickPicks();
  $("quick-handoff").focus({preventScroll:true});
};
$("active-folder-done").onclick = ()=>{
  const folder = activeAddingFolder();
  const msg = folder ? `「${folder.name}」（${boxVideos(folder).length}本）を保存しました。` : "";
  activeAddingFolderId = null;
  showHome(msg);
};
$("quick-clear").onclick = ()=>{
  const folder = activeAddingFolder();
  if (folder) {
    $("active-folder-done").click();
    return;
  }
  quickPicks.clear();
  refreshQuickPicks();
  const title = document.body.classList.contains("setup") ? "home-picks-title" : "library-title";
  $(title).scrollIntoView({block:"nearest"});
};
$("quick-save-folder").onclick = ()=>{
  if (preferences.childMode) return;
  const folder = activeAddingFolder();
  if (folder) {
    const items = boxVideos(folder);
    if (!items.length) return;
    openQuickPreview({
      mode: "folder",
      folderId: folder.id,
      name: folder.name,
      ids: items.map(v => v.id)
    });
    return;
  }
  if (!quickPicks.size) return;
  openSaveFolderDialog([...quickPicks]);
};
$("quick-handoff").onclick = ()=>{
  if (preferences.childMode) return;
  const folder = activeAddingFolder();
  if (folder) {
    const items = boxVideos(folder);
    if (!items.length) return;
    activeAddingFolderId = null;
    startSavedBox(folder);
    return;
  }
  if (!quickPicks.size) return;
  const ids = [...quickPicks];
  openQuickPreview({mode:"picks", name:autoBoxName(ids), ids});
};
$("child-play-all").onclick = ()=>{
  if (!preferences.childMode || preferences.autoNext === false || !$("limit-finished").hidden) return;
  const seq = childSequence();
  if (!seq.length) return;
  openCard(seq[0], false);
};

/* Create Folder & Save-to-Folder Modals */
function wireChipGroup(containerId, inputId) {
  $(containerId).addEventListener("click", event => {
    const chip = event.target.closest("button[data-chip]");
    if (!chip) return;
    $(inputId).value = chip.dataset.chip;
    $(inputId).focus();
  });
}
wireChipGroup("create-folder-chips", "new-folder-name");
wireChipGroup("save-folder-chips", "save-new-folder-name");

function openCreateFolderDialog() {
  if (preferences.childMode || !videos.length) return;
  $("new-folder-name").value = "";
  openModal($("create-folder-dialog"));
  $("new-folder-name").focus();
}
$("create-folder-btn").onclick = openCreateFolderDialog;
$("create-first-folder-btn").onclick = openCreateFolderDialog;
$("create-folder-close").onclick = () => $("create-folder-dialog").close();
$("create-folder-form").addEventListener("submit", event => {
  event.preventDefault();
  const name = clampName($("new-folder-name").value, 30);
  if (!name) return;
  const existing = preferences.baskets?.length ? structuredClone(preferences.baskets) : [];
  const newFolder = {id: makeId(), name, cards: [], family: []};
  existing.push(newFolder);
  const next = {...preferences, baskets: existing, activeBasket: newFolder.id};
  if (!save(next)) {
    $("home-status").textContent = "フォルダを作成できませんでした。ブラウザーの設定をご確認ください。";
    $("create-folder-dialog").close();
    return;
  }
  preferences = next;
  $("create-folder-dialog").close();
  startAddingToFolder(newFolder.id);
});

let pendingSaveIds = [];
function openSaveFolderDialog(ids) {
  pendingSaveIds = [...ids];
  $("save-folder-summary").textContent = `選んだ${ids.length}本の動画を保存するフォルダを選んでください。`;
  const existing = preferences.baskets ?? [];
  const wrap = $("save-existing-wrap");
  const list = $("save-existing-list");
  wrap.hidden = existing.length === 0;
  list.replaceChildren(...existing.map(box => {
    const item = button("", () => {
      const boxes = structuredClone(preferences.baskets ?? []);
      const target = boxes.find(b => b.id === box.id);
      if (!target) return;
      const before = target.cards.length;
      target.cards = [...new Set([...target.cards, ...pendingSaveIds])];
      const added = target.cards.length - before;
      const next = {...preferences, baskets: boxes, activeBasket: target.id, allowed: boxVideos(target).map(v => v.id)};
      if (!save(next)) {
        $("save-folder-summary").textContent = "保存できませんでした。ブラウザーのサイトデータ設定をご確認ください。";
        return;
      }
      preferences = next;
      quickPicks.clear();
      $("save-folder-dialog").close();
      showHome(added ? `「${target.name}」に${added}本を追加しました。` : `「${target.name}」にはすでに追加済みです。`);
    }, "save-folder-item");
    item.append(
      element("strong", box.name),
      element("span", `＋ 追加（現在${boxVideos(box).length}本）`)
    );
    return item;
  }));
  $("save-new-folder-name").value = autoBoxName(ids);
  openModal($("save-folder-dialog"));
}
function savePicksToNewFolder(handToChild) {
  const name = clampName($("save-new-folder-name").value, 30) || autoBoxName(pendingSaveIds);
  const existing = preferences.baskets?.length ? structuredClone(preferences.baskets) : [];
  const newFolder = {id: makeId(), name, cards: [...new Set(pendingSaveIds)], family: []};
  existing.push(newFolder);
  const allowed = boxVideos(newFolder).map(v => v.id);
  const next = {
    ...preferences,
    baskets: existing,
    activeBasket: newFolder.id,
    allowed,
    childMode: Boolean(handToChild && allowed.length)
  };
  if (!save(next)) {
    $("save-folder-summary").textContent = "保存できませんでした。ブラウザーのサイトデータ設定をご確認ください。";
    return;
  }
  preferences = next;
  quickPicks.clear();
  $("save-folder-dialog").close();
  if (next.childMode) showChildMode();
  else showHome(`「${newFolder.name}」（${allowed.length}本）を保存しました。`);
}
$("save-folder-close").onclick = () => $("save-folder-dialog").close();
$("save-new-only").onclick = () => savePicksToNewFolder(false);
$("save-new-folder-form").addEventListener("submit", event => {
  event.preventDefault();
  savePicksToNewFolder(true);
});

const homeFeaturedIds = ["2iAu2j49Fe4", "Ixc4ajY2HJw", "CaqHOvgAnO0", "fN1Cyr0ZK9M", "hTqtGJwsJVE", "GnVLJowv6eU"];
function homePickVideos() {
  const hidden = new Set(preferences.hiddenChannels ?? []);
  const curated = homeFeaturedIds
    .map(id => videos.find(v => v.id === id && canHandOver(v) && !hidden.has(v.channel)))
    .filter(Boolean);
  if (curated.length >= 6) return curated.slice(0, 6);
  const picked = new Set(curated.map(v => v.id));
  for (const v of videos) {
    if (curated.length >= 6) break;
    if (v.source !== "original" && canHandOver(v) && !hidden.has(v.channel) && !picked.has(v.id)) {
      curated.push(v);
      picked.add(v.id);
    }
  }
  if (!curated.length) return videos.filter(canHandOver).slice(0, 6);
  return curated;
}

function render() {
  document.body.classList.toggle("child", Boolean(preferences.childMode));
  renderToday();
  renderHomePresets();
  renderChannels();
  const onHome = !preferences.childMode && document.body.classList.contains("setup");
  $("home-return").hidden = onHome;
  $("home-return").textContent = preferences.childMode
    ? (isParentLockEnabled() ? "🔒 おとな用ホーム" : "おとな用ホーム")
    : "← ホーム";
  $("menu-open").hidden = Boolean(preferences.childMode);
  const catalogFailed = !$("catalog-error").hidden;
  $("home-library").hidden = catalogFailed || Boolean(preferences.childMode);
  const featuredPicks = preferences.childMode ? [] : homePickVideos();
  $("home-picks").replaceChildren(...featuredPicks.map(v=>renderVideoCard(v,false,true)));
  $("home-availability").textContent = "サムネイルを押すと再生。「＋ 選ぶ」でフォルダにまとめられます。";
  $("guide-start").disabled = catalogFailed;
  $("guide-sample").disabled = catalogFailed;
  $("open-channels").disabled = catalogFailed;
  $("browse-all-btn").disabled = catalogFailed;
  $("create-folder-btn").disabled = catalogFailed;
  $("create-first-folder-btn").disabled = catalogFailed;
  $("settings").disabled = catalogFailed;
  $("browse-library").hidden = catalogFailed;
  if (videos.length) $("browse-library").textContent = `全${videos.length}本を見る`;
  renderSavedBoxes();
  renderWeekday();

  $("library-title").textContent = preferences.childMode ? activeBasketName() : channelFilter || "すべての動画";
  $("playable-only").setAttribute("aria-pressed",String(originalOnly));
  $("filters").replaceChildren(...Object.entries(filters).map(([key,{label}])=>{
    const node = button(label,()=>{filter=key;render();$("filters").querySelector('[aria-pressed=true]')?.focus();});
    node.setAttribute("aria-pressed",filter===key);
    return node;
  }));
  const terms = searchTerms($("query").value);
  const age = $("age").value;
  const narrowed = originalOnly || age || $("language").value || terms.length || filter !== "all";
  const reset = $("reset-filters");
  reset.hidden = preferences.childMode || !(channelFilter || narrowed);
  reset.textContent = narrowed ? "絞り込みリセット" : "すべての動画を見る";
  $("young-only").setAttribute("aria-pressed",String(age === "baby"));

  const matches = preferences.childMode ? childSequence() : videos.filter(v =>
    inChildShelf(v) &&
    (!originalOnly || v.source === "original") &&
    (!channelFilter || channelFilter===v.channel) &&
    (!$("language").value || $("language").value===v.language) &&
    (!age || (age === "baby" ? v.play.ages.some(n=>n<=2) : v.play.ages.includes(Number(age)))) &&
    (filter==="all" || filter===v.topic || (filter==="favorites" && preferences.favorites.includes(v.id))) &&
    matchesSearch(v,terms)
  );
  const shelves = [];
  const shortcuts = [];
  if (preferences.childMode && matches.length) {
    const {section} = buildShelf(matches,"selected","みる じゅんばん");
    shelves.push(section);
    // For long folders, category shortcuts jump to the first match without regrouping the queue.
    const covers = section.querySelectorAll(".cover-button");
    for (const key of new Set(matches.map(video => video.topic))) {
      const first = covers[matches.findIndex(v=>v.topic===key)];
      const jump = button(topics[key].child,()=> {
        first.focus({preventScroll:true});
        first.scrollIntoView({block:"center"});
      },"category-link");
      shortcuts.push(jump);
    }
  }
  if (!preferences.childMode) for (const [key,topic] of Object.entries(topics)) {
    const entries = matches.filter(video => video.topic === key);
    if (!entries.length) continue;
    const label = preferences.childMode ? topic.child : topic.label;
    const {section,heading} = buildShelf(entries,key,label);
    shelves.push(section);
    const shortcut = button("",()=>{
      heading.focus({preventScroll:true});
      section.scrollIntoView({block:"start"});
    },"category-link");
    shortcut.setAttribute("aria-label",label+"の動画（"+entries.length+"本）");
    const mark = element("span","","picture category-picture art-"+topic.picture);
    mark.setAttribute("aria-hidden","true");
    shortcut.append(mark,element("span",label));
    shortcuts.push(shortcut);
  }
  $("cards").replaceChildren(...shelves);
  refreshQuickPicks();
  $("cards").classList.toggle("compact-shelf", Boolean((preferences.childMode || originalOnly) && matches.length<=6));
  const hideNav = Boolean(channelFilter) || matches.length <= 12 || shortcuts.length < 2;
  $("category-nav").replaceChildren(...(hideNav ? [] : shortcuts));
  $("shelf-summary").textContent = preferences.childMode ? "みたい どうがを おしてね。" : matches.length+"本の動画";
  if (!matches.length) {
    const message = preferences.childMode
      ? "みられる どうがが ないよ。おうちの ひとを よんでね。"
      : "条件に合う動画がありません。「絞り込みリセット」ですべての動画に戻れます。";
    $("cards").append(element("p",message));
  }
  updateWatchCount();
}

function buildShelf(entries,key,label,preview = false) {
  const section = element("section","","shelf-group"+(entries.length>2 ? " shelf-wide" : ""));
  const prefix = preview ? "preview-" : "";
  section.id = prefix+"shelf-"+key;
  const heading = element("h3",label,"shelf-title");
  heading.id = prefix+"heading-"+key;
  heading.tabIndex = -1;
  section.setAttribute("aria-labelledby",heading.id);
  const grid = element("div","","shelf-grid");
  grid.append(...entries.map(video=>renderVideoCard(video,preview)));
  section.append(heading,grid);
  return {section,heading};
}

function renderVideoCard(v,preview = false,home = false) {
  const childView = preferences.childMode || preview;
  const card = element("article","","card");
  const cover = button("",()=>openCard(v,preview),"cover-button");
  const drawing = createThumb(v);
  const cardHeading = childView ? v.pictureLabel : v.title;
  cover.append(drawing,element("span",cardHeading,"cover-name"));
  cover.setAttribute("aria-label",cardHeading+(childView ? "、どうがを みる" : "を再生して確認"));
  card.append(cover);
  if (childView) return card;

  // Favorite heart button separated cleanly in top-right corner
  const isFav = preferences.favorites.includes(v.id);
  const favorite = button("",()=>{
    preferences.favorites = preferences.favorites.includes(v.id) ?
      preferences.favorites.filter(id=>id!==v.id) : [...preferences.favorites,v.id];
    save();
    if (filter==="favorites") {
      render();
      $("filters").querySelector('[aria-pressed=true]')?.focus();
    } else {
      const nowFav = preferences.favorites.includes(v.id);
      favorite.setAttribute("aria-pressed",String(nowFav));
      favorite.firstElementChild.textContent = nowFav ? "♥" : "♡";
    }
  },"fav-fab");
  favorite.append(element("span", isFav ? "♥" : "♡"));
  favorite.setAttribute("aria-pressed",String(isFav));
  favorite.setAttribute("aria-label",v.title+"をお気に入りにする");
  card.append(favorite);

  const actions = element("div","","actions");
  actions.append(pickButton(v));
  if (home) {
    card.append(element("p",topics[v.topic].label + "・" + v.age,"meta"),actions);
    return card;
  }
  const parts = [];
  if (!channelFilter) parts.push(shortChannelLabel(v.channel));
  parts.push(v.age);
  if (v.source === "original") parts.push("広告なし");
  else if (v.language === "en") parts.push("英語");
  card.append(element("p",parts.join(" · "),"meta"),actions);
  return card;
}

function syncViewerCardInfo(video) {
  fillThumbElement($("dialog-picture"), video, "dialog-picture");
  $("video-title").textContent = preferences.childMode ? video.pictureLabel : video.title;
  $("video-source").textContent = video.channel + " · " + video.age;
  $("activity-title").textContent = video.play.name;
  $("activity").textContent = video.activity;
  $("materials").textContent = "用意するもの：" + video.play.materials + " ／ あそびの目安：" + video.play.minutes + "分";
  $("steps").replaceChildren(...video.play.steps.map(step => element("li", step)));
  $("prompt").textContent = "声かけの例：" + video.play.prompt;
}
function openCard(video,preview = false) {
  if (!permitted(video)) return;
  if (preview && !currentPreviewVideos().includes(video)) return;
  if (preferences.childMode && !preview && dailyLimit() && preferences.day === today() && preferences.opened >= dailyLimit()) {
    if ($("viewer").open) $("viewer").close();
    updateWatchCount();
    $("limit-finished-title")?.focus();
    return;
  }
  $("viewer").querySelector(".close").textContent = preferences.childMode ? "カードにもどる"
    : preview ? "もどる" : document.body.classList.contains("setup") ? "ホームに戻る" : "一覧に戻る";
  const add = $("viewer-add");
  add.hidden = preferences.childMode || preview;
  const folder = activeAddingFolder();
  const refreshAddBtn = () => {
    const picked = isVideoPicked(video.id);
    if (folder) {
      add.textContent = picked ? `✓ 「${folder.name}」に追加済み（外す）` : `＋ 「${folder.name}」に追加`;
    } else {
      add.textContent = picked ? "✓ 選択中（解除する）" : "＋ この動画を選ぶ";
    }
  };
  refreshAddBtn();
  add.onclick = add.hidden ? null : () => {
    toggleVideoPick(video.id);
    refreshAddBtn();
  };
  syncViewerCardInfo(video);
  $("print").onclick = () => {
    document.body.classList.remove("printing-cards");
    window.print();
  };
  const completed = $("complete");
  function renderCompletion() {
    const done = preferences.played?.[video.id] === today();
    completed.setAttribute("aria-pressed",String(done));
    completed.textContent = done ? "今日の遊びを記録済み" : "遊んだことを記録する";
  }
  renderCompletion();
  completed.onclick = () => {
    preferences.played ??= {};
    if (preferences.played[video.id] === today()) delete preferences.played[video.id];
    else preferences.played[video.id] = today();
    save();
    renderCompletion();
  };
  const returnToCards = preferences.childMode || preview;
  renderPlayback(video, returnToCards, preview);
  if (!$("viewer").open) $("viewer").showModal();
  if (returnToCards) {
    const startBtn = $("watch").querySelector("button");
    if (startBtn) startBtn.click();
  }
}

let nextTimer;
function stopNext() {
  clearInterval(nextTimer);
  $("next-countdown").hidden = true;
}

function renderHistory() {
  const since = new Date(Date.parse(today())-29*86400000).toISOString().slice(0,10);
  const days = new Map();
  for (const item of preferences.history ?? []) {
    if (item.day < since || item.kind === "embed" || item.kind === "link") continue;
    if (!days.has(item.day)) days.set(item.day,[]);
    days.get(item.day).push(item);
  }
  const list = $("history-list");
  list.replaceChildren();
  for (const [day,items] of days) {
    const group = element("details","");
    group.append(element("summary",day.replaceAll("-","/")+"　"+items.length+"回"));
    const rows = element("ul","");
    for (const item of items) {
      const video = videos.find(v=>v.id===item.id);
      const row = element("li",video?.title ?? video?.pictureLabel ?? "配信終了の動画");
      const info = [item.box,video?.channel];
      if (item.seconds > 0) {
        const minutes = Math.floor(item.seconds/60);
        info.push("再生 "+(minutes ? minutes+"分" : "")+item.seconds%60+"秒");
      }
      row.append(element("small",info.filter(Boolean).join(" ・ ")));
      rows.append(row);
    }
    group.append(rows);
    list.append(group);
  }
  if (!days.size) list.append(element("p","視聴履歴はまだありません。"));
  $("history-clear").hidden = !days.size;
}
$("history-open").onclick = ()=>{
  $("more-menu").close();
  renderHistory();
  openModal($("history"));
};
$("history-close").onclick = ()=>$("history").close();
$("history-clear").onclick = ()=>{
  if (!window.confirm("視聴履歴を消去しますか？ 今日の視聴回数はそのままです。")) return;
  if (!save({...preferences,history:[]})) return;
  preferences.history = [];
  renderHistory();
};

function playbackSequence(preview = false) {
  if (preview) return currentPreviewVideos();
  return boxVideos({cards:preferences.allowed}).filter(inChildShelf);
}
function childSequence() {
  return playbackSequence(false);
}
function showPlaybackNavigation(video, preview = false) {
  const sequence = playbackSequence(preview);
  const current = sequence.indexOf(video);
  const previous = sequence[current - 1];
  const next = sequence[current + 1];
  const progress = $("viewer-progress");
  progress.hidden = sequence.length < 2 || current < 0;
  if (!progress.hidden) progress.textContent = `${current + 1} / ${sequence.length}`;
  $("play-nav").hidden = sequence.length < 1;
  for (const [id, entry] of [["previous-card", previous], ["repeat-card", video], ["next-card", next]]) {
    $(id).hidden = !entry;
    $(id).onclick = entry ? () => openCard(entry, preview) : null;
  }
  return next;
}
function countChildPlayback(video, kind) {
  if (!preferences.childMode) return;
  const day = today();
  if (preferences.day !== day) Object.assign(preferences, {day, opened: 0});
  preferences.opened++;
  let entry;
  // The daily allowance only needs a total, never a YouTube viewing log.
  if (kind === "local") {
    const history = preferences.history ?? [];
    const from = new Date(Date.parse(day) - 29 * 86400000).toISOString().slice(0, 10);
    entry = {day, id: video.id, box: activeBasketName(), kind};
    preferences.history = [entry, ...history.filter(item => item.day >= from && item.kind !== "link" && item.kind !== "embed")];
  }
  save();
  updateWatchCount();
  return entry;
}
let activeFilmTrackCleanup = null;
function trackPlaybackTime(film, entry) {
  if (activeFilmTrackCleanup) {
    activeFilmTrackCleanup();
    activeFilmTrackCleanup = null;
  }
  if (!entry) return;
  const record = () => {
    let seconds = 0;
    const played = film.played;
    for (let i = 0; i < played.length; i++) seconds += played.end(i) - played.start(i);
    entry.seconds = Math.round(seconds);
    save();
  };
  const onEnded = () => {
    record();
    cleanup();
  };
  const cleanup = () => {
    film.removeEventListener("pause", record);
    film.removeEventListener("ended", onEnded);
    if (activeFilmTrackCleanup === cleanup) activeFilmTrackCleanup = null;
  };
  activeFilmTrackCleanup = cleanup;
  film.addEventListener("pause", record);
  film.addEventListener("ended", onEnded);
}
function isAutoNextEnabled(returnToCards, preview = false) {
  if (!returnToCards) return false;
  return preview ? $("preview-auto-next").checked : preferences.autoNext !== false;
}
function remainingAllowance() {
  const limit = dailyLimit();
  if (!preferences.childMode || !limit) return Infinity;
  const count = preferences.day === today() ? preferences.opened : 0;
  return Math.max(0, limit - count);
}
function buildYouTubeRun(video, returnToCards, preview = false) {
  const sequence = returnToCards ? playbackSequence(preview) : [video];
  const startOffsetInSeq = Math.max(0, sequence.indexOf(video));
  if (!isAutoNextEnabled(returnToCards, preview)) {
    return {run: [video], sequence, startOffsetInSeq, afterRun: null};
  }
  const maxAllowed = Math.min(50, Math.max(1, remainingAllowance()));
  const run = [];
  for (let i = startOffsetInSeq; i < sequence.length && run.length < maxAllowed; i++) {
    const item = sequence[i];
    if (item.source === "original" || !youtubeReady(item)) break;
    run.push(item);
  }
  if (!run.length) run.push(video);
  const afterIndex = startOffsetInSeq + run.length;
  const afterRun = afterIndex < sequence.length ? sequence[afterIndex] : null;
  return {run, sequence, startOffsetInSeq, afterRun};
}

function finishPlayback(video, returnToCards, next, preview = false) {
  if (!returnToCards) {
    renderPlayback(video, false, false);
    $("activity-title").focus();
    return;
  }
  const allowAuto = isAutoNextEnabled(returnToCards, preview);
  const limitHit = preferences.childMode && !$("limit-finished").hidden;
  const nextStillValid = next && canHandOver(next) && (preview ? currentPreviewVideos().includes(next) : inChildShelf(next));
  if (!allowAuto || !nextStillValid || limitHit || document.hidden) {
    $("viewer").close();
    return;
  }
  // Advance immediately without a 5-second timer so mobile browsers preserve continuous playback
  updateWatchCount();
  if (preferences.childMode && !$("limit-finished").hidden) return $("viewer").close();
  openCard(next, preview);
}

let iframeApi;
let embeddedPlayer = null;
let embeddedPlayerReady = false;
let playerTimeout;
let ytWatchdog;
let ytSession = null;
let ytToken = 0;
let consecutiveYtErrors = 0;

function loadIframeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (iframeApi) return iframeApi;
  iframeApi = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.referrerPolicy = "strict-origin-when-cross-origin";
    const timeout = setTimeout(fail, 12000);
    function fail() {
      clearTimeout(timeout);
      script.remove();
      iframeApi = null;
      reject(new Error("YouTube player unavailable"));
    }
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      resolve(window.YT);
    };
    script.onerror = fail;
    document.head.append(script);
  });
  return iframeApi;
}
function clearPlayback(destroyYT = true) {
  stopNext();
  clearTimeout(playerTimeout);
  clearTimeout(ytWatchdog);
  if (activeFilmTrackCleanup) {
    activeFilmTrackCleanup();
    activeFilmTrackCleanup = null;
  }
  $("play-nav").hidden = true;
  $("viewer-progress").hidden = true;
  const activeVideo = $("player").querySelector("video");
  if (activeVideo) {
    activeVideo.pause();
    if (destroyYT) {
      activeVideo.removeAttribute("src");
      try { activeVideo.load(); } catch {}
    }
  }
  $("watch").replaceChildren();
  if (destroyYT) {
    ytToken++;
    ytSession = null;
    embeddedPlayerReady = false;
    const current = embeddedPlayer;
    embeddedPlayer = null;
    try { current?.destroy(); } catch {}
    $("player").replaceChildren();
    $("viewer").classList.remove("watching");
  }
}
function handleYouTubeFail(session, code) {
  if (!ytSession || ytSession.token !== session.token || !$("viewer").open) return;
  const {video, returnToCards, preview} = session;
  clearPlayback(true);
  const kid = Boolean(preferences.childMode);
  const blocked = [100, 101, 150].includes(code);
  const watch = $("watch");
  watch.replaceChildren(element("p", blocked
    ? (kid ? "いま ここでは みられないよ。" : "この動画はここでは再生できません。")
    : (kid ? "つながらないよ。おうちの ひとを よんでね。" : "動画を読み込めませんでした。通信環境をご確認ください。"), "helper"));
  if (!blocked && $("limit-finished").hidden) {
    watch.append(button(kid ? "もういちど" : "もう一度試す", () => openCard(video, preview)));
  }
  if (returnToCards && ($("limit-finished").hidden || preview)) showPlaybackNavigation(video, preview);
  if (!returnToCards) watch.append(youtubeLink(video));
}
function resolveRunIndex(playerTarget, session) {
  try {
    const vid = playerTarget?.getVideoData?.()?.video_id;
    if (vid) {
      const byId = session.run.findIndex(v => v.id === vid);
      if (byId >= 0) return byId;
    }
  } catch {}
  return session.currentIndex;
}
function syncYouTubeSessionUI(session) {
  const currentVideo = session.run[session.currentIndex] ?? session.video;
  session.video = currentVideo;
  syncViewerCardInfo(currentVideo);
  if (!session.returnToCards) {
    $("viewer-progress").hidden = true;
    $("play-nav").hidden = true;
    return;
  }
  const overallIdx = session.startOffsetInSeq + session.currentIndex;
  const total = session.sequence.length;
  const progress = $("viewer-progress");
  progress.hidden = total < 2;
  if (!progress.hidden) {
    const autoBadge = session.run.length > 1 ? " · れんぞく" : "";
    progress.textContent = `${overallIdx + 1} / ${total}${autoBadge}`;
  }
  const prevOverall = session.sequence[overallIdx - 1];
  const nextOverall = session.sequence[overallIdx + 1];
  $("play-nav").hidden = total < 1;

  const prevBtn = $("previous-card");
  prevBtn.hidden = !prevOverall;
  prevBtn.onclick = prevOverall ? () => {
    clearTimeout(ytWatchdog);
    openCard(prevOverall, session.preview);
  } : null;

  const repeatBtn = $("repeat-card");
  repeatBtn.hidden = false;
  repeatBtn.onclick = () => {
    clearTimeout(ytWatchdog);
    if (embeddedPlayer && embeddedPlayerReady) {
      try {
        embeddedPlayer.seekTo(0, true);
        embeddedPlayer.playVideo();
        return;
      } catch {}
    }
    openCard(currentVideo, session.preview);
  };

  const nextBtn = $("next-card");
  nextBtn.hidden = !nextOverall;
  nextBtn.onclick = nextOverall ? () => {
    clearTimeout(ytWatchdog);
    openCard(nextOverall, session.preview);
  } : null;
}
function playYouTube(video, returnToCards, preview = false) {
  const player = $("player");
  const watch = $("watch");
  const viewer = $("viewer");
  const kid = Boolean(preferences.childMode);
  const {run, sequence, startOffsetInSeq, afterRun} = buildYouTubeRun(video, returnToCards, preview);
  const message = text => watch.replaceChildren(element("p", text, "helper"));
  const token = ++ytToken;
  const session = {
    video,
    returnToCards,
    preview,
    sequence,
    startOffsetInSeq,
    run,
    afterRun,
    currentIndex: 0,
    countedIndices: new Set(),
    ended: false,
    token
  };
  ytSession = session;

  viewer.classList.add("watching");
  viewer.scrollTop = 0;
  syncYouTubeSessionUI(session);
  clearTimeout(playerTimeout);
  clearTimeout(ytWatchdog);
  playerTimeout = setTimeout(() => handleYouTubeFail(session), 18000);

  // Fresh official <div> mount with native YouTube playlist parameter so mobile Safari/Chrome auto-advance seamlessly
  embeddedPlayerReady = false;
  if (embeddedPlayer) {
    try { embeddedPlayer.destroy(); } catch {}
    embeddedPlayer = null;
  }
  const mount = document.createElement("div");
  mount.className = "yt-mount";
  player.replaceChildren(mount);
  message(kid ? "どうがを よみこんでいるよ…" : "動画を読み込んでいます…");

  const playerVars = {
    autoplay: 1,
    playsinline: 1,
    rel: 0,
    hl: "ja",
    enablejsapi: 1,
    origin: location.origin
  };

  function mountPlayer(api) {
    if (!ytSession || ytSession.token !== token || !viewer.open || !mount.isConnected) return;
    embeddedPlayer = new api.Player(mount, {
      width: "100%",
      height: "100%",
      videoId: video.id,
      host: "https://www.youtube-nocookie.com",
      playerVars,
      events: {
        onReady(event) {
          embeddedPlayerReady = true;
          const active = ytSession;
          if (!active || active.token !== token || !viewer.open) return;
          clearTimeout(playerTimeout);
          if (preferences.childMode && !youtubeReady(active.video)) return handleYouTubeFail(active, 150);
          try {
            const iframe = event.target.getIframe?.();
            if (iframe) iframe.title = active.video.title + "（YouTube）";
            if (!document.hidden) event.target.playVideo();
          } catch {}
          setTimeout(() => {
            if (ytSession?.token === token && !ytSession.countedIndices.size && viewer.open && !document.hidden) {
              const contNote = active.run.length > 1 ? "（2ほんめからは じどうで つづくよ）" : "";
              message(preferences.childMode
                ? `うごかない ときは、▶ を おしてね${contNote}`
                : `再生が始まらないときは、動画の ▶ を押してください${active.run.length > 1 ? "（2本目からは自動で連続再生されます）" : "。"}`);
            }
          }, 1500);
        },
        onStateChange(event) {
          const active = ytSession;
          if (!active || active.token !== token || active.ended || !viewer.open) return;
          const state = event.data;
          if (state === api.PlayerState.PLAYING || state === api.PlayerState.BUFFERING) {
            clearTimeout(ytWatchdog);
            const idx = resolveRunIndex(event.target, active);
            if (idx !== active.currentIndex) {
              active.currentIndex = idx;
              syncYouTubeSessionUI(active);
            }
            if (state === api.PlayerState.PLAYING) {
              consecutiveYtErrors = 0;
              watch.replaceChildren();
              if (!active.countedIndices.has(active.currentIndex)) {
                active.countedIndices.add(active.currentIndex);
                countChildPlayback(active.video, "embed");
              }
            }
            return;
          }
          if (state === api.PlayerState.ENDED) {
            const idx = resolveRunIndex(event.target, active);
            if (idx !== active.currentIndex) {
              active.currentIndex = idx;
              syncYouTubeSessionUI(active);
            }
            if (active.returnToCards && idx < active.run.length - 1) {
              if (preferences.childMode && !active.preview && (!$("limit-finished").hidden || remainingAllowance() <= 0)) {
                active.ended = true;
                $("viewer").close();
                return;
              }
              const nextIdx = idx + 1;
              const nextVid = active.run[nextIdx];
              active.currentIndex = nextIdx;
              syncYouTubeSessionUI(active);
              try {
                const iframe = event.target.getIframe?.();
                if (iframe) iframe.title = nextVid.title + "（YouTube）";
                event.target.loadVideoById(nextVid.id);
              } catch {
                openCard(nextVid, active.preview);
                return;
              }
              clearTimeout(ytWatchdog);
              ytWatchdog = setTimeout(() => {
                if (ytSession?.token !== token || ytSession.ended || !viewer.open || document.hidden) return;
                if (ytSession.currentIndex === nextIdx && !ytSession.countedIndices.has(nextIdx)) {
                  try {
                    const st = event.target.getPlayerState?.();
                    if (st === api.PlayerState.ENDED || st === api.PlayerState.CUED || st === api.PlayerState.UNSTARTED) {
                      if (preferences.childMode && !ytSession.preview && remainingAllowance() <= 0) {
                        ytSession.ended = true;
                        $("viewer").close();
                        return;
                      }
                      event.target.playVideo();
                    }
                  } catch {}
                }
              }, 1600);
              return;
            }
            active.ended = true;
            finishPlayback(active.video, active.returnToCards, active.afterRun, active.preview);
          }
        },
        onAutoplayBlocked() {
          if (ytSession?.token === token && viewer.open) {
            message(preferences.childMode ? "▶ を おしてね。" : "動画の ▶ を押してください。");
          }
        },
        onError(event) {
          const active = ytSession;
          if (!active || active.token !== token) return;
          consecutiveYtErrors += 1;
          const offlineFallback = !navigator.onLine && active.afterRun?.source === "original" ? active.afterRun : null;
          const fallbackNext = offlineFallback ?? (
            navigator.onLine && active.returnToCards && consecutiveYtErrors < 3
              ? (active.currentIndex < active.run.length - 1 ? active.run[active.currentIndex + 1] : active.afterRun)
              : null
          );
          if (fallbackNext && (!preferences.childMode || active.preview || remainingAllowance() > 0)) {
            openCard(fallbackNext, active.preview);
            return;
          }
          consecutiveYtErrors = 0;
          handleYouTubeFail(active, event.data);
        }
      }
    });
  }

  // Mount synchronously when YT API is already preloaded to preserve mobile user-gesture autoplay
  if (window.YT?.Player) {
    mountPlayer(window.YT);
  } else {
    loadIframeApi().then(mountPlayer).catch(() => handleYouTubeFail(session));
  }
}
function playOriginalMedia(video, returnToCards, preview = false) {
  const player = $("player");
  const watch = $("watch");
  const viewer = $("viewer");
  let currentVideo = video;

  function canStartPlayback() {
    if (preferences.childMode && dailyLimit() && preferences.day === today() && preferences.opened >= dailyLimit()) {
      clearPlayback(true);
      watch.replaceChildren(element("p", "きょうの どうがは おしまい。また あした みようね。"));
      return false;
    }
    return true;
  }
  if (!canStartPlayback()) return;

  const film = document.createElement("video");
  film.controls = true;
  film.playsInline = true;
  film.disablePictureInPicture = true;
  player.replaceChildren(film);
  viewer.classList.add("watching");
  watch.replaceChildren();
  viewer.scrollTop = 0;

  let nextVideo = null;
  let counted = false;

  function loadIntoFilm(entry) {
    if (!canStartPlayback()) return;
    currentVideo = entry;
    counted = false;
    syncViewerCardInfo(entry);
    film.setAttribute("aria-label", entry.title);
    nextVideo = returnToCards ? showPlaybackNavigation(entry, preview) : null;
    if (returnToCards) {
      $("repeat-card").onclick = () => {
        if (film.isConnected) {
          film.currentTime = 0;
          film.play().catch(() => {});
          return;
        }
        openCard(entry, preview);
      };
    }
    film.src = entry.media;
    film.play().catch(() => {
      if (film.isConnected && !film.error) {
        watch.replaceChildren(element("p", "▶ をおしてね。", "helper"));
      }
    });
  }

  film.addEventListener("playing", () => {
    if (!viewer.open || player.firstElementChild !== film || counted) return;
    counted = true;
    watch.replaceChildren();
    trackPlaybackTime(film, countChildPlayback(currentVideo, "local"));
  });
  film.addEventListener("ended", () => {
    if (!viewer.open || player.firstElementChild !== film) return;
    const allowAuto = isAutoNextEnabled(returnToCards, preview);
    const limitHit = preferences.childMode && !$("limit-finished").hidden;
    if (returnToCards && allowAuto && !limitHit && !document.hidden && nextVideo?.source === "original") {
      // Reuse the same <video> element so iOS/Android autoplay continues with zero user tap
      loadIntoFilm(nextVideo);
      return;
    }
    finishPlayback(currentVideo, returnToCards, nextVideo, preview);
  });
  film.addEventListener("error", () => {
    watch.replaceChildren(element("p", "どうがが うつらないよ。カードに もどって、もういちど おしてね。"));
  });

  loadIntoFilm(currentVideo);
}
function renderPlayback(video, returnToCards, preview = false) {
  clearPlayback(true);
  const watch = $("watch");

  function canStartPlayback() {
    if (preferences.childMode && dailyLimit() && preferences.day === today() && preferences.opened >= dailyLimit()) {
      clearPlayback(true);
      watch.replaceChildren(element("p", "きょうの どうがは おしまい。また あした みようね。"));
      return false;
    }
    return true;
  }
  if (video.source === "original") {
    watch.append(button("▶ どうがを みる", () => {
      if (canStartPlayback()) playOriginalMedia(video, returnToCards, preview);
    }, "primary"));
    return;
  }
  const checked = currentCheck(video);
  const eligible = youtubeReady(video);
  if (eligible) {
    const start = button("▶ どうがを みる", () => {
      if (!canStartPlayback()) return;
      if (!youtubeReady(video)) return renderPlayback(video, returnToCards, preview);
      playYouTube(video, returnToCards, preview);
    }, "primary");
    watch.append(start);
    return;
  }

  let message = "この どうがは じゅんびちゅうだよ。";
  if (!preferences.childMode) {
    if (checked) message = "この動画は現在、カード内では再生できません。";
    else message = "この動画は、カード内での再生を確認中です。";
  } else if (checked) message = "この どうがは いま ここでは みられないよ。";
  watch.append(element("p", message, "helper"));
  if (returnToCards) return;
  watch.append(youtubeLink(video));
}
function youtubeLink(video) {
  const link = element("a", "YouTubeで見る", "youtube-link");
  link.setAttribute("aria-label", "YouTubeで見る（別のタブで開く）");
  link.href = video.watch;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

/* Lightweight Handoff Preview Sheet (no parent double-modal!) */
let previewContext = null;
function currentPreviewVideos() {
  if (!previewContext) return [];
  if (previewContext.mode === "editor") {
    return boxVideos(basketDrafts[draftIndex]);
  }
  return boxVideos({cards: previewContext.ids});
}
function updatePreviewLimitUI(count = preferences.day === today() ? preferences.opened : 0) {
  if (!previewContext) return;
  const base = previewContext.limit;
  const limit = base ? dailyLimit(base) : null;
  const reached = Boolean(limit && count >= limit);
  const ready = currentPreviewVideos();
  for (const btn of $("preview-limit-options").children) {
    const val = btn.dataset.plimit ? Number(btn.dataset.plimit) : null;
    btn.setAttribute("aria-pressed", String(val === (base || null)));
  }
  const msg = reached ? "今日は上限に達しました。「制限なし」にするか回数を増やしてください。" : "";
  $("preview-watch-count").textContent = limit ? `今日の視聴：${count}回 / 上限${limit}回${msg ? "　" + msg : ""}` : "";
  $("preview-handoff").disabled = reached || !ready.length;
  $("preview-merge-existing").disabled = reached || !ready.length;
  $("preview-save").disabled = !ready.length;
}
function renderQuickPreview() {
  if (!previewContext) return;
  const ready = currentPreviewVideos();
  $("preview-next-option").hidden = ready.length < 2;
  const total = previewContext.mode === "editor" ? basketDrafts[draftIndex].cards.length : previewContext.ids.length;
  $("preview-empty-note").hidden = ready.length === total && ready.length > 0;
  $("preview-empty-note").textContent = ready.length
    ? "今はここで再生できない動画が" + (total-ready.length) + "本あります。下のカードだけがお子さんの画面に並びます。"
    : "今はここで再生できる動画がありません。戻って別の動画を選んでください。";
  $("handoff-preview-summary").hidden = !ready.length;

  const existing = preferences.baskets?.find(box => box.id === preferences.activeBasket);
  const canMerge = previewContext.mode === "picks" && existing && boxVideos(existing).length > 0;
  $("preview-merge-existing").hidden = !canMerge;
  if (canMerge) {
    $("preview-merge-existing").textContent = `「${existing.name}」に追加して渡す`;
  }
  $("preview-open-editor").hidden = previewContext.mode === "editor";
  $("preview-close").textContent = previewContext.mode === "editor" ? "編集に戻る" : "戻る";
  $("preview-basket-name").textContent = previewContext.name;
  const previewLine = $("preview-line-share");
  if (previewLine) {
    previewLine.hidden = !ready.length;
    if (ready.length) previewLine.href = buildLineShareUrl(previewContext.name, ready.map(v => v.id));
  }

  const grid = $("preview-cards");
  grid.replaceChildren();
  if (ready.length) {
    const {section} = buildShelf(ready, "selected", "再生順", true);
    if (ready.length > 1) section.querySelectorAll(".card").forEach((card,index) => {
      const item = ready[index];
      const row = element("div","","order-controls");
      const move = delta => {
        const ids = previewContext.mode === "editor" ? basketDrafts[draftIndex].cards : previewContext.ids;
        const from = ids.indexOf(item.id);
        const to = ids.indexOf(ready[index+delta]?.id);
        if (from < 0 || to < 0) return;
        [ids[from],ids[to]] = [ids[to],ids[from]];
        if (previewContext.mode === "picks") {
          quickPicks.clear();
          ids.forEach(id=>quickPicks.add(id));
        }
        renderQuickPreview();
        const moved = grid.querySelectorAll(".order-controls")[index+delta];
        const focus = moved.querySelector(delta<0?".earlier":".later");
        (focus.disabled ? moved.querySelector("button:enabled") : focus).focus({preventScroll:true});
        moved.closest(".card").scrollIntoView({block:"nearest"});
        $("order-status").textContent = item.title+"を"+(index+delta+1)+"番目に移動しました。";
      };
      const earlier = button("←",()=>move(-1),"earlier");
      const later = button("→",()=>move(1),"later");
      earlier.disabled = index===0;
      later.disabled = index===ready.length-1;
      earlier.setAttribute("aria-label",item.title+"を1つ前へ");
      later.setAttribute("aria-label",item.title+"を1つ後ろへ");
      row.append(earlier,element("span",String(index+1)),later);
      card.append(row);
    });
    grid.append(section);
  }
  $("order-hint").hidden = ready.length < 2;
  $("preview-cards").classList.toggle("compact-shelf", ready.length <= 6);
  $("preview-handoff").textContent = ready.length ? `${ready.length}本を子どもに渡す` : "子どもに渡す";
  updatePreviewLimitUI();
}
function openQuickPreview(ctx) {
  previewContext = {
    mode: ctx.mode,
    folderId: ctx.folderId ?? null,
    name: ctx.name,
    ids: [...ctx.ids],
    limit: ctx.limit !== undefined ? ctx.limit : (preferences.limit || null),
    autoNext: ctx.autoNext !== undefined ? ctx.autoNext : (preferences.autoNext !== false)
  };
  $("order-status").textContent = "";
  $("preview-auto-next").checked = previewContext.autoNext;
  $("preview-more-options").open = false;
  renderQuickPreview();
  if (!$("handoff-preview").open) $("handoff-preview").showModal();
  $("handoff-preview").scrollTop = 0;
}

function commitQuickBox({name, ids, folderId, limit, autoNext, handToChild, mergeIntoActive}) {
  const validIds = new Set(videos.map(v => v.id));
  const cleanIds = [...new Set(ids.filter(id => validIds.has(id)))];
  const existingBoxes = preferences.baskets?.length
    ? structuredClone(preferences.baskets)
    : (preferences.allowed?.length ? [{id:"first", name:"マイフォルダ", cards:[...preferences.allowed], family:[]}] : []);

  let targetBox;
  if (folderId) {
    targetBox = existingBoxes.find(b => b.id === folderId);
    if (targetBox) targetBox.cards = cleanIds;
  }
  if (!targetBox && mergeIntoActive && existingBoxes.length) {
    targetBox = existingBoxes.find(b => b.id === preferences.activeBasket) ?? existingBoxes[0];
    targetBox.cards = [...new Set([...targetBox.cards, ...cleanIds])];
  } else if (!targetBox) {
    const sameOrderKey = cleanIds.join(",");
    const identical = existingBoxes.find(b => (b.cards ?? []).join(",") === sameOrderKey);
    if (identical) {
      targetBox = identical;
    } else {
      targetBox = {id:makeId(), name, cards:cleanIds, family:[]};
      existingBoxes.push(targetBox);
    }
  }

  const allowed = boxVideos(targetBox).map(v => v.id);
  if (handToChild && !allowed.length) return false;
  const effectiveLimit = dailyLimit(limit);
  if (handToChild && effectiveLimit && preferences.day === today() && preferences.opened >= effectiveLimit) {
    updatePreviewLimitUI();
    return false;
  }

  const next = {
    ...preferences,
    allowYouTube: true,
    allowed,
    baskets: existingBoxes,
    activeBasket: targetBox.id,
    limit: limit || null,
    autoNext: Boolean(autoNext),
    childMode: Boolean(handToChild)
  };
  if (!save(next)) {
    $("home-status").textContent = "フォルダを保存できませんでした。ブラウザーの設定をご確認ください。";
    return false;
  }
  preferences = next;
  quickPicks.clear();
  activeAddingFolderId = null;
  $("handoff-preview").close();
  if (handToChild) showChildMode();
  else showHome(`「${targetBox.name}」を保存しました。`);
  return true;
}

$("preview-limit-options").addEventListener("click", event => {
  const btn = event.target.closest("button[data-plimit]");
  if (!btn || !previewContext) return;
  previewContext.limit = btn.dataset.plimit ? Number(btn.dataset.plimit) : null;
  if (previewContext.mode === "editor") {
    $("limit").value = btn.dataset.plimit;
    updateLimitButtons();
  }
  updatePreviewLimitUI();
});
$("preview-auto-next").onchange = () => {
  if (!previewContext) return;
  previewContext.autoNext = $("preview-auto-next").checked;
  if (previewContext.mode === "editor") $("auto-next").checked = previewContext.autoNext;
};
$("preview-close").onclick = () => $("handoff-preview").close();
$("preview-save").onclick = () => {
  if (!previewContext) return;
  if (previewContext.mode === "editor") return saveBasket(false);
  commitQuickBox({
    name: previewContext.name,
    ids: previewContext.ids,
    folderId: previewContext.folderId,
    limit: previewContext.limit,
    autoNext: $("preview-auto-next").checked,
    handToChild: false,
    mergeIntoActive: false
  });
};
$("preview-handoff").onclick = () => {
  if (!previewContext) return;
  if (previewContext.mode === "editor") return saveBasket(true);
  commitQuickBox({
    name: previewContext.name,
    ids: previewContext.ids,
    folderId: previewContext.folderId,
    limit: previewContext.limit,
    autoNext: $("preview-auto-next").checked,
    handToChild: true,
    mergeIntoActive: false
  });
};
$("preview-merge-existing").onclick = () => {
  if (!previewContext) return;
  commitQuickBox({
    name: previewContext.name,
    ids: previewContext.ids,
    limit: previewContext.limit,
    autoNext: $("preview-auto-next").checked,
    handToChild: true,
    mergeIntoActive: true
  });
};
$("preview-open-editor").onclick = () => {
  if (!previewContext) return;
  const ctx = previewContext;
  $("handoff-preview").close();
  openParent(ctx.folderId || null, () => {
    $("auto-next").checked = ctx.autoNext;
    $("limit").value = ctx.limit ?? "";
    updateLimitButtons();
    if (ctx.mode === "folder" && basketDrafts[draftIndex].id === ctx.folderId) {
      basketDrafts[draftIndex].cards = [...ctx.ids];
      renderBasket();
    }
    if (ctx.mode === "preset" || ctx.mode === "import" || ctx.mode === "picks") {
      if (preferences.baskets?.length || preferences.allowed?.length) createBasket();
      const draft = basketDrafts[draftIndex];
      draft.name = ctx.name;
      draft.cards = [...ctx.ids];
      draft.family = [];
      renderBasket();
    }
  });
};

/* Full Parent Editor (accessed via マイフォルダ -> 編集 or メニュー -> フォルダの編集) */
let basketDrafts = [];
let draftIndex = 0;
let openedBasketState = "";
function basketState() {
  const boxes = basketDrafts;
  const limit = $("limit").validity.badInput ? "invalid" : $("limit").value;
  return JSON.stringify([boxes, limit, $("auto-next").checked, $("parent-lock").checked]);
}
function previewBasketFromEditor() {
  const draft = basketDrafts[draftIndex];
  const ready = boxVideos(draft);
  if (!ready.length) return;
  openQuickPreview({
    mode: "editor",
    folderId: draft.id,
    name: draft.name,
    ids: draft.cards,
    limit: $("limit").validity.valid ? ($("limit").valueAsNumber || null) : null,
    autoNext: $("auto-next").checked
  });
}
function updateDraftLimit(count = preferences.day === today() ? preferences.opened : 0) {
  const base = $("limit").valueAsNumber;
  const limit = $("limit").validity.valid && dailyLimit(base);
  $("extra-note").hidden = !limit || limit === base;
  $("extra-note").textContent = `いつもの${base}回 ＋ 今日だけ${limit-base}回 ＝ 合計${limit}回`;
  const reached = Boolean(limit && count >= limit);
  const message = reached ? "今日は上限に達しました。今すぐ見るには、上限を増やすか「制限なし」を選んでください。" : "";
  $("draft-limit-note").textContent = message;
  $("draft-limit-note").hidden = !reached;
  $("handoff").disabled = reached || $("show-handoff-preview").hidden;
}
function updateBasketCount() {
  const selected = boxVideos(basketDrafts[draftIndex]);
  const ready = selected.length;
  $("basket-count").textContent = ready
    ? `選択中 ${ready}本`
    : "見せたい動画を選んでください。";
  $("show-handoff-preview").hidden = ready === 0;
  $("open-print").hidden = ready === 0;
  $("share-box").hidden = ready === 0 || !["https:", "http:"].includes(location.protocol);
  updateDraftLimit();
  $("handoff").textContent = ready ? `保存して子どもに渡す（${ready}本）` : "保存して子どもに渡す";
}
function renderBasket() {
  const draft = basketDrafts[draftIndex];
  $("basket-switch").hidden = basketDrafts.length < 2;
  $("basket-select").replaceChildren(...basketDrafts.map((box,index) => {
    const option = element("option",box.name);
    option.value = String(index);
    return option;
  }));
  $("basket-select").value = String(draftIndex);
  $("basket-name").value = draft.name;
  renderBasketChoices();
}
function renderBasketChoices() {
  const draft = basketDrafts[draftIndex];
  const terms = searchTerms($("basket-query").value);
  const matches = videos.filter(video=>matchesSearch(video,terms) && canHandOver(video));
  $("basket-search-status").textContent = terms.length
    ? (matches.length ? `検索結果：${matches.length}件` : "条件に合う動画はありません。") : "";
  $("ready-choices").hidden = false;
  $("ready-choices").replaceChildren(...renderChoiceGroups(matches,draft));
  if (!matches.length) $("ready-choices").append(element("p","条件に合う動画がありません。","helper"));
  updateBasketCount();
}
function renderChoiceGroups(entries,draft) {
  const groups = [];
  for (const [topic,{label:name}] of Object.entries(topics)) {
    const members = entries.filter(video=>video.topic===topic);
    if (!members.length) continue;
    const group = element("fieldset","","choice-group");
    const boxes = [];
    const toggle = button("",()=>{
      const add = !boxes.every(input=>input.checked);
      for (const input of boxes) input.checked = add;
      changed();
    },"group-toggle");
    function changed() {
      const groupIds = new Set(boxes.map(input=>input.value));
      const chosen = boxes.filter(input=>input.checked).map(input=>input.value);
      const otherCards = draft.cards.filter(id=>!groupIds.has(id) || chosen.includes(id));
      draft.cards = [...new Set([...otherCards,...chosen])];
      $("basket-message").textContent = "";
      syncGroup();
      updateBasketCount();
    }
    function syncGroup() {
      const all = boxes.every(input=>input.checked);
      toggle.textContent = all ? "すべて外す" : "すべて選ぶ";
      toggle.setAttribute("aria-label", name+"の動画を"+toggle.textContent);
    }
    group.append(element("legend",name),toggle);
    for (const video of members) {
      const label = element("label","","choice-option");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = video.id;
      input.checked = draft.cards.includes(video.id);
      input.addEventListener("change",changed);
      boxes.push(input);
      const copy = element("span","","choice-copy");
      const status = video.source === "original" ? "広告なし" : (video.language === "en" ? "英語" : "YouTube");
      copy.append(element("strong",video.title),element("small",shortChannelLabel(video.channel)+" · "+status));
      const illustration = createThumb(video, "choice-picture");
      label.append(input,illustration,copy);
      group.append(label);
    }
    syncGroup();
    groups.push(group);
  }
  return groups;
}
function renderBasketPresets() {
  const presets = starterBaskets.flatMap(preset=>{
    const ids = boxVideos({cards:preset.ids}).map(video=>video.id);
    if (!ids.length) return [];
    return [button(preset.name+"（"+ids.length+"本）",()=>{
      const draft = basketDrafts[draftIndex];
      const added = ids.filter(id=>!draft.cards.includes(id));
      draft.cards.push(...added);
      renderBasketChoices();
      $("basket-message").textContent = added.length ? added.length+"本を追加しました。" : "このセットの動画はすでに選ばれています。";
    },"preset")];
  });
  $("basket-presets").replaceChildren(...presets);
  $("preset-section").hidden = !presets.length;
}
let staged = [];
function stagePicks(box,ids) {
  for (const id of ids) {
    const video = videos.find(v=>v.id===id);
    if (!video) continue;
    staged.push({id,hadCard:box.cards.includes(id)});
    addToBox(box,video);
  }
  $("basket-message").textContent = staged.length ? `選択中の${staged.length}本をこのフォルダに入れます。` : "";
}
function movePicks(index) {
  const source = basketDrafts[draftIndex];
  for (const {id,hadCard} of staged) {
    if (!source.cards.includes(id)) quickPicks.delete(id);
    if (!hadCard) source.cards = source.cards.filter(card=>card!==id);
  }
  draftIndex = index;
  staged = [];
  stagePicks(basketDrafts[draftIndex],quickPicks);
  renderBasket();
}
function showOrganizer(targetFolderId = null) {
  $("parent-title").textContent = "フォルダの編集";
  $("parent-close").textContent = "閉じる";
  $("gate").hidden = true;
  $("controls").hidden = false;
  $("basket-save-error").hidden = true;
  const validIds = new Set(videos.map(video=>video.id));
  const boxes = preferences.baskets?.length ? preferences.baskets : [
    {id:"first",name:"マイフォルダ",cards:preferences.allowed ?? [],family:[]}
  ];
  basketDrafts = boxes.map(box=>({...box,cards:box.cards.filter(id=>validIds.has(id)),family:[]}));
  const wantedId = targetFolderId || preferences.activeBasket;
  draftIndex = Math.max(0,basketDrafts.findIndex(box=>box.id===wantedId));
  $("basket-message").textContent = "";
  $("basket-query").value = "";
  $("limit").value = preferences.limit ?? "";
  updateLimitButtons();
  $("auto-next").checked = preferences.autoNext !== false;
  $("parent-lock").checked = isParentLockEnabled();
  staged = [];
  stagePicks(basketDrafts[draftIndex],quickPicks);
  openedBasketState = basketState();
  renderBasketPresets();
  renderBasket();
  $("parent").scrollTop = 0;
  $("parent-title").focus({preventScroll:true});
}
$("basket-select").addEventListener("change",()=>movePicks(Number($("basket-select").value)));
$("basket-name").addEventListener("input",()=>{
  const name = clampName($("basket-name").value, 30) || "マイフォルダ";
  basketDrafts[draftIndex].name = name;
  if ($("basket-select").options[draftIndex]) $("basket-select").options[draftIndex].textContent = name;
});
function createBasket() {
  const box = {id:makeId(),name:"フォルダ "+(basketDrafts.length+1),cards:[],family:[]};
  basketDrafts.push(box);
  movePicks(basketDrafts.length-1);
}
$("basket-new").addEventListener("click",()=>{
  createBasket();
  $("basket-name").select();
});
$("basket-delete").addEventListener("click",()=>{
  const current = basketDrafts[draftIndex];
  if (!current) return;
  if (!window.confirm(`「${current.name}」フォルダを削除しますか？`)) return;
  const deletedId = current.id;
  basketDrafts.splice(draftIndex, 1);
  const nextWeekdays = preferences.weekdays
    ? preferences.weekdays.map(dayList => (Array.isArray(dayList) ? dayList : [dayList]).filter(id => id !== deletedId))
    : undefined;
  const nextActive = basketDrafts[Math.max(0, draftIndex - 1)]?.id ?? null;
  const nextAllowed = nextActive ? boxVideos(basketDrafts.find(b => b.id === nextActive)).map(v => v.id) : [];
  const next = {
    ...preferences,
    baskets: structuredClone(basketDrafts),
    activeBasket: nextActive,
    allowed: nextAllowed,
    ...(nextWeekdays ? {weekdays: nextWeekdays} : {})
  };
  if (!save(next)) {
    $("basket-save-error").hidden = false;
    return;
  }
  preferences = next;
  if (activeAddingFolderId === deletedId) activeAddingFolderId = null;
  render();
  if (!basketDrafts.length) {
    $("parent").close();
    showHome(`「${current.name}」を削除しました。`);
    return;
  }
  draftIndex = Math.max(0, draftIndex - 1);
  staged = [];
  openedBasketState = basketState();
  renderBasket();
  $("basket-message").textContent = `「${current.name}」を削除しました。`;
});
function openParent(targetFolderId = null, afterOpen = null) {
  if (preferences.childMode || !videos.length) return;
  const folderId = typeof targetFolderId === "string" ? targetFolderId : null;
  const runOpen = () => {
    showOrganizer(folderId);
    if (typeof afterOpen === "function") afterOpen();
  };
  $("more-menu").close();
  if (isParentLockEnabled()) {
    showParentGate("settings", runOpen);
    return;
  }
  if (!$("parent").open) $("parent").showModal();
  runOpen();
}
function addToBox(draft,video) {
  if (!draft.cards.includes(video.id)) draft.cards.push(video.id);
}

/* Parent Math Gate (ON by default when exiting Child Mode OR opening Adult Settings; NEVER shown on video playback) */
let allowExtra = false;
let pendingGateAction = null;
function showExtraPanelDirect() {
  allowExtra = true;
  pendingGateAction = null;
  $("family-title").hidden = true;
  $("family-watch").hidden = true;
  $("gate").hidden = true;
  $("controls").hidden = true;
  $("extra-panel").hidden = false;
  $("extra-error").textContent = "";
  $("parent-title").textContent = "視聴回数をふやす";
  $("parent-close").textContent = "戻る";
  if (!$("parent").open) $("parent").showModal();
  $("extra-panel").querySelector("button").focus();
}
function showParentGate(mode = "home", onUnlock = null) {
  const isExtra = mode === true || mode === "extra";
  const isSettings = mode === "settings";
  allowExtra = isExtra;
  pendingGateAction = typeof onUnlock === "function" ? onUnlock : null;
  $("family-title").hidden = true;
  $("gate-submit").textContent = isExtra ? "確認する" : (isSettings ? "設定を開く" : "おとな用ホームに戻る");
  $("family-watch").hidden = true;
  $("extra-panel").hidden = true;
  $("parent-title").textContent = isExtra ? "保護者の確認" : (isSettings ? "保護者の確認（設定）" : "おとな用ホームへ戻る");
  $("parent-close").textContent = "戻る";
  const a = 6 + Math.floor(Math.random()*7), b = 5 + Math.floor(Math.random()*7);
  answer = a+b;
  $("challenge").textContent = `${a} ＋ ${b} ＝ ？`;
  $("gate").reset();
  $("gate-error").textContent = "";
  $("gate").hidden = false;
  $("controls").hidden = true;
  if (!$("parent").open) $("parent").showModal();
  $("answer").focus();
}
$("parent").addEventListener("close",()=>{
  if ($("parent").open) return;
  allowExtra = false;
  pendingGateAction = null;
  $("extra-panel").hidden = true;
  $("family-watch").replaceChildren();
});
$("gate").addEventListener("submit",event=>{
  event.preventDefault();
  const rawAnswer = $("answer").value.normalize("NFKC").trim();
  if (!rawAnswer || Number(rawAnswer)!==answer) {
    $("gate-error").textContent = "計算の答えをもう一度ご確認ください。";
    $("answer").select();
    return;
  }
  if (pendingGateAction) {
    const action = pendingGateAction;
    pendingGateAction = null;
    $("gate").hidden = true;
    action();
    return;
  }
  if (allowExtra) {
    $("gate").hidden = true;
    $("extra-panel").hidden = false;
    $("extra-error").textContent = "";
    $("extra-panel").querySelector("button").focus();
    return;
  }
  $("parent").close();
  enterHome();
});
$("extra-request").onclick = ()=>{
  if (!preferences.childMode || $("limit-finished").hidden) return;
  if (isParentLockEnabled()) showParentGate(true);
  else showExtraPanelDirect();
};
$("extra-panel").addEventListener("click",event=>{
  const option = event.target.closest("[data-extra]");
  if (!option || !allowExtra || $("extra-panel").hidden || !preferences.childMode) return;
  const day = today();
  const extraCount = (preferences.extraDay === day ? preferences.extraCount : 0) + Number(option.dataset.extra);
  const next = {...preferences,extraDay:day,extraCount};
  if (!save(next)) {
    $("extra-error").textContent = "保存できませんでした。もう一度お試しください。";
    return;
  }
  preferences = next;
  $("parent").close();
  updateWatchCount();
  $("library-title").focus();
});
$("box-favorites").onclick = ()=>{
  if (!preferences.childMode) return;
  favoriteView = !favoriteView;
  render();
};

function resetLibraryFilters() {
  filter = "all";
  favoriteView = false;
  originalOnly = false;
  $("query").value = $("age").value = $("language").value = "";
  channelFilter = "";
}
function showHome(message = "") {
  activeAddingFolderId = null;
  if (history.state?.oyakoLibrary) history.replaceState(null,"");
  document.body.classList.add("setup");
  $("home-status").textContent = message;
  resetLibraryFilters();
  render();
  $("home-title").focus();
  window.scrollTo(0,0);
}
function enterHome() {
  if ($("viewer").open) $("viewer").close();
  preferences.childMode = false;
  save();
  showHome();
}
function returnHome(event) {
  event.preventDefault();
  if (preferences.childMode) {
    if (isParentLockEnabled()) showParentGate(false);
    else enterHome();
  } else if (history.state?.oyakoLibrary) {
    activeAddingFolderId = null;
    history.back();
  } else {
    enterHome();
  }
}
function showChildMode() {
  activeAddingFolderId = null;
  if (history.state?.oyakoLibrary) history.replaceState(null,"");
  resetLibraryFilters();
  render();
  $("library-title").focus();
  window.scrollTo(0,0);
}
function startSavedBox(box) {
  if (preferences.childMode || !box) return;
  if (quickPicks.size) {
    $("pending-info").textContent = `まだフォルダに保存していない動画が${quickPicks.size}本あります。先に保存しますか？`;
    openModal($("pending-picks"));
    return;
  }
  const allowed = boxVideos(box).map(video=>video.id);
  if (!allowed.length) return;
  const next = {...preferences,activeBasket:box.id,allowed,childMode:true};
  if (!save(next)) {
    $("home-status").textContent = "フォルダを開けませんでした。ブラウザーの保存設定を確認してください。";
    return;
  }
  preferences = next;
  showChildMode();
}
$("pending-cancel").onclick = ()=>$("pending-picks").close();
$("pending-review").onclick = ()=>{
  $("pending-picks").close();
  openSaveFolderDialog([...quickPicks]);
};

function saveBasket(handToChild) {
  const error = $("basket-save-error");
  error.hidden = true;
  if (!$("limit").checkValidity()) {
    $("handoff-preview").close();
    $("limit").reportValidity();
    return;
  }
  const draft = basketDrafts[draftIndex];
  const allowed = boxVideos(draft).map(video=>video.id);
  if (handToChild && !allowed.length) return;
  const limit = dailyLimit($("limit").valueAsNumber);
  if (handToChild && limit && preferences.day === today() && preferences.opened >= limit) {
    updateDraftLimit();
    return;
  }
  const next = {...preferences,allowYouTube:true,allowed,
    baskets:structuredClone(basketDrafts),
    activeBasket:draft.id,
    limit:$("limit").valueAsNumber || null,
    autoNext:$("auto-next").checked,
    parentLock:$("parent-lock").checked,
    childMode:handToChild
  };
  $("handoff-preview").close();
  if (!save(next)) {
    error.hidden = false;
    error.focus();
    return;
  }
  preferences = next;
  quickPicks.clear();
  $("parent").close();
  if (handToChild) showChildMode();
  else showHome("「"+draft.name+"」を保存しました。");
}

function updateLimitButtons() {
  updateDraftLimit();
  for (const btn of $("limit-options").children) {
    btn.setAttribute("aria-pressed",String(btn.dataset.limit === $("limit").value && $("limit").validity.valid));
  }
}
$("limit").addEventListener("input",updateLimitButtons);
$("limit-options").addEventListener("click",event=>{
  const option = event.target.closest("button[data-limit]");
  if (!option) return;
  $("limit").value = option.dataset.limit;
  updateLimitButtons();
});
$("basket-query").addEventListener("input",()=>{
  renderBasketChoices();
});

function showLibrary() {
  if (preferences.childMode) return;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (!history.state?.oyakoLibrary) history.pushState({oyakoLibrary:true},"");
  document.body.classList.remove("setup");
  render();
  $("library-title").focus({preventScroll:true});
  $("library-title").scrollIntoView({block:"start"});
}
$("browse-library").addEventListener("click",event=>{
  event.preventDefault();
  resetLibraryFilters();
  showLibrary();
});
$("browse-all-btn").addEventListener("click",()=>{
  resetLibraryFilters();
  showLibrary();
});

// Fixed iOS Safari popstate: check topmost open dialog directly instead of activeElement
window.addEventListener("popstate",event=>{
  if (preferences.childMode) return;
  if (event.state?.oyakoLibrary) {
    showLibrary();
  } else if (!document.body.classList.contains("setup")) {
    const dialog = [...document.querySelectorAll("dialog[open]")].at(-1);
    if (dialog) {
      history.pushState({oyakoLibrary:true},"");
      if (dialog === $("parent")) requestParentClose();
      else dialog.close();
      return;
    }
    showHome();
  }
});

$("save").addEventListener("click",()=>saveBasket(false));
$("handoff").addEventListener("click",()=>saveBasket(true));
$("show-handoff-preview").addEventListener("click",previewBasketFromEditor);
function requestParentClose() {
  if (!$("controls").hidden && basketState() !== openedBasketState) {
    openModal($("discard-basket"));
    return;
  }
  $("parent").close();
}
$("parent-close").addEventListener("click",requestParentClose);
$("parent").addEventListener("cancel",event=>{
  event.preventDefault();
  requestParentClose();
});
$("discard-cancel").addEventListener("click",()=>$("discard-basket").close());
$("discard-save").addEventListener("click",()=>{
  $("discard-basket").close();
  saveBasket(false);
});
$("discard-confirm").addEventListener("click",()=>{
  $("discard-basket").close();
  $("parent").close();
});
$("viewer").querySelector(".close").addEventListener("click",()=>$("viewer").close());
$("viewer").addEventListener("close",() => {
  if ($("viewer").open) return;
  clearPlayback();
  if (!$("limit-finished").hidden) $("limit-finished-title").focus();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopNext();
    try { if (embeddedPlayerReady) embeddedPlayer?.pauseVideo?.(); } catch {}
    $("player").querySelector("video")?.pause();
    return;
  }
  updateWatchCount();
});

/* More Menu Dialog */
$("menu-open").addEventListener("click",()=>{
  if (preferences.childMode) return;
  $("menu-weekday").hidden = !weekdayBoxes().length;
  openModal($("more-menu"));
});
$("menu-close").addEventListener("click",()=>$("more-menu").close());
$("settings").addEventListener("click",openParent);
$("menu-channels").addEventListener("click",()=>{
  $("more-menu").close();
  if (isParentLockEnabled()) {
    showParentGate("settings", () => {
      $("parent").close();
      editChannels();
    });
  } else {
    editChannels();
  }
});
$("menu-guide").addEventListener("click",()=>{
  $("more-menu").close();
  showGuide();
});

function openChannels() {
  if (preferences.childMode || !videos.length) return;
  $("channel-search").value = "";
  renderChannels();
  openModal($("channel-browser"));
  $("channel-browser").scrollTop = 0;
}
for (const id of ["open-channels","change-channel","all-channels"]) $(id).onclick = openChannels;
$("channel-search").addEventListener("input",renderChannels);
$("channel-browser-close").onclick = ()=>$("channel-browser").close();

function editChannels() {
  if (!videos.length) return;
  const list = $("channel-choices");
  const names = Object.keys(collections).filter(name=>videos.some(video=>video.channel===name));
  list.replaceChildren(...names.map(name=>{
    const label = element("label","", "choice-option");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = name;
    input.checked = !preferences.hiddenChannels?.includes(name);
    label.append(input,element("span",name));
    return label;
  }));
  $("channel-status").textContent = "";
  openModal($("channel-settings"));
}
$("channel-edit").onclick = () => {
  $("channel-browser").close();
  if (isParentLockEnabled()) {
    showParentGate("settings", () => {
      $("parent").close();
      editChannels();
    });
  } else {
    editChannels();
  }
};
$("channel-close").onclick = ()=>$("channel-settings").close();
$("channel-all").onclick = ()=>{
  for (const input of $("channel-choices").querySelectorAll("input")) input.checked = true;
};
$("channel-save").onclick = ()=>{
  const hiddenChannels = [...$("channel-choices").querySelectorAll("input:not(:checked)")].map(input=>input.value);
  if (!save({...preferences,hiddenChannels})) {
    $("channel-status").textContent = "保存できませんでした。もう一度お試しください。";
    return;
  }
  preferences.hiddenChannels = hiddenChannels;
  $("channel-settings").close();
  renderChannels();
};

$("open-print").onclick = ()=>{
  const ready = boxVideos(basketDrafts[draftIndex]);
  const pages = $("print-pages");
  pages.replaceChildren();
  for (let offset=0; offset<ready.length; offset+=4) {
    const sheet = element("section","","print-sheet");
    for (const video of ready.slice(offset,offset+4)) {
      const card = element("article","","print-card");
      card.append(createThumb(video),element("strong",video.pictureLabel));
      card.append(element("p",video.play.prompt,"print-prompt"));
      sheet.append(card);
    }
    pages.append(sheet);
  }
  openModal($("print-preview"));
};
$("print-close").onclick = ()=>$("print-preview").close();
$("print-words").onchange = ()=>$("print-pages").classList.toggle("hide-prompts",!$("print-words").checked);

$("share-box").onclick = ()=>{
  const draft = basketDrafts[draftIndex];
  const cards = boxVideos(draft);
  const ids = cards.map(video => video.id);
  const shareUrl = buildFolderShareUrl(draft.name, ids);
  $("share-url").value = shareUrl;
  $("share-line").href = buildLineShareUrl(draft.name, ids);
  $("share-info").textContent = "";
  $("share-send").hidden = !navigator.share;
  openModal($("share-dialog"));
};
$("share-close").onclick = ()=>$("share-dialog").close();
$("share-copy").onclick = async()=>{
  const field = $("share-url");
  try {
    await navigator.clipboard.writeText(field.value);
    $("share-info").textContent = "リンクをコピーしました。";
  } catch {
    field.select();
    $("share-info").textContent = "選択したリンクをコピーしてください。";
  }
};
$("share-send").onclick = async()=>{
  const draft = basketDrafts[draftIndex];
  const title = draft?.name ? `おやこチューブ「${draft.name}」` : "おやこチューブのフォルダ";
  try {
    await navigator.share({title, url: $("share-url").value});
  } catch (error) {
    if (error.name !== "AbortError") $("share-info").textContent = "リンクをコピーして送ってください。";
  }
};

function cleanShareUrlParams() {
  const url = new URL(location.href);
  let changed = false;
  if (url.searchParams.has("openExternalBrowser")) {
    url.searchParams.delete("openExternalBrowser");
    changed = true;
  }
  if (url.hash && url.hash.includes("cards=")) {
    url.hash = "";
    changed = true;
  }
  if (changed) history.replaceState(history.state, "", url.pathname + url.search + url.hash);
}

function showSharedCards() {
  if (!location.hash || !location.hash.includes("cards=")) {
    cleanShareUrlParams();
    return false;
  }
  const rawHash = location.hash.slice(1);
  if (rawHash.length > 4096) {
    cleanShareUrlParams();
    return false;
  }
  const params = new URLSearchParams(rawHash);
  const cardsParam = params.get("cards");
  if (!cardsParam) {
    cleanShareUrlParams();
    return false;
  }
  const rawName = clampName(params.get("name") || "", 30);
  const sharedName = rawName || "共有されたフォルダ";
  cleanShareUrlParams();
  const uniqueIds = [...new Set(cardsParam.split(",").map(s => s.trim()).filter(Boolean))];
  const cards = uniqueIds.map(id => videos.find(video => video.id === id && canHandOver(video))).filter(Boolean);

  const openImportModal = () => {
    if (quickPicks.size || document.querySelector("dialog[open]")) {
      $("home-status").textContent = "選択中の動画を確認してから、共有リンクをもう一度開いてください。";
      return true;
    }
    $("import-title").textContent = cards.length
      ? `「${sharedName}」（${cards.length}本）が届きました！`
      : "フォルダを読み込めませんでした";
    $("import-info").textContent = cards.length
      ? "1タップでマイフォルダに保存できます。いまあるフォルダはそのまま残ります。" +
        (cards.length < uniqueIds.length ? "（利用できない動画は省きました）" : "")
      : "このリンクから使える動画を見つけられませんでした。";
    $("import-preview").replaceChildren(...cards.map(video => {
      const item = element("div", "", "import-item");
      item.append(
        createThumb(video),
        element("strong", video.title),
        element("small", shortChannelLabel(video.channel))
      );
      return item;
    }));

    const saveImportedFolder = (handToChild) => {
      const cleanIds = cards.map(v => v.id);
      if (!cleanIds.length) return;
      const nextBoxes = preferences.baskets?.length
        ? structuredClone(preferences.baskets)
        : (preferences.allowed?.length ? [{id: "first", name: "マイフォルダ", cards: [...preferences.allowed], family: []}] : []);
      const sharedOrder = cleanIds.join(",");
      let targetBox = nextBoxes.find(b => b.name === sharedName && (b.cards ?? []).join(",") === sharedOrder);
      if (!targetBox) {
        targetBox = {id: makeId(), name: sharedName, cards: cleanIds, family: []};
        nextBoxes.push(targetBox);
      }
      const effectiveLimit = dailyLimit(preferences.limit);
      const limitReached = Boolean(handToChild && effectiveLimit && preferences.day === today() && preferences.opened >= effectiveLimit);
      const next = {
        ...preferences,
        allowYouTube: true,
        allowed: cleanIds,
        baskets: nextBoxes,
        activeBasket: targetBox.id,
        childMode: Boolean(handToChild && !limitReached)
      };
      if (!save(next)) {
        $("home-status").textContent = "フォルダを保存できませんでした。ブラウザーの設定をご確認ください。";
        $("import-dialog").close();
        return;
      }
      preferences = next;
      $("import-dialog").close();
      if (handToChild && !limitReached) {
        showChildMode();
      } else if (limitReached) {
        showHome(`「${sharedName}」を保存しました。今日の視聴上限に達しているため、ホーム画面を開きました。`);
      } else {
        showHome(`「${sharedName}」（${cleanIds.length}本）をマイフォルダに保存しました。`);
        $("my-folders-section")?.scrollIntoView({behavior: "smooth", block: "start"});
      }
    };

    $("import-handoff").hidden = !cards.length;
    $("import-save-only").hidden = !cards.length;
    $("import-handoff").onclick = () => saveImportedFolder(true);
    $("import-save-only").onclick = () => saveImportedFolder(false);
    openModal($("import-dialog"));
    $("import-dialog").scrollTop = 0;
    return true;
  };

  if (preferences.childMode) {
    if (!cards.length) return false;
    if (isParentLockEnabled()) {
      showParentGate("settings", () => {
        $("parent").close();
        enterHome();
        openImportModal();
      });
    } else {
      enterHome();
      openImportModal();
    }
    return true;
  }
  return openImportModal();
}
window.addEventListener("hashchange",()=>{
  if (videos.length) showSharedCards();
});
$("import-cancel").onclick = ()=>$("import-dialog").close();
$("print-cards").onclick = ()=>{
  document.body.classList.add("printing-cards");
  window.print();
};
window.addEventListener("afterprint",()=>document.body.classList.remove("printing-cards"));

/* Install to Home Screen */
const standalone = matchMedia("(display-mode: standalone)");
let installPrompt;
function updateInstallButton() {
  const hide = standalone.matches || navigator.standalone === true || !isSecureContext || location.protocol === "file:";
  $("install-open").hidden = hide;
  $("menu-install").hidden = hide;
}
updateInstallButton();
standalone.addEventListener?.("change",updateInstallButton);
window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener("appinstalled",()=>{
  installPrompt = null;
  updateInstallButton();
});
function showInstallGuide() {
  const android = /Android/i.test(navigator.userAgent);
  $("android-steps").hidden = !android;
  const apple = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  $("apple-steps").hidden = !apple;
  $("desktop-steps").hidden = apple || android;
  $("install-note").textContent = preferences.baskets?.length || preferences.allowed?.length
    ? "Safariで作ったフォルダが表示されない場合があります。追加後はホーム画面のアイコンから開いてください。"
    : "ホーム画面のアイコンから開くと、アプリのようにすぐ使えます。";
  openModal($("install-guide"));
  $("install-guide").scrollTop = 0;
}
async function triggerInstall() {
  if (preferences.childMode) return;
  $("more-menu").close();
  const prompt = installPrompt;
  installPrompt = null;
  if (prompt) {
    try {
      await prompt.prompt();
      return;
    } catch {}
  }
  showInstallGuide();
}
$("install-open").addEventListener("click",triggerInstall);
$("menu-install").addEventListener("click",triggerInstall);
$("install-close").addEventListener("click",()=>$("install-guide").close());

/* Never interrupt child mode, shared links, or returning families. */
function welcomeNewFamily() {
  if (preferences.childMode || preferences.baskets?.length || preferences.allowed?.length ||
      !document.body.classList.contains("setup") || document.querySelector("dialog[open]") || location.hash) return;
  try { if (!localStorage.getItem(guideKey)) showGuide(); } catch {}
}
function showGuide() {
  if (preferences.childMode || $("guide").open) return;
  $("guide-details").open = false;
  $("guide-sharing").hidden = !["https:", "http:"].includes(location.protocol);
  $("guide-sample").hidden = Boolean(preferences.allowed?.length || preferences.baskets?.length || quickPicks.size);
  openModal($("guide"));
  $("guide").scrollTop = 0;
}
$("guide-open").addEventListener("click",showGuide);
document.querySelector(".guide-skip").onclick = ()=>$("guide").close();
$("guide-close").addEventListener("click",()=>$("guide").close());
$("guide").addEventListener("close",()=>{
  try { localStorage.setItem(guideKey,"1"); } catch {}
});
$("guide-start").addEventListener("click",()=>{ $("guide").close(); openChannels(); });
$("guide-sample").addEventListener("click",()=>{
  $("guide").close();
  const sample = starterBaskets.find(p => p.id === "preset-nums");
  if (sample) openQuickPreview({mode:"preset", name:sample.name, ids:sample.ids});
});

$("stop-next").addEventListener("click",()=>{stopNext(); $("viewer").close();});
$("home-return").addEventListener("click",returnHome);
$("brand-home").addEventListener("click",returnHome);
$("resume-box").addEventListener("click",()=>{
  startSavedBox(activeBox());
});
$("query").addEventListener("input",render);
$("young-only").addEventListener("click",()=>{
  $("age").value = $("age").value === "baby" ? "" : "baby";
  render();
});
$("playable-only").addEventListener("click",()=>{
  originalOnly = !originalOnly;
  render();
});
$("age").addEventListener("change",render);
$("language").addEventListener("change",render);
$("reset-filters").addEventListener("click",()=>{
  resetLibraryFilters();
  document.querySelector(".tools").open = false;
  render();
  $("library-title").focus({preventScroll:true});
  $("library-title").scrollIntoView({block:"start"});
});

/* Safari light-dismiss fallback for closedby="any" dialogs (Modern Web Guidance) */
function wireSafariLightDismiss() {
  if ("closedBy" in HTMLDialogElement.prototype) return;
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    if (dialog.dataset.lightDismissWired) continue;
    dialog.dataset.lightDismissWired = "1";
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", e => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener("pointerup", e => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
  }
}

async function loadCatalog() {
  const error = $("catalog-error");
  const retry = $("catalog-retry");
  const recovering = !error.hidden;
  const previousCatalog = videos;
  retry.disabled = true;
  try {
    const catalog = await json("videos.json?v=54");
    if (!Array.isArray(catalog)) throw new Error("Invalid video catalog");
    videos = catalog;
    error.hidden = true;
    if (history.state?.oyakoLibrary && !preferences.childMode) document.body.classList.remove("setup");
    render();
    if (recovering) {
      const onHome = !preferences.childMode && document.body.classList.contains("setup");
      $(onHome ? "home-title" : "library-title").focus();
    }
    if (videos.length && !showSharedCards()) welcomeNewFamily();
  } catch {
    videos = previousCatalog;
    error.hidden = false;
    render();
  } finally {
    retry.disabled = false;
  }
}
$("catalog-retry").addEventListener("click",loadCatalog);

/* Weekday Plan (hidden on Home until actually configured; accessible from Menu) */
const weekdayLabels = ["月", "火", "水", "木", "金", "土", "日"];
function weekdayIndex() {
  return (new Date(today()+"T00:00:00Z").getUTCDay()+6)%7;
}
function weekdayBoxes() {
  return (preferences.baskets ?? []).filter(box=>boxVideos(box).length);
}
function weekdayIds(index) {
  const saved = preferences.weekdays?.[index];
  return Array.isArray(saved) ? saved : saved ? [saved] : [];
}
function hasWeekdayAssignments() {
  const boxes = new Set(weekdayBoxes().map(b => b.id));
  if (!boxes.size) return false;
  return weekdayLabels.some((_, i) => weekdayIds(i).some(id => boxes.has(id)));
}
function startWeekday(id) {
  const box = weekdayBoxes().find(item=>item.id===id);
  if (!box || !weekdayIds(weekdayIndex()).includes(id)) {
    renderWeekday();
    return;
  }
  startSavedBox(box);
}
function openWeekdayEditor() {
  if (preferences.childMode) return;
  $("more-menu").close();
  const boxes = weekdayBoxes();
  if (!boxes.length) return;
  const runOpen = () => {
    const rows = weekdayLabels.map((day,index)=>{
      const row = document.createElement("details");
      const summary = element("summary","");
      const ids = weekdayIds(index);
      const update = ()=>{
        const names = [...row.querySelectorAll("input:checked")].map(input=>input.parentElement.textContent);
        summary.textContent = day+"曜日　"+(names.join("・") || "指定なし");
      };
      row.append(summary);
      for (const box of boxes) {
        const label = element("label","","choice-option");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = box.id;
        input.checked = ids.includes(box.id);
        input.onchange = update;
        label.append(input,element("span",box.name));
        row.append(label);
      }
      update();
      return row;
    });
    $("week-fields").replaceChildren(...rows);
    $("week-error").hidden = true;
    openModal($("week-editor"));
    rows[weekdayIndex()].open = true;
    rows[weekdayIndex()].querySelector("summary")?.focus();
  };
  if (isParentLockEnabled()) {
    showParentGate("settings", () => {
      $("parent").close();
      runOpen();
    });
  } else {
    runOpen();
  }
}
function initWeekday() {
  const panel = $("weekday-plan");
  panel.hidden = true;
  panel.innerHTML = `
    <div class="week-today">
      <span id="week-day"></span>
      <strong id="week-name"></strong>
    </div>
    <div class="week-actions">
      <button type="button" id="week-start" class="primary" data-week-box hidden>子どもに渡す</button>
      <div id="week-more"></div>
      <button type="button" id="week-edit">曜日設定</button>
    </div>`;
  const editor = document.createElement("dialog");
  editor.id = "week-editor";
  editor.setAttribute("closedby","any");
  editor.setAttribute("aria-labelledby","week-title");
  editor.innerHTML = `
    <div class="dialog-head">
      <h2 id="week-title">曜日ごとのフォルダ</h2>
      <button type="button" class="close" id="week-close">閉じる</button>
    </div>
    <p class="helper">曜日ごとに使うフォルダを選びます。設定すると、その曜日のフォルダがホームに表示されます。</p>
    <div id="week-fields"></div>
    <p role="alert" id="week-error" hidden>保存できませんでした。ブラウザーの設定を確認して、もう一度お試しください。</p>
    <button type="button" id="week-save" class="primary">保存して閉じる</button>`;
  document.body.append(editor);
  $("week-close").onclick = ()=>editor.close();
  $("week-edit").onclick = openWeekdayEditor;
  $("menu-weekday").onclick = openWeekdayEditor;
  $("week-save").onclick = ()=>{
    const weekdays = [...$("week-fields").children].map(row=>[...row.querySelectorAll("input:checked")].map(input=>input.value));
    if (!save({...preferences,weekdays})) {
      $("week-error").hidden = false;
      return;
    }
    preferences.weekdays = weekdays;
    editor.close();
    renderWeekday();
  };
  $("week-start").onclick = ()=>{
    if (preferences.childMode || $("week-start").disabled) return;
    startWeekday($("week-start").dataset.weekBox);
  };
  document.addEventListener("visibilitychange",()=>{
    if (!document.hidden) renderWeekday();
  });
}
function renderWeekday() {
  const panel = $("weekday-plan");
  if (!panel || !$("week-start")) return;
  const boxes = weekdayBoxes();
  const configured = hasWeekdayAssignments();
  panel.hidden = Boolean(preferences.childMode || !configured);
  if (panel.hidden) return;
  const index = weekdayIndex();
  const selected = boxes.filter(box=>weekdayIds(index).includes(box.id));
  const box = selected[0];
  $("week-day").textContent = "今日は"+weekdayLabels[index]+"曜日";
  $("week-name").textContent = selected.length>1 ? "今日のフォルダを選ぶ" : box?.name ?? "今日の曜日設定はありません";
  $("week-start").hidden = !box;
  $("week-start").dataset.weekBox = box?.id ?? "";
  $("week-start").textContent = selected.length>1 ? `「${box.name}」を渡す` : "子どもに渡す";
  $("week-more").replaceChildren(...selected.slice(1).map(item=>{
    const start = button(`「${item.name}」を渡す`,()=>startWeekday(item.id),"primary");
    start.dataset.weekBox = item.id;
    return start;
  }));
  for (const start of document.querySelectorAll("[data-week-box]")) start.disabled = $("resume-box").disabled;
}

function initFeedback() {
  const dlg = $("feedback-dialog");
  const form = $("feedback-form");
  if (!dlg || !form) return;

  const FORM_ACTION = "https://docs.google.com/forms/d/e/1FAIpQLSdb6J5wXrwu22pIo_uYZ0uJhEwqPlvD1c9c0GNkeQMtNOxr7A/formResponse";
  const SEEN_KEY = "oyako-feedback-nudge-v1";
  let selectedCat = "ほしい動画・チャンネル";
  let selectedAge = "未回答";
  let feedbackCloseTimer = null;

  const bindChips = (wrapId, attr, onSelect) => {
    const wrap = $(wrapId);
    if (!wrap) return;
    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest(`button[${attr}]`);
      if (!btn) return;
      for (const b of wrap.querySelectorAll(`button[${attr}]`)) {
        b.setAttribute("aria-pressed", String(b === btn));
      }
      onSelect(btn.getAttribute(attr) || "");
    });
  };
  bindChips("feedback-category-chips", "data-fcat", (v) => { selectedCat = v; });
  bindChips("feedback-age-chips", "data-fage", (v) => { selectedAge = v; });

  const openFeedback = () => {
    if (preferences.childMode) return;
    clearTimeout(feedbackCloseTimer);
    if ($("more-menu")?.open) $("more-menu").close();
    $("feedback-status").textContent = "";
    $("feedback-submit").disabled = false;
    openModal(dlg);
  };

  for (const id of ["open-feedback-card", "footer-feedback-open", "menu-feedback", "nudge-feedback-open"]) {
    const el = $(id);
    if (el) el.addEventListener("click", openFeedback);
  }
  $("feedback-close")?.addEventListener("click", () => {
    clearTimeout(feedbackCloseTimer);
    dlg.close();
  });
  dlg.addEventListener("close", () => clearTimeout(feedbackCloseTimer));

  const nudge = $("feedback-nudge");
  const hideNudge = () => {
    if (nudge) nudge.hidden = true;
    try { localStorage.setItem(SEEN_KEY, "1"); } catch {}
  };
  $("nudge-feedback-dismiss")?.addEventListener("click", hideNudge);

  const maybeShowNudge = () => {
    if (!nudge || preferences.childMode) return;
    try {
      if (localStorage.getItem(SEEN_KEY)) return;
      const folderCount = (preferences.baskets || []).length;
      if (folderCount >= 1) nudge.hidden = false;
    } catch {}
  };
  setTimeout(maybeShowNudge, 2500);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msgEl = $("feedback-message");
    const message = (msgEl.value || "").trim();
    if (!message) {
      $("feedback-status").textContent = "ひとこと入力してください。";
      msgEl.focus();
      return;
    }
    const submitBtn = $("feedback-submit");
    submitBtn.disabled = true;
    $("feedback-status").textContent = "送信しています…";
    const body = new URLSearchParams();
    body.set("entry.1048095590", selectedCat);
    body.set("entry.923677241", message);
    body.set("entry.830648001", `${selectedAge} | ${location.pathname}`);
    try {
      await fetch(FORM_ACTION, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: body.toString(),
      });
      msgEl.value = "";
      $("feedback-status").textContent = "ありがとうございます☺️ いただいた声は毎日読んで改善に活かします！";
      hideNudge();
      if (typeof gtag === "function") {
        gtag("event", "feedback_submit", { feedback_category: selectedCat, child_age: selectedAge });
      }
      clearTimeout(feedbackCloseTimer);
      feedbackCloseTimer = setTimeout(() => { if (dlg.open) dlg.close(); }, 1800);
    } catch {
      $("feedback-status").textContent = "送信できませんでした。下のGoogleフォームリンクからお試しください。";
      submitBtn.disabled = false;
    }
  });
}

initWeekday();
wireSafariLightDismiss();
initFeedback();
loadCatalog();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});
