import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

function getCredentials() {
  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim();
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    throw new Error(
      "Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET in moodify/.env"
    );
  }

  return { clientId, clientSecret };
}

async function getAccessToken() {
  const { clientId, clientSecret } = getCredentials();

  try {
    const response = await axios.post(
      "https://accounts.spotify.com/api/token",
      "grant_type=client_credentials",
      {
        headers: {
          Authorization:
            "Basic " +
            Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    return response.data.access_token;
  } catch (error) {
    const spotifyError = error.response?.data?.error_description ||
      error.response?.data?.error;

    throw new Error(
      spotifyError
        ? `Spotify auth failed: ${spotifyError}`
        : "Spotify auth failed. Check your Client ID and Secret in .env"
    );
  }
}

function moodToGenre(mood) {
  const genres = {
    happy: "pop",
    sad: "acoustic",
    energetic: "workout",
    relaxed: "chill",
    romantic: "love",
    angry: "rock",
    focused: "study",
  };

  return genres[mood.toLowerCase()] || "pop";
}

export default async function getSongsByMood(mood) {
  const token = await getAccessToken();
  const genre = moodToGenre(mood);
  const market = process.env.SPOTIFY_MARKET?.trim() || "US";

  try {
    const res = await axios.get("https://api.spotify.com/v1/search", {
      params: {
        q: `genre:${genre}`,
        type: "track",
        limit: 5,
        market,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    const items = res.data.tracks?.items ?? [];

    return items.map((track) => ({
      name: track.name,
      artists: track.artists[0]?.name ?? "Unknown artist",
      url: track.external_urls.spotify,
    }));
  } catch (error) {
    const spotifyError = error.response?.data?.error?.message;

    throw new Error(
      spotifyError
        ? `Spotify search failed: ${spotifyError}`
        : error.message
    );
  }
}
