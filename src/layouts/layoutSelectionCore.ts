// Registry IDs, not arbitrary stored strings, determine the active layout.
export function registeredLayoutId<T extends string>(ids:readonly T[],fallback:T,value:unknown):T {
 return typeof value==="string"&&ids.includes(value as T)?value as T:fallback;
}
export function nextLayoutId<T extends string>(ids:readonly T[],current:T):T {
 return ids[(ids.indexOf(current)+1)%ids.length]??current;
}
