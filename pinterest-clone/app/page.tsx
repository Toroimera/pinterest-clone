"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

// Define what a Pin looks like for TypeScript
interface Pin {
  id: number;
  title: string;
  url: string;
}

export default function Home() {
  // Start with an empty array since data will come from your live database
  const [pins, setPins] = useState<Pin[]>([]);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);

  // FETCH LIVE PINS FROM SUPABASE ON PAGE LOAD
  useEffect(() => {
    async function fetchPins() {
      const { data, error } = await supabase
        .from("pins")
        .select("*")
        .order("id", { ascending: false }); // Newest pins show up first

      if (error) {
        console.error("Error fetching pins:", error.message);
      } else if (data) {
        setPins(data);
      }
    }
    fetchPins();
  }, []);

  // CLOUD STORAGE & DATABASE UPLOAD HANDLER
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);

      // Clean up the file name to use as a dynamic title
      const fileTitle = file.name.substring(0, file.name.lastIndexOf('.'));
      
      // Generate a completely unique file name to avoid cloud overwrites
      const fileExtension = file.name.split('.').pop();
      const uniqueFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExtension}`;

      // A. Upload raw file to your Supabase "pin-images" Bucket
      const { data: storageData, error: storageError } = await supabase.storage
        .from("pin-images")
        .upload(uniqueFileName, file);

      if (storageError) throw storageError;

      // B. Grab the permanent public link to that file
      const { data: urlData } = supabase.storage
        .from("pin-images")
        .getPublicUrl(uniqueFileName);

      const publicImageUrl = urlData.publicUrl;

      // C. Save a text record row to your "pins" Database Table
      const { data: dbData, error: dbError } = await supabase
        .from("pins")
        .insert([{ title: fileTitle, url: publicImageUrl }])
        .select()
        .single();

      if (dbError) throw dbError;

      // D. Instantly append to React state so the UI updates without a manual refresh
      if (dbData) {
        setPins((prevPins) => [dbData, ...prevPins]);
      }

    } catch (error: any) {
      console.error("Upload error details:", error.message);
      alert("Upload failed: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  // 🔍 3. SEARCH FILTER
  const filteredPins = pins.filter((pin) =>
    pin.title?.toLowerCase().includes((search || "").toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white text-black">

      {/* NAV BAR */}
      <div className="p-7 bg-gray-200 flex-nowrap justify-center text-center">

        {/* UPLOAD BUTTON */}
        <label className={`cursor-pointer bg-red-500 text-white font-semibold py-2 px-4 text-sm rounded-full hover:bg-red-600 transition-all w-max shadow-md inline-block duration-200 ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}>
          {uploading ? "Uploading..." : "Upload"}
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleFileChange} 
            disabled={uploading}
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
        {filteredPins.length === 0 ? (
          <div className="text-center text-gray-400 mt-12">No pins found. Try uploading your first one!</div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
            {filteredPins.map((i) => (
              <div key={i.id} className="break-inside-avoid bg-gray-50 rounded-2xl overflow-hidden shadow-md relative group cursor-pointer mb-4 border border-gray-100 hover:shadow-xl hover:scale-105 transition-all duration-200">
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
        )}
      </div>

    </div>
  );
}