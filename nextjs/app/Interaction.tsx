"use client";
import {useEffect} from "react";

export default function Interaction() {
  useEffect(() => {
    const menu=document.querySelector<HTMLDetailsElement>(".mobile-menu");
    function close(){if(menu) menu.open=false}
    function navigate(event: MouseEvent){if(event.target instanceof Element && event.target.closest("a")) close()}
    function escape(event: KeyboardEvent){if(event.key==="Escape" && menu?.open){close();menu.querySelector("summary")?.focus()}}
    menu?.addEventListener("click",navigate);
    document.addEventListener("keydown",escape);
    return ()=>{menu?.removeEventListener("click",navigate);document.removeEventListener("keydown",escape)};
  },[]);
  return null;
}
