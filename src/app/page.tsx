import Image from "next/image";

export default function Home() {
  return (
    <div className="relative min-h-[100dvh] lg:h-screen flex flex-col justify-between overflow-hidden bg-white bg-decor-grid select-none">
      
      {/* Background Decorative Blur Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[50vw] lg:w-[35vw] h-[50vw] lg:h-[35vw] bg-poke-yellow/20 rounded-full bg-decor-circle -z-10 animate-fade-in" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] lg:w-[35vw] h-[50vw] lg:h-[35vw] bg-poke-blue/15 rounded-full bg-decor-circle -z-10 animate-fade-in" />
      
      {/* Background Decorative SVG Elements */}
      <div className="absolute top-24 left-[10%] text-poke-yellow/10 w-16 h-16 lg:w-24 lg:h-24 rotate-[15deg] -z-10 animate-fade-in select-none pointer-events-none">
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M19 11h-6V3a1 1 0 0 0-1.8-.6l-9 11.5a1 1 0 0 0 .8 1.6h6v8a1 1 0 0 0 1.8.6l9-11.5a1 1 0 0 0-.8-1.6z"/>
        </svg>
      </div>
      <div className="absolute bottom-24 right-[10%] text-poke-blue/10 w-12 h-12 lg:w-20 lg:h-20 rotate-[-12deg] -z-10 animate-fade-in select-none pointer-events-none">
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
        </svg>
      </div>

      {/* 1. Header Area */}
      <header className="w-full max-w-7xl mx-auto flex justify-between items-center px-6 py-4 md:px-12 z-20 flex-shrink-0">
        {/* Site Name & Logo */}
        <div className="flex items-center gap-2 select-none">
          {/* Custom Pokéball SVG Logo */}
          <div className="relative w-8 h-8 md:w-10 md:h-10 flex-shrink-0 animate-bounce" style={{ animationDuration: '3s' }}>
            <svg viewBox="0 0 24 24" className="w-full h-full filter drop-shadow-md" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="#3b4cca" strokeWidth="2.5" fill="white"/>
              <path d="M2 12H22" stroke="#3b4cca" strokeWidth="2.5"/>
              <circle cx="12" cy="12" r="3" stroke="#3b4cca" strokeWidth="2.5" fill="white"/>
              <path d="M2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12" fill="#ff0000" stroke="#3b4cca" strokeWidth="2.5"/>
              <circle cx="12" cy="12" r="1" fill="#3b4cca"/>
            </svg>
          </div>
          <span className="text-xl md:text-2xl font-black text-poke-blue tracking-tight select-none">
            포켓몬 탐험대
          </span>
        </div>

        {/* Header Menu */}
        <nav className="flex items-center gap-3 sm:gap-6 font-bold">
          <a
            id="nav-intro"
            href="#intro"
            className="text-slate-600 hover:text-poke-blue text-sm md:text-base transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[3px] after:bg-poke-blue hover:after:w-full after:transition-all"
          >
            포켓몬 소개
          </a>
          <a
            id="nav-encyclopedia"
            href="#encyclopedia"
            className="hidden sm:inline-block text-slate-600 hover:text-poke-blue text-sm md:text-base transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[3px] after:bg-poke-blue hover:after:w-full after:transition-all"
          >
            포켓몬 도감
          </a>
          <a
            id="nav-start"
            href="#start"
            className="px-4 py-1.5 bg-poke-blue text-white rounded-full text-xs md:text-sm hover:bg-poke-blue-hover hover-scale transition-all shadow-md shadow-poke-blue/10"
          >
            모험 시작
          </a>
        </nav>
      </header>

      {/* Main Body Area */}
      <main className="w-full max-w-7xl mx-auto flex-1 flex flex-col lg:flex-row justify-center lg:justify-between items-center gap-6 lg:gap-12 px-6 md:px-12 pb-8 lg:pb-0 z-10">
        
        {/* 2 & 3. Left Side: Text and Buttons */}
        <section className="flex-1 flex flex-col justify-center text-center lg:text-left items-center lg:items-start max-w-2xl lg:max-w-none animate-fade-in-up">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-800 leading-tight">
            오늘, 어떤{" "}
            <span className="text-poke-blue relative inline-block whitespace-nowrap">
              포켓몬
              <span className="absolute bottom-1 lg:bottom-2 left-0 w-full h-2 lg:h-3 bg-poke-yellow/40 -z-10 rounded-full" />
            </span>
            을<br className="hidden sm:inline" /> 만나 볼래?
          </h1>
          
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-slate-500 font-medium mt-4 md:mt-6 max-w-md lg:max-w-lg leading-relaxed">
            서로 다른 모습과 특별한 능력을 가진 포켓몬을 만나 보세요. 새로운 포켓몬과 함께 신나는 모험을 시작해요!
          </p>
          
          {/* Action Buttons */}
          <div className="flex flex-row items-center gap-3 sm:gap-4 mt-6 md:mt-8 w-full justify-center lg:justify-start">
            <button
              id="btn-meet"
              className="px-6 py-3 bg-poke-yellow text-slate-800 font-black text-sm md:text-base rounded-full shadow-lg shadow-poke-yellow/30 hover:bg-poke-yellow-hover hover-scale transition-all cursor-pointer border-2 border-poke-yellow"
            >
              포켓몬 만나기
            </button>
            <button
              id="btn-learn"
              className="px-6 py-3 bg-white text-poke-blue border-2 border-poke-blue font-black text-sm md:text-base rounded-full hover:bg-slate-50 hover-scale transition-all cursor-pointer"
            >
              포켓몬 알아보기
            </button>
          </div>
        </section>

        {/* 4. Right Side: Representative Pokémon Image */}
        <section className="w-full lg:flex-1 max-w-[280px] sm:max-w-[340px] lg:max-w-[480px] flex items-center justify-center relative mt-4 lg:mt-0 select-none">
          {/* Decorative Backdrop Circles */}
          <div className="absolute w-[240px] h-[240px] md:w-[320px] md:h-[320px] bg-poke-yellow/20 rounded-full blur-3xl -z-10" />
          <div className="absolute w-[180px] h-[180px] md:w-[240px] md:h-[240px] bg-poke-blue/10 rounded-full blur-2xl -z-10 translate-x-8 translate-y-4" />
          
          {/* Floating Small Elements around Image */}
          <div className="absolute top-0 right-4 text-poke-yellow w-8 h-8 fill-current drop-shadow animate-bounce" style={{ animationDuration: '4s' }}>
            <svg viewBox="0 0 24 24" className="w-full h-full">
              <path d="M19 11h-6V3a1 1 0 0 0-1.8-.6l-9 11.5a1 1 0 0 0 .8 1.6h6v8a1 1 0 0 0 1.8.6l9-11.5a1 1 0 0 0-.8-1.6z"/>
            </svg>
          </div>
          <div className="absolute bottom-6 left-2 text-poke-blue w-6 h-6 fill-current opacity-60 animate-pulse">
            <svg viewBox="0 0 24 24" className="w-full h-full">
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
            </svg>
          </div>
          <div className="absolute top-1/2 -left-4 w-3.5 h-3.5 bg-poke-red/35 rounded-full blur-[0.5px] animate-ping" style={{ animationDuration: '3s' }} />

          {/* Floating Image Container */}
          <div className="relative w-full aspect-square flex items-center justify-center animate-float select-none">
            <Image
              id="hero-pokemon-image"
              src="/pokemon_hero.jpg"
              alt="포켓몬 이미지"
              width={480}
              height={480}
              priority
              className="object-contain drop-shadow-[0_20px_35px_rgba(59,76,202,0.18)] rounded-3xl"
            />
          </div>
        </section>

      </main>

      {/* Footer / Bottom Spacing to balance the layout */}
      <footer className="w-full py-4 text-center text-xs text-slate-400 font-medium z-10 flex-shrink-0">
        © {new Date().getFullYear()} 포켓몬 탐험대. All Rights Reserved.
      </footer>
      
    </div>
  );
}
