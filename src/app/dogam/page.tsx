"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  typeMap,
  getPokemonName,
  statNameMap,
  statColorMap,
  type PokemonDetail,
  type PokemonListItem
} from "@/lib/pokemon";

const POPULAR_TYPES = [
  { key: "all", name: "전체", bg: "bg-slate-100 hover:bg-slate-200 text-slate-800" },
  { key: "normal", name: "노말", bg: "bg-slate-300 hover:bg-slate-400 text-white" },
  { key: "fire", name: "불꽃", bg: "bg-orange-400 hover:bg-orange-500 text-white" },
  { key: "water", name: "물", bg: "bg-blue-400 hover:bg-blue-500 text-white" },
  { key: "grass", name: "풀", bg: "bg-green-400 hover:bg-green-500 text-white" },
  { key: "electric", name: "전기", bg: "bg-yellow-300 hover:bg-yellow-400 text-slate-800" },
  { key: "ice", name: "얼음", bg: "bg-cyan-200 hover:bg-cyan-300 text-slate-800" },
  { key: "fighting", name: "격투", bg: "bg-red-500 hover:bg-red-600 text-white" },
  { key: "poison", name: "독", bg: "bg-purple-400 hover:bg-purple-500 text-white" },
  { key: "ground", name: "땅", bg: "bg-amber-500 hover:bg-amber-600 text-white" },
  { key: "flying", name: "비행", bg: "bg-indigo-200 hover:bg-indigo-300 text-slate-800" },
  { key: "psychic", name: "에스퍼", bg: "bg-pink-400 hover:bg-pink-500 text-white" },
  { key: "bug", name: "벌레", bg: "bg-lime-400 hover:bg-lime-500 text-slate-800" },
  { key: "rock", name: "바위", bg: "bg-stone-400 hover:bg-stone-500 text-white" },
  { key: "ghost", name: "고스트", bg: "bg-violet-600 hover:bg-violet-700 text-white" },
  { key: "dragon", name: "드래곤", bg: "bg-indigo-600 hover:bg-indigo-700 text-white" },
  { key: "steel", name: "강철", bg: "bg-zinc-300 hover:bg-zinc-400 text-white" },
  { key: "fairy", name: "페어리", bg: "bg-rose-200 hover:bg-rose-300 text-slate-800" },
];

