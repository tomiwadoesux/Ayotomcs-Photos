import { defineArrayMember, defineField, defineType } from "sanity";
import SongPicker from "../components/SongPicker";

export default defineType({
  name: "photo",
  title: "Photo",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
    }),
    defineField({
      name: "images",
      title: "Images",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: {
            hotspot: true,
            metadata: ["exif", "location"],
          },
        }),
      ],
      options: {
        layout: "grid",
      },
      description:
        "Upload one or more. Two or more turn the entry into a swipeable carousel — the first image leads the feed and is used for link previews.",
      validation: (Rule) =>
        Rule.custom((images, context) => {
          if (images?.length) return true;
          // The 24 entries made before this field existed only have `image`.
          if (context.document?.image) return true;
          return "Add at least one image.";
        }),
    }),

    // Kept so the entries made before `images` existed keep rendering. Stays
    // out of the way on new entries, which have nothing to put in it.
    defineField({
      name: "image",
      title: "Image (original single-image field)",
      type: "image",
      options: {
        hotspot: true,
        metadata: ["exif", "location"],
      },
      description:
        "Left over from before this entry could hold several images. Still used when Images above is empty.",
      hidden: ({ value }) => !value,
    }),

    defineField({
      name: "location",
      title: "Location Name",
      type: "string",
      description: "e.g. Lisbon, Tokyo",
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "string" }],
      options: {
        layout: "tags",
      },
    }),
    defineField({
      name: "device",
      title: "Device / Camera",
      type: "string",
      description: "e.g. iPhone 16 Pro, Sony ZV-E10",
    }),
    defineField({
      name: "date",
      title: "Date Taken",
      type: "datetime",
    }),
    defineField({
      name: "showMusic",
      title: "Show the music I was listening to?",
      type: "boolean",
      initialValue: true,
      description:
        "Turn off to hide the 'was listening to' block on this photo's card.",
      options: {
        layout: "switch",
      },
    }),
    // The chosen track, stored whole.
    //
    // Each image was shot at its own moment, so an entry with several images
    // has several possible answers to "what was playing" — this is where the
    // picked one lands. It holds the resolved track rather than a name to look
    // up again later, which keeps the card working even when the upstream
    // search endpoint is down, and means the feed does no lookup at all for
    // entries that have been decided by hand.
    defineField({
      name: "track",
      title: "Song",
      type: "object",
      components: {
        input: SongPicker,
      },
      description:
        "Pick which of your images' songs this entry should carry.",
      hidden: ({ parent }) => parent?.showMusic === false,
      fields: [
        { name: "title", type: "string", title: "Title" },
        { name: "artists", type: "string", title: "Artists" },
        { name: "album", type: "string", title: "Album" },
        { name: "albumArtUrl", type: "url", title: "Album art" },
        { name: "songUrl", type: "url", title: "Spotify URL" },
        { name: "trackId", type: "string", title: "Spotify track id" },
        {
          name: "lyricsSnippet",
          type: "array",
          of: [{ type: "string" }],
          title: "Lyrics",
        },
      ],
    }),

    defineField({
      name: "song",
      title: "Song (type a name instead)",
      type: "string",
      description:
        "Fallback for when none of the images turned up the right track. Looked up by name at build time — leave empty if you picked a song above.",
      hidden: ({ parent }) => parent?.showMusic === false,
    }),

    // EXIF Overrides (Optional - if we want to manually set them instead of extracting)
    defineField({
      name: "exif",
      title: "EXIF Data (Manual Override)",
      type: "object",
      fields: [
        { name: "focalLength", type: "string", title: "Focal Length" },
        {
          name: "focalLength35mm",
          type: "string",
          title: "Focal Length (35mm)",
        },
        { name: "fStop", type: "string", title: "f-Stop" },
        { name: "shutterSpeed", type: "string", title: "Shutter Speed" },
        { name: "iso", type: "string", title: "ISO" },
      ],
    }),
  ],
  preview: {
    select: {
      title: "title",
      media: "images.0",
      legacyMedia: "image",
      count: "images.length",
    },
    prepare({ title, media, legacyMedia, count }) {
      return {
        title,
        subtitle: count > 1 ? `${count} images` : undefined,
        media: media || legacyMedia,
      };
    },
  },
});
