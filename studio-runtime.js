
'use strict';
const studioRoot=new URL('./',document.currentScript.src);
const studioBase=document.querySelector('base')??document.createElement('base');
studioBase.href=studioRoot.href;
if(!studioBase.isConnected)document.head.prepend(studioBase);
const miniVeloRim=406;
const wheelSizes=[[152,'10″ (152)'],[203,'12″ (203)'],[349,'16″ (349)'],[miniVeloRim,'20″ (406)'],[451,'20″ (451)'],[507,'24″ (507)'],[559,'26″'],[571,'650c'],[584,'650b'],[622,'700c'],[630,'27″'],[686,'32″ (686)']];
const wheelPresets=[['Pursuit',571,622],['Standard track',622,622],['32″ gravel',686,686],['20″ mini-velo',miniVeloRim,miniVeloRim],['16″ mini-velo',349,349]];
const anodizedPalette=[
  ['Pink',[216,62,151]],['Red',[190,30,50]],['Orange',[227,85,23]],['Yellow',[216,166,22]],
  ['Green',[20,163,92]],['Blue',[25,154,210]],['Navy Blue',[45,67,167]],['Purple',[150,65,192]],['Black',[39,41,46]]
];
const tireTypes=[[0,'Road'],[1,'Commuter'],[2,'Gravel'],[3,'Mountain']];
const tireTreads=[[0,'Match tire type'],[1,'Slick'],[2,'Diamond file'],[3,'Chevron'],[4,'Gravel blocks'],[5,'Trail knobs']];
const defaultTireTreads=[1,3,4,5];
const mmHundredth=value=>Math.round(value*100)/100;
const stockDiameters={
  topTubeOD:{min:20,max:60,quick:[25.4,28.6,31.7,31.75,31.8,34.9,38.1]},
  downTubeOD:{min:20,max:65,quick:[28.6,31.7,31.75,31.8,34.9,38.1,40,42,44.5]},
  seatTubeOD:{min:20,max:60,quick:[28.6,31.7,31.75,31.8,34.9,35]},
  headTubeOD:{min:28,max:65,quick:[36,38.1,44,46,48,50]},
  seatStayOD:{min:8,max:30,quick:[12.7,14,15.9,16,17,19]},
  chainStayOD:{min:10,max:35,quick:[16,18,19,19.05,22.2]},
  bbShellOD:{min:36,max:58,quick:[36,38.1,40,42,46,54,58],fixed:true}
};
const stockODLabel=value=>value.toFixed(2)+' mm';
function discBrakeFields(end,label){
  return [
    [end+'DiscMount',label+' caliper mount',0,[[0,'None'],[1,'International Standard'],[2,'Post mount'],[3,'Flat mount']]],
    [end+'RotorDiameter','Rotor diameter',160,140,223,.5],
    [end+'RotorThickness','Rotor thickness',1.8,1.5,3,.05],
    [end+'RotorInterface','Hub interface',0,[[0,'6-bolt'],[1,'Center Lock']]],
    [end+'RotorInset','Rotor center from hub end',15,6,32,.1],
    [end+'BrakeAngle','Caliper clocking from forward',end==='front'?135:81,0,180,.5,'°'],
    [end+'CaliperOffset','Caliper radial offset',0,-12,18,.25],
    [end+'CaliperWidth','Caliper body width',38,24,56,.5],
    [end+'CaliperLength','Caliper body length',56,38,80,.5]
  ];
}
// Stable device IDs are stored with each build. Dimensions are width, length and depth in mm.
const bikeComputers={
  1:{name:'Garmin Edge 1060',width:58.5,length:107,depth:16.3,radius:10,kind:'edge',trim:[188,205,214]},
  2:{name:'Garmin Edge 1050',width:60.2,length:118.5,depth:16.3,radius:9,kind:'edge',trim:[178,190,199]},
  3:{name:'Wahoo ELEMNT ACE',width:71,length:125,depth:20,radius:8,kind:'ace',trim:[66,149,246]},
  4:{name:'Hammerhead Karoo',width:61.7,length:102.8,depth:19.9,radius:12,kind:'karoo',trim:[252,105,61]},
  5:{name:'iPhone 17 Pro Max',width:78,length:163.4,depth:8.75,radius:16,kind:'phone',trim:[228,111,51]},
  6:{name:'iPhone 18 Pro Max',width:78,length:163.4,depth:8.75,radius:16,kind:'phone',trim:[149,57,51]}
};
const headlights={
  1:{name:'Lezyne Mega Drive 2400+',brand:'Lezyne',model:'Mega Drive 2400+',lumens:2400},
  2:{name:'Exposure Strada 13 SB',brand:'Exposure',model:'Strada 13 SB',lumens:2000},
  3:{name:'Knog Blinder 1300',brand:'Knog',model:'Blinder 1300',lumens:1300}
};
const gravelCogs=[10,11,12,13,15,17,19,21,24,28,32,38,46];
const bottleColors=[
  ['Frost',[232,237,232]],['Graphite',[51,55,60]],['Lavender',[186,157,247]],
  ['Flame',[243,72,45]],['Volt',[201,236,58]],['Lagoon',[37,188,180]],['Cobalt',[58,103,225]]
];
const bottleSizes=[[500,'500 mL'],[620,'620 mL'],[750,'750 mL'],[0,'Cage only']];
// Gear counts follow the catalog builds. Mesh dimensions are visual estimates.
// A kit overlays the manual controls so Original can restore them losslessly.
const groupsets={
  1:{brand:'Shimano',name:'Dura-Ace R9200 Di2',model:'dura',mark:'DURA-ACE',
    rings:[52,36],cogs:[11,12,13,14,15,16,17,19,21,24,27,30],line:44.5,spacing:3.55,
    crank:[37,40,48],trim:[206,218,236],pulleys:[11,11],cage:76},
  2:{brand:'Shimano',name:'GRX RX827 Di2',model:'grx',mark:'GRX',
    rings:[42],cogs:[10,12,14,16,18,21,24,28,33,39,45,51],line:49.7,spacing:3.55,
    crank:[50,56,57],trim:[171,183,172],pulleys:[13,13],cage:105},
  3:{brand:'Campagnolo',name:'Super Record Ultra 13',model:'ultra',mark:'SUPER RECORD',
    rings:[50,34],cogs:[10,11,12,13,14,15,16,18,20,23,26,29,33],line:45.8,spacing:3.35,
    crank:[33,31,38],trim:[233,216,184],pulleys:[12,12],cage:84}
};
function gearRange(kit){
  return kit.cogs[0]+'–'+kit.cogs.at(-1)+'T';
}
function gearCount(kit){
  return kit.rings.length+'×'+kit.cogs.length;
}
const groups = {
  'Frame geometry': [
    ['reach','Reach',410,45,530],['stack','Stack',490,270,650],
    ['head','Head tube angle',74,61,78,.5,'°'],['headLength','Head tube length',105,75,330],
    ['manualTopOffset','Top joint from head tube top',0,0,150],
    ['manualDownOffset','Down joint from head tube bottom',0,0,150],
    ['seat','Seat tube angle',75,55,80,.5,'°'],['seatTubeLength','Seat tube length',540,95,610],
    ['seatMastExtension','Seat mast extension',185,20,240],
    ['seatpostType','Seatpost type',0,[[0,'Integrated (ISP)'],[1,'Separate seatpost']]],
    ['seatpostDiameter','Seatpost diameter',27.2,[[25.4,'25.4 mm'],[27.2,'27.2 mm'],[30.9,'30.9 mm'],[31.6,'31.6 mm'],[34.9,'34.9 mm']]],
    ['wishbone','Seat stay style',0,[[0,'Paired stays'],[1,'Wishbone']]],
    ['stayMount','Seat stay mount',1,[[0,'Seat tube'],[1,'Top tube']]],
    ['stayRise','Seatstay height (− drop / + rise)',0,-220,150],
    ['stayOffset','Top-tube mount offset',75,55,145],
    ['rightTopStayOffset','Right stay fore-aft offset',55,-35,100],
    ['rightStayDrop','Right seat stay drop - Weis',0,0,100],
    ['stay','Chainstay length',390,270,650],['drop','Bottom bracket drop',52,-85,85],['tube','Main tube diameter',38,25,55],
    ['frameMaterial','Frame material',1,[[1,'Steel'],[3,'Aluminum'],[2,'Titanium']]]],
  'GPT frame': [['loopWidth','Loop spread',150,90,180]],
  'Integrated cockpit': [
    ['handlebarType','Handlebar type',0,[[0,'Preset / custom'],[1,'Flat'],[2,'Riser'],[3,'Drop bar'],
      [4,'Flared gravel drop'],[5,'Bullhorn'],[6,'Aero'],[7,'Moto'],[8,'Moustache'],
      [9,'Cruiser'],[10,'BMX'],[11,'Butterfly'],[12,'Swept loop']]],
    ['width','Bar width',600,380,800],['stem','Stem length',120,40,210],['stemAngle','Stem angle',-17,-35,45,1,'°'],
    ['back','Backsweep',6,0,55,1,'°'],['up','Upsweep',0,0,10,1,'°'],['rise','Bar rise',0,-30,280],
    ['bar','Bar diameter',22.2,22.2,31.8,.1],['curve','Curve transition',60,20,120],['spacer','Headset spacers',0,0,40]],
  'Bike computer': [
    ['bikeComputer','Device',0,[[0,'Off'],...Object.entries(bikeComputers).map(([id,device])=>[Number(id),device.name])]],
    ['computerMount','Mount',0,[[0,'Out front'],[1,'Over stem']]],
    ['computerScreen','Display',0,[[0,'Route map'],[1,'Ride data']]],
    ['computerTilt','Screen tilt',12,0,35,1,'°']],
  'Lights': [
    ['bikeLights','Lights',0,[[0,'Off'],[1,'On']]],
    ['headlight','Headlight',1,[[0,'Off'],...Object.entries(headlights).map(([id,l])=>[+id,l.name])]],
    ['beamPower','Beam power',100,5,100,1,'%'],['beamAim','Downward aim',14,0,35,1,'°'],
    ['taillight','Tail light · Garmin Varia RTL515',2,[[0,'Off'],[1,'Steady'],[2,'Blink']]],
    ['flashRate','Flash rate',60,30,120,5,'flashes/min']],
  'Wheels & tires': [
    ['frontRim','Front wheel',622,wheelSizes],
    ['rearRim','Rear wheel',622,wheelSizes],
    ['frontWheelStyle','Front wheel style',0,[[0,'Spoked'],[1,'Solid carbon disc'],[3,'3-spoke mag'],[4,'4-spoke mag'],[5,'5-spoke mag'],[6,'6-spoke mag']]],
    ['rearWheelStyle','Rear wheel style',0,[[0,'Spoked'],[1,'Solid carbon disc'],[3,'3-spoke mag'],[4,'4-spoke mag'],[5,'5-spoke mag'],[6,'6-spoke mag']]],
    ['frontDepth','Front rim depth',45,20,100],['rearDepth','Rear rim depth',45,20,100],
    ['frontTire','Front tire width',25,19,70],['frontTireType','Front tire type',0,tireTypes],
    ['frontTread','Front tread',0,tireTreads],
    ['rearTire','Rear tire width',25,19,70],['rearTireType','Rear tire type',0,tireTypes],
    ['rearTread','Rear tread',0,tireTreads]],
  'Water bottles': [
    ['waterBottles','Water bottles',0,[[0,'Off'],[1,'On']]],
    ['bottleMount','Placement',1,[[1,'Down tube'],[2,'Seat tube'],[3,'Both tubes']]],
    ...['down','seat'].flatMap((side,i)=>[
      [side+'BottleSize',i?'Seat tube':'Down tube',i?500:620,bottleSizes],
      [side+'BottleColor',i?'Seat bottle color':'Down bottle color',i?2:0,bottleColors.map(([name],i)=>[i,name])]
    ]),
    ['bottleCage','Cage finish',0,[[0,'Graphite'],[1,'Silver'],[2,'Anodized']]]
  ],
  'Component finish': [
    ['anodizedColor','Anodized color',7,anodizedPalette.map(([name],i)=>[i,name])],
    ['gripType','Grip type',0,[[0,'Ribbed rubber'],[1,'Smooth rubber'],[2,'Lock-on'],[3,'Wrapped tape']]]
  ],
  'Fork': [
    ['forkStyle','Fork style',0,[[0,'Crowned steel'],[1,'Carbon'],[2,'Oversized aluminum'],[3,'Straight blade']]],
    ['fork','Axle to crown',370,200,540],['rake','Fork rake',42,20,65],['blade','Fork blade diameter',26,16,38]],
  'Mini cargo racks': [['miniRackLength','Front basket length',340,250,420],['miniRackWidth','Front basket width',380,300,460],
    ['miniRearRackLength','Rear rack length',470,350,600],['miniRearRackWidth','Rear rack width',260,200,340]],
  'Cargo deck': [['deckLength','Deck length',700,600,850],['deckWidth','Deck width',450,330,600]],
  'Tandem fit': [['tandemSpacing','Rider spacing',670,570,790],['tandemMast','Rear mast extension',105,40,185]],
  'Dog sidecar': [['sidecarLength','Cabin length',690,580,830],['sidecarWidth','Cabin width',420,350,540]],
  'Chopper accessories': [['chopperForkExtension','Fork extension',880,120,1050],['chopperForkRake','Extra fork rake',36,24,43,1,'°'],['backrestHeight','Hairpin height',420,220,560]],
  'Trike accessories': [['rearBench','Rear bench',0,[[0,'Hidden'],[1,'Visible']]]],
  'Saddle fit': [['saddleType','Saddle type',0,[[0,'Low-profile sport'],[1,'3D-printed lattice'],
    [2,'Classic leather'],[3,'Carbon race'],[4,'Padded touring']]],['saddleSetback','Saddle setback',0,-30,50],['saddleTilt','Saddle tilt',0,-12,12,.5,'°'],
    ['saddleWidth','Saddle width',138,110,190]],
  'Pedaling fit': [['crankLength','Crank length',165,90,185],
    ['pedalType','Pedal type',0,[[0,'Flat'],[1,'Clip-in'],[2,'Straps'],[3,'Cages']]]],
  'Track drivetrain': [
    ['groupset','Groupset',0,[[0,'Original'],...Object.entries(groupsets).map(([key,k])=>[+key,k.brand+' '+k.name])]],
    ['groupRing','Front ring',0,[[0,'Outer'],[1,'Inner']]],
    ['groupGear','Rear sprocket',6,Array.from({length:13},(_,i)=>[i,String(i+1)])],
    ['chainringStyle','Crankset',0,[[0,'Auto'],[4,'Sugino 75'],[3,'RED XPLR PM'],[1,'ROTOR Aero'],[5,'Faceted track'],[2,'Vintage']]],['chainring','Chainring teeth',49,18,60,1,'T'],['cog','Rear cog teeth',15,12,22,1,'T'],
    ['gravelCog','Rear cassette',0,[[0,'Single cog'],...gravelCogs.map(t=>[t,'1×13 · '+t+'T'])]]],
  'Wheel axles': [
    ['frontOLD','Front hub spacing (OLD)',100,74,150,.1],
    ['rearOLD','Rear hub spacing (OLD)',102,100,197,.1],
    ['frontAxleDia','Front axle diameter',9,8,20,.1],
  ],
  'Front disc brake': discBrakeFields('front','Front'),
  'Rear disc brake': discBrakeFields('rear','Rear'),
  'Brake levers': [
    ['brakeLeverType','Lever body',0,[[0,'None'],[1,'Hydraulic flat bar'],[2,'Cable flat bar'],[3,'Drop-bar hood']]],
    ['brakeLeverReach','Blade reach',42,20,65,.5],
    ['brakeLeverAngle','Blade tilt',24,-15,70,.5,'°'],
    ['brakeLeverInset','Clamp inset from bar end',105,12,145,1],
    ['brakeLeverLength','Blade length',74,45,115,.5]
  ],
  'Workshop dimensions': [
    ['frontChainline','Front chainline',44,34,67,.5],
    ['rearChainline','Rear chainline',44,34,67,.5],
    ['chainringThickness','Chainring plate thickness',3.4,1.8,6,.1],
    ['bbShellWidth','Bottom bracket shell width',72,65,100]],
  'Joints': [
    ['jointStyle','Joint style',2,[[2,'Bare tube joints'],[0,'Fillet brazed'],[1,'Lugged']]],
    ['lugProfile','Lug style',0,[[0,'Fish mouth'],[1,'Ornamental'],[2,'Long point'],[3,'Custom']]],
    ['brazeFinish','Braze finish',0,[[0,'Brass gold'],[1,'Warm bronze'],[2,'Bright silver']]],
    ['lugWrap','Sleeve length',26,16,70],['lugPoint','Point extension',28,0,65],
    ['lugScallop','Scallop depth',8,0,22],['lugHeight','Lug thickness',2.8,1,6,.2]],
  'Tube stock': [
    ['topTubeOD','Top tube OD',0],
    ['downTubeOD','Down tube OD',0],
    ['seatTubeOD','Integrated seat tube OD',0],
    ['headTubeOD','Head tube OD',0],
    ['seatStayOD','Seatstay OD',0],
    ['chainStayOD','Chainstay OD',0],
    ['bbShellOD','BB shell OD',40],
    ['headBore','Head tube through bore (0 = from wall)',0,0,54,.1],
    ['headsetSeats','Headset bearing seats',0,[[0,'Straight bore'],[1,'IS42 / IS52 modeled seats']]],
    ['bbThread','Bottom bracket interface',0,[[0,'Straight bore'],[1,'BSA 1.37 in × 24 TPI']]],
    ['rearThroughAxle','Rear dropout interface',0,[[0,'Track ends'],[1,'12 mm thru-axle']]],
    ['rearUDH','Drive-side hanger',0,[[0,'None'],[1,'UDH reference']]],
    ['thruThreadPitch','Drive-side axle insert pitch',1.5,1,1.75,.25],
    ['bbBore','BB shell through bore (0 = from wall)',0,0,54,.1],
    ['bossMount','Down tube bottle bosses',0,[[0,'None'],[1,'Pair']]],
    ['bossStation','First boss from down tube start',155,55,500],
    ['bossSpacing','Bottle boss spacing',64,40,100],
    ['cableMount','Down tube cable port collars',0,[[0,'None'],[1,'Entry and exit']]],
    ['cablePortOD','Cable port collar outside diameter',14,10,24,.5],
    ['cablePortID','Cable port collar inside diameter',7,4,11,.5],
    ['mainWall','Main tube wall',1.5,.5,3,.1],
    ['manualTopWall','Top tube wall override',0,0,3,.1],
    ['manualDownWall','Down tube wall override',0,0,3,.1],
    ['manualHeadWall','Head tube wall override',0,0,4,.1],
    ['seatWall','Seat tube and mast wall',1.5,.5,3,.1],
    ['seatStayWall','Seatstay wall',1.5,.5,3,.1],
    ['chainStayWall','Chainstay wall',1.5,.5,3,.1]],
  'LOCKLUG fixtures': [['fixtures','Clamshell fixtures',0,[[1,'Visible'],[0,'Hidden']]],['explode','Clamshell separation',0,0,130]]
};
const defaults = Object.fromEntries(Object.values(groups).flat().map(([key,,value])=>[key,value]));
// Shared road-style hardware. Presets are starting points, not a branded geometry.
const roadBikeParts={
  frontRim:622,rearRim:622,frontWheelStyle:0,rearWheelStyle:0,
  frameMaterial:2,tube:38,topTubeOD:31.8,downTubeOD:38.1,seatTubeOD:31.8,headTubeOD:44,
  seatpostType:1,seatpostDiameter:27.2,seat:73.5,manualTopOffset:0,manualDownOffset:0,
  chainStayOD:18,seatStayOD:14,bbShellWidth:68,
  wishbone:0,stayMount:0,stayRise:0,rightStayDrop:0,rightTopStayOffset:0,
  jointStyle:2,forkStyle:1,blade:28,bar:31.8,back:0,up:0,rise:0,gripType:3,
  frontChainline:47.5,chainringThickness:2,rearOLD:142,rearThroughAxle:1,
  frontAxleDia:12,frontOLD:100,frontDiscMount:3,rearDiscMount:3,
  frontRotorInterface:1,rearRotorInterface:1,frontRotorDiameter:160,rearRotorDiameter:160,
  rearBrakeAngle:28,frontBrakeAngle:148,brakeLeverType:3,brakeLeverReach:54,
  brakeLeverAngle:20,brakeLeverInset:99,brakeLeverLength:104,
  frontTread:0,rearTread:0,chainringStyle:3,gravelCog:19,cog:19,
  saddleType:0,pedalType:1,anodizedColor:8
};
const bikePresets={
  // C Homage. Retain the original preset key for shared builds.
  laser:{frontRim:571,rearRim:622,frontWheelStyle:1,rearWheelStyle:1,frontDepth:20,rearDepth:20,
    frontTire:21,rearTire:21,frontTireType:0,rearTireType:0,frontTread:1,rearTread:1,
    frameMaterial:1,reach:380,stack:462,head:73,headLength:75,seat:74,seatTubeLength:610,
    seatpostType:0,seatMastExtension:48,stay:378,drop:82,fork:352,rake:33,blade:23,forkStyle:0,
    tube:32,topTubeOD:31.75,downTubeOD:36,seatTubeOD:26,headTubeOD:35,seatStayOD:15,chainStayOD:19,
    manualTopOffset:0,manualDownOffset:0,wishbone:0,stayMount:0,stayRise:0,rightStayDrop:0,
    rightTopStayOffset:0,headsetSeats:0,jointStyle:0,brazeFinish:1,bossMount:0,cableMount:0,
    width:400,handlebarType:5,stem:51,stemAngle:-21,spacer:0,back:0,up:0,rise:0,bar:24,gripType:3,
    saddleType:0,saddleWidth:135,saddleSetback:10,saddleTilt:0,brakeLeverType:0,
    frontDiscMount:0,rearDiscMount:0,frontOLD:100,rearOLD:120,frontAxleDia:9,rearThroughAxle:0,
    chainring:52,cog:15,crankLength:165,chainringStyle:4,gravelCog:0,frontChainline:44,rearChainline:44,
    chainringThickness:3,bbShellWidth:68,anodizedColor:8,pedalType:0},
  tandem:{frontRim:584,rearRim:584,frontTire:40,rearTire:40,frontDepth:28,rearDepth:28,
    frameMaterial:1,tube:39,reach:407,stack:530,head:73,headLength:130,seat:74,seatTubeLength:490,
    seatMastExtension:118,stay:440,drop:52,fork:370,rake:44,blade:23,forkStyle:1,
    width:590,stem:65,stemAngle:2,spacer:8,back:13,up:3,rise:18,bar:25.4,curve:70,
    anodizedColor:8,chainring:46,cog:18,wishbone:0,stayMount:0,stayRise:0,rightStayDrop:0,
    jointStyle:2,tandemSpacing:670,tandemMast:105},
  dogSidecar:{frontRim:507,rearRim:507,frontTire:48,rearTire:48,frontDepth:23,rearDepth:23,
    frameMaterial:1,tube:41,reach:390,stack:511,head:72,headLength:118,seat:73,seatTubeLength:465,
    seatMastExtension:110,stay:480,drop:42,fork:335,rake:43,blade:23,forkStyle:3,
    width:660,stem:56,stemAngle:15,spacer:15,back:23,up:5,rise:45,bar:25.4,curve:78,
    anodizedColor:3,chainring:40,cog:19,wishbone:0,stayMount:0,stayRise:0,rightStayDrop:0,
    jointStyle:2,sidecarLength:690,sidecarWidth:420},
  chatgpt:{frontRim:571,rearRim:622,frontTire:29,rearTire:32,frontDepth:60,rearDepth:74,
    frameMaterial:2,tube:41,reach:432,stack:490,head:74,headLength:132,seat:76,seatTubeLength:488,
    seatMastExtension:190,stay:385,drop:54,fork:346,rake:40,blade:24,forkStyle:1,
    width:515,stem:72,stemAngle:-12,spacer:0,back:9,up:3,rise:18,bar:25.4,curve:92,
    loopWidth:150,anodizedColor:4,chainring:51,cog:15,wishbone:0,stayMount:0,stayRise:0,
    rightStayDrop:0,rightTopStayOffset:0,jointStyle:2},
  lowRider:{frontRim:406,rearRim:406,frontTire:42,rearTire:48,frontDepth:24,rearDepth:24,
    frameMaterial:1,tube:37,reach:450,stack:360,head:70,headLength:75,seat:62,seatTubeLength:285,
    seatMastExtension:20,stay:560,drop:63,fork:260,rake:44,blade:20,forkStyle:3,
    width:610,stem:50,stemAngle:5,spacer:8,back:38,up:4,rise:44,bar:22.2,curve:78,
    chainring:40,cog:18,wishbone:0,stayMount:0,stayRise:0,rightStayDrop:0,jointStyle:2},
  chopper:{frontRim:451,rearRim:406,frontTire:31,rearTire:54,frontDepth:20,rearDepth:25,
    frameMaterial:1,tube:38,reach:440,stack:590,head:68,headLength:95,seat:69,seatTubeLength:465,
    seatMastExtension:45,stay:465,drop:43,fork:390,rake:45,blade:20,forkStyle:3,
    width:620,stem:55,stemAngle:12,spacer:8,back:19,up:4,rise:235,bar:22.2,curve:65,
    chopperForkExtension:880,chopperForkRake:36,backrestHeight:420,chainring:44,cog:18,wishbone:0,
    stayMount:0,stayRise:0,rightStayDrop:0,jointStyle:2},
  delta:{frontRim:203,rearRim:203,frontTire:36,rearTire:36,frontDepth:20,rearDepth:20,
    frameMaterial:3,tube:38,seatMastExtension:125,head:71,headLength:90,stay:650,
    width:490,stem:50,stemAngle:7,back:9,up:3,rise:32,spacer:8,bar:22.2,curve:65,
    blade:18,forkStyle:3,jointStyle:2,chainring:44,cog:16},
  balance:{frontRim:203,rearRim:203,frontTire:32,rearTire:32,frontDepth:20,rearDepth:20,
    frameMaterial:1,tube:31,seatMastExtension:70,head:72,headLength:105,stay:440,
    width:390,stem:40,stemAngle:12,back:10,up:3,rise:30,spacer:8,bar:22.2,curve:55,
    blade:16,forkStyle:3,jointStyle:2},
  scooter:{frontRim:349,rearRim:203,frontTire:35,rearTire:32,frontDepth:20,rearDepth:20,
    frameMaterial:3,tube:36,seatMastExtension:100,head:76,headLength:120,stay:600,
    width:500,stem:50,stemAngle:16,back:8,up:3,rise:42,spacer:10,bar:22.2,curve:70,
    blade:19,forkStyle:3,jointStyle:2},
  penny:{frontRim:507,rearRim:203,frontTire:28,rearTire:32,frontDepth:20,rearDepth:20,
    frameMaterial:1,tube:35,seatMastExtension:160,head:76,headLength:95,stay:385,
    width:480,stem:65,stemAngle:16,back:14,up:3,rise:36,spacer:10,bar:22.2,curve:75,
    blade:18,forkStyle:3,jointStyle:2},
  mini:{stayMount:0,rightTopStayOffset:0,frontRim:406,rearRim:406,frontTire:35,rearTire:35,frontDepth:30,rearDepth:30,
    reach:405,stack:520,head:74,headLength:220,fork:270,rake:38,stay:365,drop:15,
    stem:85,stemAngle:6,spacer:15,back:10,up:4,rise:12,chainring:54,cog:13},
  road:{...roadBikeParts,reach:390,stack:545,head:73,headLength:129,seatTubeLength:540,seatMastExtension:145,
    stay:410,drop:70,fork:375,rake:45,frontTire:28,rearTire:28,frontTireType:0,rearTireType:0,
    frontDepth:45,rearDepth:45,handlebarType:3,width:420,stem:100,stemAngle:-6,spacer:15,chainring:48},
  gravel700:{...roadBikeParts,reach:400,stack:575,head:71.5,headLength:143,seatTubeLength:505,seatMastExtension:180,
    stay:435,drop:75,fork:395,rake:50,frontTire:45,rearTire:45,frontTireType:2,rearTireType:2,
    frontDepth:30,rearDepth:30,handlebarType:4,width:460,stem:80,stemAngle:-6,spacer:20,chainring:42},
  allRoad:{...roadBikeParts,reach:390,stack:565,head:72.5,headLength:141,seatTubeLength:520,seatMastExtension:165,
    stay:420,drop:72,fork:385,rake:47,frontTire:35,rearTire:35,frontTireType:0,rearTireType:0,
    frontDepth:35,rearDepth:35,handlebarType:3,width:420,stem:90,stemAngle:-6,spacer:20,chainring:44},
  gravel:{stayMount:0,rightTopStayOffset:0,frontRim:686,rearRim:686,frontTire:45,rearTire:45,frontDepth:32,rearDepth:32,
    reach:420,stack:570,head:72,headLength:135,fork:425,rake:47,stay:455,drop:74,
    forkStyle:1,blade:30,chainring:42,cog:19,gravelCog:19,frontChainline:47.5,chainringThickness:2,
    rearOLD:142,rearThroughAxle:1,frontAxleDia:12,frontOLD:100,anodizedColor:8,
    frontDiscMount:3,rearDiscMount:3,frontRotorInterface:1,rearRotorInterface:1,
    frontRotorDiameter:160,rearRotorDiameter:160,rearBrakeAngle:28,frontBrakeAngle:148,
    handlebarType:4,width:500,back:0,up:0,rise:0,gripType:3,stem:85,
    brakeLeverType:3,brakeLeverReach:54,brakeLeverAngle:20,brakeLeverInset:99,brakeLeverLength:104,
    frontTireType:2,rearTireType:2},
  cargo:{frontRim:miniVeloRim,rearRim:622,frontTire:46,rearTire:45,frontDepth:24,rearDepth:24,
    reach:415,stack:535,head:73,headLength:270,seat:74,seatTubeLength:485,seatMastExtension:120,
    frameMaterial:1,tube:44,stay:445,drop:65,fork:310,rake:30,blade:23,forkStyle:0,
    width:640,stem:70,stemAngle:12,spacer:25,back:14,up:4,rise:26,chainring:44,cog:20,
    deckLength:700,deckWidth:450,wishbone:0,stayMount:0,rightStayDrop:0,rightTopStayOffset:0,jointStyle:2},
  velocino:{frontRim:203,rearRim:622,frontTire:35,rearTire:38,frontDepth:20,rearDepth:22,
    reach:55,stack:376,head:78,headLength:330,seat:55,seatTubeLength:495,seatMastExtension:85,
    frameMaterial:1,tube:36,stay:450,drop:8,fork:260,rake:28,blade:21,forkStyle:0,
    width:510,stem:175,stemAngle:45,spacer:20,back:52,up:4,rise:4,chainring:32,cog:19,
    wishbone:0,stayMount:0,rightTopStayOffset:0,rightStayDrop:0,jointStyle:2},
  leMarc:{frontRim:584,rearRim:584,frontTire:38,rearTire:38,frontDepth:17,rearDepth:17,
    frontTireType:1,rearTireType:1,reach:385,stack:565,head:71,headLength:182,seat:72,seatTubeLength:470,
    seatMastExtension:88,seatpostType:1,seatpostDiameter:27.2,saddleType:2,frameMaterial:1,tube:31,
    topTubeOD:28.6,downTubeOD:31.8,headTubeOD:38.1,stay:445,drop:54,fork:376,rake:52,blade:21,forkStyle:0,
    width:560,stem:65,stemAngle:20,spacer:35,handlebarType:9,back:35,up:5,rise:55,
    chainring:42,cog:19,wishbone:0,stayMount:0,rightTopStayOffset:0,rightStayDrop:0,jointStyle:2},
  cargoMini:{frontRim:miniVeloRim,rearRim:miniVeloRim,frontTire:50,rearTire:50,frontDepth:20,rearDepth:20,
    reach:370,stack:545,head:72,headLength:220,seat:73,seatTubeLength:440,seatMastExtension:125,
    frameMaterial:1,tube:39,stay:420,drop:12,fork:325,rake:42,blade:23,forkStyle:0,
    width:650,stem:55,stemAngle:15,spacer:20,back:18,up:5,rise:45,chainring:44,cog:19,
    miniRackLength:340,miniRackWidth:380,miniRearRackLength:470,miniRearRackWidth:260,wishbone:0,stayMount:0,rightTopStayOffset:0,rightStayDrop:0,jointStyle:2},
  cargoRear:{frontRim:622,rearRim:miniVeloRim,frontTire:42,rearTire:50,frontDepth:24,rearDepth:24,
    reach:410,stack:545,head:72,headLength:140,seat:74,seatTubeLength:490,seatMastExtension:115,
    frameMaterial:1,tube:44,stay:620,drop:40,fork:390,rake:45,blade:24,forkStyle:0,
    width:660,stem:70,stemAngle:12,spacer:25,back:14,up:4,rise:28,chainring:44,cog:20,
    deckLength:700,deckWidth:350,wishbone:0,stayMount:0,rightTopStayOffset:0,rightStayDrop:0,jointStyle:2},
  tall:{frontRim:559,rearRim:559,frontTire:42,rearTire:42,frontDepth:24,rearDepth:24,
    reach:420,stack:510,head:73,headLength:110,seat:73,seatTubeLength:514,seatMastExtension:100,
    frameMaterial:1,tube:39,stay:446,drop:33,fork:385,rake:43,blade:25,forkStyle:0,
    width:680,stem:70,stemAngle:12,spacer:10,back:17,up:4,rise:55,chainring:40,cog:20,
    wishbone:0,stayMount:0,rightTopStayOffset:0,rightStayDrop:0,jointStyle:2},
  banana:{frontRim:miniVeloRim,rearRim:miniVeloRim,frontTire:50,rearTire:55,frontDepth:23,rearDepth:23,
    reach:395,stack:480,head:71,headLength:155,seat:70,seatTubeLength:395,seatMastExtension:24,
    frameMaterial:1,tube:40,stay:430,drop:18,fork:330,rake:46,blade:26,forkStyle:0,
    width:700,stem:60,stemAngle:10,spacer:10,back:27,up:5,rise:180,chainring:36,cog:18,
    wishbone:0,stayMount:0,rightTopStayOffset:0,rightStayDrop:0,jointStyle:2},
  unicycle:{frontRim:507,frontTire:48,frontDepth:24,frameMaterial:1,tube:32,seatMastExtension:185,
    width:760,stem:210,stemAngle:12,back:16,up:5,rise:165,spacer:0,bar:22.2,curve:85},
  clownBike:{frontRim:152,rearRim:152,frontTire:36,rearTire:36,frontDepth:16,rearDepth:16,
    frameMaterial:1,reach:150,stack:278,head:75,headLength:100,seat:75,seatTubeLength:320,seatMastExtension:210,
    tube:27,forkStyle:0,fork:200,rake:20,blade:16,stay:275,drop:-22,
    width:610,stem:45,stemAngle:12,spacer:13,back:20,up:5,rise:215,handlebarType:9,
    anodizedColor:8,saddleType:0,chainring:30,cog:16,crankLength:90,
    wishbone:0,stayMount:0,stayRise:0,rightStayDrop:0,rightTopStayOffset:0,jointStyle:2},
  frameRocker:{},
  recumbent:{frontRim:406,rearRim:559,frontTire:32,rearTire:35,frontDepth:24,rearDepth:24,
    frameMaterial:1,reach:290,head:70,headLength:90,stay:400,seatMastExtension:102,
    tube:49,fork:275,rake:31,blade:21,forkStyle:0,width:420,stem:105,rise:85,spacer:8,
    anodizedColor:8,chainring:50,cog:19,crankLength:155},
  downhillHardtail:{frontRim:622,rearRim:622,frontTire:62,rearTire:62,frontDepth:22,rearDepth:22,
    frontTireType:3,rearTireType:3,frontTread:5,rearTread:5,frameMaterial:1,reach:435,stack:625,
    head:66,headLength:110,seat:74,seatTubeLength:385,seatMastExtension:235,seatpostType:1,seatpostDiameter:31.6,
    frontDiscMount:2,frontRotorDiameter:180,frontAxleDia:15,rearRotorDiameter:160,brakeLeverType:1,headTubeOD:58,headsetSeats:1,bbShellWidth:73,bbThread:1,rearThroughAxle:1,rearOLD:148,rearDiscMount:1,rearUDH:1,thruThreadPitch:1,
    tube:39,topTubeOD:31.8,downTubeOD:44.5,stay:448,drop:63,fork:502,rake:44,blade:32,forkStyle:3,
    width:760,stem:42,stemAngle:5,spacer:10,back:0,up:0,rise:0,bar:31.8,handlebarType:1,
    anodizedColor:5,saddleType:0,chainring:32,cog:18,crankLength:165,pedalType:0,wishbone:0,stayMount:0,
    stayRise:0,rightStayDrop:0,rightTopStayOffset:0,jointStyle:2},
  trials:{frontRim:559,rearRim:559,frontTire:51,rearTire:66,frontDepth:20,rearDepth:23,
    frontTireType:3,rearTireType:3,rearOLD:116,frameMaterial:3,reach:511,stack:400,head:71.5,headLength:110,
    seat:73,seatTubeLength:108,seatMastExtension:20,tube:44,topTubeOD:38.1,downTubeOD:44.5,
    forkStyle:3,fork:400,rake:35,blade:24,stay:380,drop:-75,
    width:730,stem:155,stemAngle:25,spacer:5,back:9,up:5,rise:110,bar:31.8,
    handlebarType:2,chainring:18,cog:15,crankLength:170,pedalType:3,wishbone:0,stayMount:0,
    rightStayDrop:0,rightTopStayOffset:0,stayRise:0,jointStyle:2},
  bmx:{frontRim:miniVeloRim,rearRim:miniVeloRim,frontTire:46,rearTire:44,frontDepth:23,rearDepth:23,
    frameMaterial:3,reach:410,stack:390,head:74,headLength:95,seat:71,seatTubeLength:255,seatMastExtension:25,
    tube:41,forkStyle:0,fork:285,rake:32,blade:25,stay:380,drop:24,
    width:720,stem:53,stemAngle:-10,spacer:8,back:8,up:3,rise:205,bar:22.2,curve:60,
    chainring:44,cog:16,wishbone:0,stayMount:0,rightStayDrop:0,rightTopStayOffset:0,jointStyle:2},
  trike:{frontRim:507,rearRim:miniVeloRim,frontTire:42,rearTire:42,frontDepth:28,rearDepth:28,
    reach:410,stack:500,head:73,headLength:135,fork:325,rake:43,stay:405,drop:42,
    forkStyle:2,blade:22,width:660,stem:70,stemAngle:30,spacer:40,back:12,up:2,rise:0,
    chainring:44,cog:18,wishbone:0,stayMount:0,
    rightStayDrop:0,rightTopStayOffset:0}
};
let activeBikePreset='current', currentBike=null;
function readBikeSettings(saved){
  const fit={...defaults};
  for(const [key,,,min,max] of Object.values(groups).flat()){
    if(key==='fixtures')continue;
    const stored=saved?.[key];
    const value=key==='reach'&&Number.isFinite(stored)?Math.min(stored,max):stored;
    const stock=Object.hasOwn(stockDiameters,key)?stockDiameters[key]:null;
    if(stock){
      if(Number.isFinite(value)&&value>=stock.min&&value<=stock.max)fit[key]=mmHundredth(value);
      continue;
    }
    if(Array.isArray(min)?min.some(([option])=>option===value):Number.isFinite(value)&&value>=min&&value<=max){
      fit[key]=value;
    }
  }
  return fit;
}
const galleryImage='./assets/studio/concrete-gallery.jpg';
const gallerySwatch='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBUODAsLDBkSEw8VHhsgHx4bHR0hJTApISMtJB0dKjkqLTEzNjY2ICg7Pzo0PjA1NjP/2wBDAQkJCQwLDBgODhgzIh0iMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzP/wAARCABLAHgDASIAAhEBAxEB/8QAGwAAAgMBAQEAAAAAAAAAAAAAAwQAAgUBBgf/xAAwEAACAgEDAQUHAwUAAAAAAAAAAQIRAwQhMRJBUXGBkQUUIjJCYaEjsfBScoKSwf/EABcBAQEBAQAAAAAAAAAAAAAAAAABAgP/xAAYEQEBAQEBAAAAAAAAAAAAAAAAAQIREv/aAAwDAQACEQMRAD8A+C00WTDTxUBcGgO2dspfeWQVazqKoskBCFuknSwKkLdJxoCpw60cYHCrZL7i0cbe7CKU2QYjiIA7PEuQMsXI05FWrZFISw2DlFwZpxgpdhXLgTSHRnJhI7hJadpWg2DSTnwTq8BSLdJpYPZWXI6/4NR9hZ9tvwZ9xrzWE4g5bG3P2NmUmq/AjqNBkxc/sWaiWVnSdEUJSf2G8el6lbGPd1FeBrqcIRw12B1ipDHQiOOzoIFDHuQInuQAblSs6plFjmwkcEu9gdjOi0siotDTNh46X+UFKN9UNk2/Af0dxr9OT8i0NK64NDTaRv6WYsalOaWdNPol/qzTWpWyeOVf2vcUwaWt2mvNh3iine/qzncOk0DqtR8LqEl/izzmunKV3CXoejy4oyvd/kytTpbbr9jWc8Z1phY5dMHaa8S0sqe47LS7Pj0AZNL/ACjpI50m58nXPYtLTUUlgku1lRTr3IUcJIhQ7HG3vQfHDfcrCbk1SGIccEFoRX9IeCin8rBRdOkhrEnF29/Mij4YJ/S6NnSYopLZGZhyNv5V6mxpJTW7jF2FNVCMdkDl0SfD80FeSuxepyWdRT+FX9yBbJjxzWyXqJZMNJtQsdnlt30RfgKzzdLfwKgMnNCPVxXmJ5YV90zQ1ElKTaSXkJ5I92xUJTjFc2gL6fuNT22dC0+dioBJK+CEk2iAExNJcpDOPKl2JmdbUV4h4tpbMDQWWu4tjzNszm33hcbdckVsYc6XLNLBrIqt6POY5OuRvHJ1yB6D3yLd9TKz1sXHeqMvHOSgnZSbbmkwp9aqK7BfPqVJtqQopO2rBZ20EdyZpX2sFLNtywHU3yyk265Ak8ty3YGbi3yiuWTVbgZN1dlRaVJkASb7yAf/2Q==';
const environments={
  studio:{label:'Studio',edge:'#0c1614',background:'var(--studio-background)',grid:locklugFloorGrid.studioTint},
  noir:{label:'Noir',edge:'#07080b',background:'radial-gradient(ellipse at 44% 48%,#393d46 0%,#171920 45%,#07080b 78%)',grid:'169,178,202'},
  ice:{label:'Glacier',edge:'#091320',background:'radial-gradient(ellipse at 36% 43%,#39788e 0%,#17394f 42%,#091320 83%)',grid:'146,223,249'},
  amber:{label:'Afterglow',edge:'#180f17',background:'radial-gradient(ellipse at 52% 58%,#99582d 0%,#583021 37%,#180f17 77%)',grid:'255,181,112'},
  violet:{label:'Ultraviolet',edge:'#0c0b1a',background:'radial-gradient(ellipse at 38% 42%,#56386e 0%,#271a40 47%,#0c0b1a 83%)',grid:'208,167,250'},
  jade:{label:'Jade',edge:'#081612',background:'radial-gradient(ellipse at 46% 43%,#366c5b 0%,#17352d 42%,#081612 82%)',grid:'159,222,193'},
  gallery:{label:'Concrete gallery',edge:'#171818',scene:true,grid:'174,175,184',
    background:'linear-gradient(90deg,transparent 52%,#0e101077),url("'+galleryImage+'") center 64% / cover no-repeat #272727'},
  arcade:{label:'Midnight arcade',edge:'#110a20',grid:'201,123,255',
    background:`radial-gradient(ellipse at 50% 55%,#160d24e8 16%,transparent 65%),
      linear-gradient(122deg,transparent 18%,#00bcd62e 31%,transparent 44%,#cc298552 69%,transparent 86%),
      linear-gradient(#110a20,#29133f 54%,#110a20)`},
  salt:{label:'Sunset salt flats',edge:'#18101d',grid:'244,187,161',
    background:`linear-gradient(0deg,#18101d,transparent 39%,transparent 66%,#18101d),
      radial-gradient(circle at 73% 48%,#ffd19a 0 5%,#d7734880 6%,transparent 24%),
      linear-gradient(#302138,#75364a 53%,#cc7553 61%,#423245 62%,#18101d)`},
  aurora:{label:'Northern lights',edge:'#07171f',grid:'111,230,191',
    background:`radial-gradient(ellipse at 49% 66%,#07171fe0 14%,transparent 64%),
      conic-gradient(from 210deg at 70% -18%,transparent 0deg,#167a745e 28deg,#39ca9666 41deg,transparent 54deg,#794f9b66 71deg,transparent 89deg),
      linear-gradient(#07171f,#172147 49%,#07171f)`},
  lunar:{label:'Moonbase',edge:'#0a101b',grid:'151,187,224',
    background:`radial-gradient(circle at 76% 30%,#b2c5dd 0 4%,#62758d 4.5%,#45638333 7%,transparent 19%),
      radial-gradient(ellipse at 47% 133%,#5a7290 0 45%,#28394f 46%,transparent 47%),
      linear-gradient(#0a101b,#111e30 64%,#0a101b)`},
  blueprint:{label:'Blueprint lab',edge:'#101d32',grid:'119,199,247',
    background:`radial-gradient(ellipse at 48% 45%,transparent 10%,#101d32 86%),
      repeating-linear-gradient(90deg,#8accff19 0 1px,transparent 1px 30px),
      repeating-linear-gradient(0deg,#8accff19 0 1px,transparent 1px 30px),
      linear-gradient(#101d32,#233f65 50%,#101d32)`}
};
let environment='studio';
const componentPaintFields={grip:'Grip color',chain:'Chain color',crank:'Crank color'};
const flagRegions=new Set(('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW').split(' '));
const paintLayoutFields={
  fadeCenter:['Fade center',190,-300,750,5,'mm'],
  fadeWidth:['Fade span',740,80,1400,5,'mm'],
  fadeAngle:['Fade angle',19.29,-60,60,.01,'°'],
  patternScale:['Pattern scale',100,40,220,1,'%'],
  patternStrength:['Pattern strength',100,0,100,1,'%'],
  patternPhase:['Pattern shift',0,-240,240,1,'mm']
};
const defaultPaint={...Object.fromEntries(Object.entries(paintLayoutFields).map(([key,[,value]])=>[key,value])),finish:'raw',base:'#6338bc',middle:'#26d8d0',accent:'#ff60ce',
  forkFinish:'stock',forkColor:'#6338bc',riderName:'',riderFlag:'',grip:'#2f3532',chain:'#e4b64d',crank:'#d6dcdc'};
const paintColorKeys=['base','middle','accent','forkColor',...Object.keys(componentPaintFields)];
const forkFinishModes=new Set(['stock','paint','carbon','raw']);
const paintModes={
  raw:'Bare metal',solid:'Solid',fade:'Two-tone fade',tripleFade:'Three-tone fade',smoke:'Smoke',splatter:'’80s splatter',
  coach:'Coach brushing',drip:'Dripping',pinstripe:'Pinstriping',flake:'Metal flake',
  candy:'Candy',cobweb:'Cobwebbing',pane:'Pane tape shading',
  satin:'Satin',marble:'Marble',flames:'Ghost flames',lace:'Lace mask',
  flip:'Color shift',hammer:'Hammered metal',aurora:'Aurora pearl',topo:'Contour lines',prism:'Prismatic bands'
};
let paint={...defaultPaint};
let paintUp=[0,1,0],paintRight=[1,0,0];
let state = {...defaults};
try {
  const saved = JSON.parse(localStorage.getItem('locklug-v03') || '{}');
  // Preserve custom extensions saved before the taller prototype default.
  if (saved?.seatMastExtension == null) {
    if (Number.isFinite(saved?.mastExtension) && saved.mastExtension !== 135) {
      saved.seatMastExtension = saved.mastExtension;
    } else if (saved?.mastExtension == null && Number.isFinite(saved?.seatpost) && saved.seatpost !== 48) {
      saved.seatMastExtension = saved.seatpost;
    }
  }
  if (saved?.seatTubeLength == null && Number.isFinite(saved?.seatLength) && saved.seatLength !== 525) {
    saved.seatTubeLength = saved.seatLength;
  }
  if(Object.hasOwn(environments,saved?.environment))environment=saved.environment;
  paint=studioBikePaint(saved?.paint);
  state=readBikeSettings(saved);
  if(saved?.currentBike&&Object.hasOwn(bikePresets,saved.bikePreset)){
    activeBikePreset=saved.bikePreset;
    currentBike=readBikeSettings(saved.currentBike);
  }
} catch {}
const $ = selector => document.querySelector(selector);
const bikePresetButtons=[...document.querySelectorAll('[data-bike]')];
const controls = $('#controls'), canvas = $('#scene'), ctx = canvas.getContext('2d');
const frameDragToggle=$('#frameDragToggle');
const compactDragView=matchMedia('(max-width:780px), (pointer:coarse) and (max-height:500px)');
const largeFrameHandles=matchMedia('(any-pointer: coarse), (max-width: 780px)');
let bracketAnchor=null;
let frameDragEnabled=false, frameDragTargets=[], framePartDrag=null;
const fixtureOrder=$('#fixtureOrder');
const fixtureOrderForm=$('#fixtureOrderForm');
const fixtureOrderStatus=$('#fixtureOrderStatus');
function openStudioDialog(dialog,trigger,initialFocus){
  // Safari may leave the previous text field focused after a touch on a button.
  // Make the trigger the dialog's return target before it becomes inert.
  trigger.focus({preventScroll:true});
  dialog.showModal();
  initialFocus.focus({preventScroll:true});
}
function closeStudioDialog(dialog){
  if(dialog.contains(document.activeElement))document.activeElement.blur();
  dialog.close();
}
let outputAfterAccessCode=null;
function openAccessCode(button,description,output=null){
  outputAfterAccessCode=output;
  $('#fixtureOrderTitle').textContent=button.textContent.trim();
  $('#fixtureOrderDescription').textContent=description;
  fixtureOrderForm.reset();
  fixtureOrderStatus.textContent='';
  openStudioDialog(fixtureOrder,button,$('#closeFixtureOrder'));
}
for(const button of document.querySelectorAll('[data-fixture-download]')){
  button.onclick=()=>{
    const blueprints=button.dataset.fixtureDownload==='blueprints';
    if(blueprints)openPrecisionBlueprint(button);
    else openAccessCode(button,'Fixture downloads are in preview.');
  };
}
$('#closeFixtureOrder').onclick=()=>closeStudioDialog(fixtureOrder);
fixtureOrderForm.onsubmit=event=>{
  event.preventDefault();
  if(outputAfterAccessCode){
    if(!$('#fixtureOrderCode').value.trim()){
      fixtureOrderStatus.textContent='Enter an access code to continue.';
      return;
    }
    fixtureOrder.addEventListener('close',outputAfterAccessCode,{once:true});
    closeStudioDialog(fixtureOrder);
    return;
  }
  fixtureOrderStatus.textContent='Downloads aren’t available yet.';
};
const theme=getComputedStyle(document.documentElement);
const accent=theme.getPropertyValue('--accent').trim();
const accentLine=theme.getPropertyValue('--accent-line').trim();
const vec = (x,y,z=0)=>[x,y,z];
const add = (a,b)=>a.length===3?[a[0]+b[0],a[1]+b[1],a[2]+b[2]]:a.map((n,i)=>n+b[i]);
const sub = (a,b)=>a.length===3?[a[0]-b[0],a[1]-b[1],a[2]-b[2]]:a.map((n,i)=>n-b[i]);
const mul = (a,s)=>a.length===3?[a[0]*s,a[1]*s,a[2]*s]:a.map(n=>n*s);
const dot = (a,b)=>a.length===3?a[0]*b[0]+a[1]*b[1]+a[2]*b[2]:a.reduce((sum,n,i)=>sum+n*b[i],0);
const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm = a=>mul(a,1/(Math.hypot(...a)||1));
const mix = (a,b,t)=>a.length===3&&b.length===3?
  [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]:add(a,mul(sub(b,a),t));
const radians = n=>n*Math.PI/180;
const clamp = (n,min,max)=>Math.min(max,Math.max(min,n));
const frameMetals={
  1:{body:[153,165,172],reflection:[137,149,158],gloss:17},
  2:{body:[160,153,143],reflection:[141,132,117],gloss:10},
  3:{body:[184,190,194],reflection:[163,173,180],gloss:13}
};
const anodizedFinishes=anodizedPalette.map(([,body])=>({
  body,edge:body.map(channel=>Math.round(channel*.7)),
  highlight:body.map(channel=>Math.round(channel+(255-channel)*.29))
}));
const anodizedColors=new Set(anodizedFinishes.flatMap(finish=>Object.values(finish)));
function componentAnodizing(){
  return anodizedFinishes[state.anodizedColor];
}
const colors={frame:[171,182,188],fixture:[205,182,255],stayFixture:[164,135,217],tire:[56,62,58],rim:[103,113,105],spoke:'#373b38',black:[47,53,50]};
let showMobileExplodedNames=false, showMobileExplodedSizes=false;
let showGuides=false, showTubeAngles=false, showMiterAngles=false, showJointMarks=false, showTubeLengths=false, showExplodedLengths=false, tubesExploded=false, tubeSeparation=100;
const dropoutHalfThickness=4;
const openingZoom=1.13;
const brazeMaterial=Symbol('braze');
const brazeFinishes=[
  {base:[218,176,67],shine:[112,107,76],gloss:22},
  {base:[184,117,69],shine:[105,79,60],gloss:17},
  {base:[188,199,207],shine:[112,114,120],gloss:30}
];
let tubeReveal=null, builtTubeSeparation=100;
let lineupActive=false, lineupMix=0, lineupAnimation=null, lineupCamera=null;
const explodedParts=new Map(), lineupAliases=new Map();
let lineupBounds=null;
let faces=[], segments=[], explodedTubeLengths=[], explodedMiterAngles=[], explodedJoints=[], explodedOffsets=new Map(), explodedEndProfiles=new Map(), geometry, yaw, pitch, zoom=openingZoom, activeView, pending=false;
function tube(points,radius,color,sides=10,start=0,end=2*Math.PI,depthScale=1,finish=null,basis=null) {
  if(meshTarget?.instanceRods&&!finish&&!basis&&depthScale===1&&start===0&&end===2*Math.PI&&
      typeof radius==='number'&&Number.isInteger(sides)&&sides<=96){
    return bagSeamTube(points,radius,color,sides);
  }
  if(meshTarget)sides=Math.max(sides,Math.min(192,Math.ceil(sides*2)));
  const cosines=[],sines=[];
  for(let j=0;j<=sides;j++){
    const angle=start+(end-start)*j/sides;
    cosines.push(Math.cos(angle));
    sines.push(Math.sin(angle));
  }
  const rings=points.map((point,i)=>{
    const tangent=norm(sub(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]));
    const u=norm(cross(tangent,basis??(Math.abs(tangent[2])<.93?vec(0,0,1):vec(0,1))));
    const v=cross(tangent,u);
    return Array.from({length:sides+1},(_,j)=>{
      const normal=add(mul(u,cosines[j]),mul(v,sines[j]/depthScale));
      const profile=depthScale===1?normal:add(mul(u,cosines[j]),mul(v,sines[j]*depthScale));
      return {point:add(point,mul(profile,typeof radius==='function'?radius(i):radius)),normal:norm(normal)};
    });
  });
  for(let i=1;i<rings.length;i++){
    const brushed=finish?{axis:norm(sub(points[i],points[i-1])),metal:finish}:null;
    for(let j=0;j<sides;j++){
      const corners=[rings[i-1][j],rings[i-1][j+1],rings[i][j+1],rings[i][j]];
      const normal=norm(add(add(corners[0].normal,corners[1].normal),add(corners[2].normal,corners[3].normal)));
      const pigment=finish?.carbonWeave?color.map(channel=>channel+(Math.floor((i+j)/2)%2?5:-3)):color;
      face(corners.map(c=>c.point),normal,pigment,brushed);
      if(finish)(meshTarget??faces).at(-1).smooth=corners;
      // Only closed tube walls have a guaranteed outward winding.
      if(end-start>=2*Math.PI)(meshTarget??faces).at(-1).tubeWall=true;
    }
  }
  for(const i of [0,points.length-1]){
    const normal=norm(sub(points[i],points[i===0?1:i-1]));
    face([points[i],...rings[i].map(c=>c.point)],normal,color);
  }
  if(end-start<6.28){
    for(const j of [0,sides]){
      for(let i=1;i<rings.length;i++){
        const a=rings[i-1][j].point,b=rings[i][j].point;
        face([points[i-1],a,b,points[i]],norm(cross(sub(a,points[i-1]),sub(b,a))),color);
      }
    }
  }
}
const jointMeshes=[];
const lugStations=new Map(), jointTips=new Map(), brazeFootprints=new Map();
const lugMetal=[83,100,119];
let jointDetailFaces=null, jointDetailPaintOnly=false, meshTarget=null;
let cameraMoving=false, cameraSettleTimer;
let previewOrbit=null;
function drawSteeringMesh(draw){
  const mesh=meshTarget??faces;
  const first=mesh.length;
  draw();
  for(let i=first;i<mesh.length;i++)mesh[i].steers=true;
}
function drawRefinableMesh(draw){
  const first=faces.length;
  draw();
  if(!meshTarget&&!renderingPresetThumbnail)jointMeshes.push({first,last:faces.length,draw});
}
function settledJointFaces(paintOnly){
  if(jointDetailFaces&&jointDetailPaintOnly===paintOnly)return jointDetailFaces;
  if(!jointMeshes.length)return faces;
  const refined=[];
  let cursor=0;
  meshTarget=refined;
  try{
    for(const {first,last,draw,painted} of jointMeshes){
      if(paintOnly&&!painted)continue;
      for(let i=cursor;i<first;i++)refined.push(faces[i]);
      draw();
      cursor=last;
    }
    for(let i=cursor;i<faces.length;i++)refined.push(faces[i]);
  }finally{
    meshTarget=null;
  }
  jointDetailFaces=refined;
  jointDetailPaintOnly=paintOnly;
  return refined;
}
const meshLight=norm(vec(-.32,.8,.48));
function flatFaceColor(normal,color){
  const light=.56+.44*dot(normal,meshLight);
  const intensity=.35+.75*light;
  return 'rgb('+Math.round(color[0]*intensity)+','+Math.round(color[1]*intensity)+','+Math.round(color[2]*intensity)+')';
}
function face(points,normal,color,brushed=null){
  if(brushed){
    (meshTarget??faces).push({points,brushed:{normal,base:color,...brushed}});
    return;
  }
  if(anodizedColors.has(color)){
    (meshTarget??faces).push({points,anodized:{normal,base:color}});
    return;
  }
  if(color===brazeMaterial){
    const albedo=activeBikePreset==='laser'?brazeFinishes[state.brazeFinish].base:undefined;
    (meshTarget??faces).push({points,brazeNormal:normal,albedo});
    return;
  }
  if(meshTarget?.instanceRods){
    // The streamed bag uses numeric colors. Avoid thousands of unused CSS strings.
    meshTarget.push({points,albedo:color,surfaceNormal:normal});
    return;
  }
  const fill=flatFaceColor(normal,color);
  (meshTarget??faces).push({points,fill,albedo:color,surfaceNormal:normal});
}
function markBlueprintFaces(first,part,target=meshTarget??faces){
  for(let i=first;i<target.length;i++)target[i].blueprintPart=part;
}
function rod(a,b,r,color,sides){tube([a,b],r,color,sides);}
function fixtureRail(a,b,width,depth,color,detail=false){
  const axis=norm(sub(b,a));
  const across=norm(cross(axis,Math.abs(axis[2])>.95?vec(0,1):vec(0,0,1)));
  const up=cross(across,axis);
  if(detail){
    const rounded=value=>Math.sign(value)*Math.sqrt(Math.abs(value));
    const radius=Math.min(width,depth)*.22;
    const length=Math.hypot(...sub(b,a));
    const bevel=clamp(radius/length,.002,.17);
    const offsets=Array.from({length:32},(_,i)=>{
      const angle=2*Math.PI*i/32;
      return add(mul(across,rounded(Math.cos(angle))*width/2),
        mul(up,rounded(Math.sin(angle))*depth/2));
    });
    const rings=[[0,.76],[bevel,1],[1-bevel,1],[1,.76]].map(([t,size])=>
      offsets.map(offset=>add(mix(a,b,t),mul(offset,size))));
    face(rings[0],mul(axis,-1),color);
    face(rings.at(-1),axis,color);
    for(let row=1;row<rings.length;row++){
      for(let i=0;i<offsets.length;i++){
        const j=(i+1)%offsets.length;
        const tangent=sub(offsets[j],offsets[i]);
        const outward=norm(cross(axis,tangent));
        const endLift=row===1?-.46:row===3?.46:0;
        face([rings[row-1][i],rings[row-1][j],rings[row][j],rings[row][i]],
          norm(add(outward,mul(axis,endLift))),color);
      }
    }
    return;
  }
  const offsets=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>
    add(mul(across,x*width/2),mul(up,y*depth/2)));
  const start=offsets.map(offset=>add(a,offset));
  const end=offsets.map(offset=>add(b,offset));
  face(start,mul(axis,-1),color);
  face(end,axis,color);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    const normal=norm(add(offsets[i],offsets[j]));
    face([start[i],start[j],end[j],end[i]],normal,color);
  }
}
function fixtureBrace(a,b,separation,detail=false){
  for(const side of [-1,1]){
    const offset=vec(0,0,side*(separation/2+8));
    fixtureRail(add(a,offset),add(b,offset),13,15,colors.fixture,detail);
  }
}
function fixtureSleeve(start,end,tubeRadius,separation,isStay=false,detail=false,onHalf,showcase=Boolean(onHalf)){
  const first=faces.length;
  const steps=showcase?(tabletGraphics?28:54):detail?27:12;
  const axis=norm(sub(end,start));
  const across=norm(cross(axis,Math.abs(axis[2])>.95?vec(0,1):vec(0,0,1)));
  const split=norm(cross(across,axis));
  const inner=tubeRadius+.7, outer=tubeRadius+(isStay?11:13);
  const surface=isStay?colors.stayFixture:colors.fixture;
  const rimColor=isStay?[112,85,161]:[148,121,202];
  const flangeColor=[92,105,111], boltColor=[165,177,181];

  function halfShell(a,b,inside,outside,side,surface,edge){
    function section(index){
      const angle=Math.PI*index/steps;
      const direction=add(mul(across,Math.cos(angle)),mul(split,side*Math.sin(angle)));
      return {direction, a:add(a,mul(direction,outside)), b:add(b,mul(direction,outside)),
        innerA:add(a,mul(direction,inside)), innerB:add(b,mul(direction,inside))};
    }
    let previous=section(0);
    face([previous.a,previous.b,previous.innerB,previous.innerA],mul(split,-side),edge);
    for(let i=1;i<=steps;i++){
      const next=section(i);
      const normal=norm(add(previous.direction,next.direction));
      const stations=showcase?[[0,-1.35],[.024,-.56],[.058,0],[.19,0],[.35,0],
        [.5,0],[.65,0],[.81,0],[.942,0],[.976,-.56],[1,-1.35]]:[[0,0],[1,0]];
      const skin=(ring,[t,lift])=>add(mix(ring.a,ring.b,t),mul(ring.direction,lift));
      for(let slice=1;slice<stations.length;slice++){
        const low=stations[slice-1],high=stations[slice];
        const slope=(high[1]-low[1])/(Math.max(.001,high[0]-low[0])*Math.hypot(...sub(b,a)));
        face([skin(previous,low),skin(next,low),skin(next,high),skin(previous,high)],
          norm(sub(normal,mul(axis,slope))),surface);
      }
      face([previous.innerA,previous.innerB,next.innerB,next.innerA],mul(normal,-1),edge);
      face([skin(previous,stations[0]),previous.innerA,next.innerA,skin(next,stations[0])],mul(axis,-1),edge);
      face([skin(previous,stations.at(-1)),skin(next,stations.at(-1)),next.innerB,previous.innerB],axis,edge);
      previous=next;
    }
    face([previous.a,previous.innerA,previous.innerB,previous.b],mul(split,-side),edge);
  }

  for(const side of [-1,1]){
    const mesh=meshTarget??faces;
    const halfStart=mesh.length;
    const offset=mul(split,side*separation/2);
    halfShell(add(start,offset),add(end,offset),inner,outer,side,surface,rimColor);
    for(const edge of [-1,1]){
      const flange=add(offset,add(mul(across,edge*(outer+.5)),mul(split,side*2.8)));
      const a=add(mix(start,end,.04),flange), b=add(mix(start,end,.96),flange);
      fixtureRail(a,b,isStay?10:11,5.5,flangeColor,showcase);
      if(side>0){
        for(const station of [.22,.78]){
          const pin=add(mix(a,b,station),mul(split,2.8));
          if(showcase){
            const profile=[[0,4.2],[.6,4.6],[1.5,4.6],[1.9,3.8],[3.2,3.8],[3.8,3.25]];
            tube(profile.map(([height])=>add(pin,mul(split,height))),i=>profile[i][1],boltColor,32);
            rod(add(pin,mul(split,3.8)),add(pin,mul(split,3.92)),1.65,[58,62,74],18);
          }else{
            rod(pin,add(pin,mul(split,3)),3.5,boltColor,6);
          }
        }
      }
    }
    if(onHalf)onHalf(halfStart,mul(split,side*.5));
  }
  if(!detail)jointMeshes.push({
    first,last:faces.length,draw:()=>fixtureSleeve(start,end,tubeRadius,separation,isStay,true)
  });
}
function miterPoint(point,inward,receiver){
  if(!receiver)return point;
  const axis=norm(sub(receiver.b,receiver.a));
  const radial=v=>sub(v,mul(axis,dot(v,axis)));
  const offset=radial(sub(point,receiver.a)), direction=radial(inward);
  const speed=dot(direction,direction);
  if(speed<.002)return point;
  const along=dot(offset,direction);
  const discriminant=along*along-speed*(dot(offset,offset)-receiver.r**2);
  // Keep the visible lip continuous where a larger tube overhangs its receiver.
  const distance=clamp((-along+Math.sqrt(Math.max(0,discriminant)))/speed,-receiver.r*1.4,receiver.r*2.2);
  const cut=add(point,mul(inward,distance));
  if(!receiver.limitMiter)return cut;
  const station=dot(sub(cut,receiver.a),axis);
  const length=Math.hypot(...sub(receiver.b,receiver.a));
  return add(cut,mul(axis,clamp(station,receiver.endMargin,length-receiver.endMargin)-station));
}
function fabricationMiter(part,receiver,endIndex,wall){
  const path=part.points??[part.a,part.b];
  if(receiver.points?.length>2)return {reason:'The mating tube is curved at this joint. Check fit against the actual stock.'};
  const start=endIndex===0;
  const end=start?path[0]:path.at(-1),inside=start?path[1]:path.at(-2);
  const inward=norm(sub(inside,end)),axis=start?inward:mul(inward,-1);
  const side=norm(cross(axis,Math.abs(axis[2])>.95?vec(0,1):vec(0,0,1))),up=cross(axis,side);
  const span=sub(receiver.b,receiver.a),length=Math.hypot(...span);
  const receiverAxis=norm(span);
  const radial=point=>sub(point,mul(receiverAxis,dot(point,receiverAxis)));
  const direction=radial(inward),speed=dot(direction,direction);
  if(speed<.002||!length)return {reason:'The tube axes do not define a reliable round-tube miter.'};
  const profiles=[];
  for(const radius of [part.r,part.r-wall]){
    const curve=[];
    for(let i=0;i<120;i++){
      const angle=i*Math.PI/60;
      const ring=add(end,mul(add(mul(side,Math.cos(angle)),mul(up,Math.sin(angle))),radius));
      const fromReceiver=sub(ring,receiver.a),offset=radial(fromReceiver);
      const along=dot(offset,direction);
      const discriminant=along**2-speed*(dot(offset,offset)-receiver.r**2);
      if(discriminant< -1e-8)return {reason:'Part of the tube wall misses the mating tube. Review the diameters and joint position.'};
      const cut=(-along+Math.sqrt(Math.max(0,discriminant)))/speed;
      const station=dot(add(fromReceiver,mul(inward,cut)),receiverAxis);
      if(station< -.01||station>length+.01)return {reason:'The cut extends past the end of the mating tube. Review the joint position.'};
      curve.push(cut);
    }
    profiles.push(curve);
  }
  return {outer:profiles[0],inner:profiles[1]};
}
function frameStockWall(label){
  if(/chain\s*stay|stabilizer/i.test(label))return state.chainStayWall;
  if(/seat\s*stay|wishbone/i.test(label))return state.seatStayWall;
  if(/seat tube|seat mast|seat brace/i.test(label))return state.seatWall;
  if(/top tube|upper loop rail|step-through tube/i.test(label))return state.manualTopWall||state.mainWall;
  if(/down tube/i.test(label))return state.manualDownWall||state.mainWall;
  if(/head tube/i.test(label))return state.manualHeadWall||state.mainWall;
  return state.mainWall;
}
function frameLug(part,joint,inward,side,up,receiver,width,detail){
  const profiles=[
    {wrap:20,point:10,scallop:5,height:2.1,lobes:2},
    {wrap:29,point:26,scallop:13,height:2.7,lobes:4},
    {wrap:30,point:57,scallop:5,height:2.5,lobes:2},
    {wrap:state.lugWrap,point:state.lugPoint,scallop:state.lugScallop,height:state.lugHeight,lobes:4}
  ];
  const {wrap,point,scallop,height,lobes}=profiles[state.lugProfile];
  const length=Math.hypot(...sub(part.b,part.a));
  const proportion=Math.min(1,part.r/15);
  const count=detail?192:32;
  const expandedReceiver=receiver.localYoke?receiver:{...receiver,r:receiver.r+height-.16};
  function profile(normal){
    const angle=Math.atan2(dot(normal,up),dot(normal,side));
    const base=miterPoint(add(joint,mul(normal,part.r)),inward,receiver);
    const root=Math.min(width*1.35,length*.19);
    const lobe=(1+Math.cos(lobes*angle))/2;
    const shape=Math.max(5,wrap+point*lobe**3-scallop*(1-lobe)**2);
    const tip=Math.min(length*.43,root+shape*proportion);
    const at=(station,lift)=>add(add(base,mul(inward,station)),mul(normal,lift));
    const socket=miterPoint(add(joint,mul(normal,part.r+height)),inward,expandedReceiver);
    return {normal,root:socket,shoulder:at(root+Math.min(4,(tip-root)/3),height),
      taper:at(tip-Math.min(7,(tip-root)/2),height),tip:at(tip,.08),bare:at(tip-.18,0)};
  }
  const rim=Array.from({length:count},(_,i)=>{
    const angle=2*Math.PI*i/count;
    return profile(add(mul(side,Math.cos(angle)),mul(up,Math.sin(angle))));
  });
  if(!detail){
    const tips=jointTips.get(part)??[];
    tips[joint===part.a?0:1]=normal=>profile(normal).bare;
    jointTips.set(part,tips);
    const axis=norm(sub(receiver.b,receiver.a));
    const station=rim.map(({root})=>dot(sub(root,receiver.a),axis));
    const length=Math.hypot(...sub(receiver.b,receiver.a));
    const margin=Math.min(length*.08,1.5);
    const start=clamp(Math.min(...station)-8,margin,length-margin);
    const end=clamp(Math.max(...station)+8,margin,length-margin);
    const spans=lugStations.get(receiver)??[];
    spans.push({start,end,height});
    lugStations.set(receiver,spans);
  }
  for(let i=0;i<count;i++){
    const a=rim[i], b=rim[(i+1)%count];
    const normal=norm(add(a.normal,b.normal));
    const strips=[
      [a.root,b.root,a.shoulder,b.shoulder,normal],
      [a.shoulder,b.shoulder,a.taper,b.taper,normal],
      [a.taper,b.taper,a.tip,b.tip,norm(add(normal,mul(inward,.22)))]
    ];
    for(const [left,right,endLeft,endRight,shade] of strips){
      const count=Math.max(1,Math.ceil(Math.max(Math.hypot(...sub(endLeft,left)),Math.hypot(...sub(endRight,right)))/8));
      for(let j=0;j<count;j++){
        const low=j/count,high=(j+1)/count;
        face([mix(left,endLeft,low),mix(right,endRight,low),mix(right,endRight,high),mix(left,endLeft,high)],shade,lugMetal);
      }
    }
  }
}
function lugWrapSpans(receiver){
  const merged=[];
  for(const span of (lugStations.get(receiver)??[]).slice().sort((a,b)=>a.start-b.start)){
    const last=merged.at(-1);
    if(last&&span.start<=last.end+3){
      last.end=Math.max(last.end,span.end);
      last.height=Math.max(last.height,span.height);
    }else merged.push({...span});
  }
  return merged.map(span=>({...span,bevel:Math.min(6,(span.end-span.start)/4)}));
}
function drawFrameJoint(part,end,receiver,width,detail=false){
  if(state.jointStyle===2)return;
  const first=faces.length, outlineFirst=(meshTarget??faces).length;
  const atStart=end==='a';
  const joint=part[end];
  const next=atStart?(part.points?.[1]??part.b):(part.points?.at(-2)??part.a);
  const inward=norm(sub(next,joint));
  const side=norm(cross(inward,Math.abs(inward[2])>.95?vec(0,1):vec(0,0,1)));
  const up=cross(inward,side);
  if(state.jointStyle===1){
    if(!receiver)return;
    frameLug(part,joint,inward,side,up,receiver,width,detail);
    markBlueprintFaces(outlineFirst,part);
    if(!detail)jointMeshes.push({first,last:faces.length,draw:()=>drawFrameJoint(part,end,receiver,width,true)});
    return;
  }
  const sides=detail?144:32, steps=detail?22:7;
  const blendWidth=Math.min(width*.90,Math.hypot(...sub(part.b,part.a))*.16);
  const receiverAxis=receiver?norm(sub(receiver.b,receiver.a)):null;
  const across=receiver?norm(cross(inward,receiverAxis)):null;
  function profile(radial){
    const rim=add(joint,mul(radial,part.r));
    const root=miterPoint(rim,inward,receiver);
    const radialAcross=receiver?Math.abs(dot(radial,across)):0;
    const clearance=receiver?receiver.r*.985-Math.abs(dot(sub(joint,receiver.a),across)):Infinity;
    const span=clamp(clearance/Math.max(.001,radialAcross)-part.r,.45,blendWidth);
    const footprint=miterPoint(add(rim,mul(radial,span)),inward,receiver);
    const fromAxis=receiver?sub(footprint,receiver.a):radial;
    const outward=receiver?norm(sub(fromAxis,mul(receiverAxis,dot(fromAxis,receiverAxis)))):radial;
    const towardRoot=sub(root,footprint);
    const tangent=sub(towardRoot,mul(outward,dot(towardRoot,outward)));
    const base=add(footprint,mul(outward,.38));
    const toe=add(root,add(mul(inward,span*1.65),mul(radial,part.roundStock?0:.15)));
    return {base,toe,baseHandle:add(base,mul(tangent,.58)),toeHandle:add(toe,mul(inward,-span*.72))};
  }
  const profiles=Array.from({length:sides},(_,j)=>{
    const angle=2*Math.PI*j/sides;
    const radial=add(mul(side,Math.cos(angle)),mul(up,Math.sin(angle)));
    return {radial,...profile(radial)};
  });
  if(!detail){
    const tips=jointTips.get(part)??[];
    tips[atStart?0:1]=radial=>add(profile(radial).toe,mul(inward,-.16));
    jointTips.set(part,tips);
    if(receiver&&!receiver.localYoke){
      const openings=brazeFootprints.get(receiver)??[];
      openings.push({joint,inward,radius:part.r+blendWidth-.65});
      brazeFootprints.set(receiver,openings);
    }
  }
  const rings=Array.from({length:steps+1},(_,i)=>{
    const t=i/steps;
    return profiles.map(({radial,base,baseHandle,toeHandle,toe})=>{
      const left=mix(mix(base,baseHandle,t),mix(baseHandle,toeHandle,t),t);
      const right=mix(mix(baseHandle,toeHandle,t),mix(toeHandle,toe,t),t);
      return {point:mix(left,right,t),radial};
    });
  });
  for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){
    const k=(j+1)%sides;
    const a=rings[i-1][j],b=rings[i-1][k],c=rings[i][k],d=rings[i][j];
    const normal=norm(cross(sub(b.point,a.point),sub(d.point,a.point)));
    const outward=dot(normal,a.radial)<0?mul(normal,-1):normal;
    face([a.point,b.point,c.point,d.point],outward,brazeMaterial);
  }
  if(!detail)jointMeshes.push({first,last:faces.length,draw:()=>drawFrameJoint(part,end,receiver,width,true)});
  markBlueprintFaces(outlineFirst,part);
}

function brazeFill(normal,light,halfVector,{base,shine,gloss}){
  const diffuse=.45+.46*Math.max(0,dot(normal,light));
  const glint=Math.max(0,dot(normal,halfVector))**gloss;
  const rgb=base.map((channel,i)=>Math.min(255,Math.round(channel*diffuse+shine[i]*glint)));
  return 'rgb('+rgb.join(',')+')';
}
function anodizedFill(normal,base,light,halfVector,sideHalf,position){
  const diffuse=.45+.46*Math.max(0,dot(normal,light));
  const broad=Math.max(0,dot(normal,halfVector))**9;
  const edge=Math.max(0,dot(normal,sideHalf))**16;
  const softbox=.82+.18*Math.cos((position[1]-.25*position[0])/115);
  const sheen=(broad*.74+edge*.4+broad**5*.48)*softbox;
  const reflection=[123,106,132];
  const rgb=base.map((channel,i)=>Math.min(255,Math.round(channel*diffuse+reflection[i]*sheen)));
  return 'rgb('+rgb.join(',')+')';
}
function brushedMetalFill(normal,tubeAxis,base,metal,light,halfVector,sideHalf,lightSweep=0){
  const diffuse=.54+.40*Math.max(0,dot(normal,light));
  const along=dot(halfVector,tubeAxis);
  const across=Math.max(.01,Math.sqrt(Math.max(0,1-along*along)));
  const strip=Math.max(0,dot(normal,halfVector)/across)**(metal.gloss/(1+.65*lightSweep))*(1-.36*Math.abs(along));
  const softReflection=Math.max(0,dot(normal,sideHalf))**5;
  const reflected=strip*(.50-.09*lightSweep)+softReflection*.18+Math.min(strip,1)**4*.24;
  return 'rgb('+base.map((channel,i)=>Math.min(255,Math.round(channel*diffuse+metal.reflection[i]*reflected))).join(',')+')';
}
function fitHeadJoint(start,radius,head,fraction){
  const axis=norm(sub(head.b,head.a));
  const length=Math.hypot(...sub(head.b,head.a));
  const cylinder={...head,limitMiter:false};
  let station=length*fraction;
  for(let i=0;i<10;i++){
    const end=add(head.a,mul(axis,station));
    const inward=norm(sub(start,end));
    const sideways=norm(cross(inward,vec(0,0,1)));
    const up=cross(inward,sideways);
    let lower=Infinity, upper=-Infinity;
    for(let j=0;j<56;j++){
      const angle=2*Math.PI*j/56;
      const radial=add(mul(sideways,radius*Math.cos(angle)),mul(up,radius*Math.sin(angle)));
      const rim=add(end,radial);
      for(const point of [rim,miterPoint(rim,inward,cylinder)]){
        const at=dot(sub(point,head.a),axis);
        lower=Math.min(lower,at);
        upper=Math.max(upper,at);
      }
    }
    const min=station+head.endMargin-lower;
    const max=station+length-head.endMargin-upper;
    const inset=Math.min(radius+head.endMargin,length/2);
    const next=clamp(min<=max?clamp(length*fraction,min,max):(min+max)/2,inset,length-inset);
    if(Math.abs(station-next)<.001)break;
    station=next;
  }
  return add(head.a,mul(axis,station));
}
function centerlineLength(points){
  return points.slice(1).reduce((sum,point,i)=>sum+Math.hypot(...sub(point,points[i])),0);
}
function tubeBendRows(points){
  if(points.length<3)return [];
  const start=points[0],chord=norm(sub(points.at(-1),start));
  let station=0,peakStation=0,peakOffset=0,turn=0,previousDirection;
  for(let i=1;i<points.length;i++){
    const segment=sub(points[i],points[i-1]);
    const length=Math.hypot(...segment);
    if(length<1e-6)continue;
    const direction=mul(segment,1/length);
    if(previousDirection){
      turn+=Math.atan2(Math.hypot(...cross(previousDirection,direction)),dot(previousDirection,direction));
    }
    station+=length;
    const offset=Math.hypot(...cross(sub(points[i],start),chord));
    if(offset>peakOffset){
      peakOffset=offset;
      peakStation=station;
    }
    previousDirection=direction;
  }
  if(turn<radians(.5)||peakOffset<.1)return [];
  return [
    ['Total turn',(turn*180/Math.PI).toFixed(1)+'°'],
    ['Max offset',peakOffset.toFixed(1)+' mm'],
    ['At length from start',peakStation.toFixed(1)+' mm']
  ];
}
function tubeOffset(offset){
  return mul(offset,tubeSeparation/100);
}
function tagExplodedFaces(first,fullOffset,part,center,direction,diameter){
  const mesh=[];
  for(let i=first;i<faces.length;i++){
    const face=faces[i];
    face.fullOffset=fullOffset;
    face.part=part;
    mesh.push(face);
  }
  explodedParts.set(part,{center,direction,diameter,mesh});
}
function drawExplodableAssembly(label,fullOffset,draw,dimensions=[]){
  if(!tubesExploded){draw();return;}
  const first=faces.length;
  const shift=tubeOffset(fullOffset);
  draw();
  if(faces.length===first)return;
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let i=first;i<faces.length;i++){
    faces[i].points=faces[i].points.map(point=>add(point,shift));
    for(const point of faces[i].points)for(let axis=0;axis<3;axis++){
      min[axis]=Math.min(min[axis],point[axis]);
      max[axis]=Math.max(max[axis],point[axis]);
    }
  }
  const part={}, center=mix(min,max,.5), extent=sub(max,min);
  const longest=extent.indexOf(Math.max(...extent));
  const direction=vec(longest===0?1:0,longest===1?1:0,longest===2?1:0);
  tagExplodedFaces(first,fullOffset,part,center,direction,0);
  explodedTubeLengths.push({anchor:center,part,rows:[[label,dimensions[0]??''],...dimensions.slice(1)]});
}
function explodedTube(label,part,fullOffset,receivers=[]){
  const first=faces.length;
  const offset=tubeOffset(fullOffset);
  frameTubeMesh(part,offset,receivers,label);
  const {a,b,points}=part;
  const middle=mix(a,b,.5);
  const endToEnd=sub(b,a);
  const direction=points?.length>2&&Math.abs(endToEnd[2])>Math.hypot(endToEnd[0],endToEnd[1])
    ?sub(points[Math.floor(points.length/2)],middle):endToEnd;
  tagExplodedFaces(first,fullOffset,part,add(middle,offset),direction,part.r*2);
}
function explodedLugSleeve(receiver,span){
  const axis=norm(sub(receiver.b,receiver.a));
  const side=norm(cross(axis,Math.abs(axis[2])>.95?vec(0,1):vec(0,0,1)));
  const up=cross(axis,side);
  const sides=128;
  const bore=receiver.r+.06, outer=receiver.r+span.height;
  const rings=[span.start,span.start+span.bevel,span.end-span.bevel,span.end].map((station,index)=>{
    const center=add(receiver.a,mul(axis,station));
    const rim=index===0||index===3?bore+.35:outer;
    return Array.from({length:sides},(_,i)=>{
      const angle=i*2*Math.PI/sides;
      const normal=add(mul(side,Math.cos(angle)),mul(up,Math.sin(angle)));
      return {normal,outer:add(center,mul(normal,rim)),inner:add(center,mul(normal,bore))};
    });
  });
  for(let i=0;i<rings.length;i++)for(let j=0;j<sides;j++){
    const k=(j+1)%sides;
    const a=rings[i][j],b=rings[i][k];
    const normal=norm(add(a.normal,b.normal));
    if(i>0){
      const c=rings[i-1][k],d=rings[i-1][j];
      face([a.outer,b.outer,c.outer,d.outer],normal,lugMetal);
      face([a.inner,d.inner,c.inner,b.inner],mul(normal,-1),lugMetal);
    }
    if(i===0||i===rings.length-1){
      face([a.outer,b.outer,b.inner,a.inner],mul(axis,i===0?-1:1),lugMetal);
    }
  }
}
function explodedFrameLugs(connections,receivers){
  const sockets=new Map();
  for(const [part,end,receiver,width] of connections){
    const first=faces.length;
    const joint=part[end];
    const next=end==='a'?(part.points?.[1]??part.b):(part.points?.at(-2)??part.a);
    const inward=norm(sub(next,joint));
    const side=norm(cross(inward,Math.abs(inward[2])>.95?vec(0,1):vec(0,0,1)));
    frameLug(part,joint,inward,side,cross(inward,side),receiver,width,false);
    const sleeve=lugStations.get(receiver).at(-1);
    const list=sockets.get(receiver)??[];
    list.push({station:(sleeve.start+sleeve.end)/2,mesh:faces.splice(first)});
    sockets.set(receiver,list);
  }
  for(const [receiver,label,baseOffset] of receivers){
    const spans=lugWrapSpans(receiver);
    const axis=norm(sub(receiver.b,receiver.a));
    for(const [index,span] of spans.entries()){
      const first=faces.length;
      const part={};
      const fullOffset=add(baseOffset,vec(0,(index-(spans.length-1)/2)*44,0));
      const offset=tubeOffset(fullOffset);
      const center=add(add(receiver.a,mul(axis,(span.start+span.end)/2)),offset);
      explodedLugSleeve(receiver,span);
      for(const socket of sockets.get(receiver)){
        if(socket.station>=span.start&&socket.station<=span.end)faces.push(...socket.mesh);
      }
      for(let i=first;i<faces.length;i++)faces[i].points=faces[i].points.map(point=>add(point,offset));
      const diameter=2*(receiver.r+span.height);
      const name=spans.length===1?label:label+' '+(index+1);
      explodedTubeLengths.push({anchor:center,part,rows:[[name,''],['Sleeve OD','Ø'+diameter.toFixed(1)+' mm']]});
      tagExplodedFaces(first,fullOffset,part,center,axis,diameter);
    }
  }
}
function paintColor(hex){
  return [1,3,5].map(index=>parseInt(hex.slice(index,index+2),16));
}
function componentColor(key){
  const finish=renderingPresetThumbnail&&!renderingPublishedBuild?defaultPaint:paint;
  const color=finish[key];
  if(key==='crank'&&color===defaultPaint.crank){
    const model=crankModel(state);
    if(fittedGroup(state))return fittedGroup(state).crank;
    if(model==='red')return [47,49,55];
    if(model==='aero')return [39,43,49];
    if(model==='sg75')return [209,216,218];
  }
  if(activeBikePreset==='laser'&&key==='chain'&&color===defaultPaint.chain)return [178,183,194];
  if(gravelDrive(state)&&color===defaultPaint[key]){
    if(key==='chain')return [185,191,194];
    if(key==='crank')return [52,55,61];
  }
  return paintColor(activeBikePreset==='clownBike'&&key==='chain'&&color===defaultPaint.chain?'#a5a9ab':color);
}
function shadeComponent(color,shade,base){
  return color.map((channel,i)=>Math.round(channel*shade[i]/base[i]));
}
function renderGrip(barPoint,side,half,barRadius,length,sides){
  const color=componentColor('grip');
  const [start,shoulder,end]=[[0,2.5],[4,4.5],[117,2.8]];
  const profile=[start,shoulder,[10,4.5]];
  const type=state.gripType;
  const spacing=type===0?5:8;
  if(type===0||type===3){
    for(let inset=15;inset<=100;inset+=spacing){
      profile.push([inset,type===0?3.2:3.7],[inset+1.5,4.2]);
    }
  }
  profile.push([105,4.5],[114,4.5],end);
  const point=inset=>barPoint(side*(half+1-inset*length/117));
  const mesh=meshTarget??faces,first=mesh.length;
  tube(profile.map(([inset])=>point(inset)),i=>barRadius+profile[i][1],color,sides);
  // Raised rubber ribs and a turned bar-end plug catch light at grazing angles.
  for(let i=first;i<mesh.length;i++){
    mesh[i].grip=true;
    if(type===0&&Math.floor((i-first)/sides)%2===1)mesh[i].albedo=mul(color,.76);
  }
  tube([point(-1.6),point(-1),point(.1)],i=>barRadius+[.5,1.6,1.6][i],[40,43,46],sides);
  tube([point(-2),point(-1.55)],barRadius*.52,[22,24,25],sides);
  if(type===2){
    for(const inset of [2,108])tube([point(inset),point(inset+7)],barRadius+5.2,[112,120,123],sides);
  }
}
const paintSheen={reflection:[220,224,231],gloss:23};
const candySheen={reflection:[255,246,242],gloss:38};
const flakeSheen={reflection:[244,242,255],gloss:31};
const brushSheen={reflection:[183,189,197],gloss:13};
const flakeHighlight=[250,245,255];
const fraction=value=>value-Math.floor(value);
function paintRandom(x,y){
  let hash=Math.imul(x,374761393)+Math.imul(y,668265263)|0;
  hash=Math.imul(hash^(hash>>>13),1274126177);
  return ((hash^(hash>>>16))>>>0)/4294967296;
}
function paintNoise(x,y){
  const i=Math.floor(x),j=Math.floor(y);
  const u=x-i,v=y-j,tx=u*u*(3-2*u),ty=v*v*(3-2*v);
  const low=paintRandom(i,j)*(1-tx)+paintRandom(i+1,j)*tx;
  const high=paintRandom(i,j+1)*(1-tx)+paintRandom(i+1,j+1)*tx;
  return low*(1-ty)+high*ty;
}
function splatterLayer(u,v,cell,threshold,scale){
  const x=u/cell,y=v/cell;
  const i=Math.floor(x),j=Math.floor(y);
  const neighborX=x-i<.5?-1:1,neighborY=y-j<.5?-1:1;
  let coverage=0;
  for(let n=0;n<4;n++){
    const a=i+(n&1?neighborX:0),b=j+(n&2?neighborY:0);
    const weight=paintRandom(a,b);
    if(weight<threshold)continue;
    const dx=x-a-.15-.7*paintRandom(a+19,b+7);
    const dy=y-b-.15-.7*paintRandom(a-7,b+29);
    const slant=paintRandom(a+29,b-3)-.5;
    const radius=scale*(.12+.49*weight**3);
    const stretch=.68+paintRandom(a+1,b-17)*.9;
    const shape=Math.hypot((dx+dy*slant)*stretch,dy/stretch);
    const tail=.28*clamp((radius*.58-Math.hypot((dx-dy*.4)*2.6,dy*.62))*16,0,1);
    coverage=Math.max(coverage,clamp((radius-shape)*18+.32,0,1),tail);
  }
  return coverage;
}
function gravityDrip(point,profile){
  const {up=paintUp,right=paintRight}=profile;
  const height=dot(point,up);
  const along=dot(sub(point,profile.start),right);
  const localHeight=profile.vertical?profile.ceiling
    :profile.startHeight+clamp(along/profile.horizontalSpan,0,1)*profile.rise;
  const lip=profile.vertical?profile.ceiling-profile.radius*.25:localHeight+profile.radius*.48;
  const down=lip-height;
  const lateral=(dot(point,right)+point[2]*.81)/22;
  const lane=Math.floor(lateral);
  const rim=2.5*Math.sin(lateral*1.7)+3.5*(paintNoise(lateral*.61,profile.seed)-.5);
  let coverage=clamp((rim-down+1.5)/3,0,1);
  for(let i=lane-1;i<=lane+1;i++){
    const variation=paintRandom(i,profile.seed);
    if(variation<.24)continue;
    const weight=paintRandom(i-11,profile.seed+31);
    const length=(profile.vertical?154:77)*(.10+.90*variation**2.85);
    const bend=(paintRandom(i+43,profile.seed)-.5)*.25;
    const progress=clamp(down/length,0,1);
    const center=i+paintRandom(i+23,profile.seed-7)*1.26-.13+bend*progress**1.4;
    const shoulder=(.07+.14*weight)*Math.exp(-Math.max(0,down)/(4+weight*10));
    const bead=(.04+.095*weight)*Math.exp(-((down-length+3)**2)/(7+weight*22));
    const channel=.019+.070*weight+shoulder+bead;
    const run=clamp((length-down+1.4)/3.1,0,1);
    coverage=Math.max(coverage,clamp((channel-Math.abs(lateral-center))*19+.16,0,1)*run);
  }
  return coverage;
}
function framePaintAt(point,base,accent,station,angle,angularStep,dripProfile,mode=paint.finish,middle=null){
  const [x,y,z]=point;
  const wave=angle*2*Math.PI;
  if(mode==='aurora'||mode==='topo'||mode==='prism'){
    const scaled=100/paint.patternScale;
    const u=(x+y*.45+z*.55+paint.patternPhase)*scaled;
    const v=(y-z*.85)*scaled;
    const strength=paint.patternStrength/100;
    if(mode==='aurora'){
      const ribbon=.5+.5*Math.sin(u*.021+3*paintNoise(u/100,v/66)+Math.sin(v*.035));
      const bloom=clamp((ribbon-.24)*1.4,0,1);
      return mix(base,mix(middle,accent,ribbon),strength*bloom);
    }
    if(mode==='topo'){
      const contour=Math.abs(Math.sin(u*.048+v*.03+5*paintNoise(u/135,v/105)));
      const line=clamp((.24-contour)*6,0,1);
      return mix(base,accent,line*strength);
    }
    const stripe=fraction((u+v*.66)/110);
    const edge=clamp(Math.min(stripe,1-stripe)*16,0,1);
    return mix(base,mix(middle,accent,stripe),edge*strength);
  }
  if(mode==='satin')return base;
  if(mode==='flip')return mix(base,accent,.15+.65*(.5+.5*Math.sin(wave-.9))**2);
  if(mode==='marble'){
    const u=x*.72+y*.67+z*.29,v=y*.65-z*.81;
    const bend=paintNoise(u/77,v/66)*4+paintNoise(u/28,v/34)*1.7;
    const vein=Math.abs(Math.sin(u*.058+v*.071+bend));
    const branch=Math.abs(Math.sin(u*.12-v*.043+bend*.73));
    return mix(base,accent,clamp((.28-vein)*3.4,0,1)+.14*clamp((.18-branch)*4,0,1));
  }
  if(mode==='flames'){
    const lobe=angle*5;
    const flame=.5+.5*Math.cos(2*Math.PI*(lobe+.07*Math.sin(station*.06)));
    const pulse=fraction(station/155+.26*paintRandom(Math.floor(lobe),11));
    const edge=.12+.69*flame**2;
    return mix(base,accent,clamp((edge-pulse)*13,0,1)*(.28+.65*flame));
  }
  if(mode==='lace'){
    const u=station/22,v=angle*8;
    const row=Math.floor(v);
    const x=fraction(u+row*.5)-.5,y=fraction(v)-.5;
    const petals=Math.sin(Math.atan2(y,x)*6)*.065;
    const ring=Math.abs(Math.hypot(x,y)-.28-petals);
    const thread=Math.max(clamp((.062-ring)*15,0,1),clamp((.045-Math.min(Math.abs(x),Math.abs(y)))*16,0,1)*.47);
    return mix(base,accent,thread*.87);
  }
  if(mode==='hammer'){
    const u=station/12,v=angle*15;
    const i=Math.floor(u),j=Math.floor(v),grain=paintRandom(i,j);
    const dx=fraction(u)-(.36+.28*grain),dy=fraction(v)-(.64-.28*grain);
    const basin=clamp((.55-Math.hypot(dx,dy))*1.8,0,1);
    const rim=clamp((.07-Math.abs(Math.hypot(dx,dy)-.40))*10,0,1);
    return mix(base,accent,clamp(.14+basin*.48+rim*(dy>0?.22:.06)+grain*.15,0,.9));
  }
  if(mode==='coach'){
    const bristle=Math.sin(wave*28+Math.sin(station*.036+wave*3)*.75);
    const pass=.5+.5*Math.sin(wave*6+Math.sin(station*.018));
    return mix(base,accent,clamp(.12+.52*pass+.20*bristle,0,.85));
  }
  if(mode==='drip')return mix(base,accent,gravityDrip(point,dripProfile));
  if(mode==='pinstripe'){
    const lane=Math.abs(fraction(angle*2+.5)-.5);
    const stripe=(center,width)=>{
      const left=Math.max(lane-angularStep,center-width);
      const right=Math.min(lane+angularStep,center+width);
      return clamp((right-left)/(2*angularStep),0,1);
    };
    return mix(base,accent,Math.max(stripe(.083,.035),stripe(.18,.019)));
  }
  if(mode==='flake'){
    const u=station*.93,v=angle*102,i=Math.floor(u),j=Math.floor(v);
    const d=Math.hypot(fraction(u)-.22-.56*paintRandom(i,j),fraction(v)-.22-.56*paintRandom(i+13,j+13));
    const sparkle=clamp((.16+.1*paintRandom(i+47,j+47)-d)*6,0,1);
    return mix(mix(base,accent,.12+.12*paintNoise(u,v)),flakeHighlight,sparkle*.86);
  }
  if(mode==='candy'){
    const glaze=(.5+.5*Math.cos(wave-.7+Math.sin(station*.012)*.26))**2;
    return mix(base,accent,.12+.58*glaze);
  }
  if(mode==='cobweb'){
    const u=x*.58+y*.32+z*.62,v=y*.84-z*.55+x*.23;
    const twist=paintNoise(u/61,v/44);
    const drift=paintNoise((u+92)/31,(v-54)/59);
    const first=Math.abs(Math.sin(station*.092+wave*3+twist*7.5+drift*4.8));
    const second=Math.abs(Math.sin(station*.046-wave*5+twist*5.4-drift*7));
    const third=Math.abs(Math.sin(station*.137+wave*2+twist*9-drift*3.2));
    const gap=paintNoise((u+71)/46,(v+23)/33);
    const fine=clamp((.20+.13*drift-first)*4.5,0,1)*clamp((gap-.21)*3.5,0,1);
    const crossing=clamp((.15+.12*twist-second)*5,0,1)*clamp((.78-gap)*3.1,0,1);
    const wisps=clamp((.16-third)*4,0,1)*clamp((gap-.48)*3.2,0,1);
    return mix(base,accent,Math.max(fine,crossing,wisps*.6));
  }
  if(mode==='pane'){
    const panel=fraction(station/109+angle*2),band=fraction(angle*4);
    const edge=Math.min(panel,1-panel,band,1-band);
    const opening=clamp((edge-.066)*80,0,1);
    return mix(base,accent,opening*(.15+.80*(1-band)*panel));
  }
  if(mode==='solid')return base;
  if(mode==='fade'||mode==='tripleFade'){
    const t=clamp(.5+(x+y*Math.tan(radians(paint.fadeAngle))-paint.fadeCenter)/paint.fadeWidth,0,1);
    const smooth=amount=>amount*amount*(3-2*amount);
    if(mode==='fade')return mix(base,accent,smooth(t));
    return t<.5?mix(base,middle,smooth(t*2)):mix(middle,accent,smooth(t*2-1));
  }
  if(mode==='smoke'){
    const ribbon=Math.sin(x*.026+y*.018+Math.sin(y*.038-z*.048)*2.3+Math.sin(x*.041+z*.03)*.65);
    return mix(base,accent,((ribbon+1)/2)**3*.9);
  }
  // A sparse coarse burst sits over dense overspray and isolated fine droplets.
  const u=x+y*.57+z*.38,v=y-x*.43+z*.91;
  const cluster=paintNoise((u+90)/104,(v-80)/92);
  const spray=splatterLayer(u,v,16,.54,.28)*(.38+cluster*.58);
  const drops=splatterLayer(u+27,v-16,33,.49,.86);
  const burst=splatterLayer(u-41,v+74,68,.62,1.07)*clamp((cluster-.28)*2.5,0,1);
  return mix(base,accent,Math.max(spray,drops,burst));
}
function subtractCableOpenings(points,part,offset,axis){
  if(!part.throughPorts?.length)return [points];
  const across=norm(cross(axis,vec(0,0,1)));
  let polygons=[points];
  for(const {base,id} of part.throughPorts){
    const origin=add(base,offset),radius=id/2;
    if(!points.some(point=>point[2]>origin[2]-part.r*.55)||!points.some(point=>Math.abs(dot(sub(point,origin),axis))<radius+5))continue;
    polygons=polygons.flatMap(polygon=>{
      let inside=polygon;
      const remainder=[];
      for(let i=0;i<24&&inside.length>=3;i++){
        const angle=(i+.5)*2*Math.PI/24;
        const normal=add(mul(axis,Math.cos(angle)),mul(across,Math.sin(angle)));
        const edge=radius*Math.cos(Math.PI/24);
        const left=[],right=[];
        for(let j=0;j<inside.length;j++){
          const a=inside[j],b=inside[(j+1)%inside.length];
          const da=dot(sub(a,origin),normal)-edge,db=dot(sub(b,origin),normal)-edge;
          (da<=0?left:right).push(a);
          if((da<=0)!==(db<=0)){
            const crossPoint=mix(a,b,da/(da-db));
            left.push(crossPoint);right.push(crossPoint);
          }
        }
        if(right.length>=3)remainder.push(right);
        inside=left;
      }
      return remainder;
    });
  }
  return polygons;
}
function frameTubeMesh(part,offset=vec(0,0),receivers=[],explodedLabel,detail=false){
  const firstFace=(meshTarget??faces).length;
  const {a,b,r,points=[a,b]}=part;
  const metal=frameMetals[state.frameMaterial];
  const painted=(!renderingPresetThumbnail||renderingPublishedBuild)&&paint.finish!=='raw'&&!part.unpainted;
  const base=painted?paintColor(paint.base):(part.finish??metal.body);
  const accent=painted?paintColor(paint.accent):base;
  const middle=painted&&['tripleFade','aurora','prism'].includes(paint.finish)?paintColor(paint.middle):null;
  const finish=painted?({candy:candySheen,flake:flakeSheen,coach:brushSheen,satin:brushSheen,flip:candySheen,aurora:candySheen,prism:paintSheen,hammer:flakeSheen}[paint.finish]??paintSheen):metal;
  const finePaint=painted&&['coach','drip','splatter','flake','cobweb','pane','lace','hammer','marble','aurora','topo','prism'].includes(paint.finish);
  const path=points;
  const innerAxis=norm(sub(b,a));
  const innerLength=Math.hypot(...sub(b,a));
  const innerRadius=(point,normal)=>{
    const station=clamp(dot(sub(point,a),innerAxis),0,innerLength);
    const profile=part.innerProfile;
    let bore=r-wall;
    if(profile){
      const next=profile.findIndex(([at])=>at>station);
      if(next<0)bore=profile.at(-1)[1];
      else if(next===0)bore=profile[0][1];
      else{
        const [left,lo]=profile[next-1],[right,hi]=profile[next];
        bore=lo+(hi-lo)*(station-left)/(right-left);
      }
    }
    const thread=part.thread;
    if(thread&&Math.min(station,innerLength-station)<thread.depth){
      const far=station>innerLength/2;
      const axial=far?innerLength-station:station;
      const turn=Math.atan2(normal[1],normal[0])/(2*Math.PI)*(far?-1:1);
      const phase=((axial/thread.pitch+turn)%1+1)%1;
      bore=thread.minor/2+(thread.major-thread.minor)*.5*(1-Math.abs(2*phase-1));
    }
    return bore;
  };
  const startHeight=dot(a,paintUp),rise=dot(sub(b,a),paintUp);
  const horizontalSpan=dot(sub(b,a),paintRight);
  const dripProfile=painted&&paint.finish==='drip'?{
    start:a,startHeight,rise,horizontalSpan,radius:r,
    ceiling:Math.max(...path.map(point=>dot(point,paintUp)))+r,
    vertical:Math.abs(horizontalSpan)<Math.max(24,Math.abs(rise)*.43),
    seed:Math.round(a[0]*.37+a[1]*.19+a[2]*.63+r)
  }:null;
  const wall=Math.min(part.r*.75,part.wall??(explodedLabel?frameStockWall(explodedLabel):1.5));
  if(explodedLabel){
    explodedOffsets.set(part,offset);
    const anchor=points.length===2?mix(a,b,.5):points[Math.floor(points.length/2)];
    explodedTubeLengths.push({
      anchor:add(anchor,offset),part,
      rows:[[explodedLabel,centerlineLength(points).toFixed(1)+' mm'],['Full tube OD','Ø'+stockODLabel(2*r)],
        ['Modeled wall',wall.toFixed(1)+' mm'],...(part.bore?[['Seatpost bore','Ø'+part.bore.toFixed(1)+' mm']]:[]),
        ...tubeBendRows(points)]
    });
  }
  const hasLug=state.jointStyle===1&&(lugStations.has(part)||jointTips.has(part));
  const paintedSides=detail?(mobileToolbar.matches?112:176):explodedLabel?96:48;
  const sides=painted?(hasLug&&detail?192:paintedSides):explodedLabel?64:detail?(hasLug?192:128):40;
  const needsBore=Boolean(explodedLabel||part.openEnds||part.throughPorts?.length);
  const rings=path.map((point,i)=>{
    const first=i===0,last=i===path.length-1;
    const axis=norm(sub(path[last?i:i+1],path[first?i:i-1]));
    const side=norm(cross(axis,Math.abs(axis[2])>.95?vec(0,1):vec(0,0,1)));
    const up=cross(axis,side);
    const receiver=first?receivers[0]:last?receivers[1]:null;
    return Array.from({length:sides},(_,j)=>{
      const angle=2*Math.PI*j/sides;
      const normal=add(mul(side,Math.cos(angle)),mul(up,Math.sin(angle)));
      const surface=radius=>add(offset,miterPoint(add(point,mul(normal,radius)),mul(axis,first?1:-1),receiver));
      const trim=!explodedLabel&&(first||last)?jointTips.get(part)?.[first?0:1]:null;
      return {normal,outer:trim?trim(normal):surface(r),inner:needsBore?surface(innerRadius(point,normal)):null};
    });
  });
  if(explodedLabel){
    const tubeRecord=explodedTubeLengths.at(-1);
    tubeRecord.stepRings=rings.slice();
    tubeRecord.stepOffset=offset;
    const endProfiles=[rings[0],rings.at(-1)].map(ring=>ring.map(({outer})=>outer));
    explodedEndProfiles.set(part,endProfiles);
    for(const [index,receiver] of receivers.entries()){
      if(!receiver)continue;
      const atStart=index===0;
      const tangent=atStart?sub(path[1],path[0]):sub(path.at(-1),path.at(-2));
      const receiverAxis=sub(receiver.b,receiver.a);
      const cosine=clamp(Math.abs(dot(norm(tangent),norm(receiverAxis))),0,1);
      const angle=Math.acos(cosine)*180/Math.PI;
      const edge=atStart?rings[0]:rings.at(-1);
      const anchor=mul(edge.reduce((sum,{outer})=>add(sum,outer),vec(0,0)),1/edge.length);
      const millTilt=90-angle;
      explodedMiterAngles.push({
        anchor,part,end:atStart?'Start':'End',holeSawDiameter:2*receiver.r,rows:[['Miter angle',angle.toFixed(1)+'°'],['Mill tilt from table',millTilt.toFixed(1)+'°']]
      });
      const end=atStart?path[0]:path.at(-1);
      const contact=miterPoint(end,mul(norm(tangent),atStart?1:-1),receiver);
      explodedJoints.push({anchor,part,receiver,contact,outline:endProfiles[index],sourceOffset:offset,endIndex:index,wall});
    }
  }
  // Short faces keep the local depth correct where the stays cross the wheel and drivetrain.
  const wraps=explodedLabel?[]:lugWrapSpans(part);
  const footprints=explodedLabel?[]:(brazeFootprints.get(part)??[]);
  const axis=norm(sub(b,a));
  const wrapAt=point=>{
    const station=dot(sub(point,a),axis);
    for(const {start,end,height,bevel} of wraps){
      if(station<=start||station>=end)continue;
      const t=clamp(Math.min(station-start,end-station)/bevel,0,1);
      const blend=t*t*(3-2*t);
      return {lift:height*blend,blend};
    }
    return {lift:0,blend:0};
  };
  const sections=[rings[0]];
  for(let i=1;i<rings.length;i++){
    const start=rings[i-1],end=rings[i];
    const segmentLength=Math.hypot(...sub(path[i],path[i-1]));
    const meshStep=explodedLabel?16:footprints.length?(detail?2.5:5):wraps.length?(detail?2.5:7):detail?10:18;
    const paintStep=detail?(mobileToolbar.matches?4:3):explodedLabel?6:8;
    const step=part.thread?.pitch?part.thread.pitch/4:part.throughPorts?.length?2:
      finePaint?Math.min(meshStep,paintStep):meshStep;
    const divisions=Math.max(1,Math.ceil(segmentLength/step));
    for(let j=1;j<=divisions;j++){
      if(j===divisions){sections.push(end);continue;}
      const t=j/divisions;
      sections.push(start.map((sample,k)=>({
        normal:path.length===2?sample.normal:norm(mix(sample.normal,end[k].normal,t)),
        outer:mix(sample.outer,end[k].outer,t),
        inner:!needsBore?null:part.thread?add(offset,add(mix(path[i-1],path[i],t),
          mul(sample.normal,innerRadius(mix(path[i-1],path[i],t),sample.normal)))):mix(sample.inner,end[k].inner,t)
      })));
    }
  }
  if(wraps.length)for(const ring of sections)for(const vertex of ring){
    const {lift,blend}=wrapAt(vertex.outer);
    if(lift)vertex.outer=add(vertex.outer,mul(vertex.normal,lift));
    vertex.wrap=blend;
  }
  rings.splice(0,rings.length,...sections);
  const coat=painted?{layout:{...paint},base,middle,accent,offset,origin:part.a,
    drip:dripProfile&&{...dripProfile,up:paintUp,right:paintRight}}:null;
  const sectors=coat?Array.from({length:sides},(_,i)=>[i/sides,1/sides]):null;
  const interior=[96,101,114], cut=[227,215,247];
  // On straight tubes the end sections have the same basis, including at miters.
  const straightNormals=path.length===2?rings[0].map(({normal},j)=>
    norm(add(normal,rings[0][(j+1)%sides].normal))):null;
  for(let i=0;i<rings.length;i++){
    const ring=rings[i];
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides;
      const a=ring[j],b=ring[k];
      const normal=straightNormals?.[j]??norm(add(a.normal,b.normal));
      if(i>0){
        const c=rings[i-1][k],d=rings[i-1][j];
        const blend=wraps.length?(a.wrap+b.wrap+c.wrap+d.wrap)/4:0;
        let color=base;
        if(painted){
          const center=sub(mix(mix(a.outer,b.outer,.5),mix(c.outer,d.outer,.5),.5),offset);
          color=framePaintAt(center,base,accent,dot(sub(center,part.a),axis),(j+.5)/sides,1/sides,dripProfile,paint.finish,middle);
        }
        const surface=blend?mix(color,lugMetal,blend):color;
        const flip=painted&&!blend?(paint.finish==='flip'?{base,accent}:
          paint.finish==='aurora'?{base:color,accent:mix(color,middle,.68*paint.patternStrength/100)}:null):null;
        const shell=[a.outer,b.outer,c.outer,d.outer];
        const brushed={normal,base:surface,axis,metal:finish,flip,
          corners:part.throughPorts?.length?null:[a.normal,b.normal,c.normal,d.normal]};
        if(coat&&!blend){brushed.coat=coat;brushed.sector=sectors[j];}
        if(part.throughPorts?.length){
          for(const points of subtractCableOpenings(shell,part,offset,axis))(meshTarget??faces).push({points,brushed});
          for(const points of subtractCableOpenings([a.inner,d.inner,c.inner,b.inner],part,offset,axis))face(points,mul(normal,-1),interior);
        }else{
          (meshTarget??faces).push({points:shell,brushed});
          if(needsBore)face([a.inner,d.inner,c.inner,b.inner],mul(normal,-1),interior);
        }

      }
      if((explodedLabel||part.openEnds)&&(i===0||i===rings.length-1)){
        const edgeNormal=norm(cross(sub(b.outer,a.outer),sub(a.inner,a.outer)));
        face([a.outer,a.inner,b.inner,b.outer],mul(edgeNormal,i===0?1:-1),cut);
      }
    }
  }
  for(const port of (part.throughPorts??[])){
    const across=norm(cross(innerAxis,vec(0,0,1)));
    const rim=(i,radius)=>{
      const angle=i*2*Math.PI/24;
      const v=port.id/2*Math.sin(angle),u=port.id/2*Math.cos(angle);
      const center=add(a,mul(innerAxis,port.station+u));
      return add(offset,add(center,add(mul(across,v),vec(0,0,Math.sqrt(Math.max(0,radius*radius-v*v))))));
    };
    for(let i=0;i<24;i++){
      const normal=norm(add(mul(innerAxis,-Math.cos(i*2*Math.PI/24)),mul(across,-Math.sin(i*2*Math.PI/24))));
      face([rim(i,r),rim(i+1,r),rim(i+1,r-wall),rim(i,r-wall)],normal,interior);
    }
  }
  if(!explodedLabel){
    if(part.stressTube){
      const target=meshTarget??faces;
      for(let i=firstFace;i<target.length;i++)target[i].stressTube=part;
    }
    if(!part.openEnds&&!receivers[0]&&!jointTips.get(part)?.[0])face(rings[0].map(({outer})=>outer),norm(sub(path[0],path[1])),metal.body);
    if(!part.openEnds&&!receivers[1]&&!jointTips.get(part)?.[1])face(rings.at(-1).map(({outer})=>outer),norm(sub(path.at(-1),path.at(-2))),metal.body);
    if(!detail)jointMeshes.push({
      first:firstFace,last:faces.length,painted,draw:()=>frameTubeMesh(part,offset,receivers,undefined,true)
    });
  }
  if(!part.skipBlueprint)markBlueprintFaces(firstFace,part);
}
function rearFrameBridges(branches,rear,tireRadius,explodedYoke){
  const [{chainStay}]=branches;
  const brakeRadius=6, targetRadius=tireRadius+17;
  function brakePoint(stay){
    const path=stay.points??[stay.a,stay.b];
    const distance=point=>Math.hypot(point[0]-rear[0],point[1]-rear[1]);
    const index=path.findLastIndex(point=>distance(point)>=targetRadius);
    if(index<0)return path[0];
    if(index===path.length-1)return path[index];
    let low=0, high=1;
    for(let i=0;i<20;i++){
      const station=(low+high)/2;
      if(distance(mix(path[index],path[index+1],station))>=targetRadius)low=station;
      else high=station;
    }
    return mix(path[index],path[index+1],low);
  }
  const chainStation=36/Math.hypot(...sub(chainStay.b,chainStay.a));
  const brakeEnds=branches.map(({seatStay})=>brakePoint(seatStay));
  const chainEnds=branches.map(({chainStay:stay})=>stay.points
    ?tubeStation(stay.points,36):mix(stay.a,stay.b,chainStation));
  if(tubesExploded){
    const bridge=(label,ends,r,offset,receivers)=>{
      const [a,b]=ends;
      if(Math.hypot(...sub(b,a))<=1)return;
      const part={a,b,r};
      explodedTube(label,part,offset);
      const sourceOffset=explodedOffsets.get(part);
      ends.forEach((contact,i)=>{
        const outline=explodedEndProfiles.get(part)[i];
        explodedJoints.push({anchor:add(contact,sourceOffset),part,receiver:receivers[i],contact,outline,sourceOffset});
      });
    };
    bridge('Brake bridge',brakeEnds,brakeRadius,vec(-160,35,-45),
      branches.map(({seatStay})=>explodedYoke??seatStay));
    bridge('Chainstay bridge',chainEnds,7,vec(-115,-105,65),branches.map(({chainStay})=>chainStay));
  }else{
    for(const [ends,r] of [[brakeEnds,brakeRadius],[chainEnds,7]]){
      const [a,b]=ends;
      const part={a,b,r};
      if(Math.hypot(...sub(b,a))>12){
        drawFrameJoint(part,'a',null,3.2);
        drawFrameJoint(part,'b',null,3.2);
      }
      if(Math.hypot(...sub(b,a))>1)frameTubeMesh(part);
    }
  }
}
// Pair the outside of the forging with the slot, walking from the lower
// jaw around the axle to the upper jaw. A single fan would fill the slot.
const trackEndSections=(()=>{
  const shoulders=[[0,-15],[8,-16],[18,-18],[24,-18],[28,-15],[30,-11],
    [30,-7],[28,-3],[26,0],[26,3],[28,8],[27,14],[24,18],[19,20],
    [14,20],[7,17],[0,15]];
  const half=[[-32,7.5,-32,10],[-31,6,-31,12],[-29,5.5,-29,13],
    [-24,5.5,-24,13.5],[-12,5.5,-12,14]];
  const jaw=sign=>half.map(([x,y,u,v])=>[[x,sign*y],[u,sign*v]]);
  return [...jaw(-1),...shoulders.map((outer,i)=>{
    const t=Math.PI*i/(shoulders.length-1);
    return [[5.5*Math.sin(t),-5.5*Math.cos(t)],outer];
  }),...jaw(1).reverse()];
})();
const trackDropoutOutline=[...trackEndSections.map(pair=>pair[1]),
  ...trackEndSections.map(pair=>pair[0]).reverse()];
// Offset each edge along its inward normal for a continuous machined chamfer.
const trackBevel=trackDropoutOutline.map(([x,y],i,path)=>{
  const normal=([u,v],[a,b])=>{
    const length=Math.hypot(a-u,b-v);
    return [(v-b)/length,(a-u)/length];
  };
  const a=normal(path[(i+path.length-1)%path.length],path[i]);
  const b=normal(path[i],path[(i+1)%path.length]);
  const width=.65/(1+a[0]*b[0]+a[1]*b[1]);
  return [x+width*(a[0]+b[0]),y+width*(a[1]+b[1])];
});
function discBrakeSpec(settings,end){
  const mount=settings[end+'DiscMount'];
  if(!mount)return null;
  return {mount,diameter:settings[end+'RotorDiameter'],thickness:settings[end+'RotorThickness'],
    interface:settings[end+'RotorInterface'],offset:settings[end+'RotorInset'],angle:settings[end+'BrakeAngle'],
    radial:settings[end+'CaliperOffset'],width:settings[end+'CaliperWidth'],length:settings[end+'CaliperLength'],
    spacing:settings[end+'OLD']};
}
function drawDiscBrake(axle,settings,end){
  const spec=discBrakeSpec(settings,end);
  if(!spec)return;
  const {mount,diameter,thickness,offset,angle,radial,width,length,spacing}=spec;
  const outer=diameter/2,inner=outer-14,z=-spacing/2+offset;
  const center=add(axle,vec(0,0,z));
  const point=(radius,theta,lateral=0)=>add(center,vec(radius*Math.cos(theta),radius*Math.sin(theta),lateral));
  const steel=[161,172,178],black=settings.kit?.crank??[48,54,58],carrier=settings.kit?.trim??[86,92,98];
  const mesh=meshTarget??faces,first=mesh.length;
  const spider=6,boltRadius=spec.interface?18:22;
  // Flat mount road brakes use a floating track with open cooling windows.
  if(mount===3){
    const half=thickness/2,finish={metal:frameMetals[1],axis:vec(1,0)};
    const band=[126,136,145];
    for(let i=0;i<84;i++){
      const a=i*Math.PI/42,b=(i+1)*Math.PI/42;
      for(const [r,R] of [[inner,inner+4],[inner+4,outer-4],[outer-4,outer]]){
        if(r===inner+4&&i%2===0)continue;
        const rim=(radius,t)=>point(radius,t+.035*(radius-inner)/14);
        const corners=[rim(r,a),rim(R,a),rim(R,b),rim(r,b)];
        const layer=sign=>corners.map(p=>add(p,vec(0,0,sign*half)));
        const top=layer(1),bottom=layer(-1);
        for(const sign of [-1,1])face(sign>0?top:bottom,vec(0,0,sign),band,finish);
        for(let k=0;k<4;k++){
          if((k===0||k===2)&&r!==inner+4)continue;
          if(k===1&&R!==outer&&(R!==inner+4||i%2))continue;
          if(k===3&&r!==inner&&(r!==outer-4||i%2))continue;
          const j=(k+1)%4,d=sub(top[j],top[k]);
          face([top[k],top[j],bottom[j],bottom[k]],norm(vec(d[1],-d[0])),carrier);
        }
      }
    }
    rod(point(0,0,-2),point(0,0,2),boltRadius+5,black,24);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const pivot=inner+2;
      for(const sign of [-1,1]){
        const rim=a+.23;
        tube([point(boltRadius,a+sign*.29),point(inner*.62,rim+sign*.105),point(pivot,rim)],
          j=>[5,3.1,4][j],black,8,0,Math.PI*2,.39,null,vec(0,0,1));
        rod(point(pivot,rim,sign*half),point(pivot,rim,sign*(half+1)),3.2,carrier,12);
        rod(point(pivot,rim,sign*(half+1)),point(pivot,rim,sign*(half+1.2)),1.5,black,8);
      }
    }
  }else{
    frameTubeMesh({a:add(center,vec(0,0,-thickness/2)),b:add(center,vec(0,0,thickness/2)),
      r:outer,wall:14,openEnds:true,unpainted:true,finish:steel});
    for(let i=0;i<spider;i++){
      const theta=i*2*Math.PI/spider;
      rod(point(boltRadius,theta),point(inner+1,theta+.24),2.7,carrier,8);
      if(!spec.interface)rod(point(boltRadius,theta,-2),point(boltRadius,theta,2),2.8,steel,8);
    }
  }
  if(spec.interface)frameTubeMesh({a:add(center,vec(0,0,-4)),b:add(center,vec(0,0,2)),
    r:20,wall:4,openEnds:true,unpainted:true,finish:carrier});
  for(let i=first;i<mesh.length;i++)mesh[i].wheelPivot=axle;
  const theta=radians(angle),radialVector=vec(Math.cos(theta),Math.sin(theta));
  const tangent=vec(-Math.sin(theta),Math.cos(theta));
  const body=point(outer-3+radial,theta);
  const padSlot=thickness/2+1.3;
  if(mount===3){
    const pos=(x,y,z)=>add(add(add(body,mul(tangent,x)),mul(radialVector,y)),vec(0,0,z));
    const flank=width/2,half=length/2,span=end==='front'?35:17;
    for(const side of [-1,1]){
      const z=side*(flank+padSlot)/2;
      const path=[-1,-.84,-.54,.25,.8,1].map(t=>pos(t*half,2,z));
      tube(path,i=>[5,10,14,14,11,5][i],black,16,0,Math.PI*2,(flank-padSlot)/28,null,vec(0,0,1));
      rod(pos(0,1,z),pos(0,1,side*flank),11,black,22);
      rod(pos(0,1,side*flank),pos(0,1,side*(flank+1)),8.8,carrier,20);
      rod(pos(0,1,side*(flank+1)),pos(0,1,side*(flank+1.4)),7.6,black,20);
      for(const t of [-.63,.63]){
        rod(pos(t*half,4,z),pos(t*half,4,side*flank),3.6,steel,12);
        rod(pos(t*half,4,side*flank),pos(t*half,4,side*(flank+.6)),2,black,6);
      }
      rod(pos(side*half*.44,12,-flank*.74),pos(side*half*.44,12,flank*.74),5,black,12);
      // Link both mounting feet to the outboard half of the caliper.
      const base=pos(side*span,-17,-flank+2);
      rod(base,pos(side*half*.6,-3,-flank+6),5.8,black,12);
      rod(add(base,vec(0,0,-4)),add(base,vec(0,0,5)),5,carrier,12);
      rod(add(base,vec(0,0,-5)),add(base,vec(0,0,-4)),2.6,black,6);
    }
    rod(pos(-span,-17,-flank+2),pos(span,-17,-flank+2),4.6,black,12);
    return;
  }
  const lug=side=>add(body,vec(0,0,side*(width/2+padSlot)/2));
  for(const side of [-1,1]){
    const middle=lug(side);
    tube([add(middle,mul(tangent,-length/2)),middle,add(middle,mul(tangent,length/2))],
      i=>i===1?10:6,black,16,0,2*Math.PI,Math.min(1,(width/2-padSlot)/20),null,radialVector);
  }
  const bridge=add(body,mul(radialVector,13));
  rod(add(bridge,vec(0,0,-width/2)),add(bridge,vec(0,0,width/2)),4,carrier,12);
  // Represent the installation envelope. Bracket and drilling coordinates are part-specific.
  if((end==='front'&&activeBikePreset!=='downhillHardtail')||(end==='rear'&&!settings.rearThroughAxle)){
    const boltSpan=mount===1?51:mount===2?74:end==='front'?70:34;
    for(const side of [-1,1]){
      const lug=add(add(body,mul(tangent,side*boltSpan/2)),mul(radialVector,-17));
      rod(add(lug,vec(0,0,-width/2-3)),add(lug,vec(0,0,-width/2+6)),6,carrier,12);
    }
  }
}
function brakeBossGeometry(settings,end){
  const brake=discBrakeSpec(settings,end);
  if(!brake||(end==='rear'&&(!settings.rearThroughAxle||brake.mount===1)))return null;
  const post=brake.mount===2;
  const isTab=brake.mount===1;
  const spacing=isTab?51:post?74:end==='front'?70:34;
  const bore=isTab?6.2:post?5:5.5,depth=isTab?7:post?14:15,diameter=isTab?20:post?14:15;
  const angle=radians(brake.angle),radial=vec(Math.cos(angle),Math.sin(angle));
  const tangent=vec(-Math.sin(angle),Math.cos(angle));
  const lateral=-brake.spacing/2+brake.offset-brake.width/2+2;
  const face=add(mul(radial,brake.diameter/2-20+brake.radial),vec(0,0,lateral));
  const bosses=[-1,1].map(side=>{
    const b=add(face,mul(tangent,side*spacing/2));
    return {a:sub(b,mul(isTab?vec(0,0,1):radial,depth)),b};
  });
  return {name:isTab?'IS mount':post?'Post mount':'Flat mount',spacing,bore,depth,diameter,lateral,angle:brake.angle,bosses};
}
function rearInterfaceGeometry(settings){
  if(!settings.rearThroughAxle)return {};
  const lowerRadius=39.9,upperRadius=78.1,spacing=51;
  const lowerAngle=radians(settings.rearBrakeAngle);
  const included=Math.acos((lowerRadius**2+upperRadius**2-spacing**2)/(2*lowerRadius*upperRadius));
  const bolt=(radius,angle)=>[radius*Math.cos(angle),radius*Math.sin(angle)];
  return {
    brake:settings.rearDiscMount===1?{boltHole:6.2,tabWidth:7,
      lower:bolt(lowerRadius,lowerAngle),upper:bolt(upperRadius,lowerAngle-included),faceInset:3.5}:null,
    brakeBosses:brakeBossGeometry(settings,'rear'),
    hanger:settings.rearUDH&&!gravelDrive(settings)?{eye:[0,0],derailleur:[-7,-25],eyeOD:30,eyeBore:20,
      mountOD:18,mountBore:10,plate:5,axlePitch:1,axleEngagement:12.7}:null
  };
}
function renderRearInterface(home,side,detail){
  if(!detail)return;
  const alloy=side<0?frameMetals[state.frameMaterial].body:[106,119,133];
  const at=([x,y],z=0)=>add(home,vec(x,y,z));
  const ring=(center,od,id,width)=>{
    frameTubeMesh({a:at(center),b:at(center,width),r:od/2,wall:(od-id)/2,openEnds:true,unpainted:true,finish:alloy});
  };
  const bridge=(p,q,r,width)=>{
    const a=at(p,width/2),b=at(q,width/2);
    const normal=norm(cross(sub(b,a),vec(0,0,1)));
    const points=[add(a,mul(normal,r)),add(b,mul(normal,r)),sub(b,mul(normal,r)),sub(a,mul(normal,r))];
    const top=points.map(point=>add(point,vec(0,0,width/2))),bottom=points.map(point=>sub(point,vec(0,0,width/2)));
    face(top,vec(0,0,1),alloy);face(bottom,vec(0,0,-1),alloy);
    for(let i=0;i<4;i++){
      const j=(i+1)%4,tangent=sub(points[j],points[i]);
      face([top[i],top[j],bottom[j],bottom[i]],norm(vec(tangent[1],-tangent[0])),alloy);
    }
  };
  const web=(a,b,trimA,trimB,width)=>{
    const distance=Math.hypot(b[0]-a[0],b[1]-a[1]);
    bridge([a[0]+(b[0]-a[0])*trimA/distance,a[1]+(b[1]-a[1])*trimA/distance],
      [b[0]+(a[0]-b[0])*trimB/distance,b[1]+(a[1]-b[1])*trimB/distance],4,width);
  };
  if(side<0){
    const {lower,upper,tabWidth,boltHole}=detail;
    ring(lower,20,boltHole,tabWidth);ring(upper,20,boltHole,tabWidth);
    web([8,14],lower,0,8.5,tabWidth);web(lower,upper,8.5,8.5,tabWidth);
  }else{
    const {eye,derailleur,eyeOD,eyeBore,mountOD,mountBore,plate}=detail;
    ring(eye,eyeOD,eyeBore,plate);ring(derailleur,mountOD,mountBore,plate);
    web(eye,derailleur,14,8,plate);
  }
}
function throughAxleDropout(axle,side){
  const metal=frameMetals[state.frameMaterial].body;
  const finish={metal:frameMetals[state.frameMaterial],axis:vec(1,0)};
  const outside=side*dropoutHalfThickness,inside=-outside;
  const steps=36;
  const point=(i,r,z)=>add(axle,vec((r===25?6:0)+r*Math.cos(i*2*Math.PI/steps),r*Math.sin(i*2*Math.PI/steps),z));
  for(let i=0;i<steps;i++){
    const j=i+1,ro=25,ri=6.1;
    for(const z of [inside,outside])face([point(i,ro,z),point(j,ro,z),point(j,ri,z),point(i,ri,z)],vec(0,0,Math.sign(z)),metal,finish);
    const angle=(i+.5)*2*Math.PI/steps,normal=vec(Math.cos(angle),Math.sin(angle));
    face([point(i,ro,inside),point(j,ro,inside),point(j,ro,outside),point(i,ro,outside)],normal,metal,finish);
    face([point(i,ri,inside),point(i,ri,outside),point(j,ri,outside),point(j,ri,inside)],mul(normal,-1),[107,113,117]);
  }
}
function trackDropout(axle,side,withAxle=true){
  const metal=frameMetals[state.frameMaterial];
  const finish={metal,axis:vec(1,0)};
  const plate=metal.body,edge=mul(plate,.77);
  const h=dropoutHalfThickness;
  if(state.rearThroughAxle){
    throughAxleDropout(axle,side);
  }else{
    const layer=(outline,z)=>outline.map(([x,y])=>add(axle,vec(x,y,z)));
    const front=layer(trackDropoutOutline,h-.65),back=layer(trackDropoutOutline,.65-h);
    const n=front.length;
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      const [x,y]=sub(front[j],front[i]);
      face([front[i],back[i],back[j],front[j]],norm(vec(y,-x)),edge,finish);
    }
    for(const sign of [-1,1]){
      const skin=layer(trackBevel,sign*h),rim=sign>0?front:back;
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        const [x,y]=sub(rim[j],rim[i]);
        face([rim[i],rim[j],skin[j],skin[i]],norm(vec(y,-x,sign*Math.hypot(x,y))),plate,finish);
      }
      for(let i=1;i<n/2;i++){
        face([skin[i-1],skin[i],skin[n-1-i],skin[n-i]],vec(0,0,sign),plate,finish);
      }
    }
  }
  if(!withAxle)return;
  // Turn profiles about the hub axis. Keep the socket and stepped washer
  // open so their lips and recesses remain visible from an oblique view.
  const steel=[151,160,166],gunmetal=[74,81,89],dark=[38,42,48];
  const point=z=>add(axle,vec(0,0,side*z));
  function turn(profile,count,color){
    const rings=profile.map(([r,z])=>Array.from({length:count},(_,i)=>{
      const t=2*Math.PI*i/count;
      return add(point(z),vec(r*Math.cos(t),r*Math.sin(t)));
    }));
    for(let k=1;k<rings.length;k++){
      const dr=profile[k][0]-profile[k-1][0],dz=profile[k][1]-profile[k-1][1];
      for(let i=0;i<count;i++){
        const j=(i+1)%count,t=2*Math.PI*(i+.5)/count;
        const normal=norm(vec(dz*Math.cos(t),dz*Math.sin(t),-side*dr*Math.cos(Math.PI/count)));
        face([rings[k-1][i],rings[k-1][j],rings[k][j],rings[k][i]],normal,color,finish);
      }
    }
  }
  if(state.rearThroughAxle){
    rod(point(-h),point(h+.2),6,gunmetal,24);
    if(side<0){
      turn([[10,h],[10,h+2],[9,h+3],[4,h+3]],24,gunmetal);
      turn([[4.7,h+3.05],[3.5,h+3.05],[3.5,h+.3]],6,dark);
    }
    return;
  }
  rod(point(-h),point(h+10),4.85,gunmetal,24);
  turn([[10.8,h],[10.8,h+1.5],[10.3,h+2],[5,h+2]],32,gunmetal);
  turn([[8.1,h+2],[8.7,h+2.6],[8.7,h+8.5],[7.8,h+9.4],[5.7,h+9.4],[5.2,h+8.9]],6,steel);
  turn([[4.9,h+9.5],[4.9,h+10.6],[4.4,h+11],[1.8,h+11],[1.8,h+10]],24,gunmetal);
}
function hardtailForkDropout(settings){
  return {dropoutBore:settings.frontAxleDia+.2,dropoutDepth:8,dropoutOD:Math.max(20,settings.frontAxleDia+6)};
}
function drawFork(crown,axle,steererAxis,bladeSize,tireWidth,style,slim=false,detail=false,capture=null){
  const first=faces.length;
  const facets=detail?120:44, steps=detail?72:26;
  const finishes=[
    {base:[159,171,176],reflection:[148,158,165],gloss:21},
    {base:[45,49,55],reflection:[68,74,86],gloss:11},
    {base:[164,172,179],reflection:[158,166,174],gloss:15}
  ];
  const straight=style===3;
  const appearance=renderingPresetThumbnail&&!renderingPublishedBuild?defaultPaint:paint;
  const stock=finishes[straight?(activeBikePreset==='downhillHardtail'?1:0):style]??finishes[0];
  const finish=appearance.forkFinish==='paint'?{base:paintColor(appearance.forkColor),...paintSheen}
    :appearance.forkFinish==='carbon'?{...finishes[1],carbonWeave:true}
    :appearance.forkFinish==='raw'?(style===2?finishes[2]:finishes[0])
    :{...stock,gloss:Math.min(stock.gloss,13)};
  const shoulder=clamp(tireWidth*.5+14,25,41);
  const forkPoint=(center,z)=>add(center,vec(0,0,z));
  const axleHalf=state.frontOLD/2+1;
  const section=(points,radii,depth,basis)=>capture?
    capture(points,radii,depth,basis):tube(points,radii,finish.base,facets,0,2*Math.PI,depth,finish,basis);
  const curve=(a,b,c,d)=>Array.from({length:steps+1},(_,i)=>{
    const t=i/steps;
    return mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t);
  });
  const tip=clamp(bladeSize*.31,8,11.5);
  const root=(style===0||straight?clamp(bladeSize*.61,13,20):clamp(bladeSize*(style===1?.71:.80),15,26))*(slim?.92:1);
  const crownStack=root+5;
  const crownBody=add(crown,mul(steererAxis,-crownStack));
  const seatDepth=[0,-.75,-2.1,-4.5,-crownStack*.78];
  const seatRadius=[14.2,15,15.5,16.5,Math.max(15.5,root*.78)];
  section(seatDepth.map(at=>add(crown,mul(steererAxis,at))),i=>seatRadius[i],1);

  // The crown slopes into the blade shoulders. Both curves share a tangent at the shoulder.
  const shoulderDrop=style===0||straight?14:style===1?24:20;
  const shoulderLead=style===0||straight?3:5;
  const shoulderRadius=clamp(bladeSize*(style===0||straight?.52:style===1?.64:.72),11,24)*(slim?.92:1);
  const shoulderTangent=norm(add(mul(steererAxis,-1),vec(-.18,0)));
  const halves=[-1,1].map(side=>{
    const shoulderPoint=add(forkPoint(crownBody,side*shoulder),
      add(mul(steererAxis,-shoulderDrop),vec(-shoulderLead,0)));
    const end=forkPoint(axle,side*axleHalf);
    const crownControl=forkPoint(crownBody,side*shoulder*.53);
    const crownEnd=add(shoulderPoint,mul(shoulderTangent,-shoulderDrop*.47));
    const bladeStart=add(shoulderPoint,mul(shoulderTangent,Math.min(77,Math.hypot(...sub(end,shoulderPoint))*.34)));
    const bladeEnd=add(mix(shoulderPoint,end,.78),vec(style===0?-19:style===1?-6:-4,0,side*1.7));
    const blade=straight
      ?Array.from({length:steps+1},(_,i)=>mix(shoulderPoint,end,i/steps))
      :curve(shoulderPoint,bladeStart,bladeEnd,end);
    return [...curve(crownBody,crownControl,crownEnd,shoulderPoint).slice(0,-1),...blade];
  });
  const count=steps*2;
  const swept=[...halves[0].slice(1).reverse(),...halves[1]];
  const smooth=t=>t*t*(3-2*t);
  section(swept,i=>{
    const station=Math.abs(i-count)/steps;
    if(station<=1)return root+(shoulderRadius-root)*smooth(station);
    return shoulderRadius+(tip-shoulderRadius)*smooth((station-1)**1.55);
  },(straight?1.24:style===0?1.46:style===1?1.73:1.8)*(slim?.75:1),vec(1,0));
  if(capture)return;
  for(const side of [-1,1]){
    const end=forkPoint(axle,side*axleHalf);
    if(activeBikePreset==='downhillHardtail'){
      const {dropoutDepth,dropoutBore,dropoutOD}=hardtailForkDropout(state);
      const a=forkPoint(axle,side<0?-state.frontOLD/2-dropoutDepth:state.frontOLD/2);
      frameTubeMesh({a,b:forkPoint(a,dropoutDepth),r:dropoutOD/2,
        wall:(dropoutOD-dropoutBore)/2,openEnds:true,unpainted:true});
      continue;
    }
    const dropout=[-4,-2,1.2,3.3,4.4].map(z=>forkPoint(end,side*z));
    const outer=style===2?10.7:9.4;
    tube(dropout,i=>[outer-1,outer,outer,outer-.7,outer-1.5][i],
      [174,185,192],detail?36:20);
    rod(dropout.at(-1),forkPoint(end,side*6),4.8,colors.black,18);
  }
  if(!detail)jointMeshes.push({
    first,last:faces.length,draw:()=>drawSteeringMesh(()=>drawFork(crown,axle,steererAxis,bladeSize,tireWidth,style,slim,true))
  });
}
function drawHeadset(top,bottom,axis,headRadius,detail=false){
  const first=faces.length;
  const {body:anodized}=componentAnodizing();
  const cupRadius=Math.max(22,headRadius+1.35);
  const facets=detail?120:30;
  const topPoint=at=>add(top,mul(axis,at));
  const bottomPoint=at=>add(bottom,mul(axis,-at));
  // Each turned cup has one continuous skin, including the machined groove and rolled shoulder.
  const upper=[
    [0,cupRadius-.75],[.6,cupRadius-.2],[1.35,cupRadius],
    [2.5,cupRadius],[2.75,cupRadius-.45],[3.2,cupRadius-.45],[3.55,cupRadius],
    [5.2,cupRadius],[6.5,cupRadius-.55],[7.65,cupRadius-1.45],
    [8.7,Math.max(18.8,cupRadius-3.5)],[9.55,18.35],[10,18]
  ];
  const lower=[
    [0,cupRadius-.8],[.65,cupRadius-.25],[1.45,cupRadius],
    [2.55,cupRadius],[2.8,cupRadius-.4],[3.2,cupRadius-.4],[3.45,cupRadius],
    [4.6,cupRadius-.1],[5.85,cupRadius-.8],[6.95,cupRadius-1.6],
    [7.9,Math.max(16.3,cupRadius-4)],[8.65,15.5],[9,14.2]
  ];
  for(const [profile,position] of [[upper,topPoint],[lower,bottomPoint]]){
    tube(profile.map(([at])=>position(at)),i=>profile[i][1],anodized,facets);
  }
  if(!detail)jointMeshes.push({
    first,last:faces.length,draw:()=>drawHeadset(top,bottom,axis,headRadius,true)
  });
}
function lowProfileSaddle(mastTop,mastAxis,mastRadius){
  drawDriveAssembly('saddle',[...mastTop,...mastAxis,mastRadius,state.saddleType,state.saddleWidth,
    state.saddleSetback,state.saddleTilt],()=>lowProfileSaddleMesh(mastTop,mastAxis,mastRadius));
}
function drawSeparateSeatpost(end,saddle,axis,postRadius,tubeRadius){
  drawRefinableMesh(()=>{
    const collar=add(end,mul(axis,-12));
    const top=add(end,mul(axis,3));
    const alloy=[84,92,96];
    rod(end,saddle,postRadius,[93,101,106],32);
    rod(collar,top,tubeRadius+2.3,colors.black,32);
    const bolt=add(mix(collar,top,.5),mul(vec(-axis[1],axis[0]),tubeRadius+2));
    rod(add(bolt,vec(0,0,-9)),add(bolt,vec(0,0,9)),4,alloy,12);
  });
}
function saddlePoint(mount,point){
  return add(rotateRiderCrank(point,mount,radians(state.saddleTilt)),vec(-state.saddleSetback,0));
}
// Local coordinates are in mm relative to the head of the post. Keep the
// existing rider contact height at the crown, 42 mm behind the clamp.
const saddleStyles=[
  {cover:'sportSkin',top:[52,55,59],height:1,length:1,rise:14,slot:1,thickness:15},
  {cover:'latticeSkin',top:[77,81,85],height:1.45,length:.96,rise:12,slot:1.06,thickness:19},
  {cover:'hideSkin',top:[141,74,40],height:1.30,length:1.07,rise:19,slot:0,thickness:18},
  {cover:'raceSkin',top:[47,50,57],height:.68,length:.92,rise:10,slot:1.12,thickness:11},
  {cover:'tourSkin',top:[60,64,66],height:1.6,length:.94,rise:18,slot:0,thickness:23}
];
function lowProfileSaddleMesh(mastTop,mastAxis,mastRadius){
  const type=state.saddleType,style=saddleStyles[type],leather=type===2,race=type===3;
  const post=add(mastTop,mul(mastAxis,6));
  const place=(x,y,z=0)=>saddlePoint(mastTop,add(post,vec(x-9,y,z)));
  const half=state.saddleWidth/2,top=17+12*style.height;
  const graphite=[27,30,35],trim=leather?[192,127,64]:[102,110,119];
  // Stations from the kicked tail to the rolled nose. The last two fields
  // describe longitudinal crown height and the half-width of the open channel.
  const profile=[
    [-130,1,.68,0],[-129,19,.84,0],[-126,36,.97,0],[-120,51,1,0],
    [-112,61,.91,0],[-105,66,.77,0],[-102,67.4,.7,4],[-97,68.6,.6,8],
    [-91,69,.48,12],[-81,67.6,.31,15],[-69,64,.16,16],[-55,58,.06,15],
    [-42,51,.015,13.5],[-33,46,0,12],[-20,38,-.05,10.5],[-6,31,-.1,9],
    [9,26,-.12,8],[23,23.5,-.1,7],[41,22,-.04,6.5],[58,21,.02,6],
    [70,20.6,.045,5],[77,20.4,.05,3.5],[81,20.3,.05,0],[88,20,.04,0],
    [99,19.6,.02,0],[108,18.4,-.04,0],[115,15.5,-.14,0],[120,10,-.28,0],
    [122,6,-.41,0],[123,1,-.54,0]
  ];
  // Smooth the outline at close range without adding vertices to phone drags.
  const stations=[];
  for(let i=0;i<profile.length;i++){
    const b=profile[i],c=profile[i+1];
    stations.push(b);
    if(!meshTarget||!c)continue;
    const a=profile[i-1]??b,d=profile[i+2]??c;
    stations.push(b.map((v,k)=>clamp((9*(v+c[k])-a[k]-d[k])/16,Math.min(v,c[k]),Math.max(v,c[k]))));
  }
  const rails=leather?[187,172,151]:race?[65,70,78]:[155,163,172];
  const surface=meshTarget??faces;
  // Slide the parallel rail sections through a fixed clamp. Invert the saddle
  // transform to locate its jaws even at the extremes of setback and tilt.
  const anchor=rotateRiderCrank(add(post,vec(state.saddleSetback,-4)),mastTop,-radians(state.saddleTilt));
  const [ax,ay]=sub(anchor,post),jaw=ax+9;
  rod(mastTop,post,Math.min(12,mastRadius*.8),colors.black,14);
  const axle=(z,r,color,length)=>tube([place(jaw,ay,z),place(jaw,ay,z+length)],r,color,12,0,2*Math.PI,1,frameMetals[1]);
  axle(-26,7.3,[68,73,79],52);
  for(const side of [-1,1]){
    axle(side*26,4.6,rails,side*1.4);
    rod(place(jaw,ay,side*27.4),place(jaw,ay,side*28),2.7,graphite,6);
    const seat=half*.58,nose=Math.min(11,half*.16);
    const back=-57*style.length-33,front=130*style.length-33;
    const path=[[back,top+style.rise*.48-6,seat],[back+6,top-style.thickness-1,seat-2],
      [-65,ay+6,24],[-56,ay+1.1,22],[-48,ay,21.5],[61,ay,21.5],
      [67,ay+1,20],[74,ay+4,17],[front-5,top-style.thickness-1,nose+1],[front,top-6,nose]];
    tube(path.map(([x,y,z])=>place(x,y,z*side)),i=>i===0||i===path.length-1?5.5:3.5,
      rails,10,0,2*Math.PI,1,frameMetals[1]);
    for(const [x,z] of [[back,seat],[front,nose]]){
      tube([place(x,top+(x<0?style.rise*.48:0)-7,z*side),place(x+(x<0?6:-5),top-style.thickness-2,z*side)],
        i=>i?5.4:7,graphite,10);
    }
    // Follow one continuous cross-section from the inner lip over the pad,
    // around the welt and back under the rigid pan. Mirror across the center.
    const rows=stations.map(([x,width,rise,opening])=>{
      const wing=width/69,tail=clamp((-x-44)/60,0,1);
      const w=width*(1+(half/69-1)*wing)*(1+(type===4?.24:leather?.11:race?-.06:0)*(1-wing));
      const gap=opening*style.slot*Math.min(1,half/69);
      const span=w-gap,round=clamp(width/17,.1,1);
      const y=top+rise*style.rise,deep=style.thickness*round;
      const bevel=deep*(.24+.24*wing);
      const roll=style.slot?clamp(Math.min((x+117)/15,(93-x)/15),0,1):0;
      const recess=round*(style.slot?1+3.5*roll:type===4?4:1.3);
      const lip=Math.min(span*.23,4*round),bend=Math.min(span*.29,5.5*round);
      const belly=y-deep,edge=y-bevel;
      const section=[
        [gap,y-recess-deep*.23*roll],[gap+lip*.27,y-recess],[gap+lip,y-recess*(.86-.48*roll)],
        [gap+span*.32,y-.4*round],[gap+span*.49,y],[gap+span*.68,y-.6*round],
        [w-bend,edge+bevel*.59],[w-bend*.26,edge+bevel*.32],[w,edge],
        [w-bend*.08,belly+deep*.23],[w-bend*.18,belly+deep*.17],
        [w-bend*.35,belly+deep*.12],[w-bend*.54,belly+deep*.19],
        [w-bend*.85,belly+deep*.04],[gap+span*.63,belly-deep*.06],
        [gap+span*.32,belly],[gap+lip*.65,belly+deep*.07],[gap,belly+deep*.19]
      ];
      const X=(x+33)*style.length-33;
      return section.map(([z,h])=>{
        const notch=style.slot?7*tail**4*Math.exp(-((z/18)**2)):0;
        const u=X+notch,v=z+Math.max(0,y-h)*Math.min(1,z/w)**3;
        return {p:place(u,h,z*side),uv:[u,v]};
      });
    });
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        if(!k&&(!style.slot||!stations[i-1][3]&&!stations[i][3]))continue;
        const corners=[a[j],a[k],b[k],b[j]],points=corners.map(c=>c.p);
        const normal=norm(mul(cross(sub(points[2],points[0]),sub(points[3],points[1])),side));
        const upper=j<9,welt=j===10;
        face(points,normal,upper?style.top:welt?trim:graphite);
        const panel=surface.at(-1);
        panel.saddleFinish=upper?style.cover:welt?'saddleWelt':'saddlePan';
        if(upper)panel.saddleUV=corners.map(c=>c.uv);
      }
    }
    for(const row of [rows[0],rows.at(-1)]){
      const normal=norm(sub(place(row===rows[0]?-1:1,0),place(0,0)));
      face(row.map(c=>c.p),normal,graphite);
    }
    if(leather){
      for(const x of [-120,-105,-81,-55,88,108]){
        const row=rows[stations.findIndex(s=>s[0]===x)];
        const point=row[8].p;
        tube([add(point,vec(0,0,-side)),add(point,vec(0,0,1.4*side))],2.7,trim,10,0,2*Math.PI,1,frameMetals[3]);
      }
    }
  }
}
function drawBananaSaddle(mastTop,rear,metal,hairpin=false){
  drawRefinableMesh(()=>drawBananaSaddleMesh(mastTop,rear,metal,hairpin));
}
function drawBananaSaddleMesh(mastTop,rear,metal,hairpin){
  const tail=add(mastTop,vec(-242,43));
  const nose=add(mastTop,vec(122,14));
  const profile=[[-242,43,8],[-228,45,15],[-198,36,18],[-130,19,17],[-44,12,16],
    [52,12,16],[107,13,12],[122,14,7]];
  tube(profile.map(([x,y])=>add(mastTop,vec(x,y))),i=>profile[i][2],
    [48,44,39],32,0,2*Math.PI,3.15);
  for(const side of [-1,1]){
    rod(add(mastTop,vec(-24,-3,side*16)),add(nose,vec(-20,-9,side*23)),5,metal.body,16);
    if(hairpin)continue;
    const dropout=add(rear,vec(12,6,side*(state.rearOLD/2+dropoutHalfThickness)));
    const shoulder=add(tail,vec(12,-37,side*47));
    tube([dropout,add(shoulder,vec(-9,-58,side*6)),shoulder,add(tail,vec(0,-9,side*36))],
      8,metal.body,20,0,2*Math.PI,1,metal);
  }
}
function frontCargoFrame(bbShell,steeringTube,crown,axis,length,width){
  const start=steeringTube.a[0]+34;
  const height=Math.max(65,Math.min(steeringTube.a[1]-40,crown[1]-38));
  const end=start+length;
  const railSpread=width*.23;
  const shell={a:add(crown,mul(axis,9)),b:add(crown,mul(axis,112)),r:24};
  const part=(a,b,r)=>({a,b,r});
  const parts=[['Front head tube',shell,vec(138,98,12),[]]];
  for(const side of [-1,1]){
    const name=side<0?'Left':'Right';
    const rear=vec(bbShell.a[0],bbShell.a[1],side*19);
    const heel=vec(start+14,height-28,side*railSpread);
    const toe=vec(end-18,height-28,side*railSpread);
    const nose=add(mix(shell.a,shell.b,.48),vec(0,0,side*12));
    const braceStart=add(mix(steeringTube.a,steeringTube.b,.28),vec(0,0,side*10));
    const braceEnd=mix(heel,toe,.18);
    const support=part(rear,heel,21),rail=part(heel,toe,23),frontSupport=part(toe,nose,21);
    parts.push(
      [name+' cargo rail root',support,vec(1,-102,side*125),[bbShell,rail]],
      [name+' cargo lower rail',rail,vec(95,-135,side*170),[]],
      [name+' front head tube support',frontSupport,vec(170,-36,side*115),[rail,shell]],
      [name+' steering column brace',part(braceStart,braceEnd,14),vec(50,95,side*110),[steeringTube,rail]]
    );
  }
  const linkageStart=vec(start-9,height-56,railSpread+61);
  const linkageEnd=add(crown,vec(-17,-9,railSpread+61));
  return {start,height,length,width,shell,parts,linkageStart,linkageEnd};
}
function drawCargoDeck(cargo,steeringTube,crown,axis,metal){
  const {start,height,length,width,shell,parts,linkageStart,linkageEnd}=cargo;
  for(const [name,part,offset,receivers] of parts){
    if(tubesExploded)explodedTube(name,part,offset,receivers);
    else frameTubeMesh(part,undefined,receivers);
  }
  if(!tubesExploded)drawHeadset(shell.b,shell.a,axis,shell.r);
  drawRefinableMesh(()=>{
    drawExplodableAssembly('Steering linkage',vec(80,-190,100),()=>{
      const pivot=vec(steeringTube.a[0],linkageStart[1]);
      rod(steeringTube.a,pivot,10,metal.body,20);
      rod(pivot,linkageStart,8,metal.body,16);
      rod(crown,linkageEnd,8,metal.body,16);
      rod(linkageStart,linkageEnd,5,colors.black,16);
    },[Math.hypot(...sub(linkageEnd,linkageStart)).toFixed(1)+' mm']);
    drawExplodableAssembly('Front cargo deck',vec(95,185,28),()=>drawCargoPlatform(start,height,length,width,metal),
      [length+' mm',['Deck width',width+' mm']]);
  });
}

function drawMarcAccessories(head,front,rear,frontRadius,rearRadius,branches){
  const basketBase=vec(head.b[0]+145,Math.max(front[1]+frontRadius+52,head.a[1]+22));
  const wicker=[[119,80,46],[156,109,64],[179,130,79]];
  const basketPoint=(height,angle)=>{
    const spread=.77+.23*height;
    return add(basketBase,vec(117*spread*Math.cos(angle),height*193,156*spread*Math.sin(angle)));
  };
  for(let row=0;row<=18;row++){
    const height=row/18;
    const ring=Array.from({length:41},(_,i)=>basketPoint(height,i*Math.PI/20));
    tube(ring,row===0||row===18?5:4.1,wicker[row%3],6);
  }
  for(let i=0;i<28;i++){
    const a=i*Math.PI/14;
    tube([0,.25,.5,.75,1].map(height=>basketPoint(height,a)),2.8,wicker[(i+1)%3],5);
  }
  for(const [x,z,height] of [[12,65,350],[42,10,288],[63,-38,318]]){
    const breadBase=add(basketBase,vec(x,34,z));
    const breadTip=add(breadBase,vec(80,height,24));
    const loaf=Array.from({length:25},(_,i)=>mix(breadBase,breadTip,i/24));
    const breadRadius=i=>Math.max(1.2,23*Math.sin(Math.PI*i/24)**.35);
    tube(loaf,breadRadius,[190,121,55],16);
    const axis=norm(sub(breadTip,breadBase)),across=norm(cross(axis,vec(0,0,1)));
    const outward=norm(cross(across,axis));
    for(const station of [14,18,21]){
      const scoring=Array.from({length:10},(_,i)=>{
        const t=i/9,angle=(t-.5)*2.25;
        const center=mix(breadBase,breadTip,(station+t*2-1)/24);
        const radius=breadRadius(station+t*2-1)+.6;
        return add(center,mul(add(mul(outward,Math.cos(angle)),mul(across,Math.sin(angle))),radius));
      });
      tube(scoring,1.6,[241,193,124],6);
    }
  }
  const bottleBase=add(basketBase,vec(-55,17,-43));
  const bottleAxis=norm(vec(-.05,1,-.14));
  const bottlePoint=height=>add(bottleBase,mul(bottleAxis,height));
  const bottleProfile=[[0,26],[7,33],[174,33],[194,27],[223,13],[300,12],[307,15]];
  tube(bottleProfile.map(([height])=>bottlePoint(height)),i=>bottleProfile[i][1],[21,52,40],22);
  tube([bottlePoint(226),bottlePoint(303),bottlePoint(309)],i=>[13.2,14,12][i],[216,173,65],18);
  tube([bottlePoint(180),bottlePoint(192)],32,[200,166,80],20);
  const bottleSide=norm(cross(bottleAxis,vec(0,0,1)));
  for(const side of [-1,1]){
    const normal=mul(norm(cross(bottleSide,bottleAxis)),side);
    const point=(height,across)=>add(bottlePoint(height),add(mul(normal,33.6),mul(bottleSide,across*side)));
    marcCargoLabel([point(215,-10),point(215,10),point(198,10),point(198,-10)],normal,[223,192,110],'champagne');
  }

  const petals=[[141,15,37],[181,23,47],[211,40,58],[229,56,70]];
  const flowers=[[-47,76,236],[-66,105,213],[-24,85,260],[1,119,226],[-51,38,253],[-78,5,225]];
  for(const [index,[x,z,height]] of flowers.entries()){
    const bloom=add(basketBase,vec(x,height,z));
    rod(add(basketBase,vec(-30,36,15)),bloom,2.8,[48,81,47],6);
    for(const [ring,count] of [[0,8],[1,7],[2,5]]){
      for(let petal=0;petal<count;petal++){
        const a=petal*2*Math.PI/count+ring*.39+index*.6;
        const outward=vec(Math.cos(a),0,Math.sin(a)),across=vec(-Math.sin(a),0,Math.cos(a));
        const center=add(bloom,vec(0,ring*5,0));
        const reach=24-ring*6,halfWidth=11-ring*2;
        const tip=add(center,add(mul(outward,reach),vec(0,10-ring*2)));
        const ridge=add(center,add(mul(outward,reach*.59),vec(0,13-ring)));
        const left=add(ridge,mul(across,halfWidth)),right=add(ridge,mul(across,-halfWidth));
        face([center,left,tip,ridge],norm(add(outward,vec(0,1))),petals[(petal+ring)%petals.length]);
        face([center,ridge,tip,right],norm(add(outward,vec(0,1))),petals[(petal+ring+1)%petals.length]);
      }
    }
  }
  const lacquer=[28,32,32],trim=[199,190,155];
  for(const side of [-1,1]){
    rod(add(head.a,vec(0,16,side*15)),add(basketBase,vec(-55,0,side*65)),4.5,lacquer,10);
    rod(add(head.b,vec(0,-18,side*17)),add(basketBase,vec(-93,132,side*49)),4,lacquer,10);
  }
  for(const [axle,radius,tire,isFront] of [[front,frontRadius,state.frontTire,true],[rear,rearRadius,state.rearTire,false]]){
    const point=(r,angle,z=0)=>add(axle,vec(Math.cos(angle)*r,Math.sin(angle)*r,z));
    for(const side of [-1,1]){
      const sidewall=Array.from({length:73},(_,i)=>point(radius-tire*.63,i*Math.PI/36,side*tire*.49));
      tube(sidewall,2.4,trim,5);
    }
    const start=isFront?.47:.12,end=isFront?3.52:3.72;
    const shell=Array.from({length:45},(_,i)=>point(radius+12,start+(end-start)*i/44));
    tube(shell,4.5,lacquer,12,0,2*Math.PI,5.1);
    for(const side of [-1,1])rod(add(axle,vec(0,0,side*42)),point(radius+12,isFront?2.96:2.63,side*18),2.6,lacquer,8);
  }
  const deckY=rear[1]+rearRadius+35;
  for(const side of [-1,1]){
    const z=side*61;
    const {seatStay,dropout}=branches[side<0?0:1];
    const rearRail=vec(rear[0]-188,deckY,z),frontRail=vec(rear[0]+148,deckY,z);
    const mount=mix(seatStay.a,seatStay.b,.08);
    const bracket=add(mount,vec(0,0,side*8));
    const braceFinish=[67,76,77];
    tube([rearRail,frontRail],6,lacquer,10);
    tube([frontRail,mix(frontRail,bracket,.45),bracket],4.5,braceFinish,10);
    rod(mount,bracket,5.3,braceFinish,10);
    rod(vec(rear[0]-157,deckY,z),dropout,4.8,braceFinish,10);
    rod(vec(rear[0]+67,deckY,z),dropout,4,braceFinish,10);
  }
  for(let i=0;i<5;i++){
    const x=rear[0]-170+i*76;
    rod(vec(x,deckY,-61),vec(x,deckY,61),4.5,lacquer,8);
  }
  const low=deckY+6,high=low+173,x0=rear[0]-210,x1=rear[0]+133,z0=-112,z1=112;
  const p=(x,y,z)=>vec(x,y,z);
  const wrapper=[250,225,145],paper=[244,214,118],ends=[206,146,61];
  face([p(x0,high,z0),p(x1,high,z0),p(x1,high,z1),p(x0,high,z1)],vec(0,1),paper);
  face([p(x0,low,z0),p(x0,low,z1),p(x1,low,z1),p(x1,low,z0)],vec(0,-1),paper);
  for(const side of [-1,1]){
    const z=side>0?z1:z0;
    const left=side>0?x0:x1,right=side>0?x1:x0;
    marcCargoLabel([p(left,high,z),p(right,high,z),p(right,low,z),p(left,low,z)],vec(0,0,side),wrapper,'butter');
    const x=side>0?x1:x0;
    face([p(x,high,z0),p(x,high,z1),p(x,low,z1),p(x,low,z0)],vec(side,0),ends);
    const center=p(x+side*.9,(low+high)/2,0);
    for(const zEdge of [z0,z1]){
      face([p(x+side*.9,low,zEdge),center,p(x+side*.9,high,zEdge)],vec(side,.2),paper);
    }
  }
  for(const x of [x0+31,x1-31]){
    tube([p(x,low-8,z0),p(x,low,z0-2),p(x,high+1,z0-2),p(x,high+1,z1+2),p(x,low,z1+2),p(x,low-8,z1)],3.4,[81,49,40],7);
  }

}


// C Homage. The sculpted webs are visual fairings, separate from cut lengths.
function laserFinish(){
  return paint.finish==='raw'||renderingPresetThumbnail&&!renderingPublishedBuild?frameMetals[state.frameMaterial]:paintSheen;
}
function laserInk(){
  return laserFinish().body??paintColor(paint.base);
}
function laserTube(path,r,depth=1){
  tube(path,r,laserInk(),30,0,2*Math.PI,depth,laserFinish());
}
function laserDisc(center,bead,section,sides){
  const target=meshTarget??faces;
  const first=target.length;
  for(const side of [-1,1]){
    // Terminate the lenticular skin inside the standard black tire.
    const ring=(r,z)=>Array.from({length:sides+1},(_,i)=>{
      const a=i*Math.PI*2/sides;
      return add(center,vec(Math.cos(a)*r,Math.sin(a)*r,side*z));
    });
    const profile=[[8,23],[24,22],[30,17],[bead,section*.90],[bead+section*.44,section*.70]];
    const bands=profile.map(([r,z])=>ring(r,z));
    for(let k=1;k<bands.length;k++){
      const a=bands[k-1],b=bands[k],dr=profile[k][0]-profile[k-1][0],dz=profile[k-1][1]-profile[k][1];
      for(let i=0;i<sides;i++){
        const t=(i+.5)*2*Math.PI/sides;
        face([a[i],b[i],b[i+1],a[i+1]],norm(vec(Math.cos(t)*dz,Math.sin(t)*dz,side*dr)),
          k===1?[112,118,128]:[26,26,34]);
        target.at(-1).wheelSurface=k===1?'metal':'laserCarbon';
      }
    }
    const skinZ=f=>17+(section*.90-17)*(bead*f-30)/(bead-30);
    const port=add(center,vec(-.35*bead,-.81*bead,side*(skinZ(.88)+.6)));
    crankTurn(port,[[.1,0],[21,0],[21,side*.7],[.1,side*.7]],[15,16,20],frameMetals[1],32);
    crankTurn(port,[[20,0],[22,0],[22,side*1],[20,side*1]],[80,80,84],frameMetals[1],32);
  }
  for(let i=first;i<target.length;i++)target[i].wheelPivot=center;
}
// Sweep an elliptical web out from the joint to a concave quadratic edge.
function laserFillet(origin,left,right,width){
  const a=sub(left,origin),b=sub(right,origin);
  const steps=28,arcs=28;
  const rings=Array.from({length:steps+1},(_,i)=>{
    const t=i/steps;
    const ray=add(mul(a,(1-t)**2),mul(b,t*t));
    const bulge=width*(.34+.66*Math.sin(t*Math.PI));
    return Array.from({length:arcs},(_,j)=>{
      const theta=2*Math.PI*j/arcs;
      return add(origin,add(mul(ray,.47+.53*Math.cos(theta)),vec(0,0,bulge*Math.sin(theta))));
    });
  });
  const winding=cross(a,b)[2]<0?-1:1;
  const normals=rings.map((ring,i)=>{
    const du=sub(rings[Math.min(steps,i+1)][0],rings[Math.max(0,i-1)][0]);
    return ring.map((_,j)=>{
      const dv=sub(ring[(j+1)%arcs],ring[(j+arcs-1)%arcs]);
      return mul(norm(cross(du,dv)),winding);
    });
  });
  for(let i=0;i<steps;i++)for(let j=0;j<arcs;j++){
    const k=(j+1)%arcs;
    const p=[rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k]];
    const corners=[normals[i][j],normals[i+1][j],normals[i+1][k],normals[i][k]];
    face(p,norm(add(corners[0],corners[2])),brazeMaterial);
    (meshTarget??faces).at(-1).corners=corners;
  }
}
function laserShoulders(top,down,branches){
  const from=(p,q,d)=>add(p,mul(norm(sub(q,p)),d));
  const stay=mul(add(branches[0].seatStay.b,branches[1].seatStay.b),.5);
  // Keep the bronze transitions local to the joints, leaving the round stock exposed.
  laserFillet(top.a,from(top.a,stay,116),from(top.a,top.b,88),Math.min(14,top.r));
  laserFillet(top.b,from(top.b,top.a,68),from(top.b,down.b,45),Math.min(14,top.r));
  laserFillet(down.b,from(down.b,down.a,110),from(down.b,top.b,65),18);
}
// Photo-scaled lower triangle. The shell, bore and chainline remain independent
// of the sculpted outer fillet. Coordinates run along and across the down tube.
function laserBottomBracket(shell,down){
  const along=norm(sub(down.b,down.a)),across=vec(-along[1],along[0]);
  const at=(u,v,z=0)=>add(down.a,add(add(mul(along,u),mul(across,v)),vec(0,0,z)));
  const halfWidth=(shell.b[2]-shell.a[2])/2;
  const brace=(side,dropout)=>({
    a:at(-94,-9,side*Math.min(18,halfWidth*.52)),
    b:add(dropout,vec(14,-14)),r:6.35
  });
  function draw(){
    // Smooth, hollow wrap. Recess the two lips slightly into the shell OD.
    const waist=Math.max(shell.r+12,down.r+10),edge=down.r*.94;
    const tip=at(-121,-10),rim=[],steps=16;
    function curve(a,b,c,d){
      for(let i=0;i<steps;i++){
        const t=i/steps,m=mix(b,c,t);
        rim.push(mix(mix(mix(a,b,t),m,t),mix(m,mix(c,d,t),t),t));
      }
    }
    const upper=at(0,waist),nose=at(104,0),lower=at(0,-waist);
    curve(tip,at(-91,1),at(-47,waist),upper);
    curve(upper,at(42,waist),at(63,edge),at(92,edge));
    curve(at(92,edge),at(100,edge),at(104,edge*.5),nose);
    curve(nose,at(104,-edge*.5),at(100,-edge),at(92,-edge));
    curve(at(92,-edge),at(60,-edge),at(39,-waist),lower);
    curve(lower,at(-52,-waist),at(-100,-16),tip);
    const arcs=24;
    const strips=rim.map(point=>{
      const root=add(down.a,mul(norm(sub(point,down.a)),shell.r-.25));
      return Array.from({length:arcs+1},(_,j)=>{
        const angle=Math.PI*(j/arcs-.5);
        return add(mix(root,point,Math.cos(angle)),vec(0,0,(halfWidth-2)*Math.sin(angle)));
      });
    });
    const normals=strips.map((strip,i)=>strip.map((_,j)=>{
      const du=sub(strips[(i+1)%rim.length][j],strips[(i+rim.length-1)%rim.length][j]);
      const dv=sub(strip[Math.min(j+1,arcs)],strip[Math.max(j-1,0)]);
      return norm(cross(dv,du));
    }));
    for(let i=0;i<rim.length;i++){
      const k=(i+1)%rim.length;
      for(let j=0;j<arcs;j++){
        const quad=rows=>[rows[i][j],rows[i][j+1],rows[k][j+1],rows[k][j]];
        const corners=quad(normals);
        face(quad(strips),norm(add(corners[0],corners[2])),brazeMaterial);
        (meshTarget??faces).at(-1).corners=corners;
      }
      const inside=[strips[i][arcs],strips[i][0],strips[k][0],strips[k][arcs]];
      face(inside,norm(sub(down.a,mix(inside[0],inside[2],.5))),brazeMaterial);
    }
  }
  // Tuck the main stays inboard of the 52-tooth ring.
  return {brace,draw,chainOffset:15.5};
}
function laserFork(crown,front,axis,s){
  const axleWidth=s.frontOLD/2;
  const across=(p,z)=>add(p,vec(0,0,z));
  const spread=Math.max(25,s.frontTire/2+15);
  laserTube([across(crown,-spread),across(crown,spread)],14);
  const length=Math.hypot(...sub(front,crown));
  for(const side of [-1,1]){
    const path=Array.from({length:27},(_,i)=>{
      const t=i/26;
      const bend=Math.max(0,(t-.59)/.41);
      const p=add(crown,mul(axis,-length*t));
      const rake=mul(sub(front,add(crown,mul(axis,-length))),.25*t+.75*bend*bend);
      return across(add(p,rake),side*(spread+(axleWidth-spread)*t**.55));
    });
    laserTube(path,i=>s.blade*(.72-.39*i/26),.63);
    const end=path.at(-1);
    for(const [r,z0,z1,color] of [[13,-2,5,laserInk()],[10,5,10,[207,215,219]],[6,10,12,[93,97,103]]]){
      crankTurn(end,[[.1,side*z0],[r,side*z0],[r,side*z1],[.1,side*z1]],color,frameMetals[3],24);
    }
  }
}
function laserFairingArc(crown,front,frontRadius){
  // Sweep the lower rail about the axle. Add the local tube radius to
  // the path so the inner edge keeps the same gap even as the rail tapers.
  const clearance=10,steps=32;
  const angle=Math.atan2(crown[0]-front[0],crown[1]-front[1]);
  const radius=i=>4+9*(1-i/steps)**1.4;
  const path=Array.from({length:steps+1},(_,i)=>{
    const a=angle+(.035-angle)*i/steps;
    return add(front,mul(vec(Math.sin(a),Math.cos(a)),frontRadius+clearance+radius(i)));
  });
  return {path,radius};
}
function laserNose(top,crown,bar,front,frontRadius){
  const {path,radius}=laserFairingArc(crown,front,frontRadius);
  const root=path[0],tip=path.at(-1),base=add(top,vec(1,-4));
  laserTube([base,bar,tip],i=>[17,15,4][i],.93);
  laserFillet(bar,mix(bar,tip,.56),mix(bar,base,.80),12);
  laserTube([crown,root],i=>i?13:16,1.15);
  laserTube(path,radius,1.24);
  laserFillet(tip,mix(tip,bar,.58),path[18],8);
  laserFillet(root,path[16],mix(root,top,.61),16);
  for(const side of [-1,1]){
    const p=add(bar,vec(0,0,16*side));
    crankTurn(p,[[.2,-3],[15,-3],[15,3],[.2,3]],laserInk(),laserFinish(),36);
    crankTurn(p,[[.2,-4],[6,-4],[6,4],[.2,4]],[192,203,212],frameMetals[3],24);
  }
}

// Reuse the thumbnail's original lettering as one texture per wrapper design.
const marcLabels=new Map();
function marcCargoLabel(points,normal,color,kind){
  face(points,normal,color);
  if(!marcLabels.has(kind)){
    const canvas=document.createElement('canvas');
    canvas.width=kind==='butter'?960:240;
    canvas.height=canvas.width/2;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='rgb('+color.join(',')+')';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    drawMarcCargoLabel(ctx,[[0,0],[canvas.width,0],[canvas.width,canvas.height],[0,canvas.height]],kind);
    marcLabels.set(kind,{kind,canvas,uv:[[0,0],[1,0],[1,1],[0,1]]});
  }
  (meshTarget??faces).at(-1).cargoLabel={...marcLabels.get(kind),normal};
}
function drawMarcCargoLabel(ctx,points,kind){
  const [tl,tr,,bl]=points;
  const width=Math.hypot(tr[0]-tl[0],tr[1]-tl[1]);
  if(width<8)return;
  ctx.save();
  ctx.transform((tr[0]-tl[0])/240,(tr[1]-tl[1])/240,(bl[0]-tl[0])/120,(bl[1]-tl[1])/120,tl[0],tl[1]);
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle='#672634';
  if(kind==='butter'){
    ctx.fillRect(12,13,216,2);
    ctx.fillRect(12,105,216,2);
    ctx.font='italic 700 13px Baskerville, Georgia, serif';
    ctx.fillText('MAISON LE MARC',120,30);
    ctx.font='700 44px Baskerville, Georgia, serif';
    ctx.fillText('BEURRE',120,62);
    ctx.font='italic 700 13px Baskerville, Georgia, serif';
    ctx.fillText('EXTRA FIN  ·  FORMAT DÉMESURÉ',120,91);
  }else{
    ctx.font='700 34px Baskerville, Georgia, serif';
    ctx.fillText('CUVÉE TANO',120,60,210);
  }
  ctx.restore();
}

function drawMiniCargoBasket(headTube,front,radius,length,width,metal){
  drawRefinableMesh(()=>drawMiniCargoBasketMesh(headTube,front,radius,length,width,metal));
}
function drawMiniCargoBasketMesh(headTube,front,radius,length,width,metal){
  const start=headTube.a[0]+50;
  const height=Math.max(front[1]+radius+65,headTube.a[1]+26);
  const upper=mix(headTube.a,headTube.b,.42);
  const rail=width/2-26;
  drawExplodableAssembly('Front basket supports',vec(110,-32,-90),()=>{
    for(const side of [-1,1]){
      const z=side*rail;
      const mount=add(headTube.a,vec(0,15,side*headTube.r*.7));
      const root=vec(start+25,height-16,z);
      const tip=vec(start+length-28,height-16,z);
      tube([mount,root,tip],11,metal.body,24,0,2*Math.PI,1,metal);
      rod(add(upper,vec(0,0,side*headTube.r*.7)),root,8,metal.body,16);
    }
  });
  drawExplodableAssembly('Front cargo basket',vec(85,175,40),()=>{
    drawCargoPlatform(start,height,length,width,metal);
    const basket=([x,y,z])=>vec(start+x,height+y,z*width/2);
    const backTop=52, lip=96;
    const corners=[[16,8,-1],[backTop,178,-1],[backTop,178,1],[16,8,1]];
    tube(corners.map(basket),8,colors.black,20);
    for(const z of [-1,1]){
      tube([[32,lip,z],[length-10,lip,z],[length-4,8,z]].map(basket),7,colors.black,20);
      rod(basket([length*.60,8,z]),basket([length*.60,lip,z]),5,colors.black,14);
    }
    rod(basket([length-10,lip,-1]),basket([length-10,lip,1]),7,colors.black,20);
    for(const z of [-.55,0,.55]){
      rod(basket([16,8,z]),basket([backTop,178,z]),5,colors.black,14);
      rod(basket([length-4,8,z]),basket([length-10,lip,z]),5,colors.black,14);
    }
  },[length+' mm',['Basket width',width+' mm']]);
}
function drawRearCargoDeck(seatTop,rear,radius,length,width,metal,branches,groundAngle=0){
  drawRefinableMesh(()=>drawRearCargoDeckMesh(seatTop,rear,radius,length,width,metal,branches,groundAngle));
}
function drawRearCargoDeckMesh(seatTop,rear,radius,length,width,metal,branches,groundAngle){
  const end=seatTop[0]-85;
  const start=end-length;
  const height=rear[1]+(radius+65)/Math.cos(groundAngle);
  const slope=-Math.tan(groundAngle);
  const at=(x,y,z=0)=>vec(x,height+(x-rear[0])*slope+y,z);
  const rail=width/2-24;
  drawExplodableAssembly('Rear rack supports',vec(-125,-6,-95),()=>{
    for(const side of [-1,1]){
      const z=side*rail;
      const {seatStay}=branches[side<0?0:1];
      const stayPath=seatStay.points??[seatStay.a,seatStay.b];
      const eyeletBase=tubeStation([...stayPath].reverse(),45);
      const eyelet=add(eyeletBase,vec(0,0,side*(seatStay.r+4)));
      rod(eyeletBase,eyelet,6,metal.body,16);
      const near=at(end-36,-14,z);
      const far=at(start+55,-14,z);
      tube([far,near,add(seatTop,vec(0,-27,side*13))],12,metal.body,20,0,2*Math.PI,1,metal);
      const strutTop=at(clamp(rear[0],start+55,end-36),-14,z);
      const strutKnee=vec(eyelet[0],eyelet[1]+50,z);
      tube([eyelet,strutKnee,strutTop],10,metal.body,20,0,2*Math.PI,1,metal);
      rod(strutKnee,far,8,metal.body,16);
    }
  });
  drawExplodableAssembly('Rear cargo deck',vec(-130,182,56),()=>{
    drawCargoPlatform(start,at(start,0)[1],length,width,metal,false,slope);
  },[length+' mm',['Deck width',width+' mm']]);
}
function drawDogSidecar(rear,rearRadius,groundAngle,bb,length,width,metal){
  const cosine=Math.cos(groundAngle),sine=Math.sin(groundAngle);
  const at=(x,height,z=0)=>add(rear,vec(x*cosine+(height-rearRadius)*sine,
    -x*sine+(height-rearRadius)*cosine,z));
  const near=218,far=near+width,back=-125,nose=back+length,floor=155;
  const axleX=80,axleZ=far+54,rim=349,tire=38,axleHeight=rim/2+tireProfileHeight(tire);
  const shell=[77,121,107],trim=[42,50,47],mat=[37,43,40];
  const footprint=[[back,near+28],[back+28,near],[nose-32,near],[nose,near+32],
    [nose,far-32],[nose-32,far],[back+28,far],[back,far-28]];
  const entryStart=nose-220,entryEnd=nose-70;
  drawExplodableAssembly('Sidecar chassis',vec(8,-75,148),()=>{
    for(const z of [near+24,far-24]){
      rod(at(back+24,floor-25,z),at(nose-24,floor-25,z),14,metal.body,24);
    }
    for(const x of [back+80,axleX,nose-100]){
      rod(at(x,floor-25,near+24),at(x,floor-25,far-24),13,metal.body,24);
    }
    const rearMount=add(mix(rear,bb,.28),vec(0,-22,45));
    const frontMount=add(bb,vec(30,-24,32));
    rod(rearMount,at(back+95,floor-25,near+24),13,metal.body,24);
    rod(frontMount,at(nose-100,floor-25,near+24),13,metal.body,24);
    rod(at(axleX,floor-25,far-24),at(axleX,axleHeight,axleZ),18,metal.body,24);
  },[length+' mm',['Cabin width',width+' mm']]);
  drawExplodableAssembly('Dog cabin',vec(20,155,62),()=>{
    const base=footprint.map(([x,z])=>at(x,floor,z));
    const underside=footprint.map(([x,z])=>at(x,floor-14,z));
    face(base,vec(0,1),mat);
    face(underside.slice().reverse(),vec(0,-1),trim);
    function wall(x0,z0,x1,z1,height0,height1){
      const bottom=at(x0,floor,z0),end=at(x1,floor,z1);
      const top=at(x0,floor+height0,z0),topEnd=at(x1,floor+height1,z1);
      const normal=norm(cross(sub(top,bottom),sub(end,bottom)));
      face([bottom,end,topEnd,top],normal,shell);
      rod(top,topEnd,6,trim,16);
    }
    for(let i=0;i<footprint.length;i++){
      const [x0,z0]=footprint[i], [x1,z1]=footprint[(i+1)%footprint.length];
      face([base[i],base[(i+1)%footprint.length],underside[(i+1)%footprint.length],underside[i]],
        norm(cross(sub(base[(i+1)%base.length],base[i]),sub(underside[i],base[i]))),trim);
      if(z0===far&&z1===far){
        wall(x0,far,entryEnd,far,160,120);
        wall(entryEnd,far,entryStart,far,28,28);
        wall(entryStart,far,x1,far,135,200);
      }else{
        const wallHeight=x=>x===nose?125:x===back?210:170;
        wall(x0,z0,x1,z1,wallHeight(x0),wallHeight(x1));
      }
    }
    for(let x=back+55;x<nose-44;x+=34){
      rod(at(x,floor+3,near+25),at(x,floor+3,far-25),2.2,trim,8);
    }
  },[length+' mm',['Cabin width',width+' mm']]);
  const axle=at(axleX,axleHeight,axleZ);
  drawExplodableAssembly('Sidecar wheel and guard',vec(-125,-35,170),()=>{
    const guard=Array.from({length:33},(_,i)=>{
      const arc=Math.PI*(.12+.76*i/32);
      return at(axleX+(axleHeight+16)*Math.cos(arc),
        axleHeight+(axleHeight+16)*Math.sin(arc),axleZ);
    });
    tube(guard,6,trim,22,0,2*Math.PI,5.8);
    wheel(axle,rim,tire,22);
  },['16″',['Wheel rim','Ø349 mm']]);
}
function drawCargoPlatform(start,height,length,width,metal,centerBeam=false,slope=0){
  const end=start+length;
  const at=(x,y,z=0)=>vec(x,height+(x-start)*slope+y,z);
  const half=width/2;
  tube([at(start+10,0,-half),at(end-12,0,-half),at(end,0,-half+12),
    at(end,0,half-12),at(end-12,0,half),at(start+12,0,half),
    at(start,0,half-12),at(start,0,-half+12),at(start+10,0,-half)],
    10,metal.body,20,0,2*Math.PI,1,metal);
  for(const fraction of [.13,.54,.87]){
    const x=start+length*fraction;
    if(centerBeam){
      for(const side of [-1,1])rod(at(x,-31),at(x,-6,side*half),9,metal.body,16);
    }else rod(at(x,-12,-half),at(x,-12,half),9,metal.body,16);
  }
  const count=Math.ceil(length/36);
  const spacing=(length-30)/count;
  for(let i=0;i<count;i++){
    const x=start+15+(i+.5)*spacing;
    tube([at(x,4,-half+5),at(x,4,half-5)],(spacing-3)/2,
      i%2?[56,60,64]:[44,49,53],16,0,2*Math.PI,.34);
  }
}
function drawRearBench(rear,axle,radius){
  drawRefinableMesh(()=>drawRearBenchMesh(rear,axle,radius));
}
function drawRearBenchMesh(rear,axle,radius){
  const center=add(rear,vec(-85,Math.max(435,radius+145)));
  const at=(x,y,z=0)=>add(center,vec(x,y,z));
  const charcoal=[42,46,49], mountFinish=[55,59,64];
  for(const side of [-1,1]){
    const z=side*195;
    const mount=vec(axle.a[0],axle.a[1],z);
    tube([mount,at(50,-27,z),at(40,-17,z),at(-99,-17,z),at(-116,4,z),at(-143,180,z)],
      9,mountFinish,24);
  }
  rod(at(55,-17,-260),at(55,-17,260),8,mountFinish,24);

  // One full-width seat and an upright backrest span two seating positions.
  const halfWidth=310;
  const seatProfile=[10,16,18,18,16,10];
  tube([-135,-128,-116,112,124,131].map(x=>at(x,0)),
    i=>seatProfile[i],charcoal,48,0,2*Math.PI,halfWidth/18);
  const backProfile=[9,13,13,9];
  tube([28,39,187,199].map(y=>at(-120-(y-28)*.15,y)),
    i=>backProfile[i],charcoal,48,0,2*Math.PI,halfWidth/13);
}
const chainPitch=12.7;
const stockChainline=44;
const stockRingHalfThickness=1.7;
const chainringSpiderScale=teeth=>Math.min(1,pitchRadius(teeth)/pitchRadius(44));
// Leave the Laser's lower fillet visible behind the non-drive crank.
function trackCrankAngle(){return radians(activeBikePreset==='laser'?-31:37)}
const pedalPlatform={inner:16,outer:82,radius:19,thicknessScale:.26};
function drawPedal(tip,side,type){
  const {inner,outer,radius,thicknessScale}=pedalPlatform;
  const center=(inner+outer)/2;
  const pedal=(x,y,z)=>add(tip,vec(x,y,side*z));
  const alloy=[150,157,162],dark=[49,52,53],strapColor=[77,65,55];
  const platform=(halfSpan,r,thickness,color)=>tube(
    [pedal(0,0,center-halfSpan),pedal(0,0,center+halfSpan)],
    r,color,16,0,2*Math.PI,thickness,null,vec(0,1));
  const end=type===1?center+20:outer;
  const machined=(a,b,r,color,sides=16)=>tube([a,b],r,color,sides,0,2*Math.PI,1,frameMetals[3]);
  machined(tip,pedal(0,0,end),5,alloy);
  machined(pedal(0,0,9),pedal(0,0,14),7.5,alloy,6);
  machined(pedal(0,0,14),pedal(0,0,inner+3),7,dark);
  machined(pedal(0,0,end-4),pedal(0,0,end+1),6.4,dark);
  machined(pedal(0,0,end+1),pedal(0,0,end+1.6),4.7,alloy);
  rod(pedal(0,0,end+1.6),pedal(0,0,end+1.9),2.8,colors.black,6);
  if(type===1){
    platform(20,radius,thicknessScale,dark);
    for(const x of [-13,13]){
      rod(pedal(x,5,center-17),pedal(x,5,center+17),3.2,alloy,12);
      rod(pedal(x*.75,7,center-11),pedal(x*.75,7,center+11),2,dark,10);
    }
    for(const z of [center-17,center+17])rod(pedal(-9,0,z),pedal(9,0,z),2.4,alloy,10);
    return;
  }
  // Open platform with forged perimeter, bearing barrel and traction pins.
  machined(pedal(0,0,inner),pedal(0,0,outer),7.2,dark);
  for(const x of [-1,1])for(const z of [inner,outer]){
    const inward=z===inner?1:-1;
    machined(pedal(x*5,0,z+inward*16),pedal(x*25,0,z+inward*7),3.6,dark,10);
  }
  for(const x of [-26,26]){
    machined(pedal(x,0,inner),pedal(x,0,outer),4.3,dark,12);
    for(const z of [inner+4,center-11,center+11,outer-4]){
      rod(pedal(x,2,z),pedal(x,8,z),1.9,alloy,8);
    }
  }
  for(const z of [inner,outer])machined(pedal(-26,0,z),pedal(26,0,z),4.3,dark,12);
  if(type===2){
    const arch=[[-31,1],[-29,19],[-18,46],[0,57],[18,46],[29,19],[31,1]];
    for(const x of [-8,8]){
      tube(arch.map(([z,y])=>pedal(x,y,center+z)),4.5,strapColor,10,0,2*Math.PI,.52,null,vec(1,0));
    }
    rod(pedal(-10,17,outer-2),pedal(10,17,outer-2),3,alloy,10);
  }
  if(type===3){
    for(const z of [center-28,center+28]){
      tube([[22,0],[50,3],[89,15],[107,28],[98,44],[64,53],[20,44]]
        .map(([x,y])=>pedal(x,y,z)),3.6,alloy,12);
    }
    for(const [x,y] of [[107,28],[98,44],[64,53]]){
      rod(pedal(x,y,center-28),pedal(x,y,center+28),3.6,alloy,12);
    }
  }
}
const chainringBore=65;
const pitchRadius=teeth=>chainPitch/(2*Math.sin(Math.PI/teeth));
const sprocketToothTip=2.3;
function closestStayClearance(stay,distance){
  const path=stay.points??[stay.a,stay.b];
  let gap=Infinity,anchor;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    const samples=Math.max(1,Math.ceil(Math.hypot(...sub(b,a))));
    for(let step=0;step<=samples;step++){
      const point=mix(a,b,step/samples);
      const clearance=distance(point)-stay.r;
      if(clearance<gap){gap=clearance;anchor=point;}
    }
  }
  return {gap,anchor};
}
function tireProfileHeight(width){
  return width-.35*Math.max(0,width-25);
}
function tireWidthFromHeight(height){
  return height<=25?height:25+(height-25)/.65;
}
function rearTriangleClearances(branches,wheelCenters,rim,tire,crank,teeth,chainline=stockChainline,plateThickness=stockRingHalfThickness*2){
  const checks=[];
  const profileHeight=tireProfileHeight(tire),radialHalf=profileHeight*.52,lateralHalf=tire*.52;
  const crown=rim/2+profileHeight*.48;
  for(const [index,{chainStay,seatStay}] of branches.entries()){
    const center=wheelCenters[index]??wheelCenters[0];
    const side=index===0?'Left':'Right';
    const tireDistance=([x,y,z])=>{
      const radial=(Math.hypot(x-center[0],y-center[1])-crown)/radialHalf;
      const lateral=(z-center[2])/lateralHalf;
      const gap=Math.hypot(radial,lateral)-1;
      return gap*(gap<0?lateralHalf:radialHalf);
    };
    const stays=[['chainstay',chainStay],['seatstay',seatStay]];
    if(branches[index].lowerStay)stays.push(['stabilizer',branches[index].lowerStay]);
    for(const [label,stay] of stays){
      checks.push({label:`Tire · ${side.toLowerCase()} ${label}`,...closestStayClearance(stay,tireDistance)});
    }
  }
  const crankType=crankModel(state);
  const inner=crankType==='aero'||crankType==='red'?13:crankBore(teeth,crankType);
  const outer=pitchRadius(teeth)+sprocketToothTip;
  const kit=state.groupset?fittedGroup(state):null;
  const ringDistance=([x,y,z])=>{
    const r=Math.hypot(x-crank[0],y-crank[1]);
    const gap=(low,high,line)=>{
      const radial=Math.max(low-r,r-high);
      const lateral=Math.abs(z-crank[2]-line)-plateThickness/2;
      return Math.hypot(Math.max(0,radial),Math.max(0,lateral))+Math.min(0,Math.max(radial,lateral));
    };
    const outside=gap(inner,outer,chainline);
    return kit?.rings.length===2?Math.min(outside,gap(kit.model==='ultra'?41:51,
      pitchRadius(kit.rings[1])+sprocketToothTip,chainline-7.6)):outside;
  };
  checks.push({label:'Chainring · drive-side stay',...closestStayClearance(branches[1].chainStay,ringDistance)});
  if(branches[1].lowerStay)checks.push({label:'Chainring · drive-side stabilizer',...closestStayClearance(branches[1].lowerStay,ringDistance)});
  return checks;
}
let rearClearanceSelection=-1;
function rearClearanceValue(gap){
  if(Math.abs(gap)<.05)return '≈ 0 mm';
  return Math.abs(gap).toFixed(1)+' mm '+(gap<0?'overlap':'gap');
}
function updateRearClearanceControls(checks=[]){
  if(renderingPresetThumbnail)return;
  const results=$('#rearClearanceResults'),summary=$('#rearClearanceSummary');
  $('#openRearKit').hidden=!geometry?.rearKit||!checks.length;
  results.hidden=!checks.length;
  if(results.children.length!==checks.length)rearClearanceSelection=-1;
  while(results.children.length>checks.length)results.lastElementChild.remove();
  summary.textContent=checks.length
    ?'Estimated gaps for the modeled parts. Select a row to locate its tightest point in 3D.'
    :'This check needs a modeled pair of rear stays.';
  if(!checks.length){rearClearanceSelection=-1;return;}
  for(const [index,check] of checks.entries()){
    let button=results.children[index];
    if(!button){
      button=document.createElement('button');
      button.type='button';
      button.append(document.createElement('span'),document.createElement('output'));
      button.onclick=()=>{
        rearClearanceSelection=rearClearanceSelection===index?-1:index;
        updateRearClearanceControls(geometry.rearClearances);
        schedule();
      };
      results.append(button);
    }
    button.firstChild.textContent=check.label;
    button.lastChild.textContent=rearClearanceValue(check.gap);
    button.toggleAttribute('data-overlap',check.gap<-.05);
    button.setAttribute('aria-pressed',String(rearClearanceSelection===index));
  }
}
function makeRearKitParts({stayRadii,rearRim,rearTire,chainring,frontChainline,chainringThickness}){
  const parts=stayRadii.map((radius,index)=>{
    const side=index===0?'left':'right',bore=radius+.2;
    return {name:`${index===0?'Left':'Right'} chainstay clocking guide`,file:`${side}-chainstay-clocking`,
      inner:bore,outer:angle=>bore+5+(Math.abs(angle)<=radians(5)?3:0),
      start:-150,end:150,height:6,
      note:`Ø${(2*radius).toFixed(1)} mm stock. Bore Ø${(2*bore).toFixed(1)} mm includes 0.4 mm diametral allowance. The raised tab transfers an existing clocking datum to the wrap.`};
  });
  const profileHeight=tireProfileHeight(rearTire),radialHalf=profileHeight*.52,lateralHalf=rearTire*.52;
  const beadToSection=profileHeight*.48;
  parts.push({name:'Rear tire profile gauge',file:'rear-tire-profile',
    inner:2,outer:angle=>1/Math.hypot(Math.cos(angle)/radialHalf,Math.sin(angle)/lateralHalf),start:0,end:360,height:5,
    note:`${rearRim} mm bead seat diameter, ${rearTire} mm modeled tire. Profile ${(radialHalf*2).toFixed(1)} mm radial × ${(lateralHalf*2).toFixed(1)} mm wide. Center this profile on the wheel plane, ${beadToSection.toFixed(1)} mm radially beyond the bead seat. The Ø4 mm hole marks the profile center.`});
  const ringRadius=pitchRadius(chainring)+sprocketToothTip;
  parts.push({name:'Drive-side chainring gauge',file:'drive-side-chainring',
    inner:2,outer:()=>ringRadius,start:-25,end:25,height:chainringThickness,
    note:`${chainring} teeth. Tooth-tip radius ${ringRadius.toFixed(1)} mm, plate ${chainringThickness.toFixed(1)} mm thick. Align the arc center with the crank axis and the gauge midplane ${frontChainline} mm to the drive side of the frame center plane.`});
  return parts;
}
function rearKitStl({inner,outer,start,end,height}){
  const sides=Math.ceil((end-start)/2.5),closed=end-start===360;
  const rings=Array.from({length:sides+(closed?0:1)},(_,i)=>{
    const angle=radians(start+(end-start)*i/sides);
    const polar=(radius,z)=>vec(radius*Math.cos(angle),radius*Math.sin(angle),z);
    const edge=outer(angle);
    return [polar(inner,0),polar(edge,0),polar(edge,height),polar(inner,height)];
  });
  const triangles=[];
  const quad=(a,b,c,d)=>triangles.push([a,b,c],[a,c,d]);
  for(let i=0;i<sides;i++){
    const [a,b,c,d]=rings[i],[e,f,g,h]=rings[(i+1)%rings.length];
    quad(a,e,f,b);quad(b,f,g,c);quad(c,g,h,d);quad(d,h,e,a);
  }
  if(!closed){
    const [a,b,c,d]=rings[0],[e,f,g,h]=rings.at(-1);
    quad(a,b,c,d);quad(h,g,f,e);
  }
  const file=new ArrayBuffer(84+50*triangles.length),view=new DataView(file);
  view.setUint32(80,triangles.length,true);
  triangles.forEach(([a,b,c],index)=>{
    const normal=norm(cross(sub(b,a),sub(c,a)));
    [...normal,...a,...b,...c].forEach((value,coordinate)=>
      view.setFloat32(84+50*index+4*coordinate,value,true));
  });
  return new Blob([file],{type:'model/stl'});
}
const rearKitDialog=$('#rearKitDialog');
$('#openRearKit').onclick=event=>{
  if(!geometry?.rearKit)return;
  const rows=makeRearKitParts(geometry.rearKit).map(part=>{
    const row=document.createElement('div'),title=document.createElement('strong');
    const note=document.createElement('p'),download=document.createElement('button');
    row.className='rear-kit-part';
    title.textContent=part.name;
    note.textContent=part.note;
    download.type='button';
    download.textContent='Download STL';
    download.setAttribute('aria-label','Download '+part.name+' STL');
    download.onclick=()=>{
      const url=URL.createObjectURL(rearKitStl(part));
      const link=document.createElement('a');
      link.href=url;
      link.download=`tano-pursuit-${part.file}.stl`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    };
    row.append(title,download,note);
    return row;
  });
  $('#rearKitParts').replaceChildren(...rows);
  openStudioDialog(rearKitDialog,event.currentTarget,$('#closeRearKit'));
};
$('#closeRearKit').onclick=()=>closeStudioDialog(rearKitDialog);
rearKitDialog.addEventListener('cancel',event=>{
  event.preventDefault();
  closeStudioDialog(rearKitDialog);
});
// Reuse full-detail wheels, saddle and drivetrain when only the frame or fit changed.
// Keep one assembly per role. Print and thumbnail passes have their own detail.
const drivetrainMeshes=new Map();
// Preserve the full mesh for exports and analysis, but upload unchanged
// assemblies independently of the tubes that change during a fit edit.
const assemblyRanges=new WeakMap();
function drawDriveAssembly(role,dimensions,draw,wheelPivot){
  if(meshTarget||renderingPresetThumbnail)return drawRefinableMesh(draw);
  const key=dimensions.join('/');
  const first=faces.length;
  let cached=drivetrainMeshes.get(role);
  if(cached?.key===key){
    // Steering and pedal animation identify wheels by the current axle object.
    // Preserve the cached GPU batch but bind the CPU model to this build's axle.
    for(const face of cached.mesh)faces.push(wheelPivot&&face.wheelPivot?{...face,wheelPivot}:face);
    if(wheelPivot)for(const edge of cached.spokes)segments.push({...edge,wheelPivot});
    jointMeshes.push({first,last:faces.length,draw});
  }else{
    const edgeStart=wheelPivot?segments.length:0;
    drawRefinableMesh(draw);
    cached={key,mesh:faces.slice(first),spokes:wheelPivot?segments.slice(edgeStart):null};
    drivetrainMeshes.set(role,cached);
  }
  if(!assemblyRanges.has(faces))assemblyRanges.set(faces,{parts:[]});
  assemblyRanges.get(faces).parts.push({first,last:faces.length,mesh:cached.mesh});
}
// The catalog styles are visual profiles. Keep the user's tooth count,
// crank length and chainline authoritative, even outside catalog sizes.
function crankModel(s){
  if(s.groupset&&fittedGroup(s))return fittedGroup(s).model;
  if(s.chainringStyle===1)return 'aero';
  if(s.chainringStyle===2||s.chainringStyle===5)return 'custom';
  if(s.chainringStyle===3)return 'red';
  if(s.chainringStyle===4)return 'sg75';
  return activeBikePreset==='gravel'||gravelDrive(s)?'red':'custom';
}
function crankBore(teeth,model){
  if(model==='dura')return 53;
  if(model==='ultra')return 59;
  if(model==='grx')return 54;
  if(model==='aero')return pitchRadius(teeth)*.82;
  if(model==='red')return pitchRadius(teeth)*.81;
  return chainringBore*chainringSpiderScale(teeth);
}
// A revolved, closed section for forged bosses, bolt seats and turned rims.
function crankTurn(center,profile,color,metal=frameMetals[3],steps=40){
  const at=(i,[r,z])=>add(center,vec(Math.cos(i*2*Math.PI/steps)*r,Math.sin(i*2*Math.PI/steps)*r,z));
  for(let j=0;j<profile.length;j++){
    const a=profile[j],b=profile[(j+1)%profile.length];
    for(let i=0;i<steps;i++){
      const t=(i+.5)*2*Math.PI/steps;
      const normal=norm(vec((b[1]-a[1])*Math.cos(t),(b[1]-a[1])*Math.sin(t),a[0]-b[0]));
      face([at(i,a),at(i+1,a),at(i+1,b),at(i,b)],normal,color,{metal,axis:vec(-Math.sin(t),Math.cos(t))});
    }
  }
}
// Loft a rounded rectangular cross-section through stations along the forging.
// Each station is distance, half width, center depth, half thickness and sweep.
function crankLoft(origin,angle,stations,color,metal,side=1){
  const axis=vec(Math.cos(angle),Math.sin(angle)),across=vec(-axis[1],axis[0]);
  const point=(u,v,z)=>add(origin,add(mul(axis,u),add(mul(across,v),vec(0,0,side*z))));
  const sections=stations.map(([d,w,z,h,shift=0])=>{
    const c=Math.min(h*.68,w*.48);
    return [[-w+c,-h],[w-c,-h],[w-.26*c,-h+.24*c],[w,-h+c],[w,h-c],
      [w-.26*c,h-.24*c],[w-c,h],[0,h+.35],[-w+c,h],[-w+.26*c,h-.24*c],[-w,h-c],
      [-w,-h+c],[-w+.26*c,-h+.24*c]].map(([v,dz])=>point(d,v+shift,z+dz));
  });
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    const normals=a.map((p,j)=>mul(norm(cross(sub(a[(j+1)%a.length],p),sub(b[j],p))),side));
    const smooth=normals.map((n,j)=>norm(add(n,normals[(j+a.length-1)%a.length])));
    for(let j=0;j<a.length;j++){
      const k=(j+1)%a.length;
      face([a[j],a[k],b[k],b[j]],normals[j],color,{metal,axis,corners:[smooth[j],smooth[k],smooth[k],smooth[j]]});
    }
  }
  face(sections[0],mul(axis,-1),color,{metal,axis:across});
  face(sections.at(-1),axis,color,{metal,axis:across});
  return point;
}
// Narrow printed strokes follow the face of the arm instead of floating
// on a billboard. This keeps the identifiers attached through pedal motion.
function crankMark(word,point,start,end,height,side,color){
  const glyph={
    A:'0620 2046 1333',M:'0600 0023 2340 4046',R:'0006 0040 4043 4303 2346',E:'4000 0006 0646 0333',D:'0006 0030 3041 4145 4536 3606',
    O:'1030 3041 4145 4536 3616 1605 0501 0110',T:'0040 2026',
    S:'4000 0003 0343 4346 4606',U:'0005 0516 1636 3645 4540',G:'4000 0006 0646 4643 4323',
    I:'0040 2026 0646',N:'0600 0046 4640','7':'0040 4016','5':'4000 0003 0343 4346 4606'
  };
  Object.assign(glyph,{C:'4000 0006 0646',X:'0046 4006',P:'0600 0040 4043 4303','-':'0343'});
  for(const [i,char] of [...word].entries()){
    if(char===' ')continue;
    for(const line of glyph[char].split(' ')){
      const [a,b,c,d]=[...line].map(Number),len=Math.hypot(c-a,d-b),w=word==='RED'?.66:.42;
      const dx=(d-b)/len*w,dy=(a-c)/len*w;
      const p=(x,y)=>point(start+(end-start)*(6*i+x+(3-y)*.25)/(word.length*6-2),side*(3-y)*height/6);
      face([p(a+dx,b+dy),p(c+dx,d+dy),p(c-dx,d-dy),p(a-dx,b-dy)],vec(0,0,side),color);
    }
  }
}
function trackCranks(bb,teeth){
  const model=teeth?crankModel(state):'custom';
  const s=driveSettings(state);
  drawDriveAssembly(teeth?'cranks':'direct',[...bb,teeth,s.frontChainline,s.chainringThickness,model,
    state.crankLength,state.pedalType,trackCrankAngle(),...componentColor('crank')],()=>trackCranksMesh(bb,teeth,model));
}
function trackCranksMesh(bb,teeth,model=teeth?crankModel(state):'custom'){
  const mesh=meshTarget??faces,L=state.crankLength,angle=trackCrankAngle();
  const s=driveSettings(state),kit=teeth?s.kit:null;
  const red=model==='red',aero=model==='aero',carbon=red||aero||model==='ultra';
  const metal=carbon?paintSheen:frameMetals[3],silver=[201,209,211],dark=[30,32,36],edge=[96,102,111];
  const body=componentColor('crank'),line=s.frontChainline,half=s.chainringThickness/2;
  const cylinder=(center,z0,z1,r,color,sides=24)=>rod(add(center,vec(0,0,z0)),add(center,vec(0,0,z1)),r,color,sides);
  cylinder(bb,-51,51,carbon?14.5:12,edge);
  for(const side of [-1,1]){
    const first=mesh.length,root=side>0?Math.max(52,line+half+9):52;
    const tipZ=65,width=kit?({dura:21,grx:17,ultra:18})[model]:red?20:aero?18:15;
    const steps=[[-.01,15,root,9],[.11,width,root,9],[.25,width*.88,root+(tipZ-root)*.44,8.2],
      [.43,width*.78,tipZ-2,7.5],[.67,width*.71,tipZ,7.3],[.84,carbon?13:10.5,tipZ,7.3],
      [.95,carbon?14:12.3,tipZ,7.5],[1,carbon?14.2:12.8,tipZ,7.5]];
    const profile=steps.map(([f,...rest])=>[L*f,...rest]);
    profile.push([L+6,11.8,tipZ,7.3],[L+10,8.5,tipZ,6.6],[L+13,3,tipZ,4.7]);
    const point=crankLoft(bb,angle+(side<0?Math.PI:0),profile,body,metal,side);
    const tip=point(L,0,65);
    const cap=(r,z0,z1,color,sides=28)=>cylinder(bb,z0*side,z1*side,r,color,sides);
    cap(carbon?21:18.5,root-10,root+8.9,body,36);
    const detail=(center,r,z,color)=>{
      const shape=[[r*.63,z-1],[r,z-1],[r,z],[r*.9,z+.8],[r*.63,z+.8]];
      crankTurn(center,side>0?shape:shape.reverse().map(([v,h])=>[v,-h]),color,frameMetals[3],24);
    };
    detail(bb,carbon?16:13,root+10,carbon?edge:silver);
    cap(carbon?10.5:8.5,root+9,root+10.4,dark);
    cap(carbon?8.7:7.6,root+10.35,root+10.7,red?edge:silver);
    cap(5,root+10.7,root+10.9,dark,6);
    const pedalCenter=point(L,0,0);
    detail(pedalCenter,8.8,tipZ+8.4,carbon?edge:silver);
    cylinder(pedalCenter,side*(tipZ+7.6),side*(tipZ+8.7),5.8,dark,16);
    cylinder(pedalCenter,side*(tipZ+8.7),side*(tipZ+8.9),3.5,edge,6);
    if(model!=='custom'){
      const print=(x,y)=>{
        const j=profile.findIndex(([d])=>d>=x),a=profile[j-1],b=profile[j];
        const t=(x-a[0])/(b[0]-a[0]);
        return point(x,y,a[2]+a[3]+(b[2]+b[3]-a[2]-a[3])*t+.56);
      };
      if(kit)crankMark(kit.mark,print,L*.24,L*(model==='grx'?.57:.80),model==='grx'?14:model==='ultra'?7:10,side,kit.trim);
      else crankMark(red?'RED':aero?'ROTOR':'SUGINO75',print,L*(red?.20:.29),L*(red?.59:.78),red?15:aero?11:6.5,side,carbon?silver:[56,61,67]);
      if(red)crankMark('SRAM',print,L*.695,L*.855,4,side,[180,187,194]);
    }
    const pedalFirst=mesh.length;
    drawPedal(tip,side,state.pedalType);
    for(let i=first;i<mesh.length;i++){
      mesh[i].crankPivot=bb;
      if(i>=pedalFirst)mesh[i].pedalPivot=tip;
    }
  }
  if(!teeth)return;
  const first=mesh.length,center=add(bb,vec(0,0,line)),bore=crankBore(teeth,model),scale=chainringSpiderScale(teeth);
  if(kit){
    // Asymmetric four-arm forgings. The inner ring and its bosses rotate with the outer.
    const ultra=model==='ultra',double=kit.rings.length===2;
    const pad=ultra?60.5:55;
    const turns=ultra?[42,138,222,318]:[33,147,213,327];
    for(const degrees of turns){
      const a=angle+radians(degrees),offset=ultra?4:2;
      const at=(r,z)=>add(center,vec(r*Math.cos(a),r*Math.sin(a),z));
      crankLoft(center,a,[[8,12,2,6],[24,ultra?10:15,2,5,offset],
        [pad-8,ultra?8:11,2,4,offset],[pad+5,7,2,3]],body,metal);
      crankLoft(center,a,[[20,1,7,1,offset+3],[pad-6,1,6,.55,offset+3]],edge,frameMetals[3]);
      if(double)cylinder(at(ultra?44:55,0),-8.6,1,5.5,body);
      const bolt=at(pad,0);
      cylinder(bolt,1,5.6,5.6,dark);
      crankTurn(bolt,[[2.8,5.5],[5.2,5.5],[4.7,6.1],[2.8,6.1]],kit.trim,frameMetals[3],18);
      cylinder(bolt,5.5,6,2.6,edge,6);
    }
    const r=pitchRadius(teeth);
    crankTurn(center,[[bore+.5,.8],[r-8,.8],[r-10,2.2],[bore+4,3.7]],body,metal,80);
    for(const radius of [bore+4,r-9]){
      crankTurn(center,[[radius-1,1],[radius+1,1],[radius, radius===r-9?2.3:4]],kit.trim,frameMetals[3],80);
    }
  }else if(red){
    // FC-RED-1WP-E1: the electronics cover closes the meter spider. Its
    // perimeter threads onto the chainring, with no exposed radial arms.
    const housing=bore*.823,k=housing/56;
    const shell=[49,52,59],bead=[87,92,99];
    const turn=(path,tint,finish=paintSheen)=>crankTurn(center,
      path.map(([r,z])=>[r*k,z]),tint,finish,80);
    turn([[12,-3],[55,-3],[56,-1],[56,half+2],[53,half+4.3],[48,half+5.3],
      [26,half+5.3],[21,half+6],[12,half+6]],shell);
    turn([[54,-half],[69,-half],[69,half],[65,half+1.1],[59,half+1.1],[56,half+2],[54,half+2]],dark,frameMetals[1]);
    turn([[56,half+1.4],[58,half+.8],[58,half+1.8],[56,half+2.4]],bead,frameMetals[3]);
    turn([[47,half+5],[49,half+4.9],[48,half+5.6],[47,half+5.6]],dark);
    const radial=(theta,r,h)=>add(center,vec(k*r*Math.cos(theta),k*r*Math.sin(theta),half+h));
    const cover=radial(angle+Math.PI,35,5.15);
    crankTurn(cover,[[1,0],[14*k,0],[14*k,1.1],[13*k,2.2],[1,2.2]],dark,paintSheen,36);
    cylinder(cover,2.1,2.5,11.6*k,[63,66,72],36);
    cylinder(cover,2.5,2.7,10*k,[43,45,50],32);
    for(let i=0;i<12;i++){
      const phi=i*Math.PI/6;
      const groove=add(cover,vec(Math.cos(phi)*12.2*k,Math.sin(phi)*12.2*k));
      cylinder(groove,1.9,2.28,.73*k,edge,6);
    }
    const led=radial(angle+2.17,37,5.3);
    cylinder(led,0,.55,2.25*k,dark,14);
    cylinder(led,.55,.75,1.1*k,[176,187,196],12);
    const stamp=(x,y)=>radial(angle+Math.PI/2-x/36,36+y,5.47);
    crankMark('SRAM',stamp,-12,12,4.4,1,[176,181,189]);
  }else if(aero){
    // Single flush, spiderless aero disc, continuous from spindle to teeth.
    const radius=pitchRadius(teeth);
    crankTurn(center,[[13,-2],[bore+.25,-half],[bore+.25,half-.08],
      [bore-.45,half+.08],[bore*.84,half+.6],[bore*.61,half+1.85],
      [Math.min(24,bore*.58),half+3.8],[13,half+4.2]],dark,paintSheen,96);
    const lip=radius*.875;
    crankTurn(center,[[lip-1,half-.15],[lip,half-.15],[lip,half+.26],[lip-1,half+.26]],edge,frameMetals[1],96);
  }else{
    for(let i=0;i<5;i++){
      const phi=angle+(i+.5)*2*Math.PI/5;
      const z=line-half-3.5;
      crankLoft(bb,phi,[[12*scale,14*scale,49,6],[28*scale,11*scale,(z+48)/2,5],
        [53*scale,8*scale,z+.8,3.7],[68*scale,9*scale,z,3.4],[75*scale,7*scale,z,3.1]],body,frameMetals[3]);
      const bolt=add(center,vec(72*scale*Math.cos(phi),72*scale*Math.sin(phi)));
      cylinder(bolt,-half-6,-half,8*scale,body,20);
      crankTurn(bolt,[[3*scale,half],[6.6*scale,half],[6.6*scale,half+1],[5.7*scale,half+1.9],[3*scale,half+1.9]],silver,frameMetals[3],18);
      cylinder(bolt,half,half+1.55,3.2*scale,dark,6);
    }
    if(model==='sg75'){
      const r=pitchRadius(teeth);
      for(const radius of [bore+1.7*scale,r-7*scale]){
        crankTurn(center,[[radius-1,half-.2],[radius+1,half-.2],[radius+.6,half+.55],[radius-1,half+.55]],silver,frameMetals[3],80);
      }
    }
  }
  for(let i=first;i<mesh.length;i++)mesh[i].drivePivot=bb;
}
function machinedRingFace(center,teeth,bore,radius,phase,color,ringHalfThickness){
  const segments=teeth*4;
  const inside=bore+1.25, outside=radius-5;
  const edges=Array(segments);
  const boltCircleRadius=72*chainringSpiderScale(teeth);
  const boltPads=Array.from({length:5},(_,i)=>{
    const angle=trackCrankAngle()+(i+.5)*2*Math.PI/5;
    return vec(boltCircleRadius*Math.cos(angle),boltCircleRadius*Math.sin(angle));
  });
  function vertex(index,riseRadius,relief){
    const angle=phase+index*2*Math.PI/segments;
    const x=riseRadius*Math.cos(angle),y=riseRadius*Math.sin(angle);
    const padDistance=Math.min(...boltPads.map(p=>Math.hypot(x-p[0],y-p[1])));
    const depth=relief*clamp((padDistance-5.9)/6,0,1);
    return add(center,vec(x,y,ringHalfThickness+depth));
  }
  const radial=Array.from({length:4},(_,i)=>inside+(outside-inside)*i/3);
  const cellWidth=8;
  for(let first=0,column=0;first<segments;first+=cellWidth,column++){
    const last=Math.min(first+cellWidth,segments);
    const rowPoint=(index,row)=>vertex(index,radial[row],row===0||row===3?0:(row===1?.55:-.45));
    const left=radial.map((_,row)=>rowPoint(first,row));
    const right=radial.map((_,row)=>rowPoint(last,row));
    for(let i=first;i<last;i++){
      const fraction=(i-first)/(last-first);
      edges[i]={inner:mix(left[0],right[0],fraction),outer:mix(left[3],right[3],fraction)};
    }
    for(let row=0;row<3;row++){
      const mid=(first+last)/2+((column+row)%2?.65:-.65);
      const peak=vertex(mid,(radial[row]+radial[row+1])/2,(column+row)%2?1.8:-1.25);
      const border=[left[row],left[row+1],right[row+1],right[row]];
      for(let side=0;side<4;side++){
        const a=border[side],b=border[(side+1)%4];
        const normal=norm(cross(sub(b,a),sub(peak,a)));
        face([a,b,peak],normal[2]<0?mul(normal,-1):normal,color);
      }
    }
  }
  return edges;
}
// RED XPLR-style visual reference. The active sprocket determines both the
// pitch circle and the lateral plane of the derailleur and return chain.
function canFitCassette(s){
  return s.rearThroughAxle&&s.rearOLD>=142&&
    !['unicycle','trike','delta','penny','balance','scooter','recumbent','frameRocker'].includes(activeBikePreset);
}
function fitsGroupset(s){
  return canFitCassette(s)&&s.rearOLD===142&&!['tandem','trials'].includes(activeBikePreset);
}
function fittedGroup(s){
  return s.groupset&&fitsGroupset(s)?groupsets[s.groupset]:null;
}
function driveSettings(s){
  const kit=fittedGroup(s);
  if(!kit)return s;
  const inner=kit.rings.length===2&&s.groupRing===1;
  const line=kit.line+(kit.rings.length===2?3.8:0);
  return {...s,kit,chainring:kit.rings[0],frontChainline:line,chainringThickness:2,
    activeTeeth:kit.rings[inner?1:0],activeLine:inner?line-7.6:line,
    gravelCog:kit.cogs[Math.min(s.groupGear,kit.cogs.length-1)]};
}
function gravelDrive(s){
  if(fittedGroup(s))return true;
  return canFitCassette(s)&&gravelCogs.includes(s.gravelCog);
}
function cassettePlane(s,teeth){
  const kit=fittedGroup(s);
  return s.rearOLD/2-6.5-(kit?.spacing??3.35)*(kit?.cogs??gravelCogs).indexOf(teeth);
}
// A turned inner lip and a ground bevel around each tooth catch separate
// highlights. Keep the tooth pitch, tip diameter and chain plane unchanged.
function machinedCog(center,teeth,bore,phase){
  const radius=pitchRadius(teeth),count=teeth*5;
  const large=teeth>=45;
  const body=large?[112,124,141]:[207,218,228];
  const polish=large?[196,209,224]:[249,252,255];
  const recess=large?[48,55,66]:[84,96,110];
  // Opposing cuts on the inside and outside of the land produce two
  // distinct planes per sector within the original 1.56 mm cog thickness.
  const relief=[0,.34,.12,.12,.34];
  const profile=[-3.6,-2.8,sprocketToothTip,sprocketToothTip,-2.8];
  const offsets=[0,.18,.36,.64,.82];
  const samples=Array.from({length:count},(_,i)=>{
    const k=i%5;
    const angle=phase+(Math.floor(i/5)+offsets[k])*2*Math.PI/teeth;
    const ray=vec(Math.cos(angle),Math.sin(angle));
    const tip=radius+profile[k];
    const at=(r,z)=>add(center,vec(ray[0]*r,ray[1]*r,z));
    const shoulder=radius-4.6;
    return [at(bore,-.78),at(bore,.15),at(bore+.8,.72-relief[k]),
      at(shoulder-1,.04+relief[k]),at(shoulder,.78),at(tip-.75,(k===2||k===3) ? .48 : .78),
      at(tip,.26),at(tip,-.78)];
  });
  const colors=[recess,polish,body,polish,body,polish,recess,recess];
  for(let i=0;i<count;i++){
    const a=samples[i],b=samples[(i+1)%count];
    const axis=norm(sub(b[0],a[0]));
    for(let k=0;k<a.length;k++){
      const j=(k+1)%a.length;
      const finish={metal:frameMetals[3],axis,polishedCog:k>=1&&k<=5};
      if(k===2){
        // Use the two existing GPU triangles, with a crisp normal for each.
        for(const [p,q,r] of [[a[k],a[j],b[j]],[a[k],b[j],b[k]]]){
          face([p,q,r],norm(cross(sub(q,p),sub(r,p))),body,finish);
        }
      }else{
        const normal=norm(cross(sub(a[j],a[k]),sub(b[k],a[k])));
        face([a[k],a[j],b[j],b[k]],normal,colors[k],finish);
      }
    }
  }
}
const guideTeeth=15,tensionTeeth=19;
function gravelTransmission(front,back,frontTeeth,rearTeeth,phase){
  const mesh=meshTarget??faces;
  const dark=[62,69,79],graphite=[96,104,114];
  const at=(x,y,z)=>vec(back[0]+x,back[1]+y,z);
  const axial=(p,z)=>add(p,vec(0,0,z));
  const axle=at(0,0,0),first=mesh.length;
  const kit=fittedGroup(state),cogs=kit?.cogs??gravelCogs,spacing=kit?.spacing??3.35;
  const inner=cassettePlane(state,cogs.at(-1)),outer=cassettePlane(state,cogs[0]);
  rod(at(0,0,inner),at(0,0,outer+1),12.8,graphite,24);
  for(const [i,t] of cogs.entries()){
    const z=cassettePlane(state,t),p=at(0,0,z),radius=pitchRadius(t);
    const bore=i===0?12:Math.max(12,radius-(t>=28?9:10));
    machinedCog(p,t,bore,phase+i*.09);
    if(bore>12){
      // Swept ribs join each steel ring to the next smaller sprocket.
      const stop=Math.min(bore-1,pitchRadius(cogs[i-1])-5);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3+i*.15;
        const arm=(r,angle,dz)=>at(r*Math.cos(angle),r*Math.sin(angle),z+dz);
        const corners=[arm(stop,a-.13,spacing),arm(bore+1,a+.04,0),
          arm(bore+1,a+.19,0),arm(stop,a+.13,spacing)];
        const normal=norm(cross(sub(corners[1],corners[0]),sub(corners[3],corners[0])));
        face(corners,normal,t>=38?dark:graphite,{metal:frameMetals[1],axis:vec(1,0)});
      }
    }
  }
  for(let i=first;i<mesh.length;i++)Object.assign(mesh[i],{drivePivot:axle,driveRatio:frontTeeth/rearTeeth});
  const r=pitchRadius(rearTeeth),z=back[2];
  const [top,lower]=kit?.pulleys??[guideTeeth,tensionTeeth];
  const guide=at(-r*.65,-r-pitchRadius(top)-6,z);
  const swing=(rearTeeth-cogs[0])/(cogs.at(-1)-cogs[0]);
  const length=kit?.cage??96;
  const dx=kit?length*(-.27+.94*swing-(frontTeeth!==kit.rings[0]? .19:0)):-26+95*swing;
  const tension=add(guide,vec(dx,-Math.sqrt(length**2-dx**2)));
  drawRedXplrDerailleur(back,guide,tension,frontTeeth,kit);
  // Signed radii choose external tangents on the chainring/cassette and
  // internal tangents at the reverse-running upper jockey wheel.
  const wheels=[[front,pitchRadius(frontTeeth)],[back,r],[guide,-pitchRadius(top)],[tension,pitchRadius(lower)]];
  const angles=wheels.map(([p,radius],i)=>{
    const [q,next]=wheels[(i+1)%4],d=sub(q,p);
    return Math.atan2(d[1],d[0])-Math.acos(clamp((radius-next)/Math.hypot(d[0],d[1]),-1,1));
  });
  const spans=[];
  const on=(i,a)=>add(wheels[i][0],mul(vec(Math.cos(a),Math.sin(a)),wheels[i][1]));
  for(let i=0;i<4;i++){
    const j=(i+1)%4,a=angles[i],p=on(i,a),q=on(j,a);
    const sign=Math.sign(wheels[j][1]);
    const sweep=sign*((sign*(angles[j]-a)+Math.PI*4)%(Math.PI*2));
    spans.push([Math.hypot(...sub(q,p)),t=>mix(p,q,t)],
      [sweep*wheels[j][1],t=>on(j,a+sweep*t)]);
  }
  return spans;
}
// Photo-referenced RED XPLR E1 housing. The upper/lower pulley centers stay
// shared by the rotating discs, stationary cage and chain tangents.
function drawRedXplrDerailleur(back,guide,tension,frontTeeth,kit=null){
  const mesh=meshTarget??faces;
  const alloy=[196,203,209],machined=[223,228,231],edge=[123,132,141];
  const housing=[44,47,52],black=[26,29,33],carbon=[39,42,46],carbonEdge=[65,69,73];
  const at=(x,y,z)=>vec(back[0]+x,back[1]+y,z);
  const axial=(p,z)=>add(p,vec(0,0,z));
  const offset=(p,x,y)=>add(p,vec(x,y,0));
  const polished={metal:frameMetals[3],axis:vec(0,1)};
  // Chamfered planar profiles, split into convex panels to leave real apertures.
  function plate(points,centerZ,depth,color,bevel=1,finish=null){
    const cx=points.reduce((a,p)=>a+p[0],0)/points.length;
    const cy=points.reduce((a,p)=>a+p[1],0)/points.length;
    const area=points.reduce((a,p,i)=>a+p[0]*points[(i+1)%points.length][1]-p[1]*points[(i+1)%points.length][0],0);
    if(area<0)points=[...points].reverse();
    const b=Math.min(depth*.42,bevel),max=Math.max(...points.map(p=>Math.hypot(p[0]-cx,p[1]-cy)),1);
    const inset=Math.max(.77,1-bevel/max);
    const layers=[[-depth/2,inset],[-depth/2+b,1],[depth/2-b,1],[depth/2,inset]]
      .map(([z,scale])=>points.map(p=>vec(cx+(p[0]-cx)*scale,cy+(p[1]-cy)*scale,centerZ+z)));
    // Ear clipping keeps the shallow notches in the sculpted profiles open.
    const remaining=points.map((_,i)=>i),triangles=[];
    const turn=(a,b,c)=>cross(sub(b,a),sub(c,a))[2];
    while(remaining.length>3){
      let cut=false;
      for(let k=0;k<remaining.length;k++){
        const a=remaining[(k+remaining.length-1)%remaining.length],b=remaining[k],c=remaining[(k+1)%remaining.length];
        if(turn(points[a],points[b],points[c])<=1e-7)continue;
        if(remaining.some(j=>j!==a&&j!==b&&j!==c&&
          turn(points[a],points[b],points[j])>1e-7&&turn(points[b],points[c],points[j])>1e-7&&
          turn(points[c],points[a],points[j])>1e-7))continue;
        triangles.push([a,b,c]);remaining.splice(k,1);cut=true;break;
      }
      if(!cut)break;
    }
    if(remaining.length===3)triangles.push(remaining);
    for(const tri of triangles){
      face([...tri].reverse().map(i=>layers[0][i]),vec(0,0,-1),color,finish);
      face(tri.map(i=>layers[3][i]),vec(0,0,1),color,finish);
    }
    for(let k=0;k<3;k++)for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length;
      const q=[layers[k][i],layers[k][j],layers[k+1][j],layers[k+1][i]];
      face(q,norm(cross(sub(q[1],q[0]),sub(q[3],q[0]))),k===1?mul(color,.79):finish?.cage?edge:color,finish);
    }
  }
  const profile=(p,outline,z,depth,color,bevel=1,finish=null)=>
    plate(outline.map(([x,y])=>offset(p,x,y)),z,depth,color,bevel,finish);
  function ring(p,outer,inner,lo,hi,color,finish=null,sides=28){
    const v=(i,r,z)=>add(p,vec(r*Math.cos(i*2*Math.PI/sides),r*Math.sin(i*2*Math.PI/sides),z));
    for(let i=0;i<sides;i++){
      const j=i+1,theta=(i+.5)*2*Math.PI/sides,normal=vec(Math.cos(theta),Math.sin(theta));
      face([v(i,inner,hi),v(i,outer,hi),v(j,outer,hi),v(j,inner,hi)],vec(0,0,1),color,finish);
      face([v(i,inner,lo),v(j,inner,lo),v(j,outer,lo),v(i,outer,lo)],vec(0,0,-1),color,finish);
      face([v(i,outer,lo),v(j,outer,lo),v(j,outer,hi),v(i,outer,hi)],normal,color,finish);
      face([v(i,inner,lo),v(i,inner,hi),v(j,inner,hi),v(j,inner,lo)],mul(normal,-1),mul(color,.7));
    }
  }
  // Flat, chamfered linkage with a rectangular cross section in 3D.
  function beam(a,b,widthA,widthB,depth,color,finish=null){
    const dir=norm(sub(b,a)),side=norm(cross(vec(0,0,1),dir)),up=cross(dir,side);
    const section=(p,w)=>{
      const hw=w/2,hd=depth/2,c=Math.min(1.3,hw*.3,hd*.45);
      return [[-hw+c,-hd],[hw-c,-hd],[hw,-hd+c],[hw,hd-c],
        [hw-c,hd],[-hw+c,hd],[-hw,hd-c],[-hw,-hd+c]]
        .map(([x,y])=>add(p,add(mul(side,x),mul(up,y))));
    };
    const p=section(a,widthA),q=section(b,widthB);
    face([...p].reverse(),mul(dir,-1),color,finish);
    face(q,dir,color,finish);
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length,quad=[p[i],p[j],q[j],q[i]];
      face(quad,norm(cross(sub(quad[1],quad[0]),sub(quad[3],quad[0]))),color,finish);
    }
  }
  function bolt(p,r,w){
    rod(axial(p,-w),axial(p,w),r,housing,20);
    ring(p,r*.83,r*.46,w,w+1.1,alloy,{...polished,cage:true},24);
    rod(axial(p,w-.1),axial(p,w+.15),r*.41,black,6);
  }
  // Dished black alloy discs under a separate narrow composite tooth ring.
  function pulley(center,teeth,direction){
    const first=mesh.length,r=pitchRadius(teeth),bore=r-6;
    const outline=[-3.8,-3.3,-1.5,1.9,2.3,1.9,-1.5,-3.3];
    const count=teeth*outline.length;
    const polar=(a,r,z)=>add(center,vec(r*Math.cos(a),r*Math.sin(a),z));
    const tooth=(i,dz)=>polar(i*2*Math.PI/count,r+outline[i%outline.length],dz);
    const root=(i,dz)=>polar(i*2*Math.PI/count,bore,dz);
    for(let i=0;i<count;i++){
      const j=i+1,lo=-1.3,hi=1.3;
      face([root(i,hi),tooth(i,hi),tooth(j,hi),root(j,hi)],vec(0,0,1),housing);
      face([root(i,lo),root(j,lo),tooth(j,lo),tooth(i,lo)],vec(0,0,-1),housing);
      const q=[tooth(i,lo),tooth(j,lo),tooth(j,hi),tooth(i,hi)];
      face(q,norm(cross(sub(q[1],q[0]),sub(q[3],q[0]))),carbonEdge);
    }
    const steps=meshTarget?64:40;
    const contour=[[7,3.4,edge],[10,3.4,machined],[10.6,2.8,black],[12,2.8,edge],
      [12.8,2,carbon],[bore-3,1.25,housing],[bore-1,1.9,edge],[bore+.35,1.3,carbon]];
    for(let i=0;i<steps;i++){
      const a=i*2*Math.PI/steps,b=(i+1)*2*Math.PI/steps;
      for(const sign of [-1,1]){
        for(let k=1;k<contour.length;k++){
          const [r0,h0]=contour[k-1],[r1,h1,tint]=contour[k];
          const q=[polar(a,r0,h0*sign),polar(a,r1,h1*sign),polar(b,r1,h1*sign),polar(b,r0,h0*sign)];
          const n=norm(cross(sub(q[1],q[0]),sub(q[3],q[0])));
          face(q,mul(n,sign),tint,k===4||k===5?{...polished,cage:true}:polished);
        }
      }
      if(i%2===0){
        const q=[polar(a,13,2.04),polar(b,15.8,1.98),polar(b+.055,15.8,1.98),polar(a+.13,13,2.04)];
        face(q,vec(0,0,1),edge,polished);
      }
    }
    rod(axial(center,-3.55),axial(center,3.55),7.5,black,20);
    for(let i=first;i<mesh.length;i++)Object.assign(mesh[i],{drivePivot:center,driveRatio:direction*frontTeeth/teeth});
  }
  if(kit){
    // Compact hanger-mounted linkages and stock-size pulleys, separate from
    // the SRAM full-mount housing and oversized aftermarket cage below.
    const grx=kit.model==='grx',ultra=kit.model==='ultra',trim=kit.trim;
    const mount=state.rearOLD/2+5,eye=at(0,0,mount),pivot=at(-8,-25,mount+3);
    const knuckle=add(guide,vec(grx?-21:-14,grx?6:11,15));
    beam(eye,pivot,19,13,6,edge,polished);
    bolt(eye,11,4);
    const upper=add(pivot,vec(-9,-12,6));
    const cover=grx?[[-21,12],[-6,17],[13,14],[20,4],[15,-17],[-10,-22],[-24,-8]]:
      [[-18,8],[-3,15],[12,11],[17,-4],[8,-14],[-12,-12],[-20,-3]];
    profile(upper,cover,upper[2],19,kit.crank,2.6,polished);
    bolt(axial(pivot,12),7,3);
    for(const side of [-1,1]){
      const a=add(upper,vec(12*side,-5,7)),b=add(knuckle,vec(11*side,4,6));
      beam(a,b,9,12,6,side===1?trim:carbonEdge,polished);
      bolt(axial(a,3),4.6,1.4);bolt(axial(b,3),4.6,1.4);
    }
    if(ultra){
      const pack=add(upper,vec(-18,8,1));
      profile(pack,[[-13,13],[8,16],[16,-5],[6,-22],[-12,-16]],pack[2],18,black,2);
      beam(axial(pack,10),add(pack,vec(-2,-13,10)),4,3,1,trim,polished);
    }
    rod(axial(knuckle,-6),axial(knuckle,8),grx?18:14,housing,28);
    ring(knuckle,grx?15:12,9,8,9.5,trim,polished);
    bolt(axial(knuckle,10),6,2);
    const axis=norm(sub(tension,guide)),across=vec(-axis[1],axis[0]);
    for(const sign of [-1,1]){
      const g=axial(guide,sign*6),t=axial(tension,sign*6);
      beam(g,vec(...knuckle.slice(0,2),g[2]),17,19,4,carbon,polished);
      for(const side of [-1,1]){
        const mid=add(mix(g,t,.53),mul(across,side*(grx?11:ultra?9:7)));
        beam(g,mid,10,grx?10:6,3,kit.crank,polished);
        beam(mid,t,grx?10:6,10,3,kit.crank,polished);
      }
      bolt(g,7,2.5);bolt(t,7,2.5);
    }
    for(const [p,n,dir] of [[guide,kit.pulleys[0],-1],[tension,kit.pulleys[1],1]]){
      const start=mesh.length,r=pitchRadius(n)-6;
      sprocket(p,n,r,0,false,1.1,carbonEdge);
      ring(p,r+.3,grx?5:r-3,-1.4,1.4,black);
      if(!grx)for(let i=0;i<5;i++){
        const a=i*2*Math.PI/5;
        beam(p,add(p,vec(r*Math.cos(a),r*Math.sin(a))),5,3,2.4,housing);
      }
      ring(p,7,3,-2.5,2.5,trim,polished);
      for(let i=start;i<mesh.length;i++)Object.assign(mesh[i],{drivePivot:p,driveRatio:dir*frontTeeth/n});
    }
    return;
  }
  pulley(guide,guideTeeth,-1);
  pulley(tension,tensionTeeth,1);
  // The Full Mount clamps directly around the drive-side axle. Its two ears
  // and exposed concentric steel collars are visible from oblique views.
  const mount=state.rearOLD/2,eye=at(0,0,mount+9),inside=at(0,0,mount-6);
  ring(inside,13.8,6,-2.8,2.8,housing);
  ring(eye,15.3,7,-3.4,3.4,alloy,polished);
  ring(eye,11.6,5.4,3.4,4.8,black);
  ring(eye,9.3,5,4.8,5.6,edge,polished);
  ring(eye,11.8,8.6,-9,-6.5,[145,46,39],polished);
  rod(axial(eye,4.6),axial(eye,4.9),4.7,black,6);
  // Slate-black motor base and shaped silver outer mounting yoke.
  const upper=at(-5,-42,mount+11);
  beam(axial(inside,1),at(-4,-33,mount-1),23,24,6,housing);
  profile(eye,[[-14,-5],[-9,-12],[-14,-37],[-10,-50],[8,-49],[13,-35],[10,-13],[14,-5]],
    eye[2],7.2,alloy,1.6,polished);
  profile(eye,[[-8,-8],[-4,-17],[-7,-25],[5,-27],[8,-16],[8,-8]],eye[2]+4.2,1.2,black,.6);
  profile(upper,[[-12,15],[5,16],[13,9],[11,-13],[2,-18],[-13,-13]],upper[2],19,housing,2.2);
  // The silver face continues down the mount alongside the inset gearbox.
  profile(eye,[[3,-25],[12,-26],[13,-37],[10,-53],[-1,-54],[-5,-44],[-1,-36]],
    upper[2]+10,2.4,alloy,1.0,polished);
  // Removable AXS pack, seam, snap latch, and recessed status button.
  const battery=at(21,-39,mount+3);
  const pack=[[-14,16],[-3,20],[16,16],[22,8],[19,-19],[7,-25],[-14,-22],[-19,-13]];
  profile(battery,pack,battery[2],20,black,2.4);
  profile(battery,[[-13,13],[9,15],[17,8],[14,-16],[4,-19],[-12,-16]],battery[2]+10.6,1.2,housing,.8);
  profile(battery,[[-17,-13],[-12,-15],[16,-19],[18,-22],[7,-25],[-14,-22]],battery[2],20.8,[60,64,68],.8);
  profile(battery,[[0,1],[8,1],[9,-5],[0,-6]],battery[2]+11.5,1.2,black,.55);
  rod(axial(offset(battery,-6,-2),11.1),axial(offset(battery,-6,-2),12),1.6,[116,167,72],12);
  // This large off-axis clutch is separate from the upper guide pulley.
  // The diagonal carbon cage pivots here and leaves the lower disc exposed.
  const clutch=add(guide,vec(-30,-9,15));
  const cageDir=norm(vec(tension[0]-clutch[0],tension[1]-clutch[1]));
  const cageAcross=vec(-cageDir[1],cageDir[0]);
  const local=(p,u,v,z=0)=>add(add(add(p,mul(cageDir,u)),mul(cageAcross,v)),vec(0,0,z));
  const motor=local(clutch,-11,0);
  const motorProfile=[[-20,-9],[-20,7],[-15,14],[-9,18],[3,20],[12,17],[18,10],[20,1],[17,-9],[11,-16],[2,-20],[-9,-18]]
    .map(([u,v])=>local(motor,u,v));
  plate(motorProfile,motor[2],22,housing,3.1);
  plate([[-15,-10],[-16,8],[-7,15],[6,15],[14,5],[12,-10],[3,-13]].map(([u,v])=>local(motor,u,v)),
    motor[2]+11.7,2.6,black,1.2);
  // The exposed upper and lower silver links form a visible open parallelogram.
  const line=norm(vec(clutch[0]-upper[0],clutch[1]-upper[1]));
  const crossLine=vec(-line[1],line[0]);
  for(const sign of [-1,1]){
    const a=add(upper,mul(crossLine,sign*10)),b=add(local(clutch,-12,0),mul(crossLine,sign*11));
    const shoulder=mix(a,b,.64);
    beam(axial(a,5),axial(shoulder,5),8,14,7.5,alloy,polished);
    beam(axial(shoulder,5),axial(b,5),14,10,7.5,alloy,polished);
    beam(axial(a,-9),axial(b,-9),8,9,5,black);
    rod(axial(a,8.5),axial(a,9.4),3.4,black,16);
    rod(axial(b,8.5),axial(b,9.4),3.8,housing,16);
  }
  // A swept drive-side spine and open triangular guard wrap the lower disc.
  // Work in cage coordinates so the guard follows the actual gear selection.
  const along=norm(sub(tension,guide)),across=vec(-along[1],along[0]);
  const cage=(u,v,z)=>add(axial(tension,z),add(mul(along,u),mul(across,v)));
  for(const sign of [-1,1]){
    const z=sign*7.2;
    const panel=(outline,depth=4.5,bevel=1.1)=>{
      plate(outline.map(([u,v])=>cage(u,v,z)),guide[2]+z,depth,[50,53,60],bevel,{...polished,cage:true});
    };
    const g=axial(guide,z),t=axial(tension,z);
    beam(vec(clutch[0],clutch[1],g[2]),g,19,16,4.5,carbon,polished);
    panel([[-95,-8],[-102,0],[-98,10],[-83,17],[-55,22],[-25,24],[26,24],
      [33,21],[34,13],[8,6],[5,0],[-7,-2],[-15,2],[-25,3],[-53,1],[-78,-4]]);
    panel([[-26,4],[-18,-1],[12,-42],[16,-45],[20,-44],[25,-37],[37,-9],
      [43,1],[37,19],[30,22],[24,14],[33,-1],[16,-34],[6,-6],[4,2],[-6,6]]);
    bolt(g,7.8,2.8);
    bolt(t,7.6,2.9);
    if(sign>0){
      // High-contrast type on the flat face, clear of the rotating bearings.
      const panel=[cage(26,12,9.51),cage(-68,7,9.51),cage(-68,16,9.51),cage(26,21,9.51)];
      face(panel,vec(0,0,1),machined);
      mesh.at(-1).cockpitFinish='cageMark';
      mesh.at(-1).cockpitUV=[[0,0],[1,0],[1,1],[0,1]];
      bolt(cage(-76,9,z),3.35,2.5);
    }
  }
  bolt(axial(clutch,12.5),11,2.9);
  // Small engraved-style RED and XPLR identifiers, drawn in the actual mesh.
  const glyphs={R:[[0,0,0,5],[0,0,3,0],[3,0,3,2],[3,2,0,2],[1.5,2,3,5]],
    E:[[0,0,0,5],[0,0,3,0],[0,2.5,2.5,2.5],[0,5,3,5]],
    D:[[0,0,0,5],[0,0,2.4,0],[2.4,0,3,1],[3,1,3,4],[3,4,2.4,5],[2.4,5,0,5]],
    X:[[0,0,3,5],[3,0,0,5]],P:[[0,0,0,5],[0,0,3,0],[3,0,3,2.5],[3,2.5,0,2.5]],
    L:[[0,0,0,5],[0,5,3,5]]};
  function lettering(word,origin,axis,down,scale,color){
    for(const [i,char] of [...word].entries())for(const [x1,y1,x2,y2] of glyphs[char]){
      const p=(x,y)=>add(origin,add(mul(axis,(i*4+x)*scale),mul(down,y*scale)));
      const a=p(x1,y1),b=p(x2,y2),w=mul(norm(cross(vec(0,0,1),sub(b,a))),scale*.32);
      face([add(a,w),add(b,w),sub(b,w),sub(a,w)],vec(0,0,1),color);
    }
  }
  lettering('RED',at(9,-31,upper[2]+11.22),vec(0,-1),vec(-1,0),1.35,black);
  lettering('XPLR',local(motor,-11,3,13.1),cageDir,mul(cageAcross,-1),.68,edge);
}
function sprocket(center,teeth,bore,phase,anodize=false,ringHalfThickness=stockRingHalfThickness,cogFinish=null) {
  const radius=pitchRadius(teeth);
  const finish=componentAnodizing();
  const model=anodize?crankModel(state):null;
  const dedicated=anodize&&model!=='custom';
  const metal=dedicated?(model==='sg75'?[195,202,206]:[41,44,49]):anodize?finish.body:cogFinish??[158,166,169];
  const edges=dedicated?mul(metal,.64):anodize?finish.edge:cogFinish?mul(cogFinish,.66):[111,122,127];
  if(anodize&&model==='sg75'&&activeBikePreset==='laser'){
    // Polished aerodynamic web behind the five forged arms.
    crankTurn(center,[[13,-1],[bore+1,-1],[bore+1,1],[13,1]],[185,192,203],frameMetals[3],96);
  }
  const style=anodize&&!fittedGroup(state)?state.chainringStyle:0;
  const toothProfile=[-3.6,sprocketToothTip,sprocketToothTip,-3.6];
  const rings=[-ringHalfThickness,ringHalfThickness].map(z=>Array.from({length:teeth*4},(_,i)=>{
    const angle=phase+i*2*Math.PI/(teeth*4);
    const direction=vec(Math.cos(angle),Math.sin(angle));
    const outer=add(center,add(mul(direction,radius+toothProfile[i%4]),vec(0,0,z)));
    // Vintage rings open out between the five existing spider arms.
    const lobe=(1+Math.cos(5*(angle-trackCrankAngle())))/2;
    const innerRadius=style===2?bore+Math.max(0,radius-bore-14)*lobe**1.5:bore;
    const inner=add(center,add(mul(direction,innerRadius),vec(0,0,z)));
    return {outer,inner};
  }));
  const [back,front]=rings;
  const facets=anodize&&!dedicated&&style!==2?machinedRingFace(center,teeth,bore,radius,phase,metal,ringHalfThickness):null;
  for(let i=0;i<front.length;i++){
    const j=(i+1)%front.length;
    const radialCuts=facets?5:1;
    for(let k=0;k<radialCuts;k++){
      const a=k/radialCuts,b=(k+1)/radialCuts;
      const quad=ring=>[mix(ring[i].inner,ring[i].outer,a),mix(ring[i].inner,ring[i].outer,b),
        mix(ring[j].inner,ring[j].outer,b),mix(ring[j].inner,ring[j].outer,a)];
      if(!facets)face(quad(front),vec(0,0,1),metal,cogFinish||dedicated?{metal:frameMetals[1],axis:vec(1,0)}:null);
      face(quad(back).reverse(),vec(0,0,-1),metal);
    }
    if(facets){
      face([front[i].inner,facets[i].inner,facets[j].inner,front[j].inner],vec(0,0,1),metal);
      face([facets[i].outer,front[i].outer,front[j].outer,facets[j].outer],vec(0,0,1),metal);
    }
    const edge=[front[i].outer,back[i].outer,back[j].outer,front[j].outer];
    face(edge,norm(sub(mix(edge[0],edge[3],.5),center)),edges);
    const inner=[front[i].inner,front[j].inner,back[j].inner,back[i].inner];
    face(inner,norm(sub(center,mix(inner[0],inner[1],.5))),edges);
  }
}
// Fixed motor and moving guide plates sit above the two road chainrings.
function frontDerailleur(bb,s){
  const r=pitchRadius(s.chainring),angle=radians(s.seat);
  const at=(x,y,z)=>add(bb,vec(x,y,z));
  const mount=y=>at(-y/Math.tan(angle),y,0);
  const height=r+30;
  rod(mount(height-6),mount(height+6),s.tube/2+2,s.kit.crank,28);
  const motor=add(mount(height),vec(0,0,27));
  rod(mount(height),motor,8,s.kit.crank,16);
  crankLoft(motor,-.22,[[-20,8,-1,7],[-12,14,0,11],[8,13,0,12],[17,6,1,8]],s.kit.crank,paintSheen);
  for(const side of [-1,1]){
    const blade=at(-26,r+5,s.activeLine+side*5);
    rod(add(motor,vec(side*7,0,6)),blade,3.7,s.kit.crank,14);
    crankLoft(blade,.24,[[-38,3,0,1,-7],[-26,6,0,1,-3],[-9,7,0,1],[11,6,0,1],[26,3,0,1,-2]],
      s.kit.trim,frameMetals[3]);
  }
}
function trackDrive(bb,rear,frontTeeth,rearTeeth,timing=false){
  const gravel=!timing&&gravelDrive(state);
  const s=driveSettings(state);
  if(gravel)rearTeeth=s.gravelCog;
  drawDriveAssembly(timing?'timing':'drive',[gravel,state.rearOLD,...bb,...rear,frontTeeth,rearTeeth,s.frontChainline,s.activeTeeth,
    s.rearChainline,s.chainringThickness,s.chainringStyle,crankModel(state),activeBikePreset==='laser',state.anodizedColor,...componentColor('chain')],
    ()=>trackDriveMesh(bb,rear,frontTeeth,rearTeeth,timing,gravel));
}
function trackDriveMesh(bb,rear,frontTeeth,rearTeeth,timing,gravel){
  const s=driveSettings(state),kit=timing?null:s.kit;
  if(kit){frontTeeth=s.activeTeeth;rearTeeth=s.gravelCog;}
  const front=add(bb,vec(0,0,timing?-stockChainline:s.activeLine??s.frontChainline));
  const back=add(rear,vec(0,0,timing?-stockChainline:gravel?cassettePlane(state,rearTeeth):state.rearChainline));
  const frontRadius=pitchRadius(frontTeeth), rearRadius=pitchRadius(rearTeeth);
  const delta=sub(back,front), distance=Math.hypot(delta[0],delta[1]);
  const angle=Math.atan2(delta[1],delta[0]);
  const tangentAngle=Math.acos((frontRadius-rearRadius)/distance);
  const upper=angle-tangentAngle, lower=angle+tangentAngle;
  const arcPoint=(center,radius,angle)=>add(center,vec(radius*Math.cos(angle),radius*Math.sin(angle)));
  const frontUpper=arcPoint(front,frontRadius,upper), rearUpper=arcPoint(back,rearRadius,upper);
  const frontLower=arcPoint(front,frontRadius,lower), rearLower=arcPoint(back,rearRadius,lower);
  const mesh=meshTarget??faces;
  const ringFirst=mesh.length;
  if(kit?.rings.length===2){
    sprocket(add(bb,vec(0,0,s.frontChainline)),kit.rings[0],crankBore(kit.rings[0],kit.model),upper,true,1);
    sprocket(add(bb,vec(0,0,s.frontChainline-7.6)),kit.rings[1],kit.model==='ultra'?41:51,upper,false,1,[92,99,107]);
  }else sprocket(front,frontTeeth,timing?17:crankBore(frontTeeth,crankModel(state)),upper,!timing,
    timing?stockRingHalfThickness:s.chainringThickness/2);
  for(let i=ringFirst;i<mesh.length;i++)mesh[i].drivePivot=bb;
  let spans;
  if(gravel){
    spans=gravelTransmission(front,back,frontTeeth,rearTeeth,upper);
  }else{
    const cogFirst=mesh.length;
    sprocket(back,rearTeeth,12,upper);
    for(let i=cogFirst;i<mesh.length;i++){
      mesh[i].drivePivot=rear;
      mesh[i].driveRatio=frontTeeth/rearTeeth;
    }
    const straight=Math.hypot(...sub(rearUpper,frontUpper));
    const rearArc=2*tangentAngle*rearRadius;
    const frontArc=(2*Math.PI-2*tangentAngle)*frontRadius;
    spans=[
      [straight,t=>mix(frontUpper,rearUpper,t)],
      [rearArc,t=>arcPoint(back,rearRadius,upper+2*tangentAngle*t)],
      [straight,t=>mix(rearLower,frontLower,t)],
      [frontArc,t=>arcPoint(front,frontRadius,lower+(2*Math.PI-2*tangentAngle)*t)]
    ];
  }
  const length=spans.reduce((total,[distance])=>total+distance,0);
  const linkCount=2*Math.round(length/(2*chainPitch));
  function linkPoint(distance){
    distance=((distance%length)+length)%length;
    for(const [spanLength,point] of spans){
      if(distance<=spanLength)return point(distance/spanLength);
      distance-=spanLength;
    }
    return frontUpper;
  }
  const pins=Array.from({length:linkCount},(_,i)=>linkPoint(i*length/linkCount));
  if(renderingPresetThumbnail){
    const color=renderingPublishedBuild?paint.chain:'#202321';
    for(const [i,a] of pins.entries())segments.push({a,b:pins[(i+1)%pins.length],color});
    return;
  }
  const chainColor=componentColor('chain');
  const innerColor=gravel?mul(chainColor,.7):shadeComponent(chainColor,[174,123,44],[228,182,77]);
  const pinColor=gravel?mul(chainColor,.58):shadeComponent(chainColor,[194,150,64],[228,182,77]);
  for(let i=0;i<linkCount;i++){
    const first=mesh.length;
    const a=pins[i], b=pins[(i+1)%linkCount];
    const outer=i%2===0;
    const linkColor=outer?chainColor:innerColor;
    const halfWidth=gravel?(outer?2.1:1.45):(outer?4.5:3.1);
    for(const side of [-1,1]){
      const offset=vec(0,0,halfWidth*side);
      tube([a,mix(a,b,.32),mix(a,b,.68),b].map(p=>add(p,offset)),
        j=>j===0||j===3?3.9:2.8,linkColor,6,0,2*Math.PI,gravel?.15:.34,frameMetals[1]);
    }
    const pin=gravel?2.55:5;
    rod(add(a,vec(0,0,-pin)),add(a,vec(0,0,pin)),gravel?1.8:2.5,pinColor,8);
    const link={a,b,index:i,spacing:length/linkCount,frontTeeth,linkPoint};
    for(let j=first;j<mesh.length;j++)mesh[j].chainLink=link;
  }
}
const treadPatterns={
  2:{spacing:13,height:.8,rows:[[-.53,.25,.25,.15,.28],[0,0,.28,.20,.36],[.53,.25,.25,.15,-.28]]},
  3:{spacing:23,height:1.3,rows:[[-.43,0,.28,.36,.7],[.43,0,.28,.36,-.7]]},
  4:{spacing:23,height:2,rows:[[-.72,.42,.27,.22,.25],[0,0,.34,.31,0],[.72,.42,.27,.22,-.25]]},
  5:{spacing:31,height:3.6,rows:[[-.83,.48,.32,.25,.22],[-.23,0,.32,.22,-.34],[.23,.25,.32,.22,.34],[.83,.48,.32,.25,-.22]]}
};
function wheel(center,rim,tire,depth,hubHalfWidth=53,tread=1,style=0,steers=false){
  const cassette=!steers&&gravelDrive(state);
  const draw=()=>wheelMesh(center,rim,tire,depth,hubHalfWidth,tread,style,cassette);
  drawDriveAssembly(steers?'front-wheel':'rear-wheel',
    [...center,rim,tire,depth,hubHalfWidth,tread,style,cassette,state.anodizedColor,activeBikePreset==='laser'],
    steers?()=>drawSteeringMesh(draw):draw,center);
}
function drawTireTread(center,crown,section,lateralSection,pattern){
  const count=clamp(Math.round(2*Math.PI*(crown+section)/pattern.spacing),32,renderingPresetThumbnail?48:120);
  const pitch=2*Math.PI/count;
  const mesh=meshTarget??faces;
  const first=mesh.length;
  for(let i=0;i<count;i++){
    for(const [row,phase,length,width,skew] of pattern.rows){
      const angle=(i+phase)*pitch;
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
      const ring=lift=>corners.map(([along,across])=>{
        const around=angle+(along*length+across*skew*width)*pitch;
        const lateral=row+across*width;
        const radius=crown+(section+lift)*Math.cos(lateral);
        return add(center,vec(radius*Math.cos(around),radius*Math.sin(around),(lateralSection+lift)*Math.sin(lateral)));
      });
      const base=ring(-.65),top=ring(pattern.height);
      const normal=vec(Math.cos(angle)*Math.cos(row),Math.sin(angle)*Math.cos(row),Math.sin(row));
      face(top,normal,[67,72,68]);
      for(let k=0;k<4;k++){
        const next=(k+1)%4;
        const flank=norm(cross(sub(top[k],base[k]),sub(base[next],base[k])));
        face([base[k],base[next],top[next],top[k]],flank,[47,51,48]);
      }
    }
  }
  for(let i=first;i<mesh.length;i++)mesh[i].wheelPivot=center;
}
function wheelMesh(center,rim,tire,depth,hubHalfWidth,tread,style,cassette=false){
  const bead=rim/2;
  const sides=renderingPresetThumbnail?40:meshTarget?240:56;
  function ring(radius,offset=0){
    return Array.from({length:sides+1},(_,i)=>{
      const angle=2*Math.PI*i/sides;
      return add(center,vec(radius*Math.cos(angle),radius*Math.sin(angle),offset));
    });
  }
  const pattern=treadPatterns[tread];
  const profileHeight=tireProfileHeight(tire),crown=bead+profileHeight*.48;
  const treadHeight=pattern?.height??0;
  const tireSection=profileHeight*.52-treadHeight,lateralSection=tire*.52-treadHeight;
  const mesh=meshTarget??faces;
  const tireFirst=mesh.length;
  tube(ring(crown),tireSection,colors.tire,renderingPresetThumbnail?6:meshTarget?10:8,
    0,2*Math.PI,lateralSection/tireSection);
  if(pattern)drawTireTread(center,crown,tireSection,lateralSection,pattern);
  for(let i=tireFirst;i<mesh.length;i++)mesh[i].wheelSurface='tire';
  if(activeBikePreset==='laser'&&style===1){
    laserDisc(center,bead,tireSection,sides);
    rod(add(center,vec(0,0,-hubHalfWidth)),add(center,vec(0,0,hubHalfWidth)),12,[182,190,201],28);
    return;
  }
  const rimFirst=mesh.length;

  const halfWidth=clamp(tire*.42,10,16);
  const inner=style===1?Math.max(32,bead-depth):bead-depth;
  // Closed carbon cross-section with broad sidewalls and rounded shoulders.
  const profile=[
    [bead+1,-halfWidth*.66],[bead-3,-halfWidth],[bead-9,-halfWidth],
    [inner+7,-halfWidth*.72],[inner+2,-halfWidth*.43],[inner,-halfWidth*.24],
    [inner,halfWidth*.24],[inner+2,halfWidth*.43],[inner+7,halfWidth*.72],
    [bead-9,halfWidth],[bead-3,halfWidth],[bead+1,halfWidth*.66]
  ];
  const rings=profile.map(([radius,offset])=>ring(radius,offset));
  for(let j=0;j<profile.length;j++){
    const k=(j+1)%profile.length;
    const [ra,za]=profile[j], [rb,zb]=profile[k];
    const sidewall=j===2||j===8;
    for(let i=0;i<sides;i++){
      const angle=2*Math.PI*(i+.5)/sides;
      const normal=norm(vec((zb-za)*Math.cos(angle),(zb-za)*Math.sin(angle),ra-rb));
      const shade=sidewall?66+(i%3===0?3:0):j===1||j===9?79:53;
      face([rings[j][i],rings[j][i+1],rings[k][i+1],rings[k][i]],normal,[shade,shade+3,shade+6]);
    }
  }
  for(let i=rimFirst;i<mesh.length;i++)mesh[i].wheelSurface='rim';
  const flangeRadius=36, spokeCircle=flangeRadius-5, flangeOffset=side=>cassette&&side>0?17:28;
  const {edge:hubFinish,body:flangeFinish}=componentAnodizing();
  const hubPoint=(radius,angle,z)=>add(center,vec(radius*Math.cos(angle),radius*Math.sin(angle),z));
  // A Presta-style valve sits between two spoke holes and projects inward from the rim.
  const valveAngle=-7*Math.PI/24;
  const valve=distance=>hubPoint((style===1?bead-8:inner)-distance,valveAngle,
    style===1?halfWidth+1:0);
  const valveFirst=mesh.length;
  rod(valve(-2),valve(4),4.5,[72,76,79],12);
  rod(valve(3),valve(24),2.8,[86,90,93],12);
  rod(valve(23),valve(30),3.1,colors.black,12);
  for(let i=valveFirst;i<mesh.length;i++)mesh[i].wheelPivot=center;
  const hubSections=[-hubHalfWidth,-32,-21,-14,14,21,32,hubHalfWidth].map(z=>add(center,vec(0,0,z)));
  const hubRadii=[9,11,15,12,12,15,11,9];
  tube(hubSections,i=>hubRadii[i],hubFinish,20);
  if(style===1){
    const discFirst=mesh.length;
    for(const side of [-1,1]){
      const skin=[[8,22],[19,21],[19+(inner-19)*.44,halfWidth*.87],[inner-5,halfWidth*.26],[inner+3,halfWidth*.22]];
      const panels=skin.map(([radius,offset])=>ring(radius,offset*side));
      for(let band=0;band<panels.length-1;band++){
        const [ra,za]=skin[band], [rb,zb]=skin[band+1];
        for(let i=0;i<sides;i++){
          const angle=2*Math.PI*(i+.5)/sides;
          const normal=norm(vec((za-zb)*Math.cos(angle),(za-zb)*Math.sin(angle),side*(rb-ra)));
          const shade=band===0?49:band===3?53:38;
          const grain=(i%4===0?2:0);
          face([panels[band][i],panels[band+1][i],panels[band+1][i+1],panels[band][i+1]],
            normal,[shade+grain,shade+3+grain,shade+7+grain]);
        }
      }
    }
    for(let i=discFirst;i<mesh.length;i++)mesh[i].wheelSurface='rim';
    return;
  }
  if(style>=3){
    const first=mesh.length,span=inner-12;
    const breadth=[1,.80,.69,.60][style-3]*clamp(span/240,.45,1.12);
    const stations=[0,.06,.13,.24,.42,.62,.80,.90,.96,1.02];
    const widths=[28,34,37,35,31,28,26,27,30,32];
    for(let spoke=0;spoke<style;spoke++){
      const theta=Math.PI/2+spoke*2*Math.PI/style;
      const points=stations.map(t=>hubPoint(12+span*t,theta+.048*t*t,0));
      // The default cross-section basis keeps the wide dimension in the wheel plane.
      tube(points,i=>widths[i]*breadth,[55,60,66],renderingPresetThumbnail?12:32,
        0,2*Math.PI,.32);
    }
    for(let i=first;i<mesh.length;i++){
      mesh[i].wheelPivot=center;
      mesh[i].wheelSurface='rim';
    }
    return;
  }
  for(const side of [-1,1]){
    // Turn the hub flange from a single closed profile. The bevels stay
    // inside the original flange and leave the spoke seats at +3.5 mm.
    const profile=[[10,-3.5],[flangeRadius-1.7,-3.5],[flangeRadius,-2],
      [flangeRadius,2],[flangeRadius-1.7,3.5],[28,3.5],[26,2.1],[16,3.5],[10,3.5]];
    const bands=profile.map(([r,z])=>Array.from({length:32},(_,i)=>
      hubPoint(r,Math.PI*i/16,side*(flangeOffset(side)+z))));
    for(let k=0;k<bands.length;k++){
      const a=bands[k],b=bands[(k+1)%bands.length];
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        const normal=norm(mul(cross(sub(b[i],a[i]),sub(a[j],a[i])),-side));
        face([a[i],b[i],b[j],a[j]],normal,k===5||k===8?hubFinish:flangeFinish);
      }
    }
  }
  for(let i=0;i<24;i++){
    const side=i%2?1:-1;
    const angle=i*Math.PI/12;
    const lace=Math.floor(i/2)%2?1:-1;
    const flangeAngle=angle+lace*Math.PI/7;
    const start=hubPoint(spokeCircle,flangeAngle,side*(flangeOffset(side)+3.5));
    const dest=hubPoint(inner,angle,0);
    if(!meshTarget){
      for(let j=0;j<8;j++){
        segments.push({a:mix(start,dest,j/8),b:mix(start,dest,(j+1)/8),color:colors.spoke,wheelPivot:center});
      }
    }
    const nippleFirst=mesh.length;
    rod(start,add(start,vec(0,0,side*1.4)),1.65,colors.rim,8);
    for(let j=nippleFirst;j<mesh.length;j++)mesh[j].wheelPivot=center;
  }
}
function tubeAngleGroups(head,top,down,seat,{chainStay,seatStay},stayMount,wishboneStem,rightBranch,mastOnly=false,raisedStay=false){
  const ray=({a,b,points},end)=>norm(end==='a'?sub(points?.[1]??b,a):sub(points?.at(-2)??a,b));
  const upperStay=wishboneStem??seatStay;
  const sections=[
    ['Head tube',mix(head.a,head.b,.50),[
      ['Head / top',ray(head,'b'),ray(top,'b')],
      ['Head / down',ray(head,'a'),ray(down,'b')]
    ]],
    [rightBranch&&!stayMount&&!raisedStay?'Left seat stay mount':'Seat cluster',top.a,[
      [mastOnly?'Seat mast / top':'Seat tube / top',ray(seat,mastOnly?'a':'b'),ray(top,'a')],
      ...(stayMount||mastOnly||raisedStay?[]:[
        ['Seat tube / seat stay',ray(seat,'b'),ray(upperStay,'a')],
        ['Top / seat stay',ray(top,'a'),ray(upperStay,'a')]
      ])
    ]],
    ...(raisedStay?[[rightBranch?'Left raised seat stay mount':'Raised seat stay mount',upperStay.a,[
      ['Seat mast / seat stay',ray(seat,'b'),ray(upperStay,'a')]
    ]]]:[]),
    ...(stayMount?[[rightBranch?'Left top-tube stay mount':'Top-tube stay mount',upperStay.a,[
      ['Top / seat stay',ray(top,'a'),ray(upperStay,'a')]
    ]]]:[]),
    ...(rightBranch?[[stayMount?'Right top-tube stay mount':'Right seat stay mount',rightBranch.seatStay.a,[
      [stayMount?'Top / seat stay':'Seat tube / seat stay',stayMount?ray(top,'a'):ray(seat,'b'),ray(rightBranch.seatStay,'a')]
    ]]]:[]),
    ['Bottom bracket',down.a,[
      ['Down / chainstay',ray(down,'a'),ray(chainStay,'a')],
      ...(mastOnly?[]:[['Down / seat tube',ray(down,'a'),ray(seat,'a')],
        ['Seat tube / chainstay',ray(seat,'a'),ray(chainStay,'a')]])
    ]],
    [rightBranch?'Left rear dropout':'Rear dropouts',mix(chainStay.b,seatStay.b,.50),[
      ['Chainstay / seat stay',ray(chainStay,'b'),ray(seatStay,'b')]
    ]],
    ...(rightBranch?[['Right rear dropout',mix(rightBranch.chainStay.b,rightBranch.seatStay.b,.50),[
      ['Chainstay / seat stay',ray(rightBranch.chainStay,'b'),ray(rightBranch.seatStay,'b')]
    ]]]:[])
  ];
  return sections.map(([title,anchor,pairs])=>({
    title,anchor,
    rows:pairs.map(([label,a,b])=>[label,(Math.acos(clamp(dot(a,b),-1,1))*180/Math.PI).toFixed(1)+'°'])
  }));
}
function tubeStation(points,distance){
  for(let i=1;i<points.length;i++){
    const length=Math.hypot(...sub(points[i],points[i-1]));
    if(distance<=length)return mix(points[i-1],points[i],clamp(distance/length,0,1));
    distance-=length;
  }
  return points.at(-1);
}
function bendRearStay(stay,side,rear,rim,tire){
  const path=stay.points??[stay.a,stay.b];
  const from=path.at(-2), to=path.at(-1);
  const profileHeight=tireProfileHeight(tire);
  const tireCenter=rim/2+profileHeight*.48;
  const radialClearance=profileHeight*.52+stay.r+5,lateralClearance=tire*.52+stay.r+5;
  let bent=false;
  const curve=Array.from({length:33},(_,i)=>{
    const t=i/32;
    const point=mix(from,to,t);
    const radial=Math.hypot(point[0]-rear[0],point[1]-rear[1]);
    const gap=lateralClearance*Math.sqrt(Math.max(0,1-((radial-tireCenter)/radialClearance)**2));
    // Preserve the joint positions and ease the bend in and out near each end.
    const ease=clamp(Math.min(t,1-t)*12,0,1);
    const deflection=Math.max(0,gap-side*point[2])*ease*ease*(3-2*ease);
    bent ||= deflection>0;
    return add(point,vec(0,0,side*deflection));
  });
  return bent?{...stay,points:[...path.slice(0,-2),...curve]}:stay;
}
function fixtureMapModel(parts,locations){
  return {paths:parts.map(({a,b,points})=>points??[a,b]),radii:parts.map(({r})=>r),locations};
}
const handlebarProfiles={
  1:[[0,0,0],[0,0,1]],
  2:[[0,0,0],[0,0,.28],[-12,38,.66],[-36,52,1]],
  3:[[0,0,0],[0,0,.63],[4,0,.91],[65,-8,.94],[88,-62,.96],[47,-112,.98],[-30,-116,1]],
  4:[[0,0,0],[0,0,.52],[5,0,.71],[66,-4,.75],[88,-43,.83],[48,-94,.93],[-30,-100,1]],
  5:[[0,0,0],[0,0,.61],[22,0,.9],[82,5,.97],[147,25,1]],
  6:[[0,0,0],[0,0,.55],[-8,-19,.80],[35,-19,.94],[87,-3,1]],
  7:[[0,0,0],[0,0,.24],[-12,72,.52],[-57,103,.75],[-106,111,1]],
  8:[[0,0,0],[15,0,.32],[65,0,.61],[54,2,.83],[1,7,.95],[-95,9,1]],
  9:[[0,0,0],[4,14,.28],[-19,48,.53],[-76,62,.77],[-168,65,1]],
  10:[[0,0,0],[0,0,.24],[-8,72,.36],[-11,143,.54],[-44,160,1]],
  11:[[0,0,0],[58,0,.38],[41,0,.82],[-30,0,1],[-106,0,.88],[-132,0,.56],[-124,0,.25]],
  12:[[0,0,0],[4,0,.29],[-41,0,.61],[-96,0,1]]
};

const hoodProfile=reach=>[[-19,2,0,10,11],[-16,2,0,16,16],[-10,2,0,18,18],[0,2,0,18,18.5],
    [.21*reach,3,-.4,16,17],[.41*reach,4,-1,15,15.7],[.56*reach,5,-1.5,15.6,15.3],
    [.68*reach,7,-2,17.8,15.6],[.78*reach,10,-2,21.5,16],[.89*reach,13,-2,25.5,16.5],
    [reach,15,-2,26.8,16],[reach+5,15,-2,26.4,15.3],[reach+10,14,-2,24.5,14.2],
    [reach+14,12,-2,20.7,12],[reach+17,10,-2,15.2,9],[reach+19,10,-2,8,5],
    [reach+19.6,10,-2,2,2]];
const hoodHeight=s=>s.kit?.model==='grx'?1.18:s.kit?.model==='ultra'?.91:1;
const bladeProfile=[[-.08,0,0,9,11],[0,1,0,13,14.6],[.09,3,0,13.6,14],[.17,6,0,12,12.4],
    [.25,8,0,9.8,10.8],[.34,9,0,7.8,9.4],[.47,8.3,0,6,8.2],[.62,5.5,0,5,7.5],
    [.76,2,0,4.4,7.2],[.84,1,0,4.5,7.3],[.90,1.4,0,4.8,7.8],[.94,3,0,5.3,8.1],
    [.97,5,0,5.6,8.3],[.99,6,0,4.8,7.5],[1.01,6.6,0,2.8,5],[1.016,7,0,1,2]];
const paddleProfile=[[.12,-4,-6,4,4],[.28,-4,-7,3,3.4],[.38,-5,-7,4,3.8],[.46,-7,-7,5,4.3],
  [.56,-8,-7,6,4.5],[.68,-9,-7,6,4.7],[.71,-9,-7,5,4.5],[.73,-9,-7,3,3]];
const shiftButtonProfile=[[.20,-6,-12,3,2],[.31,-8,-12,4,2],[.46,-10,-12,6,3],[.54,-12,-12,3,2]];
// Fit the rear edge of the moving controls against the wrapped drop.
// Limit inward tilt first. Move the pivot forward only for unusually
// short reaches where even the most open blade would touch the tape.
function leverPlacement(origin,side,s,path){
  let reach=s.brakeLeverReach,tilt=radians(s.brakeLeverAngle);
  if(!path)return {reach,tilt};
  const tube=path.map(p=>[p[0]-origin[0],p[1]-origin[1],side*(p[2]-origin[2])]);
  // Blade reach starts at the front of the bend, not the clamp farther
  // back on the top. This leaves the blade angled toward the fingers.
  reach+=Math.max(0,...tube.map(p=>p[0]));
  const profiles=[[bladeProfile,19],[paddleProfile,12]];
  if(s.kit&&s.kit.model!=='ultra')profiles.push([shiftButtonProfile,12]);
  function needed(angle){
    const sn=Math.sin(angle),cs=Math.cos(angle);
    let shift=0;
    for(const [profile,gap] of profiles){
      const radius=s.bar/2+2.55+gap;
      for(const [t,offset,z,w,d] of profile){
        const l=s.brakeLeverLength*t;
        const rear=reach+5+(offset-w)*cs-l*sn;
        const y=-4-offset*sn-l*cs,across=z-2+l*.095;
        for(const [cx,cy,cz] of tube){
          if(cx+radius<=rear+shift)continue;
          const dy=Math.max(0,Math.abs(cy-y)-Math.abs(sn)*w);
          const dz=Math.max(0,Math.abs(cz-across)-d);
          const span=radius*radius-dy*dy-dz*dz;
          if(span>0)shift=Math.max(shift,cx+Math.sqrt(span)-rear);
        }
      }
    }
    return shift;
  }
  if(needed(tilt)>0){
    let open=radians(-15),closed=tilt;
    const extra=needed(open);
    if(extra>0)reach+=extra;
    else for(let i=0;i<9;i++){
      const angle=(open+closed)/2;
      if(needed(angle)>0)closed=angle;
      else open=angle;
    }
    tilt=open;
  }
  return {reach,tilt};
}
// Molded hood, pivot cheek, carbon blade and separate inboard shift paddle.
function dropControl(origin,side,s,path){
  const {reach,tilt}=leverPlacement(origin,side,s,path),length=s.brakeLeverLength;
  const point=(x,y,z=0)=>add(origin,vec(x,y,side*z));
  const rubber=[36,37,41],carbon=[37,39,45],silver=s.kit?.trim??[177,183,189],dark=[22,24,27];
  const bladeFinish=s.kit?s.kit.model+'Lever':'carbonLever';
  const hood=(x,y,z)=>point(x,y*hoodHeight(s),z);
  // Loft rounded cross sections along the hood, then along the tilted lever axis.
  const loft=(stations,position,finish,color,power)=>{
    const count=meshTarget?32:20;
    const round=a=>Math.sign(a)*Math.abs(a)**power;
    const rings=stations.map(([t,offset,z,w,d])=>{
      const center=position(t,offset,z);
      const ring=Array.from({length:count},(_,i)=>{
        const a=i*2*Math.PI/count;
        return position(t,offset+w*round(Math.cos(a)),z+d*round(Math.sin(a)));
      });
      return {center,ring,t};
    });
    const last=rings.at(-1);
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      const u=t=>(t-rings[0].t)/(last.t-rings[0].t);
      // Reflect only the print across the outer cheek on the left lever.
      cockpitStrip(a,b,u(a.t),u(b.t),finish,color,side<0&&finish===bladeFinish);
    }
    for(const [a,b] of [[rings[0],rings[1]],[last,rings.at(-2)]]){
      face(a.ring,norm(sub(a.center,b.center)),color);
    }
  };
  loft(hoodProfile(reach),hood,'hoodSkin',rubber,.82);
  const blade=(t,x,z)=>point(reach+5+x*Math.cos(tilt)-length*t*Math.sin(tilt),
    -4-x*Math.sin(tilt)-length*t*Math.cos(tilt),z-2+length*t*.095);
  loft(bladeProfile,blade,bladeFinish,carbon,.72);
  if(s.kit&&s.kit.model!=='ultra')loft(shiftButtonProfile,blade,'shiftPaddle',[75,77,83],.55);
  loft(paddleProfile,blade,'shiftPaddle',[58,60,64],.57);
  for(const sign of [-1,1]){
    const axle=z=>point(reach+5,-4,-2+sign*z);
    rod(axle(9),axle(15),8.5,dark,24);
    tube([axle(14.9),axle(15.5),axle(16.3)],i=>[7.4,7.4,6.5][i],silver,24,0,2*Math.PI,1,frameMetals[1]);
    rod(axle(16.25),axle(16.55),5.4,dark,24);
    rod(axle(16.5),axle(16.9),4,[119,125,133],18);
    rod(axle(16.85),axle(17),2.5,dark,6);
  }
  if(s.kit?.model==='ultra'){
    rod(point(reach*.58,5,-12),point(reach*.45,-3,-23),4,dark,14);
    rod(point(reach*.45,-3,-23),point(reach*.28,-5,-24),5,carbon,14);
    return;
  }
  const button=z=>point(.59*reach,9,z);
  rod(button(-14),button(-17.7),7,dark,20);
  rod(button(-17.6),button(-19),5.7,[78,80,84],20);
  for(let i=-1;i<=1;i++)rod(point(.59*reach+i*2,6,-19),point(.59*reach+i*2,12,-19),.45,rubber,6);
}

// UVs close at one full turn. Shared positions keep the normals smooth across the seam.
function cockpitStrip(a,b,u,v,finish,color,reflect=false){
  const count=a.ring.length;
  for(let i=0;i<count;i++){
    const j=(i+1)%count,p=[a.ring[i],b.ring[i],b.ring[j],a.ring[j]];
    const n=norm(cross(sub(p[1],p[0]),sub(p[3],p[0])));
    const out=sub(mix(p[0],p[3],.5),a.center);
    face(p,dot(n,out)<0?mul(n,-1):n,color);
    const panel=(meshTarget??faces).at(-1);
    panel.cockpitFinish=finish;
    const y=reflect?.5-i/count:i/count,z=reflect?.5-(i+1)/count:(i+1)/count;
    panel.cockpitUV=[[u,y],[v,y],[v,z],[u,z]];
    if(finish==='barTape'||finish==='hoodSkin')panel.grip=true;
  }
}

// The profile parameter follows the bends. Locate the hand by its true
// lateral distance from the stem, on the straight part before the hook.
function barTopGrip(s,barPoint,side){
  const half=s.width/2,stem=barPoint(0);
  const spread=Math.max(79,(s.handlebarType===4?.71:.9)*half-70);
  let lo=0,hi=half;
  for(let i=0;i<14;i++){
    const t=(lo+hi)/2;
    if(Math.abs(barPoint(side*t)[2]-stem[2])<spread)lo=t;
    else hi=t;
  }
  const station=side*(lo+hi)/2,gripCenter=barPoint(station);
  const gripAxis=norm(sub(barPoint(station+5),barPoint(station-5)));
  const gripRadius=s.bar/2+2.55;
  return {gripCenter,gripAxis,gripRadius,grip:add(gripCenter,vec(0,gripRadius+3))};
}
function dropWrapPath(s,barPoint,side){
  return Array.from({length:97},(_,i)=>barPoint(side*s.width/2*(1-.925*i/96)));
}
function wrapDropBar(points,side,r,color,sides){
  // Transport the wrap around both bends without flipping its texture at the shoulder.
  let radial=vec(0,1),distance=0;
  const sections=points.map((center,i)=>{
    const prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
    const axis=norm(sub(next,prev));
    radial=norm(sub(radial,mul(axis,dot(axis,radial))));
    const across=mul(cross(axis,radial),side);
    distance+=Math.hypot(...sub(center,prev));
    const ring=Array.from({length:sides},(_,j)=>{
      const a=j*Math.PI*2/sides;
      const normal=add(mul(radial,Math.cos(a)),mul(across,Math.sin(a)));
      return add(center,mul(normal,r+2.55));
    });
    return {center,ring,distance,axis};
  });
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    cockpitStrip(a,b,a.distance/distance,b.distance/distance,'barTape',color);
  }
  const at=(section,d)=>add(section.center,mul(section.axis,d));
  const plug=d=>at(sections[0],d),trim=d=>at(sections.at(-1),d);
  const black=[27,28,33],gold=[206,165,87];
  tube([plug(1),plug(-1),plug(-2.5)],i=>r+[2.8,3,1.8][i],gold,24,0,2*Math.PI,1,frameMetals[2]);
  rod(plug(-2.4),plug(-3),r+.4,black,24);
  rod(plug(-2.9),plug(-3.3),r*.42,gold,20);
  rod(plug(-3.2),plug(-3.6),r*.24,black,6);
  tube([trim(-10),trim(-9),trim(2),trim(4)],i=>r+[2.65,3.2,3.2,.25][i],black,24);
  rod(trim(-7),trim(-6),r+3.32,gold,24);
}
function styledBarPoint(s,center,presetPoint,laser=false){
  const stations=laser&&s.handlebarType===5?
    [[0,0,0],[0,0,.72],[5,0,.92],[31,-3,1],[90,0,1],[128,21,1],[157,67,1]]:
    handlebarProfiles[s.handlebarType];
  if(!stations)return presetPoint;
  const points=stations.map(([x,y,z])=>vec(x,y,z*s.width/2));
  const ends=[0];
  for(let i=1;i<points.length;i++)ends.push(ends[i-1]+Math.hypot(...sub(points[i],points[i-1])));
  return z=>{
    const span=clamp(Math.abs(z)/(s.width/2),0,1);
    const distance=span*ends.at(-1);
    const i=span===1?ends.length-2:ends.findIndex((end,index)=>index>0&&end>distance)-1;
    const t=(distance-ends[i])/(ends[i+1]-ends[i]);
    const a=points[i],b=points[i+1];
    const incoming=i===0?vec(0,0,b[2]):mul(sub(b,points[i-1]),.5);
    const outgoing=mul(sub(points[i+2]??b,a),i===points.length-2?1:.5);
    const point=add(mix(a,b,t*t*(3-2*t)),add(mul(incoming,t*(1-t)**2),mul(outgoing,-t*t*(1-t))));
    // Existing fit controls add sweep and rise to the selected profile.
    return add(center,vec(point[0]-Math.tan(radians(s.back))*point[2],
      point[1]+(s.rise+Math.tan(radians(s.up))*s.width/2)*span**2,point[2]*Math.sign(z)));
  };
}

function handlebarExtras(s,center,barPoint){
  if(s.handlebarType===6){
    return [-1,1].map(side=>({
      name:side<0?'Left aero extension':'Right aero extension',radius:11.1,
      points:[vec(0,0,side*55),vec(35,2,side*55),vec(160,19,side*48),vec(242,44,side*40)].map(p=>add(center,p))
    }));
  }
  if(s.handlebarType===12){
    const start=barPoint(-s.width*.37),end=barPoint(s.width*.37);
    return [{name:'Front loop',radius:s.bar*.40,points:Array.from({length:41},(_,i)=>{
      const t=i/40;
      return add(mix(start,end,t),vec(117*Math.sin(Math.PI*t),0));
    })}];
  }
  return [];
}

function previewRiderContact(s,crank,saddle,gripAt,wheels,{feet,lean,standing=false,recumbent=false,directDrive=false}={}){
  return {crank,saddle,wheels,lean,standing,recumbent,stationary:Boolean(feet),
    driveRatio:directDrive?1:s.chainring/s.cog,
    sides:[-1,1].map(side=>{
      const gripCenter=gripAt(side);
      return {side,gripCenter,gripAxis:vec(0,0,1),gripRadius:s.bar/2+4.2,
        grip:add(gripCenter,vec(0,s.bar/2+7)),
        pedal:feet?.(side)??add(crank,vec(side*s.crankLength*Math.cos(trackCrankAngle()),
          side*s.crankLength*Math.sin(trackCrankAngle()),side*(65+(pedalPlatform.inner+pedalPlatform.outer)/2)))};
    })};
}
function rebuildUnicycle(s){
  for(const control of inputs.get('stayRise'))control.disabled=true;
  const hub=vec(0,0);
  const up=vec(0,1);
  const wheelRadius=s.frontRim/2+tireProfileHeight(s.frontTire);
  const crown=vec(0,wheelRadius+46);
  const mastTop=add(crown,vec(0,s.seatMastExtension));
  const forkPath=[vec(0,0,-48),vec(0,crown[1]-22,-43),vec(0,crown[1]-5,-30),crown,
    vec(0,crown[1]-5,30),vec(0,crown[1]-22,43),vec(0,0,48)];
  const mast={a:crown,b:mastTop,r:s.tube/2};
  const fork={a:forkPath[0],b:forkPath.at(-1),r:s.tube*.33,points:forkPath};
  const stemBase=add(mastTop,vec(0,s.spacer-40));
  const pitch=radians(s.stemAngle);
  const barCenter=add(stemBase,vec(s.stem*Math.cos(pitch),s.stem*Math.sin(pitch)));
  const stem={a:stemBase,b:barCenter,r:s.bar*.57};
  const half=s.width/2;
  const barPoint=styledBarPoint(s,barCenter,z=>{
    const lateral=Math.abs(z);
    const swept=lateral<s.curve?lateral*lateral/(2*s.curve):lateral-s.curve/2;
    const span=lateral/half;
    const forwardBow=s.stem*.24*Math.sin(Math.PI*span);
    const curl=span*span*(3-2*span);
    return add(barCenter,vec(forwardBow-Math.tan(radians(s.back))*swept,
      curl*s.rise+Math.tan(radians(s.up))*swept,z));
  });
  const barPath=Array.from({length:65},(_,i)=>barPoint((i/32-1)*half));
  const bar={a:barPath[0],b:barPath.at(-1),r:s.bar/2,points:barPath};
  const parts=[['Fork',fork,vec(-95,-35,75)],['Seat mast',mast,vec(-70,60,-50)],
    ['Handlebar stem',stem,vec(100,15,40)],['Handlebar',bar,vec(120,95,-25)]];
  for(const {name,radius,points} of handlebarExtras(s,barCenter,barPoint)){
    parts.push([name,{a:points[0],b:points.at(-1),r:radius,points},vec(145,125,80)]);
  }
  if(tubesExploded){
    for(const [label,part,offset] of parts)explodedTube(label,part,offset);
  }else{
    wheel(hub,s.frontRim,s.frontTire,s.frontDepth,53,s.frontTread||defaultTireTreads[s.frontTireType],s.frontWheelStyle);
    for(const [,part] of parts)frameTubeMesh(part);
    lowProfileSaddle(mastTop,up,s.tube/2);
    trackCranks(hub);
    for(const side of [-1,1]){
      const length=Math.min(112,half*.55);
      const points=Array.from({length:13},(_,i)=>barPoint(side*(half-length*i/12)));
      tube(points,s.bar/2+4,colors.black,22);
    }
  }
  const tubeLengths=parts.map(([label,{a,b,points=[a,b]}])=>({
    label,anchor:points[Math.floor(points.length/2)],value:centerlineLength(points).toFixed(1)+' mm'
  }));
  const tip=barPoint(s.handlebarType?half-55:half);
  geometry={isUnicycle:true,front:hub,rear:hub,bb:hub,level:p=>p,pivot:vec(40,(mastTop[1]-wheelRadius)/2),
    contactY:-wheelRadius,stem,fixtureMap:fixtureMapModel(parts.map(([,part])=>part),{
      seat:mastTop,bottom:hub
    }),mastFit:Math.max(0,mastTop[1]-600),tubeLengths,tubeAngles:[]};
  geometry.riderContact=previewRiderContact(s,hub,add(mastTop,vec(-38,28)),
    side=>barPoint(side*(half-45)),[[hub,wheelRadius],[hub,wheelRadius]],{lean:16,directDrive:true});
  setReadouts($('#tubeLengths'),tubeLengths.map(({label,value})=>[label,value]));
  setReadouts($('#cockpitStats'),[['Bar width',s.width+' mm'],['Grip reach',Math.round(tip[0])+' mm'],['Grip stack',Math.round(tip[1])+' mm']]);
  schedule();
}

function rebuildFrameRocker(){
  const half=242, steel=[116,132,119], lug=[168,155,115];
  const leather=[133,70,43], piping=[92,46,32];
  const wood=[145,93,54], grain=[190,133,79];
  const point=(x,y,z=0)=>vec(x,y,z);
  const rockerY=x=>22+x*x/2450;
  for(const side of [-1,1]){
    const z=side*half;
    const rear=point(-335,rockerY(-335)+16,z),front=point(310,rockerY(310)+16,z);
    const seatRear=point(-175,427,z),seatFront=point(211,462,z);
    const armRear=point(-242,640,z),armFront=point(255,654,z);
    const backTop=point(-353,928,z);
    // Twin diamond frames form the sides of the chair.
    for(const [a,b,r] of [[rear,seatRear,12],[seatRear,seatFront,15],[seatFront,front,15],
      [front,rear,11],[rear,seatFront,13],[seatFront,armFront,12],[seatRear,backTop,15],[armRear,armFront,10]]){
      tube([a,b],r,steel,24);
    }
    for(const [a,b] of [[seatRear,seatFront],[front,seatFront],[seatRear,backTop],[armFront,armRear]]){
      tube([a,mix(a,b,.08)],17,lug,24);
    }
    const runner=Array.from({length:49},(_,i)=>{
      const x=-473+i*19;
      return point(x,rockerY(x),z);
    });
    tube(runner,20,wood,24,0,2*Math.PI,1.38,undefined,vec(0,1,0));
    for(const line of [-1,1]){
      tube(runner.map(p=>add(p,point(0,5,line*24))),1.1,grain,6);
    }
    tube([armRear,armFront],16,wood,20);
    tube([armFront,point(295,656,z),point(326,642,z),point(337,613,z),point(326,596,z)],11,steel,22);
    tube([point(337,613,z),point(326,596,z),point(302,593,z)],13,piping,22);
  }
  for(const [x,y,r] of [[-335,rockerY(-335)+18,11],[310,rockerY(310)+18,11],[-175,426,13],
    [211,460,13],[-353,927,12]]){
    tube([point(x,y,-half),point(x,y,half)],r,steel,22);
  }
  const cushion=(sections,wide)=>{
    for(let i=0;i<sections.length;i++){
      const [x,y]=sections[i],w=wide(i);
      tube([point(x,y,-w),point(x,y,w)],23,leather,24);
      for(const side of [-1,1]){
        tube([point(x,y,side*w),point(x,y,side*(w+4))],19,piping,16);
      }
    }
  };
  cushion(Array.from({length:10},(_,i)=>[-154+i*38,441+i*3]),i=>i===0||i===9?204:219);
  cushion(Array.from({length:11},(_,i)=>[-189-i*14,494+i*41]),i=>204-1.25*i);
  geometry={isChair:true,isCompactCycle:true,level:p=>p,contactY:0,
    front:point(400,0),rear:point(-460,0),pivot:point(-20,475),
    chopperWidth:1170,mastFit:220,tubeLengths:[],tubeAngles:[]};
  schedule();
}

function rebuildRecumbent(s){
  const frontRadius=s.frontRim/2+tireProfileHeight(s.frontTire);
  const rearRadius=s.rearRim/2+tireProfileHeight(s.rearTire);
  const front=vec(0,frontRadius),rear=vec(-s.stay-670,rearRadius);
  const angle=radians(s.head),axis=vec(-Math.cos(angle),Math.sin(angle));
  const axleAlong=Math.sqrt(s.fork**2-s.rake**2);
  const crown=add(add(front,mul(axis,axleAlong)),vec(-s.rake*Math.sin(angle),-s.rake*Math.cos(angle)));
  const headBottom=add(crown,mul(axis,9)),headTop=add(headBottom,mul(axis,s.headLength));
  const beamRear=add(rear,vec(rearRadius+48,-28));
  const seatBase=add(beamRear,vec(220,s.seatMastExtension));
  const seatSection=t=>{
    const back=Math.max(0,(t-.30)/.70);
    const pan=add(seatBase,vec(118-362*t,240*back**1.35+14*(1-t)**6));
    const halfWidth=28+80*Math.sin(Math.PI*t)**.70;
    return [-1,-.72,0,.72,1].map(z=>add(pan,vec(0,15*z*z,halfWidth*z)));
  };
  const beamFront=mix(headBottom,headTop,.42);
  const bb=add(beamFront,vec(s.reach,18));
  const barBase=add(headTop,mul(axis,s.spacer+14));
  const barCenter=add(barBase,vec(-s.stem*.78,s.rise+s.stem*.4));
  const half=s.width/2;
  const barPoint=z=>add(barCenter,vec(-68*(z/half)**2,12*(z/half)**2,z));
  const makeTube=(points,r)=>({a:points[0],b:points.at(-1),points,r});
  const beam=makeTube([beamRear,beamFront],s.tube/2);
  const head=makeTube([headBottom,headTop],s.tube*.47);
  const parts=[
    ['Main tube',beam,vec(-20,-85,42),[null,head]],
    ['Head tube',head,vec(15,95,0)],
    ['Pedal boom',makeTube([beamFront,bb],s.tube*.39),vec(102,55,70),[head,null]],
    ['Bottom bracket shell',makeTube([add(bb,vec(0,0,-34)),add(bb,vec(0,0,34))],20),vec(118,-40,100)],
    ['Front seat support',makeTube([mix(beamRear,beamFront,.49),add(seatSection(.28)[2],vec(0,-9))],s.tube*.24),vec(-68,155,65),[beam,null]],
    ['Rear seat support',makeTube([mix(beamRear,beamFront,.16),add(seatSection(.73)[2],vec(0,-9))],s.tube*.19),vec(-120,142,-65),[beam,null]],
    ['Steering riser',makeTube([barBase,barCenter],s.bar*.55),vec(12,158,-50)],
    ['Handlebar',makeTube(Array.from({length:25},(_,i)=>barPoint((i/12-1)*half)),s.bar/2),vec(38,210,75)]
  ];
  for(const side of [-1,1]){
    const dropout=add(rear,vec(0,0,side*53));
    const shoulder=add(rear,vec(178,-17,side*46));
    const merge=add(beamRear,vec(-56,-2,side*30));
    parts.push([side<0?'Left rear stay':'Right rear stay',
      makeTube([beamRear,merge,shoulder,dropout],s.tube*.19),vec(-178,-26,side*90),[beam,null]]);
  }
  for(const [name,part,offset,receivers] of parts){
    if(['Steering riser','Handlebar'].includes(name))part.skipBlueprint=true;
    if(tubesExploded)explodedTube(name,part,offset,receivers);
    else frameTubeMesh(part,undefined,receivers);
  }
  const fork=()=>drawFork(crown,front,axis,s.blade,s.frontTire,s.forkStyle,true);
  if(tubesExploded){
    drawExplodableAssembly('Front fork',vec(76,-65,80),fork,[s.fork.toFixed(1)+' mm']);
  }else{
    wheel(front,s.frontRim,s.frontTire,s.frontDepth,53,s.frontTread||defaultTireTreads[s.frontTireType],s.frontWheelStyle);
    wheel(rear,s.rearRim,s.rearTire,s.rearDepth,53,s.rearTread||defaultTireTreads[s.rearTireType],s.rearWheelStyle);
    drawHeadset(headTop,headBottom,axis,head.r);
    fork();
    for(const side of [-1,1])renderGrip(barPoint,side,half,s.bar/2,Math.min(108,half*.5),22);
    // A single curved shell connects the seat pan and reclined backrest.
    const shell=[34,40,43], cushion=[68,75,77];
    for(let i=0;i<28;i++){
      const a=seatSection(i/28),b=seatSection((i+1)/28);
      for(let j=0;j<4;j++){
        const normal=norm(cross(sub(b[j],a[j]),sub(a[j+1],a[j])));
        const quad=[a[j],b[j],b[j+1],a[j+1]];
        face(quad,normal,cushion);
        face(quad.map(p=>add(p,vec(0,-8))),mul(normal,-1),shell);
      }
    }
    for(const side of [-1,1]){
      const edge=Array.from({length:29},(_,i)=>seatSection(i/28)[side<0?0:4]);
      tube(edge,5,shell,10);
    }
    for(const t of [0,1]){
      const edge=seatSection(t);
      tube(edge,5,shell,10);
    }
    trackCranks(bb,s.chainring);
    trackDrive(bb,rear,s.chainring,s.cog);
  }
  const tubeLengths=parts.map(([label,{a,b,points}])=>({
    label,anchor:mix(a,b,.5),value:centerlineLength(points).toFixed(1)+' mm'
  }));
  const width=bb[0]-rear[0]+rearRadius+165;
  geometry={isCompactCycle:true,level:p=>p,front,rear,bb,headTop,contactY:0,
    downTube:beam,pivot:vec((bb[0]+rear[0]-rearRadius)/2,Math.max(barCenter[1]+15,seatSection(1)[2][1])/2),
    chopperWidth:width,mastFit:0,tubeLengths,tubeAngles:[],
    fixtureMap:fixtureMapModel(parts.filter(([name])=>!["Steering riser","Handlebar"].includes(name)).map(([,part])=>part),{
      head:mix(headTop,headBottom,.5),seat:seatBase,rear,bottom:bb})};
  setReadouts($('#tubeLengths'),tubeLengths.map(({label,value})=>[label,value]));
  setReadouts($('#cockpitStats'),[['Bar width',s.width+' mm']]);
  geometry.riderContact=previewRiderContact(s,bb,add(seatSection(.41)[2],vec(0,8)),
    side=>barPoint(side*(half-45)),[[front,frontRadius],[rear,rearRadius]],{lean:-49,recumbent:true});
  setReadouts($('#drivetrainStats'),[['Gear ratio',(s.chainring/s.cog).toFixed(2)]]);
  schedule();
}

function rebuildCompactCycle(s,preset){
  const isPenny=preset==='penny',isScooter=preset==='scooter',isDelta=preset==='delta';
  const frontRadius=s.frontRim/2+tireProfileHeight(s.frontTire), rearRadius=s.rearRim/2+tireProfileHeight(s.rearTire);
  const wheelbase=Math.max(frontRadius+rearRadius+(isScooter?340:55),s.stay+85);
  const front=vec(0,frontRadius),rear=vec(-wheelbase,rearRadius);
  const angle=radians(s.head),axis=vec(-Math.cos(angle),Math.sin(angle));
  const crown=add(front,mul(axis,(frontRadius+26)/axis[1]));
  const forkTop=add(crown,mul(axis,9));
  const headBottom=isDelta?add(forkTop,mul(axis,Math.max(350,770-forkTop[1])/axis[1])):forkTop;
  const headTop=add(headBottom,mul(axis,s.headLength));
  const deckY=78;
  const scooterClearance=frontRadius+s.tube/2+22;
  const scooterBeamTop=add(headTop,mul(axis,-23));
  const rearCrown=add(rear,vec(0,rearRadius+26));
  const deltaRearJoint=add(rearCrown,vec(Math.min(80,wheelbase*.12),25));
  const deltaApex=add(headTop,mul(axis,-23));
  const seatJunction=isDelta?mix(deltaRearJoint,deltaApex,.56):isPenny?add(headTop,vec(-Math.min(230,wheelbase*.42),-20))
    :isScooter?vec(-scooterClearance-36,deckY)
    :vec(-wheelbase*.56,Math.max(250,rearRadius*1.65));
  const seatTop=add(seatJunction,mul(axis,s.seatMastExtension));
  const rearJunction=isDelta?deltaRearJoint:isScooter?vec(rear[0]+rearRadius+28,deckY):mix(rearCrown,seatJunction,.18);
  const steererBase=add(headTop,mul(axis,s.spacer+12));
  const stemStart=isScooter?add(steererBase,mul(axis,245+s.seatMastExtension)):steererBase;
  const stemAngle=radians(s.stemAngle);
  const barCenter=add(stemStart,vec(s.stem*Math.cos(stemAngle),s.stem*Math.sin(stemAngle)));
  const half=s.width/2;
  const barPoint=styledBarPoint(s,barCenter,z=>{
    const span=Math.abs(z),transition=Math.min(s.curve,half);
    const sweep=span<transition?span**2/(2*transition):span-transition/2;
    return add(barCenter,vec(-Math.tan(radians(s.back))*sweep,
      Math.tan(radians(s.up))*sweep+s.rise*(span/half)**2,z));
  });
  const barPath=Array.from({length:49},(_,i)=>barPoint((i/24-1)*half));
  const part=(a,b,r,points)=>({a,b,r,points});
  const head=part(headBottom,headTop,s.tube*.55);
  const scooterPath=isScooter?[
    seatJunction,
    vec(-scooterClearance-18,scooterBeamTop[1]-55),
    vec(-scooterClearance+18,scooterBeamTop[1]),
    scooterBeamTop
  ]:undefined;
  const spine=part(isDelta?rearJunction:seatJunction,deltaApex,s.tube/2,scooterPath);
  const mast=part(seatJunction,seatTop,s.tube*.39);
  const lowerPivot=part(forkTop,add(forkTop,mul(axis,48)),s.tube*.55);
  const deltaBeamEnd=mix(lowerPivot.a,lowerPivot.b,.5);
  const crank=mix(rearJunction,deltaBeamEnd,.39);
  const tail=part(rearJunction,isDelta?deltaBeamEnd:seatJunction,s.tube*.42);
  const steerer=part(lowerPivot.b,headBottom,s.tube*.30);
  const stem=part(stemStart,barCenter,s.bar*.55);
  const bar=part(barPath[0],barPath.at(-1),s.bar/2,barPath);
  const parts=[
    ['Head tube',head,vec(130,32,0)],['Main beam',spine,vec(0,80,24),[null,head]],
    ...(isScooter?[['Steering riser',part(steererBase,stemStart,s.tube*.40),vec(60,105,-45)]]
      :[['Seat mast',mast,vec(-35,145,-45),isDelta?[spine]:[]]]),
    [isDelta?'Lower frame beam':'Rear beam',tail,vec(-100,72,70),isDelta?[null,lowerPivot]:[]],
    ...(isDelta?[
      ['Lower steering sleeve',lowerPivot,vec(124,-25,-42)],
      ['Steering column',steerer,vec(170,25,42)],
      ['Bottom bracket shell',part(add(crank,vec(0,0,-35)),add(crank,vec(0,0,35)),20),vec(-40,-80,90)]
    ]:[]),
    ['Stem',stem,vec(115,115,80)],['Handlebar',bar,vec(58,170,85)]
  ];
  for(const {name,radius,points} of handlebarExtras(s,barCenter,barPoint)){
    parts.push([name,part(points[0],points.at(-1),radius,points),vec(100,215,110)]);
  }
  for(const side of [-1,1]){
    const dropout=add(rear,vec(0,0,side*46));
    const shoulder=add(rearCrown,vec(0,0,side*Math.max(30,s.rearTire/2+11)));
    let rearBladePath=[rearJunction,shoulder,dropout];
    if(isDelta){
      // Follow the main beam in side profile, then ease into the axle.
      const tangent=norm(sub(rearJunction,deltaApex));
      const startControl=add(rearJunction,mul(tangent,rearRadius*.37));
      const endControl=add(rear,vec(0,rearRadius*.67));
      const spread=Math.max(46,s.rearTire+8);
      rearBladePath=Array.from({length:33},(_,i)=>{
        const t=i/32;
        const a=mix(rearJunction,startControl,t);
        const b=mix(startControl,endControl,t);
        const c=mix(endControl,rear,t);
        const point=mix(mix(a,b,t),mix(b,c,t),t);
        const flare=1-(1-Math.min(1,t*2))**3;
        point[2]=side*(spread*flare+(46-spread)*t**4);
        return point;
      });
    }
    parts.push([side<0?'Left rear fork blade':'Right rear fork blade',
      part(rearJunction,dropout,8,rearBladePath),vec(-135,-34,side*85)]);
    if(!tubesExploded){
      renderGrip(barPoint,side,half,s.bar/2,Math.min(108,half*.5),22);
    }
  }
  for(const [name,tubePart,offset,receivers] of parts){
    if(['Stem','Handlebar'].includes(name))tubePart.skipBlueprint=true;
    if(tubesExploded)explodedTube(name,tubePart,offset,receivers);
    else frameTubeMesh(tubePart,undefined,receivers);
  }
  if(isScooter){
    const start=rearJunction[0]-18,length=seatJunction[0]-start+18,width=118;
    const metal=frameMetals[s.frameMaterial];
    drawExplodableAssembly('Standing deck',vec(-12,-55,106),()=>{
      drawCargoPlatform(start,deckY+15,length,width,metal);
    },[length.toFixed(1)+' mm',['Deck width',width+' mm']]);
  }
  const fork=()=>drawFork(crown,front,axis,s.blade,s.frontTire,s.forkStyle,true);
  if(tubesExploded){
    drawExplodableAssembly('Front fork',vec(143,-35,55),fork,[Math.hypot(...sub(crown,front)).toFixed(1)+' mm']);
  }else{
    wheel(front,s.frontRim,s.frontTire,s.frontDepth,53,s.frontTread||defaultTireTreads[s.frontTireType],s.frontWheelStyle);
    wheel(rear,s.rearRim,s.rearTire,s.rearDepth,53,s.rearTread||defaultTireTreads[s.rearTireType],s.rearWheelStyle);
    drawHeadset(headTop,headBottom,axis,head.r);
    fork();
    if(!isScooter)lowProfileSaddle(seatTop,axis,mast.r);
    if(isPenny)trackCranks(front);
    if(isDelta){
      trackCranks(crank,s.chainring);
      trackDrive(crank,rear,s.chainring,s.cog);
    }
  }
  const tubeLengths=parts.map(([label,{a,b,points=[a,b]}])=>({
    label,anchor:mix(a,b,.5),value:centerlineLength(points).toFixed(1)+' mm'
  }));
  const top=Math.max(seatTop[1],barPoint(half)[1]);
  geometry={isMiniPenny:isPenny,isCompactCycle:true,front,rear,bb:isPenny?front:crank,headTop,level:p=>p,contactY:0,downTube:spine,
    logoTube:isScooter?part(scooterPath[0],scooterPath[1],spine.r):undefined,
    fixtureMap:fixtureMapModel([...parts.filter(([name])=>name!=='Stem'&&name!=='Handlebar').map(([,part])=>part),
      part(crown,front,1)],{head:mix(headTop,headBottom,.5),seat:seatJunction,rear,
      bottom:isDelta?crank:isPenny?front:null}),
    pivot:vec((frontRadius-wheelbase-rearRadius)/2,top/2),mastFit:Math.max(0,top-700),tubeLengths,tubeAngles:[]};
  {
    const feet=isScooter?side=>vec(mix(rearJunction,seatJunction,side<0?.45:.65)[0],deckY+26,side*43):
      preset==='balance'?side=>vec(seatTop[0]+48,9,side*110):undefined;
    const saddle=isScooter?vec(mix(rearJunction,seatJunction,.55)[0],deckY+26):add(seatTop,vec(-40,28));
    geometry.riderContact=previewRiderContact(s,isPenny?front:crank,saddle,
      side=>barPoint(side*(half-45)),[[front,frontRadius],[rear,rearRadius]],
      {feet,lean:isScooter?10:isPenny?18:undefined,standing:isScooter,directDrive:isPenny});
  }
  setReadouts($('#tubeLengths'),tubeLengths.map(({label,value})=>[label,value]));
  setReadouts($('#cockpitStats'),[['Bar width',s.width+' mm'],['Stem length',s.stem+' mm']]);
  setReadouts($('#drivetrainStats'),[]);
  schedule();
}
function frontAxleFromHead(s, forkLength=s.fork, forkRake=0){
  const headAngle=radians(s.head), forkAngle=headAngle-radians(forkRake);
  const headOffset=mul(vec(Math.cos(headAngle),-Math.sin(headAngle)),s.headLength+9);
  const axleAlong=Math.sqrt(forkLength**2-s.rake**2);
  return add(headOffset,vec(
    Math.cos(forkAngle)*axleAlong+Math.sin(forkAngle)*s.rake,
    -Math.sin(forkAngle)*axleAlong+Math.cos(forkAngle)*s.rake));
}
// Preview accessories live in the same coordinates as the frame. They never
// change the tube stock, boss settings, cutting patterns or workshop exports.
// Device coordinates in mm. +X points up the map, +Y is normal to the glass.
// The controller and cockpit share one set of outlines, buttons and display artwork.
function computerBody(device,screen,emit){
  const {width:w,length:l,depth:d,radius:r,kind,trim}=device;
  const phone=kind==='phone',ace=kind==='ace';
  const ink=[16,21,28],rim=[67,74,82],glass=[11,16,20],white=[240,248,246];
  function outline(width,length,radius,height,x=0,z=0){
    const points=[];
    for(let i=0;i<4;i++){
      const a=x+(i<2?1:-1)*(length/2-radius),b=z+(i===0||i===3?1:-1)*(width/2-radius);
      for(let j=0;j<=5;j++){
        const angle=(i+j/5)*Math.PI/2;
        points.push(vec(a+Math.sin(angle)*radius,height,b+Math.cos(angle)*radius));
      }
    }
    return points;
  }
  function wall(lower,upper,color){
    for(let i=0;i<lower.length;i++){
      const next=(i+1)%lower.length;
      emit([lower[i],lower[next],upper[next],upper[i]],color);
    }
  }
  const shell=(inset,h)=>outline(w-2*inset,l-2*inset,r-inset,h);
  const bottom=shell(phone?1:4,0),base=shell(0,d*.26),band=shell(0,d*.7),lip=shell(.5,d-1.1),top=shell(1.6,d-.55);
  emit(bottom.slice().reverse(),ink);
  wall(bottom,base,phone?trim:rim);
  wall(base,band,phone?trim:[38,44,50]);
  wall(band,lip,phone?trim:ink);
  wall(lip,top,phone?[213,198,179]:rim);
  emit(top,glass,true);
  for(const side of [-1,1]){
    for(const x of (phone&&side===1?[l*.17]:[l*.21,-l*.13])){
      const lo=outline(3,phone?15:11,1.4,d*.37,x,side*w/2);
      const hi=lo.map(p=>add(p,vec(0,phone?2.4:4)));
      wall(lo,hi,rim);
      emit(hi,phone?trim:x<0?rim:trim);
    }
  }
  const inset=phone?3.4:ace?7:5.5;
  const W=w/2-inset,L=l/2-(phone?3.4:ace?15:10),offset=ace?4:0;
  const pane=(h,color)=>emit(outline(W*2,L*2,phone?13:4,h,offset),color,true);
  // Positions below are fractions of the screen's half width and half length.
  const patch=(coords,h,color)=>emit(coords.map(([z,x])=>vec(offset+x*L,h,z*W)),color,true);
  const box=(z,x,b,a,h,color)=>patch([[z-b,x-a],[z+b,x-a],[z+b,x+a],[z-b,x+a]],h,color);
  const stroke=(route,size,h,color)=>{
    for(let i=1;i<route.length;i++){
      const [z,x]=route[i-1],[b,a]=route[i],dx=(a-x)*L,dz=(b-z)*W;
      const scale=size/Math.hypot(dx,dz),u=dx*scale/W,v=-dz*scale/L;
      if(i>1)emit(outline(2*size,2*size,size,h,offset+x*L,z*W),color,true);
      patch([[z-u,x-v],[z+u,x+v],[b+u,a+v],[b-u,a-v]],h,color);
    }
  };
  if(screen===0){
    pane(d-.43,[201,217,208]);
    patch([[-1,.5],[-.36,.66],[-.1,.27],[-.72,-.05],[-1,.06]],d-.38,[146,188,148]);
    stroke([[-.66,-.97],[-.46,-.48],[.53,.18],[.44,.54],[.82,.95]],2.6,d-.34,[106,181,222]);
    for(const route of [[[-1,.14],[.94,.88]],[[-.82,.95],[.84,-.51]],[[-1,-.53],[.99,.15]],[[-.13,-.96],[.89,-.18]]])
      stroke(route,1.1,d-.29,white);
    stroke([[.17,-.98],[.17,-.54],[-.39,-.23],[-.39,.28],[.42,.59],[.42,.96]],2,d-.2,[39,74,232]);
    patch([[-.39,.18],[-.62,-.16],[-.16,-.16]],d-.12,white);
    patch([[-.39,.12],[-.54,-.12],[-.24,-.12]],d-.07,ink);
  }else{
    pane(d-.43,[24,35,46]);
    const segments=[[0,.23,.18,.03],[.17,.115,.035,.115],[.17,-.115,.035,.115],
      [0,-.23,.18,.03],[-.17,-.115,.035,.115],[-.17,.115,.035,.115],[0,0,.18,.03]];
    for(const [z,indices] of [[-.27,[0,1,6,4,3]],[.27,[0,1,2,3,4,5,6]]])
      for(const i of indices){
        const [a,b,u,v]=segments[i];
        box(z+a,.2+b,u,v,d-.3,white);
      }
    for(let i=0;i<13;i++){
      const h=.08+.17*(.5+.5*Math.sin(i*.87));
      box(-.78+i*.13,-.77+h,.048,h,d-.22,i<8?[64,204,188]:[181,225,90]);
    }
    box(-.14,.67,.64,.026,d-.2,[79,217,184]);
    box(.67,.67,.11,.026,d-.2,white);
  }
  if(phone)emit(outline(23,6,2.95,d,L-7),glass,true);
  else if(ace)for(const z of [-19,0,19])emit(outline(16,7,2,d,-l/2+10,z),rim,true);
  else emit(outline(14,2,1,d,-l/2+5),trim,true);
}

function drawBikeComputer(s,center,barPoint,stemOrigin){
  const device=bikeComputers[s.bikeComputer];
  if(!device)return;
  const angle=radians(s.computerTilt),along=vec(Math.cos(angle),Math.sin(angle)),up=vec(-along[1],along[0]);
  const dark=[43,50,58],edge=[91,100,111],half=device.length/2;
  const over=s.computerMount===1;
  const anchor=over?mix(stemOrigin,center,.55):barPoint(24);
  const clearance=over?Math.max(center[1]+s.bar/2,stemOrigin[1]+20):center[1]+(s.handlebarType===6?37:14);
  const base=vec(over?anchor[0]:center[0]+s.bar/2+12+half*along[0],clearance+9+half*along[1]);
  const hub=add(base,mul(up,-10));
  if(over){
    const axis=norm(sub(center,stemOrigin));
    rod(add(anchor,mul(axis,-9)),add(anchor,mul(axis,9)),17,dark,20);
    rod(anchor,hub,8,dark,14);
  }else{
    rod(barPoint(18),barPoint(30),s.bar/2+3,dark,20);
    const elbow=vec(center[0]+s.bar/2+9,anchor[1]+4,anchor[2]);
    tube([anchor,elbow,mix(elbow,hub,.65),hub],6,dark,12);
  }
  const mesh=meshTarget??faces,receiverStart=mesh.length;
  rod(add(base,mul(up,-13)),add(base,mul(up,-4)),16,dark,24);
  rod(add(base,mul(up,-5)),base,14,edge,24);
  for(let i=receiverStart;i<mesh.length;i++)mesh[i].receiverCenter=hub;
  const place=([x,y,z])=>add(base,vec(x*along[0]+y*up[0],x*along[1]+y*up[1],z));
  const glassCenter=place([0,device.depth,0]);
  computerBody(device,s.computerScreen,(points,color,display)=>{
    const polygon=points.map(place);
    const normal=norm(cross(sub(polygon[1],polygon[0]),sub(polygon[2],polygon[0])));
    face(polygon,normal,color);
    // Keep coplanar screen artwork in draw order in the canvas fallback.
    if(display)(meshTarget??faces).at(-1).computerDisplay=glassCenter;
  });
}

// Bar profiles use distance along the curve, not lateral distance. Find the
// first usable clamp station outside the bag, before any bend into the drops.
function headlightMount(bar,s,bag){
  const target=bag?Math.max(80,bag.width/2+40):80;
  const limit=bar.halfWidth*({3:.91,4:.71,5:.9,11:.82}[s.handlebarType]??1);
  const bridge=Boolean(bag&&target+42>limit);
  const offset=bridge?36:target;
  let lo=0,hi=bar.halfWidth;
  for(let i=0;i<11;i++){
    const t=(lo+hi)/2;
    if(bar.point(t)[2]<offset)lo=t;
    else hi=t;
  }
  return {bar:bar.point(lo),end:bar.point(lo+3),bridge};
}
function bikeLightSetup(frame,s,level,motion){
  const m=frame.lightMounts;
  if(!s.bikeLights||!m||tubesExploded||(!s.headlight&&!s.taillight))return null;
  const bag=bagMounted&&studioBags.bar;
  if(bag&&s.headlight&&m.bagWidth!==bag.width){
    m.bagWidth=bag.width;
    m.withBag=headlightMount(frame.bagBarStraps,s,bag);
  }
  if(!m.standard)m.standard=headlightMount(frame.bagBarStraps,s);
  const mount=bag&&s.headlight?m.withBag:m.standard;
  const steer=p=>level(motion?motion.turn(p):p),bar=steer(mount.bar),post=level(m.post);
  return {bar,post,extension:mount.bridge?bag.depth+84:0,barRadius:s.bar/2,postRadius:m.postRadius,floor:frame.contactY,
    axis:norm(sub(steer(mount.end),bar)),seat:norm(sub(level(m.top),post)),
    forward:norm(sub(steer(add(mount.bar,vec(1,0))),bar)),up:norm(sub(steer(add(mount.bar,vec(0,1))),bar)),
    model:s.headlight,power:(headlights[s.headlight]?.lumens||0)*s.beamPower/100,
    angle:s.beamAim,tail:s.taillight,rate:s.flashRate};
}
function selectBikeLight(s,key,value){
  // Older builds saved dormant lamp choices behind a master switch.
  if(!s.bikeLights)s.headlight=s.taillight=0;
  s[key]=value;
  s.bikeLights=Number(Boolean(s.headlight||s.taillight));
}
function syncBikeLights(s,available){
  $('#bike-lights').hidden=!available;
  if(!available)return;
  for(const key of ['headlight','taillight']){
    const selected=s.bikeLights?s[key]:0;
    for(const button of $('#'+key).children)button.setAttribute('aria-pressed',+button.value===selected);
  }
  syncSliderAmount(inputs.get('beamPower')[0],s.beamPower);
  $('#lightNote').hidden=!s.bikeLights||s.taillight!==2;
  $('#headlightOff').setAttribute('aria-pressed',!s.bikeLights||!s.headlight);
}
function syncBikeComputer(s,available){
  $('#bike-computer').hidden=$('[href="#bike-computer"]').hidden=!available;
  if(!available)return;
  const strip=$('#bikeComputer'),device=bikeComputers[s.bikeComputer];
  const key=s.bikeComputer+'-'+s.computerScreen;
  if(strip.dataset.selection===key)return;
  strip.dataset.selection=key;
  $('#bikeComputerOff').setAttribute('aria-pressed',!device);
  for(const button of strip.children){
    button.setAttribute('aria-pressed',+button.value===s.bikeComputer);
    if(strip.dataset.screen!==String(s.computerScreen)){
      drawComputerPreview(button.querySelector('canvas'),bikeComputers[button.value],s.computerScreen);
    }
  }
  strip.dataset.screen=s.computerScreen;
  $('#computerPreview').textContent=device?
    device.width+' × '+device.length+' × '+device.depth+' mm':'Choose a device to mount it.';
}
function drawComputerPreview(canvas,device,screen){
  const ctx=canvas.getContext('2d');
  const {width,length}=device;
  const scale=Math.min(canvas.width/(width+10),canvas.height/(length+6));
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.translate(canvas.width/2,canvas.height/2);
  ctx.scale(scale,-scale);
  computerBody(device,screen,(points,color)=>{
    ctx.beginPath();
    for(const [x,,z] of points)ctx.lineTo(z,x);
    ctx.closePath();
    ctx.fillStyle='rgb('+color.join(',')+')';
    ctx.fill();
  });
  ctx.restore();
}

const bottleHeights={0:142,500:185,620:216,750:248};
function planWaterBottles(s,down,seat,head,top,bosses){
  // Bound each available station by the inward-facing planes of the other
  // tubes. The projected envelope includes room for cage rails and the cap.
  const inside=mul(add(add(down.a,down.b),top.a),1/3);
  function mount(key,tube,opposite,sign,target){
    const axis=norm(sub(tube.b,tube.a)),out=mul(vec(-axis[1],axis[0]),sign);
    const size=s[key+'BottleSize'],height=bottleHeights[size],offset=tube.r+46;
    const fixed=key==='down'&&bosses.length===2;
    const spacing=fixed?bosses[1].station-bosses[0].station:64;
    let lo=62,hi=Math.hypot(...sub(tube.b,tube.a))-height-8;
    if(fixed){
      const station=bosses[0].station+spacing/2-66;
      lo=Math.max(lo,station);hi=Math.min(hi,station);
    }
    const center=add(tube.a,mul(out,offset));
    const half=(height+6)/2;
    const radius=n=>Math.abs(dot(n,axis))*half+Math.abs(dot(n,out))*43;
    const mid=add(center,mul(axis,half-6));
    for(const edge of [opposite,head,top]){
      const direction=norm(sub(edge.b,edge.a));
      let n=vec(-direction[1],direction[0]);
      if(dot(sub(inside,edge.a),n)<0)n=mul(n,-1);
      const slope=dot(axis,n),need=edge.r+3+radius(n)-dot(sub(mid,edge.a),n);
      if(Math.abs(slope)<1e-7){if(need>0)return null;}
      else if(slope>0)lo=Math.max(lo,need/slope);
      else hi=Math.min(hi,need/slope);
    }
    if(lo>hi)return null;
    const at=station=>({key,size,axis,out,spacing,station,mid:add(mid,mul(axis,station)),radius,
      base:add(center,mul(axis,station)),color:bottleColors[s[key+'BottleColor']][1]});
    return {at,preferred:clamp(target,lo,hi),hi};
  }
  const d=s.bottleMount&1?mount('down',down,seat,1,120):null;
  const t=s.bottleMount&2?mount('seat',seat,down,-1,s.bottleMount===3?164:115):null;
  if(!d||!t)return [d,t].filter(Boolean).map(m=>m.at(m.preferred));
  // Slide either cage upward only as far as needed to separate both boxes.
  const first=d.at(d.preferred),second=t.at(t.preferred);
  let best=null,cost=Infinity;
  for(const n of [first.axis,first.out,second.axis,second.out]){
    for(const side of [-1,1]){
      const need=first.radius(n)+second.radius(n)+3-side*dot(sub(second.mid,first.mid),n);
      if(need<=0)return [first,second];
      const gains=[-side*dot(first.axis,n),side*dot(second.axis,n)];
      const stations=[d.preferred,t.preferred],limits=[d.hi,t.hi];
      let gap=need;
      for(const i of gains[0]>gains[1]?[0,1]:[1,0]){
        if(gains[i]<=1e-7||gap<=0)continue;
        const move=Math.min(limits[i]-stations[i],gap/gains[i]);
        stations[i]+=move;gap-=move*gains[i];
      }
      const change=stations[0]+stations[1];
      if(gap<1e-6&&change<cost){cost=change;best=[d.at(stations[0]),t.at(stations[1])];}
    }
  }
  return best??[first];
}
function drawWaterBottle(m,cage){
  const {axis,out,base,size,color,spacing}=m;
  const point=(h,r=0,z=0)=>add(add(add(base,mul(axis,h)),mul(out,r)),vec(0,0,z));
  const black=[35,39,43],rubber=[65,69,72],steel=[173,184,192];
  const rail=[black,steel,componentAnodizing().body][cage];
  const back=-42;
  // Two countersunk attachment points on a backing rail and a bent toe stop.
  const wire=(path,r=2.5)=>tube(path.map(p=>point(...p)),r,rail,9,0,Math.PI*2,1,cage===1?frameMetals[3]:null);
  for(const side of [-1,1]){
    wire([[120,back,side*6],[9,back,side*6],[0,-40,side*6],[-3,-33,side*6],[-3,0,side*6]]);
    wire([[15,back,side*6],[18,-38,side*20],[30,-20,side*35],[55,-3,side*40],
      [88,13,side*38],[105,28,side*29],[110,38,side*14],[110,40,0]]);
    wire([[119,back,side*6],[117,-35,side*22],[102,-18,side*36],[72,5,side*39]]);
  }
  wire([[-3,0,-6],[-3,0,6]]);
  for(const h of [66-spacing/2,66+spacing/2]){
    rod(point(h,-47),point(h,-41),5,steel,12);
    rod(point(h,-42),point(h,-39),7,rail,14);
    rod(point(h,-39),point(h,-38),4,steel,12);
    rod(point(h,-38),point(h,-37.7),2,black,6);
  }
  if(!size)return;
  const H=bottleHeights[size];
  // Squeeze body, recessed grip, molded shoulder, threaded lid and bite valve.
  const lathe=(profile,pigment,sides=28)=>tube(profile.map(([h])=>point(h)),i=>profile[i][1],pigment,sides,0,Math.PI*2,1,paintSheen);
  lathe([[0,30],[1,33],[4,36],[9,36.5],[H-79,36.5],[H-74,36],[H-69,33],
    [H-65,31],[H-56,31],[H-50,34],[H-46,35],[H-40,35],[H-37,33]],color);
  const ink=color===bottleColors[1][1]?[225,230,227]:black;
  for(const h of [13,18])lathe([[h,36.7],[h+2,36.7]],ink);
  lathe([[H-39,33],[H-37,35.5],[H-23,35.5],[H-20,33],[H-16,17],[H-15,11]],black);
  lathe([[H-36,35.8],[H-34,35.8]],color);
  for(let i=0;i<24;i++){
    const angle=i*Math.PI/12,r=35.5*Math.cos(angle),z=35.5*Math.sin(angle);
    rod(point(H-31,r,z),point(H-24,r,z),.65,rubber,5);
  }
  lathe([[H-16,10],[H-12,10],[H-10,8],[H-5,8],[H-4,10],[H-1,10],[H,8]],rubber,16);
  rod(point(H),point(H+.2),4,black,12);
}
function syncWaterBottles(s,available,models=[]){
  const panel=$('#water-bottles');
  panel.hidden=$('[href="#water-bottles"]').hidden=!available;
  if(!available)return;
  const toggle=$('#waterBottles');
  toggle.setAttribute('aria-checked',String(Boolean(s.waterBottles)));
  toggle.textContent=s.waterBottles?'On':'Off';
  $('#bottleSettings').hidden=!s.waterBottles;
  if(!s.waterBottles)return;
  const missing=[];
  for(const [key,bit,label] of [['down',1,'Down tube'],['seat',2,'Seat tube']]){
    const enabled=Boolean(s.bottleMount&bit),size=s[key+'BottleSize'];
    $('#'+key+'BottleSize').closest('.field').hidden=!enabled;
    const swatches=$('#'+key+'BottleColor'),row=swatches.closest('.field');
    row.hidden=!enabled||!size;
    const color=s[key+'BottleColor'];
    row.querySelector('span').textContent=bottleColors[color][0];
    for(const [i,button] of [...swatches.children].entries())button.setAttribute('aria-pressed',String(i===color));
    if(enabled&&!models.some(m=>m.key===key))missing.push(label);
  }
  const status=$('#bottleStatus');
  status.toggleAttribute('data-warning',missing.length>0);
  status.textContent=missing.length?missing.join(' / ')+': no clearance. Try a smaller bottle or another placement.':
    models.length===2&&models.some(m=>m.size)?models.reduce((n,m)=>n+m.size,0)+' mL total':'';
  status.hidden=!status.textContent;
}

function syncGroupset(s){
  const row=$('#groupsetOptions'),available=fitsGroupset(s),kit=s.kit;
  const key=available?String(s.groupset):'unavailable';
  if(row.dataset.kit!==key){
    row.dataset.kit=key;
    for(const button of row.querySelectorAll('button[value]')){
      button.disabled=!available;
      button.setAttribute('aria-pressed',+button.value===(kit?s.groupset:0));
    }
    $('#groupsetHint').hidden=available;
    for(const id of ['chainringStyle','chainring','frontChainline','chainringThickness']){
      $('#'+id).closest('.field').hidden=!!kit;
    }
    $('#groupRing').closest('.field').hidden=kit?.rings.length!==2;
    $('#groupGear').closest('.field').hidden=!kit;
    if(kit){
      $('#groupRing').replaceChildren(...kit.rings.map((t,i)=>new Option(t+'T · '+(i?'Inner':'Outer'),i)));
      $('#groupGear').replaceChildren(...kit.cogs.map((t,i)=>new Option(t+'T',i)));
    }
  }
  if(kit){
    $('#groupRing').value=kit.rings.indexOf(s.activeTeeth);
    $('#groupGear').value=kit.cogs.indexOf(s.gravelCog);
  }
}
function rebuild(){
  if(editorRefineTimer!==undefined&&!renderingPresetThumbnail){
    clearTimeout(editorRefineTimer);
    editorRefineTimer=undefined;
    saveConfiguration();
  }
  if(editorUpdateQueued&&!renderingPresetThumbnail){
    editorUpdateQueued=false;
    saveConfiguration();
  }
  const s=driveSettings(state);
  if(!renderingPresetThumbnail){
    syncGroupset(s);
    for(const end of ['front','rear']){
      const group=$(end==='front'?'#front-disc-brake':'#rear-disc-brake');
      for(const row of group.querySelectorAll('.field')){
        row.hidden=!s[end+'DiscMount']&&!row.querySelector('#'+end+'DiscMount');
      }
    }
    const cassette=gravelDrive(s);
    const auto=$('#chainringStyle').options[0];
    const label='Auto · '+({red:'RED XPLR PM',custom:'Faceted track'})[crankModel({...s,groupset:0,chainringStyle:0})];
    if(auto.text!==label)auto.text=label;
    const modelName={red:'SRAM RED XPLR · Power meter',aero:'ROTOR Aero · Spiderless',sg75:'Sugino 75 · Five-arm spider'}[crankModel(s)];
    const note=$('#crankDescription');
    note.hidden=!modelName;
    if(note.textContent!==(modelName??''))note.textContent=modelName??'';
    const selector=$('#gravelCog');
    selector.closest('.field').hidden=!!s.kit||!canFitCassette(s);
    const heading=selector.closest('section').querySelector('h3');
    const driveName=activeBikePreset==='road'?'Road':activeBikePreset==='allRoad'?'All Road':'Gravel';
    const title=s.kit?'Drivetrain · '+gearCount(s.kit):cassette?driveName+' drivetrain · 1×13':'Track drivetrain';
    if(heading.textContent!==title)heading.textContent=title;
    for(const key of ['cog','rearChainline'])$('#'+key).closest('.field').hidden=cassette;
    for(const row of $('#brake-levers').querySelectorAll('.field')){
      row.hidden=!s.brakeLeverType&&!row.querySelector('#brakeLeverType');
    }
  }
  paintUp=[0,1,0];paintRight=[1,0,0];
  const isUnicycle=activeBikePreset==='unicycle';
  $('aside').classList.toggle('unicycle-config',isUnicycle);
  const isChair=activeBikePreset==='frameRocker';
  if(!renderingPresetThumbnail)document.body.toggleAttribute('data-frame-rocker',isChair);
  const compactCycle=['penny','balance','scooter','delta','recumbent'].includes(activeBikePreset);
  const isTrials=activeBikePreset==='trials';
  const supportsSeparatePost=!isTrials&&!isUnicycle&&!compactCycle&&!['banana','chopper'].includes(activeBikePreset);
  const separatePost=supportsSeparatePost&&s.seatpostType===1;
  $('#seatpostType').closest('.field').hidden=!supportsSeparatePost;
  $('#seatTubeOD').closest('.field').hidden=separatePost;
  $('#seatpostDiameter').closest('.field').hidden=!separatePost;
  $('#seatMastExtension').closest('.field').hidden=isTrials;
  $('aside').classList.toggle('compact-cycle-config',compactCycle);
  $('aside').classList.toggle('delta-config',['delta','recumbent'].includes(activeBikePreset));
  $('label[for=stay]').textContent=compactCycle?'Rear wheel setback':'Chainstay length';
  const clusterLabel=activeBikePreset==='laser'?'BB to seat cluster':'Seat tube length';
  $('label[for=seatTubeLength]').textContent=clusterLabel;
  inputs.get('seatTubeLength')[0].setAttribute('aria-label',clusterLabel+' slider');
  $('label[for=seatMastExtension]').textContent=activeBikePreset==='scooter'?'Steering riser extension':
    separatePost?'Saddle extension':'Seat mast extension';
  const isCargo=activeBikePreset==='cargo';
  const isRearCargo=activeBikePreset==='cargoRear';
  const isMiniCargo=activeBikePreset==='cargoMini';
  const isMarc=activeBikePreset==='leMarc';
  const isLaser=activeBikePreset==='laser';
  const isTandem=activeBikePreset==='tandem';
  $('#tandemFit').hidden=!isTandem;
  const isDogSidecar=activeBikePreset==='dogSidecar';
  $('#dogSidecar').hidden=!isDogSidecar;
  $('#miniCargoRack').hidden=!isMiniCargo;
  $('#cargoDeck').hidden=!(isCargo||isRearCargo);
  $('#trikeAccessories').hidden=activeBikePreset!=='trike';
  const isChopper=activeBikePreset==='chopper';
  const isChatgpt=activeBikePreset==='chatgpt';
  $('#chatgptFrame').hidden=!isChatgpt;
  $('#saddleFitControls').hidden=['banana','chopper','scooter','trials'].includes(activeBikePreset);
  $('#pedalingFitControls').hidden=['balance','scooter','recumbent'].includes(activeBikePreset);
  const isLowRider=activeBikePreset==='lowRider';
  inputs.get('wishbone')[0].disabled=isLowRider;
  $('#chopperAccessories').hidden=!isChopper;
  explodedParts.clear();lineupAliases.clear();lineupBounds=null;
  builtTubeSeparation=tubeSeparation;
  const lugged=s.jointStyle===1;
  inputs.get('brazeFinish')[0].disabled=s.jointStyle!==0;
  inputs.get('lugProfile')[0].disabled=!lugged;
  for(const key of ['lugWrap','lugPoint','lugScallop','lugHeight']){
    for(const control of inputs.get(key))control.disabled=!lugged||s.lugProfile!==3;
  }
  for(const button of bikePresetButtons){
    const pressed=String(button.dataset.bike===activeBikePreset);
    if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  }
  if(tubesExploded)syncExplodedBikeName();
  for(const {button,front,rear} of wheelPresetButtons){
    const pressed=String(s.frontRim===front&&s.rearRim===rear);
    if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  }
  faces=[]; jointMeshes.length=0; lugStations.clear(); jointTips.clear(); brazeFootprints.clear(); jointDetailFaces=null; segments=[]; explodedTubeLengths=[]; explodedMiterAngles=[]; explodedJoints=[]; explodedOffsets.clear(); explodedEndProfiles.clear();
  if(isUnicycle||compactCycle)updateRearClearanceControls();
  if(!renderingPresetThumbnail)syncGeometryDriverControls();
  if(!renderingPresetThumbnail&&(isChair||isUnicycle||compactCycle))updateFrameComparison(null);
  if(!renderingPresetThumbnail)syncBikeLights(s,!isChair&&!isUnicycle&&!compactCycle);
  if(!renderingPresetThumbnail)syncBikeComputer(s,!isChair&&!isUnicycle&&!compactCycle);
  if(!renderingPresetThumbnail&&(isChair||isUnicycle||compactCycle))syncWaterBottles(s,false);
  if(isChair){rebuildFrameRocker();return;}
  if(isUnicycle){rebuildUnicycle(s);return;}
  if(activeBikePreset==='recumbent'){rebuildRecumbent(s);return;}
  if(compactCycle){rebuildCompactCycle(s,activeBikePreset);return;}
  const headAngle=radians(s.head), seatAngle=radians(s.seat);
  const axis=vec(-Math.cos(headAngle),Math.sin(headAngle));
  const forward=vec(Math.sin(headAngle),Math.cos(headAngle));
  const frontRadius=s.frontRim/2+tireProfileHeight(s.frontTire), rearRadius=s.rearRim/2+tireProfileHeight(s.rearTire);
  const forkLength=s.fork+(isChopper?s.chopperForkExtension:0);
  const forkAngle=headAngle-(isChopper?radians(s.chopperForkRake):0);
  const forkAxis=isChopper?vec(-Math.cos(forkAngle),Math.sin(forkAngle)):axis;
  const forkForward=isChopper?vec(Math.sin(forkAngle),Math.cos(forkAngle)):forward;
  const axleAlong=Math.sqrt(forkLength**2-s.rake**2);
  const axleOffset=add(mul(forkAxis,-axleAlong),mul(forkForward,s.rake));
  // The raked blades move forward without tipping the rest of the frame back.
  const chopperStack=isChopper?s.drop+frontRadius-rearRadius-axleOffset[1]+(s.headLength+9)*axis[1]-590:0;
  const bb=vec(0,0), headTop=vec(s.reach,s.stack+chopperStack), headBottom=add(headTop,mul(axis,-s.headLength));
  const crown=isCargo
    ?vec(headBottom[0]+34+s.deckLength+Math.max(90,frontRadius+24-axleOffset[0]),s.drop+frontRadius-rearRadius-axleOffset[1])
    :add(headBottom,mul(axis,-9));
  const front=isCargo?add(crown,axleOffset):add(headTop,frontAxleFromHead(s,forkLength,isChopper?s.chopperForkRake:0));
  const rearCrank=isTandem?vec(-s.tandemSpacing,0):bb;
  const rear=add(rearCrank,vec(-Math.sqrt(s.stay**2-s.drop**2),s.drop));
  const isBmx=activeBikePreset==='bmx';
  const isBanana=activeBikePreset==='banana'||isChopper;
  const isTall=activeBikePreset==='tall';
  const isVelocino=activeBikePreset==='velocino';
  const rearTrack=activeBikePreset==='trike'?540:0;
  for(const input of inputs.get('rearOLD'))input.disabled=Boolean(rearTrack);
  const rearHardware=rearInterfaceGeometry(s);
  const rearDropoutOffset=(rearTrack?defaults.rearOLD:s.rearOLD)/2+dropoutHalfThickness;
  const rearWheelCenters=rearTrack?[-1,1].map(side=>add(rear,vec(0,0,side*rearTrack/2))):[rear];
  const rearAxle=rearTrack?{unpainted:true,
    a:add(rear,vec(0,0,-rearTrack/2-48)),b:add(rear,vec(0,0,rearTrack/2+48)),r:11
  }:null;
  const seatTop=vec(-Math.cos(seatAngle)*s.seatTubeLength,Math.sin(seatAngle)*s.seatTubeLength);
  if(isVelocino){
    seatTop[0]=rear[0]-12;
    seatTop[1]=Math.max(seatTop[1],rear[1]+rearRadius+90);
  }
  const axleDelta=sub(front,rear);
  const groundAngle=Math.asin(clamp((frontRadius-rearRadius)/Math.hypot(...axleDelta),-1,1))-Math.atan2(axleDelta[1],axleDelta[0]);
  const groundCos=Math.cos(groundAngle),groundSin=Math.sin(groundAngle);
  const level=p=>vec(p[0]*groundCos-p[1]*groundSin,p[0]*groundSin+p[1]*groundCos,p[2]);
  paintUp=vec(Math.sin(groundAngle),Math.cos(groundAngle));
  paintRight=vec(Math.cos(groundAngle),-Math.sin(groundAngle));
  // Wheels stay round in the design plane while the whole assembly is leveled at render time.
  if(!tubesExploded){
    wheel(front,s.frontRim,s.frontTire,s.frontDepth,s.frontOLD/2,s.frontTread||defaultTireTreads[s.frontTireType],s.frontWheelStyle,true);
    drawSteeringMesh(()=>{
      rod(add(front,vec(0,0,-s.frontOLD/2-4)),add(front,vec(0,0,s.frontOLD/2+4)),
        s.frontAxleDia/2,[144,152,158],20);
      drawDiscBrake(front,s,'front');
      if(activeBikePreset==='downhillHardtail'){
        const mounting=brakeBossGeometry(s,'front');
        if(mounting)for(const {a,b} of mounting.bosses){
          frameTubeMesh({a:add(front,a),b:add(front,b),r:mounting.diameter/2,
            wall:(mounting.diameter-mounting.bore)/2,openEnds:true,unpainted:true});
        }
      }
    });
    if(!rearTrack){
      drawDiscBrake(rear,s,'rear');
      const mounting=rearHardware.brakeBosses;
      if(mounting)for(const {a,b} of mounting.bosses){
        frameTubeMesh({a:add(rear,a),b:add(rear,b),r:mounting.diameter/2,
          wall:(mounting.diameter-mounting.bore)/2,openEnds:true,unpainted:true});
      }
    }
    for(const center of rearWheelCenters)wheel(center,s.rearRim,s.rearTire,s.rearDepth,
      rearTrack?53:s.rearOLD/2,s.rearTread||defaultTireTreads[s.rearTireType],s.rearWheelStyle);
  }
  const postRadius=s.seatpostDiameter/2;
  const radius={
    seat:separatePost?postRadius+s.seatWall:(s.seatTubeOD/2||s.tube*.43),
    top:s.topTubeOD/2||s.tube*.41,
    down:s.downTubeOD/2||s.tube*.54,
    head:s.headTubeOD/2||s.tube*.62,
    chainStay:s.chainStayOD/2||9,
    seatStay:s.seatStayOD/2||7
  };
  const interfaceWall=(r,bore,fallback)=>bore>0?clamp(r-bore/2,.5,r*.75):fallback;
  const headTube={a:headBottom,b:headTop,r:radius.head,limitMiter:true,endMargin:8,
    wall:interfaceWall(radius.head,s.headBore,frameStockWall('Head tube')),openEnds:true};
  const seatsFit=s.headsetSeats&&radius.head>=27.05&&s.headLength>=35;
  if(seatsFit){
    // Lower / upper cylindrical lands and 45-degree support shoulders.
    const lower=26.05,upper=21.025;
    const stations=[[0,lower],[4,lower],[8,lower-4],[s.headLength-7,upper-4],[s.headLength-3,upper],[s.headLength,upper]];
    headTube.innerProfile=stations;
    headTube.points=stations.map(([at])=>mix(headBottom,headTop,at/s.headLength));
  }
  const dropoutCenter=add(rear,vec(23,11));
  const clusterHeight=seatTop[1]-24;
  // Locate the saddle mount vertically above the hub in the ground-leveled side view.
  const mastTipY=seatTop[1]+axis[1]*s.seatMastExtension;
  const mastTarget=vec(rear[0]+(mastTipY-rear[1])*Math.tan(groundAngle),mastTipY);
  const rearMastLine=add(mastTarget,mul(axis,(clusterHeight-mastTipY)/axis[1]));
  const topStart=rearTrack?mul(norm(seatTop),175):isBanana?mul(seatTop,.50):isLowRider?mul(seatTop,.87):isVelocino?add(rearMastLine,vec(-25,0)):isMarc?mul(seatTop,.30):isMiniCargo?mul(seatTop,.36):seatTop;
  const lane=clamp((headTop[0]-topStart[0])*.26,95,135);
  const knee=rearTrack?add(topStart,vec(lane,0)):null;
  const automaticTop=isTrials?.84:isVelocino?.77:isMarc?.82:isMiniCargo?.57:isBanana?.72:.90;
  const topStation=s.manualTopOffset?1-clamp(s.manualTopOffset/s.headLength,0,1):automaticTop;
  const downStation=s.manualDownOffset?clamp(s.manualDownOffset/s.headLength,0,1):.14;
  // Fit the entire round section below the headset before trimming the miter.
  const topJoint=fitHeadJoint(knee??topStart,radius.top,
    isLaser?{...headTube,endMargin:headTube.endMargin+.1}:headTube,topStation);
  const downJoint=isLaser&&!s.manualDownOffset?add(headBottom,mul(axis,17)):
    fitHeadJoint(bb,radius.down,headTube,downStation);
  const driveCenter=isTall?tubeStation([topStart,topJoint],65):bb;
  const topPath=knee?[topStart,knee,topJoint]:[isTall?driveCenter:topStart,topJoint];
  if(isMarc){
    const control=add(mix(topStart,topJoint,.56),vec(75,-78));
    topPath.splice(1,0,...Array.from({length:15},(_,i)=>{
      const t=(i+1)/16;
      return mix(mix(topStart,control,t),mix(control,topJoint,t),t);
    }));
  }
  const towerLift=390;
  const tallSeatAxis=norm(sub(driveCenter,bb));
  const upperSeat=isTall?add(driveCenter,mul(tallSeatAxis,towerLift/tallSeatAxis[1])):seatTop;
  const stepPoint=knee?mix(topStart,knee,.65):undefined;
  const topMountAt=distance=>tubeStation(topPath,distance);
  const seatStayHeight=24;
  const topSpan=sub(topJoint,topStart);
  const stationFromDropout=normal=>dot(sub(dropoutCenter,topStart),normal)/dot(topSpan,normal);
  const mastStation=isVelocino?dot(sub(mastTarget,topStart),forward)/dot(topSpan,forward):0;
  // Lean the stays farther forward while keeping the mast centered above the hub.
  const stayLean=Math.PI/2-headAngle+radians(10);
  const stayNormal=vec(Math.cos(stayLean),-Math.sin(stayLean));
  const tandemSeatTop=add(rearCrank,seatTop);
  const tandemMastAxis=norm(seatTop);
  const tandemSaddleTarget=add(tandemSeatTop,mul(tandemMastAxis,s.tandemMast));
  const seatCluster=isTrials||isLaser?seatTop:isTandem?tandemSeatTop:isVelocino?mix(topStart,topJoint,stationFromDropout(stayNormal))
    :isTall?upperSeat:isMiniCargo?topStart:add(seatTop,mul(norm(sub(bb,seatTop)),seatStayHeight));
  const hasWishbone=s.wishbone&&!isLowRider;
  const raisedStay=!isVelocino&&s.stayRise>0;
  const droppedStay=!isVelocino&&s.stayRise<0;
  const topStayMount=Boolean(!raisedStay&&!droppedStay&&!isChatgpt&&!isTandem&&(s.stayMount||isVelocino));
  const seatAxis=norm(sub(isTall?driveCenter:seatTop,bb));
  const raisedBase=isTandem?tandemSeatTop:isTall?upperSeat:topStart;
  const mastAvailable=isTandem?s.tandemMast:s.seatMastExtension+(isTall?0:Math.hypot(...sub(seatTop,topStart)));
  const rise=Math.min(s.stayRise,Math.max(0,mastAvailable-18));
  const seatTubeBase=isTandem?rearCrank:isTall?driveCenter:bb;
  const minimumStayStation=s.bbShellOD/2+2*radius.seatStay+12;
  const dropRoom=Math.max(0,dot(sub(seatCluster,seatTubeBase),seatAxis)-minimumStayStation);
  const sharedDrop=droppedStay?Math.min(-s.stayRise,dropRoom):0;
  const stayAnchor=raisedStay?add(raisedBase,mul(seatAxis,rise))
    :topStayMount&&!isVelocino?topMountAt(s.stayOffset):add(seatCluster,mul(seatAxis,-sharedDrop));
  const canDropRightStay=!isVelocino&&!topStayMount&&!hasWishbone;
  const canSlideRightStay=topStayMount&&!isVelocino&&!hasWishbone;
  const rightStayDrop=canDropRightStay?Math.min(s.rightStayDrop,Math.max(0,dot(sub(stayAnchor,seatTubeBase),seatAxis)-minimumStayStation)):0;
  const rightTopOffset=canSlideRightStay?s.rightTopStayOffset:0;
  const asymmetricStays=rightStayDrop!==0||rightTopOffset!==0;
  const rightStayAnchor=topStayMount&&!isVelocino?topMountAt(s.stayOffset+rightTopOffset):add(stayAnchor,mul(seatAxis,-rightStayDrop));
  const branches=[];
  const anchorRadius=Math.hypot(stayAnchor[0]-rear[0],stayAnchor[1]-rear[1]);
  const yokeStation=clamp((anchorRadius-rearRadius-55)/(anchorRadius-24),.10,.32);
  const yoke=mix(stayAnchor,dropoutCenter,yokeStation);
  const shoulder=mix(yoke,dropoutCenter,.23);
  const shoulderSpread=Math.min(48,Math.max(36,s.rearTire/2+12));
  const wishboneStem=hasWishbone?{a:stayAnchor,b:yoke,r:10}:null;
  const frameTube=(a,b,r)=>({a,b,r});
  const mastAxis=isVelocino?axis:norm(sub(isTall?driveCenter:seatTop,bb));
  const mastBase=isLaser?seatTop:isVelocino?mix(topStart,topJoint,mastStation):bb;
  const mastLength=isLaser?0:isVelocino?(seatTop[1]-mastBase[1])/axis[1]:s.seatTubeLength;
  const mastJunction=isTall?upperSeat:add(mastBase,mul(mastAxis,mastLength));
  const saddleTarget=isTrials?mastJunction:add(mastJunction,mul(mastAxis,s.seatMastExtension));
  const collarClearance=28;
  const collarEnd=separatePost?add(mastJunction,mul(mastAxis,collarClearance+
    (!isTandem&&raisedStay?Math.max(0,dot(sub(stayAnchor,mastJunction),mastAxis)):0))):saddleTarget;
  const saddleMount=add(collarEnd,mul(mastAxis,
    separatePost?Math.max(12,dot(sub(saddleTarget,collarEnd),mastAxis)):0));
  const mastTop=saddleMount;
  const tandemCollarEnd=separatePost&&isTandem?add(tandemSeatTop,mul(tandemMastAxis,collarClearance+
    (raisedStay?Math.max(0,dot(sub(stayAnchor,tandemSeatTop),tandemMastAxis)):0))):tandemSaddleTarget;
  const stokerBarCenter=add(saddleMount,vec(-195,-60));
  const stokerGrip=side=>add(stokerBarCenter,vec(-22,6,side*215));
  const tandemSaddle=add(tandemCollarEnd,mul(tandemMastAxis,
    separatePost&&isTandem?Math.max(12,dot(sub(tandemSaddleTarget,tandemCollarEnd),tandemMastAxis)):0));
  const seatStock=separatePost?{wall:s.seatWall,bore:s.seatpostDiameter}:{};
  const seatTube={...frameTube(mastBase,isTall?driveCenter:collarEnd,radius.seat),...(!isTall?seatStock:{})};
  const hairpinTop=add(mastTop,vec(-295,43+s.backrestHeight));
  const seatTubeLabel=isLaser?'Seat mast':isTrials?'Seat brace':isTall?'Lower seat tube':separatePost?'Seat tube':isVelocino?'Seat mast':'Seat tube + mast';
  function loopRail(side){
    const radiusRail=radius.top*.68;
    const start=add(topStart,mul(mastAxis,side>0?15:-22));
    const end=fitHeadJoint(start,radiusRail,headTube,side>0?.9:.49);
    const points=Array.from({length:41},(_,i)=>{
      const t=i/40;
      const bulge=Math.sin(Math.PI*t)**1.35;
      const spread=bulge*s.loopWidth*.5;
      return add(mix(start,end,t),vec(0,side*spread*.60,side*spread));
    });
    return {a:start,b:end,r:radiusRail,points,finish:side>0?[45,158,137]:[66,88,94]};
  }
  const topTube=isChatgpt?loopRail(1):{a:topPath[0],b:topJoint,r:radius.top,points:topPath,roundStock:isLaser};
  const returnRail=isChatgpt?loopRail(-1):null;
  const topTubeLabel=isLaser?'Round top tube':isChatgpt?'Upper loop rail':rearTrack?'Step-through tube':'Top tube';
  const downTube={a:bb,b:downJoint,r:radius.down};
  const halfShell=s.bbShellWidth/2,shellRadius=s.bbShellOD/2;
  const bbShell={...frameTube(vec(0,0,-halfShell),vec(0,0,halfShell),shellRadius),
    wall:interfaceWall(shellRadius,s.bbBore,s.mainWall),openEnds:true};
  if(s.bbThread&&s.bbShellOD>=36&&s.bbShellWidth>=38){
    bbShell.innerProfile=[[0,16.5],[s.bbShellWidth,16.5]];
    bbShell.thread={pitch:25.4/24,major:34.798,minor:33,depth:16};
  }
  const laserBB=isLaser?laserBottomBracket(bbShell,downTube):null;
  const downAxis=norm(sub(downTube.b,downTube.a));
  const downLength=Math.hypot(...sub(downTube.b,downTube.a));
  const mounts=[];
  function addMount(name,station,direction,od,id,height){
    const center=add(downTube.a,mul(downAxis,station));
    const base=add(center,mul(direction,downTube.r-.6));
    const tip=add(base,mul(direction,height));
    mounts.push({name,station,base,tip,od,id});
  }
  if(!isTall&&s.bossMount&&downLength>s.bossSpacing+65){
    const start=Math.min(s.bossStation,downLength-s.bossSpacing-32);
    const normal=norm(vec(-downAxis[1],downAxis[0]));
    for(const station of [start,start+s.bossSpacing])addMount('Bottle boss',station,normal,10,4.2,4);
  }
  if(!isTall&&s.cableMount&&downLength>145){
    const inside=Math.min(s.cablePortID,s.cablePortOD-2);
    for(const station of [55,downLength-64])addMount('Cable collar',station,vec(0,0,1),s.cablePortOD,inside,3);
  }
  downTube.throughPorts=mounts.filter(part=>part.name==='Cable collar');
  const bottleSupport=!isLaser&&!isTall&&!isVelocino&&!isChatgpt&&!isMarc&&!rearTrack;
  const bottles=bottleSupport&&s.waterBottles&&!renderingPresetThumbnail?
    planWaterBottles(s,downTube,seatTube,headTube,topTube,mounts.filter(m=>m.name==='Bottle boss')):[];
  if(!renderingPresetThumbnail)syncWaterBottles(s,bottleSupport,bottles);
  const upperHead=isTall?add(headTop,mul(axis,towerLift/axis[1])):headTop;
  const upperParts=isTall?[
    ['Steering extension',frameTube(headTop,upperHead,radius.head),vec(136,43,52)],
    ['Upper top tube',frameTube(upperSeat,add(upperHead,mul(axis,-26)),radius.top),vec(18,94,-60)],
    ['Upper down tube',frameTube(driveCenter,add(upperHead,mul(axis,-104)),radius.down),vec(122,-26,25)],
    [separatePost?'Upper seat tube':'Upper seat tube + mast',
      {...frameTube(driveCenter,collarEnd,radius.seat),...seatStock},vec(-74,44,75)],
    ['Upper BB shell',frameTube(add(driveCenter,vec(0,0,-halfShell)),add(driveCenter,vec(0,0,halfShell)),shellRadius),vec(51,-65,84)]
  ]:[];
  const upperShell=upperParts.at(-1)?.[1];
  const tandemShell=frameTube(add(rearCrank,vec(0,0,-halfShell)),add(rearCrank,vec(0,0,halfShell)),shellRadius);
  const rearMast={...frameTube(rearCrank,tandemCollarEnd,radius.seat),...seatStock};
  const chainReceiver=isTandem?tandemShell:isTall?upperShell:bbShell;
  const tandemParts=isTandem?[
    ['Rear BB shell',tandemShell,vec(-90,-120,35),[]],
    [separatePost?'Rear seat tube':'Rear seat tube + mast',rearMast,vec(-80,35,90),[tandemShell]],
    ['Tandem upper beam',frameTube(tandemSeatTop,seatTop,radius.top*.87),vec(-70,145,-60),[rearMast,seatTube]],
    ['Tandem keel',frameTube(rearCrank,bb,radius.down*.86),vec(-35,-145,-58),[tandemShell,bbShell]]
  ]:[];
  for(const [name,part,offset,receivers] of tandemParts){
    if(tubesExploded)explodedTube(name,part,offset,receivers);
    else{
      receivers.forEach((receiver,i)=>drawFrameJoint(part,i===0?'a':'b',receiver,7));
      frameTubeMesh(part,undefined,receivers);
    }
  }
  for(const [label,part,offset] of upperParts){
    const receivers=part.a===driveCenter?[upperShell]:part.b===driveCenter?[null,upperShell]:[];
    if(tubesExploded)explodedTube(label,part,offset,receivers);
    else frameTubeMesh(part,undefined,receivers);
  }
  for(const side of [-1,1]){
    const dropout=add(rear,vec(0,0,side*rearDropoutOffset));
    if(tubesExploded){
      const fullOffset=vec(side<0?-240:-246,side<0?12:-78,side*96);
      const separation=tubeOffset(fullOffset);
      const first=faces.length;
      trackDropout(add(dropout,separation),side,false);
      const hardware=side<0?rearHardware.brake:rearHardware.hanger;
      const mountZ=side<0?dropoutHalfThickness+(hardware?.faceInset??0)-((hardware?.tabWidth)??0):-dropoutHalfThickness-(hardware?.plate??0);
      renderRearInterface(add(dropout,add(separation,vec(0,0,mountZ))),side,hardware);
      tagExplodedFaces(first,fullOffset,dropout,add(dropout,separation),vec(0,1),0);
      markBlueprintFaces(first,dropout);
      explodedOffsets.set(dropout,separation);
      explodedTubeLengths.push({
        anchor:add(dropout,separation),part:dropout,
        rows:[[side<0?'Left rear dropout':'Right rear dropout','']]
      });
    }else{
      const first=faces.length;
      trackDropout(dropout,side);
      const hardware=side<0?rearHardware.brake:rearHardware.hanger;
      const mountZ=side<0?dropoutHalfThickness+(hardware?.faceInset??0)-((hardware?.tabWidth)??0):-dropoutHalfThickness-(hardware?.plate??0);
      renderRearInterface(add(dropout,vec(0,0,mountZ)),side,hardware);
      markBlueprintFaces(first,dropout);
    }
    const chainOffset=isLowRider?26:laserBB?laserBB.chainOffset:20;
    const chainStay=frameTube(add(isTandem?rearCrank:driveCenter,vec(0,0,side*chainOffset)),add(dropout,vec(24,-9)),radius.chainStay);
    const stayEnd=add(dropout,vec(23,11));
    let seatStay;
    if(wishboneStem){
      // Round the crown into the shoulders, then run straight to each dropout.
      const control=add(mix(yoke,shoulder,.05),vec(0,0,side*shoulderSpread*.8));
      const shoulderEnd=add(shoulder,vec(0,0,side*shoulderSpread));
      const points=Array.from({length:10},(_,i)=>{
        const t=i/9;
        return mix(mix(yoke,control,t),mix(control,shoulderEnd,t),t);
      });
      points.push(stayEnd);
      seatStay={a:yoke,b:stayEnd,r:radius.seatStay,points};
    }else{
      seatStay=frameTube(add(side>0?rightStayAnchor:stayAnchor,vec(0,0,side*8)),stayEnd,radius.seatStay);
    }
    branches.push({
      lowerStay:laserBB?bendRearStay(laserBB.brace(side,dropout),side,rear,s.rearRim,s.rearTire):null,
      chainStay:isLowRider?chainStay:bendRearStay(chainStay,side,rear,s.rearRim,s.rearTire),
      seatStay:isLowRider?seatStay:bendRearStay(seatStay,side,rear,s.rearRim,s.rearTire),
      dropout
    });
  }
  const stayReceiver=isTandem?rearMast:topStayMount?topTube:isTall?upperParts[3][1]:seatTube;
  const mastReceiver=isLaser||isVelocino?topTube:bbShell;
  const topReceivers=[isVelocino||isLaser?null:isTall?upperShell:seatTube,headTube];
  const supportsFrameStress=['current','mini','gravel','road','gravel700','allRoad','bmx'].includes(activeBikePreset)&&!wishboneStem;
  if(supportsFrameStress){
    for(const tube of [headTube,topTube,downTube,seatTube,...branches.flatMap(({chainStay,seatStay})=>[chainStay,seatStay])]){
      tube.stressTube=true;
    }
  }
  if(isLaser)seatTube.unpainted=true;
  if(isMarc){
    const lacquer=[27,34,35];
    for(const part of [headTube,topTube,downTube,seatTube,...branches.flatMap(({chainStay,seatStay})=>[chainStay,seatStay])]){
      part.finish=lacquer;
    }
  }
  let explodedYoke, explodedCrown;
  const markDropout=(stay,part,dropout)=>{
    const contact=stay.b;
    const sourceOffset=explodedOffsets.get(part);
    const outline=explodedEndProfiles.get(part)[part.a===contact?0:1];
    explodedJoints.push({anchor:add(contact,sourceOffset),part,receiver:dropout,contact,outline,sourceOffset});
  };
  if(tubesExploded){
    explodedTube('Head tube',headTube,vec(135,30,0));
    explodedTube(topTubeLabel,topTube,vec(0,105,isChatgpt?85:-25),topReceivers);
    if(returnRail)explodedTube('Lower loop rail',returnRail,vec(-35,86,-105),topReceivers);
    if(!isTall){
      explodedTube('Down tube',downTube,vec(112,-49,40),[bbShell,headTube]);
      explodedTube(seatTubeLabel,seatTube,vec(-13,23,43),[mastReceiver]);
      explodedTube('BB shell',bbShell,vec(15,-110,0));
      if(laserBB)drawExplodableAssembly('BB fillet',vec(65,-195,0),laserBB.draw);
    }
    if(rearAxle)explodedTube('Rear axle tube',rearAxle,vec(-160,-115,0));
    for(const [index,{chainStay,seatStay,lowerStay,dropout}] of branches.entries()){
      const side=index===0?-1:1;
      explodedTube(side<0?'Left chainstay':'Right chainstay',chainStay,vec(-92,-48,side*88),[chainReceiver]);
      markDropout(chainStay,chainStay,dropout);
      if(lowerStay){
        explodedTube(side<0?'Left stabilizer':'Right stabilizer',lowerStay,vec(-98,-150,side*110));
        markDropout(lowerStay,lowerStay,dropout);
      }
      if(!wishboneStem){
        explodedTube(side<0?'Left seat stay':'Right seat stay',seatStay,vec(-110,side*39,side*115),[stayReceiver]);
        markDropout(seatStay,seatStay,dropout);
      }
    }
    if(wishboneStem){
      const [left,right]=branches.map(({seatStay})=>seatStay.points);
      const crownTube={a:left[1],b:right[1],r:radius.seatStay};
      explodedTube('Wishbone stem',wishboneStem,vec(-100,90,30),[stayReceiver,crownTube]);
      explodedYoke={a:left.at(-1),b:right.at(-1),r:radius.seatStay,points:[...left.slice(1).reverse(),...right]};
      explodedTube('Wishbone yoke',explodedYoke,vec(-182,-25,-20));
      explodedOffsets.set(crownTube,explodedOffsets.get(explodedYoke));
      lineupAliases.set(crownTube,explodedYoke);
      explodedCrown=crownTube;
      for(const {seatStay,dropout} of branches)markDropout(seatStay,explodedYoke,dropout);
    }
  }else{
    if(topReceivers[0])drawFrameJoint(topTube,'a',topReceivers[0],7);
    drawFrameJoint(topTube,'b',headTube,8);
    if(returnRail){
      drawFrameJoint(returnRail,'a',seatTube,7);
      drawFrameJoint(returnRail,'b',headTube,7);
    }
    if(!isTall){
      drawFrameJoint(downTube,'a',bbShell,9);
      drawFrameJoint(downTube,'b',headTube,9);
      drawFrameJoint(seatTube,'a',mastReceiver,8);
    }
    for(const {chainStay,seatStay} of branches){
      drawFrameJoint(chainStay,'a',chainReceiver,5);
      drawFrameJoint(chainStay,'b',null,4.5);
      if(!wishboneStem)drawFrameJoint(seatStay,'a',stayReceiver,5);
      drawFrameJoint(seatStay,'b',null,4.5);
    }
    frameTubeMesh(headTube);
    frameTubeMesh(topTube,undefined,topReceivers);
    if(returnRail)frameTubeMesh(returnRail,undefined,topReceivers);
    if(!isTall){
      frameTubeMesh(downTube,undefined,[bbShell,headTube]);
      frameTubeMesh(seatTube,undefined,[mastReceiver]);
      frameTubeMesh(bbShell);
      for(const {base,tip,od,id} of mounts){
        frameTubeMesh({a:base,b:tip,r:od/2,wall:(od-id)/2,unpainted:true,openEnds:true});
      }
    }
    for(const bottle of bottles)drawRefinableMesh(()=>drawWaterBottle(bottle,s.bottleCage));
    if(rearAxle)frameTubeMesh(rearAxle);
    for(const {chainStay,seatStay} of branches){
      frameTubeMesh(chainStay,undefined,[chainReceiver]);
      if(!wishboneStem)frameTubeMesh(seatStay,undefined,[stayReceiver]);
    }
    if(wishboneStem){
      const [left,right]=branches.map(({seatStay})=>seatStay.points);
      const crownTube={a:left[1],b:right[1],r:radius.seatStay,localYoke:true};
      drawFrameJoint(wishboneStem,'a',stayReceiver,6);
      drawFrameJoint(wishboneStem,'b',crownTube,5);
      frameTubeMesh(wishboneStem,undefined,[stayReceiver,crownTube]);
      frameTubeMesh({a:left.at(-1),b:right.at(-1),r:radius.seatStay,
        points:[...left.slice(1).reverse(),...right]});
    }
    if(laserBB){
      laserShoulders(topTube,downTube,branches);
      laserBB.draw();
      for(const {lowerStay} of branches){
        drawFrameJoint(lowerStay,'a',null,5);
        drawFrameJoint(lowerStay,'b',null,3);
        frameTubeMesh(lowerStay);
      }
    }
    drawSteeringMesh(()=>isLaser&&s.forkStyle===0?laserFork(crown,front,axis,s):
      drawFork(crown,front,axis,s.blade,s.frontTire,s.forkStyle,Boolean(rearTrack)));
    if(isBanana)drawBananaSaddle(mastTop,rear,frameMetals[s.frameMaterial],isChopper);
    else if(!isTrials){
      if(separatePost)drawSeparateSeatpost(collarEnd,saddleMount,mastAxis,postRadius,radius.seat);
      lowProfileSaddle(saddleMount,mastAxis,separatePost?postRadius:radius.seat);
    }
    if(rearAxle&&s.rearBench)drawRearBench(rear,rearAxle,rearRadius);
    if(isTandem){
      trackCranks(bb);
      trackCranks(rearCrank,s.chainring);
      trackDrive(bb,rearCrank,32,32,true);
      trackDrive(rearCrank,rear,s.chainring,s.cog);
      if(separatePost)drawSeparateSeatpost(tandemCollarEnd,tandemSaddle,tandemMastAxis,postRadius,radius.seat);
      lowProfileSaddle(tandemSaddle,tandemMastAxis,separatePost?postRadius:radius.seat);
      rod(add(saddleMount,vec(0,-60)),stokerBarCenter,13,colors.black,16);
      tube([stokerGrip(-1),stokerBarCenter,stokerGrip(1)],s.bar/2,[154,162,165],22);
      for(const side of [-1,1])rod(mix(stokerBarCenter,stokerGrip(side),.58),stokerGrip(side),s.bar/2+4.2,colors.black,20);
    }else{
      trackCranks(driveCenter,s.chainring);
      if(isTrials){
        const radius=pitchRadius(s.chainring)+13;
        const arc=Array.from({length:23},(_,i)=>{
          const angle=radians(188+i*7.4);
          return add(driveCenter,vec(radius*Math.cos(angle),radius*Math.sin(angle),s.frontChainline+4));
        });
        tube(arc,5.8,[49,52,53],10);
      }
      trackDrive(driveCenter,rear,s.chainring,s.cog);
      if(s.kit?.rings.length===2)frontDerailleur(driveCenter,s);
    }
  }
  if(isTandem){
    const rearHandleMount=add(seatTop,mul(mastAxis,42));
    const rearBarCenter=add(rearHandleMount,vec(-96,20));
    const barPointAt=z=>add(rearBarCenter,vec(-.23*Math.abs(z),.06*Math.abs(z),z));
    const rearStem=frameTube(rearHandleMount,rearBarCenter,13);
    const rearBarPath=Array.from({length:33},(_,i)=>barPointAt((i-16)*15));
    const rearBar={a:rearBarPath[0],b:rearBarPath.at(-1),r:11.1,points:rearBarPath};
    rearStem.skipBlueprint=rearBar.skipBlueprint=true;
    if(tubesExploded){
      explodedTube('Rear cockpit stem',rearStem,vec(-5,205,83),[seatTube]);
      explodedTube('Rear handlebar',rearBar,vec(-140,205,-104));
    }else{
      frameTubeMesh(rearStem,undefined,[seatTube]);
      frameTubeMesh(rearBar);
      for(const side of [-1,1])rod(barPointAt(side*146),barPointAt(side*241),14,colors.black,22);
    }
  }
  const cargoFrame=isCargo?frontCargoFrame(bbShell,headTube,crown,axis,s.deckLength,s.deckWidth):null;
  if(cargoFrame)drawCargoDeck(cargoFrame,headTube,crown,axis,frameMetals[s.frameMaterial]);
  if(isMiniCargo){
    const metal=frameMetals[s.frameMaterial];
    const rackMount=mix(bb,seatTop,clamp((rear[1]+rearRadius+75)/seatTop[1],0,1));
    drawMiniCargoBasket(headTube,front,frontRadius,s.miniRackLength,s.miniRackWidth,metal);
    drawRearCargoDeck(rackMount,rear,rearRadius,s.miniRearRackLength,s.miniRearRackWidth,metal,branches);
  }
  if(isMarc&&!tubesExploded)drawMarcAccessories(headTube,front,rear,frontRadius,rearRadius,branches);
  if(isRearCargo)drawRearCargoDeck(seatTop,rear,rearRadius,s.deckLength,s.deckWidth,frameMetals[s.frameMaterial],branches,groundAngle);
  if(isDogSidecar)drawDogSidecar(rear,rearRadius,groundAngle,bb,s.sidecarLength,s.sidecarWidth,frameMetals[s.frameMaterial]);
  const hasCargoParts=isCargo||isRearCargo||isMiniCargo||isDogSidecar;
  if(isChopper){
    const metal=frameMetals[s.frameMaterial];
    const tail=add(mastTop,vec(-242,43));
    const shoulder=side=>add(tail,vec(6,-9,side*37));
    const feet=side=>add(rear,vec(12,6,side*rearDropoutOffset));
    const arc=Array.from({length:25},(_,i)=>{
      const angle=Math.PI*i/24;
      return add(hairpinTop,vec((1-Math.sin(angle))*4,-40+40*Math.sin(angle),-32*Math.cos(angle)));
    });
    const path=[feet(-1),shoulder(-1),...arc,shoulder(1),feet(1)];
    drawExplodableAssembly('Hairpin backrest',vec(-125,120,75),()=>{
      tube(path,7.5,metal.body,36,0,2*Math.PI,1,metal);
    },[centerlineLength(path).toFixed(1)+' mm',['Full tube OD','Ø15 mm'],...tubeBendRows(path)]);
    if(tubesExploded)drawExplodableAssembly('Banana saddle',vec(-80,170,-74),()=>drawBananaSaddle(mastTop,rear,metal,true));
  }
  if(tubesExploded&&(hasCargoParts||isChopper||isLowRider||isChatgpt||isTandem||isLaser)){
    drawExplodableAssembly('Front fork',vec(170,-70,32),()=>isLaser&&s.forkStyle===0?laserFork(crown,front,axis,s):
      drawFork(crown,front,axis,s.blade,s.frontTire,s.forkStyle),
      [forkLength+' mm',...(isChopper?[['Extra rake',s.chopperForkRake+'°']]:[])]);
  }
  rearFrameBridges(branches,rear,rearRadius,explodedYoke);
  if(tubesExploded&&s.jointStyle===1){
    const connections=[
      ...(topReceivers[0]?[[topTube,'a',topReceivers[0],7]]:[]),[topTube,'b',headTube,8],
      ...(isTall?[]:[[downTube,'a',bbShell,9],[downTube,'b',headTube,9],[seatTube,'a',mastReceiver,8]]),
      ...(returnRail?[[returnRail,'a',seatTube,7],[returnRail,'b',headTube,7]]:[]),
      ...tandemParts.flatMap(([,part,,receivers])=>receivers.map((receiver,i)=>[part,i===0?'a':'b',receiver,7])),
      ...branches.map(({chainStay})=>[chainStay,'a',chainReceiver,5])
    ];
    if(wishboneStem){
      connections.push([wishboneStem,'a',stayReceiver,6],[wishboneStem,'b',explodedCrown,5]);
    }else{
      for(const {seatStay} of branches)connections.push([seatStay,'a',stayReceiver,5]);
    }
    const receivers=[
      [headTube,'Head tube lug',vec(205,38,110)],
      [isTall?upperParts[3][1]:seatTube,'Seat cluster lug',vec(-26,154,115)],
      [chainReceiver,isTandem?'Rear bottom bracket lug':'Bottom bracket lug',vec(57,-169,95)],
      [topTube,'Top-tube stay lug',vec(32,171,105)]
    ];
    if(isTandem)receivers.push([rearMast,'Rear seat cluster lug',vec(-104,135,90)],[bbShell,'Front bottom bracket lug',vec(64,-160,75)]);
    if(explodedCrown)receivers.push([explodedCrown,'Wishbone crown lug',vec(-190,111,86)]);
    explodedFrameLugs(connections,receivers);
  }
  const base=add(upperHead,mul(axis,10));
  const collarBase=add(base,mul(axis,s.spacer));
  const stemOrigin=isLaser?add(headTop,mul(axis,s.spacer-6)):add(collarBase,mul(axis,17));
  const stemPitch=radians(90-s.head+s.stemAngle);
  const stemDirection=vec(Math.cos(stemPitch),Math.sin(stemPitch));
  const stemElbow=add(stemOrigin,mul(axis,s.stem*.42));
  const stemShoulder=add(stemElbow,mul(stemDirection,s.stem*.58));
  const center=isVelocino?add(stemShoulder,vec(-7,13)):add(stemOrigin,mul(stemDirection,s.stem));
  if(!tubesExploded){
    if(!isLaser)drawHeadset(headTop,headBottom,axis,headTube.r);
    for(let offset=0;offset<s.spacer;offset+=5){
      rod(add(base,mul(axis,offset)),add(base,mul(axis,Math.min(offset+4.65,s.spacer))),18,colors.rim,16);
    }
  }
  // Blend from a straight center to straight grip ends over the selected transition length.
  const half=s.width/2, transition=s.curve;
  const blend=z=>z<transition?z*z/(2*transition):z-transition/2;
  const endBlend=blend(half);
  const barPoint=styledBarPoint(s,center,z=>{
    const swept=blend(Math.abs(z));
    const t=swept/endBlend;
    const lift=clamp((Math.abs(z)/half-.16)/.53,0,1);
    const riseProfile=isBmx||isBanana?lift*lift*(3-2*lift):t*(2-t);
    return add(center,vec(-Math.tan(radians(s.back))*swept,Math.tan(radians(s.up))*swept+s.rise*riseProfile,z));
  },isLaser);
  const barPath=(start,end,divisions)=>Array.from({length:divisions+1},(_,i)=>barPoint(start+(end-start)*i/divisions));
  const wrapped=s.brakeLeverType===3&&[3,4].includes(s.handlebarType);
  const wrapPath=side=>dropWrapPath(s,barPoint,side);
  const hoodGrip=side=>add(barPoint(side*Math.max(0,half-s.brakeLeverInset)),vec(s.brakeLeverReach*.4,6,-side));
  const cockpitExtras=handlebarExtras(s,center,barPoint);
  const hasBarBrace=s.handlebarType===10||(isBmx&&(s.handlebarType===0||s.handlebarType===7));
  {
    const material=frameMetals[s.frameMaterial];
    function drawCollar(sides){
      if(isLaser)return;
      tube([0,1.4,32.6,34].map(at=>add(collarBase,mul(axis,at))),
        i=>[16.9,18,18,16.9][i],material.body,sides,0,2*Math.PI,1,material);
      if(isVelocino){
        tube([stemOrigin,stemElbow],11,material.body,sides,0,2*Math.PI,1,material);
        const pivotFace=z=>add(stemElbow,vec(0,0,z));
        tube([pivotFace(-13),pivotFace(-11),pivotFace(11),pivotFace(13)],
          i=>[10,12,12,10][i],material.body,sides,0,2*Math.PI,1,material);
        for(const side of [-1,1]){
          rod(pivotFace(side*13),pivotFace(side*14.5),4.5,colors.rim,12);
        }
      }
    }

    function drawStemExtension(sides,steps){
      if(isLaser)return laserNose(headTop,crown,center,front,frontRadius);
      if(isVelocino){
        tube([stemElbow,mix(stemElbow,stemShoulder,.84),stemShoulder,center],
          i=>[13,11,10,10][i],material.body,sides,0,2*Math.PI,1,material);
      }else{
        const points=Array.from({length:steps+1},(_,i)=>mix(stemOrigin,center,i/steps));
        tube(points,i=>12+4*(1-i/steps)**1.8,material.body,sides,0,2*Math.PI,1,material);
      }
    }

    const barFinish={...material,gloss:Math.min(material.gloss,12)};
    const drawBar=(points,sides)=>tube(points,s.bar/2,isLaser?laserInk():material.body,sides,0,2*Math.PI,1,isLaser?laserFinish():barFinish);
    const bracePath=[barPoint(-half*.55),barPoint(half*.55)];
    const drawBrace=sides=>tube(bracePath,s.bar*.34,material.body,sides,0,2*Math.PI,1,material);
    function drawGrip(side,sides){
      if(wrapped){
        wrapDropBar(wrapPath(side),side,s.bar/2,componentColor('grip'),sides);
      }else renderGrip(barPoint,side,half,s.bar/2,isLaser?half*.73:117,sides);
    }

    function drawCockpit(detail){
      const sides=detail?96:44;
      drawCollar(sides);
      drawStemExtension(sides,detail?20:10);
      drawBar(barPath(-half,half,detail?220:88),sides);
      drawBikeComputer(s,center,barPoint,isVelocino?stemElbow:stemOrigin);
      if(hasBarBrace)drawBrace(sides);
      for(const {radius,points} of cockpitExtras)tube(points,radius,material.body,sides,0,2*Math.PI,1,material);
      for(const side of [-1,1]){
        drawGrip(side,detail?30:18);
        if(s.brakeLeverType){
          const station=side*Math.max(0,half-s.brakeLeverInset);
          const clampPoint=barPoint(station);
          const clampAxis=norm(sub(barPoint(station+5),barPoint(station-5)));
          rod(add(clampPoint,mul(clampAxis,-6)),add(clampPoint,mul(clampAxis,6)),s.bar/2+2,[54,60,64],18);
          if(s.brakeLeverType===3){
            dropControl(clampPoint,side,s,wrapped?wrapPath(side):null);
            continue;
          }
          const pivot=add(clampPoint,vec(s.brakeLeverReach,-9));
          const tip=add(pivot,vec(-s.brakeLeverLength*Math.sin(radians(s.brakeLeverAngle)),
            -s.brakeLeverLength*Math.cos(radians(s.brakeLeverAngle))*.45,
            side*s.brakeLeverLength*.76));
          rod(clampPoint,pivot,s.brakeLeverType===1?8:6,[44,50,54],16);
          tube([pivot,mix(pivot,tip,.55),tip],i=>[5,4,2.8][i],[130,138,145],14);
        }
      }
    }

    if(tubesExploded){
      const mm=value=>value.toFixed(1)+' mm';
      if(!isLaser)drawExplodableAssembly('Stem collar',vec(40,95,85),()=>drawCollar(32));
      drawExplodableAssembly(isLaser?'Nose fairing':'Stem extension',vec(85,140,85),()=>drawStemExtension(32,10),
        [mm(isVelocino?centerlineLength([stemElbow,stemShoulder,center]):s.stem)]);
      // Straight bars use one blank. Sweep and rise introduce separate transition sections.
      const hasBend=s.handlebarType>1||s.back!==0||s.up!==0||s.rise!==0;
      const hasSteepBend=s.handlebarType>=3||Math.abs(s.back)>=20||Math.abs(s.rise)>=45;
      const inner=Math.min(transition*.5,half*.25),outer=Math.max(transition,half*.55);
      const sections=hasSteepBend?[
        [-half,-outer,'Left bar end'],[-outer,-inner,'Left bar transition'],
        [-inner,inner,'Bar center'],[inner,outer,'Right bar transition'],[outer,half,'Right bar end']
      ]:hasBend?[
        [-half,-outer,'Left bar end'],[-outer,outer,'Bar center'],[outer,half,'Right bar end']
      ]:[[-half,half,'Handlebar']];
      for(const [start,end,name] of sections){
        const points=barPath(start,end,Math.ceil(72*(end-start)/s.width));
        drawExplodableAssembly(name,vec(55,205,85+95*(start+end)/half),()=>drawBar(points,32),
          [mm(centerlineLength(points)),['Full tube OD','Ø'+mm(s.bar)],...tubeBendRows(points),...((start<0&&end>0)?[['Bar width',mm(s.width)]]:[])]);
      }
      for(const {name,radius,points} of cockpitExtras){
        drawExplodableAssembly(name,vec(120,245,100),()=>tube(points,radius,material.body,32,0,2*Math.PI,1,material),
          [mm(centerlineLength(points)),['Full tube OD','Ø'+mm(radius*2)],...tubeBendRows(points)]);
      }
      if(hasBarBrace)drawExplodableAssembly('Bar crossbrace',vec(125,160,85),()=>drawBrace(32),[mm(centerlineLength(bracePath))]);
      for(const [side,name] of [[-1,'Left grip'],[1,'Right grip']]){
        drawExplodableAssembly(name,vec(30,245,85+side*225),()=>drawGrip(side,18));
      }
    }else{
      const first=faces.length;
      drawSteeringMesh(()=>drawCockpit(false));
      jointMeshes.push({first,last:faces.length,draw:()=>drawSteeringMesh(()=>drawCockpit(true))});
    }
  }
  if(s.fixtures&&!tubesExploded&&!isTall){
    function atEnd({a,b,r,points},end,length,isStay=false){
      const joint=end==='a'?a:b, opposite=end==='a'?(points?.[1]??b):(points?.at(-2)??a);
      const sleeveEnd=add(joint,mul(norm(sub(opposite,joint)),length));
      fixtureSleeve(joint,sleeveEnd,r,s.explode,isStay);
      return mix(joint,sleeveEnd,.78);
    }

    // Main junction bodies use paired clamshells joined by the triangular fixture braces.
    fixtureSleeve(mix(headTube.a,headTube.b,.08),mix(headTube.a,headTube.b,.92),headTube.r,s.explode);
    const headTopBrace=atEnd(topTube,'b',67);
    const headDownBrace=atEnd(downTube,'b',61);
    fixtureBrace(headTopBrace,headDownBrace,s.explode);

    const seatFixtureAnchor=isVelocino?seatTube.a:topTube.a;
    const sleeveLength=separatePost?Math.min(55,dot(sub(collarEnd,seatFixtureAnchor),mastAxis)-6):
      Math.min(55,s.seatMastExtension);
    const mastSleeveTop=add(seatFixtureAnchor,mul(mastAxis,sleeveLength));
    fixtureSleeve(add(seatFixtureAnchor,mul(mastAxis,-13)),mastSleeveTop,seatTube.r,s.explode);
    if(rearTrack){
      fixtureSleeve(add(seatCluster,mul(mastAxis,-16)),add(seatCluster,mul(mastAxis,16)),seatTube.r,s.explode,true);
    }
    const seatTopBrace=atEnd(topTube,'a',topStayMount?42:67);
    if(returnRail){
      atEnd(returnRail,'a',48);
      atEnd(returnRail,'b',48);
    }
    fixtureBrace(seatTopBrace,mix(seatFixtureAnchor,mastSleeveTop,.70),s.explode);
    if(raisedStay){
      fixtureSleeve(add(stayAnchor,mul(mastAxis,-16)),add(stayAnchor,mul(mastAxis,16)),seatTube.r,s.explode,true);
    }
    if(topStayMount&&!isVelocino){
      if(Math.abs(rightTopOffset)>32){
        for(const station of [s.stayOffset,s.stayOffset+rightTopOffset]){
          fixtureSleeve(topMountAt(station-16),topMountAt(station+16),topTube.r,s.explode,true);
        }
      }else{
        const start=topMountAt(s.stayOffset+Math.min(0,rightTopOffset)-16);
        const end=topMountAt(s.stayOffset+Math.max(0,rightTopOffset)+16);
        fixtureSleeve(start,end,topTube.r,s.explode,true);
      }
    }

    if(rightStayDrop>30){
      fixtureSleeve(add(rightStayAnchor,mul(mastAxis,-16)),add(rightStayAnchor,mul(mastAxis,16)),seatTube.r,s.explode,true);
    }
    const bbDownBrace=atEnd(downTube,'a',62);
    if(!isVelocino){
      if(!isLaser)fixtureBrace(atEnd(seatTube,'a',65),bbDownBrace,s.explode);
      fixtureSleeve(mix(bbShell.a,bbShell.b,.75),mix(bbShell.a,bbShell.b,.96),bbShell.r,s.explode);
    }
    if(isTandem){
      for(const [,part,,receivers] of tandemParts){
        if(receivers.length)atEnd(part,'a',48);
        if(receivers.length>1)atEnd(part,'b',48);
      }
    }

    if(wishboneStem)atEnd(wishboneStem,'a',Math.min(48,Math.hypot(...sub(yoke,stayAnchor))),true);
    for(const {chainStay,seatStay} of branches){
      atEnd(chainStay,'a',52,true);
      if(!wishboneStem)atEnd(seatStay,'a',55,true);
      atEnd(chainStay,'b',51,true);
      atEnd(seatStay,'b',54,true);
    }
  }
  const tip=s.brakeLeverType===3?hoodGrip(1):barPoint(s.handlebarType?half-55:half);
  const contactY=level(rear)[1]-rearRadius;
  const bbHeight=level(driveCenter)[1]-contactY;
  const chainringClearance=bbHeight-pitchRadius(s.chainring)-sprocketToothTip;
  const cockpitHeight=(rearTrack||isTall)&&!tubesExploded?Math.max(level(barPoint(half))[1],level(tip)[1],...cockpitExtras.flatMap(({points})=>points.map(point=>level(point)[1]))):0;
  const mastFit=Math.max(0,Math.max(level(saddleMount)[1],cockpitHeight,isChopper?level(hairpinTop)[1]:0)-680)+(isMarc?92:0);
  geometry={isDogSidecar,cargoFrame,chopperWidth:isChopper||isTandem||isCargo?front[0]-rear[0]+frontRadius+rearRadius+260:0,pivot:tubesExploded?vec(hasCargoParts||isChopper||isTandem?(front[0]+rear[0])/2-(isRearCargo?85:0):(headTop[0]+rear[0])/2,280+mastFit/2,isDogSidecar?230:0):vec((front[0]+rear[0])/2,170+mastFit/2,isDogSidecar?230:0),mastFit,hasCargoParts,isCargo:isCargo||isRearCargo,level,contactY,front,rear,rearTrack,headTop,headBottom,topJoint,seatTop,stepPoint,bb,downTube:isTall?topTube:downTube,topTube,isVelocino,isTall,mastTop,mastAxis};
  const lightTop=isTandem?tandemSaddle:mastTop;
  geometry.bagBarStraps={point:barPoint,halfWidth:half,radius:s.bar/2};
  geometry.lightMounts={top:lightTop,
    post:sub(lightTop,mul(isTandem?tandemMastAxis:mastAxis,isLaser?Math.min(s.seatMastExtension*.6,88):88)),postRadius:separatePost?postRadius:radius.seat};
  geometry.bagBarMount=barPoint(0);
  geometry.handlebarSteeringAxis=axis;
  if(!renderingPresetThumbnail)updateGeometryDriverReadouts(geometry);
  if(supportsFrameStress&&!tubesExploded){
    geometry.stressModel=frameStressModel(geometry,{seatTube,topTube,headTube,downTube},branches,topStayMount);
  }
  geometry.tubeAngles=isTall?[]:tubeAngleGroups(headTube,topTube,downTube,seatTube,branches[0],topStayMount,wishboneStem,asymmetricStays?branches[1]:null,isVelocino||isLaser,raisedStay);
  {
    const crank=isTandem?bb:driveCenter;
    geometry.riderContact={
      crank,
      standing:isTrials,
      fit:!isBanana&&!isTrials?{
        mastAxis,extensionFloor:separatePost?dot(sub(collarEnd,mastJunction),mastAxis)+12:0,
        steeringAxis:axis,stemDirection,isVelocino
      }:null,
      driveRatio:(s.activeTeeth??s.chainring)/(gravelDrive(s)?s.gravelCog:s.cog),
      saddle:isTrials?add(crank,vec(-85,0)):isBanana?add(mastTop,vec(-76,47)):saddlePoint(saddleMount,add(add(saddleMount,mul(mastAxis,6)),vec(-42,17+12*saddleStyles[s.saddleType].height))),
      sides:[-1,1].map(side=>{
        const lateral=side*(half-55);
        const gripCenter=s.brakeLeverType===3?hoodGrip(side):barPoint(lateral);
        // Keep the hood reference for bike measurements and fitting.
        return {side,gripCenter,tops:wrapped?barTopGrip(s,barPoint,side):null,
          gripAxis:s.brakeLeverType===3?vec(side,0,0):norm(sub(barPoint(lateral+8),barPoint(lateral-8))),
          gripRadius:s.bar/2+4.2,grip:add(gripCenter,vec(0,s.bar/2+7)),
          pedal:add(crank,vec(side*s.crankLength*Math.cos(trackCrankAngle()),side*s.crankLength*Math.sin(trackCrankAngle()),
            side*(65+(pedalPlatform.inner+pedalPlatform.outer)/2)))};
      }),
      wheels:[[front,frontRadius],[rear,rearRadius]]
    };
    if(isTandem)geometry.stokerContact=previewRiderContact(s,rearCrank,
      saddlePoint(tandemSaddle,add(add(tandemSaddle,mul(tandemMastAxis,6)),vec(-42,27))),
      stokerGrip,geometry.riderContact.wheels,{lean:40});
  }
  if(!renderingPresetThumbnail&&!tubesExploded&&!isCargo&&!isTall&&!isTandem&&!isChopper&&!rearTrack&&!isDogSidecar){
    geometry.motionClearance={axis,crown:headBottom,
      frontTire:motionTireSection(s.frontRim,s.frontTire),rearTire:motionTireSection(s.rearRim,s.rearTire),
      pedals:motionPedals(faces,geometry.riderContact.crank)};
  }
  if(!renderingPresetThumbnail){
    geometry.rearClearances=rearTriangleClearances(branches,rearWheelCenters,s.rearRim,s.rearTire,
      isTandem?rearCrank:driveCenter,s.chainring,s.frontChainline,s.chainringThickness);
    if(activeBikePreset==='current'){
      geometry.rearKit={stayRadii:branches.map(({chainStay})=>chainStay.r),rearRim:s.rearRim,
        rearTire:s.rearTire,chainring:s.chainring,frontChainline:s.frontChainline,chainringThickness:s.chainringThickness};
    }
    updateRearClearanceControls(geometry.rearClearances);
  }
  for(const control of inputs.get('stayRise'))control.disabled=isVelocino;
  inputs.get('stayMount')[0].disabled=isChatgpt||isTandem;
  for(const control of inputs.get('stayOffset'))control.disabled=!topStayMount||isVelocino;
  for(const control of inputs.get('rightStayDrop'))control.disabled=!canDropRightStay;
  for(const control of inputs.get('rightTopStayOffset'))control.disabled=!canSlideRightStay;
  const tubeLengths=[
    [isTall?'Crank-to-steering tube':topTubeLabel,topTube],['Head tube',headTube],
    ...(returnRail?[['Lower loop rail',returnRail]]:[]),
    ...(isTall?[]:[['Down tube',downTube],...(isVelocino||isLaser?[]:[['Seat tube to junction',{a:bb,b:seatTop}]]),[seatTubeLabel,seatTube,.85]]),
    ['Chainstay (each)',branches[1].chainStay],
    ...(laserBB?[['Stabilizer (each)',branches[1].lowerStay]]:[]),
    ...(cargoFrame?cargoFrame.parts:[]),
    ...upperParts.map(([label,part])=>[label,part]),
    ...tandemParts.map(([label,part])=>[label,part]),
    ...(wishboneStem?[['Wishbone stem',wishboneStem],['Wishbone leg (each)',branches[1].seatStay]]:
      asymmetricStays?[['Left seat stay',branches[0].seatStay],['Right seat stay',branches[1].seatStay]]:
        [['Seat stay (each)',branches[1].seatStay]])
  ].map(([label,{a,b,points=[a,b]},position=.5])=>{
    const length=centerlineLength(points);
    const anchor=points.length>2?mix(points.at(-2),b,.45):mix(a,b,position);
    return {label,anchor,mirror:label.endsWith(' (each)'),value:length.toFixed(1)+' mm'};
  });
  geometry.blueprintFork={crown,axle:front};
  if(activeBikePreset==='downhillHardtail'){
    geometry.stepFork={crown,axle:front,axis,length:Math.hypot(...sub(crown,front)),offset:s.rake,
      old:s.frontOLD,axleDiameter:s.frontAxleDia,...hardtailForkDropout(s),steererLength:s.headLength+9+s.spacer+38,
      brake:brakeBossGeometry(s,'front')};
  }
  geometry.frameInterfaces={headTube,bbShell,mounts,dropoutOutline:trackDropoutOutline,
    dropoutThickness:2*dropoutHalfThickness,throughAxle:s.rearThroughAxle,axlePitch:rearHardware.hanger?.axlePitch??s.thruThreadPitch,rearHardware,seatCount:branches.length};
  geometry.blueprintSections=[
    {key:'B',name:topTubeLabel,part:topTube,wall:frameStockWall(topTubeLabel)},
    {key:'C',name:'Down tube',part:downTube,wall:frameStockWall('Down tube')},
    {key:'D',name:isLaser?'Seat mast':'Seat tube',part:seatTube,wall:s.seatWall}
  ];
  geometry.rearStayDrawing=branches.map(({chainStay,seatStay,lowerStay})=>({chainStay,seatStay,lowerStay}));
  geometry.bagSeatStays=branches.map(({seatStay})=>seatStay);
  geometry.fixtureMap=fixtureMapModel([
    headTube,topTube,downTube,seatTube,
    ...(cargoFrame?cargoFrame.parts.map(([,part])=>part):[]),
    ...(returnRail?[returnRail]:[]),
    ...upperParts.map(([,part])=>part),...tandemParts.map(([,part])=>part),
    ...branches.flatMap(({chainStay,seatStay,lowerStay})=>lowerStay?[chainStay,seatStay,lowerStay]:[chainStay,seatStay])
  ],{bottom:chainReceiver===bbShell?bb:mix(chainReceiver.a,chainReceiver.b,.5),
    head:mix(headTop,headBottom,.5),seat:stayAnchor,rear});
  geometry.tubeLengths=tubeLengths;
  if(!renderingPresetThumbnail)updateFrameComparison(geometry);
  setReadouts($('#tubeLengths'),tubeLengths.map(({label,value})=>[label,value]));
  setReadouts($('#cockpitStats'),[
    ['Bar width',s.width+' mm'],['Grip reach',Math.round(level(tip)[0])+' mm'],
    ['Grip stack',Math.round(level(tip)[1])+' mm']
  ]);
  const cassette=gravelDrive(s);
  const frontLine=s.activeLine??s.frontChainline;
  const rearLine=cassette?cassettePlane(s,s.gravelCog):s.rearChainline;
  setReadouts($('#drivetrainStats'),[
    ...(cassette?[['Cassette',s.kit?gearRange(s.kit)+' · '+s.kit.cogs.length+' speed':'10–46T · 13 speed']]:[]),
    ['Gear ratio',((s.activeTeeth??s.chainring)/(cassette?s.gravelCog:s.cog)).toFixed(2)+':1'],
    ['Chainline difference',frontLine===rearLine?'0.0 mm':
      `${Math.abs(frontLine-rearLine).toFixed(1)} mm · front ${frontLine>rearLine?'outboard':'inboard'}`],
    ['Chainring ground clearance',Math.round(chainringClearance)+' mm']
  ]);
  schedule();
}
const readoutSignatures=new WeakMap();
function setReadouts(container,measurements){
  const signature=JSON.stringify(measurements);
  if(readoutSignatures.get(container)===signature)return;
  readoutSignatures.set(container,signature);
  container.replaceChildren(...measurements.map(([label,value])=>{
    const element=document.createElement('div');
    const strong=document.createElement('strong');
    element.textContent=label;
    strong.textContent=value;
    element.append(strong);
    return element;
  }));
}
function drawGeometryGuides(project,line,width,height,occupied){
  const {headTop,headBottom,seatTop,topJoint,bb,rear,rearTrack,stepPoint}=geometry;
  const textColor='#e2e9e3', guideColor='#a9b9a6';
  const inner=rearTrack?rearTrack/2:state.rearOLD/2;
  const oldLabel=(rearTrack?'REAR TRACK ':'OLD ')+2*inner+' mm';
  const slope=Math.atan2(topJoint[1]-seatTop[1],topJoint[0]-seatTop[0])*180/Math.PI;
  const angle=value=>value.toFixed(1).replace(/\.0$/,'').replace('-','−')+'°';

  function guide(points,color=guideColor){
    ctx.setLineDash([5,4]);
    for(let i=1;i<points.length;i++)line(project(points[i-1]),project(points[i]),color);
    ctx.setLineDash([]);
  }
  function dimension(a,b,color=guideColor){
    guide([a,b],color);
    const p=project(a), q=project(b);
    const dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy);
    if(length<2)return;
    for(const [x,y] of [p,q]){
      line([x-4*dy/length,y+4*dx/length],[x+4*dy/length,y-4*dx/length],color);
    }
  }
  function label(text,point,dx,dy,color=textColor){
    ctx.font='13px ui-monospace, monospace';
    ctx.textBaseline='middle';
    const w=ctx.measureText(text).width+14;
    const [px,py]=project(point);
    const x=clamp(px+dx-w/2,5,Math.max(5,width-w-5));
    const y=clamp(py+dy-11,5,Math.max(5,height-27));
    occupied.push({x,y,w,h:22});
    ctx.fillStyle='#121713ed';
    ctx.fillRect(x,y,w,22);
    ctx.fillStyle=color;
    ctx.fillText(text,x+7,y+11);
  }

  if(activeView==='Orbit'||activeView==='Side'){
    const mastGuide=geometry.isVelocino?geometry.mastTop:seatTop;
    const seatLeg=add(mastGuide,mul(geometry.mastAxis,-82));
    guide([seatLeg,mastGuide,add(mastGuide,vec(0,-82))]);
    label(geometry.isVelocino?'MAST '+angle(state.head):'ST '+angle(state.seat),mastGuide,9,-27);
    guide([headBottom,headTop,add(headTop,vec(0,-100))]);
    label('HT '+angle(state.head),headTop,21,-22);
    if(stepPoint){
      label('STEP-THROUGH',stepPoint,0,-19,accent);
    }else{
      const datum=vec(topJoint[0],seatTop[1]);
      guide([seatTop,datum,topJoint],accent);
      label('TOP SLOPE '+angle(slope),mix(seatTop,topJoint,.5),0,-24,accent);
    }
    const dropTop=vec(bb[0]-38,rear[1]), dropBottom=vec(bb[0]-38,bb[1]);
    guide([rear,dropTop]);
    guide([dropBottom,bb]);
    dimension(dropTop,dropBottom);
    label((state.drop<0?'BB RISE ':'BB DROP ')+Math.abs(state.drop)+' mm',dropBottom,15,24);
    label(oldLabel,rear,-27,28);
  }
  if(activeView==='Top'||activeView==='Rear'||activeView==='Orbit'){
    const oldCenter=add(rear,vec(activeView==='Top'?-75:0,activeView==='Top'?0:64));
    const a=add(oldCenter,vec(0,0,-inner)), b=add(oldCenter,vec(0,0,inner));
    dimension(a,b);
    for(const side of [-1,1])guide([add(rear,vec(0,0,side*inner)),side<0?a:b]);
    if(activeView!=='Orbit')label(oldLabel,oldCenter,0,-18);
  }
  if(activeView==='Front'){
    label(rearTrack?oldLabel:'REAR '+oldLabel,rear,0,28);
  }
}
function drawTubeReadouts(readouts,project,line,width,height,occupied){
  const font='12px ui-monospace, monospace';
  const layouts=[];
  for(const {title,anchor,rows,outline} of readouts){
    const [px,py]=project(anchor);
    if(px<-25||px>width+25||py<-25||py>height+25)continue;
    ctx.font=font;
    const w=Math.ceil(Math.max(...rows.map(([label,value])=>ctx.measureText(value?label+'   '+value:label).width)))+16;
    const h=(title?26:7)+rows.length*17;
    const direction=px>width/2?1:-1;
    const overlap=({x,y})=>occupied.reduce((area,box)=>
      area+Math.max(0,Math.min(x+w+5,box.x+box.w)-Math.max(x-5,box.x))*
      Math.max(0,Math.min(y+h+5,box.y+box.h)-Math.max(y-5,box.y)),0);
    const candidates=[
      [direction,0],[direction,-h],[direction,h],[-direction,0],
      [-direction,-h],[-direction,h],[0,-h-24],[0,h+24]
    ].map(([side,dy])=>({
      x:clamp(px+side*(w/2+24)-w/2,7,Math.max(7,width-w-7)),
      y:clamp(py+dy-h/2,7,Math.max(7,height-h-34))
    }));
    candidates.sort((a,b)=>overlap(a)-overlap(b));
    const {x,y}=candidates[0];
    occupied.push({x,y,w,h});
    layouts.push({title,rows,px,py,x,y,w,h,outline});
  }
  ctx.textBaseline='middle';
  ctx.textAlign='left';
  for(const {px,py,x,y,w,h,outline} of layouts){
    line([px,py],[clamp(px,x,x+w),clamp(py,y,y+h)],accentLine);
    if(outline){
      const points=outline.map(project);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(points[0][0],points[0][1]);
      for(const [sx,sy] of points.slice(1))ctx.lineTo(sx,sy);
      ctx.closePath();
      ctx.strokeStyle='#151321';
      ctx.lineWidth=4;
      ctx.stroke();
      ctx.strokeStyle=accent;
      ctx.lineWidth=1.8;
      ctx.stroke();
      ctx.restore();
    }else{
      ctx.fillStyle=accent;
      ctx.fillRect(px-2,py-2,4,4);
    }
  }
  for(const {title,rows,x,y,w,h} of layouts){
    ctx.fillStyle='#384339';
    ctx.fillRect(x,y,w,h);
    ctx.fillStyle='#141915f5';
    ctx.fillRect(x+1,y+1,w-2,h-2);
    if(title){
      ctx.font='600 12px system-ui, sans-serif';
      ctx.fillStyle='#f0f4ee';
      ctx.fillText(title,x+8,y+13);
    }
    ctx.font=font;
    rows.forEach(([label,value],i)=>{
      const baseline=y+(title?29:12)+17*i;
      ctx.fillStyle=value?'#c3cdc2':accent;
      ctx.fillText(label,x+8,baseline);
      if(value){
        ctx.fillStyle=accent;
        ctx.fillText(value,x+w-8-ctx.measureText(value).width,baseline);
      }
    });
  }
}
function drawFrameLogo(project,forward,scale,ctx,frame=geometry,preset=activeBikePreset,areas){
  const tube=frame.isUnicycle?frame.stem:frame.isVelocino?frame.topTube:(frame.logoTube??frame.downTube);
  if(!tube)return;
  const startAt=frame.isUnicycle?.51:frame.isVelocino?.63:.40;
  const endAt=frame.isUnicycle?.96:.93;
  if(preset==='leMarc'&&tube&&Math.abs(forward[2])>.36){
    const a=project(mix(tube.a,tube.b,.30)),b=project(mix(tube.a,tube.b,.86));
    const [start,end]=a[0]<b[0]?[a,b]:[b,a];
    const span=Math.hypot(end[0]-start[0],end[1]-start[1]);
    if(span<18)return;
    ctx.save();
    ctx.translate((start[0]+end[0])/2,(start[1]+end[1])/2);
    ctx.rotate(Math.atan2(end[1]-start[1],end[0]-start[0]));
    ctx.font='italic 600 '+Math.max(5,tube.r*scale*1.3)+'px Baskerville, "Times New Roman", serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillStyle='#efe0b8';
    const flagHeight=clamp(tube.r*scale*.76,4,14),stripe=flagHeight*.46;
    const labelWidth=Math.min(span-flagHeight*1.9,ctx.measureText('Le Marc').width);
    const flagStart=labelWidth/2+flagHeight*.37;
    areas?.push(decalArea(mix(start,end,.5),end[0]-start[0],end[1]-start[1],
      span+flagHeight*2,Math.max(12,tube.r*scale*2.5)));
    ctx.fillText('Le Marc',-flagHeight*.67,0,labelWidth);
    ctx.translate(-flagHeight*.67,0);
    ctx.fillStyle='#e9dfca';
    ctx.fillRect(flagStart-.5,-flagHeight/2-.5,stripe*3+1,flagHeight+1);
    for(const [i,color] of ['#244da1','#f6f3ea','#da3645'].entries()){
      ctx.fillStyle=color;
      ctx.fillRect(flagStart+stripe*i,-flagHeight/2,stripe,flagHeight);
    }
    ctx.restore();
    return;
  }
  const wordmark=preset==='chatgpt'?'GPT':preset==='trike'?'MANANG':'TANO';
  drawTubeWordmark(tube,startAt,endAt,wordmark,project,forward,scale,ctx,areas);
}
function flagSymbol(region){
  return String.fromCodePoint(...Array.from(region,letter=>0x1f1e6+letter.charCodeAt(0)-65));
}
function drawRiderNameDecal(name,region,frame,project,forward,scale,ctx,areas){
  const tube=frame.topTube??frame.logoTube??frame.stem;
  const facing=Math.abs(forward[2]);
  if(!name||!tube||facing<.36)return;
  const path=tube.points??[tube.a,tube.b];
  const seat=frame.seatTop??frame.mastTop;
  const fromRear=seat&&Math.hypot(...sub(path.at(-1),seat))<Math.hypot(...sub(path[0],seat))
    ?path.slice().reverse():path;
  let remaining=25.4;
  let anchor,direction;
  for(let i=1;i<fromRear.length;i++){
    const delta=sub(fromRear[i],fromRear[i-1]);
    const length=Math.hypot(...delta);
    if(length>remaining){
      direction=mul(delta,1/length);
      anchor=add(fromRear[i-1],mul(direction,remaining));
      break;
    }
    remaining-=length;
  }
  if(!anchor)return;
  const start=project(anchor),end=project(add(anchor,mul(direction,140)));
  const order=start[0]<=end[0]?1:-1;
  const dx=(end[0]-start[0])*order,dy=(end[1]-start[1])*order;
  const span=Math.hypot(dx,dy);
  const size=Math.min(tube.r*scale*.87,span*.26);
  if(size<3||span<16)return;

  ctx.save();
  ctx.translate(start[0],start[1]);
  ctx.rotate(Math.atan2(dy,dx));
  ctx.globalAlpha=clamp((facing-.36)/.24,0,1);
  const nameFont='italic 800 '+size+'px system-ui,sans-serif';
  ctx.font=nameFont;
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  const padding=size*.34;
  const flag=region?flagSymbol(region):'';
  const flagSpace=flag?size*1.65:0;
  const textWidth=Math.min(span-2*padding-flagSpace,ctx.measureText(name).width);
  if(textWidth<=0){ctx.restore();return;}
  const width=textWidth+2*padding+flagSpace;
  const left=order===1?0:-width;
  areas?.push(decalArea(mix(start,end,width/(2*span)),dx,dy,width+size*.5,size*2));
  ctx.fillStyle='#171820';
  ctx.beginPath();
  ctx.roundRect(left,-size*.71,width,size*1.42,size*.24);
  ctx.fill();
  ctx.fillStyle='#f9f8f4';
  if(flag){
    ctx.font=size+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.fillText(flag,left+padding+flagSpace*.42,0,flagSpace);
    ctx.font=nameFont;
  }
  ctx.fillText(name,left+padding+flagSpace+textWidth/2,0,textWidth);
  ctx.restore();
}
function drawTubeWordmark({a,b,r},startAt,endAt,wordmark,project,forward,scale,ctx,areas){
  const facing=Math.abs(forward[2]);
  if(facing<.36)return;

  // Use the projected centerline so the entire word stays on the same tube surface.
  const start=project(mix(a,b,startAt)), end=project(mix(a,b,endAt));
  const order=start[0]<=end[0]?1:-1;
  const dx=(end[0]-start[0])*order, dy=(end[1]-start[1])*order;
  const length=Math.hypot(dx,dy);
  const center=project(mix(a,b,(startAt+endAt)/2));
  const inkHeight=r*scale*1.75;
  if(length<16||inkHeight<3)return;

  ctx.save();
  ctx.translate(center[0],center[1]);
  ctx.rotate(Math.atan2(dy,dx));
  ctx.globalAlpha=clamp((facing-.36)/.24,0,1);
  ctx.font='italic 900 100px "Arial Black", system-ui, sans-serif';
  ctx.textAlign='left';
  ctx.textBaseline='alphabetic';
  const letters=[...wordmark].map(letter=>({letter,metrics:ctx.measureText(letter)}));
  const pairAdjustments=wordmark==='MANANG'?[-4,-3,-6,-3,-5]:[-22,-3,-5];
  const outline=11, weight=8.5;
  let inkWidth=0;
  for(const [index,glyph] of letters.entries()){
    const {actualBoundingBoxLeft:left=0,actualBoundingBoxRight:right=glyph.metrics.width}=glyph.metrics;
    glyph.x=inkWidth+left;
    inkWidth+=left+right+(pairAdjustments[index]??0);
  }
  const ascent=Math.max(...letters.map(({metrics})=>metrics.actualBoundingBoxAscent||72));
  const descent=Math.max(...letters.map(({metrics})=>metrics.actualBoundingBoxDescent||0));
  const vertical=inkHeight/(ascent+descent+outline);
  const horizontal=Math.min(vertical*1.42,length*.87/(inkWidth+outline));
  areas?.push(decalArea(center,dx,dy,horizontal*(inkWidth+outline),inkHeight));
  ctx.scale(horizontal,vertical);
  const baseline=(ascent-descent)/2;
  const centerX=inkWidth/2;
  ctx.lineJoin='round';
  // Paint the keyline first so it sits around the word instead of splitting adjacent letters.
  ctx.strokeStyle='#dce2e4';
  ctx.lineWidth=outline;
  for(const {letter,x} of letters)ctx.strokeText(letter,x-centerX,baseline);
  ctx.strokeStyle='#161a20';
  ctx.lineWidth=weight;
  ctx.fillStyle=ctx.strokeStyle;
  for(const {letter,x} of letters){
    ctx.strokeText(letter,x-centerX,baseline);
    ctx.fillText(letter,x-centerX,baseline);
  }
  ctx.restore();
}
function explodedJointReadouts(){
  return explodedJoints.flatMap(({anchor,part,receiver,contact,outline,sourceOffset},i)=>{
    const offset=explodedOffsets.get(receiver);
    if(!offset)return [];
    const id='J'+String(i+1).padStart(2,'0');
    const rows=[[id,'']];
    const shift=sub(offset,sourceOffset);
    return [
      {anchor,part,rows,outline},
      {anchor:add(contact,offset),part:receiver,rows,outline:outline.map(point=>add(point,shift))}
    ];
  });
}
function rotationAround(axis,angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  return point=>add(add(mul(point,c),mul(cross(axis,point),s)),mul(axis,dot(axis,point)*(1-c)));
}
function planTubeLineup(){
  if(lineupBounds)return lineupBounds;
  let cursor=0,height=0;
  const row=[...explodedParts.values()].sort((a,b)=>b.diameter-a.diameter);
  for(const item of row){
    const direction=norm(geometry.level(item.direction));
    const up=vec(0,direction[1]<0?-1:1);
    const axis=norm(cross(direction,up));
    const angle=Math.acos(clamp(dot(direction,up),-1,1));
    const rotate=angle<.0001?point=>point:rotationAround(axis,angle);
    const origin=geometry.level(item.center);
    let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
    for(const {points} of item.mesh)for(const point of points){
      const [x,y]=rotate(sub(geometry.level(point),origin));
      left=Math.min(left,x);right=Math.max(right,x);
      bottom=Math.min(bottom,y);top=Math.max(top,y);
    }
    Object.assign(item,{origin,axis,angle,bottom,station:cursor-left});
    cursor+=right-left+42;
    height=Math.max(height,top-bottom);
  }
  const width=Math.max(1,cursor-42);
  for(const item of row)item.destination=vec(item.station-width/2,-height/2-item.bottom);
  lineupBounds={width,height};
  return lineupBounds;
}
function lineupTransforms(){
  const transforms=new Map();
  for(const [part,item] of explodedParts){
    const rotate=item.angle<.0001?point=>point:rotationAround(item.axis,item.angle*lineupMix);
    const position=mix(item.origin,item.destination,lineupMix);
    transforms.set(part,{rotate,point:world=>add(position,rotate(sub(world,item.origin)))});
  }
  for(const [alias,part] of lineupAliases)transforms.set(alias,transforms.get(part));
  return transforms;
}
let fixtureOpeningView,tubeCameraFrame,tubeExplosionCamera;
const riderGhostButton=$('#showRiderGhost'),closeRiderPreview=$('#closeRiderPreview');
const riderDisplay=$('#riderDisplay');
const riderFitTools=$('#riderFitTools'),riderCrankPosition=$('#riderCrankPosition');
const riderToolbar=riderDisplay.querySelector('.rider-toolbar'),riderPhaseControls=$('#riderPhaseControls');
function placeRiderCrankControls(){
  const mobile=mobileToolbar.matches;
  const home=mobile?riderToolbar:riderFitTools;
  if(riderPhaseControls.parentElement===home)return;
  const active=document.activeElement;
  if(mobile)home.append(riderPhaseControls);
  else home.prepend(riderPhaseControls);
  riderPhaseControls.hidden=riderFitTools.hidden;
  if(riderPhaseControls.contains(active))active.focus({preventScroll:true});
}
const riderCrankDegrees=$('#riderCrankDegrees'),riderLivePedaling=$('#riderLivePedaling');
const riderContactGuides=$('#riderContactGuides'),riderFitMetrics=$('#riderFitMetrics');
let manualCrankPosition=null,showRiderContacts=false;
function updateCrankPosition(degrees,live){
  const value=String(degrees);
  if(riderCrankPosition.value!==value)riderCrankPosition.value=value;
  if(riderCrankDegrees.value!==value+'°')riderCrankDegrees.value=value+'°';
  if((riderLivePedaling.getAttribute('aria-pressed')==='true')!==live){
    riderLivePedaling.setAttribute('aria-pressed',String(live));
  }
}
function scrubRiderCrank(degrees){
  manualCrankPosition=degrees;
  showRiderReference=false;
  riderReferenceButton.setAttribute('aria-pressed','false');
  schedule();
}
riderCrankPosition.oninput=()=>scrubRiderCrank(Number(riderCrankPosition.value));
$('#riderCrankBottom').onclick=()=>{
  scrubRiderCrank(180);
  orient('Side');
};
riderLivePedaling.onclick=()=>{
  scrubRiderCrank(null);
  pedalClock.angle=Math.PI/2-trackCrankAngle()-radians(Number(riderCrankPosition.value));
  pedalClock.last=null;
};
riderContactGuides.onclick=()=>{
  showRiderContacts=!showRiderContacts;
  riderContactGuides.setAttribute('aria-pressed',String(showRiderContacts));
  schedule();
};
const riderFitToolsButton=$('#toggleRiderFitTools');
riderFitToolsButton.onclick=()=>{
  riderFitTools.hidden=!riderFitTools.hidden;
  riderPhaseControls.hidden=riderFitTools.hidden;
  riderFitToolsButton.setAttribute('aria-expanded',String(!riderFitTools.hidden));
  schedule();
};
const riderGeometryButton=$('#toggleRiderGeometry'),riderAngleSummary=$('#riderAngleSummary');
let riderDisplayStyle='mesh';
const riderReferenceButton=$('#toggleRiderReference');
let showRiderGeometry=false,riderGeometryOpacity=0;
let riderGeometryAnimation,riderGeometryCamera=false,riderGeometryPerspective=null;
function setRiderGeometry(enabled){
  showRiderGeometry=enabled;
  riderGeometryButton.setAttribute('aria-pressed',String(enabled));
  cancelAnimationFrame(riderGeometryAnimation);
  const target=enabled?1:0;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    riderGeometryOpacity=target;
    if(enabled)orient('Side');
    schedule();
    return;
  }
  const fromOpacity=riderGeometryOpacity,fromYaw=yaw,fromPitch=pitch;
  const yawDelta=Math.atan2(Math.sin(-yaw),Math.cos(-yaw));
  const fromPerspective=riderGeometryPerspective??(activeView==='Orbit'?1:0);
  riderGeometryCamera=enabled&&(Math.abs(yawDelta)>.001||Math.abs(fromPitch)>.001||fromPerspective>0);
  if(!riderGeometryCamera)riderGeometryPerspective=null;
  const started=performance.now(),duration=enabled?620:300;
  function advance(now){
    const t=clamp((now-started)/duration,0,1);
    const eased=t*t*(3-2*t);
    if(riderGeometryCamera){
      yaw=fromYaw+yawDelta*eased;
      pitch=fromPitch*(1-eased);
      riderGeometryPerspective=fromPerspective*(1-eased);
    }
    const opacityProgress=enabled?t*t:eased;
    riderGeometryOpacity=fromOpacity+(target-fromOpacity)*opacityProgress;
    if(t<1)riderGeometryAnimation=requestAnimationFrame(advance);
    else if(riderGeometryCamera){
      riderGeometryCamera=false;
      riderGeometryPerspective=null;
      orient('Side');
    }
    schedule();
  }
  riderGeometryAnimation=requestAnimationFrame(advance);
}
let showRiderReference=false;
riderReferenceButton.onclick=()=>{
  showRiderReference=!showRiderReference;
  riderReferenceButton.setAttribute('aria-pressed',String(showRiderReference));
  if(showRiderReference){
    manualCrankPosition=null;
    orient('Side');
  }
  schedule();
};
const riderStyles=riderDisplay.querySelectorAll('[data-style]');
function setRiderDisplayStyle(style){
  riderDisplayStyle=style;
  for(const option of riderStyles){
    option.setAttribute('aria-pressed',String(option.dataset.style===style));
  }
  schedule();
}
for(const button of riderStyles){
  button.onclick=()=>{
    const dressed=button.dataset.style==='mesh'&&riderDisplayStyle==='mesh'&&riderKit.atlas;
    setRiderDisplayStyle(dressed?'fit':button.dataset.style);
    if(dressed)setRiderGeometry(false);
    else if(riderKit.atlas)outfitRequest++;
    if(!riderKit.atlas){setRiderGeometry(false);loadPreviewRider();}
  };
}
let outfitRequest=0,detachLooks;
let riderImport;
function riderModule(){
  return riderImport??=import('./studio/character.mjs?v=outfits-1').catch(error=>{
    riderImport=null;
    throw error;
  });
}
// Begin the dynamic import on intent, keeping the initial bike independent.
function prepareRider(){
  if(!riderKit.atlas)riderModule().then(({preparePreview})=>preparePreview()).catch(()=>{});
}
// A rider-specific link returning to the bike is likely to reopen Preview.
// Only prepare it after the first bike paint, outside mobile memory budgets.
function queueRiderPreview(){
  if(touchGraphics||!window.requestIdleCallback||!new URLSearchParams(location.search).has('look'))return;
  requestIdleCallback(async()=>{
    if(document.hidden||riderGhostOn||riderKit.atlas||!geometry?.riderContact)return;
    try{
      const {previewKit}=await riderModule();
      if(riderGhostOn||riderKit.atlas)return;
      const kit=await previewKit();
      if(riderGhostOn||riderKit.atlas||!geometry?.riderContact||document.hidden)return;
      const rider=riderSilhouette(geometry.riderContact,0);
      posedSurfaces(rider,true,kit);
    }catch{/* A later click can retry with the normal loading path. */}
  });
}
for(const button of [riderGhostButton,$('#openCharacter'),$('#characterMenu')]){
  for(const type of ['pointerenter','focus','touchstart'])button.addEventListener(type,prepareRider,{passive:true});
}
async function loadPreviewRider(style='fit'){
  const request=++outfitRequest;
  try{
    const {previewKit,preparePortrait}=await riderModule();
    const kit=await previewKit();
    if(request!==outfitRequest||!(riderGhostOn||windEnabled))return;
    riderKit=kit;riderUpperCache=null;
    if(style&&riderGhostOn&&!showRiderGeometry)setRiderDisplayStyle(style);
    else schedule();
    // Never block the first painted mesh with standing rig preparation.
    if(!touchGraphics&&window.requestIdleCallback)setTimeout(()=>{
      if(request!==outfitRequest||!riderGhostOn||document.hidden)return;
      requestIdleCallback(()=>{
        if(riderKit===kit&&riderGhostOn&&!document.hidden&&!$('#characterStudio[open]'))
          preparePortrait(kit,riderDimensions(riderFit.measurements),surfacesForKit);
      });
    },riderRevealDuration);
  }catch(error){console.warn('Using mesh preview',error);}
}
const poseTools=$('#poseTools'),poseButton=$('#poseRider'),poseReset=$('#resetRiderPose');
let poseAPI,displayPose,poseMode=false,poseEdits={},lastCrank=0,gripReleaseUntil=0;
function togglePose(active){
  poseMode=active;
  poseButton.setAttribute('aria-pressed',active);
  poseButton.textContent=active?'Done':'Pose rider';
  if(active){
    stopPreviewOrbit();
    orient('Side');
  }else displayPose?.([],{});
  schedule();
}
poseButton.onclick=()=>togglePose(!poseMode);
poseReset.onclick=()=>{poseEdits={};lastCrank=manualCrankPosition??0;schedule();};
async function showOutfitStrip(){
  const {previewRail,riderPose}=await riderModule();
  if(!riderGhostOn)return;
  poseAPI=riderPose;
  displayPose??=poseAPI.handles(canvas,(edits,name)=>{
    if(name!=='Pedal'&&poseEdits.crank==null)delete edits.crank;
    if(name==='Elbow'&&!riderMotionPreference.matches)gripReleaseUntil=performance.now()+170;
    poseEdits=edits;
    schedule();
  });
  schedule();
  detachLooks?.();
  detachLooks=previewRail($('#rideLooks'),()=>{
    setRiderGeometry(false);
    loadPreviewRider();
  },openCharacterStudio);
}
riderGeometryButton.onclick=()=>{outfitRequest++;setRiderGeometry(!showRiderGeometry);};
let riderGhostOn=false,riderGhostMix=0,riderGhostReveal=1,riderGhostAnimation;
let riderLayer;
const riderRevealDuration=420;
// Keep one continuous phase for the crank, chain, wheels and both feet.
// A hidden tab or slow frame must never advance through unseen poses.
const pedalClock={angle:0,last:null};
function advancePedals(clock,now,playing){
  if(playing&&clock.last!==null){
    const elapsed=clamp(now-clock.last,0,40);
    clock.angle-=elapsed*2*Math.PI/16000;
  }
  clock.last=playing?now:null;
  return clock.angle;
}
function setRiderGhost(enabled,fadeDuration=320){
  if(enabled&&!riderGhostOn){
    if(mobileToolbar.matches){
      const height=$('body>header').getBoundingClientRect().height;
      document.body.style.setProperty('--rider-preview-header-height',height+'px');
    }
    pedalClock.angle=0;
    pedalClock.last=null;
    manualCrankPosition=null;
    setRiderDisplayStyle(riderKit.atlas?'fit':'mesh');
    setRiderGeometry(false);
  }
  if(!enabled)pedalClock.last=null;
  riderGhostOn=enabled;
  if(enabled){
    if(!riderKit.atlas)loadPreviewRider('mesh');
    showOutfitStrip().catch(error=>console.warn('Outfits unavailable',error));
  }
  else{
    outfitRequest++;
    poseTools.hidden=true;
    if(poseMode)togglePose(false);
    poseEdits={};
    detachLooks?.();detachLooks=null;
  }
  riderGhostButton.setAttribute('aria-pressed',String(enabled));
  if(!enabled&&previewWheelieOn)setPreviewWheelie(false);
  hideMobileLandingAnalysis();
  closeRiderPreview.hidden=!enabled;
  cancelAnimationFrame(riderGhostAnimation);
  const target=enabled?1:0,startValue=riderGhostMix;
  riderGhostReveal=1;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    riderGhostMix=target;
    schedule();
    return;
  }
  const start=performance.now();
  const reveal=enabled&&startValue===0;
  const duration=reveal?riderRevealDuration:fadeDuration;
  if(reveal)riderGhostReveal=0;
  function animate(now){
    const progress=clamp((now-start)/duration,0,1);
    const mixProgress=reveal?clamp(progress/.82,0,1):progress;
    riderGhostMix=startValue+(target-startValue)*easeTubeMotion(mixProgress);
    if(reveal)riderGhostReveal=progress;
    schedule();
    if(progress<1)riderGhostAnimation=requestAnimationFrame(animate);
  }
  riderGhostAnimation=requestAnimationFrame(animate);
}
riderGhostButton.onclick=()=>{
  const enabled=!riderGhostOn;
  setRiderGhost(enabled);
  if(enabled&&riderGhostOn){
    // Always enter Preview in mesh, including after wearing a kit. Load the
    // saved silhouette without switching to the dressed view on completion.
    if(riderKit.atlas)setRiderDisplayStyle('mesh');
    closeRiderPreview.focus({preventScroll:true});
  }
};
closeRiderPreview.onclick=()=>{
  if(!riderGhostOn)return;
  setRiderGhost(false);
  riderGhostButton.focus({preventScroll:true});
};
function riderJoint(a,b,firstLength,secondLength,preferredBend,softReach=0){
  const delta=sub(b,a),actual=Math.hypot(...delta);
  if(actual<1)return a;
  const reach=firstLength+secondLength;
  if(!softReach&&actual>=reach)return mix(a,b,firstLength/reach);
  const axis=mul(delta,1/actual);
  let distance=Math.max(actual,Math.abs(firstLength-secondLength)+1);
  // Ease into extension with a matching slope at the join. Distribute
  // residual overreach across both segments, keeping the endpoints fixed.
  if(softReach&&distance>reach-softReach){
    const t=(distance-reach+softReach)/softReach;
    distance=reach-softReach/Math.sqrt(1+2*t+3*t*t);
  }
  const along=(firstLength**2-secondLength**2+distance**2)/(2*distance);
  const height=Math.sqrt(Math.max(0,firstLength**2-along**2));
  const bend=norm(sub(preferredBend,mul(axis,dot(preferredBend,axis))));
  return add(a,add(mul(axis,along*actual/distance),mul(bend,height)));
}
// Use one measurement conversion for the riding and standing rigs.
// Lengths are in millimetres, mass is in kilograms.
function riderDimensions(measurements){
  const height=clamp((measurements.height??175)*10,900,2350);
  const arm=clamp((measurements.arm??height*.033)*10,height*.22,height*.46);
  const leg=clamp((measurements.inseam??height*.046)*10,height*.32,height*.58);
  const torso=clamp((measurements.torso??height*.030)*10,height*.20,height*.44);
  const shoulderWidth=clamp((measurements.shoulders??height*.023)*10,height*.14,height*.32);
  // Scale soft tissue against a height-matched reference build. Joint lengths
  // and measured shoulder span stay tied to their own measurements.
  const referenceWeight=73*(height/1750)**3;
  const massRatio=measurements.weight>0?measurements.weight/referenceWeight:1;
  const build=1+.65*Math.tanh(Math.log(massRatio)*.7);
  return {height,arm,leg,torso,shoulderWidth,build};
}
function riderSilhouette(contact,pedalAngle=0,fit=riderFit,sway=0,leanOverride,pull=0,salute,previewPose=false){
  const measurements=fit.measurements;
  const {height,arm,leg,torso,shoulderWidth,build}=riderDimensions(measurements);
  const upright=['velocino','cargoMini','cargoRear','trike'].includes(activeBikePreset);
  const onTops=contact.sides.every(s=>s.tops);
  if(onTops)contact={...contact,sides:contact.sides.map(s=>({...s,...s.tops}))};
  const road=onTops&&activeBikePreset==='road';
  const requestedLean=contact.lean??leanOverride??({relaxed:12,upright:22,moderate:39,sport:48,low:57,aero:66})[fit.flexibility]??
    (riderProfile?.feel==='upright'||upright?26:riderProfile?.feel==='sport'?52:undefined);
  // Leave the neutral fit comparison and saved posture choices intact.
  const preferredLean=requestedLean??40;
  const poseLean=requestedLean??(road?43:onTops?41:preferredLean);
  const hipHeight=contact.standing?leg*.91:height*(.052+.019*pull);
  const hip=add(contact.saddle,vec(-height*.064*pull,hipHeight,sway*.24));
  // The measured torso starts at the crotch, below the seated hip joint.
  const torsoSpan=torso-height*.034;
  const shoulderAt=degrees=>{
    const lean=radians(degrees);
    return add(hip,vec(Math.sin(lean)*torsoSpan,Math.cos(lean)*torsoSpan));
  };
  const leanCost=degrees=>{
    const candidate=shoulderAt(degrees);
    const stretch=Math.max(...contact.sides.map(({side,grip})=>
      Math.hypot(...sub(grip,add(candidate,vec(0,0,side*shoulderWidth/2))))));
    // Reserve the palm length between the wrist and the tape.
    const armReserve=height*((onTops?.035:.007)-.039*pull);
    return (degrees-poseLean)**2+Math.max(0,stretch-arm-armReserve)**2;
  };
  const minLean=contact.recumbent?-68:8,maxLean=contact.recumbent?-24:75;
  let bestLean=minLean,bestScore=Infinity;
  for(let degrees=minLean;degrees<=maxLean;degrees++){
    const score=leanCost(degrees);
    if(score<bestScore){bestLean=degrees;bestScore=score;}
  }
  if(leanOverride!==undefined&&bestLean>minLean&&bestLean<maxLean){
    const left=leanCost(bestLean-1),right=leanCost(bestLean+1);
    const curvature=left+right-2*bestScore;
    if(curvature>0)bestLean+=clamp((left-right)/(2*curvature),-.5,.5);
  }
  const shoulder=add(shoulderAt(bestLean),vec(0,0,sway));
  // The base of the neck follows the spine. The skull comes forward
  // with increasing lean, so the jaw clears the leading shoulder.
  const lean=radians(bestLean);
  const neck=add(shoulder,vec(height*.050*Math.sin(lean),height*.050*Math.cos(lean)));
  // The skull projects forward over the sternum as the torso lowers.
  // Rotate the cervical span into the reach instead of simply lifting
  // the head above the neck, while preserving the upright position.
  const tuck=clamp((bestLean-16)/46,0,1);
  const cervical=radians(25+44*tuck);
  const head=add(neck,vec(height*.067*Math.sin(cervical),height*.067*Math.cos(cervical)));
  // Keep the head mesh reusable during continuous wind and trick animation.
  const gazePitch=leanOverride===undefined?.18*tuck:.09;
  const sides=contact.sides.map(({side,grip,gripCenter,gripAxis,gripRadius,pedal:restingPedal})=>{
    const pedal=rotateRiderCrank(restingPedal,contact.crank,contact.stationary?0:pedalAngle);
    const shoulderPoint=add(shoulder,vec(0,0,side*shoulderWidth/2));
    const hipPoint=add(hip,vec(0,0,side*shoulderWidth*.26));
    const gesture=side===salute?.side?salute.amount:0;
    let barWrist=add(grip,mul(norm(sub(shoulderPoint,grip)),height*.017));
    let gripPitch,regrip,elbow;
    if(gripCenter&&gripAxis&&!gesture){
      // The joint is behind the palm, not at the contact patch. Rotate
      // about the actual swept grip and solve the forearm in that plane.
      const axis=mul(norm(gripAxis),(Math.sign(gripAxis[2])||1)*side);
      const up=norm(sub(vec(0,1),mul(axis,axis[1])));
      const forward=mul(cross(up,axis),side);
      const k=height/1800;
      // Solve both joints around the same bar. A slight opening while
      // dragging lets the fingers roll with the palm before closing again.
      regrip=(origin,flare=0,release=0)=>{
        const clearance=release*2.5*k;
        const rise=27*k+(gripRadius||15)+clearance;
        const pole=vec(-1,-.28-.48*pull,side*(.36+.14*pull+flare));
        const solve=wrist=>riderJoint(origin,wrist,arm*.5,arm*.5,pole,previewPose?arm*.018:0);
        let elbow=solve(add(grip,mul(norm(sub(origin,grip)),height*.017)));
        let wrist,gripPitch;
        for(let pass=0;pass<8;pass++){
          const v=sub(elbow,gripCenter),x=-dot(v,forward),y=dot(v,up);
          gripPitch=clamp(Math.atan2(y,x)-.20-Math.atan2(rise-15*k,Math.hypot(x,y)),-1.2,1.65);
          const c=Math.cos(gripPitch),t=Math.sin(gripPitch);
          wrist=add(gripCenter,add(mul(forward,-73*k*c+rise*t),mul(up,73*k*t+rise*c)));
          elbow=solve(wrist);
        }
        return {wrist,gripPitch,elbow,clearance};
      };
      ({gripPitch,wrist:barWrist,elbow}=regrip(shoulderPoint));
    }
    let wrist=barWrist,pointing=null;
    if(gesture){
      const reach=norm(add(salute.direction,vec(.24,.32,side*.14)));
      const target=add(shoulderPoint,mul(reach,arm*.90));
      const arc=height*.035*Math.sin(Math.PI*gesture);
      wrist=add(mix(barWrist,target,gesture),vec(0,arc,side*arc*.25));
      pointing=norm(add(mix(norm(sub(grip,barWrist)),salute.direction,gesture),vec(0,arc/height,0)));
    }
    const hipToAnkle=leg+height*.018;
    const pedalLeg=origin=>{
      let footPoint=riderFootPose(pedal,side,pedalAngle,height);
      let ankle=footPoint(-.064,.043);
      if(previewPose){
        // Roll the heel up before the knee locks. Pivot the entire shoe
        // about the cleat, including through the bottom of the stroke.
        const t=clamp((Math.hypot(...sub(origin,ankle))/hipToAnkle-.935)/.115,0,1);
        if(t>0){
          footPoint=riderFootPose(pedal,side,pedalAngle,height,.32*t*t*(3-2*t));
          ankle=footPoint(-.064,.043);
        }
      }
      const pole=contact.recumbent?vec(0,1,side*.12):vec(1,.06,side*.12);
      const knee=riderJoint(origin,ankle,hipToAnkle*.52,hipToAnkle*.48,pole,previewPose?hipToAnkle*.045:0);
      return {knee,ankle,footPoint,toe:footPoint(.051,.012)};
    };
    return {side,shoulder:shoulderPoint,hip:hipPoint,gripPitch,regrip,grip,gripCenter,gripAxis,gripRadius,wrist,pointing,gesture,
      elbow:elbow??riderJoint(shoulderPoint,wrist,arm*.50,arm*.50,vec(-1+.62*gesture,-.28-.48*pull,side*(.36+.14*pull+.63*gesture))),
      armLength:arm,thighLength:hipToAnkle*.52,shinLength:hipToAnkle*.48,pedal,pedalLeg,...pedalLeg(hipPoint)};
  });
  return {hip,shoulder,neck,head,sides,height,build,shoulderWidth,preferredLean,gazePitch};
}
function riderFootPose(pedal,side,pedalAngle,height,heelLift=0){
  // Lift the heel as the pedal returns under the hip. Rotate about
  // the ball of the foot so the cleat stays on the pedal.
  const phase=pedalAngle+trackCrankAngle()+(side<0?Math.PI:0);
  const pitch=-.215+.205*Math.cos(phase)-.03*Math.sin(phase)-heelLift;
  const ball=add(pedal,vec(0,pedalPlatform.radius*pedalPlatform.thicknessScale));
  const sole=.006-.002-.48*.004;
  return (x,y,z=0)=>rotateRiderCrank(add(ball,vec(x*height,(y-sole)*height,z*height)),ball,pitch);
}
function rotateRiderCrank(point,pivot,angle){
  if(!angle)return point;
  const [x,y]=sub(point,pivot);
  const cosine=Math.cos(angle),sine=Math.sin(angle);
  return vec(pivot[0]+x*cosine-y*sine,pivot[1]+x*sine+y*cosine,point[2]);
}
// Meshcapade SMPL_male (SMPL-Body, CC BY 4.0). Cropped, simplified and
// reposed for Studio. See the source and license links in Rider measurements.
const riderUpperMeshData='RwwuGNgBIDw9AuUB5zsxAloCIDycAXICeDxYAOwAXTvVAjIBPTuiAicBbzuyAucAjTvpAoMCGjzO/2cCMzx9/34CLzw7AIECdTwXAYMCNzwKAdwAeDyNAxgBYDwoAxkBeDw/A38A+ztcA2UBHTxt/hgBVTxz/mkCpjt8AYcCuTsoAZMCzDvQAM4BXjza/tUAVTxf/tkAGDw//o8AGDww/hQBhzqcAscAsTq7AhgD3zmVAWcDCDpKAe4CETqCAb4CvTnVAUYDdjjWAikEIji+AkIEgDhgAloE8TjsAcID4DhTAj8DzjibAhsEyzcTA6sDyTcwAwUEcDdYA7cD0DVvBAgDJDZaBPIChTW8BE8DhTWvBBYEhDKcBdsDjzKtBbcDQzKpBfQDMTKVBb4GZzX/AuUG7jW5AqQG5TXpApMGojUSA9IEaDrl/44EkDrZ/1IEAjq0AJQE1DnLABAGAzPMA/gFLjMCBPEF0DL1AwIGnjLAA8YEDS+BBHcEDC/UBHAEmy7UBMEEmy5+BIAGli8iAXAGNC8qAXMGMy+VAIUGjy+KAGUGOS8CAHcGjy/3/wIFnjUdBBYF6TXqA3cEDDYYBGQEvzVKBEMK/TCwAQYKcDGqAf4JzjCtATsKWzCsAUcGFyukAWEG9iqNAE4GTyuLAEEGjysSATQJYzZZAXIJmDb7ABcJtjZaASsJPzfwALYIxDaoAaYGmDQ2A7sGxTQcA3AGKzVbA9IGYzGA/98GsjFr/+IGujHY/9cGajH1/9QGfjFuAJ8GSjD5AJcGMjDV/7EGhjBHAN8FnjWhA4wFczXrA+sF/DTfAzUDbDGMBe0DhzFaBfMF1SqzArEFsiorA18FLiqhA/UFdiq/AiQE4i8NBWcEQzDNBMEDqjA7Bc4D6C9HBagEVypUBLEEvCpMBEwEqSqgBEIEQSqpBNwDLir+BNUDwSkHBfQDGDeWA44DGjeqAyYDGDe8AxwDxTbxA4EDxjbhA+kEcjInBbwEcjJLBaEEHjJABYMEyjErBQ4HKjTNASMHPzSrATgHhjQEAnEGfyomAV0GAirCAXcGQCqaAJkEiylgBDQEbim2BMsD6CgKBS0EBCm2BJEEIylhBHIHrTP4/m8HujNJ/1UHuTNV/1sHqjMQ/1gHhTPC/ngHnTO1/msCOzLKBZ8C3jG6BbYCczLSBecC+zLPBUoCpjLQBZcENTHNBFwENDH3BJ0EoTCfBN0EpjBlBNEE9TCCBBICODGzBaYBRzKxBUcCbDZDBE4CvDYSBMMCZTecA1gCXTezA1cCBThTA4QB7zd+A4cBnDerA1QCWTgkA00Cqzj3Al4CpDkPAiYCDjrzAaoGOTQdA7sGADTfAlAFaCmpA1YFhzcb/LUFgTdD/JIFLjce/DMFMTf3++8EiDf0+5AFfjn7AKoFHDr//wsHGjT1/MkGBzTF/IAHqjOj/YMHujOF/ZkHlDOI/REGfiuG//cF1iuF/yAGwCsEAE0GDysEACgGJSuE/4UFxjAw/akFFzE0/ekF6zCL/SEGxjDr/esFITDx/QsB3zbt+3UB8TbQ+2MBRza0+/0AODbS+9sC5DfD+2QCxzfI+2wCFzjh++cCNTjf+3cDojgK/GgDUjjo+4QEgjfP+2kEJzet+5wGLTGz/q8GdjGo/sIGwjGe/vsGrDJw/g0HyTIP/00EtzrO/5wExjpk/1YE6jpY/44E4Trq/n0CcDod/UoCIDra/JkBvjKk+6QBRjK4+78AXzLq+7MAOjPQ+xoBNjOy+/wGMzOf/fAGTDNu/e0G5zLe/aQG0zJk/bkG9TJn/RoG7DFJ/WoGDDKb/VkGYjHr/fUFrDFC/csA+i9f/MkAejBE/DQBajAl/DUB6y9A/KABWDAX/J0BWi9O/IIHejM3AI8HWTN9AHIH2TPrAHIHtDNHAGUI0jMg/dIIpjMv/bgIkjMt/dUH9DFw//YHsjG7/7EHljIZALoHUTJ5/+cFQTrm/rIFSTp4/z0G+TkRADQGFjqA/yMGHzrp/qgHvjJA/rIHxTIH/uwHMzLr/c0HIDJg/poKxTFrARUL4DCAATIIFDHN/gIIcDHQ/qEIvTBJ/hsFxi88/ewEuyvw/dMEHCzw/ScFDSxD/kQFsCtC/nYF/Sui/pQFoyui/mcGVioLAEUGaiqF/xUF8yrw/XAF7SpB/s4FhCqg/kEDfDv7/noDYDvq/gsDgTug/vYCUDs6/gkDmjsS/8gGtyUNANoGnSWiAM8GJCX3/+4GeCRwANMGiiTb/6gGmyRD/6kGMiVi/6cGwiV5/2kBIjul/cYBNDvE/QECdDsM/oEB8Dp//Z4G0yaS/7YGwSYlAMIGoCa3AM4GIiavAGQDODvN/5gDRTtY/yMDKzs0AA0DBjuNAEAD3TqHAEcDjzrfAL8Cxzo1Ad8GdiUuAegGvCSkAf4GKySRARUC1Tt7/oMBujsq/kIApzvk/W0GiSmtAGEGnikcAEUGrymT/1sBKSZo+1sBlSaO++4BlCaN++8BKSZn+3cCKiZx+9YFxCmn/jUFySnz/S8FKirx/VcGpSnJAWYGbSk/AQADRyicBVkD+CdCBWMDYihRBWoDzyhcBQgDtyirBZ0A1ydmBpIAaCdKBl0BhSc3Bm8B9SdVBuEAOiN8BfcAwiN5BVgAryORBU8AMCOTBUUAxCKaBYUAxCKSBWQGZiW+AkYG3yXAAvUFryUuAxEGNSUtA44FeiWKA78FgySQAyoGtiQtA38G5SS3AnMEwSlv/WgEJipy/VsEjip1/XwD/yos/W4DcCsv/T8EZit4/Z0D/TAw/EAEDjFX/BAEuDBj/KkE0DCV/FwEKDCu/HwDnDBE/OEBBje0+zgCbDZ++9MDxCKzBMcDBSOuBA8DGSPkBCMDxCLmBI8B4CiCBpcBXCmLBuAAOCmhBtUAxyiWBg4DKSmyBbICjSn+Ba4CFin7BVICfSk9BkwCAyk4BsMBuSyBBrIBQSyFBiMCRSxcBpECSCwjBqcCvSweBtICsS0NBuYCLS7/BXECLi41Bl8CsS1EBooCFDDLBfsCbjCUBZEC+DCmBQwCpTDFBRACJDDoBXsBVzZcBIABpjYyBLQGFiU5As8GjCQsArIG0SOnAugG/CMcAr0GyCXCAaYGQibLAZsGmCVCAuUFWinPAtYF/SjMAi0Gmyo7AjEGtS9kAigGPS9bAjcGPDB5AnYDLDO3BaUE2izp/UEFsiyY/nQFdjEQBIYFLjHYA2MFwzDjA6QF3TCXA6gFmDHcAxcGrjErAw4GMzELA1YGpzGcAnEG4jFnAkIGXjIQA/wG5DPxAJYBITAABg4BHi9SBo0BKC9IBg0CKy8wBhICqS8OBtMBBSg7BicCqCf4BRkC6SMtBbAB1yNMBZUBPCNRBQECQyM0BXcBxCJfBeMBxCJCBY0CCyQHBQYCQi9O/AoCwC80/A0CPjAY/HoCHjAp/K0AaTco/BYBejcO/CMBmjha/LcAiDhw/LgAyDiD/PwARju2/bMA0Tpk/X0Jqi9m/mMJEzAk/q8JtS80/jYKbS8g/v0JVy9F/pwCuDKf+84CHjLF+yoCNzK2+xcCtTKd+/8BNTOO+xwHpDlEANkGjjm8ANAGODk3AWkHSznlAG0HejlbAFQGFTjK/CQGdzjj/EcGyTgx/d0Gkzh9/XICRiUy+2wCzyQb+0kB0iQc+1IBRiUu+58B9yzQ/JsBbS25/AQCXC24/AkC5yzQ/HMC1yzb/H4CZCzx/BICcSzn/KYBfizm/AwEQTLt+2QE8TEi/LAD/jHs+1ADYTLC+9EBYDOpBSIC3jORBWwBDTRbBXsBQTOZBaMJaDGF/XAJKjGY/UMJuzF4/cQIzzGL/dQJvDF+/fIFNysN/8wFjS0+/8EFNC1S/4IFSy3b/o8FpS3F/jsFZC1v/lkFGy4+/joGoi/m/iUGUC/v/vQFYy9z/lAGqDBV/qsG1jFB/mYHrjPO/QoHIjOv/1kGlDbJAukF3TbYAsYFSzZKA/wFLDY5A1MFzzY3AxoFOjcIAwUF6jZOA3MDeznjAQ4EVjmzAdEDnTmIAZwCRTlqArUCBzmeAmEBETndAjYBcjof/SMB/jnh/LkA7Tnu/L4AJzoH/VIA3jn6/PD/EToU/bAETjlXAV4CXjq7AcABNjowAjEB3zmJAn0B6zlbAmULgjH8ACcL9THtAKILEjEKAWECDjwW/9ELnDFdAJQLEjJLAEcGfDjYAW4G6DiMATsGXzkWARACPzv+AUkCVzu2AYoBFztuAiIGJiyGAQ4GDCwMAhQGsCsYAucF8SuNAu7/syyrBun/PSywBmIAsiytBswAOSyuBhAAgS8tBgoADC9LBpAAiS8wBpEB0yqLBpgBTyuIBrYAPyutBrAAwCqqBqsALiqoBiUBRSqkBk0A2SiIBlIAJSmOBj4JCDSPAYoJPjRoAWkJmzR0AbcIbTS3ARgDEyqpBVoCdCo1BtEGoTO2AY0BJjG6BRoBkDDlBdEC/TOKBXUDwzOMBWUDtzBoBcQD+zA9BZ4JhjSa/YcJYTSC/VgJjjRq/TYM/DBw/ysM3DAh/60LxzHo/rwL8DE4//sLjzGs/5cIfzBq/9UIJDBt/9MIODC//5YIljC8/18IEjEOAGUJUS8n/2YKDDDe/RkKajDE/VQKnDC7/S8LADD3/c4LczBZ/p8LTDAs/lsLtjAV/o4L3jBE/hMLIzH8/XMLcTFh/rULBjF7/lkJUzA7Af4IoDD6ACMJGTCyAJYJ5S85AUkJ5zBuAdYJbDQxARsKkTTnAN0JUjX5AJgJKDVIAUgHbjR3AXcHcTSwAWoHljTIAW4KxDIcAbYK3DLVAIYKUDPVAD4KNDMgAVwKwTPcABQKojMmASQKqTJbAWoIADI+ATMIYzJHARYIPzIFAQQIHTK4AHQIVDGwADwIeTEO/soIyjAP/j0IqzOzAYYI4jO3AbwGjDM/AvwG6DLP/0sFMDKqBFkFczK0BEAF6jGSBNMG5jHAAMQGCDIzAagGejGLAbwGUjEOAZMFGTJCBMoDFC9jBcoCDzg1A8oCZjgCA5EGhDBB/28G6C9e/0oGQy92/+II6zKmATEJHTOhAVIIfDJ1/S4IXjKU/RUIuTJ8/UwFJzMq/H8F6zJf/DgFrjJM/P8E7TIW/HkEAjPR+8wEMTPj+/cJNTVA/s8JeDUx/lEK8zTH/hkK8jRM/jsKmTXK/3YKxDQyAHoK4jRt/1QKQjVq/y4KnzVl/80G+SU8AbwGcyZDAfsG4SNKAAgHSSMcAN4GYSOF/6oGeSPz/qoGByQf/4cEvihcBHwEWihSBNsEgCj7AzYFpiidA6IDAiSgBJwDiCSdBBEDRiTWBDMKEzWZAAsHvyPeACAHACNVARwHJyO0AMYEhSs5BGUEdyuPBAEEbyvjBOUEziwhBNwEXCwoBDAFcCzJAzcF3yzCA3oFiCxiA4EF9CxZA4oFYy1TAyUGPy1iAR4G9CzmABcGZC1JADIGsi3HADEGoi1WAdwFLCx///YFbCz0/wkGFSz9/xUGVCx3ADcDdS63/DwD5y6d/JcDVy7l/PwDoy4B/e4Dzy05/ZID6C0D/TIDAi7V/K4GxDPN/IsGrDO+/JkKXjQtAM4KIDRk/yUINjFm//sHfjEa/wUIvjJSAeIHEjNdAacI0jXSAb0IijXJAYYI+DTUAc8IRDW+AfALnDEFAN4ElyM2BPYEGSNDBHkFSiP6A2AFyyPvA/EFdyOeA9kF/yOXA0oFTCThA88FBjlvAUoFrjjEAewGpzO1AOYHwjOjAQ4LaTJb/msLOTLE/ugKNjIk/rQH3DLCAIUNBClEAl8NRCk0AkIN7yi1AX4N9yh4ADoNSSldAHUNUSkkALkNAilDAP0NtChnAIgLZCwMAWgLsCwFAYILqCulAKwLDSwVAToPmSsxAlgPMytcAoMPkSurAVwP8yt4AUUP/ivEARwP/ysGAlMN4ys/AjMNTiwWAu4MJSz3Ac8MkSv8AfQMKCshAgMPriwNAf0OwixcAecNSCrKAr8NqyqtAoANhSqMAkkNXipjAqgNmimXAtgNwSnBApMMDip0AcsMrCmKAdkM2CnLAXEMnyqaAR0NwSpDAr0OgSuKAtsOGiutAgAPkCtjAsEPYirYAI8PuyqdANMPhiooAbIPAitBAdwPpSp4Ad0PLSr8AP0OuCrr/zoPZCogAPwONir8/zkOqCqD/30O2CqV/7cLSiuqAO4L5iqzAAEMQSs0AWkMTyoeACQMqSoQAFkMpCrG/5YMsCqJ/+AMXCqg/ykNCSq7/3QNsS24AZANYi3eAd8Nei3PAcINyi2kAekNHS5WAWwO2S3/AEUOHC7PAJQOiS00AcUNiC7T/8ANPC6i/58NbS6O/58Nsy6///oN6ysP/6wNtysA/xMN0iva/mIN/ivW/jwMyivx/oMMgysG/0IMYysw/4UL3Ctd//kLDCzk/qoKsC3u/qcKZS0n/5EK3C3aALcK/C0SAZUKNi4ZAW8KFy7fAC4KPy6fAK0MOi80AQwNIS8LAfAMUS/7APcMmy+kAIkMeS8sAcYMGSy6/tEKEi2XAA4LYy0EAe4LAS5UAS4MJC5dAY0MGC5rAQoNii5aAZINtS4DATsNzi4nAccMLC1d/tAMey1r/h8Ngy2Z/h8NMC2E/lALHyxg/4cLhCzm/o8Lgy0+AaoLSi09AaEKSS6P/gILcC5I/isKMy4p/xMKgi7v/g4KFi8yAeoJ+C7zAKkKBS+AARIL4S6KAfQKry+sAbEKhS+jAYYMUDCIAB0MODAeAeAM2C/4/6oMNTDn/w4Nmi9WAEsK+S5W/kkMvDB7AK8J5i4q/2sKoS1SAIcKRy0GAG8OhiroAtoMaC2gAfcMGC3BAUENQC3YAewMbS66/hANjS7w/hEN1S4a/8YNWy00/xsOWy3B/wUOKC1s/2EODi36/yYM0C1C/v4LAC47/jcMJy5F/hAMBC9xAYcM4y8E//wMZy96/50Mey/e/kkMri+K/nwMYC+h/sALmy+DAXULsC4h/jsL/C4W/rEL1C4i/uILly4v/lALbjCHAWYMZTA4/1EMSTDt/nsOYikBADkOsCnW/zIPaylHALsOFCkvAGMLpSsAAJsLVSsBACkLGyxWAOYKgywEAKAMvyneAGIMHyrMAG0PkipVACMPaystALML7yyU/oYL1Cy7/vgJWC4MAEsJgC8RAIcJFy8SAEwOCC57AHkN3C6t/9oPvSrFAUsJbS+//5sNECuNAisOUiupAjELkC2V/v8KfS5oAZML3ywoAcgMqSvr/oUOOC1IAEkAXDc//PD/6Ddm/JoGujBlAX0G6DDwAWAGmjAsAlEF9S/hA5wFBTB/AwYF6y84BNcG3jK9AFYH4jPR/6EIzTBgAJkGXjIGAicK/C23//YMnSlFAML/WyhmBggCNSnP/BwC3Ciq/KMB1Sie/I8BLynG/A0BLCm//P8Ajynf/H0Bkyng/PQBmSnl/AUAjyht/I8A2iiV/D8BISg3/KYALyg4/AkAOCg+/JEFNieZ/REGsCeY/jkG0iZ8/vIFyib7/aAFwSaF/V0GAyil/3MGpyei//kFEiij/mcGSSgzAG8GLyjBAJUGdCfBAIwGlCcyAGUGCyhNAUcG4yfSAVoGgyfSAXYGridNAYwGtSbOAQ4GuybCAsEFjCYuA5IEfyUiBIIE8iUoBBgERyVjBJcDjyWmBCIEySRhBKkCOSUPBToCGCU4BS0ChSQvBdIB/iRaBcQBbyRPBQkBTSR9BRYB2CSLBRsAsiSpBa0BmDtdAiAFUzgiAt4EyTjOAZQEEDiWAtsEvzrx/h8Fozrz/vIEoTp3/qwEiDoC/msEqDoJ/iEEyDoK/sYEMjgf/E0EJzj5+2sEfTgj/OoEiThR/IcE0jhS/AsF4ziL/IEF6jjK/F0FjziE/EoDYjow/f4DRDpB/d4DpTqz/TIDAjrN/MkC5Tmw/LQCDDrO/F4CzTmi/J8HWTlV/+wHJjlv/8gHCTns/lQHBTlc/jYHXzm2/lAHhjk9/6UGWDeo/OcGRjfE/MoG/jae/IUGDjeD/IAJMzcQAKsJ3zYcAHUJQTeb/44J7TY6/08JhjcCAB8H1Tcs/eQCTDN8+08DZzN1+3MEzDOW+8gE8TOu+/gFbTQt/C8GgTRE/OYGrDSm/O0HsjUqAksHZjQR/WwHZDQe/asG2jkN/2QHjTnL/5wJwTaPADMJojYx/hMJezbu/Z8I7DbL/eAISTdb/h8JBzdu/rEIAzZW/V8IjTZa/dMILTaB/agJ+zUAAT8I1zijAOsH5TgTASUIpTgmAcAHlTiBARoIEDiaAXYIjzi3AFAHrzOn/RAIMjTHAYcHMTjTAVAHxjcOAngHiTcVAhcK5jUxAAkK9jVc/zMI7DiK//4HKTn8/0EI7DgWALsJ0zVc/mYJXTZA/qkH+jYU/YQHWjcr/R8ITTec/b0IFzUo/d8IRDU+/acHZzbh/G0HgDbK/MoGTjjuAZsG3zcmAkcHHjdBAkcHbTZqAm4H2TZEAogH0TVbAgQGNzeaAsoFUDehAu8FrDdeAtMGjDaTAjUK1DGc/cYKjDHf/a0Lwy8i/iEMHC9K/vwNaiwD/7oNqSzW/mANCC4r/4AOWSt//70OjSuu/6sOEiy9/+QObCxoAFIPvCvUAC4POCzyAEgOKi3eAa0OyyziATcOQixXAnQMziu0AUUMBit/ASYMgyq9AB0N6yo//0sMAit4/8cAfzfAA8UAKzfwAyUBOjfmA8gJ4zGmAUYJITKjAekIYzBP/uwKaTLdAFkLjzI2ACILDTMpADMLLjNB/30LlTJv/wEKBTGe/Z0IPjJy/f0KtDNZ/wQCWCthBn4C0ysnBqME+S2h/bIEWy6G/QgFOS7b/WsCri54/JkBZC6G/B8GlC3hARMGLi3rAfEFHC1tAuoFtix3Al0BMS2UBo0ExCx6BEQENi3PBCIESyzVBIAEUSyABCEFmyvcA3AFtyt2A/EFHC3T/0YDuCwQ/fkDAC1i/QkEmixr/boDQCxC/csAjC3k/MwABy7N/MwAgy6z/EEGFC65ADMGJC4pAFIGay49Ad8EFy9b/TYF8S6x/YQF0i4W/lIDyS9w/CAEbi/U/AsECi/q/MIDoi5tBf4CIS/aBfUCqi7vBTwGZC7PAfEAqi2VBmwBrS2IBnoBKi53BvwAJS6DBqIBUTHl+xgCOTHn+44CEzH5+4ACmTAQ/O0FRy4W/7MFXS6a/v4Foi4G/2wBDzXyBMsBzzQcBc0BIjX3BG0BYjXOBIUC5TQdBTkD6zQLBeED5jTpBPADMDW7BHwGPjRoAxkGTjTiA44GqDMJA5kGNzNuAq8GxjK9ARQGYTPgA88AAzNjBdsAjDJ3BewADzKGBU0BJjKcBb0Adjg2AwMBjjGfBZAMZSytAWwOYCyD/7ANTiqG//QNeSp//3YPziqFAgUNTCmgAU4PgCrJApwPzimCAPYNACqt/4cB2Dm9/LQAeznB/N8DAjoGAVEA9zip/PP/ZTnW/MsEFDpt/WAE8TkN/eoFHDAMA6UFKC9bA+sFNi/iApEBbzgw/I0BJzgb/PkCEDk3/IMDMzlN/PcCzDgZ/CUFlTkY/bgFtTmc/aAFSjkj/ZwEdjm8/CsGjznT/WUGHDmN/XcHnjgW/jYHwzj4/VcHXji//fsHSzhQ/ikIeziw/hoI6TcT/tgHFDj6/aIJjjbj/pQKUjTB/vcKgTPh/rEKPjNB/qoKjTID/pcKCTMU/g8KmDKb/ZEJgjJo/QYJqzJP/asGVzML/XcFBDK2/AgFnDDc/DMF8DDd/NsEIzGV/FEE7Syh/ZAExSus/XoEKCyr/dIDnSjn/CQE/igs/ZIErChR/aQEUSg6/UYESCj8/OYDPyjH/PQAAir2/G4BBirv/NUBhir4/F0G3Ci7AFQG8SgsADoGACmg/9IFDymw/jwFESn0/VIGvihIATkG8ijOAekCcSd0BdoCBidbBUIDJicdBYkA/iYwBkEBrCb2BcUFRijCAgkC0Sa9BW4Elyc+BM8EwifqAywF7CePA5cDHyoh/aQDtyka/dECqinx/MICFyr5/LMCjCoA/dABGDR9+zgCHzRq+2cBEzSU+6ACKDRX+ysEPTVa+4kEVjV3+40E9zR5+y0E2zRc+5YEnDSC+9QDYjRV+8YDwjRH+8UDJTVD+x0GmzUo/N8F+zQR/NgFRzUL/O8GGjWW/N8HwDXk/JsFMjb7+8oF1zYk/PQAjjW++1YBlzWf+8gGPDI1/pYGaTKg/YcF6TML/MoFDzQo/DgFfTXC+zwF1TXI+9AD8jVN+zUEBTZm+yED9DZx+zMDUjeK+5IDBjd5+4ADpzZg+xEDlDZb+w8EUzl6/EMFvzGp/B8EzzLF+/IDBTRo++wCATU7+/ACZTU8+/kCyjVA+wIC0Dg3/O4BFzrV/FQDxjqt/Y8Cyzp+/YwJCTNn/dsJjjOb/fsJszO2/VUK2zMR/jkJvjWk/UcIcTQL/eUI/zMv/bEB5TR8+xkC7TRj+2wHbTXG/GwH8zW5/OcG1TV9/GwG4zVK/BsCTzVl+/IA2DSx+1AIwjboAW0IbDenAdUIXzdVAdYI6zfaAOMIIjjY/80IIjha/58IhTdE/rMIXjhFAJEIYzhA/5cGrzl//gYC2Dp3/ez/wTpl/fUK5iwg/8wKJS0j/0EEZzZ3+/T/1zL++/P/QTPz+wwAEDCV/AgAjjB0/LoBhSsF/dsAjysg/dUAFCwb/ccBBSsC/VUBBSsJ/eIACCsY/fv//ykS/fv/iiny/M0A/i6Y/AkAKS03/Q4ApS0i/WcAIC0k/cUA+DAs/MQAczEU/MIA6zH++6MADTTI+z8A0TTm++//KTX0++7/0TUF/JME+DMZBV8ESDQOBQ4ECTRJBXIFyzOWBIgFCTR0BPgEojP9BFwFjjO2BH0EajNaBakEGDNYBSkA7jttAyIAZjsmA3oAeDz2AywAQDydAyEAYTq+AugA1zmfAsAA0zMzBbQA3TWEBLQAijWiBAYBBDnpAhQAcDfIAxEAHDf5AxEBSTQrBboAhzT8BCIA4DJBBSIAaTJWBSEA7DFxBRcAGDhlAx4AbDGXBRkAcTDpBZoAfDDnBW8GjCNt/jEGoyPu/TMGsSQw/nEGpiS3/nMGNSXV/jsGxiVf/vYFxSXc/aoFwiVm/akFPCVU/fMFPCXK/fEFtSSy/akFtiQ+/ZoFxCLb/J4F4SLg/PwFxCJm/VgCxCch/GcCYify+1cBYifg+04BwicK/MoBHihB/GkFBSjH/SgFmSdS/VwF4iKP/FoFxCKP/BMFxCJF/BMF3iJD/HIDxCJV+3AD4iJQ++0D3iJ/++4DxCKD+94DuyXB+0gEPSXi+0gEwSTK+90DyCSL+2wDzCRZ+28DRiVx+3ADvCWP+wEFuSWb/PIEsybG/NADoyYA/DUEqCY3/CYEFidY/FsFtyTR/AYFtiRt/AMFNiWE/GgD1SNB++QC2yMd++oCVSQj+1gC3yMI+zUB7CMS+6AA6CMj+wwA5CMr+w8AWCQj+6cAXCQe+/UCRiVL+/cCvCVo+/ECmiav+9sCaScG/EcDcSck/FgDCSf4+4sC5Ci2/B8DMCh8/CkCgCsG/ZYCeysN/cQGPiObAvkGaCMJAtQGxCKQAvYGxCIxAqIGxCKt/qYG7CLA/t8GzSJL/w4HxCLs/yUHxCKWACcHxCJFAVwGpSMrA3IGFSMnAwoG7CKiAxEGxCKiA34GxCIjAx4GxCKe/SsGKCPG/fAFMiSX/e8FsyN5/V0FvSOo/AsFvCNN/FAExyOy++gC6CIu+1gC8iId+78B/SId+5cAFCNJ+wYAFiNY+80CmyZBBcACLiYtBSwDTyb2BDYDuiYHBXsAJybwBSoB0iW3Bd4FiCfCAuwB9yWDBWwExyYvBNcE9ibhA9EEXSflAzwFKSeJA3cCPynV/OcFUyyBAsAAviuuBvsB4SpkBs0CHS6w/NACqS3G/NUCNy3d/DUBBC3e/LkAmiaS+w4AniaU+wwADSe7+7YAbCff+6UG5CZIAZQFWicrAyABWSWdBccASyWtBSAAqyXUBR4ANCW7BYQDNiid/FEAeDwNBEQAVzxF/h4AxTmRAhsAGTm9AmoAGS73/BAAIy4L/ev/Ojul/XIDrildBXgDHypUBYIDkSpKBRwENyilBD8EzyNpBFcEVyNzBDcExCKTBLMEiyQgBAYFxCJNBHEExCKCBI4D/ypABZ4DbCs4BTsDaiuQBXkDviyABWMDSyyFBcQDSiwsBdgDvywoBTEFyiTZAxwFRSXZA4sF0Sg5A8kFdS3hAggFuCXaA/QEJibeA34FGSgtA5QFxCIEBKEFtS5VA6MDsC15Bf8Dry0lBakEsS13BNsFUC7bAlkCxCIn++oCxCI1+ycBxCJB+wUAxCJ6+5cAxCJk+9cCCC94/EYAwzYg/O//vjYp/PwHsTfH/fMCajAx/G8DlCjB/GUFijMV/L4E3SL7+78ExCL++6sEuSQV/LIEwCP8+0MGuzmbACkDNi3PBf0CSizaBQ0FKjleAdEFJTgZAugC2CvfBYgCKC8LBrMEhTTMBMMD+jng/M0DVTQ5BcgC9CrpBbcAvCVO+7QASCU2+xIASSU4+xEAvyVQ+ysFNDayAzoCzjWhBJwC0zWXBCkHmTi1ASkHMDff/AsAbTZHBA0AwDWBBF8AyTWCBBUAGDW3BBgAwTTQBNgEETV5BAUGozTlAwAAlytW/QIAIyxX/f7/DitH/cP/tidUBjkAWCqeBhIAFy/U/AUACTFX/BsADjT/BHMAWTM1BSAATjMqBbAA0CcK/AwA3CcQ/P7/+TEm/CcA8iYvBu//EDTn+/7/LinL/EcAQiuvBtn/RyutBkAAxSqoBg4ALyZv+/3/GS59Bvf/oi2RBi3+YTwSAub9Ozy7Adr9/DupART+5Tv3AVn+zDs4AnX+QjxTAs39eDzA/6P9eDxhACP/kTvFAub+ozucAhr/YDuxAsr+Ozt9Apv9EjxCAJr9CTyP/4j93DstAOD9eDyS//n+eDwXAzP/TDwvA2n/DTw2A2f+Ozy9/s/+ADxi/jn+XDsXAsP/bjsXA5z96TvnABb+CTzO/jH+QDzq/kX+eDz//mX/SzxV/lz/Czw5/hP/BDxM/mn/PDqjApX92DnCAbb9DTq6AV79JTp4ATf98zmDAbT85zlPAXL9pjnZAWD8xzhhAsH71Tj2Ad77YThzAmL8YjiqAvj7/DfPAuv8+zcbA+z8uTimApD8Sjd7A/38SzePAxD8nTcgA938YzW1BDH9tTWQBNP8sTWGBCj9BDZfBMj8/zVUBIL8XTWoBOj7CjJnBVP8xzFzBUD8dzKeBQT8ZzKMBW75tjUKA1f5BTbeAiz5yDXVAjb5+DQIA4L5bzU1A/z63TmFAHP7tzncAIL7JDpdAF77aTr5/yn6ejK7A0f6RjLgAzj6CTMFBB77sC74A7j7Ny6kBLn7Di+pBGz7ES9YBHr57i99AHT56i/q/5T5Sy/4/5b5Ry+MAKr5SC8hAZ75pC8fAYb7OzV0BLT73zUrBF77zDUYBA77tzUEBMb1SjDKAQv2HjC0AUL2jzC4Af31vDDLAX32/jC5ATn2LTHJAbT16jDHAaD5vivHAKv52itDAHn5JitFAHL5ByvPAH354ypZAZD5QStSAUf3kTa4ATD3MTdiAQP3cjf2ANn2Hjf/ACj3Pja1Abj5YjSVA975iTS6Az35DzEmAE35IzGjADL5rzFkACD5nTH0/xf5mDGE/yb5TDGY/1z5gDBVAGz5OTBsAHL65jQVBJX6QDUGBHv6hDXYAx76CTXTAzD8bDFABZr8OTFUBe78WTF2Bf75dSrSAkT6Tyo+A0v6uSo3Awj62yrKAhP6QSvCAt/5YStNAtH5/ipVAmX8OTAjBRf8iTDuBL/70S+sBGH82S8qBUj76ildBKX7zSm6BKv7Qiq0BLH7tCqtBFT7yypRBK/8ojbtAxT9pDb5Awj99zbEA6H89Ta1Axn7+zHYBJb7qTEOBVr7TTIyBRL5JjRtAsL4xzRzAlf5SiraAGj5JCpkAVr5aipOAEb7BylZBKX75yi0BEX7dyleBJT4XjPL/qj4QDPW/q/4RDMq/4z4ezNk/4v9xzLKBTv97TLGBUP9DTK3Bb39LjK/BU/70TBjBIj7gzCBBML7EjHaBEz7FjGABMv9izGiBWH+uDGmBer9BDZzBN39ozYUBNP9Rje4A6D+OzfcA0P+6DduA9b97jdXA1v+jTgaA+v9mDj+Alv+tjk0AhH++zn5AUL7XzGhBGD5+DPwAkf5HTTeApH6vimkAy77Ljf2+4761TYX/HL6Jzc3/FL6eTdd/BL7hTcb/I/6DTodAKz6zDmZAEn6/TkkAH36aDkXAQv5NTTG/Av5/jPb/Gr4QjPQ/Tn4RjOK/cj58yvB//b5CCxH/9j5sCtH/yr6TjB5/ev5KzDn/eT57TCJ/SH6GzEv/Tb/hjb++zv/Mzbw+9n+QTbW+9L+lDbk+4P8WjgV/HX8pzg4/PT8izgk/P78PzgH/Hv90Dfp+/P7Ije4+3f7gjf6+yL5qjG1/jP5YjG+/vL4WTLp/vb4WzJI/8j73Dp4/077rjoU/5r7jzru/5L9PDoc/Tj9KDoX/c/+PjOm+zX/PzPA+zL/0zLG+8j+yjKq+9r4ATPk/dT4UDOH/eb46jLp/Sr51DJ6/aT5fTGd/WT5lzH8/U352jH9/Zb5HzJd/eT+bS86/HH+2i8O/Gz+WTD2+0b/ejAn/Er/+S9C/Ir4ljPkAIv4qjM0AWP3cjM9/Sr3bDNC/WP3yzMy/Tj4UTLo/x34HTI3APr3fjF8/x342jGH/8j58Dmh/7352jkzAAf6CDqc/z74SjJ7/ij4ADJu/hv4BjIx/jX4TjI8/i31pjC0AWn1FzGvAV/1rjF7AeT0zjCLAXr3pjCW/pz3ADFW/vP3WzHg/pz6KTAX/b762S8Y/Sf6ki/r/ZL6fysM/j/6dStq/n36Lixq/s36PSwM/gb76Su6/aj59ypG/2n6tyoP/hb6sipr/tj6Hyu9/Qr9djva/hj9TDt6/tT8VDvD/mP8MDsP/9/8azsw/xr5YCU7/yD5ySQh/+34uiS4/+v4VCXQ/9H4PCVhANn4yyVuAOz45SXb/xb58yVK//L98Dq6/Yb+OTvd/fj4zCZ6AAf57ybq/yn5Bida/xj5gyZT/0v87zrj/5j8kTqQAAf93DqTAOT8ADtBAAH9jzrgALb4eiTYALX4RSRkAd/4XyWCATj9FTsh/o39YztY/q3+lTsi/o/5OipN/2r5yCnS/zD+yiVA+5/9qCaV+8H+oiaO+8T+NiZm+7v6VirC/V76VioS/gf68Sl0/l75jCngAHX5ZClnAQ38Wyj+BHv80Cc7BW/8PihPBWX8sChgBVf+UChkBuz9XyhJBhj+fCcSBoH+bycrBlb/xCKKBUz/MCOFBUX/rCOEBZz+tyNkBa7+MiNoBcL+xCJrBXz5sCT2AuH5dSRcA/P57iRRA5D5KiXvAqL5oSXoAkL5ZSWAAi355CSBAi37uCp+/SH7Uip//Zb7tSpL/Yv7SypK/bP7jCtE/Yj8jCsE/Xn8GysH/fb7bjBE/GT7ijBx/DT73zBv/KL7GzEw/Bb8ZDH/+0j8CzEK/Gz8qDAa/Az+ZTak+wL+vDa0+3n89yK5BNz7VSN9BOz7xCKUBG38xCK7BMT7xCKJBKH+vyiFBpj+MymTBjz+QymHBt791yheBir9gyjxBSL9/CgEBh/9eCkNBr78iinFBZ/9Oi0vBjD9Oy3yBT39USz9Ban9TCw7Bgz+sy1SBgj+MS5DBiP9My7dBSj9ty3pBRj+nzC5BSf9wTB1BSb9+C+RBZn9DjC6BUH+oDYjBEX+TzZPBM74CiTwAQH50iN5AuT4mST9Afv4ISUDAhH5pCUHAgv5XyaIAfP45CWHAYr5/CnoAY75mSnpAc75CileAgX6TS9EAgD6wC9SAv35ODBsAvH8CjO8Ban8GTOuBa/63Sxc/vz67ywA/mn6LzGCA4n6wTB/A8n6qDDHA6z6TzHzAx/6FTH7AlD6nTGTA/j5TTHIAu35PDISA735wzFsAjL5tjO9ARn5rDMiAQn+py//BQf+LC8cBoT+KS83Bof+pS8bBgT/IC9IBgn/mS8rBo3+HjD4BTj9DijYBUf9nSe8Ba79iyfsBQf9RiPqBB39xCLzBJv9xCIgBfL9LyM3Bdf9xyMwBWr91SMMBY79pi8Y/IP9IzAE/Pn9QzD1+wf+Ri8i/Jb9Ky8s/Fv+STfw+yz/bzcq/E/++Dh2/Cj/CTmg/Cb/izh2/C///TqQ/ST/yTpv/b3+0zp7/fn1RS9T/sD1WS8u/gz2ti8c/kb2oy9C/pT2ATAy/sb29i9m/u39PDOJ+9P9vzKU+8b9QjKl+x39JzK0+079xTKT+3b9RDOB+zH8nDo9ABL80jrh/8L4Njn5AN346DhxAQD5VznnAFj5IzlPATr5pjlMAFf5QDhC/Tn5hziP/YH5pDhw/RD6HTjA/M7+VSUq+9X+4SQW+zr+4yQM+zX+WCUi+/X9eSzI/IT9cizJ/JX94iyu/A7+Xy2P/Hz+bi2Y/HD++Sy0/GP+gSzP/Jv8azKv+5P8tzHZ+8v7tDH++9r7TTLV+7f+ojN7Bbn+ADRcBf/9IjRtBfr9bjOrBZL26TF9/az2qDGL/dT2cDGh/X32GTGr/Rv2qTGR/dD5qCrU/sb5SCrX/vj5ZyvT/kf6KS6C/o36QS4M/p/65S0e/lj6zy2Q/iX6YC0a/w76Ey4A/7j5ETBd/sH5ZC/i/n/5RTDV/lr5NzFb/oP9cju8AJj9XjsSAVb4nzIa//v45zLX/+X4DzO0/xb6+DVaAwf6QzYkAy36rDb7AvL5jTbwAuD5zjVOAzP7ZzasA4v7fDa/A3X7zjaAAx37uDZsAwb7CzcmAwr8PDnCAQL9DjlxAq78ZDnwAfz95DjQAp39NjlyAs/+yzgGAx3/JToP/SL/7Dn2/LP+/Dnw/Kr+NDoP/Wj7ODlpAbP7bjlOAev9fDrHAXz+JDo0Ag//1TmLAp/06zBVAdj04DH4AJr0cDEEAV30ATEQAWD0fzG1AGv0/TFRAJ/5VDj+ASb6eDjpAbb+AztuAvr5JCxBAsf5WCxBAXr/LC2eBgT/PCyiBuH+hjp8Amb+QiqSBuz+viqfBvn+PiuhBoL+RSuPBhH+UStvBgf+1CpyBvr9VSp1BhP/gSh8Bh/3CTTQAT/3XTTaAf72pzTCAdz2TjS2AXT2KzSBAST99ykPBsT8CCrHBWv8kiprBUP5nDPWAZH+nTDSBRL/jTDkBR7/CzG+BZ/+HzGzBU39NTRmBaT8OTRLBcH8pjBOBW324DSz/Zz2FTWc/bL26jSB/WX2WzSX/fbzezGo/zH0+jGO//XzXzFW/0D0rjHv/sTzxDAh/5734DDI/2T3mjAeAC33NzAcAC33IjDH/yn3ETB1/2b3bjBz/5f2Py8x/wX1wC/7/Q/1TzDp/U/1IzDl/V/1vjDQ/dj1VzDV/TX07DCE/nj0WDFv/qH0LzE4/lr0xTBM/k30MDAw/pj2sS8JAdL2HTAOAR73azDFAAj3iTAUAXL2LTVeAVD2yDRRATD2YDUKAQ329zQBAZj4ejQFAon4UzTwAQP29zJvASz2XzNzAcD1GTMwAaX1qTPrAEz1wjLnAJD1qjIvAXT3XDEjAYX3PTHSALj3ojHZAKj3wjErAS/3tjAg/kn3ITHr/Uj3bTPaAV35izNUAnH5nTO4As36CTKNBGT5PzEhAW75ojFxAVX5gzEAAf35eDJYA2f6GDIFBF78Ei8/BWP99Dc7A6X+dDl5Anz58C9e/2r5ODBW/6P5VS9q/9/2VTPEAbz2+jLBAQn3xjLNAVD3lzLHAbz3vTJy/e/37zJ3/cL3QzKk/RH7PjPb+yv7xTL1++b6fzIt/J36tTJE/Iz6KzMp/Mr1AzWP/tb1WTXH/jf2izU9/uj1ATVZ/q31WjVp/4X18DRt/4L13jTO/6n1TDXM/9r1pDU3ANb1wDVj/yX5MCT//iv5pCPV/r74bSP+/8T4CyQqAEn6ECk5A/v6VijpA3D8JCSsBOf7YiRvBOb72iN1BLX1qzSaAKH4SSOVAKr44iO8AJn4GSMqAaT4riNLAbv7jyujBF/7oStJBMj6fC2LA3/6jC0jA3z6Iy0jA8T6EC2LA776pSyLAw/7jiztAxP7/CzsAxf7ay3sA8X52y2fAMz57C0QANj5Ny0jAM35JS2tANP5ES02AdP5bi0xAST6syw5/xH6XixD/2P8/i2//AH86C30/Pr7UC7a/F38ai6m/O/7ty7E/FP81i6Q/Fj5HTSY/F/5mTPF/C/1GDRp/y31/jPK/8/3DzEl/5X2kTOmAbX3vjK5AQv46DKWATn3SDXdAXz39DT3AWn34zXuAfX2mTWwAUT0BDLw/2z1yTOVAE/6MCSwA8n57SNlA6/5XiNtAx76ISPNA5v65yIbBMj65iP7A9D6lTjbAaT6ATl8ATP5XDP6AAj4lzPeAbz0wDFV/sH0ijKl/v30IDI3/jj4uTL2ALr46jPVAAXxWir/AuLy/ygKAszyLSlIAhvyoyhgANnxwCg7AFvy7Sg+AFryVCnz/9nyLCleAJny3Sh4AIf0uSvtAK70DyzmAK70kCwPAW708CshAc3wDyyyAZLwpiuTAa7wrSvjAfTwESz/AezySStqAirzGytAAk7zhisbAm3z8yv0AeXyUiw6AqjydSuLAu/wcCx+AS3x2CyVAQ7xuizzAFTysinfArHy6SmbAmDyoyrNAj3yPirrAq/zgyqvAWPzTyoAAk7zuineAVrziymaAcTzUCpvARLxoytqAvjwPSuSAlfxkCuXAhTwcCqIATfwwipZAT7wpSoKAU7wgSrAACLwKyr2AIfx2SqU/8zxpCqC/4vxWiqu/0nxjirD/9HwdioWAEb0jSsuAVn0Vyv1AB30IitBASv07ioCASHz1ynw/9/y7im5/yTzPSqh/2rzjSqO/+PzfyoaAFzz0Sk1AF7yDy6DARzyHS5MAf/x3i14ASvygy3YAXvyay3yAazy9i2lAefxIS4GAaHx2S3nAHvxji0fAX/yeC52/2ny9i1t/z7yGi6h/xvyPy7a/2Hyly6x/5Ly8Cvn/pvyfSsL/1TyNisx/wnyaSs5/0HyISzu/jT0yCsp/2/0sitp//bzJit0/3HzZisR/6P12C0z/3D1Qi1y/7j13S2ZAOL1Jy6eAKz1Xi4kAV713C0TATXzfi/nAODyUC+oAA/zRS/0ADXzAC88AQjzZyyi/tTyLyzE/kL1Si3UAAT1Pi0HAe/zRC5uAaPzay51Abzz6i1wAcHyyS4eAW7yri7wANLyEy2X/tHyXi2q/iLzXi1//lHzOS1m/jP0Jyzw/m30Bywo/w70IC1dAWf0Ly1HAYL0ZC1GAff0AC57/sb0Fi5Z/ir1Py53/if18S2i/gj2cC40/6/1IC77/jz2xy6tAAb2AC88Adb1py4wAVr1cy+6ARL1ny/CAeT0QS+2AavzNzDXAKvzvy8nAebzJzAjAe7yhy9KACHz1C8+AFzzNjAxAKv15C5i/kX1CDDJASH0kzAcAefzojDNAGT23i54/2H1AC1PAJr1Yy0FAJzwoylXAJfwmyldAM7x7SrjAs3yRy30ARvzHS3iATHzai2+AQDzlC7f/ujyFi7V/gnyziwi/83xlixT/6fxAi32/yXyfS2I/7zzBi5U/sPzUS9hAVTzXy/b/izzIS/y/jrzdy8c//zyUi9y/4PzrS/C/tXzcS9b/nf08C+YAQ/0zC9G/hX0eS47/tvznS5I/gv03S45/oD0Bi8f/oX0li4u/pzzLTDt/ojzTDA2/xXxQikoANHxqinN/1TxEykhAOH07ytaAGf0KisLACX1fyxVAN/yrCh0AT3zPyn6ALfz9ynYAA/xSCvi/9bw+yoVAJn04yzJ/sv0zCz2/jr0ziyc/hL2WS5ZAOj1DC5RANP09iu3/3/2Ai8VAL32ay8YAPrxDi71/1HyyS4+ADnwkioeAiDwhSrTAQbyqSkOAw7ywyuiAuHzjiyJAaPzwCylAY/0sC6PAXDz2Cvi/pbxwy2WAI3xMC08AKP5YjCWAZr6/i9mA+T67S/EAy774C8YBCr5mDJ+AKv4tTMgAJr4lzPA//L34zGLAFH31TDMAJ75kDEJAjX0HCu7/5Hz2ymDACv6mDDfAvz5zzCbAh//2CmWBvf+iCmWBk7/GihqBnv+linY/Pj+jina/O3+Lim7/OP+2CiQ/OT94yin/PX9PCnJ/AX+oCnZ/Gj/Myg2/M7+KCg2/G3/iihk/O/59CbO/aH5AidK/rf5cidY/gT6Ziff/dL52Cdo/h760Cf1/Vv6Wydy/Uj66SZd/bz5hijs/l750Cdm/4j5eihl/zv5uyfw/1T5Eijt/yv5mCd5AET58yd1AFb5TChuAEH5OCeBAVr5mid6AW75+Cd2AXP5VCZ0AkX5kiYBAg762SU+A8z5hibVAmL7oCQsBOb76iRsBGb7ISUpBGr7nyUoBPP61SXdA8X9XCQxBVr9byQNBbf96yQ0BUz9ACUMBeb+OiR6BTD/uSSWBbj+IjyNAjz7rDjfASL70zecAnr7fTo5/j/7XToz/vr6bDqh/nv7rTqh/ov63zj2/Pr63ji9/Bn7hziA/Hb70jiG/I/7fjhV/G/8fjqr/bL8ajp4/en7Lzp//Yf98Tnm/H39xznL/K78+zkF/ej4SDnI/oX4zjiI/mP4ATn6/tD4bTlO/8z5Ezdz/EP5+Tal/Cf5QDfM/Gn5Uje0/O72xDeE/5f2JDcz/4H2KTek/3/2HDcbAK72bzcQAE75mzfk/Gj8DDOM+5r8eDNu+577ZDOe++36sjPS+3H73jOS+8j5fjRJ/ED5ZjSV/Ov3LzUpAoT4VDQn/QP3JTdu/kf3Yzdc/mH3LzcT/h739zYo/nX3ZzZ3/bP3lDZf/fD3LDYR/Tr3NjaN/XL4kDQO/Z/4pDT5/G72HDYOAY72cjYLAer3bThDARz4rDg2ATv4EzmdAMr3pDjDAJf4+DOYAU34szf2Aaj4gTcsAnj48jfvAaX4KTjnAab3hDb6AR33+jTQAST2fTa6/y/2ejZP/0L2SjajAGT2oTaeAL/3vTg3APv39DgiAC72Azas/pX2DjYX/mT2zjUr/qz2eDZI/hL4GTdh/fr3VDed/Tf4eTeE/af4FTf8/M72SjWE/Tf3GzU9/aD4fDbL/FT5qzdGAn35OTd4Aqn4zTZeAsz4WTaEAvb4mzaFAob4wzV3Ar/7NjdRA5b6QzfMArn1MDGz/Wv12THW/Ub0qC8n/l/yTy0K/1nxEiy7/4Hx2Ct2/9LwqSttAPfwIyyKAF/x2izeAaPx0SwYAiryMix8AtfxUSxtAnzyDSx4ArfzHyvEAQr/2DeNAwD/MDfoA7j2azG5AXT2mjHHAfH21TG8Aa32BTLGAWP2NjK+ARH3UjBe/hX1UDLuAKb0djI/AHL0VjIW/770GTNE/8D0CjPF/1P3LDKG/T793CsBBvr6oy3Q/dz6XC6k/TL7eC5N/U77uS17/RL+Ty5Z/H7+ZC5f/Ar66Cw7Ag36ri04Ao3+QCyMBoz+uiyIBr/7bCygBL373iygBG/6UywkA7f6OiyMA6/60CuOA8T5cCy8APX5Sy2c/+/5pC2P/z/8YSwI/dz7Wiw3/fD7vSww/VH8yCz9/MX8OS3E/E//hC6Y/E//By6z/LD5li6UALP5oi4BAMf5LS4pAaj6Di+E/f76Ly8n/V368i7y/dv7Hi+w/ML7gS+b/C78rC9o/Lv8MS6YBR/9Hy+/Bbr8Fy+CBQz6FC45AoH+LC5hBoT+sC1zBv7+qy2GBv7+Ji50Bnb9njDw+2T9GjHd++P9PDHM+2D+UjHK+x762S5r/v35bS71/lX+YDXQBPb9ZzXOBFn+DjX6BPz9xzQiBUb9zjQZBY38EjXVBOX7ADWyBOD6gDR5BHH6VzQ8BGr5CjOrAXf51zLEAVj54TJJAdP5cDLoAtn5HTNXA6b+vDKlBU3/BzKCBWH/gzJyBWz/+zJfBW3/IjhiA5LxViyG/+HyXyp4/xLycSp+/4zwjCqmAsbweCraAhPy9imn/xvzBSlfAf/y5ygOAYnyGSmPAij/fTnK/L3+jznB/JX72zlM/Sz79jmm/YD8pjnJ/Ij8QjAt/Af64i4+AkX6Qi/DAoz6NC84A0X6ry/VArv8gi9xBVX+0TG2+7z+FTg+/Gn9sjg6/OH6NDkG/VP6lznG/d36gDlP/bP5Czmo/ZX5UzkW/h/5zjjp/Qf47TcX/sj3xDcv/qn39zeE/gX4gTi5/uz2UTfB/nn2vDbi/mb1UjTL/i71ZTN6/vL0IjO0/k318TIk/tL1gTKt/Vb2azJ5/Tz2GTKC/eb2XTJr/b35SjIa/fD5fDLW/CT6QjLC/BL61jH5/J/6+zDH/Bv7BTDC/Hn7+S7t/GT78Ct0/bz7ZCjk/Fn7cCgf/c37vyj//HP7JSlG/UL8DSns/DP8tCjT/CH8WCi0/BX+Eyrf/Cb+jSrm/Jj+hirt/A//gCr+/JP5fila/3f5ESnf/2f5+ChiALD6linL/Q76NymA/n75CClpAcH7pCeOBCP8gyfdBJr89yYVBZP+AycMBkD+oybTBQj/jib8BRL7jimF/dj5TShYAnD9xSaHBdn9siaxBcf5iink/lv6SCgnA6v6GiiEA6v6tSd/AwX7hyfaA9f8oyry/Df9Jyri/Mr8MSrt/Cv9uine/MH8xinq/HD+rzOR+wX+sTOB+639KDRq+yr9yjNi+8H84DNZ+x/81DRP+1L7qTSM+2n7ZDWI+8X7TjVn+yb8OTVO+yX6SDUU/B76ADUd/Of5UTUp/En5GDVv/Cz4wjXm/P/5eTY6/LT6LDbn+w36KzYp/EP/izXZ++T+ljXA+1H5WDIUAW/5AzMG/Rj6DTQy/Db6VTQZ/A76tDQn/Lv61jXY+7/7FDaA+8X7sjVw+x78BDZn+2j8uDaC+0b8bjfC++b7UTmy/EX5wDC9/0j5xDBC/976ADJW/C/7QDIY/PL7FzRm+4L88zVW++v84jVX+/T8fTVM+/f8FjVG+zH96zaZ+x/8GzgK/On9szfx+9391ThX/N/9kjg9/On94jna/Ob9szm+/Ar8uTo2/m781Tol/tb8ozq0/ST2ATON/VH2gjOD/bn1azPi/Zf1BjQ7/ur2pzWN/SD32jV5/dv3hjQR/S73DjQ1/WL22DOB/Yj+hTSU+yL+jjR9+779lDRo+574bDW9/GX42zXN/Lr9wTV3+0T/2jTH+4n8xDRE+1z4PTZdAiz4tTYzAr/3hTe2AWL3EzjiAE73TTjc/xb3CDjv/xn37TdxAGX3RThb/yj3Bzhx/+z30jexAbn3IzhOAeL3rTgq/wv61Tlt/sH5rjl9/oL6KDqL/hX88DqU/kn9MjZx+8/+iizg/Dn/kyz9/CT/jysV/bX+jSv+/Bn/BysN/ab+CSv5/E///y58/EP/ES3m/D//dDH6+zr/7THm+z3/EzS++9P7ljNMBRH85zNFBZb7jTMxBfX6czPRBBn7vzPYBLX6pTOUBG778TJHBbH6jDKYBHL/yjMxBRj/5jNIBRX/QTXJBGb/0zWFBIr/KznKAnP/fjT8BLr+VjQ7BVv50CSV/qH52SQP/rL5yiPQ/Wz5tiNP/k359SW4/pP59SU0/pr5aCUk/lT5YyWq/k75gybB/jj66yVA/Tn6YyU0/T363yQf/df5xCJ1/dL51yJ+/RP68iIe/R36xCIO/VX6/yLH/Fz6xCK9/MX+zicM/DT+zycT/L7+bifh+yv+bifl+8b9MChN/Eb7EigG/S77ryfk/Jz6hSi4/eX6+iIo/OT6xCIr/Jz7xCKi+6D79CKc+xH89SJi+wz8xCJp+4/89yI0+4v8xCI8+5r8XSVf+5v85SRG+yP84iR2+yP8WyWN+7P72ySy+7P7WSXK+7b71CXk+yT80iWq+wP71Cal/O/62yV5/Mr7wyYf/Df8uibt+xb7RifC/JD7oyeh/Ov6WSVm/JH6XSXG/Or61iRS/JH62ySz/Bz95iQj+7P98yP2+iL98iMH+5r87iMo+9/++CMK+3T/2iQi+3f/7iMe+xr90SVb+xr9XSU8+xv9QSZ/+x/9rSan+7X8Hifv+yj9FSfT+1b9Oihd/P/8oCib/GT9iyvw/NT9jCvw/HP9/yvg/OT9Aizh/LD45CLGAcv4xCIjAvX49yIv/zX5FCOj/kD5xCJ7/vj4xCIX/734xCLB/5L4xCIWAZj4xCJsAJP5xCJwAzv5CiP3AjD5xCLzAnz5MSMe/qv5xCK9/fz51iNc/fP5ViR5/Ub64CPy/JX63iOP/On62iM0/B786CNZ+yL8ZiRk+6z74iOX+7H9eiP5+h79diMJ+0n+giP++nf/gCMs+x79VSnU/An63yiC/tn7zSZ1BFD8OSayBFT+NyazBR//siW+BcD5jSddAu/9RiaTBVH6gSchA5365yZ+AwP7sybVAwH/vyujBjf98CoJBjD9RS2l/Df9ty2P/DX9JS52/GH/cyfg+2b/oCaR+yD5Wyfv//v5VSfEAuT77CVsBC79/iUmBSf/OiWmBc7+RCWUBVz8kCc//HP88Sdp/LL/ki7L/Dn7JiNLBCf7xCJXBJT6xCIgBHT8eitdBWH8QSWoBGj8tiSqBHP8WyxXBW38zixVBWf7XicvBPj5pCnXAmz6JiWZA1/6riSjAwz62yjKAmf5LCT7Agz6xCLWA8/6US6QA9f6JC+gA4b6Xi4oA7n7xi2jBGH8uy1QBa34xCLBAaj9xCIT+xT9xCIe+9/+xCI3+3L/xCJd+7/+zTcs/Cf9EC9D/JP/Ezcu/PD62zdE/Bf5Kjhg/R39hy8x/HT6jjMZ/OT9ATgJ/D379iLg+zn7xCLk+0v71iT7+0z7WCUR/Eb73SPh+2b8lC3c/Mf5oDm7ADz+vyNNBRz+2SRVBdf84yuzBZD9KC/0BWH7oTSuBFP8NTQ5BRv9byY5BRD+XCVkBXD/UCUz+2z/wyVL+3f71i9lBEn6fTja/Hj4Tjn1//39dTRIBb36MDR7BDH5bDmw/oH6gjZFA1j/Vyc+Bmb/1icL/HT/LCnB/AEAAgAAAAQABQAGAAYABwAEAAgACQADAAoACAADAAIADAALAA0ADgAPABMAAgABABUADAACABUAAgAUAAIAEwAUABIAEQAYABIAGAAXABgAGQAXABAABwAGABAABgAOAA4ADQAQABoABAAbABwAHQAeACAAIQAiACIAIwAkACIAJAAgACQAJQAgACYAIQAgACYAIAAnACcAKAAmACoAKwAsACoALAApAC0ALgAvAC0ALwAwADIAMwAxADMANAAxADYANwA4ADYAOAA1ADkAOgA7ADwAOQA7AD0APgA/AD0APwBAAEEAQgBDAEEAQwBEAEMARQBGAEMARgBEAEgASQBKAEgASgBHAEsATABNAE4ASwBNAE8AUABRAFEAUgBPAFMAVABVAFQAVgBVAFUAVwBTAFsAXABdAFsAXQBeAF0AXwBeAGAAQQBEAEQARgBhAEQAYQBgAGEAYgBgAGQAZQBaAGQAWgBjAGYAZwAvAGcAMAAvAGoAawBoAGoAaABpAG4AbwBsAG4AbABtAHAAcQByAHAAcgBzAHIAdABzAHQAdQBzAHYAKAAnAHYAJwB3ACcAeAB3AHgAeQB6AHgAegB3AHoAdgB3AHsAfAB9AH8AgACBAIEAWQB/AFAATwCCAIIAhABQAIUAcABzAIUAcwCGAHMAdQCGAHUAhwCIAHUAiACGAIgAiQCFAIgAhQCGAIoAiwCMAIoAjACNAI4AjwCKAI4AigCNAJAAkQCSAJIAlACQAJYAbQCXAJYAlwCVAJcAmACZAJcAmQCVAJQAmwCQAHkAnQCcAHkAnAAqAHgAJwCeAJ4AnwCdAJ4AnQB4AJ0AeQB4AKAAoQCiAKAAogCfAKMApACgAKQAoQCgAKUAHwAcABwAHgCmABwApgClAH0AfgCWAH0AlgCVAFgApwBZAKcAqABZAKkAagBwAKkAcACFAKoAqwCsAKoArACtAK0ArgCqALAANQA4ALAAOACvALMAtAC1ALYAtwC4AFEAUAC5AFEAuQC4ALkAugC2ALkAtgC4ALsAvAC9AL0AvgC7AL4AvwC7AMEAwgDDAMEAwwDAAMQAxQDGAMQAxgDHAMcAyADJAMkAxADHAMoArgCtAMoArQDLAFsAzADNAM0AzgBcAM0AXABbANEANgDSANEA0gDTANIA1ADTANkA2gDbANkA2wDXAN4A3wDgAOAA3QDcAOAA3ADeAOMA5ADhAOMA4QDiAOUA5gDnAOUA5wDoAOcA6QDoAOoA5QDoAO0A7gDrAO0A6wDsAO8A8ADxAPQA9QDyAPQA8gDzALAA+AD5ALAA+QD3APkA+gD2APkA9gD3AP0A/gD7AP0A+wD8AP8ATABLAE4AAAFLAAQBuwC/AAUBBgEHAQUBBwEIAQcBCQEKAQcBCgEIAQoBBQEIAVAAhAALAVAACwG5AAsBDAG6AAsBugC5AA0BBQEKAQ0BCgEOARABEQESAREBEwESARIBFAEQARUBFgEXARYBGAEZARYBGQEXARkBGgEbARkBGwEXARsBHAEVARsBFQEXAR0BHwEeAR4BIAEdARwBIQEiARwBIgEVASIBIwEkASIBJAEVASQBFgEVASYBEQEQARABFAEmARQBJQEmAScBKAEpAScBKQElASoBKQEoASgBKwEeAB4AKgEoAS0BLgEYARgBFgEtARYBLAEtAR8BEgETAR4BHwETAREAEgAWABEAFgAvARYACQAvAREALwEwAYQAMgEzAYQAMwELATMBNAEMATMBDAELATUBNgE3ATUBNwE4ATcBOQE4AToBOwE8AToBPAEPATwBDQEOATwBDgEPAT4BMgGEAIQAggA+AYIAgwA9AYIAPQE+AT8BQAFBAUABhwBBAYcAQgFBAUIBQwE/AUIBPwFBAUUBRgFHAUUBRwFEAUkBSgFLAUkBSwFIAUsBTAFNAUsBTQFIAU4BTwFQAU4BUAFRAVABUgFRAVIBUwFUAVIBVAFRAVQBVQFOAVQBTgFRATsBVgFXATsBVwE8AVcBWAENAVcBDQE8AVkBWgFYAVoBWwFYAVwBXQFeAV0BXwFeAV4BYQFcAWMBwgDBAGMBwQBiAWUBZgFnAWUBZwFkAWkBagFrAWkBawFoAWsBRAFHAWsBRwFoAWwBbQFuAW0BbwFwAW0BcAFuAXABQwFuAUMBbAFuAXEBcgFzAXMBdAF1AXMBdQFxAXYBdwF4AXYBeAF5AXEBdQF2AXEBdgF5AXwBmgB9AXwBfQF7AX0BfgF6AX0BegF7AZ0AgAF/AZ0AfwGcAC0BLAGBAS0BgQGCAYEBVQGCAVUBgwGEAVUBhAGCAYQBLgEtAYQBLQGCAYUBhgGHAYYBTwFOAYYBTgGHAU4BVQGBAU4BgQGHAYEBLAGFAYEBhQGHAYgBiQE9AYMAiAE9AYIATwCKAYIAigGDAIoBawCDAGsAiAGDAIwBQgBBAIwBQQCLAUEAjQGLAY4BkwCSAI4BkgAuAAYBjwEHAY8BkAEJAY8BCQEHAZEBkwGUAZEBlAGSAZIBlQGRAZYBlQGSAZcBlgGSAZYBlwGYAZgBmgGWAZwBnQGeAZ4BnwGgAZ4BoAGcAaABfgGcAUcBRgGhAUYBogGhAXABRwGhAaMBpAGlAaMBpQGmAaUBpwGoAaUBqAGmAagBZgGmAWYBqQGjAWYBowGmAaoB6gDoAKoB6ACrAegA6QCsAegArAGrAawBrQGrAcAArgGvAcAArwHBALABsQGyAR0BIAGzASABtAGzARgAEQAwARgAMAEZALUBtgG3AbcBuAG5AbkBtQG3AboBuwG8AboBvAG9AbwB2ADXALwB1wC9AdcA2wC+AdcAvgG9Ab4BugG9ASUBKQEqASoBNgAlATYA0QAlAcEBwgHAAcIBwwG/AcIBvwHAAcYBxwHFAccBxQHEAckBygHLAckBywHIAcsBNQE4AcsBOAHIAcwBzQHOAcwBzgHPAc4BzwHQAdAB0QHSAdAB0gHPAdIB0wHMAdIBzAHPAdQBXAHWAdYBuwHXAdcB1AHWAdoB2wHYAdoB2AHZAdwB3QHeAd0B3wHeAd4B4AHcATQBOgEPATQBDwEMAQ4BCgHhAQ4B4QG6AAwBDwEOAQwBDgG6ALYAugDhAbYA4QG3AOEBCgG3AAoBCQG3AOIB4wHkAeIB5AHlAeQB5gHlAegB6QHqAeoBvwDoAegBvwC+AOgBvgDrAcwA4wDiAOIA7AHMAOwBzgDNAOwBzQDMANwA7QGzABMAKwEoARMAKAEUACgBFQAUAP4A9QD7AIEAMQBZAO8B8AEzAPAB8QHyAfAB8gEzAPMB8AH0AfMB9AH1AZ8AogCAAZ8AgAGdAPYBHwAkACQAIwD3AfcB+AH2AfcB9gEkAPkBpAD6AfoBJQAkACQAHwD5ASQA+QH6AfsBoQCkACUB0QDTACUB0wAmAdMA1AARAdMAEQEmAf0B/gH/Af0B/wH8Af8B/gEAAv8BAAIBAjgANwD3AfcBIwACAgICOAD3AR4ApgADAgQCpQCmABoABQIGAhoABgIEAgYCpQAEAgcCCAL/AAcC/wAAAf8ASwAAAQABCQIHAhQBLwEKAi8BCQAKAgkAFAEKAhQBCQAIAAsCDAIIAggCBwILAgcCCQILAg0CwQEOAgEAEAIRAhECKwETABMAAQARAlIAEwIUAlIAFAIVAhQCFgIVAhYCaAAVAhcCGAIZAhgCGgIZAhsCHAKdARsCnQEdAp0BnAEdAgQCEgIFAAQCBQAaAAUABAAaAB8CIAIhAh8CIQIeAiECIgIjAiECIwIeAmoBJQIkAmoBJAJrASYCJwIoAigCKQImAisCbwFtASsCbQEqAm0BbAEqAn8ALAKAAJwBfgF9AZwBfQEuAn0BmgAtAn0BLQIuAtkB2AGTANkBkwAvAnwBewExAnwBMQJmADECbgAyAjECMgJmADMCNAI1AjYCOAI5AjkCOgI2AjsCPAI9AjsCPQI+Aj8COwI+ArUBuQFAArUBQAI8AkECQgJDAkQCQQJDAkUCRgJHAkUCRwJIAkcCSQJIAkkCSgJLAkkCSwJIAksCRQJIAk4CTwJMAk4CTAJNAk0ATABQAlACTAJNAEwCTwJNAFICUwJUAlICVAJRAlQCKAJRAigCJwJRAoAAVgJXAoAAVwJVAlcCgQBVAlgCWQJaAlgCWgJbAloCXAJdAloCXQJbAl0CXgJYAl0CWAJbAl8CYAJhAmMCXwJhAmQC3QFlAmUCAwEBAWUCAQFkAmYCJgJnAiYCKQJnAqgAaAJ/AGoCawJ7AGoCewB9AH0AbAJqAl8AXQBtAm4CbwJwAm4CcAJtAnACXwBtApUBlgE8AJYBmgE8ADwAOwCVAW8AcgI+AG8APgBsAJUBOwBxAicAIABzAicAcwKeAHMCoACfAHMCnwCeAKMAoABzAqMAcwJ0AnMCIAB0AiAAJQD6ASAA+gF0AvoBpACjAPoBowB0AmwCfQCVAJkAbAKVAGEARgB2AmEAdgJ1AnYC6AHrAXYC6wF1AkYARQB3AkYAdwJ2AncC6QHoAXcC6AF2AmYCYAJ4AngCeQJmAnkCJgJmAnoCewL8AHoC/AB8AnwCtQB6An0CfgJ/An0CfwKAAoACgQKCAoICfQKAAoUChgKDAogCiQKKAogCigKHAooCiwKHAiwBFgEkASwBJAGMAiQBIwGNAiQBjQKMAo0ChgGFAY0ChQGMAoUBLAGMAhkBGAGOAo4CjwKQApACkQKSApACkgKOApICGgEZAZICGQGOApMClAKVApYCqQCFAJYChQCVAoUAiQCTAoUAkwKVAmYBqAFnAWYBZQGXAmYBlwKpAZcCmAKZApcCmQKpAZkCqQFmAVMCUgKaApoCiAKHAocCUwKaAhgBLgGbAi4BnAKdAi4BnQKbAp0CjwKOAp0CjgKbAo4CGAGbAk8AUgAVAk8AFQKKARUCaACKAWgAawCKAXEAngKfAnEAnwJyAJ8CoAJyAKECogKjAqECowKkAqMCpQKmAqMCpgKkAqYCpwKkAqoCqwKpAqsCrAKoAqsCqAKpAq0CrgKvAq4CsAKvArACUQC4ALACuACvArgAtwCtArgArQKvArECsgKzArICtAKzArQCtQK2ArQCtgKzArYCtwKxArYCsQKzAvUA/gDyALIAsQC4AroCuwKJAroCiQKIArwC8gC9Ar0CAgEBAb0CAQG8AgEBAwE7AgEBOwK8AnkCXQImAl0CJwImAmYCvwK+AmYCvgJgAlMAwALBAsECwgLDAsMCUwDBAjoCOQLEAsQCDAILAgsCCQI6AgsCOgLEApoCUgJcAroCiAKaAroCmgJcAiMCIgJqASMCagFpAcUCxgLHAsUCxwLIAscCyQLKAscCygLIAsoCUwHLAsoCywLIAssCxQLIAioBHgAdAA4CDwKvAA4CrwDMAs0CDQIOAs0CDgLMAu4BmwHOApsBgADOAmYCZwLPAmYCzwK/AtEC0gLQAuwA0wK+AuwAvgK/AtcC2ALZAtcC2QLaAtsC1wLaAt4C3wLcAuEC4gLgAuIC4wLkAuIC5ALgAuQC5QLgAuYC5wLoAugC6QLmAukC6gLmAuMC6wLsAuwC5QLjAuUC5ALjAu0C7gLvAu8C8QLyAvIC7QLvAvMC9AL1AvUC6gL2AvUC9gLzAvUC8ALqAvAC9wLqAvgC+QL6AvkC4QLgAvkC4AL6AuAC5QL6AuUC+gL4AvsC/AL9AvwC/gL/AvwC/wL9AgAD+wL9AgEDAgMDAwMDBAMFAwUDAQMDAwcDCAMGAwgD3wLeAggD3gIGAwkDCgMLAwsDDAMNAwsDDQMJAw0DDgMJAw8DEAMRAw8DEQMSAxIDEwMPAxQDFQMTAxQDEwMSAxIDFgMUAxcDGAMZAxkDGgMXAxwDHQMeAx4DGwMcAx8DIAMhAyEDIwMfAyYDJwMoAyYDKAMpAykDKgMmAysDLAMtAywDLgMtAy4DLwMrAy4DKwMtAx4DHQMwAzIDJgPdAiYDMQPdAjMDNQM0AzcDLAM4AzcDOAM2AzgDNQM2AzoDOwM5AzsDPAM5Az0DPgMjAyMDIQM9AyEDIgM9AzMDPwNAAxUDNgMTA0IDJANBA0EDJAMlA0EDJQNDA0MDRANBAygDRQNGAygDRgMqAykDKAMqA0cDKANIA0gDSQNKA0oDRwNIA0sDTAMvA0sDLwMuA04DSwMuA04DLgNNAy4DTwNNA7gBQQNQA0EDuQFQA7kBuAFQA08CTgJGA0YDRQNPAk4ATQBKAwkCTANRA0wDSwNRAzoCCQJRAzoCUQNOA1EDSwNOA7kBRANDA7kBQwNSA0ACuQFSA1QDMQMmA1QDJgNTA/kC7gJVA1YDVwNYA1YDWAMPA1gDEAMPA1kDWwMZA1kDGQNaA1wDXQNeA10DXwNeA14DPANcA2ADYQNiA2ADYgM6A2IDWQM6AysDLwNjA2UDZgNkA2cDZgNoA2YDZQNoA2MDLwNpAy8DTANpA0UCZgNnA2cDRgJFAmoDawNsA2wDYgNtA20DagNsA0wDCQIAAQABbgNMA24DSQNpA24DaQNMA0UCNwJvA0UCbwNwA28DZANwA2QDZgNFAmQDRQJwA2sDQQJEAkQCbANrA3EDcgMDA3UD3gLcAtwCdwN1A1QD3QIxA3kD9ALzAvMCegN5A3sDAgMBAwEDfAP8AgED/AJ7A30DIwN+AyMDPgN+A0YDfwMqAzwDHgMwAzwDMAM5Az0DIgN1Az0DdQN3A04CgAOBA04CgQNGA4EDfwNGAxUDggMXA4IDXQMXA/8C/gKEA/4C4QKEA/0C/wKEA1IDQwN/A1IDfwOBA4EDgAOFA4UDQAJSA4UDUgOBA0EDRAO5AYcD5gKGA4cDhgPuAjYCOgJOAzYCTgNvA04DZANvA28DNwI2AlcDMwNAA98CVwNAA1YDMwNXA2ADfQOIA30DfgOIA4kDNANIA0gDKAOJA0gDNANjA34DJAOIA0gDYwNJA2MDaQNJA04ASgNuA0oDSQNuA24DAAFOANoC2QJyA3EDdANyA3QD2gJyA08CRQNHA0cDSgNPAkoDTQBPAkADigPfAooD3QLcAooD3ALfAjADHQOLA4sDIAMfAx8DIwOLAyMDMAOLAygDJwOJAzID3QKKAzIDigM/A0cDRQMoA08DZQNkA08DZANNA2QDTgNNA4IDFQMUA4IDFAOMA4IDjANdA4wDXwNdA44DsQGuAY4DrgGNA48DkAORA5EDjQFBAJEDQQCPA0EAYACPA5IDkwOUAZIDlAGYAJQBkwGYAJgAlAOSA+4BzgJpAs4ClQNpAosAlgOMAJYD7gGMAO4BjQCMAGIC8wA/AmICPwJhAj8CYwJhAj4CPQJNAj4CTQKXA00CYwKXA2MCPwI+AmMCPgKXA5kBbwJuAm4CmAOZAVMDfwOZA5kDJQNTA3UDIgMhAyEDdgN1A5oD2AJ5A3oDCQOaA3oDmgN5A0MDJQOZA0MDmQN/A5cBkgGNAY0BkQOXAZEDkAOXARUAKAEIABUACAAKAAoAAwAMAAoADAAVACICJQJqAZsDRAFrAWsBJAKbAx4AKwERAhACpgAeABACHgARAicBJQEIAAgAKAEnAQgAJQEUARIBHwEvATABLwEfAR8BHQEwATABHQGzATABswEZAJwDnQOeA5wDngOfA54DoAOfA6ADoQOiA6ADogOfA6IDowOcA6IDnAOfA54DpgOnA54DpwOlA6cDqAOkA6cDpAOlA6oDqwOsA6oDrAOpA6wDrQOpA68DqgOwA68DsAOuA7IDswO0A7IDtAOxA7QDrwOuA7QDrgOxA7UDtgO3A7UDtwO4A7gDswOyA7IDtQO4A7kDugNPAU8BhgG5A08BugO7A08BuwNQAbwDvQO+A70DvwO+A78DmALAA78DwAO+A8ADvAO+A5kCwQPCA5kCwgPDA8IDxAPFA8IDxQPDA8UDpAGjAcUDowHDA6MBqQGZAqMBmQLDA8YDSgFJAcYDyANKARACEgIEAgQCpgAQAhACAQASAhICAQDJAwYABQASAgYAEgLJAwAADgAGAMkDAQAAAMkDAAAGAMoDzQLLA8sDIwAiAMsDIgDKAyIAIQDMAyIAzAPKA80DzgPPA88D0APRA88D0QPNA9ED0gPUANED1ADNA9MD1APVA9MD1QPWA9UD1wPYA9UD2APWA9gD2QPaA9gD2gPWA9oD1gPTA9ED3APbA9sD3QPRA90D0gPRA9UA3gPfA9UA3wPgA98D4QPgA+ED1gDVAOED1QDgA+ID4wPkA+UD5gPkA+YD5wPiA+YD4gPkA+gD6QPqA+gD6gPrA+wD7QPuA+0D7wPuA+4D8APsA/ED6QPoA+gDxQHHAegDxwHxAxIBLwEUAfID8wO6AfMD1wG6AdcBuwG6AboBvgHyA/QD9QOCAoEC9AOCArgC9gP3A/gDsQCyAMECwAL5A/kDVwLBArEA+gP7A7EA+wO0AL8BwwH9A/0D5wO/Af4D7QPsA/4D7ANUAOwD8ANWAOwDVgBUAAEEAgQDBAEEAwT/A1QCUwLDAlMCBwTDAsMCKAJUAsMCBwRTAAcEVABTAAgEwgEJBAgECQQKBAkECwQKBAsEDAQKBAwEDQQIBAwECAQKBN0AsQAOBN0ADgTcAA4EsQDtAbEAtACzALEAswDtAe0B3AAOBLUAfAKzAHwC/ACzAO4BlgObAY4A3ACzAI4AswCPAPsA9QCKAPsAigCPALMA/AD7ALMA+wCPAM8CZwIPBA8EVwLPApsB7QDPAs8CVgKAAIAAmwHPAoAAVQKBABAEEQQSBBIEDAQLBBIECwQQBFMAVwDAAsMCwgIoAsICKQIoAuwAvwLPAs8C7QDsAIcCiwIUBIcCFAQTBBMEFATvAxME7wPtAw8EZwLCAmcCKQLCAsICVwIPBPEAtQDvALUAtADvAFMChwITBFMCEwQHBAcEEwTtA+0D/gMHBP4DVAAHBBUE4wMWBBUEFgQXBBYEwgEIBBYECAQXBAgEDQQXBIMChAIYBIQCAAQYBBgEAAQZBAAE/wMZBP8DAwQYBP8DGAQZBBsEHAQaBDUCHQQeBBoEHwQgBCAE6gMaBLEA+AP6AyEEDQIiBBEEIQQiBBIEEQQjBCMEJAQlBCUEEgQjBDEAgQD5A/kDJgQxACYEJAQyACYEMgAxAIEAVwL5AygA9AEmAPQBzAMmAMwDIQAmAPABJwQoBCcEIgQpBCcEKQQoBDMAMgAqBDMAKgTvASoEIwTvASMEIgTvAcECVwLCAlcCVgLPAu4A6wCWA+sA7gCbAesAmwGWA+4AlgOLAO4AiwCKAIoA6wDuAPwAewL9AP0AewLfAUICtwFlAmUC3QFCAmsDQQO4AUECawO4AUIDQQNrA0IDawNqA20DYQNgA2ADiANtA4gDQgNqA4gDagNtAzoDOQN9A2ADOgN9AywE4AErBGcDbAMtBGwDRAItBEQCRgJnA0QCZwMtBGgDYgNsA2gDbAMuBGwDZwNoA2IDaANZA1oDOwM6A1kDWgM6Ay8EHgMwBB4DPAMwBDwDXgMwBF4DLwQwBDEEOwNaAzEEWgMZA1wDPAMxBDwDOwMxBDkDMAN9AzADIwN9AzIENAQzBDMEfAMBAwEDMgQzBDQENQQzBDUENgQzBDYEfAMzBDUE6wLjAjUE4wI3BOMC4gI3BOICNgQ1BOICNQQ3BDgEOQTsAuwCFgMSAxIDOATsAuUCOAQ6BIcD+gLlAocD5QI6BOYChwPnAocDOgTnAukC6AI7BDsECAP2AjsE9gLpAvYC6gLpAvYCCAM8BDwE8wL2AgcDCgMJAwcDCQM9BAkDegM9BD8EIQMMAyEDIAMMAz4EDAMcAwwDIAOLAwwDiwMcA4sDHQMcA0AEQQRCBEAEQgSiAEMEXgJEBEQEUAJDBFACTABDBP8AXgJDBEMETAD/AEUEAwFlAmUCtwG2AbYBtQFFBLYBRQRlAlgCXgL/AP8ACAJGBP8ARgRYAkYEWQJYAggCDAJHBAgCRwRGBEcESARGBNACSQRKBDkCOALRAjkC0QJKBNEC0AJKBDwCQAKFAzwChQOAAz0CPAKAAwMBtQE8AgMBPAI7AkUEtQEDAdwB4AEsBNwBLARLBCwEQwJLBEMCQgJLBEIC3QHcAUIC3AFLBCsE0gLRAtECSgJJAtECSQLSAkkCLATSAiwEKwTSAlACXwJjAk0CTAJQAk0CUAJjAkQEXwJQAkcEDALEAsQCOQJKBMQCSgRHBEoESQRIBEoESARHBEsCSgLRAtECOAI2AtECNgJLAjYCNwJFAjYCRQJLAk0CPQKAA00CgANOAkECuAG3AUICQQK3AUQCQwJHAkMCLARHAiwESQJHAkcCRgJEArwCOwI/AvMA8gC8AvMAvAI/Av4AAQECAXoC3gFMBN4B3wFMBN8BewJ6At8BegJMBF0CXAInAlwCUgJRAlwCUQInAtMCYgJhAmECYAK+AmECvgLTAt8BZAL9AGQCAQH+AGQC/gD9AEQEXgJ4AkgESQRNBE0EuwK6Ak0EugJIBP4AAgG9Av4AvQLyAF0CeQJ4Al0CeAJeAkQEeAJfAngCYAJfAkYESARaAkgEugJcAkgEXAJaAloCWQJGBNMC9ADzAPMAYgLTAmQC3wHdAU8EdAFzAU8EcwFOBHMBcgEfAnMBHwJOBFAEUQRSBFIE5wHlAVIE5QFQBOUB5gFQBFMEVATqAFME6gCqAeMBrQLkAa0CkAHkAZAB5gHkAagCrAJVBKgCVQRWBFUEVwRWBFcEWARWBBkCGgJyARkCcgFZBHIBcQFZBKECWwRaBFsEXARdBFsEXQRaBF0EogKhAl0EoQJaBJ4CXgSjAl4EXwSlAl4EpQKjAqMCogKeAqkCqAITAqkCEwKwAqoCqQJgBGAE4wHiAWAE4gGqAmEEYgRjBGMEZARhBM0BZQRmBGYEZwRUBGYEVATNAawCqwJoBKsCqgJpBKsCaQRoBGgEagSsAlEEawRsBFEEbARSBGwEbQTnAWwE5wFSBG4EbwRwBG4EcASyAnAEtAKyAnICcgRzBHICcwRxBHMEdwFxBKwCagR0BKwCdARVBHUEGQJZBHUEWQR2BFkEcQF5AVkEeQF2BHkBeAF3BHkBdwR2BHcEeAR1BHcEdQR2BOkAeQR6BOkAegSsAXoEewR8BHoEfASsAXwErQGsAX0E4gHlAX0E5QF+BOUB5wF+BOcBbQR+BH4EfwR9BGkEqgJ/BKoC4gF9BKoCfQR/BIAEgQSCBIIEgwSABIIEgQSEBIIEhAQrACsAhASFBCsAhQQsACwAhQSGBCwAhgSHBEoALACHBFgAiQSIBIgEigSnAKcAWACIBIsEaAKoAIsEqACKBKgApwCKBIwELAJoAowEaAKLBCwClQPOApgBmQGaAZkBmAOaAYoEOQCaATkAPACaAY0EOgA5AI4BMAIvAo4BLwKTANgBlACSANgBkgCTANgB2wGbANgBmwCUANsBjgSPBNsBjwSbAI8EkASRBI8EkQSbAJIEQASiAJIEogChAJEEkASTBJMELQKRBC0CmgCQAC0CkACRBJAAmwCRBFgDVwPoAlcDlAToAugC5wJYA+sCFAPsAhQDFgPsAj0EegPzAj0E8wIHA/MCPAQHAzwECAMHA3YDIQM/BHYDPwQKAz8EDAMLAz8ECwMKAzIEAQMFAzIEBQMEAwQDHAMbAxsDMgQEAxsDHgMvBC8EXgOVBJUENAQyBJUEMgQvBDIEGwMvBJUEXgM0BF4DXwOMA14DjAM0BIwDNQQ0BIwDFAPrAjUEjAPrAuUC7AI5BDkEOATlAjgEEgMRAxEDEANYAxEDWAM4BFgDOgQ4BOcCOgRYA5QEVwPfAt8CCAM7BN8COwSUBDsE6AKUBAYD3gJ1AwYDdQMHA3UDdgMKA3UDCgMHA5YEDgMNAw0DDAOWBAwDPgSWBAQDlwQ+BJcElgQ+BD4EHAMEA5oDCQPZAgkDDgPZAtkC2AKaA4YD5gL3AuYC6gL3AvcC8ALvAu8C7gKGA+8ChgP3ApkE1gLUApkE1ALVAvUC9AKZBPUCmQTVAtUC8QLvAu8C8ALVAvAC9QLVAvkCVQOaBPkCmgSYBJgE4QL5AvwCfAM2BDYE/gL8AnMDcQMCA3MDAgObBHEDAwMCA/gC+gKHA4cD7gL5AocD+QL4ApwElgSXBJcEBAMDA5cEAwOcBAMDcgOcBNcC1gKZBPQCeQPXAvQC1wKZBJsEAgP7AgIDewP7AnsD/AL7AuIC4QL+Av4CNgTiAlUD7gLtAtkCDgOWBJYEnAQOA5wEcgMOA3ID2QIOA9cCeQPYAvIC8QLVAtUC1ALxAjYAKgE3AM0D1ADSAM0D0gDOA9IANgA1ANIANQDOA/0B/AGdBJ0EngT+Af4B/QGdBBwAHwD4AR8A9gH4AfgBHQAcAKUApAD5AaUA+QEfAKUABgIFAgYCBQL7AfsBpAAFAqQApQAFAjcAKgGfBCoBHQD4ASoB+AGfBPgB9wGfBPcBNwCfBKEEngSyAaEEsgGgBKIEowTcA9wD0QOiBNED0AOiBEIAagRoBEIAaARDAGgEaQRFAGgERQBDAGwEawRtBGsEBAG/AGsEvwBtBGEBXgFuBF4BYAFuBGABbwRuBHQEagRCAHQEQgCMAXgBnwGeAXgBngF3BJ4BnQF4BJ4BeAR3BHcCfwR+BHcCfgTqAX4EbQTqAW0EvwDqAeoB6QF3AkUAaQR/BEUAfwR3AosBjQGkBJMDpQSmBJMDpgSkBKYEjAGLAaYEiwGkBHoBcgRyAnoBcgJvALwBuwF7BHsEegS8AXoEeQTYAHoE2AC8AbEBsAGnBKkEqgSrBKoEyADHAKoExwCrBMcAxgCrBKwErQSuBKwErgTYA64E2QPYA9gDrwSsBLAEsQTGAbEExgGuBK4ErQSwBK4EsATGAeUD5AOyBOUDsgSzBLIEtASzBLQExwGzBLYEHAS3BLcEuAS1BLcEtQS2BAIE7gMDBO4D7wMDBAME7wO5BO8DFAQYBO8DGAS5BBgEAwS5BIsCgwIYBIsCGAQUBIkChQKDAokCgwKKAoMCiwKKArsCugSFArsChQKJArsESQTQAtACvAS7BLwEugS7BNAC0gK9BL4EvATQAr4E0AK9BL0E0gIrBL0EKwTgAcAEvwS9BMAEvQTgAcEE3gF6ArUA8QB6AsMEfgLfAMME3wDkAN8A4QDkALsAxATFBMQEXwHGBMQExgTFBMYEvADFBLwAuwDFBAQBYAFeAQQBXgHEBF4BXwHEBMQEuwAEAWsEcAQEAXAEbwRgAXAEYAEEAVEEtAJwBHAEawRRBFAEtQK0ArQCUQRQBMcEYgS1ArUCUASPAbUCjwHHBAUBWwHIBFsBYwTJBFsByQTIBMkEBgEFAckEBQHIBFgBWwEFAVgBBQENAcwEzQTOBMwEzgTLBM4EzwTKBM4EygTLBKIDoQPQBKID0ATRBNIEowOiA9IEogPRBDIB0wTUBDIB1AQzAdQE1QQ0AdQENAEzAdYE1wQ7AdYEOwE6AdgE0wQyATIBPgHYBD4BPQHZBD4B2QTYBNoE2wTcBEABPwHaBEAB2gTcBN0E3gRGAd0ERgFFAdcEywRWAdcEVgE7AYkB3wTZBD0BiQHZBN4E4ASiAd4EogFGAdUE1gQ6AdUEOgE0AZQC4QTiBOMElgKVAuMElQLiBJUClALiBOUE5gTnBOUE5wTkBOcE6ATkBOgEWQHkBE0ESQS7BE0EuwS7ArsEugS7AsEEwATgAeAB3gHBBNsA6wTpBNsA6QS+AewE8wPyA/IDvgHpBPID6QTsBOkE6gTsBO0E7gTvBO0E7wTwBO8E8QTwBPAE8gTzBPME9ATtBPME7QTwBPcD9gT3BPcD9wT1BPgD+wP6Ax0E+QQfBB0EHwQEBPsE6wOsAOsD+gSsAMIA/QT8BMIA/ATDAJUDLAKMBJUDXQBpAmkCXQDQAF0AXADQANAAXADOANAAzgDPAM8AzgD+BM8A/gTeAN8A3gD/BLkCwgTfAAAF9gO4AgAFuAIBBQEFfQIABfYE9gMABfcEAgUDBfcEAwX6BPQEBAUFBfQEBQXtBAUFAwXuBAUF7gTtBAYFBwUIBQcFygDLAAcFywAIBcsACQUIBQkFCgUGBQkFBgUIBdcDyACqBKoECwXXAwsFrwTYAwsF2APXA6MErwQLBQsFqgTeA9sD3gPVAJgBlwGQA28CmQGQA5kBmAGQA28CkAOPA48DYABfAI8DXwBvAl8AcAJvAl8AYABiAGIAWwBeAF4AXwBiAGIAYQB1AnUC6wHMAMwAWwB1AlsAYgB1AusBvgDjAOsB4wDMAOMAvgC9AL0AvADjALwA5ADjALwAxgQMBQwFwwTkAAwF5AC8AA0F1wHzAw0F8wOBAvMD7ATyBA4FgQLzAw4F8wPyBPMEDwUQBfMEEAX0BBAFEQUEBRAFBAX0BAoFYwFiAQoFYgEGBWIBxAAGBcQABwUGBdcD1QPUA9UD1APJAMkAyADXA8kA1wPUA2IBwQCvAWIBrwHFAMYAqASnBKcEsAESBacEEgXGABIFqQSrBBIFqwTGABIF4QOpBJ0E/AETBZ0EEwXhAxMF1gDhAxMF/AHWABQF0gPdA90D2wMUBdUAFQUTARMBFAUVBRQF2wPVABQF1QAVBdYAFQXVAMEE8AAWBcEEFgXABBYFvwTABBYFNAIXBRcFNAIYBRgFvgQXBRkFugS+BLoEvAS+BDMChQK6BDMCugQZBboEGQUYBRgFMwIZBfEA8ADBBPEAwQR6AgQEBgQABAAEGgUeBAAEHgQGBB4EHQQGBB0EBAQGBBoFNQIeBBoFhAIzAjMCNQIaBfsDGwXvAO8AtAD7AxwF8ADvABYF8AAcBTQCFgUcBRwFNAIYBTUCNAIcBRsFHQQ1Ah4F6gTpBB4F6QQdBekE6wQdBewE6gQeBewEHgUPBfQDgQIOBQ4F8gTwBA4F8AT0A/AE8QT1A/AE9QP0A/UE+AT4A/UE+AP3Ax8F+QT4BPkE+wP4A/kE+AP4BBsF+wMdBB0E+wP5BPgEIAUfBSAF+QQfBSEFIAX4BCEF+AT1BCEF9QQiBQ8FHgUjBQ8FIwUQBSMFHgUdBSMFHQX9BP0EHQUkBf0EJAX8BO8E7gQCBe8EAgXxBPIE7AQPBfIEDwXzBBsFNQIcBRwF7wAbBRgFNAIzAvkDwAImBCYEwAIlBcACVwAlBVcAJgUlBSUFJQQmBFcAVQAnBVUAVgAnBVYAKAUmBVYAJgUnBSYFVwAnBfADKQUoBfADKAVWAO4DtgQqBSoFKQXwAyoF8APuAysFHAS2BLYE7gMrBe4DAgQrBSsFAgQBBCsFAQQcBAUEBAQaBAQEHwQaBCUEJAQmBCUEJQUSBCUFJgUSBCYFDAQSBCYFKAUNBCYFDQQMBA0EKAUsBSgFKQUsBSwFFQQXBBcEDQQsBSwFKQUqBSwFKgUtBSoFtgQtBbYEFQQtBRUELAUtBbAErQQuBS4F+gD8A/YA0APPA88DzgP2ANQA0gMUBRQFEQHUABQFEwERARMBFQUeAdYA/AEgAdYAIAEvBSABHgEvBR4BFQXWAB4B1gAvBf8BtAEgAf8BIAH8ATAFtAH/ATAF/wEBAn4DMQUyBSUDJAN+AyUDfgMyBSsDNQM4AywDKwM4AyYDKgN/AyYDfwNTA2UDWwNZA2UDWQNoA2IDYQNtAysDYwM0AysDNAM1A4MDGgMZA4MDGQNbA1sDZQNPA1sDTwODA4gDJANCAz8DNAOJA4kDJwMmA4kDJgM/AyYDMgM/A4MDTwMsA08DLgMsA1MDJQMyBVMDMgVUA10DXAMxBDEEGQMYAzEEGANdAxgDFwNdA1YDNQMzAw8DEwM2Az0DMgUxBX4DPgM9A34DPQMxBTMDNAM/AywDNwMVAzcDNgMVAw8DNgNWAzYDNQNWA9wC3QJUA9wCVAN3A1QDeAN3A1QDMgU9Az0DdwNUAxcDGgODA4MDLAMVA4MDFQMXA0ADPwOKAx8E+QQgBSAEHwQgBSAEIAUhBSEF6gMgBCIF+gTrAwUFBAUzBQQFywAzBcsArQADBcsAAwUzBQMFBQUzBREFCgUJBREFCQUEBQkFywAEBRAFIwVjARAFYwERBWMBCgURBWMBIwX9BP0EwgBjATUF2gDZADUF2QA0BTYFNwXmADYF5gDlADgFOQU6BTgFOgXTATsF0gTRBDsF0QQ8BdEE0AQ9BdEEPQU8BT0FOQU4BT0FOAU8BTgFOwU8BaEDPwU+BaEDPgXQBFQEZwRABVQEQAXqAEAF5QDqAEEFQgVlBEEFZQRDBToFQQVDBekA5wB5BOcA5gBEBecARAV5BEQFRQV5BHkERQVGBXkERgXYAEYF2QDXAEYF1wDYANoARwXbAEcF6wTbAB0F6wRHBR0FRwUkBfwEJAVIBfwESAVJBcMA/ARJBcMASQVKBU0FTAVLBVAFUQVOBVAFTgVLBY0EOQCJBI0EiQQ6AIkETwU6AFIFUwVQBVAFTAVSBVIFTQUwAlIFMAKOAToAawI7AFAFfAB7AOwA6wD0APQA0wLsAOsAigD1AOsA9QD0ABAADQBUBVUFBwAQAFUFEABUBVQFDQBXBdoBWgWOBNoBjgTbAX8BWwVcBX8BXAWDBIABogBCBEIEQQSAAfsBBQJZBfsBWQVdBVkFBQIaAFkFGgAbAFgFGwAEAFgFBABVBV4FXwVBBF4FQQRABIAEYQVaBYAEWgVgBVoF2gFgBdoBgARgBY8EYgVjBWMFZAWQBGMFkASPBGUFXgVABGUFQASSBJAEZAVmBZAEZgWTBKEA+wFdBV0FkgShAGcFGwIdAmcFHQJoBR0CnAEuAh0CLgJoBS4CLQKTBC4CkwRoBZMEZgVnBZMEZwVoBZICkQJpBWoFawVsBWoFbAVpBWwFGgGSAmwFkgJpBRsBGgFsBRsBbAVtBWwFawVtBW4FHAEbAW4FGwFtBW4FqwMhAW4FIQEcAXAFrQOsA3AFrANvBawDqwNuBawDbgVvBXEFcAVvBXEFbwVyBW8FbgVtBW8FbQVyBW0FawVzBW0FcwVyBXMFdAVxBXMFcQVyBXYFdwV1BXkFegV7BXkFewV4BXsFpgN8BXsFfAV4BX0FqQN+BX0FfgXNBH8FdgV1BX8FdQWABYEFggV/BYEFfwWABYMFhAWFBYMFhQWGBYgFiQWKBYoFiwWMBYoFjAWIBYwFjQWHBYwFhwWIBY4FjwWtA44FrQNwBZAFkQWHBZAFhwWNBY8FkQWSBX4FjwWSBXEFdAWTBZMFlAWVBZMFlQVxBZUFjgVwBZUFcAVxBYsFlgWXBYsFlwWYBZcFmQXJAZcFyQGYBZkFmgXKAZkFygHJAZsFnAWdBZsFnQWeBcoBmgWbBcoBmwWeBZgFyQHIAZgFyAGfBcgBOAGgBcgBoAWfBaAFjQWMBaAFjAWfBYwFiwWYBYwFmAWfBTkBNwGhBaEFkAWNBaEFjQU5AY0FoAU5AaAFOAE5ATcBeQWiBTcBogWhBaIFowWkBaIFpAWhBaQFkAWhBaYFfAWdA6YFnQOlBdIE6ATnBOcE5gSjA+cEowPSBDsFOAWnBacFqAXoBKcF6AQ7BegE0gQ7BdEBZARaAdEBWgGoBagFpwXSAacFOAXTAacF0wHSAdIB0QGoBYQBgwGpBYQBqQWqBakFqwWsBakFrAWqBaoFnAIuAS4BhAGqBa0FrgWvBa4FkQKQAq4FkAKvBZACjwKwBZACsAWvBbAFjwKdArAFnQKxBZ0CnAKyBZ0CsgWxBakFgwGzBakFswW0BbMFyQK1BbMFtQW0BbUFtgW3BbUFtwW0BasFqQW0BasFtAW3BbgFuQWuBbkFagVpBbkFaQWuBWkFkQKuBa4FrQW4BXQFcwW6BXMFawVqBXMFagW6BWoFuwW6BbsFdAW6BXQFuwW8BXQFvAWTBbwFvQWUBbwFlAWTBYkFvgWKBb4FlgWLBb4FiwWKBcAFmQWXBcAFlwW/BZcFlgWEBZcFhAW/BcEFmgWZBZkFwAXBBcMFnAWbBcMFmwXCBZsFmgXBBZsFwQXCBZ0DfAWeA3wFpgOeA8oEpQXmBMoE5gTlBNMEsgOxA9MEsQPUBLEDrgPVBLED1QTUBNYEsAN9BX0F1wTWBLUDsgPTBNME2AS1A9gE2QS2A9gEtgO1A8QFxQXGBcQFxgXHBdwE2wTEBdwExAXHBckF3gTdBMkF3QTIBdcEfQXNBM0EzATXBMwEywTXBN8EygW3A98EtwO2A9kE3wS2A8kFywXgBMkF4ATeBK4DsAPWBK4D1gTVBOEEzAXNBeEEzQXOBc0FzwXOBc8F4wTiBM8F4gTOBeIE4QTOBZwDowPQBaMD5gTQBeYEpQXQBaUFnQOcA6UFnAPQBVAE5gGQAVAEkAGPAc0BVARTBM0BUwTOARMCqAJWBBMCVgQUAlYEWATRBVYE0QUUAtEFFgIUAnIBGgLSBXIB0gUfAtIFIAIfAp4CogJdBJ4CXQSfAl0EXASgAl0EoAKfAqkCsAKuAqkCrgJgBK4CrQLjAa4C4wFgBB4CIwIrAh4CKwLTBU4EHwIeAk4EHgLTBbcACQGtAgkBkAGtAnEAaQBfBF8EXgRxAF4EngJxAFIAUQCwArACEwJSAM4BUwTUBc4B1AXVBdQFtwK2AtQFtgLVBbYCYQTWBbYC1gXVBdYFzwHOAdYFzgHVBcwB0wHXBdMBOgVDBdMBQwXXBUMFZQTNAUMFzQHXBc0BzAHXBWMEYgTHBGMExwTJBMcEjwEGAccEBgHJBNgF2QXaBdoF2wXYBdsFegU2AdsFNgHYBbADqgOpA7ADqQN9BSEBqwOqAyEBqgOvAyIBIQGvAyIBrwO0A7MDIwEiAbMDIgG0A40CIwGzA40CswPcBbMDuAPcBbgDtwO5A7gDuQPcBbkDhgGNArkDjQLcBcoFugO5A8oFuQO3A8oF3QW7A90FzwW7A7sDugPKBcwFxwXGBcwFxgW9A8YFvwO9A8UFywXEA8IDwQPFBcIDxQXEA94FyQXIBd4FyAXfBcYDxwPeBcYD3gXfBd8FyAXgBd8F4AXhBcgDxgPfBcgD3wXhBTYBegV5BTYBeQU3AakDrQN+Ba0DjwV+Bc8EkgWjBc8EowXiBXgFfAWmBeIFowWiBeIFogWmBaIFeQV4BaIFeAWmBQQABwBVBVcFDQBWBVcFVgXjBRcAGQAxARcAMQHkBVkF5QXmBVkF5gVdBRsAWAXlBRsA5QVZBeYFZQWSBOYFkgRdBWYEZQTnBWUEQgXoBWUE6AXnBecFZwRmBJsB7gDtAOkFswG0AekFtAEwBf4BngShBP4BoQQAAhkAswHpBRkA6QUxASoCbAHqBSoC6gXrBeoFdQB0AOoFdADrBXQAcgDsBXQA7AXrBewFKgLrBWwBQwFCAWwBQgHqBUIBhwB1AEIBdQDqBZMCiQCIAIcAQAHtBYcA7QWIAO0FlAKTAu0FkwKIAMUC7gXvBe4FZQHvBWUBZAHwBWUB8AXvBe8FxgLFAvEFvAPAA8ADmAKXApcCZQHuBZcC7gXAA+4FxQLxBe4F8QXAA/IFxgLvBfIF7wXzBe8F8AXzBewFcgD0BXIAoAL1BXIA9QX0BfUF9gXsBfUF7AX0BZkCmAK/A78DwQOZAvcF+AX5BfcF+QX6BfkFXARbBPkFWwT6BVsE9wX6Be0FQAHcBNwE4QTtBeEElALtBeEE3ATHBeEExwXMBaACXAT5BaAC+QX1BfkF+AX2BfkF9gX1BcEDvwPGBcEDxgXFBXAAagBpAGkAcQBwAKkAiAFrAKkAawBqAPEFxQLLAvEFywL7BcsCUwFSAcsCUgH7BVIB/AX7BfwFvAPxBfwF8QX7BZYC/QWpAP0FiQGIAf0FiAGpAFcEVQT+BVcE/gVYBP4FpwKmAv4FpgJYBKYCpQLRBaYC0QVYBNEFWARXBFUBVAGzBVQBUwHKAlQBygKzBcoCyQKzBbMFgwFVAbwD/AX/BfwFUgFQAfwFUAH/BVABuwMABlABAAb/BQAGvQO8AwAGvAP/BaUCXwQWAqUCFgLRBf0FlgLjBOMEAQb9BQEG3wSJAQEGiQH9BbYFtQUCBrUFyQLHArUFxwICBscCxgLyBccC8gUCBt8EAQbdBQEG4wTPBQEGzwXdBd0FygXfBF8EaQBoAF8EaAAWAswFvQMABswFAAbNBQAGuwPNBbsDzwXNBaUEPQBAAKUEQAADBgQG9wVbBAQGWwQFBj8AcQQEBj8ABAYFBgUGWwShAgUGoQIGBkAAPwAFBkAABQYGBgMGQAAGBgMGBganAgYGoQKkAgYGpAKnAlUEdAQHBlUEBwb+BQcGAwanAgcGpwL+BbIFnAKqBbIFqgWsBbsFagW5BbsFuQV2BbkFuAV3BbkFdwV2BbwFuwV2BbwFdgV/BYIFvQW8BYIFvAV/BYQFlgW+BYQFvgWFBQgGwAW/BQgGvwUJBr8FhAWDBb8FgwUJBsEFwAUIBsEFCAYKBgsGwwXCBQsGwgUMBsIFwQUKBsIFCgYMBsQAYgHFAMQAyQAHBagFWgFZAagFWQHoBHsEuwHWAdYBXAF7BFwBYQF8BFwBfAR7BKcEqASvAa4BsQGnBK4BpwSvAasAxAHoA8QBxQHoAwwFxgRdAcYEXwFdAV0BXAHUAdQB1QEMBdQBDAVdAcMEDAV+AgwFfwJ+AoMChgIzAoMCMwKEAlMEqgENBlMEDQbUBQ0GsgKxAg0GsQLUBbECtwLUBcIEuQK4AsIEuALdALgCsQDdAI0DrgHAAI0DwAAPBsAADgYPBsoA1APTA8oA0wOuANMD1gOuAAAEBAQBBAQEBQQBBP8DAAQBBBoFAASEArcEHAQQBhwEGwQQBhAGuAS3BNABzwHWBWEEZATRAWEE0QHWBdEB0AHWBa0BbgSyArICDQatAQ0GqgGrAQ0GqwGtAXwEYQERBmEBbgStAWEBrQERBq0BfAQRBqUFygQSBsoEzwTiBcoE4gUSBuIFpgWlBeIFpQUSBlYB5QTkBFYB5ARXAeQEWQFYAeQEWAFXAX0CggITBtQB1wENBQ0FgQKAAoACfwIMBYACDAUNBQwF1AENBckA1APKAMkAygAHBcUArwHGAK8BqATGAL4EvQS/BL8EFgUXBRcFvgS/BBkFvgQYBTMChgKFAhoEHAQBBBoEAQQFBIYFhQUUBoYFFAYVBhQGggWBBRQGgQUVBpUFlAUWBhYGiQWIBRYGiAWVBYgFhwWOBYgFjgWVBYcFkQWPBYcFjwWOBZAFpAWjBZIFkQWQBZIFkAWjBWQEYwRbAWQEWwFaAZQFvQUXBpQFFwYWBhcGvgWJBRcGiQUWBssEygTlBMsE5QRWAbUCYgRhBLUCYQS2As0EfgWSBc0EkgXOBJIFzwTOBIUFvgUXBoUFFwYUBhcGvQWCBRcGggUUBi4AkgAvAEkA9QF2AHYAKQBJAJEAZgAvAC8AkgCRAK8ADwIYBhgG+ACwABgGsACvAPYAzgP3AM4DNQCwAM4DsAD3AGgBRwFwAW8BaQFoAW8BaAFwAXUBdAEaBnUBGgYZBhoG+AX3BRoG9wUZBnEEdwF2AXEEdgEEBnYBdQEZBnYBGQYEBhkG9wUEBm8AbgAxAnsBegFvAHsBbwAxAkMBcAGhAUMBoQE/AaEBogE/AaQBSQFIAaQBSAGlAUgBTQGnAUgBpwGlAbABsgGdBLIBngSdBPUB9AEoAPUBKAB2ACMCaQFvASMCbwErApAAmgB8AXwBZgCRAJEAkAB8AQICIwDLAwICywMbBssDzQLMAssDzAIbBswCrwA4AMwCOAAbBjgAAgIbBsYDSQGkAcYDpAHHA6QBxQPHA8UDxAPHAxwGDQLNAs0CygMcBsoDzAMpBMoDKQQcBigEKQT0ASkEzAP0AfQB8AEoBPYF+AUaBvYFGgYdBhoGdAFPBBoGTwQdBk8ETgQdBngBdwFzBHMEcgQeBnMEHgZ3AR4GnwF4AR4GeAF3AUwFSwUfBkwFHwaGBLIBsQGOA7IBjgOgBKwErwSjBKMEogSsBKIE0AOtBKIErQSsBKkE4QPfA98D3gOpBN4DqgSpBHoBfgGgAaABnwEeBqABHgZ6AR4GcgR6AT8BogHaBKIB4ATaBOAE2wTaBNsD3AMgBtwDowQLBdwDCwUgBgsF3gMgBt4D2wMgBhIFsAGdBBIFnQThA/YA+gAuBS4FrQT2AK0E0AP2AE0FTAUhBk0FIQYwAlIFTAVNBS0AUgWOAS0AjgEuAMQF2wTgBMsFxQXEBcsFxAXgBOwF9gUdBuwFHQYiBh0GTgTTBR0G0wUiBtMFKwIqAtMFKgIiBioC7AUiBscDxAPeBcQDywXJBcQDyQXeBSMGNQHLASMGywEkBssBygGeBcsBngUkBp4FnQUlBp4FJQYkBiUGJgYjBiUGIwYkBikAdgB6AHoAeQAqAHoAKgApAPUBSQAnBkkASAAnBjEANABaAFoAWAA0AFgAWQA0AFkAMQA0AFoA8gHxAWMAWgDxAZcAbQCYAG0AbACUA20AlAOYADAAfgB9AH0AfAAtAH0ALQAwAJYAZgAyAjICbgBtADICbQCWACgGggQrACgGKwApBisAKgApBioAnAAoBioAKAYpBjAAZwCWAGcAZgCWAJYAfgAwAOgD6wP7BKwAqwDoA6wA6AP7BI4AjQDQAI4A0ADPACgGnACCBJwAfwGDBJwAgwSCBJgAkwGRAZgAkQGZABgGDwIOAg4CwQHAAQ4CwAEYBsABvwH4AMAB+AAYBtoD2QOuBK4ExgHFAa4ExQHaA8UBxAHaA9wAjgDPANwAzwDeACEEKgbBAcEBDQIhBCwCfwBoAlkAqAB/AI0A7gHQAO4BaQLQADsAawJqAjsAagJxAmoCbAJxAmwAPgA9AGwAPQCUA5EBlQFxAmwCmQCRAWwCkQFxAqQEjQGUAY0BkgGUAZQBkwOkBBUEtgTkAxUE5APjAysGGgTqA+oD6QMrBhsEGgQrBhsEKwbxAysG6QPxA/gDsgC4AvgDuAL3A/wD+gD5APkA+AD8A/gAvwHnA/gA5wP8A8IBwQEJBAkEwQEqBgkEKgYhBCEEEQQQBBAECwQJBBAECQQhBOID5wP9A/0DwwHCAcIBFgT9AxYE4wPiAxYE4gP9AxwGKQQNAikEIgQNAhEEIgQjBCIEJwTvAScE8AHvATIAJAQjBCMEKgQyAIAE2gHZAYAE2QGBBIEE2QEvAoEELwKEBIQELwIwAoQEMAKFBIUEMAIhBiEGTAWGBCEGhgSFBGUAHwZPBR8GSwVOBR8GTgVPBYkEOQCIBIoEiAQ5AJgDjASLBIsEigSYA4oEmgGYA84CgAAsApQDPQClBJQDpQSTA5IDlAOTA7MExwHGAcYBsQSzBLEEsASzBOQDtgS1BOQDtQS4BLgEtASyBLIE5AO4BN0A4ADCBOAA3wDCBKwA+gQDBawAAwWtAJgDbgKMBG4ClQOMBF0AlQNtApUDbgJtAs4A7AH+BOwB4gD+BOIA3gD+BOIA4QDfAN8A/wTiAP8E3gDiAH0CuQJ+ArkC3wB+AgAFfQITBgAFEwb1AxMGggL1A/YEAAX1A/YE9QPxBO4EAwUCBfcD9gP2BPUE9wT6BPUE+gQiBfYE8QQCBfYEAgX3BOYD5QOzBLMEsAQuBbMELgXmAy4F/APnAy4F5wPmAyIF6wPqAyIF6gMhBVEFawI6AFEFUAV7AFEFewBrAnwAUAVTBVMFUgUtAFMFLQB8AIABQQRbBYABWwV/AYMEXAVhBYMEYQWABCwGLQYuBiwGLgZbBVwFLwYwBlwFMAZhBaoArgCrAK4A1gPaA64A2gOrANoDxAGrABAGGwTxAxAG8QO4BPEDxwG4BMcBtAS4BAEFuAK5AgEFuQJ9AikALABKAEkAKQBKADEGRwBKAEcASgCHBIcEhgRKAIYEHwYxBoYEMQZKADMA8gFaAFoANAAzAFoAZQBYAGUAiQRYAGUAWAAyBokEZQBPBU4FUQU6AE4FOgBPBfMB9QHxAfMB8QHwAScGSADxAfEB9QEnBmQAYwDxAfEBSABHAPEBRwBkAGUAZABHAGUARwAxBh8GZQAxBksFTAVQBQcGdASMAYwBpgQHBqYEpQQDBqYEAwYHBj4AcgJxBD4AcQQ/ADkFMwY0BjkFNAY6BTQGQQU6BdAEPgU1BtAENQY9BTUGMwY5BTUGOQU9BTYGRQFEATYGRAGbAyUCIgI3BlwFWwUuBi4GLQYvBi4GLwZcBV8FLAZbBV8FWwVBBEAFZwTnBecF6AU4BucFOAZABTgGNgXlADgG5QBABeYANwU5BuYAOQZEBWEFMAY6BmEFOgZaBQ4GwABKBcAAwwBKBUoFDwYOBo4EWgU7BloFOgY8BloFPAY7BjwGYgWPBDwGjwQ7Bo8EjgQ7BnsFegXbBXsF2wU9BtsF2gU+BtsFPgY9Bj4GqAOnAz4GpwM9BqcDpgN7BacDewU9BkYFRQVEBUQFOQY/BkQFPwZGBT8GNAVGBTQF2QBGBd0ERQE2Bt0ENgZABkEGRwXaAEEG2gA1BSQFRwVBBiQFQQZIBaADngOlA6UDpANCBqUDQgagA0IGPwWhA0IGoQOgA8gF3QRABsgFQAbgBUMGIALSBdIFGgIYAtIFGAJDBjcGIgIhAjcGIQJFBiECIAJDBiECQwZFBkMGRAZFBtgFNgE1AdgFNQEjBiMGJgZGBkYG2QXYBUYG2AUjBngERwZIBngESAZ1BEgGFwIZAkgGGQJ1BJ0BHAJHBp0BRwZ4BEoGSwZMBkoGTAZJBkwGTQZJBk0GTgZJBlEGUgZTBlIGVAZTBk8GVgZVBlYGTwZYBkoGUAZLBlQFVwVaBlQFWgZbBkwGXgZNBlEGXwZUBVQFWwZRBksGUAZgBlwGXQZhBlwGYQZiBmEGVgZYBmEGWAZiBlgGYwZiBlwGYgZjBmQGZQZmBmYGXQZcBmYGXAZkBlEGWwZZBlsGWgZZBmgGaQZqBmgGagZrBmoGbAZrBmsGbQZoBm4GbwZwBm4GcAZxBnAGcgZxBnMGdAZuBnMGbgZxBnYGcwZxBnYGcQZ1BnEGcgZ3BnEGdwZ1BngGeQZ6BnkGewZ8BnkGfAZ6BnoGfQZ4Bn8GgAaBBoEGfgZ/BoIGgwaEBoQGhQaCBogGiQaHBokGigaHBowGjQaLBo8GkAaRBo8GkQaOBpMGlAaVBpMGlQaSBpUGlgaXBpUGlwaSBpgGmQaaBpoGmwaYBpwGnQaeBpwGngafBp4GoAahBp4GoQafBqEGogafBqIGnAafBqQGpQamBqQGpgajBqYGpwaoBqYGqAajBqoGqwasBqoGrQapBrEGsgazBrEGswawBrMGtAa1BrMGtQawBrYGkwaSBrYGkga3BpIGlwa3BroGuwa5BrsGuAa5Br0GvgZ/Bn8Gfga8Bn8GvAa9Br8GwAbBBr8GwQbCBsEGwwbCBsMGxAbFBsMGxQbCBsUGvwbCBsgGyQbGBsgGxgbHBsoGywbMBswGzQbOBswGzgbKBs8G0AbRBs8G0QbSBtEGdgZ1BtEGdQbSBtQG1QbTBoUG1wbWBtgG2QamBtkGpwamBqUG2gbYBqUG2AamBtsG3AbLBtsGywbdBssGygbdBt4G3wbgBuEG3gbgBuQG5QbjBuUG4gbjBuYG5wbHBugG6QbmBugG5gbHBuUG5AbqBuoG6wblBusG4gblBuwG7QbQBuwG0AZ7BtAG7QbRBu0G7gZ2Bu0GdgbRBu8G8AbuBvAG8QbuBvIG8wbwBvMG8QbwBvUGaQZoBmgGbQb1BvYG6QboBugG1AbTBtMG9gboBq4Grwb3Bt0GygbABt0GwAb5BvoG+wb8BvwG/Qb6Bv0G/gb6BocGigb/BocG/wYAB/8GAQcABwAHAgeHBgcHCAcJBwcHCQekBgsHDAcKBwwHDQcKBw4HDwcQBw4HEAcRBxIHEwcUBxIHFAcVB/oG/gYYB/oGGAcXB7QGGQcaB7QGGge1Bh4HigYfBx4HHwcdByIHIwckByIHJAclBy0HKgcrBzAHMQcyBzAHMgcvBzIHLgcvBzkHOgc7BzsHOAc5BzwHPQc+Bz0HAQc+Bz8HQAdBBz8HQQdCB0MHnAaiBkMHogZEB6IGoQZEB0QHRgdDB0wHCwcKB0wHCgdKB04HTwdQB04HUAdNB1AHUQdNB6QGCQdSB6QGUgelBlIH2galBlQHTgdNB1QHTQdTB00HUQdVB00HVQdTB1YHVwdYB1kHWgdWB1kHVgdYB1sHXAddB1sHXQdeB10HXwdeB18HYAdhB18HYQdeB2EHYgdbB2EHWwdeB2AHZQdmB2YHZwdoB2gHYgdhB2gHYQdmB2EHYAdmB2oHawdsB2oHbAdpB2oGawdtB2sHagdtB2oHagZtB18HXQduB24HbwdfB28HcAdfB1cHVgdyB1cHcgdxB3IHYwdxB3MHYQZdBtoGUgd0B3QHdQfaBncHeAd5B3cHeQd2B1MHVQd6B1MHegd7B3wHVAdTB3wHUwd7B9oGdQd9B9oGfQfYBn0HfgfYBn4H2QbYBn8HgAeBB4EHggfcBoEH3AZ/B4QHhQeGB4QHhgeDB4kHigeLB4kHiweIB4sHjAeHB4sHhweIB40HjgePB40HjweQB48HkQeQB5EHkgeQB5IHkweNB5IHjQeQB3oHVQeUB3oHlAeVB5QHlgeXB5QHlweVB5UHewd6B5gHmQeaB5gHmgeWB5wHnQeeB5wHngebB54HnwegB54HoAebB6AHoQebBxEHEAeiBxEHogejB6QHpQemB6QHpgenB6UHqAemB6kHqgerB6sHrAepB6wHhAeDB6wHgwepB4IHrQeuB64HrwewB64HsAeCB7IHswe0B7IHtAexB7YHtwe4B7YHuAe1B7gHsgexB7gHsQe1B+oGuge5B7oHuwe8B7oHvAe5B70H7QbsBr0H7Aa+B78HwAeTB78HkwfBB5MHwgfBB8IHcAdvB8IHbwfBB28HvwfBB8IHkweSB8IHkgfDB5IHkQfDB8MHxAfFB8UHcAfCB8UHwgfDB8YH2QZ+B8YHfgfHB8UGpwbZBsUG2QbGB5YGyQfKB5YGygeXBsoHyweXBswHzQeABswHgAbjBk8HzgfPB08HzwdQB9EH0gfpBtEH6QbQB+kG0wfQB9UH1AfQB9cH2AfWB9YH1AfXB9QH1QfXB9sH3AfdB9sH3QfeB90H3wfgB90H4AfeB+AH4QfeB+EHvAfbB+EH2wfeB64HrQfiB64H4geEB+IH4wfkB+IH5AeEB+QHhQeEB+UH5gfnB+cH6AflB+gH6QfqB+gH6gflB+sH7AftB+0HMAcvB+0HLwfrBy8HLgfuBy8H7gfrB+4H7wfrB/AH8QcOBw4HEQfwB/MH9AfyB/UH9gf3B/UH9wdkB10GZgZlBmUGcwddBvgH+Qf6B/gH+gf7B/oH/Af7B/wH/Qf7B/4HIgclB/4HJQf/ByUHAAj/BwAIAQgCCAAIAgj/BwIIAwj+BwII/gf/Bx8HagcECGoHaQcECGkHBQgECAUIHwcECAYIBwgICAcICQgICAsIDAgNCA8IEAgRCA8IEQgSCHYHeQcPCHYHDwgSCBMIFAgVCBYIFwgYCBYIGAgVCBgIGQgTCBgIEwgVCBoIAQgbCBsInwccCBwIHQgbCB0IGggbCCAIIQgeCCAIHggfCCIIIwgkCCQIJQgjCCUIJggiCCUIIggjCCcIVAd8BycIfAcoCHQHUgcnCHQHJwgoCFIHCQcpCFIHKQgnCCkITgdUBykIVAcnCCkICQdOBwkHCAdPBwkHTwdOByoIKwgsCCoILAgtCC4ILwgqCC4IKggtCDAICwdMBwsHMAgyCBkHLAcrBxkHKwcaBysHKgczCCsHMwgaByYH3wbeBiYH3gYFBzQIawc1CEsGYAY0CEsGNAg1CDYIOwdABzYIQAc/BzcIOAjgBjcI4AYcBxsH3wYmBxsHJgcoB4QG1waFBjkIOwg8CDkIPAg6CDwIgwY6CIMGPQg5CIMGOQg6CD4IPwhACD4IQAhBCEAIQQhCCEIIOwhBCL0H7wbuBr0H7gbtBkMIbwZuBm4GdAZECEQIRQhuBkUIbAZDCEUIQwhuBnQG8wZGCEYIRwh0BkcIRAh0BvIG8AZICEYI8wbyBkYI8gZICB0HHwcFCAUIaQdZBwUIWQcdB0kISghLCEkISwhMCEsITAggBwECAAJKCAECSghJCE0IbwZDCE0IQwhOCEMIbAZOCIgGhwZNCIgGTQhOCGkG9QZPCPUG9AZQCPUGUAhPCPQGUQhnBvQGZwZQCFIIRgdEB0QHRQdSCEUHUwhUCEUHVAhSCFQIVQhSCGEGWgdWBlUGVgZaB1UGWgdXBlQIUwhWCFMIVwhWCFYIVQhUCFgIWQgJCF4GTAY1CEwGSwY1CFQGZwZTBlMGVAZaCFsIXAjEBlwIqAbEBl4IGAIXAl4IFwJdCN8HHAIbAt8HGwLgB1QGWghQCFQGUAhfCFAIZwZfCGcGVAZfCGcGWAVVBWcGVQVTBmEIYghjCGMIZAhlCGMIZQhhCGUIZghgCGUIYAhhCKkHgwdnCGcIqgepB2gIaQhqCGgIaghrCGoIbAhrCLAHrwdtCLAHbQhuCNYG2QdwCNkH2gdwCLkHvAfhB7kH4QdxCOEH4AdyCOEHcghxCHIIcwh0CHIIdAhxCHQI6ga5B3QIuQdxCHUIzAchCHUIIQggCHYIzQfMB3YIzAd1CLwGxgZ3CLwGdwi9BncIuge+BncIvga9BngIeQh6CHoIewh4CHwIfQh+CH0Ifwh+CIIIgwiECIQIhQiGCIQIhgiCCIYIgQiCCIcI+Af9B4cI/QeFCPgH+wf9B4gIiQiKCIkIiwiKCIsIjAiKCI0IjgiPCI0IjwiQCI8IiQiQCIkIkQiQCJIIlAiVCJIIlQiTCJUInQaSCJ0GlQieBpUIoAaeBmoIlgiXCJYImAiZCJYImQiXCJkIbAiXCGwIagiXCNYG1waaCJoImwjZB5oI2QfWBpwInQieCJ0InwieCJ8IoAihCJ8IoQieCKEInAieCKIIowikCKIIpAilCEgHRwemCEgHpginCGgIqAhpCKkIqgj3BvgGcAipCPgGqQj3BtUGqwjTBqwIrQiuCK0IsgauCLIGsQauCLEGrAiuCIsGrwjVB68I1wfVB9UHjAaLBpAGsQjJBskGyAaQBtUH0AewCLAIjAbVB7IIcwZ2Bu4G8QayCO4Gsgh2BrII8QbzBrII8wZzBvMGdAZzBrMIUQj0BvYG0wbpBtMGqwjpBrQIkwa2BrQItga1CDIIMAi0CDIItAi1CDAIMQi2CDAItgi0CLYIlAaTBrYIkwa0CKgIaAi3CLcIuAi5CLkIugi3CLoIqAi3CLsIvAhCB0IHvQi7CL8IwAjBCMEIwgi/CMIIvgi/CMQIxgjDCMcIyAjJCMcIyQjKCMsIzAjHCMsIxwjKCMUHxAdlB8UHZQdgB18HcAfFB18HxQdgB80IzwjQCNAIXQfNCF0HXAfNCNEI0gjbBtsG3Qb5BtsG+QbRCNMI1AjVCNUIpQekB9UIpAfTCKQHpwfmB6QH5gflB6QH5QfTCOUH6gfTCMoIyQjWCMoI1giYCNYImQiYCJgIywjKCNAIzwjXCNAI1wjYCNcI2QjaCNcI2gjYCNoIbwduB9oIbgfYCG4HXQfQCG4H0AjYCMQGqAbFBqgGpwbFBs0G2wjcCM0G3AjOBt0I3gjfCN0I3wjgCN8I4QjgCOEI4gjjCOEI4wjgCOMI5AjdCOMI3QjgCOYI5wjoCOYI6AjlCOgI6QjqCOgI6gjlCAcH6wjsCOwICAcHB+0I7gjvCO0I7wjwCO8I8QjyCO8I8gjwCPMI9AgDB8gI9Qj2CMgI9gjJCIYIRwdIB4YISAf3CEgHSQc6B0gHOgf3CGsIbAj4CGwInQj4CJ0IuAi3CJ0Itwj4CLcIaAhrCLcIawj4CKgIugj5CPkI+gioCP0IrQb7CK0G/gj7CFYIVwj/CFYI/wh8CP8IfQh8CAAJmQjWCNYIyQj2CNYI9ggACWAIZgirB2AIqweqBwEJjgcCCQIJAwkECQIJBAkBCQQJBQkBCQUJBgkBCWoHbAZqBlkIBwkICQIHCQgICQkIWQgICQoJaQioCKgI+gg0B6gINAcKCQsJjgiNCI0IfwgLCQwJDQkLCfoIDgkzB/oIMwc0BxMJFAkVCRQJFgkVCRYJFwkYCRYJGAkVCRgJEwkVCRsJHAkZCRsJGQkaCR0JHgkfCR8JIAkdCSEJIgkjCSQJJQkhCSQJIQkjCR0JIAknCSAJKAknCSgJKQkdCSgJHQknCSsJLAktCS0JKgkrCS4JIgkvCTAJMQkuCTAJLgkvCSIJKwkvCSAJHwkzCR8JNAkzCTQJNQkzCTUJIAkzCTYJNwk4CTkJOgk2CTkJNgk4CTsJPAk9CTsJPQk+CT0JPwk+CRkJHAlACRkJQAlBCUAJQglDCUAJQwlBCUMJGQlBCUQJRQlGCUYJRwlECUoJSwlMCU0JTglMCU4JTwlKCU4JSglMCUwJSwlQCVAJUQlMCVEJUglMCVMJVAlVCVUJVglTCVYJVwlTCVkJWglbCVsJXAlYCVsJWAlZCWQJZQljCWUJZgljCWcJaAlpCWgJaglpCWoJZwlpCWsJWAlsCVgJXAlsCW0JYwluCXAJcQlvCXIJaAlzCXIJcwlKCUoJcAlyCXUJdgl0CXYJdwl0CV0JeAl5CXkJXgldCXoJewlxCXsJfAlxCUsJcwlQCX0Jfgl/CX8JgAl9CWEJggmBCYMJhAmFCYMJhQlkCYUJZQlkCYYJhwmICYgJZQmGCWcJagmKCYoJiwmJCYoJiQlnCYwJZwmNCWcJiQmOCWcJjgmNCfgHfwmPCY8J+Qf4B5IInQaECZIIhAmDCZAJhwmGCYYJnQaQCZ0GnAaQCZEJVQhWCJEJVgiSCYkJiwmRCYkJkQmSCZIJVgh8CJIJfAiOCY4JiQmSCZMJ+AeHCJUJYwmUCWMJbQmUCRAJLQk0CS0JmAk0CZkJmgmbCZkJmwlOCZsJTwlOCZwJnQlTCaAJoQmeCXYJnAmiCWoJbwmjCaQJpQmmCaUJpwmmCaYJqAmkCaUJUwmnCagJqQmkCYoJagmjCYoJowmLCasJqQmoCZAIkQirCawJrQmuCa4JrwmsCa8JsAmsCUYHUgiRCVIIVQiRCYsJqglGB4sJRgeRCasJqAmmCasJpgmxCaYJsgmxCbIJgAiQCLIJkAixCZAIqwmxCa8JrgmICIgIigivCT0JtAmzCbYJGgkZCRkJtwm2CW0JuAmUCTIJLgkxCboJuwkyCboJMgkxCbwJPgm9CT4JPwm9Cb4Jvwl5CXkJeAm+CXgJwAm+CWQJwgnBCWsJbAl0CXQJdwlrCbYJXgl5CbYJeQnDCWQJwQnECWQJxAmDCcQJxQmSCMQJkgiDCVEJUAlWCcYJUQlWCccJpwlTCVMJVwnHCcgJNwnJCcgJHwk3CTcJNgnJCSoJLQnKCcEJgQmTCcEJkwnECZMJhwjFCZMJxQnECZMJgQl/CZMJfwn4ByYJywmYCSwJJgmYCaYJjQmOCaYJjgmyCY4JfAh+CI4JfgiyCX4IgAiyCXoJzQnMCZsJmgnNCZoJzQl6CXoJmwnNCcAJogm+CaIJfQm+CWUJiAnOCc4JiAmjCW8JzgmjCX8JgQmCCYIJYQmACYIJgAl/CX0JYgm/CX0Jvwm+CaoJiwmICYsJowmICYgJhwmqCaoJhwmQCaoJkAlGB5AJnAZDB5AJQwdGBxQJtQmzCRQJswm0CbQJFgkUCZ0GhgmECcwJHAkbCXsJegkbCXoJzAkbCXgJXQnPCV0JYAnPCWAJWAlrCWAJawnPCWsJeAnPCWUJzglmCXsJbgl8CW4JYwl8CWUJhQmGCYUJhAmGCaYJpwnHCccJjAmNCccJjQmmCVEJxgnQCdAJUglRCdEJ0AnGCcYJoQmgCaAJ0QnGCfQHjgONA/QHjQPxB5cGywfSCbcGlwbSCeYG0gfRB9EH0wnUCdEH1AnmBtQJ1QnmBjgI1wnYCdgJ4QbgBtgJ4AY4CIEIOQfZCYEI2QmjCNkJpAijCJQIgwiCCJQIggjaCYIIgQijCIIIowjaCa0IrAjbCa0I2wnYB5QJYglhCZQJYQmVCWEJwgmVCdwJXwldCdwJXQm2CV0JXgm2CbYJtwncCd0Juwm6CboJFwlJCUkJ3Qm6CcIJYQmBCcIJgQnBCcsH3gnfCd4J0AfUB94J1AffCdQH1gfbCdQH2wnfCdsJywffCVcGbAc0CGwHawc0CGAGVwY0CFUGVwZgBlAGTwZVBlAGVQZgBuAJYAiqB+AJqgfhCaoHZwjhCWcIgwfiCZsDJAJnCJsDZwjiCU8IXgY1CDUIagZpBmkGTwg1CGsHagY1CFkHaQdsB1kHbAdaB2wHVwZaB2EGYwdyB3IHVgdhBmQHYwdzB2MHYQZzB2QHcwdlBmUG9QdkB+MJ5AnlCeYJ5wnoCeYJ6AnlCegJ6QnjCegJ4wnlCeoJ6wnmCeoJ5gnsCaQDqAPqCaQD6gnsCe0J7gnvCe0J7wnwCe8J8QnyCe8J8gnwCfIJ8wnwCfMJ9AntCfMJ7QnwCfYJ9wn1CfYJ9QnxCfYJ+An5CfgJ+gn7CfgJ+wn5CfsJ/An5CfkJ9wn2CfoJ/Qn+CfoJ/gn7Cf4J/wn8Cf4J/An7CcMHkQcACsMHAAoBCgAK/QnEBwAKxAcBCsQHwwcBCpEHjwcCCgIKAwqRBwMKAAqRBwQK1AgFCgQKBQoGCgUKBwoGCgcKCAoGCuoH6QcJCuoHCQoKCgkKCwoMCgkKDAoKCokHDgoNCg0KigeJB0oByAMOCkoBDgqJB1oIXgZPCFoITwhQCE0GXgZaCFoIVAZSBloIUgZNBlIGUQYPCg8KTgZNBg8KTQZSBg8KUQZZBnIGcAYHCXAGbwYQCnAGEAoHCQcJEQpyBhIKEwoUCh4HFQoUChUKEgoUCg4IFgoXCg4IFwoYChcKGQoaChcKGgoYChsKIQccCiEHIAceCh4KIAocCh4KHAohByEKIgojCiMKJAohCiYKJwooCiYKKAolCikKKgorCisKLAotCisKLQopCigKJwouCi4KCwgoCloHYQZWBwIIAQgaCC8KMAoDCC8KAwgaCAMIAggaCDIKMwq+CDMKMQq+CAMHBAc1Cv0I+wg2CgoIPAckCi0KLAqsBi0KrAarBjgKOQo6CjgKOgo7CkEKBAc3CkEKNwpACq0GQgqWCK0Glgj+CJYIagj+CKoGrAZDCqoGQwqtBkMKQgqtBkYKRwpECkYKRApFCuEG2Ak2CNgJOAc2CN8GHAfgBkIHvAgGB0IHBgcFBw8JOAgJCQkJ2gcPCRsHHAffBt4G4QY2CN4GNgg/B0IHBQfeBkIH3gY/B2kICgmbCAoJNAebCNkHmwhICkgKNAfZB0kKSgpLCkoKTApLCkwKRApLCkQKSQpLCk0KqQb9CKkGrQb9CPwI+whOCvsI/ghOCv4IaghOCmoIaQj8CGoI/AhOCkgKmwg0Bw8J2gfZB1AKzAjLCFAKywhPCisKUApPCisKTwosCmkImwj8CDcHNwo1BzcKBgc1B08KywiYCE8KmAhRCpgIlghRCpYIQgpRCqwGLApSCiwKTwpRCiwKUQpSClEKQgpDClEKQwpSCkMKrAZSClMKRwpGClMKRgpUCiMKUwpUClUKVgpXClcKxQjECFcKxAhVCjgKOwpYCjsKVgpYClYKVQpYClUKOApYClkKWgpbClsKXApZCl0KXgp6CHoIeQhdCl8KPgpZClkKXAomCiYKXwpZCjUKBAdBClgITApgCmIKYwpkCmQKSgpiCkoKSQpiCmMKZQqEBoQGZQo2CoQGNgqaCNcGhAaaCHIGEQp3BhEKQQhmChEKZgp3BmYKdQZ3BmcKYQo7CDwIYQpkCmQKYwo8CGMKgwY8CPwImwiaCJoINgr8CDYK+wj8CA8JMwfYCQ8J2AkJCdgJ1wkPCUIHQQe9CCQIpgiMCKYI+geMCIwIJQgkCI8JfwmwCY8JsAn5B7AJrwn5B68Jigj5B7AJfwl+CX4JrAmwCX4JfQmiCa0JrAl+Ca0JfgmiCaIJwAl3CXYJogl3CWgKiwiPCGkKJghoCogIrglqCq4JqQmrCa4JqwlqCqsJkQiICKsJiAhqCq4JrQmcCa4JnAmpCZwJpAmpCaQJqQmuCXUJnQl2CZ4JdAlcCXQJbAlcCWwJXAmfCZ8JnglcCVMJnQl1CVMJdQlUCXUJdAlrCnQJnglrCp4JoQlUCZ4JVAlrClQJdQlrCngJawl3CcAJeAl3CbwJbAptCm0KPgm8CW4KbwpsCrwJbgpsCm4KHQlvCh0JKQlvCkwJUgkoCXAKcQooCXEKTAkoCcsJcgpzCnIKcwpxCnEKIAlzCiAJywlzCiYJIQl0CiEJJQl0CiUJcwpyCiUJcgp0CnIKywkmCXIKJgl0CiIJdQojCXUKQAkjCS4JMglCCUAJdQpCCXUKIgkuCXUKLglCCd0JSQlECd0JRAm7CUQJSAlDCUQJQwm7CV0JXwlHCUcJYAldCWAJRwlZCUcJWglZCVkJWAlgCe8Gdwp2CqEGoAZ4CqEGeAp5CngKegp7CngKewp5CnsKfAp5CnwKoQZ5CkQHoQZ8CpwIRQd8CkUHRAd8CvwH+gemCKYIRwd9Cn0K/Qf8B30K/AemCH4KUwhFB0UHnAihCKEIoAh+CqEIfgpFB38KVwhTCH8KUwh+CgsJfwh9CAsJfQiACoAKgQoMCQwJCwmACsUJhwiFCMUJhQiECIUI/QdHB4UIRweGCEcH/Qd9CowIiwglCIsIaAolCGgKJgglCGgKjwgNCY8IjggLCY8ICwkNCQsJDQlpCmkKaAoNCZUIlAjaCZUI2gmiCNoJowiiCHgKlQiiCHgKogh6CngKoAaVCIAKfQj/CIAK/wh/Cv8IVwh/CoIKgQqACoIKgAp/Cn4IfwiNCJAIgAh+CJAIfgiNCJIIxQmECIQIgwiUCIQIlAiSCIwI+geKCPoH+QeKCI8IiwiJCIgIkQiJCIEIhgj3CPcIOgc5B/cIOQeBCEAHSQdIB70IIwgiCL0IIgiDCiIIuwiDCrsIvQiDCgAJnwidCAAJnQhsCGwImQgACaUIpAgOCaUIDgn6CPkIpQj6CKcIvQhBB0AHSAenCEAHpwhBB7gIfAp7CrgIewq5CHsKegq5CHoKugi5CPYI9QiBCvYIgQqCCjoHSQdABzoHQAc7B5wIfAq4CLgInQicCPkIugh6CvkIegqlCHoKogilCAAJ9giCCgAJggqfCIIKfwp+CoIKfgqfCH4KoAifCA4JpAjZCTkHOAcOCTkHDgnZCb0IpwgkCKcIpggkCCQIIwi9CLQHsweECrQHhApkCCwIKwiGCiwIhgqFCoYKhwqFCocKiAqFCokK7wfuB+4HLgfvBy4HigqJCi4HiQrvBy0ILAjOB+sILggtCOsILQjOB+kIiwrqCIsKjArqCI0KXghdCI0KXQiOCrEHtAeNCrEHjQqOCuIIjwqQCuIIkArjCJAK5AjjCOEI3wiRCuEIkQqSCpEKwwaTCpEKkwqSCpMK3AjiCJMK4giSCuII4QiSCucIBweUCucIlAroCJQKXAjpCJQK6QjoCJUK5wjmCJUK5giWCpYKLwguCC4IlQqWCpcKmAqZCpcKmQqaCooKnAqdCooKnQoXCJ8K5gjlCJ8K5QieCuUI6gigCuUIoAqeCqEKogqGCqIKhwqGCisIowqhCisIoQqGCvII8QikCqQKpQqmCqQKpgryCLcHqAqpCrcHqQqnCqkKsQinCuoIjAqqCuoIqgqgCqsKtge1B6sKtQesCrUHsQeOCrUHjgqsCo4KXQitCo4KrQqsCq0KrgqrCq0KqwqsCu0H7AevCq8KsAqxCq8KsQrtB7EKsgowB7EKMAftB7MKoworCLMKKwgqCCoILwi0CrQKMQizCrQKswoqCLQKLwiWCpYK5gifCpYKnwq0CrUKtgq3CrYKuAq3CngGuQq4CngGuAq2CngGfQa6CroKuQp4Bn0GmAa7Cn0Guwq6Cq4G9waqCKkIvgq/Cr8KqgipCMAKvgraB9oHCQnWCdYJwAraB8EKvwrXB78K2AfXB8EK1wevCK8IwgrBCq8IiwbCCosGjQbCCswH4wbiBswH4gYhCOIG6wbDCh4IIQjDCiEI4gbDCusGxArFCsYKHgjDCsYKwwrFCsMK6wbFCvAG7wZ2CvAGdgrHCusG6gZ0CHQIcwjrBnMIxArrBiQJzQmaCZoJJQkkCSgJUgnQCSgJ0AkpCUMJQgkyCbsJQwkyCUQJRwncCUcJXwncCdwJSAlECVsJWgk8CTsJPgltCjsJbQo8CW0KWwk8CW0KbArICm0KyAqfCZ8JXAlbCVsJbQqfCdEJoAmeCdEJnglsCp4JnwnICp4JyApsCikJ0AnRCdEJbApvCtEJbwopCXAKKAkgCSAJcQpwCnEKcwqZCZkJTglNCZkJTQlxCk0JTAlxCiUJmgmZCZkJcwolCSMJQAnMCcwJzQkkCSQJIwnMCUAJHAnMCUMJSAncCdwJtwkZCdwJGQlDCUcJRgnJCkYJRQnJCloJRwnJCloJyQrKCsoKPAlaCRYJRQlECUQJSQkWCUkJFwkWCcsKHwnICSsJIgksCSIJIQksCSEJJgksCTAJEgkRCREJMQkwCS8JKwkSCSsJKgkSCSoJEgkwCTAJLwkSCTQJHwnLChAJNAnLChAJywrMCjgJNwluCm4KvAm9Cb0JOAluCj0Jswk/CbMJlgk/CZYJlwk/CTQJmAnLCcsJIAk1CTUJNAnLCT0JPAnKCsoKyQrNCs0KtAk9Cc0KPQnKCjEJEQm5CTEJuQnOCrkJzwrOCs8KugkxCc8KMQnOCr0JPwk5CT8Jlwk5CTkJOAm9CTcJHwkeCR4JHQluCm4KNwkeCS0JLAmYCbQJzQoWCc0KyQoWCckKRQkWCboJzwoYCc8KuQkYCRgJFwm6CREJEgkqCREJKgnQCokGagcfBx8HigaJBkoI0QrSCkoI0gpLCNIKTAhLCGwGRQhrBkUIRAhtBkUIbQZrBkcIRgj1Bm0GRAhHCG0GRwj1BkgIUQizCLMI9Ab1BrMI9QZICPUGRghICGoHiQZsBokGiAZOCIkGTghsBtEKoQSgBNEKoATzBxIKHQoTCh0K0wrUCh0K1AoTCiAKHgofCh8K1QogCpQGnwqeCpQGngqVBp4KoAqWBp4KlgaVBkoHSwehCksHogqhCqMKTAdKB6MKSgehCpsHoQfWCpsH1gqlCtYKpgqlCqAKqgrXCqAK1wqWBtcKyQeWBq4K3wfdB64K3QerCt0H3Ae2B90HtgerCjAITAejCjAIowqzCjEIMAizCjEItAq2CLQKnwqUBrQKlAa2CNgK2QrTCdgK0wnaCtoKywfKB8oHyQfYCsoH2AraCskGsQipCskGqQrbCqkKqAq7B6kKuwfbCtwKsgqxCtwKsQoACLEKsAoBCLEKAQgACAAIJQfcCvIH9AfdCt4KFQcUBxQHEwfeChcKFgrfChYK4ArhChYK4QrfCuEKFwrfChYKDQjiCuIK4woWCuMK4AoWCgwIIgohCgwIIQrkCuUK5grnCugK5QrnCjgKKgopCjgKKQrpCukKOQo4CjgKVQrqClUKUAorClUKKwrqCisKKgo4CisKOArqClUKxAjMCFUKzAhQCsQIwwjICMQIyAjHCMwIxAjHCMMI6wr1CMMI9QjICOwKDAntCgwJgQrtCgwJ7AruCu4KDQkMCe4K7wppCmkKDQnuCu8K8ArxCu8K8QomCPEKJghpCmkK7womCLsIIgjyCjUHvAi7CAYHvAg1BzcKBQcGBwQHJgcFBwQHBQc3CiYHBAcnB/MK9Ar1CvMK9QotB/UK9gotBw0HnQf3Cp0HnAf3CpwHCgf3CgoHDQf3CpwHmwf4CvgKSwdKB/gKSgecB0oHCgecB/gKmwelCqUKogr4CqIKSwf4CqIKpQqkCqIKpAr5CqQK8QjvCKQK7wj5Cu8IhwqiCu8Iogr5Cu4IiAqHCu4IhwrvCJkKzweFCpkKhQruCIUKiAruCJgKmAf6ClEHUAeYClEHmAr6CvoKmAeWB/oKlgeUB1UHUQf6ClUH+gqUB/sK/Ar9CvwK/gr9Cv0K/woACwALAQv7CgAL+wr9CgILAwsECwUL5AnjCQUL4wkEC+MJ6QkCC+MJAgsEC3UHdAcGCwYLBwt1BwcLCAt9BwcLfQd1BwoLfAd7BwoLewcJCwsLfgd9BwgLCwt9B38HDAsNCw0LgAd/B4YHhQfkB4YH5AcPC+QHEAsPCxALEQsPCxELhgcPC5UHlwf+CpUH/goSCwkLeweVBwkLlQcSC8cHfgcLC8cHCwvIB+MHFAsVC+MHFQvkBxULEAvkBygIfAcKCygICgsWCwYLdAcoCAYLKAgWC9EIFwsYCxcLGQsYCxkLGgvSCBkL0ggYC9II0QgYCxsLHAsdCxwLHgsfCxwLHwsdCx0LmgcbC+sK7ArtCusK7Qr1CO0KgQr1CCIIJgjxCvEK8AryCvEK8goiCCALIgf+ByAL/gchC/4HAwghCyELAwgjCwMIMAokCwMIJAsjCyMLIgshCyYLJwsoCyYLKAslCygLKQslCyoLKws0CioLNAosC0EKQAo1Cj4KLgs8Ci4LXgo8Ci8LJQr8Bi8L/Ab7BjALMQsvCzALLwv7Bg8HMgszCw8HMwsQB9YJNAvACr8KvgrACjcIswayBjcIsgbWCbIGNAvWCTcIHAe0BjcItAazBhsHGQe0BrQGHAcbBygHLAcZBygHGQcbBykH8wooB/MKNQv0CPQK8wr0CPMINAo3C/MINws2CzcLwgjzCDcLNAo4CzcLOAsrCzkLJwsqCzkLKgswCycLOQs6CycLOgs7CzoLPAspCzoLKQs7CykLKAs7CygLJws7CxcHGAc+CxcHPgs9CxcK4Qo/CxcKPwsZCj8LEwcZCj8L4QrTCtUKEwc/C9UKPwvTChIKGwocChwKHQoSCtYH2AfbCawIsQa3BrcG0gmsCNIJywfbCdIJ2wmsCLYGtwZAC7cGsQawBrcGsAZAC7UGGgcyCLUGMghBCzIItQhBC7UItgZAC7UIQAtBC0ALsAa1BkALtQZBCyoHCwcyCCoHMggzCDIIGgczCCoHLQcMBwwHCwcqB/UKnQcNB/UKDQf2Cg0HDAf2CgwHLQf2CvUKwAhDC/UKQwtCC0MLHAhCC0ILnQf1CjEKMwovCi8KGggdCC8KHQgxCh0IvggxCkQLJQskCyQLMAovCi8KMwpECy8KRAskCykLPAtFC0ULRgtHC0ULRwspC0cLSAspCz0LPgsWBz0LFgdJCxYHowdJC6MHogdJCxIHSgsaChkKEwcSBxkKEgcaCvAHEQejB/AHowdLC6MHFgdLC94KTAtNC0wL8gfdCkwL3QpNC00LFQfeCt4KHwpMCx4KIAdOCyAHTAjSCiAH0gpOC9IKTwtOC08LHwoeCk8LHgpOCxIKUAsbClALUQsbChsKUQtxBxsKcQdSC3EHUgshByEHGwpSCyEHUgsgB+8KUwvwClULewhTC+sKVgvsClYLVQvsCusKwwh4COsKeAhWC3gIewhWCzYHNQfyCjUHuwjyCl4KXQpXC14KVwtYC1cLVgpYC1YKPwo8ClYKPApYCzwKXgpYC10KeQhXC8UIVwt4CFcLeQh4CDcHWQs3ClkLQAo3CjUHNgdaCzcHNQdaC1oLNgdbCzYHVAtbC1QLUwtbC1sLUwt7CFsLewh6CFsLeghaC3oIXgpZC1wLIAshC1wLIQtdCyELIgteCyELXgtdC14LIgsjC14LIwtICzIKJgslCzIKJQszCiULRAszCjUKLQssCzUKLAs0CjUKQAouCzUKLgstCy4LXwstC0AKWQsuCy4LWQteCi4LYAtfC2ALLQtfCy0LYAtfCiwLLQtfCiwLXwovC0YLYQtHC2ELXgtIC2ELSAtHCzMLXAtdCzMLXQthC10LXgthCzILYgtcCzILXAszCyYLKwsnC0gLIwskC0gLJAtjCyQLJQtjCyULKQtjCykLSAtjC1oLegg3B3oIWQs3B2QL/Qg2CjYKZQpkC2ULZgtNCmYLqQZNCk0K/QhkC2QLZQtNCmYLZwurBqsGqgZmC6oGqQZmC2cLaAtpC2cLaQtqC2kLLQqrBmkLqwZqC6sGZwtqC2sLKQpsCykKLQppCykKaQtsC2kLaAtrC2kLawtsC2sL5wo5CucK5go5CukKKQprC+kKaws5CuYKWgo6CjoKOQrmCj4KPApZCjwKPQpZCmIKSQplC2QLZQpjCmQLYwplC2MKYgplC0kKRAptC20LZgtlC20LZQtJCkQKRwpnC0QKZwtuC2cLZgtuC2YLbQtuC20LRApuC2cLRwpTCmcLUwpoC28L6ArnCm8L5wprC2gLUwpvC2gLbwtrC3AL4ArjCnAL4wpxCzwHcAtxCxMKcgsUCnILPgcUCj4HHgcUCnMLUQtQC1ALEgoVClALFQpzCxUKHgcdBxUKHQdzC1gHUQtzC3MLHQdYBx0HWQdYB1gHVwdxB3EHUQtYB2MHZAcgByAHUgtxByAHcQdjB/cH9gdJCPcHSQhMCCAHZAf3ByAH9wdMCPYHMAUBAvYHAQJJCHIJcAlqCWoJaAlyCcIJZAljCcIJYwmVCZwJUwmlCZwJpQmkCaIJnAmtCZwJrQmsCW8JaglwCW8JfAnOCWEJYgl9CWEJfQmACWMJZgl8CWYJzgl8CWgJZwmMCWgJjAnHCXYJnQmcCVUJVAnGCVQJoQnGCcYJVglVCW4JGwkaCRoJbQluCXEJcAmbCZsJeglxCUoJcwlLCb8JYgl5CXwJbwlxCXMJaAlQCWgJxwlWCWgJVglQCXAJSgmbCUoJTwmbCbgJbQkaCbgJGgnDCRoJtgnDCcMJeQm4CXkJYgmUCXkJlAm4CVYJxwlXCXsJGwluCWALLgs+CmALPgpfCjkL+gYXBzkLFwc6C0ULPAs6CzoLFwc9CzoLPQtFCz0LRgtFC6IHYQtGC6IHRgt0C0YLPQtJC0YLSQt0C0kLogd0CxAHMwthCxAHYQuiByMHNQU0BSMHNAUkBzIHMQc3BTIHNwU2BXYLdwt4C3YLeAt1C3gLdwt5C3gLeQt6C3kLBQsEC3kLBAt6CwQLAwt6CwMLeAt6Cz4FPwXkCT4F5AkFCy4HMgd7C3sLnAqKCnsLigouB3YLfAtBBXwLnQpCBXwLQgVBBX0LMQcwB30LMAeyCiUHJAd+CyUHfgvcCn4LfQuyCn4LsgrcCiALfwsjByALIwciB2ILfwsgC2ILIAtcC0kFSAViC0kFYgsyC0oFSQUyC0oFMgsPB4ELgguAC4QLvQqFC4ULgwuEC4ML1QaGC4YLgQaAC4YLgAuDC4ALgguDC4wG1QaHC4AGgAuBBjgHMwcOCTMHOAfYCTgHOwc2CFQFXwZVBVUFXwZRBlUFUQZTBloGVwXjBcYKiAuJC4kLHwgeCIkLHgjGCosLvge1CosLtQqKC3cK7wa9B1EISAiMC3YKdwpfBXYKXwVeBY0LtwqOC40LjguIC44LHwiJC44LiQuIC8UKxApkBcUKZAVjBWMFxgrFCscKdgpeBccKXgVlBWQFxApzCGQFcwhmBUgI8AbHCkgIxwqMC+AHGwJnBeAHZwVyCGcFZgVzCGcFcwhyCJALkQuSC5ALkguPC5ILzgjNCJILzQiPC80IXAePC5MLlAuVC5MLlQuWC5ULkAuPC5ULjwuWC48LXAdbB48LWweWC1sHYgeTC1sHkwuWC5MLYgdoB5MLaAeXC2gHZwfvCWgH7wmXC+8J7gmXC+4JlAuTC+4JkwuXC/QJmAuUC/QJlAvtCZQL7gntCZQLmAuZC5QLmQuVC5kLmguQC5kLkAuVC5sLnAudC5sLnQueC50LnwugC50LoAueC+sJoQuiC6ELowukC6ELpAuiC6ILpQvrCacL8gmmC/IJqAv8CvIJ/AqmC58LqQuqC58LqgugC6sLrAutC6sLrQuuC60LrwuwC60LsAuuC7ELsguzC7ELswu0C7MLtQu2C7MLtgu0C7YLtwu4C7YLuAu0C7gLsQu0C7kLuguYC7kLmAv0CbcLuwu8C7cLvAu4C70Lpwu+C74Luwu5C7kLvQu+C5gLugu/C5gLvwvAC78LwQvCC78LwgvAC8ILmguZC8ILmQvAC5kLmAvACxEIxAvFCxEIxQvDC8ULxguyC8ULsgvDC8cLxAsRCMcLEQgQCJ0FnAXJC50FyQvIC8kLxwsQCMkLEAjIC7ELuAvKC7ELygvLC8oLdgcSCMoLEgjLCxIIEQjDCxIIwwvLC8MLsguxC8MLsQvLC8oLuAvMC7gLvAvNC7gLzQvMC80Ldwd2B80LdgfMC3YHygvMC80LvAvOC80LzgvPC6QLdwfNC6QLzQvPC+cJpQvQC+cJ0AvRC+kJHgscC+kJHAsCCxwLGwsDCxwLAwsCCxsL0gvTCxsL0wsDC9MLeAsDC9ILmQeXCtILlwrUC5cKFAjUCxMIGQh1CxMIdQvVC3ULeAvTC3UL0wvVC9ML0gvUC9ML1AvVC9QLFAgTCNQLEwjVC9oI2QjWC9YLwAe/B78HbwfaCL8H2gjWC88IzQjYC80IzgjZC80I2QvYC9kL2gvbC9kL2wvYC9wLzwjYC9wL2AvbC90L2QjXCN0L1wjeC9cIzwjcC9cI3AveC98LAwngC98L4AvhCwMJwAfgC8AH1gvgC9YL1wvhC9YL4QvgC9kLzgiSC9kLkgviC5ILkQviC+ILnAvjC9oL2QviC9oL4gvjC+QLkQuQC+QLkAvlC5ALmgvlC5oL5gvkC5oL5AvlC+cL5guaC+cLmgvCC8EL6AvnC8EL5wvCC7ILxgvpC7IL6QvqC+kL6wu1C+kLtQvqC7ULswvqC7MLsgvqC8ULxAvsC8UL7AvtC68LxgvFC68LxQvtC+wLxAvHC+wLxwvuC8cLyQvvC8kLnAXDBckLwwXvC+8L7gvHC+sJpQvnCesJ5wnmCQAL/wofCx8LHgvwC/AL0QsAC/ALAAsfCwcLBgv3CfcJ+QkHC/kJ/AkIC/kJCAsHC6gL9QnxC/ELCgsJC/ELCQuoC/8JCwsIC/wJ/wkICw0LDAvyCw0L8gsOC/IL8wsOC/ULEQsQC/ULEAv0CxIL/gr8CqgLCQsSC6gLEgv8CsgHCwv/CcgH/wkTCxULFAv3C/QLEAsVC/QLFQv3CxYLCgvxCxYL8Qv1CfcJBgsWC/cJFgv1CRkLFwv4C/gL+QsZC/kL+gsaC/kLGgsZC/ALHgvpCekJ6AnwC+gJ5wnRC+gJ0QvwC84HLAiFCs4HhQrPB4kKigoXCIkKFwgWCFsIiwrpCFsI6QhcCGMIYgj7C/sLXgiNCvsLjQpjCI0KtAdkCI0KZAhjCNwI2wiPCtwIjwriCJUKLgjrCJUK6wjnCOsIBwfnCGQIhAr8C2QI/AtlCPwLbQhmCPwLZghlCE8HCAfsCOwI6wjOB+wIzgdPB8MGwQaTCsEGzgbcCMEG3AiTCgcHpAajBgcHowaUCqMGqAZcCKMGXAiUCv0LmwrtCP0L7Qj+C+0I8Aj/C+0I/wv+C/8LiQoWCP8LFgj+CxYIFQj9CxYI/Qv+CxcInQp8CxcIfAsYCHwLdgt1C3wLdQsYCHULGQgYCJgKUAeZClAHzweZCtoF2QUBDNoFAQwADAEMeAejCwEMowsADPEJ9QmoC/EJqAvyCWcH9gnxCWcH8QnvCfoJ+AkCDPgJ9glnB/gJZwcCDGcHZgcCDGYHZQf6CWYH+gkCDMQH/Qn6CWUHxAf6CRML/wn+CRML/gn2C/4J/QkACv4JAAr2CwMKAgr5C/kL+AsDDPkLAwwDCgMM9gsDCvYLAAoDCgcKBQoEDAQM8gsHCvIL+gsICvILCAoHCgsK9wsFDAsKBQwMCgUM8wsMCg0KDgoGDA0KBgwHDAYM9Qv0CwYM9AsHDA4KyAPhBQ4K4QUGDOEF4AX1C+EF9QsGDKMLeAd3B6MLdwekC6cLvQvzCb0LuQv0Cb0L9AnzCfMJ8gmnC9ALzgsIDNALCAwJDAgMvgsBCwgMAQsJDM8LzgvQC9ALpQuiC6ILpAvPC6ILzwvQCzEBZQZkBjEBZAbkBeUFUQiMC+UFjAvmBVgFZwblBWcGUQjlBYwLxwplBYwLZQXmBUIFnQroBZ0KnAoKDJ0KCgzoBQ8J1wk4CNkHNAczB9kHMwcPCfUH6QUwBfUHMAX2BwACoQTRCgAC0QpKCDEB6QX1BzEB9QdlBssGsAduCMsGbgjMBm4IbwjNBm4IzQbMBtwGggewB9wGsAfLBtIIfwfcBtII3AbbBqgHpQcLDKgHCwwMDKUHBgkLDAYJBQkLDAUJDAwLDAYJpQfVCNUI1AgECtUIBAoGCQwMBQkNDG8IDgzbCG8I2wjNBg8MBQoQDAUK1AjTCAUK0wgQDNMI6gcKCtMICgoQDAoKDAoPDAoKDwwQDI8KEQwSDI8KEgyQChMMDAvSCAwLfwfSCNIIGgsTDPILDAsTDBMMGgvyCxoL+gvyC9sIDgyPCg4MEQyPCvML8gsEDAQMBQoPDAQMDwzzCw8MDArzC8AGygbBBsoGzgbBBhQM+QbABhQMwAa/Br8GxQbGB8YHxwcUDMYHFAy/BhUMjwcWDI8HjgcBCY8HAQkWDAEJBgkECgEJBAoWDAQKFQwWDBcM0QgUDNEI+QYUDMcHyAcXDMcHFwwUDN4IjAqLCt4IiwrfCMAHAwkCCcAHAgkYDAIJjgeNBwIJjQcYDI0HkwcYDJMHwAcYDAIKjwcVDBUMBAoGCgYKCAoCCgYKAgoVDN8IiwpbCN8IWwiRChcL0QgXDMgHEwsXC8gHFwsXDAQJAwnfCwQJ3wsZDA0MBQkECQ0MBAkZDBcLEwv4CxML9gsDDBMLAwz4C5EKWwjEBpEKxAbDBgIKCAr5CwgK+gv5C44GkQYbDI4GGwwaDBsM2QoaDNkKHAwaDJAKEgweDJAKHgwdDB4MpwqPBh4MjwYdDOQIkAodDB0MjwaOBh0MjgbkCOQIjgYaDOQIGgzdCBoMHAzeCBoM3gjdCBwMqgreCKoKjAreCNcL1gsfDNYL2QjdC9YL3QsfDJ0LnAviC+ILkQvkC+IL5AucC+QL5gudC+QLnQucC50L5gvnC50L5wufC+cL6AupC+cLqQufC6wL6wvpC6wL6QutC+kLxguvC+kLrwutC+MLnAubC+0L7AsgDO0LIAwhDLALrwvtC7AL7QshDCAM7AvuCyAM7gsiDO8LwwULBu8LCwYjDCIM7gvvCyIM7wsjDD4LEgcVBz4LFQcWB5oHmQfSC5oH0gsbC7AKoQegB6AHnwcbCBsIAQigBwEIsAqgB/EH8AckDPAH3QokDN0K9AfxB90K8QckDAsIDgj9BgsI/QYoChwInweeBxwIngedB0ILHAidB8EIwAj1CvUK9ArBCHgIxgjECHgIxAjFCPAI8gglDPAIJQz/CyUM7weJCiUMiQr/CwMH9AgnBycHBAcDBw8GDgcmDA4H8QcmDPEHjQMPBvEHDwYmDCcMGAr+BhgKGgoYBxgKGAf+BhgH/gYnDAsILgooDAwICwgoDDoKPQo8CjwKVgo6ClYKOwo6ClcKVgrFCFYKVwvFCFsKWgrmCuYK5QpaChQIlwqaChQImgr9C5oKmwr9CxUIFAj9CyUM8ggpDPIIpgrsB/II7AcpDOwH6wcpDOsH7wclDOsHJQwpDOwHpgrWCuwH1gqvCtYKoQewCtYKsAqvCgkMAQsAC9EL0AsJDNELCQwAC5YHmgcdC5YHHQuXBx0LHwuXByoMvgjCCEMLwAi/CEMLvwgdCL8IvggdCB0IHAhDCxgHGgpKCxgHSgs+C0oLEgc+C/AHSwsrDEsLFgcVB0sLFQcrDBUHTQsrDE0L3QrwB00L8AcrDPAKUwtUCzYH8grwCjYH8ApUC1ML7wruClULUwvuCu4K7ApVC3sIVQtWC8MIxgh4CDoKWgpZCjoKWQo9CiwMrAurCywMqwstDKoLqQssDKoLLAwtDLYLtQsuDLYLLgwvDC4MwQu/Cy4MvwsvDL8LugsvDLoLtwu2C7oLtgsvDLcLugu5C7kLuwu3C74LCAzOC7wLuwu+C7wLvgvOC5cKmQeYB5gHmAqXCrUL6wswDLULMAwuDDAM6AvBCzAMwQsuDJcHHwv+Ch8L/wr9Ch8L/Qr+Cu0ImwqaCu0ImgoxDJoKmQruCJoK7ggxDO4I7QgxDL4LpwumC74LpgsBC6YL/Ar7CqYL+woBCzAM6wusCzAMrAssDKkL6AswDKkLMAwsDH8G4waABkAIPwiZBnwGzwZACHwGQAiZBn8GvgbkBuQG4wZ/BgAHAQc9Bz0HMgwABzIMCQgCBzIMAgcABz4HAQf/Bv8GigYeB/8GHgc+B64HhAesB6wHqwevB6wHrweuBxEMsweyBxEMsgcSDBIMsge4BxIMuAceDLgHtwenCrgHpwoeDMYGyQbbCsYG2wp3CNsKuwe6B9sKugd3COMH4geBB+IHrQeCB+IHggeBB4EHgAfjB+gH5weMB+gHjAeLB4sHigczDDMM6QfoBzMM6AeLB/MH8gfSCtIK0QrzB2YKQQhACEAIzwbSBtIGdQZmCtIGZgpACK8HqwdtCKsHZghtCL4GugfqBuoG5Aa+BocGAgcICYcGCAlNCAgJBwkQCggJEApNCBAKbwZNCDQMCwoJCgkK6QczDAkKMww0DDMMigcNCjMMDQo0DBEKBwlZCFkIZwoRCkIIQQgRCmcKOwhCCGcKQggRCg4MhAo1DIQKswcRDIQKEQw1DBEMDgw1DDYMqAq3BzYMtwe2B7YH3Ac2DLsKNwyBC6AEjgP0B6AE9AfzB9QK0wrhCuAKEwrUCuAK1ArhCt4KEwfVCt4K1QofCrsHqAo2DLsHNgy8BzYM3AfbBzYM2we8B+MHgAcNCw0LDgsUCw0LFAvjByAK1QrTCtMKHQogCh0KHAogCtIK8gdMC9IKTAtPC0wLHwpPC3ILEwrgCnIL4ApwC3ALPAc+Bz4HcgtwCzgMgQt2CIELgAvNB4ELzQd2CM0HgAuABgUM9wsUCwUMFAs5DBQLDgs5DA4L8wsFDA4LBQw5DG4IbQj8C24I/AtvCPwLhAoODPwLDgxvCPcLCwo6DAsKNAw6DDQMDQoHDDQMBww6DAcM9Av3CwcM9ws6DCUGnQXICyUGyAs7DMgLEAgPCMgLDwg7DA8IeQc8DA8IPAw7DDwMJgYlBjwMJQY7DHsG0AbPBnsGzwZ8BpkGPwg+CJkGPgiaBj4ImwaaBoYGggavBoIGhQavBjkIPQiGBjkIhga6BuYG1Qk9DOYGPQznBj0MyAbHBj0MxwbnBoEG1QbUBoEG1AZ+BscGxga8BrwG6AbHBnsGeQa2CnkGeAa2CrYK7AZ7BrwGfgbUBrwG1AboBvgG9waFBvcGrwaFBiUKKAr8BigK/Qb8BicHKQcoByYHJwcoB74H7Aa2Cr4Htgq1CukG0gfmBggICQgyDD0HCggICD0HCAgyDAsIDQgWCgsIFgo+DBYKDgg+DA4ICwg+DEwKWAgHCFgICQgHCHAI2ge+CnAIvgqpCNYGcAj4BvgGhQbWBqsI1QaMBqsIjAawCJEGkAY9DJAGyAY9DNUJkQY9DOkGqwiwCLAI0AfTB9MH6QawCNEH0AfeCd4JywfaCt4J2grRB9oK0wnRB9YJCQk3CAkJOAg3CCIK6ApvCyIKbwsjCm8LUwojClwKJwomCi4KJwpcClwKWwouCvMIAwc1CjUKNArzCDwHCgg9B0UKRAoHCAcIBghFCgYICAhGCgYIRgpFCgcIRApMClQKRgo/DEYKCAgKCEYKCgg/DAoIJAojCgoIIwo/DCMKVAo/DGAKYQpnCmAKZwpZCFgIYApZCGQKYQpgCmQKYApKCmAKTApKCjsIYQo8CIQGgwZjCrcKuApADEAMIAgfCEAMHwi3Ch8Ijgu3CrgKuQpADLkKdQggCLkKIAhADLoKdgh1CLoKdQi5CrsKgQs4DLsKOAy6CjgMdgi6CoQLvAq4BoQLuAZBDLgGvQpBDL0KhAtBDK4Gwgq9CsIKjQa9Cq4GqgjCCsEKwgqqCMEKqgi/CtMJ2QobDNMJGwzUCRsMkQbVCRsM1QnUCQ0IDAjkCg0I5AriCuQK4wriCgwI5QroCiIKDAjoCicHNQspBzUL8wopBzkLMAv7BjkL+wb6BsAKNAutCK0I2Ae/Cq0IvwrACq0INAuyBigH8worB/MKLQcrBywHKAcrB/QK9AjCCMIIwQj0CsEI9ArzCioMwgg3CzIKvggqDDIKKgw3CzIKNwsrCzIKKwsmCzQKKws4CzALKgssCzALLAsvCycLKwsqC3EL4wrkCnEL5ApCDOQKIQpCDCEKJApCDCQKPAdxCyQKcQtCDCYKJQovCyYKLwtfCo0GjAbVBo0G1QaFC9UGgwuFC4MLjQaFC4YL1QaBBncKvQe+B3cKvgeLC4oLtQq3CooLtwqNC4sLLQYsBi8GiguNCy8GjQswBg4IGAonDA4IJwz9BicM/gb9BicH9Ag1CygMLgrlCi4KWwpaCi4KWgrlCuUKDAgoDPMIwgj0CH0GegaYBnoGfAaZBnoGmQaYBpgGmwa8CpgGvAq7CrwKNwy7CoIGhgaDBoYGPQiDBrsGugaGBrsGhgavBrsGrwauBrsGrga4Bq4GvQq4BoULvQqNBjsIOQhDDDkIPghBCDkIQQhDDEEIOwhDDDkIugabBpsGPgg5CJsGuga5BrkGuAa8CrkGvAqbBjcMvAqEC4ELNwyEC4MLgguBC4MLgQuEC9gKyQfXCtcKqgocDNcKHAzYChwM2QrYCqcKsQiQBqcKkAaPBnYLQQU0BjQGMwZ3CzQGdwt2C3cLMwY1BncLNQZ5CzUGPgUFCzUGBQt5C0QMNgbiCTYGmwPiCYMHhgdEDIMHRAziCeEJJQI3BuEJNwbgCS0GiwuKCy0GigsvBncKiwssBncKLAZfBQoMnAp7CwoMews4BnsLMgc2BXsLNgU4BjgG6AUKDCQCJQLhCSQC4QlnCDcFMQd9CzcFfQs5BjAGjQuICzAGiAs6Bg4HDwZKBQ4HSgUPB2MFYgU8BjoGiAvGCjoGxgo8BsYKYwU8BuoJqAM+BuoJPgZFDD4G2gUADD4GAAxFDAAMowuhCwAMoQtFDKEL6wnqCaEL6glFDCQHNAU/BiQHPwZ+Cz8GOQZ9Cz8GfQt+C0AGNgZEDEAGRAwRC0QMhgcRC38LQQY1BX8LNQUjB0gFQQZ/C0gFfwtiC+QJPwVCBuQJQgZGDEIGpAPsCUIG7AlGDOwJ5gnlCewJ5QlGDOUJ5AlGDOAFQAYRC+AFEQv1C0MGGAJeCEMGXgj7C/sLRAZDBkUGRAb7C0UG+wtiCPsLYghhCGEIYAjgCWEI4AliCOAJNwZFBuAJRQZiCEwBSwGIB0wBiAeHB0sBSgGJB0sBiQeIB0YGJgY8DHkHeAcBDHkHAQw8DAEM2QVGBgEMRgY8DF0IFwJIBl0ISAatCkgGRwauCkgGrgqtCkcGHALfB0cG3weuCg==';
let riderUpperTopology,riderUpperCache;
function scannedRiderUpper(rider,shirt,skin,shorts){
  const {hip,shoulder,neck,head,height,build,shoulderWidth,sides}=rider;
  const key=JSON.stringify([hip,shoulder,neck,head,height,build,shoulderWidth,shirt,skin,shorts,
    ...sides.map(side=>[side.shoulder,side.elbow,side.wrist,side.grip,side.pointing])]);
  if(riderUpperCache?.key===key)return riderUpperCache.faces;
  if(!riderUpperTopology){
    const bytes=Uint8Array.from(atob(riderUpperMeshData),byte=>byte.charCodeAt(0));
    const data=new DataView(bytes.buffer);
    const vertexCount=data.getUint16(0,true),triangleCount=data.getUint16(2,true);
    let offset=4;
    const points=Array.from({length:vertexCount},()=>Array.from({length:3},()=>{
      const value=data.getInt16(offset,true)/10000;
      offset+=2;
      return value;
    }));
    const triangles=Array.from({length:triangleCount},()=>Array.from({length:3},()=>{
      const value=data.getUint16(offset,true);
      offset+=2;
      return value;
    }));
    const neighbors=points.map(()=>new Set());
    const edges=new Map();
    for(const triangle of triangles){
      for(let i=0;i<3;i++){
        const a=triangle[i],b=triangle[(i+1)%3];
        neighbors[a].add(b);
        neighbors[b].add(a);
        const key=Math.min(a,b)*vertexCount+Math.max(a,b);
        if(edges.has(key))edges.get(key).count++;
        else edges.set(key,{a,b,count:1});
      }
    }
    const boundary=new Set();
    const openings={neck:[],leftWrist:[],rightWrist:[]};
    for(const {a,b,count} of edges.values()){
      if(count!==1)continue;
      boundary.add(a);
      boundary.add(b);
      const [x,y]=mix(points[a],points[b],.5);
      if(y>1.535&&Math.abs(x)<.08)openings.neck.push([a,b]);
      if(y>1.035&&y<1.115&&x>.325)openings.leftWrist.push([a,b]);
      if(y>1.035&&y<1.115&&x<-.315)openings.rightWrist.push([a,b]);
    }
    riderUpperTopology={points,triangles,openings,neighbors:neighbors.map((list,i)=>boundary.has(i)?[]:[...list])};
  }
  const torsoAxis=norm(sub(shoulder,hip));
  const forward=norm(cross(torsoAxis,vec(0,0,1)));
  const shoulderY=1.435,hipY=1.04,bodyScale=height/1.789;
  const torsoLength=Math.hypot(...sub(shoulder,hip));
  const toRest=([x,y,z])=>vec(z,y,-x);
  function boneFrame(a,b){
    const delta=sub(b,a),length=Math.hypot(...delta)||1;
    const axis=mul(delta,1/length);
    return {a,length,axis};
  }
  function armBasis(upper,lower,blend){
    const axis=norm(mix(upper.axis,lower.axis,blend));
    const side=norm(cross(axis,vec(0,0,1)));
    return [side,cross(side,axis)];
  }
  function armCenter(bone,station){
    return add(bone.a,mul(bone.axis,station*bone.length));
  }
  function mapArm(point,arm,upperStation){
    const lowerStation=dot(sub(point,arm.lower.a),arm.lower.axis)/arm.lower.length;
    const bend=easeTubeMotion(clamp((upperStation-.85)/.34,0,1));
    const restCenter=mix(armCenter(arm.upper,upperStation),armCenter(arm.lower,lowerStation),bend);
    const posedCenter=mix(armCenter(arm.posedUpper,upperStation),armCenter(arm.posedLower,lowerStation),bend);
    const radial=sub(point,restCenter);
    const [restSide,restDepth]=armBasis(arm.upper,arm.lower,bend);
    const [posedSide,posedDepth]=armBasis(arm.posedUpper,arm.posedLower,bend);
    const forearmPosition=clamp(lowerStation,0,1);
    const forearmScale=.87+.13*Math.sin(Math.PI*clamp(forearmPosition/.55,0,1))-
      .32*easeTubeMotion(clamp((forearmPosition-.28)/.72,0,1));
    const thickness=bodyScale*build*(1+(forearmScale-1)*bend);
    return add(posedCenter,add(mul(posedSide,dot(radial,restSide)*thickness),
      mul(posedDepth,dot(radial,restDepth)*thickness)));
  }
  const arms=sides.map(({side,shoulder:joint,elbow,wrist})=>{
    const sign=-side;
    const a=toRest(vec(sign*.179,shoulderY,-.023));
    const b=toRest(vec(sign*.302,1.233,-.013));
    const c=toRest(vec(sign*.409,1.083,.047));
    return {upper:boneFrame(a,b),lower:boneFrame(b,c),
      posedUpper:boneFrame(joint,elbow),posedLower:boneFrame(elbow,wrist)};
  });
  const colors=[];
  let posed=riderUpperTopology.points.map((point,index)=>{
    const [x,y,z]=point;
    const rest=toRest(point);
    const lateral=Math.abs(x);
    const arm=arms[x>0?0:1];
    const armStation=dot(sub(rest,arm.upper.a),arm.upper.axis)/arm.upper.length;
    const armPoint=mapArm(rest,arm,armStation);
    // The shared scan vertices across the collarbone and underarm blend into
    // the animated arm, keeping the torso and shoulder on one surface.
    const shoulderBlend=easeTubeMotion(clamp((lateral-.125)/.115,0,1));
    const pelvisBlend=(1-easeTubeMotion(clamp((y-.98)/.13,0,1)))*
      (1-easeTubeMotion(clamp((lateral-.18)/.055,0,1)));
    const chestStation=(y-hipY)/(shoulderY-hipY);
    const torsoRise=chestStation<=1?chestStation*torsoLength:torsoLength+(y-shoulderY)*bodyScale*.68;
    const abdomen=clamp(1-Math.abs(y-1.17)/.22,0,1);
    const torsoDepth=z+.023-Math.max(0,z-.007)*abdomen*.40;
    const torsoPoint=add(hip,add(mul(torsoAxis,torsoRise),
      add(mul(forward,torsoDepth*bodyScale*build),vec(0,0,-x*shoulderWidth/.358))));
    const pelvisPoint=add(hip,vec((z+.023)*bodyScale*build*.72+(hipY-y)*bodyScale*.27,
      (y-hipY)*bodyScale*.69,-x*shoulderWidth/.358*(.86+.10*build)));
    const collarBlend=easeTubeMotion(clamp((y-1.485)/.055,0,1))*
      (1-easeTubeMotion(clamp((lateral-.067)/.043,0,1)));
    const collarCenter=mix(shoulder,neck,.63);
    const collarPoint=add(collarCenter,vec((z-.036)*bodyScale*.39,
      (y-1.548)*bodyScale*.30,-x*bodyScale*.42));
    const surface=mix(mix(torsoPoint,pelvisPoint,pelvisBlend),collarPoint,collarBlend);
    const shortsBlend=(1-easeTubeMotion(clamp((y-.998)/.077,0,1)))*
      (1-easeTubeMotion(clamp((lateral-.181)/.039,0,1)));
    const sleeveBlend=easeTubeMotion(clamp((armStation-.46)/.14,0,1))*
      easeTubeMotion(clamp((lateral-.19)/.027,0,1));
    const neckBlend=easeTubeMotion(clamp((y-1.49)/.057,0,1))*
      (1-easeTubeMotion(clamp((lateral-.066)/.040,0,1)));
    colors[index]=mix(mix(shirt,shorts,shortsBlend),skin,Math.max(sleeveBlend,neckBlend));
    return mix(surface,armPoint,shoulderBlend*(1-pelvisBlend));
  });
  // Smooth the simplified scan after bending it. The return passes preserve
  // volume, and the cut boundaries at the wrists, neck and hips stay fixed.
  for(const factor of [.46,-.48,.46,-.48]){
    posed=posed.map((point,i)=>{
      const adjacent=riderUpperTopology.neighbors[i];
      if(!adjacent.length)return point;
      const average=mul(adjacent.reduce((sum,index)=>add(sum,posed[index]),vec(0,0)),1/adjacent.length);
      return mix(point,average,factor);
    });
  }
  const triangles=riderUpperTopology.triangles.slice();
  function stitchOpening(edges,endPoint,profile){
    if(!edges.length)return;
    const border=[...new Set(edges.flat())];
    const center=mul(border.reduce((sum,index)=>add(sum,posed[index]),vec(0,0)),1/border.length);
    const axis=norm(sub(endPoint,center));
    const offsets=new Map(border.map(index=>{
      const radial=sub(posed[index],center);
      return [index,norm(sub(radial,mul(axis,dot(radial,axis))))];
    }));
    let previous=new Map(border.map(index=>[index,index]));
    for(const [station,radius] of profile){
      const target=mix(center,endPoint,station);
      const next=new Map(border.map(index=>{
        const added=posed.push(add(target,mul(offsets.get(index),radius)))-1;
        colors[added]=skin;
        return [index,added];
      }));
      for(const [a,b] of edges){
        triangles.push([previous.get(b),previous.get(a),next.get(a)],
          [previous.get(b),next.get(a),next.get(b)]);
      }
      previous=next;
    }
    const end=posed.push(endPoint)-1;
    colors[end]=skin;
    for(const [a,b] of edges)triangles.push([previous.get(b),previous.get(a),end]);
  }
  const {openings}=riderUpperTopology;
  stitchOpening(openings.neck,add(head,vec(0,-height*.037)),[
    [.30,height*.027],[.68,height*.022],[1,height*.015]
  ]);
  for(const [i,opening] of [openings.leftWrist,openings.rightWrist].entries()){
    const {wrist,grip,pointing}=sides[i];
    const palm=pointing?add(wrist,mul(pointing,height*.015)):mix(wrist,grip,.63);
    stitchOpening(opening,palm,[
      [.42,height*.013],[1,height*.010]
    ]);
  }
  const normals=posed.map(()=>vec(0,0));
  const faces=triangles.map(indices=>{
    const points=indices.map(index=>posed[index]);
    const weighted=cross(sub(points[1],points[0]),sub(points[2],points[0]));
    for(const index of indices)normals[index]=add(normals[index],weighted);
    const [a,b,c]=indices.map(index=>colors[index]);
    return {indices,points,color:mul(add(add(a,b),c),1/3)};
  }).map(({indices,points,color})=>({points,color,corners:indices.map(i=>norm(normals[i])),tints:indices.map(i=>colors[i]),
    normal:norm(indices.reduce((sum,index)=>add(sum,norm(normals[index])),vec(0,0)))}));
  riderUpperCache={key,faces};
  return faces;
}
// Last stations in mm for the 1800 mm reference rider. Heel, waist,
// ball and the asymmetric toe use one plan outline for upper and sole.
// [fore/aft, outsole rise, half width, upper height, outward offset]
const shoeLast=[
  [-169,20,0,0,0],[-168,17,9,28,0],[-165,15,16,51,0],[-160,13,23,66,0],
  [-153,11,29,76,0],[-141,10,34,74,0],[-123,9,36,68,0],[-106,9,36,64,0],
  [-89,10,35,66,0],[-76,11,35,72,0],[-60,11,36,73,1],[-43,9,38,66,2],
  [-25,6,43,57,3],[-8,4,48,49,3],[8,4,50,43,2],[23,5,49,39,0],
  [39,6,47,37,-3],[54,8,43,34,-6],[67,11,37,30,-9],[77,14,30,25,-11],
  [84,17,23,19,-12],[89,20,16,12,-13],[92,22,9,7,-13],[93,23,0,0,-13]
];
let riderKit={shirt:[153,117,216],skin:[203,147,115],shorts:[43,42,58]};
// Camera motion and wind alone never change the solved skeleton. Keep
// this cache attached to the kit so old poses can be garbage collected.
const posedBodies=new WeakMap();
function posedSurfaces(rider,mesh,kit=riderKit){
  const key=JSON.stringify([mesh,rider]);
  const last=posedBodies.get(kit);
  if(last?.key===key)return last.body;
  const body=kit===riderKit?riderMesh(rider,false,false,mesh):surfacesForKit(kit,rider,mesh);
  posedBodies.set(kit,{key,body});
  return body;
}
function riderMesh(rider,shoesOnly=false,secondary=false,mesh=false){
  const {head,sides,height:h,build}=rider;
  const surfaces=[];
  const {shirt:lavender,skin,shorts:shortsColor}=riderKit;
  const sockColor=riderKit.socks??[187,172,217];
  const rubber=[58,52,67],midsole=[216,209,227],shoeUpper=riderKit.helmet??[112,96,139],laces=[227,219,239];
  function loft(stations,axis,across,color,steps=24,flatBase=false){
    const rings=stations.map(([center,width,depth],row)=>{
      const tangent=axis??norm(sub(stations[Math.min(row+1,stations.length-1)][0],
        stations[Math.max(0,row-1)][0]));
      const side=norm(cross(tangent,across));
      const widthAxis=axis?across:norm(cross(side,tangent));
      return Array.from({length:steps},(_,i)=>{
        const angle=i*2*Math.PI/steps;
        const sectionDepth=flatBase?Math.min(.48,Math.sin(angle)):Math.sin(angle);
        return add(center,add(mul(widthAxis,Math.cos(angle)*width*h),mul(side,sectionDepth*depth*h)));
      });
    });
    const normals=rings.map((ring,row)=>ring.map((_,i)=>{
      const around=sub(ring[(i+1)%steps],ring[(i+steps-1)%steps]);
      const along=sub(rings[Math.min(row+1,rings.length-1)][i],rings[Math.max(row-1,0)][i]);
      return norm(cross(around,along));
    }));
    for(let row=1;row<rings.length;row++){
      for(let i=0;i<steps;i++){
        const next=(i+1)%steps;
        const points=[rings[row-1][i],rings[row-1][next],rings[row][next],rings[row][i]];
        const normal=norm(add(add(normals[row-1][i],normals[row-1][next]),
          add(normals[row][i],normals[row][next])));
        const tint=typeof color==='function'?color(row,(i+.5)*2*Math.PI/steps):color;
        surfaces.push({points,normal,color:tint,corners:[normals[row-1][i],normals[row-1][next],normals[row][next],normals[row][i]]});
      }
    }
  }
  function grippingHand({side,gripCenter,gripAxis,gripRadius,wrist}){
    const reference=Math.abs(gripAxis[0])>.88?vec(0,1):vec(1,0);
    const front=norm(sub(reference,mul(gripAxis,dot(reference,gripAxis))));
    const up=norm(cross(gripAxis,front));
    const around=(angle,lateral,gap)=>add(gripCenter,add(mul(gripAxis,lateral*h),
      mul(add(mul(up,Math.cos(angle)),mul(front,Math.sin(angle))),gripRadius+gap*h)));
    loft([
      [wrist,.012,.010],
      [mix(wrist,around(-.30,0,.008),.55),.019,.013],
      [around(-.30,0,.008),.025,.013],
      [around(.38,0,.008),.025,.010],
      [around(.78,0,.007),.022,.006]
    ],null,gripAxis,skin,20);
    // Finger sections curl around the grip centerline. The shorter pinky
    // ends earlier, and the thumb wraps in from the inside of the hand.
    const curls=[3.14,3.35,3.22,2.80];
    for(const [index,end] of curls.entries()){
      const lateral=side*(index-1.5)*.0101;
      const width=[.0050,.0053,.0049,.0043][index];
      const stations=Array.from({length:8},(_,i)=>{
        const t=i/7;
        const radius=i===7?.0013:width*(1-.18*t);
        return [around(.43+(end-.43)*t,lateral,.0049),radius,radius*.86];
      });
      loft(stations,null,gripAxis,skin,12);
    }
    loft([
      [around(-.37,-side*.017,.007),.0065,.0055],
      [around(-.96,-side*.023,.0065),.0059,.0046],
      [around(-1.57,-side*.024,.0048),.0050,.0041],
      [around(-2.18,-side*.021,.0037),.0041,.0036],
      [around(-2.61,-side*.018,.0032),.0011,.0011]
    ],null,gripAxis,skin,12);
  }
  function pointingHand({wrist,pointing,gesture}){
    const axis=Math.abs(pointing[2])>.85?vec(0,1):vec(0,0,1);
    const across=norm(cross(pointing,axis));
    const depth=norm(cross(across,pointing));
    const at=(up,side=0,curl=0)=>add(wrist,mul(add(add(mul(pointing,up),mul(across,side)),mul(depth,curl)),h));
    loft([
      [at(0),.012,.010],[at(.018),.021,.013],[at(.033),.021,.013],[at(.042),.017,.010]
    ],pointing,across,skin,18);
    // The index extends while the other fingers curl against the palm.
    const indexLength=.034*gesture;
    loft([
      [at(.035,.012),.0055,.0055],[at(.047,.013),.0050,.0050],
      [at(.047+indexLength*.62,.012),.0047,.0047],[at(.049+indexLength,.011),.0032,.0032],
      [at(.051+indexLength,.011),.0008,.0008]
    ],null,across,skin,12);
    for(const lateral of [.003,-.006,-.014]){
      loft([
        [at(.036,lateral),.0048,.0046],[at(.045,lateral,.007),.0047,.0045],
        [at(.040,lateral,.014),.0044,.0042],[at(.031,lateral,.014),.0023,.0023]
      ],null,across,skin,10);
    }
    loft([
      [at(.018,.017,.002),.0056,.0050],[at(.028,.021,.010),.0051,.0046],
      [at(.035,.009,.019),.0038,.0035],[at(.035,.002,.019),.0013,.0013]
    ],null,across,skin,10);
  }
  function cyclingShoe({footPoint:foot,side}){
    const road=!['trail','skate'].includes(riderKit.shoes),trail=riderKit.shoes==='trail';
    const forward=norm(sub(foot(.05,0),foot(0,0)));
    const across=norm(sub(foot(0,0,.05),foot(0,0)));
    const up=norm(sub(foot(0,.05),foot(0,0)));
    const at=(x,y,z=0)=>foot(x/1800,y/1800,side*z/1800);
    const shell=road?[225,226,223]:shoeUpper;
    const carbon=[33,34,39],edge=road?[77,79,82]:trail?rubber:[235,231,218];
    const last=shoeLast.map(([x,lift,w,height,offset])=>{
      const bottom=road?lift:4+(lift-4)*(trail?.80:.66);
      const welt=bottom+(road?6:trail?17:20);
      const width=w*(road?1:1.06),z=offset*(road?1:.84);
      const crown=height+(road||!w?0:4)-6*Math.exp(-(((x+148)/15)**2))*(w?1:0);
      return {x,bottom,welt,width,crown,z};
    });
    // Signed powers round the toe yet keep the sole wall nearly vertical.
    const round=(a,n)=>Math.sign(a)*Math.abs(a)**n;
    function skinLoft(color,section,steps){
      const rings=last.map(row=>Array.from({length:steps},(_,i)=>{
        const angle=i*2*Math.PI/steps;
        return section(row,Math.sin(angle),Math.cos(angle));
      }));
      const normals=rings.map((r,j)=>r.map((p,i)=>{
        if(!j)return mul(forward,-1);
        if(j===rings.length-1)return forward;
        const tangent=sub(rings[Math.min(j+1,rings.length-1)][i],rings[Math.max(j-1,0)][i]);
        const arc=sub(r[(i+1)%steps],r[(i+steps-1)%steps]);
        return mul(norm(cross(tangent,arc)),side);
      }));
      for(let j=1;j<rings.length;j++)for(let i=0;i<steps;i++){
        const n=(i+1)%steps;
        const points=[rings[j-1][i],rings[j][i],rings[j][n],rings[j-1][n]];
        const corners=[normals[j-1][i],normals[j][i],normals[j][n],normals[j-1][n]];
        if(side<0){points.reverse();corners.reverse();}
        surfaces.push({points,corners,normal:norm(add(corners[0],corners[2])),color});
      }
    }
    skinLoft(road?carbon:edge,({x,bottom,welt,width,z},s,c)=>
      at(x,bottom+(welt-bottom)*(.5+.51*round(s,.37)),z+width*round(c,.38)),20);
    if(!road)skinLoft(trail?carbon:[166,123,83],({x,bottom,width,z},s,c)=>
      at(x,bottom+1+2*round(s,.38),z+width*round(c,.42)),12);
    skinLoft(shell,({x,welt,width,crown,z},s,c)=>{
      const height=s>0?crown*round(s,.85):-4*round(-s,.5);
      const neck=Math.exp(-(((x+114)/35)**2));
      return at(x,welt+2+height,z+width*(.983+.11*neck)*round(c,.82));
    },32);
    const tube=(path,r,color,axis=forward)=>loft(path.map(p=>[p,r/1800,r/1800]),null,axis,color,8);
    // Rolled collar dips below the ankle bones, with a raised heel tab.
    const rim=Array.from({length:33},(_,i)=>{
      const a=i*Math.PI/16,c=Math.cos(a),s=Math.sin(a);
      return at(-114+43*c,76+(road?0:15)+18*c*c+1*c,32*s);
    });
    const rimCenter=at(-114,75+(road?0:15),0);
    const piping=road?[66,68,73]:mul(shell,.55);
    tube(rim,3.6,piping,up);
    // Turn the padded heel into the lining below the opening.
    const bands=[[.78,9],[.85,0],[1,0],[1.13,11],[1.12,36]].map(([scale,drop])=>
      rim.map(p=>add(mix(rimCenter,p,scale),mul(up,-drop*h/1800))));
    for(let j=1;j<bands.length;j++)for(let i=1;i<rim.length;i++){
      const points=[bands[j-1][i-1],bands[j-1][i],bands[j][i],bands[j][i-1]];
      const corners=points.map((p,b)=>{
        const n=j-(b<2?1:0),t=sub(p,rimCenter);
        return norm(add(mul(t,n-1),mul(up,h*.018)));
      });
      if(side<0){points.reverse();corners.reverse();}
      surfaces.push({points,corners,color:j<3?piping:shell,normal:norm(add(corners[0],corners[2]))});
    }
    // Sample the instep so laces and ratchets follow the shoe at every pitch.
    function vamp(x,z,raise=1){
      const i=last.findIndex(r=>r.x>=x),a=last[i-1],b=last[i];
      const f=(x-a.x)/(b.x-a.x);
      const top=r=>{
        const t=Math.min(1,Math.abs((z-r.z)/(r.width*.983)));
        return r.welt+2+r.crown*(1-t**(2/.82))**(.85/2);
      };
      return at(x,top(a)*(1-f)+top(b)*f+raise,z);
    }
    for(let i=0;i<(road?4:5);i++){
      const x=-67+i*15,span=road?24:21;
      for(const sign of [-1,1]){
        const path=Array.from({length:9},(_,j)=>{
          const t=(j-4)/4;
          return vamp(x+sign*7*t,span*t,sign>0?2.5:1.5);
        });
        tube(path,road?.95:2.25,road?[99,101,105]:trail?riderKit.accent:laces);
      }
    }
    if(road)for(const x of [-62,-25]){
      const p=vamp(x,24,0),axis=norm(add(mul(up,.8),mul(across,.6*side)));
      const dial=[[0,12],[3,13],[5,11],[9,11],[10,10],[11,8],[11.1,.1]];
      loft(dial.map(([a,r])=>[add(p,mul(axis,h*a/1800)),r/1800,r/1800]),
        axis,forward,(row,angle)=>row===2||row===5?[180,182,184]:
          row===3&&Math.cos(angle*12)>0?[65,68,71]:carbon,24);
    }
    if(road){
      // Recessed ventilation marks follow the curved vamp.
      for(let i=0;i<7;i++)for(let j=-4;j<=4;j++){
        const x=6+9*i,z=j*8-1.2*i;
        if(Math.abs(j)>3&&i>4)continue;
        const points=Array.from({length:6},(_,n)=>vamp(x+1.2*Math.cos(n*Math.PI/3),z+Math.sin(n*Math.PI/3),.56));
        if(side>0)points.reverse();
        const normal=norm(cross(sub(points[1],points[0]),sub(points[2],points[1])));
        surfaces.push({points,normal,color:[137,139,142]});
      }
    }
    if(trail)for(const row of last.slice(4,-4)){
      loft([-4,0,4].map(x=>[at(row.x+x,row.bottom-1,row.z),row.width*.89/1800,.002]),forward,across,carbon,10);
    }
  }
  if(shoesOnly){
    for(const side of sides)cyclingShoe(side);
    return surfaces;
  }
  if(riderKit.bodyMesh){
    const body=riderKit.bodyMesh(rider,riderKit,secondary,mesh);
    riderKit.headwear(rider,riderKit,surfaces,secondary,mesh);
    for(const side of sides)cyclingShoe(side);
    return body.concat(surfaces);
  }
  surfaces.push(...scannedRiderUpper(rider,lavender,skin,shortsColor));
  const vertical=vec(0,1);
  loft([
    [add(head,vec(.009*h,-.056*h)),.011,.014],
    [add(head,vec(.008*h,-.044*h)),.030,.029],
    [add(head,vec(.005*h,-.032*h)),.038,.034],
    [add(head,vec(.001*h,-.020*h)),.042,.038],
    [head,.047,.041],
    [add(head,vec(-.002*h,.014*h)),.047,.042],
    [add(head,vec(-.004*h,.027*h)),.046,.040],
    [add(head,vec(-.007*h,.047*h)),.035,.033],
    [add(head,vec(-.008*h,.057*h)),.015,.015],
    [add(head,vec(-.008*h,.060*h)),.001,.001]
  ],vertical,vec(1,0),skin,48);
  for(const side of sides){
    const scaled=([point,width,depth])=>[point,width*build,depth*build];
    if(side.pointing)pointingHand(side);
    else grippingHand(side);
    // The thigh, kneecap, calf and ankle keep their separate contours through the stroke.
    const shin=norm(sub(side.ankle,side.knee));
    const calfBack=norm(vec(-Math.abs(shin[1]),shin[0]*Math.sign(shin[1])));
    const calf=(station,bulge)=>add(mix(side.knee,side.ankle,station),mul(calfBack,bulge*h));
    const kneeEntry=mix(side.hip,side.knee,.86);
    const kneeExit=calf(.17,.005);
    const kneeProfile=Array.from({length:8},(_,i)=>{
      const t=i/7;
      const center=mix(mix(kneeEntry,side.knee,t),mix(side.knee,kneeExit,t),t);
      const taper=Math.sin(Math.PI*t);
      return [center,.029-.004*taper,.032-.006*taper];
    });
    const legProfile=[
      [mix(side.hip,side.knee,.025),.028,.038],
      [mix(side.hip,side.knee,.12),.045,.055],
      [mix(side.hip,side.knee,.24),.051,.061],
      [mix(side.hip,side.knee,.53),.047,.055],
      [mix(side.hip,side.knee,.75),.044,.051],
      [mix(side.hip,side.knee,.79),.033,.037],
      ...kneeProfile,
      [calf(.23,.008),.029,.034],
      [calf(.34,.010),.032,.038],
      [calf(.44,.009),.030,.036],
      [calf(.56,.006),.025,.030],
      [calf(.67,.004),.020,.024],
      [calf(.78,.002),.016,.019],
      [mix(side.knee,side.ankle,.91),.013,.014],
      [side.ankle,.012,.013]
    ];
    loft(legProfile.map(scaled),null,vec(0,0,1),row=>row===5?lavender:row<5?shortsColor:row<legProfile.length-3?skin:sockColor,40);
    cyclingShoe(side);
  }
  return surfaces;
}
function easeTubeMotion(progress){
  return progress**3*(10+progress*(-15+6*progress));
}
function riderFitAngles(side){
  const {shoulder,elbow,wrist,hip,knee,ankle,toe}=side;
  return [
    ['Shoulder',hip,shoulder,elbow],
    ['Elbow',shoulder,elbow,wrist],
    ['Hip',shoulder,hip,knee],
    ['Knee',hip,knee,ankle],
    ['Ankle',knee,ankle,toe]
  ].map(([label,a,anchor,b])=>{
    // Measure in the bike's sagittal plane so orbit does not change the value.
    const [ax,ay]=sub(a,anchor),[bx,by]=sub(b,anchor);
    const start=Math.atan2(ay,ax);
    const sweep=Math.atan2(ax*by-ay*bx,ax*bx+ay*by);
    return {label,anchor,start,sweep,angle:Math.round(Math.abs(sweep)*180/Math.PI)};
  });
}
function riderSaddleReference({hip,ankle,thighLength,shinLength},flexion){
  const reachSq=thighLength**2+shinLength**2+2*thighLength*shinLength*Math.cos(radians(flexion));
  const [dx,,dz]=sub(hip,ankle);
  const riseSq=reachSq-dx**2-dz**2;
  if(riseSq<=0)return null;
  const targetHip=vec(hip[0],ankle[1]+Math.sqrt(riseSq),hip[2]);
  const knee=riderJoint(targetHip,ankle,thighLength,shinLength,vec(1,0));
  return {hip:targetHip,knee,ankle};
}
function riderUpperReference(rider,side,hip){
  const torsoLength=Math.hypot(...sub(rider.shoulder,rider.hip));
  const lean=radians(rider.preferredLean);
  const shoulder=vec(hip[0]+Math.sin(lean)*torsoLength,
    hip[1]+Math.cos(lean)*torsoLength,side.shoulder[2]);
  const toGrip=sub(side.grip,shoulder);
  const gripDistance=Math.hypot(...toGrip);
  const axis=gripDistance>0?mul(toGrip,1/gripDistance):vec(1,0);
  const reach=Math.max(0,gripDistance-rider.height*.017);
  const span=Math.min(reach,side.armLength);
  const wrist=add(shoulder,mul(axis,span));
  const preferredBend=vec(-1,-.28,side.side*.36);
  const bend=norm(sub(preferredBend,mul(axis,dot(preferredBend,axis))));
  const bendDepth=Math.sqrt(Math.max(0,side.armLength**2-span**2))/2;
  const elbow=add(mix(shoulder,wrist,.5),mul(bend,bendDepth));
  return {hip,shoulder,elbow,wrist,torsoAngle:90-rider.preferredLean,
    reachGap:reach-span,gripWrist:add(shoulder,mul(axis,reach))};
}
function drawRiderFitReference(rider,side,project,line){
  const [high,mid,low]=[25,30,35].map(flexion=>riderSaddleReference(side,flexion));
  const upper=riderUpperReference(rider,side,mid?.hip??side.hip);
  const {hip,shoulder,elbow,wrist,torsoAngle,reachGap,gripWrist}=upper;
  const elbowAngle=riderFitAngles({...side,shoulder,elbow,wrist})
    .find(({label})=>label==='Elbow').angle;
  ctx.save();
  ctx.lineWidth=5;
  ctx.lineCap='round';
  if(high&&low)line(project(high.hip),project(low.hip),'rgba(166,222,218,.33)');
  ctx.lineWidth=2;
  ctx.setLineDash([4,5]);
  const tint='rgba(166,222,218,.48)';
  if(mid){
    line(project(mid.hip),project(mid.knee),tint);
    line(project(mid.knee),project(mid.ankle),tint);
  }
  line(project(hip),project(shoulder),tint);
  line(project(shoulder),project(elbow),tint);
  line(project(elbow),project(wrist),tint);
  if(reachGap>0){
    ctx.lineWidth=1;
    ctx.setLineDash([1,4]);
    line(project(wrist),project(gripWrist),'rgba(166,222,218,.40)');
  }
  ctx.restore();
  const rows=[['Ref. torso',torsoAngle+'°'],['Ref. elbow',reachGap>0?'Out of reach':elbowAngle+'°']];
  return {anchor:mix(hip,shoulder,.62),rows,saddleVisible:Boolean(high&&low)};
}
function drawRiderGeometry(rider,side,project,line,width,height,occupied,reference=false){
  const angles=riderFitAngles(side);
  const readouts=angles.map(({label,anchor,angle})=>({
    anchor,rows:label==='Knee'?[[label,angle+'°'],['Flexion',180-angle+'°']]:[[label,angle+'°']]
  }));
  const spans=[
    ['Forearm',side.wrist,side.elbow],
    ['Upper arm',side.elbow,side.shoulder],
    ['Shoulder to hip',side.shoulder,side.hip],
    ['Thigh',side.hip,side.knee],
    ['Lower leg',side.knee,side.ankle],
    ['Ankle to toe',side.ankle,side.toe]
  ].map(([label,a,b])=>({label,a,b,anchor:mix(a,b,.5),value:Math.round(Math.hypot(...sub(b,a)))+' mm'}));
  ctx.save();
  ctx.lineWidth=1.3;
  for(const {a,b} of spans)line(project(a),project(b),'#dac9fb');
  const fitGuide=reference?drawRiderFitReference(rider,side,project,line):null;
  if(fitGuide){
    const [run,rise]=sub(side.shoulder,side.hip);
    const torsoAngle=Math.round(Math.atan2(rise,Math.abs(run))*180/Math.PI);
    readouts.find(({anchor})=>anchor===side.shoulder).rows.push(['Torso',torsoAngle+'°']);
  }
  const summary='Modeled side-plane fit angles. '+readouts.flatMap(({rows})=>
    rows.map(([label,value])=>label+' '+value)).join(', ')+
    '. Modeled point-to-point distances. '+spans.map(({label,value})=>label+' '+value).join(', ')+'.'+
    (fitGuide?(fitGuide.saddleVisible?' Saddle height reference shows 25 to 35 degrees of knee flexion at the bottom of a static pedal stroke.':
      ' Saddle height reference is outside the modeled leg reach at this setback.')+
      ' Upper-body reference uses preferred posture. Torso is measured from horizontal and the elbow is the included angle at the current grips. '+
      fitGuide.rows.map(([label,value])=>label+' '+value).join(', ')+'.':'');
  if(riderAngleSummary.textContent!==summary)riderAngleSummary.textContent=summary;
  for(const {anchor,start,sweep} of angles){
    const [x,y]=project(anchor);
    const radius=rider.height*.029;
    ctx.beginPath();
    for(let i=0;i<=16;i++){
      const angle=start+sweep*i/16;
      const [px,py]=project(add(anchor,vec(Math.cos(angle)*radius,Math.sin(angle)*radius)));
      if(i===0)ctx.moveTo(px,py);
      else ctx.lineTo(px,py);
    }
    ctx.strokeStyle='#efdfff';
    ctx.lineWidth=1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x,y,3.4,0,Math.PI*2);
    ctx.fillStyle='#f1e4ff';
    ctx.fill();
  }
  ctx.lineWidth=1;
  drawTubeReadouts(fitGuide?[...readouts,fitGuide]:readouts,project,line,width,height,occupied);
  drawTubeReadouts(spans.map(({anchor,value})=>({anchor,rows:[[value]]})),
    project,line,width,height,occupied);
  ctx.restore();
}
function riderContactDimensions(contact,level){
  const saddle=level(contact.saddle),crank=level(contact.crank),grip=level(contact.sides[1].gripCenter);
  return [
    ['Saddle height',Math.hypot(...sub(contact.saddle,contact.crank))],
    ['Saddle setback',crank[0]-saddle[0]],
    ['Saddle to grip reach',grip[0]-saddle[0]],
    ['Saddle to grip drop',saddle[1]-grip[1]]
  ].map(([label,value])=>[label,value.toFixed(1)+' mm']);
}
function updateRiderFitMetrics(contact,rider,level){
  const rows=riderContactDimensions(contact,level);
  for(const side of rider.sides){
    const knee=riderFitAngles(side).find(({label})=>label==='Knee').angle;
    rows.push([side.side>0?'Drive knee flexion':'Other knee flexion',(180-knee)+'°']);
  }
  const signature=JSON.stringify(rows);
  if(riderFitMetrics.dataset.values===signature)return;
  riderFitMetrics.dataset.values=signature;
  riderFitMetrics.replaceChildren(...rows.map(([label,value])=>{
    const row=document.createElement('div'),term=document.createElement('dt'),detail=document.createElement('dd');
    term.textContent=label;
    detail.textContent=value;
    row.append(term,detail);
    return row;
  }));
}
function drawRiderContactGuides(contact,level,project,line,width,height,occupied){
  const [heightReading,setback,reach,drop]=riderContactDimensions(contact,level);
  const {crank,saddle}=contact;
  const grip=contact.sides[1].gripCenter;
  const points=[crank,saddle,grip].map(project);
  ctx.save();
  ctx.lineWidth=1;
  ctx.setLineDash([3,4]);
  line(points[0],points[1],'#acc8ca');
  line(points[1],points[2],'#acc8ca');
  ctx.setLineDash([]);
  drawTubeReadouts([
    {anchor:mix(crank,saddle,.52),rows:[heightReading,setback]},
    {anchor:mix(saddle,grip,.52),rows:[['Grip reach',reach[1]],['Grip drop',drop[1]]]}
  ],project,line,width,height,occupied);
  ctx.restore();
}
const riderMotionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let lastViewerRender=0;
let bikeLightSweep=0,bikeLightTimer;
function startBikeLightSweep(){
  clearTimeout(bikeLightTimer);
  bikeLightSweep=0;
  if(riderMotionPreference.matches||tabletGraphics)return;
  const started=performance.now();
  function sweep(){
    const progress=clamp((performance.now()-started)/1900,0,1);
    if(progress===1||cameraMoving||tubesExploded||riderGhostOn||document.hidden){
      bikeLightSweep=0;
      schedule();
      return;
    }
    bikeLightSweep=.43*Math.sin(Math.PI*progress)**2;
    schedule();
    bikeLightTimer=setTimeout(sweep,32);
  }
  sweep();
}


const stressToggle=$('#frameStressToggle'),stressControls=$('#frameStressControls');
const stressNote=$('#frameStressNote');
const stressCaseButtons=[...stressControls.querySelectorAll('[data-stress-case]')];
const stressLoadCases={
  seated:{support:'rear',saddle:.76,pedals:.12,grips:.12,forward:0},
  standing:{support:'rear',saddle:0,pedals:1.10,grips:.20,forward:0},
  braking:{support:'front',saddle:.55,pedals:.15,grips:.30,forward:.60}
};
const stressPalette=[[57,88,176],[55,168,200],[114,207,139],[255,209,102],[246,91,99]];
let stressCase='seated',stressCache;
function setFrameStress(enabled){
  if(enabled&&windEnabled)windToggle.click();
  if(enabled&&motionClearanceEnabled)setMotionClearance(false);
  stressToggle.setAttribute('aria-pressed',String(enabled));
  stressControls.hidden=!enabled;
  schedule();
}
stressToggle.onclick=()=>setFrameStress(stressControls.hidden);
for(const button of stressCaseButtons){
  button.onclick=()=>{
    stressCase=button.dataset.stressCase;
    for(const option of stressCaseButtons)option.setAttribute('aria-pressed',String(option===button));
    schedule();
  };
}

function frameStressModel(frame,tubes,branches,stayOnTop){
  const {seatTube,topTube,headTube,downTube}=tubes;
  const nodes=[],elements=[];
  const node=point=>{
    const [x,y]=frame.level(point);
    const index=nodes.findIndex(([px,py])=>Math.hypot(px-x,py-y)<.1);
    if(index>=0)return index;
    nodes.push([x,y]);
    return nodes.length-1;
  };
  const split=(part,stations,wall)=>{
    part.stressTube=true;
    const dx=part.b[0]-part.a[0],dy=part.b[1]-part.a[1];
    const lengthSquared=dx*dx+dy*dy;
    const along=p=>clamp(((p[0]-part.a[0])*dx+(p[1]-part.a[1])*dy)/lengthSquared,0,1);
    const ordered=[0,...stations.map(along),1].sort((a,b)=>a-b);
    const unique=ordered.filter((t,i)=>i===0||t-ordered[i-1]>.0001);
    for(let i=1;i<unique.length;i++){
      const from=unique[i-1],to=unique[i];
      const a=node(mix(part.a,part.b,from)),b=node(mix(part.a,part.b,to));
      if(a!==b)elements.push({part,a,b,from,to,wall});
    }
    return p=>node(mix(part.a,part.b,along(p)));
  };
  const stayStarts=branches.map(({seatStay})=>seatStay.a);
  const onSeat=split(seatTube,[topTube.a,...(stayOnTop?[]:stayStarts)],state.seatWall);
  const onHead=split(headTube,[topTube.b,downTube.b],frameStockWall('Head tube'));
  const onTop=split(topTube,stayOnTop?stayStarts:[],frameStockWall('Top tube'));
  const rear=node(frame.rear),front=node(frame.front),bb=onSeat(frame.bb);
  const saddle=onSeat(seatTube.b),grips=onHead(headTube.b);
  function connect(part,a,b,wall){
    part.stressTube=true;
    elements.push({part,a,b,from:0,to:1,wall});
  }
  elements.find(element=>element.part===topTube).a=onSeat(topTube.a);
  elements.findLast(element=>element.part===topTube).b=onHead(topTube.b);
  connect(downTube,bb,onHead(downTube.b),frameStockWall('Down tube'));
  for(const {chainStay,seatStay} of branches){
    connect(chainStay,bb,rear,state.chainStayWall);
    connect(seatStay,(stayOnTop?onTop:onSeat)(seatStay.a),rear,state.seatStayWall);
  }
  // The fork is represented by a stiff link. Only actual frame members are colored.
  elements.push({a:onHead(headTube.a),b:front});
  return {nodes,elements,rear,front,bb,saddle,grips,modulus:({1:205000,2:110000,3:69000})[state.frameMaterial]??205000};
}

function solveFrameStress(model,frame,loadCase,mass){
  const {nodes,elements,modulus}=model;
  const size=nodes.length*3;
  const stiffness=Array.from({length:size},()=>new Float64Array(size+1));
  const beams=[];
  for(const member of elements){
    const {a,b,part,wall}=member;
    const [ax,ay]=nodes[a],[bx,by]=nodes[b];
    const length=Math.hypot(bx-ax,by-ay);
    if(length<.1)return null;
    const c=(bx-ax)/length,s=(by-ay)/length;
    const r=part?.r??55,inner=part?r-Math.min(.75*r,wall):0;
    const area=Math.PI*(r*r-inner*inner),inertia=Math.PI/4*(r**4-inner**4);
    const axial=modulus*area/length,bending=modulus*inertia/length**3;
    const y=12*bending,m=6*length*bending,t=length*length*bending;
    const local=[
      [axial,0,0,-axial,0,0],[0,y,m,0,-y,m],[0,m,4*t,0,-m,2*t],
      [-axial,0,0,axial,0,0],[0,-y,-m,0,y,-m],[0,m,2*t,0,-m,4*t]
    ];
    const transform=[
      [c,s,0,0,0,0],[-s,c,0,0,0,0],[0,0,1,0,0,0],
      [0,0,0,c,s,0],[0,0,0,-s,c,0],[0,0,0,0,0,1]
    ];
    const indices=[3*a,3*a+1,3*a+2,3*b,3*b+1,3*b+2];
    const localTimesTransform=local.map(row=>indices.map((_,j)=>row.reduce((sum,value,k)=>sum+value*transform[k][j],0)));
    indices.forEach((row,i)=>indices.forEach((column,j)=>{
      stiffness[row][column]+=transform.reduce((sum,axis,k)=>sum+axis[i]*localTimesTransform[k][j],0);
    }));
    beams.push({member,indices,localTimesTransform,area,inertia,r});
  }
  const weight=mass*9.81;
  function addLoad(index,forceX,forceY,position){
    const [x,y]=frame.level(position),[px,py]=nodes[index];
    stiffness[index*3][size]+=forceX;
    stiffness[index*3+1][size]+=forceY;
    stiffness[index*3+2][size]+=(x-px)*forceY-(y-py)*forceX;
  }
  const contact=frame.riderContact;
  addLoad(model.saddle,0,-weight*loadCase.saddle,contact.saddle);
  addLoad(model.bb,0,-weight*loadCase.pedals,frame.bb);
  addLoad(model.grips,weight*loadCase.forward,-weight*loadCase.grips,mix(contact.sides[0].grip,contact.sides[1].grip,.5));
  const fixed=new Set([model.rear*3+1,model.front*3+1,model[loadCase.support]*3]);
  const used=new Set(beams.flatMap(beam=>beam.indices));
  const free=[...used].filter(i=>!fixed.has(i));
  const matrix=free.map(i=>Float64Array.from([...free.map(j=>stiffness[i][j]),stiffness[i][size]]));
  const count=free.length,u=new Float64Array(size);
  for(let k=0;k<count;k++){
    let pivot=k;
    for(let row=k+1;row<count;row++)if(Math.abs(matrix[row][k])>Math.abs(matrix[pivot][k]))pivot=row;
    if(Math.abs(matrix[pivot][k])<1e-7)return null;
    [matrix[k],matrix[pivot]]=[matrix[pivot],matrix[k]];
    for(let row=k+1;row<count;row++){
      const factor=matrix[row][k]/matrix[k][k];
      for(let column=k+1;column<=count;column++)matrix[row][column]-=factor*matrix[k][column];
    }
  }
  for(let row=count-1;row>=0;row--){
    let load=matrix[row][count];
    for(let column=row+1;column<count;column++)load-=matrix[row][column]*u[free[column]];
    u[free[row]]=load/matrix[row][row];
  }
  const results=new Map();
  for(const {member,indices,localTimesTransform,area,inertia,r} of beams){
    if(!member.part)continue;
    const force=localTimesTransform.map(row=>row.reduce((sum,value,i)=>sum+value*u[indices[i]],0));
    const {part,from,to}=member;
    if(!results.has(part))results.set(part,[]);
    results.get(part).push({from,to,axial:Math.abs(force[0])/area,start:-force[2]*r/inertia,end:force[5]*r/inertia});
  }
  return results;
}

function frameStressResults(frame){
  const mass=riderFit.measurements.weight||75;
  if(stressCache?.frame!==frame||stressCache.case!==stressCase||stressCache.mass!==mass){
    const result=frame.stressModel?solveFrameStress(frame.stressModel,frame,stressLoadCases[stressCase],mass):null;
    stressCache={frame,case:stressCase,mass,result,colors:new WeakMap()};
  }
  stressNote.textContent=stressCache.result
    ? `2D beam estimate · ${Math.round(mass*2.20462)} lb rider · Excludes weld stress and fatigue`
    : 'Available for diamond frames with paired stays.';
  stressControls.querySelector('.stress-legend').hidden=!stressCache.result;
  for(const button of stressCaseButtons)button.disabled=!stressCache.result;
  return stressCache;
}

function tubeStressColor(results,part,points){
  const samples=results.result?.get(part);
  if(!samples)return null;
  const cached=results.colors.get(points);
  if(cached)return cached;
  const mid=mix(points[0],points[Math.floor(points.length/2)],.5);
  const dx=part.b[0]-part.a[0],dy=part.b[1]-part.a[1];
  const station=clamp(((mid[0]-part.a[0])*dx+(mid[1]-part.a[1])*dy)/(dx*dx+dy*dy),0,1);
  const segment=samples.find(sample=>station<=sample.to)??samples.at(-1);
  const fraction=clamp((station-segment.from)/(segment.to-segment.from),0,1);
  const stress=segment.axial+Math.abs(segment.start+(segment.end-segment.start)*fraction);
  const scale=clamp(stress/20,0,4),index=Math.min(3,Math.floor(scale));
  const color=mix(stressPalette[index],stressPalette[index+1],scale-index);
  results.colors.set(points,color);
  return color;
}

const windToggle=$('#windTunnelToggle'),windSmoke=$('#windSmoke'),windControls=$('#windTunnelControls');
const windContext=windSmoke.getContext('2d');
const windSpeed=$('#windSpeed'),windYaw=$('#windYaw'),windPause=$('#windPause');
const windReadouts=$('#windReadouts'),windPower=$('#windPower');
const windPoseButtons=[...windControls.querySelectorAll('[data-wind-pose]')];
const windPoses={upright:[0,0,0],tucked:[1,0,0],wheelie:[0,1,.46]};
let windEnabled=false,windPose='upright',windPaused=riderMotionPreference.matches;
let windScene,windFrame=0,windTravel=0,windLastTime=0,windOrbitTime=0;
let windCrank=0,lastWindRiderFrame=0;
let windPoseMix=windPoses.upright,windPoseTransition;
let windSaluteStart,windSaluteSide;
const wheelieSaluteDelay=1000,wheelieSaluteHold=3000,wheelieSaluteEase=560;

function windSaluteAt(now,lift){
  if(lift===0){
    windSaluteStart=undefined;
    windSaluteSide=undefined;
    return 0;
  }
  if(windPose==='wheelie'&&lift===1)windSaluteStart??=now+wheelieSaluteDelay;
  if(windSaluteStart===undefined||now<windSaluteStart)return 0;
  const elapsed=now-windSaluteStart;
  if(riderMotionPreference.matches)return elapsed<wheelieSaluteHold?lift:0;
  const rise=clamp(elapsed/wheelieSaluteEase,0,1);
  const fall=clamp((elapsed-wheelieSaluteEase-wheelieSaluteHold)/wheelieSaluteEase,0,1);
  return lift*easeTubeMotion(rise)*(1-easeTubeMotion(fall));
}

function sampleRiderPose({from,to,start,prepare},now){
  const progress=clamp((now-start)/(prepare?1140:680),0,1);
  if(!prepare||progress===1)return {mix:mix(from,to,easeTubeMotion(progress)),finished:progress===1};
  const loaded=[0,0,1];
  const loadingEnd=.34;
  const pose=progress<loadingEnd
    ?mix(from,loaded,easeTubeMotion(progress/loadingEnd))
    :mix(loaded,to,easeTubeMotion((progress-loadingEnd)/(1-loadingEnd)));
  return {mix:pose,finished:false};
}

function windPoseAt(now){
  if(!windPoseTransition)return windPoseMix;
  const sample=sampleRiderPose(windPoseTransition,now);
  windPoseMix=sample.mix;
  if(sample.finished)windPoseTransition=null;
  return windPoseMix;
}

const previewWheelieButton=$('#previewWheelie');
let previewWheelieOn=false,previewWheelieMix=windPoses.upright,previewWheelieAnimation;
function setPreviewWheelie(on){
  previewWheelieOn=on;
  previewWheelieButton.setAttribute('aria-pressed',String(on));
  cancelAnimationFrame(previewWheelieAnimation);
  const to=on?windPoses.wheelie:windPoses.upright;
  if(riderMotionPreference.matches){
    previewWheelieMix=to;
    schedule();
    return;
  }
  const from=previewWheelieMix;
  const transition={from,to,start:performance.now(),prepare:on&&from[1]===0};
  function animate(now){
    const sample=sampleRiderPose(transition,now);
    previewWheelieMix=sample.mix;
    schedule();
    if(!sample.finished)previewWheelieAnimation=requestAnimationFrame(animate);
  }
  previewWheelieAnimation=requestAnimationFrame(animate);
}
previewWheelieButton.onclick=()=>setPreviewWheelie(!previewWheelieOn);

function updateWindPower(){
  const surge=10*Math.cos(windCrank*2)+4*Math.sin(windCrank);
  const [tuck,lift]=windPoseMix;
  const value=String(Math.round(285+90*tuck+20*lift+surge));
  if(windPower.value!==value)windPower.value=value;
}

function placeWindReadout(width,top,viewHeight,eye,forward){
  const card=windPower.parentElement;
  const direction=forward[0]<eye[0]?-1:1;
  const targetX=eye[0]+direction*Math.max(52,Math.abs(forward[0]-eye[0]));
  const inset=Math.min(54,width*.27);
  card.style.left=clamp(targetX,inset,width-inset)+'px';
  card.style.top=clamp(forward[1],top+24,top+Math.max(24,viewHeight-24))+'px';
}

function windTunnelVisible(){
  return windEnabled&&!tubesExploded&&!document.hidden&&
    !document.body.classList.contains('studio-page-open')&&
    !riderFitPanel.hasAttribute('data-open')&&!paintShop.hasAttribute('data-open')&&!$('#fixtureExplorer').open;
}
function updateWindPause(){
  windPause.setAttribute('aria-pressed',String(windPaused));
  windPause.textContent=windPaused?'Play motion':'Pause motion';
}
updateWindPause();
windToggle.onclick=()=>{
  windEnabled=!windEnabled;
  if(windEnabled&&!stressControls.hidden)setFrameStress(false);
  if(windEnabled&&motionClearanceEnabled)setMotionClearance(false);
  windToggle.setAttribute('aria-pressed',String(windEnabled));
  windControls.hidden=!windEnabled;
  windSmoke.hidden=!windEnabled;
  windScene=null;
  windLastTime=0;
  windSaluteStart=undefined;
  windSaluteSide=undefined;
  windReadouts.hidden=!windEnabled||!geometry?.riderContact;
  if(windEnabled){
    if(!riderKit.atlas&&!riderGhostOn)loadPreviewRider(null);
    windCrank=0;
    windOrbitTime=0;
    windPoseMix=windPoses[windPose];
    windPoseTransition=null;
  }
  updateWindPower();
  schedule();
};
windPause.onclick=()=>{
  windPaused=!windPaused;
  windLastTime=0;
  updateWindPause();
  schedule();
};
for(const [input,output,unit] of [[windSpeed,$('#windSpeedValue'),' km/h'],[windYaw,$('#windYawValue'),'°']]){
  input.oninput=()=>{
    output.value=input.value+unit;
    schedule();
  };
}
for(const button of windPoseButtons){
  button.onclick=()=>{
    const pose=button.dataset.windPose;
    if(pose===windPose)return;
    const now=performance.now(),from=windPoseAt(now);
    windPose=pose;
    if(riderMotionPreference.matches){
      windPoseMix=windPoses[pose];
      windPoseTransition=null;
    }else windPoseTransition={from,to:windPoses[pose],start:now,prepare:pose==='wheelie'&&from[1]===0};
    for(const option of windPoseButtons)option.setAttribute('aria-pressed',String(option===button));
    updateWindPower();
    schedule();
  };
}
document.addEventListener('visibilitychange',()=>{
  windLastTime=0;
  if(!document.hidden&&windEnabled)schedule();
});
riderMotionPreference.addEventListener('change',event=>{
  if(event.matches){
    windPaused=true;
    windPoseMix=windPoses[windPose];
    windPoseTransition=null;
    updateWindPower();
    updateWindPause();
  }
  if(riderGhostOn||windEnabled)schedule();
});


function prepareWindSmoke(frame,rider,framingRider,projectWorld,width,height,viewWidth,viewHeight,top,dpr,levelBike){
  const front=levelBike(frame.front),rear=levelBike(frame.rear??frame.front);
  const span=Math.max(950,front[0]-rear[0]);
  const start=front[0]+span*.63,length=span*2.55;
  const floor=frame.contactY??0;
  const high=framingRider?levelBike(framingRider.head)[1]+framingRider.height*.10:front[1]+650;
  const yawAngle=radians(windYaw.valueAsNumber),angle=Math.tan(yawAngle);
  const torsoRise=rider?Math.abs(levelBike(rider.shoulder)[1]-levelBike(rider.hip)[1]):0;
  const shoulderWake=rider?clamp(torsoRise/(rider.height*.23),.45,1):0;
  const obstacles=[
    [levelBike(frame.headTop??frame.front),125,112,110,.18],
    [front,260,245,70,.12],
    ...(rider?[
      [levelBike(rider.head),130,110,128,.78],
      [levelBike(mix(rider.hip,rider.shoulder,.78)),180,90+torsoRise*.29,rider.shoulderWidth*.68,shoulderWake],
      [levelBike(mix(rider.hip,rider.shoulder,.37)),185,95+torsoRise*.22,rider.shoulderWidth*.50,shoulderWake*.77]
    ]:[])
  ];
  const downstream=vec(-Math.cos(yawAngle),0,Math.sin(yawAngle));
  const lateral=vec(Math.sin(yawAngle),0,Math.cos(yawAngle));
  const wakes=rider?rider.sides.flatMap(({side,hip,shoulder,knee},index)=>{
    const lean=1-shoulderWake;
    return [
      [shoulder,145,105+torsoRise*.11,span*(.81-.23*lean),.88-index*.08],
      [hip,132,82,span*.89,.81],
      [mix(hip,knee,.64),90,52,span*.59,.62]
    ].map(([point,edge,spread,length,strength],i)=>({
      origin:add(levelBike(point),mul(downstream,edge)),side,spread,length,strength,phase:i*.91+index*.28
    }));
  }):[];
  const pixelWidth=Math.round(width*dpr),pixelHeight=Math.round(height*dpr);
  if(windSmoke.width!==pixelWidth)windSmoke.width=pixelWidth;
  if(windSmoke.height!==pixelHeight)windSmoke.height=pixelHeight;
  const ribbons=[];
  for(let lane=0;lane<16;lane++){
    const altitude=floor+65+(high-floor-40)*(lane+.5)/16;
    for(const side of [-1,1]){
      const phase=lane*1.73+(side+1)*.83;
      const offset=side*(42+lane%4*39);
      const path=[];
      for(let step=0;step<=42;step++){
        const t=step/42,x=start-length*t;
        let z=offset+(front[0]-x)*angle,y=altitude,wake=0,impact=0,shadow=0;
        for(const [[ox,oy,oz],rx,ry,rz,strength] of obstacles){
          const lateral=(offset+(front[0]-ox)*angle-oz)*Math.cos(yawAngle);
          const dy=(altitude-oy)/ry,dz=lateral/rz;
          const distance=(ox-x)/span;
          const proximity=Math.exp(-dy*dy-dz*dz)*strength;
          const deflection=proximity*Math.exp(-Math.pow((x-ox)/rx,2));
          const approach=proximity*Math.exp(-Math.pow((x-ox-rx*.55)/(rx*.79),2));
          impact=Math.max(impact,approach);
          const spread=clamp(distance*4.8,0,1)*Math.exp(-Math.max(0,distance)*1.65);
          const plume=spread*proximity;
          wake=Math.max(wake,plume);
          shadow=Math.max(shadow,deflection*.78+plume*.76);
          y+=ry*dy*(deflection*.80+plume*.43);
          z+=rz*(dz||side*.15)*(deflection*1.55+plume*.94);
        }
        path.push([...projectWorld(vec(x,y,z)),wake,impact,shadow]);
      }
      ribbons.push({path,phase,side});
    }
  }
  windScene={ribbons,wakes,projectWorld,downstream,lateral,floor,dpr,width,height,viewWidth,viewHeight,top};
  if(!windFrame)windFrame=requestAnimationFrame(drawWindSmoke);
}


// These are visual tracers in paired vortices, with the same yaw as the inlet.
function drawRiderWake(ctx,wakes,project,downstream,lateral,travel,floor){
  for(const {origin,side,spread,length,strength,phase} of wakes){
    for(let filament=0;filament<4;filament++){
      const leading=(travel*.48+filament*.25+phase*.13)%1;
      const trailing=Math.max(0,leading-.39);
      const opacity=Math.min(1,leading*12,(1-leading)*5)*strength;
      const path=[];
      for(let sample=0;sample<=15;sample++){
        const station=trailing+(leading-trailing)*sample/15;
        const rotation=side*(station*9.2-travel*5.1)+filament*1.57+phase;
        const radius=spread*(.19+station*.98);
        const center=add(origin,mul(downstream,station*length));
        const across=side*spread*(.20+station*.37)+radius*Math.cos(rotation);
        const rise=radius*.76*Math.sin(rotation)-spread*.16*station;
        const point=add(add(center,mul(lateral,across)),vec(0,rise));
        point[1]=Math.max(floor+24,point[1]);
        path.push(project(point));
      }
      const [x0,y0]=path[0],[x1,y1]=path.at(-1);
      if(Math.hypot(x1-x0,y1-y0)<1)continue;
      const gradient=ctx.createLinearGradient(x0,y0,x1,y1);
      const tint=side>0?'255,116,52':'255,178,83';
      gradient.addColorStop(0,`rgba(${tint},0)`);
      gradient.addColorStop(.22,`rgba(${tint},${opacity})`);
      gradient.addColorStop(.64,`rgba(${tint},${opacity*.88})`);
      gradient.addColorStop(1,`rgba(${tint},0)`);
      ctx.beginPath();
      ctx.moveTo(x0,y0);
      for(const [x,y] of path.slice(1))ctx.lineTo(x,y);
      ctx.strokeStyle=gradient;
      ctx.globalAlpha=.35;
      ctx.lineWidth=8+leading*22;
      ctx.stroke();
      ctx.globalAlpha=.97;
      ctx.lineWidth=2.3+leading*4;
      ctx.stroke();
      ctx.globalAlpha=1;
    }
  }
}

function drawWindSmoke(now){
  windFrame=0;
  if(!windScene||!windTunnelVisible()||!windSmoke.getClientRects().length){windLastTime=0;return;}
  const {dpr,width,height}=windScene;
  if(!windPaused&&windLastTime){
    const elapsed=Math.min(50,now-windLastTime);
    windTravel+=elapsed*windSpeed.valueAsNumber*.000006;
    if(!cameraMoving)windOrbitTime+=elapsed;
    const turns=elapsed*92/60000;
    windCrank=(windCrank+turns*2*Math.PI)%(2*Math.PI);
  }
  const changingPose=Boolean(windPoseTransition);
  if(changingPose)windPoseAt(now);
  const saluteEnd=(windSaluteStart??Infinity)+wheelieSaluteHold+(riderMotionPreference.matches?0:2*wheelieSaluteEase);
  const saluting=windPose==='wheelie'&&now<=saluteEnd;
  const saluteDue=saluting&&now>=(windSaluteStart??Infinity);
  const saluteFinished=windPose==='wheelie'&&lastWindRiderFrame<saluteEnd&&now>=saluteEnd;
  if((!windPaused||changingPose||saluteDue||saluteFinished)&&
    (now-lastWindRiderFrame>=1000/24||(changingPose&&!windPoseTransition)||saluteFinished)){
    lastWindRiderFrame=now;
    schedule();
  }
  windLastTime=now;
  const ctx=windContext;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  drawWindPanel(ctx,windScene);
  if(!windPaused||windPoseTransition||saluting)windFrame=requestAnimationFrame(drawWindSmoke);
}

function drawWindPanel(ctx,{ribbons,wakes,projectWorld,downstream,lateral,floor,viewWidth,viewHeight,top}){
  ctx.save();
  ctx.beginPath();
  ctx.rect(0,top,viewWidth,viewHeight);
  ctx.clip();
  ctx.lineCap='round';
  ctx.lineJoin='round';
  for(const {path,phase,side} of ribbons){
    for(let packet=0;packet<3;packet++){
      const head=(windTravel+phase*.17+packet/3)%1;
      const tail=Math.max(0,head-.24);
      const first=Math.floor(tail*42),last=Math.ceil(head*42);
      if(last-first<2)continue;
      const start=path[first].slice(0,2),end=path[last].slice(0,2);
      ctx.beginPath();
      ctx.moveTo(...start);
      for(let index=first+1;index<=last;index++){
        const [x,y]=path[index];
        ctx.lineTo(x,y);
      }
      if(Math.hypot(end[0]-start[0],end[1]-start[1])<1)continue;
      const fade=Math.min(1,head*12,(1-head)*9);
      const gradient=ctx.createLinearGradient(...start,...end);
      for(let stop=0;stop<=6;stop++){
        const progress=stop/6;
        const [,,,wake,impact,shadow]=path[Math.round(first+(last-first)*progress)];
        const approach=clamp(impact*1.3,0,1);
        const base=side>0?[106,207,245]:[133,164,243];
        const color=mix(base,[220,244,255],approach).map(Math.round);
        const opacity=fade*Math.sin(progress*Math.PI)**.6*
          clamp(.57+approach*.39-shadow*.80-wake*.15,0,1);
        gradient.addColorStop(progress,`rgba(${color.join(',')},${opacity})`);
      }
      ctx.strokeStyle=gradient;
      ctx.globalAlpha=.22;
      ctx.lineWidth=5;
      ctx.stroke();
      ctx.globalAlpha=1;
      ctx.lineWidth=1.15;
      ctx.stroke();
    }
  }
  drawRiderWake(ctx,wakes,projectWorld,downstream,lateral,windTravel,floor);
  ctx.restore();
}

const motionClearanceToggle=$('#motionClearanceToggle'),motionClearanceControls=$('#motionClearanceControls');
const motionInputs=['Steer','Crank','Lean'].map(name=>$('#motion'+name));
const motionButtons=[...motionClearanceControls.querySelectorAll('[data-motion-marker]')];
const motionAutoSweep=$('#motionAutoSweep'),motionSweepStatus=$('#motionSweepStatus');
const motionSweepDuration=9600,motionSweepSamples=96;
let motionShoeVertices,motionShoeStyle;
let motionClearanceEnabled=false,motionMarker='tightest',motionSweep,motionSweepHeldFrame;
function updateMotionInputLabel(input){
  const label=$('#'+input.id+'Value');
  const value=input.value+'°';
  if(label.value!==value)label.value=value;
}
function writeMotionSweepPose(steer,crank){
  motionInputs[0].value=steer.toFixed(1);
  motionInputs[1].value=crank.toFixed(1);
  for(const input of motionInputs.slice(0,2))updateMotionInputLabel(input);
}
function setMotionSweepStatus(message){
  motionSweepStatus.hidden=!message;
  motionSweepStatus.textContent=message;
}
function stopMotionSweep(message=''){
  motionSweep=undefined;
  motionSweepHeldFrame=undefined;
  motionAutoSweep.textContent='Auto Sweep';
  motionAutoSweep.setAttribute('aria-pressed','false');
  setMotionSweepStatus(message);
}
function selectMotionMarker(key){
  motionMarker=key;
  for(const button of motionButtons)button.setAttribute('aria-pressed',String(button.dataset.motionMarker===key));
}
motionAutoSweep.onclick=()=>{
  if(motionSweep)stopMotionSweep('Sweep stopped.');
  else{
    motionSweepHeldFrame=undefined;
    motionSweep={frame:geometry,startSteer:motionInputs[0].valueAsNumber,
      startCrank:motionInputs[1].valueAsNumber,elapsed:0,lastAt:performance.now(),nextSample:0,best:null};
    motionAutoSweep.textContent='Stop Sweep';
    motionAutoSweep.setAttribute('aria-pressed','true');
    selectMotionMarker('tightest');
    setMotionSweepStatus('Checking both steering directions at the current lean…');
  }
  schedule();
};
function advanceMotionSweep(now){
  // Use elapsed time so the sweep duration does not depend on rendering speed.
  motionSweep.elapsed=Math.min(motionSweepDuration,motionSweep.elapsed+Math.max(0,now-motionSweep.lastAt));
  motionSweep.lastAt=now;
  writeMotionSweepPose(...motionSweepPose(motionSweep.elapsed/motionSweepDuration));
}
function motionSweepPose(phase){
  const blend=easeTubeMotion(Math.min(1,phase/.12));
  const steer=(1-blend)*motionSweep.startSteer-blend*50*Math.sin(2*Math.PI*phase);
  const crank=(motionSweep.startCrank+3*360*phase)%360;
  return [steer,crank].map(value=>Number(value.toFixed(1)));
}
function trackMotionSweepGap(results,steer,crank){
  const key=results.shoe.gap<results.pedal.gap?'shoe':'pedal';
  const {gap}=results[key];
  if(Number.isFinite(gap)&&(!motionSweep.best||gap<motionSweep.best.gap)){
    motionSweep.best={key,gap,steer,crank};
  }
}
function sampleMotionSweep(height){
  if(!motionShoeVertices||motionShoeStyle!==riderKit.shoes){
    motionShoeStyle=riderKit.shoes;
    // The analysis uses the same shoe mesh in foot-local coordinates.
    const surfaces=riderMesh({height:1,sides:[{footPoint:vec,side:1}]},true);
    motionShoeVertices=[...new Set(surfaces.flatMap(({points})=>points))];
  }
  const frame=motionSweep.frame,contact=frame.riderContact;
  const lean=radians(motionInputs[2].valueAsNumber);
  const last=Math.floor(motionSweep.elapsed*motionSweepSamples/motionSweepDuration);
  for(;motionSweep.nextSample<=last;motionSweep.nextSample++){
    const [steer,crank]=motionSweepPose(motionSweep.nextSample/motionSweepSamples);
    const angle=Math.PI/2-trackCrankAngle()-radians(crank);
    const shoes=contact.sides.map(({side,pedal})=>{
      const foot=riderFootPose(rotateRiderCrank(pedal,contact.crank,angle),side,angle,height);
      return {side,points:motionShoeVertices.map(([x,y,z])=>foot(x,y,z*side))};
    });
    trackMotionSweepGap(motionClearanceResults(frame,motionPose(frame,radians(steer),lean),angle,shoes),steer,crank);
  }
}
function recordMotionSweep(results,height){
  if(!motionSweep)return;
  trackMotionSweepGap(results,motionInputs[0].valueAsNumber,motionInputs[1].valueAsNumber);
  if(height)sampleMotionSweep(height);
  if(motionSweep.elapsed>=motionSweepDuration){
    const best=motionSweep.best;
    stopMotionSweep();
    if(best){
      writeMotionSweepPose(best.steer,best.crank);
      motionSweepHeldFrame=geometry;
      selectMotionMarker(best.key);
      const label=best.key==='shoe'?'Shoe / tire':'Pedal / ground';
      setMotionSweepStatus('Paused at tightest sampled pose · '+label+' · '+motionGapLabel(best.gap));
    }
  }
  schedule();
}
function setMotionClearance(enabled){
  motionClearanceEnabled=enabled;
  if(!enabled)stopMotionSweep();
  if(enabled&&windEnabled)windToggle.click();
  if(enabled&&!stressControls.hidden)setFrameStress(false);
  motionClearanceToggle.setAttribute('aria-pressed',String(enabled));
  motionClearanceControls.hidden=!enabled;
  schedule();
}
const closeMotionClearance=$('#closeMotionClearance');
motionClearanceToggle.onclick=()=>{
  setMotionClearance(true);
  closeMotionClearance.focus({preventScroll:true});
};
closeMotionClearance.onclick=()=>{
  setMotionClearance(false);
  motionClearanceToggle.focus({preventScroll:true});
};
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||event.defaultPrevented||motionClearanceControls.hidden||
    !closeMotionClearance.getClientRects().length)return;
  event.preventDefault();
  closeMotionClearance.click();
});
for(const input of motionInputs)input.oninput=()=>{
  if(motionSweep||motionSweepHeldFrame||!motionSweepStatus.hidden)stopMotionSweep();
  updateMotionInputLabel(input);
  schedule();
};
for(const button of motionButtons)button.onclick=()=>{
  selectMotionMarker(button.dataset.motionMarker);
  schedule();
};
function motionPedals(mesh,crank){
  const pedals=new Map();
  for(const face of mesh){
    const center=face.crankPivot;
    if(!face.pedalPivot||!center)continue;
    // Reused crank meshes retain the previous array at the same coordinates.
    if(center[0]!==crank[0]||center[1]!==crank[1]||center[2]!==crank[2])continue;
    const pivot=face.pedalPivot;
    let pedal=pedals.get(pivot);
    if(!pedal){
      pedal={side:Math.sign(pivot[2]),pivot,points:new Set()};
      pedals.set(pivot,pedal);
    }
    for(const point of face.points)pedal.points.add(point);
  }
  return [...pedals.values()];
}
function motionTireSection(rim,width){
  const height=tireProfileHeight(width);
  return {crown:rim/2+height*.48,radial:height*.52,lateral:width*.52};
}
function motionRotation(axis,angle){
  const sin=Math.sin(angle),cos=Math.cos(angle);
  return vector=>{
    const along=dot(axis,vector)*(1-cos);
    return add(add(mul(vector,cos),mul(cross(axis,vector),sin)),mul(axis,along));
  };
}
function motionPose(frame,steer,lean){
  const {axis,crown,rearTire}=frame.motionClearance;
  const rotation=motionRotation(axis,steer);
  const inverse=motionRotation(axis,-steer);
  const turn=point=>add(crown,rotation(sub(point,crown)));
  const unturn=point=>add(crown,inverse(sub(point,crown)));
  const roll=motionRotation(vec(1,0),lean);
  const origin=frame.level(frame.rear);
  const support=rearTire.crown*Math.cos(lean)+Math.hypot(rearTire.radial*Math.cos(lean),rearTire.lateral*Math.sin(lean));
  const lower=vec(0,frame.contactY+support-origin[1],0);
  const world=point=>add(add(origin,roll(sub(frame.level(point),origin))),lower);
  return {turn,unturn,world,rotation,roll};
}
function frontTireClearance(frame,pose,point,bestGap=Infinity){
  const {crown,radial,lateral}=frame.motionClearance.frontTire;
  const [x,y,z]=sub(pose.unturn(point),frame.front);
  const radius=Math.hypot(x,y),offset=radius-crown;
  const fraction=Math.hypot(offset/radial,z/lateral);
  const gradient=Math.hypot(offset/radial**2,z/lateral**2);
  const gap=gradient>1e-9?(fraction-1)*fraction/gradient:-Math.min(radial,lateral);
  if(gap>=bestGap)return {gap};
  const section=fraction>1e-9?[offset/fraction,z/fraction]:[radial,0];
  const targetRadius=crown+section[0],theta=Math.atan2(y,x);
  const near=add(frame.front,vec(targetRadius*Math.cos(theta),targetRadius*Math.sin(theta),section[1]));
  return {gap,near};
}
function motionClearanceResults(frame,pose,angle,shoes){
  const {pedals}=frame.motionClearance;
  const shoe={gap:Infinity},pedal={gap:Infinity};
  for(const {side,points} of shoes){
    for(const point of points){
      const {gap,near}=frontTireClearance(frame,pose,point,shoe.gap);
      if(gap<shoe.gap)Object.assign(shoe,{gap,side,point:pose.world(point),other:pose.world(pose.turn(near))});
    }
  }
  for(const {side,pivot,points} of pedals){
    if(!pivot)continue;
    const shift=sub(rotateRiderCrank(pivot,frame.riderContact.crank,angle),pivot);
    for(const point of points){
      const world=pose.world(add(point,shift));
      const gap=world[1]-frame.contactY;
      if(gap<pedal.gap)Object.assign(pedal,{gap,side,point:world,other:vec(world[0],frame.contactY,world[2])});
    }
  }
  return {shoe,pedal};
}
function motionGapLabel(gap){
  if(!Number.isFinite(gap))return '—';
  if(Math.abs(gap)<.05)return 'Contact';
  return Math.abs(gap).toFixed(1)+(gap<0?' mm overlap':' mm gap');
}
function drawToePaths(frame,pose,angle,rider,visibleSide,projectWorld,line,ctx,width,height,occupied){
  const {crank,sides,stationary}=frame.riderContact;
  let closest=null;
  const steps=96,step=Math.PI*2/steps;
  const toeAt=({pedal,side},phase)=>riderFootPose(
    rotateRiderCrank(pedal,crank,stationary?0:phase),side,phase,rider.height)(.054,.017);
  const consider=(contact,phase,point)=>{
    const {gap,near}=frontTireClearance(frame,pose,point,closest?.gap);
    if(!closest||gap<closest.gap)closest={contact,phase,gap,near,point};
  };
  ctx.save();
  ctx.lineWidth=1.5;
  ctx.setLineDash([4,4]);
  for(const contact of sides){
    if(contact.side!==visibleSide)continue;
    ctx.beginPath();
    for(let i=0;i<steps;i++){
      const phase=i*step;
      const point=toeAt(contact,phase);
      consider(contact,phase,point);
      const [x,y]=projectWorld(pose.world(point));
      if(i===0)ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.strokeStyle='rgba(111,219,200,.67)';
    ctx.stroke();
    const [x,y]=projectWorld(pose.world(toeAt(contact,angle)));
    ctx.beginPath();
    ctx.arc(x,y,3,0,Math.PI*2);
    ctx.fillStyle=ctx.strokeStyle;
    ctx.fill();
  }
  ctx.restore();
  if(!closest)return;
  for(let span=step/2;span>step/32;span/=2){
    const {contact,phase}=closest;
    for(const delta of [-span,span])consider(contact,phase+delta,toeAt(contact,phase+delta));
  }
  const {point,near,gap}=closest;
  const toe=pose.world(point),tire=pose.world(pose.turn(near));
  const from=projectWorld(toe),to=projectWorld(tire);
  const color=gap<=.05?'#ff986e':'#85e6d5';
  ctx.save();
  ctx.lineWidth=1.75;
  line(from,to,color);
  for(const [[x,y],size] of [[from,6],[to,3]]){
    ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);
    ctx.fillStyle='#191b19';ctx.fill();
    ctx.strokeStyle=color;ctx.stroke();
  }
  ctx.restore();
  drawTubeReadouts([{anchor:toe,rows:[['Closest toe on stroke'],['Tire',motionGapLabel(gap)]]}],
    projectWorld,line,width,height,occupied);
}
function showMotionClearance(results,projectWorld,line,ctx,width,height,occupied){
  for(const button of motionButtons.slice(1)){
    const {gap}=results[button.dataset.motionMarker];
    const value=motionGapLabel(gap);
    if(button.lastElementChild.textContent!==value)button.lastElementChild.textContent=value;
    button.toggleAttribute('data-contact',gap<=.05);
  }
  if(motionMarker!=='pedal')return;
  const {gap,point,other,side}=results.pedal;
  if(!point)return;
  const screen=projectWorld(point),target=projectWorld(other);
  const color=gap<=.05?'#ff986e':'#d2bcff';
  ctx.save();
  ctx.lineWidth=2;
  line(screen,target,color);
  ctx.beginPath();ctx.arc(screen[0],screen[1],8,0,2*Math.PI);
  ctx.fillStyle='#191b19';ctx.fill();
  ctx.strokeStyle=color;ctx.stroke();
  ctx.beginPath();ctx.arc(target[0],target[1],3,0,2*Math.PI);
  ctx.fillStyle=color;ctx.fill();
  ctx.restore();
  drawTubeReadouts([{anchor:point,rows:[[(side>0?'Drive side ':'Other side ')+'pedal'],
    ['Ground',motionGapLabel(gap)]]}],projectWorld,line,width,height,occupied);
}
// iPadOS may report a desktop platform, even with a trackpad connected.
// Bound the backing stores independently of the layout breakpoint.
const touchGraphics=matchMedia('(pointer: coarse)').matches||
  (typeof navigator!=='undefined'&&navigator.maxTouchPoints>1&&/Mac|iPad|iPhone|iPod/.test(navigator.platform));
// Use the physical screen's short CSS edge so rotation or a narrow iPad window
// cannot accidentally switch the device to a different rendering budget.
const shortScreen=typeof screen==='undefined'?0:Math.min(screen.width,screen.height);
const phoneGraphics=touchGraphics&&(/iPhone|iPod/.test(navigator.platform)||
  (shortScreen>0&&shortScreen<=540&&!/Mac|iPad/.test(navigator.platform)));
const tabletGraphics=touchGraphics&&!phoneGraphics;
function previewDpr(width,height,requested,budget=1600000){
  return tabletGraphics?Math.min(requested,1.5,Math.sqrt(budget/(width*height)),3072/Math.max(width,height)):requested;
}
let studioGPU;
function redrawStudio(){
  schedule();
  if(fixtureExplorer.open)drawFixtureSample();
}
// Keep the startup poster until the live renderer is ready. Bound the wait
// so a failed module request cannot leave the editor unusable.
let lightingStudio=true;
function finishLighting(){
  lightingStudio=false;
  redrawStudio();
}
const lightingTimeout=setTimeout(finishLighting,4500);
import('./studio-gpu.mjs?v=flow-13').then(({createStudioGPU})=>{
  studioGPU=createStudioGPU(redrawStudio);
}).catch(()=>{}).finally(()=>{
  clearTimeout(lightingTimeout);
  finishLighting();
});
function drawStudioLayer(context,options){
  try{
    const image=studioGPU.draw(options);
    if(!image)return false;
    context.drawImage(image,0,0,options.width,options.height);
    return true;
  }catch(error){
    console.warn('Live 3D unavailable',error);
    studioGPU.dispose();
    studioGPU=null;
    return false;
  }
}
const bagViewportBounds=new WeakMap();
let bagViewportBase=null;
function bagBounds(mesh,start,end){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let i=start;i<end;i++){
    const points=mesh[i].points;
    for(let j=0;j<points.length;j++){
      const p=points[j];
      x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);z0=Math.min(z0,p[2]);
      x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);z1=Math.max(z1,p[2]);
    }
  }
  return Number.isFinite(x0)?[
    [x0,y0,z0],[x0,y0,z1],[x0,y1,z0],[x0,y1,z1],
    [x1,y0,z0],[x1,y0,z1],[x1,y1,z0],[x1,y1,z1]
  ]:[];
}
function bagFitCorners(mesh){
  if(bagViewportBounds.has(mesh))return bagViewportBounds.get(mesh);
  const corners=bagBounds(mesh,0,mesh.length);
  bagViewportBounds.set(mesh,corners);
  return corners;
}
// Fit at the opening pose only. Manual orbit must not rescale the bike
// or move its pivot as the projected wheelbase changes.
function openingBikeFit(frame,pivot,lens,width,height,compact){
  const [yaw,pitch]=cameraViews.Orbit;
  const right=vec(Math.cos(yaw),0,-Math.sin(yaw));
  const forward=vec(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  const up=cross(forward,right);
  let left=Infinity,rightEdge=-Infinity,low=Infinity,high=-Infinity;
  function include(point,pad=0){
    const delta=sub(frame.level(point),pivot);
    const factor=lens/Math.max(2,lens-dot(delta,forward));
    const x=dot(delta,right)*factor,y=dot(delta,up)*factor;
    left=Math.min(left,x-pad);rightEdge=Math.max(rightEdge,x+pad);
    low=Math.min(low,y-pad);high=Math.max(high,y+pad);
  }
  const {saddle,sides,wheels}=frame.riderContact;
  for(const [center,radius] of wheels){
    for(let i=0;i<20;i++){
      const angle=i*Math.PI/10;
      include(add(center,vec(radius*Math.cos(angle),radius*Math.sin(angle))));
    }
  }
  include(saddle,33);
  for(const {grip} of sides)include(grip,34);
  const margin=compact?width*.04:Math.min(width*.095,76);
  const end=compact?width*.085:width*.034;
  const scale=Math.min((width-margin-end)/(rightEdge-left),height*.89/(high-low));
  return {scale,height:(high-low)*scale,dx:(margin-end-(left+rightEdge)*scale)/2,dy:(low+high)*scale/2};
}
function render(preview,photo,previewSize){
  if(!preview&&renderingPresetThumbnail)return;
  const model=previewSize?.model;
  const frame=model?.frame??geometry,mesh=model?.mesh??faces,edges=model?.edges??segments;
  const camera=photo?.camera??previewSize?.camera;
  const target=photo?.target??preview??canvas;
  const ctx=target.getContext('2d');
  const mainView=!preview&&!photo;
  // The fixture dialog shares the GPU with the editor. Never swap both models
  // in and out on each frame while the underlying view is covered.
  if(mainView&&(lightingStudio||$('#fixtureExplorer[open],#liveStudio[open],#characterStudio[open]')))return;
  const startupFrame=mainView&&document.documentElement.dataset.bikeStartup==='bike';
  const riderContact=mainView&&!tubesExploded?frame.riderContact:null;
  if(mainView&&riderGhostButton.hidden!==!riderContact)riderGhostButton.hidden=!riderContact;
  const windView=mainView&&!frame.isChair&&windTunnelVisible();
  const motionAvailable=!mobileToolbar.matches&&frame.motionClearance?.pedals.length===2;
  const motionActive=mainView&&motionClearanceEnabled&&motionAvailable&&!windView&&!tubesExploded&&
    !riderFitPanel.hasAttribute('data-open')&&!paintShop.hasAttribute('data-open');
  if(mainView){
    $('#liveBike').hidden=riderGhostOn||tubesExploded||windView||motionActive;
    frameDragTargets=[];
    frameDragToggle.hidden=compactDragView.matches||!bagStudioPanel.hidden||tubesExploded||windView||motionActive||riderGhostOn||
      !supportsGeometryDrivers()||paintShop.hasAttribute('data-open');
    motionClearanceToggle.hidden=!motionAvailable;
    motionClearanceControls.hidden=!motionActive;
    if((motionSweep&&(!motionActive||motionSweep.frame!==frame))||
      (motionSweepHeldFrame&&motionSweepHeldFrame!==frame))stopMotionSweep();
    if(motionSweep)advanceMotionSweep(performance.now());
  }
  const stressResults=mainView&&!tubesExploded&&!stressControls.hidden&&
    !riderFitPanel.hasAttribute('data-open')&&!paintShop.hasAttribute('data-open')?frameStressResults(frame):null;
  const bagDesignOpen=mainView&&!bagStudioPanel.hidden;
  const quietPackFit=bagDesignOpen&&Boolean(backpackCamera);
  const backpack=mainView&&!tubesExploded&&!motionActive&&bagMounted&&
    (quietPackFit||!bagDesignOpen&&riderGhostOn)?studioBags.backpack:null;
  // A mounted pack does not summon a rider. Fit is an explicit action in the bag dock.
  const riderMix=windView?1:bagDesignOpen?(quietPackFit?.9:0):riderGhostMix;
  const riderReveal=windView||quietPackFit?1:riderGhostReveal;
  const riderVisible=Boolean(!motionActive&&riderContact&&riderMix>0);
  if(mainView){
    canvas.parentElement.toggleAttribute('data-wind-tunnel',windView);
    windReadouts.hidden=!windView||!riderContact;
    if(windView){
      for(const button of windPoseButtons)button.disabled=!riderContact;
    }
    lastViewerRender=performance.now();
    placeRiderCrankControls();
    riderDisplay.hidden=!riderContact||(!riderGhostOn&&riderMeasurementCamera.mix===0);
    riderAngleSummary.hidden=riderDisplay.hidden||!showRiderGeometry;
    riderReferenceButton.hidden=riderAngleSummary.hidden;
    $('#riderFitActions').hidden=!riderContact?.fit;
    undoFitButton.hidden=fitUndo?.bike!==state;
    if(fitUndo&&fitUndo.bike!==state){
      fitUndo=null;
      fitAutopilotStatus.textContent='';
    }
  }
  const previewTrick=mainView&&!motionActive&&riderVisible&&!windView&&!riderFitPanel.hasAttribute('data-open')&&
    (previewWheelieOn||previewWheelieMix[1]>0||previewWheelieMix[2]>0);
  const fitReference=!windView&&!previewTrick&&riderVisible&&(showRiderGeometry||riderGeometryOpacity>0)&&showRiderReference;
  // Pose is illustrative. All fitting, measurement and analysis views use the original joints.
  const portraitView=mainView&&riderGhostOn&&riderVisible&&!motionActive&&!windView&&bagStudioPanel.hidden&&
    !paintShop.hasAttribute('data-open');
  const riderScene=!!portraitView&&environment==='studio';
  const canPose=portraitView&&!riderFitPanel.hasAttribute('data-open')&&poseAPI&&!previewTrick&&!showRiderGeometry&&!riderGeometryOpacity&&riderFitTools.hidden;
  if(mainView){
    if(!canPose&&poseMode)togglePose(false);
    if(document.body.hasAttribute('data-rider-scene')!==riderScene)
      document.body.toggleAttribute('data-rider-scene',riderScene);
    if(poseTools.hidden===!!canPose)poseTools.hidden=!canPose;
    const resetVisible=poseMode||Object.keys(poseEdits).length>0;
    if(poseReset.hidden===resetVisible)poseReset.hidden=!resetVisible;
  }
  const poseCrank=canPose?(poseEdits.crank??(poseMode?lastCrank:null)):null;
  const pedalMotion=poseCrank===null&&!windView&&!motionActive&&!quietPackFit&&riderVisible&&!riderContact.stationary&&!fitReference&&manualCrankPosition===null&&!riderMotionPreference.matches&&!document.hidden;
  // Begin after the pose reveal and take 16 seconds for each full turn.
  const fixedCrank=fitReference?180:poseCrank??manualCrankPosition;
  const liveAngle=mainView?advancePedals(pedalClock,lastViewerRender,pedalMotion&&riderGhostOn&&riderReveal===1):0;
  const pedalAngle=motionActive?Math.PI/2-trackCrankAngle()-radians(motionInputs[1].valueAsNumber):
    windView&&riderVisible?-windCrank-trackCrankAngle():
    riderVisible&&fixedCrank!==null?Math.PI/2-trackCrankAngle()-radians(fixedCrank):
    riderVisible&&!quietPackFit&&!riderContact.stationary?liveAngle:0;
  const measurementFit=mainView&&riderFitPanel.hasAttribute('data-open')&&riderVisible
    ?{...riderFit,measurements:readRiderFitMeasurements(currentRiderUnits),flexibility:riderFlexibility.value}
    :riderFit;
  const [tuck,lift,pull]=windView?windPoseAt(performance.now()):previewTrick?previewWheelieMix:windPoses.upright;
  const poseOverride=windView||previewTrick;
  if(windView)updateWindPower();
  const windSway=windView?Math.sin(windCrank)*(19-8*tuck-5*lift):0;
  const orbitAccent=!preview&&activeView==='Orbit'?(tubeReveal?.orbitAccent??0):0;
  const measurementCameraMix=mainView&&!tubesExploded&&!motionActive?riderMeasurementCamera.mix:0;
  const windOrbit=windView?.31*Math.sin(windOrbitTime/3600):0;
  const viewYaw=camera?.yaw??(preview?(frame.isDogSidecar?.49:.27):
    yaw+orbitAccent+windOrbit+riderMeasurementCamera.yawOffset*measurementCameraMix+
    (mainView&&!tubesExploded&&!motionActive?riderMeasurementCamera.sweep:0));
  const viewPitch=camera?.pitch??(preview?(frame.isDogSidecar?.30:.18):
    pitch+(tubeReveal?.pitchAccent??0)+riderMeasurementCamera.pitchOffset*measurementCameraMix);
  const forward=vec(Math.sin(viewYaw)*Math.cos(viewPitch),Math.sin(viewPitch),Math.cos(viewYaw)*Math.cos(viewPitch));
  const celebration=windView?windSaluteAt(performance.now(),lift):0;
  const wheelieAngle=riderVisible?lift*radians(30+Math.sin(windView?windCrank:pedalAngle)*.85):0;
  const cosine=Math.cos(wheelieAngle),sine=Math.sin(wheelieAngle);
  const axle=wheelieAngle?frame.level(riderContact.wheels[1][0]):null;
  function turnWheelie([x,y,z]){
    return vec(x*cosine-y*sine,x*sine+y*cosine,z);
  }
  const motion=motionActive?motionPose(frame,radians(motionInputs[0].valueAsNumber),radians(motionInputs[2].valueAsNumber)):null;
  const levelBike=motion?motion.world:axle?point=>add(axle,turnWheelie(sub(frame.level(point),axle))):frame.level;
  const levelBikeNormal=motion?normal=>motion.roll(frame.level(normal)):axle?normal=>turnWheelie(frame.level(normal)):frame.level;
  let salute;
  if(celebration){
    // Convert the camera direction back into the rider's unpitched coordinates.
    const direction=vec(...[vec(1,0),vec(0,1),vec(0,0,1)].map(axis=>dot(forward,levelBikeNormal(axis))));
    windSaluteSide??=direction[2]<0?-1:1;
    salute={amount:celebration,direction,side:windSaluteSide};
  }
  const turnGrip=s=>({grip:motion.turn(s.grip),gripCenter:motion.turn(s.gripCenter),gripAxis:motion.rotation(s.gripAxis)});
  const currentContact=motion?{...riderContact,sides:riderContact.sides.map(side=>({...side,
    ...turnGrip(side),tops:side.tops&&{...side.tops,...turnGrip(side.tops)}}))}:riderContact;
  // Clearance, measurements and fit metrics use unassisted reach.
  const previewPose=!!(canPose&&!riderContact.stationary);
  const baselineRider=riderVisible||motion?riderSilhouette(currentContact,pedalAngle,measurementFit,windSway,poseOverride?22+44*tuck+12*lift+15*pull:undefined,pull,salute,previewPose):null;
  if(canPose)lastCrank=((90-(pedalAngle+trackCrankAngle())*180/Math.PI)%360+360)%360;
  const release=canPose&&poseMode?clamp((gripReleaseUntil-lastViewerRender)/170,0,1):0;
  if(release)schedule();
  const rider=canPose?poseAPI.ride(baselineRider,poseEdits,release*release*(3-2*release)):baselineRider;
  const motionShoes=motion?rider.sides.map(side=>{
    const shoeRider={...rider,sides:[side]};
    const mesh=riderMesh(shoeRider,true);
    return {side:side.side,mesh,points:[...new Set(mesh.flatMap(({points})=>points))]};
  }):null;
  const stoker=rider&&frame.stokerContact?riderSilhouette(frame.stokerContact,pedalAngle,measurementFit,0,undefined,0,undefined,previewPose):null;
  const framingRider=motion&&!riderVisible?null:poseOverride&&rider
    ?riderSilhouette(riderContact,-trackCrankAngle(),measurementFit,0,22+12*lift+15*pull,pull,salute):baselineRider;
  if(!windView&&rider&&riderGhostOn&&!riderFitTools.hidden){
    const degrees=((Math.round(90-(pedalAngle+trackCrankAngle())*180/Math.PI)%360)+360)%360;
    updateCrankPosition(degrees,pedalMotion);
    if(!mobileToolbar.matches)updateRiderFitMetrics(riderContact,rider,frame.level);
  }
  // schedule() coalesces input and animation into one display frame.
  const clothMotion=mainView&&riderGhostOn&&riderVisible&&studioGPU&&riderKit.bodyMesh&&
    riderDisplayStyle==='fit'&&!windView&&!quietPackFit&&!riderMotionPreference.matches&&!document.hidden;
  if(clothMotion||pedalMotion&&riderGhostOn)schedule();
  const {width,height}=photo?{width:1024,height:768}:preview?previewSize??{width:120,height:76}:canvas.getBoundingClientRect();
  if(!width||!height)return;
  const baseDpr=Math.min(devicePixelRatio||1,studioGPU?3:2);
  const settled=!motionSweep&&!cameraMoving&&previewOrbit?.start==null&&!riderGeometryCamera&&!tubeReveal&&!lineupAnimation&&(!riderVisible||!pedalMotion);
  const compactView=mobileToolbar.matches;
  const mobileBagView=mainView&&compactView&&!bagStudioPanel.hidden;
  const fitBagBike=mobileBagView&&!tubesExploded&&!riderVisible&&bagViewportBase;
  const paintedFrame=paint.finish!=='raw';
  const refine=photo?!photo.draft:!tabletGraphics&&!preview&&!startupFrame&&settled&&!tubesExploded&&(paintedFrame||!compactView&&zoom>=1.6);
  const simpleStudio=mainView&&!windView&&!tubesExploded&&!motionActive&&!riderVisible;
  const highResPhone=Boolean(studioGPU&&!tabletGraphics&&(phoneGraphics||compactView));
  // Keep the GPU and overlay at still quality through orbit and pedaling.
  // Tablets retain their separate memory limits and the canvas fallback can scale down.
  const fullResolution=settled||Boolean(studioGPU&&!tabletGraphics);
  const sharpStudio=(simpleStudio||riderVisible)&&fullResolution;
  const pixelBudget=fullResolution?(compactView?(sharpStudio?3200000:2200000):4800000):1250000;
  const stillDpr=highResPhone?3.25:Math.min(baseDpr*(sharpStudio?1.55:1.3),sharpStudio&&studioGPU?3.25:2.5);
  const motionDpr=Math.min(baseDpr,simpleStudio&&compactView&&cameraMoving?1.10:compactView&&studioGPU&&riderVisible?1.8:1.35);
  const screenDpr=Math.min(startupFrame?Math.min(baseDpr,1.10):fullResolution?stillDpr:motionDpr,
    Math.sqrt(pixelBudget/(width*height)));
  const dpr=photo?(photo.reference?1.5:photo.draft?.55:4):previewSize?2:preview?1.5:previewDpr(width,height,screenDpr);
  const pixelWidth=Math.round(width*dpr), pixelHeight=Math.round(height*dpr);
  if(target.width!==pixelWidth)target.width=pixelWidth;
  if(target.height!==pixelHeight)target.height=pixelHeight;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,pixelWidth/dpr,pixelHeight/dpr);
  if(photo)photo.drawBackground(ctx,width,height);
  if(!preview&&!photo&&environments[environment].scene){
    const viewer=canvas.parentElement;
    const orbit=activeView==='Orbit';
    viewer.style.setProperty('--scene-x',orbit?(Math.sin(viewYaw)*-11).toFixed(2)+'px':'0px');
    viewer.style.setProperty('--scene-y',orbit?(clamp(viewPitch-.30,-.75,.75)*9).toFixed(2)+'px':'0px');
  }
  const right=vec(Math.cos(viewYaw),0,-Math.sin(viewYaw));
  const up=cross(forward,right);
  const railWidth=preview||photo||compactView?0:$('aside').offsetWidth;
  const viewWidth=Math.max(1,width-(railWidth||0));
  const top=preview||photo?0:$('#explodedFixtureNote').offsetHeight;
  const bottom=preview||photo||mobileBagView?0:$('.viewport-controls').offsetHeight;
  const viewHeight=Math.max(1,height-top-bottom);
  let centerX=viewWidth/2,centerY=top+viewHeight/2;
  const usualScale=tubesExploded?Math.min(viewWidth/(frame.chopperWidth?frame.chopperWidth+240:frame.hasCargoParts?2300:1370),viewHeight/(1090+frame.mastFit)):Math.min(viewWidth/(frame.chopperWidth|| (frame.isUnicycle?920:frame.isCompactCycle?1170:frame.isCargo?2300:1840)),viewHeight/(1250+frame.mastFit));
  const lineup=(!preview&&lineupMix>0)?planTubeLineup():null;
  const transforms=lineup?lineupTransforms():null;
  const fitted=lineup?Math.min(viewWidth/(lineup.width+160),viewHeight/(lineup.height+170)):usualScale;
  const lineupBlend=preview?0:lineupMix;
  let scale=zoom*(usualScale+(fitted-usualScale)*lineupBlend);
  const fixedTubeCamera=mainView&&tubesExploded?tubeExplosionCamera:null;
  if(fixedTubeCamera&&lineupBlend<1){
    const bounds=canvas.getBoundingClientRect();
    centerX+=(fixedTubeCamera.x-bounds.left-centerX)*(1-lineupBlend);
    centerY+=(fixedTubeCamera.y-bounds.top-centerY)*(1-lineupBlend);
    scale+=(fixedTubeCamera.scale*zoom/fixedTubeCamera.zoom-scale)*(1-lineupBlend);
  }
  const pivot=mul(fixedTubeCamera?.pivot??frame.level(frame.pivot),1-lineupBlend);
  const projectedVertices=preview||photo?new WeakMap():null;
  const perspectiveView=photo?.camera?.perspective??(Boolean(preview)||activeView==='Orbit');
  const perspectiveAmount=mainView&&riderGeometryPerspective!==null?riderGeometryPerspective:Number(perspectiveView);
  // Keep technical views orthographic and use the same lens for hit tests and shading.
  // A longer portrait lens keeps the near arm, leg and shoe to scale
  // relative to the frame. Both models use the same projection.
  const orbitLens=portraitView?5400:mainView&&!frame.isCargo&&!frame.chopperWidth&&!frame.isTall&&!frame.isCompactCycle&&activeBikePreset!=='tandem'?2120:2700;
  // Increase focal distance continuously as Geometry aligns the camera to side view.
  const liveLens=perspectiveAmount>.001?orbitLens/perspectiveAmount:0;
  function cameraPoint(point){
    const x=point[0]-pivot[0],y=point[1]-pivot[1],z=point[2]-pivot[2];
    const depth=x*forward[0]+y*forward[1]+z*forward[2];
    const perspective=liveLens?liveLens/Math.max(2,liveLens-depth):1;
    return [(x*right[0]+y*right[1]+z*right[2])*perspective,
      (x*up[0]+y*up[1]+z*up[2])*perspective,depth];
  }
  const packRiderStyle=Boolean(backpack&&rider&&!windView);
  const fitMannequin=quietPackFit&&rider?bagFitMannequin(rider):null;
  const packUpper=packRiderStyle?(fitMannequin?.torso??scannedRiderUpper(rider,riderKit.shirt,riderKit.skin,riderKit.shorts)):null;
  const bagPulse=pedalMotion||(windView&&riderVisible&&!windPaused&&!riderMotionPreference.matches)?Math.sin(pedalAngle-.25):0;
  const backpackFaces=backpack&&rider?riderBackpackFaces(rider,backpack,packUpper,bagPulse):[];
  const focusPack=backpackCamera&&backpackFaces.length&&!windView&&!quietPackFit;
  if(framingRider){
    const {head,height:bodyHeight,hip}=framingRider;
    const points=[add(head,vec(0,bodyHeight*.075)),head,hip,
      ...riderContact.sides.flatMap(({grip,pedal})=>[grip,pedal])];
    // Reserve headroom once when posing, so dragging doesn't zoom the bike.
    if(canPose&&(poseMode||rider!==baselineRider)){
      points.push(add(head,vec(0,bodyHeight*.16)),add(rider.head,vec(0,bodyHeight*.078)));
    }
    if(stoker)points.push(add(stoker.head,vec(0,stoker.height*.075)),stoker.hip,
      ...stoker.sides.flatMap(({wrist,pedal})=>[wrist,pedal]));
    for(const {wrist,pointing} of framingRider.sides){
      if(pointing)points.push(add(wrist,mul(pointing,bodyHeight*.09)));
    }
    for(const [wheel,radius] of riderContact.wheels){
      points.push(add(wheel,vec(radius,0)),add(wheel,vec(-radius,0)),
        add(wheel,vec(0,radius)),add(wheel,vec(0,-radius)));
    }
    for(const face of backpackFaces){
      if(face.packFraming)points.push(...face.points);
    }
    const focusPoints=focusPack?[
      ...backpackFaces.filter(face=>face.packFraming).flatMap(face=>face.points),
      ...rider.sides.flatMap(({shoulder})=>[shoulder,add(shoulder,vec(0,rider.height*.045))]),
      mix(rider.hip,rider.shoulder,.38)
    ]:points;
    const bounds=focusPoints.map(point=>cameraPoint(levelBike(point)));
    const horizontal=bounds.map(([x])=>x),vertical=bounds.map(([,y])=>y);
    const left=Math.min(...horizontal),rightEdge=Math.max(...horizontal);
    const low=Math.min(...vertical),high=Math.max(...vertical);
    const fittedScale=Math.min(viewWidth*.95/Math.max(1,rightEdge-left),
      viewHeight*(.88-.13*lift)/Math.max(1,high-low))*zoom*(1+.10*measurementCameraMix);
    const packFit=backpackFaces.length&&!windView;
    const focusScale=Math.min(viewWidth*.76/Math.max(1,rightEdge-left),
      viewHeight*.75/Math.max(1,high-low))*zoom/openingZoom;
    const framingScale=focusPack?focusScale:packFit||mainView&&!windView?fittedScale/openingZoom:fittedScale;
    const framingMix=packFit?1:riderMix;
    scale+=(framingScale-scale)*framingMix;
    centerX-=(left+rightEdge)*.5*framingScale*framingMix;
    centerY+=((low+high)*.5*framingScale-(packFit||mainView&&!windView?0:viewHeight*.045))*framingMix;
  }
  if(simpleStudio&&activeView==='Orbit'&&!fitBagBike&&riderContact?.wheels?.length===2&&
      riderContact.saddle&&!frame.isCargo&&!frame.chopperWidth&&!frame.isDogSidecar&&!frame.isTall){
    const fit=openingBikeFit(frame,pivot,orbitLens,viewWidth,viewHeight,compactView);
    scale=fit.scale*zoom/openingZoom;
    centerX+=fit.dx;
    centerY+=fit.dy;
    // On phones the floating actions occupy the lower drive-side corner.
    if(compactView&&!paintShop.hasAttribute('data-open')){
      centerY-=Math.min(42,Math.max(0,(viewHeight-fit.height)/2-16));
    }
  }
  if(fitBagBike){
    let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
    for(const corner of bagFitCorners(mesh)){
      const [x,y]=cameraPoint(frame.level(corner));
      left=Math.min(left,x);right=Math.max(right,x);
      low=Math.min(low,y);high=Math.max(high,y);
    }
    if(right>left&&high>low){
      // Reframe for the smaller workspace without losing the user's camera on exit.
      scale=Math.min(viewWidth*.92/(right-left),viewHeight*.89/(high-low))*zoom/bagViewportBase.zoom;
      centerX-=(left+right)*.5*scale;
      centerY+=(low+high)*.5*scale;
    }
  }
  if(mainView&&!tubesExploded){
    const bounds=canvas.getBoundingClientRect();
    tubeCameraFrame={x:bounds.left+centerX,y:bounds.top+centerY,scale,zoom,pivot,yaw:viewYaw,pitch:viewPitch};
  }
  let previewX=0,previewY=0;
  if(preview||photo){
    // Fit the visible silhouette rather than the bike's main viewport framing.
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(const {points} of mesh){
      for(const point of points){
        let view=projectedVertices.get(point);
        if(!view){
          view=cameraPoint(frame.level(point));
          projectedVertices.set(point,view);
        }
        const [x,y]=view;
        minX=Math.min(minX,x);maxX=Math.max(maxX,x);
        minY=Math.min(minY,y);maxY=Math.max(maxY,y);
      }
    }
    if(maxX>minX&&maxY>minY){
      const inset=photo?128:previewSize?width*.12:12;
      scale=Math.min((viewWidth-inset)/(maxX-minX),(viewHeight-inset)/(maxY-minY));
      if(photo){
        scale*=camera.zoom;
        centerX+=camera.panX;
        centerY+=camera.panY;
      }else if(camera){
        camera.fit??=scale;
        scale=camera.fit*camera.zoom;
      }
      previewX=(minX+maxX)*.5;
      previewY=(minY+maxY)*.5;
    }
  }
  if(mainView){
    centerX+=studioPanX-(mobileBagView?(bagViewportBase?.panX??0):0);
    centerY+=studioPanY-(mobileBagView?(bagViewportBase?.panY??0):0);
  }
  function toScreen([x,y,depth]){
    return [centerX+(x-previewX)*scale,centerY-(y-previewY)*scale,depth];
  }
  const projectWorld=point=>toScreen(cameraPoint(point));
  // The BB is the model origin. Keep the rear axle at its screen position
  // during drop edits so the bracket visibly moves relative to the wheels.
  if(mainView&&bracketAnchor){
    const anchor=bracketAnchor;
    bracketAnchor=null;
    if(frameDragEnabled&&!frameDragToggle.hidden&&frame.rear){
      const [,rearY]=projectWorld(levelBike(frame.rear));
      const next=clamp(studioPanY+anchor.y-rearY,-height*.8,height*.8);
      centerY+=next-studioPanY;
      studioPanY=next;
    }
  }
  if(windView)prepareWindSmoke(frame,rider,framingRider,projectWorld,width,height,viewWidth,viewHeight,top,dpr,levelBike);
  const screenVertices=new WeakMap();
  const steeringVertices=motion?new WeakMap():null;
  function projectSteered(point){
    let projected=steeringVertices.get(point);
    if(!projected){
      projected=project(motion.turn(point));
      steeringVertices.set(point,projected);
    }
    return projected;
  }
  function project(point){
    let projected=screenVertices.get(point);
    if(!projected){
      const view=projectedVertices?.get(point);
      projected=view?toScreen(view):projectWorld(levelBike(point));
      screenVertices.set(point,projected);
    }
    return projected;
  }
  if(windView&&rider){
    const eye=add(rider.head,vec(rider.height*.031,rider.height*.012));
    const facing=add(eye,vec(rider.height*.24,-rider.height*(.018+.016*tuck+.12*lift)));
    placeWindReadout(viewWidth,top,viewHeight,project(eye),project(facing));
  }
  if(!preview&&!photo&&!tubesExploded){
    const points=[
      ['Head tube',frame.headTop&&frame.headBottom?mix(frame.headTop,frame.headBottom,.5):null],
      ['Seat cluster',frame.seatTop],
      ['Rear axle',frame.rear],
      ['Bottom bracket',frame.bb??frame.front]
    ];
    fixtureOpeningView={viewWidth,marks:points.filter(([,point])=>point).map(([label,point])=>({label,point:project(point)}))};
  }
  function line(a,b,color){
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=color;ctx.stroke();
  }
  if(!windView&&!riderScene&&!preview&&!photo?.realView&&(!environments[environment].scene||tubesExploded)){
    const fade=locklugFloorGrid.fade(viewWidth/2,centerY,viewWidth,viewHeight);
    const faintGrid=ctx.createRadialGradient(fade.x,fade.y,0,fade.x,fade.y,fade.radius);
    const gridTint=environments[environment].grid;
    const studioSweep=simpleStudio&&environment==='studio'&&activeView==='Orbit'&&!showGuides;
    for(const [position,opacity] of fade.stops){
      faintGrid.addColorStop(position,'rgba('+gridTint+','+(studioSweep?opacity*.22:opacity)+')');
    }
    const gridSpacing=100;
    const rearRadius=riderContact?.wheels?.[1]?.[1];
    const gridTravel=pedalMotion&&rearRadius?pedalAngle*riderContact.driveRatio*rearRadius:0;
    if(pedalMotion&&!lineupBlend){
      const roadY=frame.contactY;
      const surface=(x,z)=>projectWorld(vec(x,roadY,z));
      const fillGround=(points,color)=>{
        ctx.beginPath();
        ctx.moveTo(points[0][0],points[0][1]);
        for(const [x,y] of points.slice(1))ctx.lineTo(x,y);
        ctx.closePath();
        ctx.fillStyle=color;
        ctx.fill();
      };
      const pavement=ctx.createRadialGradient(viewWidth*.48,centerY,0,
        viewWidth*.48,centerY,Math.hypot(viewWidth,viewHeight)*.57);
      pavement.addColorStop(0,'rgba(112,118,111,.14)');
      pavement.addColorStop(.62,'rgba(100,106,99,.07)');
      pavement.addColorStop(1,'rgba(100,106,99,0)');
      fillGround([surface(-3100,-920),surface(3200,-920),surface(3200,920),surface(-3100,920)],pavement);
      const stripeLength=420,stripeRepeat=1240;
      const shift=((gridTravel%stripeRepeat)+stripeRepeat)%stripeRepeat;
      for(let x=-3100-stripeRepeat+shift;x<3200;x+=stripeRepeat){
        const from=Math.max(-3100,x),to=Math.min(3200,x+stripeLength);
        if(from<to)fillGround([surface(from,225),surface(to,225),surface(to,247),surface(from,247)],
          'rgba(195,188,150,.32)');
      }
      if(activeView==='Side'){
        const ground=surface(0,0)[1];
        const edge=ctx.createLinearGradient(0,ground,0,ground+15);
        edge.addColorStop(0,'rgba(141,151,141,.18)');
        edge.addColorStop(1,'rgba(141,151,141,0)');
        ctx.fillStyle=edge;
        ctx.fillRect(0,ground,viewWidth,15);
      }
    }else if((preview||activeView==='Orbit')&&!lineupBlend){
      const floorColor=showGuides&&!compactView&&!tubesExploded?'#343c32':faintGrid;
      for(let x=-900;x<=1400;x+=gridSpacing)
        line(projectWorld(vec(x,frame.contactY,-500)),projectWorld(vec(x,frame.contactY,500)),floorColor);
      for(let n=-500;n<=500;n+=100) line(projectWorld(vec(-900,frame.contactY,n)),projectWorld(vec(1400,frame.contactY,n)),floorColor);
    }else{
      // A floor collapses to a line at eye level. Use the view plane for orthographic grids.
      const [originX,originY]=projectWorld(vec(0,frame.contactY));
      const step=Math.max(20,100*scale);
      const wrap=value=>((value%step)+step)%step;
      for(let x=wrap(originX);x<viewWidth;x+=step)line([x,top],[x,height-bottom],faintGrid);
      for(let y=top+wrap(originY-top);y<height-bottom;y+=step)line([0,y],[viewWidth,y],faintGrid);
    }
  }
  const studioFloor=simpleStudio&&environment==='studio'&&['Orbit','Side'].includes(activeView)&&frame.riderContact?.wheels?.length===2;
  if(!windView&&!preview&&!tubesExploded&&(photo?.realView||studioFloor||
    environments[environment].scene&&['Orbit','Side'].includes(activeView))){
    if((photo?.realView||studioFloor)&&frame.front&&frame.rear){
      const left=frame.level(frame.rear),right=frame.level(frame.front);
      const [ax,ay]=projectWorld(vec(left[0],frame.contactY,left[2]));
      const [bx,by]=projectWorld(vec(right[0],frame.contactY,right[2]));
      ctx.save();
      ctx.translate((ax+bx)/2,(ay+by)/2);
      ctx.rotate(Math.atan2(by-ay,bx-ax));
      const reach=Math.max(70,Math.hypot(bx-ax,by-ay)*.68);
      if(studioFloor&&viewPitch>=0){
        ctx.save();
        ctx.scale(1,.19);
        const pool=ctx.createRadialGradient(0,0,0,0,0,reach*1.43);
        pool.addColorStop(0,'#ffe8b92b');
        pool.addColorStop(.6,'#f6e6c819');
        pool.addColorStop(1,'#f6e6c800');
        ctx.fillStyle=pool;
        ctx.fillRect(-reach*1.43,-reach*1.43,reach*2.86,reach*2.86);
        ctx.restore();
      }
      ctx.scale(1,.096);
      const falloff=ctx.createRadialGradient(0,0,0,0,0,reach);
      falloff.addColorStop(0,studioFloor?'#03050672':'#09070775');
      falloff.addColorStop(.65,studioFloor?'#03050628':'#09070740');
      falloff.addColorStop(1,'#09070700');
      ctx.fillStyle=falloff;
      ctx.fillRect(-reach,-reach,reach*2,reach*2);
      ctx.restore();
    }
    for(const wheel of [frame.rear,frame.front]){
      if(!wheel)continue;
      const center=frame.level(wheel);
      const [x,y]=projectWorld(vec(center[0],frame.contactY,center[2]));
      const radius=Math.max(7,82*scale);
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(1,.23);
      const shadow=ctx.createRadialGradient(0,0,0,0,0,radius);
      shadow.addColorStop(0,photo?.realView?'#000d':studioFloor?'#020403d1':'#0009');
      if(studioFloor)shadow.addColorStop(.32,'#0204037d');
      shadow.addColorStop(1,'#0000');
      ctx.fillStyle=shadow;
      ctx.fillRect(-radius,-radius,2*radius,2*radius);
      ctx.restore();
    }
  }
  // Move the key around the bike as the view orbits. Keep the fill and exports stable.
  const measurementLightArc=riderMeasurementCamera.sweep*(Math.PI/2/radians(23));
  const lightOrbit=!mainView||tubesExploded||riderMotionPreference.matches?0:
    measurementCameraMix>0?measurementLightArc*measurementCameraMix:
      bikeLightSweep+(activeView==='Orbit'?.40*Math.sin(viewYaw):0);
  const keyLight=photo?.realView?norm(vec(-.42,.87,.48)):
    norm(vec(-.32*Math.cos(lightOrbit)+.48*Math.sin(lightOrbit),.8,
      .48*Math.cos(lightOrbit)+.32*Math.sin(lightOrbit)));
  const halfVector=norm(add(keyLight,forward));
  const sideHalf=norm(add(norm(vec(.8,.2,.56)),forward));
  const liveEditor=mainView&&studioGPU;
  const bikeFaces=refine&&!liveEditor?settledJointFaces(compactView&&!photo):mesh;
  const arrival=mainView?bagArrival:null;
  const arrivalElapsed=arrival?performance.now()-arrival.start:Infinity;
  const arrivalProgress=arrival?clamp((arrivalElapsed-arrival.sheenDelay)/arrival.sheenDuration,0,1):1;
  const mounted=(mainView||photo?.realView)&&bagMounted?Object.values(studioBags).map(config=>({
    config,style:config.style,faces:config.style==='backpack'?backpackFaces:
      mountedBagFaces(frame,config,false,true,Boolean(liveEditor&&!bagArtwork.has(config.style)))
  })):[];
  const arrivingFaces=arrivalProgress<1?mounted.find(bag=>bag.style===arrival.style)?.faces:null;
  if(arrivingFaces?.length)schedule();
  const arrivalSettle=1-(1-clamp(arrivalElapsed/500,0,1))**3;
  let arrivalLeft=Infinity,arrivalRight=-Infinity,arrivalTop=Infinity,arrivalBottom=-Infinity;
  const sceneFaces=()=>mounted.length?bikeFaces.concat(...mounted.map(bag=>bag.faces)):bikeFaces;
  const brazeFinish=brazeFinishes[model?.brazeFinish??state.brazeFinish];
  const revealProjectors=new Map(),tubeShifts=new Map();
  if(!preview&&tubeReveal){
    for(const [part,{mesh,diameter}] of explodedParts){
      const offset=mesh[0]?.fullOffset;
      if(!offset)continue;
      const delay=diameter>=30?.13:diameter>=16?.20:.27;
      const progress=clamp((tubeReveal.progress-delay)/(1-delay),0,1);
      const eased=easeTubeMotion(progress);
      const shift=mul(offset,(tubeReveal.target*eased-builtTubeSeparation)/100);
      const cache=new WeakMap();
      tubeShifts.set(part,shift);
      if(liveEditor)continue;
      revealProjectors.set(part,point=>{
        let projected=cache.get(point);
        if(!projected){
          projected=project(add(point,shift));
          cache.set(point,projected);
        }
        return projected;
      });
    }
  }
  const items=[],fabricGradients=new Map();
  const wheelAngle=pivot=>{
    const [[front,frontRadius],[rear,rearRadius]]=riderContact.wheels;
    if(pivot===front)return pedalAngle*riderContact.driveRatio*rearRadius/frontRadius;
    return pivot[0]===rear[0]&&pivot[1]===rear[1]?pedalAngle*riderContact.driveRatio:0;
  };
  const chainTransforms=new Map();
  function chainTransform(link){
    let transform=chainTransforms.get(link);
    if(!transform){
      const {a,b,index,spacing,frontTeeth,linkPoint}=link;
      const travel=pedalAngle/(2*Math.PI)*frontTeeth*spacing;
      const start=linkPoint(index*spacing+travel),end=linkPoint((index+1)*spacing+travel);
      const [oldX,oldY]=sub(b,a),[newX,newY]=sub(end,start);
      const angle=Math.atan2(newY,newX)-Math.atan2(oldY,oldX);
      const oldCenter=mix(a,b,.5),shift=sub(mix(start,end,.5),oldCenter);
      transform=point=>add(rotateRiderCrank(point,oldCenter,angle),shift);
      chainTransforms.set(link,transform);
    }
    return transform;
  }
  const bikeBagShadows=liveEditor?[]:mounted.flatMap(bag=>bag.faces.flatMap(face=>face.bagMountShadow?
    [{...face.bagMountShadow,steers:Boolean(face.steers)}]:[]));
  const riderBagShadows=packRiderStyle&&!liveEditor?backpackFaces.flatMap(face=>face.strapShadows??[]):[];
  function mountShade(point,sources,steers){
    let shade=0;
    for(const {center,radius,steers:mountSteers} of sources){
      if(steers!==undefined&&motion&&mountSteers!==steers)continue;
      const dx=point[0]-center[0],dy=point[1]-center[1],dz=point[2]-center[2];
      const falloff=1-(dx*dx+dy*dy+dz*dz)/(radius*radius);
      if(falloff>0)shade=Math.max(shade,falloff*falloff*.51);
    }
    return shade;
  }
  const contactFade=rider?riderMix*easeTubeMotion(clamp((riderReveal-.30)/.70,0,1)):0;
  const contactShadows=contactFade?[
    [add(riderContact.saddle,vec(4,-10)),[92,38,69],.46],
    [add(riderContact.saddle,vec(35,-132)),[125,57,35],.18],
    ...rider.sides.flatMap(({grip,pedal})=>[
      [add(grip,vec(-1,-9)),[42,35,57],.40],
      [add(pedal,vec(5,-9)),[44,38,54],.39]
    ])
  ]:[];
  const nearSide=forward[2]<0?-1:1;
  const sideShadowStrength=contactFade*.62*easeTubeMotion(clamp((Math.abs(forward[2])-.30)/.60,0,1));
  const nearLeg=sideShadowStrength?rider.sides.find(side=>side.side===nearSide):null;
  const legShadows=nearLeg?[
    [nearLeg.hip,nearLeg.knee,.046,.027],
    [nearLeg.knee,nearLeg.ankle,.031,.015],
    [nearLeg.ankle,nearLeg.toe,.015,.013]
  ].map(([start,end,wide,narrow])=>{
    // Offset away from the side light. The thicker end tracks the moving leg.
    const ax=start[0]+9,ay=start[1]-13;
    const dx=end[0]-start[0],dy=end[1]-start[1];
    return {ax,ay,dx,dy,length2:dx*dx+dy*dy||1,z:start[2],dz:end[2]-start[2],
      r:wide*rider.height*rider.build,dr:(narrow-wide)*rider.height*rider.build};
  }):[];
  function riderLegShade([x,y,z]){
    let shade=0;
    for(const {ax,ay,dx,dy,length2,z:legZ,dz,r,dr} of legShadows){
      const station=clamp(((x-ax)*dx+(y-ay)*dy)/length2,0,1);
      const behind=nearSide*(legZ+station*dz-z);
      if(behind<=0)continue;
      const radius=r+dr*station;
      const distance=Math.hypot(x-ax-station*dx,y-ay-station*dy);
      const edge=clamp((radius+19-distance)/36,0,1);
      shade=Math.max(shade,easeTubeMotion(edge)*clamp(behind/31,0,1));
    }
    return shade*sideShadowStrength;
  }
  function riderContactShade(point){
    let shade=0;
    for(const [center,[rx,ry,rz],strength] of contactShadows){
      const x=(point[0]-center[0])/rx;
      const y=(point[1]-center[1])/ry;
      const z=(point[2]-center[2])/rz;
      const falloff=1-x*x-y*y-z*z;
      if(falloff>0)shade=Math.max(shade,falloff**2*strength);
    }
    return shade*contactFade;
  }
  const movingView=mainView&&!settled&&!tubesExploded;
  const fitView=riderDisplayStyle==='fit';
  const meshView=!fitView&&!packRiderStyle&&!windView;
  const litRider=rider&&riderVisible;
  let liveDrawn=false;
  if(liveEditor){
    // Keep the static frame buffers during the initial rider reveal.
    // Split the drivetrain only when the cranks actually need to move.
    const animateDrive=motion||riderVisible&&(pedalAngle!==0||riderReveal===1);
    const models=[{key:motion?'clearance':animateDrive?'drivetrain':'frame',id:mesh,stream:!animateDrive,surfaces:mesh,edges,level:levelBike,
      metalColor:frameMetals[state.frameMaterial].body,paintMaterials:new Set([paintSheen,candySheen,flakeSheen,brushSheen]),
      part:animateDrive?f=>f.chainLink??f.pedalPivot??f.crankPivot??f.drivePivot??f.wheelPivot??
        (motion&&f.steers?'steering':null):null,
      transform:({chainLink,pedalPivot,crankPivot,drivePivot,wheelPivot,driveRatio=1,steers})=>{
        const steer=motion&&(steers||wheelPivot===frame.front)?motion.turn:null;
        if(!pedalAngle)return steer??(point=>point);
        if(chainLink)return chainTransform(chainLink);
        const pivot=crankPivot??drivePivot??wheelPivot;
        if(!pivot)return steer??(point=>point);
        const spin=wheelPivot?wheelAngle(wheelPivot):pedalAngle*driveRatio;
        if(steer)return point=>steer(rotateRiderCrank(point,pivot,spin));
        if(pedalPivot){
          const shift=sub(rotateRiderCrank(pedalPivot,pivot,spin),pedalPivot);
          return point=>add(point,shift);
        }
        return point=>rotateRiderCrank(point,pivot,spin);
      }}];
    if(paintLayoutPreview)models[0].paintLayout=paint;
    const assemblies=assemblyRanges.get(mesh);
    if(assemblies&&!animateDrive&&!tubesExploded&&!stressResults){
      if(!assemblies.body){
        let cursor=0;
        const body=[];
        for(const {first,last} of assemblies.parts){
          for(;cursor<first;cursor++)body.push(mesh[cursor]);
          cursor=last;
        }
        for(;cursor<mesh.length;cursor++)body.push(mesh[cursor]);
        assemblies.body=body;
      }
      models[0].surfaces=assemblies.body;
      for(const [index,part] of assemblies.parts.entries()){
        models.push({key:'assembly-'+index,id:part.mesh,surfaces:part.mesh,stream:true,level:levelBike});
      }
    }
    if(tubesExploded){
      // Group each physical part once. Playback changes only its rigid transform.
      // Lineup destinations are already in world space, so level each tube first.
      Object.assign(models[0],{key:'tubes',stream:false,level:null,
        part:face=>face.part??'fixed',
        transform:({part})=>{
          const aligned=transforms?.get(part),shift=tubeShifts.get(part);
          if(aligned)return point=>aligned.point(frame.level(point));
          return shift?point=>levelBike(add(point,shift)):levelBike;
        }});
    }
    if(stressResults){
      // Keep the heat map in the same depth buffer as the rest of the bike.
      Object.assign(models[0],{key:'stress',id:stressResults,surfaces:mesh.map(face=>{
        const heat=face.stressTube&&face.brushed&&tubeStressColor(stressResults,face.stressTube,face.points);
        return heat?{...face,brushed:{...face.brushed,base:heat,flip:null,coat:null}}:face;
      })});
    }
    if(motionShoes)models.push({key:'rider',id:motionShoes,stream:true,level:levelBike,
      opacity:1,surfaces:motionShoes.flatMap(shoe=>shoe.mesh)});
    if(litRider){
      const meshPack=quietPackFit||packRiderStyle&&!fitView;
      const ghost=!!(meshView||meshPack);
      const body=fitMannequin?.surfaces??(stoker?
        riderMesh(rider,false,false,ghost).concat(riderMesh(stoker,false,true,ghost)):
        posedSurfaces(rider,ghost));
      if(meshView){
        const top=rider.head[1]+175,bottom=Math.min(...rider.sides.map(s=>s.ankle[1]))-125;
        models.push({key:'rider-mesh',id:body,texture:riderKit.atlas,stream:true,level:levelBike,surfaces:body,keepPortrait:!touchGraphics,
          opacity:riderMix*(.22+.22*measurementCameraMix),
          sweep:bottom-190+(top-bottom+380)*easeTubeMotion(riderReveal)});
      }else models.push({key:meshPack?'rider-hologram':'rider',id:body,texture:riderKit.atlas,stream:true,level:levelBike,
        cinema:riderScene&&!document.body.hasAttribute('data-neutral-rider'),
        windStrength:windView?(windPaused?0:Math.sqrt(windSpeed.valueAsNumber/30)):undefined,
        crosswind:windView?Math.sin(radians(windYaw.valueAsNumber)):0,
        opacity:meshPack?.32:packRiderStyle?1:riderMix*easeTubeMotion(riderReveal),
        surfaces:meshPack?body.filter(face=>dot(levelBikeNormal(face.normal),forward)>.02)
          .map(face=>({...face,color:bagFitTone,tints:null})):body});
    }
    for(const bag of mounted){
      if(!bag.faces.length)continue;
      const arriving=arrivalProgress<1&&bag.style===arrival.style;
      const lift=arriving&&arrival.reveal?(1-arrivalSettle)*13:0;
      let sheen=null;
      if(arriving&&arrivalProgress>0){
        // Match the screen-space glimmer even when the camera orbits the bag.
        let min=Infinity,max=-Infinity;
        for(const point of bagFitCorners(bag.faces)){
          const [x,y]=project(point);
          const station=x+.21*y;
          min=Math.min(min,station);
          max=Math.max(max,station);
        }
        const span=Math.max(1,max-min);
        sheen=[min+span*(1.46*arrivalProgress-.23),Math.max(10,span*(arrival.sheenDelay?.26:.18)),
          Math.sin(Math.PI*arrivalProgress)*(arrival.sheenDelay?.72:.49)];
      }
      models.push({key:'bag-'+bag.style,id:bag.faces,texture:bagArtwork.get(bag.style),sheen,
        surfaces:bag.faces,fabric:true,stream:!bagArtwork.has(bag.style),artwork:bagArtwork,
        level:motion&&bag.faces.some(face=>face.steers)?point=>levelBike(motion.turn(point)):
          lift?point=>levelBike(add(point,vec(0,lift))):levelBike});
    }
    liveDrawn=drawStudioLayer(ctx,{width,height,dpr,centerX,centerY,scale,pivot,right,up,forward,
      lens:liveLens,moving:!fullResolution,models,lightSweep:bikeLightSweep,
      viewWidth,lights:mainView?bikeLightSetup(frame,state,levelBike,motion):null});
  }
  if(mainView)target.dataset.renderer=liveDrawn?'live':'canvas';
  if(!liveDrawn){
  // WebGL can disappear between mesh preparation and the draw.
  for(const bag of mounted)if(bag.faces.instanceRods)bag.faces=mountedBagFaces(frame,bag.config);
  const appearing=arrivingFaces?new Set(arrivingFaces):null;
  for(const face of sceneFaces()){
    const {points,fill,brazeNormal,anodized,brushed,part,stressTube,crankPivot,pedalPivot,
      drivePivot,driveRatio=1,chainLink,wheelPivot,cargoLabel,steers,artwork,packFabric,cordura,ripstop,bagFlex}=face;
    const arriving=appearing?.has(face);
    const transform=transforms?.get(part);
    const pivot=crankPivot??drivePivot??wheelPivot;
    const spin=pedalAngle&&pivot?(wheelPivot?wheelAngle(wheelPivot):pedalAngle*driveRatio):0;
    const pedalShift=spin&&pedalPivot?sub(rotateRiderCrank(pedalPivot,pivot,spin),pedalPivot):null;
    const moveLink=pedalAngle&&chainLink?chainTransform(chainLink):null;
    const steering=motion&&steers;
    const projectPart=steering?projectSteered:project;
    const projectFlex=bagFlex&&bagPulse?point=>projectPart(bagFlex(point,bagPulse)):projectPart;
    const partNormal=steering?normal=>levelBikeNormal(motion.rotation(normal)):levelBikeNormal;
    const p=moveLink?points.map(point=>project(moveLink(point))):
      spin?points.map(point=>projectPart(pedalShift?add(point,pedalShift):rotateRiderCrank(point,pivot,spin))):
      transform?points.map(point=>projectWorld(transform.point(frame.level(point)))):
      points.map(revealProjectors.get(part)??(arriving&&bagArrival.reveal
        ?point=>projectFlex(add(point,vec(0,(1-arrivalSettle)*13,0)))
        :projectFlex));
    if(movingView&&face.tubeWall){
      const [a,b,c,d]=p;
      if((c[0]-a[0])*(d[1]-b[1])>(c[1]-a[1])*(d[0]-b[0]))continue;
    }
    let outside=15,depth=0;
    for(const [x,y,z] of p){
      outside&=(x< -2?1:0)|(x>width+2?2:0)|(y< -2?4:0)|(y>height+2?8:0);
      depth+=z;
    }
    if(outside)continue;
    let surface=fill;
    if(packFabric){
      if(!fabricGradients.has(packFabric)){
        const [a,b]=packFabric.axis.map(projectFlex);
        let gradient=null;
        if(Math.hypot(b[0]-a[0],b[1]-a[1])>1){
          gradient=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
          packFabric.colors.forEach(([station,rgb])=>gradient.addColorStop(station,`rgb(${rgb.join(',')})`));
        }
        fabricGradients.set(packFabric,gradient);
      }
      surface=fabricGradients.get(packFabric)??fill;
    }
    if(brazeNormal)surface=brazeFill(levelBikeNormal(brazeNormal),keyLight,halfVector,brazeFinish);
    if(brushed){
      const normal=transform?transform.rotate(frame.level(brushed.normal)):partNormal(brushed.normal);
      const axis=transform?transform.rotate(frame.level(brushed.axis)):partNormal(brushed.axis);
      const heat=stressResults&&stressTube?tubeStressColor(stressResults,stressTube,points):null;
      const tint=heat??(brushed.flip?mix(brushed.flip.base,brushed.flip.accent,(1-Math.abs(dot(normal,forward)))**.48):brushed.base);
      surface=brushedMetalFill(normal,axis,tint,brushed.metal,keyLight,halfVector,sideHalf,Math.abs(lightOrbit));
    }
    if(anodized){
      const center=mul(points.reduce((sum,point)=>add(sum,point),vec(0,0)),1/points.length);
      surface=anodizedFill(partNormal(anodized.normal),anodized.base,keyLight,halfVector,sideHalf,levelBike(steering?motion.turn(center):center));
    }
    let contactShade=0;
    if((contactShadows.length||bikeBagShadows.length)&&!wheelPivot&&!chainLink){
      const midpoint=mix(points[0],points[Math.floor(points.length/2)],.5);
      const receiver=pedalShift?add(midpoint,pedalShift):spin?rotateRiderCrank(midpoint,pivot,spin):midpoint;
      const castShade=brushed||brazeNormal?riderLegShade(receiver):0;
      const bagShade=bikeBagShadows.length?mountShade(receiver,bikeBagShadows,Boolean(steers)):0;
      contactShade=Math.round(Math.max(riderContactShade(receiver),castShade,bagShade)*64)/64;
    }
    const label=cargoLabel&&dot(levelBikeNormal(cargoLabel.normal),forward)>.10?cargoLabel.kind:null;
    if(arriving)for(const [x,y] of p){
      arrivalLeft=Math.min(arrivalLeft,x);
      arrivalRight=Math.max(arrivalRight,x);
      arrivalTop=Math.min(arrivalTop,y);
      arrivalBottom=Math.max(arrivalBottom,y);
    }
    if(face.receiverCenter)depth=projectPart(face.receiverCenter)[2]*p.length;
    if(face.computerDisplay){
      if(dot(partNormal(face.surfaceNormal),forward)<=0)continue;
      depth=projectPart(face.computerDisplay)[2]*p.length;
    }
    items.push({p,fill:surface,contactShade,depth:depth/p.length,label,artwork,cordura,ripstop,arriving});
  }
  for(const {a,b,color,wheelPivot} of edges){
    const spin=pedalAngle&&wheelPivot?wheelAngle(wheelPivot):0;
    const projectEdge=motion&&wheelPivot===frame.front?projectSteered:project;
    const p=spin?[projectEdge(rotateRiderCrank(a,wheelPivot,spin)),projectEdge(rotateRiderCrank(b,wheelPivot,spin))]:
      [projectEdge(a),projectEdge(b)];
    items.push({p,color,depth:(p[0][2]+p[1][2])/2});
  }
  }
  const riderOpacity=motion?0:windView?.72:quietPackFit?.56:backpack&&fitView?1:riderMix*((fitView?.34:.18)+.22*measurementCameraMix);
  let riderLeft=Infinity,riderTop=Infinity,riderRight=-Infinity,riderBottom=-Infinity;
  if(!liveDrawn&&motionShoes&&!riderOpacity){
    for(const {mesh} of motionShoes)for(const {points,normal,color} of mesh){
      const p=points.map(project);
      const light=.68+.32*Math.abs(dot(levelBikeNormal(normal),keyLight));
      items.push({p,fill:`rgb(${color.map(channel=>Math.round(channel*light)).join(' ')})`,depth:p.reduce((sum,point)=>sum+point[2],0)/p.length});
    }
  }
  if(rider&&riderOpacity>0&&!(liveDrawn&&litRider)){
    for(const person of stoker?[rider,stoker]:[rider])for(const {points,normal,color} of
      (person===rider&&fitMannequin?fitMannequin.surfaces:riderMesh(person,false,person===stoker,meshView))){
      const surfaceNormal=levelBikeNormal(normal);
      const incidence=dot(surfaceNormal,forward);
      if(quietPackFit&&incidence<.02)continue;
      const facing=Math.abs(incidence);
      const p=points.map(project);
      for(const [x,y] of p){
        riderLeft=Math.min(x,riderLeft);riderTop=Math.min(y,riderTop);
        riderRight=Math.max(x,riderRight);riderBottom=Math.max(y,riderBottom);
      }
      // Keep the mesh quiet, with lavender gathering along the silhouette.
      const rawLight=.70+.22*Math.max(0,dot(surfaceNormal,keyLight)*(incidence<0?-1:1));
      const daylight=packRiderStyle?.78+(rawLight-.78)*.38:rawLight;
      const rim=(1-clamp(facing,0,1))**3*(packRiderStyle?.32:1);
      const farSide=clamp(-points[0][2]*forward[2]/(rider.height*.11),0,1);
      const tone=(.87+.13*(color[0]+color[1]+color[2])/765)*(1-.16*farSide);
      const harnessShade=riderBagShadows.length&&person===rider?
        mountShade(mul(add(add(points[0],points[1]),points[2]),1/3),riderBagShadows):0;
      const tint=quietPackFit?bagFitTone.map(channel=>channel*(.48+.56*rawLight)+15*rim):fitView?mix(color,[202,179,236],.38)
        .map((channel,i)=>Math.min(255,channel*(daylight+.11)*(1-.13*farSide)+[23,16,38][i]*rim)):
        [(207*daylight+27*rim)*tone,(202*daylight+17*rim)*tone,(221*daylight+48*rim)*tone];
      const fill=`rgb(${tint.map(channel=>Math.round(channel*(1-harnessShade*.24))).join(' ')})`;
      const meshEdge=fitView||quietPackFit?null:`rgb(${mix(tint,[234,205,255],.46+.14*rim).map(channel=>Math.round(channel)).join(' ')})`;
      items.push({p,fill:quietPackFit?'#8ccbd514':fill,meshEdge:quietPackFit?'#9ee1e67d':meshEdge,
        isRider:true,depth:p.reduce((sum,point)=>sum+point[2],0)/p.length});
    }
  }
  items.sort((a,b)=>a.depth-b.depth);
  const seamWidth=settled?Math.max(.25,1.15/dpr):.6;
  const layerLeft=Math.max(0,Math.floor((riderLeft-2)*dpr));
  const layerTop=Math.max(0,Math.floor((riderTop-2)*dpr));
  const layerWidth=Math.min(pixelWidth,Math.ceil((riderRight+2)*dpr))-layerLeft;
  const layerHeight=Math.min(pixelHeight,Math.ceil((riderBottom+2)*dpr))-layerTop;
  let layerContext;
  if(layerWidth>0&&layerHeight>0){
    riderLayer??=document.createElement('canvas');
    // Leave room for small motion between frames without reallocating the canvas.
    if(riderLayer.width<layerWidth)riderLayer.width=Math.ceil(layerWidth/128)*128;
    if(riderLayer.height<layerHeight)riderLayer.height=Math.ceil(layerHeight/128)*128;
    layerContext=riderLayer.getContext('2d');
    layerContext.setTransform(1,0,0,1,0,0);
    layerContext.clearRect(0,0,riderLayer.width,riderLayer.height);
    layerContext.setTransform(dpr,0,0,dpr,-layerLeft,-layerTop);
  }
  function drawSurface(context,{p,fill,color,meshEdge}){
    context.beginPath();
    context.moveTo(p[0][0],p[0][1]);
    for(let i=1;i<p.length;i++)context.lineTo(p[i][0],p[i][1]);
    if(!color){
      context.closePath();
      context.fillStyle=fill;
      context.fill();
    }
    context.strokeStyle=color??meshEdge??fill;
    context.lineWidth=color?1:meshEdge?Math.max(.58,.9/dpr):seamWidth;
    context.stroke();
    context.lineWidth=1;
  }
  let bagSheen;
  if(arrivalRight-arrivalLeft>1){
    const span=arrivalRight-arrivalLeft;
    const sweep=arrivalLeft+span*(-.23+arrivalProgress*1.46);
    const edge=Math.max(10,span*(arrival.sheenDelay ? .26 : .18));
    const centerY=(arrivalTop+arrivalBottom)/2;
    const strength=Math.sin(Math.PI*arrivalProgress);
    bagSheen=ctx.createLinearGradient(sweep-edge,centerY-edge*.21,sweep+edge,centerY+edge*.21);
    bagSheen.addColorStop(0,'rgba(226,218,255,0)');
    bagSheen.addColorStop(.40,`rgba(226,218,255,${.19*strength})`);
    bagSheen.addColorStop(.53,`rgba(255,247,231,${(arrival.sheenDelay ? .72 : .49)*strength})`);
    bagSheen.addColorStop(.67,`rgba(242,232,255,${.20*strength})`);
    bagSheen.addColorStop(1,'rgba(226,218,255,0)');
  }
  let hasRiderPixels=false;
  for(const item of items){
    if(item.isRider){
      if(layerContext){
        layerContext.globalCompositeOperation='source-over';
        drawSurface(layerContext,item);
        hasRiderPixels=true;
      }
      continue;
    }
    if(item.arriving&&bagArrival.reveal)ctx.globalAlpha=arrivalSettle;
    drawSurface(ctx,item);
    if(item.cordura)drawCordura(ctx,scale);
    if(item.ripstop)drawRipstop(ctx,scale);
    if(item.artwork)drawBagArtwork(ctx,item.p,item.artwork);
    if(item.label)drawMarcCargoLabel(ctx,item.p,item.label);
    if(item.contactShade){
      ctx.fillStyle=`rgba(10,8,18,${item.contactShade})`;
      ctx.fill();
    }
    if(item.arriving){
      if(bagSheen){
        ctx.beginPath();
        ctx.moveTo(item.p[0][0],item.p[0][1]);
        for(let i=1;i<item.p.length;i++)ctx.lineTo(item.p[i][0],item.p[i][1]);
        ctx.closePath();
        ctx.fillStyle=bagSheen;
        ctx.fill();
      }
      ctx.globalAlpha=1;
    }
    if(!hasRiderPixels)continue;
    const {p}=item;
    if(p.every(([x])=>x<riderLeft-2)||p.every(([x])=>x>riderRight+2)||
      p.every(([,y])=>y<riderTop-2)||p.every(([,y])=>y>riderBottom+2))continue;
    // The same depth order lets closer bike parts cut through the ghost layer.
    layerContext.globalCompositeOperation='destination-out';
    drawSurface(layerContext,item);
  }
  if(hasRiderPixels){
    if(riderReveal<1){
      // Sweep a soft edge upward through the model in screen space.
      const span=Math.max(1,(riderBottom-riderTop)*dpr);
      const feather=span*.24;
      const edge=riderBottom*dpr-layerTop+feather-
        (span+2*feather)*easeTubeMotion(riderReveal);
      layerContext.setTransform(1,0,0,1,0,0);
      layerContext.globalCompositeOperation='destination-in';
      const fade=layerContext.createLinearGradient(0,edge-feather,0,edge+feather);
      fade.addColorStop(0,'transparent');
      fade.addColorStop(1,'white');
      layerContext.fillStyle=fade;
      layerContext.fillRect(0,0,layerWidth,layerHeight);
    }
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=riderOpacity;
    ctx.drawImage(riderLayer,0,0,layerWidth,layerHeight,layerLeft,layerTop,layerWidth,layerHeight);
    ctx.restore();
  }
  if(!preview&&tubesExploded){
    if(tubeReveal||lineupAnimation)return;
    const occupied=[];
    if(showGuides&&!compactView&&!lineupActive&&!frame.isUnicycle&&!frame.isTall&&!frame.isCompactCycle){
      drawGeometryGuides(project,line,viewWidth,height-bottom,occupied);
    }
    const showNames=!compactView||showMobileExplodedNames;
    const showSizes=compactView?showMobileExplodedSizes:showExplodedLengths;
    const readouts=[
      ...(showJointMarks?explodedJointReadouts():[]),
      ...explodedTubeLengths.flatMap(({anchor,rows,part})=>{
        const [[name,length],...dimensions]=rows;
        if(!showNames&&(!showSizes||!length))return [];
        const firstRow=[showNames?name:'Length',showSizes?length:''];
        return [{anchor,part,rows:showSizes?[firstRow,...dimensions]:[firstRow]}];
      }),
      ...(showMiterAngles?explodedMiterAngles:[])
    ];
    if(readouts.length){
      const mapped=transforms?readouts.map(readout=>{
        const transform=transforms.get(readout.part);
        const position=point=>transform?transform.point(frame.level(point)):frame.level(point);
        return {...readout,anchor:position(readout.anchor),outline:readout.outline?.map(position)};
      }):readouts;
      drawTubeReadouts(mapped,transforms?projectWorld:project,line,viewWidth,height-bottom,occupied);
    }
    return;
  }
  if(preview&&!previewSize)return;
  const drawDecals=(layer,areas)=>{
    drawFrameLogo(project,forward,scale,layer,frame,model?.preset,areas);
    if(!tubesExploded)drawRiderNameDecal(model?model.riderName:paint.riderName,model?model.riderFlag:paint.riderFlag,frame,project,forward,scale,layer,areas);
  };
  const bagOccluders=mounted.filter(bag=>bag.faces.length&&['frame','top'].includes(bag.style));
  if(bagOccluders.length)drawBagOccludedDecals(ctx,bagOccluders,project,drawDecals);
  else drawDecals(ctx);
  if(canPose&&poseMode)displayPose(poseAPI.controls(rider,project,riderContact.stationary?null:riderContact.crank),
    {...poseEdits,crank:lastCrank});
  if(mainView&&frameDragEnabled&&!frameDragToggle.hidden)drawFrameDragTargets(frame,project,ctx,viewWidth);
  if(windView)return;
  if(photo||previewSize)return;
  if(mainView&&!axle&&!motion)drawFrameBaseline(ctx,frame,projectWorld);
  const occupied=[];
  if(!motion&&showGuides&&!compactView&&!frame.isUnicycle&&!frame.isTall&&!frame.isCompactCycle)drawGeometryGuides(project,line,viewWidth,height-bottom,occupied);
  if(!motion&&showTubeLengths){
    const labels=frame.tubeLengths.map(({label,anchor,value,mirror})=>({
      anchor:mirror&&forward[2]<0?vec(anchor[0],anchor[1],-anchor[2]):anchor,
      rows:[[label.replace(' (each)',''),value]]
    }));
    drawTubeReadouts(labels,project,line,viewWidth,height-bottom,occupied);
  }
  if(!motion&&showTubeAngles)drawTubeReadouts(frame.tubeAngles,project,line,viewWidth,height-bottom,occupied);
  if(!motion&&!windView&&rider&&riderGeometryOpacity>0){
    ctx.save();
    ctx.globalAlpha*=riderGeometryOpacity;
    const side=rider.sides[!fitReference&&forward[2]<0?0:1];
    drawRiderGeometry(rider,side,project,line,viewWidth,height-bottom,occupied,fitReference);
    ctx.restore();
  }
  if(!motion&&!windView&&!previewTrick&&rider&&showRiderContacts){
    drawRiderContactGuides(riderContact,frame.level,project,line,viewWidth,height-bottom,occupied);
  }
  if(motion){
    const results=motionClearanceResults(frame,motion,pedalAngle,motionShoes);
    const visibleSide=dot(forward,motion.roll(vec(0,0,1)))>=0?1:-1;
    showMotionClearance(results,projectWorld,line,ctx,viewWidth,height-bottom,occupied);
    drawToePaths(frame,motion,pedalAngle,rider,visibleSide,projectWorld,line,ctx,viewWidth,height-bottom,occupied);
    recordMotionSweep(results,rider.height);
  }
  const clearance=motion?null:frame.rearClearances?.[rearClearanceSelection];
  if(clearance){
    const [x,y]=project(clearance.anchor);
    ctx.save();
    ctx.beginPath();ctx.arc(x,y,8,0,2*Math.PI);
    ctx.fillStyle='#17191b';ctx.fill();
    ctx.strokeStyle=clearance.gap<-.05?'#ffc08f':accent;
    ctx.lineWidth=2;ctx.stroke();
    ctx.restore();
    drawTubeReadouts([{anchor:clearance.anchor,rows:[[clearance.label,''],['Closest',rearClearanceValue(clearance.gap)]]}],
      project,line,viewWidth,height-bottom,occupied);
  }
}
function schedule(){
  if(pending||renderingPresetThumbnail||tubeReveal)return;
  pending=true;
  requestAnimationFrame(()=>{
    // Build the latest slider value before painting, in this same frame.
    // Keep pending set during rebuild so its schedule() cannot queue a second draw.
    try{
      if(editorUpdateQueued)previewEditorChange();
      flushBagSlider();
    }finally{
      pending=false;
    }
    if(tubeReveal||lightingStudio)return;
    render();
    if(document.documentElement.dataset.bikeStartup==='bike')advanceStudioStartup();
    else if(!$('#firstBikePoster').hidden)$('#firstBikePoster').hidden=$('#firstBikeHint').hidden=true;
  });
}
function setView(name){
  riderGeometryCamera=false;
  riderGeometryPerspective=null;
  activeView=name;
  $('#cameraView').value=name;
  schedule();
}
const cameraViews={Orbit:[.24,.30],Side:[0,0],Top:[0,Math.PI/2],Front:[Math.PI/2,0],Rear:[-Math.PI/2,0]};
function orient(name){
  [yaw,pitch]=cameraViews[name];
  setView(name);
}
function cameraInteraction(){
  cameraMoving=true;
  clearTimeout(cameraSettleTimer);
  cameraSettleTimer=setTimeout(()=>{
    cameraMoving=false;
    schedule();
  },140);
}
function changeZoom(factor){
  const next=clamp(zoom*factor,.45,4);
  if(next===zoom)return;
  zoom=next;
  cameraInteraction();
  schedule();
}
let remixOriginal=null;
function bikeSnapshot(){
  return {...state,bikePreset:activeBikePreset,currentBike,paint,environment};
}
function saveConfiguration(){
  if(remixOriginal)return;
  try{localStorage.setItem('locklug-v03',JSON.stringify(bikeSnapshot()));}catch{}
}
const environmentButtons=new Map();
for(const [key,{label,background}] of Object.entries(environments)){
  const button=document.createElement('button');
  button.type='button';
  const swatch=document.createElement('span');
  swatch.className='environment-swatch';
  swatch.style.background=key==='gallery'?background.replace(galleryImage,gallerySwatch):background;
  swatch.setAttribute('aria-hidden','true');
  button.append(swatch,label);
  environmentButtons.set(key,button);
  $('#environmentChoices').append(button);
  button.onclick=()=>{
    environment=key;
    syncEnvironment();
    saveConfiguration();
    schedule();
  };
}
function syncEnvironment(){
  const {background,edge,scene}=environments[environment];
  const viewer=$('.viewer');
  viewer.toggleAttribute('data-scene',Boolean(scene));
  viewer.toggleAttribute('data-studio',environment==='studio');
  if(environment==='studio')viewer.style.removeProperty('--environment-background');
  else viewer.style.setProperty('--environment-background',background);
  const pageBackground=scene
    ? `linear-gradient(${edge},transparent 29%,${edge}d9 75%,${edge}),${background}`
    : `${background},${edge}`;
  document.documentElement.style.setProperty('--page-environment',environment==='studio'?background:pageBackground);
  $('meta[name="theme-color"]').content=edge;
  for(const [key,button] of environmentButtons){
    button.setAttribute('aria-pressed',String(key===environment));
  }
}
syncEnvironment();
const downloadBikePhoto=$('#downloadBikePhoto'),bikePhotoDialog=$('#bikePhotoDialog');
const bikePhotoStatus=$('#bikePhotoStatus'),bikePhotoPreview=$('#bikePhotoPreview');
const bikePhotoProgress=$('#bikePhotoProgress');
function setBikePhotoProgress(label){
  bikePhotoProgress.hidden=!label;
  bikePhotoProgress.textContent=label??'';
}
const saveBikePhoto=$('#saveBikePhoto'),shareBikePhoto=$('#shareBikePhoto');
const generateRealViewAI=$('#generateRealViewAI'),studioPhotoRaytrace=$('#studioPhotoRaytrace');
const realViewAIAllowance=$('#realViewAIAllowance');
const realViewAIEndpoint=document.querySelector('meta[name="locklug-real-view-ai-endpoint"]').content.trim();
function validRealViewAIEndpoint(){
  try{
    const endpoint=new URL(realViewAIEndpoint);
    return endpoint.protocol==='https:'&&!endpoint.username&&!endpoint.password&&endpoint.pathname==='/api/studio/real-view-ai';
  }catch{return false;}
}
function syncRealViewControls(realView,aiView=false){
  $('#bikePhotoTitle').textContent=aiView?'Render View AI':realView?'Studio Photo':'Share your bike';
  saveBikePhoto.textContent=aiView?'Download AI render':realView?'Download studio photo':'Download high-res PNG';
  bikePhotoDialog.toggleAttribute('data-real-view',realView&&!aiView);
  studioPhotoRaytrace.hidden=!realView||aiView;
  studioPhotoRaytrace.setAttribute('aria-pressed',String(Boolean(bikePhotoExport?.raytrace)));
  generateRealViewAI.hidden=$('#realViewAIInfo').hidden=realViewAIAllowance.hidden=!aiView;
  generateRealViewAI.disabled=!validRealViewAIEndpoint()||Boolean(bikePhotoExport?.aiLimitReached);
}
function showRealViewAIAllowance(request,{remaining,limit,paused}){
  request.aiLimitReached=paused||remaining===0;
  realViewAIAllowance.textContent=paused
    ?'AI rendering is paused for the rest of this month.'
    :remaining+' of '+limit+' AI renders left this week. Resets Monday at 00:00 UTC.';
  generateRealViewAI.disabled=request.aiLimitReached||request.aiPending;
}
async function refreshRealViewAIAllowance(request){
  const current=()=>bikePhotoExport===request&&bikePhotoDialog.open;
  if(!current()||!validRealViewAIEndpoint())return;
  if(!studioAccount?.user){
    realViewAIAllowance.textContent='Sign in to check your weekly allowance.';
    return;
  }
  realViewAIAllowance.textContent='Checking your weekly allowance…';
  try{
    const firebase=await loadStudioFirebase();
    const token=await firebase.realViewAIToken();
    if(!current())return;
    const response=await fetch(realViewAIEndpoint,{headers:{Authorization:'Bearer '+token},cache:'no-store'});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Your weekly allowance could not be loaded.');
    if(current())showRealViewAIAllowance(request,result);
  }catch(error){
    if(current())realViewAIAllowance.textContent=error.message;
  }
}
function realViewModel(interactive=false){
  const frame=geometry;
  const surfaces=tubesExploded||(interactive&&tabletGraphics)?faces:settledJointFaces(false);
  const bags=bagMounted?Object.values(studioBags).flatMap(config=>mountedBagFaces(frame,config)):[];
  const spokes=[];
  for(const segment of segments){
    if(!segment.wheelPivot)continue;
    const previous=spokes.at(-1);
    if(previous&&previous.pivot===segment.wheelPivot&&Math.hypot(...sub(previous.b,segment.a))<.001){
      previous.b=segment.b;
    }else spokes.push({a:segment.a,b:segment.b,pivot:segment.wheelPivot});
  }
  const logoTube=frame.isUnicycle?frame.stem:frame.isVelocino?frame.topTube:(frame.logoTube??frame.downTube);
  const label=({leMarc:'Le Marc',chatgpt:'GPT',trike:'MANANG'})[activeBikePreset]??'TANO';
  const darkPaint=paint.finish!=='raw'&&Number.parseInt(paint.base.slice(1,3),16)+Number.parseInt(paint.base.slice(3,5),16)+Number.parseInt(paint.base.slice(5,7),16)<330;
  const wordmark=logoTube&&!tubesExploded?{tube:logoTube,label,draw:label==='TANO'?drawTubeWordmark:null,ink:label!=='TANO'&&darkPaint?'#edeae2':'#111215',
    start:frame.isUnicycle?.51:frame.isVelocino?.63:.40,end:frame.isUnicycle?.96:.93}:null;
  return {surfaces:bags.length?surfaces.concat(bags):surfaces,wordmark,
    lights:state.bikeLights?bikeLightSetup(frame,state,frame.level):null,
    level:frame.level,floor:frame.contactY,metalColor:frameMetals[state.frameMaterial].body,
    paintMaterials:new Set([paintSheen,candySheen,flakeSheen,brushSheen]),artwork:bagArtwork,spokes};
}
function drawRealViewBackground(ctx,width,height){
  const backdrop=ctx.createLinearGradient(0,0,0,height);
  backdrop.addColorStop(0,'#181718');
  backdrop.addColorStop(.63,'#262426');
  backdrop.addColorStop(1,'#46403d');
  ctx.fillStyle=backdrop;
  ctx.fillRect(0,0,width,height);
  const pool=ctx.createRadialGradient(width*.46,height*.42,0,width*.46,height*.42,width*.58);
  pool.addColorStop(0,'#e7ddd02d');
  pool.addColorStop(.58,'#e7ddd00b');
  pool.addColorStop(1,'#05050655');
  ctx.fillStyle=pool;
  ctx.fillRect(0,0,width,height);
}
function bikePhotoOptions(request,camera=request.camera){
  return {camera,realView:request.realView,drawBackground:request.realView?drawRealViewBackground:request.drawBackground};
}
const bikePhotoCaption=$('#bikePhotoCaption');
let bikePhotoExport,lastBikePhoto,citySprintEntry;
async function openBikePhotoShare(trigger,realView=false,aiView=false){
  if(bikePhotoDialog.open)return;
  const initial={yaw:realView?radians(aiView?-8:-17):yaw,pitch:realView?radians(aiView?6:9):pitch,zoom:1,panX:0,panY:0,perspective:realView||activeView==='Orbit'};
  const request={initial,camera:{...initial},realView,aiView,revision:0};
  syncRealViewControls(realView,aiView);
  setBikePhotoProgress(realView&&!aiView?'Preparing render…':null);
  bikePhotoExport=request;
  const bikeName=selectedBikeName();
  request.caption=bikePhotoCaption.value=`I designed this ${bikeName} in TANO LOCKLUG Studio. What would you change? #TANOLockLug`;
  bikePhotoCaption.hidden=true;
  syncBikePhotoCamera(request.camera);
  saveBikePhoto.disabled=shareBikePhoto.disabled=true;
  shareBikePhoto.hidden=typeof navigator.share!=='function';
  bikePhotoStatus.textContent='Preparing your 4096 × 3072 photo…';
  $('#shareStudioLink').hidden=location.protocol==='file:';
  realViewAIAllowance.textContent='';
  openStudioDialog(bikePhotoDialog,trigger,$('#closeBikePhoto'));
  if(aiView)refreshRealViewAIAllowance(request);
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  if(bikePhotoExport!==request)return;
  const {edge,grid,scene}=environments[environment];
  let gallery;
  if(scene){
    gallery=new Image();
    gallery.src=galleryImage;
    try{await gallery.decode();}catch{gallery=null;}
  }
  if(bikePhotoExport!==request||!bikePhotoDialog.open)return;
  request.drawBackground=(ctx,width,height)=>{
    ctx.fillStyle=edge;
    ctx.fillRect(0,0,width,height);
    if(gallery){
      const scale=Math.max(width/gallery.width,height/gallery.height);
      const w=gallery.width*scale,h=gallery.height*scale;
      ctx.drawImage(gallery,(width-w)/2,(height-h)*.64,w,h);
    }
    const light=ctx.createRadialGradient(width*.45,height*.46,0,width*.45,height*.46,width*.68);
    light.addColorStop(0,scene?'#0000':`rgba(${grid},.23)`);
    light.addColorStop(1,edge);
    ctx.fillStyle=light;
    ctx.fillRect(0,0,width,height);
  };
  request.name=bikeName.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  updateBikePhoto();
}
function blendRealViewEdges(){
  const ctx=bikePhotoPreview.getContext('2d'),{width,height}=bikePhotoPreview;
  function edge(y){
    const colors=[.24,.5,.76].map(t=>ctx.getImageData(Math.floor(width*t),y,1,1).data);
    return 'rgb('+[0,1,2].map(i=>Math.round(colors.reduce((sum,p)=>sum+p[i],0)/colors.length)).join(',')+')';
  }
  const stage=bikePhotoPreview.parentElement;
  stage.style.setProperty('--photo-edge-top',edge(0));
  stage.style.setProperty('--photo-edge-bottom',edge(height-1));
}
function updateBikePhoto(){
  const request=bikePhotoExport;
  if(!request?.drawBackground)return;
  if(request.aiPending)return;
  const revision=++request.revision;
  saveBikePhoto.disabled=shareBikePhoto.disabled=true;
  request.renderAbort?.abort();
  syncRealViewControls(request.realView,request.aiView);
  setBikePhotoProgress(request.realView&&!request.aiView?'Preparing render…':null);
  if(request.aiView){
    if(request.url)URL.revokeObjectURL(request.url);
    request.url=request.file=undefined;
    bikePhotoStatus.textContent=validRealViewAIEndpoint()?'Set your framing, then choose Generate Render View AI.':'Render View AI is offline. Local Render View is free.';
  }else{
    bikePhotoStatus.textContent=request.realView?'This is the framing preview. Rendering the photo now…':'Preparing your 4096 × 3072 photo…';
  }
  cancelAnimationFrame(request.previewFrame);
  clearTimeout(request.exportTimer);
  request.previewFrame=requestAnimationFrame(()=>{
    if(bikePhotoExport!==request||!bikePhotoDialog.open)return;
    render(null,{target:bikePhotoPreview,...bikePhotoOptions(request),draft:true});
    brandBikePhoto(bikePhotoPreview);
    if(request.realView)blendRealViewEdges();
  });
  if(!request.aiView)request.exportTimer=setTimeout(()=>prepareBikePhoto(request,revision),240);
}
studioPhotoRaytrace.onclick=()=>{
  if(!bikePhotoExport?.realView||bikePhotoExport.aiView)return;
  bikePhotoExport.raytrace=!bikePhotoExport.raytrace;
  updateBikePhoto();
};
function brandBikePhoto(target){
  const photoContext=target.getContext('2d');
  photoContext.save();
  photoContext.resetTransform();
  const unit=target.width/1024;
  photoContext.scale(unit,unit);
  photoContext.font='italic 900 52px "Arial Black", system-ui, sans-serif';
  photoContext.textAlign='left';
  photoContext.textBaseline='bottom';
  photoContext.fillStyle='#f5f7f3';
  photoContext.shadowColor='#0a1110cc';
  photoContext.shadowBlur=6*unit;
  photoContext.shadowOffsetY=2*unit;
  photoContext.fillText('TANO',34,target.height/unit-27);
  photoContext.restore();
}
async function prepareBikePhoto(request,revision){
  if(bikePhotoExport!==request||!bikePhotoDialog.open)return;
  try{
    const camera={...request.camera};
    const key=JSON.stringify([activeBikePreset,state,paint,environment,camera,tubesExploded,tubeSeparation,lineupMix]);
    let blob=!request.realView&&lastBikePhoto?.key===key?lastBikePhoto.blob:null;
    let message='',photoRendered=false;
    if(request.realView){
      const run=new AbortController();
      request.renderAbort=run;
      const active=()=>!run.signal.aborted&&bikePhotoExport===request&&bikePhotoDialog.open&&request.revision===revision;
      try{
        const {renderRealView}=await import('./real-view.mjs?v=groupsets-1');
        if(!active())return;
        const result=await renderRealView({
          model:realViewModel(),camera,signal:run.signal,brand:brandBikePhoto,
          quality:request.raytrace?'raytrace':'studio',
          preview:(source,finished)=>{
            if(!active())return;
            const width=finished?source.width:Math.min(source.width,1024);
            const height=Math.round(width*source.height/source.width);
            if(bikePhotoPreview.width!==width||bikePhotoPreview.height!==height){
              bikePhotoPreview.width=width;bikePhotoPreview.height=height;
            }
            const ctx=bikePhotoPreview.getContext('2d');
            ctx.resetTransform();
            ctx.drawImage(source,0,0,bikePhotoPreview.width,bikePhotoPreview.height);
            blendRealViewEdges();
          },
          status:(value,percent)=>{
            if(!active())return;
            bikePhotoStatus.textContent=value;
            const label=value.startsWith('Rendering · ')?'Studio render · '+percent+'%':value;
            setBikePhotoProgress(Number.isFinite(percent)?label:'Preparing render…');
          }
        });
        blob=result.blob;
        photoRendered=true;
      }catch(error){
        if(!active())return;
        console.warn('Render View:',error.stack??error.message);
        message='This browser couldn’t finish the photo. You can download the 3D preview instead.';
        saveBikePhoto.textContent='Download preview PNG';
        render(null,{target:bikePhotoPreview,...bikePhotoOptions(request),draft:true});
      }
    }
    if(!blob){
      const target=document.createElement('canvas');
      const realView=request.realView;
      render(null,{target,...bikePhotoOptions(request,camera)});
      brandBikePhoto(target);
      blob=await new Promise(resolve=>target.toBlob(resolve,'image/png'));
      target.width=target.height=1;
      if(!blob)throw new Error('PNG export failed');
      if(!realView)lastBikePhoto={key,blob};
    }
    if(bikePhotoExport!==request||!bikePhotoDialog.open||request.revision!==revision)return;
    if(request.url)URL.revokeObjectURL(request.url);
    request.file=new File([blob],`tano-${request.name}${request.realView?(photoRendered?'-studio-photo':'-3d-preview'):''}.png`,{type:'image/png'});
    request.url=URL.createObjectURL(blob);
    saveBikePhoto.disabled=false;
    shareBikePhoto.hidden=!navigator.canShare?.({files:[request.file]});
    shareBikePhoto.disabled=false;
    setBikePhotoProgress(null);
    bikePhotoStatus.textContent=photoRendered?'Studio photo ready. Your frame geometry and finish are unchanged.':message;
  }catch{
    if(bikePhotoExport===request&&request.revision===revision){
      setBikePhotoProgress(null);
      bikePhotoStatus.textContent='Couldn’t prepare the photo. Close this window and try again.';
    }
  }
}
const photoYaw=$('#bikePhotoYaw'),photoPitch=$('#bikePhotoPitch'),photoZoom=$('#bikePhotoZoom');
const photoPanX=$('#bikePhotoPanX'),photoPanY=$('#bikePhotoPanY');
function syncBikePhotoCamera(camera){
  photoYaw.value=Math.atan2(Math.sin(camera.yaw),Math.cos(camera.yaw))*180/Math.PI;
  photoPitch.value=camera.pitch*180/Math.PI;
  photoZoom.value=camera.zoom*100;
  photoPanX.value=camera.panX;
  photoPanY.value=camera.panY;
}
for(const [input,key,convert] of [[photoYaw,'yaw',radians],[photoPitch,'pitch',radians],[photoZoom,'zoom',value=>value/100],
  [photoPanX,'panX',Number],[photoPanY,'panY',Number]]){
  input.oninput=()=>{
    if(!bikePhotoExport)return;
    bikePhotoExport.camera[key]=convert(Number(input.value));
    updateBikePhoto();
  };
}
for(const [id,yaw,pitch] of [['bikePhotoSide',0,0],['bikePhotoThreeQuarter',-39,13]]){
  $('#'+id).onclick=()=>{
    if(!bikePhotoExport||bikePhotoExport.aiPending)return;
    Object.assign(bikePhotoExport.camera,{yaw:radians(yaw),pitch:radians(pitch)});
    syncBikePhotoCamera(bikePhotoExport.camera);
    updateBikePhoto();
  };
}
$('#resetBikePhotoCamera').onclick=()=>{
  if(!bikePhotoExport)return;
  bikePhotoExport.camera={...bikePhotoExport.initial};
  syncBikePhotoCamera(bikePhotoExport.camera);
  updateBikePhoto();
};
let bikePhotoDrag;
bikePhotoPreview.onpointerdown=event=>{
  if(!bikePhotoExport||bikePhotoExport.aiPending||!event.isPrimary||event.button!==0)return;
  bikePhotoDrag={id:event.pointerId,x:event.clientX,y:event.clientY};
  bikePhotoPreview.setPointerCapture(event.pointerId);
};
bikePhotoPreview.onpointermove=event=>{
  if(!bikePhotoExport||bikePhotoDrag?.id!==event.pointerId)return;
  const camera=bikePhotoExport.camera;
  const dx=event.clientX-bikePhotoDrag.x,dy=event.clientY-bikePhotoDrag.y;
  bikePhotoDrag={id:event.pointerId,x:event.clientX,y:event.clientY};
  if(event.shiftKey){
    const bounds=bikePhotoPreview.getBoundingClientRect();
    const unit=Math.max(1/1024,Math.min(bounds.width/1024,bounds.height/768));
    camera.panX=clamp(camera.panX+dx/unit,-400,400);
    camera.panY=clamp(camera.panY+dy/unit,-300,300);
  }else{
    camera.yaw-=dx*.012;
    camera.pitch=clamp(camera.pitch+dy*.012,radians(-85),Math.PI/2);
  }
  syncBikePhotoCamera(camera);
  updateBikePhoto();
};
bikePhotoPreview.onlostpointercapture=()=>{bikePhotoDrag=undefined;};
downloadBikePhoto.onclick=()=>openBikePhotoShare(downloadBikePhoto);
async function openStudioPreview(event){
  const trigger=event.currentTarget;
  const {openPreview}=await import('./studio-preview.mjs?v=groupsets-1');
  await openPreview(trigger,()=>{
    if(touchGraphics)studioGPU?.suspend();
    const model=realViewModel(true);
    model.tabletGraphics=tabletGraphics;
    model.phoneGraphics=phoneGraphics||(mobileToolbar.matches&&!tabletGraphics);
    const contact=geometry.riderContact;
    const fromBags=trigger.id==='liveMounted';
    const showRider=fromBags?Boolean(backpackCamera):riderGhostOn;
    const pack=showRider&&bagMounted&&studioBags.backpack;
    if(contact&&showRider&&!tubesExploded){
      const rider=riderSilhouette(contact,0);
      const mannequin=fromBags?bagFitMannequin(rider):null;
      const body=(mannequin?.surfaces??riderMesh(rider,false,false,fromBags||riderDisplayStyle==='mesh')).map(({points,normal,color})=>
        ({points,surfaceNormal:normal,albedo:color,rider:true,hologram:fromBags||riderDisplayStyle==='mesh'}));
      model.surfaces=model.surfaces.concat(body);
      if(pack){
        const upper=mannequin?.torso??scannedRiderUpper(rider,riderKit.shirt,riderKit.skin,riderKit.shorts);
        model.surfaces=model.surfaces.concat(riderBackpackFaces(rider,pack,upper));
      }
    }
    return model;
  });
  schedule();
}
$('#openLiveStudio').onclick=$('#liveMounted').onclick=$('#liveBike').onclick=openStudioPreview;
generateRealViewAI.onclick=async()=>{
  const request=bikePhotoExport;
  if(!request?.aiView||request.aiPending||!validRealViewAIEndpoint())return;
  if(!studioAccount?.user){
    closeStudioDialog(bikePhotoDialog);
    studioPageLinks.find(link=>link.dataset.library==='account').click();
    studioLibraryStatus.textContent='Sign in to use Render View AI. Local Render View is free.';
    return;
  }
  request.aiPending=true;
  const revision=++request.revision;
  const framing=bikePhotoDialog.querySelector('.bike-photo-framing');
  framing.inert=true;
  generateRealViewAI.disabled=saveBikePhoto.disabled=shareBikePhoto.disabled=true;
  request.renderAbort?.abort();
  cancelAnimationFrame(request.previewFrame);
  clearTimeout(request.exportTimer);
  const current=()=>bikePhotoExport===request&&request.revision===revision&&bikePhotoDialog.open;
  const note=value=>{
    if(!current())return;
    setBikePhotoProgress(value);
    bikePhotoStatus.textContent=value;
  };
  let imageURL;
  try{
    note('Checking your account…');
    const firebase=await loadStudioFirebase();
    const token=await firebase.realViewAIToken();
    if(!current())return;
    const target=document.createElement('canvas');
    render(null,{target,...bikePhotoOptions(request),reference:true});
    const reference=await new Promise(resolve=>target.toBlob(resolve,'image/jpeg',.84));
    target.width=target.height=1;
    if(!current())return;
    if(!reference)throw new Error('Could not prepare the reference image.');
    note('Generating Render View AI…');
    const response=await fetch(realViewAIEndpoint,{method:'POST',
      headers:{Authorization:'Bearer '+token,'Content-Type':'image/jpeg'},body:reference});
    const result=await response.json();
    if(!response.ok){
      if(response.status===429&&current())refreshRealViewAIAllowance(request);
      throw new Error(result.error||'Render View AI is temporarily unavailable.');
    }
    if(!current())return;
    const bytes=Uint8Array.from(atob(result.image),character=>character.charCodeAt(0));
    const file=new File([bytes],`tano-${request.name}-real-view-ai.jpg`,{type:'image/jpeg'});
    imageURL=URL.createObjectURL(file);
    const image=new Image();
    image.src=imageURL;
    await image.decode();
    if(!current())return;
    bikePhotoPreview.width=image.naturalWidth;
    bikePhotoPreview.height=image.naturalHeight;
    bikePhotoPreview.getContext('2d').drawImage(image,0,0);
    if(request.url)URL.revokeObjectURL(request.url);
    request.file=file;
    request.url=imageURL;
    imageURL=undefined;
    saveBikePhoto.textContent='Download AI render';
    saveBikePhoto.disabled=false;
    shareBikePhoto.hidden=!navigator.canShare?.({files:[file]});
    shareBikePhoto.disabled=false;
    showRealViewAIAllowance(request,{remaining:result.remaining,limit:5,paused:false});
    bikePhotoStatus.textContent='AI render ready.';
  }catch(error){
    if(current()){
      bikePhotoStatus.textContent=error.message;
      saveBikePhoto.disabled=!request.url;
      shareBikePhoto.disabled=!request.url;
    }
  }finally{
    if(imageURL)URL.revokeObjectURL(imageURL);
    request.aiPending=false;
    if(bikePhotoExport===request){
      framing.inert=false;
      generateRealViewAI.disabled=Boolean(request.aiLimitReached);
      setBikePhotoProgress(null);
    }
  }
};
$('#closeBikePhoto').onclick=()=>closeStudioDialog(bikePhotoDialog);
bikePhotoDialog.addEventListener('cancel',event=>{
  event.preventDefault();
  closeStudioDialog(bikePhotoDialog);
});
bikePhotoDialog.addEventListener('close',()=>{
  if(bikePhotoDialog.open)return;
  const url=bikePhotoExport?.url;
  bikePhotoExport?.renderAbort?.abort();
  cancelAnimationFrame(bikePhotoExport?.previewFrame);
  clearTimeout(bikePhotoExport?.exportTimer);
  bikePhotoExport=undefined;
  generateRealViewAI.disabled=false;
  bikePhotoDialog.querySelector('.bike-photo-framing').inert=false;
  bikePhotoDrag=undefined;
  bikePhotoPreview.width=bikePhotoPreview.width;
  if(url)setTimeout(()=>URL.revokeObjectURL(url),60000);
});
saveBikePhoto.onclick=()=>{
  if(saveBikePhoto.disabled||!bikePhotoExport?.url)return;
  const link=document.createElement('a');
  link.href=bikePhotoExport.url;
  link.download=bikePhotoExport.file.name;
  document.body.append(link);
  link.click();
  link.remove();
  bikePhotoStatus.textContent='Use Copy caption to post your photo or send it to a friend.';
};
shareBikePhoto.onclick=async()=>{
  if(shareBikePhoto.disabled||!bikePhotoExport?.file)return;
  try{
    await navigator.share({files:[bikePhotoExport.file],text:bikePhotoExport.caption});
  }catch(error){
    if(error.name!=='AbortError')bikePhotoStatus.textContent='Download the PNG and attach it to your post or message.';
  }
};
$('#copyBikeCaption').onclick=async()=>{
  if(!bikePhotoExport)return;
  bikePhotoCaption.value=bikePhotoExport.caption;
  bikePhotoCaption.setAttribute('aria-label','Share caption');
  try{
    await navigator.clipboard.writeText(bikePhotoCaption.value);
    bikePhotoStatus.textContent='Caption copied.';
  }catch{
    bikePhotoCaption.hidden=false;
    bikePhotoCaption.focus();
    bikePhotoCaption.select();
  }
};
$('#shareStudioLink').onclick=async()=>{
  const url=location.href.split('#')[0];
  try{
    if(navigator.share)await navigator.share({title:'TANO LOCKLUG Studio',url});
    else{
      await navigator.clipboard.writeText(url);
      bikePhotoStatus.textContent='Studio link copied.';
    }
  }catch(error){
    if(error.name==='AbortError')return;
    bikePhotoCaption.value=url;
    bikePhotoCaption.setAttribute('aria-label','Studio link');
    bikePhotoCaption.hidden=false;
    bikePhotoCaption.focus();
    bikePhotoCaption.select();
  }
};
const paintShop=$('#paintShop'),paintShopToggle=$('#paintShopToggle');
const mobileToolbar=matchMedia('(max-width: 780px)');
// Keep the original buttons and their handlers, but outside scrolling and
// transformed side panels on phones. Restore each heading on wider screens.
const panelHeadings=Array.from(document.querySelectorAll('main>aside .paint-shop-heading'),
  heading=>({heading,home:heading.parentElement}));
function placePanelHeadings(){
  const preview=$('main>section'),active=document.activeElement;
  for(const {heading,home} of panelHeadings){
    const target=mobileToolbar.matches?preview:home;
    if(heading.parentElement===target)continue;
    target.prepend(heading);
    if(heading.contains(active))active.focus({preventScroll:true});
  }
}
placePanelHeadings();
mobileToolbar.addEventListener('change',placePanelHeadings);
function hideMobileLandingAnalysis(){
  if(!mobileToolbar.matches)return;
  if(motionClearanceEnabled)setMotionClearance(false);
  if(riderGhostOn)return;
  if(windEnabled)windToggle.click();
  if(!stressControls.hidden)setFrameStress(false);
}
mobileToolbar.addEventListener('change',hideMobileLandingAnalysis);
const closePaintShop=$('#closePaintShop'),configurationRail=$('aside[aria-labelledby="configurationTitle"]');
const previewOrbitInputs=['pointerdown','wheel','keydown'];
function stopPreviewOrbit(){
  if(!previewOrbit)return;
  clearTimeout(previewOrbit.timer);
  cancelAnimationFrame(previewOrbit.frame);
  previewOrbit=null;
  for(const input of previewOrbitInputs)document.removeEventListener(input,stopPreviewOrbit,true);
  schedule();
}
function playPreviewOrbit(owner,delay=0){
  stopPreviewOrbit();
  if(tubesExploded!==(owner==='explode')||windTunnelVisible()||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const orbit={owner,frame:0,timer:0,start:null,progress:0};
  previewOrbit=orbit;
  for(const input of previewOrbitInputs)document.addEventListener(input,stopPreviewOrbit,{capture:true,passive:true});
  function tick(now){
    if(previewOrbit!==orbit)return;
    if(tubesExploded!==(owner==='explode')||document.hidden){
      stopPreviewOrbit();
      return;
    }
    orbit.start??=now;
    const duration=owner==='paint'||owner==='bags'?2300:1550;
    const t=clamp((now-orbit.start)/duration,0,1);
    const progress=t*t*(3-2*t);
    const step=progress-(orbit.progress??0);
    yaw+=radians(16)*step;
    orbit.progress=progress;
    if(t===1){stopPreviewOrbit();return;}
    schedule();
    orbit.frame=requestAnimationFrame(tick);
  }
  const start=()=>{if(previewOrbit===orbit)orbit.frame=requestAnimationFrame(tick);};
  if(delay)orbit.timer=setTimeout(start,delay);
  else start();
}
function setPaintShopOpen(open){
  if(open&&!bagStudioPanel.hidden)setBagStudioOpen(false);
  if(open===paintShop.hasAttribute('data-open'))return;
  paintShop.toggleAttribute('data-open',open);
  paintShop.inert=!open;
  if(open&&riderFitPanel.hasAttribute('data-open'))closeRiderMeasurements();
  configurationRail.inert=open;
  $('.studio-header-content').inert=open&&mobileToolbar.matches;
  paintShopToggle.setAttribute('aria-expanded',String(open));
  if(open){
    drawPaintThumbnails();
    closePaintShop.focus({preventScroll:true});
    playPreviewOrbit('paint');
  }else if(previewOrbit?.owner==='paint')stopPreviewOrbit();
}
mobileToolbar.addEventListener('change',()=>{
  $('.studio-header-content').inert=mobileToolbar.matches&&paintShop.hasAttribute('data-open');
});
paintShopToggle.onclick=()=>setPaintShopOpen(!paintShop.hasAttribute('data-open'));
function closePaintShopPanel(){
  setPaintShopOpen(false);
  paintShopToggle.focus({preventScroll:true});
}
closePaintShop.onclick=closePaintShopPanel;
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||!paintShop.hasAttribute('data-open')||event.defaultPrevented)return;
  if($('dialog[open]'))return;
  event.preventDefault();
  closePaintShopPanel();
});
const paintBase=$('#paintBase'),paintMiddle=$('#paintMiddle'),paintAccent=$('#paintAccent');
const paintButtons=new Map();
const paintRecipes=[
  ['Polar Lights','aurora','#162651','#23edd1','#cb65ff'],
  ['Solar Flare','prism','#2b123e','#ff6333','#ffd582'],
  ['Night Atlas','topo','#121e29','#121e29','#75dbee'],
  ['Ultraviolet','tripleFade','#391054','#a441dc','#fbb8fd'],
  ['Deep Current','flip','#102c50','#102c50','#26e2a4'],
  ['Molten Copper','candy','#84351c','#84351c','#ffb685']
];
for(const [name,finish,base,middle,accent] of paintRecipes){
  const button=document.createElement('button'),chip=document.createElement('span');
  button.type='button';
  chip.setAttribute('aria-hidden','true');
  chip.style.background=`linear-gradient(115deg,${base},${middle},${accent})`;
  button.append(chip,name);
  button.onclick=()=>{
    for(const key of Object.keys(paintLayoutFields))paint[key]=defaultPaint[key];
    Object.assign(paint,{finish,base,middle,accent});
    commitPaintLayout();
  };
  $('#paintRecipes').append(button);
}
const paintLayoutInputs={};
let paintLayoutPreview=false;
function commitPaintLayout(refreshSwatches=true){
  paintLayoutPreview=false;
  syncPaintShop(refreshSwatches);
  saveConfiguration();
  rebuild();
}
for(const [key,[label,value,min,max,step,unit]] of Object.entries(paintLayoutFields)){
  const row=document.createElement('div'),title=document.createElement('label');
  const slider=document.createElement('input'),output=document.createElement('output');
  row.className='field';
  slider.id='paint-'+key;slider.type='range';
  Object.assign(slider,{min,max,step,value});
  title.textContent=label;title.htmlFor=slider.id;
  output.htmlFor=slider.id;
  paintLayoutInputs[key]={row,slider,output,unit};
  slider.oninput=()=>{
    paint[key]=slider.valueAsNumber;
    output.value=paint[key]+(unit==='mm'?' mm':unit);
    // Tube coordinates stay fixed while the fade or pattern moves. The GPU
    // only needs new uniforms. Rebuild once on release for CPU views and exports.
    if(studioGPU&&!studioGPU.lost&&!tubesExploded){
      paintLayoutPreview=true;
      schedule();
    }else queueEditorChange();
  };
  slider.onchange=()=>commitPaintLayout();
  row.append(title,output,slider);
  $('#paintLayoutFields').append(row);
}
$('#resetPaintLayout').onclick=()=>{
  for(const key of Object.keys(paintLayoutFields))paint[key]=defaultPaint[key];
  commitPaintLayout();
};
const paintThumbnailDrip={
  up:[0,1,0],right:[1,0,0],start:[0,0,0],startHeight:0,rise:0,horizontalSpan:240,
  radius:24,ceiling:24,vertical:false,seed:13
};
for(const [mode,label] of Object.entries(paintModes)){
  const button=document.createElement('button');
  button.type='button';
  const swatch=document.createElement('canvas');
  swatch.width=336;swatch.height=126;
  swatch.setAttribute('aria-hidden','true');
  button.append(swatch,label);
  paintButtons.set(mode,{button,swatch});
  $('#paintFinishChoices').append(button);
  button.onclick=()=>{
    paint.finish=mode;
    syncPaintShop();
    saveConfiguration();
    rebuild();
    schedule();
  };
}
let paintThumbnailKey;
function drawPaintThumbnails(){
  const key=[paint.base,paint.middle,paint.accent,state.frameMaterial,...Object.keys(paintLayoutFields).map(key=>paint[key])].join('/');
  if(key===paintThumbnailKey)return;
  paintThumbnailKey=key;
  const base=paintColor(paint.base),middle=paintColor(paint.middle),accent=paintColor(paint.accent);
  const raw=frameMetals[state.frameMaterial].body;
  // Swatches share the main thread with orbit. Keep each slice short, and
  // only resample finishes that depend on the changed palette or slider.
  const queue=[];
  for(const [mode,item] of paintButtons){
    const fade=mode==='fade'||mode==='tripleFade';
    const pattern=['aurora','topo','prism'].includes(mode);
    const signature=mode==='raw'?String(state.frameMaterial):
      [paint.base,paint.middle,paint.accent,...(fade?[paint.fadeCenter,paint.fadeWidth,paint.fadeAngle]:
        pattern?[paint.patternScale,paint.patternStrength,paint.patternPhase]:[])].join('/');
    if(item.signature!==signature)queue.push({mode,item,signature,fade});
  }
  const detail=new Set(['splatter','drip','flake','cobweb','lace','hammer','pane','flames','marble','topo','pinstripe']);
  let row=0,samples;
  function drawNext(){
    if(key!==paintThumbnailKey||!queue.length)return;
    const until=performance.now()+3;
    do{
      const {mode,item,signature,fade}=queue[0];
      const {width,height}=item.swatch;
      if(!row)samples=new ImageData(width,height);
      const satin=mode==='satin'||mode==='coach';
      const n=detail.has(mode)?2:1;
      // Integrate a 2 × 2 footprint on fine textures before browser scaling.
      const sum=new Float32Array(width*3);
      for(let j=0;j<n;j++){
        const vertical=(.5-(row+(j+.5)/n)/height)*47;
        const angle=.5+Math.asin(vertical/24)/(2*Math.PI);
        const faceDepth=Math.sqrt(24**2-vertical**2);
        const sheen=Math.exp(-((vertical-8)**2)/(satin?135:mode==='candy'||mode==='flip'?20:59));
        const strip=Math.exp(-((vertical-12)**2)/3.4)+.52*Math.exp(-((vertical+17)**2)/1.9);
        const light=.39+faceDepth*.024+sheen*(satin?.075:.17);
        const glint=satin?sheen*10:sheen*21+strip*(mode==='raw'?99:62);
        for(let x=0;x<width;x++)for(let i=0;i<n;i++){
          const t=(x+(i+.5)/n)/width,along=t*240;
          const color=mode==='raw'?raw:framePaintAt([fade?t*740-180:along,vertical,faceDepth],base,accent,
            along,angle,1/(height*n),paintThumbnailDrip,mode,middle);
          for(let c=0;c<3;c++)sum[x*3+c]+=color[c]*light+glint;
        }
      }
      for(let x=0;x<width;x++){
        const pixel=(row*width+x)*4;
        for(let c=0;c<3;c++)samples.data[pixel+c]=sum[x*3+c]/(n*n);
        samples.data[pixel+3]=255;
      }
      if(++row===height){
        item.swatch.getContext('2d').putImageData(samples,0,0);
        item.signature=signature;
        queue.shift();
        row=0;
      }
    }while(queue.length&&performance.now()<until);
    if(queue.length)requestAnimationFrame(drawNext);
  }
  if(queue.length)requestAnimationFrame(drawNext);
}
const frameDecalInput=$('#frameDecalName'),frameDecalFlag=$('#frameDecalFlag');
const flagNames=new Intl.DisplayNames(['en'],{type:'region'});
for(const [region,label] of [...flagRegions].map(region=>[region,flagNames.of(region)])
  .sort((a,b)=>a[1].localeCompare(b[1]))){
  frameDecalFlag.add(new Option(flagSymbol(region)+' '+label,region));
}
frameDecalFlag.onchange=()=>{
  paint.riderFlag=frameDecalFlag.value;
  saveConfiguration();
  schedule();
};
function cleanFrameDecalName(value){
  return typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,28).toLocaleUpperCase():'';
}
frameDecalInput.addEventListener('input',()=>{
  paint.riderName=cleanFrameDecalName(frameDecalInput.value);
  saveConfiguration();
  schedule();
});
const forkFinishInput=$('#forkFinish'),forkColorInput=$('#forkColor');
forkFinishInput.onchange=()=>{
  if(!forkFinishModes.has(forkFinishInput.value))return;
  paint.forkFinish=forkFinishInput.value;
  commitPaintLayout();
};
forkColorInput.oninput=()=>{
  paint.forkColor=forkColorInput.value;
  commitPaintLayout(false);
};
function syncPaintShop(refreshSwatches=true){
  forkFinishInput.value=paint.forkFinish;
  forkColorInput.value=paint.forkColor;
  $('#forkColorRow').hidden=paint.forkFinish!=='paint';
  frameDecalInput.value=paint.riderName;
  frameDecalFlag.value=paint.riderFlag;
  for(const [mode,{button}] of paintButtons)button.setAttribute('aria-pressed',String(mode===paint.finish));
  for(const [key,input] of Object.entries(paintColorInputs))input.value=paint[key];
  $('#paintMiddleRow').hidden=!['tripleFade','aurora','prism'].includes(paint.finish);
  const adjustableFade=['fade','tripleFade'].includes(paint.finish);
  const adjustablePattern=['aurora','topo','prism'].includes(paint.finish);
  $('#paintLayout').hidden=!adjustableFade&&!adjustablePattern;
  for(const [key,{row,slider,output,unit}] of Object.entries(paintLayoutInputs)){
    row.hidden=key.startsWith('fade')?!adjustableFade:!adjustablePattern;
    slider.value=paint[key];
    output.value=paint[key]+(unit==='mm'?' mm':unit);
  }
  $('#paintBaseRow').hidden=paint.finish==='raw';
  $('#paintAccentRow').hidden=['raw','solid','satin'].includes(paint.finish);
  if(refreshSwatches&&paintShop.hasAttribute('data-open'))drawPaintThumbnails();
}
const componentColors=document.createElement('div');
componentColors.className='paint-colors';
const paintColorInputs={base:paintBase,middle:paintMiddle,accent:paintAccent};
for(const [key,label] of Object.entries(componentPaintFields)){
  const row=document.createElement('div'),title=document.createElement('label'),input=document.createElement('input');
  row.className='field';
  input.type='color';
  input.id='paint-'+key;
  title.htmlFor=input.id;
  title.textContent=label;
  row.append(title,input);
  componentColors.append(row);
  paintColorInputs[key]=input;
}
syncPaintShop();
for(const [key,input] of Object.entries(paintColorInputs)){
  input.addEventListener('input',()=>{
    paint[key]=input.value;
    syncPaintShop();
    saveConfiguration();
    rebuild();
    schedule();
  });
}
function syncSliderAmount(range,value=range.value){
  const amount=range.parentElement.querySelector('.slider-amount');
  const unit=amount.dataset.unit;
  const lamp=range.dataset.beam&&state.bikeLights&&headlights[state.headlight];
  amount.textContent=lamp?Math.round(lamp.lumens*value/100).toLocaleString('en-US')+' lm':value+(unit==='°'?unit:' '+unit);
  range.setAttribute('aria-valuetext',amount.textContent);
}
const inputs=new Map(),stockEditors=new Map();
const wheelPresetButtons=[];
// Coalesce input to one full-detail build per frame. Only saving is deferred.
let editorUpdateQueued=false,editorRefineTimer;
function queueEditorChange(){
  editorUpdateQueued=true;
  schedule();
}
function previewEditorChange(){
  editorUpdateQueued=false;
  clearTimeout(editorRefineTimer);
  editorRefineTimer=undefined;
  rebuild();
  editorRefineTimer=setTimeout(commitEditorChange,180);
}
function commitEditorChange(){
  if(editorUpdateQueued)return flushEditorRebuild();
  if(editorRefineTimer===undefined)return;
  clearTimeout(editorRefineTimer);
  editorRefineTimer=undefined;
  saveConfiguration();
}
function flushEditorRebuild(){
  clearTimeout(editorRefineTimer);
  editorRefineTimer=undefined;
  editorUpdateQueued=false;
  saveConfiguration();
  rebuild();
}
window.addEventListener('pagehide',()=>{
  if(editorUpdateQueued||editorRefineTimer!==undefined)saveConfiguration();
});
document.addEventListener('visibilitychange',()=>{
  pedalClock.last=null;
  if(!document.hidden&&riderGhostOn)schedule();
});
for(const [group,fields] of Object.entries(groups)){
  const section=document.createElement('section');
  section.className='config-section';
  section.hidden=group==='LOCKLUG fixtures';
  if(['Fork','Track drivetrain','Workshop dimensions','Joints','LOCKLUG fixtures'].includes(group))section.classList.add('bicycle-only');
  if(group==='Track drivetrain'){section.id='drivetrain';section.classList.add('compact-cycle-drivetrain');}
  if(['Workshop dimensions','Joints','LOCKLUG fixtures'].includes(group))section.classList.add('compact-cycle-inapplicable');
  if(group==='Lights')section.id='bike-lights';
  if(group==='Bike computer')section.id='bike-computer';
  if(group==='Water bottles')section.id='water-bottles';
  if(group==='Mini cargo racks')section.id='miniCargoRack';
  if(group==='Cargo deck')section.id='cargoDeck';
  if(group==='Trike accessories')section.id='trikeAccessories';
  if(group==='Chopper accessories')section.id='chopperAccessories';
  if(group==='Dog sidecar')section.id='dogSidecar';
  if(group==='Tandem fit')section.id='tandemFit';
  if(group==='GPT frame')section.id='chatgptFrame';
  if(group==='Saddle fit')section.id='saddleFitControls';
  if(group==='Pedaling fit')section.id='pedalingFitControls';
  const heading=document.createElement('h3');
  if(['Wheels & tires','Wheel axles','Front disc brake','Rear disc brake','Brake levers'].includes(group)){
    section.id=group.toLowerCase().replace(/[^a-z]+/g,'-');
    if(group!=='Wheels & tires')section.classList.add('bicycle-only','compact-cycle-inapplicable');
  }
  heading.textContent=group;
  // The viewport hides the old shortcut bar. Use existing headings to keep sliders high.
  if(group==='Frame geometry')heading.append($('[href="#geometryDrivers"]'));
  if(group==='Integrated cockpit')heading.append($('[href="#bike-computer"]'));
  section.append(heading);
  const body=document.createElement('div');
  section.append(body);
  if(group==='Component finish'){
    body.append(componentColors);
    $('#componentFinishShop').append(section);
  }else controls.append(section);
  if(group==='Tube stock'){
    const hint=document.createElement('p');
    hint.className='stock-od-help bicycle-only compact-cycle-inapplicable';
    hint.textContent='Lock my parts: pick a size or enter a measured outside diameter (OD). Set tube sizes stay fixed when you edit frame geometry.';
    body.append(hint);
    const suppliers=document.createElement('details');
    const title=document.createElement('summary');
    title.textContent='Tube suppliers';
    const list=document.createElement('ul');
    for(const [name,url] of [
      ['Firsthand Bicycle Supply','https://firsthand.bike/pages/tubesets'],
      ['Ti Cycles','https://www.ticycles.com/ticycletubes'],
      ['Bicycle Fabrication Supply','https://www.bikefabsupply.com/'],
      ['Metal Guru','https://metal-guru.com/']
    ]){
      const item=document.createElement('li');
      const link=document.createElement('a');
      link.href=url;
      link.target='_blank';
      link.rel='noopener';
      link.textContent=name;
      item.append(link);
      list.append(item);
    }
    suppliers.append(title,list);
    body.append(suppliers);
  }
  if(group==='Wheels & tires'){
    const presets=document.createElement('div');
    presets.className='wheel-presets bicycle-only';
    presets.setAttribute('role','group');
    presets.setAttribute('aria-label','Wheelset presets');
    for(const [name,front,rear] of wheelPresets){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=name;
      button.onclick=()=>{
        for(const [key,size] of [['frontRim',front],['rearRim',rear]]){
          state[key]=size;
          inputs.get(key)[0].value=size;
        }
        saveConfiguration();
        rebuild();
      };
      wheelPresetButtons.push({button,front,rear});
      presets.append(button);
    }
    body.append(presets);
  }
  for(const [key,label,,min,max,step=1,unit='mm'] of fields){
    if(key==='bikeLights'){
      body.id='lightSettings';
      continue;
    }
    const row=document.createElement('div');
    row.className='field';
    if(group==='Tube stock'&&key.endsWith('OD'))row.classList.add('bicycle-only','compact-cycle-inapplicable');
    if(key==='stayRise')row.classList.add('compact-cycle-inapplicable');
    if(key.startsWith('manual')){
      row.classList.add('manual-frame-field','bicycle-only','compact-cycle-inapplicable');
      row.toggleAttribute('data-configured',Number(state[key])>0);
      row.title='Use 0 to keep the preset value.';
    }
    if(key==='seatpostType'||key==='seatpostDiameter')row.classList.add('seatpost-field');
    if((group==='Frame geometry'&&!['head','headLength','stay','frameMaterial','tube','seatMastExtension'].includes(key))
      ||(group==='Fork'&&!['blade','forkStyle'].includes(key)))row.classList.add('compact-cycle-inapplicable');
    if((group==='Frame geometry'&&!['frameMaterial','tube','seatMastExtension'].includes(key))||key.startsWith('rear')&&group==='Wheels & tires'){
      row.classList.add('bicycle-only');
    }
    const title=document.createElement('label');
    title.textContent=label;title.htmlFor=key;
    row.append(title);body.append(row);
    function update(value,continuous=false){
      stopPresetSliderAnimation(key);
      if(frontAxleDriven()&&['head','headLength','fork','rake'].includes(key)){
        const axle=add(vec(state.reach,state.stack),frontAxleFromHead(state));
        if(!solveDrivenHead(axle,{...state,[key]:value})){
          const [range,number]=inputs.get(key);
          range.value=state[key];number.value=state[key];
          syncSliderAmount(range,state[key]);
          return;
        }
      }
      if(key==='headlight'||key==='taillight')selectBikeLight(state,key,value);
      else state[key]=value;
      if(group==='Lights'){
        if(!continuous){
          syncBikeLights(state,true);
          saveConfiguration();
        }
        schedule();
        return;
      }
      if(key.startsWith('manual'))row.toggleAttribute('data-configured',value>0);
      if(!continuous){
        flushEditorRebuild();
        return;
      }
      queueEditorChange();
    }
    if(key==='chainringStyle'){
      const note=document.createElement('small');
      note.id='crankDescription';note.setAttribute('role','status');
      row.after(note);
    }
    if(key==='groupset'){
      title.remove();
      row.id='groupsetOptions';
      row.setAttribute('role','group');row.setAttribute('aria-label',label);
      const caption=document.createElement('span');
      caption.textContent=label;
      row.append(caption);
      for(const [id,name] of min){
        const button=document.createElement('button'),kit=groupsets[id];
        button.type='button';button.value=id;
        button.setAttribute('aria-label',id?name:'Original drivetrain');
        if(!kit){
          button.textContent=name;caption.append(button);
        }else{
          const heading=document.createElement('strong'),details=document.createElement('small');
          heading.textContent=name;
          details.textContent=gearCount(kit)+'  ·  '+kit.rings.join('/')+'T  ·  '+gearRange(kit);
          button.append(heading,details);row.append(button);
        }
        button.onclick=()=>{
          if(state.groupset===id)return;
          if(id){state.groupRing=0;state.groupGear=6;}
          update(id);
        };
      }
      const hint=document.createElement('small');
      hint.id='groupsetHint';
      hint.textContent='Dura-Ace, GRX and Super Record Ultra are available on 12 × 142 mm thru-axle builds.';
      const tryRoad=document.createElement('button');
      tryRoad.type='button';tryRoad.textContent='Switch to Road';
      tryRoad.onclick=()=>transitionToBike('road');
      hint.append(tryRoad);
      row.append(hint);
    }else if(key==='waterBottles'){
      row.remove();
      const toggle=document.createElement('button');
      toggle.type='button';toggle.id=key;
      toggle.setAttribute('role','switch');
      toggle.setAttribute('aria-label',label);
      body.id='bottleSettings';
      toggle.setAttribute('aria-controls',body.id);
      toggle.onclick=()=>update(state[key]?0:1);
      heading.append(toggle);
      inputs.set(key,[toggle]);
    }else if(key==='bikeComputer'||key==='headlight'||key==='taillight'){
      title.remove();
      row.classList.add('accessory-options');
      const caption=document.createElement('span'),strip=document.createElement('div');
      caption.textContent=label;strip.id=key;
      strip.setAttribute('role','group');strip.setAttribute('aria-label',label);
      for(const [id,name] of min){
        if(key!=='taillight'&&!id)continue;
        const button=document.createElement('button');
        button.type='button';button.value=id;button.title=name;
        button.setAttribute('aria-label',name);
        if(key==='bikeComputer'){
          const canvas=document.createElement('canvas'),model=document.createElement('small');
          canvas.width=144;canvas.height=234;canvas.setAttribute('aria-hidden','true');
          const [brand,...rest]=name.split(' ');
          model.textContent=rest.join(' ');
          button.append(canvas,brand,model);
        }else if(key==='headlight'){
          const {brand,model,lumens}=headlights[id];
          const optics=document.createElement('i');
          optics.setAttribute('aria-hidden','true');
          for(let n=0;n<[0,3,2,6][id];n++)optics.append(document.createElement('i'));
          button.append(optics,brand);
          for(const text of [model,lumens.toLocaleString('en-US')+' lm']){
            const line=document.createElement('small');line.textContent=text;button.append(line);
          }
        }else button.textContent=name;
        button.onclick=()=>update(id);
        strip.append(button);
      }
      if(key!=='taillight'){
        const off=document.createElement('button');
        off.type='button';off.id=key+'Off';off.textContent='Off';
        off.setAttribute('aria-label',key==='bikeComputer'?'Bike computer off':'Headlight off');
        off.onclick=()=>update(0);
        caption.append(off);
      }
      row.append(caption,strip);
      if(key==='bikeComputer'){
        const preview=document.createElement('small');
        preview.id='computerPreview';preview.setAttribute('role','status');
        row.append(preview);
      }
      if(key==='taillight'){
        const note=document.createElement('small');
        note.id='lightNote';note.textContent='Reduced motion keeps the rear light steady.';
        row.append(note);
      }
    }else if(key==='downBottleColor'||key==='seatBottleColor'){
      row.classList.add('bottle-color');
      const name=document.createElement('span'),swatches=document.createElement('div');
      title.removeAttribute('for');
      swatches.id=key;swatches.className='bottle-swatches';
      swatches.setAttribute('role','group');swatches.setAttribute('aria-label',label);
      for(const [i,[shade,rgb]] of bottleColors.entries()){
        const button=document.createElement('button');
        button.type='button';button.title=shade;button.setAttribute('aria-label',shade);
        button.style.setProperty('--pigment','rgb('+rgb.join(',')+')');
        button.onclick=()=>update(i);
        swatches.append(button);
      }
      row.append(name,swatches);
    }else if(Object.hasOwn(stockDiameters,key)){
      const stock=stockDiameters[key];
      row.classList.add('stock-od-field');
      const pair=document.createElement('div'),quick=document.createElement('select');
      const number=document.createElement('input'),feedback=document.createElement('small');
      pair.className='stock-od-controls';
      quick.setAttribute('aria-label',label+' quick sizes');
      quick.add(new Option(stock.fixed?'Quick sizes':'From frame settings',stock.fixed?'':'0'));
      for(const value of stock.quick)quick.add(new Option(stockODLabel(value),value));
      if(!stock.fixed)quick.add(new Option('Measured size',''));
      quick.options[stock.fixed?0:quick.options.length-1].disabled=true;
      number.id=key;
      number.type='number';
      number.inputMode='decimal';
      Object.assign(number,{min:stock.min,max:stock.max,step:.01,placeholder:stock.fixed?'40.00':'Auto'});
      number.setAttribute('aria-label',label+' in millimeters');
      feedback.id=key+'-stock-status';
      feedback.setAttribute('aria-live','polite');
      number.setAttribute('aria-describedby',feedback.id);
      function syncStockEditor(){
        const value=state[key];
        quick.value=stock.quick.includes(value)||value===0?String(value):'';
        number.value=value?value.toFixed(2):'';
        const roundTop=key==='topTubeOD'&&activeBikePreset==='laser';
        feedback.textContent=stock.fixed?'Used by Cut Wraps':value?(roundTop?'Round stock · fixed OD':'Locked for this design'):'Follows frame settings';
        number.removeAttribute('aria-invalid');
      }
      function commitStock(value){
        update(value);
        syncStockEditor();
      }
      quick.addEventListener('change',()=>{if(quick.value!=='')commitStock(Number(quick.value));});
      number.addEventListener('change',()=>{
        const value=number.valueAsNumber;
        if(number.value===''&&!number.validity.badInput){commitStock(defaults[key]);return;}
        if(!Number.isFinite(value)||value<stock.min||value>stock.max){
          // Keep the last saved value instead of silently clipping stock.
          syncStockEditor();
          feedback.textContent='Enter '+stock.min+'–'+stock.max+' mm. Previous size kept.';
          return;
        }
        commitStock(mmHundredth(value));
      });
      number.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();number.blur();}});
      pair.append(quick,number);row.append(pair,feedback);
      stockEditors.set(key,syncStockEditor);
      inputs.set(key,[number]);
      syncStockEditor();
    }else if(Array.isArray(min)){
      const select=document.createElement('select');
      select.id=key;
      for(const [value,name] of min)select.add(new Option(name,value));
      select.value=state[key];
      select.addEventListener('change',()=>update(Number(select.value)));
      row.append(select);inputs.set(key,[select]);
    }else{
      const range=document.createElement('input'), number=document.createElement('input');
      range.type='range';number.type='number';number.id=key;
      if(key==='beamPower')range.dataset.beam='true';
      range.setAttribute('aria-label',label+' slider');
      for(const input of [range,number])Object.assign(input,{min,max,step,value:state[key]});
      range.addEventListener('input',()=>{
        number.value=range.value;
        syncSliderAmount(range);
        update(Number(range.value),true);
      });
      range.addEventListener('change',()=>{
        if(group==='Lights'){saveConfiguration();return;}
        commitEditorChange();
      });
      number.addEventListener('change',()=>{
        if(!Number.isFinite(number.valueAsNumber)){number.value=state[key];return;}
        const bounded=clamp(number.valueAsNumber,min,max);
        if(controls.hasAttribute('data-manual')){
          const exact=Number(bounded.toFixed(2));
          number.value=exact;
          range.value=exact;
          syncSliderAmount(range,exact);
          update(exact);
          return;
        }
        range.value=Number((min+Math.round((bounded-min)/step)*step).toFixed(4));
        number.value=range.value;syncSliderAmount(range);update(Number(range.value));
      });
      const value=document.createElement('span');
      const labelLine=document.createElement('span');
      const amount=document.createElement('span');
      amount.className='slider-amount';
      amount.dataset.unit=unit;
      amount.setAttribute('aria-hidden','true');
      labelLine.append(title,amount);
      row.append(labelLine);
      value.className='value';value.append(number,unit);row.append(value,range);
      syncSliderAmount(range);
      inputs.set(key,[range,number]);

    }
  }
  if(group==='Frame geometry'){
    const heading=document.createElement('h3');
    heading.className='tube-length-heading';
    heading.id='tubeLengthHeading';
    heading.textContent='Tube centerline lengths';
    const readouts=document.createElement('div');
    readouts.id='tubeLengths';
    readouts.className='metrics section-stats';
    readouts.setAttribute('role','group');
    readouts.setAttribute('aria-labelledby',heading.id);
    body.append(heading,readouts);
  }
  if(group==='Integrated cockpit'||group==='Track drivetrain'){
    const readouts=document.createElement('div');
    readouts.id=group==='Integrated cockpit'?'cockpitStats':'drivetrainStats';
    readouts.className='metrics section-stats';
    body.append(readouts);
  }
  if(group==='Water bottles'){
    const status=document.createElement('p');
    status.id='bottleStatus';status.setAttribute('role','status');
    body.append(status);
  }
  if(group==='Wheels & tires')section.after($('#rearClearancePanel'));
}
for(const link of document.querySelectorAll('[data-component-jump]')){
  link.onclick=event=>{
    event.preventDefault();
    const section=$(link.getAttribute('href'));
    section.scrollIntoView({block:'start'});
    section.querySelector('button,input,select')?.focus({preventScroll:true});
  };
}
const manualFrameMode=$('#manualFrameMode');
const geometryDrivers=$('#geometryDrivers'), geometryDriver=$('#geometryDriver');
const revisionCompare=$('#revisionCompare'),frameDeltaTable=$('#frameDeltaTable');
const pinFrameRevision=$('#pinFrameRevision'),showFrameBaseline=$('#showFrameBaseline');
const clearFrameBaseline=$('#clearFrameBaseline'),frameBaselineLabel=$('#frameBaselineLabel');
let frameBaseline,frameDeltas=[];
function frameComparisonMetrics(frame){
  const [bbX,bbY]=frame.level(frame.bb),[frontX]=frame.level(frame.front),[rearX]=frame.level(frame.rear);
  const [headX,headY]=frame.level(frame.headTop),[headLowX,headLowY]=frame.level(frame.headBottom);
  const trail=headLowX+(frame.contactY-headLowY)*(headLowX-headX)/(headLowY-headY)-frontX;
  const metrics=[
    ['Reach',headX-bbX],['Stack',headY-bbY],['Wheelbase',frontX-rearX],
    ['Front center',frontX-bbX],['Rear center',bbX-rearX],['BB height',bbY-frame.contactY]
  ];
  if(!frame.isCargo)metrics.push(['Mechanical trail',trail]);
  const contact=frame.riderContact;
  if(contact&&!contact.stationary&&!contact.standing){
    const [saddleX,saddleY]=frame.level(contact.saddle);
    const [gripX,gripY]=frame.level(contact.sides[1].gripCenter);
    metrics.push(['Saddle setback',bbX-saddleX],['Saddle stack',saddleY-bbY],
      ['Grip reach',gripX-bbX],['Grip stack',gripY-bbY]);
  }
  for(const {label,value} of frame.tubeLengths)metrics.push([label+' centerline',Number.parseFloat(value)]);
  for(const {label,gap} of frame.rearClearances??[])metrics.push([label+' gap',gap,true]);
  return metrics;
}
function frameDeltaValue(value){
  return (value>0?'+':'')+value.toFixed(1);
}
function updateFrameComparison(frame){
  revisionCompare.hidden=!frame?.fixtureMap?.paths.length;
  if(revisionCompare.hidden||!frameBaseline){frameDeltas=[];return;}
  frameDeltas=frameComparisonMetrics(frame).flatMap(([label,value,clearance])=>{
    const before=frameBaseline.values.get(label);
    if(!Number.isFinite(before)||!Number.isFinite(value))return [];
    const prior=Number(before.toFixed(1)),current=Number(value.toFixed(1));
    const delta=Number((current-prior).toFixed(1));
    return delta===0?[]:[{label,prior,current,delta,clearance}];
  });
  frameDeltaTable.hidden=!frameDeltas.length;
  $('#frameDeltaEmpty').hidden=!!frameDeltas.length;
  const body=frameDeltaTable.tBodies[0];
  const signature=JSON.stringify(frameDeltas);
  if(body.dataset.signature===signature)return;
  body.dataset.signature=signature;
  body.replaceChildren(...frameDeltas.map(({label,prior,current,delta,clearance})=>{
    const row=document.createElement('tr');
    const name=document.createElement('th');
    name.scope='row';name.textContent=label;row.append(name);
    for(const value of [prior.toFixed(1),current.toFixed(1),frameDeltaValue(delta)]){
      row.insertCell().textContent=value;
    }
    row.toggleAttribute('data-reduced-gap',Boolean(clearance&&delta<0));
    return row;
  }));
}
function drawFrameBaseline(context,frame,projectWorld){
  if(!frameBaseline||revisionCompare.hidden||showFrameBaseline.getAttribute('aria-pressed')!=='true')return;
  const origin=frame.level(frame.bb);
  context.save();
  context.strokeStyle='#cdb6ff';
  context.globalAlpha=.65;
  context.lineWidth=1.5;
  context.setLineDash([5,5]);
  for(const path of frameBaseline.paths){
    context.beginPath();
    path.forEach((point,index)=>{
      const [x,y]=projectWorld(add(origin,point));
      if(index)context.lineTo(x,y);
      else context.moveTo(x,y);
    });
    context.stroke();
  }
  context.restore();
}
pinFrameRevision.onclick=()=>{
  const frame=geometry;
  if(revisionCompare.hidden||!frame?.fixtureMap?.paths.length)return;
  const origin=frame.level(frame.bb);
  const leveled=point=>sub(frame.level(point),origin);
  const rears=frame.rearTrack?[-1,1].map(side=>add(frame.rear,vec(0,0,side*frame.rearTrack/2))):[frame.rear];
  const wheels=[[frame.front,state.frontRim,state.frontTire],...rears.map(point=>[point,state.rearRim,state.rearTire])];
  frameBaseline={
    name:selectedBikeName(),revision:workshopRevisionLabel(),
    values:new Map(frameComparisonMetrics(frame).map(([name,value])=>[name,value])),
    paths:[
      ...frame.fixtureMap.paths.map(path=>path.map(leveled)),
      ...wheels.map(([center,rim,tire])=>{
        const radius=rim/2+tireProfileHeight(tire);
        return Array.from({length:65},(_,i)=>{
          const angle=i*Math.PI/32;
          return leveled(add(center,vec(radius*Math.cos(angle),radius*Math.sin(angle))));
        });
      })
    ]
  };
  pinFrameRevision.textContent='Replace baseline';
  showFrameBaseline.hidden=clearFrameBaseline.hidden=frameBaselineLabel.hidden=false;
  showFrameBaseline.setAttribute('aria-pressed','true');
  frameBaselineLabel.textContent=frameBaseline.name+' · '+frameBaseline.revision+' · mm';
  updateFrameComparison(frame);
  schedule();
};
showFrameBaseline.onclick=()=>{
  showFrameBaseline.setAttribute('aria-pressed',String(showFrameBaseline.getAttribute('aria-pressed')!=='true'));
  schedule();
};
clearFrameBaseline.onclick=()=>{
  frameBaseline=undefined;
  frameDeltas=[];
  pinFrameRevision.textContent='Pin baseline';
  showFrameBaseline.hidden=clearFrameBaseline.hidden=frameBaselineLabel.hidden=frameDeltaTable.hidden=$('#frameDeltaEmpty').hidden=true;
  pinFrameRevision.focus();
  schedule();
};
const designAxleInputs=[$('#designFrontCenter'),$('#designFrontRise')];
const geometryDriverStatus=$('#geometryDriverStatus');
function supportsGeometryDrivers(){
  return !['cargo','chopper','frameRocker','unicycle','penny','balance','scooter','delta','recumbent'].includes(activeBikePreset);
}
function frontAxleDriven(){
  return !geometryDrivers.hidden&&geometryDriver.value==='axle';
}
function syncGeometryDriverControls(){
  geometryDrivers.hidden=!supportsGeometryDrivers()||!controls.hasAttribute('data-manual');
  $('[href="#geometryDrivers"]').hidden=geometryDrivers.hidden;
  $('#geometryAxleFields').hidden=!frontAxleDriven();
  for(const key of ['reach','stack']){
    const [range,number]=inputs.get(key);
    range.disabled=number.disabled=frontAxleDriven();
  }
  geometryDriverStatus.hidden=true;
}
function updateGeometryDriverReadouts({front,rear,bb,level,contactY}){
  if(geometryDrivers.hidden)return;
  const axle=sub(front,bb);
  designAxleInputs.forEach((input,index)=>{input.value=axle[index].toFixed(2);});
  const [bbX,bbY]=level(bb),[frontX]=level(front),[rearX]=level(rear);
  $('#geometryFrontCenter').textContent=(frontX-bbX).toFixed(1)+' mm';
  $('#geometryWheelbase').textContent=(frontX-rearX).toFixed(1)+' mm';
  $('#geometryRearCenter').textContent=(bbX-rearX).toFixed(1)+' mm';
  $('#geometryBBHeight').textContent=(bbY-contactY).toFixed(1)+' mm';
}
function solveDrivenHead(axle,settings){
  const head=sub(axle,frontAxleFromHead(settings));
  const dimensions=['reach','stack'];
  const inRange=dimensions.every((key,index)=>{
    const [range]=inputs.get(key);
    return Number.isFinite(head[index])&&head[index]>=Number(range.min)-1e-8&&head[index]<=Number(range.max)+1e-8;
  });
  geometryDriverStatus.hidden=inRange;
  if(!inRange){
    geometryDriverStatus.textContent='That setting puts reach or stack outside the editor range.';
    return false;
  }
  dimensions.forEach((key,index)=>{
    const [range,number]=inputs.get(key);
    state[key]=Number(head[index].toFixed(2));
    range.value=number.value=state[key];
    syncSliderAmount(range,state[key]);
  });
  return true;
}
geometryDriver.onchange=()=>{
  syncGeometryDriverControls();
  if(!geometryDrivers.hidden)updateGeometryDriverReadouts(geometry);
};
designAxleInputs.forEach((input,index)=>{
  input.onchange=()=>{
    if(!frontAxleDriven())return;
    stopPresetSliderAnimation();
    const axle=sub(geometry.front,geometry.bb);
    axle[index]=input.valueAsNumber;
    if(solveDrivenHead(axle,state))flushEditorRebuild();
    else updateGeometryDriverReadouts(geometry);
  };
});
function setManualFrameMode(enabled){
  controls.toggleAttribute('data-manual',enabled);
  manualFrameMode.setAttribute('aria-pressed',String(enabled));
  syncGeometryDriverControls();
  if(!geometryDrivers.hidden&&geometry?.front)updateGeometryDriverReadouts(geometry);
  for(const [key,[range,number]] of inputs){
    if(number)number.step=enabled?0.01:range.step;
    if(key.startsWith('manual'))range.closest('.field').toggleAttribute('data-configured',state[key]>0);
  }
}
// Keep desktop precision editing separate from the mobile slider interface.
let desktopManualMode=false;
try{desktopManualMode=localStorage.getItem('locklug-manual-frame-mode')==='true';}catch{}
function syncManualMode(){
  setManualFrameMode(!mobileToolbar.matches&&desktopManualMode);
}
manualFrameMode.onclick=()=>{
  if(mobileToolbar.matches)return;
  desktopManualMode=!desktopManualMode;
  syncManualMode();
  try{localStorage.setItem('locklug-manual-frame-mode',String(desktopManualMode));}catch{}
};
mobileToolbar.addEventListener('change',syncManualMode);
syncManualMode();
let presetSliderFrame;
function stopPresetSliderAnimation(editedKey){
  if(presetSliderFrame===undefined)return;
  cancelAnimationFrame(presetSliderFrame);
  presetSliderFrame=undefined;
  for(const [key,elements] of inputs){
    if(key===editedKey)continue;
    if(stockEditors.has(key)){stockEditors.get(key)();continue;}
    for(const element of elements)element.value=state[key];
    if(elements[0].type==='range')syncSliderAmount(elements[0],state[key]);
  }
}
function animatePresetSliders(){
  cancelAnimationFrame(presetSliderFrame);
  presetSliderFrame=undefined;
  const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slides=[];
  for(const [key,elements] of inputs){
    if(stockEditors.has(key)){stockEditors.get(key)();continue;}
    const [range,number]=elements;
    const from=Number(range.value),to=state[key];
    if(animate&&range.type==='range'&&Number.isFinite(from)&&from!==to&&number){
      slides.push({range,number,from,to,delay:Math.min(100,slides.length*10)});
    }else{
      for(const element of elements)element.value=to;
      if(range.type==='range')syncSliderAmount(range,to);
    }
  }
  if(!slides.length)return;
  let start;
  const duration=480;
  function step(now){
    start??=now;
    let moving=false;
    for(const {range,number,from,to,delay} of slides){
      const progress=clamp((now-start-delay)/duration,0,1);
      moving ||= progress<1;
      const eased=progress*progress*(3-2*progress);
      range.value=from+(to-from)*eased;
      number.value=progress===1?to:range.value;
      syncSliderAmount(range,number.value);
    }
    presetSliderFrame=moving?requestAnimationFrame(step):undefined;
  }
  presetSliderFrame=requestAnimationFrame(step);
}
controls.addEventListener('pointerdown',()=>stopPresetSliderAnimation(),true);
controls.addEventListener('keydown',()=>stopPresetSliderAnimation(),true);
function applyBikePreset(preset){
  if(!currentBike)currentBike={...state};
  const {fixtures,explode}=state;
  state={...currentBike,...(preset==='current'?{}:{groupset:0}),...bikePresets[preset],fixtures,explode};
  activeBikePreset=preset;
  if(preset==='current')currentBike=null;
  animatePresetSliders();
  saveConfiguration();
  rebuild();
}
const studioMenu=$('#studioMenu'),studioLibrary=$('#studioLibrary');
const studioLibraryStatus=$('#studioLibraryStatus'),studioProfileName=$('#studioProfileName');
const studioBikeName=$('#studioBikeName'),savedStudioBikes=$('#savedStudioBikes');
const studioStorageKey='locklug-studio-library';
let studioProfile={name:'',bikes:[]};
let studioAccount=null,studioAccountServer=false,studioAuthMode='signin';
const studioUsesFirebase=location.origin==='https://gnice.github.io'&&location.pathname.startsWith('/locklug/');
let studioFirebaseModule;
function loadStudioFirebase(){
  studioFirebaseModule??=import('./studio-firebase.mjs').catch(error=>{
    studioFirebaseModule=undefined;
    throw error;
  });
  return studioFirebaseModule;
}
const studioAuthForm=$('#studioAuthForm'),studioProfileForm=$('#studioProfileForm');
const studioBikeForm=$('#saveStudioBike'),studioPassword=$('#studioPassword');
try{
  const saved=JSON.parse(localStorage.getItem(studioStorageKey));
  if(saved&&typeof saved.name==='string'&&Array.isArray(saved.bikes))studioProfile=saved;
}catch{}
async function studioRequest(path,method='GET',data){
  if(studioUsesFirebase&&(/^(session|signin|signup|signout|profile|bikes|verification|verify-status)$/.test(path)||/^bikes\/[A-Za-z0-9]+$/.test(path))){
    const firebase=await loadStudioFirebase();
    return firebase.request(path,method,data);
  }
  if(location.protocol==='file:')throw new Error('Open Studio through its account server to sign in.');
  const response=await fetch('/api/studio/'+path,{method,cache:'no-store',
    ...(data===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})});
  if(!response.headers.get('Content-Type')?.includes('application/json'))throw new Error('The account server is unavailable.');
  const result=await response.json();
  if(!response.ok)throw new Error(result.error);
  return result;
}
function updateStudioAccount(){
  studioAuthForm.hidden=!(studioUsesFirebase||studioAccountServer)||Boolean(studioAccount?.user);
  $('#studioResetPassword').hidden=!studioUsesFirebase||studioAuthMode==='signup';
  $('#studioGoogleSignIn').hidden=!studioUsesFirebase||Boolean(studioAccount?.user);
  $('#studioCloudSaveLink').hidden=!studioUsesFirebase||Boolean(studioAccount?.user);
  const needsVerification=studioUsesFirebase&&studioAccount?.user?.verified===false;
  $('#studioVerifyEmail').hidden=!needsVerification;
  studioProfileForm.hidden=!studioAccount?.user;
  $('#studioBikeName').disabled=needsVerification;
  studioBikeForm.querySelector('button[type=submit]').disabled=needsVerification;
  studioProfileName.value=studioAccount?.user?.name??'';
  $('#studioAccountMessage').textContent=studioAccount?.user
    ? 'Signed in as '+studioAccount.user.email
    : studioUsesFirebase?'Sign in with Google or email to save private builds across devices.'
    : studioAccountServer?(studioAuthMode==='signup'?'Choose a password with at least 12 characters.':'Sign in to access your saved bikes.')
      :'Open Studio through its account server to create an account or sign in.';
  $('#studioBikeStorage').textContent=studioAccount?.user
    ? (needsVerification?'Verify your email in Account settings to access cloud saves.':'Bikes saved to '+studioAccount.user.email)
    : 'Guest bikes are saved in this browser.';
  if(!savedStudioBikes.closest('[hidden]'))showSavedStudioBikes();
}
async function refreshStudioAccount(){
  try{
    studioAccount=await studioRequest('session');
    studioAccountServer=true;
  }catch{
    studioAccount=null;
    studioAccountServer=false;
  }
  updateStudioAccount();
  refreshCommunityGallery();
}
function setStudioAuthMode(mode){
  studioAuthMode=mode;
  const signup=mode==='signup';
  studioPassword.autocomplete=signup?'new-password':'current-password';
  studioPassword.minLength=signup?12:0;
  $('#studioResetPassword').hidden=!studioUsesFirebase||signup;
  $('#studioAuthSubmit').textContent=signup?'Create account':'Sign in';
  $('#studioAuthMode').textContent=signup?'I already have an account':'Create an account';
  $('#studioAccountMessage').textContent=signup?'Choose a password with at least 12 characters.':'Sign in to access your saved bikes.';
}
$('#studioAuthMode').onclick=()=>setStudioAuthMode(studioAuthMode==='signin'?'signup':'signin');
async function changeStudioAccount(form,path,method,data,message){
  form.inert=true;
  studioLibraryStatus.textContent='';
  try{
    const result=await studioRequest(path,method,data);
    if(studioUsesFirebase&&result.bikes===undefined){
      const bikes=(studioAccount?.bikes??[]).filter(bike=>bike.id!==result.removedBikeId);
      if(result.createdBike)bikes.unshift(result.createdBike);
      studioAccount={...result,bikes};
    }else studioAccount=result;
    updateStudioAccount();
    studioLibraryStatus.textContent=result.verificationEmailFailed
      ? 'Couldn’t send the verification email. Use Resend verification email to try again.'
      : message;
    return true;
  }catch(error){
    const messages={
      'auth/email-already-in-use':'This email already has an account. Try signing in, using Google, or resetting your password.',
      'auth/invalid-credential':'Email or password didn’t match. Try again, reset your password, or continue with Google.',
      'auth/wrong-password':'Email or password didn’t match. Try again or reset your password.',
      'auth/user-not-found':'Email or password didn’t match. Try again or create an account.',
      'auth/too-many-requests':'Too many attempts. Please try again later.',
      'auth/weak-password':'Choose a password with at least 12 characters.',
      'auth/password-does-not-meet-requirements':'Choose a password with at least 12 characters.',
      'studio/save-limit':'You’ve reached the 50-bike cloud limit. Remove a saved bike to make room.',
      'studio/email-unverified':'Verify your email before saving bikes.'
    };
    studioLibraryStatus.textContent=studioUsesFirebase
      ? messages[error.code]??'Couldn’t complete the request. Please try again.'
      : error.message;
    return false;
  }finally{
    form.inert=false;
  }
}
studioAuthForm.onsubmit=async event=>{
  event.preventDefault();
  const success=await changeStudioAccount(studioAuthForm,studioAuthMode,'POST',
    {email:$('#studioEmail').value.trim(),password:studioPassword.value},'Signed in.');
  if(success){
    studioAuthForm.reset();
    refreshCommunityGallery();
    if(studioUsesFirebase){
      setStudioAuthMode('signin');
      updateStudioAccount();
      if(studioAccount.user.verified)location.hash='bikes';
      else $('#studioCheckVerification').focus();
    }else if(citySprintEntry)openCitySprintEntry();
    else studioProfileName.focus();
  }else studioPassword.focus();
};
$('#studioResendVerification').onclick=()=>changeStudioAccount($('#studioVerifyEmail'),
  'verification','POST',undefined,'Check your inbox for the verification email.');
$('#studioCheckVerification').onclick=async()=>{
  if(await changeStudioAccount($('#studioVerifyEmail'),'verify-status','GET',undefined,'Email status checked.')){
    if(studioAccount.user.verified)location.hash='bikes';
    else studioLibraryStatus.textContent='Your email is still waiting for verification.';
  }
};
$('#studioResetPassword').onclick=async event=>{
  const email=$('#studioEmail');
  if(!email.reportValidity()){
    email.focus();
    return;
  }
  const button=event.currentTarget;
  button.disabled=true;
  studioLibraryStatus.textContent='';
  try{
    const firebase=await loadStudioFirebase();
    await firebase.resetPassword(email.value.trim());
    studioLibraryStatus.textContent='If this email has a password account, you’ll receive a reset link.';
  }catch{
    studioLibraryStatus.textContent='Couldn’t request a password reset. Please try again later.';
  }finally{
    button.disabled=false;
  }
};
$('#studioGoogleSignIn').onclick=async event=>{
  const button=event.currentTarget;
  button.disabled=true;
  studioLibraryStatus.textContent='';
  try{
    const firebase=await loadStudioFirebase();
    await firebase.signIn();
    studioAccount=await firebase.request('session','GET');
    updateStudioAccount();
    location.hash='bikes';
  }catch(error){
    studioLibraryStatus.textContent=error.code==='auth/popup-closed-by-user'
      ? 'The sign-in window closed. You can try again.'
      : 'Couldn’t load your cloud saves. Please try signing in again.';
  }finally{
    button.disabled=false;
  }
};
$('#studioSignOut').onclick=async()=>{
  if(await changeStudioAccount(studioProfileForm,'signout','POST',undefined,'Signed out.')){
    if(studioUsesFirebase)$('#studioGoogleSignIn').focus();
    else{
      setStudioAuthMode('signin');
      $('#studioEmail').focus();
    }
    refreshCommunityGallery();
  }
};
function saveStudioProfile(profile,message){
  try{
    localStorage.setItem(studioStorageKey,JSON.stringify(profile));
    studioProfile=profile;
    studioLibraryStatus.textContent=message;
    return true;
  }catch{
    studioLibraryStatus.textContent='This browser couldn’t save your changes.';
    return false;
  }
}
function studioBikeRow(name,open){
  const row=document.createElement('div'),title=document.createElement('strong');
  const button=document.createElement('button');
  row.className='studio-library-row';
  title.textContent=name;
  button.type='button';
  button.textContent='Open bike';
  button.onclick=()=>{
    closeStudioPage(open);
  };
  row.append(title,button);
  return row;
}
function loadStudioBike(bike){
  state=readBikeSettings(bike.settings);
  activeBikePreset=Object.hasOwn(bikePresets,bike.preset)?bike.preset:'current';
  currentBike=bike.currentBike?readBikeSettings(bike.currentBike):null;
  paint=studioBikePaint(bike.paint);
  environment=Object.hasOwn(environments,bike.environment)?bike.environment:'studio';
  syncPaintShop();
  syncEnvironment();
  animatePresetSliders();
  saveConfiguration();
  rebuild();
}
function studioBikePaint(saved){
  const colors={...defaultPaint};
  if(Object.hasOwn(paintModes,saved?.finish))colors.finish=saved.finish;
  if(forkFinishModes.has(saved?.forkFinish))colors.forkFinish=saved.forkFinish;
  for(const key of paintColorKeys){
    if(typeof saved?.[key]==='string'&&/^#[a-f\d]{6}$/i.test(saved[key]))colors[key]=saved[key];
  }
  for(const [key,[,,min,max]] of Object.entries(paintLayoutFields)){
    const value=saved?.[key];
    if(Number.isFinite(value))colors[key]=Math.min(max,Math.max(min,value));
  }
  colors.riderName=cleanFrameDecalName(saved?.riderName);
  if(flagRegions.has(saved?.riderFlag))colors.riderFlag=saved.riderFlag;
  return colors;
}
function showSavedStudioBikes(){
  const cloud=Boolean(studioAccount?.user);
  const sources=(cloud?studioAccount.bikes:studioProfile.bikes).map(bike=>({bike,isLocal:!cloud}));
  if(cloud&&studioUsesFirebase&&studioAccount.user.verified)sources.push(...studioProfile.bikes.map(bike=>({bike,isLocal:true})));
  const rows=sources.map(({bike,isLocal})=>{
    const row=studioBikeRow(bike.name,()=>loadStudioBike(bike));
    if(cloud&&isLocal){
      const copy=document.createElement('button');
      copy.type='button';
      copy.textContent='Copy to account';
      copy.onclick=()=>changeStudioAccount(savedStudioBikes,'bikes','POST',bike,'Bike copied to your account.');
      row.append(copy);
    }
    if(cloud&&!studioUsesFirebase){
      const publish=document.createElement('button');
      publish.type='button';
      publish.textContent=bike.galleryId?'Unpublish':'Share to gallery';
      publish.onclick=async()=>{
        if(await changeStudioAccount(savedStudioBikes,'bikes/'+bike.id+'/publication',bike.galleryId?'DELETE':'PUT',
          undefined,bike.galleryId?'Removed from the gallery.':'Published to the gallery.')){
          refreshCommunityGallery();
        }
      };
      row.append(publish);
      if(bike.galleryId){
        const view=document.createElement('button');
        view.type='button';
        view.textContent='View in gallery';
        view.onclick=()=>openGalleryDesign('build-'+bike.galleryId);
        row.append(view);
      }
    }
    const remove=document.createElement('button');
    remove.type='button';
    remove.textContent=bike.galleryId?'Remove bike and post':'Remove';
    remove.setAttribute('aria-label',bike.galleryId?'Remove '+bike.name+' and its gallery post':'Remove '+bike.name);
    remove.onclick=async()=>{
      if(!isLocal){
        if(await changeStudioAccount(savedStudioBikes,'bikes/'+bike.id,'DELETE',undefined,'Bike removed.'))studioBikeName.focus();
        return;
      }
      const bikes=studioProfile.bikes.filter(saved=>saved!==bike);
      if(saveStudioProfile({...studioProfile,bikes},'Bike removed.')){
        showSavedStudioBikes();
        studioBikeName.focus();
      }
    };
    row.append(remove);
    return row;
  });
  if(!rows.length){
    const empty=document.createElement('p');
    empty.textContent='Save your current build to find it here later.';
    rows.push(empty);
  }
  savedStudioBikes.replaceChildren(...rows);
}
const stockBikeImages={
  "laser": "./assets/studio/preset-laser.svg?v=4",
  "frameRocker": "./assets/studio/preset-frameRocker.webp",
  "recumbent": "./assets/studio/preset-recumbent.webp",
  "clownBike": "./assets/studio/preset-clownBike.webp",
  "current": "./assets/studio/preset-current.webp",
  "mini": "./assets/studio/preset-mini.webp",
  "road": "./assets/studio/preset-road.webp",
  "gravel700": "./assets/studio/preset-gravel700.webp",
  "allRoad": "./assets/studio/preset-allRoad.webp",
  "gravel": "./assets/studio/preset-gravel.webp",
  "velocino": "./assets/studio/preset-velocino.webp",
  "trike": "./assets/studio/preset-trike.webp",
  "leMarc": "./assets/studio/preset-leMarc.webp",
  "cargo": "./assets/studio/preset-cargo.webp",
  "cargoRear": "./assets/studio/preset-cargoRear.webp",
  "cargoMini": "./assets/studio/preset-cargoMini.webp",
  "penny": "./assets/studio/preset-penny.webp",
  "unicycle": "./assets/studio/preset-unicycle.webp",
  "banana": "./assets/studio/preset-banana.webp",
  "tall": "./assets/studio/preset-tall.webp",
  "downhillHardtail": "./assets/studio/preset-downhillHardtail.webp",
  "trials": "./assets/studio/preset-trials.webp",
  "bmx": "./assets/studio/preset-bmx.webp",
  "balance": "./assets/studio/preset-balance.webp",
  "scooter": "./assets/studio/preset-scooter.webp",
  "delta": "./assets/studio/preset-delta.webp",
  "chopper": "./assets/studio/preset-chopper.webp",
  "lowRider": "./assets/studio/preset-lowRider.webp",
  "chatgpt": "./assets/studio/preset-chatgpt.webp",
  "dogSidecar": "./assets/studio/preset-dogSidecar.webp",
  "tandem": "./assets/studio/preset-tandem.webp"
};
const studioGalleryBikes={
  current:{name:'Pursuit',designer:'TANO Studio',
    handling:'The low front end and long reach favor a stretched, forward stance. Its steep head angle and smaller front wheel suggest a quick steering response, with the final feel depending on fork offset, tires, and rider position.',
    costs:['$180–280','$250–400','$800–1,250'],time:['3–5 hours','2–4 hours']},
  cargoMini:{name:'Cargo mini',designer:'TANO Studio',
    handling:'Small wheels and low cargo decks put the load closer to the ground, while the longer cargo frame trades some agility for carrying space. A heavy front load can make low-speed steering feel slower, and small wheels react more to sharp bumps.',
    costs:['$260–420','$340–540','$1,100–1,800'],time:['5–8 hours','4–7 hours']},
  chatgpt:{name:'GPT',designer:'ChatGPT with TANO Studio',
    handling:'The smaller front wheel and low cockpit put the rider in a forward position. The larger rear wheel should roll more easily over bumps than the front. The unusual tube layout makes frame feel an open question until a prototype is ridden.',
    costs:['$230–360','$310–480','$1,000–1,550'],time:['4–7 hours','3–6 hours']}
};
for(const [key,preset,name,size,settings,finish,base,accent,handling] of [
  ['studio-velvet','current','Velvet Pursuit','Compact', {reach:370,stack:465,frontWheelStyle:0,rearWheelStyle:1},'candy','#64275e','#b32d71','A compact track build with a low cockpit and a rear disc.'],
  ['studio-signal','mini','Signal Mini','20″ wheels', {reach:360,stack:470,handlebarType:2},'solid','#f27a32','#f27a32','A short mini-velo with a riser bar for a more upright city posture.'],
  ['studio-lichen','gravel','Lichen Gravel','32″ wheels', {reach:410,stack:550,handlebarType:4},'satin','#687b42','#687b42','A tall-wheel gravel build with flared drops and a taller front end.'],
  ['studio-glacier','cargo','Glacier Long John','Front cargo', {reach:410,stack:505,handlebarType:2},'fade','#315474','#a5e5f0','A low front deck and a taller bar position for a utility build.'],
  ['studio-plum','cargoRear','Plum Longtail','Rear cargo', {reach:400,stack:520,handlebarType:9},'flake','#522d66','#a27fd5','A long rear deck paired with a swept bar.'],
  ['studio-sunburst','bmx','Sunburst BMX','20″ wheels', {reach:390,stack:390,handlebarType:10},'splatter','#dcb332','#873079','A compact BMX with a cross-braced bar and a bright splatter finish.'],
  ['studio-seaglass','velocino','Sea Glass','Step-through', {reach:340,stack:515,handlebarType:9},'flip','#12616b','#b89edc','A step-through build with a swept bar and a teal-to-lavender finish.'],
  ['studio-afterglow','tandem','Afterglow Tandem','Two riders', {reach:415,stack:535,tandemSpacing:720},'tripleFade','#432560','#db546d','A tandem with a longer rider spacing and a three-color fade.']
]){
  studioGalleryBikes[key]={name,designer:'TANO Studio',preset,size,settings:{...defaults,...bikePresets[preset],...settings},
    paint:{finish,base,accent,middle:'#c1744d'},handling};
}
const communityGalleryBikes=new Map();
let galleryVotes={},galleryRequest=0;
const galleryLikeButtons=new Map();
const galleryNode=$('#studioGallery');
function openGalleryDesign(key){
  history.pushState({studioGalleryDetail:location.hash==='#gallery'},'',`#gallery/${key}`);
  syncStudioPage();
}
function updateGalleryLike(button,key){
  const {liked=false,count=0}=galleryVotes[key]??{};
  const compact=button.classList.contains('gallery-card-like');
  button.textContent=compact?(liked?'♥':'♡'):`${liked?'♥ Liked':'♡ Like'} · ${count}`;
  if(compact)button.setAttribute('aria-label',`${liked?'Unlike':'Like'} ${studioGalleryBikes[key]?.name??communityGalleryBikes.get(key)?.name??'bike'} · ${count}`);
  button.setAttribute('aria-pressed',String(liked));
  button.onclick=async()=>{
    if(!studioAccount?.user){
      studioLibraryStatus.textContent='Sign in from Account settings to like designs.';
      return;
    }
    button.disabled=true;
    const request=++galleryRequest;
    try{
      const result=await studioRequest('gallery/'+key+'/like',liked?'DELETE':'PUT');
      if(request===galleryRequest)applyGalleryVotes(result.votes);
      else refreshCommunityGallery();
    }catch(error){
      studioLibraryStatus.textContent=error.message;
    }finally{button.disabled=false;}
  };
}
function applyGalleryVotes(votes){
  galleryVotes=votes;
  for(const [key,button] of galleryLikeButtons)updateGalleryLike(button,key);
  sortGalleryCards();
  const key=location.hash.slice(9);
  if(location.hash.startsWith('#gallery/'))updateGalleryLike($('#galleryDetailLike'),key);
}
function sortGalleryCards(){
  const entries=[...galleryNode.children];
  entries.sort((a,b)=>{
    const aKey=a.dataset.galleryKey,bKey=b.dataset.galleryKey;
    const votes=(galleryVotes[bKey]?.count??0)-(galleryVotes[aKey]?.count??0);
    const newest=(Number(bKey.slice(6))||0)-(Number(aKey.slice(6))||0);
    return ($('#gallerySort').value==='liked'?votes:0)||newest;
  });
  entries.forEach((entry,index)=>entry.style.order=index);
}
$('#gallerySort').onchange=sortGalleryCards;
function stockBikeImage(key){
  const image=document.createElement('img');
  image.alt='';
  image.width=300;
  image.height=190;
  image.loading='lazy';
  image.decoding='async';
  image.src=stockBikeImages[key];
  return image;
}
const riderRides={
  city:{label:'Around town',preset:'mini',bike:'Mini velo'},
  road:{label:'Open roads',preset:'current',bike:'Pursuit'},
  mixed:{label:'Mixed surfaces',preset:'gravel',bike:'32″ Gravel'},
  cargo:{label:'Carry things',preset:'cargoMini',bike:'Cargo mini'}
};
const riderFeel={nimble:'Quick and playful',steady:'Calm and steady',upright:'Upright and relaxed',sport:'Low and focused'};
const riderStyle={
  metal:{label:'Bare metal',name:'Bare metal',paint:{finish:'raw'},swatch:'#a4b0b8'},
  understated:{label:'Understated',name:'Deep pine',paint:{finish:'satin',base:'#203b37'},swatch:'#203b37'},
  vintage:{label:'Vintage',name:'Wine and cream pinstripe',paint:{finish:'pinstripe',base:'#662434',accent:'#e2c59a'},swatch:'linear-gradient(90deg,#662434 70%,#e2c59a 70%)'},
  vivid:{label:'Loud and bright',name:'Violet to coral',paint:{finish:'fade',base:'#5734ce',accent:'#fa526b'},swatch:'linear-gradient(90deg,#5734ce,#fa526b)'}
};
const riderForm=$('#riderForm'),riderGoal=$('#riderGoal');
const riderStorageKey='locklug-rider-brief';
const riderFitPanel=$('#riderFit'),riderFitTrigger=$('#openRiderFit');
const riderMeasurementPreview=$('#riderMeasurementPreview');
let previewWasOnBeforeMeasurements;
let riderMeasurementCamera={mix:0,yawOffset:0,pitchOffset:0,sweep:0};
let riderMeasurementCameraAnimation;
const riderMeasurementCloseDuration=950;
let riderMeasurementCloseTimer;
function animateRiderMeasurementCamera(open){
  cancelAnimationFrame(riderMeasurementCameraAnimation);
  const target=open?1:0,from=riderMeasurementCamera.mix,fromSweep=riderMeasurementCamera.sweep;
  if(open&&from===0){
    const sideAngle=Math.round(yaw/Math.PI)*Math.PI+.17;
    riderMeasurementCamera.yawOffset=sideAngle-yaw;
    riderMeasurementCamera.pitchOffset=.14-pitch;
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    riderMeasurementCamera.mix=target;
    riderMeasurementCamera.sweep=0;
    schedule();
    return;
  }
  const start=performance.now();
  function move(now){
    const elapsed=now-start;
    const progress=clamp(elapsed/(open?680:riderMeasurementCloseDuration),0,1);
    const easing=easeTubeMotion(progress);
    riderMeasurementCamera.mix=from+(target-from)*easing;
    const sweepDuration=30000;
    const sweepProgress=clamp(elapsed/sweepDuration,0,1);
    riderMeasurementCamera.sweep=open
      ?fromSweep+(radians(23)-fromSweep)*easeTubeMotion(sweepProgress)
      :fromSweep*(1-easing);
    if(elapsed<680||!open||now-lastViewerRender>=1000/30||elapsed>=sweepDuration)schedule();
    if(elapsed<(open?sweepDuration:riderMeasurementCloseDuration))riderMeasurementCameraAnimation=requestAnimationFrame(move);
  }
  riderMeasurementCameraAnimation=requestAnimationFrame(move);
}
function showRiderMeasurementPreview(visible){
  const show=visible&&riderFitPanel.hasAttribute('data-open')&&previewWasOnBeforeMeasurements===undefined;
  if(show&&riderMeasurementPreview.hidden&&mobileToolbar.matches){
    const height=$('body>header').getBoundingClientRect().height;
    document.body.style.setProperty('--rider-measurement-header-height',height+'px');
  }
  riderMeasurementPreview.hidden=!show;
}
const riderFitForm=$('#riderFitForm'),riderFlexibility=$('#riderFlexibility');
const riderFitStatus=$('#riderFitStatus'),riderFitStorageKey='locklug-rider-measurements';
const fitAutopilotButton=$('#fitAutopilot'),undoFitButton=$('#undoFitAutopilot');
const fitAutopilotStatus=$('#fitAutopilotStatus');
const fitAutopilotKeys=['seatMastExtension','stem','stemAngle','spacer'];
let fitUndo;
function hasFitMeasurements(measurements){
  return ['height','inseam','arm'].every(key=>Number.isFinite(measurements[key])&&measurements[key]>0);
}
function fitAtBottom(contact){
  const rider=riderSilhouette(contact,-Math.PI/2-trackCrankAngle());
  return {rider,side:rider.sides[1]};
}
function fitSaddleExtension(contact,side){
  const {mastAxis,extensionFloor}=contact.fit;
  const range=inputs.get('seatMastExtension')[0];
  const current=Math.max(state.seatMastExtension,extensionFloor);
  const targetDistance=Math.sqrt(side.thighLength**2+side.shinLength**2+
    2*side.thighLength*side.shinLength*Math.cos(radians(30)));
  const delta=sub(side.hip,side.ankle);
  let best=state.seatMastExtension,error=Infinity;
  for(let extension=Number(range.min);extension<=Number(range.max);extension+=Number(range.step)){
    const move=Math.max(extension,extensionFloor)-current;
    const distance=Math.hypot(...add(delta,mul(mastAxis,move)));
    const difference=(distance-targetDistance)**2+.0001*(extension-state.seatMastExtension)**2;
    if(difference<error){best=extension;error=difference;}
  }
  return best;
}
function fitCockpit(contact,rider,side){
  const {steeringAxis,stemDirection,isVelocino}=contact.fit;
  const {shoulder}=riderUpperReference(rider,side,side.hip);
  const armLength=side.armLength;
  // Use a modest bend as a comparison pose and keep the current bar and grip style.
  const gripDistance=armLength*Math.sin(radians(155/2))+rider.height*.017;
  const offset=sub(side.grip,shoulder);
  const reach=Math.sqrt(Math.max(0,gripDistance**2-offset[2]**2));
  const horizontal=norm(vec(offset[0],offset[1]));
  const target=mul(horizontal,reach-Math.hypot(offset[0],offset[1]));
  const stemVector=direction=>isVelocino?add(mul(steeringAxis,.42),mul(direction,.58)):direction;
  const currentStem=mul(stemVector(stemDirection),state.stem);
  const [lengthControl]=inputs.get('stem');
  const [angleControl]=inputs.get('stemAngle');
  const [spacerControl]=inputs.get('spacer');
  let best={stem:state.stem,stemAngle:state.stemAngle,spacer:state.spacer},error=Infinity;
  for(let spacer=Number(spacerControl.min);spacer<=Number(spacerControl.max);spacer++){
    const desired=add(add(currentStem,target),mul(steeringAxis,state.spacer-spacer));
    for(let stemAngle=Number(angleControl.min);stemAngle<=Number(angleControl.max);stemAngle++){
      const pitch=radians(90-state.head+stemAngle);
      const direction=stemVector(vec(Math.cos(pitch),Math.sin(pitch)));
      const stem=clamp(Math.round(dot(desired,direction)/dot(direction,direction)),
        Number(lengthControl.min),Number(lengthControl.max));
      const difference=Math.hypot(...sub(mul(direction,stem),desired))**2+
        .02*((stem-state.stem)**2+(spacer-state.spacer)**2+(stemAngle-state.stemAngle)**2);
      if(difference<error){best={stem,stemAngle,spacer};error=difference;}
    }
  }
  return best;
}
function applyFitAutopilot(){
  const contact=geometry?.riderContact;
  if(!contact?.fit||tubesExploded)return;
  stopPresetSliderAnimation();
  const prior=Object.fromEntries(fitAutopilotKeys.map(key=>[key,state[key]]));
  state.seatMastExtension=fitSaddleExtension(contact,fitAtBottom(contact).side);
  rebuild();
  const fittedContact=geometry.riderContact;
  const {rider,side}=fitAtBottom(fittedContact);
  Object.assign(state,fitCockpit(fittedContact,rider,side));
  const applied=Object.fromEntries(fitAutopilotKeys.map(key=>[key,state[key]]));
  const changed=fitAutopilotKeys.some(key=>prior[key]!==applied[key]);
  if(changed)fitUndo={bike:state,prior,applied};
  animatePresetSliders();
  saveConfiguration();
  rebuild();
  if(!riderGhostOn)setRiderGhost(true);
  showRiderReference=true;
  riderReferenceButton.setAttribute('aria-pressed','true');
  setRiderGeometry(true);
  const final=fitAtBottom(geometry.riderContact);
  const knee=180-riderFitAngles(final.side).find(({label})=>label==='Knee').angle;
  const saddleLimited=knee<25||knee>35;
  const reachLimited=riderUpperReference(final.rider,final.side,final.side.hip).reachGap>1;
  fitAutopilotStatus.textContent=saddleLimited||reachLimited?
    'Starting fit applied within this frame’s adjustment range.':
    changed?'Your starting fit is ready · '+knee+'° knee flexion':'Your current setup already matches the starting fit.';
  if(changed&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    fitAutopilotStatus.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],
      {duration:420,easing:'cubic-bezier(.2,.7,.3,1)'});
  }
}
fitAutopilotButton.onclick=()=>{
  if(hasFitMeasurements(riderFit.measurements))applyFitAutopilot();
  else{
    openRiderMeasurements();
    const hint=$('#riderFitHint');
    hint.hidden=false;
    hint.textContent='Enter your height, inseam, and arm length to use Fit Autopilot.';
    $('#riderHeightFeet').focus();
  }
};
undoFitButton.onclick=()=>{
  if(fitUndo?.bike!==state)return;
  const {prior,applied}=fitUndo;
  for(const key of fitAutopilotKeys){
    if(state[key]===applied[key])state[key]=prior[key];
  }
  fitUndo=null;
  fitAutopilotStatus.textContent='Previous fit restored.';
  animatePresetSliders();
  saveConfiguration();
  rebuild();
};
const riderFitFields=[
  ['weight','Body weight',[20,200,73]],
  ['arm','Shoulder to wrist',[20,90,58]],
  ['inseam','Barefoot inseam',[35,115,81]],
  ['torso','Torso length',[25,95,53]],
  ['shoulders','Shoulder width',[20,70,40]]
];
let riderFit={units:'metric',measurements:{},flexibility:''};
const currentRiderUnits='imperial';
let weightDraft;
try{
  const saved=JSON.parse(localStorage.getItem(riderFitStorageKey));
  if(saved&&['metric','imperial'].includes(saved.units)&&saved.measurements&&typeof saved.measurements==='object')riderFit=saved;
}catch{}
const riderMeasurementSliders=new Map();
const riderHeightSlider=$('#riderHeightSlider'),riderShoeSlider=$('#riderShoeSlider');
const riderDiagramValues=new Map([...riderMeasurementPreview.querySelectorAll('[data-rider-value]')]
  .map(element=>[element.dataset.riderValue,element]));
for(const [key,name,limits] of riderFitFields){
  const field=document.createElement('div'),label=document.createElement('label');
  const input=document.createElement('input');
  const unit=document.createElement('span'),value=document.createElement('span');
  field.className='field';
  value.className='value';
  input.id='riderFit-'+key;
  input.name=key;
  input.type='number';
  input.min='.01';
  input.step='any';
  input.inputMode='decimal';
  label.htmlFor=input.id;
  label.textContent=name;
  value.append(input,unit);
  const slider=document.createElement('input');
  slider.type='range';
  slider.setAttribute('aria-label',name+' slider');
  slider.oninput=()=>{
    input.value=slider.value;
    rememberRiderProportions();
    syncRiderMeasurementSliders();
  };
  riderMeasurementSliders.set(key,{slider,input,limits});
  field.append(label,value,slider);
  $('#riderFitFields').append(field);
}
function riderFitFactor(key,units){
  if(units==='metric')return 1;
  return key==='weight'?.45359237:2.54;
}
function formatRiderWeight(amount){
  return Number(amount.toFixed(6));
}
function readRiderWeight(units){
  const amount=riderFitForm.elements.weight.value;
  if(weightDraft?.display===amount&&weightDraft.displayUnits===units)return weightDraft;
  const value=Number(amount);
  return Number.isFinite(value)&&value>0?{amount,units,kg:value*riderFitFactor('weight',units)}:null;
}
function fillRiderWeight(entry,units){
  const display=entry?(entry.units===units?entry.amount:String(formatRiderWeight(entry.kg/riderFitFactor('weight',units)))):'';
  riderFitForm.elements.weight.value=display;
  weightDraft=entry?{...entry,display,displayUnits:units}:null;
}
function readRiderFitMeasurements(units){
  const measurements={};
  for(const [key] of riderFitFields){
    if(key==='weight')continue;
    const amount=riderFitForm.elements[key].valueAsNumber;
    if(Number.isFinite(amount)&&amount>0)measurements[key]=amount*riderFitFactor(key,units);
  }
  const {heightFeet,heightInches}=riderFitForm.elements;
  const totalInches=Number(heightFeet.value)*12+Number(heightInches.value);
  if(totalInches>0)measurements.height=totalInches*2.54;
  const weight=readRiderWeight(units);
  if(weight)measurements.weight=weight.kg;
  return measurements;
}
function fillRiderFitMeasurements(measurements,units){
  for(const [key] of riderFitFields){
    const input=riderFitForm.elements[key],amount=measurements[key];
    const label=input.nextElementSibling;
    label.textContent=units==='metric'?(key==='weight'?'kg':'cm'):(key==='weight'?'lb':'in');
    if(key!=='weight')input.value=Number.isFinite(amount)?Number((amount/riderFitFactor(key,units)).toFixed(2)):'';
  }
}
const riderDiagramBody=$('#riderDiagramBody'),riderDiagramGuides=$('#riderDiagramGuides');
const riderDiagramArms=$('#riderDiagramArms'),riderDiagramLegs=$('#riderDiagramLegs');
const riderDiagramSvg=riderMeasurementPreview.querySelector('svg'),riderDiagramGround=$('#riderDiagramGround');
const riderDiagramLabels=[...riderDiagramSvg.querySelectorAll('text')].map(label=>[label,Number(label.getAttribute('y'))]);
function reshapeRiderDiagram(measurements,shoeScale){
  const {height=175,inseam=height*.46,torso=height*.30,arm=height*.33,
    shoulders=height*.23,weight=73*(height/175)**3}=measurements;
  const mobile=mobileToolbar.matches;
  const diagramHeight=mobile?470:366;
  const verticalSpace=diagramHeight/366;
  const center=170,ground=Math.round(334*verticalSpace);
  const stature=clamp(height*(mobile?2.15:1.49),115*verticalSpace,ground-12);
  const scale=stature/height;
  riderDiagramSvg.setAttribute('viewBox','0 0 340 '+diagramHeight);
  riderDiagramGround.setAttribute('d',`M100 ${ground+4}h142`);
  for(const [label,y] of riderDiagramLabels)label.setAttribute('y',y*verticalSpace);
  const top=ground-stature;
  const head=stature*.13,neckY=top+head*1.18;
  const crotch=ground-clamp(inseam*scale,stature*.33,stature*.57);
  const shoulderY=clamp(crotch-torso*scale,neckY+5,Math.min(neckY+stature*.10,crotch-stature*.18));
  const shoulder=clamp(shoulders*scale/2,stature*.066,46);
  const build=clamp(Math.cbrt(weight/(73*(height/175)**3)),.72,1.43);
  const chest=shoulder*.80*build,waist=shoulder*.59*build,hip=shoulder*.74*build;
  const armLength=clamp(arm*scale,stature*.20,stature*.46);
  const wristY=shoulderY+armLength*.94,kneeY=crotch+(ground-crotch)*.52;
  const calfY=kneeY+(ground-kneeY)*.31;
  const foot=stature*.047*shoeScale,headWidth=head*.37;
  const outline=[`M ${center} ${top} C ${center-headWidth} ${top} ${center-headWidth*1.25} ${top+head*.40} ${center-headWidth*.82} ${top+head*.69}`,
    `Q ${center-headWidth*.55} ${top+head} ${center} ${top+head} Q ${center+headWidth*.55} ${top+head} ${center+headWidth*.82} ${top+head*.69}`,
    `C ${center+headWidth*1.25} ${top+head*.40} ${center+headWidth} ${top} ${center} ${top} Z`];
  let arms='',legs='';
  for(const side of [-1,1]){
    const x=offset=>center+side*offset;
    const upperArm=shoulder*.23*build;
    const wrist=shoulder+armLength*.23;
    arms+=`M ${x(shoulder-upperArm)} ${shoulderY-6} Q ${x(shoulder+upperArm)} ${shoulderY-5} ${x(shoulder+upperArm*1.18)} ${shoulderY+12}
      Q ${x(wrist)} ${shoulderY+armLength*.51} ${x(wrist+upperArm*.46)} ${wristY}
      Q ${x(wrist+upperArm*.74)} ${wristY+11} ${x(wrist-upperArm*.43)} ${wristY+11}
      L ${x(wrist-upperArm*.58)} ${wristY} Q ${x(shoulder)} ${shoulderY+armLength*.56} ${x(chest*.88)} ${shoulderY+20} Z `;
    legs+=`M ${x(hip)} ${crotch-stature*.09} Q ${x(hip*1.04)} ${crotch+stature*.03} ${x(hip*.81)} ${kneeY}
      C ${x(hip*.88)} ${kneeY+5} ${x(hip*1.04)} ${calfY-6} ${x(hip*1.01)} ${calfY}
      Q ${x(hip*.99)} ${calfY+14} ${x(hip*.71)} ${ground-9}
      Q ${x(hip*.65+foot)} ${ground-7} ${x(hip*.65+foot)} ${ground}
      L ${x(hip*.24)} ${ground} Q ${x(hip*.16)} ${ground-3} ${x(hip*.29)} ${ground-13}
      Q ${x(hip*.19)} ${calfY+16} ${x(hip*.17)} ${calfY}
      Q ${x(hip*.15)} ${calfY-8} ${x(hip*.34)} ${kneeY} Q ${x(hip*.27)} ${crotch+stature*.08} ${x(2)} ${crotch} Z `;
  }
  const mid=shoulderY+(crotch-shoulderY)*.56;
  riderDiagramArms.setAttribute('d',arms);
  riderDiagramLegs.setAttribute('d',legs);
  riderDiagramBody.setAttribute('d',outline.join(' ')+' '+`M ${center-headWidth*.58} ${top+head*.83}
    L ${center-headWidth*.60} ${neckY} Q ${center-shoulder*.82} ${shoulderY-8} ${center-shoulder} ${shoulderY}
    Q ${center-chest} ${mid-10} ${center-waist} ${mid} Q ${center-hip*1.08} ${crotch-26} ${center-hip} ${crotch-14}
    Q ${center-hip*.80} ${crotch} ${center} ${crotch+2} Q ${center+hip*.80} ${crotch} ${center+hip} ${crotch-14}
    Q ${center+hip*1.08} ${crotch-26} ${center+waist} ${mid} Q ${center+chest} ${mid-10} ${center+shoulder} ${shoulderY}
    Q ${center+shoulder*.82} ${shoulderY-8} ${center+headWidth*.60} ${neckY} L ${center+headWidth*.58} ${top+head*.83} Z`);
  riderDiagramGuides.setAttribute('d',`M 58 ${top} h12 m-6 0 V ${ground} m-6 0 h12
    M ${center-shoulder} ${shoulderY+3} v10 m0 -5 H ${center+shoulder} m0 -5 v10
    M ${center} ${neckY+4} V ${crotch} m-4 0 h8
    M ${center+5} ${crotch+6} h7 V ${ground} m-5 0 h10
    M ${center+shoulder+3} ${shoulderY+10} L ${center+shoulder+armLength*.23+7} ${wristY}
    M ${center+hip*.24} ${ground+5} h ${hip*.41+foot}`);
}
function syncRiderMeasurementSliders(){
  const {heightFeet,heightInches,shoeSystem,shoeSize}=riderFitForm.elements;
  const totalInches=Number(heightFeet.value)*12+Number(heightInches.value);
  riderHeightSlider.value=totalInches||69;
  const displayedHeight=totalInches?Math.floor(totalInches/12)+'′ '+Number((totalInches%12).toFixed(2))+'″':'—';
  riderHeightSlider.setAttribute('aria-valuetext',totalInches?
    Math.floor(totalInches/12)+' feet '+Number((totalInches%12).toFixed(2))+' inches':'Height unset');
  riderDiagramValues.get('height').textContent=displayedHeight;
  const [min,max,start]=shoeSystem.value==='eu'?[22,54,42]:shoeSystem.value==='us-kids'?[1,13.5,4]:[1,20,9];
  Object.assign(riderShoeSlider,{min,max,value:shoeSize.value||start});
  riderShoeSlider.setAttribute('aria-valuetext',shoeSize.value?shoeSize.value:'Shoe size unset');
  riderDiagramValues.get('shoe').textContent=shoeSize.value?
    shoeSize.value+' '+(shoeSystem.value==='eu'?'EU':shoeSystem.value==='uk'?'UK':'US'):'—';
  for(const [key,{slider,input,limits}] of riderMeasurementSliders){
    const factor=riderFitFactor(key,currentRiderUnits);
    const [min,max,start]=limits.map(value=>Math.round(value/factor));
    Object.assign(slider,{min,max,step:.1,value:input.value||start});
    const unit=currentRiderUnits==='metric'?(key==='weight'?'kg':'cm'):(key==='weight'?'lb':'in');
    const display=input.value?Number(Number(input.value).toFixed(2))+' '+unit:'—';
    slider.setAttribute('aria-valuetext',input.value?display:'Measurement unset');
    riderDiagramValues.get(key).textContent=display;
  }
  const shoe=shoeSize.valueAsNumber;
  const shoeScale=shoe>0?clamp(1+(shoe-start)/(max-min)*.46,.75,1.25):1;
  reshapeRiderDiagram(readRiderFitMeasurements(currentRiderUnits),shoeScale);
}
let riderProportions;
function rememberRiderProportions(){
  riderProportions=readRiderFitMeasurements(currentRiderUnits);
}
function scaleRiderProportions(){
  const height=readRiderFitMeasurements(currentRiderUnits).height;
  if(!height||!riderProportions)return;
  const ratio=height/(riderProportions.height??175);
  for(const [key] of riderFitFields){
    const original=riderProportions[key];
    if(original===undefined)continue;
    const scaled=original*(key==='weight'?ratio**3:ratio);
    const amount=scaled/riderFitFactor(key,currentRiderUnits);
    if(Number.isFinite(amount))riderFitForm.elements[key].value=Number(amount.toFixed(key==='weight'?6:2));
  }
}
mobileToolbar.addEventListener('change',syncRiderMeasurementSliders);
riderHeightSlider.oninput=()=>{
  const inches=riderHeightSlider.valueAsNumber;
  riderFitForm.elements.heightFeet.value=Math.floor(inches/12);
  riderFitForm.elements.heightInches.value=inches%12;
  scaleRiderProportions();
  syncRiderMeasurementSliders();
};
riderShoeSlider.oninput=()=>{
  riderFitForm.elements.shoeSize.value=riderShoeSlider.value;
  syncRiderMeasurementSliders();
};
riderFitForm.addEventListener('input',event=>{
  showRiderMeasurementPreview(true);
  const {name,type}=event.target;
  if(type==='number'){
    if(name==='heightFeet'||name==='heightInches')scaleRiderProportions();
    else if(riderMeasurementSliders.has(name))rememberRiderProportions();
    syncRiderMeasurementSliders();
  }else if(name==='shoeSystem')syncRiderMeasurementSliders();
  schedule();
});
function restoreRiderFit(){
  fillRiderFitMeasurements(riderFit.measurements,currentRiderUnits);
  const {heightFeet,heightInches,shoeSystem,shoeSize}=riderFitForm.elements;
  const height=riderFit.measurements.height;
  const hundredths=height>0?Math.round(height/2.54*100):0;
  heightFeet.value=hundredths?Math.floor(hundredths/1200):'';
  heightInches.value=hundredths?(hundredths%1200)/100:'';
  shoeSystem.value=riderFit.shoe?.system??'us-men';
  if(shoeSystem.selectedIndex<0)shoeSystem.selectedIndex=0;
  shoeSize.value=riderFit.shoe?.size??'';
  const weight=riderFit.measurements.weight;
  const entry=riderFit.weightEntry;
  fillRiderWeight(weight>0?{kg:weight,amount:entry?.amount??String(weight),units:entry?.units??'metric'}:null,currentRiderUnits);
  riderFlexibility.value=[...riderFlexibility.options].some(option=>option.value===riderFit.flexibility)?riderFit.flexibility:'';
  rememberRiderProportions();
  syncRiderMeasurementSliders();
  riderFitStatus.textContent='';
}
function openRiderMeasurements(){
  if(riderFitPanel.hasAttribute('data-open'))return;
  clearTimeout(riderMeasurementCloseTimer);
  riderFitPanel.removeAttribute('data-closing');
  if(paintShop.hasAttribute('data-open'))setPaintShopOpen(false);
  restoreRiderFit();
  restoreRiderForm();
  riderFitPanel.setAttribute('data-open','');
  riderFitPanel.inert=false;
  configurationRail.inert=true;
  riderFitTrigger.setAttribute('aria-expanded','true');
  riderFitPanel.scrollTop=0;
  $('#riderFitHint').hidden=true;
  if(geometry?.riderContact&&!tubesExploded){
    previewWasOnBeforeMeasurements=riderGhostOn;
    if(!riderGhostOn)setRiderGhost(true);
    animateRiderMeasurementCamera(true);
  }
  showRiderMeasurementPreview(true);
  $('#closeRiderFit').focus({preventScroll:true});
}
function openRiderPreferences(){
  openRiderMeasurements();
  $('#riderPreferences').scrollIntoView({block:'start'});
  $('#riderPreferencesTitle').focus({preventScroll:true});
}
function closeRiderMeasurements(){
  if(!riderMotionPreference.matches){
    riderFitPanel.dataset.closing=previewWasOnBeforeMeasurements?'preview':'studio';
    clearTimeout(riderMeasurementCloseTimer);
    riderMeasurementCloseTimer=setTimeout(()=>riderFitPanel.removeAttribute('data-closing'),riderMeasurementCloseDuration);
  }
  riderFitPanel.removeAttribute('data-open');
  riderFitPanel.inert=true;
  configurationRail.inert=false;
  riderFitTrigger.setAttribute('aria-expanded','false');
  showRiderMeasurementPreview(false);
  if(previewWasOnBeforeMeasurements!==undefined&&riderGhostOn!==previewWasOnBeforeMeasurements){
    setRiderGhost(previewWasOnBeforeMeasurements,riderMeasurementCloseDuration);
  }
  previewWasOnBeforeMeasurements=undefined;
  animateRiderMeasurementCamera(false);
  riderFitTrigger.focus({preventScroll:true});
  schedule();
}
riderFitTrigger.onclick=openRiderMeasurements;
$('#closeRiderFit').onclick=closeRiderMeasurements;
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!event.defaultPrevented&&riderFitPanel.hasAttribute('data-open')&&!$('dialog[open]')){
    event.preventDefault();
    closeRiderMeasurements();
  }
});
riderFitForm.onsubmit=event=>{
  event.preventDefault();
  const measurements=readRiderFitMeasurements(currentRiderUnits);
  const weight=readRiderWeight(currentRiderUnits);
  const {shoeSystem,shoeSize}=riderFitForm.elements;
  const size=shoeSize.valueAsNumber;
  riderFit={units:currentRiderUnits,measurements,
    shoe:size>0?{system:shoeSystem.value,size}:null,
    weightEntry:weight?{amount:weight.amount,units:weight.units}:null,
    flexibility:riderFlexibility.value};
  try{
    localStorage.setItem(riderFitStorageKey,JSON.stringify(riderFit));
    riderFitStatus.textContent='Measurements saved on this browser.';
  }catch{
    riderFitStatus.textContent='Measurements available for this visit.';
  }
  closeRiderMeasurements();
};
let riderProfile;
for(const [name,question,options] of [
  ['ride','Where will you ride most?',riderRides],
  ['feel','How do you want it to feel?',riderFeel],
  ['style','What style feels like you?',riderStyle]
]){
  const field=document.createElement('fieldset'),legend=document.createElement('legend'),choices=document.createElement('div');
  legend.textContent=question;
  choices.className='rider-choices';
  for(const [value,option] of Object.entries(options)){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='radio';
    input.name=name;
    input.value=value;
    input.required=true;
    label.append(input,typeof option==='string'?option:option.label);
    choices.append(label);
  }
  field.append(legend,choices);
  $('#riderQuestions').append(field);
}
function validRiderProfile(profile){
  return profile&&Object.hasOwn(riderRides,profile.ride)&&Object.hasOwn(riderFeel,profile.feel)
    &&Object.hasOwn(riderStyle,profile.style)&&typeof profile.goal==='string';
}
try{
  const profile=JSON.parse(localStorage.getItem(riderStorageKey));
  if(validRiderProfile(profile))riderProfile=profile;
}catch{}
function showRiderBrief(){
  if(!riderProfile)return;
  const {ride,feel,style,goal}=riderProfile;
  const direction=riderRides[ride],finish=riderStyle[style];
  const feelLabel=riderFeel[feel];
  const bike=ride==='city'&&feel==='upright'?{preset:'velocino',bike:'VeloPino'}:direction;
  $('#riderBriefSummary').textContent=`${direction.label} · ${feelLabel} · ${finish.label}`;
  $('#riderBriefGoal').hidden=!goal;
  $('#riderBriefGoal').textContent=goal;
  $('#riderBikePreview').replaceChildren(stockBikeImage(bike.preset));
  $('#riderBikeName').textContent=bike.bike+' starting point';
  $('#riderPaintSample').style.background=finish.swatch;
  $('#riderPaintName').textContent=finish.name;
  $('#riderBrief').hidden=false;
  $('#startRiderBuild').onclick=()=>{
    closeRiderMeasurements();
    loadStudioBike({preset:bike.preset,settings:{...defaults,...bikePresets[bike.preset]},
      currentBike:bike.preset==='current'?null:defaults,paint:finish.paint});
  };
}
function restoreRiderForm(){
  if(!riderProfile)return;
  for(const key of ['ride','feel','style'])riderForm.elements[key].value=riderProfile[key];
  riderGoal.value=riderProfile.goal;
  showRiderBrief();
}
riderForm.onsubmit=event=>{
  event.preventDefault();
  const fields=new FormData(riderForm);
  const profile={ride:fields.get('ride'),feel:fields.get('feel'),style:fields.get('style'),goal:riderGoal.value.trim()};
  if(!validRiderProfile(profile))return;
  try{
    localStorage.setItem(riderStorageKey,JSON.stringify(profile));
    $('#riderPreferenceStatus').textContent='Rider brief saved on this browser.';
  }catch{
    $('#riderPreferenceStatus').textContent='Rider brief available for this visit.';
  }
  riderProfile=profile;
  showRiderBrief();
  $('#startRiderBuild').focus();
};
function makeGalleryCard(key,bike){
  const entry=document.createElement('div'),card=document.createElement('button'),preview=bike.settings?document.createElement('canvas'):stockBikeImage(key);
  const credit=document.createElement('span'),like=document.createElement('button');
  const design=document.createElement('div'),title=document.createElement('span');
  design.className='studio-gallery-design';
  title.className='gallery-card-title';
  title.textContent=bike.name;
  like.className='gallery-card-like';
  entry.className='studio-gallery-entry';
  entry.dataset.galleryKey=key;
  card.type=like.type='button';
  card.className='studio-gallery-card';
  card.setAttribute('aria-label','Open '+bike.name);
  preview.setAttribute('aria-hidden','true');
  card.append(preview,title);
  card.onclick=()=>openGalleryDesign(key);
  credit.className='gallery-credit';
  credit.textContent=bike.size?bike.designer+' · '+bike.size:bike.designer;
  design.append(card,like);
  entry.append(design,credit);
  galleryLikeButtons.set(key,like);
  updateGalleryLike(like,key);
  if(bike.settings)galleryThumbnailObserver.observe(preview);
  return entry;
}
const galleryThumbnailObserver=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries){
    if(!isIntersecting)continue;
    galleryThumbnailObserver.unobserve(target);
    const key=target.closest('[data-gallery-key]')?.dataset.galleryKey;
    const bike=studioGalleryBikes[key]??communityGalleryBikes.get(key);
    if(!bike)continue;
    requestAnimationFrame(()=>{
      if(!target.isConnected)return;
      renderingPresetThumbnail=true;
      const previewSize=mobileToolbar.matches?undefined:{width:180,height:114};
      try{drawPresetPreview(bike.preset,defaults,target,previewSize,bike);}
      finally{renderingPresetThumbnail=false;rebuild();}
    });
  }
},{rootMargin:'100px'});
for(const [key,bike] of Object.entries(studioGalleryBikes))galleryNode.append(makeGalleryCard(key,bike));
async function refreshCommunityGallery(){
  const request=++galleryRequest;
  try{
    const result=await studioRequest('gallery');
    if(request!==galleryRequest)return;
    const next=new Set(result.builds.map(bike=>bike.key));
    for(const [key,bike] of communityGalleryBikes){
      if(next.has(key))continue;
      bike.entry.remove();
      communityGalleryBikes.delete(key);
      galleryLikeButtons.delete(key);
      galleryDetailPreviews.delete(key);
    }
    for(const bike of result.builds){
      const existing=communityGalleryBikes.get(bike.key);
      if(existing){
        existing.designer=bike.designer;
        existing.entry.querySelector('.gallery-credit').textContent=bike.designer;
        continue;
      }
      communityGalleryBikes.set(bike.key,bike);
      bike.entry=makeGalleryCard(bike.key,bike);
      galleryNode.append(bike.entry);
    }
    applyGalleryVotes(result.votes);
  }catch{
    if(request!==galleryRequest)return;
  }
  if(location.hash.startsWith('#gallery/build-'))syncStudioPage(false);
}
const feedbackEmail='gerry@gnice.com';
const feedbackByEmail=studioUsesFirebase||location.protocol==='file:';
const feedbackForm=$('#studioFeedbackForm');
const feedbackEmailLink=$('#studioFeedbackEmail');
const feedbackMessage=$('#studioFeedbackMessage');
function feedbackEmailDraft(message){
  return 'mailto:'+feedbackEmail+'?subject='+encodeURIComponent('LOCKLUG Studio feedback')+
    '&body='+encodeURIComponent(message.replace(/\r?\n/g,'\r\n'));
}
if(feedbackByEmail){
  $('#sendStudioFeedback').textContent='Open email draft';
  $('#studioFeedbackEmailOption').hidden=false;
  feedbackMessage.addEventListener('input',()=>{
    feedbackEmailLink.href=feedbackEmailDraft(feedbackMessage.value.trim());
  });
}
feedbackForm.onsubmit=async event=>{
  event.preventDefault();
  const form=event.currentTarget,message=$('#studioFeedbackMessage').value.trim();
  if(!message){studioLibraryStatus.textContent='Enter a message before sending.';return;}
  if(feedbackByEmail){
    feedbackEmailLink.href=feedbackEmailDraft(message);
    feedbackEmailLink.click();
    studioLibraryStatus.textContent='Send the draft from your email app. You can also copy your message and email '+feedbackEmail+'.';
    return;
  }
  form.inert=true;
  try{
    await studioRequest('feedback','POST',{message});
    form.reset();
    studioLibraryStatus.textContent='Thanks for sending feedback.';
  }catch(error){
    studioLibraryStatus.textContent=error.message;
  }finally{form.inert=false;}
};
studioProfileForm.onsubmit=event=>{
  event.preventDefault();
  const name=studioProfileName.value.trim();
  if(name)changeStudioAccount(studioProfileForm,'profile','PATCH',{name},'Profile saved.');
  else studioLibraryStatus.textContent='Enter a display name.';
};
studioBikeForm.onsubmit=event=>{
  event.preventDefault();
  const name=studioBikeName.value.trim();
  if(!name){studioLibraryStatus.textContent='Enter a bike name.';return;}
  const bike={name,preset:activeBikePreset,settings:{...state},currentBike:currentBike&&{...currentBike},paint:{...paint},environment};
  if(studioAccount?.user){
    changeStudioAccount(studioBikeForm,'bikes','POST',bike,!studioUsesFirebase&&citySprintEntry
      ?'Entry saved. Choose Share to gallery to publish it.':'Bike saved.').then(success=>{
        if(success)citySprintEntry=undefined;
      });
    return;
  }
  if(saveStudioProfile({...studioProfile,bikes:[bike,...studioProfile.bikes]},'Bike saved.'))showSavedStudioBikes();
};
const studioMenuToggle=$('#studioMenuToggle'),studioLibraryTitle=$('#studioLibraryTitle');
const studioPageLinks=[...studioMenu.querySelectorAll('[data-library]')];
const galleryBikePreview=$('#galleryBikePreview'),galleryDetailPreviews=new Map();
const backFromStudioPage=$('#closeStudioLibrary');
let afterStudioPage;
const measureBikeForm=$('#measureBikeForm');
const measureSetup=[
  ['bbHeight','Bottom bracket height',280,150,550],
  ['rearDiameter','Rear tire outside diameter',672,240,900],
  ['frontDiameter','Front tire outside diameter',672,240,900],
  ['fork','Fork axle to crown',370,200,540],
  ['rake','Fork offset',42,20,65]
];
const frameMeasures=[
  ['b','r','Crank axis to rear axle'],
  ['b','h','Crank axis to head tube top'],
  ['r','h','Rear axle to head tube top'],
  ['b','l','Crank axis to head tube bottom'],
  ['r','l','Rear axle to head tube bottom'],
  ['b','s','Crank axis to seat tube top'],
  ['r','s','Rear axle to seat tube top'],
  ['h','l','Head tube length',true],
  ['s','h','Seat tube top to head tube top',true],
  ['s','l','Seat tube top to head tube bottom',true]
];
const measureBikeFields=[];
const measureBikeStatus=$('#measureBikeStatus'),measureBikeResults=$('#measureBikeResults');
const applyMeasuredBike=$('#applyMeasuredBike'),measureBikeDiagram=$('#measureBikeDiagram');
let measuredBikeFit,activeFrameMeasure=1,measureBikePhotoUrl,measuredFrameEvidence;
const measuredInputSources=new Map();
const measuredPhotoReferences=new Map();
const measureFrameBuild=$('#measureFrameBuild');
try{measuredFrameEvidence=JSON.parse(localStorage.getItem('locklug-measured-frame-evidence')||'null');}catch{}
function makeMeasureInput(name,label,value,min,max){
  const wrapper=document.createElement('div'),caption=document.createElement('label'),input=document.createElement('input');
  input.type='number';input.step='any';input.inputMode='decimal';
  Object.assign(input,{name,id:'bike-measure-'+name,value,min,max});
  caption.htmlFor=input.id;
  caption.textContent=label;
  wrapper.append(caption,input);
  return {wrapper,input,caption};
}
for(const [key,label,value,min,max] of measureSetup){
  const field=makeMeasureInput(key,label+' (mm)',value,min,max);
  field.input.required=true;
  $('#measureBikeSetup').append(field.wrapper);
}
for(const [key,label] of [['rearRim','Rear rim'],['frontRim','Front rim']]){
  const wrapper=document.createElement('div'),caption=document.createElement('label'),select=document.createElement('select');
  select.id=select.name=key+'Measure';
  caption.htmlFor=select.id;
  caption.textContent=label;
  for(const [value,title] of wheelSizes)select.add(new Option(title,value));
  select.value=622;
  wrapper.append(caption,select);
  $('#measureBikeSetup').append(wrapper);
}
for(const [index,[,,label,optional]] of frameMeasures.entries()){
  const field=makeMeasureInput('distance'+index,label+(optional?' (check)':' (mm)'),'',
    1,2500);
  field.wrapper.className='measure-bike-row';
  const residual=document.createElement('output');
  residual.setAttribute('for',field.input.id);
  residual.title='Calculated minus measured';
  const source=document.createElement('small');
  source.className='measurement-source';
  field.wrapper.append(residual,source);
  field.input.addEventListener('focus',()=>{
    activeFrameMeasure=index;
    drawMeasuredFrame(measuredBikeFit?.points);
  });
  measureBikeFields.push({...field,residual,source});
  $('#measureBikeFields').append(field.wrapper);
}
function measuredFramePoints(parameters,drop){
  const [rear,headX,headY,lowerX,lowerY,seatX,seatY]=parameters;
  return {b:[0,0],r:[-rear,drop],h:[headX,headY],l:[lowerX,lowerY],s:[seatX,seatY]};
}
function solveMeasuredFrame(distances,drop){
  if(!distances.slice(0,7).every(value=>Number.isFinite(value)&&value>0)||distances[0]<=Math.abs(drop))return null;
  const radius=distances[0];
  const rear=Math.sqrt(radius**2-drop**2);
  const estimate=(a,b)=>{
    const along=(a*a+radius*radius-b*b)/(2*radius);
    const above=Math.sqrt(Math.max(1,a*a-along*along));
    return [(-rear*along+drop*above)/radius,(drop*along+rear*above)/radius];
  };
  let parameters=[rear,...estimate(distances[1],distances[2]),...estimate(distances[3],distances[4]),...estimate(distances[5],distances[6])];
  const entries=frameMeasures.map(([a,b],i)=>({a,b,i,value:distances[i]})).filter(({value})=>value>0);
  const residuals=candidate=>{
    const points=measuredFramePoints(candidate,drop);
    return entries.map(({a,b,value})=>Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1])-value);
  };
  const cost=errors=>errors.reduce((sum,error)=>sum+error*error,0);
  let errors=residuals(parameters);
  // Refine the tape-measure intersections against all supplied readings.
  for(let iteration=0;iteration<32;iteration++){
    const columns=parameters.map((_,key)=>{
      const shifted=parameters.map((value,index)=>value+(index===key?.01:0));
      return residuals(shifted).map((value,index)=>(value-errors[index])*100);
    });
    const dotValues=(a,b)=>a.reduce((sum,value,index)=>sum+value*b[index],0);
    const system=columns.map((column,i)=>[...columns.map((other,j)=>dotValues(column,other)+(i===j?.002:0)),-dotValues(column,errors)]);
    for(let pivot=0;pivot<system.length;pivot++){
      const row=system[pivot],diagonal=row[pivot];
      for(let j=pivot;j<row.length;j++)row[j]/=diagonal;
      for(let i=0;i<system.length;i++){
        if(i===pivot)continue;
        const target=system[i],factor=target[pivot];
        for(let j=pivot;j<row.length;j++)target[j]-=factor*row[j];
      }
    }
    const candidate=parameters.map((value,i)=>value+system[i].at(-1));
    const next=residuals(candidate);
    if(cost(next)>=cost(errors)-1e-8)break;
    parameters=candidate;
    errors=next;
  }
  const points=measuredFramePoints(parameters,drop);
  const {h,l,s}=points;
  if(!(parameters[0]>0&&h[0]>0&&l[0]>0&&h[1]>l[1]&&l[1]>0&&s[0]<0&&s[1]>0))return null;
  const degrees=180/Math.PI;
  const settings={reach:h[0],stack:h[1],headLength:Math.hypot(l[0]-h[0],h[1]-l[1]),
    head:Math.atan2(h[1]-l[1],l[0]-h[0])*degrees,seat:Math.atan2(s[1],-s[0])*degrees,
    seatTubeLength:Math.hypot(...s),stay:Math.hypot(...points.r),drop};
  return {points,settings,errors:entries.map(({i},index)=>[i,errors[index]]),rms:Math.sqrt(cost(errors)/errors.length)};
}
function drawMeasuredFrame(points={b:[0,0],r:[-385,52],h:[410,490],l:[439,390],s:[-140,522]}){
  const svgNS='http://www.w3.org/2000/svg';
  const shape=(tag,attributes,label)=>{
    const node=document.createElementNS(svgNS,tag);
    for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
    if(label)node.textContent=label;
    return node;
  };
  const xs=Object.values(points).map(([x])=>x),ys=Object.values(points).map(([,y])=>y);
  const left=Math.min(...xs),top=Math.max(...ys);
  const scale=Math.min(490/(Math.max(...xs)-left),210/(top-Math.min(...ys)));
  const position=key=>[72+(points[key][0]-left)*scale,42+(top-points[key][1])*scale];
  const line=(a,b,stroke,width)=>{const [x1,y1]=position(a),[x2,y2]=position(b);
    return shape('line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-linecap':'round'});};
  const edges=[['b','r'],['r','s'],['s','h'],['h','l'],['l','b'],['b','s']];
  const [a,b]=frameMeasures[activeFrameMeasure];
  measureBikeDiagram.replaceChildren(...edges.map(([start,end])=>line(start,end,'#718077',3)),line(a,b,'#cdb6ff',5));
  for(const [key,label,dx,dy] of [['b','Crank axis',0,21],['r','Rear axle',0,21],['h','Head top',0,-13],
    ['l','Head bottom',8,21],['s','Seat top',0,-13]]){
    const [cx,cy]=position(key);
    measureBikeDiagram.append(shape('circle',{cx,cy,r:5,fill:'#e6d9ff'}),
      shape('text',{x:cx+dx,y:cy+dy,fill:'#edf2eb','text-anchor':'middle','font-size':15},label));
  }
}
function updateMeasuredBike(){
  const form=measureBikeForm.elements;
  const values=Object.fromEntries(measureSetup.map(([key])=>[key,form[key].valueAsNumber]));
  const distances=measureBikeFields.map(({input})=>input.valueAsNumber);
  measuredBikeFit=solveMeasuredFrame(distances,values.rearDiameter/2-values.bbHeight);
  if(!measureSetup.every(([key,, ,min,max])=>values[key]>=min&&values[key]<=max))measuredBikeFit=null;
  for(const {input,residual,source} of measureBikeFields){
    residual.value='';residual.removeAttribute('data-check');
    const photo=measuredPhotoReferences.get(input.name);
    const inputSource=measuredInputSources.get(input.name);
    source.textContent=input.value?(inputSource??'Bench'):'';
    if(Number.isFinite(photo)&&inputSource!=='Photo estimate'){
      source.textContent+=(source.textContent?' · ':'')+'Photo estimate '+photo.toFixed(1)+' mm';
    }
    source.hidden=!source.textContent;
  }
  applyMeasuredBike.disabled=true;
  measureBikeResults.hidden=!measuredBikeFit;
  drawMeasuredFrame(measuredBikeFit?.points);
  if(!measuredBikeFit){
    measureBikeStatus.textContent=distances.slice(0,7).every(value=>value>0)?
      'Check the ground setup and distances. They must describe a conventional rigid frame.':
      'Enter the seven frame distances to solve. Check measurements are optional.';
    return;
  }
  const fit=measuredBikeFit;
  const frontRim=Number(form.frontRimMeasure.value),rearRim=Number(form.rearRimMeasure.value);
  const frontTire=tireWidthFromHeight((values.frontDiameter-frontRim)/2);
  const rearTire=tireWidthFromHeight((values.rearDiameter-rearRim)/2);
  Object.assign(fit.settings,{frontRim,rearRim,frontTire,rearTire,fork:values.fork,rake:values.rake});
  const angle=radians(fit.settings.head),axis=vec(-Math.cos(angle),Math.sin(angle));
  const crown=sub(vec(...fit.points.l),mul(axis,9));
  const axle=add(crown,add(mul(axis,-Math.sqrt(values.fork**2-values.rake**2)),
    mul(vec(Math.sin(angle),Math.cos(angle)),values.rake)));
  const groundError=axle[1]-values.frontDiameter/2+values.bbHeight;
  const trail=(values.frontDiameter/2*Math.cos(angle)-values.rake)/Math.sin(angle);
  const rows=[['Reach',fit.settings.reach],['Stack',fit.settings.stack],['Front center',axle[0]],
    ['Rear center',-fit.points.r[0]],['Wheelbase',axle[0]-fit.points.r[0]],['Geometric trail',trail],['Fork setup mismatch',groundError]];
  showGalleryEstimates(measureBikeResults,rows.map(([label])=>label),rows.map(([,value])=>value.toFixed(1)+' mm'));
  for(const [index,error] of fit.errors){
    const output=measureBikeFields[index].residual;
    output.value=(error>=0?'+':'')+error.toFixed(1)+' mm';
    output.toggleAttribute('data-check',Math.abs(error)>2);
  }
  const outOfRange=Object.entries(fit.settings).filter(([key,value])=>{
    const input=inputs.get(key)?.[0];
    return input?.type==='range'&&(value<Number(input.min)-1e-6||value>Number(input.max)+1e-6);
  }).map(([key])=>inputs.get(key)[0].getAttribute('aria-label').replace(/ slider$/,''));
  const worst=fit.errors.reduce((a,b)=>Math.abs(a[1])>=Math.abs(b[1])?a:b);
  const status=[`Fit error (RMS) ${fit.rms.toFixed(2)} mm.`];
  if(fit.errors.some(([index])=>measuredInputSources.get('distance'+index)==='Photo estimate')){
    status.push('This solve includes photo estimates. Replace them with bench readings to verify the geometry.');
  }
  if(fit.errors.length===7)status.push('Add a check measurement to catch tape errors.');
  if(Math.abs(worst[1])>2)status.push('Recheck '+frameMeasures[worst[0]][2].toLowerCase()+' first.');
  if(outOfRange.length)status.push('Outside the editor range: '+outOfRange.join(', ')+'.');
  if(Math.abs(groundError)>3)status.push('Check tire diameters and fork dimensions before opening the model.');
  measureBikeStatus.textContent=status.join(' ');
  applyMeasuredBike.disabled=outOfRange.length>0||Math.abs(groundError)>3||Math.abs(worst[1])>2;
}
measureBikeForm.addEventListener('input',event=>{
  if(event.target.type==='number'&&event.target.name)measuredInputSources.set(event.target.name,'Bench');
  updateMeasuredBike();
});
measureBikeForm.onsubmit=event=>{
  event.preventDefault();
  if(applyMeasuredBike.disabled||!measuredBikeFit)return;
  const dimensions=Object.fromEntries(Object.entries(measuredBikeFit.settings).map(([key,value])=>[key,Number(value.toFixed(2))]));
  const preset=measureFrameBuild.value;
  const fromHardtail=activeBikePreset==='downhillHardtail'?{...state}:{...defaults,...bikePresets.downhillHardtail};
  const compatible=preset==='downhillHardtail'?fromHardtail:defaults;
  const settings={...compatible,...dimensions,fixtures:0,explode:0};
  const readings=measuredBikeFit.errors.map(([index,error])=>{
    const {input}=measureBikeFields[index];
    return [frameMeasures[index][2],input.valueAsNumber,measuredInputSources.get(input.name)??'Bench',
      measuredPhotoReferences.get(input.name)??null,Number(error.toFixed(3))];
  });
  const compare=$('#compareMeasuredHardtail').checked;
  closeStudioPage(()=>{
    if(compare){
      loadStudioBike({preset:'downhillHardtail',settings:fromHardtail,paint,environment});
      pinFrameRevision.click();
    }
    loadStudioBike({preset,settings,paint,environment});
    orient('Side');
    if(compare)revisionCompare.open=true;
    const actualPoints={b:geometry.bb,r:geometry.rear,h:geometry.headTop,l:geometry.headBottom,s:geometry.seatTop};
    const forwardReadings=readings.map(row=>{
      const [a,b]=frameMeasures.find(measure=>measure[2]===row[0]);
      return [...row,Number((Math.hypot(...sub(actualPoints[a],actualPoints[b]))-row[1]).toFixed(3))];
    });
    measuredFrameEvidence={key:snapshotBuildReview().key,readings:forwardReadings};
    try{localStorage.setItem('locklug-measured-frame-evidence',JSON.stringify(measuredFrameEvidence));}catch{}
  });
};
$('#measureBikeExample').onclick=()=>{
  const form=measureBikeForm.elements;
  const rearDiameter=672,frontDiameter=672,drop=52,fork=370,rake=42,height=rearDiameter/2-drop;
  const angle=radians(74),head=[410,490],axis=[-Math.cos(angle),Math.sin(angle)];
  const lower=[head[0]-axis[0]*105,head[1]-axis[1]*105];
  const seat=[-Math.cos(radians(75))*540,Math.sin(radians(75))*540];
  const rear=[-Math.sqrt(390**2-drop**2),drop];
  const axleY=lower[1]-axis[1]*(9+Math.sqrt(fork**2-rake**2))+rake*Math.cos(angle);
  const setup={bbHeight:height,rearDiameter,frontDiameter:2*(height+axleY),fork,rake};
  for(const [key,value] of Object.entries(setup))form[key].value=value.toFixed(2);
  form.frontRimMeasure.value=584;form.rearRimMeasure.value=622;
  const points={b:[0,0],r:rear,h:head,l:lower,s:seat};
  frameMeasures.forEach(([a,b],index)=>{
    const input=measureBikeFields[index].input;
    input.value=Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1]).toFixed(2);
    measuredInputSources.set(input.name,'Example');
  });
  updateMeasuredBike();
};
const measurePhoto=$('#measureBikePhoto'),removeMeasurePhoto=$('#measureBikeRemovePhoto');
const measurePhotoStatus=$('#measureBikePhotoStatus'),measurePhotoMeasure=$('#measurePhotoMeasure');
const measurePhotoScale=$('#measurePhotoScale'),measurePhotoPrompt=$('#measurePhotoPrompt');
const measurePhotoPins=$('#measurePhotoPins'),measurePhotoUndo=$('#measurePhotoUndo'),measurePhotoFill=$('#measurePhotoFill');
const photoLandmarks=[
  ['t','Top of rear tire'],['g','Bottom of rear tire'],['r','Rear axle center'],
  ['b','Crank axis center'],['h','Head tube top center'],['l','Head tube bottom center'],['s','Seat tube top center']
];
const markedPhotoPoints=[];
function syncMeasurementPhotoPoints(){
  measurePhotoPins.replaceChildren(...markedPhotoPoints.map(([x,y],index)=>{
    const pin=document.createElement('span');
    pin.textContent=index+1;
    pin.style.left=x*100+'%';
    pin.style.top=y*100+'%';
    return pin;
  }));
  const next=photoLandmarks[markedPhotoPoints.length];
  measurePhotoPrompt.textContent=next?`${markedPhotoPoints.length+1} of ${photoLandmarks.length} · Tap ${next[1].toLowerCase()}.`:
    'All points marked. Fill the frame fields to review the estimate.';
  measurePhotoUndo.disabled=!markedPhotoPoints.length;
  measurePhotoFill.disabled=Boolean(next)||!measurePhotoScale.value||!measurePhotoScale.validity.valid;
}
function measureBikeFromPhoto(marks,imageWidth,imageHeight,diameter){
  const points=Object.fromEntries(photoLandmarks.map(([key],i)=>[key,[marks[i][0]*imageWidth,marks[i][1]*imageHeight]]));
  const vector=(a,b)=>[points[b][0]-points[a][0],points[b][1]-points[a][1]];
  const down=vector('t','g');
  const pixelDiameter=Math.hypot(...down);
  if(pixelDiameter<12||down[1]<=0)return null;
  const scale=diameter/pixelDiameter;
  const [dx,dy]=vector('b','g');
  const bbHeight=scale*(dx*down[0]+dy*down[1])/pixelDiameter;
  const distances=frameMeasures.slice(0,7).map(([a,b])=>Math.hypot(...vector(a,b))*scale);
  if(!(bbHeight>=150&&bbHeight<=550&&distances.every(value=>value>=1&&value<=2500)))return null;
  return {bbHeight,distances};
}
measurePhoto.addEventListener('click',event=>{
  if(markedPhotoPoints.length>=photoLandmarks.length||!measurePhoto.naturalWidth)return;
  const rect=measurePhoto.getBoundingClientRect();
  markedPhotoPoints.push([(event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height]);
  syncMeasurementPhotoPoints();
});
measurePhotoScale.oninput=syncMeasurementPhotoPoints;
measurePhotoUndo.onclick=()=>{
  markedPhotoPoints.pop();
  syncMeasurementPhotoPoints();
};
measurePhotoFill.onclick=()=>{
  const diameter=measurePhotoScale.valueAsNumber;
  const estimate=measureBikeFromPhoto(markedPhotoPoints,measurePhoto.naturalWidth,measurePhoto.naturalHeight,diameter);
  if(!estimate){
    measurePhotoPrompt.textContent='Check the marked points and rear tire diameter. Undo a point to place it again.';
    return;
  }
  const fillPhoto=(input,value,replaceDefault=false)=>{
    measuredPhotoReferences.set(input.name,value);
    const source=measuredInputSources.get(input.name);
    if(input.value&&source!=='Photo estimate'&&!replaceDefault)return;
    input.value=value.toFixed(1);
    measuredInputSources.set(input.name,'Photo estimate');
  };
  for(const [key,value] of [['rearDiameter',diameter],['bbHeight',estimate.bbHeight]]){
    fillPhoto(measureBikeForm.elements[key],value,!measuredInputSources.has(key));
  }
  estimate.distances.forEach((value,index)=>fillPhoto(measureBikeFields[index].input,value));
  measurePhotoStatus.textContent='Photo estimates recorded. Existing bench readings were kept.';
  updateMeasuredBike();
};
function clearMeasurementPhoto(){
  if(measureBikePhotoUrl)URL.revokeObjectURL(measureBikePhotoUrl);
  measureBikePhotoUrl=undefined;
  measurePhoto.removeAttribute('src');
  measurePhotoMeasure.hidden=removeMeasurePhoto.hidden=true;
  markedPhotoPoints.length=0;
  measurePhotoScale.value='';
  syncMeasurementPhotoPoints();
}
for(const [button,input] of [['#measureBikeCamera','#measureBikeCapture'],['#measureBikeChoosePhoto','#measureBikePhotoFile']]){
  $(button).onclick=()=>$(input).click();
  $(input).onchange=event=>{
    const file=event.target.files[0];
    if(!file)return;
    clearMeasurementPhoto();
    measureBikePhotoUrl=URL.createObjectURL(file);
    measurePhoto.src=measureBikePhotoUrl;
    measurePhotoMeasure.hidden=removeMeasurePhoto.hidden=false;
    measurePhotoStatus.textContent='Photo is open in this tab. Mark the frame points to estimate the measurements.';
    event.target.value='';
  };
}
removeMeasurePhoto.onclick=()=>{
  clearMeasurementPhoto();
  measurePhotoStatus.textContent='Reference photo removed.';
};
measurePhoto.onerror=()=>{
  clearMeasurementPhoto();
  measurePhotoStatus.textContent='This photo format could not be displayed. Try JPEG or PNG.';
};
updateMeasuredBike();

function showGalleryEstimates(target,labels,values){
  target.replaceChildren(...labels.map((label,index)=>{
    const row=document.createElement('div'),term=document.createElement('dt'),value=document.createElement('dd');
    term.textContent=label;
    value.textContent=values[index];
    row.append(term,value);
    return row;
  }));
}
function showGalleryBike(preset,bike){
  $('#galleryBikeDesigner').textContent='Designed by '+bike.designer;
  $('#galleryStarterNotes').hidden=Boolean(bike.settings);
  $('#galleryShareLink').hidden=true;
  $('#galleryBikeHandling').textContent=bike.handling??'';
  updateGalleryLike($('#galleryDetailLike'),preset);
  $('#copyGalleryLink').onclick=async()=>{
    try{
      if(location.protocol==='file:')throw new Error();
      await navigator.clipboard.writeText(location.href);
      studioLibraryStatus.textContent='Design link copied.';
    }catch{
      const link=$('#galleryShareLink');
      link.hidden=false;
      link.value=location.href;
      link.focus();
      link.select();
    }
  };
  if(!bike.settings){
    showGalleryEstimates($('#galleryBikeCosts'),['Budget steel tubing · 18 gauge','4130 chromoly steel','Premium butted steel','Titanium'],
      ['$80',...bike.costs]);
    showGalleryEstimates($('#galleryBikeTime'),['Manual layout, cut, and miter','Fit, tack, and weld'],bike.time);
  }
  galleryBikePreview.replaceChildren();
  const cached=galleryDetailPreviews.get(preset);
  if(cached)galleryBikePreview.append(cached);
  else requestAnimationFrame(()=>{
    if(location.hash!==`#gallery/${preset}`)return;
    const preview=document.createElement('canvas');
    preview.tabIndex=0;
    preview.setAttribute('aria-label',bike.name+' 3D preview. Drag or use arrow keys to rotate. Pinch, scroll, or use plus and minus to zoom.');
    renderingPresetThumbnail=true;
    try{
      const options={width:640,height:400,camera:{yaw:.27,pitch:.18,zoom:1}};
      drawPresetPreview(bike.preset??preset,defaults,preview,options,bike.settings?bike:undefined);
      attachGalleryCamera(preview,options);
      galleryDetailPreviews.set(preset,preview);
      galleryBikePreview.append(preview);
    }finally{
      renderingPresetThumbnail=false;
      rebuild();
    }
  });
  $('#customizeGalleryBike').onclick=()=>{
    history.replaceState(null,'',location.href.split('#')[0]);
    syncStudioPage();
    loadStudioBike(bike.settings?bike:{preset,settings:{...defaults,...bikePresets[preset]},
      currentBike:preset==='current'?null:defaults});
  };
}
function attachGalleryCamera(preview,options){
  const {camera}=options,pointers=new Map();
  let pending=false;
  function redraw(){
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      if(preview.isConnected)render(preview,null,options);
    });
  }
  function rotate(dx,dy){
    camera.yaw+=dx*.012;
    camera.pitch=clamp(camera.pitch+dy*.012,-1.35,1.35);
    redraw();
  }
  function zoomBy(factor){
    camera.zoom=clamp(camera.zoom*factor,.55,2.6);
    redraw();
  }
  preview.addEventListener('pointerdown',event=>{
    if(event.button!==0||pointers.size>=2)return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    preview.setPointerCapture(event.pointerId);
  });
  preview.addEventListener('pointermove',event=>{
    const previous=pointers.get(event.pointerId);
    if(!previous)return;
    const point={x:event.clientX,y:event.clientY};
    pointers.set(event.pointerId,point);
    if(pointers.size===1){
      rotate(point.x-previous.x,point.y-previous.y);
      return;
    }
    const other=[...pointers].find(([id])=>id!==event.pointerId)[1];
    const before=Math.hypot(previous.x-other.x,previous.y-other.y);
    if(before>0)zoomBy(Math.hypot(point.x-other.x,point.y-other.y)/before);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    preview.addEventListener(type,event=>pointers.delete(event.pointerId));
  }
  preview.addEventListener('wheel',event=>{
    event.preventDefault();
    const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?120:1);
    zoomBy(Math.exp(-delta*.002));
  },{passive:false});
  preview.addEventListener('keydown',event=>{
    const directions={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};
    if(Object.hasOwn(directions,event.key))rotate(...directions[event.key]);
    else if(event.key==='+'||event.key==='=')zoomBy(1.1);
    else if(event.key==='-')zoomBy(1/1.1);
    else return;
    event.preventDefault();
  });
}
function setStudioMenu(open,restoreFocus=true){
  studioMenu.toggleAttribute('data-open',open);
  studioMenu.inert=!open;
  studioMenuToggle.setAttribute('aria-expanded',String(open));
  $('body>main').inert=open;
  $('body>header').inert=open;
  if(open)$('#closeStudioMenu').focus();
  else if(restoreFocus)studioMenuToggle.focus({preventScroll:true});
}
studioMenuToggle.onclick=()=>setStudioMenu(true);
$('#shareFromStudioMenu').onclick=()=>{
  setStudioMenu(false);
  openBikePhotoShare(studioMenuToggle);
};
$('#closeStudioMenu').onclick=$('#studioMenuDismiss').onclick=()=>setStudioMenu(false);
studioMenu.addEventListener('keydown',event=>{
  if(event.key==='Escape')setStudioMenu(false);
});
function syncStudioPage(refresh=true){
  const section=location.hash.slice(1);
  if(section==='rider'){
    closeStudioPage(openRiderPreferences);
    return;
  }
  const preset=section.startsWith('gallery/')?section.slice(8):'';
  const galleryBike=Object.hasOwn(studioGalleryBikes,preset)?studioGalleryBikes[preset]:communityGalleryBikes.get(preset);
  const page=galleryBike?'gallery-bike':section;
  const link=studioPageLinks.find(button=>button.dataset.library===(preset?'gallery':section));
  const wasOpen=!studioLibrary.hidden;
  document.body.classList.toggle('studio-page-open',Boolean(link));
  studioLibrary.hidden=!link;
  if(!link){
    if(wasOpen)studioMenuToggle.focus({preventScroll:true});
    const next=afterStudioPage;
    afterStudioPage=undefined;
    next?.();
    return;
  }
  setStudioMenu(false,false);
  studioLibraryTitle.textContent=galleryBike?.name??link.textContent;
  $('#publishFromGallery').hidden=page!=='gallery';
  backFromStudioPage.textContent=preset?'‹ Back to Gallery':'‹ Back to Studio';
  studioLibraryStatus.textContent='';
  updateStudioAccount();
  studioBikeName.value=section==='bikes'&&citySprintEntry?citySprintEntry:selectedBikeName();
  if(section==='bikes')showSavedStudioBikes();
  for(const panel of studioLibrary.querySelectorAll('[data-library-panel]')){
    panel.hidden=panel.dataset.libraryPanel!==page;
  }
  if(galleryBike)showGalleryBike(preset,galleryBike);
  else if(preset&&!refresh)studioLibraryStatus.textContent='This design is unavailable.';
  if(refresh&&(preset||section==='gallery'))refreshCommunityGallery();
  window.scrollTo(0,0);
  studioLibraryTitle.focus({preventScroll:true});
}
function closeStudioPage(next){
  afterStudioPage=next;
  if(history.state?.studioPage)history.back();
  else{
    history.replaceState(null,'',location.href.split('#')[0]);
    syncStudioPage();
  }
}
backFromStudioPage.onclick=()=>{
  if(location.hash.startsWith('#gallery/')){
    if(history.state?.studioGalleryDetail)history.back();
    else{
      history.replaceState(null,'','#gallery');
      syncStudioPage();
    }
  }else closeStudioPage();
};
for(const button of studioPageLinks){
  button.onclick=()=>{
    if(button.dataset.library==='rider'){
      closeStudioPage(openRiderPreferences);
      return;
    }
    history.pushState({studioPage:true},'',`#${button.dataset.library}`);
    syncStudioPage();
  };
}
window.addEventListener('hashchange',()=>syncStudioPage());
function openCitySprintEntry(){
  const destination=studioAccount?.user?'bikes':'account';
  studioPageLinks.find(link=>link.dataset.library===destination).click();
  studioLibraryStatus.textContent=studioAccount?.user
    ?'Save your City Sprint entry, then choose Share to gallery.'
    :'Sign in to save and publish your City Sprint entry.';
}
$('#publishFromGallery').onclick=()=>{
  studioPageLinks.find(link=>link.dataset.library===(studioAccount?.user?'bikes':'account')).click();
};
for(const [action,target] of [['weld','#explodeView'],['tubes','#explodeTubes']]){
  $(`[data-library-action="${action}"]`).onclick=()=>closeStudioPage(()=>$(target).click());
}
let renderingPresetThumbnail=false,renderingPublishedBuild=false;
function drawPresetPreview(preset,settings,preview,previewSize,build){
  const previous={state,activeBikePreset,tubesExploded,paint,renderingPublishedBuild};
  try{
    state=build?{...readBikeSettings(build.settings),fixtures:0,explode:0}:
      {...settings,groupset:0,...bikePresets[preset],frameMaterial:defaults.frameMaterial,fixtures:0,explode:0};
    renderingPublishedBuild=Boolean(build);
    if(build)paint=studioBikePaint(build.paint);
    activeBikePreset=Object.hasOwn(bikePresets,preset)?preset:'current';
    tubesExploded=false;
    rebuild();
    if(previewSize)previewSize.model={frame:geometry,mesh:faces,edges:segments,brazeFinish:state.brazeFinish,preset,riderName:build?paint.riderName:'',riderFlag:build?paint.riderFlag:''};
    render(preview,null,previewSize);
  }finally{
    ({state,activeBikePreset,tubesExploded,paint,renderingPublishedBuild}=previous);
  }
}
function addPresetThumbnails(animate=true){
  const eager=[];
  for(const [index,button] of bikePresetButtons.entries()){
    const preview=stockBikeImage(button.dataset.bike);
    preview.className='preset-preview';
    if(index<5){
      preview.loading='eager';
      eager.push(preview);
    }
    button.prepend(preview);
    if(animate&&index<4&&mobileToolbar.matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      preview.animate([{transform:'translateX(12px)',opacity:.55},{transform:'translateX(0)',opacity:1}],
        {duration:320,easing:'ease-out'});
    }
  }
  return eager;
}
let studioStartupAdvanced=false;
function advanceStudioStartup(){
  if(studioStartupAdvanced)return;
  studioStartupAdvanced=true;
  const root=document.documentElement;
  $('#firstBikePoster').hidden=$('#firstBikeHint').hidden=true;
  canvas.removeAttribute('aria-busy');
  // Let the actual 3D canvas paint before decoding preset previews.
  requestAnimationFrame(()=>{
    root.dataset.bikeStartup='presets';
    const eager=addPresetThumbnails(false);
    let finished=false;
    const reveal=()=>{
      if(finished)return;
      finished=true;
      root.removeAttribute('data-bike-startup');
      hintFrameScroll();
      syncBikePresetArrows();
      schedule();
      if(studioGPU)startBikeLightSweep();
      queueRiderPreview();
      refreshStudioAccount();
    };
    const deadline=setTimeout(reveal,850);
    const first=eager[0];
    if(first)first.decode().catch(()=>{}).then(()=>{
      clearTimeout(deadline);
      // Give decoded presets one paint before revealing controls.
      requestAnimationFrame(()=>requestAnimationFrame(reveal));
    });
    else reveal();
  });
}
let finishPresetTransition;
function transitionToBike(preset){
  finishPresetTransition?.();
  if(preset==='current'&&!currentBike)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||tubesExploded){
    applyBikePreset(preset);
    return;
  }

  const fadeOut=180, fadeIn=480, orbitDuration=1350;
  const [openingYaw,openingPitch]=cameraViews.Orbit;
  const sweep=Math.PI/6;
  const interactions=['pointerdown','wheel','keydown','click'];
  let start,frame,swapped=false;
  const ease=t=>(1-Math.cos(Math.PI*clamp(t,0,1)))/2;
  function finish(){
    cancelAnimationFrame(frame);
    for(const name of interactions)document.removeEventListener(name,finish,true);
    finishPresetTransition=null;
    if(!swapped){
      orient('Orbit');
      applyBikePreset(preset);
    }
    canvas.style.opacity='';
    cameraMoving=false;
    schedule();
  }
  function animate(now){
    start??=now;
    const elapsed=now-start;
    if(elapsed<fadeOut){
      canvas.style.opacity=1-ease(elapsed/fadeOut);
    }else{
      if(!swapped){
        canvas.style.opacity=0;
        yaw=openingYaw-sweep;
        pitch=openingPitch;
        zoom=openingZoom;
        setView('Orbit');
        applyBikePreset(preset);
        swapped=true;
      }else{
        const arriving=elapsed-fadeOut;
        const progress=ease(arriving/orbitDuration);
        yaw=openingYaw-sweep*(1-progress);
        pitch=openingPitch+.07*Math.sin(Math.PI*progress);
        canvas.style.opacity=ease(arriving/fadeIn);
        schedule();
        if(arriving>=orbitDuration){finish();startBikeLightSweep();return;}
      }
    }
    frame=requestAnimationFrame(animate);
  }

  clearTimeout(cameraSettleTimer);
  cameraMoving=true;
  finishPresetTransition=finish;
  for(const name of interactions)document.addEventListener(name,finish,{capture:true,passive:true});
  frame=requestAnimationFrame(animate);
}
for(const button of bikePresetButtons){
  button.onclick=()=>transitionToBike(button.dataset.bike);
}
const playfulBuilds=['mini','gravel','cargoMini','bmx','clownBike','recumbent','chopper','lowRider','dogSidecar','downhillHardtail','trials','tandem'];
const playfulFinishes=['fade','tripleFade','splatter','flake','flip','aurora','marble','topo','prism'];
const playfulPalettes=[
  ['#22366a','#36e2cb','#cc59f1'],
  ['#371d51','#ea547c','#ffc15e'],
  ['#23473d','#83bba0','#e3ba57'],
  ['#141e39','#3b8cd0','#fdb2d3'],
  ['#692a39','#ec754d','#f8d079'],
  ['#282632','#ba7fef','#bbec6e']
];
const keepRemix=$('#keepRemix'),undoRemix=$('#undoRemix'),copyRemix=$('#copyRemix');
let remixRecipe=null;
function announceRemix(message){
  keepRemix.hidden=undoRemix.hidden=copyRemix.hidden=!remixOriginal;
  copyRemix.textContent='Copy remix link';
  $('#remixStatus').textContent=message;
}
function remixBuild(recipe=null){
  finishPresetTransition?.();
  stopPresetSliderAnimation();
  remixOriginal??={state:{...state},paint:{...paint},environment,
    preset:activeBikePreset,currentBike:currentBike&&{...currentBike},camera:[yaw,pitch,zoom,activeView]};
  const pick=values=>values[Math.floor(Math.random()*values.length)];
  const preset=recipe?.preset??pick(playfulBuilds.filter(name=>name!==activeBikePreset));
  const finish=recipe?.finish??pick(playfulFinishes.filter(name=>name!==paint.finish));
  const palette=recipe?.palette??pick(playfulPalettes.map((_,i)=>i).filter(i=>playfulPalettes[i][0]!==paint.base));
  const [base,middle,accent]=playfulPalettes[palette];
  remixRecipe={preset,finish,palette};
  const {fixtures,explode}=state;
  state={...defaults,...bikePresets[preset],fixtures,explode};
  currentBike={...defaults,fixtures,explode};
  activeBikePreset=preset;
  paint={...defaultPaint,finish,base,middle,accent};
  zoom=openingZoom;
  orient('Orbit');
  syncPaintShop();
  animatePresetSliders();
  rebuild();
  startBikeLightSweep();
  const name=bikePresetButtons.find(button=>button.dataset.bike===preset)?.textContent.trim()??'Bike';
  announceRemix(name+' with '+paintModes[finish]+'. Keep it or go back to your build.');
}
copyRemix.onclick=async()=>{
  if(!remixOriginal||!remixRecipe)return;
  const {preset,finish,palette}=remixRecipe;
  const url=new URL(studioRoot);
  url.searchParams.set('remix',[preset,finish,palette].join('.'));
  url.searchParams.set('utm_source','studio_share');
  url.searchParams.set('utm_medium','referral');
  url.searchParams.set('utm_campaign','bike_remix');
  try{
    await navigator.clipboard.writeText(url.href);
    if(copyRemix.hidden)return;
    copyRemix.textContent='Copied!';
    $('#remixStatus').textContent='Remix link copied.';
  }catch{
    $('#remixStatus').textContent='Clipboard unavailable.';
    copyRemix.textContent='Copy unavailable';
  }
};
function openSharedRemix(){
  const url=new URL(location.href);
  const value=url.searchParams.get('remix');
  if(!value||url.hash)return;
  let recipe=null;
  if(value!=='random'){
    const [preset,finish,paletteText,...extra]=value.split('.');
    if(extra.length||!playfulBuilds.includes(preset)||!playfulFinishes.includes(finish)||!/^\d$/.test(paletteText))return;
    const palette=Number(paletteText);
    if(!playfulPalettes[palette])return;
    recipe={preset,finish,palette};
  }
  url.searchParams.delete('remix');
  history.replaceState(history.state,'',url);
  $('#bikePicker').open=true;
  remixBuild(recipe);
}
// Keep a reload in this tab independent of other windows and of the
// shared build. A fresh preset link must still open the stock bike.
const reloadBikeKey='locklug-reload-bike';
function restoreReloadBike(){
  try{
    const raw=sessionStorage.getItem(reloadBikeKey);
    sessionStorage.removeItem(reloadBikeKey);
    if(!raw||performance.getEntriesByType('navigation')[0]?.type!=='reload')return false;
    const {url,bike}=JSON.parse(raw);
    if(url!==location.href||(bike.bikePreset!=='current'&&!Object.hasOwn(bikePresets,bike.bikePreset)))return false;
    activeBikePreset=bike.bikePreset;
    currentBike=bike.currentBike?readBikeSettings(bike.currentBike):null;
    state=readBikeSettings(bike);
    paint=studioBikePaint(bike.paint);
    if(Object.hasOwn(environments,bike.environment))environment=bike.environment;
    syncEnvironment();
    syncPaintShop();
    animatePresetSliders();
    return true;
  }catch{return false;}
}
function openCatalogBike(){
  const preset=new URLSearchParams(location.search).get('preset');
  if(preset!=='current'&&!Object.hasOwn(bikePresets,preset))return false;
  remixOriginal={state:{...state},paint:{...paint},environment,
    preset:activeBikePreset,currentBike:currentBike&&{...currentBike},camera:[yaw,pitch,zoom,activeView]};
  if(restoreReloadBike())rebuild();
  else{
    state={...defaults,fixtures:state.fixtures,explode:state.explode};
    currentBike=null;
    applyBikePreset(preset);
  }
  $('#bikePicker').open=true;
  announceRemix('Preset preview. Keep it or return to your build.');
  copyRemix.hidden=true;
  return true;
}
function clearCatalogBikeLink(){
  const url=new URL(location.href);
  if(!url.searchParams.has('preset'))return;
  url.searchParams.delete('preset');
  history.replaceState(history.state,'',url);
}
keepRemix.onclick=()=>{
  clearCatalogBikeLink();
  remixOriginal=null;
  saveConfiguration();
  announceRemix('Remix kept.');
  $('#bikePresets').focus({preventScroll:true});
};
undoRemix.onclick=()=>{
  if(!remixOriginal)return;
  clearCatalogBikeLink();
  finishPresetTransition?.();
  stopPresetSliderAnimation();
  const original=remixOriginal;
  remixOriginal=null;
  ({state,paint,environment,currentBike}=original);
  activeBikePreset=original.preset;
  const [viewYaw,viewPitch,viewZoom,view]=original.camera;
  yaw=viewYaw;pitch=viewPitch;zoom=viewZoom;
  setView(view);
  syncEnvironment();
  syncPaintShop();
  animatePresetSliders();
  rebuild();
  announceRemix('Original build restored.');
  $('#bikePresets').focus({preventScroll:true});
};
$('#cameraView').onchange=event=>{
  orient(event.target.value);
};
$('#plus').onclick=()=>changeZoom(1.18);
$('#minus').onclick=()=>changeZoom(1/1.18);
$('#guides').onclick=()=>{
  showGuides=!showGuides;
  $('#guides').setAttribute('aria-pressed',String(showGuides));
  schedule();
};
function syncTubeAnglesButton(){
  const button=$('#tubeAngles');
  const label=tubesExploded&&!mobileToolbar.matches?'Miter angles':'Tube angles';
  button.querySelector('.view-tool-label').textContent=label;
  button.setAttribute('aria-label',label);
  button.title=tubesExploded?'Miter angles · Mill tilt from the horizontal table':label;
  button.setAttribute('aria-pressed',String(tubesExploded?showMiterAngles:showTubeAngles));
}
$('#tubeAngles').onclick=()=>{
  if(tubesExploded)showMiterAngles=!showMiterAngles;
  else showTubeAngles=!showTubeAngles;
  syncTubeAnglesButton();
  schedule();
};
function syncTubeLengthsButton(){
  const button=$('#showTubeLengths');
  const mobileExploded=mobileToolbar.matches&&tubesExploded;
  const label=tubesExploded&&!mobileExploded?'Tube dimensions':'Tube lengths';
  button.querySelector('.view-tool-label').textContent=label;
  button.setAttribute('aria-label',label);
  button.title=label;
  button.setAttribute('aria-pressed',String(tubesExploded
    ?(mobileExploded?showMobileExplodedSizes:showExplodedLengths):showTubeLengths));
}
$('#showTubeLengths').onclick=()=>{
  if(tubesExploded&&mobileToolbar.matches)showMobileExplodedSizes=!showMobileExplodedSizes;
  else if(tubesExploded)showExplodedLengths=!showExplodedLengths;
  else showTubeLengths=!showTubeLengths;
  syncTubeLengthsButton();
  schedule();
};
$('#showExplodedNames').onclick=()=>{
  showMobileExplodedNames=!showMobileExplodedNames;
  $('#showExplodedNames').setAttribute('aria-pressed',String(showMobileExplodedNames));
  schedule();
};
$('#jointMarks').onclick=()=>{
  showJointMarks=!showJointMarks;
  $('#jointMarks').setAttribute('aria-pressed',String(showJointMarks));
  schedule();
};
function syncTubeSeparation(){
  const slider=$('#tubeSeparation');
  slider.value=tubeSeparation;
  const value=Math.round(tubeSeparation)+'%';
  slider.setAttribute('aria-valuetext',value);
  $('#tubeSeparationValue').textContent=value;
}
$('#tubeSeparation').addEventListener('input',event=>{
  tubeReveal=null;
  tubeSeparation=Number(event.target.value);
  syncTubeSeparation();
  rebuild();
});
function clearTubeLineup(restore){
  if(restore&&lineupCamera){
    ({yaw,pitch,zoom}=lineupCamera);
    setView(lineupCamera.view);
  }
  lineupActive=false;
  lineupMix=0;
  lineupAnimation=null;
  lineupCamera=null;
}
function changeTubeLineup(){
  if(tubeReveal){
    tubeSeparation=tubeReveal.target;
    tubeReveal=null;
    syncTubeSeparation();
    rebuild();
  }
  const enabling=!lineupActive;
  if(enabling&&!lineupCamera)lineupCamera={yaw,pitch,zoom,view:activeView};
  const from={yaw,pitch,zoom,mix:lineupMix};
  const destination=enabling?{yaw:0,pitch:.045,zoom:1,view:'Orbit',mix:1}:{...lineupCamera,mix:0};
  if(enabling){
    // Take the shorter orbit to the drive-side presentation.
    destination.yaw=yaw+Math.atan2(Math.sin(-yaw),Math.cos(-yaw));
  }
  lineupActive=enabling;
  const button=$('#lineupTubes');
  button.setAttribute('aria-pressed',String(enabling));
  $('#tubeSeparation').disabled=enabling;
  setView('Orbit');
  const transition={};
  lineupAnimation=transition;
  let start;
  function animate(now){
    if(lineupAnimation!==transition)return;
    start??=now;
    const progress=matchMedia('(prefers-reduced-motion: reduce)').matches?1:clamp((now-start)/860,0,1);
    const eased=progress*progress*(3-2*progress);
    yaw=from.yaw+(destination.yaw-from.yaw)*eased;
    pitch=from.pitch+(destination.pitch-from.pitch)*eased;
    zoom=from.zoom+(destination.zoom-from.zoom)*eased;
    lineupMix=from.mix+(destination.mix-from.mix)*eased;
    if(progress<1)requestAnimationFrame(animate);
    else{
      lineupAnimation=null;
      setView(destination.view);
      if(!enabling)lineupCamera=null;
    }
    schedule();
  }
  requestAnimationFrame(animate);
}
$('#lineupTubes').onclick=changeTubeLineup;
function selectedBikeName(){
  const selected=bikePresetButtons.find(button=>button.dataset.bike===activeBikePreset);
  return selected?.textContent.trim()??'Bike';
}
function syncExplodedBikeName(){
  $('#explodedBikeName').textContent='Your Custom '+selectedBikeName()+' Frame Blueprint is ready';
}
function setTubesExploded(exploded){
  if(!exploded){
    tubeExplosionCamera=null;
    clearTubeLineup(true);
    canvas.style.opacity='';
    $('#lineupTubes').disabled=false;
  }
  tubesExploded=exploded;
  $('#explodedFixtureNote').hidden=!exploded;
  if(exploded)syncExplodedBikeName();
  $('#lineupTubes').hidden=!exploded;
  $('#lineupTubes').setAttribute('aria-pressed',String(lineupActive));
  $('#tubeSeparation').disabled=lineupActive;
  $('#jointMarks').hidden=!exploded;
  $('#tubeSeparationControl').hidden=!exploded;
  syncMobileExplodedControls();
  const button=$('#explodeTubes');
  button.setAttribute('aria-pressed',String(exploded));
}
function captureTubeView(){
  const bounds=canvas.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return;
  const snapshot=document.createElement('canvas');
  const scale=Math.min(1,(tabletGraphics?1024:1600)/Math.max(canvas.width,canvas.height));
  snapshot.width=Math.max(1,Math.round(canvas.width*scale));
  snapshot.height=Math.max(1,Math.round(canvas.height*scale));
  snapshot.className='tube-transition-frame';
  snapshot.setAttribute('aria-hidden','true');
  Object.assign(snapshot.style,{left:bounds.left+'px',top:bounds.top+'px',
    width:bounds.width+'px',height:bounds.height+'px'});
  snapshot.getContext('2d').drawImage(canvas,0,0,snapshot.width,snapshot.height);
  document.body.append(snapshot);
  return snapshot;
}
function dissolveTubeView(snapshot,duration){
  if(!snapshot)return;
  const motion=snapshot.animate([{opacity:1},{opacity:0}],{duration,easing:'ease-in-out'});
  const release=()=>{snapshot.width=snapshot.height=1;snapshot.remove();};
  motion.finished.then(release,release);
}
let openingTubeView=false;
function revealExplodedTubes(){
  const target=tubeSeparation||100;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  tubeExplosionCamera=tubeCameraFrame;
  if(tubeExplosionCamera)({yaw,pitch}=tubeExplosionCamera);
  setTubesExploded(true);
  if(reduce){
    tubeSeparation=target;
    syncTubeSeparation();
    rebuild();
    return;
  }
  const transition={target,progress:0};
  tubeReveal=transition;
  // Build the final meshes once, then draw them assembled at the current camera position.
  tubeSeparation=target;
  rebuild();
  tubeSeparation=0;
  syncTubeSeparation();
  render();
  for(const selector of ['#explodedFixtureNote','.viewport-controls nav']){
    $(selector).animate([{opacity:0},{opacity:1}],
      {duration:300,delay:180,fill:'backwards',easing:'ease-out'});
  }
  const start=performance.now();
  function animate(now){
    if(tubeReveal!==transition)return;
    const progress=clamp((now-start)/1050,0,1);
    transition.progress=progress;
    tubeSeparation=target*easeTubeMotion(progress);
    syncTubeSeparation();
    if(progress===1)tubeReveal=null;
    render();
    if(progress<1)requestAnimationFrame(animate);
    else if(!transition.manualOrbit&&!lineupActive)playPreviewOrbit('explode',160);
  }
  requestAnimationFrame(animate);
}
function closeExplodedTubes(){
  if(!tubesExploded||tubeReveal?.closing)return;
  if(previewOrbit?.owner==='explode')stopPreviewOrbit();
  const previous=tubeReveal;
  const target=previous?.target??tubeSeparation;
  if(activeView==='Orbit'){
    yaw+=previous?.orbitAccent??0;
    pitch+=previous?.pitchAccent??0;
  }
  function finish(animate){
    if(animate)dissolveTubeView(captureTubeView(),360);
    tubeReveal=null;
    tubeSeparation=target;
    syncTubeSeparation();
    setTubesExploded(false);
    rebuild();
    if(animate){
      canvas.animate([{opacity:0},{opacity:1}],{duration:360,easing:'ease-in-out'});
    }
    $('#explodeTubes').focus({preventScroll:true});
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    finish(false);
    return;
  }
  const initialProgress=previous?.progress??1;
  const initialMix=lineupMix;
  const from={yaw,pitch,zoom};
  const to=lineupCamera??from;
  const lineupDuration=initialMix>0?440:0;
  const collapseDuration=650;
  lineupAnimation=null;
  if(initialMix===0)lineupCamera=null;
  const transition={target,progress:initialProgress,closing:true};
  tubeReveal=transition;
  $('#lineupTubes').disabled=true;
  $('#tubeSeparation').disabled=true;
  let start;
  function animate(now){
    if(tubeReveal!==transition)return;
    start??=now;
    const elapsed=now-start;
    if(elapsed<lineupDuration){
      const t=elapsed/lineupDuration,ease=t*t*(3-2*t);
      lineupMix=initialMix*(1-ease);
      yaw=from.yaw+(to.yaw-from.yaw)*ease;
      pitch=from.pitch+(to.pitch-from.pitch)*ease;
      zoom=from.zoom+(to.zoom-from.zoom)*ease;
    }else{
      if(lineupMix>0){
        lineupMix=0;
        ({yaw,pitch,zoom}=to);
        if(to.view)setView(to.view);
        lineupCamera=null;
      }
      const progress=clamp((elapsed-lineupDuration)/collapseDuration,0,1);
      const ease=progress*progress*(3-2*progress);
      transition.progress=initialProgress*(1-ease);
      tubeSeparation=target*easeTubeMotion(clamp((transition.progress-.13)/.87,0,1));
      syncTubeSeparation();
      if(progress===1){finish(true);return;}
    }
    render();
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
$('#explodeTubes').onclick=()=>{
  if(tubesExploded||openingTubeView)return;
  openingTubeView=true;
  try{
    setPaintShopOpen(false);
    revealExplodedTubes();
    if(mobileToolbar.matches)toolbar.scrollLeft=0;
    $('#closeTubeExplosion').focus({preventScroll:true});
  }finally{
    openingTubeView=false;
  }
};
const cutList=$('#cutList'),cutListTrigger=$('#showCutList'),closeCutList=$('#closeCutList');
const stickerSheet=$('#stickerSheet');
function makeTubeSticker(joint,name,id,{outer,inner}){
  const {part,receiver,endIndex,wall}=joint;
  const circumference=2*Math.PI*part.r;
  const axial=[...outer,...inner];
  const low=Math.min(...axial),high=Math.max(...axial);
  const wrapHeight=high-low+13;
  const width=circumference+2;
  const label=document.createElement('h3');
  label.textContent=`${id} · ${name} · ${endIndex===0?'Start':'End'} · Ø${(2*part.r).toFixed(2)} × ${wall.toFixed(2)} mm wall · mates to Ø${stockODLabel(2*receiver.r)}`;
  const sample=document.createElement('section');
  sample.className='tube-sticker';
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('width',width+'mm');
  svg.setAttribute('height',wrapHeight+'mm');
  svg.setAttribute('viewBox',`0 0 ${width} ${wrapHeight}`);
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',label.textContent+' wrap template');
  function drawProfile(curve,dash){
    const path=document.createElementNS(ns,'path');
    const profile=[...curve,curve[0]].map((station,index)=>
      `${(1+circumference*index/curve.length).toFixed(3)},${(station-low+2).toFixed(3)}`);
    path.setAttribute('d','M'+profile.join(' L'));
    path.setAttribute('fill','none');
    path.setAttribute('stroke','#111');
    path.setAttribute('stroke-width',dash?'.22':'.35');
    if(dash)path.setAttribute('stroke-dasharray','1.5 1');
    return path;
  }
  const guide=document.createElementNS(ns,'path');
  guide.setAttribute('d',`M1 0V${wrapHeight-1}H${width-1}V0 M1 ${wrapHeight-8}H${width-1}`);
  guide.setAttribute('fill','none');
  guide.setAttribute('stroke','#555');
  guide.setAttribute('stroke-width','.22');
  guide.setAttribute('stroke-dasharray','1.4 1');
  const guideText=document.createElementNS(ns,'text');
  guideText.setAttribute('x',width/2);
  guideText.setAttribute('y',wrapHeight-3);
  guideText.setAttribute('text-anchor','middle');
  guideText.setAttribute('font-size','3');
  guideText.textContent=`← Seam · ${id} · Seam →`;
  svg.append(guide,drawProfile(inner,true),drawProfile(outer,false),guideText);
  for(const degrees of [0,90,180,270,360]){
    const x=1+circumference*degrees/360;
    const tick=document.createElementNS(ns,'path'),clock=document.createElementNS(ns,'text');
    tick.setAttribute('d',`M${x} ${wrapHeight-10}v2`);
    tick.setAttribute('stroke','#111');
    tick.setAttribute('stroke-width','.3');
    clock.setAttribute('x',degrees===0?x+1:degrees===360?x-1:x);
    clock.setAttribute('y',wrapHeight-5);
    clock.setAttribute('text-anchor',degrees===0?'start':degrees===360?'end':'middle');
    clock.setAttribute('font-size','2.5');
    clock.textContent=degrees+'°';
    svg.append(tick,clock);
  }
  for(const [number,index] of stickerJointStations(outer.length)){
    const x=1+circumference*index/outer.length,y=outer[index]-low+2;
    const tick=document.createElementNS(ns,'path'),text=document.createElementNS(ns,'text');
    tick.setAttribute('d',`M${x} ${y}v4`);
    tick.setAttribute('stroke','#111');
    tick.setAttribute('stroke-width','.42');
    text.setAttribute('x',x+1);
    text.setAttribute('y',y+5.6);
    text.setAttribute('font-size','2.5');
    text.textContent=number;
    svg.append(tick,text);
  }
  sample.append(label,svg);
  return sample;
}
function stickerJointStations(count){
  return [0,1,2,3].map(index=>[index+1,Math.round(count*(index+.5)/4)]);
}
function makeMatingTubeSticker(joint,name,id,outer){
  const {part,receiver,endIndex,contact}=joint;
  const path=part.points??[part.a,part.b];
  const start=endIndex===0;
  const end=start?path[0]:path.at(-1);
  const inward=norm(sub(start?path[1]:path.at(-2),end));
  const axis=start?inward:mul(inward,-1);
  const basis=direction=>{
    const side=norm(cross(direction,Math.abs(direction[2])>.95?vec(0,1):vec(0,0,1)));
    return [side,cross(direction,side)];
  };
  const [side,up]=basis(axis);
  const receiverAxis=norm(sub(receiver.b,receiver.a));
  const [receiverSide,receiverUp]=basis(receiverAxis);
  const angleAt=vector=>Math.atan2(dot(vector,receiverUp),dot(vector,receiverSide));
  const contactOffset=sub(contact,receiver.a);
  const datum=angleAt(contactOffset);
  const curve=outer.map((cut,index)=>{
    const angle=index*2*Math.PI/outer.length;
    const ring=mul(add(mul(side,Math.cos(angle)),mul(up,Math.sin(angle))),part.r);
    const point=sub(add(add(end,ring),mul(inward,cut)),receiver.a);
    const around=angleAt(point)-datum;
    return [receiver.r*Math.atan2(Math.sin(around),Math.cos(around)),dot(point,receiverAxis)];
  });
  // Omit footprints that cross the back seam of the local sticker.
  if(curve.some(([x],index)=>Math.abs(x-curve[(index+1)%curve.length][0])>Math.PI*receiver.r))return null;
  const receiverLength=Math.hypot(...sub(receiver.b,receiver.a));
  const circumference=2*Math.PI*receiver.r;
  const seamOffset=((datum*receiver.r%circumference)+circumference)%circumference;
  const farthestFromStart=Math.max(...curve.map(([,y])=>y));
  const farthestFromEnd=receiverLength-Math.min(...curve.map(([,y])=>y));
  const fromEnd=farthestFromEnd<farthestFromStart;
  const height=Math.min(receiverLength,(fromEnd?farthestFromEnd:farthestFromStart)+10);
  const footprint=curve.map(([x,y])=>fromEnd?
    [circumference-x-seamOffset,receiverLength-y]:[x+seamOffset,y]);
  const ns='http://www.w3.org/2000/svg';
  const element=(tag,attributes)=>{
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
    return node;
  };
  const sample=document.createElement('div');
  const [forward,upward]=receiverSide;
  const zeroDirection=Math.abs(forward)>=Math.abs(upward)?
    (forward>=0?'front':'rear'):(upward>=0?'top':'bottom');
  const endName=fromEnd?'End':'Start';
  const tiles=Math.ceil(height/190);
  for(let tile=0;tile<tiles;tile++){
    const top=tile*190,tileHeight=Math.min(190,height-top);
    const page=document.createElement('section');
    page.className='tube-sticker';
    const label=document.createElement('h3'),note=document.createElement('p');
    label.textContent=`${id} · ${name} · Mating tube Ø${stockODLabel(2*receiver.r)}${tiles>1?` (${tile+1}/${tiles})`:''}`;
    note.textContent=tile===0?
      `Place the marked edge flush with the square ${endName} of the stock. Wrap with the 0° seam on the ${zeroDirection}-facing side. The cut tube seats inside the dashed outline.`:
      `Butt the top edge against piece ${tile} and align the 0° seams.`;
    const svg=element('svg',{width:circumference+'mm',height:tileHeight+'mm',
      viewBox:`0 ${top} ${circumference} ${tileHeight}`,role:'img','aria-label':label.textContent});
    svg.append(element('rect',{x:'.16',y:top+.16,width:circumference-.32,height:tileHeight-.32,
      fill:'none',stroke:'#111','stroke-width':'.32'}));
    for(const shift of [-circumference,0,circumference]){
      const group=element('g',{transform:`translate(${shift} 0)`});
      group.append(element('path',{d:'M'+footprint.map(point=>point.map(value=>value.toFixed(3)).join(',')).join(' L')+' Z',
        fill:'none',stroke:'#111','stroke-width':'.32','stroke-dasharray':'1.3 1'}));
      for(const [number,index] of stickerJointStations(footprint.length)){
        const [x,y]=footprint[index];
        group.append(element('circle',{cx:x,cy:y,r:'.8',fill:'#111'}));
        const text=element('text',{x:x+1.2,y:y-1.2,'font-size':'2.5'});
        text.textContent=number;
        group.append(text);
      }
      svg.append(group);
    }
    const edge=element('text',{x:circumference/2,y:top+4,'text-anchor':'middle','font-size':'2.7'});
    edge.textContent=tile===0?`${endName.toUpperCase()} EDGE · FLUSH TO TUBE END`:`BUTT TO PIECE ${tile}`;
    const seam=element('text',{x:2,y:top+8,'font-size':'2.5'});
    seam.textContent='0° SEAM';
    svg.append(edge,seam);
    page.append(label,svg,note);
    sample.append(page);
  }
  return sample;
}
function buildStickerSheet(){
  const names=new Map(explodedTubeLengths.map(({part,rows})=>[part,rows[0][0]]));
  const templates=[],labels=[],review=[],footprints=[];
  for(const [index,joint] of explodedJoints.entries()){
    const id='J'+String(index+1).padStart(2,'0');
    if(joint.endIndex!==undefined){
      const name=names.get(joint.part)??'Tube';
      const profile=fabricationMiter(joint.part,joint.receiver,joint.endIndex,joint.wall);
      if(profile.reason)review.push(`${id} · ${name} · ${joint.endIndex===0?'Start':'End'}. ${profile.reason}`);
      else{
        templates.push(makeTubeSticker(joint,name,id,profile));
        if(explodedOffsets.has(joint.receiver)){
          const footprint=makeMatingTubeSticker(joint,names.get(joint.receiver)??'Mating tube',id,profile.outer);
          if(footprint)footprints.push(footprint);
        }
      }
    }
    if(!explodedOffsets.has(joint.receiver))continue;
    for(const [part,fallback] of [[joint.part,'Tube'],[joint.receiver,'Mating tube']]){
      const tag=document.createElement('span');
      tag.textContent=`${id} · ${names.get(part)??fallback}`;
      labels.push(tag);
    }
  }
  if(!templates.length){
    const empty=document.createElement('p');
    empty.textContent=review.length?'No wraps passed the fit check. Review the flagged joints below.':'This design has no modeled tube miters to print.';
    templates.push(empty);
  }
  $('#stickerMiterProfiles').replaceChildren(...templates);
  $('#stickerJointLabels').replaceChildren(...labels);
  const footprintsPanel=$('#stickerJointFootprints');
  if(!footprints.length){
    const empty=document.createElement('p');
    empty.textContent='Use the matching joint labels below to identify parts for manual fit-up.';
    footprints.push(empty);
  }
  footprintsPanel.replaceChildren(...footprints);
  const reviewPanel=$('#stickerFitReview');
  const title=document.createElement('h3'),items=document.createElement('ul');
  title.textContent='Joints to check before cutting';
  for(const reason of review){
    const item=document.createElement('li');
    item.textContent=reason;
    items.append(item);
  }
  reviewPanel.replaceChildren(title,items);
  reviewPanel.hidden=!review.length;
}
$('#showStickerSheet').onclick=event=>{
  buildStickerSheet();
  $('#stickerSheetTitle').textContent=selectedBikeName()+' Cut Wraps';
  stickerSheet.scrollTop=0;
  openStudioDialog(stickerSheet,event.currentTarget,$('#closeStickerSheet'));
};
$('#closeStickerSheet').onclick=()=>closeStudioDialog(stickerSheet);
stickerSheet.addEventListener('cancel',event=>{
  event.preventDefault();
  closeStudioDialog(stickerSheet);
});
$('#printStickerSheet').onclick=()=>{
  document.body.classList.add('print-sticker-sheet');
  window.print();
};
function buildPrintJointMarkers(){
  const partNames=new Map(explodedTubeLengths.map(({part,rows})=>[part,rows[0][0]]));
  const paired=new Map();
  for(const {part,rows,outline} of explodedJointReadouts()){
    const id=rows[0][0];
    if(!paired.has(id))paired.set(id,{names:[],outline});
    paired.get(id).names.push(partNames.get(part)??'Mating piece');
  }
  const entries=[];
  for(const [id,{names,outline}] of paired){
    const row=document.createElement('div');
    const profile=document.createElement('canvas');
    profile.width=144;profile.height=68;
    const ctx=profile.getContext('2d');
    if(outline.length>2){
      const origin=outline[0],points=outline.map(point=>sub(point,origin));
      const normal=norm(points.reduce((sum,point,i)=>add(sum,cross(point,points[(i+1)%points.length])),vec(0,0)));
      const across=norm(cross(normal,Math.abs(normal[2])>.95?vec(0,1):vec(0,0,1)));
      const up=cross(normal,across);
      const projected=points.map(point=>[dot(point,across),dot(point,up)]);
      const xs=projected.map(([x])=>x),ys=projected.map(([,y])=>y);
      const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
      const scale=Math.min(124/Math.max(1,maxX-minX),52/Math.max(1,maxY-minY));
      ctx.beginPath();
      projected.forEach(([x,y],i)=>{
        const px=72+(x-(minX+maxX)/2)*scale,py=34-(y-(minY+maxY)/2)*scale;
        if(i===0)ctx.moveTo(px,py);
        else ctx.lineTo(px,py);
      });
      ctx.closePath();ctx.strokeStyle='#222';ctx.lineWidth=3;ctx.stroke();
    }
    row.append(profile,id+' · '+names.join(' / '));
    entries.push(row);
  }
  $('#printJointMarkerRows').replaceChildren(...entries);
  $('#printJointMarkers').hidden=!entries.length;
}
const buildReview=$('#buildReview');
const buildReviewForm=$('#buildReviewForm');
const buildReviewIntent=$('#buildReviewIntent'),buildReviewNotes=$('#buildReviewNotes');
const buildSpecFields=[
  ['buildSpecTire','Rear tire and rim'],['buildSpecSeatpost','Seatpost'],
  ['buildSpecBB','Bottom bracket'],['buildSpecBrake','Brake and axle'],['buildSpecMounts','Mounts and routing']
];
let pendingBuildReview,issuedBuildReview;
function buildRevisionKey(value){
  let hash=2166136261;
  for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);
  return (hash>>>0).toString(16).padStart(8,'0').toUpperCase();
}
function snapshotBuildReview(){
  const settings=readBikeSettings(state);
  delete settings.explode;
  const design={format:1,preset:activeBikePreset,settings,paint:{...paint}};
  return {design,key:buildRevisionKey(JSON.stringify(design))};
}
function buildReviewRows(){
  const frame=geometry,s=state;
  const mm=value=>Number.isFinite(value)?value.toFixed(1)+' mm':'Unavailable';
  const rows=[
    ['Frame material',({1:'Steel',2:'Titanium',3:'Aluminum'})[s.frameMaterial]??'Unspecified'],
    ['Front tire · modeled width',mm(s.frontTire)],['Rear tire · modeled width',mm(s.rearTire)]
  ];
  if(frame.riderContact&&!frame.riderContact.standing&&!frame.riderContact.stationary){
    const contact=frame.riderContact,bb=frame.level(contact.crank);
    const saddle=frame.level(contact.saddle),grip=frame.level(contact.sides[1].gripCenter);
    rows.push(['Saddle setback / stack from BB',mm(bb[0]-saddle[0])+' / '+mm(saddle[1]-bb[1])],
      ['Grip reach / stack from BB',mm(grip[0]-bb[0])+' / '+mm(grip[1]-bb[1])]);
  }
  if(frame.headTop&&frame.headBottom&&frame.front&&!frame.isCargo){
    const [x1,y1]=frame.level(frame.headTop),[x2,y2]=frame.level(frame.headBottom);
    const [axleX]=frame.level(frame.front);
    const trail=x2+(frame.contactY-y2)*(x2-x1)/(y2-y1)-axleX;
    rows.push(['Fork offset · nominal',mm(s.rake)],['Mechanical trail · modeled',mm(trail)]);
  }
  const gaps=frame.rearClearances?.filter(check=>check.label.startsWith('Tire')).map(check=>check.gap)??[];
  if(gaps.length)rows.push(['Minimum rear tire gap · modeled',mm(Math.min(...gaps))]);
  if(frame.rearStayDrawing?.length){
    const stock=[
      [frame.topTube?.roundStock?'Round top tube':'Top tube',frame.topTube,frameStockWall('Top tube')],
      ['Down tube',frame.downTube,frameStockWall('Down tube')],
      ['Chainstay',frame.rearStayDrawing[0].chainStay,s.chainStayWall],
      ['Stabilizer',frame.rearStayDrawing[0].lowerStay,s.chainStayWall],
      ['Seatstay',frame.rearStayDrawing[0].seatStay,s.seatStayWall]
    ];
    for(const [name,part,wall] of stock){
      if(part)rows.push([name+' · OD / wall',stockODLabel(2*part.r)+' / '+mm(wall)]);
    }
  }
  for(const {label,value} of (frame.tubeLengths??[])){
    if(/^(round top tube|top tube|down tube|left chainstay|right chainstay)$/i.test(label))rows.push([label+' centerline',value]);
  }
  return rows;
}
function openBuildReview(trigger,output,description){
  const snapshot=snapshotBuildReview();
  let prior;
  try{
    prior=JSON.parse(localStorage.getItem('locklug-build-review-'+snapshot.key));
  }catch{}
  pendingBuildReview={trigger,output,description,snapshot};
  buildReviewForm.reset();
  $('#approveBuildReview').textContent=description?'Approve revision and continue':'Approve revision';
  buildReviewIntent.value=prior?.intent??riderProfile?.goal??'';
  buildReviewNotes.value=prior?.notes??'';
  for(const [key] of buildSpecFields)document.getElementById(key).value=prior?.builderSpec?.[key]??'';
  $('#buildReviewRevision').textContent=prior?.id?'Last approved revision '+prior.id:'Draft · '+selectedBikeName();
  $('#buildReviewChecks').replaceChildren(...buildReviewRows().flatMap(([name,value])=>{
    const term=document.createElement('dt'),reading=document.createElement('dd');
    term.textContent=name;reading.textContent=value;
    return [term,reading];
  }));
  openStudioDialog(buildReview,trigger,$('#closeBuildReview'));
}
$('#closeBuildReview').onclick=()=>closeStudioDialog(buildReview);
buildReviewForm.onsubmit=event=>{
  event.preventDefault();
  const {trigger,output,description,snapshot}=pendingBuildReview;
  const intent=buildReviewIntent.value.trim(),notes=buildReviewNotes.value.trim();
  const builderSpec=Object.fromEntries(buildSpecFields
    .map(([key])=>[key,document.getElementById(key).value.trim()]).filter(([,value])=>value));
  const revisionData=[snapshot.design,intent,notes];
  if(Object.keys(builderSpec).length)revisionData.push(builderSpec);
  const id='R-'+buildRevisionKey(JSON.stringify(revisionData));
  issuedBuildReview={...snapshot,intent,notes,builderSpec,id};
  try{
    const record=JSON.stringify(issuedBuildReview);
    localStorage.setItem('locklug-build-review-'+snapshot.key,record);
    localStorage.setItem('locklug-build-revision-'+id,record);
  }catch{}
  const approval=issuedBuildReview;
  buildReview.addEventListener('close',()=>{
    if(description)openAccessCode(trigger,description,()=>{
      issuedBuildReview=approval;
      output();
    });
    else output();
  },{once:true});
  closeStudioDialog(buildReview);
};
function currentBuildRevision(){
  const {key}=snapshotBuildReview();
  if(issuedBuildReview?.key!==key){
    try{
      issuedBuildReview=JSON.parse(localStorage.getItem('locklug-build-review-'+key));
    }catch{}
  }
  return issuedBuildReview?.key===key?issuedBuildReview.id:'Draft';
}
const frameDrawing=$('#frameDrawing'),frameDrawingPreview=$('#frameDrawingPreview');
const frameDrawingScale=$('#frameDrawingScale');
const precisionBlueprint=$('#precisionBlueprint');
const precisionBlueprintPaper=$('#precisionBlueprintPaper');
const precisionBlueprintScale=$('#precisionBlueprintScale');
const precisionBlueprintViewport=$('#precisionBlueprintViewport');
function blueprintSheetHeader(title,description){
  const header=document.createElement('header');
  header.className='blueprint-sheet-header';
  const identity=document.createElement('div'),brand=document.createElement('div'),heading=document.createElement('h3');
  brand.className='blueprint-eyebrow';
  brand.textContent='TANO LOCKLUG / '+selectedBikeName();
  heading.textContent=title;
  identity.append(brand,heading);
  header.append(identity);
  if(description){
    const note=document.createElement('p');
    note.textContent=description;
    header.append(note);
  }
  return header;
}
function buildBlueprintDossier(){
  const sheets=$('#blueprintDossier');
  sheets.replaceChildren();
  const frame=geometry,s=readBikeSettings(state),revision=workshopRevisionLabel();
  if(!frame?.fixtureMap?.paths.length)return;
  const node=(tag,text,className)=>{
    const element=document.createElement(tag);
    if(text!==undefined)element.textContent=text;
    if(className)element.className=className;
    return element;
  };
  function sheet(index,title,description){
    const section=node('section',undefined,'blueprint-sheet');
    section.id='blueprintSheet'+index;
    const header=blueprintSheetHeader(title,description);
    const footer=node('footer',undefined,'blueprint-sheet-footer');
    footer.append(node('span',revision),node('span','TANO  /  '+index+' OF 04'));
    section.append(header,footer);sheets.append(section);
    return section;
  }
  function table(target,headers,rows){
    const wrap=node('div',undefined,'blueprint-table-wrap');
    const grid=node('table');
    const header=grid.createTHead().insertRow();
    for(const text of headers){
      const cell=node('th',text);cell.scope='col';header.append(cell);
    }
    const body=grid.createTBody();
    for(const row of rows){
      const line=body.insertRow();
      for(const value of row)line.insertCell().textContent=value||'—';
    }
    wrap.append(grid);
    target.insertBefore(wrap,target.lastElementChild);
  }
  function insert(section,...content){
    for(const element of content)section.insertBefore(element,section.lastElementChild);
  }
  const dimensions=value=>Number.isFinite(value)?value.toFixed(1)+' mm':'';
  const measurements=riderFit.measurements;
  const flexibility=riderFlexibility.selectedOptions[0]?.textContent;
  const saved=[
    ['Height',Number.isFinite(measurements.height)?measurements.height+' cm':''],
    ...riderFitFields.map(([key,label])=>[label,Number.isFinite(measurements[key])?measurements[key]+(key==='weight'?' kg':' cm'):'']),
    ['Shoe size',Number.isFinite(riderFit.shoe?.size)?riderFit.shoe.size+' '+({'us-men':'US men’s','us-women':'US women’s',eu:'EU',uk:'UK'})[riderFit.shoe.system]:''],
    ['Riding position',riderFit.flexibility?flexibility:'']
  ];
  const fit=sheet('02','Rider and fit','Saved rider measurements and static fit at the modeled contact points.');
  const contact=frame.riderContact;
  const intent=document.createElement('div');
  intent.className='blueprint-note';
  const riderIntent=issuedBuildReview?.key===snapshotBuildReview().key?issuedBuildReview.intent:riderProfile?.goal;
  intent.textContent=riderIntent||'Add rider intent in Review build.';
  insert(fit,intent);
  if(contact){
    const illustration=blueprintRiderIllustration(frame,contact);
    insert(fit,illustration.svg);
    const saddle=frame.level(contact.saddle),grip=frame.level(contact.sides[1].gripCenter),crank=frame.level(contact.crank);
    const contactRows=[
      ['Saddle setback',dimensions(crank[0]-saddle[0])],
      ['Saddle stack',dimensions(saddle[1]-crank[1])],
      ['Grip reach',dimensions(grip[0]-crank[0])],
      ['Grip stack',dimensions(grip[1]-crank[1])]
    ];
    const angles=riderFitAngles(illustration.leg);
    table(fit,['Fit coordinates and joint angles','Model'],
      [...(contact.standing||contact.stationary?contactRows.slice(2):contactRows),
        ...angles.map(({label,angle})=>[label+' angle',angle+'°']),
        ['Knee flexion',180-angles.find(({label})=>label==='Knee').angle+'°']]);
    const leg=illustration.leg;
    table(fit,['Modeled point-to-point spans','Length'],[
      ['Upper arm',leg.shoulder,leg.elbow],['Forearm',leg.elbow,leg.wrist],['Torso',leg.shoulder,leg.hip],
      ['Thigh',leg.hip,leg.knee],['Lower leg',leg.knee,leg.ankle],['Ankle to toe',leg.ankle,leg.toe]
    ].map(([name,a,b])=>[name,dimensions(Math.hypot(...sub(a,b)))]));
  }else insert(fit,node('p','Rider contact geometry is unavailable for this preset.'));
  table(fit,['Rider measurements','Saved value'],saved);
  if(!Object.values(measurements).some(Number.isFinite)){
    insert(fit,node('p','Fit illustration uses Studio’s reference rider until measurements are saved.','blueprint-note'));
  }

  const cut=sheet('03','Tube stock and cut list',
    'Minimum blanks are modeled before trim and shown for straight tubes with two resolved round miters.');
  const material=({1:'Steel',2:'Titanium',3:'Aluminum'})[s.frameMaterial];
  insert(cut,node('p',`Frame material  /  ${material??'Unspecified'}`,'blueprint-note'));
  const miters=cutListMiterMeasurements();
  const blanks=straightTubeBlankLengths();
  const names=new Map(explodedTubeLengths.map(({part,rows:[[name]]})=>[part,name]));
  const pieces=explodedTubeLengths.map(({part,rows:[[name,length],...details]})=>{
    const stock=new Map(details);
    return [name,length,dimensions(blanks.get(part)?.[0]),stock.get('Full tube OD'),stock.get('Modeled wall'),
      details.filter(([label])=>!['Full tube OD','Modeled wall'].includes(label)).map(([label,value])=>label+' '+value).join(' · ')];
  });
  if(pieces.length)table(cut,['Piece / stock type','Centerline','Min. blank','OD','Wall','Stock details'],pieces);
  else insert(cut,node('p','Open Explode Tubes to generate the piece and miter schedules.'));
  const endRows=[];
  for(const [part,ends] of miters)for(const [end,fields] of ends){
    endRows.push([names.get(part),end,fields.get('Miter angle'),fields.get('Mill tilt from table'),
      fields.get('Hole saw'),fields.get('Wrap profile')]);
  }
  if(endRows.length){
    insert(cut,node('h4','End cuts'));
    table(cut,['Piece','End','Miter','Mill tilt','Hole saw','Wrap'],endRows);
  }
  const joints=new Map();
  for(const {part,rows:[[id]]} of explodedJointReadouts()){
    if(!joints.has(id))joints.set(id,[]);
    joints.get(id).push(names.get(part)??'Mating piece');
  }
  if(joints.size){
    insert(cut,node('h4','Joint schedule'));
    table(cut,['Mark','Piece','Mating piece'],Array.from(joints,([id,parts])=>[id,...parts]));
  }

  const bench=sheet('04','Build sequence and ride',
    'Use the drawing, cut list, and matching joint IDs together at the bench.');
  if(frame.frameInterfaces){
    const brakeRows=[['Front hub / axle',s.frontOLD+' / Ø'+s.frontAxleDia+' mm'],['Rear hub spacing',s.rearOLD+' mm']];
    for(const end of ['front','rear']){
      const brake=discBrakeSpec(s,end);
      if(brake)brakeRows.push([end==='front'?'Front rotor / mount':'Rear rotor / mount',
        'Ø'+brake.diameter+' × '+brake.thickness+' mm · '+(brake.interface?'Center Lock':'6-bolt')+
        ' · '+['','IS','Post','Flat'][brake.mount]+' · '+brake.angle+'°']);
    }
    table(bench,['Wheel and brake references','Modeled specification'],brakeRows);
  }
  const steps=node('ol',undefined,'blueprint-sequence');
  for(const [title,description] of [
    ['Confirm the setup','Check the revision, spec the actual fork and wheelset, and compare tube OD, wall, and butting with the cut list.'],
    ['Mark and cut','Verify the printed scale bar. Mark each blank with its piece name, joint ID, and clocking reference before trimming.'],
    ['Dry-fit the main frame','Set the bottom bracket and head tube from the drawing datums. Fit the seat, down, and top tubes where present.'],
    ['Dry-fit the rear triangle','Locate the axle and dropouts. Check left and right stays against their own drawing and confirm the tire and drivetrain fit.'],
    ['Check alignment before final joining','Compare diagonals, center plane, and dropout spacing against the drawing. Use the joining procedure specified for the material.'],
    ['Recheck after joining','Repeat the alignment and component checks on the cooled frame before finishing and assembly.']
  ]){
    const item=node('li');
    item.append(node('strong',title),node('p',description));steps.append(item);
  }
  insert(bench,steps,node('h4','How it may handle'));
  if(frame.rear&&frame.front&&!frame.isUnicycle){
    const front=frame.level(frame.front),rear=frame.level(frame.rear);
    const wheelbase=front[0]-rear[0];
    const handling=[['Wheelbase',dimensions(wheelbase),'A longer wheelbase generally makes steering inputs feel less abrupt, all else equal.']];
    if(frame.headTop&&frame.headBottom&&!frame.isCargo){
      const [x1,y1]=frame.level(frame.headTop),[x2,y2]=frame.level(frame.headBottom);
      const trail=x2+(frame.contactY-y2)*(x2-x1)/(y2-y1)-front[0];
      if(Number.isFinite(trail))handling.push(['Mechanical trail',dimensions(trail),
        'More trail generally adds steering self-centering. Tire choice and weight distribution influence the result.']);
    }
    if(frame.bb){
      const height=frame.level(frame.bb)[1]-frame.contactY;
      handling.push(['Bottom bracket height',dimensions(height),
        'A lower bottom bracket can feel more planted and reduces the available pedal clearance.']);
    }
    table(bench,['Geometry','Model','Ride implications'],handling);
  }else insert(bench,node('p','A two-wheel handling summary is unavailable for this layout.'));
  const specRows=buildSpecFields.map(([key,name])=>[name,issuedBuildReview?.builderSpec?.[key]??'']);
  insert(bench,node('h4','Builder worksheet'));
  if(specRows.some(([,value])=>value)){
    table(bench,['Interface','Specified by builder'],specRows);
  }else insert(bench,node('p','Add component requirements in Review build.','blueprint-note'));
  const notes=issuedBuildReview?.key===snapshotBuildReview().key?issuedBuildReview.notes:'';
  if(notes)insert(bench,node('h4','Builder notes'),node('p',notes,'blueprint-note'));
}
function blueprintRiderIllustration(frame,contact){
  const rider=riderSilhouette(contact,-Math.PI/2-trackCrankAngle());
  const leg=rider.sides.find(side=>side.side===1);
  const model=frame.fixtureMap.paths;
  const plane=point=>{const [x,y]=frame.level(point);return [x,-y];};
  const coordinates=[...model.flat(),rider.head,rider.hip,leg.wrist,leg.toe].map(plane);
  const wheels=contact.wheels;
  const minX=Math.min(...coordinates.map(([x])=>x),...wheels.map(([center,r])=>plane(center)[0]-r))-85;
  const maxX=Math.max(...coordinates.map(([x])=>x),...wheels.map(([center,r])=>plane(center)[0]+r))+85;
  const minY=Math.min(...coordinates.map(([,y])=>y))-rider.height*.13;
  const maxY=Math.max(...coordinates.map(([,y])=>y),...wheels.map(([center,r])=>plane(center)[1]+r))+64;
  const ns='http://www.w3.org/2000/svg';
  const el=(tag,attributes)=>{
    const element=document.createElementNS(ns,tag);
    for(const [name,value] of Object.entries(attributes))element.setAttribute(name,value);
    return element;
  };
  const svg=el('svg',{class:'blueprint-rider-plate',role:'img','aria-label':'Rider profile with modeled joint centers',
    viewBox:[minX,minY,maxX-minX,maxY-minY].join(' ')});
  function path(points,stroke,width){
    return el('polyline',{points:points.map(point=>plane(point).join(',')).join(' '),
      fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'});
  }
  for(const [center,r] of wheels){
    const [cx,cy]=plane(center);
    const spokes=Array.from({length:20},(_,i)=>{
      const angle=i*Math.PI/10;
      return `M ${cx} ${cy} L ${cx+.92*r*Math.cos(angle)} ${cy+.92*r*Math.sin(angle)}`;
    }).join(' ');
    svg.append(el('path',{d:spokes,fill:'none',stroke:'#bfd0e1','stroke-width':1.75}),
      el('circle',{cx,cy,r,fill:'none',stroke:'#66809c','stroke-width':4}),
      el('circle',{cx,cy,r:r*.92,fill:'none',stroke:'#a4bbcF','stroke-width':2}),
      el('circle',{cx,cy,r:9,fill:'#7491ae'}));
  }
  for(const [index,points] of model.entries()){
    svg.append(path(points,'#293f58',2*(frame.fixtureMap.radii[index]??3)));
    svg.append(path(points,'#e4edf5',2));
  }
  if(frame.blueprintFork)svg.append(path([frame.blueprintFork.crown,frame.blueprintFork.axle],'#293f58',16));
  if(!contact.stationary){
    const [cx,cy]=plane(contact.crank);
    svg.append(el('circle',{cx,cy,r:25,fill:'none',stroke:'#6c88a8','stroke-width':3}));
    for(const {pedal} of rider.sides){
      svg.append(path([contact.crank,pedal],'#293f58',9),
        path([add(pedal,vec(-21,0)),add(pedal,vec(21,0))],'#293f58',7));
    }
  }
  if(!contact.standing&&!contact.recumbent){
    svg.append(path([add(contact.saddle,vec(-38,-4)),add(contact.saddle,vec(45,-5))],'#293f58',11));
  }
  for(const {gripCenter} of contact.sides){
    svg.append(path([add(gripCenter,vec(-16,0)),add(gripCenter,vec(16,0))],'#293f58',13));
  }
  // The silhouette and its dimension landmarks use the same pose as Rider Preview.
  const surfaces=riderMesh(rider).map(({points})=>{
    const [first,...rest]=points.map(plane);
    return 'M'+first.join(' ')+'L'+rest.map(point=>point.join(' ')).join(' ')+'Z';
  });
  svg.append(el('path',{d:surfaces.join(''),fill:'#7189aa',stroke:'#7189aa','stroke-width':1.7}));
  const joints=[leg.toe,leg.ankle,leg.knee,leg.hip,leg.shoulder,leg.elbow,leg.wrist];
  svg.append(path(joints,'#f9fcff',5));
  for(const point of joints){
    const [cx,cy]=plane(point);
    svg.append(el('circle',{cx,cy,r:9,fill:'#f9fcff',stroke:'#315e92','stroke-width':4}));
  }
  for(const {label,anchor,angle} of riderFitAngles(leg)){
    const [x,y]=plane(anchor),direction=label==='Elbow'||label==='Ankle'?1:-1;
    const endX=x+direction*rider.height*.056,endY=y-rider.height*.026;
    svg.append(el('line',{x1:x,y1:y,x2:endX,y2:endY,stroke:'#36567c','stroke-width':2.3}));
    const text=el('text',{x:endX+direction*9,y:endY-4,'font-family':'Arial, sans-serif',
      'font-size':rider.height*.016,'font-weight':700,fill:'#233f63','text-anchor':direction<0?'end':'start',
      stroke:'#eaf1f8','stroke-width':5,'paint-order':'stroke'});
    text.textContent=label.toUpperCase()+'  '+angle+'°';
    svg.append(text);
  }
  return {svg,leg};
}

const blueprintOutline=$('#blueprintOutline'),blueprintOutlineCanvas=$('#blueprintOutlineCanvas');
const blueprintOutlineStatus=$('#blueprintOutlineStatus');
let outlinedGeometry, drawingOutlineGeometry;
async function refreshBlueprintOutline(){
  const frame=geometry;
  if(outlinedGeometry===frame&&!blueprintOutlineCanvas.hidden)return;
  if(drawingOutlineGeometry===frame)return;
  drawingOutlineGeometry=frame;
  blueprintOutlineCanvas.hidden=true;
  blueprintOutlineStatus.hidden=false;
  blueprintOutlineStatus.textContent='Drawing the frame…';
  try{
    const {drawBlueprintOutline}=await import('./blueprint-outline.mjs');
    if(geometry!==frame||!precisionBlueprint.open)return;
    const model=faces.filter(face=>face.blueprintPart&&!face.steers).map(face=>({
      // Exploded Tubes can be open under Blueprint. Put every piece back at its modeled origin.
      points:tubesExploded&&face.fullOffset
        ?face.points.map(point=>sub(point,mul(face.fullOffset,builtTubeSeparation/100))):face.points,
      normal:face.surfaceNormal??face.brushed?.normal??face.brazeNormal??face.anodized?.normal,
      part:face.blueprintPart
    }));
    if(drawBlueprintOutline(blueprintOutlineCanvas,model,frame.level)){
      outlinedGeometry=frame;
      blueprintOutlineStatus.hidden=true;
      blueprintOutlineCanvas.hidden=false;
      return;
    }
    blueprintOutlineStatus.textContent='A 3D outline is unavailable for this design.';
  }catch(error){
    blueprintOutlineStatus.textContent='The 3D outline couldn’t load. Reopen the blueprint to try again.';
    console.error(error);
  }finally{
    if(drawingOutlineGeometry===frame)drawingOutlineGeometry=undefined;
  }
}
for(const button of document.querySelectorAll('[data-blueprint-sheet]')){
  button.onclick=()=>{
    document.getElementById(button.dataset.blueprintSheet)?.scrollIntoView({block:'start',inline:'nearest'});
  };
}
function printBlueprintPacket(packet,tiled=false){
  if($('#blueprintPrintPacket'))return;
  packet.id='blueprintPrintPacket';
  document.body.append(packet);
  document.body.classList.add('print-blueprint-packet');
  if(tiled)document.body.classList.add('print-blueprint-tiles');
  window.addEventListener('afterprint',()=>{
    document.body.classList.remove('print-blueprint-packet','print-blueprint-tiles');
    packet.remove();
  },{once:true});
  window.print();
}
$('#printBlueprintTiles').onclick=()=>{
  const drawing=precisionBlueprintPaper.querySelector('svg');
  if(!drawing||precisionBlueprintScale.value!=='1')return;
  const {x,y,width,height}=drawing.viewBox.baseVal;
  const tileWidth=274,tileHeight=172,overlap=10;
  const dx=tileWidth-overlap,dy=tileHeight-overlap;
  const columns=Math.max(1,Math.ceil((width-overlap)/dx));
  const rows=Math.max(1,Math.ceil((height-overlap)/dy));
  const packet=document.createElement('div');
  for(let row=0;row<rows;row++)for(let column=0;column<columns;column++){
    const tile=document.createElement('section'),title=document.createElement('p');
    tile.className='blueprint-tile';
    title.textContent=`TANO · ${selectedBikeName()} · ${workshopRevisionLabel()} · Tile ${row+1}/${rows} row, ${column+1}/${columns} column · 1:1 · 10 mm overlap`;
    const svg=drawing.cloneNode(true);
    svg.setAttribute('viewBox',`${x+column*dx} ${y+row*dy} ${tileWidth} ${tileHeight}`);
    svg.setAttribute('width',tileWidth+'mm');
    svg.setAttribute('height',tileHeight+'mm');
    tile.append(blueprintSheetHeader('01 · Frame drawing tile',title.textContent),svg);packet.append(tile);
  }
  printBlueprintPacket(packet,true);
};
$('#printBlueprintDossier').onclick=async()=>{
  const drawing=precisionBlueprintPaper.querySelector('svg');
  if(!drawing)return;
  const packet=document.createElement('div');
  const original=drawing.viewBox.baseVal;
  const elevationHeight=Number(drawing.dataset.elevationHeight);
  const first=drawing.cloneNode(true),details=drawing.cloneNode(true);
  for(const view of [first,details]){view.removeAttribute('width');view.removeAttribute('height');}
  first.setAttribute('viewBox',[original.x,original.y,original.width,elevationHeight].join(' '));
  details.setAttribute('viewBox',[original.x,original.y+elevationHeight,original.width,original.height-elevationHeight].join(' '));
  function drawingSheet(title,svg){
    const section=document.createElement('section');
    section.className='blueprint-sheet blueprint-print-drawing';
    section.append(blueprintSheetHeader(title,'Printed to fit · Use Frame SVG for calibrated scale'),svg);
    return section;
  }
  const face=drawingSheet('01 · Frame drawing',first);
  face.classList.add('blueprint-first-sheet');
  packet.append(face,drawingSheet('01 · Frame details',details));
  if(!blueprintOutlineCanvas.hidden){
    const outline=document.createElement('section'),image=document.createElement('img');
    outline.className='blueprint-sheet blueprint-print-outline';
    image.alt=blueprintOutlineCanvas.getAttribute('aria-label');
    image.src=blueprintOutlineCanvas.toDataURL();
    outline.append(blueprintSheetHeader('3D outline','Three-quarter view · Not to scale'),image);
    packet.append(outline);
    await image.decode();
  }
  for(const sheet of $('#blueprintDossier').children){
    const copy=sheet.cloneNode(true),page=document.createElement('table');
    page.className='blueprint-print-page';
    page.setAttribute('role','presentation');
    page.createTHead().insertRow().insertCell().append(copy.firstElementChild);
    page.createTBody().insertRow().insertCell().append(copy);
    packet.append(page);
  }
  printBlueprintPacket(packet);
};
function finishBlueprintSheets(){
  precisionBlueprintPaper.prepend(blueprintSheetHeader('01 · Frame drawing'));
  const outlineHeader=blueprintSheetHeader('3D outline','Three-quarter view · Not to scale');
  outlineHeader.querySelector('h3').id='blueprintOutlineTitle';
  blueprintOutline.firstElementChild.replaceWith(outlineHeader);
  buildBlueprintDossier();
}
function refreshPrecisionBlueprint(){
  buildFrameDrawing(precisionBlueprintPaper);
  finishBlueprintSheets();
  refreshBlueprintOutline();
  $('#printBlueprintTiles').hidden=precisionBlueprintScale.value!=='1';
  $('#precisionBlueprintBike').textContent=selectedBikeName()+' · '+currentBuildRevision();
}
function openPrecisionBlueprint(trigger){
  precisionBlueprintScale.value=frameDrawingScale.value;
  const svg=buildFrameDrawing(precisionBlueprintPaper);
  finishBlueprintSheets();
  $('#precisionBlueprintBike').textContent=selectedBikeName()+(svg?' · '+currentBuildRevision():' · Drawing unavailable');
  for(const id of ['savePrecisionBlueprint','reviewPrecisionBlueprint','printBlueprintDossier'])document.getElementById(id).disabled=!svg;
  $('#saveWorkshopCSV').disabled=!explodedTubeLengths.length;
  $('#printBlueprintTiles').hidden=!svg||precisionBlueprintScale.value!=='1';
  precisionBlueprintViewport.scrollTop=0;
  openStudioDialog(precisionBlueprint,trigger,$('#closePrecisionBlueprint'));
  refreshBlueprintOutline();
}
$('#closePrecisionBlueprint').onclick=()=>closeStudioDialog(precisionBlueprint);
precisionBlueprintScale.onchange=()=>{
  frameDrawingScale.value=precisionBlueprintScale.value;
  refreshPrecisionBlueprint();
};
$('#precisionBlueprintZoom').onchange=event=>{precisionBlueprintPaper.dataset.zoom=event.target.value;};
$('#reviewPrecisionBlueprint').onclick=event=>{
  openBuildReview(event.currentTarget,refreshPrecisionBlueprint);
};
$('#savePrecisionBlueprint').onclick=downloadFrameDrawing;
function buildFrameDrawing(target=frameDrawingPreview){
  const frame=geometry, map=frame?.fixtureMap;
  frameDrawing.hidden=!map?.paths.length;
  if(frameDrawing.hidden){target.replaceChildren();return null;}
  const scale=Number(frameDrawingScale.value);
  const settings=readBikeSettings(state);
  const bike=selectedBikeName();
  const plane=point=>{const [x,y]=frame.level(point);return [x,-y];};
  const side=map.paths.map(path=>path.map(plane));
  const ground=-frame.contactY;
  const wheels=(frame.isUnicycle?[[map.locations.bottom,settings.frontRim,settings.frontTire]]:
    [[frame.rear,settings.rearRim,settings.rearTire],[frame.front,settings.frontRim,settings.frontTire]])
    .filter(([point])=>point).map(([point,rim,tire])=>({center:plane(point),rim:rim/2,r:rim/2+tireProfileHeight(tire)}));
  const crank=map.locations.bottom?plane(map.locations.bottom):null;
  const head=frame.headTop?plane(frame.headTop):null;
  const xData=side.flat().map(([x])=>x).concat(wheels.flatMap(({center:[x],r})=>[x-r,x+r]));
  const contact=frame.riderContact;
  const contacts=contact&&!contact.standing&&!contact.stationary?{
    saddle:plane(contact.saddle),grip:plane(contact.sides[1].gripCenter)
  }:null;
  const yData=side.flat().map(([,y])=>y).concat(wheels.map(({center:[,y],r})=>y-r),
    contacts?[contacts.saddle[1],contacts.grip[1]]:[]);
  const left=Math.min(...xData)-85, right=Math.max(...xData)+165, top=Math.min(...yData)-239;
  const bottom=Math.max(ground,...side.flat().map(([,y])=>y))+125;
  const interfaces=frame.frameInterfaces;
  const interfaceDetailsHeight=230;
  const interfaceScheduleHeight=181;
  const forkDetailHeight=frame.stepFork?195:0;
  const interfaceHeight=interfaces?interfaceDetailsHeight+interfaceScheduleHeight+forkDetailHeight:0;
  const planPoints=map.paths.map(path=>path.map(point=>{const [x,,z]=frame.level(point);return [x,z];}));
  const planDepth=Math.max(145,...planPoints.flat().map(([,z])=>Math.abs(z)));
  const planCenter=bottom+interfaceHeight+100+planDepth;
  const stayGroups=frame.rearStayDrawing?.length?[
    ['03  CHAINSTAYS','chainStay'],['04  SEATSTAYS','seatStay'],
    ...(frame.rearStayDrawing[0].lowerStay?[['04B  LOWER STABILIZERS','lowerStay']]:[])
  ].map(([title,key])=>{
    const parts=frame.rearStayDrawing.map(branch=>branch[key]);
    const paths=parts.map(({a,b,points})=>(points??[a,b]).map(point=>{
      const [x,,z]=frame.level(point);
      return [x,z];
    }));
    const points=paths.flat();
    const minX=Math.min(...points.map(([x])=>x)),maxX=Math.max(...points.map(([x])=>x));
    const halfDepth=Math.max(55,...points.map(([,z])=>Math.abs(z)));
    return {title,parts,paths,minX,span:maxX-minX,halfDepth};
  }):[];
  const detailTop=planCenter+planDepth+54;
  const detailHeight=stayGroups.reduce((sum,{halfDepth})=>sum+2*halfDepth+165,0);
  const sheetRight=Math.max(right+445,left+320+Math.max(0,...stayGroups.map(({span})=>span)));
  const sections=(frame.blueprintSections??[]).flatMap(({key,name,part,wall})=>{
    const outer=part.r,inner=Number.isFinite(part.bore)?part.bore/2:outer-wall;
    return Number.isFinite(inner)&&inner>0&&inner<outer?[{key,name,part,outer,inner}]:[];
  });
  const sectionsHeight=sections.length?346:0;
  const sheetBottom=detailTop+detailHeight+sectionsHeight;
  const width=sheetRight-left,height=sheetBottom-top;
  const ns='http://www.w3.org/2000/svg';
  const el=(tag,attributes,value)=>{
    const node=document.createElementNS(ns,tag);
    for(const [key,entry] of Object.entries(attributes))node.setAttribute(key,entry);
    if(value!==undefined)node.textContent=value;
    return node;
  };
  const svg=el('svg',{width:width/scale+'mm',height:height/scale+'mm',viewBox:[left,top,width,height].join(' '),
    role:'img','aria-label':bike+' precision blueprint'});
  svg.dataset.elevationHeight=String(bottom+interfaceHeight-top+8);
  svg.append(el('title',{},bike+' precision blueprint'));
  const defs=el('defs',{});
  const arrowId=target.id+'-dimension-arrow';
  const arrow=el('marker',{id:arrowId,viewBox:'0 0 10 10',refX:10,refY:5,
    markerWidth:10,markerHeight:10,markerUnits:'userSpaceOnUse',orient:'auto-start-reverse'});
  arrow.append(el('path',{d:'M0 1 L10 5 L0 9 Z',fill:'#20262a'}));
  const hatchId=target.id+'-section-hatch';
  const hatch=el('pattern',{id:hatchId,patternUnits:'userSpaceOnUse',width:7,height:7,patternTransform:'rotate(45)'});
  hatch.append(el('path',{d:'M0 0 V7',stroke:'#607288','stroke-width':1.1}));
  defs.append(arrow,hatch);
  svg.append(defs);
  const line=(x1,y1,x2,y2,stroke='#20262a',dash='none')=>el('line',{x1,y1,x2,y2,stroke,'stroke-width':1.6,'stroke-dasharray':dash});
  const box=(x,y,w,h,fill='none')=>el('rect',{x,y,width:w,height:h,fill,stroke:'#293039','stroke-width':2});
  const label=(x,y,value,size=23,anchor='start')=>el('text',{x,y,fill:'#20262a','font-family':'Arial, sans-serif',
    'font-size':size,'text-anchor':anchor},value);
  const poly=(points,stroke,width,dash='none')=>el('polyline',{points:points.map(p=>p.join(',')).join(' '),
    fill:'none',stroke,'stroke-width':width,'stroke-linejoin':'round','stroke-dasharray':dash});
  const mm=value=>Number.isFinite(value)?value.toFixed(1):'—';
  const dimension=(a,b,location,axis,title)=>{
    const other=1-axis;
    const p=[...a],q=[...b];p[other]=q[other]=location;
    const extension=(start,end)=>{
      const direction=Math.sign(end[other]-start[other]);
      const from=[...start],to=[...end];
      from[other]+=direction*6;to[other]+=direction*10;
      return line(...from,...to,'#69727b');
    };
    svg.append(extension(a,p),extension(b,q),
      el('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#20262a','stroke-width':1.75,
        'marker-start':`url(#${arrowId})`,'marker-end':`url(#${arrowId})`}));
    svg.append(axis===0?label((p[0]+q[0])/2,location-12,title,21,'middle'):
      label(location+14,(p[1]+q[1])/2-8,title,21));
  };
  svg.append(box(left,top,width,height,'#fff'),box(left+28,top+28,width-56,height-56),
    el('rect',{x:left+28,y:top+28,width:right-left+34,height:77,fill:'#e9edf3'}),
    label(left+53,top+81,'01  FRAME ASSEMBLY  /  SIDE ELEVATION',27),
    label(right+26,top+81,workshopRevisionLabel()+'  /  mm',20,'end'),
    line(left+52,ground,right,ground,'#7b848a','14 7 3 7'));
  for(let zone=0;zone<8;zone++){
    const x=left+28+(zone+.5)*(width-56)/8;
    svg.append(label(x,top+21,String(zone+1),15,'middle'),label(x,sheetBottom-8,String(zone+1),15,'middle'));
  }
  for(let zone=0;zone<6;zone++){
    const y=top+28+(zone+.5)*(height-56)/6;
    const mark=String.fromCharCode(65+zone);
    svg.append(label(left+14,y,mark,15,'middle'),label(sheetRight-14,y,mark,15,'middle'));
  }
  for(const {center:[x,y],r,rim} of wheels){
    for(const radius of [r,rim])svg.append(el('circle',{cx:x,cy:y,r:radius,fill:'none',stroke:'#59636a','stroke-width':1.8}));
    for(const radius of [r-(r-rim)*.34,rim*.965]){
      svg.append(el('circle',{cx:x,cy:y,r:radius,fill:'none',stroke:'#9aa6b2','stroke-width':1.2,
        'stroke-dasharray':radius>rim?'10 5':'none'}));
    }
    svg.append(el('circle',{cx:x,cy:y,r:15,fill:'#fff',stroke:'#293f58','stroke-width':2.5}),
      line(x-24,y,x+24,y),line(x,y-24,x,y+24));
  }
  for(const [index,points] of side.entries()){
    const diameter=2*(map.radii[index]??0);
    if(diameter>0){
      const offset=sign=>points.map(([x,y],i)=>{
        const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
        const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1;
        return [x-sign*dy*diameter/(2*length),y+sign*dx*diameter/(2*length)];
      });
      const perimeter=[...offset(1),...offset(-1).reverse()];
      svg.append(el('polygon',{points:perimeter.map(point=>point.join(',')).join(' '),
        fill:'#fff',stroke:'#16273b','stroke-width':2.8,'stroke-linejoin':'round'}));
    }
    svg.append(poly(points,'#65717a',1.6,'13 5 3 5'));
  }
  if(frame.blueprintFork){
    const {crown,axle}=frame.blueprintFork;
    const fork=[plane(crown),plane(axle)];
    svg.append(poly(fork,'#576575',settings.blade+2),poly(fork,'#fff',settings.blade-2),
      poly(fork,'#65717a',1.6,'13 5 3 5'));
  }
  if(crank){
    svg.append(el('circle',{cx:crank[0],cy:crank[1],r:11,fill:'#fff',stroke:'#20262a','stroke-width':2}),
      line(crank[0]-23,crank[1],crank[0]+23,crank[1],'#59636a','9 3 2 3'),
      line(crank[0],crank[1]-23,crank[0],crank[1]+23,'#59636a','9 3 2 3'));
    const [x,y]=crank;
    svg.append(line(x-8,y+10,x-42,y+49),box(x-69,y+42,27,25,'#fff'),
      label(x-55.5,y+61,'A',17,'middle'));
  }
  if(wheels.length===2){
    const [a,b]=wheels.map(wheel=>wheel.center);
    dimension(a,b,bottom-37,0,'WHEELBASE  '+mm(Math.abs(b[0]-a[0])));
    if(crank&&crank[0]>a[0]&&crank[0]<b[0]){
      dimension(a,crank,bottom-85,0,'REAR CENTER  '+mm(crank[0]-a[0]));
      dimension(crank,b,bottom-85,0,'FRONT CENTER  '+mm(b[0]-crank[0]));
    }
  }
  if(crank&&head){
    dimension(crank,head,Math.min(...yData)-44,0,'REACH  '+mm(Math.abs(head[0]-crank[0])));
    dimension(crank,head,right-118,1,'STACK  '+mm(Math.abs(crank[1]-head[1])));
    if(contacts&&contacts.grip[0]>crank[0]){
      dimension(crank,contacts.grip,Math.min(...yData)-94,0,'GRIP REACH  '+mm(contacts.grip[0]-crank[0]));
    }
  }
  const angleArc=(vertex,end,radius,title)=>{
    const [x,y]=vertex;
    const [a,b]=end;
    if(Math.abs(a-x)<1||Math.abs(b-y)<1)return;
    const heading=Math.atan2(b-y,a-x);
    const baseline=a<x?-Math.PI:0;
    const delta=Math.atan2(Math.sin(heading-baseline),Math.cos(heading-baseline));
    const point=angle=>[x+radius*Math.cos(angle),y+radius*Math.sin(angle)];
    const from=point(baseline),to=point(baseline+delta);
    svg.append(line(x,y,point(baseline)[0],y,'#65788c','8 4'),
      el('path',{d:`M ${from.join(' ')} A ${radius} ${radius} 0 0 ${delta>0?1:0} ${to.join(' ')}`,
        fill:'none',stroke:'#345371','stroke-width':1.8,'marker-end':`url(#${arrowId})`}));
    const [tx,ty]=point(baseline+delta*.52);
    const text=label(tx,ty-9,title+' '+mm(Math.abs(delta)*180/Math.PI)+'°',18,'middle');
    text.setAttribute('paint-order','stroke');text.setAttribute('stroke','#fff');text.setAttribute('stroke-width','7');
    svg.append(text);
  };
  if(crank&&frame.seatTop&&!frame.isTall)angleArc(crank,plane(frame.seatTop),125,'STA');
  if(frame.headTop&&frame.headBottom&&frame.blueprintFork){
    const [x,y]=plane(frame.headBottom),[hx,hy]=plane(frame.headTop);
    const axle=plane(frame.blueprintFork.axle);
    const station=(axle[1]-y)/(hy-y);
    if(Number.isFinite(station)){
      const projected=[x+(hx-x)*station,axle[1]];
      svg.append(line(hx,hy,...projected,'#65788c','13 5 3 5'));
      angleArc(projected,[hx,hy],125,'HTA');
    }
  }
  const balloon=(x,y,value,r=14)=>[
    el('circle',{cx:x,cy:y,r,fill:'#fff',stroke:'#34465a','stroke-width':1.8}),
    label(x,y+5,value,15,'middle')
  ];
  for(const [index,{key,part}] of sections.entries()){
    const [x,y]=plane(mix(part.a,part.b,[.42,.58,.54][index]));
    const sign=index===1?1:-1;
    const endX=x+sign*(index===2?63:50),endY=y-44;
    svg.append(line(x,y,endX,endY,'#607288'),...balloon(endX,endY,key));
  }
  const leader=(anchor,end,title,detail,align='start')=>{
    const dx=align==='end'?-1:1;
    const shoulder=[end[0]-dx*12,end[1]];
    const caption=(y,text,size)=> {
      const element=label(end[0],y,text,size,align);
      element.setAttribute('paint-order','stroke');
      element.setAttribute('stroke','#fff');
      element.setAttribute('stroke-width','8');
      element.setAttribute('stroke-linejoin','round');
      return element;
    };
    svg.append(poly([anchor,shoulder,end],'#47617c',1.7),
      el('circle',{cx:anchor[0],cy:anchor[1],r:4.5,fill:'#47617c'}),
      caption(end[1]-9,title,21),caption(end[1]+18,detail,18));
  };
  const tubeNote=(part,title,end,wall,align)=>{
    const points=part.points??[part.a,part.b];
    leader(plane(points.length>2?points[Math.floor(points.length/2)]:mix(part.a,part.b,.54)),end,title,
      mm(centerlineLength(points))+' CL  /  Ø'+(part.r*2).toFixed(2)+(wall?' × '+mm(wall):''),align);
  };
  if(frame.topTube&&frame.downTube&&head&&crank){
    const [bbX,bbY]=crank;
    tubeNote(frame.topTube,frame.topTube.roundStock?'ROUND TOP TUBE':'TOP TUBE',[bbX-50,head[1]-53],frameStockWall('Top tube'),'end');
    const downMid=plane(mix(frame.downTube.a,frame.downTube.b,.55));
    tubeNote(frame.downTube,'DOWN TUBE',[downMid[0]-40,downMid[1]+13],frameStockWall('Down tube'),'end');
    if(frame.seatTop){
      const seat=plane(frame.seatTop);
      const station=mix(frame.bb??map.locations.bottom,frame.seatTop,.46);
      leader(plane(station),[bbX-53,bbY-90],'SEAT TUBE',mm(Math.hypot(...sub(frame.seatTop,frame.bb??map.locations.bottom)))+
        ' CL  /  '+settings.seat+'° nominal','end');
      const [sx,sy]=seat;
      svg.append(line(sx-12,sy,sx+12,sy,'#62798d'),line(sx,sy-12,sx,sy+12,'#62798d'));
    }
    if(frame.headBottom){
      const headBottom=plane(frame.headBottom);
      leader([(head[0]+headBottom[0])/2,(head[1]+headBottom[1])/2],
        [head[0]+56,head[1]+101],'HEAD TUBE',mm(Math.hypot(...sub(frame.headTop,frame.headBottom)))+
        ' CL  /  '+settings.head+'° nominal');
    }
  }
  if(frame.rearStayDrawing?.length&&frame.rear&&crank){
    const [rearX,rearY]=plane(frame.rear);
    const {chainStay,seatStay,lowerStay}=frame.rearStayDrawing[0];
    if(lowerStay)tubeNote(lowerStay,'STABILIZER · LEFT',[rearX-22,rearY+170],settings.chainStayWall,'end');
    tubeNote(seatStay,'SEATSTAY · LEFT',[rearX-27,rearY-134],settings.seatStayWall,'end');
    tubeNote(chainStay,'CHAINSTAY · LEFT',[rearX-22,rearY+90],settings.chainStayWall,'end');
    if(!frame.isTall&&!frame.isTandem){
      leader(crank,[crank[0]+84,crank[1]+70],'BOTTOM BRACKET',
        'Ø'+mm(settings.bbShellOD)+'  /  '+mm(settings.bbShellWidth)+' WIDE');
    }
  }
  if(frame.blueprintFork){
    const {crown,axle}=frame.blueprintFork;
    const axlePoint=plane(axle);
    leader(plane(mix(crown,axle,.64)),[axlePoint[0]+55,axlePoint[1]-71],
      'FORK','A–C '+mm(Math.hypot(...sub(crown,axle)))+'  /  OFFSET '+mm(settings.rake));
  }
  if(contacts&&crank){
    const {saddle,grip}=contacts;
    for(const [x,y] of [saddle,grip]){
      svg.append(line(x-23,y,x+23,y,'#466a8b'),line(x,y-14,x,y+14,'#466a8b'));
    }
    leader(saddle,[saddle[0]-55,saddle[1]-34],'SADDLE CONTACT',
      'SETBACK '+mm(crank[0]-saddle[0])+'  /  STACK '+mm(crank[1]-saddle[1]),'end');
    leader(grip,[grip[0]+48,grip[1]-27],'GRIP CONTACT','STACK '+mm(crank[1]-grip[1]));
  }
  const sidebar=right+90;
  svg.append(line(right+62,top+28,right+62,sheetBottom-29),
    label(sidebar,top+65,'TANO  /  FRAME ENGINEERING',16),
    label(sidebar,top+101,bike,29),
    label(sidebar,top+136,'CRITICAL DIMENSIONS  /  mm',20));
  svg.append(line(sidebar,top+151,sheetRight-52,top+151,'#8091aa'));
  const rows=[];
  if(crank&&head)rows.push(['Stack',mm(crank[1]-head[1])],['Reach',mm(head[0]-crank[0])],
    ['Head angle',settings.head+'°'],['Seat angle',settings.seat+'°'],['BB drop',settings.drop+' mm']);
  if(wheels.length===2)rows.push(['Wheelbase',mm(Math.abs(wheels[1].center[0]-wheels[0].center[0]))+' mm']);
  for(const [i,[name,value]] of rows.entries()){
    svg.append(label(sidebar,top+177+i*40,name),label(sheetRight-52,top+177+i*40,value,23,'end'));
  }
  const datums=workshopDatums(frame);
  if(datums.length){
    const y=top+218+rows.length*40;
    svg.append(line(sidebar,y,sheetRight-52,y,'#8091aa'),label(sidebar,y+36,'DATUM A  /  X · Y (mm)',21));
    for(const [i,[name,x,yCoordinate]] of datums.entries()){
      const rowY=y+71+i*34;
      const shortName=name.replace('Bottom bracket','BB').replace(' center','').replace(' reference',' ref.');
      svg.append(label(sidebar,rowY,shortName,18),label(sheetRight-52,rowY,mm(x)+' / '+mm(yCoordinate),18,'end'));
    }
  }
  if(stayGroups.length){
    const tileY=bottom-248,tileWidth=sheetRight-52-sidebar;
    const pair=stayGroups[0];
    const factor=Math.min((tileWidth-68)/Math.max(pair.span,1),.62);
    const startX=sidebar+12,midY=tileY+107;
    svg.append(line(sidebar,tileY,sheetRight-52,tileY,'#8091aa'),
      label(sidebar,tileY+28,'REAR TRIANGLE  /  NTS',18));
    for(const [index,path] of pair.paths.entries()){
      const plotted=path.map(([x,z])=>[startX+(x-pair.minX)*factor,midY+z*factor]);
      const diameter=2*pair.parts[index].r*factor;
      svg.append(poly(plotted,'#233144',diameter+1.7),poly(plotted,'#fff',Math.max(1,diameter-1)),
        poly(plotted,'#677d90',1.4,'8 4 2 4'));
    }
    svg.append(label(sidebar,tileY+182,'Rear dropout inside spacing',16),
      label(sheetRight-52,tileY+182,frame.rearTrack?'—':mm(settings.rearOLD)+' mm',16,'end'));
  }
  if(interfaces){
    const insetLeft=left+28,insetWidth=right+62-insetLeft;
    const scheduleY=bottom+6,columnWidth=insetWidth/3;
    const insetY=scheduleY+interfaceScheduleHeight;
    svg.append(box(insetLeft,scheduleY,insetWidth,interfaceScheduleHeight,'#f5f8fb'));
    for(const [index,{title,rows}] of workshopInterfaces(frame,settings).entries()){
      const x=insetLeft+index*columnWidth;
      if(index)svg.append(line(x,scheduleY,x,insetY,'#a2afbb'));
      svg.append(label(x+15,scheduleY+26,title.toUpperCase(),17),
        line(x+15,scheduleY+38,x+columnWidth-15,scheduleY+38,'#a2afbb'));
      for(const [row,[name,value]] of rows.entries()){
        const y=scheduleY+60+row*23;
        svg.append(label(x+15,y,name,16),label(x+columnWidth-15,y,value,16,'end'));
      }
    }
    svg.append(label(insetLeft+15,insetY-8,'MODELED INTERFACES · VERIFY AGAINST COMPONENT DRAWINGS',13));
    const {brake,brakeBosses,hanger}=interfaces.rearHardware;
    const hasBrake=Boolean(brake||brakeBosses);
    const titles=['REAR DROPOUT',...(hasBrake?[brakeBosses?'REAR '+brakeBosses.name.toUpperCase():'REAR DISC · NDS']:[]),...(hanger?['UDH · DRIVE SIDE']:[]),
      'HEAD TUBE / HEADSET','BOTTOM BRACKET','BOTTLE BOSSES','CABLE PORT COLLARS'];
    const cell=insetWidth/titles.length;
    const headColumn=1+Number(hasBrake)+Number(Boolean(hanger));
    const group=el('g',{});
    group.append(el('rect',{x:insetLeft,y:insetY,width:insetWidth,height:interfaceDetailsHeight-6,fill:'#f5f8fb'}));
    for(const [index,title] of titles.entries()){
      const x=insetLeft+index*cell;
      group.append(box(x,insetY,cell,interfaceDetailsHeight-6),label(x+14,insetY+28,title,18));
    }
    svg.append(group);
    const center=index=>[insetLeft+cell*(index+.5),insetY+101];
    const text=(index,y,value)=>{const [x]=center(index);svg.append(label(x,insetY+y,value,17,'middle'));};
    const [dropX,dropY]=center(0);
    if(interfaces.throughAxle){
      for(const radius of [25,6.1])svg.append(el('circle',{cx:dropX+(radius===25?12:0),cy:dropY,r:radius*2,
        fill:radius===25?'#d9e3ef':'#fff',stroke:'#293d55','stroke-width':2}));
      svg.append(line(dropX-58,dropY,dropX+58,dropY,'#6b8297','10 4 2 4'));
    }
    const drop=interfaces.dropoutOutline.map(([x,y])=>[dropX+x*2.25,dropY-y*2.25]);
    if(!interfaces.throughAxle)svg.append(el('polygon',{points:drop.map(point=>point.join(',')).join(' '),
      fill:'#d9e3ef',stroke:'#293d55','stroke-width':2.4}),
      line(dropX-94,dropY,dropX+94,dropY,'#6b8297','12 5 3 5'));
    text(0,180,interfaces.throughAxle?'Ø12.2 CLEARANCE  /  8.0 PLATE':'11.0 SLOT  /  '+mm(interfaces.dropoutThickness)+' PLATE');
    text(0,207,interfaces.throughAxle?'M12 × '+interfaces.axlePitch+' AXLE SPEC  /  NTS':'REAR-FACING TRACK END  /  NTS');
    const ring=(cx,cy,od,id,factor)=>{
      svg.append(el('circle',{cx,cy,r:od*factor/2,fill:'#d9e3ef',stroke:'#293d55','stroke-width':2}),
        el('circle',{cx,cy,r:id*factor/2,fill:'#fff',stroke:'#293d55','stroke-width':2}));
    };
    if(brake){
      const [cx,cy]=center(1),scale=1.15,datum=[cx-42,cy+38];
      const points=[brake.lower,brake.upper].map(([x,y])=>[datum[0]+scale*x,datum[1]-scale*y]);
      svg.append(poly([datum,...points],'#657b92',1.6,'9 4 2 4'));
      ring(...datum,14,6,1);
      for(const point of points)ring(...point,20,brake.boltHole,scale);
      const tool=label(cx+44,cy+32,mm(Math.hypot(brake.upper[0]-brake.lower[0],brake.upper[1]-brake.lower[1]))+' CL',15,'middle');
      svg.append(tool);
      text(1,174,'2 × Ø'+mm(brake.boltHole)+'  /  '+mm(brake.tabWidth)+' TAB');
      text(1,197,'R39.9 / R78.1 FROM AXLE · NTS');
    }
    if(brakeBosses){
      const {bosses,bore,diameter,spacing,depth,lateral,angle}=brakeBosses;
      const [cx,cy]=center(1),scale=.88;
      const midpoint=mix(bosses[0].b,bosses[1].b,.5);
      const project=([x,y])=>[cx+(x-midpoint[0])*scale,cy-12-(y-midpoint[1])*scale];
      const ends=bosses.map(({b})=>project(b));
      svg.append(poly(ends,'#657b92',1.7,'9 4 2 4'));
      for(const {a,b} of bosses){
        svg.append(poly([project(a),project(b)],'#293d55',diameter*scale),
          poly([project(a),project(b)],'#f5f8fb',bore*scale));
      }
      text(1,132,mm(spacing)+' CC · Ø'+mm(bore)+' BORE');
      text(1,156,'Ø'+mm(diameter)+' OD · '+mm(depth)+' DEEP');
      text(1,180,'Z '+mm(lateral)+' · '+mm(angle)+'°');
      text(1,207,'R '+mm(Math.hypot(midpoint[0],midpoint[1]))+' FROM AXLE · NTS');
    }
    if(hanger){
      const column=hasBrake?2:1,[cx,cy]=center(column),scale=1.65;
      const axle=[cx,cy-18],end=[cx+hanger.derailleur[0]*scale,cy-18-hanger.derailleur[1]*scale];
      svg.append(poly([axle,end],'#657b92',7));
      ring(...axle,hanger.eyeOD,hanger.eyeBore,scale);
      ring(...end,hanger.mountOD,hanger.mountBore,scale);
      svg.append(line(end[0]-20,end[1],end[0]+20,end[1],'#657b92','8 3 2 3'));
      text(column,174,'M12 × 1.0  /  '+mm(hanger.axleEngagement)+' THREAD');
      text(column,197,'HANGER ENVELOPE  /  NTS');
    }
    const shellView=(index,part)=>{
      const [x,y]=center(index),od=part.r*2,id=od-part.wall*2;
      const length=Math.hypot(...sub(part.b,part.a));
      const factor=Math.min(2.1,120/od,(cell-54)/length);
      const w=length*factor,h=od*factor,bore=id*factor;
      svg.append(box(x-w/2,y-h/2,w,h,'#d9e3ef'));
      if(part.innerProfile){
        const profile=part.innerProfile.map(([at,r])=>[x-w/2+at*factor,r*factor]);
        const opening=[...profile.map(([px,r])=>[px,y-r]),...profile.slice().reverse().map(([px,r])=>[px,y+r])];
        svg.append(el('polygon',{points:opening.map(point=>point.join(',')).join(' '),
          fill:'#fff',stroke:'#293d55','stroke-width':2}));
        if(part.thread)for(const sign of [-1,1]){
          const edges=Array.from({length:21},(_,i)=>[x+sign*(w/2-i*part.thread.depth*factor/20),
            y+sign*(bore*.5+(i%2?5:0))]);
          svg.append(poly(edges,'#385770',1.8));
        }
      }else svg.append(box(x-w/2,y-bore/2,w,bore,'#fff'));
      svg.append(line(x-w/2-12,y,x+w/2+12,y,'#6b8297','12 5 3 5'));
      if(part.thread){
        text(index,180,'BSA 1.37 in × 24 TPI  /  '+mm(length)+' W');
        text(index,207,'16.0 ENGAGEMENT  /  DS LH · NDS RH');
      }else if(part.innerProfile){
        const profile=part.innerProfile;
        text(index,180,'UP Ø'+(profile.at(-1)[1]*2).toFixed(2)+'  /  LOW Ø'+(profile[0][1]*2).toFixed(2)+'  /  45°');
        text(index,207,'LANDS 3.0 UP / 4.0 LOW  /  '+mm(length)+' LONG');
      }else{
        text(index,180,'Ø'+mm(od)+' OD  /  Ø'+mm(id)+' BORE');
        text(index,207,mm(length)+' LONG  /  NTS');
      }
    };
    shellView(headColumn,interfaces.headTube);shellView(headColumn+1,interfaces.bbShell);
    for(const [index,name] of [[headColumn+2,'Bottle boss'],[headColumn+3,'Cable collar']]){
      const parts=interfaces.mounts.filter(part=>part.name===name);
      if(!parts.length){text(index,106,'NONE SPECIFIED');continue;}
      const [x,y]=center(index);
      const first=parts[0],a=x-39,b=x+39;
      svg.append(line(a-19,y,b+19,y,'#6b8297','10 4 2 4'));
      for(const cx of [a,b]){
        svg.append(el('circle',{cx,cy:y,r:24,fill:'#d9e3ef',stroke:'#293d55','stroke-width':2.2}),
          el('circle',{cx,cy:y,r:24*first.id/first.od,fill:'#fff',stroke:'#293d55','stroke-width':2}));
      }
      text(index,157,'Ø'+mm(first.od)+' OD  /  Ø'+mm(first.id)+' ID');
      text(index,182,parts.map(part=>mm(part.station)).join('  /  ')+' FROM DT START');
      text(index,207,name==='Cable collar'?'Ø'+mm(first.id)+' THROUGH TUBE WALL  /  NTS':mm(parts[1].station-first.station)+' CENTERS  /  NTS');
      for(const {base} of parts){
        const [px,py]=plane(base);
        svg.append(el('circle',{cx:px,cy:py,r:7,fill:'#fff',stroke:'#3e637f','stroke-width':2}));
      }
    }
  }
  if(frame.stepFork){
    const fork=frame.stepFork,brake=fork.brake;
    const x=left+28,y=bottom+interfaceHeight-forkDetailHeight;
    const width=right+62-x,split=x+width/2;
    svg.append(box(x,y,width,forkDetailHeight,'#f5f8fb'),line(split,y,split,y+forkDetailHeight),
      label(x+18,y+27,'FORK ASSEMBLY · SIDE',18),label(split+18,y+27,'FRONT '+(brake?brake.name.toUpperCase():'BRAKE MOUNT'),18));
    const axle=[x+103,y+155],scale=105/Math.max(1,fork.length);
    const lift=([px,py])=>[axle[0]+px*scale,axle[1]-py*scale];
    const top=lift(sub(fork.crown,fork.axle));
    svg.append(poly([axle,top],'#293d55',3),el('circle',{cx:axle[0],cy:axle[1],r:9,fill:'none',stroke:'#293d55'}));
    const forkRows=[
      ['Axle to crown',mm(fork.length)+' mm'],['Fork offset',mm(fork.offset)+' mm'],
      ['Hub spacing',mm(fork.old)+' mm'],['Axle / dropout bore','Ø'+mm(fork.axleDiameter)+' / Ø'+mm(fork.dropoutBore)+' mm'],
      ['Dropout OD / depth','Ø'+mm(fork.dropoutOD)+' / '+mm(fork.dropoutDepth)+' mm'],
      ['Steerer length',mm(fork.steererLength)+' mm']
    ];
    const read=(leftEdge,rows)=>rows.forEach(([key,value],i)=>{
      svg.append(label(leftEdge,y+53+i*22,key,16),label(leftEdge+258,y+53+i*22,value,16,'end'));
    });
    read(x+175,forkRows);
    if(brake){
      const mid=mix(brake.bosses[0].b,brake.bosses[1].b,.5);
      const plot=([px,py])=>[split+85+(px-mid[0]),y+113-(py-mid[1])];
      svg.append(poly(brake.bosses.map(({b})=>plot(b)),'#657b92',2,'9 4 2 4'));
      for(const {a,b} of brake.bosses){
        svg.append(poly([plot(a),plot(b)],'#293d55',brake.diameter),
          el('circle',{cx:plot(b)[0],cy:plot(b)[1],r:brake.bore/2,fill:'#fff',stroke:'#293d55'}));
      }
      read(split+165,[['Boss center spacing',mm(brake.spacing)+' mm'],['Boss bore / OD','Ø'+mm(brake.bore)+' / Ø'+mm(brake.diameter)+' mm'],
        ['Boss depth',mm(brake.depth)+' mm'],['Lateral offset from center',mm(brake.lateral)+' mm'],
        ['Radial distance from axle',mm(Math.hypot(mid[0],mid[1]))+' mm'],['Clocking · reference',mm(brake.angle)+'°']]);
    }else svg.append(label(split+18,y+57,'NONE SELECTED',16));
  }
  const sectionY=bottom+interfaceHeight+48;
  svg.append(line(left+28,bottom+interfaceHeight+8,right+62,bottom+interfaceHeight+8),
    label(left+53,sectionY,'02  PLAN VIEW · FRAME ONLY',25));
  for(const path of planPoints)svg.append(poly(path.map(([x,z])=>[x,z+planCenter]),'#252d33',2.4));
  svg.append(line(left+53,planCenter,right-12,planCenter,'#7b848a','14 7 3 7'));
  let detailY=detailTop;
  for(const {title,parts,paths,minX,span,halfDepth} of stayGroups){
    svg.append(line(left+28,detailY,right+62,detailY),label(left+53,detailY+48,title,25));
    const centerY=detailY+82+halfDepth,origin=left+66;
    svg.append(line(origin-12,centerY,origin+span+55,centerY,'#7b848a','14 7 3 7'));
    for(const [index,path] of paths.entries()){
      const part=parts[index],points=path.map(([x,z])=>[origin+x-minX,centerY+z]);
      svg.append(poly(points,'#242b31',2*part.r+2.5),poly(points,'#fff',2*part.r-1),
        poly(points,'#65717a',1.6,'13 5 3 5'));
      const side=part.b[2]<0?'Left':'Right';
      const length=centerlineLength(part.points??[part.a,part.b]);
      svg.append(label(origin+span+72,centerY+28*index,side+'  '+mm(length)+' mm',20));
    }
    if(parts.length===2){
      const [a,b]=paths.map(path=>path.at(-1));
      const ends=[a,b].map(([x,z])=>[origin+x-minX,centerY+z]);
      const separation=Math.abs(a[1]-b[1]);
      const rightmost=Math.max(...ends.map(([x])=>x));
      if(separation>12){
        dimension(...ends,rightmost+140,1,mm(separation)+' CL');
        svg.append(label(rightmost+112,centerY+halfDepth+48,'STAY END SPACING',16));
      }
    }
    detailY+=2*halfDepth+165;
  }
  if(sections.length){
    const sectionTop=sheetBottom-sectionsHeight;
    const panelLeft=left+28,panelRight=right+62,panelWidth=panelRight-panelLeft;
    const cell=panelWidth/sections.length;
    svg.append(line(panelLeft,sectionTop,panelRight,sectionTop),
      el('rect',{x:panelLeft,y:sectionTop+1,width:panelWidth,height:58,fill:'#e9edf3'}),
      label(panelLeft+23,sectionTop+37,'05  TUBE SECTIONS  /  ENLARGED',24));
    const detailFactor=Math.min(4,88/Math.max(...sections.map(({outer})=>outer)));
    for(const [index,{key,name,outer,inner}] of sections.entries()){
      const cellX=panelLeft+cell*index,cx=cellX+cell/2,cy=sectionTop+182;
      const r=outer*detailFactor,bore=inner*detailFactor;
      if(index)svg.append(line(cellX,sectionTop+59,cellX,sheetBottom-28,'#8291a0'));
      const circlePath=radius=>`M ${cx-radius} ${cy} a ${radius} ${radius} 0 1 0 ${2*radius} 0 a ${radius} ${radius} 0 1 0 ${-2*radius} 0 Z`;
      svg.append(line(cx-r-13,cy,cx+r+13,cy,'#68798c','12 4 3 4'),
        line(cx,cy-r-13,cx,cy+r+13,'#68798c','12 4 3 4'),
        el('path',{d:circlePath(r)+' '+circlePath(bore),fill:`url(#${hatchId})`,'fill-rule':'evenodd',
          stroke:'#233144','stroke-width':2}),
        ...balloon(cellX+28,sectionTop+84,key),
        label(cellX+51,sectionTop+91,name.toUpperCase(),18),
        label(cx,sectionTop+287,`Ø ${(outer*2).toFixed(2)} OD    Ø ${(inner*2).toFixed(2)} ID`,21,'middle'),
        label(cx,sectionTop+310,`WALL ${mm(outer-inner)} mm`,17,'middle'));
    }
  }

  const blockY=sheetBottom-255;
  const isoTop=Math.max(bottom+interfaceHeight+67,top+250+rows.length*40+(datums.length?datums.length*34+75:0));
  const isoHeight=Math.min(310,blockY-isoTop-(sections.length?254:42));
  if(isoHeight>130){
    const iso=map.paths.map(path=>path.map(point=>{
      const [x,y,z]=frame.level(point);
      return [.87*x-.5*z,-y+.23*x+.40*z];
    }));
    const samples=iso.flat();
    const minX=Math.min(...samples.map(([x])=>x)),maxX=Math.max(...samples.map(([x])=>x));
    const minY=Math.min(...samples.map(([,y])=>y)),maxY=Math.max(...samples.map(([,y])=>y));
    const tileWidth=sheetRight-52-sidebar;
    const factor=Math.min((tileWidth-14)/Math.max(1,maxX-minX),(isoHeight-44)/Math.max(1,maxY-minY));
    const startX=sidebar+(tileWidth-(maxX-minX)*factor)/2;
    svg.append(line(sidebar,isoTop,sheetRight-52,isoTop,'#8091aa'),
      label(sidebar,isoTop+33,'ISOMETRIC  /  NTS',19));
    for(const [index,path] of iso.entries()){
      const points=path.map(([x,y])=>[startX+(x-minX)*factor,isoTop+52+(y-minY)*factor]);
      const diameter=2*(map.radii[index]??0)*factor;
      svg.append(poly(points,'#233144',diameter+1.7));
      if(diameter>1.7)svg.append(poly(points,'#e9edf3',diameter-1));
    }
  }
  if(sections.length){
    const tableY=blockY-231,tableRight=sheetRight-52;
    svg.append(line(sidebar,tableY,tableRight,tableY,'#8091aa'),
      label(sidebar,tableY+31,'SECTION SCHEDULE  /  mm',19),
      label(sidebar,tableY+66,'REF',14),label(tableRight-151,tableY+66,'OD',14,'end'),
      label(tableRight-76,tableY+66,'ID',14,'end'),label(tableRight,tableY+66,'WALL',14,'end'));
    for(const [index,{key,outer,inner}] of sections.entries()){
      const y=tableY+96+index*35;
      svg.append(line(sidebar,y-21,tableRight,y-21,'#c4ced8'),label(sidebar,y,key,18),
        label(tableRight-151,y,mm(outer*2),18,'end'),label(tableRight-76,y,mm(inner*2),18,'end'),
        label(tableRight,y,mm(outer-inner),18,'end'));
    }
  }
  const blockLeft=right+62,blockRight=sheetRight-28,blockSplit=blockLeft+160;
  svg.append(el('rect',{x:blockLeft,y:blockY,width:blockRight-blockLeft,height:53,fill:'#233144'}),
    el('text',{x:blockLeft+21,y:blockY+37,fill:'#fff','font-family':'Arial, sans-serif',
      'font-size':28,'font-weight':700,'letter-spacing':3},'TANO'),
    el('text',{x:blockRight-18,y:blockY+36,fill:'#dfe8f3','font-family':'Arial, sans-serif',
      'font-size':16,'text-anchor':'end','letter-spacing':2},'FRAME ENGINEERING'),
    label(blockLeft+18,blockY+76,'DRAWING',13),
    label(blockLeft+18,blockY+105,bike,25));
  for(const offset of [53,121,171])svg.append(line(blockLeft,blockY+offset,blockRight,blockY+offset));
  svg.append(line(blockSplit,blockY+121,blockSplit,blockY+171),
    label(blockLeft+18,blockY+140,'SCALE  /  UNITS',13),label(blockLeft+18,blockY+162,'1:'+scale+'  /  mm',19),
    label(blockSplit+14,blockY+140,'REVISION  /  SHEET',13),
    label(blockSplit+14,blockY+162,workshopRevisionLabel()+'  /  01',16));
  const checkY=blockY+194;
  svg.append(line(blockLeft+18,checkY,blockLeft+118,checkY),
    line(blockLeft+18,checkY-5,blockLeft+18,checkY+5),line(blockLeft+118,checkY-5,blockLeft+118,checkY+5),
    label(blockLeft+18,checkY+21,`PRINT 100%  /  VERIFY ${100/scale} mm`,14));
  if(target===precisionBlueprintPaper)target.style.setProperty('--blueprint-aspect',String(width/height));
  target.replaceChildren(svg);
  return svg;
}
frameDrawingScale.onchange=buildFrameDrawing;
$('#downloadFrameDrawing').onclick=event=>openPrecisionBlueprint(event.currentTarget);
function downloadFrameDrawing(){
  const svg=buildFrameDrawing();
  if(!svg)return;
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=`TANO-${selectedBikeName().replace(/[^a-z0-9]+/gi,'-')}-precision-blueprint-${workshopRevisionLabel().replace(' ','-')}-1-${frameDrawingScale.value}.svg`;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function workshopRevisionLabel(){
  const revision=currentBuildRevision();
  return revision==='Draft'?'Draft '+snapshotBuildReview().key:revision;
}
function workshopDatums(frame){
  if(!frame?.level||!frame.bb)return [];
  const origin=frame.level(frame.bb);
  return [
    ['Bottom bracket center',frame.bb],
    ['Rear axle center',frame.rear],
    ['Front axle center',frame.front],
    ['Head tube top',frame.headTop],
    ['Head tube bottom',frame.headBottom],
    ['Seat tube reference',frame.seatTop]
  ].filter(([,point])=>point).map(([name,point])=>[name,...sub(frame.level(point),origin)]);
}
function workshopInterfaces(frame,settings){
  const interfaces=frame.frameInterfaces;
  if(!interfaces)return [];
  const {headTube,bbShell,throughAxle,axlePitch,rearHardware}=interfaces;
  const mm=value=>Number(value.toFixed(2))+' mm';
  const brakeReference=end=>{
    const brake=discBrakeSpec(settings,end);
    return brake?'Ø'+brake.diameter+' × '+brake.thickness+' mm · '+['','IS','Post','Flat'][brake.mount]:'None selected';
  };
  const seatBore=headTube.innerProfile;
  const headset=seatBore?'Ø'+(seatBore.at(-1)[1]*2).toFixed(2)+' / Ø'+(seatBore[0][1]*2).toFixed(2)+' mm':
    'Straight bore';
  return [
    {title:'Axles and dropouts',rows:[
      ['Front hub spacing',mm(settings.frontOLD)],['Front axle',mm(settings.frontAxleDia)],
      ['Rear hub spacing',frame.rearTrack?'Separate rear hubs':mm(settings.rearOLD)],
      ['Rear interface',throughAxle?'M12 × '+axlePitch:'Track ends'],
      ['Hanger',rearHardware.hanger?'UDH reference':'None selected']
    ]},
    {title:'Brake package',rows:[
      ['Front rotor / mount',brakeReference('front')],['Rear rotor / mount',brakeReference('rear')],
      ...['front','rear'].flatMap(end=>{
        const brake=discBrakeSpec(settings,end);
        return brake?[[end==='front'?'Front rotor inset':'Rear rotor inset',mm(brake.offset)]]:[];
      })
    ]},
    {title:'Headset and bottom bracket',rows:[
      ['Bearing seats · upper / lower',headset],
      ['Head tube length',mm(Math.hypot(...sub(headTube.b,headTube.a)))],
      ['BB shell width',mm(Math.hypot(...sub(bbShell.b,bbShell.a)))],
      ['BB interface',bbShell.thread?'BSA 1.37 in × 24 TPI':'Straight bore'],
      ['BB shell OD',mm(bbShell.r*2)]
    ]}
  ];
}
function buildWorkshopCSV(){
  const revision=workshopRevisionLabel();
  const rows=[
    ['TANO LOCKLUG Workshop package',selectedBikeName()],
    ['Revision',revision],
    ['Geometry units','mm and degrees'],
    ...workshopInterfaces(geometry,state).flatMap(({title,rows})=>[[title],...rows]),
    ['Front hub spacing (mm)',state.frontOLD],['Front axle diameter (mm)',state.frontAxleDia],
    ['Rear hub spacing (mm)',state.rearOLD],
    ...['front','rear'].flatMap(end=>{
      const brake=discBrakeSpec(state,end);
      return brake?[[end+' disc brake reference',['','International Standard','Post mount','Flat mount'][brake.mount]],
        ['Rotor diameter (mm)',brake.diameter],['Rotor thickness (mm)',brake.thickness],
        ['Hub interface',brake.interface?'Center Lock':'6-bolt'],['Rotor inset (mm)',brake.offset],
        ['Caliper angle (deg)',brake.angle],['Caliper radial offset (mm)',brake.radial],
        ['Caliper width (mm)',brake.width],['Caliper length (mm)',brake.length]]:[];
    }),
    ...(state.brakeLeverType?[
      ['Lever body',['','Hydraulic flat bar','Cable flat bar','Drop-bar hood'][state.brakeLeverType]],
      ['Lever blade reach (mm)',state.brakeLeverReach],['Lever tilt (deg)',state.brakeLeverAngle],
      ['Lever clamp inset (mm)',state.brakeLeverInset],['Lever blade length (mm)',state.brakeLeverLength]
    ]:[]),
    ['Stock','Lengths are modeled centerlines. Trim allowance is separate.'],
    ['Verification','Confirm stock, interfaces, and clearances on actual parts. Set acceptance tolerances for your build.'],
    [],
    ['Datum','X forward (mm)','Y up (mm)','Z drive side (mm)'],
    ...workshopDatums(geometry).map(([name,...coords])=>[name,...coords.map(value=>value.toFixed(2))]),
    [],
    ['Piece','Modeled centerline length (mm)','Outside diameter (mm)','Wall thickness (mm)',
      'End','Joint IDs','Mating pieces','Miter angle (deg)','Mill tilt (deg)','Hole saw (mm)','Wrap profile']
  ];
  const names=new Map(explodedTubeLengths.map(({part,rows:[[name]]})=>[part,name]));
  const jointEnds=new Map();
  for(const [i,joint] of explodedJoints.entries()){
    if(joint.endIndex===undefined)continue;
    const key=joint.endIndex===0?'Start':'End';
    if(!jointEnds.has(joint.part))jointEnds.set(joint.part,new Map());
    const ends=jointEnds.get(joint.part);
    if(!ends.has(key))ends.set(key,[]);
    ends.get(key).push(['J'+String(i+1).padStart(2,'0'),names.get(joint.receiver)??'']);
  }
  const number=value=>String(value??'').match(/-?\d+(?:\.\d+)?/)?.[0]??'';
  const miters=cutListMiterMeasurements();
  for(const {part,rows:[[name,length],...details]} of explodedTubeLengths){
    const stock=new Map(details);
    const ends=miters.get(part);
    const joints=jointEnds.get(part);
    const keys=['Start','End'].filter(end=>ends?.has(end)||joints?.has(end));
    for(const end of keys.length?keys:['']){
      const miter=ends?.get(end);
      const matched=joints?.get(end)??[];
      rows.push([name,number(length),number(stock.get('Full tube OD'))||number(part?.r?part.r*2:''),
        number([...stock].find(([label])=>/wall/i.test(label))?.[1]??explodedJoints.find(joint=>joint.part===part)?.wall),
        end,matched.map(([id])=>id).join(' / '),matched.map(([,name])=>name).filter(Boolean).join(' / '),
        number(miter?.get('Miter angle')),number(miter?.get('Mill tilt from table')),
        number(miter?.get('Hole saw')),miter?.get('Wrap profile')??'']);
    }
  }
  if(measuredFrameEvidence?.key===snapshotBuildReview().key&&Array.isArray(measuredFrameEvidence.readings)){
    rows.push([],['Frame reconstruction'],
      ['Measurement','Entered (mm)','Source','Photo estimate (mm)','Solved minus entered (mm)','3D model minus entered (mm)'],
      ...measuredFrameEvidence.readings.map(([label,value,source,photo,delta,forward])=>
        [label,value,source,Number.isFinite(photo)?photo.toFixed(1):'',delta,forward??'']));
  }
  const jointSchedule=new Map();
  for(const {part,rows:[[id]]} of explodedJointReadouts()){
    if(!jointSchedule.has(id))jointSchedule.set(id,[]);
    jointSchedule.get(id).push(names.get(part)??'Mating piece');
  }
  rows.push([],['Joint ID','Piece','Mating piece'],
    ...Array.from(jointSchedule,([id,parts])=>[id,...parts]));
  const blanks=straightTubeBlankLengths();
  if(blanks.size)rows.push([],['Piece','Modeled minimum blank before trim (mm)','Shortest outside miter span (mm)','Longest outside miter span (mm)'],
    ...Array.from(blanks,([part,dimensions])=>[names.get(part)??'',...dimensions.map(value=>value.toFixed(2))]));
  if(frameBaseline&&!revisionCompare.hidden){
    rows.push([],['Pinned baseline',frameBaseline.name,frameBaseline.revision],
      ['Measurement','Baseline (mm)','Current (mm)','Change (mm)'],
      ...frameDeltas.map(({label,prior,current,delta})=>[label,prior.toFixed(1),current.toFixed(1),frameDeltaValue(delta)]));
  }
  return rows.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\r\n');
}
$('#saveWorkshopCSV').onclick=()=>{
  if(!explodedTubeLengths.length)return;
  const url=URL.createObjectURL(new Blob([buildWorkshopCSV()],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=`TANO-${selectedBikeName().replace(/[^a-z0-9]+/gi,'-')}-${workshopRevisionLabel().replace(' ','-')}-workshop.csv`;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
const frameBenchCheck=$('#frameBenchCheck'),frameBenchReadings=$('#frameBenchReadings');
let benchPrintWasOpen,benchSignature;
function buildFrameBenchCheck(){
  const {bb,headTop,headBottom,seatTop,rear}=geometry;
  const targets=[
    ['Crank axis to head tube top',bb,headTop],
    ['Crank axis to head tube bottom',bb,headBottom],
    ['Rear axle to head tube top',rear,headTop],
    ['Rear axle to seat tube reference',rear,seatTop]
  ].filter(([,a,b])=>a&&b).map(([label,a,b])=>[label,Number(Math.hypot(...sub(a,b)).toFixed(1))]);
  if(bb&&rear&&!geometry.rearTrack)targets.push(['Rear dropout inside width',state.rearOLD]);
  const signature=JSON.stringify([activeBikePreset,targets]);
  if(signature===benchSignature)return;
  benchSignature=signature;
  frameBenchReadings.replaceChildren();
  if(!targets.length){
    frameBenchReadings.textContent='Use the physical alignment checks above for this frame layout.';
    return;
  }
  const header=document.createElement('div');
  header.className='bench-row bench-header';
  for(const label of ['Bench check', 'Model (mm)', 'Actual (mm)', 'Δ (mm)']){
    const cell=document.createElement('span');
    cell.textContent=label;
    header.append(cell);
  }
  frameBenchReadings.append(header);
  for(const [label,target] of targets){
    const row=document.createElement('div'),name=document.createElement('span'),modeled=document.createElement('span');
    const actual=document.createElement('input'),delta=document.createElement('output'),printed=document.createElement('span');
    row.className='bench-row';
    name.textContent=label;
    modeled.textContent=target.toFixed(1);
    actual.type='number';
    actual.min='0';
    actual.step='any';
    actual.inputMode='decimal';
    actual.setAttribute('aria-label',label+' actual in millimeters');
    printed.className='bench-print-value';
    actual.oninput=()=>{
      const measured=actual.valueAsNumber;
      const difference=measured-target;
      delta.value=actual.validity.valid&&Number.isFinite(measured)?(difference>0?'+':'')+difference.toFixed(1):'';
      printed.textContent=delta.value?actual.value:'';
    };
    row.append(name,modeled,actual,printed,delta);
    frameBenchReadings.append(row);
  }
}
function printCutListDocument(){
  const revision=$('#cutListRevision');
  const id=workshopRevisionLabel();
  const notes=id.startsWith('Draft')?'':issuedBuildReview.notes;
  revision.textContent='Workshop revision '+id+(notes?' · '+notes:'');
  revision.hidden=false;
  buildPrintJointMarkers();
  benchPrintWasOpen=frameBenchCheck.open;
  frameBenchCheck.open=true;
  document.body.classList.add('print-cut-list');
  window.print();
}
$('#printCutList').onclick=event=>openBuildReview(event.currentTarget,printCutListDocument,'Enter your access code to print the cut list and joint markers.');
window.addEventListener('afterprint',()=>{
  document.body.classList.remove('print-cut-list','print-sticker-sheet');
  if(benchPrintWasOpen!==undefined){
    frameBenchCheck.open=benchPrintWasOpen;
    benchPrintWasOpen=undefined;
  }
});
const cutDetailsToggle=$('#toggleCutDetails');
function setCutDetails(expanded){
  cutDetailsToggle.setAttribute('aria-expanded',String(expanded));
  cutDetailsToggle.textContent=expanded?'Hide miter details':'Show miter details';
}
cutDetailsToggle.onclick=()=>setCutDetails(cutDetailsToggle.getAttribute('aria-expanded')==='false');
function straightTubeBlankLengths(){
  const ends=new Map();
  for(const {part,receiver,endIndex,wall} of explodedJoints){
    if(endIndex===undefined||part.points?.length>2)continue;
    const profiles=fabricationMiter(part,receiver,endIndex,wall);
    const pair=ends.get(part)??[];
    // Multiple mating surfaces at one end require a combined boundary.
    pair[endIndex]=endIndex in pair?null:profiles;
    ends.set(part,pair);
  }
  const blanks=new Map();
  for(const [part,[start,end]] of ends){
    if(!start?.outer||!end?.outer)continue;
    const centerline=Math.hypot(...sub(part.b,part.a));
    const outsideSpans=start.outer.map((cut,i)=>centerline-cut-end.outer[i]);
    const shortest=Math.min(...outsideSpans);
    const blank=centerline-Math.min(...start.outer,...start.inner)-Math.min(...end.outer,...end.inner);
    if(shortest>0&&Number.isFinite(blank)){
      blanks.set(part,[blank,shortest,Math.max(...outsideSpans)]);
    }
  }
  return blanks;
}
function cutListMiterMeasurements(){
  const miters=new Map();
  for(const {part,end,holeSawDiameter,rows} of explodedMiterAngles){
    const measurements=miters.get(part)??new Map();
    measurements.set(end,new Map([...rows,['Hole saw','Ø'+holeSawDiameter.toFixed(1)+' mm']]));
    miters.set(part,measurements);
  }
  for(const joint of explodedJoints){
    if(joint.endIndex===undefined)continue;
    const {reason}=fabricationMiter(joint.part,joint.receiver,joint.endIndex,joint.wall);
    miters.get(joint.part)?.get(joint.endIndex===0?'Start':'End')?.set('Wrap profile',
      reason?'Review Cut Wraps':'Available');
  }
  return miters;
}
cutListTrigger.onclick=()=>{
  buildFrameBenchCheck();
  buildFrameDrawing();
  $('#cutListRevision').hidden=true;
  $('#cutListTitle').textContent='Your '+selectedBikeName()+' cut list';
  const miters=cutListMiterMeasurements();
  const blanks=straightTubeBlankLengths();
  const sections=explodedTubeLengths.map(({part,rows:[[name,length],...details]})=>{
    const section=document.createElement('section');
    const heading=document.createElement('h3');
    heading.textContent=name;
    section.append(heading);
    const blank=blanks.get(part);
    const measurements=[...(length?[['Centerline',length]]:[]),
      ...(blank?[['Modeled minimum blank',blank[0].toFixed(1)+' mm'],
        ['Outside miter span',blank.slice(1).map(value=>value.toFixed(1)).join('–')+' mm']]:[]),...details];
    if(measurements.length){
      const list=document.createElement('dl');
      for(const [label,value] of measurements){
        const pair=document.createElement('div');
        const term=document.createElement('dt'),data=document.createElement('dd');
        term.textContent=label;data.textContent=value;
        pair.append(term,data);
        list.append(pair);
      }
      section.append(list);
    }
    const ends=miters.get(part);
    if(ends){
      const table=document.createElement('table');
      table.setAttribute('aria-label',name+' miter measurements');
      const columns=['Start','End'].filter(end=>ends.has(end));
      const header=table.createTHead().insertRow();
      header.insertCell();
      for(const end of columns){
        const cell=document.createElement('th');
        cell.scope='col';
        cell.textContent=end;
        header.append(cell);
      }
      const body=table.createTBody();
      for(const [label,display] of [['Miter angle','Miter'],['Mill tilt from table','Mill tilt'],
        ['Hole saw','Hole saw'],['Wrap profile','Wrap']]){
        if(!columns.some(end=>ends.get(end).has(label)))continue;
        const row=body.insertRow();
        const term=document.createElement('th');
        term.scope='row';
        term.textContent=display;
        row.append(term);
        for(const end of columns){
          const cell=row.insertCell();
          cell.textContent=ends.get(end).get(label)??'—';
          if(label==='Wrap profile')cell.className='cut-wrap';
        }
      }
      section.append(table);
    }
    return section;
  });
  $('#cutListPieces').replaceChildren(...sections);
  cutDetailsToggle.hidden=!miters.size;
  setCutDetails(false);
  cutList.scrollTop=0;
  openStudioDialog(cutList,cutListTrigger,closeCutList);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    cutList.animate([{opacity:0,transform:'translateY(16px) scale(.99)'},{opacity:1,transform:'none'}],
      {duration:300,easing:'cubic-bezier(.2,.72,.25,1)'});
  }
};
async function dismissCutList(){
  if(cutList.hasAttribute('data-closing'))return;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const current=getComputedStyle(cutList);
    const first={opacity:current.opacity,transform:current.transform};
    for(const animation of cutList.getAnimations())animation.cancel();
    cutList.dataset.closing='';
    const exit=cutList.animate([first,{opacity:0,transform:'translateY(10px) scale(.99)'}],
      {duration:180,easing:'ease-in',fill:'forwards'});
    await exit.finished.catch(()=>{});
    if(cutList.open)closeStudioDialog(cutList);
    exit.cancel();
    delete cutList.dataset.closing;
    return;
  }
  if(cutList.open)closeStudioDialog(cutList);
}
closeCutList.onclick=dismissCutList;
$('#closeTubeExplosion').onclick=closeExplodedTubes;
// Give dialogs, panels and the menu precedence over the preview underneath.
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||event.repeat||event.defaultPrevented||event.target.closest?.('#studioMenu')||
    $('dialog[open],#studioMenu[data-open],#studioLibrary:not([hidden]),#paintShop[data-open],#riderFit[data-open],#bagStudioPanel:not([hidden])'))return;
  if(tubesExploded)closeExplodedTubes();
  else if(riderGhostOn)closeRiderPreview.click();
  else return;
  event.preventDefault();
});
const fixtureExplorer=$('#fixtureExplorer');
const fixtureScene=$('#fixtureScene');
const fixtureCtx=fixtureScene.getContext('2d');
const fixtureSpread=$('#fixtureSpread');
const fixtureSpin=$('#fixtureSpin');
const fixturePlay=$('#fixturePlay');
const fixtureChapters=[
  ['Open the clamshell','The two halves separate to reveal the joint and the shaped ends of the tubes.'],
  ['Fit the miters','The shaped tube ends nest against the bottom bracket shell.'],
  ['Close the clamshell','The halves locate the tubes by their outside diameters and hold the joint at the designed angles.'],
  ['Inspect the fit','Drag to orbit the assembly, or use Separation to inspect the clamshell.']
];
const fixtureDuration=9200;
const fixturePlaybackRate=2;
const fixtureDownTubeEnd=vec(124,101);
const fixtureLocationButtons=[...fixtureExplorer.querySelectorAll('[data-fixture-location]')];
const fixtureLocationCopy={
  bottom:'A 3D-printed clamp holds the bottom bracket for a cold fit. Remove all printed fixtures before applying heat.',
  head:'Two clamshells locate the top and down tubes against the head tube so both miters line up.',
  seat:'Clamshells locate the seat tube and hold the top tube and seatstays at their junctions.',
  rear:'A dummy axle locates both rear dropouts while the stays are fitted.',
  frame:'Four printed fixtures locate the frame for a cold fit only. Remove them all before applying heat.'
};
let fixtureLocation='bottom';
const frameFixtureChapters=[
  ['Fixture the whole frame','Head tube, seat tube, bottom bracket, and the rear axle fixture locate the assembly together.'],
  ['Check and reseat each joint','With no heat, inspect the highlighted joint, reseat the tube, and check it against the design.'],
  ['Reclamp, lift, and flip','Close the opened fixture before lifting and turning the frame over.'],
  ['Repeat on the other side','Repeat the cold-fit checks on the other side. Remove all printed fixtures before applying heat.']
];
const fixtureAssemblyDuration=1680;
const activeFixtureDuration=()=>fixtureLocation==='frame'?23800+fixtureAssemblyDuration:fixtureDuration;
const fixtureTableY=-126;
const fixtureJointNames={bottom:'Bottom bracket',head:'Head tube',seat:'Seat cluster',rear:'Rear axle'};
const fixtureTackOrder=[['bottom','head','seat'],['head','seat','bottom']];
let fixtureLoadingGap=0,fixtureTubeInsertions=[];
let fixtureFrameRoll=0,fixtureFrameLift=0,fixtureFrameBounds,fixtureAccessSide=0,fixtureAccessGap=0;
let fixtureAccessJoint=null,fixtureAccessAction='',fixtureFrameTackPoints={},fixtureChapterCue='';
const fixtureIntro=$('#fixtureIntro');
const fixtureIntroCtx=fixtureIntro.getContext('2d');
let fixtureIntroFrame;
let fixtureSample=[],fixtureTackPoints=[],fixtureYaw=.55,fixturePitch=.35,fixtureFrame,fixtureTime,fixturePointer;
let fixtureElapsed=0,fixturePlaying=false,fixtureTubeGap=0,fixtureDolly=1,fixturePulse=0,fixtureChapter=-1;

let fixtureStampMask;
function drawFixtureEmboss(start,end,radius,split){
  if(!fixtureStampMask){
    const stencil=document.createElement('canvas');
    stencil.width=148;stencil.height=40;
    const ctx=stencil.getContext('2d');
    ctx.font='italic 900 35px "Arial Black", system-ui, sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText('TANO',74,20,139);
    fixtureStampMask=ctx.getImageData(0,0,148,40).data;
  }
  const axis=norm(sub(end,start));
  const normal=norm(split);
  const around=norm(cross(normal,axis));
  const side=Math.sign(normal[2]);
  const center=mix(start,end,.5);
  const width=Math.hypot(...sub(end,start))*.80;
  const stampHeight=21, relief=1.25;
  const raised=colors.fixture.map(channel=>Math.min(255,channel+6));
  const hasInk=(x,y)=>x>=0&&x<148&&y>=0&&y<40&&fixtureStampMask[(y*148+x)*4+3]>=136;
  const radial=y=>{
    const angle=(.5-y/40)*stampHeight/radius*side;
    return add(mul(normal,Math.cos(angle)),mul(around,Math.sin(angle)));
  };
  const point=(x,y,lift)=>add(add(center,mul(axis,(x/148-.5)*width*side)),mul(radial(y),radius+lift));
  function spans(test,emit){
    let x=0;
    while(x<148){
      if(!test(x)){x++;continue;}
      const first=x++;
      while(x<148&&test(x))x++;
      emit(first,x);
    }
  }
  for(let y=0;y<40;y++){
    spans(x=>hasInk(x,y),(first,last)=>{
      face([point(first,y,relief),point(last,y,relief),point(last,y+1,relief),point(first,y+1,relief)],
        radial(y+.5),raised);
      for(const [x,direction] of [[first,-side],[last,side]]){
        face([point(x,y,0),point(x,y,relief),point(x,y+1,relief),point(x,y+1,0)],mul(axis,direction),colors.fixture);
      }
    });
    for(const [edge,direction] of [[y,-1],[y+1,1]]){
      spans(x=>hasInk(x,y)&&!hasInk(x,y+direction),(first,last)=>{
        const tangent=norm(sub(radial(edge+.25),radial(edge-.25)));
        face([point(first,edge,0),point(last,edge,0),point(last,edge,relief),point(first,edge,relief)],
          mul(tangent,direction),colors.fixture);
      });
    }
  }
}
function buildFixtureSample(){
  const material=frameMetals[state.frameMaterial];
  const isAxle=fixtureLocation==='rear';
  const result=[];
  fixtureTackPoints=[];
  function tag(start,motion,type){
    for(let i=start;i<result.length;i++)Object.assign(result[i],{motion,type});
  }
  const previousTarget=meshTarget;
  meshTarget=result;
  function shell(a,b,r,receiver){
    const axis=norm(sub(b,a)),side=norm(cross(axis,Math.abs(axis[2])>.95?vec(0,1):vec(0,0,1)));
    const up=cross(axis,side),count=tabletGraphics?56:112;
    function ring(center,radius,cut){
      return Array.from({length:count},(_,i)=>{
        const angle=2*Math.PI*i/count;
        const point=add(center,add(mul(side,radius*Math.cos(angle)),mul(up,radius*Math.sin(angle))));
        return cut?miterPoint(point,axis,receiver):point;
      });
    }
    const front=ring(a,r,Boolean(receiver)),back=ring(b,r,false);
    const innerFront=ring(a,r-1.6,Boolean(receiver)),innerBack=ring(b,r-1.6,false);
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      const normal=norm(sub(mix(back[i],back[j],.5),b));
      const slices=tabletGraphics?3:8;
      for(let k=0;k<slices;k++){
        const low=k/slices,high=(k+1)/slices;
        face([mix(front[i],back[i],low),mix(front[j],back[j],low),
          mix(front[j],back[j],high),mix(front[i],back[i],high)],normal,material.body,{axis,metal:material});
      }
      face([innerFront[i],innerBack[i],innerBack[j],innerFront[j]],mul(normal,-1),[84,91,105]);
      face([front[i],innerFront[i],innerFront[j],front[j]],mul(axis,-1),[188,196,206]);
      face([back[i],back[j],innerBack[j],innerBack[i]],axis,[188,196,206]);
    }
  }
  function clampMember(a,b,r,stay=false,emboss=false){
    fixtureSleeve(a,b,r,0,stay,true,(first,split)=>{
      if(emboss)drawFixtureEmboss(a,b,r+13,split);
      tag(first,split,'fixture');
    });
  }
  try{
    if(fixtureLocation==='frame'){
      const rear=vec(-402,-192),bb=vec(-27,-207);
      const seat=vec(-146,192),headTop=vec(270,167),headBottom=vec(306,68);
      const radius=state.tube;
      const metal=frameMetals[state.frameMaterial];
      const legs=[];
      function markOpeningCap(first,side,joint){
        for(let i=first;i<result.length;i++){
          Object.assign(result[i],{motion:vec(.20,0,side),type:'access',joint});
        }
      }
      function pairedSupport([x,y],base,joint){
        const point=vec(x,y,0);
        legs.push(point);
        for(const side of [-1,1]){
          const at=offset=>add(point,vec(0,0,side*offset));
          const profile=[[base,15],[base+5,16],[(base+81)/2,11],[77,10],[84,13],[90,15],[92,14]];
          const first=result.length;
          tube(profile.map(([depth])=>at(depth)),i=>profile[i][1],colors.fixture,36);
          if(joint)markOpeningCap(first,side,joint);
        }
      }
      function frameTube(a,b,r){
        tube([a,mix(a,b,.25),mix(a,b,.5),mix(a,b,.75),b],r,metal.body,56,0,2*Math.PI,1,metal);
      }
      const loadTubes=[
        [seat,headTop,radius*.40,vec(-.13,.47,1)],
        [headBottom,bb,radius*.53,vec(.28,-.10,1)],
        [bb,seat,radius*.43,vec(-.34,.16,1)]
      ];
      for(const [index,[a,b,r,motion]] of loadTubes.entries()){
        const first=result.length;
        frameTube(a,b,r);
        for(let i=first;i<result.length;i++)Object.assign(result[i],{type:'insert',motion,stage:index});
      }
      frameTube(headBottom,headTop,radius*.59);
      rod(add(bb,vec(0,0,-34)),add(bb,vec(0,0,34)),20,metal.body,44);
      function sleeveBetween(a,b,r,stay=false,joint){
        fixtureSleeve(a,b,r,0,stay,true,joint?(first,split)=>markOpeningCap(first,Math.sign(Math.abs(split[2])>.5?split[2]:split[1]),joint):undefined,false);
        return mix(a,b,.5);
      }
      function sleeveAt(at,toward,r,length=54,stay=false,joint){
        const direction=norm(sub(toward,at));
        return sleeveBetween(add(at,mul(direction,19)),add(at,mul(direction,19+length)),r,stay,joint);
      }
      function joinedFixtureBraces(a,b,joint){
        for(const side of [-1,1]){
          const offset=vec(0,0,side*8);
          const first=result.length;
          fixtureRail(add(a,offset),add(b,offset),13,15,colors.fixture,true);
          markOpeningCap(first,side,joint);
        }
      }
      const headClamp=sleeveBetween(mix(headBottom,headTop,.10),mix(headBottom,headTop,.90),radius*.59,false,'head');
      const headTopSocket=sleeveAt(headTop,seat,radius*.40,54,false,'head');
      const headDownSocket=sleeveAt(headBottom,bb,radius*.53,54,false,'head');
      joinedFixtureBraces(headTopSocket,headDownSocket,'head');
      pairedSupport(headClamp,radius*.59+8,'head');

      const seatClamp=sleeveAt(seat,bb,radius*.43,66,false,'seat');
      const seatTopSocket=sleeveAt(seat,headTop,radius*.40,47,false,'seat');
      joinedFixtureBraces(seatClamp,seatTopSocket,'seat');
      pairedSupport(seatClamp,radius*.43+8,'seat');

      const bbDownSocket=sleeveAt(bb,headBottom,radius*.53,62,false,'bottom');
      const bbSeatSocket=sleeveAt(bb,seat,radius*.43,64,false,'bottom');
      joinedFixtureBraces(bbDownSocket,bbSeatSocket,'bottom');
      sleeveBetween(add(bb,vec(0,0,18)),add(bb,vec(0,0,33)),20,false,'bottom');
      const shellTie=result.length;
      fixtureRail(add(bb,vec(0,-27,27)),add(bb,vec(-48,-3,31)),12,12,colors.fixture,true);
      markOpeningCap(shellTie,-1,'bottom');
      pairedSupport(bbDownSocket,radius*.53+8,'bottom');

      for(const side of [-1,1]){
        const rearDrop=add(rear,vec(0,0,side*55));
        const seatStayTop=add(seat,vec(0,-28,side*8)),chainStayRoot=add(bb,vec(0,0,side*20));
        frameTube(seatStayTop,rearDrop,7);
        frameTube(chainStayRoot,rearDrop,9);
        trackDropout(rearDrop,side,false);
        sleeveAt(seatStayTop,rearDrop,7,43,true,'seat');
        sleeveAt(chainStayRoot,rearDrop,9,43,true,'bottom');
        sleeveAt(rearDrop,seatStayTop,7,43,true);
        sleeveAt(rearDrop,chainStayRoot,9,43,true);
      }
      rod(add(rear,vec(0,0,-70)),add(rear,vec(0,0,70)),8,metal.body,36);
      for(const side of [-1,1]){
        sleeveBetween(add(rear,vec(0,0,side*40)),add(rear,vec(0,0,side*67)),8,true);
      }
      pairedSupport(rear,65);
      fixtureFrameTackPoints={
        bottom:[mix(bb,headBottom,.078),mix(bb,seat,.071),mix(bb,rear,.074)],
        head:[mix(headTop,seat,.053),mix(headBottom,bb,.055)],
        seat:[mix(seat,headTop,.043),mix(seat,bb,.048),mix(add(seat,vec(0,-28)),rear,.045)]
      };
      fixtureFrameBounds={minY:Infinity,maxY:-Infinity,maxZ:92,feet:legs};
      for(const {points} of result)for(const [,y,z] of points){
        fixtureFrameBounds.minY=Math.min(fixtureFrameBounds.minY,y);
        fixtureFrameBounds.maxY=Math.max(fixtureFrameBounds.maxY,y);
        fixtureFrameBounds.maxZ=Math.max(fixtureFrameBounds.maxZ,Math.abs(z));
      }
    }else if(isAxle){
      const halfSpacing=60;
      rod(vec(0,0,-halfSpacing-23),vec(0,0,halfSpacing+23),7,material.body,40);
      for(const side of [-1,1]){
        const z=halfSpacing*side,drop=vec(0,0,z);
        const first=result.length;
        trackDropout(drop,side,false);
        const upper=vec(118,130,side*22);
        shell(add(drop,vec(0,12)),upper,8);
        shell(add(drop,vec(15,1)),vec(142,26,side*28),9);
        tag(first,norm(sub(upper,drop)),'tube');
        fixtureTackPoints.push(add(drop,vec(0,13,side*3)));
        clampMember(vec(0,0,z-side*16),vec(0,0,z+side*16),10,true);
        clampMember(mix(drop,upper,.17),mix(drop,upper,.51),8,false,false);
      }
    }else{
      const down=fixtureDownTubeEnd,seat=vec(-35,145);
      const bottom=fixtureLocation==='bottom',head=fixtureLocation==='head';
      const receiver=bottom?{a:vec(0,0,-37),b:vec(0,0,37),r:20}:
        {a:vec(head?13:17,-36),b:vec(head?-20:-36,143),r:state.tube*(head?.62:.43)};
      const topMount=mix(receiver.a,receiver.b,.71),lowerMount=mix(receiver.a,receiver.b,.33);
      const members=bottom?[[vec(0,0),down,state.tube*.54,false],[vec(0,0),seat,state.tube*.43,false],
        [vec(0,0,-21),vec(-127,14,-36),9,true],[vec(0,0,21),vec(-127,14,36),9,true]]:
        head?[[topMount,vec(-132,102),state.tube*.41,false],[lowerMount,vec(-111,-31),state.tube*.54,false]]:
          [[topMount,vec(131,100),state.tube*.41,false],
            [add(lowerMount,vec(0,0,-7)),vec(-119,-28,-38),8,true],
            [add(lowerMount,vec(0,0,7)),vec(-119,-28,38),8,true]];
      shell(receiver.a,receiver.b,receiver.r);
      const start=bottom?.75:.37,end=bottom?.96:.68;
      clampMember(mix(receiver.a,receiver.b,start),mix(receiver.a,receiver.b,end),receiver.r,false,true);
      for(const [a,b,r,stay] of members){
        const first=result.length;
        shell(a,b,r,receiver);
        const axis=norm(sub(b,a));
        tag(first,axis,'tube');
        const tangent=norm(cross(axis,vec(0,0,1)));
        fixtureTackPoints.push(miterPoint(add(a,mul(tangent,r)),axis,receiver));
        clampMember(mix(a,b,.22),mix(a,b,.74),r,stay,bottom&&b===down);
      }
      if(bottom){
        const tie=result.length;
        fixtureRail(vec(0,-27,27),vec(-48,4,32),12,12,colors.fixture,true);
        tag(tie,vec(0,-1,0),'fixture');
        const first=result.length;
        fixtureBrace(mul(down,.57),mul(seat,.57),0,true);
        for(let i=first;i<result.length;i++){
          const side=Math.sign(result[i].points[0][2]);
          Object.assign(result[i],{motion:vec(0,0,side*.5),type:'fixture'});
        }
      }
    }
  }finally{
    meshTarget=previousTarget;
  }
  fixtureSample=result;
}
function drawFixtureSample(){
  if(lightingStudio)return;
  const {width,height}=fixtureScene.getBoundingClientRect();
  if(!width||!height)return;
  const mobile=width<=780;
  const moving=fixturePlaying||fixtureExplorer.hasAttribute('data-intro')||fixtureSpin.getAttribute('aria-pressed')==='true'||Boolean(fixturePointer);
  const pixelBudget=mobile?7400000:16000000;
  const maxDpr=studioGPU?(moving?(mobile?1.8:1.35):2.5):moving?(mobile?4.25:4.75):6;
  const dpr=previewDpr(width,height,Math.min(maxDpr,Math.max(3,(devicePixelRatio||1)*2),
    Math.sqrt(pixelBudget/(width*height)),6144/Math.max(width,height)));
  const w=Math.round(width*dpr),h=Math.round(height*dpr);
  if(fixtureScene.width!==w)fixtureScene.width=w;
  if(fixtureScene.height!==h)fixtureScene.height=h;
  fixtureCtx.setTransform(dpr,0,0,dpr,0,0);
  fixtureCtx.clearRect(0,0,width,height);
  const right=vec(Math.cos(fixtureYaw),0,-Math.sin(fixtureYaw));
  const forward=vec(Math.sin(fixtureYaw)*Math.cos(fixturePitch),Math.sin(fixturePitch),Math.cos(fixtureYaw)*Math.cos(fixturePitch));
  const fullFrame=fixtureLocation==='frame';
  const up=cross(forward,right),center=fullFrame?vec(0,10):vec(0,55);
  const rollCos=Math.cos(fixtureFrameRoll),rollSin=Math.sin(fixtureFrameRoll);
  const footprint=fullFrame?fixtureFrameBounds:null;
  const seatHeight=fullFrame?fixtureTableY+fixtureFrameLift+
    Math.max(-rollCos*footprint.minY,-rollCos*footprint.maxY)+Math.abs(rollSin)*footprint.maxZ:0;
  const rotateFrame=([x,y,z])=>vec(x,y*rollCos-z*rollSin,y*rollSin+z*rollCos);
  const framePoint=point=>fullFrame?add(rotateFrame(point),vec(0,seatHeight)):point;
  const bounds=fixtureScene.getBoundingClientRect();
  const top=$('.fixture-locations').getBoundingClientRect().bottom-bounds.top;
  const bottom=$(width<=780?'.fixture-playback-buttons':'.fixture-chapter').getBoundingClientRect().top-bounds.top;
  const centerY=(top+bottom)/2;
  const scale=fixtureDolly*Math.min(width/(fullFrame?1040:364),Math.max(1,bottom-top)/(fullFrame?670:228));
  const lens=fullFrame?3000:760;
  function project(point){
    const p=sub(point,center),depth=dot(p,forward),f=scale*lens/(lens-depth);
    return [width/2+dot(p,right)*f,centerY-dot(p,up)*f,depth];
  }
  if(fullFrame){
    const table=[vec(-540,fixtureTableY,-330),vec(540,fixtureTableY,-330),
      vec(540,fixtureTableY,330),vec(-540,fixtureTableY,330)].map(project);
    fixtureCtx.beginPath();fixtureCtx.moveTo(table[0][0],table[0][1]);
    for(const [x,y] of table.slice(1))fixtureCtx.lineTo(x,y);
    fixtureCtx.closePath();fixtureCtx.fillStyle='#202720';fixtureCtx.fill();
    fixtureCtx.strokeStyle='#485345';fixtureCtx.stroke();
  }
  fixtureCtx.strokeStyle='rgba(183,155,222,.16)';
  fixtureCtx.lineWidth=1;
  fixtureCtx.beginPath();
  const gridWidth=fullFrame?540:150,gridDepth=fullFrame?330:150,gridY=fullFrame?fixtureTableY:-22;
  const spacing=fullFrame?60:25;
  function gridLine(a,b){
    const start=project(a),end=project(b);
    fixtureCtx.moveTo(start[0],start[1]);fixtureCtx.lineTo(end[0],end[1]);
  }
  for(let x=-gridWidth;x<=gridWidth;x+=spacing)gridLine(vec(x,gridY,-gridDepth),vec(x,gridY,gridDepth));
  for(let z=-gridDepth;z<=gridDepth;z+=spacing)gridLine(vec(-gridWidth,gridY,z),vec(gridWidth,gridY,z));
  fixtureCtx.stroke();
  const light=norm(vec(-.34,.79,.52)),half=norm(add(light,forward)),edge=norm(add(norm(vec(.8,.18,.56)),forward));
  const spread=Number(fixtureSpread.value);
  function fixturePart({motion,type,joint,stage}){
    const distance=type==='insert'?(fixtureTubeInsertions[stage]??0):
      type==='access'?(fixtureLoadingGap&&motion[2]===1?fixtureLoadingGap:
        joint===fixtureAccessJoint&&motion[2]===fixtureAccessSide?fixtureAccessGap:0):
      type==='tube'?fixtureTubeGap:spread;
    const travel=motion&&distance?mul(motion,distance):null;
    return point=>travel?add(point,travel):point;
  }
  const liveFixture=studioGPU&&drawStudioLayer(fixtureCtx,{width,height,dpr,centerX:width/2,centerY,
    scale,pivot:center,right,up,forward,lens,moving,models:[{key:'fixture',id:fixtureSample,
    surfaces:fixtureSample,metalColor:frameMetals[state.frameMaterial].body,level:framePoint,part:f=>f.motion&&[f.type,f.joint,f.stage,...f.motion].join('/'),transform:fixturePart}]});
  fixtureScene.dataset.renderer=liveFixture?'live':'canvas';
  if(!liveFixture){
  const items=fixtureSample.map(face=>{
    const {points,fill,brushed}=face;
    const move=fixturePart(face);
    const polygon=points.map(point=>project(framePoint(move(point))));
    return {polygon,depth:polygon.reduce((sum,p)=>sum+p[2],0)/polygon.length,
      fill:brushed?brushedMetalFill(fullFrame?rotateFrame(brushed.normal):brushed.normal,
        fullFrame?rotateFrame(brushed.axis):brushed.axis,brushed.base,brushed.metal,light,half,edge):fill};
  });
  items.sort((a,b)=>a.depth-b.depth);
  fixtureCtx.lineWidth=.55;
  for(const {polygon,fill} of items){
    fixtureCtx.beginPath();fixtureCtx.moveTo(polygon[0][0],polygon[0][1]);
    for(let i=1;i<polygon.length;i++)fixtureCtx.lineTo(polygon[i][0],polygon[i][1]);
    fixtureCtx.closePath();fixtureCtx.fillStyle=fill;fixtureCtx.strokeStyle=fill;
    fixtureCtx.fill();fixtureCtx.stroke();
  }
  }
  if(fullFrame&&fixtureFrameLift===0&&Math.abs(rollCos)<.0001){
    const contactSide=Math.sign(rollSin);
    for(const foot of footprint.feet){
      const [x,y]=project(framePoint(add(foot,vec(0,0,contactSide*92))));
      fixtureCtx.beginPath();fixtureCtx.ellipse(x,y,9,4,0,0,2*Math.PI);
      fixtureCtx.strokeStyle='#cdb6ffb8';fixtureCtx.lineWidth=1.3;fixtureCtx.stroke();
    }
  }
}
const fixtureMapCanvas=$('#fixtureMapCanvas');
function drawFixtureMinimap(){
  const model=geometry.fixtureMap;
  if(!model)return;
  const active=fixtureLocation==='frame'?fixtureAccessJoint:fixtureLocation;
  const label=fixtureJointNames[active]??'All fixture locations';
  $('#fixtureMapLocation').textContent=label;
  const ctx=fixtureMapCanvas.getContext('2d');
  const width=fixtureMapCanvas.width,height=fixtureMapCanvas.height;
  const points=[...model.paths.flat(),...Object.values(model.locations).filter(Boolean)].map(geometry.level);
  const xs=points.map(point=>point[0]),ys=points.map(point=>point[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const scale=Math.min((width-44)/Math.max(1,maxX-minX),(height-36)/Math.max(1,maxY-minY));
  const project=point=>{
    const [x,y]=geometry.level(point);
    return [width/2+(x-(minX+maxX)/2)*scale,height/2-(y-(minY+maxY)/2)*scale];
  };
  ctx.clearRect(0,0,width,height);
  ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#a6b1af';ctx.lineWidth=4.2;
  for(const path of model.paths){
    ctx.beginPath();
    ctx.moveTo(...project(path[0]));
    for(const point of path.slice(1))ctx.lineTo(...project(point));
    ctx.stroke();
  }
  for(const [key,point] of Object.entries(model.locations)){
    if(!point)continue;
    const [x,y]=project(point);
    const current=active===key;
    if(current){
      ctx.beginPath();ctx.arc(x,y,16,0,Math.PI*2);
      ctx.fillStyle='#cdb6ff36';ctx.fill();ctx.strokeStyle='#cdb6ffc4';ctx.lineWidth=2;ctx.stroke();
    }
    ctx.beginPath();ctx.arc(x,y,current?7:5.5,0,Math.PI*2);
    ctx.fillStyle=current?'#f1dfff':active?'#4d3a67':'#cdb6ff';
    ctx.fill();ctx.strokeStyle='#211b29';ctx.lineWidth=1;ctx.stroke();
  }
}
function setFixtureChapter(index){
  const loading=fixtureLocation==='frame'&&fixtureLoadingGap>0;
  const cue=loading?'Seat the tubes':fixtureLocation==='frame'&&fixtureAccessJoint?fixtureAccessAction+' '+fixtureJointNames[fixtureAccessJoint]:'';
  if(fixtureChapter===index&&fixtureChapterCue===cue)return;
  fixtureChapter=index;
  fixtureChapterCue=cue;
  let [title,description]=(fixtureLocation==='frame'?frameFixtureChapters:fixtureChapters)[index];
  if(cue)title=cue;
  if(loading)description='The tubes slide into the open clamshells before the frame is clamped and flipped.';
  if(fixtureLocation==='rear'){
    if(index===1){title='Locate the axle';description='The dummy axle sets the centerline for the two wheel mounts.';}
    if(index===2)description='The fixture holds the wheel mounts at the intended spacing and keeps the two sides aligned.';
  }else if(index===1&&(fixtureLocation==='head'||fixtureLocation==='seat')){
    description='The shaped tube ends nest against the '+(fixtureLocation==='head'?'head tube.':'seat tube.');
  }
  $('#fixtureChapterNumber').textContent=String(index+1).padStart(2,'0')+' / 04';
  $('#fixtureChapterTitle').textContent=title;
  $('#fixtureChapterText').textContent=description;
  drawFixtureMinimap();
}
function poseFixtureDemo(time){
  const ease=(start,end)=>{
    const progress=clamp((time-start)/(end-start),0,1);
    return progress*progress*(3-2*progress);
  };
  fixtureLoadingGap=0;
  fixtureTubeInsertions=[];
  if(fixtureLocation==='frame'){
    fixtureSpread.value=Math.round(100*time/activeFixtureDuration());
    fixtureLoadingGap=76*(1-ease(1070,fixtureAssemblyDuration));
    fixtureTubeInsertions=[118,156,139].map((travel,i)=>travel*(1-ease(i*180,820+i*155)));
    const assemblyPush=.10*ease(0,fixtureAssemblyDuration);
    time=Math.max(0,time-fixtureAssemblyDuration);
    fixtureTubeGap=0;
    fixtureFrameRoll=Math.PI/2*ease(950,3950)+Math.PI*ease(11800,15850);
    fixtureFrameLift=65*(1-ease(950,3950))+185*(ease(11000,12800)-ease(14700,16400));
    fixtureYaw=-.28+.62*ease(0,5000)-.43*ease(11800,16800);
    fixturePitch=.46+.48*ease(950,4300)-.29*(ease(11500,13000)-ease(14600,16300));
    fixtureDolly=.81+assemblyPush+.12*ease(950,4300)-.13*(ease(11000,12400)-ease(15200,16800));
    const otherSide=time>=16400;
    const sequenceTime=time-(otherSide?16600:4200);
    const beat=2200;
    const station=Math.floor(sequenceTime/beat);
    fixtureAccessJoint=fixtureTackOrder[otherSide?1:0][station]??null;
    fixtureAccessSide=otherSide?1:-1;
    fixtureAccessGap=0;
    fixturePulse=0;
    if(fixtureAccessJoint){
      const start=time-sequenceTime+station*beat;
      const local=time-start;
      fixtureAccessGap=100*(ease(start,start+510)-ease(start+1480,start+2050));
      fixtureAccessAction=local<550?'Open':local<1440?'Check fit':'Reseat';
      if(local>590&&local<1380)fixturePulse=(local-590)/790;
    }
    setFixtureChapter(time<3950?0:time<10950?1:time<16400?2:3);
    return;
  }
  const reveal=ease(90,1850);
  fixtureTubeGap=39*reveal*(1-ease(2200,4750));
  fixtureSpread.value=Math.round(96*reveal*(1-ease(5300,8500)));
  const progress=clamp(time/fixtureDuration,0,1);
  const sweep=.30*progress+.70*progress*progress*(3-2*progress);
  fixtureYaw=.30+2*Math.PI*sweep;
  fixturePitch=.27+.11*sweep;
  fixtureDolly=.92+.24*ease(2500,5000)-.16*ease(6500,fixtureDuration);
  fixturePulse=0;
  setFixtureChapter(time<2200?0:time<5300?1:time<8500?2:3);
}
let fixtureFade;
function cancelFixtureFade(){
  fixtureFade?.cancel();
  fixtureFade=undefined;
}
function showFixtureTourEnd(){
  selectFixtureLocation('frame',false);
  fixtureElapsed=activeFixtureDuration();
  poseFixtureDemo(fixtureElapsed);
  fixtureExplorer.dataset.tourComplete='';
  $('#fixtureTourEnd').hidden=false;
  $('#fixtureBlueprints').hidden=false;
  fixturePlay.textContent='Replay tour';
  drawFixtureSample();
}
function clearFixtureTourEnd(){
  delete fixtureExplorer.dataset.tourComplete;
  $('#fixtureTourEnd').hidden=true;
  $('#fixtureBlueprints').hidden=true;
}
async function fadeToFixture(location,{finishTour=false}={}){
  const fadeOut=fixtureScene.animate([{opacity:1},{opacity:0}],{
    duration:280,easing:'ease-in-out',fill:'forwards'
  });
  fixtureFade=fadeOut;
  if(!await fadeOut.finished.then(()=>true,()=>false)||fixtureFade!==fadeOut||!fixtureExplorer.open)return;
  if(finishTour)showFixtureTourEnd();
  else selectFixtureLocation(location);
  fadeOut.cancel();
  const fadeIn=fixtureScene.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-in-out'});
  fixtureFade=fadeIn;
  await fadeIn.finished.catch(()=>{});
  if(fixtureFade===fadeIn)fixtureFade=undefined;
}
function queueFixtureFrame(){
  if(fixtureFrame===undefined&&fixtureExplorer.open)fixtureFrame=requestAnimationFrame(tickFixtureOrbit);
}
function tickFixtureOrbit(now){
  fixtureFrame=undefined;
  if(!fixtureExplorer.open||fixtureOrder.open)return;
  const spinning=fixtureSpin.getAttribute('aria-pressed')==='true';
  const duration=activeFixtureDuration();
  if(!fixturePlaying&&!spinning)return;
  const elapsed=now-(fixtureTime??now);
  if(fixtureTime===undefined||elapsed>=32){
    fixtureTime=now;
    if(fixturePlaying){
      fixtureElapsed+=elapsed*fixturePlaybackRate;
      poseFixtureDemo(Math.min(duration,fixtureElapsed));
      if(fixtureElapsed>=duration+650){
        const current=fixtureLocationButtons.findIndex(button=>button.dataset.fixtureLocation===fixtureLocation);
        const next=fixtureLocationButtons[current+1];
        if(next&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          drawFixtureSample();
          fadeToFixture(next.dataset.fixtureLocation);
          return;
        }
        fixturePlaying=false;
        fixturePlay.textContent='Replay demo';
        setFixtureSpin(false);
        if(!next){
          if(matchMedia('(prefers-reduced-motion: reduce)').matches)showFixtureTourEnd();
          else{
            drawFixtureSample();
            fadeToFixture('frame',{finishTour:true});
          }
          return;
        }
      }
    }else if(spinning){
      fixtureYaw+=Math.min(elapsed,70)*.00020*fixturePlaybackRate;
    }
    drawFixtureSample();
  }
  if(fixturePlaying||fixtureSpin.getAttribute('aria-pressed')==='true')queueFixtureFrame();
}
function setFixtureSpin(spinning){
  fixtureSpin.setAttribute('aria-pressed',String(spinning));
  fixtureTime=undefined;
  if(spinning)queueFixtureFrame();
}
function pauseFixtureDemo(){
  cancelFixtureFade();
  fixturePlaying=false;
  fixturePulse=0;
  fixturePlay.textContent=fixtureElapsed>=activeFixtureDuration()?'Replay demo':'Resume demo';
}
function exploreFixture(){
  pauseFixtureDemo();
  fixtureElapsed=activeFixtureDuration();
  fixturePlay.textContent='Replay demo';
  fixtureTubeGap=0;
  fixtureDolly=1;
  if(fixtureLocation!=='frame')setFixtureChapter(3);
}
function selectFixtureLocation(location,autoplay=true){
  clearFixtureTourEnd();
  fixtureLocation=location;
  fixtureChapter=-1;
  $('#fixtureExplorerTitle').textContent='Your '+selectedBikeName()+' bike Bespoke Fixtures are ready';
  $('.fixture-explorer-heading p').textContent=fixtureLocationCopy[location];
  for(const button of fixtureLocationButtons){
    button.setAttribute('aria-pressed',String(button.dataset.fixtureLocation===location));
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(mobileToolbar.matches){
    const selected=fixtureLocationButtons.find(button=>button.dataset.fixtureLocation===location);
    const rail=selected.parentElement;
    const bounds=rail.getBoundingClientRect(),tab=selected.getBoundingClientRect();
    const shift=tab.left<bounds.left?tab.left-bounds.left-3:Math.max(0,tab.right-bounds.right+3);
    if(shift)rail.scrollBy({left:shift,behavior:reduce?'instant':'smooth'});
  }
  buildFixtureSample();
  $('#fixtureSpreadLabel').textContent=location==='frame'?'Demo position':'Separation';
  fixtureElapsed=reduce?activeFixtureDuration():0;
  fixturePlaying=autoplay&&!reduce;
  fixturePlay.textContent=fixturePlaying?'Pause demo':reduce?'Replay demo':'Play demo';
  fixtureSpin.setAttribute('aria-pressed',String(fixturePlaying));
  fixtureTime=undefined;
  poseFixtureDemo(reduce&&location!=='frame'?4800:fixtureElapsed);
  drawFixtureSample();
  if(fixturePlaying)queueFixtureFrame();
}
for(const button of fixtureLocationButtons){
  button.onclick=()=>{
    cancelFixtureFade();
    selectFixtureLocation(button.dataset.fixtureLocation);
  };
}
function captureFixtureOpening(){
  const rect=canvas.getBoundingClientRect();
  if(canvas.dataset.renderer!=='live'||!fixtureOpeningView||!rect.width||!rect.height||!canvas.width)return null;
  const {viewWidth,marks}=fixtureOpeningView;
  const shot=document.createElement('canvas');
  shot.width=Math.round(viewWidth*Math.min(2,canvas.width/rect.width));
  shot.height=Math.round(shot.width*rect.height/viewWidth);
  const crop=canvas.width*viewWidth/rect.width;
  shot.getContext('2d').drawImage(canvas,0,0,crop,canvas.height,0,0,shot.width,shot.height);
  return {shot,rect,viewWidth,marks};
}
function clearFixtureIntro(){
  cancelAnimationFrame(fixtureIntroFrame);
  fixtureIntroFrame=undefined;
  fixtureIntro.hidden=true;
  fixtureIntro.style.opacity='';
  fixtureIntro.width=fixtureIntro.height=1;
  delete fixtureExplorer.dataset.intro;
}
function runFixtureIntro({shot,rect,viewWidth,marks}){
  fixtureExplorer.dataset.intro='';
  fixtureIntro.hidden=false;
  const started=performance.now();
  function draw(now){
    if(!fixtureExplorer.open){clearFixtureIntro();return;}
    const elapsed=now-started;
    const ease=(from,to)=>{
      const p=clamp((elapsed-from)/(to-from),0,1);
      return easeTubeMotion(p);
    };
    const bounds=fixtureIntro.getBoundingClientRect();
    const {width,height}=bounds;
    const dpr=previewDpr(width,height,Math.min(2,devicePixelRatio||1),900000);
    const pixelWidth=Math.round(width*dpr),pixelHeight=Math.round(height*dpr);
    if(fixtureIntro.width!==pixelWidth)fixtureIntro.width=pixelWidth;
    if(fixtureIntro.height!==pixelHeight)fixtureIntro.height=pixelHeight;
    const ctx=fixtureIntroCtx;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const back=ctx.createRadialGradient(width*.5,height*.45,30,width*.5,height*.45,Math.hypot(width,height)*.52);
    back.addColorStop(0,'#292c2a');
    back.addColorStop(1,'#111415');
    ctx.fillStyle=back;ctx.fillRect(0,0,width,height);
    const target=[viewWidth*.5,rect.height*.48];
    const push=ease(420,2460);
    const reframe=ease(180,1860);
    const zoom=1+push*.12;
    const x=rect.left-bounds.left+(width/2-viewWidth/2-(rect.left-bounds.left))*reframe;
    const y=rect.top-bounds.top;
    const tx=x+target[0],ty=y+target[1];
    const top=$('.fixture-locations').getBoundingClientRect().bottom-bounds.top;
    const bottom=$(width<=780?'.fixture-playback-buttons':'.fixture-chapter').getBoundingClientRect().top-bounds.top;
    const camX=(width*.50-tx)*push,camY=((top+bottom)*.5-ty)*push;
    const imageX=tx+(x-tx)*zoom+camX,imageY=ty+(y-ty)*zoom+camY;
    ctx.globalAlpha=1;
    ctx.drawImage(shot,imageX,imageY,viewWidth*zoom,rect.height*zoom);
    ctx.globalAlpha=1;
    for(const [index,{label,point}] of marks.entries()){
      const alpha=ease(430+index*100,910+index*100);
      if(alpha<=0)continue;
      const markX=imageX+point[0]*zoom,markY=imageY+point[1]*zoom;
      if(markX<10||markX>width-10||markY<8||markY>height-8)continue;
      ctx.globalAlpha=alpha;
      const radius=7+push*3;
      ctx.beginPath();ctx.arc(markX,markY,radius,0,Math.PI*2);
      ctx.fillStyle='#191425cb';ctx.fill();
      ctx.strokeStyle='#bda9e1';ctx.lineWidth=1.35;ctx.stroke();
      ctx.beginPath();ctx.arc(markX,markY,2,0,Math.PI*2);
      ctx.fillStyle='#e6d5ff';ctx.fill();
      if(width<540&&label.includes('axle'))continue;
      ctx.font='600 '+(width<540?11:13)+'px system-ui';
      const textWidth=ctx.measureText(label).width;
      const left=clamp(markX+radius+7,8,width-textWidth-18);
      const topLabel=markY-10-(label==='Seat cluster'?18:0);
      ctx.fillStyle='#151417e6';ctx.fillRect(left-5,topLabel,textWidth+10,20);
      ctx.fillStyle='#f3eaff';ctx.fillText(label,left,topLabel+14);
    }
    ctx.globalAlpha=1;
    fixtureIntro.style.opacity=String(1-ease(1350,2680));
    if(elapsed<2680){fixtureIntroFrame=requestAnimationFrame(draw);return;}
    clearFixtureIntro();
    for(const selector of ['.fixture-explorer-heading>div','.fixture-locations','.fixture-playback-buttons','#fixtureMinimap',
      '.fixture-explorer-controls>[data-fixture-download]']){
      fixtureExplorer.querySelector(selector).animate([{opacity:0},{opacity:1}],{duration:440,easing:'ease-out'});
    }
    fixturePlaying=true;
    fixturePlay.textContent='Pause demo';
    setFixtureSpin(true);
  }
  draw(started);
}
let openingFixtureView=false;
$('#explodeView').onclick=async event=>{
  if(openingFixtureView||fixtureExplorer.open)return;
  const trigger=event.currentTarget;
  setPaintShopOpen(false);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  openingFixtureView=true;
  const chrome=reduce?[]:[$('body>header'),$('.viewport-controls'),configurationRail].map(element=>
    element.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'}));
  try{
    if(chrome.length)await Promise.allSettled(chrome.map(animation=>animation.finished));
    const opening=reduce?null:captureFixtureOpening();
    if(opening)fixtureExplorer.dataset.intro='';
    openStudioDialog(fixtureExplorer,trigger,$('#closeFixtureExplorer'));
    selectFixtureLocation('frame',!opening);
    if(opening)runFixtureIntro(opening);
  }finally{
    chrome.forEach(animation=>animation.cancel());
    openingFixtureView=false;
  }
};
$('#closeFixtureExplorer').onclick=()=>closeStudioDialog(fixtureExplorer);
for(const dialog of [fixtureExplorer,fixtureOrder,cutList])dialog.addEventListener('cancel',event=>{
  event.preventDefault();
  if(dialog===cutList)dismissCutList();
  else closeStudioDialog(dialog);
});
fixtureOrder.addEventListener('close',()=>{
  if(!fixtureExplorer.open)return;
  fixtureTime=undefined;
  if(fixturePlaying||fixtureSpin.getAttribute('aria-pressed')==='true')queueFixtureFrame();
});
fixtureExplorer.addEventListener('close',()=>{
  cancelFixtureFade();
  clearFixtureIntro();
  clearFixtureTourEnd();
  cancelAnimationFrame(fixtureFrame);fixtureFrame=undefined;
  fixturePlaying=false;setFixtureSpin(false);fixturePointer=null;fixtureSample=[];
  fixtureScene.width=1;fixtureScene.height=1;
  schedule();
});
fixturePlay.onclick=()=>{
  if('tourComplete' in fixtureExplorer.dataset){
    cancelFixtureFade();
    selectFixtureLocation('frame',false);
    fixtureElapsed=0;
    poseFixtureDemo(0);
  }else if(fixturePlaying){
    pauseFixtureDemo();setFixtureSpin(false);drawFixtureSample();return;
  }else if(fixtureElapsed>=activeFixtureDuration()){
    cancelFixtureFade();
    fixtureElapsed=0;poseFixtureDemo(0);
  }
  fixturePlaying=true;fixtureTime=undefined;fixturePlay.textContent='Pause demo';
  queueFixtureFrame();
};
$('#fixtureBlueprints').onclick=()=>{
  fixtureExplorer.addEventListener('close',()=>$('#explodeTubes').click(),{once:true});
  closeStudioDialog(fixtureExplorer);
};
fixtureSpin.onclick=()=>{
  const enable=fixtureSpin.getAttribute('aria-pressed')!=='true';
  if(fixturePlaying)exploreFixture();
  setFixtureSpin(enable);drawFixtureSample();
};
fixtureSpread.addEventListener('input',()=>{
  if(fixtureLocation==='frame'){
    fixtureElapsed=Number(fixtureSpread.value)/100*activeFixtureDuration();
    pauseFixtureDemo();setFixtureSpin(false);poseFixtureDemo(fixtureElapsed);
  }else exploreFixture();
  drawFixtureSample();
});
fixtureScene.addEventListener('pointerdown',event=>{
  if(fixturePointer||event.button!==0)return;
  if(!('tourComplete' in fixtureExplorer.dataset))exploreFixture();
  setFixtureSpin(false);
  fixturePointer={id:event.pointerId,x:event.clientX,y:event.clientY};
  fixtureScene.setPointerCapture(event.pointerId);
});
fixtureScene.addEventListener('pointermove',event=>{
  if(fixturePointer?.id!==event.pointerId)return;
  fixtureYaw+=(event.clientX-fixturePointer.x)*.012;
  fixturePitch=clamp(fixturePitch+(event.clientY-fixturePointer.y)*.012,-1.3,1.3);
  fixturePointer.x=event.clientX;fixturePointer.y=event.clientY;
  drawFixtureSample();
});
fixtureScene.addEventListener('lostpointercapture',()=>{fixturePointer=null;});
fixtureScene.addEventListener('keydown',event=>{
  const move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[event.key];
  if(!move)return;
  event.preventDefault();exploreFixture();setFixtureSpin(false);
  fixtureYaw+=move[0]*.12;fixturePitch=clamp(fixturePitch+move[1]*.12,-1.3,1.3);
  drawFixtureSample();
});
new ResizeObserver(()=>{if(fixtureExplorer.open)drawFixtureSample();}).observe(fixtureScene);
$('#reset').onclick=()=>{
  remixOriginal=null;
  announceRemix('');
  stopPresetSliderAnimation();
  activeBikePreset='current';currentBike=null;
  state={...defaults};
  paint={...defaultPaint};
  environment='studio';
  syncPaintShop();
  syncEnvironment();
  if(windEnabled)windToggle.click();
  setFrameStress(false);
  setMotionClearance(false);
  if(riderFitPanel.hasAttribute('data-open'))closeRiderMeasurements();
  setRiderGhost(false,0);
  if(paintShop.hasAttribute('data-open'))setPaintShopOpen(false);
  resetStudioBags();
  for(const [key,elements] of inputs){
    if(stockEditors.has(key)){stockEditors.get(key)();continue;}
    for(const element of elements)element.value=state[key];
    if(elements[0].type==='range')syncSliderAmount(elements[0]);
  }
  try{localStorage.removeItem('locklug-v03');}catch{}
  showMobileExplodedNames=false;showMobileExplodedSizes=false;
  showGuides=false;showTubeAngles=false;showMiterAngles=false;showJointMarks=false;showTubeLengths=false;showExplodedLengths=false;
  $('#guides').setAttribute('aria-pressed','false');
  $('#jointMarks').setAttribute('aria-pressed','false');
  tubeReveal=null;
  tubeSeparation=100;
  syncTubeSeparation();
  setTubesExploded(false);
  zoom=openingZoom;
  studioPanX=studioPanY=0;
  orient('Orbit');rebuild();
};
let studioPanX=0,studioPanY=0;
function panStudio(dx,dy){
  if(!dx&&!dy)return;
  const {width,height}=canvas.getBoundingClientRect();
  studioPanX=clamp(studioPanX+dx,-width*.8,width*.8);
  studioPanY=clamp(studioPanY+dy,-height*.8,height*.8);
  cameraInteraction();
  schedule();
}
frameDragToggle.onclick=()=>{
  frameDragEnabled=!frameDragEnabled;
  frameDragToggle.setAttribute('aria-pressed',String(frameDragEnabled));
  if(frameDragEnabled)orient('Side');
  else schedule();
};
function drawFrameDragTargets(frame,project,context,viewWidth){
  const contact=frame.riderContact;
  const saddleFit=contact?.fit;
  const saddleExtension=state.seatMastExtension,saddleSetback=state.saddleSetback;
  const steeringAxis=frame.handlebarSteeringAxis;
  const grip=contact?.sides[1]?.gripCenter;
  const stemPitchBase=90-state.head;
  const stemLength=state.stem,stemAngle=state.stemAngle;
  const stemVector=vec(stemLength*Math.cos(radians(stemPitchBase+stemAngle)),
    stemLength*Math.sin(radians(stemPitchBase+stemAngle)));
  const effectiveStem=frame.isVelocino
    ?add(mul(steeringAxis,stemLength*.42),mul(stemVector,.58)):stemVector;
  // Freeze the geometry used by each inverse calculation at pointer-down.
  const freeFront=!frontAxleDriven();
  const {head,headLength,fork,rake}=state;
  // Use ground-level axes so a straight pull edits just one dimension,
  // even when leveling unequal wheels has rotated the frame.
  const groundDelta=(point,x,y)=>frame.level(vec(x-point[0],y-point[1]));
  const pedal=contact?.sides[1]?.pedal;
  const drop=state.drop;
  const rearY=project(frame.rear)[1];
  const handles=[
    [freeFront&&frame.headTop,'Head tube',(x,y)=>({reach:x,stack:y})],
    [freeFront&&frame.headBottom,'Head tube length',(x,y)=>{
      const [dx,dy]=groundDelta(frame.headBottom,x,y);
      return {headLength:headLength-dy,head:head-Math.atan2(dx,headLength)*180/Math.PI};
    }],
    [freeFront&&frame.front,'Fork',(x,y)=>{
      const [dx,dy]=groundDelta(frame.front,x,y);
      return {fork:fork-dy,rake:rake+dx};
    }],
    [frame.bb,'Bottom bracket',(x,y)=>({drop:drop-groundDelta(frame.bb,x,y)[1]}),{y:rearY}],
    [pedal,'Crank',(x,y)=>({crankLength:(x-contact.crank[0])*Math.cos(trackCrankAngle())+
      (y-contact.crank[1])*Math.sin(trackCrankAngle())})],
    [activeBikePreset!=='velocino'&&frame.seatTop,'Seat tube',(x,y)=>({
      seatTubeLength:Math.hypot(x,y),seat:Math.atan2(y,-x)*180/Math.PI
    })],
    [frame.rear,'Rear dropout',(x,y)=>{
      const crankX=activeBikePreset==='tandem'?-state.tandemSpacing:0;
      return {stay:Math.hypot(Math.min(0,x-crankX),y),drop:y};
    }],
    [saddleFit&&contact.saddle,'Saddle',(x,y)=>{
      const {mastAxis,extensionFloor}=saddleFit;
      const initial=Math.max(saddleExtension,extensionFloor);
      const [range]=inputs.get('seatMastExtension');
      const limit=clamp(initial+(y-contact.saddle[1])/mastAxis[1],extensionFloor,Number(range.max));
      return {
        seatMastExtension:limit===initial?saddleExtension:limit,
        saddleSetback:saddleSetback+contact.saddle[0]-x+(limit-initial)*mastAxis[0]
      };
    }],
    [steeringAxis&&grip,'Handlebars',(x,y)=>{
      const desired=add(effectiveStem,vec(x-grip[0],y-grip[1]));
      let length=Math.hypot(desired[0],desired[1]),direction=desired;
      if(frame.isVelocino){
        // The hinged stem follows the steering axis for its first section.
        const along=dot(desired,steeringAxis)*.42;
        length=(Math.sqrt(along**2+(.58**2-.42**2)*length**2)-along)/(.58**2-.42**2);
        direction=sub(desired,mul(steeringAxis,length*.42));
      }
      return {stem:length,stemAngle:Math.atan2(direction[1],direction[0])*180/Math.PI-stemPitchBase};
    }]
  ];
  context.save();
  context.font='600 12px system-ui';
  context.textBaseline='middle';
  for(const [point,label,dimensions,anchor] of handles){
    if(!point)continue;
    const [x,y]=project(point);
    const [xx,xy]=project(add(point,vec(1,0)));
    const [yx,yy]=project(add(point,vec(0,1)));
    const a=xx-x,b=yx-x,c=xy-y,d=yy-y;
    const determinant=a*d-b*c;
    if(Math.abs(determinant)<=.025*Math.max(a*a+c*c,b*b+d*d))continue;
    frameDragTargets.push({x,y,point,label,dimensions,anchor,delta:(dx,dy)=>[
      (d*dx-b*dy)/determinant,(a*dy-c*dx)/determinant
    ]});
    const active=framePartDrag?.target.label===label;
    const radius=largeFrameHandles.matches?13:8;
    if(largeFrameHandles.matches){
      context.beginPath();
      context.arc(x,y,22,0,Math.PI*2);
      context.fillStyle=active?'#cdb6ff66':'#cdb6ff33';
      context.fill();
    }
    context.fillStyle=active?'#f4eaff':'#cdb6ff';
    context.strokeStyle='#23183a';
    context.lineWidth=2;
    context.beginPath();
    context.arc(x,y,radius,0,Math.PI*2);
    context.fill();
    context.stroke();
    let caption=largeFrameHandles.matches&&label==='Handlebars'?'Bars':label;
    if(active){
      const readout={
        'Head tube length':state.headLength+' mm · '+state.head+'°',
        'Fork':state.fork+' mm · '+state.rake+' mm rake',
        'Bottom bracket':state.drop+' mm drop',
        'Crank':state.crankLength+' mm'
      }[label];
      if(readout)caption+='  '+readout;
    }
    const width=context.measureText(caption).width;
    const left=label==='Bottom bracket'||label==='Head tube'||x+radius+width+6>viewWidth;
    const tx=left&&x>radius+width+5?x-radius-5-width:x+radius+5;
    context.strokeText(caption,tx,y);
    context.fillText(caption,tx,y);
  }
  context.restore();
}
function updateFramePartDrag(x,y){
  const {target,startX,startY}=framePartDrag;
  const [dx,dy]=target.delta(x-startX,y-startY);
  let changed=false;
  for(const [key,value] of Object.entries(target.dimensions(target.point[0]+dx,target.point[1]+dy))){
    const [range,number]=inputs.get(key);
    if(range.disabled)continue;
    const rounded=controls.hasAttribute('data-manual')?value:
      Number(range.min)+Math.round((value-Number(range.min))/Number(range.step))*Number(range.step);
    const next=Number(clamp(rounded,Number(range.min),Number(range.max)).toFixed(2));
    if(state[key]===next)continue;
    changed=true;
    state[key]=next;
    range.value=number.value=next;
    syncSliderAmount(range,next);
  }
  if(changed){
    bracketAnchor=target.anchor;
    queueEditorChange();
  }
}
const viewPointers=new Map();
canvas.addEventListener('pointerdown',event=>{
  const pan=event.ctrlKey||event.shiftKey;
  if(viewPointers.size>=2||(event.pointerType!=='touch'&&event.button!==0&&!(event.ctrlKey&&event.button===2)))return;
  if(viewPointers.size&&(event.pointerType!=='touch'||[...viewPointers.values()][0].type!=='touch'))return;
  if(!viewPointers.size&&frameDragEnabled&&!frameDragToggle.hidden&&!pan&&!event.metaKey){
    const bounds=canvas.getBoundingClientRect();
    const x=event.clientX-bounds.left,y=event.clientY-bounds.top;
    let target,nearest=event.pointerType==='touch'||largeFrameHandles.matches?28:18;
    for(const handle of frameDragTargets){
      const distance=Math.hypot(handle.x-x,handle.y-y);
      if(distance>nearest)continue;
      nearest=distance;
      target=handle;
    }
    if(target){
      stopPresetSliderAnimation();
      framePartDrag={id:event.pointerId,target,startX:event.clientX,startY:event.clientY};
      schedule();
    }
  }
  const twoFinger=viewPointers.size===1;
  if(twoFinger){
    for(const pointer of viewPointers.values())pointer.twoFinger=true;
    framePartDrag=null;
    schedule();
  }
  viewPointers.set(event.pointerId,{x:event.clientX,y:event.clientY,type:event.pointerType,pan,twoFinger});
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('contextmenu',event=>{if(event.ctrlKey)event.preventDefault();});
function orbit(dx,dy){
  if(tubeReveal){
    if(activeView==='Orbit'){
      yaw+=tubeReveal.orbitAccent??0;
      pitch+=tubeReveal.pitchAccent??0;
    }
    tubeReveal.manualOrbit=true;
    tubeReveal.orbitAccent=0;
    tubeReveal.pitchAccent=0;
  }
  cameraInteraction();
  yaw+=dx*.008;
  pitch=clamp(pitch+dy*.008,-Math.PI/2,Math.PI/2);
  setView('Orbit');
}
canvas.addEventListener('pointermove',event=>{
  const pointer=viewPointers.get(event.pointerId);
  if(!pointer)return;
  const {clientX:x,clientY:y}=event;
  if(framePartDrag?.id===event.pointerId){
    updateFramePartDrag(x,y);
  }else if(viewPointers.size===2){
    const other=[...viewPointers.values()].find(position=>position!==pointer);
    const previous=Math.hypot(pointer.x-other.x,pointer.y-other.y);
    const current=Math.hypot(x-other.x,y-other.y);
    if(previous>1&&current>1)changeZoom(current/previous);
    panStudio((x-pointer.x)/2,(y-pointer.y)/2);
  }else if(!pointer.twoFinger){
    const dx=x-pointer.x, dy=y-pointer.y;
    if(pointer.pan||event.ctrlKey||event.shiftKey)panStudio(dx,dy);
    else if(dx||dy)orbit(dx,dy);
  }
  pointer.x=x;
  pointer.y=y;
});
for(const eventName of ['pointerup','pointercancel','lostpointercapture']){
  canvas.addEventListener(eventName,event=>{
    viewPointers.delete(event.pointerId);
    if(framePartDrag?.id!==event.pointerId)return;
    framePartDrag=null;
    commitEditorChange();
    schedule();
  });
}
canvas.addEventListener('wheel',event=>{
  event.preventDefault();
  if(!event.ctrlKey&&Math.abs(event.deltaX)>Math.abs(event.deltaY)){
    const unit=event.deltaMode===1?16:event.deltaMode===2?canvas.clientWidth:1;
    panStudio(-event.deltaX*unit,0);
  }else changeZoom(Math.exp(-clamp(event.deltaY,-100,100)*.003));
},{passive:false});
canvas.addEventListener('keydown',event=>{
  const moves={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,14],ArrowDown:[0,-14]};
  if(Object.hasOwn(moves,event.key)){
    event.preventDefault();
    if(event.ctrlKey||event.shiftKey)panStudio(moves[event.key][0],-moves[event.key][1]);
    else orbit(...moves[event.key]);
  }
  if(event.key==='+'||event.key==='='){event.preventDefault();changeZoom(1.18);}
  if(event.key==='-'){event.preventDefault();changeZoom(1/1.18);}
});
function previewOpeningOrbit(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const [openingYaw,openingPitch]=cameraViews.Orbit;
  const sweep=Math.PI/6;
  const interactions=['pointerdown','wheel','keydown','click'];
  let frame,start;
  function finish(){
    cancelAnimationFrame(frame);
    for(const name of interactions)document.removeEventListener(name,finish,true);
    cameraMoving=false;
    schedule();
  }
  function animate(now){
    start??=now;
    const progress=clamp((now-start)/1750,0,1);
    const eased=(1-Math.cos(Math.PI*progress))/2;
    yaw=openingYaw-sweep*(1-eased);
    pitch=openingPitch+.07*Math.sin(Math.PI*progress);
    schedule();
    if(progress<1)frame=requestAnimationFrame(animate);
    else{finish();startBikeLightSweep();}
  }
  for(const name of interactions)document.addEventListener(name,finish,{capture:true,passive:true});
  yaw=openingYaw-sweep;
  cameraMoving=true;
  frame=requestAnimationFrame(animate);
}
// Hint at more controls without changing the user's actual scroll position.
function hintFrameScroll(){
  if(!mobileToolbar.matches||riderMotionPreference.matches||document.hidden||location.hash)return;
  if(!['','index.html'].includes(location.pathname.slice(studioRoot.pathname.length)))return;
  const panel=configurationRail;
  if(panel.inert||panel.scrollTop||!panel.clientHeight||panel.scrollHeight<=panel.clientHeight)return;
  const motion=panel.animate([
    {translate:'0 0',easing:'ease-in-out'},
    {translate:'0 -7px',offset:.43,easing:'ease-in-out'},
    {translate:'0 0'}
  ],{delay:550,duration:960});
  const listeners=new AbortController();
  const options={capture:true,passive:true,signal:listeners.signal};
  const cancel=()=>motion.cancel();
  for(const event of ['pointerdown','wheel','keydown','focusin','visibilitychange']){
    document.addEventListener(event,cancel,options);
  }
  panel.addEventListener('scroll',cancel,options);
  mobileToolbar.addEventListener('change',cancel,options);
  riderMotionPreference.addEventListener('change',cancel,options);
  motion.onfinish=motion.oncancel=()=>listeners.abort();
}
function revealToolbar(){
  if(!matchMedia('(max-width: 780px) and (prefers-reduced-motion: no-preference)').matches)return;
  const toolbar=$('nav');
  const distance=toolbar.scrollWidth-toolbar.clientWidth;
  if(distance<8||toolbar.scrollLeft>1)return;
  toolbar.scrollLeft=distance;

  const interactions=['pointerdown','touchstart','wheel','focusin','keydown'];
  let cancelled=false;
  function cleanup(){
    for(const name of interactions)toolbar.removeEventListener(name,cancel);
  }
  function cancel(){
    cancelled=true;
    cleanup();
  }
  for(const name of interactions)toolbar.addEventListener(name,cancel,{passive:true});

  let start;
  function animate(now){
    if(cancelled)return;
    start??=now;
    const progress=clamp((now-start-260)/780,0,1);
    const remaining=(1+Math.cos(Math.PI*progress))/2;
    toolbar.scrollLeft=distance*remaining;
    if(progress<1)requestAnimationFrame(animate);
    else cleanup();
  }
  requestAnimationFrame(animate);
}
const compactBikePicker=matchMedia('(max-width: 1100px), (max-height: 760px)');
const bikePicker=$('#bikePicker');
function syncBikePicker(){
  bikePicker.open=mobileToolbar.matches||!compactBikePicker.matches;
}
compactBikePicker.addEventListener('change',syncBikePicker);
mobileToolbar.addEventListener('change',syncBikePicker);
syncBikePicker();
const toolbar=$('nav');
function tubeStepFile(name,rings,offset){
  return writeWorkshopStep(name,[{name,rings,offset}]);
}
function writeWorkshopStep(name,bodies,transform=point=>point,assembly=false){
  const entities=[];
  const entity=expression=>'#'+entities.push(expression);
  const list=ids=>'('+ids.join(',')+')';
  const refString=value=>"'"+value.replace(/[^ -~]/g,'-').replace(/'/g,"''")+"'";
  const number=value=>value.toFixed(9);
  const point=position=>entity("CARTESIAN_POINT('',("+position.map(number).join(',')+"))");
  let facets,edges;
  function direction(vector){
    return entity("DIRECTION('',("+vector.map(number).join(',')+"))");
  }
  function vertex(position){
    const location=point(position);
    return {position,location,ref:entity("VERTEX_POINT('',"+location+")")};
  }
  function orientedEdge(a,b){
    const forward=Number(a.ref.slice(1))<Number(b.ref.slice(1));
    const [start,end]=forward?[a,b]:[b,a];
    const key=start.ref+end.ref;
    let shared=edges.get(key);
    if(!shared){
      const along=sub(end.position,start.position);
      const vector=entity("VECTOR('',"+direction(norm(along))+","+number(Math.hypot(...along))+")");
      const line=entity("LINE('',"+start.location+","+vector+")");
      shared=entity("EDGE_CURVE('',"+start.ref+","+end.ref+","+line+",.T.)");
      edges.set(key,shared);
    }
    return entity("ORIENTED_EDGE('',*,*,"+shared+","+(forward?".T.":".F.")+")");
  }
  function triangle(a,b,c){
    const along=sub(b.position,a.position),across=sub(c.position,a.position);
    const normal=norm(cross(along,across));
    const loop=entity("EDGE_LOOP('',"+list([orientedEdge(a,b),orientedEdge(b,c),orientedEdge(c,a)])+")");
    const bound=entity("FACE_OUTER_BOUND('',"+loop+",.T.)");
    const axes=entity("AXIS2_PLACEMENT_3D('',"+a.location+","+direction(normal)+","+direction(norm(along))+")");
    const plane=entity("PLANE('',"+axes+")");
    facets.push(entity("ADVANCED_FACE('',("+bound+"),"+plane+",.T.)"));
  }
  function quad(a,b,c,d){
    triangle(a,b,c);
    triangle(a,c,d);
  }
  const solids=bodies.map(({name,rings,offset,corners,caps})=>{
    facets=[];edges=new Map();
    if(corners){
      const [lower,upper]=corners.map(loop=>loop.map(point=>vertex(transform(point))));
      quad(lower[3],lower[2],lower[1],lower[0]);
      quad(...upper);
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        quad(lower[i],lower[j],upper[j],upper[i]);
      }
    }else{
      const stations=rings.map(ring=>ring.map(({outer,inner})=>({
        outer:vertex(transform(sub(outer,offset))),inner:inner?vertex(transform(sub(inner,offset))):null
      })));
      const endCaps=caps?.map(point=>vertex(transform(point)));
      for(let i=0;i<stations.length;i++){
        const ring=stations[i],next=stations[i+1];
        for(let j=0;j<ring.length;j++){
          const k=(j+1)%ring.length;
          const a=ring[j],b=ring[k];
          if(next){
            const c=next[k],d=next[j];
            quad(a.outer,b.outer,c.outer,d.outer);
            if(a.inner)quad(a.inner,d.inner,c.inner,b.inner);
          }
          if(endCaps){
            if(i===0)triangle(endCaps[0],b.outer,a.outer);
            else if(!next)triangle(endCaps[1],a.outer,b.outer);
          }else if(i===0)quad(a.outer,a.inner,b.inner,b.outer);
          else if(!next)quad(a.outer,b.outer,b.inner,a.inner);
        }
      }
    }
    const shell=entity("CLOSED_SHELL('',"+list(facets)+")");
    return entity('MANIFOLD_SOLID_BREP('+refString(name)+','+shell+')');
  });
  const label=refString(name);
  const length=entity('(LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.))');
  const angle=entity('(NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.))');
  const solidAngle=entity('(NAMED_UNIT(*) SI_UNIT($,.STERADIAN.) SOLID_ANGLE_UNIT())');
  const tolerance=entity("UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(0.00001),"+length+",'distance_accuracy_value','')");
  const context=entity('(GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT(('+tolerance+
    ')) GLOBAL_UNIT_ASSIGNED_CONTEXT('+list([length,angle,solidAngle])+") REPRESENTATION_CONTEXT('','3D'))");
  const origin=entity("AXIS2_PLACEMENT_3D('',"+point([0,0,0])+",$,$)");
  const app=entity("APPLICATION_CONTEXT('core data for automotive mechanical design processes')");
  entity("APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,"+app+')');
  const productContext=entity("PRODUCT_CONTEXT('',"+app+",'mechanical')");
  const definitionContext=entity("PRODUCT_DEFINITION_CONTEXT('part definition',"+app+",'design')");
  function productDefinition(name,representation){
    const id=refString(name);
    const product=entity("PRODUCT("+id+","+id+",'',("+productContext+"))");
    const formation=entity("PRODUCT_DEFINITION_FORMATION('1','',"+product+")");
    const definition=entity("PRODUCT_DEFINITION('design','',"+formation+','+definitionContext+')');
    const shape=entity("PRODUCT_DEFINITION_SHAPE('','',"+definition+')');
    entity('SHAPE_DEFINITION_REPRESENTATION('+shape+','+representation+')');
    return definition;
  }
  if(assembly){
    const root=entity('SHAPE_REPRESENTATION('+label+','+list([origin])+','+context+')');
    const parent=productDefinition(name,root);
    for(const [index,solid] of solids.entries()){
      const childName=bodies[index].name;
      const representation=entity('ADVANCED_BREP_SHAPE_REPRESENTATION('+refString(childName)+','+list([origin,solid])+','+context+')');
      const child=productDefinition(childName,representation);
      const placement=entity("ITEM_DEFINED_TRANSFORMATION('','',"+origin+","+origin+")");
      const relationship=entity("(REPRESENTATION_RELATIONSHIP('','',"+representation+","+root+") "+
        "REPRESENTATION_RELATIONSHIP_WITH_TRANSFORMATION("+placement+") SHAPE_REPRESENTATION_RELATIONSHIP())");
      const use=entity("NEXT_ASSEMBLY_USAGE_OCCURRENCE('"+(index+1)+"',"+refString(childName)+",'',"+parent+","+child+",$)");
      const occurrence=entity("PRODUCT_DEFINITION_SHAPE('Placement','',"+use+")");
      entity("CONTEXT_DEPENDENT_SHAPE_REPRESENTATION("+relationship+","+occurrence+")");
    }
  }else{
    const shape=entity('ADVANCED_BREP_SHAPE_REPRESENTATION('+label+','+list([origin,...solids])+','+context+')');
    productDefinition(name,shape);
  }
  return ['ISO-10303-21;','HEADER;',
    "FILE_DESCRIPTION(('TANO LOCKLUG workshop geometry'),'2;1');",
    'FILE_NAME('+label+",'"+new Date().toISOString()+"',('TANO'),('TANO'),'LOCKLUG Studio','LOCKLUG Studio','');",
    "FILE_SCHEMA(('AUTOMOTIVE_DESIGN'));",'ENDSEC;','DATA;',
    ...entities.map((content,i)=>'#'+(i+1)+'='+content+';'),'ENDSEC;','END-ISO-10303-21;',''].join('\n');
}
function hardtailStepAssembly(frame,settings,tubeRecords){
  const interfaces=frame.frameInterfaces;
  if(!interfaces?.throughAxle)return null;
  const tubeNames=/^(top tube|down tube|seat tube|.*chainstay|.*seat stay|.*seatstay|.*wishbone)/i;
  const bodies=tubeRecords.filter(record=>record.stepRings?.length>1&&tubeNames.test(record.rows[0][0]))
    .map(({stepRings:rings,stepOffset:offset,rows:[[name]]})=>({name,rings,offset}));
  if(!bodies.length)return null;
  const stationRing=(name,a,b,outer,bores,shift=vec(0,0))=>{
    const axis=norm(sub(b,a)),side=norm(cross(axis,Math.abs(axis[2])>.95?vec(0,1):vec(0,0,1)));
    const up=cross(axis,side);
    bodies.push({name,offset:vec(0,0),rings:bores.map(([station,radius])=>{
      const center=add(a,mul(axis,station));
      return Array.from({length:48},(_,i)=>{
        const theta=2*Math.PI*i/48;
        const spoke=add(mul(side,Math.cos(theta)),mul(up,Math.sin(theta)));
        return {outer:add(add(center,shift),mul(spoke,outer)),inner:add(center,mul(spoke,radius))};
      });
    })});
  };
  for(const [name,part] of [['Head tube with bearing seats',interfaces.headTube],['Bottom bracket shell',interfaces.bbShell]]){
    const length=Math.hypot(...sub(part.b,part.a));
    stationRing(name,part.a,part.b,part.r,part.innerProfile??[[0,part.r-part.wall],[length,part.r-part.wall]]);
  }
  const thickness=interfaces.dropoutThickness;
  const axleHalf=settings.rearOLD/2;
  const left=add(frame.rear,vec(0,0,-axleHalf-thickness));
  const right=add(frame.rear,vec(0,0,axleHalf));
  for(const [name,base] of [['Left thru axle dropout',left],['Right thru axle dropout',right]]){
    stationRing(name,base,add(base,vec(0,0,thickness)),25,[[0,6.1],[thickness,6.1]],vec(6,0));
  }
  const offsetPoint=(origin,[x,y])=>add(origin,vec(x,y));
  function collar(name,origin,point,od,id,width){
    const a=offsetPoint(origin,point),b=add(a,vec(0,0,width));
    stationRing(name,a,b,od/2,[[0,id/2],[width,id/2]]);
  }
  function bridge(name,origin,p,q,trimA,trimB,width){
    const a=offsetPoint(origin,p),b=offsetPoint(origin,q),axis=norm(sub(b,a));
    const start=add(a,mul(axis,trimA)),end=sub(b,mul(axis,trimB));
    const across=mul(cross(axis,vec(0,0,1)),4);
    const lower=[add(start,across),add(end,across),sub(end,across),sub(start,across)];
    bodies.push({name,corners:[lower,lower.map(point=>add(point,vec(0,0,width)))]});
  }
  const {brake,brakeBosses,hanger}=interfaces.rearHardware;
  if(brakeBosses){
    const {bosses,name,diameter,bore,depth}=brakeBosses;
    for(const [index,{a,b}] of bosses.entries()){
      stationRing('Rear '+name+' boss '+(index+1),add(frame.rear,a),add(frame.rear,b),
        diameter/2,[[0,bore/2],[depth,bore/2]]);
    }
  }
  if(brake){
    const {lower,upper,boltHole,tabWidth,faceInset}=brake;
    const origin=add(left,vec(0,0,thickness+faceInset-tabWidth));
    collar('Rear IS lower tab',origin,lower,20,boltHole,tabWidth);
    collar('Rear IS upper tab',origin,upper,20,boltHole,tabWidth);
    bridge('Rear IS dropout web',origin,[8,14],lower,0,8.5,tabWidth);
    bridge('Rear IS tab web',origin,lower,upper,8.5,8.5,tabWidth);
  }
  if(hanger){
    const {eye,derailleur,eyeOD,eyeBore,mountOD,mountBore,plate}=hanger;
    const origin=add(right,vec(0,0,-plate));
    collar('UDH axle eye reference',origin,eye,eyeOD,eyeBore,plate);
    collar('UDH derailleur boss reference',origin,derailleur,mountOD,mountBore,plate);
    bridge('UDH web reference',origin,eye,derailleur,14,8,plate);
  }
  for(const {name,base,tip,od,id} of interfaces.mounts){
    const length=Math.hypot(...sub(tip,base));
    stationRing(name,base,tip,od/2,[[0,id/2],[length,id/2]]);
  }
  const fork=frame.stepFork;
  if(fork){
    let section=0;
    drawFork(fork.crown,fork.axle,fork.axis,settings.blade,settings.frontTire,settings.forkStyle,false,false,
      (points,radius,depth,basis)=>{
        const rings=points.map((point,i)=>{
          const tangent=norm(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]));
          const reference=basis??(Math.abs(tangent[2])<.93?vec(0,0,1):vec(0,1));
          const u=norm(cross(tangent,reference)),v=cross(tangent,u);
          return Array.from({length:32},(_,j)=>{
            const angle=j*Math.PI/16;
            return {outer:add(point,mul(add(mul(u,Math.cos(angle)),mul(v,depth*Math.sin(angle))),radius(i)))};
          });
        });
        bodies.push({name:section++?'Fork crown and blades':'Fork crown race seat',
          offset:vec(0,0),caps:[points[0],points.at(-1)],rings});
      });
    const steererEnd=add(fork.crown,mul(fork.axis,fork.steererLength));
    stationRing('Fork steerer reference',fork.crown,steererEnd,14.3,[[0,11.3],[fork.steererLength,11.3]]);
    for(const side of [-1,1]){
      const a=add(fork.axle,vec(0,0,side<0?-fork.old/2-fork.dropoutDepth:fork.old/2));
      stationRing(side<0?'Left fork dropout':'Right fork dropout',a,add(a,vec(0,0,fork.dropoutDepth)),
        fork.dropoutOD/2,[[0,fork.dropoutBore/2],[fork.dropoutDepth,fork.dropoutBore/2]]);
    }
    if(fork.brake)for(const [index,{a,b}] of fork.brake.bosses.entries()){
      const {name,diameter,bore,depth}=fork.brake;
      stationRing('Front '+name+' boss '+(index+1),add(fork.axle,a),add(fork.axle,b),
        diameter/2,[[0,bore/2],[depth,bore/2]]);
    }
  }
  const origin=frame.level(frame.bb);
  return writeWorkshopStep('Hardtail '+workshopRevisionLabel(),bodies,point=>sub(frame.level(point),origin),true);
}
const tubeStepDialog=$('#tubeStepDialog'),tubeStepTrigger=$('#showTubeStep');
tubeStepTrigger.onclick=()=>{
  const rows=explodedTubeLengths.filter(({stepRings,rows:[[name]]})=>
    stepRings?.length>1&&!/handlebar|cockpit stem|^stem$/.test(name.toLowerCase()));
  const safeName=value=>value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const bike=safeName(selectedBikeName());
  const files=$('#tubeStepFiles');
  const assembly=$('#saveHardtailStep');
  const note=$('#hardtailStepNote');
  assembly.hidden=note.hidden=activeBikePreset!=='downhillHardtail';
  assembly.disabled=!geometry.frameInterfaces?.throughAxle||!rows.length;
  note.textContent=assembly.disabled?
    'Assembly export requires the Hardtail through-axle dropout configuration.':
    'Frame and fork assembly at the sheet-one revision and bottom bracket datum. Threads, UDH, and brake bosses are modeled references.';
  assembly.onclick=()=>{
    const data=hardtailStepAssembly(geometry,state,rows);
    if(!data)return;
    const url=URL.createObjectURL(new Blob([data],{type:'model/step'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='TANO-Hardtail-'+workshopRevisionLabel().replace(' ','-')+'-assembly.step';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  files.replaceChildren(...rows.map(({rows:[[name]],stepRings,stepOffset},index)=>{
    const row=document.createElement('div'),label=document.createElement('span'),button=document.createElement('button');
    label.textContent=name;
    button.type='button';
    button.textContent='Download .STEP';
    button.setAttribute('aria-label','Download '+name+' STEP file');
    button.onclick=()=>{
      const data=tubeStepFile(name,stepRings,stepOffset);
      const url=URL.createObjectURL(new Blob([data],{type:'model/step'}));
      const link=document.createElement('a');
      link.href=url;
      link.download='tano-'+bike+'-'+(index+1)+'-'+safeName(name)+'.step';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    };
    row.append(label,button);
    return row;
  }));
  if(!rows.length)files.textContent='This bike has no modeled tubes to export.';
  openStudioDialog(tubeStepDialog,tubeStepTrigger,$('#closeTubeStep'));
};
$('#closeTubeStep').onclick=()=>closeStudioDialog(tubeStepDialog);
tubeStepDialog.addEventListener('cancel',event=>{
  event.preventDefault();
  closeStudioDialog(tubeStepDialog);
});
function syncMobileExplodedControls(){
  const mobileExploded=mobileToolbar.matches&&tubesExploded;
  document.body.classList.toggle('mobile-tube-inspection',mobileExploded);
  $('#closeTubeExplosion').hidden=!tubesExploded;
  const names=$('#showExplodedNames');
  names.hidden=!mobileExploded;
  names.setAttribute('aria-pressed',String(showMobileExplodedNames));
  $('#bikePicker').hidden=mobileExploded;
  const group=$('#explodedTubeControls');
  group.hidden=!tubesExploded;
  toolbar.classList.toggle('tube-inspection',tubesExploded);
  const lengths=$('#showTubeLengths');
  const angles=$('#tubeAngles');
  const guides=$('#guides');
  guides.hidden=mobileToolbar.matches;
  for(const button of [angles,lengths])button.hidden=mobileToolbar.matches&&!tubesExploded;
  const separation=$('#tubeSeparationControl');
  if(tubesExploded&&!mobileExploded){
    group.querySelector('[data-fixture-download]').before(paintShopToggle);
  }else if(paintShopToggle.parentElement===group){
    bagStudioToggle.before(paintShopToggle);
  }
  if(mobileExploded){
    group.prepend(separation,names,angles,lengths);
  }else{
    $('.viewport-zoom').before(guides,angles,lengths);
    group.prepend(separation);
  }
  syncTubeLengthsButton();
  syncTubeAnglesButton();
}
mobileToolbar.addEventListener('change',()=>{
  syncMobileExplodedControls();
  schedule();
});
syncMobileExplodedControls();

const bikePresetRow=$('#bikePresets');
const previousBikePresets=$('#previousBikePresets');
const nextBikePresets=$('#nextBikePresets');
function syncBikePresetArrows(){
  const max=Math.max(0,bikePresetRow.scrollWidth-bikePresetRow.clientWidth);
  previousBikePresets.disabled=bikePresetRow.scrollLeft<=1;
  nextBikePresets.disabled=bikePresetRow.scrollLeft>=max-1;
}
function scrollBikePresets(direction){
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  bikePresetRow.scrollBy({left:direction*bikePresetRow.clientWidth*.75,behavior:reducedMotion?'auto':'smooth'});
}
previousBikePresets.onclick=()=>scrollBikePresets(-1);
nextBikePresets.onclick=()=>scrollBikePresets(1);
bikePresetRow.addEventListener('scroll',syncBikePresetArrows,{passive:true});
bikePicker.addEventListener('toggle',syncBikePresetArrows);
syncBikePresetArrows();

const viewObserver=new ResizeObserver(()=>{
  $('.viewer').style.setProperty('--viewport-toolbar-height',$('.viewport-controls').offsetHeight+'px');
  schedule();
});
for(const element of [canvas.parentElement,$('.viewport-controls'),$('#explodedFixtureNote')])viewObserver.observe(element);
new ResizeObserver(syncBikePresetArrows).observe(bikePresetRow);
restoreRiderFit();
const studioBikeFirst=document.documentElement.dataset.bikeStartup==='bike';

const startupParams=new URLSearchParams(location.search);
if(!startupParams.has('preset')&&!startupParams.has('remix'))restoreReloadBike();
orient('Orbit');rebuild();
if(startupParams.has('remix'))openSharedRemix();
else if(!openCatalogBike()&&!studioBikeFirst)previewOpeningOrbit();
if(!studioBikeFirst){
  revealToolbar();
  addPresetThumbnails();
  hintFrameScroll();
  if(!location.pathname.includes('/rider-preview/'))requestAnimationFrame(queueRiderPreview);
}
syncStudioPage();
const bagStudioPanel=$('#bagStudioPanel'),bagStudioForm=$('#bagStudioControls');
const bagStudioToggle=$('#bagStudioToggle'),bagDimensions={
  frame:[360,155,65],bar:[250,145,135],top:[220,95,65],burrito:[250,115,115],saddle:[230,105,105],fork:[115,210,90],pannier:[280,320,135],backpack:[280,390,140]
};
const backpackDefaults={pockets:1,pocketClosure:'zip',padding:4,connector:'Side-release buckle',webbing:25,strapLength:280,seam:10,
  packStyle:'traditional',packLining:'lined',packSleeve:'none',packSidePockets:'0',packBase:'reinforced',packSternum:'none',packCollar:125,packFlap:175};
const backpackSizes={traditional:[280,390,140],rolltop:[300,405,145],messenger:[380,260,110]};
const bagFabrics={
  ripstop:{color:'#423c57',grain:3},laminate:{color:'#78847f',grain:2},
  canvas:{color:'#806547',grain:5},cordura:{color:'#343b44',grain:6},ballistic:{color:'#32383c',grain:7},ecopak:{color:'#52634e',grain:2}
};
const corduraColors={
  Black:'#262628','Dark Grey':'#434449','Medium Grey':'#666973',Silverdust:'#a9a8a2',
  Sandstone:'#b3a080',Coyote:'#89734e',Coffee:'#574435',Clay:'#a4513d',
  Mariner:'#306878',Royal:'#314d92','Old Navy':'#272e49',Midnight:'#25293a',Peacock:'#147a7a'
};
for(const name of Object.keys(corduraColors))$('#corduraColor').add(new Option(name,corduraColors[name]));
$('#corduraColor').add(new Option('Custom',''));
const frameMountDefaults={mountRear:21,mountFront:76,mountCount:3,mountType:"hook",frameOffset:0,rearInset:12,rearGuide:"seat",rearAngle:0};
function defaultFrameBag(){
  const [width,height,depth]=bagDimensions.frame;
  return {...frameMountDefaults,style:'frame',width,height,depth,fillLevel:55,material:'ripstop',color:bagFabrics.ripstop.color,closure:'zip'};
}
let bagStudio=defaultFrameBag();
let bagMounted=false,bagAutoMount=true,backpackCamera=null;
const backpackCloseup=$('#backpackCloseup');
const bagFitTone=[152,222,228];
// Use a deliberately simple, measurement-led silhouette for the bag hologram.
// Its joint centers come from the same seated pose; it is not a body scan.
function bagFitMannequin(rider){
  const {height:h,hip,shoulder,neck,head,shoulderWidth:w,sides}=rider;
  const build=clamp(rider.build,.86,1.14);
  const lateral=norm(sub(sides[1].shoulder,sides[0].shoulder));
  const up=norm(sub(shoulder,hip));
  const torso=[],limbs=[];
  function loft(target,stations,count=10){
    const rings=stations.map(([center,width,depth],i)=>{
      const axis=norm(sub(stations[Math.min(i+1,stations.length-1)][0],stations[Math.max(i-1,0)][0]));
      const across=norm(sub(lateral,mul(axis,dot(axis,lateral))));
      const fore=cross(axis,across);
      return Array.from({length:count},(_,j)=>{
        const a=j*2*Math.PI/count;
        return add(center,add(mul(across,width*Math.cos(a)),mul(fore,depth*Math.sin(a))));
      });
    });
    for(let i=1;i<rings.length;i++)for(let j=0;j<count;j++){
      const k=(j+1)%count,a=rings[i-1][j],b=rings[i-1][k],c=rings[i][k],d=rings[i][j];
      for(const points of [[a,b,c],[a,c,d]]){
        const [x,y,z]=points;
        target.push({points,normal:norm(cross(sub(y,x),sub(z,x))),color:bagFitTone});
      }
    }
  }
  loft(torso,[
    [add(hip,mul(up,-h*.041)),w*.24,h*.034*build],
    [hip,w*.37,h*.046*build],
    [mix(hip,shoulder,.31),w*.33,h*.042*build],
    [mix(hip,shoulder,.70),w*.43,h*.056*build],
    [shoulder,w*.44,h*.043*build],
    [neck,h*.024,h*.022],
  ],12);
  const jaw=add(head,vec(0,-h*.048));
  loft(limbs,[
    [mix(shoulder,neck,.7),h*.020,h*.020],[neck,h*.023,h*.023],
    [jaw,h*.018,h*.019]
  ]);
  loft(limbs,[
    [jaw,h*.019,h*.029],
    [add(head,vec(0,-h*.032)),h*.035,h*.036],
    [head,h*.043,h*.047],
    [add(head,vec(0,h*.026)),h*.039,h*.042],
    [add(head,vec(0,h*.054)),h*.019,h*.022],
    [add(head,vec(0,h*.058)),h*.003,h*.004]
  ],12);
  for(const {shoulder,elbow,wrist,grip,hip,knee,ankle,toe} of sides){
    const station=(point,width,depth=width)=>[point,h*width*build,h*depth*build];
    loft(limbs,[
      station(shoulder,.024,.023),station(mix(shoulder,elbow,.34),.029,.026),station(elbow,.019,.018),
      station(mix(elbow,wrist,.34),.022,.019),station(wrist,.012,.011),station(grip,.015,.012)
    ]);
    loft(limbs,[
      station(hip,.043,.044),station(mix(hip,knee,.31),.046,.044),station(knee,.026,.026),
      station(mix(knee,ankle,.36),.032,.029),station(ankle,.015,.016)
    ],12);
    loft(limbs,[station(ankle,.017,.019),station(mix(ankle,toe,.52),.023,.018),station(toe,.014,.010)]);
  }
  return {torso,surfaces:[...torso,...limbs]};
}
function setBackpackCloseup(open){
  if(open){
    if(backpackCamera||!studioBags.backpack||!geometry?.riderContact)return;
    if(windEnabled)windToggle.click();
    if(motionClearanceEnabled)setMotionClearance(false);
    backpackCamera={yaw,pitch,zoom,activeView,riderGeometryCamera,riderGeometryPerspective};
    // Fit includes the whole bike; preserve the rider's current orbit angle.
    zoom=openingZoom;
    setView(activeView);
  }else if(backpackCamera){
    const camera=backpackCamera;
    backpackCamera=null;
    ({yaw,pitch,zoom}=camera);
    setView(camera.activeView);
    ({riderGeometryCamera,riderGeometryPerspective}=camera);
  }
  backpackCloseup.setAttribute('aria-pressed',String(Boolean(backpackCamera)));
  backpackCloseup.textContent=backpackCamera?'Hide rider fit':'Show rider fit';
  schedule();
}
backpackCloseup.onclick=()=>setBackpackCloseup(!backpackCamera);
let queuedBagSlider=null;
const bagSliderOutputs=new WeakMap();
function resetStudioBags(){
  queuedBagSlider=null;
  setBackpackCloseup(false);
  bagMounted=false;
  bagAutoMount=true;
  hasSavedFrameBag=false;
  for(const key of Object.keys(studioBags))delete studioBags[key];
  for(const key of Object.keys(studioBagOptions))delete studioBagOptions[key];
  bagStudio=studioBagOptions.frame=defaultFrameBag();
  bagArtwork.clear();
  bagArtworkJobs.clear();
  fittedBagProfile=null;
  try{localStorage.removeItem('locklug-bag-3d');}catch{}
  setBagStudioOpen(false);
}
const studioBags=Object.create(null), studioBagOptions=Object.create(null);
const bagMeshes=new WeakMap();
// Slider validation and rendering share an immutable options object. Only
// reuse its direct fit, never the result of resizing a different bag to fit.
const checkedFrameBags=new WeakMap();
let fitLimitedBag=null;
let bagArrival=null;
const bagArtwork=new Map(), bagArtworkJobs=new Map();
const artworkFile=$('#bagArtworkFile'), artworkStatus=$('#bagArtworkStatus');
const artworkRemove=$('#removeBagArtwork'), artworkPrint=$('#printBagArtwork');
function refreshBagArtwork(){
  const art=bagArtwork.get(bagStudio.style);
  artworkRemove.disabled=artworkPrint.disabled=!art;
  artworkStatus.textContent=art?.name??'';
}
artworkFile.addEventListener('change',async()=>{
  const file=artworkFile.files[0];
  artworkFile.value='';
  if(!file)return;
  const {style}=bagStudio;
  const job=Symbol();
  bagArtworkJobs.set(style,job);
  try{
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error('Use a JPEG, PNG or WebP photo up to 20 MB.');
    const bitmap=await createImageBitmap(file);
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,3000/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext('2d');
    context.fillStyle='#fff';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close();
    if(bagArtworkJobs.get(style)!==job)return;
    bagArtwork.set(style,{canvas,name:file.name});
    if(bagStudio.style===style)refreshBagArtwork();
    schedule();
  }catch(error){
    if(bagArtworkJobs.get(style)===job&&bagStudio.style===style)
      artworkStatus.textContent=error.message||'The photo could not be opened.';
  }
});
artworkRemove.onclick=()=>{
  const {style}=bagStudio;
  bagArtworkJobs.delete(style);
  bagArtwork.delete(style);
  refreshBagArtwork();
  schedule();
};
artworkPrint.onclick=async()=>{
  const config=bagStudio,art=bagArtwork.get(config.style);
  if(!art)return;
  try{
    if(config.style==='frame'){
      mountedBagFaces(geometry,config);
      if(!fittedBagProfile)throw Error('Select a frame with a usable bag opening before exporting.');
    }
    const {makePattern}=await import('./bag-shop/pattern.mjs?v=bezier-corners');
    if(bagStudio!==config||bagArtwork.get(config.style)!==art)return;
    const {pieces}=makePattern({...config,...bagMeshes.get(config)?.effectiveFit,seam:config.seam??10,fittedOutline:fittedBagProfile,cornerCurves:bagMeshes.get(config)?.profileCurves});
    const printed=pieces.filter(piece=>/(?:Left side|Right side|end cap|Barrel wrap|Pack outer panel)/.test(piece.label));
    const gap=8;
    const width=Math.max(...printed.map(piece=>piece.width));
    let height=0;
    const image=art.canvas.toDataURL('image/jpeg',.94);
    const panels=printed.map(({cut,minX,minY,width:w,height:h},i)=>{
      const points=cut.map(([x,y])=>[x-minX,y-minY].map(value=>value.toFixed(3)).join(',')).join(' ');
      const panel=`<g transform="translate(0 ${height})"><clipPath id="panel-${i}"><polygon points="${points}"/></clipPath><use xlink:href="#photo" width="${w}" height="${h}" clip-path="url(#panel-${i})"/></g>`;
      height+=h+gap;
      return panel;
    }).join('');
    height-=gap;
    const mirror=$('#mirrorBagArtwork').checked;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}"><defs><symbol id="photo" viewBox="0 0 ${art.canvas.width} ${art.canvas.height}" preserveAspectRatio="xMidYMid slice"><image width="${art.canvas.width}" height="${art.canvas.height}" xlink:href="${image}"/></symbol></defs><g${mirror?` transform="translate(${width} 0) scale(-1 1)"`:''}>${panels}</g></svg>`;
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    const link=document.createElement('a');
    link.href=url;
    link.download=`locklug-${config.style}-sublimation${mirror?'-mirrored':''}.svg`;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(error){
    artworkStatus.textContent=error.message||'Unable to export artwork.';
  }
};

function drawBagArtwork(ctx,points,{style,uv,aspect}){
  const image=bagArtwork.get(style)?.canvas;
  if(!image)return;
  const width=Math.min(image.width,image.height*aspect),height=width/aspect;
  const left=(image.width-width)/2,top=(image.height-height)/2;
  const source=uv.map(([u,v])=>[left+u*width,top+v*height]);
  for(let i=1;i<points.length-1;i++){
    const [a,b,c]=[points[0],points[i],points[i+1]];
    const [p,q,r]=[source[0],source[i],source[i+1]];
    const px=q[0]-p[0],py=q[1]-p[1],qx=r[0]-p[0],qy=r[1]-p[1];
    const det=px*qy-py*qx;
    if(Math.abs(det)<.001)continue;
    const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1];
    const m=(dx*qy-ex*py)/det,n=(dy*qy-ey*py)/det;
    const u=(ex*px-dx*qx)/det,v=(ey*px-dy*qx)/det;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();
    ctx.clip();
    ctx.transform(m,n,u,v,a[0]-m*p[0]-u*p[1],a[1]-n*p[0]-v*p[1]);
    ctx.drawImage(image,0,0);
    ctx.restore();
  }
}
const bagMountKey=style=>style==='burrito'?'bar':style;
function mountSelectedBag(){
  studioBagOptions[bagStudio.style]=bagStudio;
  studioBags[bagMountKey(bagStudio.style)]=bagStudio;
}
let fittedBagProfile=null;
const bagNavigationKey='locklug-mounted-bags';
const bagReturnURL=new URL(location.href);
try{
  const saved=JSON.parse(sessionStorage.getItem(bagNavigationKey));
  if(saved){
    for(const bag of Object.values(saved.options??{})){
      if(bag&&Object.hasOwn(bagDimensions,bag.style))studioBagOptions[bag.style]=bag;
    }
    for(const style of saved.mounted??[]){
      if(Object.hasOwn(studioBagOptions,style))studioBags[bagMountKey(style)]=studioBagOptions[style];
    }
    if(Object.hasOwn(studioBagOptions,saved.selected))bagStudio=studioBagOptions[saved.selected];
    bagMounted=!!saved.visible&&Object.keys(studioBags).length>0;
    bagAutoMount=!!saved.autoMount;
  }
}catch{}
addEventListener('pagehide',()=>{
  flushBagSlider();
  saveConfiguration();
  try{
    if(!remixOriginal||new URLSearchParams(location.search).has('preset')){
      sessionStorage.setItem(reloadBikeKey,JSON.stringify({url:location.href,bike:bikeSnapshot()}));
    }else sessionStorage.removeItem(reloadBikeKey);
  }catch{}
  try{
    sessionStorage.setItem(bagNavigationKey,JSON.stringify({
      options:{...studioBagOptions,[bagStudio.style]:bagStudio},
      mounted:Object.values(studioBags).map(bag=>bag.style),
      selected:bagStudio.style,visible:bagMounted,autoMount:bagAutoMount
    }));
  }catch{}
});
let returningAdvancedBag=false,returnedArtwork,hasSavedFrameBag=false;
try{
  const returned=bagReturnURL.searchParams.has('mount-bag')?sessionStorage.getItem('locklug-advanced-mount'):null;
  const old=JSON.parse(returned??localStorage.getItem('locklug-bag-3d'));
  if(returned)sessionStorage.removeItem('locklug-advanced-mount');
  if(old&&Object.hasOwn(bagDimensions,old.style)&&Object.hasOwn(bagFabrics,old.material)&&/^#[a-f\d]{6}$/i.test(old.color)){
    const [width,height,depth]=bagDimensions[old.style];
    const restored={style:old.style,width,height,depth,fillLevel:clamp(Number.isFinite(old.fillLevel)?old.fillLevel:55,0,100),material:old.material,color:old.color,closure:old.closure==='snap'?'snap':'zip'};
    for(const [key,low,high] of [['width',90,850],['height',45,450],['depth',35,400]]){
      if(Number.isFinite(old[key]))restored[key]=clamp(old[key],low,high);
    }
    if(old.style==='backpack'){
      Object.assign(restored,backpackDefaults);
      for(const key of ['pockets','webbing','strapLength','seam','packCollar','packFlap']){
        const input=bagStudioForm.elements[key];
        if(Number.isInteger(old[key]))restored[key]=clamp(old[key],Number(input.min),Number(input.max));
      }
      for(const key of ['pocketClosure','padding','connector','packStyle','packLining','packSleeve','packSidePockets','packBase','packSternum']){
        if([...bagStudioForm.elements[key].options].some(option=>option.value===String(old[key])))restored[key]=old[key];
      }
    }
    if(['frame','top'].includes(old.style)){
      Object.assign(restored,frameMountDefaults);
      for(const key of ['mountRear','mountFront','topOffset','frameOffset','rearInset','rearAngle']){
        const input=bagStudioForm.elements[key];
        if(Number.isFinite(old[key]))restored[key]=clamp(old[key],Number(input.min),Number(input.max));
      }
      if([2,3,4].includes(old.mountCount))restored.mountCount=old.mountCount;
      if(['seat','stay','manual'].includes(old.rearGuide))restored.rearGuide=old.rearGuide;
      if(old.style==='frame'&&validMountedCustomCorners(old.customCorners)){
        restored.customCorners=old.customCorners;
        restored.cornerCurves=old.customCorners.map((_,i)=>{
          const value=old.cornerCurves?.[i];
          return Number.isFinite(value)&&value>=5&&value<=45?value:null;
        });
      }
      if(['hook','buckle','loop'].includes(old.mountType))restored.mountType=old.mountType;
    }
    if(old.style==='top'){
      restored.placement=old.placement==='handlebars'?'handlebars':'saddle';
      restored.topOffset??=restored.placement==='handlebars'?100:0;
    }
    if(['none','garage','flap'].includes(old.zipShield))restored.zipShield=old.zipShield;
    if(['0','1','2'].includes(String(old.stabilizers)))restored.stabilizers=String(old.stabilizers);
    studioBagOptions[old.style]??=restored;
    hasSavedFrameBag=old.style==='frame';
    if(hasSavedFrameBag&&bagAutoMount)bagStudio=studioBagOptions.frame;
    if(returned){
      bagStudio=restored;
      returningAdvancedBag=true;
      returnedArtwork=old.artwork;
      if(typeof old.mirrorArtwork==='boolean')$('#mirrorBagArtwork').checked=old.mirrorArtwork;
      mountSelectedBag();
      bagMounted=true;
      bagAutoMount=false;
      try{localStorage.setItem('locklug-bag-3d',JSON.stringify(restored));}catch{}
    }
  }
}catch{}
if(bagReturnURL.searchParams.has('mount-bag')){
  bagReturnURL.searchParams.delete('mount-bag');
  history.replaceState(history.state,'',bagReturnURL);
}
studioBagOptions.frame??=defaultFrameBag();
function syncBagPatternLink(){
  const query=new URLSearchParams(bagStudio);
  if(bagStudio.customCorners){
    query.set('customCorners',JSON.stringify(bagStudio.customCorners));
    query.set('cornerCurves',JSON.stringify(bagStudio.cornerCurves??[]));
  }
  if(bagStudio.style==='frame'&&fittedBagProfile){
    query.set('fit',JSON.stringify(fittedBagProfile));
    const {profileCurves:fittedCurves,effectiveFit}=bagMeshes.get(bagStudio)??{};
    if(effectiveFit)for(const [key,value] of Object.entries(effectiveFit))query.set(key,value);
    if(fittedCurves)query.set('fitCurves',JSON.stringify(fittedCurves));
  }
  $('#bagStudioPatterns').href='./bag-shop/?'+query.toString();
}
// Preserve the text node while dragging. Replacing it on each input
// repeatedly invalidates the editor's live regions.
function setBagText(element,text){
  if(element.textContent===text)return;
  if(element.firstChild?.nodeType===Node.TEXT_NODE)element.firstChild.data=text;
  else element.textContent=text;
}
function syncBagReadout(slider,output){
  const unit=['fillLevel','mountRear','mountFront','topOffset','frameOffset'].includes(slider.name)?'%':slider.name==='rearAngle'?'°':' mm';
  const text=slider.value+unit;
  setBagText(output,text);
  slider.setAttribute('aria-valuetext',slider.name==='fillLevel'?text+' full':text);
}
function syncCustomBagLink(){
  const frameBag=studioBagOptions.frame;
  const customQuery=new URLSearchParams(frameBag);
  if(frameBag?.customCorners){
    customQuery.set('customCorners',JSON.stringify(frameBag.customCorners));
    customQuery.set('cornerCurves',JSON.stringify(frameBag.cornerCurves??[]));
  }
  customQuery.set('style','frame');
  customQuery.set('edit-shape','1');
  $('#bagCustomShape').href='./bag-shop/?'+customQuery.toString();
}
function syncBagStudio(){
  refreshBagArtwork();
  const isBackpack=bagStudio.style==='backpack';
  $('#topBagPlacementField').hidden=bagStudio.style!=='top';
  $('#bagFrameMounts').hidden=!['frame','top'].includes(bagStudio.style);
  $('#bagMountCountField').hidden=bagStudio.style!=='frame';
  $('#bagTopPosition').hidden=bagStudio.style!=='top';
  $('#frameBagFit').hidden=bagStudio.style!=='frame';
  $('#bagRearGuide').querySelector('[value="stay"]').disabled=!geometry?.bagSeatStays?.length;
  $('#bagRearAngleField').hidden=bagStudio.rearGuide!=='manual';
  if(!bagMounted||studioBags.frame!==bagStudio)$('#frameBagClearance').textContent='Mount the frame bag to check clearance.';
  $('#backpackOptions').hidden=!isBackpack;
  $('#bagStudioClosureField').hidden=isBackpack&&bagStudio.packStyle!=='traditional';
  $('#packSternumLabel').textContent=bagStudio.packStyle==='messenger'?'Cross-chest stabilizer':'Sternum strap';
  for(const field of bagStudioForm.querySelectorAll('[data-pack-option]'))field.hidden=bagStudio.packStyle!==field.dataset.packOption;
  for(const [id,label,description] of [
    ['bagStudioLength',isBackpack?'Width':'Length',isBackpack?'Backpack width':'Bag length'],
    ['bagStudioDepth',isBackpack?'Depth':'Width across bike',isBackpack?'Backpack depth':'Bag width across bike']
  ]){
    const slider=$('#'+id);
    slider.labels[0].textContent=label;
    slider.setAttribute('aria-label',description);
  }
  for(const [key,value] of Object.entries(bagStudio)){
    if(key==='style')continue; // Each thumbnail reflects its own mount.
    const field=bagStudioForm.elements[key];
    if(field)field.value=value;
  }
  for(const output of bagStudioForm.querySelectorAll('output')){
    // The slider already announces its value with units.
    output.setAttribute('aria-live','off');
    const slider=$('#'+output.htmlFor.value);
    bagSliderOutputs.set(slider,output);
    syncBagReadout(slider,output);
  }
  $('#corduraColorField').hidden=bagStudio.material!=='cordura';
  $('#corduraColor').value=Object.values(corduraColors).includes(bagStudio.color)?bagStudio.color:'';
  syncBagPatternLink();
  syncCustomBagLink();
  const canInspect=bagStudio.style==='backpack'&&bagMounted&&Boolean(studioBags.backpack)&&Boolean(geometry?.riderContact);
  if(!canInspect)setBackpackCloseup(false);
  backpackCloseup.hidden=backpackCloseup.disabled=!canInspect;
  const count=Object.keys(studioBags).length;
  $('#toggleStudioBag').textContent=bagMounted?'Hide all bags':'Show all bags';
  $('#toggleStudioBag').disabled=!count;
  syncBagStyles();
  $('#toggleStudioBag').setAttribute('aria-pressed',String(bagMounted));
}
function highlightMountedBag(style,reveal){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const mobile=matchMedia('(max-width:780px)').matches;
  bagArrival={style,start:performance.now(),reveal,
    sheenDelay:mobile?360:0,sheenDuration:mobile?1250:860};
}
const bagStyleTrack=bagStudioPanel.querySelector('.bag-style-track');
const bagStylePicker=bagStyleTrack.closest('fieldset');
const bagStyleButtons=bagStyleTrack.querySelectorAll('button[name="style"]');
for(const button of bagStyleButtons)button.addEventListener('click',()=>applyBagInput(button));
function syncBagStyles(){
  for(const button of bagStyleButtons){
    const style=button.value,label=button.textContent.trim();
    const mounted=bagMounted&&studioBags[bagMountKey(style)]?.style===style;
    const current=style===bagStudio.style;
    button.toggleAttribute('data-mounted',mounted);
    button.setAttribute('aria-current',String(current));
    button.setAttribute('aria-label',(mounted?'Edit ':'Add ')+label);
    if(!current)continue;
    $('#bagStyleStatus').textContent=mounted?`Editing ${label}`:`${label} hidden`;
    $('#toggleSelectedBag').textContent=mounted?'Remove this bag':'Mount this bag';
  }
}
function updateBagSwipeCue(){
  const remaining=bagStyleTrack.scrollWidth-bagStyleTrack.clientWidth-bagStyleTrack.scrollLeft;
  bagStylePicker.toggleAttribute('data-more-bag-styles',remaining>2);
}
bagStyleTrack.addEventListener('scroll',updateBagSwipeCue,{passive:true});
new ResizeObserver(updateBagSwipeCue).observe(bagStyleTrack);

let bagPreviewThumbnails;
function loadBagPreviewThumbnails(){
  const {highlight}=componentAnodizing();
  bagStudioPanel.style.setProperty('--bag-thumbnail-accent',`rgb(${highlight.join(' ')})`);
  bagPreviewThumbnails??=Promise.all([
    import('./bag-shop/orbit.mjs?v=alpha-paint-1'),
    import('./bag-shop/pattern.mjs?v=frame-zipper')
  ]).then(async ([{createBagOrbit},{styles,makePattern}])=>{
    for(const tile of bagStudioPanel.querySelectorAll('.bag-style-grid :is(button,#bagCustomShape)')){
      // Yield between vector thumbnails so the first interaction and the 3D
      // viewer never wait for the full gallery to be built.
      if(bagStudioPanel.hidden){bagPreviewThumbnails=null;return;}
      const svg=tile.querySelector('svg');
      if(!svg)continue;
      await new Promise(resolve=>requestAnimationFrame(resolve));
      const style=tile.value??'frame';
      const preset={...styles[style],style,packStyle:'traditional',material:'cordura',
        closure:'zip',seam:10,pockets:0,straps:0};
      if(tile.id==='bagCustomShape')preset.fittedOutline=[[0,0],[330,0],[385,110],[320,190],[95,190],[0,125]];
      // Isolate thousands of static SVG nodes from Studio's style and form
      // updates. Keep the vector paths and inherited anodizing accent intact.
      const host=document.createElement('span');
      host.setAttribute('aria-hidden','true');
      host.dataset.renderedBag='';
      const root=host.attachShadow({mode:'open'});
      svg.replaceWith(host);
      root.append(svg);
      svg.style.cssText='display:block;width:100%;height:100%;fill:none;stroke:none;stroke-width:1';
      svg.setAttribute('viewBox','40 20 620 314');
      createBagOrbit(svg,{thumbnail:true,brandedThumbnail:true,id:'frame-studio-'+(tile.id||style)})
        .update(makePattern(preset),preset,'#686a6b');
    }
  }).catch(()=>{bagPreviewThumbnails=null;});
}
function setBagStudioOpen(open){
  flushBagSlider();
  if(open&&bagStudioPanel.hidden)bagViewportBase={zoom,panX:studioPanX,panY:studioPanY};
  if(!open)bagViewportBase=null;
  if(open){
    if(paintShop.hasAttribute('data-open'))setPaintShopOpen(false);
    if(riderFitPanel.hasAttribute('data-open'))closeRiderMeasurements();
    const wasMounted=bagMounted&&Boolean(studioBags[bagMountKey(bagStudio.style)]);
    if(bagAutoMount&&!Object.keys(studioBags).length){
      bagAutoMount=false;
      if(bagStudio.style==='frame'&&!hasSavedFrameBag){
        const starter={...bagStudio,frameOffset:100};
        bagStudio=starter;
        if(geometry?.topTube&&!tubesExploded&&mountedBagFaces(geometry,starter,true)!==true&&
          !mountedBagFaces(geometry,starter).length){
          // Keep the first bag visible on smaller openings and unusual tube layouts.
          for(const [size,frameOffset] of [[1,65],[.8,100],[.8,60],[.6,80],[.45,75]]){
            const candidate={...starter,width:Math.max(90,Math.round(starter.width*size)),
              height:Math.max(45,Math.round(starter.height*size)),frameOffset};
            if(!mountedBagFaces(geometry,candidate).length)continue;
            bagStudio=candidate;
            break;
          }
        }
        if(geometry?.topTube&&!tubesExploded){
          const {a,b}=geometry.topTube;
          const fullWidth=clamp(Math.ceil(Math.hypot(...sub(b,a))),90,850);
          const fitted={...bagStudio,width:fullWidth,rearGuide:'stay'};
          if(fullWidth>bagStudio.width&&mountedBagFaces(geometry,fitted,true)===true){
            // Reveal at final size. Rebuilding all seams and hardware at 24 intermediate widths stalled orbit.
            bagStudio=fitted;
          }
        }
      }
      mountSelectedBag();
      bagMounted=true;
    }
    const selected=studioBags[bagMountKey(bagStudio.style)];
    if(bagMounted&&selected)highlightMountedBag(selected.style,!wasMounted);
  }else{
    bagArrival=null;
    setBackpackCloseup(false);
  }
  bagStudioPanel.hidden=!open;
  bagStudioToggle.setAttribute('aria-expanded',String(open));
  syncBagStudio();
  schedule();
  if(open){
    loadBagPreviewThumbnails();
    updateBagSwipeCue();
    $('#closeBagStudio').focus({preventScroll:true});
    if(!returningAdvancedBag)playPreviewOrbit('bags');
  }else{
    bagStylePicker.removeAttribute('data-more-bag-styles');
    if(previewOrbit?.owner==='bags')stopPreviewOrbit();
  }
  returningAdvancedBag=false;
}
bagStudioToggle.onclick=()=>setBagStudioOpen(bagStudioPanel.hidden);
$('#bagStudioMenu').onclick=()=>{
  setStudioMenu(false,false);
  setBagStudioOpen(true);
};
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||bagStudioPanel.hidden||event.defaultPrevented||$('dialog[open]'))return;
  if(backpackCamera){
    setBackpackCloseup(false);
    backpackCloseup.focus();
    event.preventDefault();
  }else{event.preventDefault();$('#closeBagStudio').click();}
});
$('#closeBagStudio').onclick=()=>{
  setBagStudioOpen(false);
  bagStudioToggle.focus({preventScroll:true});
};
$('#toggleStudioBag').onclick=()=>{
  bagMounted=!bagMounted;
  syncBagStudio();
  schedule();
};
function showSelectedBag(){
  // After Hide all, reveal only the requested bag. Keep saved designs.
  if(!bagMounted)for(const mount of Object.keys(studioBags))delete studioBags[mount];
  mountSelectedBag();
  bagMounted=true;
  highlightMountedBag(bagStudio.style,true);
}
function selectBagStyle(value){
  const mounted=studioBags[bagMountKey(value)];
  if(bagMounted&&mounted?.style===value){
    bagStudio=mounted;
    return;
  }
  const [width,height,depth]=bagDimensions[value];
  const {material,color,closure}=bagStudio;
  bagStudio=studioBagOptions[value]??{style:value,width,height,depth,fillLevel:55,material,color,closure,
    ...(value==='backpack'?{...backpackDefaults,material:'cordura',color:corduraColors['Dark Grey']}:value==='top'?{...frameMountDefaults,placement:'saddle',topOffset:0}:value==='frame'?frameMountDefaults:{})};
  showSelectedBag();
}
function toggleBagMount(){
  const key=bagMountKey(bagStudio.style);
  if(bagMounted&&studioBags[key]?.style===bagStudio.style){
    delete studioBags[key];
    if(bagArrival?.style===bagStudio.style)bagArrival=null;
    if(!Object.keys(studioBags).length)bagMounted=false;
  }else showSelectedBag();
}
$('#toggleSelectedBag').onclick=()=>{
  toggleBagMount();
  syncBagStudio();
  schedule();
};
function sendBagArtworkToEditor(style){
  const image=bagArtwork.get(style);
  try{
    let art=null;
    if(image){
      const source=image.canvas,canvas=document.createElement('canvas');
      const scale=Math.min(1,1200/Math.max(source.width,source.height));
      canvas.width=Math.max(1,Math.round(source.width*scale));
      canvas.height=Math.max(1,Math.round(source.height*scale));
      canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
      art={name:image.name,url:canvas.toDataURL('image/jpeg',.88)};
    }
    sessionStorage.setItem('locklug-bag-editor-artwork',JSON.stringify({style,art,mirror:$('#mirrorBagArtwork').checked}));
  }catch{}
}
$('#bagCustomShape').addEventListener('click',()=>sendBagArtworkToEditor('frame'));
$('#bagStudioPatterns').addEventListener('click',()=>{
  sendBagArtworkToEditor(bagStudio.style);
  if(bagStudio.style==='frame')mountedBagFaces(geometry,bagStudio);
});
bagStudioForm.addEventListener('submit',event=>event.preventDefault());
// Keep the thumb and accessible value synchronous. Fit the latest sample
// in the existing render callback, without adding a second frame of latency.
function flushBagSlider(){
  const slider=queuedBagSlider;
  if(!slider)return;
  queuedBagSlider=null;
  applyBagInput(slider);
}
bagStudioForm.addEventListener('change',flushBagSlider);
bagStudioPanel.addEventListener('click',flushBagSlider,true);
bagStudioForm.addEventListener('input',({target})=>{
  if(queuedBagSlider!==target)flushBagSlider();
  if(target.type!=='range'){
    applyBagInput(target);
    return;
  }
  syncBagReadout(target,bagSliderOutputs.get(target));
  queuedBagSlider=target;
  schedule();
});
function applyBagInput(target){
  const {name,value,type}=target;
  if(name==='style'){
    selectBagStyle(value);
  }else{
    const previous=bagStudio;
    const mounted=studioBags[bagMountKey(bagStudio.style)]===bagStudio;
    if(target.id==='corduraColor'&&value){
      bagStudio={...bagStudio,color:value};
    }else{
      if(!Object.hasOwn(bagStudio,name)||(type==='number'&&(!value||!target.validity.valid)))return;
      bagStudio={...bagStudio,[name]:['range','number'].includes(type)||['padding','mountCount'].includes(name)?Number(value):value};
      if(name==='placement')bagStudio.topOffset=value==='handlebars'?100:0;
      if(name==='material')bagStudio.color=value==='cordura'?corduraColors['Dark Grey']:bagFabrics[value].color;
      if(name==='packStyle'){
        const [width,height,depth]=backpackSizes[value];
        Object.assign(bagStudio,{width,height,depth});
      }
    }
    if(mounted&&bagStudio.style==='frame'&&['width','height','depth','fillLevel','frameOffset','rearInset','rearAngle','rearGuide'].includes(name)){
      const fits=config=>mountedBagFaces(geometry,config,true)===true;
      fitLimitedBag=null;
      if(!fits(bagStudio)&&fits(previous)){
        const from=previous[name],to=bagStudio[name];
        const step=Number(target.step)||1;
        let closest=previous;
        if(Number.isFinite(from)&&Number.isFinite(to)){
          const direction=Math.sign(to-from);
          let low=0,high=Math.ceil(Math.abs(to-from)/step)-1;
          while(low<high){
            const mid=Math.ceil((low+high)/2);
            const trial={...bagStudio,[name]:Number((from+direction*mid*step).toFixed(6))};
            if(fits(trial)){closest=trial;low=mid;}
            else high=mid-1;
          }
        }
        bagStudio=fitLimitedBag=closest;
        if(closest===previous&&type==='range'){
          target.value=from;
          syncBagReadout(target,bagSliderOutputs.get(target));
          const cached=bagMeshes.get(previous);
          if(cached?.frame===geometry){
            updateMountedBagNotice(previous,cached.notice,cached.clearance);
            return;
          }
        }
      }
    }
    studioBagOptions[bagStudio.style]=bagStudio;
    if(mounted)mountSelectedBag();
  }
  fittedBagProfile=null;
  try{localStorage.setItem('locklug-bag-3d',JSON.stringify(bagStudio));}catch{}
  if(type==='range'){
    // A drag changes one readout. Keep both navigation targets current
    // without rewriting the rest of the form or refreshing artwork.
    if(Number(value)!==bagStudio[name]){
      target.value=bagStudio[name];
      syncBagReadout(target,bagSliderOutputs.get(target));
    }
    syncBagPatternLink();
    if(bagStudio.style==='frame')syncCustomBagLink();
  }else syncBagStudio();
  schedule();
}
if(returningAdvancedBag){
  setBagStudioOpen(true);
  if(returnedArtwork&&typeof returnedArtwork.name==='string'&&typeof returnedArtwork.url==='string'&&
    returnedArtwork.url.length<2000000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(returnedArtwork.url)){
    const style=bagStudio.style,job=Symbol(),image=new Image();
    bagArtworkJobs.set(style,job);
    image.onload=()=>{
      if(bagArtworkJobs.get(style)!==job)return;
      const canvas=document.createElement('canvas');
      canvas.width=image.naturalWidth;
      canvas.height=image.naturalHeight;
      canvas.getContext('2d').drawImage(image,0,0);
      bagArtwork.set(style,{canvas,name:returnedArtwork.name});
      refreshBagArtwork();
      schedule();
    };
    image.src=returnedArtwork.url;
  }
}else syncBagStudio();

// Cache spatial bounds with the immutable mounted mesh. Consecutive faces
// belong to nearby seams, panels or hardware. Cull entire runs against the
// actual ink before projecting individual triangles.
const bagMaskGroups=new WeakMap();
function bagFaceGroups(faces){
  let groups=bagMaskGroups.get(faces);
  if(groups)return groups;
  groups=[];
  for(let start=0;start<faces.length;start+=48){
    const end=Math.min(start+48,faces.length);
    groups.push({start,end,corners:bagBounds(faces,start,end)});
  }
  bagMaskGroups.set(faces,groups);
  return groups;
}
function decalArea([x,y],dx,dy,width,height){
  const span=Math.hypot(dx,dy)||1;
  return {x,y,u:dx/span,v:dy/span,rx:width/2+2,ry:height/2+2};
}
function overlapsInk(points,areas){
  for(const {x,y,u,v,rx,ry} of areas){
    // Reject only if all vertices are outside the same edge. This also
    // handles polygons spanning an entire word with no vertices inside.
    let outside=15;
    for(const p of points){
      const dx=p[0]-x,dy=p[1]-y;
      const a=dx*u+dy*v,b=dy*u-dx*v;
      outside&=(a<-rx?1:a>rx?2:0)|(b<-ry?4:b>ry?8:0);
      if(!outside)return true;
    }
  }
  return false;
}
let bagDecalLayer;
function drawBagOccludedDecals(ctx,bags,project,drawDecals){
  bagDecalLayer??=document.createElement('canvas');
  const {width,height}=ctx.canvas;
  if(bagDecalLayer.width!==width)bagDecalLayer.width=width;
  if(bagDecalLayer.height!==height)bagDecalLayer.height=height;
  const layer=bagDecalLayer.getContext('2d'),areas=[];
  layer.resetTransform();
  layer.clearRect(0,0,width,height);
  layer.setTransform(ctx.getTransform());
  drawDecals(layer,areas);
  if(!areas.length)return;

  // Keep the real silhouettes and the spaces between straps. A single
  // compound path with thousands of intersecting faces stalls the rasterizer.
  layer.save();
  layer.globalCompositeOperation='destination-out';
  layer.fillStyle='#000';
  let count=0;
  layer.beginPath();
  for(const {faces} of bags)for(const {start,end,corners} of bagFaceGroups(faces)){
    if(!overlapsInk(corners.map(project),areas))continue;
    for(let index=start;index<end;index++){
      const surface=faces[index];
      if(surface.rod){
        const {a,b,radius,color,sides}=surface.rod;
        if(!overlapsInk(bagBounds(faces,index,index+1).map(project),areas))continue;
        // Only expand hardware whose bounds can actually cover lettering.
        const facets=[];
        bagRod(a,b,radius,color,sides,facets);
        for(const facet of facets)mask(facet.points);
      }else mask(surface.points);
    }
  }
  function mask(points){
    if(points.length<3)return;
    const polygon=points.map(project);
    if(!overlapsInk(polygon,areas))return;
    let winding=0,previous=polygon.at(-1);
    for(const point of polygon){
      winding+=previous[0]*point[1]-previous[1]*point[0];
      previous=point;
    }
    if(Math.abs(winding)<1e-5)return;
    layer.moveTo(polygon[0][0],polygon[0][1]);
    for(let i=1;i<polygon.length;i++){
      const point=polygon[winding<0?polygon.length-i:i];
      layer.lineTo(point[0],point[1]);
    }
    layer.closePath();
    if(++count===32){
      layer.fill();
      layer.beginPath();
      count=0;
    }
  }
  if(count)layer.fill();
  layer.restore();
  ctx.save();
  ctx.resetTransform();
  // The layer stays at native resolution. Only composite the rectangle
  // containing the projected graphics, even when the bike fills a Retina screen.
  const transform=layer.getTransform();
  let left=width,top=height,right=0,bottom=0;
  for(const {x,y,u,v,rx,ry} of areas){
    const dx=Math.abs(u)*rx+Math.abs(v)*ry,dy=Math.abs(v)*rx+Math.abs(u)*ry;
    left=Math.min(left,Math.floor((x-dx)*transform.a)-2);
    right=Math.max(right,Math.ceil((x+dx)*transform.a)+2);
    top=Math.min(top,Math.floor((y-dy)*transform.d)-2);
    bottom=Math.max(bottom,Math.ceil((y+dy)*transform.d)+2);
  }
  left=Math.max(0,left);top=Math.max(0,top);
  const w=Math.min(width,right)-left,h=Math.min(height,bottom)-top;
  if(w>0&&h>0)ctx.drawImage(bagDecalLayer,left,top,w,h,left,top,w,h);
  ctx.restore();
}
function validMountedCustomCorners(points){
  return Array.isArray(points)&&points.length>=4&&points.length<=12
    &&points.every(point=>Array.isArray(point)&&point.length===2&&point.every(v=>Number.isFinite(v)&&v>=0&&v<=100))
    &&points[0][1]===0&&points[1][1]===0&&points[0][0]<points[1][0]
    &&points.every(([x,y],i)=>{
      const [a,b]=points[(i+1)%points.length],[c,d]=points[(i+2)%points.length];
      return Math.hypot(a-x,b-y)>=5&&(a-x)*(d-b)-(b-y)*(c-a)>2;
    });
}
function frameBagOutline(frame,top,xAxis,yAxis,width,height,rearInset,rearGuide,rearAngle,position,padding,customProfile){
  const toLocal=point=>{
    const delta=sub(point,top.a);
    return [dot(delta,xAxis),-dot(delta,yAxis)];
  };
  const seat=frame.frameInterfaces?.seatTube??{a:frame.bb,b:frame.seatTop,r:state.tube/2};
  const down=frame.downTube;
  if(!seat.a||!seat.b||!down?.a||!down?.b)return [];
  const start=top.r+padding+1;
  const span=Math.hypot(...sub(top.b,top.a));
  const length=Math.min(width,span),left=(span-length)*position/100;
  let polygon=customProfile??[[left,start],[left+length,start],[left+length,start+height],[left,start+height]];
  const interior=toLocal(mul(add(add(top.a,top.b),frame.bb),1/3));
  const stays=(frame.bagSeatStays??[]).map(tube=>({...tube,a:toLocal(tube.a),b:toLocal(tube.b)}))
    .filter(({a,b})=>Math.abs(a[1]-b[1])>1);
  const guide=rearGuide==='stay'&&!stays.length?'seat':rearGuide;
  const atHeight=({a,b},y)=>a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
  const leadingStay=stays.reduce((best,stay)=>!best||atHeight(stay,start)>atHeight(best,start)?stay:best,null);
  const slope=guide==='stay'?(leadingStay.b[0]-leadingStay.a[0])/(leadingStay.b[1]-leadingStay.a[1])
    :Math.tan(rearAngle*Math.PI/180);
  const seatLine={a:toLocal(seat.a),b:toLocal(seat.b)};
  const seatX=Math.abs(seatLine.b[1]-seatLine.a[1])>1?atHeight(seatLine,start):seatLine.a[0];
  const edgeX=guide==='stay'?Math.max(...stays.flatMap(stay=>[0,height].map(dy=>
    atHeight(stay,start+dy)+((stay.r??7)+padding+1+rearInset)*Math.hypot(1,slope)-dy*slope)))
    :seatX+(seat.r+padding+1+rearInset)*Math.hypot(1,slope);
  function clip(distance){
    const clipped=[];
    for(let i=0;i<polygon.length;i++){
      const p=polygon[i],q=polygon[(i+1)%polygon.length],dp=distance(p),dq=distance(q);
      if(dp>=0)clipped.push(p);
      if((dp>0&&dq<0)||(dp<0&&dq>0)){
        const t=dp/(dp-dq);
        clipped.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
      }
    }
    polygon=clipped;
  }
  if(guide!=='seat')clip(([x,y])=>x-edgeX-(y-start)*slope);
  for(const stay of stays){
    const {a,b}=stay,r=stay.r??7;
    if(Math.max(a[1],b[1])+r+padding<start||Math.min(a[1],b[1])-r-padding>start+height)continue;
    const staySlope=(b[0]-a[0])/(b[1]-a[1]);
    const clearance=(r+padding+1)*Math.hypot(1,staySlope);
    clip(([x,y])=>x-atHeight(stay,y)-clearance);
  }
  const head=frame.frameInterfaces?.headTube??{a:frame.headTop,b:frame.headBottom,r:24};
  for(const tube of [seat,down,head]){
    if(!tube?.a||!tube?.b)continue;
    const a=toLocal(tube.a),b=toLocal(tube.b);
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    if(length<1)return [];
    const crossAt=p=>(dx*(p[1]-a[1])-dy*(p[0]-a[0]))/length;
    const side=Math.sign(crossAt(interior));
    clip(p=>side*crossAt(p)-(tube.r+padding+1+(tube===seat&&guide==='seat'?rearInset:0)));
  }
  polygon=polygon.filter((p,i)=>Math.hypot(p[0]-polygon[(i+1)%polygon.length][0],p[1]-polygon[(i+1)%polygon.length][1])>0.01);
  const topIndex=polygon.findIndex((p,i)=>Math.abs(p[1]-start)<.01&&Math.abs(polygon[(i+1)%polygon.length][1]-start)<.01);
  if(polygon.length<3||topIndex<0)return [];
  const ordered=[...polygon.slice(topIndex),...polygon.slice(0,topIndex)];
  return ordered[1][0]-ordered[0][0]>=24?ordered:[];
}
function frameBagCrossesTube(frame,top,xAxis,yAxis,outline,padding){
  const map=frame.fixtureMap;
  if(!map)return true;
  const project=point=>{
    const delta=sub(point,top.a);
    return [dot(delta,xAxis),-dot(delta,yAxis)];
  };
  // Test the centerline and its round clearance envelope against the panel.
  // Offsetting the polygon planes alone exaggerates clearance at sharp corners.
  const distanceSquared=([x,y],[ax,ay],[bx,by])=>{
    const dx=bx-ax,dy=by-ay;
    const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);
    return (x-ax-dx*t)**2+(y-ay-dy*t)**2;
  };
  const planes=outline.map(([x,y],i)=>{
    const [u,v]=outline[(i+1)%outline.length],length=Math.hypot(u-x,v-y);
    return ([px,py])=>((u-x)*(py-y)-(v-y)*(px-x))/length;
  });
  return map.paths.some((path,i)=>{
    const radius=map.radii[i];
    if(!(radius>0))return false;
    const points=path.map(project);
    return points.slice(1).some((b,j)=>{
      const a=points[j];
      let enter=0,exit=1;
      for(const side of planes){
        const da=side(a),db=side(b);
        if(da<0&&db<0){enter=1;exit=0;break;}
        if(da<0)enter=Math.max(enter,da/(da-db));
        if(db<0)exit=Math.min(exit,da/(da-db));
        if(enter>exit)break;
      }
      if(enter<=exit)return true;
      const limit=(radius+padding)**2;
      return outline.some((p,index)=>{
        const q=outline[(index+1)%outline.length];
        return Math.min(distanceSquared(p,a,b),distanceSquared(a,p,q),distanceSquared(b,p,q))<=limit;
      });
    });
  });
}
function sampleFabricEdge(points,spacing){
  return points.flatMap((a,i)=>{
    const b=points[(i+1)%points.length];
    const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/spacing));
    return Array.from({length:count},(_,j)=>[a[0]+(b[0]-a[0])*j/count,a[1]+(b[1]-a[1])*j/count]);
  });
}

function fabricGather(x,y,anchors,width,reach){
  let displacement=0;
  for(const [anchorX,anchorY] of anchors){
    const u=(x-anchorX)/width,v=(y-anchorY)/reach;
    if(Math.abs(u)>2||Math.abs(v)>2)continue;
    displacement+=(Math.cos(u*5.8+v*1.6)*.70-.30)*Math.exp(-1.35*u*u-1.7*v*v);
  }
  return displacement;
}

// Hundreds of short straight stitches, zipper teeth and strap edges use
// identical circular sections. Transform each section once for both ends.
// Keep tube()'s full side count, face order, flats and cap fans.
// WebGL takes the numeric pigment directly. Only the canvas fallback
// needs to convert these thousands of facets into CSS strings.
class BagHardwareFace{
  constructor(points,surfaceNormal,albedo,tubeWall=false){
    this.points=points;
    this.surfaceNormal=surfaceNormal;
    this.albedo=albedo;
    this.tubeWall=tubeWall;
    this.bagHardware=true;
  }
  get fill(){return flatFaceColor(this.surfaceNormal,this.albedo);}
}
const bagSections=new Map();
function bagSection(count){
  let section=bagSections.get(count);
  if(!section){
    section=Array.from({length:count+1},(_,j)=>{
      const angle=2*Math.PI*j/count;
      return [Math.cos(angle),Math.sin(angle)];
    });
    bagSections.set(count,section);
  }
  return section;
}
// Stream consecutive rings of a curved seam. Keep the same doubled
// radial sampling and averaged facet normals as the general tube builder.
function bagSeamTube(points,radius,color,sides){
  const section=bagSection(sides*2);
  let last,lastNormals,first;
  for(let i=0;i<points.length;i++){
    const p=points[i];
    const axis=norm(sub(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]));
    const u=norm(cross(axis,Math.abs(axis[2])<.93?vec(0,0,1):vec(0,1)));
    const v=cross(axis,u),ring=[],normals=[];
    for(let j=0;j<section.length;j++){
      const c=section[j][0],s=section[j][1];
      const x=u[0]*c+v[0]*s,y=u[1]*c+v[1]*s,z=u[2]*c+v[2]*s;
      ring.push([p[0]+x*radius,p[1]+y*radius,p[2]+z*radius]);
      normals.push(norm([x,y,z]));
      if(i&&j){
        const a=lastNormals[j-1],b=lastNormals[j],c1=normals[j],d=normals[j-1];
        const normal=norm([(a[0]+b[0])+(c1[0]+d[0]),(a[1]+b[1])+(c1[1]+d[1]),(a[2]+b[2])+(c1[2]+d[2])]);
        meshTarget.push(new BagHardwareFace([last[j-1],last[j],ring[j],ring[j-1]],normal,color,true));
      }
    }
    first??=ring;
    last=ring;
    lastNormals=normals;
  }
  meshTarget.push(new BagHardwareFace([points[0],...first],norm(sub(points[0],points[1])),color),
    new BagHardwareFace([points.at(-1),...last],norm(sub(points.at(-1),points.at(-2))),color));
}
function bagRod(a,b,radius,color,sides,target=meshTarget){
  if(target.instanceRods&&Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])>1e-6){
    // One instance instead of allocating every wall and cap. These bounds
    // conservatively include both rims for decal rejection at any angle.
    const lo=[0,0,0],hi=[0,0,0];
    for(let i=0;i<3;i++){
      lo[i]=Math.min(a[i],b[i])-radius;
      hi[i]=Math.max(a[i],b[i])+radius;
    }
    target.push({rod:{a,b,radius,color,sides},points:[lo,hi]});
    return;
  }
  const count=sides*2;
  const section=bagSection(count);
  const axis=norm(sub(b,a));
  const u=norm(cross(axis,Math.abs(axis[2])<.93?vec(0,0,1):vec(0,1)));
  const v=cross(axis,u),first=[a],last=[b];
  let previous;
  for(let i=0;i<=count;i++){
    const c=section[i][0],s=section[i][1];
    const x=u[0]*c+v[0]*s,y=u[1]*c+v[1]*s,z=u[2]*c+v[2]*s;
    first.push([a[0]+radius*x,a[1]+radius*y,a[2]+radius*z]);
    last.push([b[0]+radius*x,b[1]+radius*y,b[2]+radius*z]);
    const normal=norm([x,y,z]);
    if(i){
      const mid=add(previous,normal);
      target.push(new BagHardwareFace([first[i],first[i+1],last[i+1],last[i]],norm(add(mid,mid)),color,true));
    }
    previous=normal;
  }
  target.push(new BagHardwareFace(first,norm(sub(a,b)),color),new BagHardwareFace(last,axis,color));
}
function wrapBagWebbing(a,b,center,axis,radius,width,away,attachment='buckle'){
  const direction=norm(sub(away,mul(axis,dot(away,axis))));
  const across=norm(cross(axis,direction));
  const side=mul(across,dot(sub(a,center),across)<0?-1:1);
  const ring=Array.from({length:13},(_,i)=>{
    const angle=(.28+i/12*1.44)*Math.PI;
    return add(center,add(mul(direction,Math.cos(angle)*(radius+1.4)),mul(side,Math.sin(angle)*(radius+1.4))));
  });
  const path=[a,...ring,b];
  for(let i=1;i<path.length;i++){
    const u=path[i-1],v=path[i],offset=mul(axis,width/2);
    const midpoint=mix(u,v,.5),normal=norm(sub(midpoint,center));
    face([sub(u,offset),sub(v,offset),add(v,offset),add(u,offset)],normal,[46,45,40]);
    for(const edge of [-.43,.43]){
      const step=mul(axis,width*edge);
      const rail=mul(normal,.5);
      bagRod(add(add(u,step),rail),add(add(v,step),rail),.38,[95,89,77],4);
    }
  }
  const buckleStart=mix(a,ring[0],.29),buckleEnd=mix(a,ring[0],.81);
  fixtureRail(buckleStart,buckleEnd,attachment==='buckle'?width+4:width,attachment==='buckle'?4:2,
    attachment==='loop'?[105,92,74]:[48,49,48]);
  if(attachment==='buckle'){
    const centerline=mix(buckleStart,buckleEnd,.5);
    const ridge=add(centerline,mul(norm(sub(centerline,center)),2.4));
    const shoulder=mul(axis,width*.43);
    bagRod(sub(ridge,shoulder),add(ridge,shoulder),.65,[118,119,115],5);
  }
  meshTarget.at(-1).bagMountShadow={center,radius:radius+width*.75};
}

function burritoBagFaces(frame,w,h,d,base,seam,closure,material,fullness=.55){
  const mount=frame.bagBarMount??frame.headTop;
  const center=add(mount,vec(d*.44+10,-h*.42));
  const bar=frame.bagBarStraps;
  const span=Math.min(w*.29,(bar?.halfWidth??w/2)*.55);
  const anchors=[[-span,Math.PI*.8],[span,Math.PI*.8]];
  const point=(angle,z,scale=1)=>{
    const slack=1-fullness;
    const compression=fabricGather(z,angle,anchors,Math.max(12,w*.07),.66)*(2.8+slack*3);
    const sag=Math.sin(Math.PI*(z/w+.5))*h*(.026+slack*.11);
    const radius=.53+.52*fullness;
    const frontBias=d*.5*(radius-1);
    return add(center,vec(frontBias+Math.cos(angle)*(d*.5*scale*radius+compression),
      Math.sin(angle)*(h*.5*scale*(.80+.24*fullness)+compression)-sag,z));
  };
  const ringRadius=[[-w/2,.94],[-w/2+5,1],[w/2-5,1],[w/2,.94]];
  const segments=48;
  const distances=[0];
  for(let i=1;i<=segments;i++){
    const a=point((i-1)/segments*2*Math.PI,0),b=point(i/segments*2*Math.PI,0);
    distances.push(distances[i-1]+Math.hypot(...sub(a,b)));
  }
  const circumference=distances[segments];
  for(let n=0;n<segments;n++){
    const a=n/segments*2*Math.PI,b=(n+1)/segments*2*Math.PI,m=(a+b)/2;
    for(let j=1;j<ringRadius.length;j++){
      const [z,s]=ringRadius[j-1],[v,t]=ringRadius[j];
      face([point(a,z,s),point(b,z,s),point(b,v,t),point(a,v,t)],norm(vec(Math.cos(m),Math.sin(m),(j-2)*.23)),base);
      const u=z/w+.5,U=v/w+.5,y=distances[n]/circumference,Y=distances[n+1]/circumference;
      meshTarget.at(-1).cordura=material==='cordura';
      meshTarget.at(-1).artwork={style:'burrito',aspect:w/circumference,uv:[[u,y],[u,Y],[U,Y],[U,y]]};
    }
    for(const side of [-1,1]){
      const z=side*w/2;
      face([add(center,vec(0,0,z)),point(a,z,.94),point(b,z,.94)],vec(0,0,side),base);
      const uv=angle=>[(1+side*Math.cos(angle))/2,(1-Math.sin(angle))/2];
      meshTarget.at(-1).cordura=material==='cordura';
      meshTarget.at(-1).artwork={style:'burrito',aspect:d/h,uv:[[.5,.5],uv(a),uv(b)]};
      rod(point(a,z,.94),point(b,z,.94),1.35,seam,5);
    }
  }
  const zipper=Math.PI*.28;
  if(closure==='zip'){
    rod(point(zipper,-w*.45,1.025),point(zipper,w*.45,1.025),2.7,seam,8);
    for(let z=-w*.43;z<w*.43;z+=4)rod(point(zipper-.022,z,1.03),point(zipper+.022,z,1.03),.65,[135,138,140],4);
  }else{
    for(const z of [-w*.26,w*.26])rod(point(zipper,z,1),point(zipper,z,1.04),4,[145,136,118],10);
  }
  const flex=(p,pulse)=>{
    const droop=clamp((mount[1]-p[1])/Math.max(h,1),0,1);
    const tension=1-Math.exp(-(Math.min(Math.abs(p[2]-mount[2]-span),Math.abs(p[2]-mount[2]+span))**2)/1050);
    return add(p,vec(pulse*droop*tension*1.6,0,pulse*droop*tension*(1.4+(1-fullness)*2.5)));
  };
  for(const face of meshTarget)face.bagFlex=flex;
  for(const z of [-span,span]){
    const anchor=bar?bar.point(z):add(mount,vec(0,0,z));
    wrapBagWebbing(point(Math.PI*.65,z),point(Math.PI*.93,z),anchor,vec(0,0,1),bar?.radius??13,16,vec(1,-1));
  }
}

let ripstopSwatch;
const ripstopPatterns=new WeakMap();
function drawRipstop(ctx,scale){
  if(scale<.55)return;
  if(!ripstopSwatch){
    ripstopSwatch=document.createElement('canvas');
    ripstopSwatch.width=ripstopSwatch.height=12;
    const swatch=ripstopSwatch.getContext('2d');
    swatch.fillStyle='rgba(225,237,245,.075)';
    swatch.fillRect(0,0,12,1);
    swatch.fillRect(0,0,1,12);
    swatch.fillStyle='rgba(0,0,0,.11)';
    swatch.fillRect(1,1,11,1);
    swatch.fillRect(1,1,1,11);
  }
  let texture=ripstopPatterns.get(ctx);
  if(!texture){
    const pattern=ctx.createPattern(ripstopSwatch,'repeat');
    if(!pattern)return;
    texture={pattern,scale:0};
    ripstopPatterns.set(ctx,texture);
  }
  const size=clamp(scale*.42,.25,.85);
  if(size!==texture.scale){
    texture.pattern.setTransform(new DOMMatrix().scale(size));
    texture.scale=size;
  }
  ctx.fillStyle=texture.pattern;
  ctx.fill();
}
let corduraWeave;
const corduraPatterns=new WeakMap();
function drawCordura(ctx,scale){
  if(scale<.48)return;
  if(!corduraWeave){
    corduraWeave=document.createElement('canvas');
    corduraWeave.width=corduraWeave.height=24;
    const weave=corduraWeave.getContext('2d');
    // Alternating warp and weft floats, with a shaded edge on each yarn.
    for(let y=0;y<24;y+=6)for(let x=0;x<24;x+=6){
      const warp=(x+y)%12===0;
      weave.fillStyle='rgba(0,0,0,.17)';
      weave.fillRect(x,y,6,6);
      weave.fillStyle='rgba(224,239,232,.24)';
      weave.fillRect(x+(warp?1:0),y+(warp?0:1),warp?3.7:6,warp?6:3.7);
      weave.fillStyle='rgba(255,255,255,.19)';
      weave.fillRect(x+(warp?1.5:.5),y+(warp?.5:1.5),warp?.6:5,warp?5:.6);
      weave.fillStyle='rgba(0,0,0,.25)';
      weave.fillRect(x+(warp?5:0),y+(warp?0:5),warp?1:6,warp?6:1);
    }
  }
  const size=clamp(scale*.28,.16,.62);
  let weave=corduraPatterns.get(ctx);
  if(!weave){
    const pattern=ctx.createPattern(corduraWeave,'repeat');
    if(!pattern)return;
    weave={pattern,size:0};
    corduraPatterns.set(ctx,weave);
  }
  if(size!==weave.size){
    weave.pattern.setTransform(new DOMMatrix().scale(size));
    weave.size=size;
  }
  ctx.fillStyle=weave.pattern;
  ctx.fill();
}

function bagSurfaceContact(point,normal,triangles,range){
  let closest=-Infinity;
  for(const {points:[a,b,c]} of triangles??[]){
    const edge1=sub(b,a),edge2=sub(c,a);
    const crossRay=cross(normal,edge2),det=dot(edge1,crossRay);
    if(Math.abs(det)<.01)continue;
    const offset=sub(point,a),u=dot(offset,crossRay)/det;
    if(u<0||u>1)continue;
    const crossOffset=cross(offset,edge1),v=dot(normal,crossOffset)/det;
    if(v<0||u+v>1)continue;
    const depth=dot(edge2,crossOffset)/det;
    if(Math.abs(depth)<=range&&depth>closest)closest=depth;
  }
  return Number.isFinite(closest)?add(point,mul(normal,closest+2)):point;
}

function riderBackpackFaces(rider,config,body,pulse=0){
  const up=norm(sub(rider.shoulder,rider.hip));
  const lateral=norm(sub(rider.sides[1].shoulder,rider.sides[0].shoulder));
  const back=norm(cross(lateral,up));
  const {width:w,height:h,depth}=config;
  const fullness=clamp((config.fillLevel??55)/100,0,1);
  const slack=1-fullness;
  const d=depth*(.42+.66*fullness);
  const messenger=config.packStyle==='messenger',roll=config.packStyle==='rolltop';
  // The shoulder-side corner of a messenger rides high, with the
  // opposite corner falling toward the hip. Strap anchors use this same frame.
  const slingAngle=messenger?radians(30):0;
  const bagRight=add(mul(lateral,Math.cos(slingAngle)),mul(up,-Math.sin(slingAngle)));
  const bagUp=add(mul(up,Math.cos(slingAngle)),mul(lateral,Math.sin(slingAngle)));
  const upper=messenger
    ?add(mix(rider.hip,rider.shoulder,.52),add(mul(lateral,22),mul(bagUp,h/2)))
    :add(rider.shoulder,mul(up,15));
  const backProbe=add(mix(rider.hip,rider.shoulder,.65),mul(back,rider.height*.058*rider.build));
  const backSurface=bagSurfaceContact(backProbe,back,body,45);
  const contactDepth=dot(sub(backSurface,upper),back)+7+Number(config.padding);
  const point=([x,y],surfaceDepth,secured=false)=>{
    const loose=secured?0:clamp((surfaceDepth-contactDepth)/Math.max(1,d),0,1);
    const falloff=loose*loose*clamp((y+h*.12)/h,0,1);
    const sag=falloff*h*.073*slack;
    const sway=falloff*pulse*(2.0+slack*4.5);
    return add(upper,add(mul(bagRight,x+sway),add(mul(bagUp,-y-sag),mul(back,surfaceDepth))));
  };
  const corners=(messenger?[[.08,0],[.92,0],[1,.15],[.97,.77],[.87,1],[.13,1],[.03,.77],[0,.15]]
    :roll?[[.09,0],[.91,0],[1,.25],[.99,.69],[.91,.93],[.74,1],[.26,1],[.09,.93],[.01,.69],[0,.25]]
    :[[.32,0],[.68,0],[.88,.075],[.99,.25],[1,.52],[.94,.82],[.81,.97],[.64,1],[.36,1],[.19,.97],[.06,.82],[0,.52],[.01,.25],[.12,.075]]).map(([x,y])=>[(x-.5)*w,y*h,0]);
  // Sample rounded corners so the piping, stitch paths and fabric share a silhouette.
  const outline=sampleFabricEdge(corners.flatMap((corner,i)=>{
    const a=mix(corner,corners[(i+corners.length-1)%corners.length],.18);
    const b=mix(corner,corners[(i+1)%corners.length],.18);
    return [0,.33,.67,1].map(t=>mix(mix(a,corner,t),mix(corner,b,t),t).slice(0,2));
  }),17);
  const base=[1,3,5].map(start=>parseInt(config.color.slice(start,start+2),16));
  const tint=factor=>base.map(value=>Math.round(clamp(value*factor+3,0,255)));
  const trim=tint(.40), thread=tint(1.38);
  const faces=[],previous=meshTarget;
  const harnessX=Math.min(w*.29,rider.shoulderWidth*.33);
  const pullPoints=messenger?[[-w*.42,h*.17],[w*.43,h*.46]]:
    [[-harnessX,h*.10],[harnessX,h*.10],[-harnessX,h*.83],[harnessX,h*.83]];
  const drape={cordura:4,ripstop:5.8,canvas:4.8,laminate:2.6}[config.material]??4;
  meshTarget=faces;
  try{
    const cordura=config.material==='cordura';
    const fabricPanel=(points,top,bottom,color)=>{
      face(points,back,color);
      faces.at(-1).bagMaterial=config.material;
      faces.at(-1).cordura=cordura;
      const sheen={ripstop:.18,laminate:.30,canvas:.09,cordura:.12}[config.material]??.12;
      faces.at(-1).packFabric={axis:[top,bottom],colors:[[0,.78],[.26,1+sheen],[.58,1],[1,.66]]
        .map(([station,light])=>[station,color.map(value=>Math.round(clamp(value*light,0,255)))])};
    };
    const band=(a,b,width,color,thickness=3)=>fixtureRail(a,b,width,thickness,color);
    const stitch=(path,normal,color=thread)=>{
      let next=1;
      for(let i=1;i<path.length;i++){
        const a=add(path[i-1],normal),b=add(path[i],normal);
        const length=Math.hypot(...sub(b,a));
        const across=mul(norm(cross(sub(b,a),normal)),.42);
        for(;next+2<length;next+=5){
          const u=mix(a,b,next/length),v=mix(a,b,(next+2)/length);
          face([add(u,across),add(v,across),sub(v,across),sub(u,across)],normal,color);
        }
        next=Math.max(0,next-length);
      }
    };
    const trimDepth=contactDepth+d+2;
    const round=Math.min(w*.18,h*.13,d*.43,37);
    const inset=(p,size)=>[p[0]*(1-2*size/w),p[1]+(1-2*p[1]/h)*size];
    const backFit=([x,y])=>contactDepth-8+15*(Math.abs(x)/(w/2))**1.8+8*(y/h-.55)**2;
    const crownDepth=([x,y])=>trimDepth-2-4*(x/(w/2))**2-6*(y/h-.49)**2;
    const shellPoint=(profile,t,size)=>{
      const p=inset(profile,size);
      const tension=fabricGather(p[0],p[1],pullPoints,Math.max(14,w*.085),Math.max(22,h*.14));
      const weight=Math.sin(Math.PI*t);
      const sag=Math.sin(Math.PI*p[1]/h)*Math.cos(2.4*p[0]/w);
      return point([p[0],p[1]+weight*sag*d*.034],
        backFit(p)+(crownDepth(p)-backFit(p))*t+weight*(d*.037*sag+drape*(.7+slack*.9)*tension));
    };
    const rings=[[0,.62],[.09,.19],[.26,0],[.58,0],[.78,.16],[.92,.44],[1,.85]]
      .map(([depth,size])=>outline.map(p=>shellPoint(p,depth,round*size)));
    const backPanel=rings[0],frontPanel=rings.at(-1);
    face(backPanel,mul(back,-1),trim);
    faces.at(-1).packFraming=true;
    faces.at(-1).strapShadows=[{center:backSurface,radius:Math.min(w,h)*.26}];
    fabricPanel(frontPanel,point([0,0],trimDepth),point([0,h],trimDepth),base);
    faces.at(-1).packFraming=true;
    faces.at(-1).artwork={style:'backpack',aspect:w/h,uv:outline.map(p=>{
      const [x,y]=inset(p,round*.85);
      return [.5+x/w,y/h];
    })};
    for(let row=1;row<rings.length;row++)for(let i=0;i<outline.length;i++){
      const j=(i+1)%outline.length,a=rings[row-1],b=rings[row];
      const normal=norm(cross(sub(a[j],a[i]),sub(b[i],a[i])));
      const fabric=config.packBase==='reinforced'&&outline[i][1]>h*.89&&outline[j][1]>h*.89?tint(.61):tint(row<4?.91:1.05);
      face([a[i],a[j],b[j],b[i]],normal,fabric);
      faces.at(-1).bagMaterial=config.material;
      faces.at(-1).cordura=cordura;
    }
    const binding=rings[5];
    tube([...binding,binding[0]],1.05,trim,4);
    const seam=outline.map(p=>add(shellPoint(p,1,round*.85+Math.min(Number(config.seam)*.45,7)),mul(back,1.5)));
    stitch([...seam,seam[0]],back);
    // Split padded back contact zones leave an open channel over the spine.
    if(!messenger&&Number(config.padding)>0){
      const pads=[
        [[-.31,.14],[-.15,.12],[-.09,.23],[-.12,.58],[-.18,.68],[-.32,.62],[-.36,.47],[-.36,.27]],
        [[-.34,.69],[-.14,.73],[-.12,.88],[-.21,.94],[-.35,.88],[-.39,.77]]
      ];
      for(const side of [-1,1])for(const pad of pads){
        const edge=pad.map(([x,y])=>{const p=[x*w*side,y*h];return point(p,backFit(p));});
        const middle=mul(edge.reduce(add,vec(0,0)),1/edge.length);
        const surface=edge.map(p=>add(mix(p,middle,.24),mul(back,-4-Number(config.padding))));
        face(surface,mul(back,-1),tint(.34));
        for(let i=0;i<edge.length;i++){
          const j=(i+1)%edge.length;
          face([edge[i],edge[j],surface[j],surface[i]],mul(back,-1),tint(.48));
        }
        stitch([...surface,surface[0]],mul(back,-1),tint(.75));
      }
    }
    const zip=(x,y,half,depth)=>{
      const at=(dx,dy,dz=0)=>point([x+dx,y+dy],depth+dz);
      band(at(-half,0),at(half,0),8,trim);
      stitch([at(-half,-5),at(half,-5)],back);
      stitch([at(-half,5),at(half,5)],back);
      for(let i=-half+3;i<half-2;i+=3.6){
        const a=at(i,-1.7,2),b=at(i+1,1.7,2);
        face([a,at(i+1.4,-1.7,2),at(i+2.4,1.7,2),b],back,[138,133,120]);
      }
      const slider=half-9;
      band(at(slider-4,0,3),at(slider+4,0,3),7,[89,88,82],4);
      tube([at(slider,1,5),at(slider+4,5,6),at(slider+4,14,5),at(slider-1,14,5),at(slider-1,5,6)],1,[164,157,136],4);
    };
    const hardware=(a,b,width,outward=back)=>{
      const shell=[45,47,49],edge=[83,86,88],metal=[141,146,147];
      if(config.connector==='Hook-and-loop'){
        band(a,b,width+2,tint(.54),3);
        stitch([a,b],outward,tint(.83));
        return;
      }
      const across=norm(cross(sub(b,a),outward));
      const at=(t,x,z)=>add(mix(a,b,t),add(mul(across,width*x),mul(outward,z)));
      const rail=(t,u,x,y,z,r,color)=>rod(at(t,x,z),at(u,y,z),r,color,5);
      if(config.connector==='Side-release buckle'){
        for(const x of [-.49,.49]){
          rail(.10,.90,x,x,2,2.4,shell);
          rail(.33,.63,x*1.12,x*1.12,4,2.6,edge);
        }
        for(const [t,r] of [[.16,2.8],[.39,3.5],[.60,3.5],[.84,2.8]])rail(t,t,-.50,.50,3,r,shell);
        face([at(.38,-.40,5),at(.38,.40,5),at(.61,.40,5),at(.61,-.40,5)],outward,edge);
      }else{
        const loop=[at(.19,-.43,3),at(.19,.43,3),at(.78,.43,3),at(.78,-.43,3)];
        tube(config.connector==='G-hook'?[...loop,at(.48,-.43,3)]:[...loop,loop[0]],1.85,metal,6);
        if(config.connector==='Cam buckle'){
          rail(.43,.43,-.40,.40,4,2.3,shell);
          rail(.53,.69,0,0,6,3.2,edge);
        }else rail(.16,.31,-.33,.19,4,1.7,metal);
      }
    };

    if(roll){
      const crown=Math.min(63,config.packCollar*.39);
      const collar=[[-w*.48,0],[w*.48,0],[w*.43,-crown],[-w*.43,-crown]];
      const near=collar.map(p=>point(p,contactDepth+d*.24));
      const far=collar.map(p=>point(p,contactDepth+d*.81));
      face(near,mul(back,-1),base);face(far,back,base);
      faces.at(-1).packFraming=true;
      for(let i=0;i<collar.length;i++){
        const j=(i+1)%collar.length;
        face([near[i],near[j],far[j],far[i]],norm(cross(sub(near[j],near[i]),back)),base);
      }
      const fold=contactDepth+d*.52;
      rod(point([-w*.44,-crown],fold),point([w*.44,-crown],fold),13,base,10);
      band(point([0,-crown-11],fold),point([0,48],trimDepth),config.webbing,trim);
      hardware(point([0,14],trimDepth+3),point([0,38],trimDepth+3),config.webbing);
    }else if(!messenger){
      if(config.closure==='zip')zip(0,h*.16,w*.30,trimDepth);
      else for(const x of [-w*.22,w*.22]){
        band(point([x,h*.11],trimDepth),point([x,h*.20],trimDepth),20,trim);
        rod(point([x,h*.18],trimDepth+2),point([x,h*.18],trimDepth+5),4,[143,135,115],10);
      }
    }
    for(let i=0;i<config.pockets;i++){
      const columns=config.pockets>3?3:config.pockets;
      const x=w*.78*((i%columns)/columns-.5)+w*.39/columns;
      const y=h*(.56+Math.floor(i/columns)*.19);
      const half=w*.33/columns;
      const bottom=y+h*.13, edge=trimDepth+2, raised=edge+Math.min(12,d*.11);
      const rim=[[x-half,y],[x+half,y],[x+half,bottom-5],[x+half-5,bottom],[x-half+5,bottom],[x-half,bottom-5]];
      const profile=rim.map(p=>point(p,crownDepth(p)-round*.25));
      const panel=rim.map(([px,py])=>point([px+(x-px)*.10,py+(py===y?3:-3)],raised));
      fabricPanel(panel,point([x,y],raised),point([x,bottom],raised),tint(1.13));
      for(let j=0;j<rim.length;j++){
        const k=(j+1)%rim.length;
        face([profile[j],profile[k],panel[k],panel[j]],norm(cross(sub(profile[k],profile[j]),sub(panel[j],profile[j]))),tint(.82));
      }
      stitch([...panel,panel[0]],back);
      if(config.pocketClosure==='zip')zip(x,y+8,half*.75,raised);
      else band(panel[0],panel[1],5,trim);
      if(config.pocketClosure==='snap')rod(point([x,y+12],raised),point([x,y+12],raised+3),4,[143,135,115],10);
    }
    if(messenger){
      const drop=Math.min(config.packFlap,h*.88);
      const flapDepth=trimDepth+3;
      const flapTop=Math.min(round*.60,h*.10);
      const flap=[[-w*.39,flapTop],[w*.39,flapTop],[w*.43,drop*.81],[w*.35,drop],[-w*.35,drop],[-w*.43,drop*.81]];
      const hinge=[[-w*.39,flapTop],[w*.39,flapTop]].map(p=>point(p,flapDepth));
      const lip=[[-w*.36,flapTop*.15],[w*.36,flapTop*.15]].map(p=>shellPoint(p,.59,round*.10));
      face([lip[0],lip[1],hinge[1],hinge[0]],norm(add(back,bagUp)),tint(1.04));
      faces.at(-1).bagMaterial=config.material;
      faces.at(-1).cordura=cordura;
      const flapPoints=flap.map(p=>point(p,flapDepth));
      fabricPanel(flapPoints,point([0,0],flapDepth),point([0,drop],flapDepth),tint(1.11));
      tube([...flapPoints,flapPoints[0]],1.6,trim,5);
      const flapSeam=flap.map(([x,y])=>point([x*.94,y*.94+3],flapDepth+1));
      stitch([...flapSeam,flapSeam[0]],back);
      for(const x of [-w*.27,w*.27]){
        const webbingTop=point([x,drop-32],flapDepth+1);
        const webbingEnd=point([x,Math.min(drop+24,h*.93)],crownDepth([x,drop+24])-1);
        band(webbingTop,point([x,drop+4],flapDepth+2),config.webbing,trim);
        band(point([x,drop+4],flapDepth+2),webbingEnd,config.webbing,trim);
        hardware(point([x,drop-12],flapDepth+5),point([x,drop+12],flapDepth+5),config.webbing);
      }
    }

    // Wrap in the rider's torso frame. Every station has an outward normal
    // so webbing lays flat across the shoulders, chest and underarm.
    const torso=(t,x,z,n)=>{
      const p=add(mix(rider.hip,rider.shoulder,t),add(mul(lateral,x*rider.shoulderWidth*.5),mul(back,z*rider.height*rider.build)));
      const normal=norm(add(add(mul(lateral,n[0]),mul(up,n[1])),mul(back,n[2])));
      return {p:bagSurfaceContact(p,normal,body,38),n:normal};
    };
    const anchor=(x,y)=>{
      const p=point([x,y],backFit([x,y])+5,true);
      const patch=[[-16,-10],[16,-10],[16,11],[-16,11]]
        .map(([dx,dy])=>point([x+dx,y+dy],backFit([x+dx,y+dy])+1,true));
      face(patch,mul(back,-1),tint(.57));
      stitch([...patch,patch[0]],mul(back,-1),tint(.81));
      return {p,n:back};
    };
    const strap=(stations,padded=true,conform=false)=>{
      const section=[];
      const steps=5;
      for(let i=0;i<stations.length-1;i++){
        const a=stations[i],b=stations[i+1];
        const prior=stations[Math.max(0,i-1)],next=stations[Math.min(stations.length-1,i+2)];
        const m=mul(sub(b.p,prior.p),.45),n=mul(sub(next.p,a.p),.45);
        for(let j=0;j<=steps;j++){
          if(i&&j===0)continue;
          const t=j/steps,t2=t*t,t3=t2*t;
          const p=add(add(mul(a.p,2*t3-3*t2+1),mul(m,t3-2*t2+t)),add(mul(b.p,-2*t3+3*t2),mul(n,t3-t2)));
          const normal=norm(mix(a.n,b.n,t));
          const onBody=conform&&i>0&&i<stations.length-2;
          const contact=onBody?bagSurfaceContact(p,normal,body,60):p;
          section.push({p:contact,n:normal,onBody,padded:padded&&i<stations.length-3});
        }
      }
      const shadowSamples=stations.length>=7?section.filter((_,i)=>i%4===0).slice(1,-1):[];
      const edges=section.map(({p,n,padded,onBody},i)=>{
        const tangent=norm(sub(section[Math.min(section.length-1,i+1)].p,section[Math.max(0,i-1)].p));
        const t=i/Math.max(1,section.length-1);
        const cushion=padded?Math.sin(Math.PI*clamp(t/.79,0,1))*
          ((conform?4:9)+Number(config.padding)):0;
        const across=mul(norm(cross(tangent,n)),config.webbing/2+cushion);
        const surface=add(p,mul(n,1.4+cushion*.39));
        const crown=add(surface,mul(n,cushion*.32));
        const edge=base=>{
          if(!onBody)return base;
          const contact=bagSurfaceContact(base,n,body,30);
          return dot(sub(contact,base),n)>0?contact:base;
        };
        const left=edge(sub(p,across)),right=edge(add(p,across));
        const lift=sub(surface,p);
        return [add(left,lift),add(right,lift),left,right,crown];
      });
      for(let i=1;i<edges.length;i++){
        const [a,b,c,d,ar]=edges[i-1],[e,f,g,j,br]=edges[i],normal=section[i].n;
        face([a,ar,br,e],normal,tint(.48));
        face([ar,b,f,br],normal,trim);
        face([a,e,g,c],norm(sub(a,b)),tint(.26));
        face([b,d,j,f],norm(sub(b,a)),tint(.26));
        for(const side of [0,1])stitch([mix(a,b,side?.94:.06),mix(e,f,side?.94:.06)],normal,tint(.81));
      }
      if(shadowSamples.length)faces.at(-1).strapShadows=shadowSamples.map(({p,n})=>({
        center:sub(p,mul(n,4)),radius:config.webbing*.64+12
      }));
    };
    const shoulder=side=>torso(1.065,side*.65,.012,[0,1,0]);
    const chest=(side,t,x=.62)=>torso(t,side*x,-.083,[0,0,-1]);
    if(messenger){
      const chestEntry=chest(-1,.88,.64);
      const acrossChest=chest(1,.60,.36);
      const flank=torso(.45,1.02,-.032,[1,0,-.45]);
      strap([anchor(-w*.42,h*.17),torso(.91,-.68,.064,[-.18,.2,1]),
        torso(1.07,-.70,.022,[-.15,1,.3]),torso(1.035,-.69,-.044,[-.12,.7,-.65]),
        chestEntry,acrossChest,flank,torso(.38,.85,.049,[1,0,1]),anchor(w*.43,h*.46)],true,true);
      const buckleDirection=norm(sub(flank.p,chestEntry.p));
      const buckle=add(acrossChest.p,mul(acrossChest.n,5));
      hardware(sub(buckle,mul(buckleDirection,10)),add(buckle,mul(buckleDirection,10)),config.webbing,acrossChest.n);
      if(config.packSternum==='sternum')strap([anchor(-w*.43,h*.69),torso(.37,-1.02,-.025,[-1,0,0]),chest(-1,.43),acrossChest],false,true);
    }else{
      const sternum=[];
      for(const {side} of rider.sides){
        const x=side*Math.min(w*.29,rider.shoulderWidth*.33);
        const chestAnchor=chest(side,.68);
        const adjuster=chest(side,.49,.76);
        strap([anchor(x,h*.10),torso(.99,side*.63,.069,[0,0,1]),shoulder(side),
          chest(side,.90),chestAnchor,adjuster,torso(.36,side*1.03,-.022,[side,0,0]),
          torso(.31,side*.79,.059,[side,0,1]),anchor(x,h*.83)]);
        const buckle=add(adjuster.p,mul(back,-5));
        hardware(add(buckle,mul(up,12)),add(buckle,mul(up,-12)),config.webbing,mul(back,-1));
        const tail=Math.min(55,Math.max(7,(config.strapLength-60)*.13));
        band(add(buckle,mul(up,-12)),add(buckle,mul(up,-12-tail)),config.webbing*.9,trim,2);
        sternum.push(chestAnchor);
      }
      if(config.packSternum==='sternum'){
        strap(sternum.map(({p,n})=>({p:add(p,mul(back,-7)),n})),false);
        const a=add(sternum[0].p,mul(back,-11)),b=add(sternum[1].p,mul(back,-11));
        hardware(mix(a,b,.45),mix(a,b,.56),config.webbing*.69,mul(back,-1));
      }
    }
    const grab=[point([-w*.14,5],contactDepth+d*.30),point([-w*.10,-20],contactDepth+d*.32),
      point([w*.10,-20],contactDepth+d*.32),point([w*.14,5],contactDepth+d*.30)];
    if(!messenger)strap(grab.map(p=>({p,n:back})),false);
    const sideCount=Number(config.packSidePockets);
    for(let i=0;i<sideCount;i++){
      const side=i===0?-1:1,x=side*(w*.50+4);
      const points=[point([x,h*.58],contactDepth+d*.12),point([x,h*.58],contactDepth+d*.88),
        point([x-side*w*.05,h*.94],contactDepth+d*.88),point([x-side*w*.05,h*.94],contactDepth+d*.12)];
      face(points,mul(lateral,side),base.map(value=>Math.max(0,value-12)));
      tube([points[0],add(mix(points[0],points[1],.5),mul(lateral,side*4)),points[1]],3,trim,5);
      stitch([points[0],points[3],points[2],points[1]],vec(0,0,side));
    }
  }finally{meshTarget=previous;}
  return faces;
}

function frameBagTubeClearance(frame,rings,toPoint,profile,depth){
  const map=frame.fixtureMap;
  if(!map)return null;
  // Sample the sewn perimeter, including the fabric between the side panels.
  const samples=[];
  for(const ring of rings)for(let i=0;i<ring.length;i++){
    const point=ring[i],next=ring[(i+1)%ring.length];
    const steps=Math.max(1,Math.ceil(Math.hypot(...sub(next,point))/4));
    samples.push(point);
    for(let j=1;j<steps;j++)samples.push(mix(point,next,j/steps));
  }
  // Cover the side panels too so a stay crossing the face can register.
  const top=profile[0][1],bottom=Math.min(...profile.map(([,y])=>y));
  for(let y=top-4;y>bottom;y-=8){
    const crossings=profile.flatMap(([x0,y0],i)=>{
      const [x1,y1]=profile[(i+1)%profile.length];
      return (y0>y)!==(y1>y)?[x0+(x1-x0)*(y-y0)/(y1-y0)]:[];
    }).sort((a,b)=>a-b);
    if(crossings.length!==2)continue;
    for(let x=crossings[0]+4;x<crossings[1];x+=8){
      samples.push(toPoint([x,y],-depth/2),toPoint([x,y],depth/2));
    }
  }
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(const p of samples){
    x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);z0=Math.min(z0,p[2]);
    x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);z1=Math.max(z1,p[2]);
  }
  let gap=Infinity;
  for(const [i,path] of map.paths.entries()){
    const radius=map.radii[i];
    if(!(radius>0))continue;
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],limit=gap+radius+1.55;
      // A separated axis bounds the entire segment, including both endpoints.
      if(Math.min(a[0],b[0])>x1+limit||Math.max(a[0],b[0])<x0-limit||
         Math.min(a[1],b[1])>y1+limit||Math.max(a[1],b[1])<y0-limit||
         Math.min(a[2],b[2])>z1+limit||Math.max(a[2],b[2])<z0-limit)continue;
      const axis=sub(b,a),lengthSquared=dot(axis,axis);
      if(!lengthSquared)continue;
      // Keep the same samples and endpoint clamping. Compare squared distances
      // without allocating vectors for every tube/sample pair.
      const [ax,ay,az]=a,[dx,dy,dz]=axis;
      let best=Infinity;
      for(const point of samples){
        const x=point[0]-ax,y=point[1]-ay,z=point[2]-az;
        const t=Math.max(0,Math.min(1,(x*dx+y*dy+z*dz)/lengthSquared));
        const rx=x-dx*t,ry=y-dy*t,rz=z-dz*t;
        const squared=rx*rx+ry*ry+rz*rz;
        if(squared>=best)continue;
        best=squared;
        gap=Math.min(gap,Math.hypot(rx,ry,rz)-radius-1.55);
        if(gap<=0)return 'Bag touches the frame. Increase Rear edge inset or reduce bag size.';
      }
    }
  }
  if(!Number.isFinite(gap))return null;
  return gap<3?'Tight fit · about '+gap.toFixed(1)+' mm to the frame.'
    :'Clear of the frame · about '+gap.toFixed(1)+' mm at the closest point.';
}

function updateMountedBagNotice(config,notice,clearance){
  const status=$('#bagStudioStatus');
  if(config===fitLimitedBag)notice='Fit limit reached. The bag is still clear of the frame.';
  setBagText(status,notice);
  if(config.style!=='frame')return;
  const readout=$('#frameBagClearance'),message=clearance??notice??'';
  const text=message||'Frame clearance unavailable for this bag.';
  setBagText(readout,text);
}
function findMountedFrameBagFit(config,fits){
  const scaleBag=(factor,frameOffset)=>({...config,frameOffset,
    width:Math.max(24,Math.round(config.width*factor)),
    height:Math.max(18,Math.round(config.height*factor)),
    depth:Math.max(18,Math.round(config.depth*factor))
  });
  const requested=config.frameOffset??0;
  for(const position of new Set([requested,50,25,75,0,100])){
    let lower=.24,upper=1;
    let best=scaleBag(lower,position);
    if(!fits(best))continue;
    for(let i=0;i<6;i++){
      const factor=(lower+upper)/2,trial=scaleBag(factor,position);
      if(fits(trial)){best=trial;lower=factor;}
      else upper=factor;
    }
    return best;
  }
  return null;
}
function mountedBagFaces(frame,config,fitOnly=false,allowRefit=true,instanceRods=false){
  if(config.style==='backpack'||tubesExploded||!frame.topTube||frame.isChair||frame.isCompactCycle)return [];
  const active=!fitOnly&&config===bagStudio;
  // Mirrored panniers still need individual faces to reflect the second bag.
  instanceRods=instanceRods&&config.style!=='pannier';
  const cached=bagMeshes.get(config);
  if(fitOnly&&cached?.frame===frame&&cached.profile&&!cached.effectiveFit)return true;
  if(!fitOnly&&cached?.frame===frame&&cached.instanceRods===instanceRods){
    if(active&&fittedBagProfile!==cached.profile){
      fittedBagProfile=cached.profile;
      syncBagPatternLink();
    }
    if(active)updateMountedBagNotice(config,cached.notice,cached.clearance);
    return cached.faces;
  }
  let profileForCut=null,profileCurves,notice='',clearance=null,effectiveFit;
  const complete=faces=>{
    if(fitOnly)return false;
    bagMeshes.set(config,{frame,faces,instanceRods,profile:profileForCut,profileCurves,notice,clearance,effectiveFit});
    if(active){
      fittedBagProfile=profileForCut;
      syncBagPatternLink();
      updateMountedBagNotice(config,notice,clearance);
    }
    return faces;
  };
  const completeFrameFit=()=>{
    if(!fitOnly&&allowRefit){
      const fitted=findMountedFrameBagFit(config,trial=>mountedBagFaces(frame,trial,true)===true);
      if(fitted){
        const faces=mountedBagFaces(frame,fitted,false,false,instanceRods);
        const resolved=bagMeshes.get(fitted);
        if(faces.length&&resolved?.profile){
          profileForCut=resolved.profile;
          profileCurves=resolved.profileCurves;
          clearance=resolved.clearance;
          effectiveFit={width:Math.round(Math.max(...profileForCut.map(([x])=>x))-Math.min(...profileForCut.map(([x])=>x))),
            height:Math.round(Math.max(...profileForCut.map(([,y])=>y))-Math.min(...profileForCut.map(([,y])=>y))),
            depth:fitted.depth};
          notice='Bag resized to fit the frame · '+effectiveFit.width+' × '+effectiveFit.height+' × '+effectiveFit.depth+' mm.';
          return complete(faces);
        }
      }
    }
    return complete([]);
  };
  const {style,width:w,height:h,depth:d,material,color,closure}=config;
  const fullness=clamp((config.fillLevel??55)/100,0,1);
  const slack=1-fullness;
  if(style==='burrito'){
    const previous=meshTarget;
    meshTarget=[];
    try{
      if(instanceRods)meshTarget.instanceRods=true;
      burritoBagFaces(frame,w,h,d,[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),[40,39,38],closure,material,fullness);
      for(const surface of meshTarget)surface.steers=true;
      return complete(meshTarget);
    }finally{meshTarget=previous;}
  }
  const top=frame.topTube;
  const space=Math.hypot(...sub(top.b,top.a));
  const topEndClearance=22;
  const checked=style==='frame'?checkedFrameBags.get(config):null;
  const fit=checked?.frame===frame?checked:null;
  let origin,xAxis,yAxis,profile,mirrorOffset=0;
  if(style==='bar'){
    const bar=frame.bagBarMount??frame.headTop;
    const y=bar[1]-(frame.bagBarStraps?.radius??13)-8-h/2;
    const head=frame.headBottom??frame.headTop;
    const headLength=frame.headTop[1]-head[1];
    const fraction=headLength>0?clamp((frame.headTop[1]-(y-h/2))/headLength,0,1):0;
    const headFront=mix(frame.headTop,head,fraction)[0]+(frame.frameInterfaces?.headTube?.r??22);
    origin=vec(Math.max(headFront+7,bar[0]-d*.35),y,bar[2]);
    xAxis=vec(0,0,1);yAxis=vec(0,1);
    profile=[[-w/2,h/2],[w/2,h/2],[w/2,-h/2],[-w/2,-h/2]];
  }else if(['saddle','fork','pannier'].includes(style)){
    xAxis=vec(1,0);yAxis=vec(0,1);
    if(style==='saddle'){
      const saddle=frame.riderContact?.saddle??frame.mastTop;
      origin=add(saddle,vec(-w+35,-30));
      profile=[[0,-h*.4],[w*.72,0],[w,-h*.25],[w*.86,-h],[w*.28,-h]];
    }else if(style==='fork'){
      const mount=mix(frame.front,frame.blueprintFork?.crown??frame.headBottom,.48);
      mirrorOffset=d/2+Math.max((state.frontOLD??100)*.46,(state.frontTire??28)*.5+25);
      origin=add(mount,vec(-w*.48,h*.52,mirrorOffset-mount[2]));
      profile=[[0,0],[w,0],[w,-h],[0,-h]];
    }else{
      const rackHeight=frame.rear[1]+(frame.riderContact?.wheels?.[1]?.[1]??340)+24;
      mirrorOffset=d/2+63;
      origin=vec(frame.rear[0]-w*.72,rackHeight,mirrorOffset);
      profile=[[0,0],[w,0],[w,-h*.7],[w*.76,-h],[0,-h]];
    }
  }else{
    xAxis=norm(sub(top.b,top.a));yAxis=vec(-xAxis[1],xAxis[0]);
    if(fit){
      origin=top.a;
      ({profile,profileForCut,profileCurves}=fit);
    }else if(style==='frame'){
      origin=top.a;
      const rearInset=config.rearInset??frameMountDefaults.rearInset;
      const position=config.frameOffset??0;
      const padding=7+slack*h*.035+d*.032;
      let fitted;
      if(config.customCorners){
        const corners=config.customCorners,xs=corners.map(([x])=>x);
        const left=Math.min(...xs),span=Math.max(...xs)-left,height=Math.max(...corners.map(([,y])=>y));
        const start=top.r+padding+1;
        const shift=Math.max(0,space-w-rearInset-start)*position/100;
        fitted=corners.map(([x,y])=>[shift+rearInset+start+(x-left)*w/span,start+y*h/height]);
      }
      const originalCorners=fitted;
      const rearGuide=config.rearGuide??'seat';
      fitted=frameBagOutline(frame,top,xAxis,yAxis,w,h,rearInset,rearGuide,config.rearAngle??0,position,padding,fitted);
      if(fitted.length<3||frameBagCrossesTube(frame,top,xAxis,yAxis,fitted,padding)){
        notice='The bag cannot clear the frame tubes at this size or position. Move it along the top tube or reduce its size.';
        return completeFrameFit();
      }
      const left=Math.min(...fitted.map(p=>p[0])),topY=fitted[0][1];
      profileForCut=fitted.map(([x,y])=>[Number((x-left).toFixed(3)),Number((y-topY).toFixed(3))]);
      profileCurves=originalCorners&&fitted.map(point=>config.cornerCurves?.[originalCorners.indexOf(point)]);
      profile=fitted.map(([x,y])=>[x,-y]);
    }else{
      const offset=topEndClearance+Math.max(0,space-w-2*topEndClearance)*(config.topOffset??(config.placement==='handlebars'?100:0))/100;
      origin=add(add(top.a,mul(xAxis,offset)),mul(yAxis,top.r+6));
      profile=[[0,h],[w*.82,h],[w,h*.52],[w,0],[0,0]];
    }
  }
  const across=style==='bar'?vec(1,0):vec(0,0,1);
  if(style==='bar')origin=add(origin,mul(across,d/2));
  notice=style==='top'&&w+2*topEndClearance>space?'The bag extends beyond the top tube. Check fit before cutting.'
    :style==='pannier'?'Pannier position assumes a rear rack. Verify rack mounting and heel clearance.'
    :style==='fork'?'Verify fork cage compatibility and tire clearance.'
    :'';
  const center=profile.reduce((sum,[x,y])=>[sum[0]+x/profile.length,sum[1]+y/profile.length],[0,0]);
  const base=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  const seam=base.map(c=>Math.max(8,Math.round(c*.56)));
  const toPoint=([x,y],z)=>{
    const hang=clamp((style==='top'?y:style==='bar'?h/2-y:-y)/h,0,1);
    const loose=style==='frame'?hang*.4:hang;
    const along=y-slack*loose*h*.085,depth=z*(1+loose*(fullness*.67-.48));
    return [
      origin[0]+(xAxis[0]*x+yAxis[0]*along+across[0]*depth),
      origin[1]+(xAxis[1]*x+yAxis[1]*along+across[1]*depth),
      origin[2]+(xAxis[2]*x+yAxis[2]*along+across[2]*depth)
    ];
  };
  const perimeter=fit?.perimeter??sampleFabricEdge(locklugBagSeamCorners(profile,profileCurves).flat(),18);
  const pullEdge=style==='frame'?profile[0][1]:style==='bar'?h/2:0;
  const mountCount=style==='frame'?config.mountCount??3:2;
  const mountStations=Array.from({length:mountCount},(_,i)=>
    ((config.mountRear??21)+((config.mountFront??76)-(config.mountRear??21))*i/(mountCount-1))/100);
  const pullX=style==='frame'?mountStations.map(t=>profile[0][0]+(profile[1][0]-profile[0][0])*t):
    style==='bar'?[-w*.27,w*.27]:[w*.21,w*.66];
  const pullPoints=pullX.map(x=>[x,pullEdge]);
  const drape={cordura:3.4,ripstop:5,canvas:3.7,laminate:1.9,ecopak:1.6,ballistic:2.6}[material]??3;
  const wrinkles=fit?null:perimeter.map(([x,y])=>fabricGather(x,y,pullPoints,Math.max(11,w*.09),Math.max(15,h*.20)));
  const rings=fit?.rings??[[-.5,style==='frame'?1:.88],[-.47,.95],[-.38,1],[-.17,1.01],[.17,1.01],[.38,1],[.47,.95],[.5,style==='frame'?1:.88]].map(([z,scale])=>
    perimeter.map(([x,y],i)=>{
      const wrinkle=wrinkles[i];
      const weight=Math.sin(Math.PI*(z+.5));
      const sag=weight*d*.032*(1-Math.min(1,Math.abs(x-center[0])/(w*.55)));
      return toPoint([center[0]+(x-center[0])*scale,center[1]+(y-center[1])*scale-sag+weight*drape*wrinkle],z*d);
    }));
  const left=Math.min(...profile.map(([x])=>x)),right=Math.max(...profile.map(([x])=>x));
  const bottom=Math.min(...profile.map(([,y])=>y)),upper=Math.max(...profile.map(([,y])=>y));
  const panelWidth=right-left,panelHeight=upper-bottom;
  const photoUV=(point,side)=>{
    const relative=sub(point,origin);
    const u=(dot(relative,xAxis)-left)/panelWidth;
    return [side>0?u:1-u,(upper-dot(relative,yAxis))/panelHeight];
  };
  // Build the outer fabric from the sewn edge inward. Fill changes the
  // crown; creases radiate from the webbing without moving the seam.
  const panelDepth=(x,y,t)=>{
    const crease=fabricGather(x,y,pullPoints,Math.max(8,w*.047),Math.max(10,h*.11));
    const fullnessShape=Math.sin(t*Math.PI*.5);
    const bias=.82+.18*clamp((upper-y)/panelHeight,0,1);
    return d*.5+fullnessShape*(d*(.30*fullness-.052)*bias+
      crease*drape*(.25+.55*slack)*Math.exp(-t*5));
  };
  const crownPoint=(edge,t,side)=>{
    const x=center[0]+(edge[0]-center[0])*(style==='frame'?1:.88)*(1-t);
    const y=center[1]+(edge[1]-center[1])*(style==='frame'?1:.88)*(1-t);
    return toPoint([x,y],side*panelDepth(x,y,t));
  };
  if(style==='frame'){
    if(fit)clearance=fit.clearance;
    else{
      clearance=frameBagTubeClearance(frame,rings,toPoint,profile,d);
      if(fitOnly)checkedFrameBags.set(config,{frame,clearance,perimeter,rings,profile,profileForCut,profileCurves});
    }
    if(clearance?.startsWith('Bag touches')){
      profileForCut=null;
      clearance='The bag cannot clear the frame tubes. Move it along the top tube or reduce its size.';
      return completeFrameFit();
    }
  }
  if(fitOnly)return true;
  const result=[], previous=meshTarget;
  if(instanceRods)result.instanceRods=true;
  meshTarget=result;
  try{
    const middle=toPoint(center,0);
    const sideFabric=instanceRods?null:new Map([-1,1].map(side=>[side,{
      axis:[toPoint([left+panelWidth*.17,upper],side*d/2),toPoint([right,bottom],side*d/2)],
      colors:[[0,.90],[.28,1.12],[.57,1.02],[1,.76]]
        .map(([station,light])=>[station,base.map(channel=>clamp(Math.round(channel*light+3),0,255))])
    }]));
    for(let j=0;j<rings.length;j++){
      const ring=rings[j];
      if(j===0||j===rings.length-1){
        const side=j===0?-1:1;
        let outer=ring,stitchRing;
        for(const t of [.18,.36,.55,.74,.88,1]){
          const inner=perimeter.map(edge=>crownPoint(edge,t,side));
          if(t===.18)stitchRing=inner;
          for(let i=0;i<ring.length;i++){
            const next=(i+1)%ring.length;
            const points=t===1?[outer[i],outer[next],inner[i]]:
              [outer[i],outer[next],inner[next],inner[i]];
            panel(points,side);
          }
          outer=inner;
        }
        const inner=stitchRing;
        tube([...ring,ring[0]],1.75,seam,8);
        const stitch=base.map(c=>clamp(c*.54+76,0,255));
        for(let i=0;i<ring.length;i++){
          const a=mix(ring[i],inner[i],.16), b=mix(ring[(i+1)%ring.length],inner[(i+1)%ring.length],.16);
          const span=Math.hypot(...sub(b,a));
          const lift=mul(across,side*.55);
          for(let at=1;at+2.8<span;at+=4.8){
            bagRod(add(mix(a,b,at/span),lift),add(mix(a,b,(at+2.8)/span),lift),.44,stitch,4);
          }
        }
      }
      if(j===0)continue;
      const last=rings[j-1];
      for(let i=0;i<ring.length;i++){
        const next=(i+1)%ring.length;
        panel([last[i],last[next],ring[next],ring[i]]);
      }
    }
    function panel(points,side){
      let n=norm(cross(sub(points[1],points[0]),sub(points[2],points[0])));
      if(dot(n,sub(points[0],middle))<0)n=mul(n,-1);
      face(points,n,base);
      const fabric=result.at(-1);
      fabric.bagMaterial=material;
      fabric.cordura=material==='cordura'||material==='ballistic';
      fabric.ripstop=material==='ripstop'||material==='ecopak';
      if(side&&!instanceRods){
        fabric.packFabric=sideFabric.get(side);
        fabric.artwork={style,aspect:panelWidth/panelHeight,uv:points.map(point=>photoUV(point,side))};
      }
    }
    const frameZipper=style==='frame'&&closure==='zip'
      ?locklugFrameBagZipper(perimeter.map(([x,y])=>[x,-y])):null;
    const topY=frameZipper?-frameZipper.y:style==='frame'?profile[0][1]-8:style==='top'?h-9:style==='saddle'?-h*.27:mirrorOffset?-18:h/2-8;
    const start=frameZipper?.left??(style==='frame'?mix([profile[0][0],0],[profile[1][0],0],.15)[0]:style==='bar'?-w*.38:style==='saddle'?w*.46:w*.12);
    const end=frameZipper?.right??(style==='frame'?mix([profile[0][0],0],[profile[1][0],0],.85)[0]:style==='bar'?w*.38:style==='saddle'?w*.81:w*.72);
    const hardwareSide=style==='frame'||style==='bar'||mirrorOffset?1:-1;
    // All zipper teeth and stitches intersect the same sewn edges.
    const edges=frameZipper&&perimeter.map(([x,y],i)=>{
      const next=perimeter[(i+1)%perimeter.length];
      const dx=next[0]-x,dy=next[1]-y,ax=x-center[0],ay=y-center[1];
      return {ax,ay,dx,dy,cross:ax*dy-ay*dx};
    });
    const at=(x,y,lift=1)=>{
      if(!frameZipper)return toPoint([x,y],hardwareSide*(d*(.51+.075*fullness)+lift));
      const vx=x-center[0],vy=y-center[1];
      let edgeDistance=Infinity;
      for(let i=0;i<edges.length;i++){
        const edge=edges[i],den=vx*edge.dy-vy*edge.dx;
        if(Math.abs(den)<1e-8)continue;
        const u=(edge.ax*vy-edge.ay*vx)/den;
        if(u<0||u>1)continue;
        const t=edge.cross/den;
        if(t>0)edgeDistance=Math.min(t,edgeDistance);
      }
      const inset=clamp(1-1/edgeDistance,0,1);
      return toPoint([x,y],hardwareSide*(panelDepth(x,y,inset)+lift));
    };
    if(closure==='zip'){
      if(frameZipper){
        const segments=Math.max(1,Math.ceil((end-start)/7));
        const stations=Array.from({length:segments+1},(_,i)=>start+(end-start)*i/segments);
        const facing=(lower,upper,lift,tint)=>{
          for(let i=1;i<stations.length;i++){
            const a=stations[i-1],b=stations[i];
            face([at(a,topY+lower,lift),at(b,topY+lower,lift),at(b,topY+upper,lift),at(a,topY+upper,lift)],
              mul(across,hardwareSide),tint);
          }
        };
        facing(-7,7,1.45,[32,30,36]);
        tube(stations.map(x=>at(x,topY,2)),1.45,[31,29,34],6);
        for(let x=start+3;x<end-3;x+=3.1){
          for(const side of [-1,1]){
            const tooth=x+(side>0?1.55:0);
            bagRod(at(tooth,topY+side*1.9,2.55),at(tooth+.65,topY-side*.35,2.55),.53,[119,114,111],5);
          }
          bagRod(at(x,topY-5.6,2),at(x+1.35,topY-5.6,2),.28,[132,120,119],4);
        }
        if(config.zipShield!=='none'){
          const shield=Math.min(10,frameZipper.shield*.8);
          facing(1.9,shield+1.9,3.5,base.map(c=>Math.round(c*.86)));
          tube(stations.map(x=>at(x,topY+1.9,3.7)),.80,seam,6);
          for(let x=start+3;x<end-3;x+=4){
            bagRod(at(x,topY+shield,3.8),at(x+1.8,topY+shield,3.8),.31,[144,131,130],4);
          }
        }
      }else{
        fixtureRail(at(start,topY),at(end,topY),13,2,[39,36,42]);
      bagRod(at(start,topY),at(end,topY),2,[48,45,51],8);
      for(let x=start+2;x<end-2;x+=3){
        const stagger=Math.round((x-start)/3)%2;
        bagRod(at(x,topY-2.4+stagger),at(x,topY+1.4+stagger),.78,[142,139,132],6);
      }
      }
      const sliderX=end-Math.min(10,(end-start)*.18);
      fixtureRail(at(sliderX-5,topY,3),at(sliderX+5,topY,3),8,4,[101,97,94],true);
      const drop=Math.min(34,panelHeight*.44);
      const pull=[at(sliderX,topY-2),at(sliderX-3,topY-drop*.65),
        at(sliderX-8,topY-drop),at(sliderX-13,topY-drop*.82),at(sliderX-9,topY-3)];
      tube(pull,1.45,[143,124,97],8);
      bagRod(pull[1],pull[3],1.95,[100,86,70],7);
    }else{
      for(const t of [.25,.7]){
        const a=at(start+(end-start)*t,topY-4);
        bagRod(a,add(a,mul(across,hardwareSide*1.5)),4.5,[150,143,121],10);
      }
    }
    const flex=(p,pulse)=>{
      const relative=sub(p,origin);
      const x=dot(relative,xAxis),y=dot(relative,yAxis);
      const hanging=clamp(Math.abs(y-pullEdge)/Math.max(1,panelHeight),0,1);
      const side=dot(relative,across);
      const weight=hanging*hanging*clamp(Math.abs(side)/(d*.36),0,1);
      const movement=pulse*weight*(style==='frame'?1.35:style==='pannier'?2.7:3.4)*(.72+slack*.58);
      return add(p,mul(across,movement));
    };
    if(!instanceRods)for(const surface of result)surface.bagFlex=flex;
    if(style==='bar'){
      const bar=frame.bagBarMount??frame.headTop;
      const mount=frame.bagBarStraps;
      const strapOffset=Math.min(w*.27,(mount?.halfWidth??w/2)*.55);
      const radius=mount?.radius??13;
      for(const offset of [-strapOffset,strapOffset]){
        const anchor=mount?mount.point(offset):add(bar,vec(0,0,offset));
        const bagOffset=anchor[2]-origin[2];
        const rear=toPoint([bagOffset,h/2-4],-d*.35);
        const front=toPoint([bagOffset,h/2-4],-d*.12);
        wrapBagWebbing(front,rear,anchor,vec(0,0,1),radius,15,vec(1,-1));
      }
    }else if(style==='frame'||style==='top'){
      const away=mul(yAxis,style==='frame'?-1:1);
      for(const t of mountStations){
        const x=style==='frame'?profile[0][0]+(profile[1][0]-profile[0][0])*t:w*t;
        const y=style==='frame'?profile[0][1]-9:9;
        const a=toPoint([x,y],d*.43),b=toPoint([x,y],-d*.43);
        const anchor=add(top.a,mul(xAxis,clamp(dot(sub(toPoint([x,0],0),top.a),xAxis),0,space)));
        wrapBagWebbing(a,b,anchor,xAxis,top.r,16,away,config.mountType);
      }
      if(style==='frame'){
        const seat=frame.frameInterfaces?.seatTube??{a:frame.bb,b:frame.seatTop,r:state.tube/2};
        for(const [tube,isRear] of [[seat,true],[frame.downTube,false]]){
          if(!tube?.a||!tube?.b)continue;
          const span=sub(tube.b,tube.a);
          const length=Math.hypot(...span);
          if(length<1)continue;
          const axis=mul(span,1/length);
          // Find the sewn edge at two heights, including on a custom outline.
          for(const fraction of [.31,.73]){
            const y=upper-panelHeight*fraction;
            const crossings=[];
            for(let i=0;i<perimeter.length;i++){
              const [x0,y0]=perimeter[i], [x1,y1]=perimeter[(i+1)%perimeter.length];
              if((y0>y)!==(y1>y))crossings.push(x0+(x1-x0)*(y-y0)/(y1-y0));
            }
            if(!crossings.length)continue;
            const x=isRear?Math.min(...crossings):Math.max(...crossings);
            const edge=[x,y];
            const midpoint=toPoint(edge,0);
            const anchor=add(tube.a,mul(axis,clamp(dot(sub(midpoint,tube.a),axis),0,length)));
            const away=sub(midpoint,anchor);
            wrapBagWebbing(toPoint(edge,d*.495),toPoint(edge,-d*.495),
              anchor,axis,tube.r??state.tube/2,16,away,config.mountType);
          }
        }
      }
    }else if(style==='saddle'){
      const saddle=frame.riderContact?.saddle??frame.mastTop;
      const mast=frame.mastTop??saddle;
      const axis=frame.mastAxis??vec(0,1);
      const post=add(mast,mul(axis,-25));
      wrapBagWebbing(toPoint([w*.83,-h*.39],d*.37),toPoint([w*.83,-h*.39],-d*.37),post,axis,15,19,vec(-1,0));
      for(const side of [-1,1]){
        const rail=add(saddle,vec(-29,-24,side*20));
        const tab=toPoint([w*.70,-h*.12],side*d*.37);
        wrapBagWebbing(tab,add(tab,vec(-14,0)),rail,vec(1,0),5,13,vec(0,-1));
      }
    }else if(style==='fork'){
      const crown=frame.blueprintFork?.crown??frame.headBottom;
      const axis=norm(sub(crown,frame.front));
      const bladePoint=y=>{
        const t=clamp((y-frame.front[1])/(crown[1]-frame.front[1]),.12,.82);
        const p=mix(frame.front,crown,t);
        return add(p,vec(-12*Math.sin(Math.PI*t),0,state.frontOLD/2*(1-t)+(state.frontTire*.5+14)*t));
      };
      for(const y of [-h*.27,-h*.68]){
        const anchor=bladePoint(origin[1]+y);
        wrapBagWebbing(toPoint([w*.26,y],-d*.43),toPoint([w*.71,y],-d*.43),anchor,axis,Math.max(9,state.blade*.48),16,across);
      }
    }else if(style==='pannier'){
      const railZ=mirrorOffset-d/2-3;
      const rail=(x,y=0)=>vec(origin[0]+x,origin[1]+y,railZ);
      bagRod(rail(w*.10,3),rail(w*.86,3),5,[91,98,102],10);
      bagRod(rail(w*.76,3),add(frame.rear,vec(0,0,railZ)),4,[91,98,102],8);
      for(const x of [w*.25,w*.68]){
        wrapBagWebbing(toPoint([x,-20],-d*.44),toPoint([x,-36],-d*.45),rail(x,3),xAxis,5,17,across);
      }
    }
  }finally{meshTarget=previous;}
  if(mirrorOffset){
    const mirroredFabric=new Map();
    result.push(...result.map(surface=>{
      const artwork=surface.artwork&&{...surface.artwork,uv:surface.artwork.uv.map(([u,v])=>[1-u,v])};
      const mirror=([x,y,z])=>vec(x,y,-z);
      const bagMountShadow=surface.bagMountShadow&&{...surface.bagMountShadow,center:mirror(surface.bagMountShadow.center)};
      const bagFlex=surface.bagFlex&&((p,pulse)=>mirror(surface.bagFlex(mirror(p),pulse)));
      if(surface.packFabric&&!mirroredFabric.has(surface.packFabric)){
        mirroredFabric.set(surface.packFabric,{...surface.packFabric,axis:surface.packFabric.axis.map(mirror)});
      }
      return {...surface,fill:surface.fill,artwork,bagMountShadow,bagFlex,packFabric:mirroredFabric.get(surface.packFabric),points:surface.points.map(mirror)};
    }));
  }
  if(style==='bar'||style==='fork')for(const surface of result)surface.steers=true;
  return complete(result);
}

if(!studioBikeFirst)refreshStudioAccount();

const buttonPressAnimations=new WeakMap();
document.addEventListener('click',event=>{
  const button=event.target instanceof Element?event.target.closest('button:enabled'):null;
  if(!button||!event.isTrusted)return;
  buttonPressAnimations.get(button)?.cancel();
  buttonPressAnimations.set(button,button.animate(
    [{filter:'brightness(1.22)'},{filter:'brightness(1)'}],
    {duration:180,easing:'ease-out'}
  ));
},true);

for(const button of document.querySelectorAll('.studio-close')){
  const close=button.onclick;
  if(!close)continue;
  let closing=false;
  button.onclick=event=>{
    if(!event.isTrusted)return close.call(button,event);
    if(closing)return;
    closing=true;
    setTimeout(()=>{
      closing=false;
      if(button.getClientRects().length)close.call(button,event);
    },100);
  };
}
// Send only approved Studio events to the production GA4 stream.
const studioAnalyticsId='G-HBRB0QNL8N';
function connectStudioAnalytics(id){
  const isLive=location.origin==='https://gnice.github.io'&&location.pathname.startsWith('/locklug/');
  if(!isLive||!/^G-[A-Z0-9]+$/.test(id))return;
  window.dataLayer??=[];
  function tag(){window.dataLayer.push(arguments);}
  const page='https://gnice.github.io/locklug/';
  let referrer='';
  try{referrer=new URL(document.referrer).origin;}catch{}
  tag('js',new Date());
  tag('config',id,{
    send_page_view:false,page_location:page,page_referrer:referrer,page_title:'LOCKLUG Studio',
    allow_google_signals:false,allow_ad_personalization_signals:false
  });
  tag('event','page_view',{page_location:page,page_referrer:referrer});
  const script=document.createElement('script');
  script.async=true;
  script.referrerPolicy='strict-origin';
  script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);
  document.head.append(script);

  const tools={
    keepRemix:'keep_bike_remix',copyRemix:'share_bike_remix',
    showRiderGhost:'rider_preview',openRiderFit:'rider_measurements',fitAutopilot:'fit_autopilot',
    explodeTubes:'explode_tubes',explodeView:'fixture_preview',paintShopToggle:'paint_shop',
    motionClearanceToggle:'motion_clearance',motionAutoSweep:'auto_sweep',frameStressToggle:'frame_stress',
    windTunnelToggle:'wind_tunnel',showCutList:'cut_list',showStickerSheet:'sticker_sheet',
    showTubeStep:'step_preview',pinFrameRevision:'compare_revisions',applyMeasuredBike:'frame_reconstruction'
  };
  const exports={
    saveHardtailStep:'assembly_step',savePrecisionBlueprint:'frame_svg',printBlueprintDossier:'blueprint_print',
    printBlueprintTiles:'full_scale_print',saveWorkshopCSV:'workshop_csv',saveBikePhoto:'bike_photo'
  };
  const fieldNames=new Map(Object.entries(groups).flatMap(([group,fields])=>
    fields.map(([key,,,options])=>[key,{group,options:Array.isArray(options)?options:null}])));
  const byControl=new WeakMap();
  for(const [key,controls] of inputs){
    if(fieldNames.has(key))for(const control of controls)byControl.set(control,fieldNames.get(key));
  }
  document.addEventListener('click',event=>{
    if(!event.isTrusted||!(event.target instanceof Element))return;
    const button=event.target.closest('button:enabled');
    if(!button)return;
    if(Object.hasOwn(tools,button.id))tag('event','studio_tool',{studio_feature:tools[button.id]});
    else if(Object.hasOwn(exports,button.id))tag('event','studio_export',{studio_format:exports[button.id]});
    else if(bikePresetButtons.includes(button)&&Object.hasOwn(bikePresets,button.dataset.bike)){
      tag('event','studio_preset',{studio_preset:button.dataset.bike});
    }else if(button.dataset.fixtureDownload==='blueprints'){
      tag('event','studio_tool',{studio_feature:'precision_blueprint'});
    }else if(button.dataset.library==='measure-bike'){
      tag('event','studio_tool',{studio_feature:'measure_existing_frame'});
    }else{
      for(const [mode,{button:finish}] of paintButtons){
        if(button===finish)tag('event','studio_config',{studio_category:'Paint Shop',studio_option:mode});
      }
    }
  },true);
  document.addEventListener('change',event=>{
    if(!event.isTrusted)return;
    const field=byControl.get(event.target);
    if(!field)return;
    const parameters={studio_category:field.group};
    const choice=field.options?.find(([value])=>String(value)===event.target.value);
    if(choice)parameters.studio_option=choice[1];
    tag('event','studio_config',parameters);
  },true);
}
connectStudioAnalytics(studioAnalyticsId);


const studioWorkspaces={
  'bespoke-bags': {element:bagStudioPanel,attribute:'hidden',isOpen:()=>!bagStudioPanel.hidden,
    open:()=>setBagStudioOpen(true),close:()=>setBagStudioOpen(false)},
  'rider-preview': {element:riderGhostButton,attribute:'aria-pressed',isOpen:()=>riderGhostOn,
    open:()=>riderGhostButton.onclick(),close:()=>setRiderGhost(false)},
  'paint-shop': {element:paintShop,attribute:'data-open',isOpen:()=>paintShop.hasAttribute('data-open'),
    open:()=>setPaintShopOpen(true),close:()=>setPaintShopOpen(false)},
  'workshop': {element:$('#closeTubeExplosion'),attribute:'hidden',isOpen:()=>tubesExploded,
    open:()=>$('#explodeTubes').onclick(),close:()=>{
      tubeReveal=null;
      setTubesExploded(false);
      rebuild();
    }}
};
import('./studio/workspace-navigation.mjs').then(({connectWorkspaces})=>
  connectWorkspaces(studioRoot,studioWorkspaces)).then(()=>{
    if(new URLSearchParams(location.search).get('kit')==='1')openCharacterStudio();
  });

function surfacesForKit(kit,pose,mesh=false){
  const previous=riderKit;
  try{
    riderKit=kit;
    riderUpperCache=null;
    return riderMesh(pose,false,false,mesh);
  }finally{
    riderKit=previous;
    riderUpperCache=null;
  }
}
async function openCharacterStudio(){
  if($('#characterStudio[open]'))return;
  stopPreviewOrbit();
  const {openStudio}=await riderModule();
  while(lightingStudio)await new Promise(resolve=>setTimeout(resolve,60));
  if($('#characterStudio[open]'))return;
  openStudio({
    dimensions:riderDimensions(riderFit.measurements),
    cachePortrait:!touchGraphics,
    model:surfacesForKit,
    draw(canvas,surfaces,atlas,yaw,full,detail,dusk,stance,onProject){
      if(!studioGPU)return false;
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width||!height)return false;
      const scale=Math.min(full?(height-60)/(dusk?2040:1930):height/(detail?935:1530),width/(detail?720:870));
      const centerX=width/2,centerY=(height-(full?60:0))/2;
      const pivot=[0,full?901:detail?(height<420?975:1040):1120,0];
      const right=[Math.cos(yaw),0,-Math.sin(yaw)],forward=[Math.sin(yaw),0,Math.cos(yaw)];
      const lens=dusk?3950:0;
      const image=studioGPU.draw({width,height,dpr:Math.max(1.5,devicePixelRatio),
        centerX,centerY,scale,pivot,right,up:[0,1,0],forward,lens,moving:false,portrait:true,dusk,
        models:[{key:'portrait',id:surfaces,stream:true,texture:atlas,level:p=>p,surfaces,opacity:1}]});
      if(!image)return false;
      if(canvas.width!==image.width||canvas.height!==image.height){
        canvas.width=image.width;canvas.height=image.height;
      }
      const ctx=canvas.getContext('2d');
      ctx.clearRect(0,0,canvas.width,canvas.height);
      if(full){
        // Project a soft, elongated contact patch under each actual sole.
        // The two feet have different depths and toe angles in this pose.
        ctx.save();
        ctx.scale(canvas.width/width,canvas.height/height);
        for(const {footPoint} of stance.sides){
          const project=x=>{
            const point=sub(footPoint(x,.002),pivot);
            const factor=scale*(lens?lens/(lens-dot(point,forward)):1);
            return [centerX+dot(point,right)*factor,centerY-point[1]*factor];
          };
          const [x,y]=project(-.021),[a,b]=project(.054);
          ctx.save();
          ctx.translate(x,y);
          ctx.rotate(Math.atan2(b-y,a-x));
          ctx.scale(Math.hypot(a-x,b-y)+scale*95,scale*(lens?49:30));
          const shade=ctx.createRadialGradient(0,0,0,0,0,1);
          shade.addColorStop(0,'#02010afa');
          shade.addColorStop(.39,'#040216c0');
          shade.addColorStop(1,'#04021a00');
          ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.drawImage(image,0,0);
      onProject(point=>{
        const v=sub(point,pivot),depth=dot(v,forward),f=scale*(lens?lens/(lens-depth):1);
        return [centerX+dot(v,right)*f,centerY-v[1]*f,depth];
      });
      return true;
    },
    apply(kit){
      outfitRequest++;
      riderKit=kit;
      riderUpperCache=null;
      if(!riderGhostOn)setRiderGhost(true);
      setRiderGeometry(false);
      setRiderDisplayStyle('fit');
    },
    resume(){
      if(riderGhostOn)showOutfitStrip();
      const url=new URL(location.href);
      url.searchParams.delete('kit');
      if(url.href!==location.href)history.replaceState(history.state,'',url);
      schedule();
    }
  });
}
$('#openCharacter').onclick=openCharacterStudio;
// The game owns its own renderer. Transfer a compact, tab-local snapshot on demand.
async function launchRace(){
  this.disabled=true;
  try{
    const [{capture},studio]=await Promise.all([import('./ride/capture.mjs'),riderModule()]);
    const bike=geometry&&!tubesExploded&&capture(geometry,
      angle=>riderSilhouette(geometry.riderContact,angle,riderFit,0,undefined,0,null,true),
      paint.finish==='raw'?'#babfc8':paint.base);
    const snapshot={bike:bike||null,look:studio.initialKit()};
    sessionStorage.setItem('ll-coast',JSON.stringify(snapshot));
    location.assign(new URL('ride/?studio=1',document.baseURI));
  }catch(err){
    console.warn('Ride setup unavailable',err);
    location.assign(new URL('ride/?stock=1',document.baseURI));
  }finally{this.disabled=false}
}
document.querySelectorAll('.race-launch').forEach(button=>button.addEventListener('click',launchRace));
$('#characterMenu').onclick=()=>{
  setStudioMenu(false,false);
  openCharacterStudio();
};
