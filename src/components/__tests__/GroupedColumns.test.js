import '@testing-library/jest-dom';
import { createRef } from 'react';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ReportAGrid from '../ReportAGrid';
import CombinedReportAGrids from '../CombinedReportAGrids';
import { estimateReportHeight } from '../ReportAGrids';
import { buildColumnDefs } from '../gridParts';

// A report whose months are split by sale type: Part, then Apr and May 2027 each over Sell In and
// Sell Through, then a Total group. Full headers are in columnHeaders; columnGroup and groupedHeader
// only label them.
const spec = (columnId, columnGroup, groupedHeader) => ({
    columnId,
    columnType: 'number',
    columnWidth: 100,
    decimalPlaces: 0,
    columnGroup,
    groupedHeader
});

const groupedReport = (specs = null) => ({
    title: { displayString: 'Grouped' },
    headers: {
        columnHeaders: [
            'Part',
            'Apr 2027 Sell In',
            'Apr 2027 Sell Through',
            'May 2027 Sell In',
            'May 2027 Sell Through',
            'Total Sell In',
            'Total Sell Through'
        ],
        dataGridColumnSpecifications: specs ?? [
            { columnId: 'part', columnType: 'text', columnWidth: 200 },
            spec('2027-04|sell-in', 'Apr 2027', 'Sell In'),
            spec('2027-04|sell-through', 'Apr 2027', 'Sell Through'),
            spec('2027-05|sell-in', 'May 2027', 'Sell In'),
            spec('2027-05|sell-through', 'May 2027', 'Sell Through'),
            spec('total|sell-in', 'Total', 'Sell In'),
            spec('total|sell-through', 'Total', 'Sell Through')
        ],
        totalColumns: [5, 6]
    },
    results: [
        {
            rowTitle: { displayString: 'PART-1' },
            rowType: 'Normal',
            values: [
                { textDisplayValue: 'PART-1' },
                { displayValue: 1 },
                { displayValue: 4 },
                { displayValue: 5 },
                { displayValue: 3, drillDowns: [{ href: '/lines?firstMonthId=2027-05' }] },
                { displayValue: 6 },
                { displayValue: 7 }
            ]
        }
    ],
    totals: {
        values: [
            { displayValue: '' },
            { displayValue: 1 },
            { displayValue: 4 },
            { displayValue: 5 },
            { displayValue: 3 },
            { displayValue: 6 },
            { displayValue: 7 }
        ]
    }
});

const ungroupedReport = () => {
    const report = groupedReport();
    report.headers.dataGridColumnSpecifications.forEach(s => {
        delete s.columnGroup;
        delete s.groupedHeader;
    });
    return report;
};

const options = { fixedRowHeight: false, pinnedColumns: 1 };

const textsOf = selector =>
    [...document.querySelectorAll(selector)].map(el => el.textContent.trim());

describe('buildColumnDefs with column groups', () => {
    test('a report without groups gives one flat column per column, as before', () => {
        const defs = buildColumnDefs(ungroupedReport(), options);

        expect(defs).toHaveLength(7);
        expect(defs.some(d => d.children)).toBe(false);
        expect(defs.map(d => d.headerName)).toEqual(ungroupedReport().headers.columnHeaders);
    });

    test('null group labels, as the backend sends for an ungrouped report, change nothing', () => {
        const report = ungroupedReport();
        report.headers.dataGridColumnSpecifications.forEach(s => {
            s.columnGroup = null;
            s.groupedHeader = null;
        });

        const shape = defs => defs.map(d => [d.field, d.headerName, d.children]);
        expect(shape(buildColumnDefs(report, options))).toEqual(
            shape(buildColumnDefs(ungroupedReport(), options))
        );
    });

    test('folds each run of neighbouring columns with the same group into one group', () => {
        const defs = buildColumnDefs(groupedReport(), options);

        expect(defs.map(d => d.headerName)).toEqual(['Part', 'Apr 2027', 'May 2027', 'Total']);
        expect(defs[0].field).toBe('part');
        expect(defs[1].children.map(c => c.field)).toEqual([
            '2027-04|sell-in',
            '2027-04|sell-through'
        ]);
        expect(defs[1].marryChildren).toBe(true);
    });

    test("a grouped column's heading is its short header, its tooltip the full one", () => {
        const [, april] = buildColumnDefs(groupedReport(), options);

        expect(april.children.map(c => c.headerName)).toEqual(['Sell In', 'Sell Through']);
        expect(april.children.map(c => c.headerTooltip)).toEqual([
            'Apr 2027 Sell In',
            'Apr 2027 Sell Through'
        ]);
    });

    test('a grouped column with no short header keeps its full header', () => {
        const report = groupedReport();
        report.headers.dataGridColumnSpecifications[1].groupedHeader = null;

        const [, april] = buildColumnDefs(report, options);

        expect(april.children[0].headerName).toBe('Apr 2027 Sell In');
    });

    test('a column out of order only repeats its group heading', () => {
        const report = groupedReport();
        const specs = report.headers.dataGridColumnSpecifications;
        // May's Sell In between April's two columns
        [specs[2], specs[3]] = [specs[3], specs[2]];

        const defs = buildColumnDefs(report, options);

        expect(defs.map(d => d.headerName)).toEqual([
            'Part',
            'Apr 2027',
            'May 2027',
            'Apr 2027',
            'May 2027',
            'Total'
        ]);
        expect(new Set(defs.map(d => d.groupId ?? d.field)).size).toBe(6);
        expect(defs.flatMap(d => d.children ?? [d])).toHaveLength(7);
    });

    test("each group's first column is marked, to draw a line where the group starts", () => {
        const [part, april] = buildColumnDefs(groupedReport(), options);

        expect(april.headerClass).toBe('groupStart');
        expect(april.children[0].cellClass).toContain('groupStart');
        expect(april.children[0].headerClass).toContain('groupStart');
        expect(april.children[1].cellClass).not.toContain('groupStart');
        expect(part.cellClass).not.toContain('groupStart');
    });

    test('total columns keep their total styling inside a group', () => {
        const [, , , total] = buildColumnDefs(groupedReport(), options);

        expect(total.children.every(c => c.cellClass.includes('totalColumn'))).toBe(true);
    });
});

