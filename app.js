const $ = id => document.getElementById(id);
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
  "おやこチューブ":["サイト内で見られるオリジナル動画","▸"],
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
const storageKey = "oyako-pocket-v1";
const guideKey = "oyako-guide-seen-v1";
let preferences;
try { preferences = JSON.parse(localStorage.getItem(storageKey)); } catch {}
preferences ??= {allowed:null, favorites:[], limit:null, day:"", opened:0};
document.body.classList.toggle("child", Boolean(preferences.childMode));
let videos = [];
let filter = "all";
let channelFilter = "";
let playableOnly = false;
let favoriteView = false;
let answer = 0;
let limitRefreshTimer;
const today = () => new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo"}).format();
function currentCheck(video) {
  const age = Date.now() - Date.parse(video.embedCheckedAt);
  return age >= 0 && age < 30 * 86400000;
}
function youtubeReady(video) {
  return ["https:", "http:"].includes(location.protocol) && currentCheck(video) &&
    video.embedVerified === true && video.madeForKids === true && video.regionJP !== false;
}
function canHandOver(video, allowYouTube = preferences.allowYouTube !== false) {
  return video.source === "original" || Boolean(allowYouTube && youtubeReady(video));
}
function boxVideos(box, allowYouTube = preferences.allowYouTube !== false) {
  return videos.filter(v => box.cards?.includes(v.id) &&
    (canHandOver(v, allowYouTube) || box.family?.includes(v.id)));
}
function activeBox() {
  return preferences.baskets?.find(box=>box.id===preferences.activeBasket) ?? {cards:preferences.allowed};
}
function permitted(video) {
  return !preferences.childMode || Boolean(preferences.allowed?.includes(video.id) &&
    (canHandOver(video) || activeBox().family?.includes(video.id)));
}
function inChildShelf(video) {
  return permitted(video) && (!favoriteView || preferences.favorites.includes(video.id));
}
function browseChannel(name) {
  $("channel-browser").close();
  resetLibraryFilters();
  channelFilter = name;
  if (preferences.lastChannel !== name && save({...preferences,lastChannel:name})) preferences.lastChannel = name;
  showLibrary();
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
    series.unshift(item ?? [recent,recent,videos.find(v=>v.channel===recent).picture]);
  }
  const featured = series.slice(0,8).flatMap(([name,label,picture])=>{
    if (!counts.has(name)) return [];
    const node = button("",()=>browseChannel(name),"series-link");
    const art = element("span","","picture art-"+picture);
    art.setAttribute("aria-hidden","true");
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
function updateWatchCount() {
  const day = today();
  const count = preferences.day === day ? preferences.opened : 0;
  if ($("parent").open && !$("controls").hidden) updateDraftLimit(count);
  const limit = dailyLimit();
  const finished = Boolean(preferences.childMode && limit && count >= limit);
  const remaining = limit ? Math.max(0, limit - count) : null;
  const hasBox = !$("resume-box").hidden || !$("saved-boxes").hidden;
  $("home-remaining").hidden = !hasBox || remaining === null;
  $("home-remaining").textContent = remaining === 0
    ? "今日は上限に達しました。明日また見られます。"
    : `今日はあと${remaining}回見られます。`;
  $("resume-box").disabled = remaining === 0;
  for (const start of document.querySelectorAll("[data-week-box]")) start.disabled = remaining === 0;
  for (const saved of $("saved-box-list").querySelectorAll("button")) {
    saved.disabled = remaining === 0;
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
  if (!finished && focusWasOnFinished) $("library-title").focus();

  clearTimeout(limitRefreshTimer);
  if (hasBox || (count > 0 && ($("parent").open || (preferences.childMode && limit)))) {
    const nextMidnight = Date.parse(day+"T00:00:00+09:00") + 86400000;
    limitRefreshTimer = setTimeout(()=>{
      renderWeekday();
      updateWatchCount();
    }, Math.max(1,nextMidnight-Date.now()));
  }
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
async function json(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(path);
  return res.json();
}
function renderSavedBoxes() {
  const canResume = !preferences.childMode && boxVideos(activeBox()).length > 0;
  $("resume-box").hidden = !canResume;
  if (canResume) $("resume-box").textContent = "「"+activeBasketName()+"」を渡す";
  $("resume-box").classList.toggle("primary",canResume);
  $("open-channels").classList.toggle("primary",!canResume);
  $("setup-hero").textContent = canResume ? "カード箱を編集" : "カード箱を作る";

  const items = [];
  if (!preferences.childMode) {
    for (const box of preferences.baskets ?? []) {
      if (canResume && box.id === preferences.activeBasket) continue;
      const count = boxVideos(box).length;
      if (!count) continue;
      const item = element("li", "");
      item.append(button(`「${box.name}」を渡す（${count}枚）`,()=>startSavedBox(box)));
      items.push(item);
    }
  }
  $("saved-box-list").replaceChildren(...items);
  $("saved-boxes").hidden = !items.length;
  if (!items.length) $("saved-boxes").open = false;
}
const quickPicks = new Set();
function refreshQuickPicks() {
  for (const toggle of document.querySelectorAll("[data-pick]")) {
    const saved = preferences.allowed?.includes(toggle.dataset.pick);
    const selected = quickPicks.has(toggle.dataset.pick);
    toggle.setAttribute("aria-pressed",String(selected));
    toggle.textContent = selected ? "✓ 選択中" : saved ? "もう一度選ぶ" : "＋ 選ぶ";
    toggle.setAttribute("aria-label",toggle.dataset.label + (selected ? "の選択を解除" : "を選ぶ"));
    toggle.closest(".card").classList.toggle("picked",selected);
  }
  $("quick-review").hidden = preferences.childMode || !quickPicks.size;
  $("quick-preview").textContent = `${quickPicks.size}枚を確認`;
  const shown = $("cards").querySelectorAll("[data-pick]");
  $("pick-channel").hidden = !channelFilter || !shown.length || preferences.childMode;
  $("pick-channel").disabled = [...shown].every(pick=>quickPicks.has(pick.dataset.pick));
  $("pick-channel").textContent = $("pick-channel").disabled ? "すべて選択済み" : `表示中の${shown.length}枚を選ぶ`;
  $("pick-tip").textContent = quickPicks.size
    ? "別のチャンネルに移っても、選んだカードはそのままです。"
    : "動画の下の「選ぶ」を押すと、画面下に選んだ枚数が表示されます。";
}
function pickButton(video) {
  const pick = button("",()=>{
    if (quickPicks.has(video.id)) quickPicks.delete(video.id);
    else quickPicks.add(video.id);
    refreshQuickPicks();
  },"pick-button");
  pick.dataset.pick = video.id;
  pick.dataset.label = video.pictureLabel;
  return pick;
}
$("pick-channel").onclick = ()=>{
  if (preferences.childMode || !channelFilter) return;
  for (const pick of $("cards").querySelectorAll("[data-pick]")) quickPicks.add(pick.dataset.pick);
  refreshQuickPicks();
  $("quick-preview").focus({preventScroll:true});
};
$("quick-clear").onclick = ()=>{
  quickPicks.clear();
  refreshQuickPicks();
  const title = document.body.classList.contains("setup") ? "home-picks-title" : "library-title";
  $(title).scrollIntoView({block:"nearest"});
};
$("quick-preview").onclick = ()=>{
  if (!quickPicks.size || preferences.childMode) return;
  openParent();
  previewBasket();
};
function render() {
  document.body.classList.toggle("child", Boolean(preferences.childMode));
  renderToday();
  renderChannels();
  $("home-return").hidden = !preferences.childMode && document.body.classList.contains("setup");
  $("settings").hidden = Boolean(preferences.childMode);
  $("history-open").hidden = preferences.childMode || !document.body.classList.contains("setup");
  const catalogFailed = !$("catalog-error").hidden;
  $("home-library").hidden = catalogFailed || Boolean(preferences.childMode);
  const playable = videos.filter(v=>v.source==="original");
  $("home-picks").replaceChildren(...(preferences.childMode ? [] : playable.map(v=>renderVideoCard(v,false,true))));
  $("home-availability").textContent = "絵を押して動画を確認。「選ぶ」でカード箱に追加。";
  $("guide-start").disabled = catalogFailed;
  renderWeekday();
  $("setup-hero").disabled = catalogFailed;
  $("open-channels").disabled = catalogFailed;
  $("settings").disabled = catalogFailed;
  $("browse-library").hidden = catalogFailed;
  renderSavedBoxes();
  $("library-title").textContent = preferences.childMode ? activeBasketName() : channelFilter || "動画カード一覧";
  $("channel-help").hidden = preferences.childMode || playableOnly;
  $("playable-only").hidden = Boolean(preferences.childMode);
  $("playable-only").setAttribute("aria-pressed",String(playableOnly));
  $("filters").replaceChildren(...Object.entries(filters).map(([key,{label}])=>{
    const node = button(label,()=>{filter=key;render();$("filters").querySelector('[aria-pressed=true]').focus();});
    node.setAttribute("aria-pressed",filter===key);
    return node;
  }));
  const terms = searchTerms($("query").value);
  const age = $("age").value;
  const narrowed = playableOnly || age || $("language").value || terms.length || filter !== "all";
  const reset = $("reset-filters");
  reset.hidden = preferences.childMode || !(channelFilter || narrowed);
  reset.textContent = narrowed ? "絞り込みを解除" : "全チャンネルを見る";
  $("young-only").setAttribute("aria-pressed",String(age === "baby"));
  const matches = videos.filter(v =>
    inChildShelf(v) &&
    (!playableOnly || v.source === "original" || youtubeReady(v)) &&
    (!channelFilter || channelFilter===v.channel) &&
    (!$("language").value || $("language").value===v.language) &&
    (!age || (age === "baby" ? v.play.ages.some(n=>n<=2) : v.play.ages.includes(Number(age)))) &&
    (filter==="all" || filter===v.topic || (filter==="favorites" && preferences.favorites.includes(v.id))) &&
    matchesSearch(v,terms)
  );
  const shelves = [];
  const shortcuts = [];
  for (const [key,topic] of Object.entries(topics)) {
    const entries = matches.filter(video => video.topic === key);
    if (!entries.length) continue;
    const label = preferences.childMode ? topic.child : topic.label;
    const {section,heading} = buildShelf(entries,key,label);
    shelves.push(section);
    const shortcut = button("",()=>{
      heading.focus({preventScroll:true});
      section.scrollIntoView({block:"start"});
    },"category-link");
    shortcut.setAttribute("aria-label",label+"のカード（"+entries.length+"枚）");
    const mark = element("span","","picture category-picture art-"+topic.picture);
    mark.setAttribute("aria-hidden","true");
    shortcut.append(mark,element("span",label));
    shortcuts.push(shortcut);
  }
  $("cards").replaceChildren(...shelves);
  refreshQuickPicks();
  $("cards").classList.toggle("compact-shelf", Boolean((preferences.childMode || playableOnly) && matches.length<=6));
  $("category-nav").replaceChildren(...shortcuts);
  $("shelf-summary").textContent = preferences.childMode ? "みたい どうがの えを おしてね。" : matches.length+"枚のカード";
  if (!matches.length) {
    const message = preferences.childMode
      ? "みられる どうがが ないよ。おうちの ひとを よんでね。"
      : "条件に合うカードがありません。「絞り込みを解除」で、すべてのカードに戻れます。";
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
  const direct = canHandOver(v, preview ? $("include-youtube").checked : !childView || preferences.allowYouTube !== false);
  if (!direct) cover.classList.add("external-card");
  const drawing = element("span","","picture art-"+v.picture);
  drawing.setAttribute("aria-hidden","true");
  cover.append(drawing,element("span",v.pictureLabel,"cover-name"));
  if (childView && !direct) cover.append(element("span","おうちの人と","family-label"));
  cover.setAttribute("aria-label",v.pictureLabel+(childView ? (direct ? "、どうがを みる" : "、おうちの人と見る") : "のカードを開く"));
  card.append(cover);
  if (childView) return card;

  const actions = element("div","","actions");
  actions.append(pickButton(v));
  if (home) {
    card.append(element("p",topics[v.topic].label,"meta"),actions);
    return card;
  }
  const favorite = button("お気に入り",()=>{
    preferences.favorites = preferences.favorites.includes(v.id) ?
      preferences.favorites.filter(id=>id!==v.id) : [...preferences.favorites,v.id];
    save();
    if (filter==="favorites") {
      render();
      $("filters").querySelector('[aria-pressed=true]').focus();
    } else favorite.setAttribute("aria-pressed",preferences.favorites.includes(v.id));
  });
  favorite.setAttribute("aria-pressed",preferences.favorites.includes(v.id));
  favorite.setAttribute("aria-label",v.title+"をお気に入りにする");
  actions.append(favorite);
  const source = v.source === "original" ? "ここで再生" : direct ? "YouTube・ここで再生" : "YouTube・保護者と見る";
  const detail = channelFilter ? (v.language === "en" ? "英語" : "日本語") : v.channel;
  const description = playableOnly ? topics[v.topic].label : channelFilter && !direct ? source : source+" ・ "+detail;
  card.append(element("p",description,"meta"),actions);
  return card;
}
function openCard(video,preview = false,confirmed = false) {
  if (!permitted(video)) return;
  if (preview && !boxVideos(basketDrafts[draftIndex],$("include-youtube").checked).includes(video)) return;
  if (preferences.childMode && !canHandOver(video) && !(confirmed && youtubeReady(video))) {
    $("viewer").close();
    showParentGate(video);
    return;
  }
  $("viewer").querySelector(".close").textContent = preferences.childMode ? "カードにもどる"
    : preview ? "プレビューに戻る" : document.body.classList.contains("setup") ? "ホームに戻る" : "一覧に戻る";
  const add = $("viewer-add");
  add.hidden = preferences.childMode || preview;
  add.textContent = "今のカード箱に追加";
  add.onclick = add.hidden ? null : () => chooseVideoInOrganizer(video);
  $("dialog-picture").className = "picture dialog-picture art-"+video.picture;
  $("video-title").textContent = video.pictureLabel;
  $("video-source").textContent = video.title.includes(video.channel.split("（")[0])
    ? video.title : video.title+" · "+video.channel;
  $("activity-title").textContent = video.play.name;
  $("activity").textContent = video.activity;
  $("materials").textContent = "用意するもの：" + video.play.materials + " ／ あそびの目安：" + video.play.minutes + "分";
  $("steps").replaceChildren(...video.play.steps.map(step => element("li",step)));
  $("prompt").textContent = "声かけの例：" + video.play.prompt;
  $("print").onclick = () => window.print();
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
  renderPlayback(video,returnToCards);
  if (!$("viewer").open) $("viewer").showModal();
  if (returnToCards && (preferences.childMode || canHandOver(video,$("include-youtube").checked))) {
    $("watch").querySelector("button")?.click();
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
      const row = element("li",video?.pictureLabel ?? "配信終了の動画");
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
  renderHistory();
  $("history").showModal();
};
$("history-close").onclick = ()=>$("history").close();
$("history-clear").onclick = ()=>{
  if (!window.confirm("視聴履歴を消去しますか？ 今日の視聴回数はそのままです。")) return;
  if (!save({...preferences,history:[]})) return;
  preferences.history = [];
  renderHistory();
};
function childSequence() {
  return Object.keys(topics).flatMap(key=>videos.filter(v=>v.topic===key && inChildShelf(v)));
}
function showPlaybackNavigation(video) {
  const sequence = childSequence();
  const current = sequence.indexOf(video);
  const previous = sequence[current-1];
  const next = sequence[current+1];
  $("play-nav").hidden = false;
  for (const [id,entry] of [["previous-card",previous],["repeat-card",video],["next-card",next]]) {
    $(id).hidden = !entry;
    $(id).onclick = entry ? ()=>openCard(entry) : null;
  }
  return next;
}
function countChildPlayback(video,kind) {
  if (!preferences.childMode) return;
  const day = today();
  if (preferences.day !== day) Object.assign(preferences,{day,opened:0});
  preferences.opened++;
  let entry;
  // The daily allowance only needs a total, never a YouTube viewing log.
  if (kind === "local") {
    const history = preferences.history ?? [];
    const from = new Date(Date.parse(day)-29*86400000).toISOString().slice(0,10);
    entry = {day,id:video.id,box:activeBasketName(),kind};
    preferences.history = [entry,...history.filter(item=>item.day>=from && item.kind!=="link" && item.kind!=="embed")];
  }
  save();
  updateWatchCount();
  if (!$("limit-finished").hidden) $("play-nav").hidden = true;
  return entry;
}
function trackPlaybackTime(film,entry) {
  if (!entry) return;
  const record = ()=>{
    let seconds = 0;
    const played = film.played;
    for (let i=0; i<played.length; i++) seconds += played.end(i)-played.start(i);
    entry.seconds = Math.round(seconds);
    save();
  };
  film.addEventListener("pause",record);
  film.addEventListener("ended",record,{once:true});
}
function finishPlayback(video,returnToCards,next) {
  if (!returnToCards) {
    renderPlayback(video,false);
    $("activity-title").focus();
    return;
  }
  if (!preferences.childMode || !preferences.autoNext || !next || !canHandOver(next) ||
      !inChildShelf(next) || !$("limit-finished").hidden || document.hidden) {
    $("viewer").close();
    return;
  }
  let seconds = 5;
  const showMessage = ()=>$("next-message").textContent = `あと ${seconds} びょうで「${next.pictureLabel}」`;
  $("next-countdown").hidden = false;
  showMessage();
  nextTimer = setInterval(()=>{
    if (!$("viewer").open || document.hidden) return stopNext();
    seconds--;
    if (seconds > 0) return showMessage();
    stopNext();
    updateWatchCount();
    if (!inChildShelf(next) || !canHandOver(next) || !$("limit-finished").hidden) return $("viewer").close();
    openCard(next);
  },1000);
}
let iframeApi;
let embeddedPlayer;
let playerTimeout;
function loadIframeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (iframeApi) return iframeApi;
  iframeApi = new Promise((resolve,reject)=>{
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.referrerPolicy = "strict-origin-when-cross-origin";
    const timeout = setTimeout(fail,12000);
    function fail() {
      clearTimeout(timeout);
      script.remove();
      iframeApi = null;
      reject(new Error("YouTube player unavailable"));
    }
    window.onYouTubeIframeAPIReady = ()=>{
      clearTimeout(timeout);
      resolve(window.YT);
    };
    script.onerror = fail;
    document.head.append(script);
  });
  return iframeApi;
}
function clearPlayback() {
  stopNext();
  clearTimeout(playerTimeout);
  $("play-nav").hidden = true;
  const current = embeddedPlayer;
  embeddedPlayer = null;
  current?.destroy();
  $("player").querySelector("video")?.pause();
  $("player").replaceChildren();
  $("watch").replaceChildren();
  $("viewer").classList.remove("watching");
}
function playYouTube(video,returnToCards) {
  const player = $("player");
  const watch = $("watch");
  const viewer = $("viewer");
  const frame = document.createElement("iframe");
  frame.title = video.title+"（YouTube）";
  frame.allowFullscreen = true;
  frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  const params = new URLSearchParams({enablejsapi:"1",origin:location.origin,playsinline:"1",rel:"0",hl:"ja"});
  frame.src = "https://www.youtube-nocookie.com/embed/"+encodeURIComponent(video.id)+"?"+params;
  const current = ()=>viewer.open && player.firstElementChild === frame;
  const next = preferences.childMode ? showPlaybackNavigation(video) : null;
  const message = text=>watch.replaceChildren(element("p",text,"helper"));
  const fail = code=>{
    if (!current()) return;
    clearPlayback();
    const blocked = [100,101,150].includes(code);
    message(blocked ? "この動画はここでは再生できません。" : "動画を読み込めませんでした。通信環境をご確認ください。");
    if (!blocked && $("limit-finished").hidden) {
      watch.append(button("もう一度試す",()=>openCard(video,returnToCards && !preferences.childMode)));
    }
    if (preferences.childMode && $("limit-finished").hidden) showPlaybackNavigation(video);
    if (!returnToCards) watch.append(youtubeLink(video));
  };
  viewer.classList.add("watching");
  player.replaceChildren(frame);
  viewer.scrollTop = 0;
  message("動画を読み込んでいます…");
  playerTimeout = setTimeout(()=>fail(),18000);
  let started = false;
  let ended = false;
  loadIframeApi().then(api=>{
    if (!current()) return;
    embeddedPlayer = new api.Player(frame,{events:{
      onReady(event) {
        if (!current()) return;
        clearTimeout(playerTimeout);
        if (preferences.childMode && !youtubeReady(video)) return fail(150);
        message("再生が始まらないときは、動画の ▶ を押してください。");
        const rect = frame.getBoundingClientRect();
        const visibleHeight = Math.min(rect.bottom,innerHeight)-Math.max(0,rect.top);
        if (!document.hidden && visibleHeight > rect.height/2 && rect.width >= 200 && rect.height >= 200) {
          event.target.playVideo();
        }
      },
      onStateChange(event) {
        if (!current() || ended) return;
        if (event.data === api.PlayerState.PLAYING) {
          watch.replaceChildren();
          if (!started) {
            started = true;
            countChildPlayback(video,"embed");
          }
        }
        if (event.data === api.PlayerState.ENDED && started) {
          ended = true;
          finishPlayback(video,returnToCards,next);
        }
      },
      onAutoplayBlocked() {
        if (current()) message("動画の ▶ を押してください。");
      },
      onError(event) { fail(event.data); }
    }});
  }).catch(()=>fail());
}
function renderPlayback(video,returnToCards) {
  clearPlayback();
  const player = $("player");
  const watch = $("watch");
  const viewer = $("viewer");

  function canStartPlayback() {
    if (preferences.childMode && dailyLimit() && preferences.day === today() && preferences.opened >= dailyLimit()) {
      watch.replaceChildren(element("p","きょうの どうがは おしまい。また あした みようね。"));
      return false;
    }
    return true;
  }
  if (video.source === "original") {
    watch.append(button("▶ どうがを みる", () => {
      if (!canStartPlayback()) return;
      const film = document.createElement("video");
      film.controls = true;
      film.playsInline = true;
      film.disablePictureInPicture = true;
      film.setAttribute("aria-label",video.title);
      film.src = video.media;
      film.addEventListener("playing", () => {
        if (viewer.open && player.firstElementChild === film) trackPlaybackTime(film,countChildPlayback(video,"local"));
      }, {once:true});
      film.addEventListener("ended", () => {
        if (!viewer.open || player.firstElementChild !== film) return;
        finishPlayback(video,returnToCards,next);
      }, {once:true});
      film.addEventListener("error", () => {
        watch.replaceChildren(element("p","どうがが うつらないよ。カードに もどって、もういちど おしてね。"));
      }, {once:true});
      player.replaceChildren(film);
      const next = preferences.childMode ? showPlaybackNavigation(video) : null;
      viewer.classList.add("watching");
      watch.replaceChildren();
      viewer.scrollTop = 0;
      film.play().catch(() => { if (film.isConnected && !film.error) watch.textContent = "▶ をおしてね。"; });
    }, "primary"));
    return;
  }
  const checked = currentCheck(video);
  const eligible = youtubeReady(video);
  if (eligible && (!returnToCards || preferences.childMode || $("include-youtube").checked)) {
    const start = button("▶ どうがを みる", () => {
      if (!canStartPlayback()) return;
      playYouTube(video,returnToCards);
    }, "primary");
    watch.append(start);
    return;
  }

  let message = "この どうがは じゅんびちゅうだよ。";
  if (!preferences.childMode) {
    if (eligible) message = "お子さんの画面で再生するには、プレビューのYouTube設定をオンにしてください。";
    else if (checked) message = "この動画は現在、カード内では再生できません。";
    else message = "この動画は、カード内での再生を確認中です。";
  } else if (checked) message = "この どうがは いま ここでは みられないよ。";
  watch.append(element("p", message, "helper"));
  if (returnToCards) return;
  watch.append(youtubeLink(video));
}
function youtubeLink(video) {
  const link = element("a","YouTubeで見る","youtube-link");
  link.setAttribute("aria-label","YouTubeで見る（別のタブで開く）");
  link.href = video.watch;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

const starterBaskets = [
  {name:"はじめての数とかたち", ids:["oyako-donuts","oyako-shapes"]},
  {name:"ことばと色", ids:["oyako-kana-ri","oyako-balloons"]},
  {name:"くらしと自然", ids:["oyako-wash-hands","oyako-seed-story"]},
  {name:"朝のしたく", ids:["2iAu2j49Fe4","Ixc4ajY2HJw","eMAAmivsXN4"]},
  {name:"英語で手遊び", ids:["fN1Cyr0ZK9M","eBVqcTEC3zQ","hXxHonmYz6c"]},
  {name:"ひらがなと数", ids:["wuNoaCuz_Ds","m7lOyan13uw","GnVLJowv6eU"]}
];
let basketDrafts = [];
let draftIndex = 0;
let openedBasketState = "";
function basketState() {
  const boxes = basketDrafts.map(box=>({...box,cards:[...box.cards].sort()}));
  const limit = $("limit").validity.badInput ? "invalid" : $("limit").value;
  return JSON.stringify([boxes,$("include-youtube").checked,limit,$("auto-next").checked]);
}
function activeBasketName() {
  return preferences.baskets?.find(box => box.id === preferences.activeBasket)?.name || "わが家のカード箱";
}
function previewBasket() {
  const draft = basketDrafts[draftIndex];
  const ready = boxVideos(draft,$("include-youtube").checked);
  if (!ready.length) return;
  $("preview-youtube").hidden = !ready.some(v=>v.source !== "original" && youtubeReady(v));
  $("preview-allow-youtube").checked = $("include-youtube").checked;
  $("preview-next-option").hidden = ready.filter(v=>canHandOver(v,$("include-youtube").checked)).length < 2;
  $("preview-auto-next").checked = $("auto-next").checked;
  $("family-notice").hidden = !ready.some(v=>!canHandOver(v,$("include-youtube").checked));
  $("handoff-preview-summary").hidden = !$("family-notice").hidden;
  const picked = ready.filter(v=>quickPicks.has(v.id)).length;
  $("preview-only").hidden = !picked || picked === ready.length;
  $("preview-only").textContent = `今回の${picked}枚だけで新しいカード箱を作る`;
  $("preview-selection").hidden = $("preview-only").hidden;
  $("preview-selection").textContent = `今回選んだ${picked}枚を含めて、全部で${ready.length}枚です。`;
  const shelves = [];
  for (const [key,{child}] of Object.entries(topics)) {
    const entries = ready.filter(video=>video.topic===key);
    if (entries.length) shelves.push(buildShelf(entries,key,child,true).section);
  }
  $("preview-basket-name").textContent = draft.name;
  $("preview-cards").replaceChildren(...shelves);
  $("preview-cards").classList.toggle("compact-shelf",ready.length<=6);
  $("preview-handoff").textContent = `${ready.length}枚を子どもに渡す`;
  if (!$("handoff-preview").open) $("handoff-preview").showModal();
  updateWatchCount();
  $("handoff-preview").scrollTop = 0;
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
  $("preview-watch-count").textContent = limit ? `今日の視聴：${count}回 / 上限${limit}回　${message}` : "";
  $("preview-handoff").disabled = reached;
  $("handoff").disabled = reached || $("show-handoff-preview").hidden;
}
function updateBasketCount() {
  const selected = boxVideos(basketDrafts[draftIndex],$("include-youtube").checked);
  const ready = selected.length;
  const family = selected.filter(v=>!canHandOver(v,$("include-youtube").checked)).length;
  $("basket-count").textContent = ready ? `選択中 ${ready}枚（ここで再生 ${ready-family}枚・親子で見る ${family}枚）` : "見せたい動画を選んでください。";
  $("draft-choice-count").textContent = family ? "（選択中 "+family+"枚）" : "";
  $("show-handoff-preview").hidden = ready === 0;
  $("open-print").hidden = ready === 0;
  $("share-box").hidden = ready === 0 || location.protocol !== "https:";
  updateDraftLimit();
  $("handoff").textContent = ready ? ready+"枚を子どもに渡す" : "子どもに渡す";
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
  const allowYouTube = $("include-youtube").checked;
  const terms = searchTerms($("basket-query").value);
  const matches = videos.filter(video=>matchesSearch(video,terms));
  const ready = matches.filter(video=>canHandOver(video,allowYouTube));
  const readyIds = new Set(ready.map(video=>video.id));
  const later = matches.filter(video=>!readyIds.has(video.id));
  $("basket-search-status").textContent = terms.length
    ? (matches.length ? `検索結果：${matches.length}件` : "条件に合う動画はありません。") : "";
  $("ready-choices").hidden = Boolean(terms.length && !ready.length);
  $("ready-choices").replaceChildren(...renderChoiceGroups(ready,draft));
  if (!ready.length) $("ready-choices").append(element("p","今すぐ渡せる動画はありません。","helper"));
  $("draft-choices").hidden = !later.length;
  $("draft-choice-list").replaceChildren(...renderChoiceGroups(later,draft,true));
  updateBasketCount();
}
function renderChoiceGroups(entries,draft,family = false) {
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
      const otherCards = draft.cards.filter(id=>!groupIds.has(id) || (family && !draft.family.includes(id)));
      const chosen = boxes.filter(input=>input.checked).map(input=>input.value);
      draft.cards = [...new Set([...otherCards,...chosen])];
      draft.family = draft.family.filter(id=>!groupIds.has(id));
      if (family) draft.family.push(...chosen);
      $("basket-message").textContent = "";
      syncGroup();
      updateBasketCount();
    }
    function syncGroup() {
      const all = boxes.every(input=>input.checked);
      toggle.textContent = all ? "すべて外す" : "すべて選ぶ";
      toggle.setAttribute("aria-label", name+"のカードを"+toggle.textContent);
    }
    group.append(element("legend",name),toggle);
    for (const video of members) {
      const label = element("label","","choice-option");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = video.id;
      input.checked = draft.cards.includes(video.id) && (!family || draft.family.includes(video.id));
      input.addEventListener("change",changed);
      boxes.push(input);
      const copy = element("span","","choice-copy");
      const status = family ? "保護者の確認が必要です" : "ここで再生できます";
      copy.append(element("strong",video.pictureLabel),element("small",video.channel+" ・ "+status));
      const illustration = element("span","","picture choice-picture art-"+video.picture);
      illustration.setAttribute("aria-hidden","true");
      label.append(input,illustration,copy);
      group.append(label);
    }
    syncGroup();
    groups.push(group);
  }
  return groups;
}
function renderBasketPresets() {
  const allowYouTube = $("include-youtube").checked;
  const presets = starterBaskets.flatMap(preset=>{
    const ids = boxVideos({cards:preset.ids},allowYouTube).map(video=>video.id);
    if (!ids.length) return [];
    return [button(preset.name+"（"+ids.length+"枚）",()=>{
      const draft = basketDrafts[draftIndex];
      const added = ids.filter(id=>!draft.cards.includes(id));
      draft.cards.push(...added);
      renderBasketChoices();
      $("basket-message").textContent = added.length ? added.length+"枚を追加しました。" : "この組み合わせの動画はすでに選ばれています。";
    },"preset")];
  });
  $("basket-presets").replaceChildren(...presets);
  $("preset-section").hidden = !presets.length;
}
function showOrganizer() {
  $("parent-title").textContent = "カード箱の設定";
  $("parent-close").textContent = document.body.classList.contains("setup") ? "ホームへ" : "一覧に戻る";
  $("gate").hidden = true;
  $("controls").hidden = false;
  $("basket-save-error").hidden = true;
  const validIds = new Set(videos.map(video=>video.id));
  // Earlier versions stored a single allowlist directly in preferences.
  const boxes = preferences.baskets?.length ? preferences.baskets : [
    {id:"first",name:"わが家のカード箱",cards:preferences.allowed ?? []}
  ];
  basketDrafts = boxes.map(box=>({...box,cards:box.cards.filter(id=>validIds.has(id)),
    family:(box.family ?? []).filter(id=>validIds.has(id) && box.cards.includes(id))}));
  draftIndex = Math.max(0,basketDrafts.findIndex(box=>box.id===preferences.activeBasket));
  $("basket-message").textContent = "";
  $("basket-query").value = "";
  $("include-youtube").checked = preferences.allowYouTube !== false;
  $("youtube-settings").hidden = !videos.some(v=>v.source !== "original" && canHandOver(v,true));
  $("limit").value = preferences.limit ?? "";
  updateLimitButtons();
  $("auto-next").checked = Boolean(preferences.autoNext);
  openedBasketState = basketState();
  staged = [];
  stagePicks(basketDrafts[draftIndex],quickPicks);
  $("draft-choices").open = false;
  renderBasketPresets();
  renderBasket();
  $("parent").scrollTop = 0;
  $("parent-title").focus({preventScroll:true});
}
let staged = [];
function stagePicks(box,ids) {
  for (const id of ids) {
    const video = videos.find(v=>v.id===id);
    if (!video) continue;
    staged.push({id,hadCard:box.cards.includes(id),hadFamily:box.family.includes(id)});
    addToBox(box,video);
  }
  $("basket-message").textContent = staged.length ? `今回選んだ${staged.length}枚をこの箱に入れます。` : "";
}
function movePicks(index) {
  const source = basketDrafts[draftIndex];
  for (const {id,hadCard,hadFamily} of staged) {
    if (!source.cards.includes(id)) quickPicks.delete(id);
    if (!hadCard) source.cards = source.cards.filter(card=>card!==id);
    if (!hadFamily) source.family = source.family.filter(card=>card!==id);
  }
  draftIndex = index;
  staged = [];
  stagePicks(basketDrafts[draftIndex],quickPicks);
  renderBasket();
}
$("basket-select").addEventListener("change",()=>movePicks(Number($("basket-select").value)));
$("basket-name").addEventListener("input",()=>{
  const name = $("basket-name").value.trim() || "わが家のカード箱";
  basketDrafts[draftIndex].name = name;
  $("basket-select").options[draftIndex].textContent = name;
});
function createBasket() {
  const box = {id:crypto.randomUUID(),name:"カード箱 "+(basketDrafts.length+1),cards:[],family:[]};
  basketDrafts.push(box);
  movePicks(basketDrafts.length-1);
}
$("basket-new").addEventListener("click",()=>{
  createBasket();
  $("basket-name").select();
});
function openParent() {
  if (preferences.childMode || !videos.length) return;
  $("parent").showModal();
  showOrganizer();
}
function addToBox(draft,video) {
  if (!draft.cards.includes(video.id)) draft.cards.push(video.id);
  if (!canHandOver(video,$("include-youtube").checked) && !draft.family.includes(video.id)) draft.family.push(video.id);
}
function chooseVideoInOrganizer(video) {
  $("viewer").close();
  openParent();
  const draft = basketDrafts[draftIndex];
  const alreadySelected = boxVideos(draft,$("include-youtube").checked).includes(video);
  if (!alreadySelected) {
    quickPicks.add(video.id);
    stagePicks(draft,[video.id]);
    renderBasketChoices();
  }
  const family = !canHandOver(video,$("include-youtube").checked);
  $("draft-choices").open = family;
  const title = `「${video.pictureLabel}」`;
  $("basket-message").textContent = alreadySelected
    ? `${title}はすでにこのカード箱で選ばれています。`
    : `${title}を追加しました。${family ? "保護者の確認が必要です。" : "内容を確認して保存してください。"}`;
}
let familyVideo = null;
let allowExtra = false;
function showParentGate(video = null, extra = false) {
  familyVideo = video;
  allowExtra = extra;
  $("family-title").hidden = !video;
  $("family-title").textContent = video ? `「${video.pictureLabel}」を一緒に見ます。` : "";
  $("gate-submit").textContent = video || extra ? "確認する" : "保護者ホームに戻る";
  $("family-watch").hidden = true;
  $("extra-panel").hidden = true;
  $("parent-title").textContent = "保護者の確認";
  $("parent-close").textContent = "カード箱に戻る";
  const a = 4 + Math.floor(Math.random()*6), b = 3 + Math.floor(Math.random()*7);
  answer = a+b;
  $("challenge").textContent = `${a} ＋ ${b}`;
  $("gate").reset();
  $("gate-error").textContent = "";
  $("gate").hidden = false;
  $("controls").hidden = true;
  $("parent").showModal();
  $("answer").focus();
}
$("parent").addEventListener("close",()=>{
  if ($("parent").open) return;
  familyVideo = null;
  allowExtra = false;
  $("extra-panel").hidden = true;
  $("family-watch").replaceChildren();
});
$("gate").addEventListener("submit",event=>{
  event.preventDefault();
  if (Number($("answer").value.normalize("NFKC"))!==answer) {
    $("gate-error").textContent = "計算の答えをもう一度ご確認ください。";
    $("answer").select();
    return;
  }
  if (allowExtra) {
    $("gate").hidden = true;
    $("extra-panel").hidden = false;
    $("extra-error").textContent = "";
    $("extra-panel").querySelector("button").focus();
    return;
  }
  if (!familyVideo) {
    $("parent").close();
    enterHome();
    return;
  }
  const video = familyVideo;
  updateWatchCount();
  if (!permitted(video) || !$("limit-finished").hidden) {
    $("parent").close();
    return;
  }
  if (youtubeReady(video)) {
    $("parent").close();
    openCard(video,false,true);
    return;
  }
  const link = youtubeLink(video);
  link.addEventListener("click",event=>{
    updateWatchCount();
    if (!permitted(video) || !$("limit-finished").hidden) event.preventDefault();
    else countChildPlayback(video,"link");
    $("parent").close();
    if (!$("limit-finished").hidden) $("limit-finished-title").focus();
  });
  $("gate").hidden = true;
  $("family-watch").hidden = false;
  $("family-watch").replaceChildren(
    element("h3",video.pictureLabel),
    element("p",video.channel,"helper"),
    element("p","この動画はここでは再生できません。YouTubeで開く場合は、保護者の方と一緒にご覧ください。"),
    button("カード箱に戻る",()=>$("parent").close(),"primary")
  );
  const sequence = childSequence();
  const next = sequence[sequence.indexOf(video)+1];
  if (next) $("family-watch").append(button("次のカードへ",()=>{
    $("parent").close();
    openCard(next);
  }));
  $("family-watch").append(link);
  $("family-watch").querySelector("button").focus();
});
$("extra-request").onclick = ()=>{
  if (preferences.childMode && !$("limit-finished").hidden) showParentGate(null,true);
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
  playableOnly = false;
  $("query").value = $("age").value = $("language").value = "";
  channelFilter = "";
}
function showHome(message = "") {
  if (history.state?.oyakoLibrary) history.replaceState(null,"");
  document.body.classList.add("setup");
  $("home-status").textContent = message;
  resetLibraryFilters();
  render();
  $("home-title").focus();
  window.scrollTo(0,0);
}
function enterHome() {
  preferences.childMode = false;
  save();
  showHome();
}
function returnHome(event) {
  event.preventDefault();
  if (preferences.childMode) showParentGate();
  else if (history.state?.oyakoLibrary) history.back();
  else enterHome();
}
function showChildMode() {
  if (history.state?.oyakoLibrary) history.replaceState(null,"");
  resetLibraryFilters();
  render();
  $("library-title").focus();
  window.scrollTo(0,0);
}
function startSavedBox(box) {
  if (preferences.childMode || !box) return;
  if (quickPicks.size) {
    $("pending-info").textContent = `まだ保存していないカードが${quickPicks.size}枚あります。先に内容を確認してください。`;
    $("pending-picks").showModal();
    return;
  }
  const allowed = boxVideos(box).map(video=>video.id);
  if (!allowed.length) return;
  const next = {...preferences,activeBasket:box.id,allowed,childMode:true};
  if (!save(next)) {
    $("home-status").textContent = "カード箱を開けませんでした。ブラウザーの保存設定を確認してください。";
    return;
  }
  preferences = next;
  showChildMode();
}
$("pending-cancel").onclick = ()=>$("pending-picks").close();
$("pending-review").onclick = ()=>{
  $("pending-picks").close();
  $("quick-preview").click();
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
  const allowYouTube = $("include-youtube").checked;
  const allowed = boxVideos(draft,allowYouTube).map(video=>video.id);
  if (handToChild && !allowed.length) return;
  const limit = dailyLimit($("limit").valueAsNumber);
  if (handToChild && limit && preferences.day === today() && preferences.opened >= limit) {
    updateDraftLimit();
    return;
  }
  const next = {...preferences,allowYouTube,allowed,
    baskets:structuredClone(basketDrafts),
    activeBasket:draft.id,
    limit:$("limit").valueAsNumber || null,
    autoNext:$("auto-next").checked,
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
$("include-youtube").addEventListener("change",()=>{
  renderBasketPresets();
  renderBasketChoices();
});
$("preview-allow-youtube").onchange = ()=>{
  $("include-youtube").checked = $("preview-allow-youtube").checked;
  renderBasketPresets();
  renderBasketChoices();
  previewBasket();
};
$("preview-auto-next").onchange = ()=>$("auto-next").checked = $("preview-auto-next").checked;
function updateLimitButtons() {
  updateDraftLimit();
  for (const button of $("limit-options").children) {
    button.setAttribute("aria-pressed",String(button.dataset.limit === $("limit").value && $("limit").validity.valid));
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
  if (searchTerms($("basket-query").value).length && !$("draft-choices").hidden) $("draft-choices").open = true;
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
  showLibrary();
});
window.addEventListener("popstate",event=>{
  if (preferences.childMode) return;
  if (event.state?.oyakoLibrary) {
    showLibrary();
  } else if (!document.body.classList.contains("setup")) {
    const dialog = document.activeElement.closest("dialog[open]");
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
$("show-handoff-preview").addEventListener("click",previewBasket);
$("preview-close").addEventListener("click",()=>$("handoff-preview").close());
$("preview-only").addEventListener("click",()=>{
  createBasket();
  previewBasket();
  $("preview-handoff").focus({preventScroll:true});
});
$("preview-save").onclick = ()=>saveBasket(false);
$("preview-handoff").addEventListener("click",()=>saveBasket(true));
function requestParentClose() {
  if (!$("controls").hidden && basketState() !== openedBasketState) {
    $("discard-basket").showModal();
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
  quickPicks.clear();
  refreshQuickPicks();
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
    embeddedPlayer?.pauseVideo();
    $("player").querySelector("video")?.pause();
    return;
  }
  updateWatchCount();
});
$("settings").addEventListener("click",openParent);
function openChannels() {
  if (preferences.childMode || !videos.length) return;
  $("channel-search").value = "";
  renderChannels();
  $("channel-browser").showModal();
  $("channel-browser").scrollTop = 0;
}
for (const id of ["open-channels","change-channel","all-channels","pick-more"]) $(id).onclick = openChannels;
$("channel-search").addEventListener("input",renderChannels);
$("channel-browser-close").onclick = ()=>$("channel-browser").close();
function editChannels() {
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
  $("channel-settings").showModal();
}
$("channel-edit").onclick = editChannels;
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
  const ready = boxVideos(basketDrafts[draftIndex],$("include-youtube").checked);
  const pages = $("print-pages");
  pages.replaceChildren();
  for (let offset=0; offset<ready.length; offset+=4) {
    const sheet = element("section","","print-sheet");
    for (const video of ready.slice(offset,offset+4)) {
      const card = element("article","","print-card");
      card.append(element("span","","picture art-"+video.picture),element("strong",video.pictureLabel));
      card.append(element("p",video.play.prompt,"print-prompt"));
      sheet.append(card);
    }
    pages.append(sheet);
  }
  $("print-preview").showModal();
};
$("print-close").onclick = ()=>$("print-preview").close();
$("print-words").onchange = ()=>$("print-pages").classList.toggle("hide-prompts",!$("print-words").checked);
$("share-box").onclick = ()=>{
  const cards = boxVideos(basketDrafts[draftIndex],$("include-youtube").checked);
  const url = new URL(location.pathname,location.origin);
  // Share only catalog IDs. The fragment stays in the browser.
  url.hash = "cards="+cards.map(video=>video.id).join(",");
  $("share-url").value = url.href;
  $("share-info").textContent = "";
  $("share-send").hidden = !navigator.share;
  $("share-dialog").showModal();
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
  try {
    await navigator.share({title:"おやこチューブのカード",url:$("share-url").value});
  } catch (error) {
    if (error.name !== "AbortError") $("share-info").textContent = "リンクをコピーして送ってください。";
  }
};
function showSharedCards() {
  if (!location.hash.startsWith("#cards=")) return false;
  const selection = location.hash.slice(7);
  history.replaceState(history.state,"",location.pathname+location.search);
  if (preferences.childMode) return false;
  if (quickPicks.size || document.querySelector("dialog[open]")) {
    $("home-status").textContent = "編集中のカードを保存してから、共有リンクをもう一度開いてください。";
    return true;
  }
  const ids = new Set(selection.length <= 4096 ? selection.split(",") : []);
  const cards = videos.filter(video=>ids.has(video.id));
  $("import-info").textContent = cards.length
    ? `${cards.length}枚のカードが届きました。今ある箱はそのまま残ります。`+
      (cards.length < ids.size ? "利用できないカードは省きました。" : "")
    : "このリンクから使えるカードを見つけられませんでした。";
  $("import-list").replaceChildren(...cards.map(video=>element("li",video.pictureLabel+" ・ "+video.channel)));
  $("import-review").hidden = !cards.length;
  $("import-review").onclick = ()=>{
    $("import-dialog").close();
    openParent();
    if (preferences.baskets?.length || preferences.allowed?.length) createBasket();
    const draft = basketDrafts[draftIndex];
    draft.name = "共有されたカード";
    for (const video of cards) addToBox(draft,video);
    renderBasket();
    previewBasket();
  };
  $("import-dialog").showModal();
  return true;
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
const standalone = matchMedia("(display-mode: standalone)");
let installPrompt;
function updateInstallButton() {
  $("install-open").hidden = standalone.matches || navigator.standalone === true || !isSecureContext || location.protocol === "file:";
}
updateInstallButton();
standalone.addEventListener?.("change",updateInstallButton);
window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener("appinstalled",()=>{
  installPrompt = null;
  $("install-open").hidden = true;
});
function showInstallGuide() {
  const android = /Android/i.test(navigator.userAgent);
  $("android-steps").hidden = !android;
  $("apple-steps").hidden = android;
  $("install-note").textContent = preferences.baskets?.length || preferences.allowed?.length
    ? "Safariのカード箱は引き継がれません。アイコンから開いて作り直してください。"
    : "追加したアイコンからカード箱を作りましょう。";
  $("install-guide").showModal();
  $("install-guide").scrollTop = 0;
}
$("install-open").addEventListener("click",async()=>{
  if (preferences.childMode || $("install-open").hidden) return;
  const prompt = installPrompt;
  installPrompt = null;
  if (prompt) {
    try {
      await prompt.prompt();
      return;
    } catch {
      // Installation may have become unavailable since the page was opened.
    }
  }
  showInstallGuide();
});
$("install-close").addEventListener("click",()=>$("install-guide").close());
function showGuide() {
  if (preferences.childMode || $("guide").open) return;
  $("guide-details").open = false;
  $("guide-sharing").hidden = location.protocol !== "https:";
  $("guide-sample").hidden = Boolean(preferences.allowed?.length || preferences.baskets?.length || quickPicks.size);
  $("guide").showModal();
  $("guide").scrollTop = 0;
}
function showFirstGuide() {
  if (preferences.childMode || preferences.baskets?.length || preferences.allowed?.length ||
      !document.body.classList.contains("setup") || document.querySelector("dialog[open]")) return;
  try {
    if (localStorage.getItem(guideKey)) return;
  } catch {}
  showGuide();
}
$("guide-open").addEventListener("click",showGuide);
$("library-guide").addEventListener("click",showGuide);
$("guide-close").addEventListener("click",()=>$("guide").close());
$("guide").addEventListener("close",()=>{
  try { localStorage.setItem(guideKey,"1"); } catch {}
});
$("guide-start").addEventListener("click",()=>{ $("guide").close(); openChannels(); });
$("guide-sample").addEventListener("click",()=>{
  $("guide").close();
  openParent();
  const sample = $("basket-presets").querySelector("button");
  if (sample) {
    sample.click();
    previewBasket();
  }
});
 $("stop-next").addEventListener("click",()=>{stopNext(); $("viewer").close();});
$("setup-hero").addEventListener("click",openParent);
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
  playableOnly = !playableOnly;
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
async function loadCatalog() {
  const error = $("catalog-error");
  const retry = $("catalog-retry");
  const recovering = !error.hidden;
  const previousCatalog = videos;
  retry.disabled = true;
  try {
    const catalog = await json("videos.json?v=44");
    if (!Array.isArray(catalog)) throw new Error("Invalid video catalog");
    videos = catalog;
    error.hidden = true;
    if (history.state?.oyakoLibrary && !preferences.childMode) document.body.classList.remove("setup");
    render();
    if (recovering) {
      const onHome = !preferences.childMode && document.body.classList.contains("setup");
      $(onHome ? "home-title" : "library-title").focus();
    }
    if (videos.length && !showSharedCards()) showFirstGuide();
  } catch {
    videos = previousCatalog;
    error.hidden = false;
    render();
  } finally {
    retry.disabled = false;
  }
}
$("catalog-retry").addEventListener("click",loadCatalog);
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
function startWeekday(id) {
  const box = weekdayBoxes().find(item=>item.id===id);
  if (!box || !weekdayIds(weekdayIndex()).includes(id)) {
    renderWeekday();
    return;
  }
  startSavedBox(box);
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
      <button type="button" id="week-edit">曜日ごとに設定</button>
    </div>`;
  const editor = document.createElement("dialog");
  editor.id = "week-editor";
  editor.setAttribute("aria-labelledby","week-title");
  editor.innerHTML = `
    <button type="button" class="close" id="week-close">閉じる</button>
    <h2 id="week-title">曜日ごとのカード箱</h2>
    <p class="helper">曜日ごとに使うカード箱を選びます。複数選んだ日は、ホームでその日に使う箱を選べます。</p>
    <div id="week-fields"></div>
    <p role="alert" id="week-error" hidden>保存できませんでした。ブラウザーの設定を確認して、もう一度お試しください。</p>
    <button type="button" id="week-save" class="primary">保存してホームへ</button>`;
  document.body.append(editor);
  $("week-close").onclick = ()=>editor.close();
  $("week-edit").onclick = ()=>{
    if (preferences.childMode) return;
    const boxes = weekdayBoxes();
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
    editor.showModal();
    rows[weekdayIndex()].open = true;
    rows[weekdayIndex()].querySelector("summary").focus();
  };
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
  panel.hidden = Boolean(preferences.childMode || !boxes.length);
  if (panel.hidden) return;
  const index = weekdayIndex();
  const selected = boxes.filter(box=>weekdayIds(index).includes(box.id));
  const box = selected[0];
  $("week-day").textContent = "今日は"+weekdayLabels[index]+"曜日";
  $("week-name").textContent = selected.length>1 ? "今日のカード箱を選ぶ" : box?.name ?? "今日のカード箱を選ぶ";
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

initWeekday();
loadCatalog();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});
