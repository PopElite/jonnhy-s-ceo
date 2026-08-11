import React from 'react';
import { useGame } from '../../main.jsx';
export function DialogueBox(){const{state,dispatch}=useGame();const d=state.dialogue;return <section className="dialogue"><div className="portrait">{d.portrait}</div><div><b>{d.speaker}</b><p>{d.text}</p><div>{d.choices.map((c,i)=><button key={c} onClick={()=> i?dispatch({type:'PHONE',open:true,app:'market'}):dispatch({type:'DIALOGUE',dialogue:null})}>{c}</button>)}</div></div></section>}
