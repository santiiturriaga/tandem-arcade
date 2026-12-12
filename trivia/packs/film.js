const movies = (prompt, titles) => ({
  theme: 'Movies', prompt, answers: titles.trim().split(/\r?\n/)
})

export default [
  movies('Name a romantic comedy from the 1990s or 2000s in our collection.', `
Pretty Woman
10 Things I Hate About You|Ten Things I Hate About You
How to Lose a Guy in 10 Days|How to Lose a Guy in Ten Days
The Proposal
Notting Hill
Love Actually
Clueless
13 Going on 30|Thirteen Going on Thirty|Suddenly 30
The Holiday
Sleepless in Seattle
Bridget Jones’s Diary|Bridget Jones Diary
50 First Dates|Fifty First Dates
You’ve Got Mail
My Best Friend’s Wedding
The Wedding Singer
She’s the Man
My Big Fat Greek Wedding
The Princess Diaries 2: Royal Engagement|Princess Diaries 2
27 Dresses|Twenty Seven Dresses
The Wedding Planner
Never Been Kissed
Runaway Bride
She’s All That
The Wedding Date
Hitch
The 40-Year-Old Virgin|The Forty Year Old Virgin
There’s Something About Mary
While You Were Sleeping
The Break-Up
(500) Days of Summer|Five Hundred Days of Summer
Sweet Home Alabama
Forgetting Sarah Marshall
The Ugly Truth
Knocked Up
Just Like Heaven
Definitely, Maybe
Two Weeks Notice
Made of Honor|Made of Honour
What Happens in Vegas
The Perfect Man
Music and Lyrics
The Prince & Me|The Prince and Me
French Kiss
Four Weddings and a Funeral|4 Weddings and a Funeral
The Truth About Cats & Dogs
He’s Just Not That Into You
Win a Date with Tad Hamilton!
Picture Perfect
The American President
Only You
Return to Me
Fools Rush In
Serendipity
The Best Man
Brown Sugar
Boomerang
Deliver Us from Eva
Something’s Gotta Give
It’s Complicated
Just Friends
Two Can Play That Game
Bridget Jones: The Edge of Reason|Bridget Jones 2
Kate & Leopold
Must Love Dogs
Down with Love
`),
  movies('Name a Pixar feature film released through 2024.', `
Toy Story|Toy Story 1
Finding Nemo
Cars|Cars 1
Inside Out|Inside Out 1
Up
The Incredibles|Incredibles 1
Ratatouille
Monsters, Inc.|Monsters Incorporated
WALL-E
Toy Story 2
Coco
Toy Story 3
Inside Out 2
Finding Dory
Cars 2
Toy Story 4
A Bug’s Life|Bugs Life
Soul
Brave
Incredibles 2
Monsters University|Monsters U
Luca
Turning Red
Cars 3
Elemental
Onward
The Good Dinosaur
Lightyear
`),
  movies('Name a Marvel Cinematic Universe movie from Phases 1 through 4.', `
The Avengers|Avengers Assemble|Marvel's The Avengers|Avengers 1
Iron Man|Iron Man 1
Avengers: Endgame|Endgame
Avengers: Infinity War|Infinity War
Black Panther|Black Panther 1
Thor|Thor 1
Spider-Man: No Way Home|No Way Home
Guardians of the Galaxy|GOTG|Guardians of the Galaxy 1
Captain America: The First Avenger|The First Avenger|Captain America 1|Captain America
Doctor Strange|Dr Strange
Avengers: Age of Ultron|Age of Ultron|Avengers 2
Captain America: Civil War|Civil War|Captain America 3
Thor: Ragnarok|Ragnarok|Thor 3
Iron Man 2
Spider-Man: Homecoming|Homecoming
Ant-Man|Ant Man 1
Captain Marvel
Iron Man 3
Black Widow
Captain America: The Winter Soldier|Winter Soldier|Captain America 2
Black Panther: Wakanda Forever|Wakanda Forever|Black Panther 2
Spider-Man: Far From Home|Far From Home
Guardians of the Galaxy Vol. 2|Guardians of the Galaxy 2|GOTG 2
Thor: Love and Thunder|Love and Thunder|Thor 4
Doctor Strange in the Multiverse of Madness|Multiverse of Madness|Doctor Strange 2|Dr Strange 2
Shang-Chi and the Legend of the Ten Rings|Shang Chi|Legend of the Ten Rings
The Incredible Hulk|Incredible Hulk 2008
Eternals
Thor: The Dark World|Dark World|Thor 2
Ant-Man and the Wasp|Ant Man 2
`),
  movies('Name a James Bond movie in the official 25-film Eon series.', `
Skyfall
Casino Royale
Goldfinger
No Time to Die
GoldenEye
Dr. No|Doctor No
Spectre
From Russia with Love
Quantum of Solace
Die Another Day
The Spy Who Loved Me
Live and Let Die
Tomorrow Never Dies
Diamonds Are Forever
Thunderball
Octopussy
Moonraker
You Only Live Twice
The World Is Not Enough
The Man with the Golden Gun
A View to a Kill
On Her Majesty’s Secret Service|OHMSS
For Your Eyes Only
Licence to Kill|License to Kill
The Living Daylights
`),
  movies('Name a Best Picture Oscar winner for a film year from 1990 to 2024.', `
Titanic
Forrest Gump
Oppenheimer
Gladiator
The Lord of the Rings: The Return of the King|Return of the King|LOTR Return of the King|LOTR 3
Parasite
Everything Everywhere All at Once|EEAAO
Schindler’s List
The Silence of the Lambs|Silence of Lambs
The Departed
No Country for Old Men
Braveheart
Anora
A Beautiful Mind
Slumdog Millionaire
Moonlight
American Beauty
The Shape of Water
Green Book
Chicago
12 Years a Slave|Twelve Years a Slave
The King’s Speech
Birdman or (The Unexpected Virtue of Ignorance)|Birdman
Dances with Wolves
The Hurt Locker
Unforgiven
CODA
Spotlight
Shakespeare in Love
Million Dollar Baby
Argo
Nomadland
Crash
The English Patient
The Artist
`),
  movies('Name a feature film Steven Spielberg directed from 1971 through 2022.', `
Jurassic Park|Jurassic Park 1
Jaws
E.T. the Extra-Terrestrial|ET|The Extra Terrestrial
Raiders of the Lost Ark|Indiana Jones and the Raiders of the Lost Ark|Indiana Jones 1|Indiana Jones
Saving Private Ryan
Schindler’s List
Indiana Jones and the Temple of Doom|Temple of Doom|Indiana Jones 2
Catch Me If You Can
Indiana Jones and the Last Crusade|Last Crusade|Indiana Jones 3
Ready Player One|Ready Player 1
Close Encounters of the Third Kind|Close Encounters
The Lost World: Jurassic Park|The Lost World|Jurassic Park 2|Jurassic Park The Lost World
Hook
War of the Worlds
Minority Report
Indiana Jones and the Kingdom of the Crystal Skull|Kingdom of the Crystal Skull|Indiana Jones 4
The Terminal
The Color Purple|The Colour Purple
West Side Story
Lincoln
A.I. Artificial Intelligence|AI|Artificial Intelligence
The Adventures of Tintin|Tintin|The Adventures of Tintin The Secret of the Unicorn
The BFG
The Fabelmans
Bridge of Spies
War Horse
Munich
Duel
Empire of the Sun
The Post
Amistad
1941
Always
The Sugarland Express
`),
  movies('Name a non-documentary feature with Leonardo DiCaprio in the cast through 2025.', `
Titanic
Inception
The Wolf of Wall Street|Wolf of Wall St
The Revenant
Shutter Island
The Great Gatsby|Great Gatsby 2013
Catch Me If You Can
Django Unchained|Django
The Departed
Romeo + Juliet|Romeo and Juliet|William Shakespeare's Romeo and Juliet
Once Upon a Time in Hollywood|Once Upon a Time in Hollywood 2019
Don’t Look Up
Killers of the Flower Moon
One Battle After Another
Blood Diamond
The Aviator
Gangs of New York|Gangs of NY
What’s Eating Gilbert Grape|Gilbert Grape
The Beach
The Basketball Diaries
The Man in the Iron Mask
Revolutionary Road
J. Edgar
Body of Lies
This Boy’s Life
The Quick and the Dead
Marvin’s Room
Critters 3|Critters III
Total Eclipse
Celebrity
Don’s Plum
`),
  movies('Name a non-documentary feature with Tom Hanks acting or voicing a role from 1980 to 2009.', `
Forrest Gump
Cast Away
Toy Story|Toy Story 1
Saving Private Ryan
The Green Mile
Big
The Polar Express
Apollo 13|Apollo Thirteen
Catch Me If You Can
The Terminal
Sleepless in Seattle
You’ve Got Mail
Toy Story 2
The Da Vinci Code
Philadelphia
A League of Their Own
Splash
Turner & Hooch
Angels & Demons
The Money Pit
Road to Perdition
Cars
The Simpsons Movie
The ’Burbs|Burbs
That Thing You Do!
Charlie Wilson’s War
Joe Versus the Volcano|Joe vs the Volcano
The Ladykillers
Bachelor Party
Dragnet
Radio Flyer
The Bonfire of the Vanities
Punchline
The Great Buck Howard
Volunteers
Nothing in Common
The Man with One Red Shoe
He Knows You’re Alone
Every Time We Say Goodbye
Elvis Has Left the Building
`),
  movies('From rom-coms to thrillers, name a non-documentary feature with Julia Roberts through 2025. Voice roles count.', `
Pretty Woman
Notting Hill
My Best Friend’s Wedding
Runaway Bride
Erin Brockovich
Ocean’s Eleven|Oceans 11
Eat Pray Love
Steel Magnolias
Wonder
Hook
Ticket to Paradise
The Pelican Brief
Sleeping with the Enemy
Leave the World Behind
Ocean’s Twelve|Oceans 12
Mona Lisa Smile
Stepmom
Closer
Valentine’s Day
Mystic Pizza
Mirror Mirror
Flatliners
Charlotte’s Web
America’s Sweethearts
Mother’s Day
Money Monster
The Mexican
Conspiracy Theory
August: Osage County
Larry Crowne
Smurfs: The Lost Village|Smurfs 3
After the Hunt
Charlie Wilson’s War
Dying Young
Duplicity
Secret in Their Eyes
The Ant Bully
Ben Is Back
I Love Trouble
Something to Talk About
Mary Reilly
Michael Collins
Everyone Says I Love You
The Player
Confessions of a Dangerous Mind
Satisfaction
Prêt-à-Porter|Ready to Wear
Fireflies in the Garden
Full Frontal
Blood Red
Grand Champion
Love, Wedding, Marriage
Firehouse
`),
  movies('Name a DreamWorks Animation feature released in theaters through 2024.', `
Shrek|Shrek 1
Kung Fu Panda|Kung Fu Panda 1
How to Train Your Dragon|HTTYD|How to Train Your Dragon 1
Madagascar|Madagascar 1
Shrek 2
The Wild Robot
The Boss Baby|Boss Baby 1
Puss in Boots: The Last Wish|Puss in Boots 2|The Last Wish
Megamind
Bee Movie
Trolls
The Prince of Egypt
Puss in Boots
Shark Tale
Over the Hedge
Kung Fu Panda 2
The Croods
Chicken Run
Shrek the Third|Shrek 3
How to Train Your Dragon 2|HTTYD 2
Kung Fu Panda 4
Madagascar: Escape 2 Africa|Madagascar 2|Madagascar Escape to Africa
The Bad Guys
Flushed Away
Rise of the Guardians
Monsters vs. Aliens|Monsters Versus Aliens
The Road to El Dorado|El Dorado
Shrek Forever After|Shrek 4|Shrek The Final Chapter
Kung Fu Panda 3
Antz
Spirit: Stallion of the Cimarron|Spirit
How to Train Your Dragon: The Hidden World|How to Train Your Dragon 3|HTTYD 3|The Hidden World
Madagascar 3: Europe’s Most Wanted|Madagascar 3
Penguins of Madagascar
Home
Wallace & Gromit: The Curse of the Were-Rabbit|Curse of the Were Rabbit|Wallace and Gromit
Turbo
Captain Underpants: The First Epic Movie|Captain Underpants
Trolls World Tour|Trolls 2
Mr. Peabody & Sherman|Mister Peabody and Sherman
The Croods: A New Age|Croods 2
Trolls Band Together|Trolls 3
The Boss Baby: Family Business|Boss Baby 2
Sinbad: Legend of the Seven Seas|Sinbad|Sinbad Legend of the 7 Seas
Abominable
Ruby Gillman, Teenage Kraken|Ruby Gillman|Teenage Kraken
Spirit Untamed
`),
  movies('Name a Walt Disney Animation Studios feature from 1989 to 2024. Leave out Pixar and live-action remakes.', `
The Lion King
Frozen|Frozen 1
Moana|Vaiana
Beauty and the Beast
Aladdin
The Little Mermaid
Mulan
Tangled
Encanto
Lilo & Stitch
Zootopia|Zootropolis|Zoomania
Hercules
Frozen II|Frozen 2
The Princess and the Frog|Princess and Frog
Big Hero 6|Big Hero Six
Moana 2|Vaiana 2
Pocahontas
Wreck-It Ralph
Tarzan
The Emperor’s New Groove
The Hunchback of Notre Dame
Raya and the Last Dragon|Raya
Bolt
Meet the Robinsons
Wish
Treasure Planet
Atlantis: The Lost Empire|Atlantis
Chicken Little
Brother Bear
Ralph Breaks the Internet|Wreck It Ralph 2
Dinosaur
Strange World
Winnie the Pooh
The Rescuers Down Under|Rescuers 2
Fantasia 2000
Home on the Range
`),
  movies('Name a slasher from Halloween, Friday the 13th, A Nightmare on Elm Street or Scream through 2023. Same titles count once.', `
Halloween|Halloween 1978|Halloween 2007|Halloween 2018
Scream|Scream 1996|Scream 2022|Scream 5
Friday the 13th|Friday the Thirteenth|Friday the 13th 1980|Friday the 13th 2009
A Nightmare on Elm Street|Nightmare on Elm Street|Nightmare on Elm Street 1984|Nightmare on Elm Street 2010
Freddy vs. Jason|Freddy versus Jason
Halloween Ends
Scream 2
Halloween Kills
Scream VI|Scream 6
Halloween II|Halloween 2|Halloween 2 1981|Halloween 2 2009
Jason X|Jason 10|Friday the 13th 10
Scream 3
Scream 4|Scre4m
Halloween H20: 20 Years Later|Halloween H20|H20|Halloween 7
Halloween III: Season of the Witch|Halloween 3|Season of the Witch
Friday the 13th Part 2|Friday the 13th 2
A Nightmare on Elm Street 3: Dream Warriors|Dream Warriors|Nightmare on Elm Street 3
Friday the 13th Part VIII: Jason Takes Manhattan|Jason Takes Manhattan|Friday the 13th 8|Friday the 13th Part 8
Halloween: Resurrection|Halloween 8
Friday the 13th Part III|Friday the 13th Part 3|Friday the 13th 3
Halloween 4: The Return of Michael Myers|Halloween 4|The Return of Michael Myers
Wes Craven’s New Nightmare|New Nightmare|Nightmare on Elm Street 7
Friday the 13th: The Final Chapter|Friday the 13th 4|Friday the 13th Part 4
A Nightmare on Elm Street 2: Freddy’s Revenge|Freddys Revenge|Nightmare on Elm Street 2
Friday the 13th Part VI: Jason Lives|Jason Lives|Friday the 13th 6|Friday the 13th Part 6
Halloween: The Curse of Michael Myers|Halloween 6|Curse of Michael Myers
Jason Goes to Hell: The Final Friday|Jason Goes to Hell|Friday the 13th 9
Halloween 5: The Revenge of Michael Myers|Halloween 5|The Revenge of Michael Myers
Freddy’s Dead: The Final Nightmare|Freddys Dead|Nightmare on Elm Street 6
Friday the 13th: A New Beginning|Friday the 13th 5|Friday the 13th Part 5
A Nightmare on Elm Street 4: The Dream Master|Dream Master|Nightmare on Elm Street 4
Friday the 13th Part VII: The New Blood|Friday the 13th Part 7|Friday the 13th 7|The New Blood
A Nightmare on Elm Street 5: The Dream Child|Dream Child|Nightmare on Elm Street 5
`),
  movies('Name a Fast & Furious, Mission: Impossible or John Wick theatrical feature through 2025. Spin-offs count.', `
John Wick|John Wick 1
The Fast and the Furious|Fast and Furious 1|Fast 1
Mission: Impossible|Mission Impossible 1|MI 1
2 Fast 2 Furious|Too Fast Too Furious|Fast and Furious 2|Fast 2
The Fast and the Furious: Tokyo Drift|Tokyo Drift|Fast and Furious 3|Fast 3
Fast Five|Fast 5|Fast and Furious 5
John Wick: Chapter 2|John Wick 2
Fast X|Fast 10|Fast and Furious 10
John Wick: Chapter 4|John Wick 4
Furious 7|Fast and Furious 7|Fast 7
Mission: Impossible – Fallout|Fallout|MI Fallout|Mission Impossible 6|MI 6
John Wick: Chapter 3 – Parabellum|John Wick 3|John Wick Chapter 3|Parabellum
Fast & Furious Presents: Hobbs & Shaw|Hobbs and Shaw|Fast and Furious Hobbs and Shaw
Mission: Impossible – Ghost Protocol|Ghost Protocol|MI Ghost Protocol|Mission Impossible 4|MI 4
Fast & Furious|Fast and Furious 4|Fast 4
Fast & Furious 6|Fast 6|Furious 6
Mission: Impossible 2|MI 2|Mission Impossible II
F9|Fast 9|Fast and Furious 9|F9 The Fast Saga
From the World of John Wick: Ballerina|Ballerina|John Wick Ballerina
Mission: Impossible – The Final Reckoning|Final Reckoning|Mission Impossible 8|MI 8
The Fate of the Furious|Fast and Furious 8|Fast 8
Mission: Impossible III|Mission Impossible 3|MI 3
Mission: Impossible – Rogue Nation|Rogue Nation|Mission Impossible 5|MI 5
Mission: Impossible – Dead Reckoning Part One|Dead Reckoning|Dead Reckoning Part One|Dead Reckoning Part 1|Mission Impossible Dead Reckoning|Mission Impossible 7|MI 7
`),
  movies('Name a live-action theatrical movie in Star Wars, Harry Potter or Fantastic Beasts through 2024. Subtitles count.', `
Star Wars: A New Hope|Star Wars|A New Hope|Star Wars Episode IV A New Hope|Star Wars 4|Episode 4
Harry Potter and the Sorcerer’s Stone|Harry Potter and the Philosophers Stone|Philosophers Stone|Sorcerers Stone|Harry Potter 1
The Empire Strikes Back|Star Wars The Empire Strikes Back|Star Wars Episode V The Empire Strikes Back|Star Wars 5|Episode 5
Harry Potter and the Chamber of Secrets|Chamber of Secrets|Harry Potter 2
Harry Potter and the Prisoner of Azkaban|Prisoner of Azkaban|Harry Potter 3
Star Wars: Revenge of the Sith|Revenge of the Sith|Star Wars Episode III Revenge of the Sith|Star Wars 3|Episode 3
Return of the Jedi|Star Wars Return of the Jedi|Star Wars Episode VI Return of the Jedi|Star Wars 6|Episode 6
Harry Potter and the Goblet of Fire|Goblet of Fire|Harry Potter 4
Star Wars: The Phantom Menace|Phantom Menace|Star Wars Episode I The Phantom Menace|Star Wars 1|Episode 1
Fantastic Beasts and Where to Find Them|Fantastic Beasts|Fantastic Beasts 1
Star Wars: The Force Awakens|Force Awakens|Star Wars Episode VII The Force Awakens|Star Wars 7|Episode 7
Harry Potter and the Order of the Phoenix|Order of the Phoenix|Harry Potter 5
Rogue One: A Star Wars Story|Rogue One|Rogue 1|Star Wars Rogue One
Harry Potter and the Deathly Hallows – Part 2|Deathly Hallows Part 2|Deathly Hallows 2|Harry Potter 8|Harry Potter and the Deathly Hallows Part Two
Harry Potter and the Half-Blood Prince|Half Blood Prince|Harry Potter 6
Star Wars: Attack of the Clones|Attack of the Clones|Star Wars Episode II Attack of the Clones|Star Wars 2|Episode 2
Harry Potter and the Deathly Hallows – Part 1|Deathly Hallows Part 1|Deathly Hallows 1|Harry Potter 7|Harry Potter and the Deathly Hallows Part One
Star Wars: The Last Jedi|Last Jedi|Star Wars Episode VIII The Last Jedi|Star Wars 8|Episode 8
Star Wars: The Rise of Skywalker|Rise of Skywalker|Star Wars Episode IX The Rise of Skywalker|Star Wars 9|Episode 9
Solo: A Star Wars Story|Solo|Star Wars Solo
Fantastic Beasts: The Crimes of Grindelwald|Crimes of Grindelwald|Fantastic Beasts 2
Fantastic Beasts: The Secrets of Dumbledore|Secrets of Dumbledore|Fantastic Beasts 3
`),
  movies('Name a feature directed by Christopher Nolan or Tim Burton through 2024. Co-directing counts.', `
The Dark Knight|Dark Knight|Batman The Dark Knight
Inception
Interstellar
Oppenheimer
Beetlejuice|Beetlejuice 1
Edward Scissorhands
Batman|Batman 1989
The Dark Knight Rises|TDKR
Batman Begins
Charlie and the Chocolate Factory|Charlie and the Chocolate Factory 2005
Corpse Bride|Tim Burtons Corpse Bride
The Prestige
Memento
Dunkirk
Tenet
Alice in Wonderland|Alice in Wonderland 2010
Batman Returns
Beetlejuice Beetlejuice|Beetlejuice 2
Sweeney Todd: The Demon Barber of Fleet Street|Sweeney Todd
Sleepy Hollow
Big Fish
Mars Attacks!
Pee-wee’s Big Adventure
Frankenweenie
Dumbo|Dumbo 2019
Dark Shadows
Planet of the Apes|Planet of the Apes 2001
Miss Peregrine’s Home for Peculiar Children|Miss Peregrines|Home for Peculiar Children
Ed Wood
Insomnia
Big Eyes
Following
`),
  movies('Name a character in our Lord of the Rings film trilogy lineup. The extended editions count.', `
Frodo Baggins|Frodo|Mr Frodo
Gandalf|Gandalf the Grey|Gandalf the Gray|Gandalf the White|Mithrandir
Gollum|Sméagol
Aragorn|Strider|King Elessar|Elessar
Legolas|Legolas Greenleaf
Samwise Gamgee|Sam|Samwise|Sam Gamgee
Gimli
Bilbo Baggins|Bilbo
Sauron|Dark Lord Sauron
Saruman|Saruman the White
Boromir
Peregrin Took|Pippin|Pippin Took
Meriadoc Brandybuck|Merry|Merry Brandybuck
Arwen|Arwen Undómiel
Galadriel|Lady Galadriel
Elrond|Lord Elrond
Éowyn|Lady Eowyn
Faramir
Théoden|King Theoden
Treebeard|Fangorn
Éomer
Witch-king of Angmar|Witch King|Lord of the Nazgul
Denethor|Denethor II
Gríma Wormtongue|Grima|Wormtongue
Shelob
Balrog|Durins Bane|Balrog of Morgoth
Haldir|Haldir of Lórien
Isildur
Lurtz
Rosie Cotton|Rosie|Rose Cotton
Shadowfax
Elendil
Gothmog
Mouth of Sauron
Barliman Butterbur|Butterbur
Théodred
Hama
Gamling
Brego
Bill the Pony|Bill
King of the Dead|King of the Oathbreakers
Uglúk
Grishnákh
Shagrat
Gorbag
Madril
Damrod
Irolas
Figwit
`),
  movies('Name a toy on our Toy Story list from the first four films. Leave out the humans.', `
Woody|Sheriff Woody
Buzz Lightyear|Buzz
Jessie|Jessie the Cowgirl
Mr. Potato Head|Mister Potato Head|Potato Head
Rex
Slinky Dog|Slinky|Slink
Hamm|Evil Dr Porkchop|Dr Porkchop
Bo Peep|Bo|Little Bo Peep
Forky
Lotso|Lots-o-Huggin Bear|Lotso Huggin Bear
Bullseye
Aliens|Alien|Little Green Men|Little Green Man|Pizza Planet Aliens
Mrs. Potato Head|Missus Potato Head
Barbie
Ken
Emperor Zurg|Zurg|Evil Emperor Zurg
Wheezy
Stinky Pete|Prospector|Stinky Pete the Prospector
Duke Caboom|Duke
Ducky
Bunny|Bunny the Rabbit
Gabby Gabby|Gabby
RC|RC Car
Sarge|Sergeant|Army Man|Green Army Man
Big Baby
Babyface|Spider Baby|Spider Legs Baby
Lenny|Binoculars
Etch A Sketch|Etch
Mr. Mike|Mike
Rocky Gibraltar|Rocky
Buttercup
Trixie
Mr. Pricklepants|Pricklepants
Dolly
Chuckles|Chuckles the Clown
Bookworm
Stretch
Twitch
Chunk
Sparks
Chatter Telephone|Chatter Phone
Monkey|Cymbal Monkey
Combat Carl
Giggle McDimples|Giggle|Officer Giggle McDimples
Benson
Karen Beverly|Knifey
Legs
Roller Bob
Hand-in-the-Box
Jingle Joe
`),
]
