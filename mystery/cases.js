import {more as manor} from './volumeManor.js'
import {more as theatre} from './volumeTheatre.js'
import {more as stadium} from './volumeStadium.js'
import {voyage} from './voyage.js'
import west from './leadsWest.js'
import east from './leadsEast.js'
import {records as westRecords} from './recordsWest.js'
import {records as eastRecords} from './recordsEast.js'

// The cast rotates. Each file leaves the identity of its suspect open.
const original = [
  {
    id:'manor', name:'Blackwood Manor', zones:['Reading Room','Great Hall','Library'],
    cases:[
      {
        title:'A Place for Thirteen', victim:'Leon Fisk',
        brief:'Lawyer Leon Fisk died at dinner at 9:12 PM. Twelve guests sat at the table. Someone left a new copy of the will at the empty thirteenth seat.',
        cause:'Poisoning. The wine was clean, and Leon had gone pale well before the toast.',
        motive:'The killer stood to inherit the manor until Leon found a living heir in Lisbon.',
        evidence:'Someone circled the missing heir’s name on a passenger list and hid it under the extra chair.',
        alibi:'At 9:12 I was at the train station picking up the heir.',
        twist:'The heir arrived by car at 8 PM. The station clerk says nobody came in all evening.'
      },
      {
        title:'The Blue Waltz', victim:'Miriam Lake',
        brief:'At 11:05 PM, archivist Miriam Lake fell from the gallery during a waltz. Her last text read “You can hear the truth at the end of side B.”',
        cause:'The fall was fatal. A reflection in the piano lid on a guest’s video shows a second figure pushing Miriam.',
        motive:'The killer had collected royalties for years on a waltz that belonged to the Blackwood estate.',
        evidence:'The family signed the original sheet music in 1926. A form in the record sleeve says a guest gets paid for the song.',
        alibi:'I sat next to the pianist on the bench for the whole waltz.',
        twist:'A video shows the piano playing by itself. The bench stays empty for the entire song.'
      },
      {
        title:'The Silent Bid', victim:'Inez Carter',
        brief:'Auctioneer Inez Carter slumped over her desk at 8:42 PM. The emerald necklace had just sold for a fortune to a bidder dead since March.',
        cause:'A medical report confirms poisoning. The fainting spell witnesses blamed on the heat was the first sign.',
        motive:'The killer used dead clients’ names to drive up auction prices. Inez was about to tell the bidders.',
        evidence:'Someone hid a list of fake bids in the jewelry box. The same initials appear next to every payout.',
        alibi:'I was on the upstairs phone at 8:42. Inez read me the bids for the necklace.',
        twist:'Inez lost her voice that afternoon. Her assistant handled every phone call during the auction.'
      },
      {
        title:'Snow in July', victim:'Rafael Dunn',
        brief:'At 10:16 PM, photographer Rafael Dunn died in the winter garden. White flakes clung to a July wedding portrait he had carried there.',
        cause:'A fatal assault. The white flakes came from a torn photograph, and the broken window was old damage.',
        motive:'The killer had spent years denying a second marriage. Rafael was about to show both wedding albums in court.',
        evidence:'The torn photo shows a guest signing a marriage certificate under a different name.',
        alibi:'At 10:16 I stood on the lawn for the wedding photo with the sparklers.',
        twist:'Rain kept the wedding party inside all night. The outdoor sparkler video was from yesterday’s rehearsal.'
      }
    ]
  },
  {
    id:'museum', name:'Meridian Museum', zones:['Fossil Hall','Eagle Court','Sky Gallery'],
    cases:[
      {
        title:'Blue Under Blue', victim:'Selma Ortiz',
        brief:'At 7:24 PM, art restorer Selma Ortiz died beside a painting of the sea. A scan on her tablet showed a second signature hidden under the waves.',
        cause:'The examiner found evidence of a fatal assault. The ladder beside Selma was still folded and tied for delivery.',
        motive:'The killer had passed off a student painting as a lost masterpiece and kept the sale money.',
        evidence:'A receipt behind the painting shows it sold for $35 at a student art fair.',
        alibi:'At 7:24 I sat in the front row in Eagle Court and watched them uncover the painting.',
        twist:'Staff moved the unveiling to Fossil Hall. All the chairs in Eagle Court stayed stacked against the wall until 8 PM.'
      },
      {
        title:'One Tooth Missing', victim:'Jonah Price',
        brief:'Fossil dealer Jonah Price collapsed at 6:38 PM under a sea reptile skeleton. A child had just spotted an extra tooth in the replica.',
        cause:'Toxicology confirms poisoning. The café pastry blamed at first was still sealed in Jonah’s bag.',
        motive:'The killer sold the real fossil overseas and replaced it with a copy of a different jaw.',
        evidence:'A shipping receipt in the museum guide shows someone sold a fossil jaw with one tooth missing.',
        alibi:'At 6:38 I rode the glass elevator with the kids from the fossil club.',
        twist:'The kids filmed the whole trip upstairs. At 6:38 all six were on the stairs with their teacher.'
      },
      {
        title:'A Voice on Loan', victim:'Nadia Ferris',
        brief:'At 9:03 PM, historian Nadia Ferris fell from the balcony. Her exhibit played a recorded confession. Someone had cut the names from the version that aired on the radio.',
        cause:'The fall was fatal. Two visitors saw Nadia shoved, but the exhibition lights hid the other person’s face.',
        motive:'The killer once let an innocent friend take the blame for a fatal road accident. Nadia had the full recording.',
        evidence:'Someone signed a request to cut the part of the recording that says who was driving.',
        alibi:'At 9:03 I was in booth six listening to the audio tour in French.',
        twist:'Booth six only displayed handwritten letters. The museum didn’t offer the French audio tour until the next day.'
      },
      {
        title:'Room for One', victim:'Victor Shen',
        brief:'At 8:50 PM, curator Victor Shen died inside a mirrored installation. The crowd saw a dozen people enter. The artist insists only two were real.',
        cause:'The examiner ruled the death an assault. A power cut came several minutes after Victor stopped moving.',
        motive:'The killer needed the museum land to settle a debt. Victor was the last trustee holding out against a sale.',
        evidence:'A document between the mirrors promises a bonus if the museum sells the land before a debt comes due on Friday.',
        alibi:'At 8:50 I took a group photo under the museum’s glowing neon sign.',
        twist:'Workers took the neon sign down for repairs at noon. The group photo shows a banner over the entrance.'
      }
    ]
  },
  {
    id:'theatre', name:'Orpheum Theatre', zones:['West Wing','Centre Stage','East Wing'],
    cases:[
      {
        title:'The Last Encore', victim:'Kavya Roy',
        brief:'Singer Kavya Roy died in the green room at 10:14 PM. Four minutes later, a packed house heard her sing the encore from behind the curtain.',
        cause:'The examiner confirms poisoning. The encore track includes a cough Kavya made during rehearsal.',
        motive:'The killer had collected a small fortune for shows Kavya never agreed to perform. Tonight she meant to cancel.',
        evidence:'The signature on the tour contract is a copy of Kavya’s autograph. The payments go to a guest’s account.',
        alibi:'At 10:14 I helped the band load their bags at the stage door.',
        twist:'The whole band left by 10 PM to catch a train. The sound engineer played a recording from rehearsal.'
      },
      {
        title:'House Seats', victim:'Owen Webb',
        brief:'At 8:26 PM, box office manager Owen Webb fell from the balcony. The charity show sold out, but all 16 seats in the front row were empty.',
        cause:'Owen died in the fall. Two ushers saw a struggle on the balcony just before he went over the edge.',
        motive:'The killer had cancelled seats reserved for sick children and kept the refunds. Owen was calling the donors.',
        evidence:'A refund list under seat A1 shows all 16 refunds for the charity seats went to one person.',
        alibi:'I sat in A1 from the opening music until the first break.',
        twist:'A camera facing the audience recorded the entire first act. Every seat in row A stayed empty.'
      },
      {
        title:'The Sixth Draft', victim:'Malik Drew',
        brief:'Playwright Malik Drew died backstage at 7:47 PM. His play was supposed to be fiction, but the new ending used someone’s real name.',
        cause:'A fatal assault. The crash heard by the audience was a sound cue that came two minutes earlier.',
        motive:'The killer had abandoned a business partner to ruin. Malik’s new ending would make the betrayal public.',
        evidence:'Malik’s final scene quotes a private letter. The writer promised to share the profits with a business partner.',
        alibi:'At 7:47 I bought a program from the usher at the lobby desk.',
        twist:'A printing mistake delayed the programs. The lobby desk stayed empty until the first boxes arrived at 8:15.'
      },
      {
        title:'The White Mask', victim:'Clara Wynn',
        brief:'At 11:31 PM, costume collector Clara Wynn died at a masked benefit. Three guests wore copies of a mask buried with a dancer forty years ago.',
        cause:'Poisoning confirmed. Clara had removed her mask and was already ill before the champagne was poured.',
        motive:'The killer sold Clara a supposed original and feared she would expose a trade in fake costumes.',
        evidence:'A receipt in Clara’s hatbox shows someone ordered four identical masks weeks before selling her an “original.”',
        alibi:'I was onstage posing for photos with the other guests in white masks from 11:20 on.',
        twist:'Nobody was onstage during the 11:30 raffle. The photographer took the first picture at 11:57.'
      }
    ]
  },
  {
    id:'pool', name:'Azure Swim Club', zones:['West Deck','Poolside','East Deck'],
    cases:[
      {
        title:'A Dead Heat', victim:'Petra Wu',
        brief:'Timekeeper Petra Wu was found dead in lane four at 6:18 AM. A photo on the starting block showed two swimmers finishing in a tie ten years ago.',
        cause:'The examiner suspects drowning during a struggle. A witness heard Petra arguing with someone on the empty deck.',
        motive:'The killer paid to break a tie that decided a scholarship. Petra had promised the losing family a public apology.',
        evidence:'A deposit slip in Petra’s clipboard shows a payment from a guest on the morning the two swimmers tied.',
        alibi:'From 6 to 6:30 I swam back and forth in lane two, touching the wall at each end.',
        twist:'From 6 to 6:30 the team blocked lanes one through three while they set up a floating obstacle course.'
      },
      {
        title:'Salt in the Shallows', victim:'Basil Ward',
        brief:'Developer Basil Ward was found dead in the shallow end at 9:32 PM. His evening shoes were full of sand from a beach that no longer exists.',
        cause:'Basil died in an attack before he went into the water. The medical examiner ruled out drowning.',
        motive:'The killer lost a family home to Basil’s resort and had sworn to stop him buying the swim club too.',
        evidence:'A jar of sand in Basil’s locker has a former resident’s address on it. The note reads “You’ve taken enough.”',
        alibi:'At 9:32 I sat at the outdoor bar and watched the tide come in.',
        twist:'Workers removed the bar in April. A solid construction wall now blocks the view of the ocean from the terrace.'
      },
      {
        title:'Blue Ribbon', victim:'Emi Foster',
        brief:'Charity swimmer Emi Foster died by the pool at 3:40 PM after a record swim. Her donation board listed the same donor 63 times under different names.',
        cause:'The examiner found evidence of poisoning. A teammate had noticed Emi was unwell before she entered the water.',
        motive:'The killer used sham pledges to win a matching grant and needed Emi to keep the real total off the air.',
        evidence:'Someone used 63 different names on donation forms but asked for all the receipts to go to one address.',
        alibi:'At 3:40 I stood next to Emi while she wore her medal for the winners’ photo.',
        twist:'The winners’ photo is from last year. Emi has a blue ribbon in it. This year’s green ribbons were still sealed in a box.'
      },
      {
        title:'The Spare Key', victim:'Noel Grant',
        brief:'At 8:08 PM, retired diver Noel Grant fell from the high board. A second key to a locker rented by his missing brother lay in his robe.',
        cause:'A fatal fall. A swimmer saw another person on the platform just as Noel was pushed.',
        motive:'The killer had been claiming the missing brother’s pension for years. Noel finally knew where the money went.',
        evidence:'Noel found his brother’s pension letters in the locker with a signed form asking to send future mail to a new address.',
        alibi:'At 8:08 I was in the sauna talking to the water polo team after practice.',
        twist:'The team played at another pool that night. At 8:30 their bus was still two towns away.'
      }
    ]
  },
  {
    id:'stadium', name:'Crown Stadium', zones:['West Lounge','Private Box','East Lounge'],
    cases:[
      {
        title:'Added Time', victim:'Alma Costa',
        brief:'Referee Alma Costa died in the players’ tunnel at 9:41 PM. A bet slip in her pocket predicted the exact minute of a goal she’d ruled out.',
        cause:'A fatal assault in the tunnel. The stretcher crew dismissed the crowd’s story of a collision on the pitch.',
        motive:'The killer had promised a betting ring that the goal would stand. Alma refused a payoff and kept the proof.',
        evidence:'Alma’s betting slip was wrapped around a receipt. Someone took out a large amount of cash that morning.',
        alibi:'At 9:41 I watched the winning goal from my seat in the east stands.',
        twist:'The big screen showed a replay at 9:41. Stadium footage shows the east stands empty and closed for repairs.'
      },
      {
        title:'Dead Air', victim:'Desmond King',
        brief:'At 8:15 PM, commentator Desmond King died in the radio booth. Listeners could still hear him talking about the game on the air.',
        cause:'Tests point to poisoning. The station was playing a recording when Desmond died.',
        motive:'The killer had used a fake recording of Desmond to sell a bogus investment. He planned a warning at half-time.',
        evidence:'A printout in the booth shows that all the money from the investment ad went to one person.',
        alibi:'At 8:15 I called from home and talked to Desmond live on the radio.',
        twist:'At 8:15 the station replayed an interview from last Sunday. Desmond even named last week’s visiting team.'
      },
      {
        title:'In Loving Memory', victim:'Grace Osei',
        brief:'At 5:52 PM, architect Grace Osei fell from a ramp above the memorial wall. On the new brass plaque someone had crossed out a single name.',
        cause:'A fatal fall. A fan’s panorama captures an outstretched arm pushing Grace at the top of the ramp.',
        motive:'The killer blamed Grace for a relative’s death in an old stand collapse and saw her new plaque as an insult.',
        evidence:'A relative of someone who died in the stadium collapse signed a petition to take Grace’s name off the memorial.',
        alibi:'At 5:52 I stood on the field holding one end of the memorial banner.',
        twist:'The wind ripped the banner in two at 5 PM. The grounds crew packed both halves away before the gates opened.'
      },
      {
        title:'The Away Colours', victim:'Tariq Abbas',
        brief:'At 6:06 PM, scout Tariq Abbas died in the visiting team’s locker room. Every jersey had the same name on it. The player didn’t exist.',
        cause:'An assault proved fatal. The broken bench was already visible in the club’s morning team photo.',
        motive:'The killer invented a young prospect and took fees for a transfer. Tariq had come to meet the player in person.',
        evidence:'Inside a box of jerseys, someone left instructions to take publicity photos of the shirts without the player.',
        alibi:'I was on the fans’ train home at 6:06. We left right at six.',
        twist:'The train never left the depot that evening. The first replacement bus left the stadium at 6:45.'
      }
    ]
  },
  {
    id:'observatory', name:'Northlight Observatory', zones:['West Wing','Dome','East Wing'],
    cases:[
      {
        title:'A Comet Twice', victim:'Sana Mir',
        brief:'At 1:23 AM, astronomer Sana Mir died under the dome. On her desk were two comet photos taken ten years apart. The exact same cloud appeared in both.',
        cause:'A fatal assault. The examiner dismissed a rumour that Sana had fainted at the eyepiece.',
        motive:'The killer had claimed a discovery prize with a recycled image. Sana planned to publish the prints side by side.',
        evidence:'Someone applied for a prize for the new photo. Stapled to the application is a request for the old photo from the archive.',
        alibi:'At 1:23 AM I showed guests the comet through the telescope on the terrace.',
        twist:'The comet dropped below the horizon at 11:48 PM. Even from the highest terrace, nobody could see it after that.'
      },
      {
        title:'The Red Horizon', victim:'Felix Nash',
        brief:'At 11:19 PM, night photographer Felix Nash fell from the roof. A year-old panorama on his laptop showed the first glimmer of the valley fire.',
        cause:'The fall was fatal. A second person appears in the final frames of a time-lapse, shoving Felix out of view.',
        motive:'The killer collected insurance on a workshop fire and feared Felix could prove it began before the lightning storm.',
        evidence:'Felix’s photo shows the workshop already on fire before the lightning strike blamed in the insurance claim.',
        alibi:'At 11:19 PM I paid for two coffees at the café counter.',
        twist:'The café closed at sunset. The receipt for two coffees says 11:19 AM, earlier that morning.'
      },
      {
        title:'A Star for Iris', victim:'Vera Cole',
        brief:'At 8:33 PM, science writer Vera Cole collapsed at a dedication for a girl named Iris. Six families arrived with deeds to the very same star.',
        cause:'Poisoning is the likely cause. Vera’s host confirms she felt ill before the reception began.',
        motive:'The killer sold grieving families exclusive naming rights and learned Vera had brought them together for a story.',
        evidence:'Six families paid six different prices to name the same star. The same person signed every certificate.',
        alibi:'At 8:33 I stood with Iris’s parents in the gift shop and helped them pick a star map.',
        twist:'Iris’s parents joined by video from another country. Her classmates put paper stars on the two empty seats.'
      },
      {
        title:'The Seventh Chair', victim:'Robin Hale',
        brief:'At 2:04 AM, expedition leader Robin Hale died in the map room. Seven chairs stood around a table set for the six survivors of a polar winter.',
        cause:'A fatal assault. Robin’s final voice memo captures a second person demanding the field journal back.',
        motive:'The killer had lied about the search for a lost explorer and wanted Robin’s account buried before the inquiry.',
        evidence:'A signed report says the search for the missing explorer lasted a week. Robin’s maps show just one day of searching.',
        alibi:'At 2 AM I stood inside the dome with the survivors as they lit seven candles.',
        twist:'The survivors lit six candles. They were all outside, at the spot where the expedition started.'
      }
    ]
  }
]

const added=[...manor,...theatre,...stadium]
const scripts=[...west,...east]
export const venues=original.map((v,i)=>({
  ...v,cases:[...v.cases.map((file,j)=>({...file,...scripts[i*4+j]})),...added[i]]
}))
venues.push({id:'liner',name:'The Mariner',zones:['Port Lounge','Grand Salon','Starboard Lounge'],cases:voyage})
const records=[...westRecords,...eastRecords]
venues.forEach((v,i)=>v.cases.forEach((file,j)=>{file.record=records[i][j]}))
export const totalFiles=venues.reduce((n,v)=>n+v.cases.length,0)
export function fileNumber(s){return s.venue*10+s.caseNo+1}
