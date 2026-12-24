import { useEffect, useState } from "react";

/** A hidden one: type "dino" anywhere and it runs past. */
export const Dino = () => {
  const [logo, setLogo] = useState("");
  useEffect(() => {
    let typed = "";
    const listen = (e: KeyboardEvent) => {
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.("input, textarea")) return;
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === "dino") import("@/brain/logo").then(({ TESTDINO }) => setLogo(TESTDINO));
    };
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);
  if (!logo) return null;
  return (
    <div className="dino-run" aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) setLogo(""); }}>
      <svg viewBox="0 0 663 663"><path d={logo} /></svg>
    </div>
  );
};
