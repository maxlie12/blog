import type { FxKind } from "./learningFx.ts";
export const CHARACTER_SKILLS={
 knight:{name:"Guardian",travel:"Shield Gate",action:"Guard Pulse",book:"Silver Codex",success:"Valor Crest",color:"#a7d7f0",accent:"#eef9ff",symbol:"◆",shape:"shield",shift:0},
 samurai:{name:"Ronin",travel:"Wind Step",action:"Petal Slash",book:"Quiet Scroll",success:"Spirit Bloom",color:"#e6a1a2",accent:"#ffe0c5",symbol:"✦",shape:"slash",shift:-2},
 witch:{name:"Mage",travel:"Arcane Portal",action:"Rune Spark",book:"Spellbook",success:"Astral Bloom",color:"#bc9af0",accent:"#f4deff",symbol:"✧",shape:"rune",shift:5},
 king:{name:"Sovereign",travel:"Royal Passage",action:"Royal Seal",book:"Royal Archive",success:"Crown of Wisdom",color:"#e7bc60",accent:"#fff3bd",symbol:"♛",shape:"seal",shift:-5},
 farmer:{name:"Gardener",travel:"Green Trail",action:"Seed Spark",book:"Nature Journal",success:"Harvest Bloom",color:"#8fcf91",accent:"#e4f7b9",symbol:"✿",shape:"leaf",shift:2}
} as const;
export type SkillRole=keyof typeof CHARACTER_SKILLS;
export function getCharacterSkill(role:unknown,kind:FxKind,travel=false){
 const r:SkillRole=typeof role==="string"&&Object.hasOwn(CHARACTER_SKILLS,role)?role as SkillRole:"knight";
 const theme=CHARACTER_SKILLS[r];
 const name=travel?theme.travel:kind==="complete"||kind==="success"?theme.success:kind==="book"||kind==="word"?theme.book:theme.action;
 return {...theme,role:r,label:name};
}
export function routeSkill(path:string):FxKind{
 if(path.startsWith("/learning/explore"))return "book";
 if(path.startsWith("/learning/listening"))return "listen";
 if(path.startsWith("/learning/speaking"))return "speak";
 return "tap";
}
