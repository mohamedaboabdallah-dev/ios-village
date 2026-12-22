import { useLocation, useSearchParams } from "react-router";
import { galleryCategories, photos, reels, type MediaCategory } from "@/content/media";
import { PageHero } from "@/components/PageHero";
import { Gallery } from "@/components/Gallery";
import { usePageMeta } from "@/lib/meta";

export default function GalleryPage() {
  const [sp] = useSearchParams();
  const { state } = useLocation();
  const section = galleryCategories.find((c) => c.key === sp.get("section"))?.key as MediaCategory | undefined;
  const id = sp.get("photo");
  const focus = id && photos.some((p) => p.id === id) ? { id, from: (state as { flyFrom?: string } | null)?.flyFrom } : undefined;
  usePageMeta("Gallery", "Photos and videos of IOS Village & Hotel: the lanes, rooms, pool, food, shops and nights.");
  return (
    <>
      <PageHero title="Gallery" lede={`${photos.length} photos and ${reels.length} short films from around the village. Tap any of them to open it.`} />
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-6">
        <Gallery key={sp.toString()} photos={photos} reels={reels} categories={galleryCategories} section={section} focus={focus} />
      </div>
    </>
  );
}
