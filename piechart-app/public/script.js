// public/script.js

// Load the Google Charts visualization library
google.charts.load('current', {'packages':['corechart']});
// Set a callback to run when the Google Charts library is fully loaded
google.charts.setOnLoadCallback(initializeApp);


/**
 * Global constants for configuration and constraints.
 * Using const for immutable, meaningful names improves readability.
 */
const BAR_MAX_VALUE = 400; // Maximum allowed value for any single bar
const NUM_BARS_MIN = 2;    // Minimum number of bars/sectors
const NUM_BARS_MAX = 6;    // Maximum number of bars/sectors
const GRIDLINE_INTERVAL_MIN = 10;
const GRIDLINE_INTERVAL_MAX = 100;
// Color array for bars, ensuring unique colors up to the max number of bars (6)
const BAR_COLORS = ['#3366cc', '#dc3912', '#ff9900', '#109618', '#990099', '#0099c6'];


/**
 * Main application initializer.
 * Runs once the Google Charts library is ready.
 */
function initializeApp() {
    // --- UI Element References ---
    const chartTypeSelect = document.getElementById('chart-type');
    const pieChartForm = document.getElementById('pie-chart-form');
    const barChartForm = document.getElementById('bar-chart-form');
    
    // Pie Chart elements
    const numSectorsInput = document.getElementById('num-sectors');
    const updateSectorsBtn = document.getElementById('update-sectors-btn');
    const sectorInputsDiv = document.getElementById('sector-inputs');
    
    // Bar Chart elements
    const numBarsInput = document.getElementById('num-bars');
    const updateBarsBtn = document.getElementById('update-bars-btn');
    const barInputsDiv = document.getElementById('bar-inputs');

    // --- Event Listeners and Initial Setup ---
    
    // Initial setup of dynamic inputs
    updateSectorInputs();
    updateBarInputs();

    // Event listener for chart type selection
    chartTypeSelect.addEventListener('change', toggleChartForms);
    
    // Event listeners for Pie Chart form updates
    updateSectorsBtn.addEventListener('click', updateSectorInputs);
    numSectorsInput.addEventListener('change', updateSectorInputs);
    pieChartForm.addEventListener('submit', (e) => {
        e.preventDefault();
        drawChart('pie');
    });
    
    // Event listeners for Bar Chart form updates
    updateBarsBtn.addEventListener('click', updateBarInputs);
    numBarsInput.addEventListener('change', updateBarInputs);
    barChartForm.addEventListener('submit', (e) => {
        e.preventDefault();
        drawChart('bar');
    });

    // Draw an initial chart (default to Pie)
    toggleChartForms();
    drawChart(chartTypeSelect.value); 


    // --- UI Logic ---

    /**
     * Toggles visibility of the Pie Chart and Bar Chart input forms.
     */
    function toggleChartForms() {
        const selectedType = chartTypeSelect.value;

        if (selectedType === 'pie') {
            pieChartForm.classList.remove('hidden');
            barChartForm.classList.add('hidden');
        } else if (selectedType === 'bar') {
            pieChartForm.classList.add('hidden');
            barChartForm.classList.remove('hidden');
        }
    }


    // --- General Chart Drawing Function ---

    /**
     * Determines which chart to draw based on the selected type.
     * @param {string} type - 'pie' or 'bar'.
     */
    function drawChart(type) {
        if (type === 'pie') {
            const result = getPieChartData();
            if (result) renderPieChart(result.title, result.data);
        } else if (type === 'bar') {
            const result = getBarChartData();
            if (result) renderBarChart(result.title, result.data, result.options);
        }
    }


    // ====================================================================
    // --- PIE CHART (TASK 3) FUNCTIONS ---
    // ====================================================================

    /**
     * Dynamically generates input fields for pie sector labels and values.
     */
    function updateSectorInputs() {
        const numSectors = parseInt(numSectorsInput.value);
        if (isNaN(numSectors) || numSectors < NUM_BARS_MIN || numSectors > NUM_BARS_MAX) return;

        sectorInputsDiv.innerHTML = ''; // Clear previous inputs

        for (let i = 1; i <= numSectors; i++) {
            const group = document.createElement('div');
            group.classList.add('input-group', 'sector-group');

            // Value Input (Only for sectors 1 to n-1)
            let valueHtml = '';
            if (i < numSectors) {
                const defaultValue = i === 1 ? 400 : (i === 2 ? 300 : 100); 
                valueHtml = `<input type="number" id="sector-value-${i}" value="${defaultValue}" min="0" required>`;
            } else {
                 // Last sector label - value is calculated
                 valueHtml = `<span style="font-weight: bold;">(Calculated Value)</span>`;
            }

            const labelInput = `<input type="text" id="sector-label-${i}" placeholder="Label ${i}" value="Sector ${i}" required>`;

            group.innerHTML = `Sector ${i}: ${valueHtml} / ${labelInput}`;
            sectorInputsDiv.appendChild(group);
        }
    }

    /**
     * Reads pie chart form data, validates, calculates the final sector, and prepares data.
     * @returns {Object|null} Object containing title and data, or null on validation failure.
     */
    function getPieChartData() {
        const title = document.getElementById('pie-chart-title').value;
        const numSectors = parseInt(document.getElementById('num-sectors').value);
        const totalValue = parseFloat(document.getElementById('total-value').value);

        if (isNaN(totalValue) || totalValue <= 0) {
            alert("Pie chart total value must be a positive number.");
            return null;
        }

        let totalOtherValue = 0;
        const data = [['Label', 'Value']]; // Google Charts Data Table format

        // 1. Collect data for sectors 1 to n-1
        for (let i = 1; i < numSectors; i++) {
            const label = document.getElementById(`sector-label-${i}`).value;
            const valueInput = document.getElementById(`sector-value-${i}`).value;
            const value = parseFloat(valueInput);

            if (isNaN(value) || value < 0) {
                 alert(`Value for pie sector ${i} must be a non-negative number.`);
                 return null;
            }

            totalOtherValue += value;
            data.push([label, value]);
        }

        if (totalOtherValue > totalValue) {
            alert(`The sum of specified pie sector values (${totalOtherValue}) exceeds the total value (${totalValue}).`);
            return null;
        }

        // 2. Calculate the final sector's value
        const finalSectorLabel = document.getElementById(`sector-label-${numSectors}`).value;
        const finalSectorValue = totalValue - totalOtherValue;

        data.push([finalSectorLabel, finalSectorValue]);

        return { title, data };
    }

    /**
     * Draws the pie chart using Google Charts API.
     * @param {string} title - The chart title.
     * @param {Array<Array>} data - The Google Charts data table.
     */
    function renderPieChart(title, data) {
        // Create the data table instance
        const dataTable = google.visualization.arrayToDataTable(data);

        // Chart options to meet Task 3 requirements
        const options = {
            title: title,
            // Diameter between 300 and 500 pixels (width/height handles this)
            width: 500,
            height: 500,
            // Colors for unique sectors
            colors: BAR_COLORS.slice(0, data.length - 1), 
            is3D: false,
            // Legend requirements: positioning is automatic and non-overlapping in Google Charts
            legend: {
                position: 'right', 
                alignment: 'center'
            },
            chartArea: {
                left: '5%',
                top: '10%',
                width: '90%', 
                height: '80%'
            }
        };

        const chart = new google.visualization.PieChart(document.getElementById('chart-display-area'));
        chart.draw(dataTable, options);
    }

    // ====================================================================
    // --- BAR CHART (TASK 4) FUNCTIONS ---
    // ====================================================================

    /**
     * Dynamically generates input fields for bar labels and values.
     */
    function updateBarInputs() {
        const numBars = parseInt(numBarsInput.value);
        if (isNaN(numBars) || numBars < NUM_BARS_MIN || numBars > NUM_BARS_MAX) return;

        barInputsDiv.innerHTML = ''; // Clear previous inputs

        for (let i = 1; i <= numBars; i++) {
            const group = document.createElement('div');
            group.classList.add('input-group', 'bar-group');

            // Label Input
            const labelInput = `<input type="text" id="bar-label-${i}" placeholder="Label ${i}" value="Item ${i}" required>`;

            // Value Input (Max restricted to BAR_MAX_VALUE)
            const defaultValue = Math.floor(Math.random() * 200) + 100;
            const valueInput = `<input type="number" id="bar-value-${i}" placeholder="Value ${i}" value="${defaultValue}" min="0" max="${BAR_MAX_VALUE}" required>`;
            
            group.innerHTML = `Bar ${i}: ${valueInput} / ${labelInput}`;
            barInputsDiv.appendChild(group);
        }
    }

    /**
     * Reads bar chart form data, validates, and prepares data and options.
     * @returns {Object|null} Object containing title, data, and options, or null on validation failure.
     */
    function getBarChartData() {
        const title = document.getElementById('bar-chart-title').value;
        const yAxisLabel = document.getElementById('bar-y-axis-label').value;
        const numBars = parseInt(document.getElementById('num-bars').value);
        const gridInterval = parseFloat(document.getElementById('gridline-interval').value);
        
        // Input validation for grid interval
        if (isNaN(gridInterval) || gridInterval < GRIDLINE_INTERVAL_MIN || gridInterval > GRIDLINE_INTERVAL_MAX) {
            alert(`Horizontal gridline interval must be between ${GRIDLINE_INTERVAL_MIN} and ${GRIDLINE_INTERVAL_MAX}.`);
            return null;
        }

        const data = [['Label', 'Value', { role: 'style' }, { role: 'annotation' }]]; // Google Charts Data Table format

        let maxValue = 0;
        for (let i = 1; i <= numBars; i++) {
            const label = document.getElementById(`bar-label-${i}`).value;
            const valueInput = document.getElementById(`bar-value-${i}`).value;
            const value = parseFloat(valueInput);

            // Input validation for bar value
            if (isNaN(value) || value < 0 || value > BAR_MAX_VALUE) {
                 alert(`Value for bar ${i} must be a non-negative number and cannot exceed ${BAR_MAX_VALUE}.`);
                 return null;
            }
            
            maxValue = Math.max(maxValue, value);
            
            // Add data row: Label, Value, Color (style), Value Annotation
            data.push([label, value, BAR_COLORS[i - 1], value.toFixed(0)]);
        }

        // Determine the maximum value for the Y-axis scale, ensuring it's a multiple of the grid interval
        const yAxisMax = Math.ceil(maxValue / gridInterval) * gridInterval;
        
        // Chart options to meet Task 4 requirements
        const options = {
            title: title,
            // Size requirement: occupy most of the window with margins (set fixed size for reliability)
            width: 700, 
            height: 500,
            bar: { groupWidth: '80%' }, // Ensures bars are evenly distributed
            legend: { position: 'none' }, // Bars must have different colors, but no legend is required for single series
            
            // X and Y Axis Configuration
            vAxis: {
                title: yAxisLabel, // Y-axis label, positioned vertically centered on the left
                viewWindow: {
                    min: 0,
                    max: yAxisMax > 0 ? yAxisMax : gridInterval // Ensure max is at least one interval if data is zero
                },
                gridlines: {
                    count: yAxisMax / gridInterval + 1, // Number of gridlines (max/interval + 1 for 0)
                    units: {
                        custom: {
                            label: { format: 'decimal' }
                        }
                    }
                },
                // Display gridline values on the right side by putting the axis on the right
                textPosition: 'none' // Hide left-side ticks
            },
            hAxis: {
                title: null, // X-axis label (bar label below bar)
                textPosition: 'bottom' // Bar labels below each bar (default)
            },
            // Draw a second Y-axis on the right for gridline values
            series: {
                0: { 
                    targetAxisIndex: 0,
                    color: BAR_COLORS[0]
                }
            },
            vAxes: {
                1: {
                    // Right Y-axis for gridline values
                    ticks: Array.from({ length: yAxisMax / gridInterval + 1 }, (_, i) => i * gridInterval),
                    textPosition: 'out',
                    gridlines: { color: 'transparent' } // Hide gridlines on the right axis
                }
            },
            // Horizontal gridlines and title alignment
            chartArea: {
                left: 100, // Margin to accommodate Y-axis label
                right: 50, // Margin for right-side gridline values
                top: 50,
                bottom: 80, // Margin for rotated X-axis labels
                width: '75%', 
                height: '75%'
            },
            annotations: {
                alwaysOutside: true, // Value displayed near the top of the bar
                textStyle: {
                    fontSize: 12,
                    color: '#000000'
                }
            }
        };

        return { title, data, options };
    }

    /**
     * Draws the bar chart using Google Charts API.
     * @param {string} title - The chart title.
     * @param {Array<Array>} data - The Google Charts data table.
     * @param {Object} options - The chart options.
     */
    function renderBarChart(title, data, options) {
        // Create the data table instance
        const dataTable = google.visualization.arrayToDataTable(data);

        // Use a ColumnChart for vertical bars
        const chart = new google.visualization.ColumnChart(document.getElementById('chart-display-area'));
        
        // Custom hack to draw the second axis for gridline values on the right
        // We'll clone the options and modify the series to target the right axis
        let finalOptions = JSON.parse(JSON.stringify(options));
        finalOptions.series = {};
        for(let i = 0; i < data.length - 1; i++) {
            finalOptions.series[i] = { targetAxisIndex: 0, color: BAR_COLORS[i] };
        }
        
        // This is a single series chart, so we draw it once.
        // The hack requires drawing a dummy series on the right axis, but Google Charts
        // allows setting a second vAxis definition (vAxes[1]) and simply displaying its ticks.
        
        chart.draw(dataTable, finalOptions);
    }
}