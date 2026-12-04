export type CropIllustrationId =
  "radish" | "lettuce" | "green-onion" | "cucumber" | "tomato" | "carrot";

const LABELS: Record<CropIllustrationId, string> = {
  radish: "Редис",
  lettuce: "Листовой салат",
  "green-onion": "Зелёный лук",
  cucumber: "Огурец",
  tomato: "Томат",
  carrot: "Морковь",
};

export function CropIllustration({ crop }: { crop: CropIllustrationId }) {
  const id = "crop-" + crop;

  return (
    <svg
      viewBox="0 0 112 112"
      className="block h-full w-full"
      data-crop={crop}
      role="img"
      aria-label={LABELS[crop]}
      focusable="false"
    >
      <defs>
        <radialGradient id={id + "-paper"} cx="42%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#F7F2E4" />
          <stop offset="100%" stopColor="#E9E3D0" />
        </radialGradient>
        <linearGradient id={id + "-leaf"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C5D991" />
          <stop offset="100%" stopColor="#5E854C" />
        </linearGradient>
        <linearGradient id={id + "-leaf-light"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DFE9B2" />
          <stop offset="100%" stopColor="#88A95F" />
        </linearGradient>
        <linearGradient id={id + "-leaf-dark"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#91B16B" />
          <stop offset="100%" stopColor="#426B42" />
        </linearGradient>
        <linearGradient id={id + "-radish"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F28C72" />
          <stop offset="58%" stopColor="#DF5D51" />
          <stop offset="100%" stopColor="#B94342" />
        </linearGradient>
        <linearGradient id={id + "-carrot"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFD58D" />
          <stop offset="55%" stopColor="#F1A044" />
          <stop offset="100%" stopColor="#CB7137" />
        </linearGradient>
        <linearGradient id={id + "-cucumber"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A8C978" />
          <stop offset="55%" stopColor="#5D914E" />
          <stop offset="100%" stopColor="#376443" />
        </linearGradient>
        <linearGradient id={id + "-tomato"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFAA82" />
          <stop offset="52%" stopColor="#E76450" />
          <stop offset="100%" stopColor="#B83C40" />
        </linearGradient>
        <linearGradient id={id + "-bulb"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF9E9" />
          <stop offset="100%" stopColor="#CFC7A9" />
        </linearGradient>
      </defs>

      <circle cx="56" cy="55" r="49" fill={"url(#" + id + "-paper)"} />
      <circle cx="56" cy="55" r="48.25" fill="none" stroke="#FFFFFF" strokeOpacity=".62" />
      <ellipse cx="56" cy="96" rx="22" ry="4.3" fill="#554B32" opacity=".14" />

      <g stroke="#4F7047" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
        {crop === "radish" && (
          <>
            <path
              d="M55 56 C43 50 35 40 39 30 C51 31 58 41 59 54Z"
              fill={"url(#" + id + "-leaf-dark)"}
            />
            <path
              d="M57 53 C53 39 56 25 66 20 C74 31 68 45 60 56Z"
              fill={"url(#" + id + "-leaf-light)"}
            />
            <path
              d="M59 54 C66 40 78 35 86 41 C84 53 73 59 61 59Z"
              fill={"url(#" + id + "-leaf)"}
            />
            <path
              d="M57 53 L48 35 M59 52 L65 25 M61 55 L81 43"
              fill="none"
              stroke="#E4EDB9"
              strokeWidth="1.2"
            />
            <path
              d="M47 54 C51 49 67 48 73 55 C77 66 70 81 62 91 C54 82 44 68 47 54Z"
              fill={"url(#" + id + "-radish)"}
              stroke="#A94B42"
            />
            <path
              d="M52 59 C49 68 55 79 61 84"
              fill="none"
              stroke="#FFC0A1"
              strokeWidth="2"
              opacity=".78"
            />
            <path d="M62 88 C62 92 62 96 62 100" fill="none" stroke="#E8DCC6" strokeWidth="2.1" />
          </>
        )}

        {crop === "lettuce" && (
          <>
            <path
              d="M56 91 C43 87 31 77 30 65 C29 55 36 49 46 53 C38 41 44 31 54 36 C57 23 71 23 73 37 C85 31 94 42 85 54 C98 55 98 69 88 78 C78 87 66 91 56 91Z"
              fill={"url(#" + id + "-leaf-dark)"}
            />
            <path
              d="M55 86 C43 78 40 65 47 56 C53 51 58 60 59 71 C61 56 68 46 76 51 C83 58 73 77 61 88Z"
              fill={"url(#" + id + "-leaf-light)"}
            />
            <path
              d="M55 87 C45 82 38 73 41 65 C46 59 53 69 57 79 C53 64 55 49 63 46 C72 49 70 68 62 84 C72 69 82 64 86 71 C86 80 72 88 61 91Z"
              fill={"url(#" + id + "-leaf)"}
            />
            <path
              d="M56 84 C51 71 50 61 51 57 M60 87 C62 73 67 61 71 55 M61 87 C72 76 79 73 84 72"
              fill="none"
              stroke="#E4EDB9"
              strokeWidth="1.25"
            />
          </>
        )}

        {crop === "green-onion" && (
          <>
            <path
              d="M48 82 C44 62 41 39 45 20 C54 37 55 61 54 82Z"
              fill={"url(#" + id + "-leaf-dark)"}
            />
            <path
              d="M55 83 C52 58 54 31 64 13 C70 35 65 62 60 84Z"
              fill={"url(#" + id + "-leaf-light)"}
            />
            <path
              d="M60 83 C65 57 74 35 85 26 C84 49 73 72 65 86Z"
              fill={"url(#" + id + "-leaf)"}
            />
            <path
              d="M52 82 C50 56 49 39 48 27 M58 82 C60 52 62 31 64 20 M63 83 C72 57 78 42 82 32"
              fill="none"
              stroke="#E4EDB9"
              strokeWidth="1.25"
            />
            <path
              d="M43 72 C43 83 48 91 56 94 C64 96 71 90 71 81 C70 74 65 70 57 69 C50 68 45 69 43 72Z"
              fill={"url(#" + id + "-bulb)"}
              stroke="#AAA88D"
            />
            <path
              d="M56 72 C55 80 56 87 58 92 M63 72 C66 79 65 86 62 92"
              fill="none"
              stroke="#D4CCB0"
              strokeWidth="1.2"
            />
            <path d="M51 94 L48 100 M58 94 L58 101 M64 93 L68 99" fill="none" stroke="#B6A789" />
          </>
        )}

        {crop === "cucumber" && (
          <>
            <path
              d="M60 47 C65 34 78 29 88 35 C85 47 75 54 62 54 C59 64 51 71 41 69 C36 63 41 55 49 51Z"
              fill={"url(#" + id + "-leaf)"}
            />
            <path d="M61 49 C72 44 79 40 85 38" fill="none" stroke="#D9E7AE" strokeWidth="1.25" />
            <path
              d="M37 82 C31 78 31 68 37 61 L62 34 C69 27 79 28 83 34 C87 40 84 49 78 55 L53 82 C47 88 41 87 37 82Z"
              fill={"url(#" + id + "-cucumber)"}
              stroke="#3B6541"
            />
            <path d="M40 77 C51 64 67 47 79 35" fill="none" stroke="#C9D99A" strokeWidth="1.8" />
            <path
              d="M46 81 C58 69 69 57 78 47"
              fill="none"
              stroke="#426D46"
              strokeWidth="1.1"
              opacity=".7"
            />
            <path
              d="M47 68 L44 65 M58 56 L55 53 M69 45 L66 42"
              fill="none"
              stroke="#D4E1A5"
              strokeWidth="1"
            />
          </>
        )}

        {crop === "tomato" && (
          <>
            <path
              d="M56 43 C46 38 38 44 34 54 C29 70 40 86 55 89 C70 93 86 81 85 65 C84 50 72 40 62 43Z"
              fill={"url(#" + id + "-tomato)"}
              stroke="#A84942"
            />
            <path
              d="M57 45 C54 38 48 36 43 39 C46 46 50 48 56 48 C51 49 48 54 49 59 C56 57 59 53 59 49 C63 55 69 56 74 52 C72 46 66 44 61 46 C65 40 64 35 60 32 C55 35 55 40 57 45Z"
              fill={"url(#" + id + "-leaf-dark)"}
            />
            <path d="M57 46 L60 35" fill="none" stroke="#DCE8AE" strokeWidth="1.2" />
            <path
              d="M43 55 C38 66 44 77 52 81"
              fill="none"
              stroke="#FFC0A1"
              strokeWidth="1.8"
              opacity=".75"
            />
          </>
        )}

        {crop === "carrot" && (
          <>
            <path
              d="M54 48 C47 35 43 25 47 17 C57 25 60 36 58 48Z"
              fill={"url(#" + id + "-leaf-dark)"}
            />
            <path
              d="M58 48 C56 32 62 18 73 13 C77 28 69 42 61 50Z"
              fill={"url(#" + id + "-leaf-light)"}
            />
            <path
              d="M60 49 C68 34 80 28 88 33 C84 45 73 51 61 53Z"
              fill={"url(#" + id + "-leaf)"}
            />
            <path
              d="M58 47 L50 22 M60 47 L70 18 M61 49 L83 36"
              fill="none"
              stroke="#E4EDB9"
              strokeWidth="1.2"
            />
            <path
              d="M44 48 C50 44 68 44 74 48 C73 63 67 80 59 97 C51 81 45 64 44 48Z"
              fill={"url(#" + id + "-carrot)"}
              stroke="#B96A35"
            />
            <path d="M49 53 C52 67 55 80 59 91" fill="none" stroke="#FFE1A6" strokeWidth="1.8" />
            <path
              d="M69 56 C66 68 63 78 60 84 M47 64 C54 67 62 68 70 66"
              fill="none"
              stroke="#CD783D"
              strokeWidth="1.05"
            />
          </>
        )}
      </g>
    </svg>
  );
}
