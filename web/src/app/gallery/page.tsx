import type { Metadata } from "next";
import { galleryCategories, photos, reels } from "@/content/media";
import { PageHero } from "@/components/PageHero";
import { Gallery } from "@/components/Gallery";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos and videos of IOS Village & Hotel: the lanes, rooms, pool, food, shops and nights.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero title="Gallery" lede={`${photos.length} photos and ${reels.length} short films from around the village. Tap any of them to open it.`} />
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-6">
        <Gallery photos={photos} reels={reels} categories={galleryCategories} />
      </div>
    </>
  );
}
