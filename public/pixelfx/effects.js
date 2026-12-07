import * as collect from "./src/fx/pickups/collect-burst.js";
import * as achievement from "./src/fx/ui/achievement.js";
import * as quest from "./src/fx/ui/quest-complete.js";
import * as mana from "./src/fx/arcane/mana-burst.js";
import * as bloom from "./src/fx/nature/healing-bloom.js";
import * as feather from "./src/fx/holy/feather-burst.js";
import * as alert from "./src/fx/ui/exclamation.js";
import * as ripple from "./src/fx/water/ripples.js";

const blue=["#14364b","#235b79","#3688a8","#63b5cf","#8cd7e8","#bceef6","#e2faff","#ffffff"];
export const effects=Object.freeze({
 save:{mod:collect,options:{palette:blue}},
 focus:{mod:mana,options:{palette:blue}},
 doing:{mod:mana,options:{palette:blue}},
 blocked:{mod:alert,options:{}},
 taskDone:{mod:achievement,options:{title:"TASK DONE",text:"SAVED"}},
 complete:{mod:quest,options:{text:"LESSON DONE"}},
 success:{mod:bloom,options:{}},
 reflection:{mod:bloom,options:{}},
 word:{mod:mana,options:{}},
 book:{mod:feather,options:{}},
 speak:{mod:feather,options:{}},
 write:{mod:feather,options:{}},
 review:{mod:collect,options:{}},
 listen:{mod:ripple,options:{},duration:1.5},
});
export const demoKinds=["save","focus","blocked","taskDone","complete","success","book","listen"];
