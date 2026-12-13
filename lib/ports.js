// Keep the game bundles out of the library. The player loads one on launch.
export const ports = [
  {
    id:'drivesim',title:'DriveSim',genre:'Sports',dimension:'3D',maxPlayers:8,color:'#ff8352',
    goal:'Pick from 41 cars. Cruise the highway with friends or race through traffic.',
    controls:'Drive with WASD. Hold Shift for nitro and press Space to brake.',
    tip:'Press C to change the camera or G to open the garage.',
    notice:'A Tandem party puts everyone in the same private convoy.',
    tags:'driving racing simulator cars convoy'
  },
  {
    id:'sunward',title:'Sunward',genre:'Adventure',dimension:'2D',maxPlayers:1,color:'#ffad4e',
    goal:'Get 240 settlers to Haven. Choose a route, ration supplies and look after your crew.',
    controls:'Use the arrows to choose and Enter to confirm. Space advances dialogue. Esc pauses the voyage.',
    tip:'Pick Guided to let your crew manage supplies, or Classic to plan every shift yourself.',
    tags:'Oregon Trail space voyage story strategy'
  },
  {
    id:'chimpillion',title:'Chimpillion',genre:'Party',dimension:'2D',maxPlayers:8,color:'#ffe047',target:350,
    goal:'Answer seven trivia prompts on the way down to the forest floor. Rare answers earn more bananas.',
    controls:'Type an answer and press Enter or tap the arrow to lock it in. You have 25 seconds per prompt.',
    tip:'Choose from 1,530 prompts across 10 topics. In a team, the first accepted answer counts for everyone.',
    tags:'Deep Cut deepcut quiz daily trivia'
  },
  {
    id:'greymere',title:'Crown of Crestwood',genre:'Adventure',dimension:'2D',maxPlayers:2,color:'#edbc72',
    goal:'Grow a kingdom through the seasons. Trade for supplies and rule alone or with a friend.',
    controls:'Press Enter to start or M for multiplayer. I opens your inventory and T opens trade.',
    tip:'For two players, the host selects a realm and presses Enter. Your partner joins automatically.',
    notice:'Loads the online edition of Crown of Crestwood. Each realm supports two players.',
    tags:'strategy kingdom pixel art'
  },
  {
    id:'alpine',title:'Alpine Descent',genre:'Sports',dimension:'3D',maxPlayers:8,color:'#91d9ff',
    goal:'Carve down Whistler, ride the gondola to Blackcomb and find your next run.',
    controls:'Hold W to build speed, carve with A and D, brake with S and jump with Space.',
    tip:'Press M for the trail map and E to board a lift. Meet your party at Roundhouse.',
    notice:'Online play uses a private Tandem slope. The resort loads directly from Alpine.',
    tags:'skiing snow mountain racing'
  },
  {
    id:'fractle',title:'Fractle Island',genre:'Adventure',dimension:'3D',maxPlayers:1,color:'#6ce6cc',
    goal:'Sail between islands, shrink your boat to explore tight channels and cast a line.',
    controls:'Sail with WASD, resize with Q and E, and boost with Space. Press F to dock or G to fish.',
    tip:'Press H to find the spiral or M to check your chart.',
    tags:'fractal ocean exploration fishing'
  },
  {
    id:'tidefall',title:'TIDEFALL',genre:'Survival',dimension:'3D',maxPlayers:1,color:'#35d2bb',
    goal:'Survive a shipwreck and climb from the jungle canopy to a volcanic caldera.',
    controls:'Move with WASD, look with the mouse and press E to interact or climb. Hold Shift to sprint.',
    tip:'Press Tab to open your field journal. Keep an eye on hunger and press Q to eat.',
    tags:'first person island exploration'
  },
  {
    id:'joyshift',title:'Joyshift',genre:'Action',dimension:'3D',maxPlayers:1,color:'#f485ab',
    goal:'Pick one of ten cartridges, slide it into the console and play a retro arcade game.',
    controls:'Browse with the arrows and press Enter to insert a cartridge.',
    tip:'Press P to pause or Esc to return to the console.',
    tags:'retro arcade WebGL collection'
  },
  {
    id:'blina',title:'Neoncade',genre:'Party',dimension:'2D',maxPlayers:1,color:'#66eeff',
    goal:'Try six neon arcade games or experiment in seven interactive playgrounds.',
    controls:'Choose a game with a tap or click. Use touch, mouse or keyboard to play.',
    tip:'Each game has its own controls. You can play without a camera.',
    notice:'Loads the online edition of Neoncade. Hand tracking is optional on the original site.',
    tags:'neon arcade collection hand tracking'
  }
].map(meta=>({meta:{embedded:true,target:null,...meta}}))
