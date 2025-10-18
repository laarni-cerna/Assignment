// public/script.js

const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

document.addEventListener('DOMContentLoaded', () => {
    // --- UI Elements ---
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

    // Event listeners for UI changes
    chartTypeSelect.addEventListener('change', toggleChartForms);
    updateSectorsBtn.addEventListener('click', updateSectorInputs);
    numSectorsInput.addEventListener('change', updateSectorInputs);
    
    updateBarsBtn.addEventListener('click', updateBarInputs);
    numBarsInput.addEventListener('change', updateBarInputs);
    
    // Form submission listeners
    pieChartForm.addEventListener('submit', (e) => {
        e.preventDefault();
        drawPieChart();
    });
    
    barChartForm.addEventListener('submit', (e) => {
        e.preventDefault();
        drawBarChart();
    });

    // Draw an initial chart (default to Pie)
    toggleChartForms();
    drawPieChart(); 

    // --- UI Logic ---

    /**
     * Toggles visibility of the Pie Chart and Bar Chart input forms.
     */
    function toggleChartForms() {
        const selectedType = chartTypeSelect.value;

        if (selectedType === 'pie') {
            pieChartForm.classList.remove('hidden');
            barChartForm.classList.add('hidden');
            drawPieChart(); // Redraw pie chart on switch
        } else if (selectedType === 'bar') {
            pieChartForm.classList.add('hidden');
            barChartForm.classList.remove('hidden');
            drawBarChart(); // Redraw bar chart on switch
        }
        // Clear chart area on switch
        d3.select('#chart-title-display').text('');
        d3.select('#chart-svg').selectAll('*').remove();
        d3.select('#legend').selectAll('*').remove();
    }

    // --- Pie Chart Functions (Task 3) ---

    /**
     * Dynamically generates input fields for pie sector labels and values.
     */
    function updateSectorInputs() {
        const numSectors = parseInt(numSectorsInput.value);
        if (isNaN(numSectors) || numSectors < 2 || numSectors > 6) return;

        sectorInputsDiv.innerHTML = ''; // Clear previous inputs

        for (let i = 1; i <= numSectors; i++) {
            const group = document.createElement('div');
            group.classList.add('input-group', 'sector-group');

            // Label Input
            const labelInput = document.createElement('input');
            labelInput.type = 'text';
            labelInput.id = `sector-label-${i}`;
            labelInput.name = `sector-label-${i}`;
            labelInput.placeholder = `Label of Sector ${i}`;
            labelInput.value = `Sector ${i}`;
            labelInput.required = true;

            // Value Input (Only for sectors 1 to n-1)
            if (i < numSectors) {
                const valueInput = document.createElement('input');
                valueInput.type = 'number';
                valueInput.id = `sector-value-${i}`;
                valueInput.name = `sector-value-${i}`;
                valueInput.placeholder = `Value of Sector ${i}`;
                const defaultValue = i === 1 ? 400 : (i === 2 ? 300 : 100); 
                valueInput.value = defaultValue;
                valueInput.min = '0';
                valueInput.required = true;
                group.appendChild(valueInput);
                group.innerHTML += ' / '; // Separator
            } else {
                 // Last sector label - calculated value will be shown in the chart
                 group.innerHTML += `<span style="font-weight: bold;">(Calculated Value)</span>`;
            }

            group.appendChild(labelInput);
            group.style.display = 'flex';
            group.style.gap = '10px';
            group.style.alignItems = 'center';
            group.innerHTML = `Sector ${i}: ` + group.innerHTML;

            sectorInputsDiv.appendChild(group);
        }
    }

    /**
     * Reads pie chart form data, calculates the final sector, and draws the pie chart.
     */
    function drawPieChart() {
        // Only run if the pie form is active
        if (pieChartForm.classList.contains('hidden')) return;

        const title = document.getElementById('pie-chart-title').value;
        const numSectors = parseInt(document.getElementById('num-sectors').value);
        const totalValue = parseFloat(document.getElementById('total-value').value);

        if (isNaN(totalValue) || totalValue <= 0) {
            alert("Pie chart total value must be a positive number.");
            return;
        }

        let totalOtherValue = 0;
        const data = [];

        // 1. Collect data for sectors 1 to n-1
        for (let i = 1; i < numSectors; i++) {
            const label = document.getElementById(`sector-label-${i}`).value;
            const value = parseFloat(document.getElementById(`sector-value-${i}`).value);

            if (isNaN(value) || value < 0) {
                 alert(`Value for pie sector ${i} must be a non-negative number.`);
                 return;
            }

            totalOtherValue += value;
            data.push({ label, value });
        }

        if (totalOtherValue > totalValue) {
            alert(`The sum of specified pie sector values (${totalOtherValue}) exceeds the total value (${totalValue}).`);
            return;
        }

        // 2. Calculate the final sector's value
        const finalSectorLabel = document.getElementById(`sector-label-${numSectors}`).value;
        const finalSectorValue = totalValue - totalOtherValue;

        data.push({ 
            label: finalSectorLabel, 
            value: finalSectorValue, 
            isCalculated: true
        });

        renderPieChart(title, data);
    }

    /**
     * Uses D3.js to draw the pie chart and the legend.
     */
    function renderPieChart(title, data) {
        // Dimensions
        const size = Math.min(Math.max(300, 0.5 * window.innerWidth), 500); 
        const radius = size / 2;

        // Reset display
        d3.select('#chart-svg').selectAll('*').remove();
        d3.select('#legend').selectAll('*').remove();
        d3.select('#chart-svg').attr('width', size).attr('height', size);
        d3.select('#chart-title-display').text(title);

        const svg = d3.select('#chart-svg')
            .append('g')
            .attr('transform', `translate(${radius}, ${radius})`);

        // D3 Generators
        const pie = d3.pie().value(d => d.value).sort(null);
        const arc = d3.arc().innerRadius(0).outerRadius(radius);

        // Draw sectors
        const arcs = svg.selectAll('.arc')
            .data(pie(data))
            .join('g')
            .attr('class', 'arc');

        arcs.append('path')
            .attr('d', arc)
            .attr('fill', (d, i) => colorScale(i))
            .attr('stroke', 'white')
            .style('stroke-width', '2px');
        
        // Add text labels to the sectors
        arcs.append('text')
            .attr('transform', d => `translate(${arc.centroid(d)})`)
            .attr('text-anchor', 'middle')
            .text(d => `${((d.data.value / d3.sum(data, d => d.value)) * 100).toFixed(1)}%`)
            .style('fill', 'white')
            .style('font-size', '12px');

        // Create the Legend
        const legend = d3.select('#legend');

        data.forEach((d, i) => {
            const item = legend.append('div')
                .attr('class', 'legend-item');
            
            item.append('div')
                .attr('class', 'legend-color-box')
                .style('background-color', colorScale(i));

            item.append('span')
                .text(`${d.label} (${d.value.toFixed(2)})`);
        });
    }


    // --- Bar Chart Functions (NEW) ---

    /**
     * Dynamically generates input fields for bar labels and values.
     */
    function updateBarInputs() {
        const numBars = parseInt(numBarsInput.value);
        if (isNaN(numBars) || numBars < 2 || numBars > 10) return; // Max 10 bars for now

        barInputsDiv.innerHTML = ''; // Clear previous inputs

        for (let i = 1; i <= numBars; i++) {
            const group = document.createElement('div');
            group.classList.add('input-group', 'bar-group');

            // Label Input
            const labelInput = document.createElement('input');
            labelInput.type = 'text';
            labelInput.id = `bar-label-${i}`;
            labelInput.name = `bar-label-${i}`;
            labelInput.placeholder = `Label of Bar ${i}`;
            labelInput.value = `Month ${i}`;
            labelInput.required = true;

            // Value Input
            const valueInput = document.createElement('input');
            valueInput.type = 'number';
            valueInput.id = `bar-value-${i}`;
            valueInput.name = `bar-value-${i}`;
            valueInput.placeholder = `Value of Bar ${i}`;
            const defaultValue = Math.floor(Math.random() * 500) + 100; // Random value
            valueInput.value = defaultValue;
            valueInput.min = '0';
            valueInput.required = true;
            
            group.appendChild(valueInput);
            group.innerHTML = `Bar ${i}: ` + group.innerHTML;
            group.appendChild(labelInput);

            group.style.display = 'flex';
            group.style.gap = '10px';
            group.style.alignItems = 'center';

            barInputsDiv.appendChild(group);
        }
    }

    /**
     * Reads bar chart form data and draws the bar chart.
     */
    function drawBarChart() {
        // Only run if the bar form is active
        if (barChartForm.classList.contains('hidden')) return;

        const title = document.getElementById('bar-chart-title').value;
        const numBars = parseInt(document.getElementById('num-bars').value);

        const data = [];
        for (let i = 1; i <= numBars; i++) {
            const label = document.getElementById(`bar-label-${i}`).value;
            const value = parseFloat(document.getElementById(`bar-value-${i}`).value);

            if (isNaN(value) || value < 0) {
                 alert(`Value for bar ${i} must be a non-negative number.`);
                 return;
            }
            data.push({ label, value });
        }

        renderBarChart(title, data);
    }

    /**
     * Uses D3.js to draw the bar chart.
     */
    function renderBarChart(title, data) {
        // Dimensions and Margins
        const width = 600;
        const height = 400;
        const margin = { top: 30, right: 30, bottom: 60, left: 60 };
        const innerWidth = width - margin.left - margin.right;
        const innerHeight = height - margin.top - margin.bottom;

        // Reset display
        d3.select('#chart-svg').selectAll('*').remove();
        d3.select('#legend').selectAll('*').remove();
        d3.select('#chart-svg').attr('width', width).attr('height', height);
        d3.select('#chart-title-display').text(title);

        const svg = d3.select('#chart-svg')
            .append('g')
            .attr('transform', `translate(${margin.left}, ${margin.top})`);

        // Scales
        const x = d3.scaleBand()
            .domain(data.map(d => d.label)) // Labels on the x-axis
            .range([0, innerWidth])
            .padding(0.1);

        const yMax = d3.max(data, d => d.value) * 1.1; // 10% padding on top
        const y = d3.scaleLinear()
            .domain([0, yMax])
            .range([innerHeight, 0]); // Note: SVG y=0 is top, so range is reversed

        // Axes
        svg.append('g')
            .attr('transform', `translate(0, ${innerHeight})`)
            .call(d3.axisBottom(x))
            .selectAll('text')
            .style('text-anchor', 'end')
            .attr('dx', '-.8em')
            .attr('dy', '.15em')
            .attr('transform', 'rotate(-45)');

        svg.append('g')
            .call(d3.axisLeft(y));
            
        // Draw the Bars
        svg.selectAll('.bar')
            .data(data)
            .join('rect')
            .attr('class', 'bar')
            .attr('x', d => x(d.label))
            .attr('y', d => y(d.value))
            .attr('width', x.bandwidth())
            .attr('height', d => innerHeight - y(d.value))
            .attr('fill', (d, i) => colorScale(i));

        // Add Value Labels on top of bars
        svg.selectAll('.bar-label')
            .data(data)
            .join('text')
            .attr('class', 'bar-label')
            .attr('x', d => x(d.label) + x.bandwidth() / 2)
            .attr('y', d => y(d.value) - 5) // 5 pixels above the bar
            .attr('text-anchor', 'middle')
            .text(d => d.value.toFixed(1))
            .style('font-size', '10px');

        // Bar Chart does not typically require a separate legend for each bar color
        // unless colors represent an additional category. We will omit the legend
        // for the basic bar chart for simplicity.
    }

});