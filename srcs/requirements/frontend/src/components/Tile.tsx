/** Layout shared by every category tile (home grid, "New" tile, editor preview). */
export const tileBase = "relative flex flex-col items-center gap-2 rounded-[16px] border-none px-2 pt-2.5 pb-3";

/** Size of the tiles in the home grid: three per row on phones. */
export const tileSize = "min-h-[124px] w-[104px] max-sm:w-[calc((100%-24px)/3)]";

/** Background tinted with the tile's `--cat` color. */
export const tileTint = "bg-[color-mix(in_srgb,var(--cat)_var(--tile-mix),var(--surface))]";

/** Hover lift / press effect. */
export const tileMotion = "cursor-pointer transition-[translate,scale,box-shadow] duration-150 hover:-translate-y-0.5 active:scale-[0.97]";

export const tileName = "line-clamp-2 text-center text-[0.82rem] leading-[1.2] font-semibold break-words";
