/* Course content. Word lines: Telugu | English | type | example | example in English.
   Types: n noun, v verb, a describing word, p pronoun, q question word, x phrase, c little word, # number.
   Word ids are chapter_position, so only ever ADD words at the end of a chapter's list. */
const STAGES=['First conversations','Getting around town','Talking about life','Real conversations'];
const COURSE=[
{n:1,s:0,t:'Hello and names',g:'Greet someone, swap names and say where you live.',
w:`నమస్తే|hello|x|నమస్తే అండి, రండి.|Hello, please come in.
నేను|I|p|నేను అర్జున్.|I'm Arjun.
నువ్వు|you (casual)|p|నువ్వు ఎలా ఉన్నావు?|How are you? (to a friend)
మీరు|you (polite), you all|p|మీరు ఎలా ఉన్నారు?|How are you? (polite)
నా|my|p|నా పేరు ప్రియ.|My name is Priya.
నీ|your (casual)|p|నీ పేరు ఏంటి?|What's your name? (to a friend or child)
మీ|your (polite)|p|మీ పేరు ఏంటి?|What's your name? (polite)
పేరు|name|n|ఆమె పేరు లత.|Her name is Latha.
ఏంటి|what|q|ఇది ఏంటి?|What is this?
ఎలా|how|q|మీ అమ్మ ఎలా ఉన్నారు?|How is your mother?
ఉన్నాను|I am (in a place or state)|v|నేను ఇంట్లో ఉన్నాను.|I'm at home.
బాగున్నాను|I'm fine|x|నేను బాగున్నాను, మీరు?|I'm fine, and you?
అండి|polite tag, like sir or ma'am|c|సరే అండి.|Okay, sir / ma'am.
గారు|respectful tag after a name|c|రవి గారు ఉన్నారా?|Is Ravi garu there?
వాడు|he (casual)|p|వాడు నా ఫ్రెండ్.|He's my friend.
ఆయన|he (respectful)|p|ఆయన మా సార్.|He's our teacher.
ఆమె|she|p|ఆమె నా చెల్లి.|She's my younger sister.
వాళ్ళు|they|p|వాళ్ళు ఎవరు?|Who are they?
ఎవరు|who|q|మీరు ఎవరు?|Who are you?
ఊరు|town, hometown|n|మీది ఏ ఊరు?|Which town are you from?
నుంచి|from|c|నేను హైదరాబాద్ నుంచి వచ్చాను.|I've come from Hyderabad.
సంతోషం|happiness, pleasure|n|మిమ్మల్ని కలవడం సంతోషం.|It's a pleasure to meet you.
కలుద్దాం|let's meet|v|మళ్ళీ కలుద్దాం.|Let's meet again.
ఉంటాను|bye (literally: I'll stay)|x|సరే, ఉంటాను.|Okay, bye.`,
p:[{h:'There is no word for "is"',b:'To say one thing is another, put the two side by side. Nothing goes in between.',
t:[['నా పేరు ప్రియ','my name Priya = My name is Priya'],['ఆమె నా చెల్లి','she my sister = She is my sister'],['ఆయన డాక్టర్','he doctor = He is a doctor']],
k:'Use unnaanu only for where you are or how you feel, never for your name or job.'},
{h:'Two kinds of "you"',b:'Nuvvu is for friends, children and people who have told you to drop the formality. Meeru is for everyone else. The end of the verb changes to match.',
t:[['నువ్వు ఎలా ఉన్నావు?','How are you? (casual, ends in -vu)'],['మీరు ఎలా ఉన్నారు?','How are you? (polite, ends in -ru)'],['నీ పేరు / మీ పేరు','your name (casual / polite)']],
k:'Not sure? Start with meeru. Nobody minds extra respect.'}],
d:{t:'Meeting a neighbour',l:[
['Latha','నమస్తే అండి. మీ పేరు ఏంటి?',"Hello. What's your name?",'hello|(polite)|your|name|what'],
['Arjun','నమస్తే. నా పేరు అర్జున్. మీ పేరు?','Hello. My name is Arjun. Yours?','hello|my|name|Arjun|your|name'],
['Latha','నా పేరు లత. మీది ఏ ఊరు?','My name is Latha. Which town are you from?','my|name|Latha|yours|which|town'],
['Arjun','మాది పుణె. ఇప్పుడు హైదరాబాద్‌లో ఉంటున్నాను.',"I'm from Pune. I live in Hyderabad now.",'ours (my place)|Pune|now|in Hyderabad|I am living'],
['Latha','ఓ, బాగుంది! హైదరాబాద్ ఎలా ఉంది?','Oh, nice! How is Hyderabad?','oh|is good|Hyderabad|how|is'],
['Arjun','చాలా బాగుంది.','It is very nice.','very|is good'],
['Latha','సరే అండి, మళ్ళీ కలుద్దాం.',"Okay then, let's meet again.","okay|(polite)|again|let's meet"],
['Arjun','సరే, ఉంటాను.','Okay, bye.',"okay|bye (I'll stay)"]]},
m:'Ask one person today "Mee peru enti?" and tell them yours in Telugu.'},

{n:2,s:0,t:'Yes, no and rescue phrases',g:'Keep a conversation alive when you get lost.',
w:`అవును|yes|x|అవును, నేనే.|Yes, it's me.
కాదు|no, it isn't|x|అది నాది కాదు.|That isn't mine.
లేదు|there isn't; no, didn't|x|నాకు టైం లేదు.|I don't have time.
వద్దు|don't want, don't|x|నాకు కాఫీ వద్దు.|I don't want coffee.
సరే|okay|x|సరే, వెళ్దాం.|Okay, let's go.
పర్లేదు|no problem, it's alright|x|పర్లేదు అండి.|No problem, sir / ma'am.
చాలు|enough|x|అన్నం చాలు.|That's enough rice.
కొంచెం|a little|c|నాకు తెలుగు కొంచెం వచ్చు.|I know a little Telugu.
చాలా|very, a lot|c|ఇది చాలా బాగుంది.|This is very good.
మళ్ళీ|again|c|మళ్ళీ చెప్పండి.|Please say that again.
నెమ్మదిగా|slowly|a|నెమ్మదిగా మాట్లాడండి.|Please speak slowly.
అర్థం|meaning|n|దీనికి అర్థం ఏంటి?|What does this mean?
అర్థమైంది|understood, got it|x|నాకు అర్థమైంది.|I got it.
అర్థం కాలేదు|didn't understand|x|నాకు అర్థం కాలేదు.|I didn't get it.
తెలుసు|know (a fact or person)|v|నాకు తెలుసు.|I know.
తెలియదు|don't know|v|నాకు తెలియదు.|I don't know.
అంటే|means, that is|c|పర్లేదు అంటే ఏంటి?|What does "parledu" mean?
కానీ|but|c|బాగుంది, కానీ చాలా దూరం.|It's nice, but very far.
కూడా|also, too|c|నేను కూడా వస్తాను.|I'll come too.
ఇంకా|more, still|c|ఇంకా కావాలా?|Do you want more?
కదా|right? isn't it?|c|బాగుంది కదా?|It's nice, right?
క్షమించండి|sorry (polite)|x|క్షమించండి, ఆలస్యం అయింది.|Sorry, I'm late.
ధన్యవాదాలు|thank you (formal)|x|మీకు ధన్యవాదాలు.|Thank you.
మాట్లాడు|speak, talk|v|తెలుగులో మాట్లాడు.|Speak in Telugu.`,
p:[{h:'Four ways to say no',b:'Telugu splits "no" by what you mean. Pick by asking: wrong, missing, unwanted or unknown?',
t:[['కాదు',"That's not it: అది నాది కాదు, that isn't mine"],['లేదు',"It isn't there, or it didn't happen: టైం లేదు, no time"],['వద్దు',"I don't want it: కాఫీ వద్దు, no coffee"],['తెలియదు',"I don't know: నాకు తెలియదు"]],
k:'Turning down food? Vaddu is direct. Chaalu (enough) is softer.'},
{h:'Add -aa to ask a question',b:'Stretch the end of a sentence to -aa and it becomes a yes or no question. Word order stays the same.',
t:[['బాగుంది → బాగుందా?',"It's good → Is it good?"],['అర్థమైంది → అర్థమైందా?','Got it → Got it?'],['వస్తారు → వస్తారా?','You will come → Will you come?']],
k:'Your voice should go up on that last -aa.'}],
d:{t:'Slow down, please',l:[
['Priya','మీకు తెలుగు వచ్చా?','Do you know Telugu?','to you|Telugu|do you know (comes)'],
['Arjun','కొంచెం వచ్చు. నెమ్మదిగా మాట్లాడండి.','I know a little. Please speak slowly.','a little|I know|slowly|please speak'],
['Priya','సరే. కాఫీ తాగుతారా?','Okay. Will you have coffee?','okay|coffee|will you drink'],
['Arjun','క్షమించండి, అర్థం కాలేదు. మళ్ళీ చెప్పండి.',"Sorry, I didn't understand. Please say that again.","sorry|meaning|didn't happen|again|please say"],
['Priya','కాఫీ కావాలా?','Do you want coffee?','coffee|want?'],
['Arjun','ఓ, అర్థమైంది! కాఫీ వద్దు, టీ చాలు.','Oh, got it! No coffee, tea is enough.',"oh|understood|coffee|don't want|tea|is enough"],
['Priya','పర్లేదు. మీ తెలుగు బాగుంది!','No problem. Your Telugu is good!','no problem|your|Telugu|is good'],
['Arjun','థాంక్స్ అండి!','Thanks!','thanks|(polite)']]},
m:'Use "Malli cheppandi" or "Nemmadiga maatlaadandi" once with a real person instead of switching to English or Hindi.'},

{n:3,s:0,t:'This, that and where',g:'Point at things and say where they are.',
w:`ఇది|this, it|p|ఇది నా ఇల్లు.|This is my house.
అది|that, it|p|అది ఎవరిది?|Whose is that?
ఇవి|these|p|ఇవి నా పుస్తకాలు.|These are my books.
అవి|those|p|అవి మీ చెప్పులా?|Are those your sandals?
ఇక్కడ|here|c|ఇక్కడ కూర్చోండి.|Please sit here.
అక్కడ|there|c|అక్కడ ఎవరు ఉన్నారు?|Who is there?
ఎక్కడ|where|q|మీరు ఎక్కడ ఉన్నారు?|Where are you?
ఏది|which one|q|మీ కారు ఏది?|Which one is your car?
ఉంది|is (there), it is|v|ఇంట్లో కాఫీ ఉంది.|There's coffee at home.
ఇల్లు|house, home|n|మీ ఇల్లు ఎక్కడ?|Where is your house?
గది|room|n|ఈ గది పెద్దది.|This room is big.
తలుపు|door|n|తలుపు తీయండి.|Please open the door.
కుర్చీ|chair|n|కుర్చీ మీద కూర్చో.|Sit on the chair.
పుస్తకం|book|n|పుస్తకం బ్యాగ్‌లో ఉంది.|The book is in the bag.
చెప్పులు|sandals, footwear|n|నా చెప్పులు ఎక్కడ?|Where are my sandals?
చెట్టు|tree|n|ఇంటి ముందు చెట్టు ఉంది.|There's a tree in front of the house.
పిల్లి|cat|n|పిల్లి కుర్చీ కింద ఉంది.|The cat is under the chair.
బయట|outside|c|వాళ్ళు బయట ఉన్నారు.|They are outside.
లోపల|inside|c|అమ్మ లోపల ఉంది.|Mom is inside.
మీద|on|c|ఫోన్ టేబుల్ మీద ఉంది.|The phone is on the table.
కింద|under, down|c|బ్యాగ్ టేబుల్ కింద ఉంది.|The bag is under the table.
పక్కన|beside|c|బ్యాంక్ పక్కన షాప్ ఉంది.|There's a shop beside the bank.
దగ్గర|near, at|c|నేను గేట్ దగ్గర ఉన్నాను.|I'm near the gate.
దూరం|far, distance|a|ఆఫీస్ ఇక్కడి నుంచి దూరం.|The office is far from here.
ముందు|in front of, before|c|గుడి ముందు ఉన్నాను.|I'm in front of the temple.
వెనక|behind|c|గుడి వెనక పార్క్ ఉంది.|There's a park behind the temple.`,
p:[{h:'Place words come after the thing',b:'English says "on the table". Telugu says "table on". The place word always follows.',
t:[['టేబుల్ మీద','table on = on the table'],['బ్యాంక్ పక్కన','bank beside = beside the bank'],['బ్యాగ్‌లో','bag-in = in the bag (-lo sticks to the word)']],
k:'Some common words change shape first: illu (house) becomes intlo (in the house), intiki (to the house) and inti mundu (in front of the house).'},
{h:'"Is" for places changes with who',b:'The ending tells you who you are talking about.',
t:[['నేను ఉన్నాను','I am'],['నువ్వు ఉన్నావు','you are (casual)'],['మీరు / వాళ్ళు ఉన్నారు','you are (polite) / they are'],['వాడు ఉన్నాడు','he is (casual)'],['ఆమె / అది ఉంది','she is / it is'],['అవి ఉన్నాయి','those things are'],['మనం ఉన్నాం','we are']],
k:'These endings (-nu, -vu, -ru, -du, -m) return in every verb you will ever use.'}],
d:{t:"Where's my phone?",l:[
['Ravi','నా ఫోన్ ఎక్కడ ఉంది?','Where is my phone?','my|phone|where|is'],
['Latha','టేబుల్ మీద ఉందా?','Is it on the table?','table|on|is it?'],
['Ravi','లేదు. అక్కడ లేదు.',"No. It's not there.","no|there|isn't"],
['Latha','నీ బ్యాగ్ లోపల చూడు.','Look inside your bag.','your|bag|inside|look'],
['Ravi','బ్యాగ్‌లో కూడా లేదు!',"It's not in the bag either!","in the bag|also|isn't"],
['Latha','అది ఏంటి? కుర్చీ కింద!',"What's that? Under the chair!",'that|what|chair|under'],
['Ravi','ఓ, ఇక్కడే ఉంది! థాంక్స్.',"Oh, it's right here! Thanks.",'oh|right here|is|thanks']]},
m:'Look around the room and say where five things are, out loud.'},

{n:4,s:0,t:'I like, I want, I know',g:'Talk about what you like, want, have and can do.',
w:`నాకు|to me (I like, want, have...)|p|నాకు టీ ఇష్టం.|I like tea.
నీకు|to you (casual)|p|నీకు ఏం కావాలి?|What do you want?
మీకు|to you (polite)|p|మీకు తెలుగు వచ్చా?|Do you know Telugu?
ఆమెకి|to her|p|ఆమెకి హిందీ వచ్చు.|She knows Hindi.
ఎవరికి|to whom, for whom|q|ఇది ఎవరికి?|Who is this for?
ఇష్టం|liking (I like)|n|నాకు దోస అంటే ఇష్టం.|I like dosa.
కావాలి|want, need|v|నాకు రెండు టికెట్లు కావాలి.|I want two tickets.
వచ్చు|know (a skill or language)|v|నాకు ఇంగ్లీష్ వచ్చు.|I know English.
రాదు|don't know (a skill)|v|నాకు కన్నడ రాదు.|I don't know Kannada.
నచ్చింది|liked it|v|ఈ సినిమా నాకు నచ్చింది.|I liked this film.
పని|work, task|n|నాకు చాలా పని ఉంది.|I have a lot of work.
డబ్బులు|money|n|నా దగ్గర డబ్బులు లేవు.|I have no money on me.
సమయం|time|n|మీకు సమయం ఉందా?|Do you have time?
సినిమా|film|n|మంచి సినిమా చెప్పు.|Tell me a good film.
పాట|song|n|ఈ పాట చాలా బాగుంది.|This song is very good.
భాష|language|n|మీ భాష ఏది?|What is your language?
స్నేహితుడు|friend (male)|n|రవి నా స్నేహితుడు.|Ravi is my friend.
కుక్క|dog|n|మాకు ఒక కుక్క ఉంది.|We have a dog.
పిల్లలు|children|n|పిల్లలకి ఐస్‌క్రీం కావాలి.|The kids want ice cream.
సహాయం|help|n|నాకు మీ సహాయం కావాలి.|I need your help.
గుర్తు|memory, mark|n|మీ పేరు నాకు గుర్తు ఉంది.|I remember your name.
ఆట|game|n|ఈ ఆట నాకు తెలుసు.|I know this game.
పువ్వు|flower|n|ఆ పువ్వు పేరు ఏంటి?|What is that flower called?
వంట|cooking|n|నాకు వంట రాదు.|I can't cook.
ఉద్యోగం|job|n|ఆమెకి మంచి ఉద్యోగం ఉంది.|She has a good job.
మంచి|good|a|వాడు మంచి స్నేహితుడు.|He's a good friend.`,
p:[{h:'One frame for five ideas: naaku ___',b:'Liking, wanting, knowing, having and remembering all "come to you" in Telugu. Start with naaku (to me), not nenu (I).',
t:[['నాకు కాఫీ ఇష్టం','I like coffee'],['నాకు కాఫీ కావాలి','I want coffee'],['నాకు తెలుగు వచ్చు','I know Telugu (a skill)'],['నాకు రవి తెలుసు','I know Ravi (a fact or person)'],['నాకు ఒక కుక్క ఉంది','I have a dog']],
k:'Swap the first word to talk about others: neeku, meeku, aameki, Raviki.'},
{h:'Two ways to "have"',b:'Things you carry or keep are "near you". Family, time, pets and problems are "to you".',
t:[['నా దగ్గర డబ్బులు ఉన్నాయి','I have money (on me)'],['నాకు సమయం ఉంది','I have time'],['నాకు సమయం లేదు',"I don't have time"]],
k:'Use unnaayi for plural things and undi for one thing.'}],
d:{t:'What do you watch?',l:[
['Priya','నీకు సినిమాలు ఇష్టమా?','Do you like films?','to you|films|liking?'],
['Arjun','అవును, నాకు చాలా ఇష్టం.','Yes, I like them a lot.','yes|to me|very|liking'],
['Priya','తెలుగు సినిమాలు చూస్తావా?','Do you watch Telugu films?','Telugu|films|do you watch'],
['Arjun','చూస్తాను, కానీ అన్నీ అర్థం కావు.',"I do, but I don't understand everything.","I watch|but|all of it|meaning|doesn't become"],
['Priya','పర్లేదు. నీకు ఏ పాటలు ఇష్టం?',"That's alright. Which songs do you like?",'no problem|to you|which|songs|liking'],
['Arjun','పాత పాటలు. నీకు?','Old songs. You?','old|songs|to you'],
['Priya','నాకు కొత్త పాటలు ఇష్టం.','I like new songs.','to me|new|songs|liking'],
['Arjun','నాకు ఒక మంచి సినిమా పేరు చెప్పు.','Tell me the name of one good film.','to me|one|good|film|name|tell']]},
m:'Tell someone three things you like with "Naaku ___ ishtam", then ask them back.'},

{n:5,s:1,t:'Numbers and money',g:'Ask prices, bargain and count things and people.',
w:`ఒకటి|one|#|నాకు ఒకటి చాలు.|One is enough for me.
రెండు|two|#|రెండు టీ ఇవ్వండి.|Two teas, please.
మూడు|three|#|మూడు రోజులు ఉంటాను.|I'll stay for three days.
నాలుగు|four|#|నాలుగు ఇడ్లీలు కావాలి.|I want four idlis.
ఐదు|five|#|ఐదు నిమిషాలు ఆగండి.|Please wait five minutes.
ఆరు|six|#|ఆరు గంటలకి రండి.|Come at six.
ఏడు|seven|#|వారానికి ఏడు రోజులు.|There are seven days in a week.
ఎనిమిది|eight|#|బస్ నంబర్ ఎనిమిది.|Bus number eight.
తొమ్మిది|nine|#|మీటింగ్ తొమ్మిది గంటలకి.|The meeting is at nine.
పది|ten|#|పది రూపాయలు ఇవ్వండి.|Please give me ten rupees.
పదకొండు|eleven|#|రైలు పదకొండు గంటలకి.|The train is at eleven.
పన్నెండు|twelve|#|పన్నెండు అరటిపళ్ళు ఇవ్వండి.|Twelve bananas, please.
ఇరవై|twenty|#|ఇరవై నిమిషాలు పడుతుంది.|It takes twenty minutes.
ముప్పై|thirty|#|ముప్పై రూపాయలు చాలు.|Thirty rupees is enough.
యాభై|fifty|#|కిలో యాభై రూపాయలు.|Fifty rupees a kilo.
వంద|hundred|#|వంద రూపాయలు ఇవ్వండి.|Please give me a hundred rupees.
వెయ్యి|thousand|#|ఈ చీర వెయ్యి రూపాయలు.|This sari is a thousand rupees.
అర|half|#|అర కిలో టమాటాలు ఇవ్వండి.|Half a kilo of tomatoes, please.
ఎంత|how much|q|ఇది ఎంత?|How much is this?
ఎన్ని|how many|q|ఎన్ని కావాలి?|How many do you want?
రూపాయలు|rupees|n|మొత్తం వంద రూపాయలు.|A hundred rupees in total.
ధర|price|n|దీని ధర ఎంత?|What's the price of this?
ఎక్కువ|too much, more|a|అది చాలా ఎక్కువ.|That's too much.
తక్కువ|less, low|a|చక్కెర తక్కువ వేయండి.|Put less sugar.
తగ్గించండి|please reduce|v|కొంచెం తగ్గించండి.|Please bring it down a little.
చిల్లర|change, coins|n|నా దగ్గర చిల్లర లేదు.|I don't have change.
మొత్తం|total, whole|a|మొత్తం ఎంత?|How much in total?`,
p:[{h:'Build any number',b:'Learn the tens, then add the small number after. No joining word.',
t:[['ఇరవై ఒకటి','20 + 1 = 21'],['నలభై ఐదు','40 + 5 = 45'],['అరవై, డెబ్బై, ఎనభై, తొంభై','60, 70, 80, 90'],['నూట యాభై','150 (vanda becomes noota before more digits)'],['రెండు వందలు, రెండు వేలు','200, 2000']],
k:'11 to 19 are irregular: padakondu, pannendu, padamoodu, padnaalugu, padihenu, padahaaru, padihedu, paddenimidi, pantommidi.'},
{h:'People are counted differently',b:'For one to seven people, Telugu has separate words. From eight on, add mandi.',
t:[['ఒకరు, ఇద్దరు, ముగ్గురు','1, 2, 3 people'],['నలుగురు, ఐదుగురు','4, 5 people'],['ఎనిమిది మంది','8 people'],['ఎంత మంది?','How many people?']],
k:'Restaurants ask "Entha mandi?" Answer "Iddaram" (two of us) or "Mugguram" (three of us).'}],
d:{t:'Buying mangoes',l:[
['Arjun','ఈ మామిడిపళ్ళు ఎంత?','How much are these mangoes?','these|mangoes|how much'],
['Seller','కిలో నూట యాభై రూపాయలు.','A hundred and fifty rupees a kilo.','kilo|hundred|fifty|rupees'],
['Arjun','అది చాలా ఎక్కువ అండి. కొంచెం తగ్గించండి.',"That's too much. Please bring it down a little.",'that|very|much|(polite)|a little|please reduce'],
['Seller','సరే, నూట ఇరవై. ఎన్ని కిలోలు కావాలి?','Okay, one twenty. How many kilos do you want?','okay|hundred|twenty|how many|kilos|want'],
['Arjun','రెండు కిలోలు ఇవ్వండి. మొత్తం ఎంత?','Two kilos, please. How much in total?','two|kilos|please give|total|how much'],
['Seller','రెండు వందల నలభై.','Two hundred and forty.','two|hundreds|forty'],
['Arjun','ఐదు వందలు తీసుకోండి. చిల్లర ఉందా?','Please take five hundred. Do you have change?','five|hundreds|please take|change|is there?'],
['Seller','ఉంది అండి. ఇదిగో.','I do. Here you go.','there is|(polite)|here it is']]},
m:'Ask one price in Telugu at a shop or fruit cart, and repeat the number back.'},

{n:6,s:1,t:'Autos and directions',g:'Get a ride, give directions and ask the way.',
w:`రండి|please come|v|ఇటు రండి.|Come this way.
వెళ్ళండి|please go|v|ముందుకి వెళ్ళండి.|Go forward.
ఆపండి|please stop (the vehicle)|v|ఇక్కడ ఆపండి.|Stop here.
ఆగండి|please wait|v|ఒక్క నిమిషం ఆగండి.|Wait one minute.
తిప్పండి|please turn (the vehicle)|v|కుడి వైపు తిప్పండి.|Turn right.
తీసుకోండి|please take|v|ఈ డబ్బులు తీసుకోండి.|Please take this money.
చూడండి|please look|v|మ్యాప్ చూడండి.|Look at the map.
అడగండి|please ask|v|ఎవరినైనా అడగండి.|Ask someone.
ఎక్కండి|please get in, climb|v|బస్సు ఎక్కండి.|Get on the bus.
దిగండి|please get off|v|తర్వాతి స్టాప్‌లో దిగండి.|Get off at the next stop.
ఎడమ|left|a|ఎడమ వైపు వెళ్ళండి.|Go to the left.
కుడి|right (side)|a|బ్యాంక్ కుడి వైపు ఉంది.|The bank is on the right.
వైపు|side, towards|n|మీ వైపు వస్తున్నాను.|I'm coming towards you.
నేరుగా|straight|a|నేరుగా వెళ్ళండి.|Go straight.
దారి|way, route|n|స్టేషన్‌కి దారి ఏది?|Which is the way to the station?
రోడ్డు|road|n|ఈ రోడ్డు ఎక్కడికి వెళ్తుంది?|Where does this road go?
మూల|corner|n|ఆ మూల దగ్గర ఆపండి.|Stop near that corner.
తర్వాత|after, then, later|c|సిగ్నల్ తర్వాత కుడి వైపు.|Right, after the signal.
గుడి|temple|n|గుడి పక్కన మా ఇల్లు.|Our house is beside the temple.
బస్సు|bus|n|ఈ బస్సు చార్మినార్‌కి వెళ్తుందా?|Does this bus go to Charminar?
రైలు|train|n|రైలు ఎప్పుడు వస్తుంది?|When will the train come?
వెళ్ళాలి|need to go|v|నేను అమీర్‌పేట వెళ్ళాలి.|I need to go to Ameerpet.
త్వరగా|quickly, early|a|త్వరగా రండి.|Come quickly.
ఎదురుగా|opposite, facing|c|స్కూల్ ఎదురుగా ఆపండి.|Stop opposite the school.
వరకు|until, up to|c|ఇక్కడి వరకు చాలు.|Up to here is enough.
ఎక్కడికి|where to|q|మీరు ఎక్కడికి వెళ్తున్నారు?|Where are you going?`,
p:[{h:'Casual, polite, and "don\'t"',b:'The bare verb is casual. Add -andi to be polite. Use -akandi for a polite "don\'t".',
t:[['రా → రండి → రాకండి',"come → please come → please don't come"],['వెళ్ళు → వెళ్ళండి → వెళ్ళకండి',"go → please go → please don't go"],['ఆపు → ఆపండి → ఆపకండి',"stop it → please stop it → please don't stop it"],['చెప్పు → చెప్పండి → చెప్పకండి',"tell → please tell → please don't tell"]],
k:'Aagandi = you wait. Aapandi = stop the vehicle or the music.'},
{h:'To, from and up to',b:'These stick to the end of the place, like -lo did.',
t:[['ఆఫీస్‌కి','to the office (-ki)'],['ఆఫీస్ నుంచి','from the office'],['ఆఫీస్ వరకు','up to the office'],['ఇంటికి','to the house, home']],
k:'With names of places people often drop -ki: "Ameerpet vellaali" is perfectly normal.'}],
d:{t:'Getting an auto',l:[
['Arjun','అన్నా, కొండాపూర్ వస్తారా?','Brother, will you come to Kondapur?','older brother (friendly)|Kondapur|will you come'],
['Driver','వస్తాను. ఎక్కడ దిగాలి?','I will. Where do you need to get off?',"I'll come|where|need to get off"],
['Arjun','బొటానికల్ గార్డెన్ దగ్గర. ఎంత అవుతుంది?','Near the Botanical Garden. How much will it be?','botanical|garden|near|how much|will it be'],
['Driver','రెండు వందలు.','Two hundred.','two|hundreds'],
['Arjun','ఎక్కువ అన్నా. నూట యాభై ఇస్తాను.',"That's a lot, brother. I'll give one fifty.","too much|brother|hundred|fifty|I'll give"],
['Driver','సరే, ఎక్కండి.','Okay, get in.','okay|please get in'],
['Arjun','సిగ్నల్ తర్వాత ఎడమ వైపు తిప్పండి.','Turn left after the signal.','signal|after|left|side|please turn'],
['Arjun','ఇక్కడ ఆపండి. థాంక్స్ అన్నా.','Stop here. Thanks, brother.','here|please stop|thanks|brother']]},
m:'Direct your next cab or auto for the last 500 metres in Telugu only.'},

{n:7,s:1,t:'Food and chai',g:'Order, adjust the spice and talk about taste.',
w:`అన్నం|rice, a meal|n|అన్నం తిన్నావా?|Have you eaten?
నీళ్ళు|water|n|కొంచెం నీళ్ళు ఇవ్వండి.|Some water, please.
పాలు|milk|n|పాలు ఫ్రిజ్‌లో ఉన్నాయి.|The milk is in the fridge.
పప్పు|dal|n|నాకు పప్పు అన్నం ఇష్టం.|I like dal and rice.
కూర|curry|n|ఇవ్వాళ ఏం కూర?|What curry is it today?
చారు|rasam|n|చారు వేడిగా ఉంది.|The rasam is hot.
పెరుగు|curd|n|కొంచెం పెరుగు వేయండి.|Serve me a little curd.
పచ్చడి|pickle, chutney|n|మామిడి పచ్చడి చాలా కారం.|The mango pickle is very spicy.
పండు|fruit|n|ఈ పండు తియ్యగా ఉంది.|This fruit is sweet.
కూరగాయలు|vegetables|n|కూరగాయలు కొనాలి.|I need to buy vegetables.
చక్కెర|sugar|n|టీలో చక్కెర వద్దు.|No sugar in the tea.
ఉప్పు|salt|n|కూరలో ఉప్పు తక్కువ.|The curry is low on salt.
కారం|spice, chilli heat|n|కారం ఎక్కువ వద్దు.|Not too spicy, please.
నూనె|oil|n|నూనె తక్కువ వేయండి.|Use less oil.
గుడ్డు|egg|n|రోజూ ఒక గుడ్డు తింటాను.|I eat an egg every day.
చేప|fish|n|ఇక్కడ చేపల కూర ఉందా?|Is there fish curry here?
భోజనం|meal (lunch or dinner)|n|భోజనం చేశారా?|Have you had your meal? (polite)
తిను|eat|v|ఇది తిను, బాగుంటుంది.|Eat this, it's good.
తాగు|drink|v|నీళ్ళు తాగు.|Drink some water.
ఇవ్వండి|please give|v|బిల్లు ఇవ్వండి.|The bill, please.
ఆకలి|hunger|n|నాకు ఆకలిగా ఉంది.|I'm hungry.
దాహం|thirst|n|నాకు దాహంగా ఉంది.|I'm thirsty.
రుచి|taste|n|రుచి చూడండి.|Taste it.
వేడి|hot, heat|a|వేడి టీ ఇవ్వండి.|Hot tea, please.
చల్లగా|cold, cool|a|నీళ్ళు చల్లగా ఉన్నాయి.|The water is cold.
తీపి|sweet, sweetness|a|నాకు తీపి ఇష్టం లేదు.|I don't like sweet things.`,
p:[{h:'Ordering in three words',b:'Say how many, what, then ivvandi (give). Add takkuva for less and ekkuva for more.',
t:[['రెండు టీ ఇవ్వండి','two tea give = Two teas, please'],['చక్కెర తక్కువ','less sugar'],['కారం వద్దు','no spice'],['ఇంకొకటి ఇవ్వండి','One more, please']],
k:'Ivvandi already sounds polite. You do not need a separate "please".'},
{h:'Add -gaa to say how it is',b:'Put -gaa on a describing word, then undi (is). For plural things like water and milk use unnaayi.',
t:[['వేడిగా ఉంది','It is hot'],['కారంగా ఉంది','It is spicy'],['తియ్యగా ఉంది','It is sweet'],['నీళ్ళు చల్లగా ఉన్నాయి','The water is cold']],
k:'Water (neellu) and milk (paalu) are always plural in Telugu.'}],
d:{t:'At the tiffin centre',l:[
['Server','ఏం కావాలి అండి?','What would you like?','what|want|(polite)'],
['Arjun','రెండు ఇడ్లీ, ఒక మసాలా దోస.','Two idlis and one masala dosa.','two|idli|one|masala|dosa'],
['Server','చట్నీ, సాంబార్ రెండూ కావాలా?','Do you want both chutney and sambar?','chutney|sambar|both|want?'],
['Arjun','అవును. కారం ఎక్కువ ఉందా?','Yes. Is it very spicy?','yes|spice|much|is it?'],
['Server','లేదు అండి, కొంచెమే.','No, just a little.','no|(polite)|only a little'],
['Arjun','సరే. మంచి నీళ్ళు కూడా ఇవ్వండి.','Okay. Some drinking water too, please.','okay|good (drinking)|water|also|please give'],
['Server','టీ, కాఫీ ఏమైనా?','Any tea or coffee?','tea|coffee|anything'],
['Arjun','ఒక టీ, చక్కెర తక్కువ. తర్వాత బిల్లు ఇవ్వండి.','One tea, less sugar. Then the bill, please.','one|tea|sugar|less|then|bill|please give']]},
m:'Order one thing in Telugu and change one detail, such as less sugar or no spice.'},

{n:8,s:1,t:'Time, days and plans',g:'Tell the time and fix a plan.',
w:`ఇప్పుడు|now|c|ఇప్పుడు టైం ఎంత?|What time is it now?
ఎప్పుడు|when|q|నువ్వు ఎప్పుడు వస్తావు?|When will you come?
గంట|hour|n|ఒక గంట పడుతుంది.|It takes an hour.
నిమిషం|minute|n|ఒక్క నిమిషం, వస్తున్నాను.|One minute, I'm coming.
రోజు|day|n|ఈ రోజు చాలా వేడిగా ఉంది.|It's very hot today.
వారం|week|n|వచ్చే వారం కలుద్దాం.|Let's meet next week.
నెల|month|n|నెలకి ఒకసారి ఇంటికి వెళ్తాను.|I go home once a month.
సంవత్సరం|year|n|రెండు సంవత్సరాల నుంచి ఇక్కడ ఉన్నాను.|I've been here for two years.
ఇవ్వాళ|today|c|ఇవ్వాళ నాకు సెలవు.|I have the day off today.
నిన్న|yesterday|c|నిన్న వర్షం వచ్చింది.|It rained yesterday.
రేపు|tomorrow|c|రేపు ఖాళీగా ఉన్నావా?|Are you free tomorrow?
ఎల్లుండి|day after tomorrow|c|ఎల్లుండి మీటింగ్ ఉంది.|There's a meeting the day after tomorrow.
మొన్న|day before yesterday, the other day|c|మొన్న ప్రియని కలిశాను.|I met Priya the other day.
పొద్దున|morning|n|పొద్దున ఏడు గంటలకి లేస్తాను.|I get up at seven in the morning.
మధ్యాహ్నం|afternoon|n|మధ్యాహ్నం భోజనం చేద్దాం.|Let's have lunch in the afternoon.
సాయంత్రం|evening|n|సాయంత్రం ఆరు గంటలకి కలుద్దాం.|Let's meet at six in the evening.
రాత్రి|night|n|రాత్రి ఎనిమిదిన్నరకి తింటాం.|We eat at half past eight at night.
సోమవారం|Monday|n|సోమవారం ఆఫీస్ ఉంది.|There's office on Monday.
మంగళవారం|Tuesday|n|మంగళవారం కలుద్దామా?|Shall we meet on Tuesday?
బుధవారం|Wednesday|n|బుధవారం నాకు క్లాస్ ఉంది.|I have a class on Wednesday.
గురువారం|Thursday|n|గురువారం రండి.|Come on Thursday.
శుక్రవారం|Friday|n|శుక్రవారం కొత్త సినిమా వస్తుంది.|A new film comes out on Friday.
శనివారం|Saturday|n|శనివారం ఏం చేస్తావు?|What will you do on Saturday?
ఆదివారం|Sunday|n|ఆదివారం ఇంట్లో ఉంటాను.|I'll be at home on Sunday.
ఆలస్యం|late, delay|n|ఆలస్యం అయింది, వెళ్దాం.|It's late, let's go.
సెలవు|holiday, day off|n|రేపు సెలవు.|Tomorrow is a holiday.
పుట్టినరోజు|birthday|n|నీ పుట్టినరోజు ఎప్పుడు?|When is your birthday?
పండగ|festival|n|వచ్చే వారం పండగ.|The festival is next week.`,
p:[{h:'Telling the time',b:'Number + gantalaki means "at that hour". For half past, attach -nnara.',
t:[['ఒంటి గంటకి','at one (1 is special: onti ganta)'],['ఐదు గంటలకి','at five'],['ఐదున్నరకి','at half past five'],['ఐదు పదిహేనుకి','at five fifteen'],['పావు తక్కువ ఆరుకి','at quarter to six']],
k:'Ask "Time entha?" or "Enni gantalaki?" (at what time?).'},
{h:'One letter switches this, that and which',b:'Words starting with i- are near, a- are far, and e- ask the question. Learn one, get three.',
t:[['ఇక్కడ · అక్కడ · ఎక్కడ','here · there · where'],['ఇప్పుడు · అప్పుడు · ఎప్పుడు','now · then · when'],['ఇంత · అంత · ఎంత','this much · that much · how much'],['ఇలా · అలా · ఎలా','like this · like that · how'],['ఇటు · అటు · ఎటు','this way · that way · which way']],
k:'This is the single best shortcut in Telugu vocabulary.'}],
d:{t:'Making a plan',l:[
['Priya','శనివారం ఖాళీగా ఉన్నావా?','Are you free on Saturday?','Saturday|free|are you'],
['Arjun','పొద్దున పని ఉంది. సాయంత్రం ఖాళీ.',"I have work in the morning. I'm free in the evening.",'morning|work|there is|evening|free'],
['Priya','ఐదున్నరకి కలుద్దామా?','Shall we meet at half past five?','at half past five|shall we meet'],
['Arjun','ఆరు గంటలకి అయితే బాగుంటుంది.','Six would be better.','six|at the hour|if it is|will be good'],
['Priya','సరే. ఎక్కడ కలుద్దాం?','Okay. Where shall we meet?',"okay|where|let's meet"],
['Arjun','మెట్రో స్టేషన్ దగ్గర.','Near the metro station.','metro|station|near'],
['Priya','ఆలస్యం చేయకు!',"Don't be late!","late|don't do"],
['Arjun','లేదు, నేను ముందే వస్తాను.',"No, I'll come early.","no|I|beforehand|I'll come"]]},
m:'Set up one real plan in Telugu: day, time and place.'},

{n:9,s:2,t:'What is happening now',g:'Say what you and others are doing right now.',
w:`చేస్తున్నాను|I am doing|v|ఇప్పుడు వంట చేస్తున్నాను.|I'm cooking now.
వస్తున్నాను|I am coming|v|ఐదు నిమిషాల్లో వస్తున్నాను.|I'm coming in five minutes.
వెళ్తున్నాను|I am going|v|మార్కెట్‌కి వెళ్తున్నాను.|I'm going to the market.
తింటున్నాను|I am eating|v|నేను ఇడ్లీ తింటున్నాను.|I'm eating idli.
తాగుతున్నాను|I am drinking|v|నేను టీ తాగుతున్నాను.|I'm drinking tea.
మాట్లాడుతున్నాను|I am talking|v|అమ్మతో మాట్లాడుతున్నాను.|I'm talking to Mom.
చూస్తున్నాను|I am watching, looking|v|ఒక సినిమా చూస్తున్నాను.|I'm watching a film.
చదువుతున్నాను|I am reading, studying|v|నేను పుస్తకం చదువుతున్నాను.|I'm reading a book.
రాస్తున్నాను|I am writing|v|నేను మెసేజ్ రాస్తున్నాను.|I'm writing a message.
నేర్చుకుంటున్నాను|I am learning|v|నేను తెలుగు నేర్చుకుంటున్నాను.|I'm learning Telugu.
వింటున్నాను|I am listening|v|పాటలు వింటున్నాను.|I'm listening to songs.
వెతుకుతున్నాను|I am searching|v|నా తాళాలు వెతుకుతున్నాను.|I'm looking for my keys.
ఎదురు చూస్తున్నాను|I am waiting|v|మీ కోసం ఎదురు చూస్తున్నాను.|I'm waiting for you.
నిద్రపోతున్నాను|I am sleeping|v|వాడు ఇంకా నిద్రపోతున్నాడు.|He's still sleeping.
ఆడుతున్నాను|I am playing|v|పిల్లలు బయట ఆడుతున్నారు.|The kids are playing outside.
కొంటున్నాను|I am buying|v|కొత్త ఫోన్ కొంటున్నాను.|I'm buying a new phone.
నవ్వుతున్నాను|I am laughing|v|ఎందుకు నవ్వుతున్నావు?|Why are you laughing?
కూర్చో|sit|v|ఇక్కడ కూర్చో.|Sit here.
ఏం|what (before a noun or verb)|q|ఏం చేస్తున్నావు?|What are you doing?
ఎందుకు|why|q|ఎందుకు వెళ్తున్నావు?|Why are you going?
కోసం|for|c|ఇది నీ కోసం.|This is for you.
తో|with (attached to the word)|c|రవితో వెళ్తున్నాను.|I'm going with Ravi.
వర్షం|rain|n|బయట వర్షం పడుతోంది.|It's raining outside.
బట్టలు|clothes|n|బట్టలు కొంటున్నాను.|I'm buying clothes.`,
p:[{h:'The middle says "now", the end says "who"',b:'Put -tunn- in the middle of a verb for something happening now. Then add the same endings you met with unnaanu.',
t:[['నేను వెళ్తున్నాను','I am going'],['నువ్వు వెళ్తున్నావు','you are going (casual)'],['మీరు / వాళ్ళు వెళ్తున్నారు','you (polite) / they are going'],['వాడు వెళ్తున్నాడు','he is going'],['ఆమె వెళ్తోంది','she is going'],['మనం వెళ్తున్నాం','we are going']],
k:'In fast speech the last -nu drops off: vastunna, veltunna.'},
{h:'Not doing it right now',b:'Use the -dam form of the verb, then ledu. It is the same for everyone.',
t:[['నేను తినడం లేదు','I am not eating'],['ఆమె రావడం లేదు','She is not coming'],['వాళ్ళు వెళ్ళడం లేదు','They are not going']],
k:'You will also hear it shortened in speech to tinatledu, raavatledu.'}],
d:{t:'A quick call home',l:[
['Latha','హలో, ఏం చేస్తున్నావు?','Hello, what are you doing?','hello|what|are you doing'],
['Ravi','ఏం లేదు, టీవీ చూస్తున్నాను. నువ్వు?',"Nothing much, I'm watching TV. You?","what (any)|isn't|TV|I am watching|you"],
['Latha','నేను వంట చేస్తున్నాను. అమ్మ ఏం చేస్తోంది?',"I'm cooking. What is Mom doing?",'I|cooking|am doing|Mom|what|is doing'],
['Ravi','అమ్మ ఫోన్‌లో మాట్లాడుతోంది.','Mom is talking on the phone.','Mom|on the phone|is talking'],
['Latha','నాన్న ఇంట్లో ఉన్నారా?','Is Dad at home?','Dad|at home|is he (respectful)'],
['Ravi','లేరు, ఆఫీస్ నుంచి వస్తున్నారు.',"No, he's on his way from the office.","isn't (respectful)|office|from|is coming"],
['Latha','సరే, నేను సాయంత్రం వస్తున్నాను.',"Okay, I'm coming in the evening.",'okay|I|evening|am coming'],
['Ravi','సరే, నీ కోసం ఎదురు చూస్తాం.',"Okay, we'll wait for you.",'okay|you|for|facing|we will look (wait)']]},
m:'Three times today, stop and say what you are doing in one Telugu sentence.'},

{n:10,s:2,t:'Every day and tomorrow',g:'Describe your routine and make promises.',
w:`రోజూ|every day|c|రోజూ ఇరవై నిమిషాలు తెలుగు చదువుతాను.|I study Telugu for twenty minutes every day.
ఎప్పుడూ|always|c|నువ్వు ఎప్పుడూ ఆలస్యం!|You're always late!
అప్పుడప్పుడు|sometimes|c|అప్పుడప్పుడు బయట తింటాం.|We eat out sometimes.
సాధారణంగా|usually|c|సాధారణంగా పదకొండు గంటలకి పడుకుంటాను.|I usually go to bed at eleven.
లేస్తాను|I get up|v|నేను ఆరు గంటలకి లేస్తాను.|I get up at six.
పడుకుంటాను|I go to bed, lie down|v|నేను త్వరగా పడుకుంటాను.|I go to bed early.
వెళ్తాను|I go, I will go|v|రేపు ఊరికి వెళ్తాను.|I'll go to my hometown tomorrow.
వస్తాను|I come, I will come|v|పది నిమిషాల్లో వస్తాను.|I'll come in ten minutes.
చేస్తాను|I do, I will do|v|నేను తర్వాత చేస్తాను.|I'll do it later.
ఇస్తాను|I give, I will give|v|రేపు డబ్బులు ఇస్తాను.|I'll give the money tomorrow.
చెప్తాను|I tell, I will tell|v|నీకు తర్వాత చెప్తాను.|I'll tell you later.
కలుస్తాను|I will meet|v|సోమవారం కలుస్తాను.|I'll meet you on Monday.
తెస్తాను|I will bring|v|నేను స్వీట్స్ తెస్తాను.|I'll bring sweets.
నడుస్తాను|I walk|v|రోజూ పార్క్‌లో నడుస్తాను.|I walk in the park every day.
వెళ్ళను|I won't go|v|ఇవ్వాళ ఆఫీస్‌కి వెళ్ళను.|I won't go to the office today.
రాను|I won't come|v|నేను రేపు రాను.|I won't come tomorrow.
తినను|I don't eat, won't eat|v|నేను మాంసం తినను.|I don't eat meat.
తాగను|I don't drink, won't drink|v|నేను కాఫీ తాగను.|I don't drink coffee.
స్నానం|bath|n|స్నానం చేసి వస్తాను.|I'll have a bath and come.
వ్యాయామం|exercise|n|పొద్దున వ్యాయామం చేస్తాను.|I exercise in the morning.
ఖాళీ|free, empty|a|రేపు నేను ఖాళీ.|I'm free tomorrow.
ఒకసారి|once|c|ఒకసారి ఇటు చూడు.|Look this way once.
బహుశా|maybe, perhaps|c|బహుశా రేపు వస్తాడు.|Maybe he'll come tomorrow.
తప్పకుండా|definitely, without fail|c|తప్పకుండా వస్తాను.|I'll definitely come.`,
p:[{h:'One form for habits and the future',b:'Put -t- in the middle. The same verb means "I go" and "I will go". A time word makes it clear.',
t:[['నేను రోజూ వెళ్తాను','I go every day'],['నేను రేపు వెళ్తాను',"I'll go tomorrow"],['నువ్వు వెళ్తావు · మీరు వెళ్తారు','you go (casual · polite)'],['వాడు వెళ్తాడు · ఆమె వెళ్తుంది','he goes · she goes'],['మనం వెళ్తాం','we go']],
k:"Compare: veltunnaanu is right now, veltaanu is usually or later."},
{h:"Won't and let's",b:"For \"won't\" or \"don't usually\", put the ending straight on the short verb. For \"let's\", end in -daam.",
t:[['తినను · తినవు · తినరు',"I · you (casual) · you (polite) won't eat"],['తినడు · తినదు · తినం',"he · she · we won't eat"],['వెళ్దాం · తిందాం · చూద్దాం',"let's go · let's eat · let's see"],['వెళ్దామా?','Shall we go?']],
k:"Tinanu (I won't eat) and tinnaanu (I ate) differ only in length. Hold the double n."}],
d:{t:'Morning people',l:[
['Priya','నువ్వు రోజూ ఎన్ని గంటలకి లేస్తావు?','What time do you get up every day?','you|every day|how many|at hours|do you get up'],
['Arjun','ఏడు గంటలకి. తర్వాత కొంచెం నడుస్తాను.','At seven. Then I walk a little.','seven|at hours|then|a little|I walk'],
['Priya','టిఫిన్ ఇంట్లో తింటావా?','Do you eat breakfast at home?','breakfast|at home|do you eat'],
['Arjun','లేదు, సాధారణంగా ఆఫీస్‌లో తింటాను.','No, I usually eat at the office.','no|usually|at the office|I eat'],
['Priya','రేపు నాతో టిఫిన్‌కి వస్తావా?','Will you come for breakfast with me tomorrow?','tomorrow|with me|for breakfast|will you come'],
['Arjun','తప్పకుండా! ఎక్కడికి వెళ్దాం?','Definitely! Where shall we go?',"definitely|where to|let's go"],
['Priya','నీకు దోస ఇష్టం కదా? మంచి చోటు చూపిస్తాను.',"You like dosa, right? I'll show you a good place.","to you|dosa|liking|right?|good|place|I'll show"],
['Arjun','సరే, ఎనిమిదికి కలుద్దాం.',"Okay, let's meet at eight.","okay|at eight|let's meet"]]},
m:'Describe your whole morning in five Telugu sentences, out loud, in order.'},

{n:11,s:2,t:'What happened',g:'Tell someone about your day or weekend.',
w:`వెళ్ళాను|I went|v|నిన్న సినిమాకి వెళ్ళాను.|I went to a film yesterday.
వచ్చాను|I came|v|నేను బస్సులో వచ్చాను.|I came by bus.
తిన్నాను|I ate|v|నేను ఇప్పుడే తిన్నాను.|I just ate.
తాగాను|I drank|v|పొద్దున కాఫీ తాగాను.|I drank coffee in the morning.
చేశాను|I did|v|పని అంతా చేశాను.|I did all the work.
చూశాను|I saw, watched|v|ఆ సినిమా చూశాను.|I've seen that film.
చెప్పాను|I told, said|v|అమ్మకి చెప్పాను.|I told Mom.
అడిగాను|I asked|v|నేను దారి అడిగాను.|I asked the way.
ఇచ్చాను|I gave|v|రవికి పుస్తకం ఇచ్చాను.|I gave Ravi a book.
తీసుకున్నాను|I took|v|ఒక ఆటో తీసుకున్నాను.|I took an auto.
కొన్నాను|I bought|v|కొత్త షర్ట్ కొన్నాను.|I bought a new shirt.
మాట్లాడాను|I spoke|v|మేనేజర్‌తో మాట్లాడాను.|I spoke to the manager.
చదివాను|I read, studied|v|ఈ పుస్తకం చదివాను.|I've read this book.
విన్నాను|I heard, listened|v|ఆ పాట విన్నాను.|I've heard that song.
కలిశాను|I met|v|నిన్న లతని కలిశాను.|I met Latha yesterday.
మర్చిపోయాను|I forgot|v|క్షమించండి, మర్చిపోయాను.|Sorry, I forgot.
నిద్రపోయాను|I slept|v|రాత్రి బాగా నిద్రపోయాను.|I slept well last night.
వెళ్ళలేదు|didn't go|v|నేను ఆఫీస్‌కి వెళ్ళలేదు.|I didn't go to the office.
పోయింది|got lost, is gone|v|నా ఫోన్ పోయింది.|I've lost my phone.
అయిపోయింది|is finished, is over|v|అన్నం అయిపోయింది.|The rice is finished.
జరిగింది|happened|v|ఏం జరిగింది?|What happened?
అప్పుడు|then, at that time|c|అప్పుడు నేను ఇంట్లో ఉన్నాను.|I was at home then.
ఇప్పటికే|already|c|వాళ్ళు ఇప్పటికే వెళ్ళారు.|They've already left.
గత|last, previous|a|గత వారం ఊరికి వెళ్ళాను.|I went to my hometown last week.
మొదట|first, at first|c|మొదట టీ తాగుదాం.|Let's drink tea first.
బాగా|well, a lot|c|నువ్వు బాగా మాట్లాడావు.|You spoke well.`,
p:[{h:'Past endings',b:'Drop the middle part and go straight to the ending. There is no -tunn- and no -t-.',
t:[['నేను వెళ్ళాను','I went'],['నువ్వు వెళ్ళావు','you went (casual)'],['మీరు / వాళ్ళు వెళ్ళారు','you (polite) / they went'],['వాడు వెళ్ళాడు','he went'],['ఆమె వెళ్ళింది','she went'],['మనం వెళ్ళాం','we went']],
k:'Some verbs change their middle: cheyi becomes chesaanu, choodu becomes choosaanu, ivvu becomes icchaanu.'},
{h:"Didn't: one form for everyone",b:'Take the short verb and add ledu. It never changes, whoever you talk about.',
t:[['నేను తినలేదు',"I didn't eat"],['ఆమె రాలేదు',"She didn't come"],['వాళ్ళు చెప్పలేదు',"They didn't tell"],['నువ్వు చూడలేదా?',"Didn't you see it?"]],
k:"The easiest tense in Telugu. Use it a lot."}],
d:{t:'How was the weekend?',l:[
['Priya','వీకెండ్ ఏం చేశావు?','What did you do at the weekend?','weekend|what|did you do'],
['Arjun','శనివారం గోల్కొండకి వెళ్ళాను.','I went to Golconda on Saturday.','Saturday|to Golconda|I went'],
['Priya','ఓ! ఎలా ఉంది? ఎవరితో వెళ్ళావు?','Oh! How was it? Who did you go with?','oh|how|was it|with whom|did you go'],
['Arjun','ఫ్రెండ్స్‌తో. చాలా ఎండగా ఉంది!','With friends. It was really sunny!','with friends|very|sunny|it was'],
['Priya','ఏమైనా తిన్నారా?','Did you eat anything?','anything|did you all eat'],
['Arjun','అవును, బిర్యానీ తిన్నాం. బాగా నచ్చింది.','Yes, we had biryani. I liked it a lot.','yes|biryani|we ate|a lot|liked it'],
['Priya','ఫోటోలు తీశావా?','Did you take photos?','photos|did you take'],
['Arjun','తీశాను, కానీ ఫోన్ ఇంట్లో మర్చిపోయాను!','I did, but I forgot my phone at home!','I took|but|phone|at home|I forgot']]},
m:'Tell someone three things you did yesterday, using three different verbs.'},

{n:12,s:2,t:'Family and people',g:'Introduce your family and ask about theirs.',
w:`కుటుంబం|family|n|మాది చిన్న కుటుంబం.|Ours is a small family.
అమ్మ|mother|n|మా అమ్మ టీచర్.|My mother is a teacher.
నాన్న|father|n|మా నాన్న హైదరాబాద్‌లో పని చేస్తారు.|My father works in Hyderabad.
అన్నయ్య|older brother|n|మా అన్నయ్యకి పెళ్ళి అయింది.|My older brother is married.
తమ్ముడు|younger brother|n|నా తమ్ముడు చదువుకుంటున్నాడు.|My younger brother is studying.
అక్క|older sister|n|మా అక్క డాక్టర్.|My older sister is a doctor.
చెల్లి|younger sister|n|నా చెల్లి స్కూల్‌కి వెళ్తుంది.|My younger sister goes to school.
తాతయ్య|grandfather|n|మా తాతయ్య కథలు చెప్తారు.|My grandfather tells stories.
అమ్మమ్మ|grandmother (mother's side)|n|మా అమ్మమ్మ వంట బాగుంటుంది.|My grandmother's cooking is good.
నానమ్మ|grandmother (father's side)|n|నానమ్మ ఊర్లో ఉంటుంది.|Grandma lives in our hometown.
భర్త|husband|n|ఆమె భర్త ఇంజనీర్.|Her husband is an engineer.
భార్య|wife|n|ఆయన భార్య పేరు లత.|His wife's name is Latha.
కొడుకు|son|n|వాళ్ళ కొడుకు కాలేజ్‌లో ఉన్నాడు.|Their son is in college.
కూతురు|daughter|n|వాళ్ళకి ఒక కూతురు ఉంది.|They have a daughter.
మామయ్య|uncle (mother's brother)|n|మామయ్య రేపు వస్తారు.|Uncle is coming tomorrow.
అత్తయ్య|aunt (father's sister)|n|అత్తయ్య ఫోన్ చేసింది.|Aunty called.
బాబాయ్|uncle (father's younger brother)|n|బాబాయ్ ఎక్కడ ఉన్నారు?|Where is uncle?
పిన్ని|aunt (mother's younger sister)|n|పిన్ని స్వీట్స్ చేసింది.|Aunty made sweets.
బంధువులు|relatives|n|పండగకి బంధువులు వస్తారు.|Relatives will come for the festival.
పెళ్ళి|wedding, marriage|n|వచ్చే నెల రవి పెళ్ళి.|Ravi's wedding is next month.
మా|our (not yours), my (family)|p|మా ఇంటికి రండి.|Come to our house.
పెద్ద|big, elder|a|మా పెద్ద అన్నయ్య ఢిల్లీలో ఉంటాడు.|My eldest brother lives in Delhi.
చిన్న|small, younger|a|ఇది చాలా చిన్న ఊరు.|This is a very small town.
వయసు|age|n|మీ వయసు ఎంత?|How old are you?
ఇద్దరు|two people|#|మాకు ఇద్దరు పిల్లలు.|We have two children.
అబ్బాయి|boy|n|ఆ అబ్బాయి ఎవరు?|Who is that boy?
అమ్మాయి|girl|n|ఈ అమ్మాయి నా ఫ్రెండ్.|This girl is my friend.`,
p:[{h:'Say maa, not naa, for family',b:'Family, home and hometown belong to a group, so Telugu uses "our" even when you mean "my".',
t:[['మా అమ్మ','my mother (literally: our mother)'],['మా ఇల్లు, మా ఊరు','my home, my hometown'],['నా ఫోన్, నా ఫ్రెండ్','my phone, my friend (yours alone)'],['మనం · మేము','we, with you · we, without you']],
k:'For elders use the -ru ending: maa naanna vastaaru, not vastaadu.'},
{h:'More than one: add -lu',b:'Most nouns take -lu. Words ending in -am switch to -aalu.',
t:[['రోజు → రోజులు','day → days'],['అమ్మాయి → అమ్మాయిలు','girl → girls'],['పుస్తకం → పుస్తకాలు','book → books'],['చెట్టు → చెట్లు','tree → trees'],['ఇల్లు → ఇళ్ళు','house → houses']],
k:'English words take it too: busulu, photolu, friendslu.'}],
d:{t:'Looking at a photo',l:[
['Priya','ఈ ఫోటోలో ఎవరు?','Who is in this photo?','this|in the photo|who'],
['Arjun','ఇది మా కుటుంబం. వీళ్ళు మా అమ్మా నాన్నా.','This is my family. These are my mom and dad.','this|our|family|these people|our|mom and|dad'],
['Priya','ఈ అబ్బాయి ఎవరు?','Who is this boy?','this|boy|who'],
['Arjun','వాడు మా తమ్ముడు. కాలేజ్‌లో చదువుతున్నాడు.',"He's my younger brother. He's studying in college.",'he|our|younger brother|in college|is studying'],
['Priya','మీ అమ్మగారు ఏం చేస్తారు?','What does your mother do?','your|mother (respectful)|what|does'],
['Arjun','ఆమె టీచర్. నాన్న రిటైర్ అయ్యారు.','She is a teacher. Dad has retired.','she|teacher|Dad|retired|became'],
['Priya','మీకు అక్క ఉందా?','Do you have an older sister?','to you|older sister|is there'],
['Arjun','లేదు, ఒక్క తమ్ముడే.','No, just one younger brother.','no|one|only a younger brother']]},
m:'Show someone a family photo and introduce three people in Telugu.'},

{n:13,s:3,t:'Must, can and may',g:'Ask permission, offer and explain what has to be done.',
w:`చేయాలి|must do, have to do|v|ఇవ్వాళ చాలా పని చేయాలి.|I have to do a lot of work today.
చేయగలను|I can do|v|నేను ఇది చేయగలను.|I can do this.
చేయలేను|I can't do|v|ఇప్పుడు చేయలేను.|I can't do it now.
చేయొచ్చు|may do, can do|v|మీరు తర్వాత చేయొచ్చు.|You can do it later.
చేయకూడదు|shouldn't do|v|అలా చేయకూడదు.|One shouldn't do that.
పంపించు|send|v|లొకేషన్ పంపించు.|Send me the location.
చూపించు|show|v|ఆ ఫోటో చూపించు.|Show me that photo.
నేర్పించు|teach|v|నాకు తెలుగు నేర్పించు.|Teach me Telugu.
మార్చు|change|v|మీటింగ్ టైం మార్చు.|Change the meeting time.
ఆలోచించు|think|v|కొంచెం ఆలోచించు.|Think a little.
ప్రయత్నిస్తాను|I will try|v|నేను ప్రయత్నిస్తాను.|I'll try.
అవసరం|need, necessary|n|అది అవసరం లేదు.|That isn't necessary.
ముఖ్యం|important|a|ఇది చాలా ముఖ్యం.|This is very important.
సులభం|easy|a|తెలుగు అంత సులభం కాదు.|Telugu isn't that easy.
కష్టం|difficult|a|ఇది కొంచెం కష్టం.|This is a bit difficult.
తప్పు|mistake, wrong|n|నా తప్పు.|My mistake.
సరైన|correct, right|a|ఇది సరైన సమాధానం.|This is the right answer.
పూర్తి|complete, full|a|పని పూర్తి అయిందా?|Is the work complete?
సమస్య|problem|n|ఒక సమస్య ఉంది.|There's a problem.
ప్రశ్న|question|n|నాకు ఒక ప్రశ్న ఉంది.|I have a question.
సమాధానం|answer|n|సమాధానం చెప్పండి.|Please tell me the answer.
నిజం|truth, true|n|అది నిజమా?|Is that true?
మొదలు|start, beginning|n|సినిమా ఎప్పుడు మొదలు?|When does the film start?
వీలు|convenience, possible|n|మీకు వీలు ఉన్నప్పుడు చెప్పండి.|Tell me when it suits you.`,
p:[{h:'One short verb, six meanings',b:'Take the short form of a verb (vella-, cheya-, tina-) and change the tail.',
t:[['వెళ్ళాలి','must go, need to go (same for everyone)'],['వెళ్ళగలను','I can go (able to)'],['వెళ్ళలేను',"I can't go"],['వెళ్ళొచ్చు','may go, allowed to go'],['వెళ్ళకూడదు',"shouldn't go"],['వెళ్ళకండి',"please don't go"]],
k:'-aali, -occhu and -akoodadu never change for person. Use nenu with them, not naaku.'},
{h:'Asking politely',b:'For a favour use -galaraa. For permission use -occhaa.',
t:[['నెమ్మదిగా మాట్లాడగలరా?','Could you speak slowly?'],['కొంచెం సహాయం చేయగలరా?','Could you help a little?'],['ఇక్కడ కూర్చోవచ్చా?','May I sit here?'],['లోపలికి రావచ్చా?','May I come in?']],
k:'With friends use -galavaa: cheppagalavaa?'}],
d:{t:'A work deadline',l:[
['Manager','ఈ రిపోర్ట్ ఇవ్వాళ పంపించాలి.','This report has to be sent today.','this|report|today|must send'],
['Arjun','సరే. ఎన్ని గంటలకి కావాలి?','Okay. What time do you need it?','okay|how many|at hours|needed'],
['Manager','ఐదు గంటల లోపు చేయగలవా?','Can you do it by five?',"five|o'clock|within|can you do"],
['Arjun','చేయగలను, కానీ ఒక సమస్య ఉంది.',"I can, but there's a problem.",'I can do|but|one|problem|there is'],
['Manager','ఏంటి?','What is it?','what'],
['Arjun','డేటా ఇంకా రాలేదు. ప్రియని అడగాలి.',"The data hasn't come yet. I have to ask Priya.","data|yet|hasn't come|Priya (asked person)|must ask"],
['Manager','సరే, నేను తనతో మాట్లాడతాను.',"Okay, I'll talk to her.","okay|I|with her|I'll talk"],
['Arjun','థాంక్స్. రేపు పొద్దున పంపించొచ్చా?','Thanks. Can I send it tomorrow morning?','thanks|tomorrow|morning|may I send'],
['Manager','పర్లేదు, కానీ ఆలస్యం చేయకు.',"That's fine, but don't be late.","no problem|but|late|don't do"]]},
m:'Ask for one thing with "___-galaraa?" instead of giving a direct command.'},

{n:14,s:3,t:'Feelings and health',g:'Say how you feel and describe people and places.',
w:`సంతోషంగా|happy, happily|a|ఇవ్వాళ చాలా సంతోషంగా ఉన్నాను.|I'm very happy today.
బాధ|sadness, hurt|n|నాకు బాధగా ఉంది.|I feel sad.
కోపం|anger|n|అమ్మకి కోపం వచ్చింది.|Mom got angry.
భయం|fear|n|నాకు కుక్కలంటే భయం.|I'm scared of dogs.
నిద్ర|sleep|n|నాకు నిద్ర వస్తోంది.|I'm sleepy.
అలసిపోయాను|I'm tired|v|నేను బాగా అలసిపోయాను.|I'm very tired.
విసుగు|boredom, irritation|n|ఇంట్లో విసుగుగా ఉంది.|It's boring at home.
నొప్పి|pain|n|మీకు ఎక్కడ నొప్పి?|Where does it hurt?
తల|head|n|నాకు తల నొప్పిగా ఉంది.|I have a headache.
కడుపు|stomach|n|నా కడుపు నిండింది.|I'm full.
జ్వరం|fever|n|వాడికి జ్వరం వచ్చింది.|He has a fever.
జలుబు|a cold|n|నాకు జలుబు చేసింది.|I've caught a cold.
మందు|medicine|n|మందు వేసుకున్నావా?|Did you take your medicine?
విశ్రాంతి|rest|n|విశ్రాంతి తీసుకో.|Take rest.
చేయి|hand, arm|n|నా చేయి నొప్పిగా ఉంది.|My hand hurts.
కాలు|leg, foot|n|నా కాలు నొప్పిగా ఉంది.|My leg hurts.
కళ్ళు|eyes|n|కళ్ళు మూసుకో.|Close your eyes.
కొత్త|new|a|ఇది కొత్త బండి.|This is a new vehicle.
పాత|old (things)|a|ఈ పాత ఇల్లు చాలా బాగుంది.|This old house is very nice.
అందంగా|beautiful, beautifully|a|ఈ ఊరు చాలా అందంగా ఉంది.|This town is very beautiful.
ఎండ|sun, heat of the day|n|బయట ఎండ ఎక్కువ.|The sun is strong outside.
చలి|cold weather|n|రాత్రి చలిగా ఉంటుంది.|It's cold at night.
కంటే|than|c|ఇది దాని కంటే బాగుంది.|This is better than that.
ఒంట్లో బాగాలేదు|feeling unwell|x|నాకు ఒంట్లో బాగాలేదు.|I'm not feeling well.
జాగ్రత్త|careful, care|n|జాగ్రత్తగా వెళ్ళు.|Go carefully.`,
p:[{h:'Feelings come to you',b:'Body feelings use naaku again. The feeling arrives (vacchindi), or is there (undi).',
t:[['నాకు కోపం వచ్చింది','I got angry (anger came to me)'],['నాకు నిద్ర వస్తోంది','I am sleepy (sleep is coming)'],['నాకు చలిగా ఉంది','I feel cold'],['నేను సంతోషంగా ఉన్నాను','I am happy (here nenu is fine)']],
k:'Everyday replies: "Parledu", "Baane unnaanu" (doing alright).'},
{h:'Comparing things',b:'Put kante after the thing you are comparing with. The describing word itself does not change.',
t:[['రవి కంటే లత పెద్దది','Latha is older than Ravi'],['ఇది దాని కంటే మంచిది','This is better than that'],['అన్నిటి కంటే మంచిది','the best (better than all)'],['అందంగా ఉంది · అందమైన ఊరు','it is beautiful · a beautiful town']],
k:'-gaa goes with undi. -aina goes directly before a noun.'}],
d:{t:'You look tired',l:[
['Latha','ఏమైంది? అలసిపోయినట్టు ఉన్నావు.','What happened? You look tired.','what happened|as if tired|you are'],
['Ravi','నాకు తల నొప్పిగా ఉంది.','I have a headache.','to me|head|painful|is'],
['Latha','జ్వరం ఉందా?','Do you have a fever?','fever|is there'],
['Ravi','తెలియదు. కొంచెం చలిగా ఉంది.',"I don't know. I feel a bit cold.","don't know|a little|cold|is"],
['Latha','మందు వేసుకున్నావా?','Have you taken medicine?','medicine|did you take'],
['Ravi','ఇంకా లేదు.','Not yet.','yet|no'],
['Latha','మొదట ఏమైనా తిను, తర్వాత పడుకో.','Eat something first, then lie down.','first|anything|eat|then|lie down'],
['Ravi','సరే. రేపటికి తగ్గుతుంది.',"Okay. It'll be better by tomorrow.",'okay|by tomorrow|it will reduce'],
['Latha','విశ్రాంతి తీసుకో. జాగ్రత్త!','Take rest. Take care!','rest|take|careful']]},
m:'When someone asks "Ela unnaaru?", answer with a real feeling instead of just "Baagunnaanu".'},

{n:15,s:3,t:'If, because and so',g:'Join ideas, give reasons and report what people said.',
w:`ఎందుకంటే|because|c|నేను రాను, ఎందుకంటే పని ఉంది.|I won't come because I have work.
కాబట్టి|so, since|c|వర్షం పడుతోంది కాబట్టి ఇంట్లో ఉన్నాను.|It's raining, so I'm at home.
అందుకే|that's why|c|ఆకలిగా ఉంది, అందుకే తింటున్నాను.|I'm hungry, that's why I'm eating.
అయితే|then, in that case; if so|c|అయితే రేపు కలుద్దాం.|Then let's meet tomorrow.
లేకపోతే|otherwise, if not|c|త్వరగా రా, లేకపోతే బస్సు వెళ్ళిపోతుంది.|Come quickly, or the bus will leave.
వస్తే|if (someone) comes|v|నువ్వు వస్తే నేను కూడా వస్తాను.|If you come, I'll come too.
ఉంటే|if there is|v|టైం ఉంటే కాల్ చెయ్యి.|Call me if you have time.
అయినా|even so, still|c|వర్షం వచ్చింది, అయినా వెళ్ళాం.|It rained, but we went anyway.
లేదా|or|c|టీ లేదా కాఫీ?|Tea or coffee?
మరి|then, so (in questions)|c|మరి నువ్వు?|And what about you?
ఉన్నప్పుడు|when (someone) is|c|ఖాళీగా ఉన్నప్పుడు పాటలు వింటాను.|I listen to songs when I'm free.
వల్ల|because of|c|ట్రాఫిక్ వల్ల ఆలస్యం అయింది.|I'm late because of traffic.
ఒకవేళ|in case, suppose|c|ఒకవేళ నేను రాకపోతే, మీరు వెళ్ళండి.|In case I don't come, you go ahead.
అని|that (after what was said)|c|రేపు వస్తాను అని చెప్పాడు.|He said he'd come tomorrow.
అంట|apparently, I hear|c|రేపు సెలవు అంట.|Apparently tomorrow is a holiday.
అనుకుంటున్నాను|I think, I suppose|v|అది నిజం అనుకుంటున్నాను.|I think that's true.
అనిపిస్తోంది|it seems, I feel|v|నాకు బాగుంది అనిపిస్తోంది.|It seems good to me.
కారణం|reason|n|కారణం ఏంటి?|What's the reason?
విషయం|matter, topic|n|ఒక విషయం చెప్పాలి.|I need to tell you something.
వాతావరణం|weather|n|ఇవ్వాళ వాతావరణం బాగుంది.|The weather is nice today.
ఖచ్చితంగా|surely, exactly|c|ఖచ్చితంగా చెప్పలేను.|I can't say for sure.
ఏమో|who knows, not sure|x|ఏమో, నాకు తెలియదు.|Who knows, I don't know.
అలాగే|sure, will do; likewise|x|అలాగే, చేస్తాను.|Sure, I'll do it.
ఏమైనా|anything|p|ఏమైనా కావాలా?|Do you want anything?
ఎవరైనా|anyone|p|ఎవరైనా ఉన్నారా?|Is anyone there?`,
p:[{h:'"If" is an ending: -te',b:'Put -te on the verb. For "if not", use -akapote.',
t:[['వస్తే · రాకపోతే',"if you come · if you don't come"],['వెళ్తే · వెళ్ళకపోతే',"if you go · if you don't go"],['తింటే · తినకపోతే',"if you eat · if you don't eat"],['ఉంటే · లేకపోతే',"if there is · if there isn't"]],
k:'The ending is the same for everyone, so add nuvvu, meeru or nenu if it is unclear.'},
{h:'Reporting: ani and anta',b:'Say the words exactly as they were said, then add ani. Use anta for news you heard from somebody.',
t:[['వస్తాను అని చెప్పాడు','He said "I will come"'],['వస్తావా అని అడిగింది','She asked "Will you come?"'],['రేపు సెలవు అంట','Tomorrow is a holiday, I hear'],['బాగుంది అనుకుంటున్నాను','I think it is good']],
k:'The quote comes first and "said" comes last, the reverse of English.'}],
d:{t:'Trip or no trip',l:[
['Priya','రేపు ట్రిప్‌కి వస్తున్నావా?','Are you coming on the trip tomorrow?','tomorrow|for the trip|are you coming'],
['Arjun','వర్షం లేకపోతే వస్తాను.',"I'll come if it isn't raining.","rain|if there isn't|I'll come"],
['Priya','రేపు వర్షం పడదు అంట.',"Apparently it won't rain tomorrow.","tomorrow|rain|won't fall|apparently"],
['Arjun','అయితే ఖచ్చితంగా వస్తాను! ఎన్ని గంటలకి వెళ్దాం?',"Then I'll definitely come! What time shall we go?","then|definitely|I'll come|how many|at hours|let's go"],
['Priya','ఆరు గంటలకి వెళ్తే ట్రాఫిక్ ఉండదు.',"If we go at six there won't be traffic.","six|at hours|if we go|traffic|won't be"],
['Arjun','ఆరు చాలా త్వరగా కదా?',"Six is too early, isn't it?",'six|very|early|right?'],
['Priya','ఆలస్యం అయితే ఎండ ఎక్కువ అవుతుంది, అందుకే.',"If we're late the sun gets strong, that's why.","late|if it becomes|sun|more|becomes|that's why"],
['Arjun','సరే, నువ్వు చెప్పావు కాబట్టి వస్తాను.',"Okay, since you said so, I'll come.","okay|you|said|since|I'll come"]]},
m:'Explain one choice you made today with endukante or kaabatti.'},

{n:16,s:3,t:'Stories and Hyderabad Telugu',g:'Tell a story, share opinions and follow local speech.',
w:`కథ|story|n|ఈ కథ చాలా బాగుంది.|This story is very good.
ఒకరోజు|one day|c|ఒకరోజు నేను బస్సులో వెళ్తున్నాను.|One day I was going by bus.
వెళ్ళి|having gone, went and...|v|ఇంటికి వెళ్ళి పడుకున్నాను.|I went home and lay down.
తిని|having eaten, ate and...|v|అన్నం తిని రా.|Eat and come.
చేసి|having done, did and...|v|పని చేసి వెళ్తాను.|I'll finish the work and go.
హఠాత్తుగా|suddenly|c|హఠాత్తుగా వర్షం వచ్చింది.|Suddenly it rained.
అప్పుడే|just then, already|c|అప్పుడే ఫోన్ వచ్చింది.|Just then a call came.
చివరికి|finally, in the end|c|చివరికి ఇంటికి వచ్చాను.|Finally I came home.
అందరూ|everyone|p|అందరూ నవ్వారు.|Everyone laughed.
అన్నీ|all (things), everything|p|అన్నీ బాగున్నాయి.|Everything is good.
సరదాగా|fun, for fun|a|ట్రిప్ చాలా సరదాగా ఉంది.|The trip was great fun.
గొప్ప|great|a|ఆయన గొప్ప నటుడు.|He's a great actor.
అసలు|actually; at all|c|అసలు ఏం జరిగింది?|What actually happened?
ఊరికే|just like that, for no reason|c|ఊరికే అడిగాను.|I just asked.
అభిప్రాయం|opinion|n|మీ అభిప్రాయం ఏంటి?|What's your opinion?
జీవితం|life|n|హైదరాబాద్ జీవితం ఎలా ఉంది?|How is life in Hyderabad?
సంగతులు|news, goings-on|n|ఏంటి సంగతులు?|What's up?
మామా|buddy, dude (slang)|x|ఏం మామా, ఎలా ఉన్నావ్?|Hey dude, how are you?
మస్త్|awesome (Hyderabad)|a|బిర్యానీ మస్త్ ఉంది.|The biryani is awesome.
పైసలు|money (Telangana)|n|నా దగ్గర పైసలు లేవు.|I have no money on me.
ఏడ|where (Telangana)|q|ఏడ ఉన్నావ్?|Where are you?
ఈడ|here (Telangana)|c|ఈడ కూర్చో.|Sit here.
జల్ది|quickly (Telangana)|a|జల్ది రా!|Come quickly!
కిరాయి|rent, fare (Telangana)|n|ఇంటి కిరాయి ఎంత?|How much is the house rent?
దూప|thirst (Telangana)|n|నాకు దూప అయితుంది.|I'm thirsty.
పైలం|careful (Telangana)|x|పైలం, వర్షం పడుతోంది.|Careful, it's raining.`,
p:[{h:'Chain actions with -i',b:'Put every action except the last into the -i form. Only the last verb shows who and when.',
t:[['ఇంటికి వెళ్ళి, తిని, పడుకున్నాను','I went home, ate and lay down'],['రవిని కలిసి వస్తాను',"I'll meet Ravi and come"],['ఫోన్ చేసి చెప్పు','Call and tell me'],['పాటలు వింటూ నడుస్తాను','I walk while listening to songs (-too = while)']],
k:'This one trick makes you sound fluent faster than any new word.'},
{h:'What people really say in Hyderabad',b:'Local Telugu clips endings and borrows from Urdu. Understand these first, then use them with friends.',
t:[['ఉన్నావు → ఉన్నావ్','you are'],['వస్తున్నాను → వస్తున్నా','I am coming'],['ఎక్కడ → ఏడ','where'],['డబ్బులు → పైసలు','money'],['తొందరగా → జల్ది','quickly'],['అద్దె → కిరాయి','rent']],
k:'Stay with the standard forms at work and with elders you have just met.'}],
d:{t:'Stuck in the rain',l:[
['Ravi','ఏం మామా, ఏడ ఉన్నావ్?','Hey dude, where are you?','what|dude|where|are you'],
['Arjun','ఆఫీస్‌లో ఉన్నా. ఏంటి సంగతులు?',"I'm at the office. What's up?",'at the office|I am|what|news'],
['Ravi','నిన్న ఏం జరిగిందో తెలుసా?','Do you know what happened yesterday?','yesterday|what|happened (that)|do you know'],
['Arjun','ఏం జరిగింది? చెప్పు!','What happened? Tell me!','what|happened|tell'],
['Ravi','ఆటోలో వెళ్తున్నా. హఠాత్తుగా వర్షం వచ్చింది.','I was going in an auto. Suddenly it rained.','in an auto|I was going|suddenly|rain|came'],
['Arjun','అప్పుడు ఏం చేశావ్?','What did you do then?','then|what|did you do'],
['Ravi','ఒక చాయ్ షాప్‌కి వెళ్ళి రెండు గంటలు కూర్చున్నా.','I went to a chai shop and sat for two hours.','one|chai|to the shop|having gone|two|hours|I sat'],
['Arjun','మస్త్! చాయ్ ఎలా ఉంది?','Awesome! How was the chai?','awesome|chai|how|was it'],
['Ravi','మస్త్ ఉంది మామా. జల్ది రా, ఇప్పుడే వెళ్దాం!',"It's awesome, dude. Come quickly, let's go right now!","awesome|is|dude|quickly|come|right now|let's go"]]},
m:'Tell someone a true two-minute story: one day, what happened, what you did, how it ended.'}
];

