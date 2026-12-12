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
        brief:'At 9:12 PM, estate lawyer Leon Fisk died at the centenary supper. Twelve guests sat down. A fresh copy of the will lay at the thirteenth place.',
        cause:'Poisoning. The wine was clean, and Leon had gone pale well before the toast.',
        motive:'The killer stood to inherit the manor until Leon found a living heir in Lisbon.',
        evidence:'A torn passenger list under the spare chair bears the suspect’s handwriting. The heir’s name is circled.',
        alibi:'I was collecting our surprise guest from the station at 9:12.',
        twist:'The heir arrived by car at eight. A ticket clerk working alone all evening says nobody came to the station.'
      },
      {
        title:'The Blue Waltz', victim:'Miriam Lake',
        brief:'At 11:05 PM, archivist Miriam Lake fell from the gallery during a waltz. Her last text read “You can hear the truth at the end of side B.”',
        cause:'The fall was fatal. A reflection in the piano lid on a guest’s video shows a second figure pushing Miriam.',
        motive:'The killer had collected royalties for years on a waltz that belonged to the Blackwood estate.',
        evidence:'A record sleeve by the stairs holds the suspect’s royalty claim and a 1926 score signed by the family.',
        alibi:'I sat beside the pianist on the bench downstairs through the entire waltz.',
        twist:'The pianist’s bench is empty throughout the video. The restored grand plays punched paper rolls.'
      },
      {
        title:'The Silent Bid', victim:'Inez Carter',
        brief:'Auctioneer Inez Carter slumped over her desk at 8:42 PM. The emerald necklace had just sold for a fortune to a bidder dead since March.',
        cause:'A medical report confirms poisoning. The fainting spell witnesses blamed on the heat was the first sign.',
        motive:'The killer needed Inez quiet about an auction ring that used dead clients’ names to drive up prices.',
        evidence:'Inside the empty jewel case is a list of fictitious bids. The suspect’s initials appear beside each cut.',
        alibi:'I was upstairs on the phone. Inez read the emerald bids aloud to me.',
        twist:'Inez lost her voice that afternoon. Her deputy took every phone bid while she followed the sale on paper.'
      },
      {
        title:'Snow in July', victim:'Rafael Dunn',
        brief:'At 10:16 PM, photographer Rafael Dunn died in the winter garden. White flakes clung to a July wedding portrait he had carried there.',
        cause:'A fatal assault. The white flakes came from a torn photograph, and the broken window was old damage.',
        motive:'The killer had spent years denying a second marriage. Rafael was about to show both wedding albums in court.',
        evidence:'The scraps behind a planter complete a portrait of the suspect signing a marriage register under another name.',
        alibi:'I was outside posing for the sparkler photo at 10:16.',
        twist:'Rain kept the party indoors. The glittering send-off in the wedding feed was filmed at last night’s rehearsal.'
      }
    ]
  },
  {
    id:'museum', name:'Meridian Museum', zones:['Fossil Hall','Eagle Court','Sky Gallery'],
    cases:[
      {
        title:'Blue Under Blue', victim:'Selma Ortiz',
        brief:'At 7:24 PM, conservator Selma Ortiz died beside a new seascape. A scan on her tablet showed another signature under the waves.',
        cause:'The examiner found evidence of a fatal assault. The ladder beside Selma was still folded and tied for delivery.',
        motive:'The killer had passed off a student painting as a lost masterpiece and kept the sale money.',
        evidence:'A folded receipt behind the stretcher shows the suspect bought the same canvas at a student fair for $35.',
        alibi:'I was in Eagle Court watching the unveiling at 7:24. I had a front-row seat.',
        twist:'The unveiling moved to Fossil Hall. Every chair in Eagle Court stayed stacked against the wall until eight.'
      },
      {
        title:'One Tooth Missing', victim:'Jonah Price',
        brief:'Fossil dealer Jonah Price collapsed at 6:38 PM beneath a sea reptile. A child had just pointed out that the display cast had one tooth too many.',
        cause:'Toxicology confirms poisoning. The café pastry blamed at first was still sealed in Jonah’s bag.',
        motive:'The killer sold the original fossil abroad and counted on a cast of a different specimen passing inspection.',
        evidence:'A freight invoice tucked into the display guide names the suspect as payee for a jaw with a missing tooth.',
        alibi:'I was riding the glass lift with the junior fossil club.',
        twist:'All six club members took the stairs with their teacher. Their continuous video starts on the ground floor at 6:36.'
      },
      {
        title:'A Voice on Loan', victim:'Nadia Ferris',
        brief:'At 9:03 PM, oral historian Nadia Ferris fell from the mezzanine. Her last exhibit played a confession once broadcast with the names cut out.',
        cause:'The fall was fatal. Two visitors saw Nadia shoved, but the exhibition lights hid the other person’s face.',
        motive:'The killer once let an innocent friend take the blame for a fatal road accident. Nadia had the full recording.',
        evidence:'A transcript in the listening booth includes the suspect’s signed demand to cut the passage about driving.',
        alibi:'I was listening to the French tour in booth six the whole time.',
        twist:'The French recording premiered the next morning. Booth six held a silent display of handwritten letters.'
      },
      {
        title:'Room for One', victim:'Victor Shen',
        brief:'At 8:50 PM, curator Victor Shen died inside a mirrored installation. The crowd saw a dozen people enter. The artist insists only two were real.',
        cause:'The examiner ruled the death an assault. A power cut came several minutes after Victor stopped moving.',
        motive:'The killer needed the museum land to settle a debt. Victor was the last trustee holding out against a sale.',
        evidence:'A folded bid between the mirrors promises the suspect a fee if the land sells before Friday’s debt deadline.',
        alibi:'I was outside taking a group photo under the lit museum sign.',
        twist:'The neon lettering came down at noon for restoration. The group’s photo shows the old spring exhibition banner.'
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
        evidence:'A tour contract in the green room carries a copy of Kavya’s autograph and the suspect’s payment details.',
        alibi:'I was at the stage door at 10:14, helping the band load their bags.',
        twist:'The entire band had left by ten to catch the night train. The sound engineer played a rehearsal take.'
      },
      {
        title:'House Seats', victim:'Owen Webb',
        brief:'At 8:26 PM, box office manager Owen Webb fell from the dress circle. All sixteen front-row seats were empty on a sold-out charity night.',
        cause:'A fatal fall. Two ushers saw a struggle in the circle, then a figure pull away as Owen went over.',
        motive:'The killer had cancelled seats reserved for sick children and kept the refunds. Owen was calling the donors.',
        evidence:'A refund ledger under seat A1 shows sixteen payments to the suspect, all against the same charity booking.',
        alibi:'I sat in A1 from the overture until the interval.',
        twist:'The cast filmed the first act facing the audience. All of row A is visible and empty through the final chorus.'
      },
      {
        title:'The Sixth Draft', victim:'Malik Drew',
        brief:'At 7:47 PM, playwright Malik Drew died in the prompt corner. His new ending named a real person in a play advertised as pure fiction.',
        cause:'A fatal assault. The crash heard by the audience was a sound cue that came two minutes earlier.',
        motive:'The killer had abandoned a business partner to ruin. Malik’s new ending would make the betrayal public.',
        evidence:'The last page in the prompt book quotes a private letter in which the suspect promised to split the proceeds.',
        alibi:'I was buying a programme from the usher at the lobby desk.',
        twist:'A printing error delayed the programmes. The desk stayed empty until the first cartons arrived at 8:15.'
      },
      {
        title:'The White Mask', victim:'Clara Wynn',
        brief:'At 11:31 PM, costume collector Clara Wynn died at a masked benefit. Three guests wore copies of a mask buried with a dancer forty years ago.',
        cause:'Poisoning confirmed. Clara had removed her mask and was already ill before the champagne was poured.',
        motive:'The killer sold Clara a supposed original and feared she would expose a trade in fake costumes.',
        evidence:'In Clara’s hatbox is a bulk order for four identical masks, charged to the suspect weeks before the sale.',
        alibi:'I stood on stage with the other white masks for photos from 11:20 on.',
        twist:'The photographer’s first frame is stamped 11:57. The stage stayed bare all through the 11:30 prize draw.'
      }
    ]
  },
  {
    id:'pool', name:'Azure Swim Club', zones:['West Deck','Poolside','East Deck'],
    cases:[
      {
        title:'A Dead Heat', victim:'Petra Wu',
        brief:'At 6:18 AM, timekeeper Petra Wu was found dead in lane four. A photo of a dead heat from ten years ago was drying on the starting block.',
        cause:'The examiner suspects drowning during a struggle. A witness heard Petra arguing with someone on the empty deck.',
        motive:'The killer paid to break a tie that decided a scholarship. Petra had promised the losing family a public apology.',
        evidence:'Inside Petra’s clipboard, a deposit slip names the suspect as the source of a payment on the morning of the tie.',
        alibi:'I was doing lengths in lane two from six until half past.',
        twist:'The early squad spent that half hour laying out a floating obstacle course across lanes one through three.'
      },
      {
        title:'Salt in the Shallows', victim:'Basil Ward',
        brief:'Developer Basil Ward was found dead in the shallow end at 9:32 PM. His evening shoes were full of sand from a beach that no longer exists.',
        cause:'A fatal assault preceded the immersion. The examiner ruled out an accidental drowning.',
        motive:'The killer lost a family home to Basil’s resort and had sworn to stop him buying the swim club too.',
        evidence:'A jar of sand in Basil’s locker bears the suspect’s old street address and a note reading “You’ve taken enough.”',
        alibi:'I was at the outdoor bar watching the tide come in at 9:30.',
        twist:'The bar was dismantled in April. A solid wall separates the old terrace from the sea during construction.'
      },
      {
        title:'Blue Ribbon', victim:'Emi Foster',
        brief:'At 3:40 PM, charity swimmer Emi Foster died on the deck after a record swim. Her pledge board showed the same donor 63 times under different names.',
        cause:'The examiner found evidence of poisoning. A teammate had noticed Emi was unwell before she entered the water.',
        motive:'The killer used sham pledges to win a matching grant and needed Emi to keep the real total off the air.',
        evidence:'Sixty-three pledge slips in the towel cart give the suspect’s address for a tax receipt.',
        alibi:'I was in the winners’ photo beside Emi at 3:40.',
        twist:'Emi’s medal in that photo bears last year’s blue ribbon. This year’s green ribbons were still boxed when she died.'
      },
      {
        title:'The Spare Key', victim:'Noel Grant',
        brief:'At 8:08 PM, retired diver Noel Grant fell from the high board. A second key to a locker rented by his missing brother lay in his robe.',
        cause:'A fatal fall. A swimmer saw another person on the platform just as Noel was pushed.',
        motive:'The killer had been claiming the missing brother’s pension for years. Noel finally knew where the money went.',
        evidence:'The locker holds returned pension statements and a forwarding request signed by the suspect.',
        alibi:'I was in the sauna chatting to the water polo squad after practice.',
        twist:'The squad played away that night. Their team bus was still two towns over at 8:30.'
      }
    ]
  },
  {
    id:'stadium', name:'Crown Stadium', zones:['West Lounge','Private Box','East Lounge'],
    cases:[
      {
        title:'Added Time', victim:'Alma Costa',
        brief:'At 9:41 PM, referee Alma Costa died in the players’ tunnel. A betting slip in her pocket predicted the exact minute of a goal she had disallowed.',
        cause:'A fatal assault in the tunnel. The stretcher crew dismissed the crowd’s story of a collision on the pitch.',
        motive:'The killer had promised a betting ring that the goal would stand. Alma refused a payoff and kept the proof.',
        evidence:'A receipt tucked inside the folded bet traces a large cash withdrawal to the suspect that morning.',
        alibi:'I was in the east stand when the winning goal went in at 9:41.',
        twist:'That finish was a replay on the big screen. A wide shot at 9:41 shows the entire east stand empty for repairs.'
      },
      {
        title:'Dead Air', victim:'Desmond King',
        brief:'At 8:15 PM, commentator Desmond King died in the radio booth. Listeners still heard him calling the match, right down to a sudden downpour.',
        cause:'Toxicology points to poisoning. The broadcast ran on a delay, which explains the voice after death.',
        motive:'The killer had used a fake recording of Desmond to sell a bogus investment. He planned a warning at half-time.',
        evidence:'A printout on the booth floor lists the suspect as the sole recipient of the advertised investment funds.',
        alibi:'I spoke to Desmond live on air at 8:15 from my flat.',
        twist:'The station aired an interview from last Sunday. Desmond even refers to that day’s visiting team by name.'
      },
      {
        title:'In Loving Memory', victim:'Grace Osei',
        brief:'At 5:52 PM, architect Grace Osei fell from a ramp above the memorial wall. On the new brass plaque someone had crossed out a single name.',
        cause:'A fatal fall. A fan’s panorama captures an outstretched arm pushing Grace at the top of the ramp.',
        motive:'The killer blamed Grace for a relative’s death in an old stand collapse and saw her new plaque as an insult.',
        evidence:'A folded petition at the wall asks for Grace’s name to be removed. The suspect signed as next of kin.',
        alibi:'I was on the pitch holding one end of the memorial banner at 5:52.',
        twist:'Wind tore the banner at five. The grounds crew had already packed both halves away before the gates opened.'
      },
      {
        title:'The Away Colours', victim:'Tariq Abbas',
        brief:'At 6:06 PM, talent scout Tariq Abbas died in the away dressing room. Every shirt bore the name of a player who had never existed.',
        cause:'An assault proved fatal. The broken bench was already visible in the club’s morning team photo.',
        motive:'The killer invented a young prospect and took fees for a transfer. Tariq had come to meet the player in person.',
        evidence:'A shirt carton holds a request from the suspect for a publicity shoot with no player present.',
        alibi:'I was taking the supporters’ train home. It pulled out at six sharp.',
        twist:'That train stood at the depot all evening. The first replacement coach left the stadium at 6:45.'
      }
    ]
  },
  {
    id:'observatory', name:'Northlight Observatory', zones:['West Wing','Dome','East Wing'],
    cases:[
      {
        title:'A Comet Twice', victim:'Sana Mir',
        brief:'At 1:23 AM, astronomer Sana Mir died beneath the dome. On her desk, two discovery prints dated a decade apart shared the same streak of cloud.',
        cause:'A fatal assault. The examiner dismissed a rumour that Sana had fainted at the eyepiece.',
        motive:'The killer had claimed a discovery prize with a recycled image. Sana planned to publish the prints side by side.',
        evidence:'The suspect’s prize application is stapled to a request for the original print from the archive.',
        alibi:'I was showing guests the comet through the terrace telescope.',
        twist:'The sky was clear, but the comet had set before midnight. Even the highest terrace lost sight of it by 11:48.'
      },
      {
        title:'The Red Horizon', victim:'Felix Nash',
        brief:'At 11:19 PM, night photographer Felix Nash fell from the roof. A year-old panorama on his laptop showed the first glimmer of the valley fire.',
        cause:'The fall was fatal. A second person appears in the final frames of a time-lapse, shoving Felix out of view.',
        motive:'The killer collected insurance on a workshop fire and feared Felix could prove it began before the lightning storm.',
        evidence:'Felix marked the suspect’s workshop on a contact sheet beside an insurance claim blaming a later lightning strike.',
        alibi:'I was downstairs at the café paying for two coffees at 11:19.',
        twist:'The receipt is for 11:19 AM. The café manager closed at sunset and took the only till to the village.'
      },
      {
        title:'A Star for Iris', victim:'Vera Cole',
        brief:'At 8:33 PM, science writer Vera Cole collapsed at a dedication for a girl named Iris. Six families arrived with deeds to the very same star.',
        cause:'Poisoning is the likely cause. Vera’s host confirms she felt ill before the reception began.',
        motive:'The killer sold grieving families exclusive naming rights and learned Vera had brought them together for a story.',
        evidence:'Behind the lectern, six matching certificates carry the suspect’s signature and six different prices.',
        alibi:'I was in the gift shop helping Iris’s parents choose a star map.',
        twist:'Iris’s parents joined by video from overseas. Their empty seats held paper stars folded by her classmates.'
      },
      {
        title:'The Seventh Chair', victim:'Robin Hale',
        brief:'At 2:04 AM, expedition leader Robin Hale died in the map room. Seven chairs stood around a table set for the six survivors of a polar winter.',
        cause:'A fatal assault. Robin’s final voice memo captures a second person demanding the field journal back.',
        motive:'The killer had lied about the search for a lost explorer and wanted Robin’s account buried before the inquiry.',
        evidence:'An atlas holds a signed statement from the suspect claiming a week of searches. Robin’s maps show just one day.',
        alibi:'I was in the dome watching the survivors light seven candles at two.',
        twist:'The seventh chair stayed empty. Only six candles were lit, all outside at the spot where the expedition began.'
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
