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
    ...cast[0],lines:[
      'Detectives? I sent the cab. Our switchboard keeps getting calls from Room 707. Our seventh floor ends at 706. See that lamp? It goes out every time the caller takes a breath.',
      f.request,
      'Irene March is here to write the story. Victor Crane owns this place. He wants it buried. Talk to both before you decide who gets the spare key.'
    ]}
  if(s.reading===0)return {...cast[1],lines:[
    f.scoop,'There’s a recording behind that wall. Give me the spare key and I’ll show you how to open the lock in the piano.'
  ]}
  if(s.reading===1)return {...cast[2],lines:[
    f.defense,'Give me the key. I can trace the line through the switchboard. You can speak to the caller without putting their name in the news.'
  ]}
  return {name:f.name,role:'Tenant   /   Room 707',actor:f.actor,lines:[
    f.memory,
    s.trust===0?'Irene found my recording, just as she promised. There’s a transmitter on the roof. You can make the city hear me.':'Victor connected my line. He hasn’t told you everything. You can still put this call on the air from the roof.',
    'The light above the hotel keeps pulling me back. Tune the signal. Let me finish the call.'
  ]}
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
