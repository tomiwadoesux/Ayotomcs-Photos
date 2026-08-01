// A stand-in multi-image entry, present only when running `next dev`.
//
// The carousel only appears on entries holding more than one image, and every
// entry in Sanity predates that field — so without this there would be nothing
// to look at until someone uploads a second image in the Studio. It borrows two
// real photos from the feed, which means real proportions, real EXIF and a real
// track rather than placeholder rectangles that lie about how the layout
// behaves. A production build drops it before it ever reaches the page.

export const DEV_TEST_ID = "dev-test-carousel";

export function withDevTestEntry(feed) {
  if (process.env.NODE_ENV === "production") return feed;
  if (!feed || feed.length < 2) return feed;

  const [first, second] = feed;
  const images = [...(first.images || []), ...(second.images || [])].slice(0, 2);
  if (images.length < 2) return feed;

  const testEntry = {
    ...first,
    id: DEV_TEST_ID,
    slug: DEV_TEST_ID,
    title: "TEST ENTRY — two images",
    location: "Dev only — not in Sanity, hidden in production",
    images,
    // SearchModal and link previews still read the flat top-level src.
    src: images[0].src,
    width: images[0].width,
    height: images[0].height,
  };

  return [testEntry, ...feed];
}
