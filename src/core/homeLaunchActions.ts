import type {LibraryGame} from "../steam";
import type {GameDownloadSnapshot} from "../useSteamDownloads";

// Ports keep the launch policy independent of the current UI layout.
// The host still owns all provider/Steam calls and the active install hook.
type LaunchPorts={
 select:(game:LibraryGame)=>void;
 track:(game:LibraryGame)=>void;
 transfer:()=>void;
 launchSelectedExternal:()=>void;
 launchSelectedSteam:()=>void;
 launchExternal:(game:LibraryGame)=>void;
 playSteam:(game:LibraryGame)=>void;
 installSteam:(game:LibraryGame)=>void;
 unavailable:()=>void;
};
type CoverDownloadState=Pick<GameDownloadSnapshot,"transfer"|"installed">;

export function activateHomeCover(game:LibraryGame,data:CoverDownloadState|undefined,active:boolean,ports:LaunchPorts){
 ports.select(game);
 if(!game.provider&&!data?.transfer)ports.track(game);
 if(data?.transfer){if(active)ports.transfer();return;}
 if(active){if(game.provider)ports.launchSelectedExternal();else ports.launchSelectedSteam();return;}
 if(game.provider){ports.launchExternal(game);return;}
 if(data?.installed??game.installed){ports.playSteam({...game,installed:true});return;}
 ports.installSteam(game);
}

export function activateHomePrimary(game:LibraryGame|undefined,hasTransfer:boolean,ports:LaunchPorts){
 if(!game)return;
 if(hasTransfer){ports.transfer();return;}
 if(game.provider){if(!game.providerId){ports.unavailable();return;}ports.launchSelectedExternal();return;}
 ports.track(game);ports.launchSelectedSteam();
}
