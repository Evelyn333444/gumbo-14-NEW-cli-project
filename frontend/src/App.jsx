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

    return (
      <div>
        <h1>Moodify</h1>
        <input type="text" placeholder="Enter your mood" value={mood} onChange={(e) => setMood(e.target.value)} />
        <button onClick={fetchSongs}>
          {loading ? "Loading..." : "Get Songs"}
        </button>

        {songs.length === 0 ? (
          <p>No songs yet- enter a mood above!</p>
        ) : (
          songs.map((song, index) =>(
            <div key={index} className="song">
              <strong>{song.name}</strong> - {song.artist}
              <br />
              <a href={song.url} taregt="_blank" rel="noreferrer">
                Listen on Spotify
              </a>
            </div>  
          ))
        )}
      </div>
    )
  }
}