import { MemoryRouter } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import CssBaseline from '@mui/material/CssBaseline';
import { ReportDataGrid } from '@linn-it/linn-form-components-library';
import ReportAGrid from './ReportAGrid';
import {
    basicRows,
    makeLargeReport,
    makeWideReport,
    makeReport,
    makeSaleTypeReport,
    reportWithColours,
    reportWithDates,
    reportWithDrillDowns,
    rowsWithSubtotal
} from '../fixtures/reports';

// The same stories, on the same reports, as the library's ReportDataGrid, so the two can be compared.

export default {
    title: 'Components/ReportAGrid',
    component: ReportAGrid,
    tags: ['autodocs'],
    decorators: [
        Story => (
            <MemoryRouter>
                <Story />
            </MemoryRouter>
        )
    ],
    argTypes: {
        density: {
            control: 'inline-radio',
            options: ['comfortable', 'standard', 'tight', 'tightest']
        }
    },
    args: {
        report: makeReport('Products Report', basicRows),
        renderZeroes: false,
        showHeader: true,
        showExport: true,
        // left out, so it follows showExport as it does in an app
        showSearch: undefined,
        showPrint: false,
        showTotals: false,
        openLinksInNewTabs: true,
        fixedRowHeight: false,
        density: 'standard',
        showDensityToggle: false,
        showRowCount: false,
        maxRowsWithoutScroll: 100,
        height: 'fill',
        pageSize: undefined,
        pinnedColumns: 0
    }
};

export const Default = {};

export const WithTotalColumn = {
    name: 'With total column',
    args: { report: makeReport('Products Report', basicRows, null, [3]) }
};

export const WithTotals = {
    name: 'With totals row',
    args: {
        report: makeReport('Products Report (with totals)', basicRows, { qty: 17, total: 309.88 }),
        showTotals: true
    }
};

export const WithTotalsUnderCssBaseline = {
    name: "With totals row, under MUI's CssBaseline (totals stay under their columns)",
    args: WithTotals.args,
    decorators: [
        Story => (
            <>
                <CssBaseline />
                <Story />
            </>
        )
    ]
};

export const WithSubtotalRows = {
    name: 'With subtotal row types',
    args: { report: makeReport('Products Summary', rowsWithSubtotal) }
};

export const WithRowCount = { name: 'With row count', args: { showRowCount: true } };

export const WithoutSearchAndExport = {
    name: 'Without search and export (showExport off)',
    args: { showExport: false }
};

export const LongTitleWithSearchAndExport = {
    name: 'Long title with search and export (they move below it, at the right)',
    args: {
        report: makeReport(
            'Products sold by every sales outlet in every territory, by month, for the whole of the last financial year, excluding returns',
            basicRows
        ),
        showExport: true
    }
};

export const WithLinkedTitle = {
    name: 'With a linked title (black, not link blue)',
    args: {
        report: {
            ...makeReport('Products Report (title links somewhere)', basicRows),
            title: {
                displayString: 'Products Report (title links somewhere)',
                drillDowns: [{ href: 'https://www.linn.co.uk' }]
            }
        },
        showExport: true
    }
};

export const WithDrillDowns = {
    name: 'With drill-down links',
    args: { report: reportWithDrillDowns }
};

export const WithDrillDownsInLinkBlue = {
    name: "With drill-down links in link blue (linkColor 'primary')",
    args: { report: reportWithDrillDowns, linkColor: 'primary' }
};

export const WithColourAttributes = {
    name: 'With colour attributes',
    args: { report: reportWithColours }
};

export const WithDateColumn = {
    name: 'With date column (chronological sort)',
    args: { report: reportWithDates, showExport: true }
};

export const NoHeader = { name: 'No column header', args: { showHeader: false } };

export const FixedRowHeight = { name: 'Fixed row height', args: { fixedRowHeight: true } };

export const RenderZeroes = { name: 'Render zeroes', args: { renderZeroes: true } };

export const LargeReport = {
    name: 'Large report (5,000 rows, one scrolling list; search it down to fewer than 100 and it shrinks)',
    args: {
        report: makeLargeReport(5000),
        showExport: true,
        showRowCount: true,
        fixedRowHeight: true,
        height: '70vh'
    }
};

export const GrowsToFit200Rows = {
    name: '200 rows, no scrollbar of its own (maxRowsWithoutScroll 250)',
    args: {
        report: makeLargeReport(200),
        maxRowsWithoutScroll: 250,
        fixedRowHeight: true,
        showRowCount: true
    }
};

export const Paged = {
    name: 'Paged (2,000 rows, 100 to a page, with a page size selector)',
    args: {
        report: makeLargeReport(2000),
        pageSize: 100,
        showExport: true,
        fixedRowHeight: true
    }
};

export const SearchOnly = {
    name: 'Search only (showSearch without showExport): an icon until clicked',
    args: {
        report: makeLargeReport(300),
        showExport: false,
        showSearch: true,
        showRowCount: true,
        fixedRowHeight: true
    }
};

export const Print = {
    name: 'Export CSV and Print (Print prints every row, not just the page)',
    args: {
        report: makeLargeReport(300),
        showExport: true,
        showPrint: true,
        pageSize: 100,
        fixedRowHeight: true
    }
};

export const PinnedColumns = {
    name: 'Pinned columns (product and description stay in view; long headers have tooltips)',
    args: {
        report: makeWideReport(40),
        pinnedColumns: 2,
        fixedRowHeight: true,
        showExport: true
    }
};

export const SideBySide = {
    name: 'Side by side with ReportDataGrid',
    render: args => (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
            <div>
                <Typography variant="overline">ReportDataGrid (MUI DataGrid)</Typography>
                <ReportDataGrid {...args} />
            </div>
            <div>
                <Typography variant="overline">ReportAGrid (AG Grid Community)</Typography>
                <ReportAGrid {...args} />
            </div>
        </div>
    ),
    args: {
        report: makeReport('Products Report (with totals)', basicRows, { qty: 17, total: 309.88 }),
        showTotals: true,
        showExport: true,
        showRowCount: true
    }
};

export const Tight = {
    name: 'Tight (subtotals and totals)',
    args: {
        report: makeReport('Products Summary', rowsWithSubtotal, { qty: 34, total: 619.76 }),
        showTotals: true,
        density: 'tight'
    }
};

export const LargeReportDensityToggle = {
    name: 'Large report with the density toggle (5,000 rows, fixed row height)',
    args: { ...LargeReport.args, showDensityToggle: true }
};

export const LargeReportComfortable = {
    name: 'Large report, comfortable',
    args: { ...LargeReport.args, density: 'comfortable' }
};

export const LargeReportTightest = {
    name: 'Large report, tightest (11px)',
    args: { ...LargeReport.args, density: 'tightest' }
};

export const GroupedColumns = {
    name: 'Grouped columns (months split by sale type)',
    args: {
        report: makeSaleTypeReport(25),
        showTotals: true,
        pinnedColumns: 1,
        fixedRowHeight: true
    }
};

export const GroupedColumnsWithReportDataGrid = {
    name: 'Grouped columns side by side with ReportDataGrid (which shows full headers, flat)',
    render: args => (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
            <div>
                <Typography variant="overline">ReportDataGrid (MUI DataGrid)</Typography>
                <ReportDataGrid {...args} />
            </div>
            <div>
                <Typography variant="overline">ReportAGrid (AG Grid Community)</Typography>
                <ReportAGrid {...args} />
            </div>
        </div>
    ),
    args: {
        report: makeSaleTypeReport(8, 2),
        showTotals: true
    }
};