/* Verb table. te stems: past, past-she, habit stem, short stem; command, polite; English base|past|ing */
const VERBS=[
['వెళ్ళ','వెళ్ళింది','వెళ్త','వెళ్ళ','వెళ్ళు','వెళ్ళండి','go|went|going'],
['వచ్చ','వచ్చింది','వస్త','రా','రా','రండి','come|came|coming'],
['చేశ','చేసింది','చేస్త','చేయ','చెయ్యి','చేయండి','do|did|doing'],
['తిన్న','తిన్నది','తింట','తిన','తిను','తినండి','eat|ate|eating'],
['తాగ','తాగింది','తాగుత','తాగ','తాగు','తాగండి','drink|drank|drinking'],
['మాట్లాడ','మాట్లాడింది','మాట్లాడుత','మాట్లాడ','మాట్లాడు','మాట్లాడండి','talk|talked|talking'],
['చూశ','చూసింది','చూస్త','చూడ','చూడు','చూడండి','see|saw|seeing'],
['చెప్ప','చెప్పింది','చెప్త','చెప్ప','చెప్పు','చెప్పండి','tell|told|telling'],
['ఇచ్చ','ఇచ్చింది','ఇస్త','ఇవ్వ','ఇవ్వు','ఇవ్వండి','give|gave|giving'],
['తీసుకున్న','తీసుకుంది','తీసుకుంట','తీసుకో','తీసుకో','తీసుకోండి','take|took|taking'],
['కొన్న','కొన్నది','కొంట','కొన','కొను','కొనండి','buy|bought|buying'],
['చదివ','చదివింది','చదువుత','చదవ','చదువు','చదవండి','read|read|reading'],
['రాశ','రాసింది','రాస్త','రాయ','రాయి','రాయండి','write|wrote|writing'],
['విన్న','విన్నది','వింట','విన','విను','వినండి','listen|listened|listening'],
['అడిగ','అడిగింది','అడుగుత','అడగ','అడుగు','అడగండి','ask|asked|asking'],
['నేర్చుకున్న','నేర్చుకుంది','నేర్చుకుంట','నేర్చుకో','నేర్చుకో','నేర్చుకోండి','learn|learned|learning'],
['లేచ','లేచింది','లేస్త','లేవ','లే','లేవండి','get up|got up|getting up'],
['కలిశ','కలిసింది','కలుస్త','కలవ','కలువు','కలవండి','meet|met|meeting']
];

