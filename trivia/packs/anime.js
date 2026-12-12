// Roughly ordered by likely familiarity, with common dub names and fan spellings.
const topic = (prompt, list) => ({
  theme: 'Anime', prompt, answers: list.trim().split(/\s*;\s*/)
})

export default [
  topic('Name a Studio Ghibli feature film. We also count Nausicaä and the TV film Ocean Waves.', `
    Spirited Away|Sen to Chihiro no Kamikakushi; My Neighbor Totoro|My Neighbour Totoro|Totoro|Tonari no Totoro;
    Howl’s Moving Castle|Howls Castle|Howl; Princess Mononoke|Mononoke Hime|Mononoke; Ponyo|Ponyo on the Cliff by the Sea;
    Kiki’s Delivery Service|Kiki; Grave of the Fireflies|Grave of Fireflies|Hotaru no Haka;
    The Boy and the Heron|How Do You Live; Castle in the Sky|Laputa|Laputa Castle in the Sky;
    Nausicaä of the Valley of the Wind|Nausicaa|Nausicaa of the Valley of Wind; The Wind Rises|Kaze Tachinu;
    The Secret World of Arrietty|Arrietty|The Borrower Arrietty; Porco Rosso; Whisper of the Heart;
    The Cat Returns; When Marnie Was There; The Tale of the Princess Kaguya|Princess Kaguya|The Tale of Princess Kaguya;
    From Up on Poppy Hill|Poppy Hill; Pom Poko; Only Yesterday; Tales from Earthsea|Earthsea;
    Ocean Waves|I Can Hear the Sea; My Neighbors the Yamadas|My Neighbours the Yamadas;
    Earwig and the Witch; The Red Turtle|La Tortue Rouge
  `),
  topic('Name a Pokémon introduced in Generation II, from Chikorita to Celebi.', `
    Lugia; Ho-Oh; Umbreon; Espeon; Togepi; Chikorita; Cyndaquil; Totodile; Pichu; Celebi;
    Tyranitar; Typhlosion; Scizor; Suicune; Entei; Raikou; Feraligatr; Meganium; Ampharos; Marill;
    Wobbuffet; Crobat; Heracross; Steelix; Blissey; Houndoom; Kingdra;
    Wooper; Quagsire; Shuckle; Unown; Sneasel; Togetic; Cleffa; Igglybuff; Azumarill; Skarmory; Miltank; Sudowoodo;
    Furret; Sentret; Hoothoot; Noctowl; Mareep; Flaaffy; Bayleef; Quilava; Croconaw; Larvitar;
    Pupitar; Politoed; Slowking; Bellossom; Donphan; Phanpy; Aipom; Delibird; Smeargle; Murkrow;
    Misdreavus; Xatu; Natu; Swinub; Piloswine; Girafarig; Teddiursa; Ursaring; Houndour; Mantine;
    Corsola; Lanturn; Chinchou; Yanma; Gligar; Snubbull; Granbull; Porygon2|Porygon Two; Hitmontop;
    Tyrogue; Elekid; Magby; Smoochum; Qwilfish; Dunsparce; Stantler; Hoppip; Jumpluff; Skiploom;
    Spinarak; Ariados; Ledyba; Ledian; Sunflora; Sunkern; Slugma; Magcargo; Forretress; Pineco;
    Octillery; Remoraid
  `),
  topic('Name a student from the original Class 1-A or 1-B in My Hero Academia.', `
    Izuku Midoriya|Deku|Izuku|Midoriya; Katsuki Bakugo|Katsuki|Bakugo|Bakugou|Kacchan|Dynamight|Katsuki Bakugou;
    Shoto Todoroki|Shoto|Todoroki|Shouto; Ochaco Uraraka|Ochaco|Ochako|Uraraka|Uravity|Ochako Uraraka;
    Tsuyu Asui|Tsuyu|Asui|Froppy|Tsu; Tenya Iida|Iida|Ida|Tenya|Ingenium|Tenya Ida;
    Eijiro Kirishima|Kirishima|Eijiro|Red Riot; Momo Yaoyorozu|Momo|Yaoyorozu|Creati;
    Denki Kaminari|Denki|Kaminari|Chargebolt; Mina Ashido|Mina|Ashido|Pinky;
    Minoru Mineta|Mineta|Minoru|Grape Juice; Fumikage Tokoyami|Tokoyami|Fumikage|Tsukuyomi;
    Kyoka Jiro|Kyoka|Jiro|Jirou|Earphone Jack|Kyouka Jirou; Toru Hagakure|Toru|Hagakure|Invisible Girl;
    Yuga Aoyama|Aoyama|Yuga|Cant Stop Twinkling; Hanta Sero|Sero|Hanta|Cellophane;
    Neito Monoma|Monoma|Neito|Phantom Thief; Itsuka Kendo|Kendo|Itsuka|Battle Fist;
    Tetsutetsu Tetsutetsu|Tetsutetsu|Real Steel; Mezo Shoji|Mezo|Shoji|Tentacole;
    Mashirao Ojiro|Mashirao|Ojiro|Tailman; Koji Koda|Koji|Koda|Anima; Rikido Sato|Rikido|Sato|Sugarman;
    Ibara Shiozaki|Ibara|Shiozaki|Vine; Juzo Honenuki|Juzo|Honenuki|Mudman; Setsuna Tokage|Setsuna|Tokage|Lizardy;
    Kinoko Komori|Kinoko|Komori|Shemage; Manga Fukidashi|Manga|Fukidashi|Comicman;
    Pony Tsunotori|Pony|Tsunotori|Rocketti; Jurota Shishida|Jurota|Shishida|Gevaudan;
    Yosetsu Awase|Yosetsu|Awase|Welder; Sen Kaibara|Sen|Kaibara|Spiral; Reiko Yanagi|Reiko|Yanagi|Emily;
    Kosei Tsuburaba|Kosei|Tsuburaba; Yui Kodai|Yui|Kodai|Rule; Shihai Kuroiro|Shihai|Kuroiro|Vantablack;
    Togaru Kamakiri|Togaru|Kamakiri|Jack Mantis; Hiryu Rin|Hiryu|Rin|Dragon Shroud;
    Kojiro Bondo|Kojiro|Bondo|Plamo; Nirengeki Shoda|Nirengeki|Shoda|Mines
  `),
  topic('In Naruto’s first Chūnin Exams, name a member of a Leaf, Sand or Sound team that reached the tower. Teachers count.', `
    Naruto Uzumaki|Naruto; Kakashi Hatake|Kakashi; Sasuke Uchiha|Sasuke; Sakura Haruno|Sakura; Gaara|Gaara of the Sand; Rock Lee|Lee; Might Guy|Guy|Maito Gai|Might Gai;
    Hinata Hyuga|Hinata|Hinata Hyuuga; Shikamaru Nara|Shikamaru; Neji Hyuga|Neji|Neji Hyuuga;
    Temari; Kankuro|Kankurou; Ino Yamanaka|Ino; Choji Akimichi|Choji|Chouji; Kiba Inuzuka|Kiba;
    Tenten; Shino Aburame|Shino; Kabuto Yakushi|Kabuto; Dosu Kinuta|Dosu; Zaku Abumi|Zaku;
    Kin Tsuchi|Kin; Yoroi Akado|Yoroi; Misumi Tsurugi|Misumi; Asuma Sarutobi|Asuma; Kurenai Yuhi|Kurenai; Baki
  `),
  topic('Name a Stand with an official name in JoJo’s Bizarre Adventure Part 3, Stardust Crusaders.', `
    Star Platinum|Star Platina; The World|Za Warudo; Silver Chariot; Hierophant Green|Hierophant Emerald;
    Magician’s Red|Magician Red; Hermit Purple; The Fool; The Emperor; The Sun; Death Thirteen|Death 13;
    The Hanged Man|Hangman; Justice; The Lovers; Cream; Anubis; Horus; The Empress;
    Strength; The Tower of Gray|Tower of Grey; Dark Blue Moon; Yellow Temperance; Wheel of Fortune;
    Judgement|Judgment; High Priestess; Ebony Devil|Devil; Geb; Bastet|Bast; Osiris; Atum;
    Khnum|Khnoum; Thoth|Tohth; Sethan|Set; Tenore Sax|Tenor Sax
  `),
  topic('Name one of the 30 starting fighters for Universes 6, 7 or 11 in Dragon Ball Super’s Tournament of Power.', `
    Goku|Son Goku|Kakarot; Vegeta; Jiren; Gohan|Son Gohan; Frieza|Freeza; Piccolo; Krillin|Kuririn;
    Android 17|17|Lapis|No 17; Android 18|18|Lazuli|No 18; Master Roshi|Roshi|Kame Sennin;
    Hit; Kale; Caulifla; Toppo|Top; Tien Shinhan|Tien|Tenshinhan; Cabba|Kyabe; Dyspo; Frost;
    Botamo; Auta Magetta|Magetta; Saonel; Pirina|Pili Na; Dr. Rota|Doctor Rota|Rota; Kahseral|General Kahseral;
    Cocotte; Kettle|Kettol; Tupper; Kunshi|K’nsi; Zoire|Zoiray; Vuon|Vewon
  `),
  topic('Name a character from the East Blue saga of the One Piece manga, through Loguetown.', `
    Monkey D. Luffy|Luffy|Straw Hat Luffy; Roronoa Zoro|Zoro|Zolo|Roronoa Zolo; Nami; Sanji|Vinsmoke Sanji;
    Usopp|Ussop; Shanks|Red Haired Shanks; Buggy|Buggy the Clown; Arlong; Dracule Mihawk|Mihawk|Hawk Eye|Hawkeye;
    Gol D. Roger|Gold Roger|Roger; Koby|Coby; Smoker; Monkey D. Dragon|Dragon; Alvida; Don Krieg|Krieg;
    Captain Kuro|Kuro|Klahadore; Zeff|Red Leg Zeff; Kaya; Tashigi; Kuina; Nojiko; Bell-mère|Belle Mere;
    Helmeppo; Axe-Hand Morgan|Captain Morgan|Morgan; Gin; Makino; Benn Beckman|Ben Beckman|Beckman;
    Yasopp; Lucky Roux|Lucky Roo; Hatchan|Hachi; Johnny; Yosaku; Jango|Django; Genzo; Gaimon;
    Chouchou|Shushu; Boodle; Woop Slap; Higuma; Koushirou|Koshiro; Cabaji; Mohji; Richie|Ritchie;
    Kuroobi; Chew|Choo; Nezumi; Momoo|Mohmoo; Pearl; Patty; Carne; Fullbody; Sham; Buchi;
    Ninjin|Carrot; Piiman|Pepper; Tamanegi|Onion; Rika; Ririka; Banchina; Merry
  `),
  topic('Name a human or demon in the first season of Demon Slayer, before the Mugen Train arc.', `
    Tanjiro Kamado|Tanjiro|Tanjirou; Nezuko Kamado|Nezuko; Zenitsu Agatsuma|Zenitsu; Inosuke Hashibira|Inosuke;
    Muzan Kibutsuji|Muzan|Kibutsuji; Giyu Tomioka|Giyu|Giyuu|Tomioka; Shinobu Kocho|Shinobu|Kocho;
    Kyojuro Rengoku|Rengoku|Kyojuro; Mitsuri Kanroji|Mitsuri|Kanroji; Tengen Uzui|Tengen|Uzui;
    Muichiro Tokito|Muichiro|Tokito; Sanemi Shinazugawa|Sanemi; Obanai Iguro|Obanai|Iguro;
    Gyomei Himejima|Gyomei|Himejima; Kanao Tsuyuri|Kanao|Tsuyuri; Rui; Sakonji Urokodaki|Urokodaki|Sakonji;
    Sabito; Makomo; Tamayo|Lady Tamayo; Yushiro; Genya Shinazugawa|Genya; Kagaya Ubuyashiki|Kagaya|Oyakata Sama;
    Aoi Kanzaki|Aoi|Kanzaki; Hotaru Haganezuka|Haganezuka|Hotaru; Kyogai|Drum Demon; Susamaru;
    Yahaba; Hand Demon; Swamp Demon; Temple Demon; Mother Spider Demon|Spider Mother; Father Spider Demon|Spider Father;
    Sister Spider Demon|Spider Sister; Brother Spider Demon|Spider Brother; Enmu; Jigoro Kuwajima|Jigoro|Kuwajima;
    Murata; Tanjuro Kamado|Tanjuro; Kie Kamado|Kie; Rokuta Kamado|Rokuta; Takeo Kamado|Takeo; Hanako Kamado|Hanako;
    Shigeru Kamado|Shigeru; Saburo; Kazumi; Kiyoshi; Shoichi; Teruko; Sumi Nakahara|Sumi; Kiyo Terauchi|Kiyo;
    Naho Takada|Naho; Wakuraba; Mukago; Rokuro; Kamanue
  `),
  topic('Name a sports anime about a team or individual competing in a sport. Racing and skating count.', `
    Haikyu!!|Haikyuu; Blue Lock; Kuroko’s Basketball|Kuroko no Basuke|Kuroko no Basket; Slam Dunk;
    Yuri!!! on Ice|Yuri on Ice; Free!|Free Iwatobi Swim Club; Hajime no Ippo|Fighting Spirit;
    The Prince of Tennis|Tennis no Ouji sama; Captain Tsubasa; Inazuma Eleven|Inazuma 11;
    SK8 the Infinity|SK8|Skate the Infinity; Initial D; Aoashi|Ao Ashi; Ping Pong the Animation|Ping Pong;
    Run with the Wind|Kaze ga Tsuyoku Fuiteiru; Ace of Diamond|Diamond no Ace|Ace of the Diamond;
    Eyeshield 21; Yowamushi Pedal|Yowapeda; Major; Megalobox|Megalo Box; Ashita no Joe|Tomorrow’s Joe;
    Baki|Baki the Grappler|Grappler Baki; The First Slam Dunk; Blue Box|Ao no Hako; Medalist;
    Baby Steps; Birdie Wing|Birdie Wing Golf Girls Story; All Out!!; Ahiru no Sora;
    Tsurune; Re-Main; Backflip!!|Bakuten; Days; Big Windup!|Ookiku Furikabutte|Oofuri;
    Touch; Cross Game; Mix|Mix Meisei Story; MF Ghost; Overtake!; Redline; Air Gear; Welcome to the Ballroom|Ballroom e Youkoso;
    Hanebado!; Salaryman’s Club|Ryman’s Club; The Gymnastics Samurai|Taiso Samurai; Stars Align|Hoshiai no Sora;
    Burning Kabaddi|Shakunetsu Kabaddi; Hinomaru Sumo|Hinomaru Zumo; Wave!!|Wave Lets Go Surfing;
    Skate-Leading Stars; Number24; Futsal Boys!!!!!; Clean Freak! Aoyama-kun|Keppeki Danshi Aoyama Kun;
    Giant Killing; Whistle!; The Knight in the Area|Area no Kishi; One Outs; Major 2nd; Battery;
    Princess Nine; Taisho Baseball Girls; H2; Harukana Receive; Attack No. 1|Attack Number One;
    Ace wo Nerae!|Aim for the Ace; Iwakakeru!|Iwa Kakeru Sport Climbing Girls;
    Oblivion Battery|Boukyaku Battery; Rising Impact; Bakusou Kyoudai Let’s & Go!!|Lets and Go;
    Uma Musume Pretty Derby|Uma Musume; Keijo!!!!!!!!; Bamboo Blade; Mou Ippon!|Ippon Again; Yawara!|Yawara A Fashionable Judo Girl
  `),
  topic('Name a person, curse or cursed corpse who appears in season 1 of Jujutsu Kaisen.', `
    Satoru Gojo|Gojo|Satoru|Gojou|Gojo Satoru; Yuji Itadori|Yuji|Yuuji|Itadori|Itadori Yuji;
    Ryomen Sukuna|Sukuna; Megumi Fushiguro|Megumi|Fushiguro; Nobara Kugisaki|Nobara|Kugisaki;
    Kento Nanami|Nanami|Kento|Nanamin; Mahito; Aoi Todo|Todo|Aoi|Todou; Maki Zenin|Maki;
    Toge Inumaki|Inumaki|Toge; Panda; Suguru Geto|Suguru|Geto; Jogo; Hanami; Junpei Yoshino|Junpei;
    Yuta Okkotsu|Yuta|Okkotsu|Yuuta; Kasumi Miwa|Miwa|Kasumi; Mai Zenin|Mai; Noritoshi Kamo|Kamo|Noritoshi;
    Kokichi Muta|Mechamaru|Ultimate Mechamaru|Kokichi|Muta; Momo Nishimiya|Momo|Nishimiya;
    Utahime Iori|Utahime|Iori; Shoko Ieiri|Shoko|Ieiri; Masamichi Yaga|Yaga|Masamichi;
    Kiyotaka Ijichi|Ijichi|Kiyotaka; Yoshinobu Gakuganji|Gakuganji|Yoshinobu; Mei Mei; Yuki Tsukumo|Yuki|Tsukumo;
    Choso; Eso; Kechizu; Dagon; Uraume; Tsumiki Fushiguro|Tsumiki; Wasuke Itadori|Wasuke; Nagi Yoshino|Nagi;
    Takuma Ino|Ino|Takuma; Juzo Kumiya|Juzo|Kumiya; Haruta Shigemo|Haruta|Shigemo; Finger Bearer;
    Saori; Setsuko Sasaki|Sasaki; Takeshi Iguchi|Iguchi; Sotomura; Shota Ito|Shota
  `),
  topic('Name a character in Fullmetal Alchemist: Brotherhood. Separate identities count.', `
    Edward Elric|Ed|Edward|Fullmetal Alchemist; Alphonse Elric|Al|Alphonse; Roy Mustang|Roy|Mustang|Flame Alchemist;
    Winry Rockbell|Winry; Scar; Riza Hawkeye|Riza|Hawkeye; Maes Hughes|Hughes|Maes;
    Alex Louis Armstrong|Alex Armstrong|Alex|Strong Arm Alchemist|Major Armstrong; Envy; Lust; Gluttony;
    Greed; Pride; Sloth; Wrath; Father|Dwarf in the Flask;
    Van Hohenheim|Hohenheim; Ling Yao|Ling|Lin Yao; Olivier Mira Armstrong|Olivier|Olivier Armstrong|General Armstrong;
    Izumi Curtis|Izumi; Shou Tucker|Tucker|Shou|Sewing Life Alchemist; Nina Tucker|Nina; Alexander;
    Solf J. Kimblee|Kimblee|Kimbley|Crimson Alchemist; May Chang|Mei Chang|May|Mei; Lan Fan|Ran Fan; Fu|Foo;
    Truth; Trisha Elric|Trisha; Pinako Rockbell|Pinako; Jean Havoc|Havoc|Jean; Maria Ross|Ross|Maria;
    Sig Curtis|Sig; Tim Marcoh|Marcoh|Doctor Marcoh; Yoki; Xiao-Mei|Shao May; Miles; Buccaneer;
    Vato Falman|Falman; Kain Fuery|Fuery; Heymans Breda|Breda; Denny Brosh|Brosh; Gracia Hughes|Gracia;
    Elicia Hughes|Elicia; Sheska|Scieszka; Barry the Chopper|Barry|Number 66|66; Slicer Brothers|Slicer|Number 48|48;
    Rose Thomas|Rose; Father Cornello|Cornello; Paninya; Dominic LeCoulte|Dominic; Garfiel; Den;
    Martel|Marta; Dolcetto; Roa|Loa; Darius; Heinkel; Jerso; Zampano;
    Basque Grand|Grand; Isaac McDougal|Freezing Alchemist|Isaac; Grumman; Rebecca Catalina|Rebecca; Knox|Doctor Knox;
    Yuriy Rockbell|Yuriy; Sarah Rockbell|Sarah; Scar’s Brother; Mrs Bradley; King Bradley|Bradley|Fuhrer Bradley; Selim Bradley|Selim
  `),
  topic('Name a player on Karasuno, Nekoma, Aoba Johsai or Fukurodani during Hinata’s first year in Haikyu!!', `
    Shoyo Hinata|Hinata|Shoyo|Shouyou Hinata; Tobio Kageyama|Kageyama|Tobio; Toru Oikawa|Oikawa|Toru|Tooru Oikawa;
    Kenma Kozume|Kenma|Kozume; Tetsuro Kuroo|Kuroo|Tetsuro|Tetsurou Kuroo; Kotaro Bokuto|Bokuto|Kotaro|Koutarou Bokuto;
    Yu Nishinoya|Nishinoya|Noya|Yu|Yuu Nishinoya; Kei Tsukishima|Tsukishima|Kei|Tsukki;
    Keiji Akaashi|Akaashi|Keiji; Hajime Iwaizumi|Iwaizumi|Hajime|Iwa chan; Ryunosuke Tanaka|Tanaka|Ryunosuke;
    Tadashi Yamaguchi|Yamaguchi|Tadashi; Daichi Sawamura|Daichi|Sawamura; Koshi Sugawara|Sugawara|Suga|Koshi;
    Asahi Azumane|Asahi|Azumane; Lev Haiba|Lev|Haiba; Morisuke Yaku|Yaku|Morisuke;
    Kentaro Kyotani|Kyotani|Kentaro|Mad Dog; Issei Matsukawa|Matsukawa|Issei|Mattsun;
    Takahiro Hanamaki|Hanamaki|Takahiro|Makki; Akira Kunimi|Kunimi|Akira; Yutaro Kindaichi|Kindaichi|Yutaro;
    Taketora Yamamoto|Yamamoto|Taketora; Chikara Ennoshita|Ennoshita|Chikara;
    Hisashi Kinoshita|Kinoshita|Hisashi; Kazuhito Narita|Narita|Kazuhito; Shinji Watari|Watari|Shinji;
    Shigeru Yahaba|Yahaba|Shigeru; Yuki Shibayama|Shibayama|Yuki; Nobuyuki Kai|Kai|Nobuyuki;
    Shohei Fukunaga|Fukunaga|Shohei; So Inuoka|Inuoka|Sou Inuoka; Tamahiko Teshiro|Teshiro|Tamahiko;
    Akinori Konoha|Konoha|Akinori; Haruki Komi|Komi|Haruki; Tatsuki Washio|Washio|Tatsuki;
    Yamato Sarukui|Sarukui|Yamato; Wataru Onaga|Onaga|Wataru; Shuichi Anahori|Anahori|Shuichi
  `),
  topic('Name a human character in our Attack on Titan lineup. Titan shifters count.', `
    Eren Yeager|Eren|Eren Jaeger|Eren Jäger; Levi Ackerman|Levi|Captain Levi|Rivaille; Mikasa Ackerman|Mikasa;
    Armin Arlert|Armin|Armin Arlelt; Reiner Braun|Reiner; Erwin Smith|Erwin|Commander Erwin;
    Hange Zoë|Hange|Hanji|Hanji Zoe; Sasha Braus|Sasha|Sasha Blouse|Potato Girl; Jean Kirstein|Jean|Jean Kirschtein;
    Annie Leonhart|Annie|Annie Leonhardt; Zeke Yeager|Zeke|Zeke Jaeger; Historia Reiss|Historia|Krista Lenz|Christa Lenz|Krista|Christa;
    Bertholdt Hoover|Bertholdt|Bertolt Hoover|Bertolt|Berthold; Connie Springer|Connie|Conny Springer|Conny;
    Ymir|Freckled Ymir; Gabi Braun|Gabi; Falco Grice|Falco; Grisha Yeager|Grisha|Grisha Jaeger;
    Pieck Finger|Pieck; Ymir Fritz|Founder Ymir; Kenny Ackerman|Kenny|Kenny the Ripper;
    Marco Bott|Marco|Marco Bodt; Hannes; Petra Ral|Petra; Floch Forster|Floch; Porco Galliard|Porco;
    Eren Kruger|Kruger|Owl; Carla Yeager|Carla|Carla Jaeger; Rod Reiss|Rod; Dina Fritz|Dina;
    Yelena; Onyankopon; Niccolo|Nicolo; Dot Pixis|Pixis|Pyxis|Dot Pyxis; Keith Shadis|Shadis|Keith Sadies;
    Marcel Galliard|Marcel; Colt Grice|Colt; Frieda Reiss|Frieda; Nile Dok|Nile|Nile Dawk;
    Miche Zacharius|Miche|Mike Zacharias; Moblit Berner|Moblit; Rico Brzenska|Rico; Nanaba; Gelgar; Mitabi Jarnach|Mitabi
  `),
  topic('Name a character in our Death Note anime lineup. Shinigami count.', `
    Light Yagami|Light|Kira|Yagami Light; L|L Lawliet|Ryuzaki|Ryuuzaki; Ryuk|Ryuuk;
    Misa Amane|Misa|Misa Misa|Amane Misa|Second Kira; Near|Nate River|N; Mello|Mihael Keehl;
    Rem; Soichiro Yagami|Soichiro|Chief Yagami; Touta Matsuda|Matsuda|Tota Matsuda;
    Watari|Quillsh Wammy; Teru Mikami|Mikami|Teru; Naomi Misora|Naomi|Misora;
    Raye Penber|Raye|Penber; Matt|Mail Jeevas; Kiyomi Takada|Takada|Kiyomi;
    Sayu Yagami|Sayu; Shuichi Aizawa|Aizawa; Kyosuke Higuchi|Higuchi|Yotsuba Kira;
    Sidoh|Shidoh; Gelus|Jealous; Sachiko Yagami|Sachiko; Kanzo Mogi|Mogi;
    Hideki Ide|Ide; Hirokazu Ukita|Ukita; Lind L. Tailor|Lind Tailor;
    Hitoshi Demegawa|Demegawa; Wedy|Weddy; Aiber; Reiji Namikawa|Namikawa; Suguru Shimura|Shimura
  `),
  topic('Name a character from our Hunter × Hunter roster, based on the 2011 anime.', `
    Gon Freecss|Gon|Gon Freecs; Killua Zoldyck|Killua; Hisoka Morow|Hisoka|Hisoka Morrow;
    Kurapika; Leorio Paradinight|Leorio; Meruem; Chrollo Lucilfer|Chrollo|Kuroro;
    Isaac Netero|Netero|Chairman Netero; Ging Freecss|Ging|Ging Freecs; Illumi Zoldyck|Illumi|Gittarackur;
    Kite|Kaito; Neferpitou|Pitou; Biscuit Krueger|Biscuit|Bisky|Biscuit Kruger|Biske;
    Alluka Zoldyck|Alluka; Komugi; Feitan Portor|Feitan; Silva Zoldyck|Silva; Zeno Zoldyck|Zeno;
    Shaiapouf|Pouf; Menthuthuyoupi|Youpi|Yupi; Knuckle Bine|Knuckle; Morel Mackernasey|Morel;
    Wing; Zushi; Machi Komacine|Machi; Uvogin|Uvo; Shizuku Murasaki|Shizuku;
    Shalnark; Phinks Magcub|Phinks; Pakunoda|Paku; Nobunaga Hazama|Nobunaga;
    Kalluto Zoldyck|Kalluto; Milluki Zoldyck|Milluki; Palm Siberia|Palm; Shoot McMahon|Shoot;
    Knov; Pariston Hill|Pariston; Cheadle Yorkshire|Cheadle; Genthru|Bomber; Hanzo; Tonpa;
    Canary; Gotoh; Mito|Aunt Mito; Melody|Senritsu; Neon Nostrade|Neon; Izunavi|Mizuken
  `),
]
