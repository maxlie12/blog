export const FX_KINDS=["tap","listen","book","word","choice","submit","success","retry","speak","write","review","complete"] as const;
export type FxKind=typeof FX_KINDS[number];
export const FX_THEME:Record<FxKind,{label:string;color:string;accent:string;symbol:string;notes:readonly number[];count:number}> = {
 tap:{label:"",color:"#e9bc82",accent:"#fff1c9",symbol:"·",notes:[81],count:5},
 listen:{label:"Nghe",color:"#7bc8ed",accent:"#e2f5ff",symbol:"♪",notes:[],count:8},
 book:{label:"Mở trang",color:"#edbb74",accent:"#fff1c9",symbol:"✦",notes:[67,72],count:10},
 word:{label:"Khám phá từ",color:"#b7a1ed",accent:"#f1dbff",symbol:"✧",notes:[76,83],count:7},
 choice:{label:"",color:"#a2d6c6",accent:"#eaffea",symbol:"◆",notes:[74],count:5},
 submit:{label:"Kiểm tra",color:"#edbb74",accent:"#fff1c9",symbol:"✓",notes:[67,74],count:9},
 success:{label:"Kết quả tốt",color:"#77c895",accent:"#ffe1a0",symbol:"✦",notes:[72,76,79],count:14},
 retry:{label:"Luyện thêm",color:"#d4a16d",accent:"#ffe0b1",symbol:"↻",notes:[67,64],count:7},
 speak:{label:"Luyện nói",color:"#d2a9f1",accent:"#f8e6ff",symbol:"♪",notes:[],count:8},
 write:{label:"Viết tiếp",color:"#e3b278",accent:"#fff1d8",symbol:"✎",notes:[65,69],count:8},
 review:{label:"Ôn từ",color:"#a9a2eb",accent:"#f8e6ff",symbol:"✧",notes:[69,76],count:8},
 complete:{label:"Hoàn thành",color:"#efc36b",accent:"#fff1bc",symbol:"★",notes:[72,76,79,84],count:18},
};
export function scoreFx(score:number):FxKind{return Number.isFinite(score)&&score>=.8?"success":"retry";}
export function isFxKind(value:unknown):value is FxKind{return typeof value==="string"&&(FX_KINDS as readonly string[]).includes(value);}
export function emitLearningFx(kind:FxKind,anchor?:HTMLElement|null){if(typeof document!=="undefined")document.dispatchEvent(new CustomEvent("pixel-learning-fx",{detail:{kind,anchor}}));}
