// words.js — 4-letter word bank for QUADLE
// All entries are verified 4-letter words.
// ANSWERS  = daily answer pool (common, familiar words)
// VALID_GUESSES = superset accepted as valid input

const ANSWERS = [
  // A
  "able","aced","ache","acid","aged","aide","aims","also","area","army",
  "aunt","away","awed","axle",
  // B
  "baby","back","bail","bait","bale","ball","band","bane","bank","bare",
  "bark","barn","base","bash","bath","bawl","bead","beak","beam","bean",
  "bear","beat","been","bell","belt","best","bird","bite","blow","blue",
  "bold","bolt","bond","bone","book","boom","boon","bore","born","boss",
  "both","bull","bump","burn","busy","byte",
  // C
  "cafe","cage","cake","call","calm","came","camp","cape","card","care",
  "cart","case","cash","cast","cave","chat","chip","chop","city","clam",
  "clap","claw","clay","clip","club","clue","coal","coat","code","coil",
  "coin","cold","colt","come","cone","cook","cool","cope","copy","core",
  "corn","cost","coup","cozy","crab","crew","crop","crow","cube","curl",
  "cute",
  // D
  "damp","dark","dart","data","date","dawn","days","dead","deal","dean",
  "dear","debt","deck","deep","deft","deny","desk","dial","dime","dine",
  "dirt","disk","diva","dive","dock","does","dome","done","door","dose",
  "dove","down","drag","draw","drew","drip","drop","drug","drum","dual",
  "dull","dump","dune","dusk","dust","duty",
  // E
  "each","earl","earn","ease","east","easy","edge","edit","emit","even",
  "ever","exam","exit","eyed",
  // F
  "face","fact","fade","fail","fair","fall","fame","farm","fast","fate",
  "fawn","feel","feet","fell","felt","fern","feud","fill","film","find",
  "fine","fire","firm","fish","fist","flab","flag","flat","flaw","flew",
  "flip","flow","foam","fold","folk","fond","food","fool","foot","ford",
  "fork","form","fort","foul","four","free","from","fuel","full","fund",
  "fuse","fuzz",
  // G
  "gale","game","gang","gaze","gear","gent","gift","give","glad","glow",
  "glue","goal","goes","gold","golf","gone","good","gown","grab","gray",
  "grey","grid","grim","grin","grip","grit","grow","gulf","gust","guys",
  // H
  "hack","hail","hair","half","hall","halt","hand","hang","hard","harm",
  "hate","haul","have","hawk","haze","head","heal","heap","hear","heat",
  "heel","held","helm","help","here","hero","hide","high","hill","hint",
  "hire","hold","hole","holy","home","hook","hoop","hope","horn","host",
  "hour","huge","hung","hunt","hurt","hymn",
  // I
  "icon","idle","itch","item",
  // J
  "jack","jade","jail","jest","join","joke","jolt","jump","just",
  // K
  "keen","keep","kick","kind","king","knit","knob","know",
  // L
  "lace","lack","laid","lake","lamb","lamp","land","lane","lark","last",
  "late","lava","lawn","lead","leaf","lean","left","lend","lens","lick",
  "life","lift","like","lime","link","lion","list","live","load","loan",
  "lock","loft","long","look","loop","lore","lose","lost","loud","love",
  "lump","lung","lure","lurk",
  // M
  "made","mail","main","make","male","mall","mane","many","mark","mask",
  "mass","mast","mate","math","maze","meal","mean","meat","meet","melt",
  "memo","menu","mild","mile","milk","mill","mind","mine","mint","mist",
  "mode","mold","mole","moon","more","moss","most","move","much","mule",
  "must","myth",
  // N
  "nail","name","neck","need","nest","news","next","nice","nine","node",
  "none","noon","norm","nose","note","noun","nude","numb",
  // O
  "oath","obey","once","only","open","oval","oven","over",
  // P
  "pace","pack","page","paid","pain","pale","palm","park","part","pass",
  "past","path","pave","peak","pear","peel","peer","pest","pick","pile",
  "pill","pine","pink","pipe","plan","play","plot","plow","plum","plus",
  "poem","poet","pole","poll","pond","pool","poor","port","pose","post",
  "pour","prey","pull","pump","pure","push",
  // Q
  "quit",
  // R
  "race","rack","rage","raid","rail","rain","rake","ramp","rang","rank",
  "rare","rash","read","real","reed","reef","reel","rely","rent","rest",
  "rice","rich","ride","rift","ring","riot","rise","risk","road","roam",
  "roar","rock","role","roll","roof","rook","room","root","rope","rose",
  "ruin","rule","rush","rust",
  // S
  "safe","sage","said","sail","sake","sale","salt","same","sand","sane",
  "sang","sank","save","scan","seal","seed","seek","seem","seen","self",
  "sell","send","sent","shed","ship","shop","shot","show","shut","sick",
  "side","sigh","sign","silk","sing","sink","site","size","skin","skip",
  "slam","slap","slim","slip","slow","snap","snow","soak","soap","sock",
  "soft","soil","sold","sole","some","song","soon","sore","sort","soul",
  "soup","sour","span","spin","spit","spot","spur","star","stay","stem",
  "step","stew","stir","stop","such","suit","sung","sunk","sure","swan",
  "swap","swim",
  // T
  "tail","take","tale","tall","tank","tape","task","team","tear","tell",
  "tend","tent","term","test","text","than","that","them","then","they",
  "thin","this","tied","tile","till","tilt","time","tiny","tire","toad",
  "toll","toss","tour","town","trap","tree","trim","trio","trip","true",
  "tube","tuck","tuna","tune","turf","turn","twin","type",
  // U
  "ugly","undo","unit","upon","urge","used",
  // V
  "vain","vane","vary","vast","veil","vent","very","vest","veto","vial",
  "view","vine","void","volt",
  // W
  "wade","wage","wait","wake","walk","wall","wand","ward","warm","wary",
  "wash","wave","weak","weld","well","went","were","west","what","when",
  "whim","whip","wide","wife","wilt","wind","wine","wing","wink","wipe",
  "wire","wise","wish","with","woke","womb","wood","word","wore","worm",
  "worn","wrap","wren",
  // Y
  "yawn","year","yell","your",
  // Z
  "zeal","zero","zone","zoom"
].filter(w => w.length === 4);