/* Script: letter | sound | example | meaning */
const SCRIPT={
'Vowels':`అ|a, as in "about"|అమ్మ|mother
ఆ|aa, as in "father"|ఆట|game
ఇ|i, as in "ink"|ఇల్లు|house
ఈ|ee, as in "see"|ఈగ|housefly
ఉ|u, as in "put"|ఉప్పు|salt
ఊ|oo, as in "food"|ఊరు|town
ఋ|ru (rare)|ఋషి|sage
ఎ|short e, as in "end"|ఎలుక|mouse
ఏ|long e, as in "they"|ఏనుగు|elephant
ఐ|ai, as in "aisle"|ఐదు|five
ఒ|short o, clipped|ఒకటి|one
ఓ|long o, as in "go"|ఓడ|ship
ఔ|au, as in "out"|ఔషధం|medicine`,
'First consonants':`క|ka|కల|dream
గ|ga|గది|room
చ|cha|చలి|cold weather
జ|ja|జడ|plait
ట|ta, tongue curled back|టమాటా|tomato
డ|da, tongue curled back|డబ్బు|money
త|ta, tongue on the teeth|తల|head
ద|da, tongue on the teeth|దారి|way
న|na|నది|river
ప|pa|పని|work
బ|ba|బడి|school
మ|ma|మల్లె|jasmine`,
'More consonants':`య|ya|యాభై|fifty
ర|ra, lightly rolled|రోజు|day
ల|la|లత|creeper, a name
వ|va|వల|net
స|sa|సరే|okay
శ|sha, soft|శనివారం|Saturday
ష|sha, tongue curled back|భాష|language
హ|ha|హంస|swan
ళ|la, tongue curled back|కళ|art
ణ|na, tongue curled back|వీణ|veena`,
'Breathy consonants':`ఖ|kha|ఖాళీ|empty, free
ఘ|gha|ఘాటు|pungent
ఛ|chha|ఛాయ|shade
ఠ|tha, tongue curled back|కఠినం|hard
ఢ|dha, tongue curled back|ఢిల్లీ|Delhi
థ|tha|కథ|story
ధ|dha|ధర|price
ఫ|pha or fa|ఫలం|fruit
భ|bha|భయం|fear
క్ష|ksha|క్షమించండి|sorry
జ్ఞ|gna|జ్ఞానం|knowledge`,
'Vowel signs on క':`క|ka (no sign)|కల|dream
కా|kaa|కాలు|leg
కి|ki|కింద|under
కీ|kee|కీలు|hinge
కు|ku|కుక్క|dog
కూ|koo|కూర|curry
కె|ke, short|కెరటం|wave
కే|ke, long|కేక|shout
కై|kai|కైపు|intoxication
కొ|ko, short|కొత్త|new
కో|ko, long|కోపం|anger
కౌ|kau|కౌగిలి|hug
కం|kam, ends in a hum|కంచం|plate`,
'Joined letters':`క్క|kka|అక్క|older sister
మ్మ|mma|అమ్మ|mother
న్న|nna|నాన్న|father
ల్ల|lla|పిల్లలు|children
ప్ప|ppa|ఉప్పు|salt
ట్ట|tta, curled|చెట్టు|tree
ళ్ళ|lla, curled|నీళ్ళు|water
త్త|tta, on the teeth|కొత్త|new
చ్చ|ccha|పచ్చడి|pickle
స్త|sta|వస్తాను|I will come
ప్ర|pra|ప్రశ్న|question
ర్ష|rsha|వర్షం|rain
ద్ద|dda|పెద్ద|big`};

