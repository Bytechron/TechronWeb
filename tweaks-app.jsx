/* Bytekron — painel de Tweaks (ilha React sobre página vanilla) */
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "heroLayout": "c",
  "gradient": ["#3b5bff", "#7c3aed", "#c026d3"],
  "grain": true
}/*EDITMODE-END*/;

function lighten(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.round(r + (255 - r) * amt);
  g = Math.round(g + (255 - g) * amt);
  b = Math.round(b + (255 - b) * amt);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  React.useEffect(() => {
    const body = document.body;
    body.setAttribute("data-hero", t.heroLayout);
    body.setAttribute("data-grain", t.grain ? "on" : "off");

    const [c1, c2, c3] = t.gradient;
    const r = document.documentElement.style;
    r.setProperty("--blue", c1);
    r.setProperty("--purple", c2);
    r.setProperty("--magenta", c3);
    r.setProperty("--grad", `linear-gradient(118deg, ${c1} 0%, ${c2} 52%, ${c3} 100%)`);
    r.setProperty("--grad-soft", `linear-gradient(118deg, ${lighten(c1,0.28)} 0%, ${lighten(c2,0.28)} 52%, ${lighten(c3,0.28)} 100%)`);

    // garante que reveals do hero apareçam ao trocar de layout
    document.querySelectorAll("#hero .reveal").forEach((el) => el.classList.add("in"));
  }, [t.heroLayout, t.gradient, t.grain]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Hero" />
      <TweakRadio
        label="Layout"
        value={t.heroLayout}
        options={[
          { value: "a", label: "Split" },
          { value: "b", label: "Centro" },
          { value: "c", label: "Tipo" }
        ]}
        onChange={(v) => setTweak("heroLayout", v)}
      />

      <TweakSection label="Cor" />
      <TweakColor
        label="Gradiente"
        value={t.gradient}
        options={[
          ["#3b5bff", "#7c3aed", "#c026d3"],
          ["#2563eb", "#4f46e5", "#7c3aed"],
          ["#7c3aed", "#c026d3", "#ec4899"]
        ]}
        onChange={(v) => setTweak("gradient", v)}
      />

      <TweakSection label="Acabamento" />
      <TweakToggle
        label="Textura (grão)"
        value={t.grain}
        onChange={(v) => setTweak("grain", v)}
      />
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById("tweaks-root")).render(<App />);
