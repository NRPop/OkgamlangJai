(function(global){
'use strict';
const SAMPLE=[['Push-up','Chest'],['Dumbbell Row','Back'],['Squat','Legs'],['Dumbbell Press','Shoulders'],['Romanian Deadlift','Legs'],['Plank','Core'],['Biceps Curl','Arms'],['Lunge','Legs']].map(([name,muscle],i)=>({id:'sample-'+(i+1),name,muscle,mode:name==='Plank'?'time':'reps'}));

const LEVELS={unset:'ไม่ระบุ',beginner:'เริ่มต้น',intermediate:'ระดับกลาง',advanced:'ระดับสูง'};
const BODY_PARTS={Chest:'อก',Back:'หลัง',Shoulders:'ไหล่',Arms:'แขน',Core:'แกนกลาง',Legs:'ขา',Hips:'สะโพก / ก้น'};
const EQUIPMENT={dumbbell:'ดัมเบล',barbell:'บาร์เบล',kettlebell:'เคตเทิลเบล',band:'ยางยืด',bench:'ม้านั่ง',mat:'เสื่อ',pullup:'บาร์โหน',cable:'เคเบิล',machine:'เครื่องออกกำลังกาย',other:'อื่น ๆ'};
const TRAINING_SOURCE='https://acsm.org/resistance-training-guidelines-update-2026/';
const ACE_BEGINNER='https://www.acefitness.org/resources/everyone/blog/3714/beginner-strength-training-workout/';
const ACE_UPPER='https://www.acefitness.org/resources/everyone/blog/5241/4-upper-body-movements-for-beginners/';
const ACE_LIBRARY='https://www.acefitness.org/resources/everyone/exercise-library/';
const META={
 'sample-1':{level:'intermediate',primary:['Chest'],secondary:['Arms','Shoulders','Core'],equipment:[],note:'Push-up เต็มรูปแบบต้องคุมลำตัวและรับน้ำหนักตัวส่วนหนึ่ง หากยังไม่พร้อม ลองแบบพิงกำแพงหรือวางเข่า',source:ACE_LIBRARY},
 'sample-2':{level:'beginner',primary:['Back'],secondary:['Arms','Shoulders'],equipment:['dumbbell'],note:'ฝึกดึงแนวนอน เริ่มด้วนน้ำหนักเบาและคุมลำตัว ใช้ที่รองรับมั่นคงได้',source:'https://www.acefitness.org/resources/everyone/exercise-library/126/single-arm-row/'},
 'sample-3':{level:'beginner',primary:['Legs','Hips'],secondary:['Core'],equipment:[],note:'Squat น้ำหนักตัว เน้นการงอสะโพกและเข่าในช่วงที่ควบคุมได้',source:ACE_BEGINNER},
 'sample-4':{level:'beginner',primary:['Shoulders'],secondary:['Arms','Core'],equipment:['dumbbell'],note:'หมายถึง Dumbbell Shoulder Press ใช้น้ำหนักเบาก่อนและควบคุมการยกเหนือศีรษะ',source:ACE_UPPER},
 'sample-5':{level:'intermediate',primary:['Legs','Hips'],secondary:['Back','Core'],equipment:['barbell','dumbbell'],note:'ท่า hip hinge ต้องควบคุมสะโพกและแนวลำตัว ฝึกแพตเทิร์นเปล่าก่อนเพิ่มน้ำหนัก',source:'https://www.acefitness.org/resources/everyone/exercise-library/317/romanian-deadlift/'},
 'sample-6':{level:'intermediate',primary:['Core'],secondary:['Back','Shoulders'],equipment:[],note:'Front plank ต้องรักษาท่าค้างอย่างต่อเนื่อง เริ่มช่วงสั้นหรือใช้เข่าช่วยได้',source:'https://www.acefitness.org/resources/everyone/exercise-library/equipment/no-equipment/?page=2'},
 'sample-7':{level:'beginner',primary:['Arms'],secondary:[],equipment:['dumbbell'],note:'ฝึกงอข้อศอก คุมช่วงการเคลื่อนไหวและไม่เหวี่ยงลำตัว',source:ACE_UPPER},
 'sample-8':{level:'beginner',primary:['Legs','Hips'],secondary:['Core'],equipment:[],note:'Lunge น้ำหนักตัว ต้องทรงตัว เริ่มเดินก้าวสั้นหรือใช้ที่พยุงเมื่อจำเป็น',source:ACE_BEGINNER}
};
const ownKey=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
function newProfileData(id,name){return {id,name,bodyWeight:null,equipment:[],level:'unset',previousLevel:null,focus:[],weak:[],focusWeak:false}}
function validateEquipment(list){
 if(!Array.isArray(list)||list.length>50)throw Error('ข้อมูลอุปกรณ์ไม่ถูกต้อง (สูงสุด 50 รายการ)');
 const seen=new Set();
 return list.map(e=>{
  if(!e||typeof e.id!=='string'||!e.id||e.id.length>120||seen.has(e.id)||!ownKey(EQUIPMENT,e.type)||typeof e.name!=='string'||!e.name.trim()||e.name.length>80||!(e.weightKg==null||(Number.isFinite(e.weightKg)&&e.weightKg>=0&&e.weightKg<=1000&&Math.abs(e.weightKg*10-Math.round(e.weightKg*10))<1e-7)))throw Error('ข้อมูลอุปกรณ์ไม่ถูกต้อง');
  seen.add(e.id);return {id:e.id,type:e.type,name:e.name.trim(),weightKg:e.weightKg??null};
 });
}
function validateAreas(list){if(!Array.isArray(list)||list.length>Object.keys(BODY_PARTS).length||list.some(x=>!ownKey(BODY_PARTS,x)))throw Error('ข้อมูลกล้ามเนื้อที่เน้นไม่ถูกต้อง');return [...new Set(list)]}
function normalizeProfile(p){
 p.equipment=validateEquipment(p.equipment===undefined?[]:p.equipment);
 p.level=p.level===undefined?'unset':p.level;
 if(!ownKey(LEVELS,p.level))throw Error('ระดับการฝึกไม่ถูกต้อง');
 // null = not returning (including legacy profiles); 'unset' = returning but unsure.
 if(p.previousLevel===undefined)p.previousLevel=null;
 if(p.previousLevel!==null&&!ownKey(LEVELS,p.previousLevel))throw Error('กรุณาเลือกระดับก่อนหยุดฝึก');
 p.focus=validateAreas(p.focus===undefined?[]:p.focus);
 p.weak=validateAreas(p.weak===undefined?[]:p.weak);
 p.focusWeak=p.focusWeak===undefined?false:p.focusWeak;
 if(typeof p.focusWeak!=='boolean')throw Error('การตั้งค่าจุดอ่อนไม่ถูกต้อง');
 return p
}
function profileById(db){return db.profiles.find(p=>p.id===db.profileId)}
function exerciseMeta(e){
 const known=META[e.id];
 if(known&&SAMPLE.find(x=>x.id===e.id)?.name===e.name)return known;
 const part=Object.keys(BODY_PARTS).find(k=>k.toLowerCase()===String(e.muscle).toLowerCase()||BODY_PARTS[k]===e.muscle);
 return {level:ownKey(LEVELS,e.level)?e.level:'unset',primary:part?[part]:[],secondary:[],equipment:e.equipmentType==='bodyweight'?[]:ownKey(EQUIPMENT,e.equipmentType)?[e.equipmentType]:null,note:'ท่าที่ผู้ใช้เพิ่มเอง ระดับและอุปกรณ์อิงจากข้อมูลที่ระบุ',source:null};
}
function equipmentOptions(e,p){const m=exerciseMeta(e);return (p.equipment||[]).filter(x=>m.equipment?.includes(x.type))}
function defaultEquipment(e,p){return equipmentOptions(e,p)[0]||null}
function equipmentDefault(e,p){const item=defaultEquipment(e,p);return {weight:item?.weightKg??0,equipmentId:item?.id??null}}
const levelRank={beginner:1,intermediate:2,advanced:3};
function exerciseFit(e,p){
 const m=exerciseMeta(e),matches=equipmentOptions(e,p),owned=matches.length>0,bodyweight=Array.isArray(m.equipment)&&m.equipment.length===0;
 const above=!!(levelRank[p.level]&&levelRank[m.level]&&levelRank[m.level]>levelRank[p.level]);
 const focus=p.focus||[],weak=p.focusWeak?(p.weak||[]):[];
 const primaryFocus=m.primary.filter(x=>focus.includes(x)),primaryWeak=m.primary.filter(x=>weak.includes(x));
 const secondaryFocus=m.secondary.filter(x=>focus.includes(x)||weak.includes(x));
 const emphasis=primaryFocus.length*3+primaryWeak.length*3+secondaryFocus.length;
 // Available equipment first, then bodyweight, then unknown or unavailable.
 // A harder-than-current exercise is moved below suitable available exercises.
 const tier=owned?(above?2:0):bodyweight?(above?3:1):m.equipment===null?4:5;
 return {meta:m,matches,owned,bodyweight,above,primaryFocus,primaryWeak,secondaryFocus,emphasis,tier};
}
function rankExercises(exercises,p){return exercises.map((exercise,index)=>({exercise,index,fit:exerciseFit(exercise,p)})).sort((a,b)=>a.fit.tier-b.fit.tier||b.fit.emphasis-a.fit.emphasis||a.index-b.index).map(x=>x.exercise)}

const uuid=()=>global.crypto?.randomUUID?.()||`id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const dateKey=(time)=>{const d=new Date(time);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function fresh(){let id=uuid();return {version:1,profiles:[newProfileData(id,'โปรไฟล์ของฉัน')],profileId:id,exercises:SAMPLE.map(x=>({...x})),workouts:[],draft:[],plan:[],restSeconds:60,activeId:null};}
function session(db){return db.workouts.find(x=>x.id===db.activeId&&x.profileId===db.profileId&&x.status==='active')||null;}
function start(db,exerciseIds,now=Date.now()) {if(session(db))throw Error('มี workout ที่กำลังทำอยู่');let list=exerciseIds.map(id=>db.exercises.find(x=>x.id===id)).filter(Boolean);if(!list.length)throw Error('เลือกอย่างน้อย 1 ท่า');let workout={id:uuid(),profileId:db.profileId,startedAt:now,endedAt:null,status:'active',exercises:list.map(e=>({id:e.id,name:e.name,mode:e.mode,sets:[]})),restUntil:null};db.workouts.push(workout);db.activeId=workout.id;db.draft=[];db.plan=[];return workout;}
function record(w,index,value,weight,restSeconds,now=Date.now()) {if(w.status!=='active')throw Error('Workout ไม่ได้เปิดอยู่');let e=w.exercises[index];value=Number(value);weight=Number(weight);restSeconds=Number(restSeconds);if(!e||!Number.isInteger(value)||value<1||value>9999||!Number.isFinite(weight)||weight<0||weight>1000||!Number.isInteger(restSeconds)||restSeconds<0||restSeconds>600)throw Error('กรุณาใส่จำนวนและน้ำหนักให้ถูกต้อง');e.sets.push({value,weight,time:now});w.restUntil=restSeconds?now+restSeconds*1000:null;}
function stop(db,status,now=Date.now()){let w=session(db);if(!w)throw Error('ไม่มี workout');if(!['complete','interrupted','delete'].includes(status))throw Error('สถานะไม่ถูกต้อง');if(status==='delete')db.workouts=db.workouts.filter(x=>x.id!==w.id);else{if(w.guided&&status==='interrupted'){w.pausedRemaining=w.phase==='rest'?Math.max(0,(w.restUntil||now)-now):0;w.pausedElapsed=w.phase==='exercise'?Math.max(0,now-w.phaseStartedAt):0;}w.status=status;w.endedAt=now;w.restUntil=null}db.activeId=null;return w;}
function resume(db,id,now=Date.now()){if(session(db))throw Error('จบ workout ปัจจุบันก่อน');let w=db.workouts.find(x=>x.id===id&&x.profileId===db.profileId&&x.status==='interrupted');if(!w)throw Error('ไม่พบ workout ที่พักไว้');w.status='active';w.endedAt=null;w.restUntil=null;if(w.guided){if(w.phase==='rest')w.restUntil=now+(w.pausedRemaining||0);else w.phaseStartedAt=now-(w.pausedElapsed||0);delete w.pausedRemaining;delete w.pausedElapsed;}db.activeId=id;return w;}
function stats(w){return w.exercises.reduce((a,e)=>{for(let s of e.sets){a.sets++;if(e.mode==='time')a.seconds+=s.value;else{a.reps+=s.value;a.volume+=s.value*s.weight;}}return a},{sets:0,reps:0,volume:0,seconds:0});}
function activeFor(db,pid){return db.workouts.find(x=>x.profileId===pid&&x.status==='active')?.id||null;}
function switchProfile(db,id){if(!db.profiles.some(p=>p.id===id))throw Error('Profile ไม่ถูกต้อง');db.profileId=id;db.activeId=activeFor(db,id);db.draft=[];db.plan=[];}
function validate(data){if(!data||data.version!==1||!Array.isArray(data.profiles)||!Array.isArray(data.workouts)||!Array.isArray(data.exercises)||!data.profiles.length)throw Error('ไฟล์ไม่ใช่ Friendly Workout preview backup');if(data.profiles.length>200||data.workouts.length>20000||data.exercises.length>1000)throw Error('ไฟล์ใหญ่เกินขนาดที่รองรับ');let pids=new Set(data.profiles.map(p=>p.id));if(pids.size!==data.profiles.length||!pids.has(data.profileId)||data.profiles.some(p=>typeof p.id!=='string'||typeof p.name!=='string'||!p.name.trim()||p.name.length>80||!(p.bodyWeight==null||(Number.isFinite(p.bodyWeight)&&p.bodyWeight>0&&p.bodyWeight<=500))))throw Error('ข้อมูล Profile ไม่ถูกต้อง');data.profiles.forEach(normalizeProfile);let eids=new Set(data.exercises.map(e=>e.id));if(eids.size!==data.exercises.length||data.exercises.some(e=>typeof e.id!=='string'||typeof e.name!=='string'||e.name.length>120||typeof e.muscle!=='string'||!['reps','time'].includes(e.mode)))throw Error('ข้อมูลท่าไม่ถูกต้อง');let wids=new Set(data.workouts.map(w=>w.id)),activePids=new Set();if(wids.size!==data.workouts.length)throw Error('Workout ซ้ำ');for(let w of data.workouts){if(!pids.has(w.profileId)||!['complete','interrupted','active'].includes(w.status)||!Number.isFinite(w.startedAt)||!Array.isArray(w.exercises)||w.exercises.length>100)throw Error('ข้อมูล workout ไม่ถูกต้อง');if(w.status==='active'){if(activePids.has(w.profileId))throw Error('มี Workout เปิดซ้ำ');activePids.add(w.profileId);}for(let e of w.exercises){if(typeof e.name!=='string'||!['reps','time'].includes(e.mode)||!Array.isArray(e.sets)||e.sets.length>1000||e.sets.some(s=>!Number.isInteger(s.value)||s.value<1||s.value>9999||!Number.isFinite(s.weight)||s.weight<0||s.weight>1000))throw Error('ข้อมูลเซตไม่ถูกต้อง');if(w.guided&&(!validPlanRow({count:e.plannedSets,value:e.targetValue,weight:e.plannedWeight})||e.sets.length>e.plannedSets))throw Error('ข้อมูลแผน Workout ไม่ถูกต้อง');}if(w.guided&&(!['exercise','rest','done'].includes(w.phase)||!Number.isFinite(w.phaseStartedAt)||!Number.isInteger(w.restSeconds)||w.restSeconds<0||w.restSeconds>600||(w.status==='active'&&w.phase==='rest'&&!Number.isFinite(w.restUntil))))throw Error('ข้อมูลตัวจับเวลาไม่ถูกต้อง');if(w.guided&&w.orderMode!=='circuit'){if(w.phase==='exercise'&&w.status!=='complete'){let oldIndex=w.exercises.findIndex(e=>e.sets.length<e.plannedSets);if(nextSet(w)?.index!==oldIndex){if(w.status==='active')w.phaseStartedAt=Date.now();if(w.status==='interrupted')w.pausedElapsed=0;}}w.orderMode='circuit';}}data.activeId=activeFor(data,data.profileId);data.draft=Array.isArray(data.draft)?[...new Set(data.draft.filter(id=>eids.has(id)))]:[];data.plan=Array.isArray(data.plan)?data.plan.filter(p=>p&&eids.has(p.id)&&validPlanRow(p)):[];for(const row of data.plan){if(row.equipmentId!=null&&!equipmentOptions(data.exercises.find(e=>e.id===row.id),profileById(data)).some(x=>x.id===row.equipmentId))row.equipmentId=null;}data.restSeconds=Number.isInteger(data.restSeconds)&&data.restSeconds>=0&&data.restSeconds<=600?data.restSeconds:60;return data;}
function validPlanRow(p){return Number.isInteger(p.count)&&p.count>=1&&p.count<=50&&Number.isInteger(p.value)&&p.value>=1&&p.value<=9999&&Number.isFinite(p.weight)&&p.weight>=0&&p.weight<=1000;}
function confirmPlan(db){let previous=new Map((db.plan||[]).map(p=>[p.id,p]));db.plan=[...new Set(db.draft)].map(id=>db.exercises.find(e=>e.id===id)).filter(Boolean).map(e=>previous.get(e.id)||{id:e.id,count:3,value:e.mode==='time'?30:10,...equipmentDefault(e,profileById(db))});if(!db.plan.length)throw Error('เลือกอย่างน้อย 1 ท่า');return db.plan;}
function movePlan(db,index,delta){let next=index+delta;if(!Number.isInteger(index)||![-1,1].includes(delta)||index<0||next<0||index>=db.plan.length||next>=db.plan.length)return false;[db.plan[index],db.plan[next]]=[db.plan[next],db.plan[index]];db.draft=db.plan.map(p=>p.id);return true;}
function startGuided(db,now=Date.now()){let plan=(db.plan||[]).map(p=>({...p}));if(!plan.length||plan.some(p=>!validPlanRow(p)||!db.exercises.some(e=>e.id===p.id))||new Set(plan.map(p=>p.id)).size!==plan.length)throw Error('ตรวจสอบจำนวนเซต จำนวนครั้ง และน้ำหนัก');let w=start(db,plan.map(p=>p.id),now);w.guided=true;w.orderMode='circuit';w.phase='exercise';w.phaseStartedAt=now;w.restSeconds=db.restSeconds;w.exercises.forEach((e,i)=>{e.plannedSets=plan[i].count;e.targetValue=plan[i].value;e.plannedWeight=plan[i].weight;const item=equipmentOptions(db.exercises.find(x=>x.id===e.id),profileById(db)).find(a=>a.id===plan[i].equipmentId);if(item)e.equipmentName=item.name});return w;}
function nextSet(w){let index=-1,round=Infinity;for(let i=0;i<w.exercises.length;i++){let e=w.exercises[i];if(e.sets.length<e.plannedSets&&e.sets.length<round){index=i;round=e.sets.length;}}if(index<0)return null;let e=w.exercises[index];return {index,exercise:e,set:e.sets.length+1};}
function completeSet(db,value,weight,now=Date.now()){let w=session(db);if(!w?.guided||w.phase!=='exercise')throw Error('ยังไม่ใช่ช่วงออกกำลังกาย');let n=nextSet(w);if(!n)throw Error('Workout ครบแล้ว');record(w,n.index,value,weight,0,now);n.exercise.sets.at(-1).durationSeconds=Math.max(0,Math.floor((now-w.phaseStartedAt)/1000));if(!nextSet(w)){w.phase='done';stop(db,'complete',now);return 'complete';}if(w.restSeconds>0){w.phase='rest';w.phaseStartedAt=now;w.restUntil=now+w.restSeconds*1000;return 'rest';}w.phaseStartedAt=now;return 'exercise';}
function advanceRest(w,now=Date.now(),skip=false){if(!w?.guided||w.status!=='active'||w.phase!=='rest'||(!skip&&now<w.restUntil))return false;w.phaseStartedAt=skip?now:w.restUntil;w.phase='exercise';w.restUntil=null;return true;}
function addRest(w,seconds=15,now=Date.now()){if(!w?.guided||w.status!=='active'||w.phase!=='rest'||now>=w.restUntil)return false;w.restUntil+=seconds*1000;return true;}
let api={LEVELS,BODY_PARTS,EQUIPMENT,TRAINING_SOURCE,ACE_LIBRARY,newProfileData,normalizeProfile,validateEquipment,validateAreas,exerciseMeta,equipmentOptions,equipmentDefault,exerciseFit,rankExercises,validPlanRow,confirmPlan,movePlan,startGuided,nextSet,completeSet,advanceRest,addRest,SAMPLE,uuid,dateKey,fresh,session,start,record,stop,resume,stats,switchProfile,validate};if(typeof module!=='undefined')module.exports=api;else global.FW=api;
})(typeof globalThis!=='undefined'?globalThis:this);
