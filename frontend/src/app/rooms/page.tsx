// src/app/rooms/page.tsx
"use client";

import Rooms from "../rooms"; // Assure-toi que le chemin est correct

export default function RoomsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Salons de discussion</h1>
      <Rooms />
    </div>
  );
}