export default function Dogam() {
  const [pokemonDetailsList, setPokemonDetailsList] = useState<PokemonDetail[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [activeType, setActiveType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonDetail | null>(null);

  // Cache for full type lists to prevent excessive fetching
  const typeListsCache = useRef<Record<string, PokemonListItem[]>>({});
  
  // Total pages based on 24 per page
  const totalPages = Math.max(1, Math.ceil(totalCount / 24));

  // Main fetch function
  const loadPokemonData = useCallback(async (type: string, page: number) => {
    setLoading(true);
    setError(null);
    try {
      let itemsToFetch: PokemonListItem[] = [];
      
      if (type === "all") {
        // Fetch paginated list directly from PokeAPI (up to Gen 8 / Gen 9 limits or standard)
        // Let's load the first 898 Pokémon (up to Gen 8) to keep it clean and relevant
        const offset = (page - 1) * 24;
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=24&offset=${offset}`);
        if (!res.ok) throw new Error("포켓몬 목록을 불러오지 못했습니다.");
        const data = await res.json();
        
        // PokeAPI total pokemon count is around 1300, but let's cap at 898 for classic species
        const capTotal = Math.min(data.count, 898);
        setTotalCount(capTotal);
        itemsToFetch = data.results;
      } else {
        // Fetch all pokemon of specific type, then slice client-side
        let fullList: PokemonListItem[] = [];
        
        if (typeListsCache.current[type]) {
          fullList = typeListsCache.current[type];
        } else {
          const res = await fetch(`https://pokeapi.co/api/v2/type/${type}`);
          if (!res.ok) throw new Error("타입 데이터를 불러오지 못했습니다.");
          const data = await res.json();
          // Map structure { pokemon: { name, url } }
          fullList = data.pokemon
            .map((p: { pokemon: PokemonListItem }) => p.pokemon)
            // Filter to only include original standard pokemon (exclude special forms above ID 10000)
            .filter((p: PokemonListItem) => {
              const matches = p.url.match(/\/pokemon\/(\d+)\//);
              if (matches) {
                const id = parseInt(matches[1]);
                return id <= 898;
              }
              return false;
            });
          typeListsCache.current[type] = fullList;
        }

        setTotalCount(fullList.length);
        const offset = (page - 1) * 24;
        itemsToFetch = fullList.slice(offset, offset + 24);
      }

      // Fetch details for all 24 items in parallel
      const details = await Promise.all(
        itemsToFetch.map(async (pokemon) => {
          const detailRes = await fetch(pokemon.url);
          if (!detailRes.ok) throw new Error(`${pokemon.name} 상세 데이터를 불러오지 못했습니다.`);
          return detailRes.json();
        })
      );

      // Sort by ID to ensure correct numeric ordering
      details.sort((a, b) => a.id - b.id);
      setPokemonDetailsList(details);
    } catch (err: unknown) {
      console.error(err);
      setError("데이터를 불러오는 중 오류가 발생했습니다. 네트워크 상태를 확인하고 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Trigger loading on page/type changes
  useEffect(() => {
    loadPokemonData(activeType, currentPage);
  }, [activeType, currentPage, loadPokemonData]);

  // Handle Type Filter Change
  const handleTypeChange = (type: string) => {
    setActiveType(type);
    setCurrentPage(1);
  };

  // Pagination Handlers
  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-50 bg-decor-grid select-none flex flex-col justify-between">
      
      {/* Decorative Blur Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-poke-yellow/10 rounded-full bg-decor-circle -z-10" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-poke-blue/10 rounded-full bg-decor-circle -z-10" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto flex justify-between items-center px-6 py-4 md:px-12 z-20 flex-shrink-0">
        <Link href="/" className="flex items-center gap-2 select-none">
          <div className="relative w-8 h-8 flex-shrink-0 animate-bounce" style={{ animationDuration: '3s' }}>
            <svg viewBox="0 0 24 24" className="w-full h-full filter drop-shadow-md">
              <circle cx="12" cy="12" r="10" stroke="#3b4cca" strokeWidth="2.5" fill="white"/>
              <path d="M2 12H22" stroke="#3b4cca" strokeWidth="2.5"/>
              <circle cx="12" cy="12" r="3" stroke="#3b4cca" strokeWidth="2.5" fill="white"/>
              <path d="M2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12" fill="#ff0000" stroke="#3b4cca" strokeWidth="2.5"/>
              <circle cx="12" cy="12" r="1" fill="#3b4cca"/>
            </svg>
          </div>
          <span className="text-xl md:text-2xl font-black text-poke-blue tracking-tight">
            포켓몬 탐험대
          </span>
        </Link>

        <Link
          href="/"
          className="px-4 py-1.5 bg-white text-slate-700 hover:text-poke-blue border border-slate-200 rounded-full text-xs md:text-sm font-bold shadow-sm hover-scale transition-all"
        >
          ← 홈으로 돌아가기
        </Link>
      </header>

      {/* Main Body */}
      <main className="w-full max-w-7xl mx-auto px-6 md:px-12 py-6 flex-1 flex flex-col gap-8 z-10">
        
        {/* Title */}
        <div className="text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
            포켓몬 도감
          </h1>
          <p className="text-sm md:text-base text-slate-500 font-medium mt-1">
            원하는 타입의 포켓몬을 필터링하고 상세한 능력치를 확인해 보세요!
          </p>
        </div>

        {/* 1. Type Filter Buttons */}
        <section className="w-full">
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {POPULAR_TYPES.map((type) => {
              const isActive = activeType === type.key;
              return (
                <button
                  key={type.key}
                  onClick={() => handleTypeChange(type.key)}
                  className={`px-4 py-2 rounded-full text-xs md:text-sm font-bold transition-all hover-scale cursor-pointer ${
                    isActive
                      ? "bg-poke-blue text-white shadow-md shadow-poke-blue/20 ring-2 ring-poke-blue/30 scale-105"
                      : type.bg
                  }`}
                >
                  {type.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Pokemon Cards Grid */}
        <section className="flex-1 min-h-[400px] flex flex-col justify-between">
          {error ? (
            /* Error State */
            <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-3xl border border-slate-200/60 shadow-sm max-w-md mx-auto my-auto text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-500 mb-4 animate-bounce">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-black text-slate-800">오류 발생</h3>
              <p className="text-sm text-slate-500 mt-2 font-medium leading-relaxed">
                {error}
              </p>
              <button
                onClick={() => loadPokemonData(activeType, currentPage)}
                className="mt-6 px-6 py-2 bg-poke-blue text-white rounded-full text-sm font-bold hover:bg-poke-blue-hover hover-scale transition-all cursor-pointer"
              >
                다시 시도하기
              </button>
            </div>
          ) : loading ? (
            /* Loading skeletons state (24 skeletons) */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full">
              {Array.from({ length: 24 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-white border border-slate-100 rounded-3xl p-5 flex flex-col items-center justify-between h-72 shadow-sm animate-pulse"
                >
                  <div className="w-full flex justify-between items-center">
                    <div className="h-5 w-12 bg-slate-200 rounded" />
                    <div className="h-5 w-16 bg-slate-200 rounded-full" />
                  </div>
                  <div className="w-32 h-32 bg-slate-200 rounded-2xl my-3" />
                  <div className="w-2/3 h-6 bg-slate-200 rounded mb-2" />
                </div>
              ))}
            </div>
          ) : pokemonDetailsList.length === 0 ? (
            /* Empty State */
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/60 shadow-sm my-auto">
              <p className="text-slate-400 font-bold text-lg">
                해당 타입의 포켓몬 정보가 존재하지 않습니다.
              </p>
            </div>
          ) : (
            /* Success Cards Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full">
              {pokemonDetailsList.map((pokemon) => {
                const idString = String(pokemon.id).padStart(3, "0");
                const koreanName = getPokemonName(pokemon.id, pokemon.name);
                
                return (
                  <div
                    key={pokemon.id}
                    onClick={() => setSelectedPokemon(pokemon)}
                    className="group bg-white border border-slate-100 rounded-3xl p-5 cursor-pointer flex flex-col justify-between items-center text-center overflow-hidden hover:-translate-y-2 hover:shadow-xl transition-all duration-300 h-72 relative"
                  >
                    {/* ID and Type indicator */}
                    <div className="w-full flex justify-between items-center">
                      <span className="text-slate-400 font-extrabold text-sm tracking-wide">
                        #{idString}
                      </span>
                      {pokemon.types.slice(0, 1).map((t) => {
                        const typeInfo = typeMap[t.type.name] || { name: t.type.name, bg: "bg-gray-400", text: "text-white" };
                        return (
                          <span
                            key={t.type.name}
                            className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${typeInfo.bg} ${typeInfo.text} shadow-sm`}
                          >
                            {typeInfo.name}
                          </span>
                        );
                      })}
                    </div>

                    {/* Image Area */}
                    <div className="relative w-32 h-32 flex items-center justify-center my-2">
                      {/* Sub-hover backdrop radial glow */}
                      <div className="absolute w-24 h-24 bg-slate-100 rounded-full group-hover:scale-110 transition-transform -z-10" />
                      <Image
                        src={pokemon.sprites.other["official-artwork"].front_default || "/vercel.svg"}
                        alt={koreanName}
                        width={120}
                        height={120}
                        className="object-contain transform group-hover:scale-110 transition-transform duration-300 filter drop-shadow-md"
                        priority={pokemon.id <= 24}
                      />
                    </div>

                    {/* Info text */}
                    <div className="w-full pb-1">
                      <h3 className="text-lg font-black text-slate-800 group-hover:text-poke-blue transition-colors">
                        {koreanName}
                      </h3>
                      {/* Secondary type badge if available */}
                      <div className="flex gap-1 justify-center mt-2">
                        {pokemon.types.map((t) => {
                          const typeInfo = typeMap[t.type.name] || { name: t.type.name, bg: "bg-gray-400", text: "text-white" };
                          return (
                            <span
                              key={t.type.name}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${typeInfo.bg} ${typeInfo.text}`}
                            >
                              {typeInfo.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Pagination Controls */}
        {!loading && !error && pokemonDetailsList.length > 0 && (
          <section className="w-full flex justify-center items-center gap-6 mt-8 flex-shrink-0">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow hover-scale cursor-pointer ${
                currentPage === 1
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed hover:scale-100"
                  : "bg-white text-slate-700 hover:text-poke-blue border border-slate-200"
              }`}
            >
              ◀ 이전
            </button>
            <span className="text-slate-600 font-extrabold text-sm">
              페이지 {currentPage} / {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow hover-scale cursor-pointer ${
                currentPage === totalPages
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed hover:scale-100"
                  : "bg-white text-slate-700 hover:text-poke-blue border border-slate-200"
              }`}
            >
              다음 ▶
            </button>
          </section>
        )}

      </main>

      {/* Footer */}
      <footer className="w-full py-4 text-center text-xs text-slate-400 font-medium z-10 flex-shrink-0 mt-8">
        © {new Date().getFullYear()} 포켓몬 탐험대. All Rights Reserved.
      </footer>

      {/* 4. Details Modal Overlay */}
      {selectedPokemon && (() => {
        const idString = String(selectedPokemon.id).padStart(3, "0");
        const koreanName = getPokemonName(selectedPokemon.id, selectedPokemon.name);
        const primaryType = selectedPokemon.types[0]?.type.name || "normal";
        const themeBg = typeMap[primaryType]?.bg || "bg-slate-400";
        const themeText = typeMap[primaryType]?.text || "text-white";

        return (
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
            onClick={() => setSelectedPokemon(null)}
          >
            {/* Modal Box */}
            <div
              className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up transform transition-all flex flex-col relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Colored Header banner */}
              <div className={`p-6 ${themeBg} ${themeText} flex justify-between items-center relative z-10`}>
                <div>
                  <span className="text-xs font-bold opacity-80 tracking-widest block">
                    NO. {idString}
                  </span>
                  <h2 className="text-2xl font-black tracking-tight mt-0.5">
                    {koreanName}
                  </h2>
                </div>
                
                {/* Close Button */}
                <button
                  onClick={() => setSelectedPokemon(null)}
                  className="w-9 h-9 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center text-current font-bold transition-colors cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" fill="none" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 md:p-8 flex flex-col gap-6 max-h-[80vh] overflow-y-auto">
                {/* Artwork and Types */}
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  {/* Artwork Container */}
                  <div className="relative w-44 h-44 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-center p-4 overflow-hidden flex-shrink-0 animate-float" style={{ animationDuration: '5s' }}>
                    <div className="absolute w-36 h-36 bg-slate-100 rounded-full -z-10" />
                    <Image
                      src={selectedPokemon.sprites.other["official-artwork"].front_default || "/vercel.svg"}
                      alt={koreanName}
                      width={160}
                      height={160}
                      className="object-contain filter drop-shadow-md"
                    />
                  </div>

                  {/* Right Side metadata details */}
                  <div className="flex-1 flex flex-col gap-4 text-center sm:text-left w-full">
                    {/* Types Badges */}
                    <div>
                      <h4 className="text-xs text-slate-400 font-extrabold tracking-wider mb-2">TYPE</h4>
                      <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                        {selectedPokemon.types.map((t) => {
                          const typeInfo = typeMap[t.type.name] || { name: t.type.name, bg: "bg-gray-400", text: "text-white" };
                          return (
                            <span
                              key={t.type.name}
                              className={`px-4 py-1 rounded-full text-xs font-black shadow-sm ${typeInfo.bg} ${typeInfo.text}`}
                            >
                              {typeInfo.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Height / Weight grid */}
                    <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-100 rounded-2xl p-4">
                      <div className="text-center border-r border-slate-200">
                        <span className="text-[10px] text-slate-400 font-black block">키 (HEIGHT)</span>
                        <span className="text-base font-extrabold text-slate-700 block mt-1">
                          {(selectedPokemon.height / 10).toFixed(1)} m
                        </span>
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] text-slate-400 font-black block">몸무게 (WEIGHT)</span>
                        <span className="text-base font-extrabold text-slate-700 block mt-1">
                          {(selectedPokemon.weight / 10).toFixed(1)} kg
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Base Stats section */}
                <div>
                  <h3 className="text-sm text-slate-800 font-black border-b border-slate-100 pb-2 mb-4">
                    기본 능력치 (BASE STATS)
                  </h3>
                  <div className="flex flex-col gap-3">
                    {selectedPokemon.stats.map((s) => {
                      const statName = statNameMap[s.stat.name] || s.stat.name;
                      const statColor = statColorMap[s.stat.name] || "bg-slate-400";
                      const percentage = Math.min(100, Math.round((s.base_stat / 150) * 100));

                      return (
                        <div key={s.stat.name} className="flex items-center gap-4 text-xs">
                          {/* Stat label */}
                          <span className="w-16 font-extrabold text-slate-500 text-left">
                            {statName}
                          </span>
                          
                          {/* Stat numeric value */}
                          <span className="w-8 font-black text-slate-700 text-right">
                            {s.base_stat}
                          </span>
                          
                          {/* Stat progress bar */}
                          <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-1000 ${statColor}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
