// A request only owns the profile generation that created it. This also
// distinguishes A -> B -> A from its earlier visit to A.
export function createProfileRequests(){
 let generation=0;
 return {begin:()=>++generation,current:(token:number)=>token===generation,cancel:(token:number)=>{if(token===generation)generation++;}};
}
