// Nukkad gossip, vendor calls and crowd shouts. Calcutta, 1940. Owner: life agent.
// The story area can add mission hints at runtime with G.life.addGossip(line).

export const GOSSIP_LINES = [
  // the war
  'The wireless says the Germans are in Paris. Paris! Where will it end?',
  'My cousin joined the Army at the Fort. Twelve rupees a month and boots.',
  'They say the Japanese have their eye on Rangoon. After Rangoon, who? Us.',
  'Blackout practice again tonight. Put paper on your windows, the warden said.',
  'London this, London that. Did London ever drink chai at a nukkad?',
  'Every ship at Kidderpore is loading rice for the soldiers. And what do we eat?',
  'The sahibs are digging trenches on the Maidan. Trenches! For cricket, I hope.',
  'The Germans, the Italians, the Viceroy. Three troubles, and not one of them has met my landlord.',
  // prices and the black market
  'Rice has gone up two annas a maund in one week. Somebody is hoarding.',
  'Kerosene? Only in the black now. The ration shop says “tomorrow”. Always tomorrow.',
  'The Seth’s godowns are full to the roof, and his shop says “no stock”.',
  'Mustard oil at that price? My wife will fry fish in water now.',
  'A tram ticket is still one anna. Thank God for the tram company. Only them.',
  'Even a policeman’s silence has a price now. Five rupees, I heard.',
  'Cloth from Manchester, prices from Bombay, and poverty from right here.',
  // cinema and music
  'Have you seen the new picture at the Chitra? the new heroine sings like an angel.',
  'The talkies are showing a Tarzan picture at the Globe. Sahibs only in the balcony.',
  'My son wants to act in films. I told him: first act like you have a job.',
  'The gramophone shop played the new film songs all evening. Half of Chitpur stopped to listen.',
  'They built a new cinema on Chowringhee with a ceiling that shows the stars.',
  // cricket and football
  'Mohun Bagan will thrash East Bengal this season, mark my words.',
  'Mohun Bagan? They beat the East Yorkshires barefoot in 1911 and never since.',
  'That batsman from Nagpur hit the ball clean over the stand. Clean over! I was there.',
  'The Ranji Trophy is all very well. Show me a gali match with a tennis ball.',
  'The boys broke Ghosh Babu’s window again with their cricket. Six runs and a slap.',
  // the Raj and politics
  'The Congress people are holding a meeting at Shraddhananda Park. Keep away, the police will come.',
  'The big leader is under arrest again, they say. The Raj cannot sleep while he is free.',
  'A student was taken from College Street last night. Special Branch. No warrant.',
  'Lalbazar has new lorries. Black ones. They call them the Black Maria.',
  'The Writers’ Building clerks are on strike. Nobody noticed for two days.',
  'An Angrez memsahib fainted on Park Street from the heat. In April! Wait for May.',
  'The Governor drove past in a Rolls Royce. Even his horse has a better house than me.',
  'They are printing pamphlets in a basement on College Street. Don’t ask me where.',
  // local gangs and the street
  'The Kaala Paani boys are taking hafta from every cloth shop in Burrabazar.',
  'Bhola Da’s coolies stopped work at the riverside. The Seth will not like that.',
  'Someone saw Rangoon Jack’s launch at the docks after midnight. No lights.',
  'Lin Mei’s den in Tiretta Bazaar never closes. Not even for the police. Especially not.',
  'The moneylender’s men beat Haru in the gali yesterday over twenty rupees.',
  'A man was pulled out of the Hooghly near the ghat this morning. Nobody knows him.',
  'They say Inspector Pike eats at the Seth’s table every Sunday.',
  'The Colonel at the Fort sells army petrol by the drum. Who buys? Guess.',
  'Don’t walk by the Kidderpore godowns at night. The watchmen shoot first.',
  // the city and everyday life
  'The pontoon bridge was stuck open for an hour. Half of Howrah walked to work.',
  'They are building a new bridge over the river. Steel from Tata. It will never finish.',
  'The tram conductor gave me change in Chinese coins. Chinese!',
  'My landlord raised the rent because the war might come. The war might also not come.',
  'The monsoon is late. When it comes, Chitpur Road will become the Hooghly again.',
  'The Durga Puja committee wants five rupees from every house. Five! Ma Durga is not that greedy.',
  'The kumors at Kumartuli say the clay this year is the best in ten years.',
  'Ganguly’s daughter is marrying a clerk from the Railway. Government job. Lucky girl.',
  'The milkman puts more Hooghly in the milk than cow. That’s why the chai is thin.',
  'A sadhu at Kalighat says the world ends next Tuesday. I have a court date on Wednesday.',
];