/* Loan words keep their English spelling in the English-letters line */
const LOANS={'హైదరాబాద్':'Hyderabad','చార్మినార్':'Charminar','అమీర్‌పేట':'Ameerpet','గోల్కొండ':'Golconda','కొండాపూర్':'Kondapur','బొటానికల్':'Botanical','గార్డెన్':'Garden','పుణె':'Pune','ఢిల్లీ':'Delhi','అర్జున్':'Arjun','ప్రియ':'Priya','లత':'Latha','రవి':'Ravi','ఐస్‌క్రీం':'ice cream','ఆఫీస్':'office','ఫోన్':'phone','టేబుల్':'table','బ్యాగ్':'bag','బ్యాంక్':'bank','షాప్':'shop','గేట్':'gate','పార్క్':'park','స్టేషన్':'station','స్టాప్':'stop','సిగ్నల్':'signal','స్కూల్':'school','కాలేజ్':'college','మీటింగ్':'meeting','మేనేజర్':'manager','మార్కెట్':'market','మెసేజ్':'message','మ్యాప్':'map','మెట్రో':'metro','ఫ్రెండ్స్':'friends','ఫ్రెండ్':'friend','ఫ్రిజ్':'fridge','టీచర్':'teacher','డాక్టర్':'doctor','ఇంజనీర్':'engineer','రిటైర్':'retire','రిపోర్ట్':'report','లొకేషన్':'location','ట్రాఫిక్':'traffic','ట్రిప్':'trip','వీకెండ్':'weekend','థాంక్స్':'thanks','హలో':'hello','టికెట్లు':'tickets','ఇంగ్లీష్':'English','హిందీ':'Hindi','కన్నడ':'Kannada','కాఫీ':'coffee','టీవీ':'TV','టిఫిన్':'tiffin','బిర్యానీ':'biryani','స్వీట్స్':'sweets','షర్ట్':'shirt','నంబర్':'number','బస్ ':'bus ','క్లాస్':'class','సార్':'sir','కారు ఏది':'car edi','టైం':'time','డేటా':'data','కాల్ ':'call ','ఫోటో':'photo','బిల్లు':'bill','చాయ్':'chai','సాంబార్':'sambar','చట్నీ':'chutney','టమాటా':'tomato','ఆటో':'auto','సినిమా':'cinema','కిలో':'kilo','టీలో':'tea lo','టీ':'tea','సాంబార్':'sambar','తెలుగు':'telugu'};
if(typeof module!=='undefined')module.exports={STAGES,COURSE,VERBS,SCRIPT,LOANS};
