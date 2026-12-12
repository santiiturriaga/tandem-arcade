// Editorial order, from crowd favorites to less familiar recordings.
const topic = (prompt, titles) => ({
  theme: 'Music', prompt, answers: titles.trim().split(/\s*[;\n]\s*/),
})
const songs = (artist, titles) => topic(`Name a song by ${artist}. Collaborations count.`, titles)

export default [
  songs('Taylor Swift', `
    Shake It Off; Blank Space; Love Story; Cruel Summer; You Belong With Me; Anti-Hero; Bad Blood; All Too Well|All Too Well 10 Minute Version|ATW
    22|Twenty Two; The Fate of Ophelia|Ophelia; Lover; Style; Cardigan; We Are Never Ever Getting Back Together|WANEGBT; Fortnight; I Knew You Were Trouble|IKYWT
    Wildest Dreams; Look What You Made Me Do|LWYMMD; Enchanted; August; Karma; Delicate; Lavender Haze; Willow; ...Ready for It?; ME!; Red; The Man
    Our Song; Fearless; Paper Rings; Is It Over Now?; I Can Do It With a Broken Heart|ICDIWABH; Getaway Car; Elizabeth Taylor; Don't Blame Me; Opalite
    Bejeweled; Exile; The Archer; New Romantics; Mine; You Need to Calm Down|YNTCD; Back to December; Midnight Rain; Daylight; Champagne Problems; The 1|The One
    Mean; Down Bad; Maroon; The Smallest Man Who Ever Lived; Out of the Woods|OOTW; Fifteen; Teardrops on My Guitar; The Story of Us; So High School
    The Life of a Showgirl; Sparks Fly; Betty; Gorgeous; End Game; Tim McGraw; Long Live; Guilty as Sin?; The Tortured Poets Department|TTPD
    Who's Afraid of Little Old Me?; My Tears Ricochet; Clean; I Can See You; I Don't Wanna Live Forever; Say Don't Go; New Year's Day; Snow on the Beach
    Death by a Thousand Cuts|DBATC; You're on Your Own, Kid|YOYOK; You're Losing Me; Invisible String; Tolerate It; The Last Great American Dynasty|TLGAD
    Picture to Burn; White Horse; Should've Said No; Haunted; Speak Now; The Way I Loved You; Better Than Revenge; I Did Something Bad; King of My Heart
    Call It What You Want; Cornelia Street; Would've, Could've, Should've|WCS; The Black Dog; Florida!!!; Clara Bow; So Long, London; The Prophecy
    This Is Me Trying; Illicit Affairs; Mirrorball; Seven; The Lakes; Gold Rush; Ivy; Cowboy Like Me; Evermore; Right Where You Left Me; Marjorie; Slut!
    Dear John; Last Kiss; Long Story Short; Nothing New; Ronan; Safe & Sound; The Alchemy; Paris; Wonderland; False God; Afterglow; Dress; So It Goes...
    The Other Side of the Door; State of Grace; Treacherous; Holy Ground; Begin Again; I Know Places; This Love; The Great War; Hoax
  `),
  songs('The Weeknd', `
    Blinding Lights; Starboy; Save Your Tears; The Hills; Can't Feel My Face; Die for You; One of the Girls; Call Out My Name; I Feel It Coming
    Timeless; Earned It; After Hours; Creepin'; Often; Popular; Heartless; In Your Eyes; Reminder; São Paulo; Out of Time; Cry for Me; Is There Someone Else?
    Wicked Games; Pray for Me; The Morning; Stargirl Interlude; Take My Breath; Moth to a Flame; Double Fantasy; Love Me Harder; Acquainted; Party Monster
    I Was Never There; Less Than Zero; In the Night; Lost in the Fire; Open Hearts; Sacrifice; Or Nah; Low Life; Kiss Land; House of Balloons / Glass Table Girls|House of Balloons|Glass Table Girls
    The Party & the After Party; Secrets; Try Me; Faith; Too Late; Snowchild; Escape from LA; Hardest to Love; Alone Again; Until I Bleed Out; Gasoline
    How Do I Make You Love Me?; Take Me Back to LA; Niagara Falls; Hurry Up Tomorrow; The Knowing; Twenty Eight|28; Montreal; Adaptation; Valerie; The Birds Pt. 1|The Birds Part One
  `),
  songs('Kendrick Lamar', `
    Not Like Us; HUMBLE.; luther; DNA.; All the Stars; Money Trees; Swimming Pools (Drank)|Swimming Pools; Like That; Euphoria; Alright; LOVE.; Squabble Up
    TV Off; King Kunta; PRIDE.; Don't Kill My Vibe|Bitch Dont Kill My Vibe; Poetic Justice; Meet the Grahams; Backseat Freestyle; Peekaboo; N95; A.D.H.D
    Family Ties; Bad Blood; m.A.A.d city; Count Me Out; The Blacker the Berry; i; Rich Spirit; LOYALTY.; 6:16 in LA|616 in Los Angeles; Die Hard; United in Grief
    Wacced Out Murals; Heart Pt. 6|Heart Part 6; Reincarnated; 30 for 30; The Heart Part 5|The Heart Pt 5; These Walls; Silent Hill; Father Time; Mirror
    DUCKWORTH.; FEAR.; ELEMENT.; YAH.; XXX.; FEEL.; GOD.; BLOOD.; The Recipe; Good Kid; The Art of Peer Pressure; Sing About Me, I'm Dying of Thirst|Sing About Me|SAMIDOT
    Wesley's Theory; How Much a Dollar Cost; Institutionalized; Mortal Man; u; HiiiPower|Hi Power; Rigamortus; Hol' Up; Ronald Reagan Era; Gloria; Man at the Garden
  `),
  songs('Billie Eilish', `
    bad guy; ocean eyes; Birds of a Feather|BOAF; lovely; What Was I Made For?|WWIMF; Happier Than Ever; when the party's over; everything i wanted; LUNCH; WILDFLOWER
    CHIHIRO; bury a friend; you should see me in a crown; No Time to Die; i love you; idontwannabeyouanymore; bellyache; Therefore I Am; TV; BLUE; NDA
    my future; all the good girls go to hell; wish you were gay; Billie Bossa Nova; hotline (edit)|Hotline Bling|hotline; THE GREATEST; Bored; Your Power; Six Feet Under
    Lost Cause; COPYCAT; watch; hostage; my boy; THE DINER; SKINNY; L'AMOUR DE MA VIE; BITTERSUITE; The 30th; My Strange Addiction; xanny; ilomilo; listen before i go
    Halley's Comet; Oxytocin; Getting Older; Male Fantasy; GOLDWING; I Didn't Change My Number; Everybody Dies; OverHeated; Not My Responsibility; &burn|burn
    party favor; b****es broken hearts|bitches broken hearts; come out and play; WHEN I WAS OLDER; goodbye; Lo Vas a Olvidar; Guess; Never Felt So Alone; 8|Eight
  `),
  songs('Ariana Grande', `
    7 rings|Seven Rings; thank u, next|Thank You Next; Side to Side; positions; Into You; Problem; no tears left to cry; One Last Time; Dangerous Woman; Bang Bang
    we can't be friends (wait for your love)|we cant be friends|wait for your love; yes, and?; God is a woman; Break Free; 34+35|34 35; The Way; Santa Tell Me; Love Me Harder
    Stuck with U|Stuck With You; Rain on Me; Die for You; Save Your Tears; Everyday; breathin|breathing; pov; supernatural; the boy is mine; eternal sunshine
    break up with your girlfriend, i'm bored|break up with your girlfriend; focus; Baby I; Be Alright; Tattooed Heart; Best Mistake; Just a Little Bit of Your Heart
    imagine; needy; NASA; fake smile; ghostin; bad idea; bloodline; in my head; boyfriend; my hair; motive; nasty; safety net; 6:30|six thirty; just like magic
    imperfect for you; bye; true story; don't wanna break up again; twilight zone; dandelion; Hampstead; intro (end of the world)|end of the world; Honeymoon Avenue
    goodnight n go|goodnight and go; R.E.M; everytime; get well soon; sweetener; successful; Moonlight; Greedy; Sometimes; Touch It; Almost Is Never Enough
  `),
  songs('Bad Bunny', `
    Tití Me Preguntó; DÁKITI; DtMF|Debí Tirar Más Fotos; Me Porto Bonito; BAILE INoLVIDABLE; NUEVAYoL|Nueva York; MÍA; I Like It; MONACO; Callaíta
    Ojitos Lindos; Yo Perreo Sola; EoO; VOY A LLeVARTE PA PR; La Canción; Moscow Mule; Safaera; Efecto; Neverita; WHERE SHE GOES; La Romana; PERRO NEGRO
    La Noche de Anoche; un x100to|un por ciento; Si Veo a Tu Mamá; La Santa; Vete; Chambea; Soy Peor; Yonaguni; Si Estuviésemos Juntos; Te Boté|Te Bote Remix
    Amorfoda; 200 MPH; Andrea; Otro Atardecer; Después de la Playa; Tarot; Un Verano Sin Ti; Un Ratito; Aguacero; Dos Mil 16|2016; Enséñame a Bailar
    El Apagón; Agosto; Me Fui de Vacaciones; Un Coco; Party; Coco Chanel; FINA; UN PREVIEW; Nadie Sabe; BOKeTE; KLOuFRENS; VeLDÁ; CAFé CON RON
    EL CLúB; TURiSTA; LA MuDANZA; LO QUE LE PASÓ A HAWAii; PIToRRO DE COCO; WELTiTA; KETU TeCRÉ; Una Velita; Si Tu Novio Te Deja Sola; Estamos Bien
  `),
  songs('Beyoncé', `
    Single Ladies (Put a Ring on It)|Single Ladies|Put a Ring on It; Halo; Crazy in Love; TEXAS HOLD 'EM; Love on Top; Irreplaceable; Formation; Drunk in Love
    Run the World (Girls)|Run the World; CUFF IT; If I Were a Boy; BREAK MY SOUL; Beautiful Liar; Telephone; Baby Boy; Partition; Listen; Diva
    Hold Up; Sorry; II MOST WANTED|Two Most Wanted; 16 CARRIAGES|Sixteen Carriages; Pretty Hurts; ALIEN SUPERSTAR; Countdown; Best Thing I Never Had
    Naughty Girl; Sweet Dreams; Check on It; Déjà Vu; Upgrade U|Upgrade You; Ring the Alarm; Me, Myself and I; Dangerously in Love 2|Dangerously in Love; XO
    Flawless; 7/11|Seven Eleven; Daddy Lessons; Freedom; All Night; Don't Hurt Yourself; Sandcastles; Pray You Catch Me; 6 Inch|Six Inch
    BLACK PARADE; Brown Skin Girl; SPIRIT; MY POWER; Savage Remix|Savage; HEATED; AMERICA HAS A PROBLEM; VIRGO'S GROOVE; ENERGY; COZY; PURE/HONEY; SUMMER RENAISSANCE
    BODYGUARD; JOLENE; YA YA; BLACKBIIRD|Blackbird; DAUGHTER; PROTECTOR; LEVII'S JEANS|Levis Jeans; AMERIICAN REQUIEM|American Requiem; RIVERDANCE; Schoolin' Life; I Care
  `),
  songs('Drake', `
    God's Plan; Hotline Bling; One Dance; In My Feelings; Nice for What; Passionfruit; Started from the Bottom; Nonstop; Hold On, We're Going Home|Hold On Were Going Home
    Take Care; NOKIA; Jimmy Cooks; Toosie Slide; Best I Ever Had; Rich Flex; Laugh Now Cry Later; Work; Too Good; Headlines; Marvin's Room; Family Matters; Push Ups
    Forever; First Person Shooter; Fake Love; Way 2 Sexy|Way Too Sexy; Chicago Freestyle; Fair Trade; IDGAF; Search & Rescue; Slime You Out; Yes Indeed; Life Is Good
    What's My Name?; Find Your Love; Over; Energy; Controlla; Jumpman; Portland; Money in the Grave; Going Bad; No Guidance; Sicko Mode; Wait for U|Wait for You
    Spin Bout U; You Broke My Heart; Gently; 8AM in Charlotte; Virginia Beach; For Free; Signs; Greece; Popstar; Do Not Disturb; Teenage Fever; Jungle; Know Yourself
    Pound Cake / Paris Morton Music 2|Pound Cake|Paris Morton Music 2; Tuscan Leather; From Time; The Motto; HYFR; Crew Love; The Ride; Shot for Me; Cameras / Good Ones Go Interlude|Cameras|Good Ones Go
    Feel No Ways; Redemption; Childs Play; Westons Road Flows; Champagne Poetry; Pipe Down; Race My Mind; Hours in Silence; GIMME A HUG; Somebody Loves Me; Die Trying
  `),
  songs('Olivia Rodrigo', `
    drivers license|driver license; good 4 u|good for you; vampire; deja vu; traitor; bad idea right?; obsessed; happier; brutal; favorite crime|favourite crime; get him back!
    all-american b****|all american bitch; jealousy, jealousy; drop dead; enough for you; logical; pretty isn't pretty; making the bed; the grudge; so american; lacy; teenage dream; love is embarrassing
    ballad of a homeschooled girl|BOAHG; hope ur ok|hope youre ok; 1 step forward, 3 steps back|one step forward three steps back; stranger; scared of my guitar; girl i've always been
    Can't Catch Me Now; All I Want; The Rose Song; Wondering; Just for a Moment; Even When/The Best Part|The Best Part; expectations; serena joy; stupid song; take me home (4 christmas)|take me home for christmas
  `),
  songs('Sabrina Carpenter', `
    Espresso; Please Please Please; Taste; Manchild; Feather; Nonsense; Bed Chem; Juno; Tears; because i liked a boy; On My Way; Good Graces; Sharpest Tool; Busy Woman
    Coincidence; Dumb & Poetic; Slim Pickins; Lie to Girls; Don't Smile; 15 Minutes|Fifteen Minutes; Bad Reviews; Couldn't Make It Any Harder; Needless to Say; Goodbye
    My Man on Willpower; When Did You Get Hot?; House Tour; Go Go Juice; Sugar Talking; Nobody's Son; We Almost Broke Up Again Last Night; Don't Worry I'll Make You Worry
    The Life of a Showgirl; Looking at Me; Thumbs; Sue Me; Skin; Fast Times; Read your Mind; Tornado Warnings; emails i can't send; Vicious; Already Over; decode
    skinny dipping; how many things; bet u wanna|bet you wanna; Bad for Business; opposite; Lonesome; things i wish you said; A Nonsense Christmas; Santa Doesn't Know You Like I Do
    Almost Love; Paris; Why; Alien; Eyes Wide Open; Can't Blame a Girl for Trying; We'll Be the Stars; Smoke and Fire; On Purpose; All We Have Is Love; Exhale; In My Bed
  `),
  songs('Bruno Mars', `
    Uptown Funk; Just the Way You Are; Die With a Smile; Grenade; That's What I Like; APT.|Apartment; When I Was Your Man; Locked Out of Heaven; The Lazy Song
    24K Magic|24 Karat Magic|Twenty Four Karat Magic; Marry You; Talking to the Moon; Count on Me; Leave the Door Open; Treasure; It Will Rain; I Just Might; Finesse
    Versace on the Floor; Nothin' on You|Nothing on You; Billionaire; Please Me; Risk It All; Smokin Out the Window|Smoking Out the Window; Skate; The Other Side
    Young, Wild & Free; Gorilla; Perm; Runaway Baby; Chunky; After Last Night; Fly as Me; Blast Off; Put on a Smile; 777|Triple Seven; Love's Train; Wake Up in the Sky
    Liquor Store Blues; Somewhere in Brooklyn; Our First Time; If I Knew; Natalie; Money Make Her Smile; Moonshine; Show Me; Young Girls; Calling All My Lovelies
    Straight Up & Down; Too Good to Say Goodbye; Mirror; Lighters
  `),
  songs('Rihanna', `
    Umbrella; Diamonds; Work; We Found Love; Only Girl (In the World)|Only Girl; Love the Way You Lie; Stay; Don't Stop the Music; Disturbia; Pon de Replay; Rude Boy
    SOS; Needed Me; What's My Name?; This Is What You Came For; Where Have You Been; We Ride; Take a Bow; Unfaithful; S&M; Love on the Brain; The Monster; Wild Thoughts
    Lift Me Up; FourFiveSeconds|Four Five Seconds|45 Seconds; Take Care; Too Good; Kiss It Better; California King Bed; Man Down; Russian Roulette; Te Amo; Cheers (Drink to That)|Cheers
    Shut Up and Drive; Hate That I Love You; Rehab; Hard; Run This Town; Live Your Life; Can't Remember to Forget You; Princess of China; Loyalty; All of the Lights
    Desperado; Higher; Consideration; Same Ol' Mistakes|Same Old Mistakes; Close to You; Pour It Up; What Now; Right Now; You da One; Talk That Talk; Towards the Sun
  `),
  songs('Lady Gaga', `
    Bad Romance; Poker Face; Just Dance; Shallow; Die With a Smile; Born This Way; Abracadabra; Paparazzi; Telephone; Rain on Me; Bloody Mary; Alejandro; Judas; Applause
    The Edge of Glory; Always Remember Us This Way; Million Reasons; LoveGame; Disease; Stupid Love; You and I; Hold My Hand; Perfect Illusion; I'll Never Love Again
    The Cure; Marry the Night; 911|Nine One One; Sour Candy; Garden of Eden; The Dead Dance; Vanish Into You; How Bad Do U Want Me|How Bad Do You Want Me; Alice
    Replay; Babylon; Free Woman; Joanne; A-Yo; John Wayne; G.U.Y.; Venus; Artpop; Aura; Gypsy; Fashion!; Heavy Metal Lover; Government Hooker; Scheiße|Scheisse
    Dance in the Dark; Monster; Speechless; So Happy I Could Die; Teeth; Beautiful, Dirty, Rich; Eh, Eh (Nothing Else I Can Say)|Eh Eh; The Fame; Summerboy
  `),
  songs('Michael Jackson', `
    Thriller; Billie Jean; Beat It; Smooth Criminal; Man in the Mirror; Bad; Black or White; They Don't Care About Us; Rock with You; The Way You Make Me Feel
    Don't Stop 'Til You Get Enough|Dont Stop Until You Get Enough; Dirty Diana; Remember the Time; Heal the World; Earth Song; You Are Not Alone; Dangerous; Human Nature
    Wanna Be Startin' Somethin'|Wanna Be Starting Something; P.Y.T. (Pretty Young Thing)|PYT|Pretty Young Thing; You Rock My World; The Girl Is Mine; Ben; Scream
    Off the Wall; Love Never Felt So Good; Give In to Me; Liberian Girl; Leave Me Alone; I Just Can't Stop Loving You; Will You Be There; In the Closet; Jam; Who Is It
    Stranger in Moscow; Blood on the Dance Floor; She's Out of My Life; Workin' Day and Night; Baby Be Mine; Another Part of Me; Speed Demon; I Can't Help It
    Say Say Say; One More Chance; Butterflies; A Place with No Name; Chicago; Slave to the Rhythm; Xscape; Ghosts; Childhood; Music and Me; Got to Be There
  `),
  topic('Name an artist who sings on the original “We Are the World” single from 1985.', `
    Michael Jackson|MJ; Lionel Richie; Stevie Wonder; Bruce Springsteen; Bob Dylan; Cyndi Lauper; Ray Charles; Tina Turner; Diana Ross; Billy Joel; Willie Nelson
    Paul Simon; Kenny Rogers; Smokey Robinson; Harry Belafonte; Huey Lewis; Bette Midler; Kenny Loggins; Steve Perry; Dionne Warwick
    Daryl Hall; John Oates; Al Jarreau; James Ingram; Kim Carnes; Sheila E.; La Toya Jackson|Latoya Jackson; Jackie Jackson; Randy Jackson; Tito Jackson
    Marlon Jackson; Jeffrey Osborne; Lindsey Buckingham; Dan Aykroyd; Anita Pointer; June Pointer; Ruth Pointer; The Pointer Sisters|Pointer Sisters
    Bob Geldof; Johnny Colla; Bill Gibson; Chris Hayes; Sean Hopper; Mario Cipollina
  `),
  topic('Name an artist or group on any of the five Twilight soundtrack albums.', `
    Christina Perri; Paramore; Bruno Mars; Muse; Linkin Park; Green Day; Ellie Goulding; The Killers; Florence + the Machine|Florence and the Machine|Florence Welch
    Thom Yorke; Death Cab for Cutie; The Black Keys; Iron & Wine|Iron and Wine; Robert Pattinson|Rob Pattinson; Sleeping at Last; Sia
    Bon Iver; St. Vincent; Vampire Weekend; Metric; OK Go; Grizzly Bear; Lykke Li; Editors; Band of Skulls
    Blue Foundation; Collective Soul; MuteMath; Perry Farrell; The Joy Formidable; The Bravery; Beck; Bat for Lashes; CeeLo Green
    The Dead Weather; The Black Ghosts; Hurricane Bells; Sea Wolf; Anya Marina; The Features; The Belle Brigade; Theophilus London; Band of Horses
    Passion Pit; Feist; James Vincent McMorrow; Reeve Carney; POP ETC; A Boy and His Kite; Black Rebel Motorcycle Club|BRMC; Fanfarlo; UNKLE; The Black Angels; Eastern Conference Champions; Angus & Julia Stone; Noisettes; Cider Sky; Imperial Mammoth; Aqualung; Lucy Schwartz; Mía Maestro; The Boom Circuits; Iko; Paul McDonald; Nikki Reed; Steve Kazee; Carter Burwell; Alexandre Desplat; Howard Shore
  `),
  topic('Name a K-pop group from our playlist. Give the group name, not a solo artist.', `
    BTS|Bangtan Boys|Bangtan Sonyeondan; BLACKPINK|BP; Stray Kids|SKZ; TWICE; NewJeans; SEVENTEEN|SVT|17
    EXO; ITZY; aespa; LE SSERAFIM|LSF; TXT|Tomorrow X Together|Tomorrow by Together; ENHYPEN; Red Velvet|RV
    BIGBANG; ATEEZ; IVE; NCT; Girls’ Generation|SNSD|So Nyeo Shi Dae; (G)I-DLE|Idle; SHINee; 2NE1
    GOT7|Got Seven; BABYMONSTER|Baemon; ILLIT; MAMAMOO; MONSTA X; NMIXX; RIIZE; Super Junior|SuJu
    KISS OF LIFE|KIOF; ZEROBASEONE|ZB1; Dreamcatcher; LOONA; TREASURE; BOYNEXTDOOR|BND; The Boyz|TBZ
    Wonder Girls; GFRIEND; STAYC; Apink; 2PM; BTOB|Born to Beat; TVXQ!|DBSK|Tohoshinki; iKON; KARA
    WINNER; SISTAR; f(x); EVERGLOW; Kep1er|Kepler; INFINITE; VIXX; OH MY GIRL|OMG
    fromis_9|fromis nine; CLC; PURPLE KISS; ONEUS; WJSN|Cosmic Girls; Billlie; Cherry Bullet; Rocket Punch
  `),
  topic('Name a Beatles song from our jukebox. Give the title of a track the band recorded.', `
    Hey Jude; Let It Be; Here Comes the Sun; Yesterday; Yellow Submarine; Come Together; Help!; All You Need Is Love
    I Want to Hold Your Hand; Twist and Shout; Blackbird; Something; In My Life; Lucy in the Sky with Diamonds|Lucy in the Sky
    A Day in the Life; Eleanor Rigby; Strawberry Fields Forever|Strawberry Fields; Penny Lane; She Loves You; Love Me Do
    A Hard Day’s Night; Get Back; While My Guitar Gently Weeps; Ob-La-Di, Ob-La-Da|Obladi; Don’t Let Me Down
    Can’t Buy Me Love; I Am the Walrus; Eight Days a Week|8 Days a Week; Across the Universe; Ticket to Ride; Revolution
    Norwegian Wood (This Bird Has Flown)|Norwegian Wood; With a Little Help from My Friends; And I Love Her; Day Tripper; Michelle
    I Saw Her Standing There; The Long and Winding Road; When I’m Sixty-Four|When Im 64; Drive My Car; Hello, Goodbye; Lady Madonna
    We Can Work It Out; Nowhere Man; All My Loving; Back in the U.S.S.R.; Paperback Writer; Please Please Me; I Feel Fine
    Sgt. Pepper’s Lonely Hearts Club Band|Sgt Pepper|Sergeant Peppers Lonely Hearts Club Band; Oh! Darling; Octopus’s Garden; Golden Slumbers
    Helter Skelter; You’ve Got to Hide Your Love Away; I Will; Dear Prudence; Happiness Is a Warm Gun; For No One; I’m Only Sleeping
    Tomorrow Never Knows; Taxman; Rain; Girl; Because; She’s Leaving Home; Rocky Raccoon; Lovely Rita; Mother Nature’s Son
    I Want You (She’s So Heavy)|I Want You|Shes So Heavy; Martha My Dear; And Your Bird Can Sing; I’m Looking Through You; Hey Bulldog; Blue Jay Way
  `),
  topic('Name a band in our British rock collection, formed in England, Scotland or Wales.', `
    The Beatles; Queen; The Rolling Stones|Stones; Pink Floyd; Led Zeppelin; Coldplay; Oasis; Radiohead
    Arctic Monkeys; The Who; Black Sabbath; The Smiths; The Cure; The Clash; Muse; Blur; Gorillaz; The 1975
    Fleetwood Mac; Iron Maiden; The Police; Sex Pistols; The Kinks; Bring Me the Horizon|BMTH; Dire Straits; Deep Purple
    Def Leppard; Genesis; The Stone Roses; Joy Division; New Order; Electric Light Orchestra|ELO; The Verve; The Jam
    Pulp; Motörhead; Judas Priest; The Libertines; The Animals; The Yardbirds; Cream; Franz Ferdinand
    The Darkness; Wolf Alice; The Last Shadow Puppets|TLSP; The Vaccines; The Fratellis; The Wombats; Kaiser Chiefs
    The Jesus and Mary Chain|JAMC; Suede; The Cult; Manic Street Preachers|Manics; Stereophonics; Supergrass
    The Stranglers; The Damned; Buzzcocks; Siouxsie and the Banshees; Slowdive; Ride; The Coral
  `),
]