// Who speaks the gossip (names shown on the subtitle line).
export const SPEAKERS = ['Old Babu', 'Clerk', 'Coolie', 'Student', 'Tram conductor', 'Schoolmaster', 'Rickshaw puller', 'Pensioner', 'Chai walla', 'Postman'];

/** Replies that make two lines into an argument or a joke. */
export const REPLIES = [
  'Arre, rubbish! Who told you that?', 'Hai Ram. What a time to be alive.', 'Shh, not so loud. The walls have ears.',
  'Ha! And I am the Viceroy.', 'True, true. Every word true.', 'You read too many newspapers, Dada.',
  'Speak for yourself. My family is fine.', 'Another cup, then we will solve it.', 'That is exactly what my wife said.',
  'Nonsense! It was my uncle who saw it.', 'If the Seth hears you say that…', 'Wah! Now that is news.',
];

export const VENDOR_CALLS = {
  jhalmuri: ['Jhaaal-muri! Garam jhalmuri!', 'Muri, chanachur, lonka! Ek anna!', 'Jhalmuri khaben, babu?'],
  fruit: ['Aam lo! Kela lo! Taaza!', 'Pepe, kola, peyara!', 'Sasta! Sasta! Ek anna dozen!'],
  flower: ['Phool! Gendaphool! Mala!', 'Rajanigandha! Puja ka phool!', 'Ma Kali ke liye mala, babu?'],
};
export const CHAI_CALLS = ['Chaaai! Garam chai!', 'Ek cutting? Aaiye!', 'Kadak chai, babu!', 'Chai-chai-chai!'];
export const CROWD = {
  fight: ['Maar! Maar!', 'Arre chhodo! Chhodo!', 'Ei! Ki korcho?', 'Police bulao!', 'Wah, kya haath hai!', 'Bas! Bas!', 'Dekho dekho!'],
  police: ['Police! Police!', 'Pulish! Pulish!', 'Koi police ko bulao!', 'Thana ko khabar karo!'],
  panic: ['Bhago!', 'Goli! Goli chal rahi hai!', 'Hai Bhagwan!', 'Palao! Palao!', 'Bachao!'],
  laugh: ['Ha ha ha!', 'Ho ho! Good one!', 'Hee hee hee…', 'Arre, hasa diya!'],
  cheer: ['Wah! Wah!', 'Shabash!', 'Aur ek baar!', 'Bahut khoob!'],
};
export const CRICKET = {
  six: ['Chhakka!', 'SIX! Over the roof!', 'Gone! Gone!'],
  four: ['Four!', 'Chaar run!', 'Shot!'],
  out: ['Howzzat!', 'OUT! Out out out!', 'Bowled him!'],
  run: ['Run! Run!', 'Daud!', 'Ek aur!'],
  stolen: ['Oye! Humari ball!', 'Bhaiya, ball de do!', 'Dada, please! Ball!', 'Chor! Ball chor!', 'Maa ko bataunga!'],
  thanks: ['Thank you, Dada!', 'Jiyo, bhaiya!', 'Wah! Phir se khelo!'],
  sulk: ['Ab kya khelenge…', 'Ghar se doosri ball laata hoon.', 'Hum nahi khelte.'],
};
export const BEGGAR = ['Babu… ek paisa, Bhagwan ke naam pe…', 'Ma, kuch de do…', 'Allah ke naam pe, babu…', 'Do din se kuch nahi khaya…'];
export const BLESS = ['Bhagwan aapka bhala kare!', 'Jeete raho, beta!', 'Allah barkat de!', 'Ma Kali raksha karein!'];
export const SADHU = ['Alakh Niranjan!', 'Bam Bam Bhole!', 'Hari Om…', 'Jai Ma Tara!'];
export const BARBER = ['Kitna kaatna hai, babu?', 'Halka sa, Ustad.', 'Sar hilao mat!', 'Ho gaya! Ekdum film hero lag rahe ho.', 'Gaal pe phitkari laga doon?'];
export const CARROM = ['Queen le liya!', 'Gotti gayi!', 'Foul! Foul!', 'Arre, cover karo!', 'Tera chance.'];
export const PERFORMER = ['Naach, Bandar, naach!', 'Sahib ko salaam karo!', 'Ek paisa, do paisa, khel dekho!', 'Dhum-dhum-dhum!'];
export const PORTER = ['Hato! Hato! Bojha hai!', 'Raasta do, babu!', 'Side! Side!'];