// ── Valid guesses: all answers + extra accepted 4-letter words ──────────────
const VALID_GUESSES = new Set([
  ...ANSWERS,
  // A
  "abut","aces","acme","acne","acre","acts","adds","afar","agar","ages",
  "agog","ague","aide","ajar","akin","alga","alms","aloe","alto","alum",
  "amok","amps","anew","ankh","anon","ante","anti","ants","apex","apps",
  "aqua","arcs","aria","arid","arks","arms","arts","auks","auto","avid",
  "axes","awed","awry",
  // B
  "babe","balk","balm","bask","bats","baud","bawl","bays","begs","bile",
  "bilk","blab","blah","bled","bode","bogs","boon","bore","bosh","brag",
  "bran","brat","bray","bred","brig","brim","buck","bugs","bung","bunt",
  "burp","burr","bins","bite","blob","bloc","blot","brow","buff","burr",
  // C
  "cabs","calf","calk","cans","cant","caps","carb","carp","cats","cede",
  "chad","char","chew","chin","chow","chub","chug","clef","clew","clog",
  "clot","cobs","cods","cogs","colt","conk","cork","cots","cove","cowl",
  "cows","cued","cues","cuff","cull","cups","curd","curb","curt","cusp",
  "cite","clod","clop","club",
  // D
  "dabs","dace","dais","dale","dame","dang","dank","daze","deli","dell",
  "demo","dent","dibs","digs","dims","ding","dint","dire","dirk","doer",
  "doff","dolt","drab","dreg","duds","dupe","dyer",
  // E
  "ebon","edgy","emit","envy","eons","epic","ewer","expo","eyed",
  // F
  "fads","fang","faze","fife","figs","fink","fizz","flak","flan","flea",
  "fled","flex","flit","floe","flog","flop","foes","fond","fops","fore",
  "fowl","fray","frog","furl","fume","func",
  // G
  "gabs","gait","gall","gaps","garb","gird","gist","glib","glob","glop",
  "gobs","goof","gory","gout","guff","gulp","guns","guru","gyms","gawk",
  // H
  "hags","hams","hasp","heed","heft","hemp","hens","hoax","hobo","hobs",
  "hock","hogs","hone","honk","hoop","hops","huff","hulk","hull","hump",
  "hunk","hale","hash","hike","hive","howl","hurl","hued",
  // I
  "iamb","imam","imps","info","inks","inky","isle","isms",
  // J
  "jabs","jags","jamb","jams","jape","jeer","jibs","jibe","jigs","jive",
  "jobs","jogs","jots","jowl","joys","jugs","jilt","jinx",
  // K
  "kale","kegs","kern","keys","khan","kids","kilo","kink","kite","kiwi",
  "knap","knew","knot","kilt",
  // L
  "lads","lags","lain","lama","lame","laud","laze","lees","levy","lewd",
  "lien","lieu","limb","limo","limp","lips","loch","lode","loin","lour",
  "lout","luge","lugs","lush","lame","lilt","lisp","lobe","loll","lope",
  "lore","lurk",
  // M
  "maid","maim","mama","mare","maul","maws","meek","mend","mere","mesa",
  "mire","moan","moat","mock","monk","mope","morn","moth","muck","muds",
  "muff","mugs","murk","musk","mute","mart","mesh",
  // N
  "nabs","nags","naif","nave","nays","near","nebs","neon","newt","nibs",
  "nigh","nips","nits","nobs","nock","nods","noel","nubs","nuns","nuts",
  "nick","noir",
  // O
  "oafs","oaks","oars","oats","oboe","odds","odes","offs","ohms","oils",
  "oily","okay","okra","omen","omit","opus","orca","orbs","ores","oxen",
  "owed","owns",
  // P
  "pads","pall","pals","papa","parr","pars","paws","pays","peas","pegs",
  "pelt","pens","peon","pews","pimp","pita","pits","pity","plod","plop",
  "pock","pods","poke","polo","pomp","pong","pope","pore","pork","prat",
  "prep","prim","prod","prof","puck","puny","pupa","pawn","plod","plop",
  "punt","purr","pyre",
  // R
  "rads","raga","rags","rapt","rats","rays","razz","refs","rein","reps",
  "rick","rids","rife","rigs","rind","rink","rips","rite","robe","rode",
  "rods","rout","rubs","rugs","ruse","ruts","romp","rump","rune",
  // S
  "sacs","sago","saps","sari","sate","scad","scam","scar","scat","scow",
  "sear","sect","serf","sewn","shag","shah","sham","shim","shin","sift",
  "sine","sits","slat","slaw","slew","slid","slob","sloe","slog","slot",
  "slur","smog","smug","snip","snob","snot","snub","snog","sols","soma",
  "soot","sops","spec","sped","spew","spud","stob","stud","subs","suet",
  "suns","swab","swam","swat","swig","swum","snag","slag","slum","slog",
  "slab","slap","slim","seep","sane","sack","sled","smit","spry","stub",
  "swore","sync",
  // T
  "tabs","talc","tamp","tang","taps","tare","tarp","tars","taut","twig",
  "teen","tens","thaw","tics","tier","tiff","tips","togs","toke","tops",
  "tore","tots","tote","tout","trow","tugs","tuns","twit","toil","tome",
  "trod","trod","trow","troy",
  // U
  "ulna","urea","urns",
  // V
  "vamp","vats","veep","vibe","vice","vied","vies","vise","vita","vole",
  // W
  "waif","wail","wars","wean","webs","weds","wees","welt","wens","whit",
  "wick","wigs","wile","wino","woes","woke","woos","wore","writ","wren",
  "wuss",
  // Y
  "yaks","yams","yaps","yuan","yogi","yore",
  // Z
  "zaps","zing","zits"
].filter(w => w.length === 4));
