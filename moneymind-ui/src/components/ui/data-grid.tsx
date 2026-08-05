'use client';

import { AgGridReact } from 'ag-grid-react';
import type { ColDef, GridOptions } from 'ag-grid-community';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import { cn } from '@/lib/utils';

ModuleRegistry.registerModules([AllCommunityModule]);

type DataGridProps<T> = {
  rows: T[];
  columns: ColDef<T>[];
  height?: number;
  className?: string;
  gridOptions?: GridOptions<T>;
};

export function DataGrid<T>({
  rows,
  columns,
  height = 420,
  className,
  gridOptions,
}: DataGridProps<T>) {
  return (
    <div className={cn('money-grid w-full', className)} style={{ height }}>
      <AgGridReact<T>
        rowData={rows}
        columnDefs={columns}
        defaultColDef={{
          sortable: true,
          filter: true,
          resizable: true,
          flex: 1,
          minWidth: 150,
        }}
        animateRows
        suppressCellFocus
        rowHeight={72}
        headerHeight={64}
        pagination={rows.length > 10}
        paginationPageSize={10}
        {...gridOptions}
      />
    </div>
  );
}
