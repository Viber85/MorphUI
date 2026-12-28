import type {AchievementResult} from "../achievements";
import {Asset} from "./GameArtwork";

export type AchievementSummary=Pick<AchievementResult,"achieved"|"total"|"latest">;

export function RecentAchievements({latest}:Pick<AchievementSummary,"latest">){
 return <>{latest?.slice(0,3).map((item,i)=><div className="morph-latest" key={item.time+":"+item.name+":"+i}>
      {item.image&&<Asset key={item.image} urls={[item.image]} alt=""/>}
      <strong title={item.name}>{item.name}</strong>
      <time>{new Date(item.time*1000).toLocaleDateString()}</time>
     </div>)}</>;
}
