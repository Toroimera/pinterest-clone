"use client";
import { useState } from "react";

export default function Home() {
  const initialPins = [
    { id: 1, title: "Cozy Cabin", url: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=500" },
    { id: 2, title: "Ocean Waves", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500" },
    { id: 3, title: "Mountain Peak", url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500" },
    { id: 4, title: "Forest Path", url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500" },
    { id: 5, title: "Desert Dunes", url: "https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=500" },
    { id: 6, title: "City Lights", url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=500" },
    { id: 7, title: "Misty Forest", url: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=500" },
    { id: 8, title: "Golden Hour Desert", url: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=500" },
    { id: 9, title: "Minimalist Staircase", url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=500" },
    { id: 10, title: "Abstract Marble", url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=500" },
    { id: 11, title: "Cozy Espresso", url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500" },
    { id: 12, title: "Tropical Coastline", url: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=500" },
    { id: 13, title: "Cyberpunk Ride", url: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=500" },
    { id: 14, title: "Sleeping Kitten", url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500" },
    { id: 15, title: "Yosemite Valley", url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500" }
  ];

  const [pins, setPins] = useState(initialPins);
  const [search, setSearch] = useState("");

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; // grab files
    
    if (file) {
      // TEMP URL FOR FILES TO SIT
      const localImageUrl = URL.createObjectURL(file);

      const newPin = {
        id: Date.now(),
        title: file.name.split('.')[0],
        url: localImageUrl
      };

      // ADD PINS TO VERY START
       setPins((prevPins) => [newPin, ...prevPins]);
    }
  };

  const filteredPins = pins.filter((pin) =>
    pin.title?.toLowerCase().includes((search || "").toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white text-black">

      {/* NAV BAR */}
      <div className="p-7 bg-gray-200 flex-nowrap justify-center text-center">

        {/* UPLOAD BUTTON */}
        <label className="cursor-pointer bg-red-500 text-white font-semibold py-2 px-4 text-sm rounded-full hover:bg-red-600 transition-all w-max shadow-md inline-block duration-200">
          Upload
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleFileChange} 
            className="hidden" 
          />
        </label>

        {/* SEARCH BAR */}
        <input
          type="text"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="cursor-text focus:outline-none text-center bg-white mx-8 w-1/2 py-2 text-gray-600 rounded-full inline-block hover:bg-gray-100 text-sm transition-all duration-200 shadow-md"
        />

        {/* PROFILE */}
        <label className="cursor-pointer bg-red-500 text-white font-semibold py-2 px-3.5 rounded-full text-sm hover:bg-red-600 transition-all w-max shadow-md inline-block duration-200">
          P
        </label>

      </div>


      {/* THE IMAGES GRID CONTAINER */}
      <div className="p-8 mx-auto max-w-6xl">
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
          {filteredPins.map((i) => (
            <div key={i.id} className="break-inside-avoid bg-gray-50 rounded-2xl overflow-hidden shadow-md relative group cursor-pointer mb-4 border border-gray-100
            hover:shadow-xl hover:scale-105 transition-all duration-200">
              <img 
                src={i.url} 
                alt={i.title} 
                className="w-full h-auto block"
              />
              <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none"></div>

              <div className="p-3 bg-white flex items-center justify-between gap-2">
                <p className="font-bold text-sm text-gray-800 truncate capitalize">
                  {i.title}
                </p>
                <button className="opacity-0 shrink-0 inline-block bg-red-500 text-white py-1 px-2 rounded-full text-xs font-semibold group-hover:opacity-100 hover:bg-red-600 transition-colors duration-200">
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}