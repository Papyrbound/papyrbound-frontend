"use client";

import { useAfterDialogClose, useInitialFocus } from "@/shared/hooks/use-dialog-lifecycle";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";

import { useRef } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  HighlighterIcon,
  NotebookPenIcon,
} from "lucide-react";
import {
  annotationColors as colors,
  type Annotation,
  type AnnotationDetails,
} from "@/features/annotations/model/annotation";
import { type SampleBook } from "@/features/home/model/sample-books";
import { Button } from "@/shared/ui/button";
import { Tooltip } from "@/shared/ui/tooltip";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

export function AnnotationEditor({
  annotation,
  books,
  defaultBookId,
  onSave,
  onClose,
  noun = "book",
}: {
  annotation?: Annotation;
  books: SampleBook[];
  defaultBookId: string;
  onSave: (details: AnnotationDetails) => void;
  onClose: () => void;
  noun?: "book" | "comic";
}) {
  const [bookId, setBookId] = useLocalUIState(
    annotation?.bookId ?? defaultBookId,
  );
  const [kind, setKind] = useLocalUIState<Annotation["kind"]>(
    annotation?.kind ?? "note",
  );
  const [content, setContent] = useLocalUIState(annotation?.content ?? "");
  const [note, setNote] = useLocalUIState(annotation?.note ?? "");
  const [page, setPage] = useLocalUIState(annotation?.page?.toString() ?? "");
  const [color, setColor] = useLocalUIState<Annotation["color"]>(
    annotation?.color ?? "lilac",
  );
  const [open, setOpen] = useLocalUIState(true);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const pendingSave = useRef<AnnotationDetails | null>(null);
  const selectedBook = books.find((book) => book.id === bookId);
  const isSavedHighlight = annotation?.kind === "highlight";
  useInitialFocus(isSavedHighlight ? noteRef : contentRef);
  useAfterDialogClose(open, () => {
    if (pendingSave.current) onSave(pendingSave.current);
    else onClose();
  });

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogContent
        className="annotation-editor"
      >
        <DialogHeader>
          <DialogTitle>
            {isSavedHighlight
              ? "Highlight options"
              : annotation
                ? "Edit note"
                : kind === "note" ? "New note" : "New highlight"}
          </DialogTitle>
          <DialogDescription>
            {isSavedHighlight
              ? "Add your own thoughts or change the color. The original passage stays unchanged."
              : `Keep a passage or a thought close to its ${noun}.`}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!content.trim() || !selectedBook) return;
            pendingSave.current = isSavedHighlight
              ? {
                  bookId: annotation.bookId,
                  kind: "highlight",
                  content: annotation.content,
                  page: annotation.page,
                  note: note.trim(),
                  color,
                }
              : {
                  bookId,
                  kind,
                  content: content.trim(),
                  note: kind === "highlight" ? note.trim() : "",
                  page: page ? Number(page) : undefined,
                  color,
                };
            setOpen(false);
          }}
        >
          {isSavedHighlight ? (
            <div>
              <p className="font-medium">{selectedBook?.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {selectedBook?.author}
                {annotation.page ? ` · Page ${annotation.page}` : ""}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <span id="annotation-book-label" className="text-sm">
                {noun === "comic" ? "Comic" : "Book"}
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="tertiary"
                      className="w-full justify-between"
                    />
                  }
                  aria-labelledby="annotation-book-label annotation-book-name"
                >
                  <span id="annotation-book-name" className="truncate">
                    {selectedBook?.title ?? `Choose a ${noun}`}
                  </span>
                  <ChevronDownIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[264px]">
                  <DropdownMenuRadioGroup
                    value={bookId}
                    onValueChange={setBookId}
                  >
                    {books.map((book) => (
                      <DropdownMenuRadioItem key={book.id} value={book.id}>
                        {book.title}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
          {!annotation && (
            <div
              className="flex gap-2"
              role="group"
              aria-label="Annotation type"
            >
              <Button
                type="button"
                variant={kind === "highlight" ? "secondary" : "ghost"}
                aria-pressed={kind === "highlight"}
                onClick={() => setKind("highlight")}
              >
                <HighlighterIcon />
                Highlight
              </Button>
              <Button
                type="button"
                variant={kind === "note" ? "secondary" : "ghost"}
                aria-pressed={kind === "note"}
                onClick={() => setKind("note")}
              >
                <NotebookPenIcon />
                Note
              </Button>
            </div>
          )}
          {isSavedHighlight ? (
            <blockquote
              className="rounded-xl border-l-2 p-4 text-base leading-relaxed whitespace-pre-wrap wrap-anywhere"
              style={{
                borderColor: colors[color],
                background: `color-mix(in srgb, ${colors[color]} 17%, transparent)`,
              }}
              aria-label="Original passage"
            >
              {annotation.content}
            </blockquote>
          ) : (
            <div className="space-y-2">
              <label htmlFor="annotation-content">
                {kind === "highlight" ? "Passage" : "Your note"}
              </label>
              <Textarea
                ref={contentRef}
                id="annotation-content"
                rows={4}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder={
                  kind === "highlight"
                    ? "A few words worth keeping…"
                    : "What are you thinking about?"
                }
                required
                maxLength={5000}
              />
            </div>
          )}
          {kind === "highlight" && (
            <div className="space-y-2">
              <label htmlFor="annotation-thought">
                Your thoughts{" "}
                <span className="text-muted-foreground">(optional)</span>
              </label>
              <Textarea
                ref={noteRef}
                id="annotation-thought"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Why did this stand out?"
                maxLength={5000}
              />
            </div>
          )}
          <div className="flex flex-wrap items-end justify-between gap-4">
            {!isSavedHighlight && (
              <div className="w-28 space-y-2">
                <label htmlFor="annotation-page">
                  Page <span className="text-muted-foreground">(optional)</span>
                </label>
                <Input
                  id="annotation-page"
                  type="number"
                  min={1}
                  max={selectedBook?.pages || undefined}
                  step={1}
                  placeholder="e.g. 42"
                  value={page}
                  onChange={(event) => setPage(event.target.value)}
                />
              </div>
            )}
            <fieldset>
              <legend className="mb-2 text-sm">Color</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(colors) as Annotation["color"][]).map(
                  (option) => (
                    <Tooltip key={option} content={option.charAt(0).toUpperCase() + option.slice(1)}><Button
                      type="button"
                      size="icon-sm"
                      variant="tertiary"
                      aria-label={option}
                      aria-pressed={color === option}
                      style={{ background: colors[option], color: "#34312f" }}
                      onClick={() => setColor(option)}
                    >
                      {color === option && <CheckIcon />}
                    </Button></Tooltip>
                  ),
                )}
              </div>
            </fieldset>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!content.trim() || !selectedBook}>
              {annotation ? "Save changes" : "Save annotation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
