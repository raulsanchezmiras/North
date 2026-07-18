export type ArtworkResult = {
  url: string;
  provider: "spotify";
};

export async function searchMusicArtwork(
  title: string,
): Promise<ArtworkResult | null> {
  console.log("Searching artwork for:", title);

  return null;
}