# Report AGrid

`ReportAGrid` and `ReportAGrids`: Linn reports drawn with [AG Grid Community](https://www.ag-grid.com/) (MIT licence).

They take the same props as `ReportDataGrid` and `ReportDataGrids` in
[@linn-it/linn-form-components-library](https://github.com/linn/react-components-library), so an app
switches by changing its import. The difference is that a report of any length is one scrolling list:
`ReportDataGrid` uses the free MUI DataGrid, which pages at 100 rows.

AG Grid is its own package, rather than part of the component library, because it is large (about
230 KB gzipped in an app's bundle). Only apps that draw reports with it should carry it.

## Usage

```
npm i @linn-it/report-agrid
```

```js
import { ReportAGrid, ReportAGrids } from '@linn-it/report-agrid';

<ReportAGrid report={report} showTotals />
<ReportAGrids reportData={reports} repeatHeaders={false} />
```

Peer dependencies are the same as the component library's: React 19, MUI 9 and react-router 7. A drill-down
link within the app needs the grid to be inside a router, as with `ReportDataGrid`.

### Differences from ReportDataGrid

- No paging by default: every row in one list. Up to `maxRowsWithoutScroll` rows showing (default 100) the grid
  grows to fit them, with no scrollbar of its own, and the page scrolls. With more it is `height` tall
  and scrolls itself, drawing only the rows in view, which keeps thousands of rows
  fast. It goes by the rows showing after search and filters, so a big report searched down to a few
  rows shrinks to fit them. `maxRowsWithoutScroll={Infinity}` always grows to fit (every row is
  drawn, so keep it for reports of hundreds of rows, not thousands).
- `height` defaults to `"fill"`: as tall as the window less `fillOffset` (default 203px, room for the
  report's title above the grid), so the title, the column headings and the last row are all on
  screen at once, but never under `minFillHeight` (default 400px). It follows the window as it's
  resized. Any CSS height (`"600px"`, `"100vh"`) is used as it is.
- Paging is there if you want it: `pageSize={100}` pages the report 100 rows at a time, with a page size
  selector of `pageSizeOptions` (default 25, 50, 100, 250, 500; `pageSize` is added if it isn't one).
  Search and filters cover every row and go back to page 1; Export CSV exports every row, not just the
  page; the totals row shows on every page and is the whole report's. A page that fits within
  `maxRowsWithoutScroll` grows to fit; a bigger one is `height` tall and scrolls.
- The totals row is pinned to the bottom: always in view, and not moved by sorting. It is left out while no rows are showing.
- `showExport` (on by default; `perReportExport` on `ReportAGrids`) gives an Export CSV icon button (no column chooser; AG Grid's Excel export is in its
  paid edition) and, unless `showSearch={false}`, a search. `showSearch` on its own gives the search
  without export. The search is an icon that opens into a box when clicked: it closes again when left
  empty, stays open while it has text, and Escape or × clears it.
- `showPrint` (off by default) gives a Print icon button, which prints every row (all pages, not just
  the rows in view) and leaves the search and buttons off the printout.
- `showRowCount` shows the rows left by the search and filters too: "Number of rows: 45 of 2,000".
- `pinnedColumns={n}` keeps the report's first n columns in view when scrolling sideways.
- A column header that is cut off shows its full text in a tooltip. With `fixedRowHeight`, so does a
  text cell, to read a long description that's cut off; number and date cells, and wrapped text,
  have none. (A text cell's tooltip may show even when nothing is cut off: AG Grid only checks for
  cells it draws itself.)
- Only text wraps onto more lines: number and date cells stay on one, so they never make a row taller.
- `density` is `"standard"` (the default), `"comfortable"`, `"tight"` or `"tightest"`:

  | density | text | row | column headings | cell padding |
  |---|---|---|---|---|
  | `"comfortable"` | theme `body2` (14px) | 30px | 32px | 8px |
  | `"standard"` (default) | 13px | 28px | 30px | 8px |
  | `"tight"` | 12px | 22px | 24px | 4px |
  | `"tightest"` | 11px | 20px | 22px | 4px |

  Rows are the `fixedRowHeight` height; a wrapped row of one line is about as tall. Tight and
  tightest are for an expert who wants as many numbers on screen as can still be read; tightest's
  rows are faintly striped, to follow one across.
- `showDensityToggle` (off by default) gives a button by the search that steps a grid through every
  density, loosest to tightest and round again, starting from its `density`, so each user can find
  the one that suits the report. Its tooltip names the next one. The grid keeps its search, sort,
  filters and scroll.
- Drill-down links are in the cell's text colour, not link blue, with a thin, faint underline, so a
  report full of them still reads as its numbers. Pointing at one darkens its underline and turns
  it the theme's primary colour. `linkColor="primary"` makes them link blue; any theme palette
  path (`"secondary.dark"`) or CSS colour works too. A cell's own text colour (its attributes) wins.
- Numbers use tabular figures (every digit the same width), so a column lines up digit by digit.
- Subtotal and total rows are bold; a total row is also on a faint shade.
- `rowBuffer` (default 10, AG Grid's own) is how many rows are drawn beyond those in view, above and
  below, so they're ready before they scroll in.
- Every column can be filtered from its header: dates as dates, numbers as numbers.
- Grouped columns: a run of neighbouring columns with the same `columnGroup` in its
  `dataGridColumnSpecifications` (set by Linn.Common.Reporting 1.12.0 / Resources 2.2.0, from
  `ColumnGroup` on the backend's column) is drawn under one heading, each column headed by its short
  `groupedHeader` (its full header if it has none, and its full header in its tooltip). For example,
  each month over Sell In / Sell Through / Distribution. A column with no `columnGroup` takes both
  heading rows; a faint line marks where each group starts; a group's columns stay together when one
  is dragged. A report with no groups is drawn exactly as before. `ReportDataGrid` ignores the
  labels and shows the same report flat, with full headers, which is why `columnHeaders` always
  keeps them. CSV export writes the group headings as a row above the column headings.
- `ReportAGrids` with `repeatHeaders={false}` keeps every report's columns in step with the first, so
  resizing a column or scrolling sideways moves them all.
- `ReportAGrids` with `lazy` (off by default) draws a report's grid only while it is near the
  screen, within `lazyMargin` above or below it (default `"150%"`, a screen and a half), and shows
  just its title otherwise. Use it for many reports at once, such as one per account: without it
  every report's grid is drawn when the page opens, and hundreds of them make the page slow to open
  and to scroll. A report keeps its place on the page while it isn't drawn: its height is estimated
  until it has been drawn, from the rows drawn so far, then is the height it was drawn at. Its
  trade-offs:
  - A grid taken away and drawn again starts afresh: its search, sort and filters are cleared.
  - The browser's own find (Ctrl+F) and printing the page only see the reports drawn at the time.
    Each report's own Print button prints all of that report.
  - With `repeatHeaders={false}`, only the grids drawn at the time keep their columns in step.
- The grid takes its font and colours from the MUI theme, but is not identical to the MUI DataGrid.

### CombinedReportAGrids

`CombinedReportAGrids` takes the same `reportData` as `ReportAGrids` (the "s": many reports), but draws
them all as one grid: each report's title is a full-width row, then its rows, its totals (with
`showTotals`) and a blank row before the next. As one grid, only the rows in view are ever drawn, so
it stays quick however many reports or rows there are, and scrolls as one list under one set of
column headings.

```jsx
import { CombinedReportAGrids } from '@linn-it/report-agrid';

<CombinedReportAGrids reportData={reports} />;
```

- The reports should share their columns, as a multi-report endpoint's do: the first report's are
  used.
- A bar above the grid names the report at the top of the view, so you know where you are once its
  title row has scrolled away.
- Export CSV and a search are on by default, as on `ReportAGrid`. Export CSV exports the whole grid as one CSV, each title in the first column and a blank
  line between reports. The search covers every report, and keeps each report's title and totals
  with its matching rows. `showExport={false}` takes both away; `showSearch` (following
  `showExport` unless given) keeps or drops the search on its own.
- Column headings sort and filter every row in the grid, titles and blank rows included, so those
  can move or drop out while a sort or filter is on. Where a row doesn't say which report it's from
  (an opening balance with only a description and an amount, say), that leaves it unidentifiable, so
  `sortable={false}` and `filterable={false}` turn them off; the search still keeps each title with
  its matching rows.
- `height` is `"fill"` by default: the window less `fillOffset` (default 155px, room for the bar),
  at least `minFillHeight`.
- Not here, as they're one report's: per-report search, export and print, paging, the row count and
  pinned totals rows.

Its props: `reportData`, `renderZeroes`, `titlesVariant`, `showTotals`, `openLinksInNewTabs`, `linkColor`,
`fixedRowHeight`, `density`, `showDensityToggle`, `showExport`, `showSearch`, `exportFileName`, `height`, `fillOffset`,
`minFillHeight`, `rowBuffer`, `pinnedColumns`, `titleRowHeight`, `spacerRowHeight`, `sortable` and
`filterable`.

### Which to use

- One report: `ReportAGrid`.
- A few reports, or each wanting its own search, export or paging: `ReportAGrids`.
- Many reports, such as one per account: `ReportAGrids` with `lazy` to keep a grid per report, or
  `CombinedReportAGrids` for one list.

Extra props on `ReportAGrid` and `ReportAGrids`: `linkColor`, `density`, `showDensityToggle`, `maxRowsWithoutScroll`, `height`, `fillOffset`,
`minFillHeight`, `pageSize`,
`pageSizeOptions`, `pinnedColumns`, `rowBuffer`, `showSearch` and `showPrint`. On `ReportAGrids`
only: `lazy` and `lazyMargin`. On `ReportAGrid` only: `gridRef` and `alignedGrids` (AG Grid's own, used by
`ReportAGrids`).

## Development

Set up as [react-components-library](https://github.com/linn/react-components-library):

- `npm run storybook`: the stories, including each report beside the library's `ReportDataGrid`
- `npm test`
- `npm run build`

Up the version in package.json before merging to main: CI publishes to npm and deploys the storybook.
