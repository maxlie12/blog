export function PixelWave({active,mode="listen"}:{active:boolean;mode?:"listen"|"speak"}){
 return <div className="pixel-wave" data-active={active} data-mode={mode} aria-hidden="true">{Array.from({length:23},(_,i)=><i key={i}/>)}</div>;
}
