// public/script.js

// Load the Google Charts visualization library
google.charts.load('current', {'packages':['corechart']});
// Set a callback to run when the Google Charts library is fully loaded
google.charts.setOnLoadCallback(initializeApp);


/**
 * Global constants for configuration and constraints.
 */
const BAR_MAX_VALUE = 400; 
const NUM_BARS_MIN = 2;    
const NUM_BARS_MAX = 6;    
const GRIDLINE_INTERVAL_MIN = 10;
const GRIDLINE_INTERVAL_MAX = 100;
const BAR_COLORS = ['#3366cc', '#dc3912', '#ff9900', '#109618', '#990099', '#0099c6'];
const CHART_DISPLAY_ID = 'chart-display-area';


/**
 * Main application initializer.
 */
function initializeApp() {
    // --- UI Element References ---
    const chartTypeSelect = document.querySelectorAll('.tab');
    const pieChartForm = document.getElementById('pie-chart-form');
    const barChartForm = document.getElementById('bar-chart-form');
    
    // Pie Chart elements
    const numSectorsSelect = document.getElementById('num-sectors');
    
    // Bar Chart elements
    const numBarsSelect = document.getElementById('num-bars');
    

    // --- Event Listeners and Initial Setup ---
    
    // Initial setup of dynamic inputs
    updateSectorInputs();
    updateBarInputs(); 

    // Event listener for tab switching
    chartTypeSelect.forEach(tab => {
        tab.addEventListener('click', (e) => {
            const chartType = e.target.dataset.chart;
            toggleChartForms(chartType);
            
            // FIX: Ensure inputs are correct before drawing
            if (chartType === 'pie') updateSectorInputs();
            if (chartType === 'bar') updateBarInputs();

            drawChart(chartType);
        });
    });
    
    // FIX: Add logic to redraw chart immediately when select boxes change
    numSectorsSelect.addEventListener('change', () => {
        updateSectorInputs();
        drawChart('pie');
    });
    numBarsSelect.addEventListener('change', () => {
        updateBarInputs();
        drawChart('bar');
    });
    
    // Form submission listeners (These already prevent default and call drawChart)
    pieChartForm.addEventListener('submit', (e) => {
        e.preventDefault();
        drawChart('pie');
    });
    
    barChartForm.addEventListener('submit', (e) => {
        e.preventDefault();
        drawChart('bar');
    });

    // Final chart draw on load.
    toggleChartForms('pie');
    drawChart('pie'); 


    // --- UI Logic ---

    /**
     * Toggles visibility and active state of the Pie Chart and Bar Chart forms/tabs.
     * @param {string} selectedType - 'pie' or 'bar'.
     */
    function toggleChartForms(selectedType) {
        pieChartForm.classList.toggle('hidden', selectedType !== 'pie');
        barChartForm.classList.toggle('hidden', selectedType !== 'bar');
        
        chartTypeSelect.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.chart === selectedType);
        });
        
        // Clear chart area placeholder content when switching
        const chartArea = document.getElementById(CHART_DISPLAY_ID);
        chartArea.innerHTML = '';
        chartArea.classList.remove('no-chart-content');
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
            // If result is null (validation failed), the alert runs, and nothing is drawn.
        } else if (type === 'bar') {
            const result = getBarChartData();
            if (result) renderBarChart(result.title, result.data, result.options);
        }
    }


    // ====================================================================
    // --- PIE CHART (TASK 3) FUNCTIONS ---
    // ====================================================================

    /**
     * Dynamically generates input fields for pie sector labels and values
     * based on the 'Number of Slices' selection.
     */
    function updateSectorInputs() {
        const numSectors = parseInt(numSectorsSelect.value);
        const sectorInputsDiv = document.getElementById('sector-inputs');
        
        sectorInputsDiv.innerHTML = ''; // Clear previous inputs

        for (let i = 1; i <= numSectors; i++) {
            const group = document.createElement('div');
            group.classList.add('input-row', 'slice-detail');

            // Retrieve existing values OR set defaults
            const currentLabel = document.getElementById(`sector-label-${i}`)?.value || `Slice ${i}`;
            const currentValue = document.getElementById(`sector-value-${i}`)?.value || (i === 1 ? 400 : (i === 2 ? 300 : 100)); 
            
            // Value Input (Only for sectors 1 to n-1)
            let valueInputHTML;
            if (i < numSectors) {
                valueInputHTML = `
                    <div class="input-group">
                        <label for="value-${i}">Value ${i}</label>
                        <input type="number" id="sector-value-${i}" value="${currentValue}" min="0" required>
                    </div>`;
            } else {
                 // Last sector label - value is calculated
                 valueInputHTML = `<div class="input-group"><label for="value-${i}">Value ${i}</label><span class="calculated-value" style="font-weight: bold;">(Calculated)</span></div>`;
            }

            const labelInputHTML = `
                <div class="input-group">
                    <label for="label-${i}">Slice ${i}</label>
                    <input type="text" id="sector-label-${i}" value="${currentLabel}" required>
                </div>`;
            
            // Order: Label then Value to match the image layout
            group.innerHTML = `${labelInputHTML} ${valueInputHTML}`; 
            sectorInputsDiv.appendChild(group);
        }
    }

    /**
     * Reads pie chart form data, validates, calculates the final sector, and prepares data.
     * @returns {Object|null} Object containing title and data, or null on validation failure.
     */
    function getPieChartData() {
        const title = document.getElementById('pie-chart-title').value;
        const numSectors = parseInt(numSectorsSelect.value);
        const totalValue = parseFloat(document.getElementById('total-value').value);

        if (isNaN(totalValue) || totalValue <= 0) {
            alert("Pie chart total value must be a positive number.");
            return null;
        }

        let totalOtherValue = 0;
        const data = [['Label', 'Value']]; 

        // 1. Collect data for sectors 1 to n-1
        for (let i = 1; i < numSectors; i++) {
            const label = document.getElementById(`sector-label-${i}`).value;
            const valueInput = document.getElementById(`sector-value-${i}`).value; 
            const value = parseFloat(valueInput);

            if (isNaN(value) || value < 0) {
                 alert(`Value for slice ${i} must be a non-negative number.`);
                 return null;
            }

            totalOtherValue += value;
            data.push([label, value]);
        }

        if (totalOtherValue > totalValue) {
            alert(`The sum of specified slice values (${totalOtherValue}) exceeds the total value (${totalValue}).`);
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
     */
    function renderPieChart(title, data) {
        const dataTable = google.visualization.arrayToDataTable(data);

        // Chart options to meet Task 3 requirements
        const options = {
            title: title,
            width: 500,
            height: 500,
            colors: BAR_COLORS.slice(0, data.length - 1), 
            is3D: false,
            legend: {
                position: 'right', 
                alignment: 'center'
            },
            chartArea: {
                left: '5%',
                top: '10%',
                width: '80%',
                height: '80%'
            }
        };

        const chart = new google.visualization.PieChart(document.getElementById(CHART_DISPLAY_ID));
        chart.draw(dataTable, options);
    }

    // ====================================================================
    // --- BAR CHART (TASK 4) FUNCTIONS ---
    // ====================================================================

    /**
     * Dynamically generates input fields for bar labels and values
     * based on the 'Number of Bars' selection.
     */
    function updateBarInputs() {
        const numBars = parseInt(numBarsSelect.value);
        const barInputsDiv = document.getElementById('bar-inputs');
        
        barInputsDiv.innerHTML = ''; // Clear previous inputs

        for (let i = 1; i <= numBars; i++) {
            const group = document.createElement('div');
            group.classList.add('input-row');

            // Retrieve existing values OR set defaults
            const currentLabel = document.getElementById(`bar-label-${i}`)?.value || `Item ${i}`;
            const currentValue = document.getElementById(`bar-value-${i}`)?.value || (Math.floor(Math.random() * 200) + 100);

            const valueInputHTML = `
                <div class="input-group">
                    <label for="value-${i}">Value ${i} (Max ${BAR_MAX_VALUE})</label>
                    <input type="number" id="bar-value-${i}" value="${currentValue}" min="0" max="${BAR_MAX_VALUE}" required>
                </div>`;
            
            const labelInputHTML = `
                <div class="input-group">
                    <label for="label-${i}">Label ${i}</label>
                    <input type="text" id="bar-label-${i}" value="${currentLabel}" required>
                </div>`;

            group.innerHTML = `${valueInputHTML} ${labelInputHTML}`;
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
        const numBars = parseInt(numBarsSelect.value);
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
            
            data.push([label, value, BAR_COLORS[i - 1], value.toFixed(0)]);
        }

        const yAxisMax = Math.ceil(maxValue / gridInterval) * gridInterval;
        const rightAxisTicks = Array.from({ length: yAxisMax / gridInterval + 1 }, (_, i) => i * gridInterval);

        const options = {
            title: title,
            width: 700, 
            height: 500,
            bar: { groupWidth: '80%' }, 
            legend: { position: 'none' }, 
            
            vAxis: {
                title: yAxisLabel,
                viewWindow: {
                    min: 0,
                    max: yAxisMax > 0 ? yAxisMax : gridInterval 
                },
                gridlines: {
                    count: yAxisMax / gridInterval + 1,
                    color: '#ccc' 
                },
                textPosition: 'none' 
            },
            
            hAxis: {
                title: null, 
                textPosition: 'out' 
            },

            vAxes: {
                0: { 
                    title: yAxisLabel,
                    textPosition: 'none'
                },
                1: {
                    textPosition: 'out', 
                    ticks: rightAxisTicks,
                    gridlines: { color: 'transparent' }
                }
            },
            
            series: {},
            
            chartArea: {
                left: 100, 
                right: 50, 
                top: 50,
                bottom: 80, 
                width: '75%', 
                height: '75%'
            },
            
            annotations: {
                alwaysOutside: true,
                textStyle: {
                    fontSize: 12,
                    color: '#000000'
                }
            }
        };

        for(let i = 0; i < numBars; i++) {
            options.series[i] = { targetAxisIndex: 0, color: BAR_COLORS[i] };
        }

        return { title, data, options };
    }

    /**
     * Draws the bar chart using Google Charts API.
     */
    function renderBarChart(title, data, options) {
        const dataTable = google.visualization.arrayToDataTable(data);
        const chart = new google.visualization.ColumnChart(document.getElementById(CHART_DISPLAY_ID));
        chart.draw(dataTable, options);
    }
}