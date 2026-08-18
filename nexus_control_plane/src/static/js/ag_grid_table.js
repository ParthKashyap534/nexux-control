// src/static/js/ag_grid_table.js

class TelemetryGrid {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        
        this.gridOptions = {
            columnDefs: [
                { field: "service", headerName: "Microservice", flex: 1.5 },
                { field: "cpu", headerName: "CPU (%)", flex: 1 },
                { field: "ram", headerName: "RAM (%)", flex: 1 },
                { field: "latency", headerName: "Ping (ms)", flex: 1 },
                { field: "loss_score", headerName: "PyTorch Loss", flex: 1, 
                  valueFormatter: p => p.value.toFixed(4) },
                { field: "is_anomaly", headerName: "AI State", flex: 1.5,
                  cellRenderer: params => {
                      if(params.value) return `<span class="cell-anomaly-text">[ CRITICAL ]</span>`;
                      return `<span class="cell-normal-text">STABLE</span>`;
                  }
                }
            ],
            rowData: [],
            rowClassRules: {
                'row-anomaly': params => params.data.is_anomaly === true
            },
            animateRows: true,
            headerHeight: 40,
            rowHeight: 40,
            defaultColDef: { resizable: true, sortable: true }
        };

        this.api = agGrid.createGrid(this.container, this.gridOptions);
    }

    insertData(dataRow) {
        this.api.applyTransaction({ add: [dataRow], addIndex: 0 });
        
        // Keep only last 100 rows in memory to maintain 60FPS
        const rowCount = this.api.getDisplayedRowCount();
        if (rowCount > 100) {
            const lastRow = this.api.getDisplayedRowAtIndex(100);
            this.api.applyTransaction({ remove: [lastRow.data] });
        }
    }
}
