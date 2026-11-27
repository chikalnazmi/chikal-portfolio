import React from 'react';

/**
 * Expansive wildflower meadow & rolling green hills backdrop.
 * Designed as an understated storybook horizon that preserves text readability.
 */
export function StorybookMeadowHorizon({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="meadowBackHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A8B5A0" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F2EDE4" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="meadowMidHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A8B5A0" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#F8F5EF" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="meadowFrontHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#667761" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#F8F5EF" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Distant Rolling Horizon */}
        <path
          d="M0 145C240 90 480 175 760 128C1040 81 1240 135 1440 105V260H0V145Z"
          fill="url(#meadowBackHill)"
        />

        {/* Mid Rolling Meadow */}
        <path
          d="M0 178C310 132 560 205 890 160C1140 126 1310 170 1440 152V260H0V178Z"
          fill="url(#meadowMidHill)"
        />

        {/* Foreground Soft Slope */}
        <path
          d="M0 212C340 182 690 232 1030 198C1230 178 1360 196 1440 188V260H0V212Z"
          fill="url(#meadowFrontHill)"
        />

        {/* Scattered Wildflower Stems & Tiny Blooms (Natural, Sparse Placement) */}
        <g stroke="#667761" strokeWidth="1" strokeLinecap="round" opacity="0.45">
          <path d="M115 220C114 205 117 192 120 178" />
          <path d="M235 202C236 189 233 176 230 165" />
          <path d="M410 214C412 200 409 188 406 177" />
          <path d="M585 208C583 195 586 182 590 172" />
          <path d="M845 198C847 184 844 172 841 161" />
          <path d="M1020 212C1018 197 1021 185 1025 174" />
          <path d="M1215 196C1217 183 1214 170 1210 160" />
          <path d="M1340 210C1338 196 1341 184 1345 173" />
        </g>

        {/* Tiny Dusty Pink & Ivory Wildflower Blossoms */}
        <g opacity="0.72">
          <circle cx="120" cy="176" r="3.2" fill="#C98291" />
          <circle cx="120" cy="176" r="1.2" fill="#F8F5EF" />

          <circle cx="230" cy="163" r="2.6" fill="#F8F5EF" stroke="#C98291" strokeWidth="0.9" />
          <circle cx="406" cy="175" r="3" fill="#C98291" />
          <circle cx="590" cy="170" r="2.5" fill="#873F50" fillOpacity="0.6" />

          <circle cx="841" cy="159" r="3.2" fill="#C98291" />
          <circle cx="841" cy="159" r="1.1" fill="#F8F5EF" />

          <circle cx="1025" cy="172" r="2.6" fill="#F8F5EF" stroke="#A8B5A0" strokeWidth="1" />
          <circle cx="1210" cy="158" r="3" fill="#C98291" />
          <circle cx="1345" cy="171" r="2.4" fill="#873F50" fillOpacity="0.55" />
        </g>
      </svg>
    </div>
  );
}
