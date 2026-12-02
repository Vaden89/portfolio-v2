"use client";

import dynamic from "next/dynamic";

export const SolarSystem = dynamic(() => import("./solar-system"), {
  ssr: false,
});
