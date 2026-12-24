import { useLayoutEffect, useRef } from "react";
import { NavLink, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { Brain } from "@/brain/Brain";
import { Dino } from "@/components/Dino";
import { Rail } from "@/components/Rail";
import { Tools } from "@/components/Tools";
import { control } from "@/brain/control";

const TABS = [["/", "Home"], ["/work", "Work"], ["/experience", "Experience"], ["/blog", "Blog"], ["/contact", "Contact"]];

export const Layout = () => {
  const { pathname } = useLocation();
  const shown = useRef(pathname);
  useLayoutEffect(() => {
    control.dive = shown.current !== pathname;
    shown.current = pathname;
    control.page++;
    control.region = -1;
  }, [pathname]);

  return (
    <>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: "instant" }); document.getElementById("main")!.focus({ preventScroll: true }); }}>Skip to content</a>
      <Brain />
      <header className="top">
        <NavLink to="/" className="font-semibold text-paper">Vishwas Tiwari</NavLink>
        <div className="flex items-center gap-6">
          <nav aria-label="Pages" className="tabs">
            {TABS.map(([to, name]) => <NavLink key={to} to={to} end>{name}</NavLink>)}
          </nav>
          <Tools />
        </div>
      </header>
      <main id="main" key={pathname} tabIndex={-1}><Outlet /></main>
      <Rail key={`rail ${pathname}`} />
      <Dino />
      <ScrollRestoration />
    </>
  );
};
