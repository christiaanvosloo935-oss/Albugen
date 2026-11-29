// Shared by the app (index.html) and the weekly pool job (scripts/draw-pool.mjs).
// Which genres Alburad draws from, and how a search result becomes an album.
// How a draw works: first pick a language (English about 65% of the time, otherwise any
// language below, equally likely), then a search word. English draws pick a genre first,
// every genre equally likely. Searches always use the South African store, so albums play.
const ENGLISH_SHARE = 1;   // English only for now (was 0.65); set below 1 to bring other languages back

const GENRES = [
  { name: "Rock & Alternative", seeds: ["indie rock","shoegaze","post-punk","slowcore","garage rock","psychedelic rock","math rock","post-rock","noise rock","jangle pop","college rock","grunge","prog rock","southern rock","art rock","new wave","goth rock","britpop","emo","surf rock","space rock"] },
  { name: "Punk", seeds: ["pop punk","skate punk","melodic punk","hardcore punk","punk rock"] },
  { name: "Metal", seeds: ["heavy metal","NWOBHM","doom metal","stoner rock","thrash metal","sludge"] },
  { name: "Pop", seeds: ["chamber pop","sophisti-pop","soft rock","art pop","baroque pop","sunshine pop","yacht rock","dream pop","power pop","indie pop"] },
  { name: "Hip-Hop", seeds: ["boom bap","jazz rap","conscious hip hop","underground hip hop","abstract hip hop","trip hop","mixtape"] },
  { name: "R&B & Soul", seeds: ["neo soul","northern soul","deep soul","quiet storm","motown","southern soul","psychedelic soul"] },
  { name: "Funk", seeds: ["funk","p-funk","jazz funk","rare groove","funk soul"] },
  { name: "Reggae & Dub", seeds: ["roots reggae","dub","lovers rock","rocksteady","ska"] },
  { name: "Jazz", seeds: ["bebop","spiritual jazz","hard bop","cool jazz","modal jazz","jazz fusion","vocal jazz","piano trio","free jazz","soul jazz","big band"] },
  { name: "Blues", seeds: ["delta blues","chicago blues","piedmont blues","electric blues","soul blues","texas blues"] },
  { name: "Folk & Singer/Songwriter", seeds: ["chamber folk","british folk","psych folk","freak folk","singer songwriter","folk revival","acoustic"] },
  { name: "Experimental", seeds: ["experimental","avant-garde","drone","musique concrete","tape music","sound collage","field recordings"] },
  { name: "Easy Listening", seeds: ["easy listening","exotica","lounge","space age pop","bachelor pad"] },
  { name: "Lo-Fi", seeds: ["lo-fi","bedroom pop","lofi beats","home recording","cassette"] },
  { name: "Christian & Gospel", seeds: ["christian rock","christian folk","worship","gospel","jesus music","spirituals"] },
];

const LANGUAGES = [
  { name: "Afrikaans", seeds: ["afrikaans","liefde","afrikaanse liedjies","voëlvry","boeremusiek","my hart"] },
  { name: "South African", seeds: ["maskandi","mbaqanga","kwaito","amapiano","isicathamiya","marabi","township jazz","bubblegum"] },
  { name: "Spanish", seeds: ["rock en español","canciones","corazón","bolero","cumbia","nueva canción","flamenco","trova"] },
  { name: "Portuguese", seeds: ["mpb","bossa nova","tropicália","samba","saudade","fado","forró","canções"] },
  { name: "French", seeds: ["chanson","chansons","yé-yé","amour","variété française","nouvelle vague","musique"] },
  { name: "Italian", seeds: ["cantautori","canzoni","amore","italo disco","canzone napoletana"] },
  { name: "German", seeds: ["lieder","liebe","neue deutsche welle","liedermacher","deutschpunk"] },
  { name: "Dutch & Flemish", seeds: ["nederpop","kleinkunst","levenslied","nederlandstalig"] },
  { name: "Nordic", seeds: ["kärlek","visor","svensk","norsk","suomi"] },
  { name: "Japanese", seeds: ["シティポップ","夜","東京","恋","city pop","shibuya-kei","enka","japanese folk"] },
  { name: "Korean", seeds: ["사랑","밤","k-indie","korean folk","korean rock"] },
  { name: "Chinese", seeds: ["愛","mandopop","cantopop","台灣"] },
  { name: "Hindi & Indian", seeds: ["ghazal","bollywood","hindustani","carnatic","qawwali","pyaar"] },
  { name: "Arabic", seeds: ["حب","tarab","raï","arabic","chaabi"] },
  { name: "Turkish & Persian", seeds: ["aşk","anadolu rock","türkü","persian","iranian"] },
  { name: "West African", seeds: ["highlife","afrobeat","desert blues","mali","juju","wassoulou","griot"] },
  { name: "East & Central African", seeds: ["ethiopiques","benga","rumba congolaise","soukous","taarab"] },
  { name: "Greek & Balkan", seeds: ["rebetiko","laiko","balkan brass","sevdah"] },
  { name: "Slavic", seeds: ["любовь","russian rock","polish jazz","czech"] },
  { name: "Celtic & Irish", seeds: ["sean-nós","irish traditional","gaelic","celtic harp"] },
  { name: "Hawaiian & Pacific", seeds: ["slack key","hawaiian","aloha","polynesian"] },
];

const pickOne = a => a[Math.floor(Math.random() * a.length)];

