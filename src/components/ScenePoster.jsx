export function ScenePoster() {
  return (
    <svg
      className="poster"
      viewBox="0 0 700 484"
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id="metal">
          <stop stopColor="#87b1e3" />
          <stop offset=".05" stopColor="#ffffff" />
          <stop offset=".09" stopColor="#a5c5f4" />
          <stop offset=".37" stopColor="#699be3" />
          <stop offset=".49" stopColor="#eefbff" />
          <stop offset=".52" stopColor="#7d9fd3" />
          <stop offset=".64" stopColor="#4271c5" />
          <stop offset=".93" stopColor="#c2dbff" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="face" x2=".72" y2="1">
          <stop stopColor="#cbeaff" stopOpacity=".67" />
          <stop offset=".25" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset=".54" stopColor="#e9f4ff" stopOpacity=".93" />
          <stop offset=".8" stopColor="#accaff" stopOpacity=".88" />
          <stop offset="1" stopColor="#5586e5" />
        </linearGradient>
        <linearGradient id="cut">
          <stop stopColor="#fff" />
          <stop offset=".25" stopColor="#719ee7" />
          <stop offset=".49" stopColor="white" />
          <stop offset=".71" stopColor="#87a4ed" />
          <stop offset="1" stopColor="#d7f9ff" />
        </linearGradient>
        <linearGradient id="paper" x2=".3" y2="1">
          <stop stopColor="#1338b4" />
          <stop offset=".55" stopColor="#4077ff" />
          <stop offset="1" stopColor="#102e9f" />
        </linearGradient>
        <radialGradient id="light">
          <stop stopColor="currentColor" stopOpacity=".6" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <filter id="blur" x="-60%" y="-100%" width="220%" height="300%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <path
          id="tile"
          d="M105 150 Q82 138 106 126 L326 22 Q350 11 374 22 L594 126 Q618 138 595 150 L375 255 Q350 267 325 255Z"
        />
        <g id="slab">
          <path
            d="M94 138V155 Q94 162 106 168 L325 273 Q350 285 375 273 L594 168 Q606 162 606 155 V138Z"
            fill="url(#metal)"
            stroke="url(#cut)"
          />
          <use href="#tile" y="11" fill="#f6fbff" stroke="url(#cut)" />
          <use
            href="#tile"
            y="6"
            stroke="currentColor"
            strokeWidth="3"
            opacity=".85"
          />
          <use
            href="#tile"
            fill="url(#face)"
            stroke="url(#cut)"
            strokeWidth="2"
          />
          <use
            href="#tile"
            transform="translate(35 14) scale(.9)"
            stroke="#617ebd"
            opacity=".3"
          />
          <path
            d="m131 171 41 20m5 2 6 3m5 2 6 3"
            stroke="#2555aa"
            strokeWidth="4"
          />
          <path
            d="m476 215 57-27"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
        <path id="brackets" d="M-54-79H-106V79H-54 M54-79H106V79H54" />
        <clipPath id="mask">
          <use href="#tile" />
        </clipPath>
      </defs>
      <g stroke="#4776c5" opacity=".36" strokeDasharray="3 7">
        <path d="M20 180 387 5M313 5l367 175M20 320l312 148m36 0 312-148M94 142v190m512-190v190M350 260v200" />
      </g>
      <g stroke="#4577e5" opacity=".8">
        <path d="M38 137h14m-7-7v14m607 184h14m-7-7v14M38 328h14m-7-7v14m607-198h14m-7-7v14" />
      </g>
      <ellipse
        cx="350"
        cy="359"
        rx="294"
        ry="110"
        fill="url(#light)"
        opacity=".43"
      />
      <g id="stack">
        <g transform="translate(0 159)">
          <g id="bottom">
            <use href="#slab" />
            <use
              href="#tile"
              stroke="currentColor"
              filter="url(#blur)"
              strokeWidth="7"
            />
          </g>
        </g>
        <g transform="translate(0 82)">
          <g id="middle">
            <use href="#slab" />
            <use href="#tile" fill="currentColor" opacity=".23" />
            <use href="#tile" stroke="currentColor" strokeWidth="2" />
            <use
              href="#tile"
              stroke="currentColor"
              filter="url(#blur)"
              strokeWidth="10"
            />
            <path
              d="M205 155l125 60q20 9 40 0l125-60"
              stroke="currentColor"
              strokeWidth="3"
            />
          </g>
        </g>
        <g id="top">
          <use href="#slab" />
          <g clipPath="url(#mask)">
            <ellipse
              cx="355"
              cy="130"
              rx="230"
              ry="123"
              fill="url(#light)"
              opacity=".24"
            />
            <path
              d="m90 96 399-95-30 23L60 119Zm33 10L565 0l-6 8L117 114Z"
              fill="white"
              opacity=".48"
            />
            <path
              d="M110 185 610 87"
              stroke="white"
              strokeWidth="40"
              opacity=".27"
            />
          </g>
          <g
            transform="translate(350 131) matrix(.91 .435 -.91 .435 0 0)"
            strokeWidth="22"
            strokeLinecap="square"
          >
            <use
              href="#brackets"
              transform="translate(12 12)"
              stroke="#729ae4"
            />
            <use
              href="#brackets"
              transform="translate(6 6)"
              stroke="url(#metal)"
            />
            <use href="#brackets" stroke="url(#paper)" />
            <g stroke="var(--accent)">
              <path id="tick" d="M-55 9-9 36 40-58" strokeWidth="24" />
              <path
                id="query"
                d="M-37-36C-36-82 43-80 41-38 40-5 0-12 0 15M0 57v1"
              />
              <path id="gap" d="M-40 0H40" strokeDasharray="2 37" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
