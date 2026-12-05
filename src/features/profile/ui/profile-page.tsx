"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Pencil } from "lucide-react";
import { useAccount } from "../stores/account-store";
import { useReadingTitles } from "../model/reading-titles";
import { ReadingActivity } from "./reading-activity";
import { ReaderAvatar } from "./reader-avatar";
import { EditProfileDialog } from "./edit-profile-dialog";
import { useActiveLibrary } from "@/features/library/model/use-active-library";
import { useAnnotations } from "@/features/annotations/stores/annotations-store";
import { useVisibleCollections as useCollections } from "@/features/collections/stores/use-visible-collections";
import { useWorkspace } from "@/app-shell/workspace-store";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { BookCover } from "@/features/home/ui/book-cover";
import { isDemoBook, isDemoCollection } from "@/features/library/model/demo-data";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Tabs, TabsItem, TabsPanel } from "@/shared/ui/tabs";

const sections = ["Reading", "Highlights", "Reading activity"] as const;

export function ProfilePage() {
  const { profile } = useAccount();
  const { activeTitle } = useReadingTitles();
  const { books, kind, label, plural } = useActiveLibrary();
  const { annotations } = useAnnotations();
  const { collections } = useCollections();
  const selectBook = useWorkspace((state) => state.revealBook);
  const [editing, setEditing] = useLocalUIState(false);
  const [section, setSection] = useLocalUIState(0);
  const router = useRouter();
  // The profile describes the person's own reading, so demo titles stay out of its counts and lists alike.
  const personal = books.filter((book) => !isDemoBook(book));
  const reading = personal.filter((book) => book.progress > 0 && book.progress < 100);
  const bookIds = new Set(personal.map((book) => book.id));
  const highlights = annotations.filter(
    (note) => note.kind === "highlight" && bookIds.has(note.bookId),
  );
  const ownCollections = collections.filter((collection) => !isDemoCollection(collection) && (collection.kind ?? "books") === kind).length;
  const stats = [
    { label: personal.length === 1 ? (kind === "comics" ? "Comic" : "Book") : label, count: personal.length, href: "/library" },
    { label: "Finished", count: personal.filter((book) => book.progress >= 100).length, href: "/reading-lists?list=completed" },
    { label: highlights.length === 1 ? "Highlight" : "Highlights", count: highlights.length, href: "/annotations" },
    { label: ownCollections === 1 ? "Collection" : "Collections", count: ownCollections, href: "/collections" },
  ];

  return (
    <main aria-label="Profile" className="px-4 py-6 sm:px-8 sm:py-8">
      <Card className="mx-auto w-full max-w-[760px] gap-0 border border-border/70 py-0 shadow-none ring-0">
        <div className="relative h-40 bg-secondary sm:h-52">
          {profile.banner && <Image
            src={profile.banner}
            alt="Profile banner"
            fill
            priority
            sizes="(max-width: 800px) 100vw, 760px"
            className="object-cover object-[center_48%]"
            unoptimized={profile.banner.startsWith("data:")}
          />}
        </div>
        <CardContent className="px-5 pb-6 sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div className="relative -mt-12 rounded-full ring-[6px] ring-card">
              <ReaderAvatar seed={profile.avatarSeed} src={profile.avatarUrl} size={96} />
            </div>
            <Button variant="tertiary" className="mt-4 px-4" onClick={() => setEditing(true)}>
              <Pencil />
              Edit profile
            </Button>
          </div>
          <h1 className="mt-4 break-words text-2xl font-semibold leading-tight sm:text-[28px]">{profile.name}</h1>
          <Link href="/reading-titles" className="mt-1 inline-block text-sm text-muted-foreground hover:text-foreground">
            {activeTitle}
          </Link>
          {profile.bio ? (
            <p className="mt-4 max-w-xl whitespace-pre-wrap break-words text-sm leading-6">{profile.bio}</p>
          ) : (
            <div className="mt-4"><Button variant="ghost" className="h-auto justify-start p-0 text-sm text-muted-foreground" onClick={() => setEditing(true)}>
              Add a little about yourself
            </Button></div>
          )}
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            {stats.map((stat) => (
              <Link key={stat.label} href={stat.href} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                <span className="mr-1.5 font-semibold text-foreground">{stat.count}</span>
                {stat.label}
              </Link>
            ))}
          </div>
        </CardContent>

        <div>
          <Tabs selectedIndex={section} onSelect={setSection} idPrefix="profile-sections" aria-label="Profile sections" className="border-y border-border/70 px-3 py-2 sm:px-5">
            {sections.map((item, index) => (
              <TabsItem key={item} index={index} label={item} />
            ))}
          </Tabs>
          <TabsPanel index={0} selectedIndex={section} idPrefix="profile-sections" className="min-h-48 px-5 py-5 sm:px-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-sm font-medium">Currently reading</h2>
            </div>
            {reading.length ? (
              <div className="divide-y divide-border/60">
                {reading.map((book) => (
                  <Button
                    key={book.id}
                    variant="ghost"
                    className="-mx-3 h-auto w-[calc(100%+1.5rem)] justify-start gap-4 rounded-lg px-3 py-3 text-left"
                    onClick={() => { selectBook(book.id); router.push("/library"); }}
                    aria-label={`View ${book.title}`}
                  >
                    <span className="w-10 shrink-0 [&_.book-cover]:rounded-sm [&_.cover-type]:hidden [&_.cover-credit]:hidden"><BookCover book={book} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{book.title}</span>
                      <span className="mt-1 block truncate text-xs text-muted-foreground">{book.author}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">{book.progress}% read</span>
                  </Button>
                ))}
              </div>
            ) : (
              <div className="py-6 text-sm text-muted-foreground">
                <BookOpen className="mb-3 size-5" />
                <p>No {plural} in progress yet.</p>
                <Link href="/library" className="mt-2 inline-block text-foreground underline underline-offset-4">Find your next read</Link>
              </div>
            )}
          </TabsPanel>
          <TabsPanel index={1} selectedIndex={section} idPrefix="profile-sections" className="min-h-48 px-5 py-5 sm:px-7">
            {highlights.length ? (
              <div className="divide-y divide-border/60">
                {highlights.map((note) => (
                  <Link key={note.id} href="/annotations" className="-mx-3 block rounded-lg px-3 py-4 outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring">
                    <blockquote className="text-sm leading-6">{note.content}</blockquote>
                    <p className="mt-2 text-xs text-muted-foreground">{books.find((book) => book.id === note.bookId)?.title}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="py-6 text-sm text-muted-foreground">Your saved highlights will appear here.</p>
            )}
          </TabsPanel>
          <TabsPanel index={2} selectedIndex={section} idPrefix="profile-sections" className="min-w-0 min-h-48 px-5 py-5 sm:px-7">
            <ReadingActivity embedded />
          </TabsPanel>
        </div>
      </Card>
      {editing && <EditProfileDialog onClose={() => setEditing(false)} />}
    </main>
  );
}
