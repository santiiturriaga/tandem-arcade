// The register changes on each playthrough. Each guest has a reason to
// want the recording heard, and a reason to keep it private.
export const files=[
  {
    title:'The woman in the blue hat',name:'Rose Dale',actor:0,
    request:'A woman keeps calling to ask for a blue hat. We found it in a hatbox from 1925. It was still wet.',
    scoop:'Rose was a switchboard operator. On the night of the flood she called every room. The papers gave the credit to Crane.',
    defense:'Rose used a false name here. My father paid for her passage out of New York. Ask yourself who she was running from.',
    memory:'I called all six rooms. Then I asked them to take my name off the register. I never asked them to take my whole life.',
    broadcast:'The morning paper prints Rose’s name above the list of people she saved. By noon, a man in a wet coat is asking for her address.',
    private:'A woman in a blue hat slips into a cab. The driver doesn’t ask her name. A handprint blooms on the inside of your window.'
  },
  {
    title:'The supper reservation',name:'Arthur Lane',actor:3,
    request:'Someone orders two suppers at eight. The waiter locks the dining room. Ten minutes later both chairs are warm.',
    scoop:'Arthur waited here for his daughter Ruth. He said the hotel had put her out in the rain. Nobody believed him.',
    defense:'Ruth survived. She lives under another name. I paid her tuition myself. What would you gain by bringing strangers to her door?',
    memory:'I saved a seat for Ruth every night. I just wanted her to know where to find me. I can hear her now. She’s right behind you.',
    broadcast:'A woman walks into the studio and asks for the recording of her father. Behind her, every empty chair turns to face the microphone.',
    private:'You leave two settings by the window. When the waiter comes back with coffee, there are two clean plates and a tip from 1925.'
  },
  {
    title:'The last exposure',name:'June Ellis',actor:14,
    request:'A photographer developed six pictures of an empty room. The same guest appears in each one, a little closer to the lens.',
    scoop:'June photographed the seventh floor before the walls went up. You can see seven doors in her last picture. I have the negative.',
    defense:'Turn the negative over. Those people hid here from the police. June promised they’d never have to see their faces in the paper.',
    memory:'I wanted one picture to prove the room existed. Look at the mirror behind me. Count the people holding the camera.',
    broadcast:'By morning, the photograph hangs in every newsstand on Lexington. Two figures in the back are wearing the coats you wore tonight.',
    private:'You seal the negative in June’s envelope. The morning clerk hands you a photograph of yourselves sleeping in Room 707.'
  },
  {
    title:'The midnight orchestra',name:'Louis Fox',actor:5,
    request:'There’s music in the ballroom every midnight. We sold the last violin in March. The piano is locked.',
    scoop:'Louis ran a dance band upstairs. When Crane bought the hotel, he put his own name on every song. The original session is on a wax disc.',
    defense:'Louis owed money to men who took fingers instead of cash. A different name on the record let him keep playing. Listen to him first.',
    memory:'My wife wrote the tune. I promised I would get her name on it, just once. It’s Ida. Please remember that.',
    broadcast:'For the first time, a New York announcer introduces a song by Ida Fox. Seven people applaud in the empty ballroom.',
    private:'You slip the record under Ida’s door. The music follows you down the block, even after you turn the corner.'
  },
  {
    title:'The courier’s receipt',name:'Edith Shaw',actor:12,
    request:'A parcel arrived for a guest in 707. The messenger says he collected it from our own front desk tomorrow morning.',
    scoop:'Edith kept the payroll. She had proof that seven hotel workers were never paid. Crane told the city those people didn’t exist.',
    defense:'The parcel contains their addresses. My father took them off the books because they were organizing a strike. Others are still looking for them.',
    memory:'My ledger is in the parcel. Read the wages out loud. I want the men downstairs to know what they’re worth.',
    broadcast:'The morning shift puts down its trays. The lobby fills with people waiting for back pay. The seventh person in line casts no shadow.',
    private:'You hand the parcel to the kitchen staff. In your pocket is a receipt dated tomorrow, signed in your own handwriting.'
  },
  {
    title:'The ice key',name:'Elias Ward',actor:15,
    request:'A frozen key turns up on the desk every morning. It melts before we can read the number. The water tastes like the sea.',
    scoop:'Elias was the building engineer. He warned Crane that sealing Room 707 would trap water in the stairwell. The warning disappeared.',
    defense:'The order to close that door carries Elias’s signature too. His widow still lives on his pension. She’ll lose it if this goes public.',
    memory:'I signed it. I thought the room was empty. Every night since, someone on the other side has been turning the handle.',
    broadcast:'The city orders the wall opened. Water pours down the stairs for an hour. They find one dry pair of shoes in the room.',
    private:'You return the key to his widow. She hangs it beside six others. For a moment you hear the sea behind her apartment door.'
  }
]

