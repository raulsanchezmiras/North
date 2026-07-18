import { searchMusicArtwork } from "./music";

export async function searchArtwork(
  category: string,
  title: string,
) {
  switch (category) {
    case "music":
      return searchMusicArtwork(title);

    default:
      return null;
  }
}