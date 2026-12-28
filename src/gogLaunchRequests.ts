import {callable} from "@decky/api";

export type GogExeCandidate={
  relative:string;label:string;recommended:boolean;score:number;
};
export type GogSteamShortcut={
  app_id:number;relative:string;tool:string|null;ready:boolean;
};
export type GogLaunchInfo={
  ok:boolean;reason?:string;
  status:"not-installed"|"downloaded"|"registered"|"ready";
  automatic?:string|null;preferred_tool?:string;launch_options?:string;install_dir?:string;candidates:GogExeCandidate[];
  shortcut?:GogSteamShortcut|null;
};
export type InstalledGogProtonTool={
  strToolName:string;strDisplayName:string;source:"valve"|"custom";
};
export type InstalledGogProtonReply={
  ok:boolean;reason?:string;tools:InstalledGogProtonTool[];
};
type Reply={ok:boolean;reason?:string;ready?:boolean;app_id?:number};
const getTools=callable<[],InstalledGogProtonReply>("get_gog_proton_tools");
export const getInstalledGogProtonTools=()=>getTools();

const inspect=callable<[string,string],GogLaunchInfo>("inspect_gog_launch");
const register=callable<[string,string,string,string,number],Reply>("register_gog_shortcut");
const finalize=callable<[string,string,number,string],Reply>("finalize_gog_shortcut");

export const inspectGogLaunch=(account:string,product:string,provider:"gog"|"epic"="gog")=>provider==="gog"?inspect(account,product):callable<[string,string],GogLaunchInfo>("inspect_epic_launch")(account,product);
export const registerGogShortcut=(
  account:string,product:string,installDir:string,exeRelative:string,appId:number,provider:"gog"|"epic"="gog"
)=>(provider==="gog"?register:callable<[string,string,string,string,number],Reply>("register_epic_shortcut"))(account,product,installDir,exeRelative,appId);
export const finalizeGogShortcut=(account:string,product:string,appId:number,tool:string,provider:"gog"|"epic"="gog")=>
  (provider==="gog"?finalize:callable<[string,string,number,string],Reply>("finalize_epic_shortcut"))(account,product,appId,tool);
