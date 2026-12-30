/** A real screen of the A Story app in its phone frame (public/app-dec/SOURCES.md). */
export type AppScreenName = "talk" | "call" | "memory" | "home" | "family" | "memories" | "book";

const APP_SCREEN_ALT: Record<AppScreenName, string> = {
  talk: "The A Story app during a call. On the card: “What’s something you remember Rose always doing?”",
  call: "An iPhone with A Story calling. The card reads: “Jamie asked you: What did you teach your children on purpose?” Below it, Not today and Answer.",
  memory: "A memory in the app, “The house with the blue door”, with a photograph, the words Rose said, and In Rose’s voice, Open the player.",
  home: "Jamie’s home screen in the app: Ask Rose, a 42-second answer from Rose, and the next call, today at 10.",
  family: "The Miller family tree in the app, from Henry and Margaret down to Jamie and Sam.",
  memories: "Rose’s memories in the app, listed by chapter.",
  book: "The Book in the app: Rose’s Story, 14 memories in 7 chapters, with Open the book and Email me the PDF.",
};

export default function AppScreen({
  name,
  sizes = "320px",
  priority,
  className,
}: {
  name: AppScreenName;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <img
      className={className}
      src={`/app-dec/${name}-420.webp`}
      srcSet={`/app-dec/${name}-420.webp 420w, /app-dec/${name}-720.webp 720w`}
      sizes={sizes}
      width={972}
      height={2084}
      alt={APP_SCREEN_ALT[name]}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}
