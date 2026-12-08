import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type Category = 'flower' | 'accessory';
export type Mutation = 'none' | 'golden' | 'rainbow' | 'bioluminescent';
export type GardenItem = { id:string; garden_id:string; island_index:number; item_type:string; category:Category; color_hex:string; x:number; z:number; rotation_y:number; growth_stage:0|1|2|3; water_count:number; mutation_type:Mutation; reactions_count:number; hearts:number; sparkles:number; contributor_name:string; note:string; created_at:string };
export type GardenState = { items:GardenItem[]; name:string; locked:boolean };

const KEY='shared-bloom-garden-v1';
const now=Date.now();
const seed:GardenItem[] = [
 ['Rose','flower','#df8791',-2.6,-1.6,2,'none','Mia','A tiny rose for new beginnings.'],
 ['Sunflower','flower','#f4c65e',-1.0,-2.5,2,'none','Ari','May your days find the light.'],
 ['Lavender Sprig','flower','#a995c9',1.1,-1.8,1,'none','Noah','A little calm for this corner.'],
 ['Daisy Cluster','flower','#f4d66e',2.4,.4,3,'bioluminescent','Ivy','Keep glowing, even at night.'],
 ['Tulip','flower','#e99aab',-.6,1.4,0,'none','You','Your first little sprout.'],
 ['Koi Pond','accessory','#85b8b0',2.7,2.3,0,'none','Mia','Two koi, endless little circles.'],
 ['Wooden Bench','accessory','#a8784f',-2.8,2.2,0,'none','Ari','A place to pause.'],
 ['Stone Fountain','accessory','#a6aaa3',0,-.2,0,'none','Noah','Listen to the quiet.'],
 ['Garden Lantern','accessory','#f0c77d',-.1,3.0,0,'none','Ivy','For the evenings.']
].map((v,i)=>({id:`seed-${i}`,garden_id:'shared-bloom',island_index:0,item_type:v[0] as string,category:v[1] as Category,color_hex:v[2] as string,x:v[3] as number,z:v[4] as number,rotation_y:0,growth_stage:v[5] as 0|1|2|3,water_count:v[5] as number,mutation_type:v[6] as Mutation,reactions_count:0,hearts:1,sparkles:0,contributor_name:v[7] as string,note:v[8] as string,created_at:new Date(now-(9-i)*3600_000).toISOString()}));

const env = (import.meta as ImportMeta & { env?: Record<string,string|undefined> }).env ?? {};
const supabaseUrl=env.VITE_SUPABASE_URL;
const supabaseAnonKey=env.VITE_SUPABASE_ANON_KEY;
const supabase:SupabaseClient|undefined = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl,supabaseAnonKey,{auth:{persistSession:false},realtime:{params:{eventsPerSecond:5}}}) : undefined;
const remote=!!supabase;
const read=():GardenState=>{try{const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw):{items:seed,name:'My Little Garden',locked:false}}catch{return{items:seed,name:'My Little Garden',locked:false}}};
let state=read(); const listeners=new Set<(s:GardenState)=>void>();
const commit=()=>{localStorage.setItem(KEY,JSON.stringify(state));listeners.forEach(fn=>fn(state));};
const emit=(next:GardenState)=>{state=next;commit()};
const service={
 isRemote:remote,
 async fetchGarden():Promise<GardenState>{
  if(!supabase)return state;
  const [{data:items,error:itemError},{data:garden,error:gardenError}]=await Promise.all([
   supabase.from('garden_items').select('*').eq('garden_id','shared-bloom').order('created_at',{ascending:true}),
   supabase.from('gardens').select('name,locked').eq('id','shared-bloom').maybeSingle()
  ]);
  if(itemError)throw itemError;if(gardenError)throw gardenError;
  let rows=(items??[]) as GardenItem[];
  if(rows.length===0){
   const {data:inserted,error}=await supabase.from('garden_items').insert(seed).select();
   if(error)throw error;
   rows=(inserted??[]) as GardenItem[];
  }
  const next={items:rows,name:garden?.name??'My Little Garden',locked:garden?.locked??false};
  state=next;localStorage.setItem(KEY,JSON.stringify(next));return next;
 },
 async addItem(item:GardenItem){
  if(supabase){const {data,error}=await supabase.from('garden_items').insert(item).select().single();if(error)throw error;return data as GardenItem}
  emit({...state,items:[...state.items,item]});return item;
 },
 async updateItem(id:string,patch:Partial<GardenItem>){
  if(supabase){const {error}=await supabase.from('garden_items').update(patch).eq('id',id);if(error)throw error;return}
  emit({...state,items:state.items.map(i=>i.id===id?{...i,...patch}:i)});
 },
 async deleteItem(id:string){
  if(supabase){const {error}=await supabase.from('garden_items').delete().eq('id',id);if(error)throw error;return}
  emit({...state,items:state.items.filter(i=>i.id!==id)});
 },
 async waterItem(id:string){
  if(supabase){const {error}=await supabase.rpc('water_garden_item',{item_id:id});if(error)throw error;return}
  const i=state.items.find(x=>x.id===id);if(!i)return;const count=i.water_count+1;const stage=(count>=4?3:count>=2?2:count>=1?1:0) as 0|1|2|3;await this.updateItem(id,{water_count:count,growth_stage:stage});
 },
 async addReaction(id:string,type:'heart'|'sparkle'){
  if(supabase){const {error}=await supabase.rpc('react_to_garden_item',{item_id:id,reaction_type:type});if(error)throw error;return}
  const i=state.items.find(x=>x.id===id);if(i)await this.updateItem(id,{hearts:i.hearts+(type==='heart'?1:0),sparkles:i.sparkles+(type==='sparkle'?1:0),reactions_count:i.reactions_count+1});
 },
 async setName(name:string){if(supabase)throw new Error('Garden settings require owner authentication, which is not configured yet.');emit({...state,name})},
 async setLocked(locked:boolean){if(supabase)throw new Error('Garden settings require owner authentication, which is not configured yet.');emit({...state,locked})},
 subscribe(fn:(s:GardenState)=>void){listeners.add(fn);return()=>listeners.delete(fn)},
 subscribePresence(){
  if(!supabase)return()=>{};
  const channel=supabase.channel('shared-bloom-live').on('postgres_changes',{event:'*',schema:'public',table:'garden_items',filter:'garden_id=eq.shared-bloom'},()=>{void this.fetchGarden().then(next=>listeners.forEach(fn=>fn(next))).catch(console.error)}).on('postgres_changes',{event:'*',schema:'public',table:'gardens',filter:'id=eq.shared-bloom'},()=>{void this.fetchGarden().then(next=>listeners.forEach(fn=>fn(next))).catch(console.error)}).subscribe();
  return()=>{void supabase.removeChannel(channel)};
 }
};
export const gardenService=service;
export const makeItem=(type:string,category:Category,color:string,x:number,z:number,name:string,note:string):GardenItem=>{const roll=Math.random();const mutation:Mutation=roll<.08?(['golden','rainbow','bioluminescent'] as Mutation[])[Math.floor(Math.random()*3)]:'none';return{id:crypto.randomUUID(),garden_id:'shared-bloom',island_index:0,item_type:type,category,color_hex:color,x,z,rotation_y:0,growth_stage:0,water_count:0,mutation_type:mutation,reactions_count:0,hearts:0,sparkles:0,contributor_name:name,note,created_at:new Date().toISOString()}};