export const cast=[
  {name:'Alma Reed',role:'Night manager',actor:10},
  {name:'Irene March',role:'City desk reporter',actor:4},
  {name:'Victor Crane',role:'Hotel owner',actor:7}
]
export function conversation(s){
  const f=files[s.file]
  if(s.reading===-1)return {
    ...cast[0],turns:[0,1,0,1],lines:[
      'Welcome to the Meridian. You’re the people I called about the phone?',
      s.solo?'That’s me. Which room is having trouble?':'That’s us. Which room is having trouble?',
      'Seven-oh-seven. They’ve called three times since lunch. The last door on that floor is 706.',
      s.solo?'I’ll take the elevator up. May I borrow your flashlight?':'We’ll take the elevator up. Can we borrow that flashlight?'
    ]}
  if(s.reading===3)return {name:'A voice on the line',role:'Room 707',turns:[0,2,0],lines:[
    'Hello? I can hear your shoes on the other side of the wall.',
    'Where are you? There’s only a window here.',
    'Tell Alma I found her key. Ask her why the other two are still in the hotel.'
  ]}
  if(s.reading===-2)return {...cast[0],turns:[1,0,0,2],lines:[
    'Someone picked up on seven. They said they found your key.',
    'My brother made three keys with little skulls on them. He locked something under this building in 1925.',
    f.request,
    'Irene and Mr. Crane were here that night. Let’s hear what they remember.'
  ]}
  if(s.reading===0)return {...cast[1],turns:[0,1,0],lines:[
    f.scoop,'How do we get through to the caller?',
    'Lend me the spare key. There’s a recording inside the ballroom piano.'
  ]}
  if(s.reading===1)return {...cast[2],turns:[0,2,0],lines:[
    f.defense,'You think we should keep this quiet?',
    'Listen first. Give me the spare key and I’ll trace that line through the switchboard.'
  ]}
  return {name:f.name,role:'Room 707',turns:[0,1,0,0],lines:[
    f.memory,
    'Alma said there were three keys. Where are the others?',
    'Take mine. The second fell through the grate at the pool. The cook hid the last one on ice.',
    'When you have all three, call Alma from the roof. Don’t trust the phones down here.'
  ]}
}
export function lineSpeaker(s){
  const info=conversation(s),who=s.solo&&info.turns[s.line]?1:info.turns[s.line]
  return who?{name:who===1?'Ellis':'Morgan',role:'Investigator',who}:info
}
export const notebook=s=>{
  const f=files[s.file]
  return [
    f.request,
    ...(s.heard[0]?[f.scoop]:[]),
    ...(s.heard[1]?[f.defense]:[]),
    ...(s.seal?[f.memory]:[])
  ]
}
export const outcome=s=>{
  const f=files[s.file]
  const pair=s.trust===s.verdict
  return {
    headline:s.verdict===0?'On the air':'A private line',
    text:s.verdict===0?f.broadcast:f.private,
    after:pair?(s.trust===0?'Irene signs her story.':'Crane leaves the spare key with you.'):
      (s.trust===0?'Irene tears up tomorrow’s front page.':'Crane quietly removes his name from the hotel.')
  }
}
