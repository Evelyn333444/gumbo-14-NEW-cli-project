import { useState } from 'react'

export default function App(){
  const [mood, setmood] = useState("");
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchSongs(){
    if (!mood) return;

    setLoading(true);

    try {
      const res = await fetch(`http://localhost:3002/api/music?mood=${mood}`);
      const data = await res.json();
      setSongs(data);
    }catch (err) {
      console.log("error fetching songs:", err);
    }

    
  }
}