// What to search for this draw: a search word plus the language or genre it came from.
function drawSpec() {
  if (Math.random() < ENGLISH_SHARE) {
    const g = pickOne(GENRES);
    return { term: pickOne(g.seeds), lang: "English", from: g.name };
  }
  const l = pickOne(LANGUAGES);
  return { term: pickOne(l.seeds), lang: l.name, from: l.name };
}

// Still never drawn: children's, holiday and spoken word, plus country & Americana (removed on request).
const BLOCK_GENRE_WORDS = /child|kids|lullab|holiday|christmas|spoken word|comedy|fitness|workout|karaoke|audiobook|meditation|sleep|nature sounds|relaxation|new age|healing|wellness/i;
const BLOCK_GENRES = ["Country","Contemporary Country","Traditional Country","Honky Tonk","Outlaw Country","Americana","Alternative Country","Bluegrass","Contemporary Bluegrass","Urban Cowboy"];
// Left out on request: classical, dance, electronic and soundtracks, including their Apple sub-genres.
const BLOCK_STYLE_WORDS = /classical|opera|baroque|romantic era|classical era|modern era|contemporary era|medieval|renaissance|impressionist|chamber music|choral|orchestral|minimalism|solo instrumental|art song|electronic|electronica|dance|house|techno|trance|ambient|idm|downtempo|drum ?(&|and|n) ?bass|dubstep|breakbeat|disco|hardstyle|jungle|edm|soundtrack|score|musicals|video game|anime|tv soundtrack/i;
const BLOCK_STYLES_EXACT = ["Garage","Club","Exercise"];
const blockedGenre = g => BLOCK_GENRES.includes(g) || BLOCK_STYLES_EXACT.includes(g) || BLOCK_GENRE_WORDS.test(g || "") || BLOCK_STYLE_WORDS.test(g || "");
const BLOCK_TITLES = /christmas|holiday|children|kids|lullab|karaoke|greatest hits|best of|\bbest\b|megahits|\bhits\b|\bsingles\b|collection|ultimate|essential|spoken word|workout|sleep|relaxing|tribute|anthology|complete .*singles|soundtrack|original score|music from|cast recording|\bgold\b|\bclassics\b|performs|rain sounds|white noise|meditation|focus|coffee shop|study|cafe music|\bcovers\b|- single|- ep\b/i;
const BLOCK_ARTISTS = /^various artists$|partytime|karaoke|tribute|lofi|lo-fi beats|chill|sleep|relax|study|countdown kids|the little series|white noise|rain sound|sound experience|guitar club|jazz club|piano club|vitamin string quartet|orchestra performs|tibetan/i;

// Mainstream genres where a non-English search word often turns up an English album by accident.
const ANGLO_GENRES = ["Classical","Classical Crossover","Opera","Jazz","Blues","Rock","Alternative","Pop","Hip-Hop/Rap","R&B/Soul","Electronic","Dance","Metal","Hard Rock","Punk","Indie Rock","Indie Pop","Singer/Songwriter","Soundtrack"];

// For a non-English draw, keep a result only if it plausibly is in that language: the search
// word is in its artist or title, or its genre isn't one of the mainstream English-market ones.
function fitsLanguage(r, spec) {
  if (!spec || spec.lang === "English") return true;
  const text = `${r.artistName} ${r.collectionName} ${r.primaryGenreName}`.toLowerCase();
  return text.includes(spec.term.toLowerCase()) ||
    !(ANGLO_GENRES.includes(r.primaryGenreName) || /christian|gospel|worship|praise|musicals|video game/i.test(r.primaryGenreName || ""));
}

// Search results that are full albums by one artist, minus blocked genres/titles/artists,
// albums in `exclude`, and (for non-English draws) albums that don't fit the language.
function candidates(results, exclude, spec) {
  return (results || []).filter(r =>
    r.collectionType === "Album" && r.trackCount >= 5 && !blockedGenre(r.primaryGenreName) &&
    !BLOCK_ARTISTS.test(r.artistName || "") && fitsLanguage(r, spec) &&
    !BLOCK_TITLES.test(r.collectionName) && !exclude.has(r.collectionId));
}

// Search results are ranked by popularity; lean toward the back of the list for deeper cuts.
function pickDeep(ok) {
  return Math.random() < 0.65
    ? ok[Math.floor(ok.length / 3 + Math.random() * (ok.length * 2 / 3))]
    : ok[Math.floor(Math.random() * ok.length)];
}

function toAlbum(r, lookupResults, lang) {
  const tracks = (lookupResults || []).filter(t => t.wrapperType === "track")
    .sort((a, b) => (a.discNumber - b.discNumber) || (a.trackNumber - b.trackNumber))
    .map(t => ({ name: t.trackName, ms: t.trackTimeMillis }));
  return {
    id: r.collectionId, title: r.collectionName, artist: r.artistName,
    year: (r.releaseDate || "").slice(0, 4), genre: r.primaryGenreName,
    art: (r.artworkUrl100 || "").replace("100x100bb", "1200x1200bb"),
    url: r.collectionViewUrl, lang, tracks
  };
}

if (typeof module !== "undefined") module.exports = { GENRES, LANGUAGES, ENGLISH_SHARE, drawSpec, BLOCK_GENRES, BLOCK_TITLES, blockedGenre, candidates, pickDeep, toAlbum };
