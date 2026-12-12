const topic = (prompt, answers) => ({theme: 'Gaming', prompt, answers: answers.trim().split(/\s*;\s*/)})

function zeldaGames(prompt, titles) {
  const question = topic(prompt, titles)
  question.answers = question.answers.map(entry => {
    const title = entry.split('|')[0]
    if (title === 'The Legend of Zelda' || title.startsWith('Zelda II')) return entry
    return entry + '|The Legend of Zelda: ' + title + '|Zelda ' + title
  })
  return question
}

export default [
  topic('Name one of the original 151 Pokémon in the Kanto Pokédex.', `
    Pikachu; Charizard; Bulbasaur; Squirtle; Charmander; Mewtwo; Eevee; Snorlax; Jigglypuff; Mew;
    Psyduck; Gengar; Blastoise; Magikarp; Meowth; Venusaur; Onix; Ditto; Gyarados; Dragonite;
    Vaporeon; Raichu; Pidgey; Rattata; Butterfree; Lapras; Machamp; Jolteon; Flareon; Caterpie;
    Charmeleon; Ivysaur; Wartortle; Zapdos; Articuno; Moltres; Abra; Alakazam; Cubone; Slowpoke;
    Geodude; Vulpix; Ninetales; Zubat; Weedle; Ekans; Oddish; Growlithe; Arcanine; Clefairy;
    Diglett; Dugtrio; Mr. Mime; Jynx; Dratini; Scyther; Muk; Koffing; Weezing;
    Tentacool; Bellsprout; Pidgeotto; Pidgeot; Beedrill; Metapod; Kakuna; Machop; Machoke; Magmar;
    Electabuzz; Hitmonlee; Hitmonchan; Rhyhorn; Rhydon; Dragonair; Farfetch’d; Chansey; Kangaskhan; Tauros;
    Golem; Graveler; Kadabra; Golbat; Sandshrew; Sandslash; Haunter; Gastly; Arbok; Exeggutor;
    Exeggcute; Aerodactyl; Staryu; Starmie; Krabby; Kingler; Voltorb; Electrode; Paras; Parasect;
    Clefable; Wigglytuff; Raticate; Spearow; Fearow; Nidoran (female)|Female Nidoran|Nidoran F|Nidoran;
    Nidoran (male)|Male Nidoran|Nidoran M; Nidorina; Nidorino; Nidoking; Nidoqueen;
    Poliwag; Poliwhirl; Poliwrath; Golduck; Slowbro; Mankey; Primeape; Gloom; Vileplume; Drowzee;
    Hypno; Seel; Dewgong; Goldeen; Seaking; Shellder; Cloyster; Grimer; Marowak; Porygon;
    Kabuto; Kabutops; Omanyte; Omastar; Venonat; Venomoth; Tangela; Magnemite; Magneton; Pinsir; Persian; Ponyta; Rapidash;
    Doduo; Dodrio; Lickitung; Horsea; Seadra; Weepinbell; Victreebel; Tentacruel
  `),
  topic('Name an enchantment in Minecraft Java Edition 1.21.', `
    Sharpness; Mending; Unbreaking; Fortune; Protection; Silk Touch; Efficiency; Fire Aspect; Knockback;
    Power; Infinity; Looting; Feather Falling; Thorns; Flame; Smite; Fire Protection; Frost Walker;
    Respiration; Aqua Affinity; Punch; Riptide; Blast Protection; Depth Strider; Luck of the Sea;
    Curse of Vanishing|Vanishing; Curse of Binding|Binding; Bane of Arthropods|Bane; Loyalty; Channeling;
    Multishot; Piercing; Quick Charge; Projectile Protection; Soul Speed; Swift Sneak; Lure; Impaling;
    Sweeping Edge|Sweeping; Wind Burst; Density; Breach
  `),
  topic('Name a Roblox experience from our list of 100+ hits and older classics.', `
    Adopt Me; Brookhaven RP|Brookhaven; Blox Fruits|Blox Fruit; Dress to Impress|DTI; Grow a Garden|GAG;
    Steal a Brainrot|SAB; Murder Mystery 2|MM2; Doors; Jailbreak; MeepCity; Welcome to Bloxburg|Bloxburg;
    Piggy; Tower of Hell|TOH; Arsenal; Natural Disaster Survival|NDS; Pet Simulator X|PSX; BedWars;
    99 Nights in the Forest|99 Nights; Bee Swarm Simulator|BSS; Fisch; Rainbow Friends; Blade Ball;
    The Strongest Battlegrounds|TSB; Royale High; Rivals; Forsaken; Work at a Pizza Place|Pizza Place;
    Pet Simulator 99|PS99; Evade; Dandy’s World; Build a Boat for Treasure|Build a Boat|BABFT; Da Hood;
    Flee the Facility|FTF; Theme Park Tycoon 2|TPT2; Phantom Forces; Shindo Life|Shinobi Life 2;
    Anime Adventures; Tower Defense Simulator|TDS; Slap Battles; Super Golf; Epic Minigames; The Mimic;
    Murderers vs Sheriffs Duels; Break In|Break In Story; Break In 2; Hide and Seek Extreme; Speed Run 4;
    Lumber Tycoon 2|LT2; Catalog Avatar Creator|CAC; Blue Lock Rivals; King Legacy; All Star Tower Defense|ASTD;
    Pressure; A Dusty Trip; Dead Rails; Toilet Tower Defense|TTD; Survive the Killer; The Floor Is Lava;
    Car Crushers 2; SharkBite; SharkBite 2; Mad City; Prison Life; Restaurant Tycoon 2; Fishing Simulator;
    Factory Simulator; Islands|Skyblock; Pet Simulator; Ninja Legends; Muscle Legends; Anime Fighting Simulator;
    Combat Warriors; Jujutsu Shenanigans; Football Fusion 2; Basketball Legends; Volleyball Legends|Haikyuu Legends;
    Creatures of Sonaria; Dragon Adventures; Warrior Cats Ultimate Edition|WCUE; Horse Life; Berry Avenue|Berry Avenue RP;
    Livetopia; Club Roblox; Fashion Famous|Fashion Frenzy; Fashion Klossette; The Normal Elevator; Flood Escape;
    Flood Escape 2; Survive and Kill the Killers in Area 51; Super Doomspire; The Wild West; Entry Point;
    Regretevator; Item Asylum; Survive the Disasters; Super Bomb Survival; Sword Fights on the Heights;
    Crossroads; Doomspire Brickbattle; Make a Cake|Make a Cake Back for Seconds; Get a Snack at 4 AM|GASA4
  `),
  topic('Name a Stardew Valley villager with a friendship meter as of version 1.6.', `
    Abigail; Sebastian; Shane; Leah; Haley; Alex; Sam; Penny; Emily; Harvey; Maru; Elliott|Elliot;
    Linus; Lewis|Mayor Lewis; Robin; Pierre; Wizard|Rasmodius|M Rasmodius; Krobus; Marnie; Pam;
    Clint; Willy; Gus; Caroline; George; Evelyn; Demetrius; Jodi; Kent; Vincent; Jas; Dwarf; Leo; Sandy
  `),
  topic('Name an animal species you can have as a neighbor in Animal Crossing New Horizons.', `
    Cat; Dog; Rabbit|Bunny; Bear; Cub|Bear cub|Baby bear; Wolf; Frog; Duck; Deer; Squirrel; Penguin;
    Elephant; Bird; Octopus; Horse; Goat; Sheep; Mouse; Cow; Bull; Pig; Gorilla; Monkey; Tiger; Lion;
    Eagle; Chicken; Hamster; Kangaroo; Koala; Alligator|Gator|Crocodile; Ostrich; Rhino|Rhinoceros;
    Hippo|Hippopotamus; Anteater
  `),
  topic('Name a Mario Kart 8 Deluxe Grand Prix cup, including the Booster Course Pass.', `
    Mushroom Cup|Mushroom; Flower Cup|Flower; Star Cup|Star; Special Cup|Special; Shell Cup|Shell;
    Banana Cup|Banana; Leaf Cup|Leaf; Lightning Cup|Lightning; Egg Cup|Egg; Triforce Cup|Triforce;
    Bell Cup|Bell; Crossing Cup|Crossing|Animal Crossing; Golden Dash Cup|Golden Dash; Lucky Cat Cup|Lucky Cat;
    Turnip Cup|Turnip; Cherry Cup|Cherry; Boomerang Cup|Boomerang; Feather Cup|Feather; Moon Cup|Moon;
    Rock Cup|Rock; Spiny Cup|Spiny|Blue Shell; Fruit Cup|Fruit; Acorn Cup|Acorn; Propeller Cup|Propeller
  `),
  topic('Name a fighter on the Super Smash Bros. Ultimate roster, including DLC.', `
    Mario; Link; Kirby; Pikachu; Donkey Kong|DK; Luigi; Sonic; Yoshi; Bowser; Peach; Samus; Fox|Fox McCloud;
    Steve|Alex|Zombie|Enderman; Captain Falcon|Falcon; Jigglypuff; Zelda; Ness; Mewtwo; Wario; Snake|Solid Snake;
    Sephiroth; Cloud|Cloud Strife; Sora; Joker; Pac-Man; Mega Man; Ganondorf|Ganon; Little Mac; Isabelle;
    Pokémon Trainer|Squirtle|Ivysaur|Charizard; Marth; Ike; Ryu; Ken|Ken Masters; Diddy Kong; King K. Rool|K Rool;
    King Dedede|Dedede; Meta Knight; Villager; Pichu; Inkling; Pit; Dark Pit; Sheik; Dr. Mario|Doctor Mario;
    Young Link; Toon Link; Daisy; Bowser Jr.|Bowser Junior|Larry|Roy Koopa|Wendy|Iggy|Lemmy|Ludwig|Morton;
    Banjo & Kazooie|Banjo Kazooie|Banjo|Kazooie; Falco|Falco Lombardi; Wolf|Wolf O’Donnell; Lucario; Greninja;
    Incineroar; Ridley; Kazuya|Kazuya Mishima; Pyra / Mythra|Pyra|Mythra|Pyra and Mythra; Shulk;
    Bayonetta; Rosalina & Luma|Rosalina|Luma; Olimar|Alph; Wii Fit Trainer; Ice Climbers|Popo|Nana;
    Mr. Game & Watch|Game and Watch|Game Watch; R.O.B.|Robotic Operating Buddy; Piranha Plant; Zero Suit Samus|ZSS;
    Dark Samus; Lucas; Roy; Robin; Lucina; Palutena; Corrin; Byleth; Chrom; Richter|Richter Belmont;
    Simon|Simon Belmont; Terry|Terry Bogard; Hero; Min Min; Duck Hunt|Duck Hunt Duo|Duck Hunt Dog;
    Mii Brawler|Brawler; Mii Gunner|Gunner; Mii Swordfighter|Swordfighter
  `),
  topic('Name a hero who was playable in the original Overwatch before Overwatch 2.', `
    Tracer; Mercy; D.Va; Genji; Widowmaker; Reaper; Hanzo; Soldier 76|Soldier|76; Reinhardt|Rein; Winston;
    Cassidy|Cole Cassidy|McCree|Jesse McCree; Bastion; Junkrat; Roadhog|Hog; Mei; Lúcio; Sombra; Ana;
    Zenyatta|Zen; Pharah; Zarya; Doomfist; Moira; Ashe; Brigitte|Brig; Torbjörn|Torb; Symmetra|Sym;
    Wrecking Ball|Hammond|Ball; Orisa; Sigma; Baptiste|Bap; Echo
  `),
  topic('Name a Valorant agent released by the end of 2024.', `
    Jett; Sage; Reyna; Phoenix; Omen; Raze; Sova; Viper; Cypher; Brimstone|Brim; Killjoy|KJ; Neon; Yoru;
    Chamber; Gekko; Skye; Iso; Clove; Fade; KAY/O; Breach; Astra; Deadlock; Harbor|Harbour; Vyse
  `),
  topic('Name a playable Apex Legends character on PC or console by the end of 2024.', `
    Wraith; Pathfinder|Path; Octane; Bloodhound; Lifeline; Bangalore|Bang; Gibraltar|Gibby; Mirage; Revenant|Rev;
    Caustic; Loba; Wattson; Valkyrie|Valk; Horizon; Crypto; Fuse; Ash; Seer; Rampart; Mad Maggie|Maggie;
    Newcastle; Catalyst; Conduit; Vantage; Ballistic; Alter
  `),
  topic('Name a location labeled on the Fortnite Battle Royale map during Chapter 1, Seasons 1 to X.', `
    Tilted Towers|Tilted; Pleasant Park|Pleasant; Retail Row|Retail; Loot Lake; Dusty Depot; Dusty Divot;
    Salty Springs|Salty; Tomato Town; Greasy Grove|Greasy; Fatal Fields|Fatal; Moisty Mire; Wailing Woods;
    Lazy Links; Paradise Palms|Paradise; Anarchy Acres; Snobby Shores; Shifty Shafts; Risky Reels;
    Haunted Hills; Junk Junction; Flush Factory; Lonely Lodge; Lucky Landing; Polar Peak; Frosty Flights;
    Happy Hamlet; Tomato Temple; Lazy Lagoon; Sunny Steps; The Block; Neo Tilted; Mega Mall; Pressure Plant;
    Leaky Lake; Tilted Town; Gotham City|Gotham; Starry Suburbs; Moisty Palms; Pandora
  `),
  topic('Name a room or area labeled on The Skeld, MIRA HQ or Polus in Among Us.', `
    Electrical; Cafeteria|Cafe; MedBay|Medical Bay; Admin; Security; Reactor; Storage; Navigation|Nav;
    Weapons; Shields; Communications|Comms; O2|Oxygen; Upper Engine; Lower Engine; Laboratory|Lab;
    Office; Specimen Room|Specimen; Decontamination|Decon; Dropship; Greenhouse; Balcony; Launchpad;
    Locker Room; Boiler Room; Outside
  `),
  topic('Name a game built into the 2016 NES Classic Edition in the US.', `
    Super Mario Bros.|Super Mario Brothers|Super Mario Bros 1|SMB; The Legend of Zelda|Zelda|Zelda 1;
    Donkey Kong|DK; Pac-Man; Super Mario Bros. 3|Super Mario Brothers 3|SMB3; Metroid; Super Mario Bros. 2|Super Mario Brothers 2|SMB2;
    Kirby’s Adventure|Kirby; Mario Bros.|Mario Brothers; Dr. Mario|Doctor Mario; Castlevania; Mega Man 2|Mega Man II;
    Final Fantasy|Final Fantasy 1; Punch-Out!! Featuring Mr. Dream|Punch Out|Punch Out Featuring Mister Dream;
    Zelda II The Adventure of Link|Zelda 2|Zelda II|Adventure of Link; Galaga; Donkey Kong Jr.|Donkey Kong Junior|DK Jr;
    Ninja Gaiden; Excitebike; Ice Climber; Bubble Bobble; Double Dragon II The Revenge|Double Dragon 2|Double Dragon II;
    Ghosts ’n Goblins|Ghosts and Goblins; Super C|Super Contra; Gradius; Castlevania II Simon’s Quest|Castlevania 2|Castlevania II|Simon's Quest;
    Tecmo Bowl; Balloon Fight; StarTropics; Kid Icarus
  `),
  topic('Name one of the 15 numbered courses in Super Mario 64. Use its name, not its number.', `
    Bob-omb Battlefield|Bobomb Battlefield|Bomb Omb Battlefield|BoB; Whomp’s Fortress|Whomp Fortress|WF;
    Cool, Cool Mountain|Cool Mountain|CCM; Jolly Roger Bay|JRB; Rainbow Ride|RR;
    Tick Tock Clock|TTC; Big Boo’s Haunt|Big Boo Haunt|BBH; Lethal Lava Land|LLL;
    Shifting Sand Land|SSL; Hazy Maze Cave|HMC; Dire, Dire Docks|Dire Docks|DDD;
    Wet-Dry World|WDW; Snowman’s Land|Snowman Land|SL; Tiny-Huge Island|THI; Tall, Tall Mountain|Tall Mountain|TTM
  `),
  topic('Name a mob in our Minecraft Java 1.21 survival lineup. Use its adult name.', `
    Creeper|Charged Creeper; Zombie|Baby Zombie; Enderman|Endermen; Skeleton; Spider; Pig; Cow; Sheep;
    Chicken; Villager|Baby Villager; Ender Dragon|Dragon; Wolf|Dog; Wither; Iron Golem; Warden;
    Horse; Cat; Slime; Ghast; Blaze; Piglin; Zombie Villager; Witch; Bee; Axolotl; Squid;
    Drowned; Pillager; Panda; Fox; Mooshroom|Mushroom Cow; Wither Skeleton; Rabbit|Bunny;
    Zombified Piglin|Zombie Pigman|Zombie Pigmen; Bat; Magma Cube; Guardian; Elder Guardian;
    Shulker; Phantom; Cave Spider; Silverfish; Dolphin; Turtle|Sea Turtle; Parrot; Llama;
    Frog; Goat; Ocelot; Polar Bear; Snow Golem|Snowman; Allay; Sniffer; Camel; Armadillo;
    Breeze; Bogged; Hoglin; Strider; Ravager; Vindicator; Evoker; Vex; Wandering Trader|Trader;
    Donkey; Mule; Glow Squid; Pufferfish; Salmon; Cod; Tropical Fish|Clownfish; Husk; Stray;
    Endermite; Piglin Brute; Skeleton Horse; Tadpole; Zoglin; Trader Llama
  `),
  zeldaGames('Name a mainline Legend of Zelda game through Echoes of Wisdom. Remakes share a spot.', `
    Breath of the Wild|BOTW|Zelda BOTW; Tears of the Kingdom|TOTK|Zelda TOTK; Ocarina of Time|OOT|Ocarina of Time 3D;
    Majora’s Mask|MM|Majoras Mask 3D; Twilight Princess|TP|Twilight Princess HD; The Wind Waker|Wind Waker HD|WW|TWW;
    A Link to the Past|Link to the Past|ALTTP|LTTP; Skyward Sword|SS|Skyward Sword HD;
    Link’s Awakening|LA|Links Awakening DX; The Legend of Zelda|Zelda|Zelda 1|Legend of Zelda 1;
    Echoes of Wisdom|EOW; The Minish Cap|MC|TMC; A Link Between Worlds|Link Between Worlds|ALBW;
    Zelda II: The Adventure of Link|Zelda II|Zelda 2|Adventure of Link|Zelda 2 The Adventure of Link;
    Phantom Hourglass|PH; Spirit Tracks|ST; Oracle of Seasons|OOS; Oracle of Ages|OOA;
    Four Swords|4 Swords|FS|Four Swords Anniversary Edition; Four Swords Adventures|4 Swords Adventures|FSA;
    Tri Force Heroes|TFH
  `),
]
