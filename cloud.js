(function(root){
'use strict';
class Conflict extends Error { constructor(){super('Cloud มีข้อมูลใหม่จากเครื่องอื่น กรุณาสำรองและโหลดข้อมูลล่าสุดก่อน');this.name='Conflict';} }
const clone=x=>JSON.parse(JSON.stringify(x));
function trustworthyConfig(config){
  try{return new URL(config.url).protocol==='https:' && /^[a-z0-9-]+\.supabase\.co$/.test(new URL(config.url).hostname) && /^sb_publishable_/.test(config.publishableKey)}catch{return false}
}
class SyncQueue {
  constructor(transport,onStatus=()=>{}){this.transport=transport;this.onStatus=onStatus;this.revision=null;this.pending=null;this.inFlight=null;this.state='loading';this.closed=false;this.error=null}
  report(state,error=null){this.state=state;this.error=error;this.onStatus(state,error)}
  async load(){if(this.closed)throw Error('Session ปิดแล้ว');const row=await this.transport.load();if(this.closed)throw Error('Session ปิดแล้ว');this.revision=row?.revision??null;this.report('saved');return row?clone(row.state):null;}
  enqueue(state){if(this.closed)throw Error('Session ปิดแล้ว');this.pending=clone(state);if(this.state==='conflict'||this.state==='error'){this.onStatus(this.state,this.error);return;}this.report('pending');this.drain();}
  drain(){if(this.closed||this.inFlight||!this.pending||this.state==='conflict'||this.state==='error')return this.inFlight;let snapshot=this.pending,version=this.revision;this.pending=null;this.report('saving');this.inFlight=(async()=>{try{this.revision=await this.transport.write(snapshot,version);this.report(this.pending?'pending':'saved');}catch(e){if(!this.pending)this.pending=snapshot;this.report(e instanceof Conflict?'conflict':'error',e);}finally{this.inFlight=null;if(this.pending&&!['error','conflict'].includes(this.state)&&!this.closed)this.drain();}})();return this.inFlight;}
  async flush(){while(!this.closed&&(this.pending||this.inFlight)){if(['error','conflict'].includes(this.state))return false;await (this.inFlight||this.drain());}return !this.closed&&!this.pending&&!this.inFlight;}
  retry(){if(this.state!=='error')return;this.report('pending');this.drain();}
  dispose(){this.closed=true;this.pending=null;}
  get dirty(){return !!this.pending||!!this.inFlight;}
}
function transport(client,userId){
  return {
    async load(){const {data,error}=await client.from('fitness_state').select('state,revision').eq('user_id',userId).maybeSingle();if(error)throw Error(error.message);return data??null},
    async write(state,rev){if(new TextEncoder().encode(JSON.stringify(state)).length>4*1024*1024)throw Error('ข้อมูลเกิน 4 MB กรุณาสำรองออกเป็น JSON');
      const patch={state,revision:(rev??0)+1,updated_at:new Date().toISOString()};
      let request=rev===null?client.from('fitness_state').insert({...patch,user_id:userId}):client.from('fitness_state').update(patch).eq('user_id',userId).eq('revision',rev);
      const {data,error}=await request.select('revision').maybeSingle();if(error&&error.code==='23505')throw new Conflict();if(error)throw Error(error.message);if(!data)throw new Conflict();return data.revision;
    }
  }
}
const api={SyncQueue,Conflict,transport,trustworthyConfig};if(typeof module!=='undefined')module.exports=api;else root.FitnessCloud=api;
})(typeof globalThis!=='undefined'?globalThis:this);
