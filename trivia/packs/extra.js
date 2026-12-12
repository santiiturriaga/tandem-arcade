// Quick warmups from outside the specialist packs. Order is an editorial estimate.
const wildcard = (prompt, list) => ({
  theme: 'Wildcard', prompt, answers: list.trim().split(/\s*;\s*/)
})

export default [
  {theme:'Wildcard',prompt:'Name a planet or a moon in our solar system.',answers:[
    'Earth','Mars','Jupiter','Saturn','Venus','Mercury','Neptune','Uranus','The Moon|Luna|Moon','Titan','Europa','Io','Ganymede','Phobos','Callisto','Triton','Deimos','Enceladus','Charon','Mimas','Rhea','Titania','Oberon','Miranda','Ariel','Dione','Iapetus','Tethys','Umbriel','Hyperion','Phoebe','Nereid','Amalthea','Janus','Epimetheus','Proteus','Larissa','Pan','Atlas','Calypso','Daphnis','Metis','Himalia','Elara','Galatea','Cordelia','Ophelia','Nix','Hydra','Styx','Kerberos','Despina','Puck'
  ]},
  {theme:'Wildcard',prompt:'Name a flavor you might order at an ice cream shop.',answers:[
    'Vanilla|French vanilla','Chocolate','Strawberry','Cookies and cream|Oreo|Cookies n cream','Mint chocolate chip|Mint chip|Mint choc chip','Chocolate chip cookie dough|Cookie dough','Rocky road','Pistachio','Chocolate chip','Coffee','Salted caramel','Butter pecan','Caramel','Mango','Peanut butter','Neapolitan','Bubblegum','Cotton candy|Candy floss','Birthday cake|Cake batter','Lemon','Cherry','Coconut','Blueberry','Raspberry','Peach','Fudge brownie|Chocolate brownie|Brownie','Banana','Chocolate peanut butter','Dulce de leche','Rum raisin','Matcha|Green tea','Moose tracks','Hazelnut','Stracciatella','Cookie butter|Biscoff','Black cherry','Spumoni','Ube|Purple yam','Black sesame','Honeycomb','Hokey pokey','Lavender','Pandan','Red bean|Azuki','Thai tea','Black raspberry','Basil','Taro','Sweet corn','Tiramisu','Blue moon','Tiger tail'
  ]},
  {theme:'Wildcard',prompt:'Name a chess piece, opening, or defense.',answers:[
    'Pawn','King','Queen','Knight','Rook','Bishop','Sicilian Defense|Sicilian','Queen’s Gambit','King’s Gambit','Italian Game|Italian','Ruy Lopez|Spanish Opening|Spanish Game','London System|London','French Defense|French','Caro-Kann Defense|Caro Kann','Scandinavian Defense|Scandinavian','English Opening|English','King’s Indian Defense|KID','Dutch Defense|Dutch','Vienna Game|Vienna','Scotch Game|Scotch','Queen’s Gambit Declined|QGD','Queen’s Gambit Accepted|QGA','Slav Defense|Slav','Four Knights Game|Four Knights','Nimzo-Indian Defense|Nimzo Indian','Evans Gambit','Pirc Defense|Pirc','Alekhine’s Defense|Alekhine Defense','Catalan Opening|Catalan','Réti Opening|Reti','Grünfeld Defense|Grunfeld','Philidor Defense|Philidor','Petrov’s Defense|Petroff Defense|Russian Game','Benoni Defense|Benoni','Bird’s Opening|Bird Opening','King’s Indian Attack','Benko Gambit','Budapest Gambit','Danish Gambit','Giuoco Piano','Wayward Queen Attack','Bongcloud Attack|Bongcloud','Grob Opening|Grob Attack|Grob','Orangutan Opening|Polish Opening|Sokolsky Opening'
  ]}
 ,{theme:'Wildcard',prompt:'Name one of the fifty US states.',answers:'California;New York;Texas;Florida;Hawaii;Alaska;Washington;Nevada;Ohio;Georgia;Illinois;Colorado;Arizona;Pennsylvania;New Jersey;Massachusetts;Michigan;Oregon;Louisiana;Virginia;North Carolina;Maryland;Tennessee;Indiana;Oklahoma;Wisconsin;Minnesota;Mississippi;Kentucky;Alabama;South Carolina;Kansas;Maine;Connecticut;Utah;Missouri;Idaho;Vermont;Iowa;Montana;New Mexico;Arkansas;Nebraska;Wyoming;North Dakota;South Dakota;New Hampshire;Rhode Island;West Virginia;Delaware'.split(';')},
 {theme:'Wildcard',prompt:'Name an event in the Summer Olympics from our set.',answers:'Swimming;Athletics|Track and Field;Gymnastics;Basketball;Football|Soccer;Tennis;Volleyball;Diving;Cycling;Boxing;100 metres|100m;Marathon;Skateboarding;Surfing;Golf;Beach volleyball;Weightlifting;Table tennis|Ping pong;Badminton;Rowing;Rugby sevens|Rugby;Wrestling;Archery;Water polo;Fencing;High jump;Long jump;Judo;Sailing;Artistic swimming|Synchronized swimming;Pole vault;Triathlon;Taekwondo;Canoeing;Equestrian;Handball;Hockey|Field hockey;Sport climbing|Climbing;BMX;Breaking|Breakdancing;Discus throw|Discus;Triple jump;Decathlon;Heptathlon;Modern pentathlon'.split(';')},
  wildcard('Name one of the 30 NBA teams from the 2023–24 season. Nicknames count.', `
    Los Angeles Lakers|Lakers|LA Lakers; Golden State Warriors|Warriors|Golden State|GSW|Dubs; Chicago Bulls|Bulls|Chicago;
    Boston Celtics|Celtics|Boston; Miami Heat|Heat|Miami; New York Knicks|Knicks|NY Knicks|New York|Knickerbockers;
    Dallas Mavericks|Mavericks|Mavs|Dallas; Brooklyn Nets|Nets|Brooklyn; Phoenix Suns|Suns|Phoenix;
    Denver Nuggets|Nuggets|Denver; Milwaukee Bucks|Bucks|Milwaukee; Philadelphia 76ers|76ers|Sixers|Philly|Philadelphia|Philadelphia Sixers|Seventy Sixers;
    Cleveland Cavaliers|Cavaliers|Cavs|Cleveland; Toronto Raptors|Raptors|Toronto; Los Angeles Clippers|Clippers|LA Clippers;
    San Antonio Spurs|Spurs|San Antonio; Houston Rockets|Rockets|Houston; Oklahoma City Thunder|Thunder|OKC|OKC Thunder|Oklahoma City;
    Minnesota Timberwolves|Timberwolves|Wolves|Minnesota; Memphis Grizzlies|Grizzlies|Memphis; Atlanta Hawks|Hawks|Atlanta;
    Portland Trail Blazers|Trail Blazers|Blazers|Portland; Orlando Magic|Magic|Orlando; Detroit Pistons|Pistons|Detroit;
    Charlotte Hornets|Hornets|Charlotte; Indiana Pacers|Pacers|Indiana; Utah Jazz|Jazz|Utah;
    Sacramento Kings|Kings|Sacramento; New Orleans Pelicans|Pelicans|Pels|New Orleans; Washington Wizards|Wizards|Washington
  `),
  wildcard('Name a space on the classic US Monopoly board. Railroads and utilities count.', `
    Boardwalk; Park Place; Go; Jail|In Jail|Just Visiting|Jail Just Visiting|In Jail Just Visiting; Free Parking; Go to Jail;
    Chance; Community Chest; Reading Railroad|Reading|Reading RR; Mediterranean Avenue|Mediterranean Ave|Mediterranean;
    Baltic Avenue|Baltic Ave|Baltic; Electric Company|Electric Co; Water Works; Income Tax; Luxury Tax;
    Pennsylvania Railroad|Pennsylvania RR; B. & O. Railroad|BO Railroad|B and O RR|BO RR|Baltimore and Ohio Railroad|B and O;
    Short Line|Short Line Railroad|Short Line RR; New York Avenue|New York Ave|New York; Illinois Avenue|Illinois Ave|Illinois;
    Marvin Gardens; Pennsylvania Avenue|Pennsylvania Ave; Atlantic Avenue|Atlantic Ave|Atlantic; Indiana Avenue|Indiana Ave|Indiana;
    Kentucky Avenue|Kentucky Ave|Kentucky; St. James Place|Saint James Place|St James; Tennessee Avenue|Tennessee Ave|Tennessee;
    Vermont Avenue|Vermont Ave|Vermont; Connecticut Avenue|Connecticut Ave|Connecticut; Oriental Avenue|Oriental Ave|Oriental;
    St. Charles Place|Saint Charles Place|St Charles; Virginia Avenue|Virginia Ave|Virginia; States Avenue|States Ave|States;
    Pacific Avenue|Pacific Ave|Pacific; North Carolina Avenue|North Carolina Ave|North Carolina|NC Ave; Ventnor Avenue|Ventnor Ave|Ventnor
  `),
  wildcard('Name a board or card game from our game shelf. Classic party games count too.', `
    Monopoly; Uno; Chess; Scrabble; Clue|Cluedo; Checkers|Draughts; The Game of Life|Life; Candy Land; Risk; Sorry!;
    Connect Four|Connect 4; Jenga; Battleship; Guess Who?; Operation; Twister; Pictionary; Cards Against Humanity|CAH;
    Catan|Settlers of Catan; Trivial Pursuit; Chutes and Ladders|Snakes and Ladders; Yahtzee; Go Fish; Poker; Blackjack|21;
    Solitaire|Klondike; Tic-Tac-Toe|Noughts and Crosses; Charades; Apples to Apples; Taboo; Trouble; Boggle; Mousetrap;
    Bingo; Mahjong|Mah Jongg; Dominoes; Backgammon; Othello|Reversi; Go|Baduk|Weiqi; Mancala; Chinese Checkers;
    Exploding Kittens; Codenames; Ticket to Ride; Pandemic; Carcassonne; Scattergories; Sequence; Skip-Bo; Phase 10|Phase Ten;
    Spades; Hearts; Crazy Eights|Crazy 8s; Old Maid; War; Rummy; Bridge|Contract Bridge; Cribbage; Euchre; Coup;
    Wingspan; Azul; Splendor; Dominion; Dixit; 7 Wonders|Seven Wonders; Sushi Go!; Love Letter; Hanabi; Patchwork; The Resistance; Skull; Bananagrams
  `),
]
