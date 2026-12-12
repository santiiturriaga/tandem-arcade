const tv = (prompt, lines) => ({
  theme: 'TV', prompt, answers: lines.trim().split(/\r?\n/)
})

export default [
  tv('Name a character in our Scranton file from the US version of The Office.', `
Michael Scott|Michael|Mike Scott|Prison Mike
Dwight Schrute|Dwight|Dwight K Schrute
Jim Halpert|Jim|James Halpert
Pam Beesly|Pam|Pam Halpert|Pamela Beesly
Kevin Malone|Kevin
Andy Bernard|Andy|Andrew Bernard|Nard Dog
Angela Martin|Angela
Stanley Hudson|Stanley
Creed Bratton|Creed
Ryan Howard|Ryan
Kelly Kapoor|Kelly
Toby Flenderson|Toby
Oscar Martinez|Oscar
Phyllis Vance|Phyllis|Phyllis Lapin
Meredith Palmer|Meredith
Darryl Philbin|Darryl
Jan Levinson|Jan|Jan Levinson Gould
Erin Hannon|Erin|Kelly Erin Hannon
Holly Flax|Holly
David Wallace|David|Wallace
Karen Filippelli|Karen
Robert California|Robert|Bob Kazamakis
Gabe Lewis|Gabe
Mose Schrute|Mose
Roy Anderson|Roy
Todd Packer|Packer|Todd
Bob Vance|Bob
Jo Bennett|Jo
Nellie Bertram|Nellie
Hank Tate|Hank
Charles Miner|Charles
Deangelo Vickers|Deangelo
Clark Green|Clark
Pete Miller|Pete|Plop
Cathy Simms|Cathy
Val Johnson|Val
Carol Stills|Carol
Isabel
Nate Nickerson|Nate
Vikram
Danny Cordray|Danny
`),
  tv('Name someone in our Friends address book, from the six friends to their dates and relatives.', `
Rachel Green|Rachel|Rachel Greene
Ross Geller|Ross
Chandler Bing|Chandler
Joey Tribbiani|Joey|Joseph Tribbiani
Monica Geller|Monica|Monica Bing
Phoebe Buffay|Phoebe
Gunther
Janice Litman-Goralnik|Janice|Janice Hosenstein|Janice Litman
Mike Hannigan|Mike
Richard Burke|Richard|Dr Burke
Carol Willick|Carol
Ben Geller|Ben
Emma Geller-Green|Emma
Susan Bunch|Susan
Emily Waltham|Emily
Ursula Buffay|Ursula
Jack Geller|Jack
Judy Geller|Judy
Frank Buffay Jr.|Frank Jr|Frank Junior
Estelle Leonard|Estelle
Tag Jones|Tag
David the scientist|David
Paolo
Julie
Charlie Wheeler|Charlie
Mona
Kathy
Joshua Burgin|Joshua
Jill Green|Jill|Jill Greene
Amy Green|Amy|Amy Greene
Mr. Heckles|Heckles
Ugly Naked Guy
Marcel
The Chick
The Duck
Barry Farber|Barry
Mindy Hunter|Mindy
Alice Knight|Alice|Alice Knight Buffay
Nora Bing|Nora|Nora Tyler Bing
Dr. Leonard Green|Leonard Green|Dr Green|Leonard Greene
Sandra Green|Sandra|Sandra Greene
Eddie Menuek|Eddie
Pete Becker|Pete
Elizabeth Stevens|Elizabeth
Paul Stevens|Paul
Gavin Mitchell|Gavin
Mr. Treeger|Treeger
Will Colbert|Will
`),
  tv('Name a Stranger Things character on our list from seasons 1 through 4.', `
Eleven|El|Jane Hopper|Jane Ives|Jane|011
Mike Wheeler|Mike|Michael Wheeler
Dustin Henderson|Dustin
Will Byers|Will|William Byers
Lucas Sinclair|Lucas
Max Mayfield|Max|Maxine|Maxine Mayfield
Steve Harrington|Steve
Jim Hopper|Hopper|Jim|Hop|Chief Hopper
Joyce Byers|Joyce
Eddie Munson|Eddie
Nancy Wheeler|Nancy
Jonathan Byers|Jonathan
Robin Buckley|Robin
Vecna|Henry Creel|One|001
Billy Hargrove|Billy
Erica Sinclair|Erica
Barbara Holland|Barb|Barbara|Barb Holland
Bob Newby|Bob
Murray Bauman|Murray
Dr. Martin Brenner|Brenner|Papa|Martin Brenner|Dr Brenner
Argyle
Alexei|Dr Alexei
Suzie Bingham|Suzie
Karen Wheeler|Karen
Ted Wheeler|Ted
Chrissy Cunningham|Chrissy
Jason Carver|Jason
Dr. Sam Owens|Owens|Sam Owens|Dr Owens
Holly Wheeler|Holly
Dart|D’Artagnan
Kali Prasad|Kali|Eight|008
Victor Creel|Victor
Dmitri Antonov|Dmitri|Enzo
Yuri Ismaylov|Yuri
Scott Clarke|Mr Clarke|Clarke
Benny Hammond|Benny
Terry Ives|Terry
Lonnie Byers|Lonnie
Claudia Henderson|Claudia
Fred Benson|Fred
Patrick McKinney|Patrick
Vickie
Tommy Hagan|Tommy|Tommy H
Carol Perkins|Carol
Keith
Flo|Florence
Officer Powell|Calvin Powell|Powell
Officer Callahan|Phil Callahan|Callahan
`),
  tv('Name a character in our Breaking Bad and Better Call Saul lineup.', `
Walter White|Walt|Walter|Heisenberg|Walt White
Jesse Pinkman|Jesse|Pinkman
Saul Goodman|Saul|Jimmy|Jimmy McGill|James McGill|Gene Takavic|Gene
Gus Fring|Gus|Gustavo Fring|Fring
Mike Ehrmantraut|Mike
Hank Schrader|Hank
Skyler White|Skyler|Skylar
Walter White Jr.|Walt Jr|Walter Jr|Flynn|Walt White Jr
Kim Wexler|Kim
Tuco Salamanca|Tuco
Marie Schrader|Marie
Hector Salamanca|Hector|Tio
Lalo Salamanca|Lalo|Eduardo Salamanca
Nacho Varga|Nacho|Ignacio Varga
Chuck McGill|Chuck|Charles McGill
Howard Hamlin|Howard
Todd Alquist|Todd
Jane Margolis|Jane
Badger|Brandon Mayhew
Skinny Pete
Huell Babineaux|Huell
Gale Boetticher|Gale
Lydia Rodarte-Quayle|Lydia
Holly White|Holly
Steve Gomez|Gomez|Gomie|Steven Gomez
Ted Beneke|Ted
Andrea Cantillo|Andrea
Brock Cantillo|Brock
Donald Margolis|Donald
Jack Welker|Uncle Jack|Jack
Combo|Christian Ortega
Krazy-8|Krazy Eight|Domingo Molina|Domingo
Don Eladio|Eladio|Eladio Vuente
Marco Salamanca
Leonel Salamanca|Leonel
Victor
Tyrus Kitt|Tyrus
Francesca Liddy|Francesca
Patrick Kuby|Kuby
Elliott Schwartz|Elliott
Gretchen Schwartz|Gretchen
Ed Galbraith|Ed|Vacuum guy
Cliff Main|Cliff|Clifford Main
Rich Schweikart|Rich
Betsy Kettleman|Betsy
Craig Kettleman|Craig
Werner Ziegler|Werner
Pryce|Daniel Wormald
Lawson
Bogdan Wolynetz|Bogdan
`),
  tv('Name an actor in our Game of Thrones cast list. Give the performer’s name.', `
Emilia Clarke|Clarke
Kit Harington|Harington
Peter Dinklage|Dinklage
Sophie Turner|Turner
Maisie Williams|Maisie
Jason Momoa|Momoa
Sean Bean|Bean
Lena Headey|Headey
Nikolaj Coster-Waldau|Coster Waldau|Nikolaj
Pedro Pascal|Pascal
Richard Madden|Madden
Gwendoline Christie|Christie
Natalie Dormer|Dormer
Charles Dance|Dance
Bella Ramsey|Ramsey
Isaac Hempstead Wright|Hempstead Wright
Alfie Allen|Alfie
Rory McCann|McCann
John Bradley|John Bradley West
Rose Leslie|Leslie
Iwan Rheon|Rheon
Jack Gleeson|Gleeson
Aidan Gillen|Gillen
Carice van Houten|Van Houten
Liam Cunningham|Cunningham
Jerome Flynn|Flynn
Michelle Fairley|Fairley
Nathalie Emmanuel|Emmanuel
Diana Rigg|Rigg
Kristofer Hivju|Hivju
Conleth Hill|Conleth
Joe Dempsie|Dempsie
Jacob Anderson|Raleigh Ritchie
Stephen Dillane|Dillane
Hafþór Júlíus Björnsson|Hafthor Bjornsson|Hafthor Julius Bjornsson|Thor Bjornsson
Indira Varma|Varma
Pilou Asbæk|Pilou
Jonathan Pryce|Pryce
Iain Glen|Glen
Harry Lloyd
Oona Chaplin|Chaplin
David Bradley
Natalia Tena|Tena
Tobias Menzies|Menzies
Thomas Brodie-Sangster|Brodie Sangster|Thomas Sangster
Max von Sydow|Von Sydow
Ian McShane|McShane
Ed Sheeran|Sheeran
`),

  tv('Name a US sitcom from our shelf of shows that debuted in the 1990s.', `
Friends
The Fresh Prince of Bel-Air|Fresh Prince
Frasier
Everybody Loves Raymond
Boy Meets World
Sabrina the Teenage Witch|Sabrina
Home Improvement
That ’70s Show|That Seventies Show
The King of Queens
Will & Grace
The Nanny
Martin
Step by Step
Dharma & Greg
3rd Rock from the Sun|Third Rock from the Sun
Mad About You
The Drew Carey Show|Drew Carey
Kenan & Kel
Sister, Sister
Moesha
The Wayans Bros.|Wayans Brothers
The Jamie Foxx Show|Jamie Foxx
Living Single
The Steve Harvey Show
The Hughleys
Hangin’ with Mr. Cooper|Hanging with Mr Cooper
Blossom
Clarissa Explains It All|Clarissa
The Adventures of Pete & Pete|Pete and Pete
Smart Guy
The Parent ’Hood
NewsRadio
Spin City
Just Shoot Me!
The Larry Sanders Show|Larry Sanders
Ellen
Caroline in the City
Dinosaurs
Wings
Becker
The John Larroquette Show
Two Guys, a Girl and a Pizza Place|Two Guys and a Girl
The Parkers
The Golden Palace
Veronica’s Closet
Suddenly Susan
Unhappily Ever After
Grace Under Fire
Herman’s Head
Get a Life
`),
  tv('Which US sitcom in our lineup had its first episode between 2000 and 2009?', `
The Office|The Office US|US Office
How I Met Your Mother|HIMYM
The Big Bang Theory|Big Bang|TBBT
Modern Family
Parks and Recreation|Parks and Rec
Two and a Half Men|2 and a Half Men
Malcolm in the Middle|Malcolm
Community
Scrubs
30 Rock|Thirty Rock
Arrested Development
It’s Always Sunny in Philadelphia|Always Sunny|IASIP|Its Always Sunny|Always Sunny in Philadelphia
Curb Your Enthusiasm|Curb
My Name Is Earl
Everybody Hates Chris
George Lopez|The George Lopez Show
Hannah Montana
iCarly
That’s So Raven
The Suite Life of Zack & Cody|Suite Life|Zack and Cody
Wizards of Waverly Place|Wizards
Drake & Josh
Lizzie McGuire
Zoey 101
Even Stevens
The Suite Life on Deck
Sonny with a Chance
The Middle
Cougar Town
Reba
According to Jim
8 Simple Rules|Eight Simple Rules|8 Simple Rules for Dating My Teenage Daughter
My Wife and Kids
Girlfriends
The Bernie Mac Show|Bernie Mac
The New Adventures of Old Christine|Old Christine
Rules of Engagement
What I Like About You
Joey
Yes, Dear
Grounded for Life
Still Standing
The Game
Hope & Faith
Quintuplets
The War at Home
Better Off Ted
Party Down
Reno 911!
`),
  tv('Pick a scripted series from our Netflix lineup that premiered on Netflix in the US.', `
Stranger Things
Wednesday
Squid Game
Bridgerton
The Witcher
The Crown
Orange Is the New Black|OITNB
The Queen’s Gambit
Ozark
Outer Banks|OBX
13 Reasons Why|Thirteen Reasons Why
House of Cards
The Umbrella Academy
Sex Education
Dahmer – Monster: The Jeffrey Dahmer Story|Dahmer|Monster
The Night Agent
Ginny & Georgia
Never Have I Ever
The Haunting of Hill House|Hill House
Heartstopper
One Piece|One Piece Live Action
BoJack Horseman|BoJack
Narcos
Narcos: Mexico
The Sandman
The Lincoln Lawyer
Emily in Paris
The Fall of the House of Usher|House of Usher
The Haunting of Bly Manor|Bly Manor
Midnight Mass
Dark
Lupin
All of Us Are Dead
Alice in Borderland
Sweet Home
Daredevil|Marvels Daredevil
Jessica Jones|Marvels Jessica Jones
Luke Cage|Marvels Luke Cage
Iron Fist|Marvels Iron Fist
The Punisher|Marvels The Punisher
The Defenders|Marvels The Defenders
The Diplomat
Beef
Baby Reindeer
Ripley
3 Body Problem|Three Body Problem
Unbreakable Kimmy Schmidt|Kimmy Schmidt
A Series of Unfortunate Events|Lemony Snickets A Series of Unfortunate Events|ASOUE
Lost in Space
Fuller House
Dead to Me
Grace and Frankie
Santa Clarita Diet
Mindhunter
Sense8|Sense Eight
Russian Doll
GLOW
The OA
Bloodline
Marco Polo
The Get Down
Master of None
`),
  tv('Name an HBO original series from our list, from comedies to crime dramas.', `
Game of Thrones|GOT
The Sopranos
The Last of Us|TLOU
Euphoria
House of the Dragon|HOTD
Succession
The Wire
The White Lotus
True Detective
Sex and the City|SATC
Westworld
Chernobyl
Barry
Curb Your Enthusiasm|Curb
Band of Brothers
Big Little Lies
True Blood
Silicon Valley
Veep
Entourage
The Penguin
Watchmen
The Leftovers
Six Feet Under
Boardwalk Empire
Deadwood
Girls
Insecure
Rome
Oz
The Pacific
Mare of Easttown
Sharp Objects
The Newsroom
The Night Of
The Righteous Gemstones
Eastbound & Down
The Larry Sanders Show|Larry Sanders
The Deuce
The Undoing
The Gilded Age
The Idol
The Outsider
Lovecraft Country
The Young Pope
His Dark Materials
The Rehearsal
How To with John Wilson
Last Week Tonight with John Oliver|Last Week Tonight|John Oliver
Real Time with Bill Maher|Real Time
Flight of the Conchords
The Comeback
Bored to Death
Vice Principals
Carnivàle
Treme
Looking
Generation Kill
`),
  tv('Name a reality competition in our lineup with a US edition. Give the show title.', `
Survivor
American Idol|Idol
The Voice
Big Brother
The Amazing Race|TAR
Dancing with the Stars|DWTS
America’s Got Talent|AGT
The Bachelor
The Bachelorette
The Masked Singer
RuPaul’s Drag Race|Drag Race|RPDR
MasterChef|MasterChef USA|MasterChef US
Hell’s Kitchen
The Challenge|Real World Road Rules Challenge
The Traitors|The Traitors US
America’s Next Top Model|ANTM
The X Factor|X Factor USA
So You Think You Can Dance|SYTYCD
Top Chef
Project Runway
The Circle|The Circle US
Too Hot to Handle|THTH
Love Island USA|Love Island|Love Island US
Squid Game: The Challenge
American Ninja Warrior|ANW
The Biggest Loser
The Apprentice
The Celebrity Apprentice
Chopped
Nailed It!
Cake Wars
Cupcake Wars
Iron Chef America
MasterChef Junior
The Great American Baking Show|The Great Holiday Baking Show
Next Level Chef
Top Chef Masters
The Great Food Truck Race
Making the Cut
Next in Fashion
Ink Master
Face Off
Forged in Fire
The Mole
Floor Is Lava
The Ultimate Fighter|TUF
America’s Best Dance Crew|ABDC
Last Comic Standing
The Sing-Off
Rock Star: INXS
RuPaul’s Drag Race All Stars|Drag Race All Stars
The Challenge: USA
Big Brother: Over the Top|BBOTT
Celebrity Big Brother|CBB
Perfect Match
The Trust: A Game of Greed|The Trust
`),
  tv('Name a Nickelodeon cartoon from our after-school lineup, including Nick Jr. shows.', `
SpongeBob SquarePants|SpongeBob
Rugrats
The Fairly OddParents
Avatar: The Last Airbender|Avatar|ATLA
Danny Phantom
Hey Arnold!
Dora the Explorer|Dora
The Adventures of Jimmy Neutron, Boy Genius|Jimmy Neutron|Jimmy Neutron Boy Genius
The Loud House
PAW Patrol
The Legend of Korra|Korra
The Wild Thornberrys
Rocko’s Modern Life|Rocko
CatDog
The Ren & Stimpy Show|Ren and Stimpy
Doug
Invader Zim
The Angry Beavers
Rocket Power
Aaahh!!! Real Monsters|Real Monsters
ChalkZone
My Life as a Teenage Robot|Teenage Robot
The Backyardigans
Go, Diego, Go!|Diego
Team Umizoomi
Bubble Guppies
Wonder Pets!
Max & Ruby
Little Bear
Oswald
As Told by Ginger
All Grown Up!
El Tigre: The Adventures of Manny Rivera|El Tigre
The Mighty B!
T.U.F.F. Puppy
Fanboy & Chum Chum
Breadwinners
Sanjay and Craig
Harvey Beaks
The Casagrandes
The Patrick Star Show
Kamp Koral: SpongeBob’s Under Years|Kamp Koral
The Penguins of Madagascar
Back at the Barnyard
Tak and the Power of Juju
The Adventures of Kid Danger|Kid Danger
KaBlam!
Catscratch
The X’s
`),
  tv('Name a character on our Springfield roll call from The Simpsons.', `
Homer Simpson|Homer|Homer J Simpson
Bart Simpson|Bart
Marge Simpson|Marge
Lisa Simpson|Lisa
Maggie Simpson|Maggie
Ned Flanders|Ned|Flanders
Mr. Burns|Burns|Montgomery Burns|Charles Montgomery Burns
Moe Szyslak|Moe
Milhouse Van Houten|Milhouse
Krusty the Clown|Krusty
Ralph Wiggum|Ralph
Abe Simpson|Grampa|Grandpa|Grandpa Simpson|Grampa Simpson|Abraham Simpson|Abe
Sideshow Bob|Bob|Robert Terwilliger
Apu Nahasapeemapetilon|Apu
Barney Gumble|Barney
Nelson Muntz|Nelson
Chief Wiggum|Clancy Wiggum|Chief Clancy Wiggum
Principal Skinner|Skinner|Seymour Skinner|Seymour
Waylon Smithers|Smithers
Comic Book Guy|Jeff Albertson
Santa’s Little Helper
Snowball II|Snowball 2|Snowball
Patty Bouvier|Patty
Selma Bouvier|Selma
Edna Krabappel|Edna|Mrs Krabappel
Dr. Hibbert|Hibbert|Julius Hibbert
Otto Mann|Otto
Lenny Leonard|Lenny
Carl Carlson|Carl
Groundskeeper Willie|Willie
Kang
Kodos
Fat Tony|Tony
Mayor Quimby|Quimby|Joe Quimby
Kent Brockman|Kent
Troy McClure|Troy
Dr. Nick Riviera|Dr Nick|Nick Riviera
Disco Stu
Hans Moleman|Moleman
Cletus Spuckler|Cletus
Martin Prince|Martin
Rod Flanders|Rod
Todd Flanders|Todd
Maude Flanders|Maude
Reverend Lovejoy|Lovejoy|Timothy Lovejoy
Helen Lovejoy|Helen
Sideshow Mel|Mel
Lyle Lanley
Lionel Hutz|Hutz
Rainier Wolfcastle|Wolfcastle
Duffman
Bumblebee Man
Itchy
Scratchy
Poochie
Jimbo Jones|Jimbo
Dolph Starbeam|Dolph
Kearney Zzyzwicz|Kearney
Gil Gunderson|Gil
Lunchlady Doris|Doris
`),
  tv('Name a performer from our Saturday Night Live cast list. Regular and featured players count.', `
Adam Sandler|Sandler
Will Ferrell|Ferrell
Eddie Murphy|Murphy
Pete Davidson|Davidson
Tina Fey|Fey
Amy Poehler|Poehler
Andy Samberg|Samberg
Kristen Wiig|Wiig
Kenan Thompson|Kenan
Bill Hader|Hader
Chris Farley|Farley
Chris Rock
Kate McKinnon|McKinnon
Seth Meyers|Meyers
John Belushi
Chevy Chase
Dan Aykroyd|Aykroyd
Jimmy Fallon|Fallon
Mike Myers|Myers
Maya Rudolph|Rudolph
Colin Jost|Jost
Michael Che
Jason Sudeikis|Sudeikis
Phil Hartman|Hartman
David Spade|Spade
Norm Macdonald|Norm
Bowen Yang
Cecily Strong
Aidy Bryant
Fred Armisen|Armisen
Rachel Dratch|Dratch
Sarah Silverman|Silverman
Robert Downey Jr.|Robert Downey|RDJ
Ben Stiller|Stiller
Julia Louis-Dreyfus
Tracy Morgan
Dana Carvey|Carvey
Rob Schneider|Schneider
Chris Kattan|Kattan
Molly Shannon
Ana Gasteyer
Darrell Hammond
Leslie Jones
Vanessa Bayer
Bobby Moynihan
Jay Pharoah
Beck Bennett
Kyle Mooney
Will Forte|Forte
Gilda Radner|Radner
Jane Curtin
Laraine Newman
Garrett Morris
Bill Murray|Murray
Martin Short
Billy Crystal
Joan Cusack
Damon Wayans
Jim Belushi
Laurie Metcalf
Jenny Slate
Tim Robinson
Sarah Sherman|Sarah Squirm
Chloe Fineman
Ego Nwodim
Heidi Gardner
Marcello Hernández
James Austin Johnson|JAJ
`),
  tv('Name a character from our Avatar: The Last Airbender cartoon lineup. Animals count.', `
Aang|Avatar Aang
Zuko|Prince Zuko|Fire Lord Zuko|Blue Spirit
Katara
Sokka
Toph Beifong|Toph|Blind Bandit
Iroh|Uncle Iroh|General Iroh|Dragon of the West
Appa
Momo
Azula|Princess Azula
Suki
Ozai|Fire Lord Ozai|Phoenix King
Ty Lee
Mai
Yue|Princess Yue
Roku|Avatar Roku
Kyoshi|Avatar Kyoshi
Bumi|King Bumi
Jet
Zhao|Admiral Zhao|Commander Zhao
Cabbage Merchant|Cabbage Man|Cabbage Guy
Hakoda|Chief Hakoda
Pakku|Master Pakku
Hama
Long Feng
Joo Dee
Koh|Koh the Face Stealer|Face Stealer
Guru Pathik|Pathik
Combustion Man|Sparky Sparky Boom Man
Piandao|Master Piandao|Sokka’s Master|Swordmaster Piandao
Jeong Jeong|Deserter
Ursa|Princess Ursa
Kya
Gran Gran|Kanna
Teo
The Mechanist|Teo’s Dad
Foaming Mouth Guy|Foaming at the Mouth Guy
Smellerbee
Longshot
The Duke
Pipsqueak
Haru
The Boulder
Xin Fu
Bosco|Bear Bosco
Hei Bai
Wan Shi Tong|Library Spirit
Fang|Roku’s Dragon
June
Nyla|June’s Shirshu
`),
  tv('Name someone in our SpongeBob SquarePants cast of characters. Pets count.', `
SpongeBob SquarePants|SpongeBob
Patrick Star|Patrick
Squidward Tentacles|Squidward
Mr. Krabs|Eugene Krabs|Eugene H Krabs|Mister Krabs|Krabs
Sandy Cheeks|Sandy
Gary the Snail|Gary|Gary Wilson Jr
Sheldon J. Plankton|Plankton|Sheldon Plankton|Sheldon
Mrs. Puff|Miss Puff
Pearl Krabs|Pearl
Karen Plankton|Karen|Computer Wife
Mermaid Man
Barnacle Boy|Barnacle Man
Larry the Lobster|Larry
Flying Dutchman|Dutchman
Squilliam Fancyson|Squilliam
Patchy the Pirate|Patchy
King Neptune|Neptune
Bubble Bass
Man Ray
Dirty Bubble
Fred|My Leg Guy
DoodleBob
Bubble Buddy
Perch Perkins|Perch
Potty the Parrot|Potty
Grandma SquarePants|Grandma|SpongeBob’s Grandma
Harold SquarePants|SpongeBob’s Dad
Margaret SquarePants|SpongeBob’s Mom
Flatts the Flounder|Flatts|Flats
Old Man Jenkins|Jenkins
The Hash-Slinging Slasher|Hash Slinging Slasher Guy
Squilvia
Mrs. Tentacles|Squidward’s Mom
Spot|Plankton’s Pet
Mystery|Mystery the Seahorse
Kevin the Sea Cucumber|Kevin
The Alaskan Bull Worm|Bull Worm
`),
  tv('Name a Brooklyn Nine-Nine character on our list, from the precinct or beyond.', `
Jake Peralta|Jake|Peralta|Jacob Peralta
Raymond Holt|Holt|Ray Holt|Captain Holt|Captain Raymond Holt|Captain Ray Holt
Amy Santiago|Amy|Santiago
Rosa Diaz|Rosa|Diaz
Terry Jeffords|Terry|Jeffords|Sergeant Jeffords|Terrence Jeffords
Charles Boyle|Charles|Boyle
Gina Linetti|Gina|Linetti
Norm Scully|Scully|Norman Scully
Michael Hitchcock|Hitchcock
Doug Judy|Pontiac Bandit|Doug
Cheddar|Cheddar Holt
Kevin Cozner|Kevin|Dr Kevin Cozner|Professor Cozner
Adrian Pimento|Pimento|Adrian
Madeline Wuntch|Wuntch|Deputy Chief Wuntch
The Vulture|Keith Pembroke|Pembroke
Trudy Judy|Trudy
Bill Hummertrout|Bill|Bill the Boyle Lookalike
Caleb Bankston|Caleb|Caleb the Cannibal
Sharon Jeffords|Sharon
Cagney Jeffords|Cagney
Lacey Jeffords|Lacey
Ava Jeffords|Ava
Nikolaj Boyle|Nikolaj|Nikolai
Genevieve Mirren-Carter|Genevieve
Roger Peralta|Roger|Jake’s Dad
Karen Peralta|Karen|Jake’s Mom
Sophia Perez|Sophia
Teddy Wells|Teddy|Teddy Ramos
Marcus|Holt’s Nephew
Gintars|Gintars Irbe
Captain Kim|Julie Kim
Captain Dozerman|Seth Dozerman|Dozerman
CJ|Captain Stentley|Jason Stentley
Melanie Hawkins|Hawkins|Lt Hawkins
Laverne Holt|Judge Holt|Holt’s mother
`),
]
