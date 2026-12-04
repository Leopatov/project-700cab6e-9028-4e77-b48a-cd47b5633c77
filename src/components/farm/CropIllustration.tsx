export type CropIllustrationId =
  | "radish" | "lettuce" | "green-onion" | "cucumber" | "tomato" | "carrot";

const BACKDROPS: Record<CropIllustrationId, { light: string; shade: string }> = {
  radish: { light: "#F6E8D8", shade: "#E8D4BD" },
  lettuce: { light: "#EDF0D9", shade: "#D8E2BF" },
  "green-onion": { light: "#E9EEDC", shade: "#D4DFC0" },
  cucumber: { light: "#E5EDDA", shade: "#CFDFC2" },
  tomato: { light: "#F5E4D6", shade: "#EAD0BC" },
  carrot: { light: "#F5E9D4", shade: "#EAD6B8" },
};

export function CropIllustration({ crop }: { crop: CropIllustrationId }) {
  const prefix = "crop-" + crop;
  const backdrop = BACKDROPS[crop];

  return (
    <svg
      viewBox="0 0 112 112"
      className="block h-full w-full"
      data-crop={crop}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={prefix + "-backdrop"} cx="42%" cy="28%" r="78%">
          <stop offset="0%" stopColor={backdrop.light} />
          <stop offset="100%" stopColor={backdrop.shade} />
        </radialGradient>
        <linearGradient id={prefix + "-leaf"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B6D17B" />
          <stop offset="48%" stopColor="#79A653" />
          <stop offset="100%" stopColor="#426D3D" />
        </linearGradient>
        <linearGradient id={prefix + "-leaf-dark"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8EB666" />
          <stop offset="100%" stopColor="#365E37" />
        </linearGradient>
        <linearGradient id={prefix + "-leaf-light"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D0DF91" />
          <stop offset="100%" stopColor="#77A451" />
        </linearGradient>
        <linearGradient id={prefix + "-red"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F58D73" />
          <stop offset="48%" stopColor="#E45B50" />
          <stop offset="100%" stopColor="#B9363B" />
        </linearGradient>
        <linearGradient id={prefix + "-orange"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD17A" />
          <stop offset="48%" stopColor="#F49A3D" />
          <stop offset="100%" stopColor="#C85D2C" />
        </linearGradient>
        <linearGradient id={prefix + "-cucumber"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8EBB63" />
          <stop offset="38%" stopColor="#4F8B49" />
          <stop offset="100%" stopColor="#28583B" />
        </linearGradient>
        <linearGradient id={prefix + "-tomato"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF9A72" />
          <stop offset="44%" stopColor="#E75D4D" />
          <stop offset="100%" stopColor="#B9343B" />
        </linearGradient>
        <linearGradient id={prefix + "-onion"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF0" />
          <stop offset="65%" stopColor="#E9E2C9" />
          <stop offset="100%" stopColor="#C9C4A5" />
        </linearGradient>
      </defs>

      <circle cx="56" cy="55" r="49" fill={"url(#" + prefix + "-backdrop)"} />
      <circle cx="56" cy="55" r="48.25" fill="none" stroke="#FFFFFF" strokeOpacity=".42" />
      <ellipse cx="57" cy="96" rx="25" ry="5.3" fill="#534A31" opacity=".16" />

      {crop === "radish" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M54 52 C43 43 28 40 22 47 C27 60 40 63 54 57Z"
            fill={"url(#" + prefix + "-leaf-dark)"}
            stroke="#42663A"
            strokeWidth=".8"
          />
          <path d="M53 55 C40 52 32 49 26 48" fill="none" stroke="#D3E39A" strokeWidth="1.1" />
          <path
            d="M55 48 C43 35 40 20 48 13 C62 20 64 35 59 50Z"
            fill={"url(#" + prefix + "-leaf)"}
            stroke="#4B713E"
            strokeWidth=".8"
          />
          <path d="M56 47 C53 34 51 25 49 17" fill="none" stroke="#D5E69B" strokeWidth="1.25" />
          <path
            d="M59 47 C58 28 67 15 79 15 C84 30 76 43 62 52Z"
            fill={"url(#" + prefix + "-leaf-light)"}
            stroke="#567943"
            strokeWidth=".8"
          />
          <path d="M61 48 C68 34 73 25 79 19" fill="none" stroke="#E0EAAE" strokeWidth="1.2" />
          <path
            d="M62 50 C72 39 86 37 92 44 C86 57 75 61 62 56Z"
            fill={"url(#" + prefix + "-leaf-dark)"}
            stroke="#42663A"
            strokeWidth=".8"
          />
          <path d="M65 53 C76 47 83 45 89 44" fill="none" stroke="#C9DB8E" strokeWidth="1.1" />
          <path
            d="M57 47 C49 41 49 35 54 29 C60 34 62 40 60 48Z"
            fill={"url(#" + prefix + "-leaf-light)"}
            stroke="#557943"
            strokeWidth=".7"
          />
          <path d="M58 47 L56 34" fill="none" stroke="#E0EAAE" strokeWidth="1" />
          <path
            d="M58 44 C48 44 40 50 39 61 C38 73 48 82 57 85 C59 90 60 96 62 101 C64 94 66 89 69 85 C80 80 87 70 82 58 C78 47 68 42 58 44Z"
            fill={"url(#" + prefix + "-red)"}
            stroke="#9D3A37"
            strokeWidth="1"
          />
          <path
            d="M62 82 C62 88 62 94 62 100"
            fill="none"
            stroke="#F4E9D1"
            strokeWidth="2.2"
            opacity=".9"
          />
          <path
            d="M49 57 C45 64 48 73 55 77"
            fill="none"
            stroke="#FFB09A"
            strokeWidth="1.8"
            opacity=".75"
          />
          <ellipse
            cx="50"
            cy="58"
            rx="3.1"
            ry="7"
            transform="rotate(28 50 58)"
            fill="#FFE0C8"
            opacity=".42"
          />
        </g>
      )}

      {crop === "lettuce" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M56 91 C42 88 28 80 25 67 C22 55 30 45 42 48 C34 34 42 24 53 31 C55 17 70 17 74 31 C86 25 95 35 86 49 C100 50 101 65 91 75 C82 86 68 91 56 91Z"
            fill={"url(#" + prefix + "-leaf-dark)"}
            stroke="#496D3B"
            strokeWidth="1"
          />
          <path
            d="M55 87 C41 79 34 68 38 57 C44 47 55 57 58 71 C58 55 64 39 76 42 C85 48 76 68 63 85Z"
            fill={"url(#" + prefix + "-leaf-light)"}
            stroke="#638446"
            strokeWidth=".9"
          />
          <path
            d="M54 88 C41 86 31 78 34 68 C39 58 50 67 56 78 C49 60 49 46 59 40 C69 38 72 56 64 78 C72 60 84 54 89 63 C92 74 76 86 60 90Z"
            fill={"url(#" + prefix + "-leaf)"}
            stroke="#527740"
            strokeWidth=".9"
          />
          <path
            d="M55 87 C48 71 46 57 49 50 M59 89 C62 71 68 57 72 48 M59 88 C70 75 79 70 86 68"
            fill="none"
            stroke="#D9E7A8"
            strokeWidth="1.4"
            opacity=".85"
          />
          <path
            d="M34 68 C41 70 47 77 53 86 M77 85 C82 78 85 71 86 64"
            fill="none"
            stroke="#315D37"
            strokeWidth="1"
            opacity=".45"
          />
          <path
            d="M56 79 C50 67 54 55 61 52 C70 57 71 71 61 85Z"
            fill="#BBD781"
            stroke="#68894A"
            strokeWidth=".8"
          />
          <path d="M61 81 C61 71 62 63 63 56" fill="none" stroke="#E8F0C0" strokeWidth="1.2" />
          <ellipse
            cx="43"
            cy="56"
            rx="3"
            ry="7"
            transform="rotate(-32 43 56)"
            fill="#E4EDB6"
            opacity=".38"
          />
        </g>
      )}

      {crop === "green-onion" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M47 84 C42 61 36 37 39 17 C49 29 52 53 53 83Z"
            fill={"url(#" + prefix + "-leaf-dark)"}
            stroke="#476C3A"
            strokeWidth=".8"
          />
          <path
            d="M55 84 C53 58 55 30 65 11 C72 34 67 62 61 85Z"
            fill={"url(#" + prefix + "-leaf-light)"}
            stroke="#5C7D3F"
            strokeWidth=".8"
          />
          <path
            d="M62 85 C68 60 76 38 88 27 C88 49 77 72 67 88Z"
            fill={"url(#" + prefix + "-leaf)"}
            stroke="#456C3D"
            strokeWidth=".8"
          />
          <path
            d="M48 82 C44 57 42 39 41 23 M59 82 C61 52 63 31 65 17 M64 83 C74 56 80 43 86 33"
            fill="none"
            stroke="#D9E7A6"
            strokeWidth="1.2"
            opacity=".85"
          />
          <path
            d="M48 82 C47 61 48 47 55 34 C58 53 56 70 54 85Z"
            fill={"url(#" + prefix + "-leaf-light)"}
            stroke="#5C7D3F"
            strokeWidth=".8"
          />
          <path d="M52 79 C52 61 54 49 56 39" fill="none" stroke="#E8F0BC" strokeWidth="1.1" />
          <path
            d="M42 70 C42 82 46 91 54 94 C61 97 70 92 72 82 C72 74 67 69 60 68 C53 68 46 67 42 70Z"
            fill={"url(#" + prefix + "-onion)"}
            stroke="#ACA98B"
            strokeWidth=".9"
          />
          <path
            d="M55 70 C54 79 55 88 58 94 M62 70 C65 78 65 86 62 93"
            fill="none"
            stroke="#C4BE9E"
            strokeWidth="1.1"
          />
          <path
            d="M52 94 C50 99 49 101 47 102 M58 95 C58 100 58 102 57 104 M64 93 C67 98 68 100 70 101"
            fill="none"
            stroke="#B6A889"
            strokeWidth="1"
          />
          <path
            d="M46 78 C43 82 43 86 46 89"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            opacity=".7"
          />
        </g>
      )}

      {crop === "cucumber" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M70 45 C77 32 89 28 97 32 C95 44 85 52 73 53 C72 64 64 72 54 76 C46 81 36 83 30 77 C24 71 29 61 37 55 C49 48 59 45 70 45Z"
            fill={"url(#" + prefix + "-leaf-dark)"}
            stroke="#456B3C"
            strokeWidth=".9"
          />
          <path
            d="M72 48 C81 42 87 38 94 35 M62 57 C69 53 75 49 80 44"
            fill="none"
            stroke="#D5E49B"
            strokeWidth="1.2"
          />
          <path
            d="M25 75 C21 68 25 59 33 53 L72 22 C80 16 91 18 95 25 C99 32 96 41 88 47 L48 78 C39 84 30 82 25 75Z"
            fill={"url(#" + prefix + "-cucumber)"}
            stroke="#28563A"
            strokeWidth="1.1"
          />
          <path
            d="M31 70 C47 57 67 40 87 25"
            fill="none"
            stroke="#B4D27D"
            strokeWidth="2"
            opacity=".85"
          />
          <path
            d="M38 76 C52 64 68 51 84 38"
            fill="none"
            stroke="#315E3D"
            strokeWidth="1.4"
            opacity=".6"
          />
          <path
            d="M47 68 L43 64 M58 59 L54 54 M70 49 L66 44 M81 40 L77 35"
            fill="none"
            stroke="#A8C974"
            strokeWidth="1"
            opacity=".8"
          />
          <g fill="#B9D47F" opacity=".75">
            <circle cx="39" cy="67" r="1" />
            <circle cx="51" cy="57" r="1" />
            <circle cx="61" cy="48" r="1" />
            <circle cx="74" cy="39" r="1" />
            <circle cx="83" cy="29" r=".9" />
            <circle cx="33" cy="74" r=".8" />
            <circle cx="68" cy="57" r=".8" />
            <circle cx="45" cy="75" r=".8" />
          </g>
          <path d="M89 23 C94 18 99 19 101 23" fill="none" stroke="#688A45" strokeWidth="2" />
          <path d="M89 24 C93 20 96 21 97 25" fill="none" stroke="#B4D27D" strokeWidth="1" />
        </g>
      )}

      {crop === "tomato" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M57 35 C48 32 36 38 31 49 C24 65 34 82 48 88 C58 93 73 91 83 82 C96 69 91 48 78 40 C70 35 64 35 57 35Z"
            fill={"url(#" + prefix + "-tomato)"}
            stroke="#A43D3B"
            strokeWidth="1"
          />
          <path
            d="M56 39 C51 52 49 69 55 85 M67 39 C78 53 79 70 70 88"
            fill="none"
            stroke="#C94B43"
            strokeWidth="1.1"
            opacity=".55"
          />
          <path
            d="M58 40 C55 31 48 29 43 31 C46 38 50 41 57 43 C51 40 43 42 40 48 C49 50 55 47 59 42 C60 50 67 53 74 50 C71 43 65 40 60 40 C68 37 72 32 71 27 C64 28 60 32 58 40Z"
            fill={"url(#" + prefix + "-leaf-dark)"}
            stroke="#496D3B"
            strokeWidth=".8"
          />
          <path d="M58 40 C58 34 60 30 64 27" fill="none" stroke="#D0E199" strokeWidth="1.1" />
          <path
            d="M43 48 C37 59 40 73 49 79"
            fill="none"
            stroke="#FFB09A"
            strokeWidth="1.7"
            opacity=".7"
          />
          <ellipse
            cx="43"
            cy="54"
            rx="4"
            ry="10"
            transform="rotate(24 43 54)"
            fill="#FFD4B6"
            opacity=".36"
          />
          <path d="M58 90 C58 94 58 97 57 100" fill="none" stroke="#8A573B" strokeWidth="1.2" />
        </g>
      )}

      {crop === "carrot" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M57 42 C49 29 43 19 47 11 C58 17 62 28 61 43Z"
            fill={"url(#" + prefix + "-leaf-dark)"}
            stroke="#456B3D"
            strokeWidth=".8"
          />
          <path
            d="M59 43 C56 25 63 13 75 9 C79 23 71 36 63 46Z"
            fill={"url(#" + prefix + "-leaf-light)"}
            stroke="#5B7A3F"
            strokeWidth=".8"
          />
          <path
            d="M61 44 C68 27 82 20 92 25 C88 38 76 45 63 48Z"
            fill={"url(#" + prefix + "-leaf)"}
            stroke="#456B3D"
            strokeWidth=".8"
          />
          <path
            d="M57 44 C48 34 35 32 29 39 C36 50 48 52 60 48Z"
            fill={"url(#" + prefix + "-leaf-light)"}
            stroke="#5B7A3F"
            strokeWidth=".8"
          />
          <path
            d="M59 43 C43 27 33 19 34 12 C46 15 57 28 61 43Z"
            fill={"url(#" + prefix + "-leaf-dark)"}
            stroke="#456B3D"
            strokeWidth=".8"
          />
          <path
            d="M60 44 L49 17 M61 44 L72 14 M61 45 L87 28 M58 45 L34 39"
            fill="none"
            stroke="#D6E4A1"
            strokeWidth="1.15"
          />
          <path
            d="M44 43 C49 40 71 40 76 44 C76 58 69 76 62 98 C55 81 45 59 44 43Z"
            fill={"url(#" + prefix + "-orange)"}
            stroke="#B8642E"
            strokeWidth="1"
          />
          <path
            d="M49 48 C50 64 55 80 61 94"
            fill="none"
            stroke="#FFD48A"
            strokeWidth="2"
            opacity=".85"
          />
          <path
            d="M70 51 C67 65 64 76 62 85 M46 58 C52 60 57 61 70 59 M50 70 C56 73 63 74 67 72"
            fill="none"
            stroke="#C86D35"
            strokeWidth="1.1"
            opacity=".8"
          />
          <path d="M44 43 C49 39 70 39 76 44" fill="none" stroke="#E98A3C" strokeWidth="1.2" />
          <path d="M62 97 C61 100 60 102 59 104" fill="none" stroke="#B96838" strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );
}
