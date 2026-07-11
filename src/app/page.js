"use client";

import dynamic from "next/dynamic";

const GameComponent = dynamic(() => import("./game"), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#060415] text-zinc-100 px-4 py-8 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none"></div>
      <div className="flex flex-col items-center gap-3 z-10">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
        <span className="text-xs text-indigo-400 font-semibold tracking-wider uppercase animate-pulse">Cargando Actividad...</span>
      </div>
    </div>
  )
});

export default function Page() {
  return <GameComponent />;
}
