export function batteryColor(percent:number):string{
 return percent<=10?"#ef4444":percent<=30?"#f59e42":percent<=70?"#eac54b":"#42c76a";
}
export function batteryLevel(percent:number):number{
 return Number.isFinite(percent)?Math.max(0,Math.min(100,percent)):0;
}