describe('ReportAGrid with column groups', () => {
    let warn;
    let error;

    beforeEach(() => {
        warn = jest.spyOn(console, 'warn');
        error = jest.spyOn(console, 'error');
    });

    afterEach(() => {
        warn.mockRestore();
        error.mockRestore();
    });

    const renderGrid = gridRef =>
        render(
            <MemoryRouter>
                <ReportAGrid report={groupedReport()} showTotals gridRef={gridRef} />
            </MemoryRouter>
        );

    test('draws each group heading once, over its short column headings', async () => {
        renderGrid();
        await screen.findByText('PART-1');

        const groups = textsOf('.ag-header-group-cell-label');
        const columns = textsOf('.ag-header-cell-text');
        expect(groups.filter(h => h === 'Apr 2027')).toHaveLength(1);
        expect(groups.filter(h => h === 'Total')).toHaveLength(1);
        expect(columns.filter(h => h === 'Sell In')).toHaveLength(3);
        expect(columns).toContain('Part');
    });

    test('keeps values, drill-downs and totals under their columns', async () => {
        renderGrid();
        await screen.findByText('PART-1');

        const link = await screen.findByRole('link', { name: '3' });
        expect(link).toHaveAttribute('href', '/lines?firstMonthId=2027-05');
        const totals = document.querySelector('.ag-grid-pinned-bottom-rows-container');
        expect(within(totals).getByText('7')).toBeInTheDocument();
    });

    test('needs no AG Grid module it does not have', async () => {
        renderGrid();
        await screen.findByText('PART-1');

        const agGridMessages = [...warn.mock.calls, ...error.mock.calls].filter(args =>
            String(args[0]).includes('AG Grid')
        );
        expect(agGridMessages).toEqual([]);
    });

    test('exports the group headings above the column headings, and the totals', async () => {
        const gridRef = createRef();
        renderGrid(gridRef);
        await screen.findByText('PART-1');

        const lines = gridRef.current.api.getDataAsCsv().split(/\r?\n/);

        expect(lines[0]).toContain('"Apr 2027"');
        expect(lines[1]).toContain('"Sell Through"');
        expect(lines[lines.length - 1]).toContain('"7"');
    });
});

describe('CombinedReportAGrids with column groups', () => {
    test('draws the group headings, and passes sortable and filterable to each column', async () => {
        render(
            <MemoryRouter>
                <CombinedReportAGrids
                    reportData={[groupedReport(), groupedReport()]}
                    sortable={false}
                    filterable={false}
                />
            </MemoryRouter>
        );
        await screen.findAllByText('PART-1');

        expect(textsOf('.ag-header-group-cell-label').filter(h => h === 'May 2027')).toHaveLength(
            1
        );
        // sortable and filterable reach the columns inside the groups: no sort or filter on them
        expect(document.querySelector('.ag-header-cell-sortable')).toBeNull();
        expect(document.querySelector('.ag-header-cell-filter-button')).toBeNull();
    });
});

describe('estimateReportHeight with column groups', () => {
    test('counts the second row of headings', () => {
        const estimate = {
            density: 'comfortable',
            showHeader: true,
            showTotals: false,
            maxRowsWithoutScroll: 100,
            height: 'fill'
        };

        expect(
            estimateReportHeight(groupedReport(), estimate) -
                estimateReportHeight(ungroupedReport(), estimate)
        ).toBe(32);
    });
});
