// Shared by book, reading and collection inspectors.
export const detailPanelHeadingClassName = "mb-3 mt-6 text-sm font-semibold leading-5";

// Related details sit together on one raised surface, split by hairlines.
const detailPanelGroupClassName = "overflow-hidden rounded-section bg-surface-raised ring-1 ring-soft-border";

export const detailPanelListClassName = `${detailPanelGroupClassName} divide-y divide-soft-border px-3.5 text-[13px] leading-[18px]`;

export const detailPanelRowClassName = "flex min-h-10 items-center justify-between gap-4 py-2.5";

export const detailPanelActionsClassName = `${detailPanelGroupClassName} space-y-0.5 p-1`;

export const detailPanelActionClassName =
  "h-9 w-full justify-start gap-2.5 rounded-[10px] px-2.5 text-sm font-normal focus-visible:bg-muted [&_svg]:opacity-60 [&_svg]:transition-opacity hover:[&_svg]:opacity-100 focus-visible:[&_svg]:opacity-100 aria-expanded:[&_svg]:opacity-100";
