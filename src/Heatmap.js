import React, { useRef, useEffect } from "react";
import * as d3 from 'd3';

const Heatmap = ({ data, baseTemperature, width, height }) => {

    const svgRef = useRef();
    const toolTipRef = useRef();

    useEffect(() => {

        if (!data || data.lenght === 0 || baseTemperature === null) {
            return;
        }

        // Seleciona ou cria o div do tooltip apenas uma vez
        let tooltip = d3.select(toolTipRef.current);
        if (tooltip.empty()) { 
            tooltip = d3.select("body").append("div")
                .attr("id", "tooltip")
                .style("opacity", 0)
                .style("position", "absolute")
                .style("background", "rgba(0, 0, 0, 0.8)")
                .style("color", "white")
                .style("padding", "8px")
                .style("border-radius", "4px")
                .style("pointer-events", "none"); // Garante que o tooltip não bloqueie eventos do mouse
            toolTipRef.current = tooltip.node(); // Salva a referência do nó DOM
        } else {
            tooltip.style("opacity", 0);
        }

        const svg = d3.select(svgRef.current)
            .attr('width', width)
            .attr('height', height);

        // Limpa o SVG antes de desenhar, útil para atualizações
        svg.selectAll('*').remove();

        const margin = { top: 50, right: 30, bottom: 80, left: 90 };
        const innerWidth = width - margin.left - margin.right;
        const innerHeight = height - margin.top - margin.bottom;

        const g = svg.append('g')
            .attr('transform', `translate(${margin.left}, ${margin.top})`);

        const years = [...new Set(data.map(d => d.year))].sort(d3.ascending);
        const months = [...new Set(data.map(d => d.month))].sort(d3.ascending);

        const monthNames = [
            "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
            "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
        ];

        const xScale = d3.scaleBand()
            .domain(years) // Rótulos dos dados para o eixo X
            .range([0, innerWidth])
            .padding(0.01);

        const yScale = d3.scaleBand()
            .domain(months) // Valores máximos para o eixo Y
            .range([0, innerHeight]) 
            .padding(0.01);

        const minVariance = d3.min(data, d => d.variance);
        const maxVariance = d3.max(data, d => d.variance);
        const colorScale = d3.scaleSequential(d3.interpolateRdYlBu)
            .domain([maxVariance, minVariance]);

        // Eixo x
        g.append("g")
            .attr("id", "x-axis")
            .attr("transform", `translate(0, ${innerHeight})`)
            .call(d3.axisBottom(xScale)
                .tickValues(xScale.domain().filter((d, i) => i % 10 === 0))
                .tickFormat(d3.format("d"))
            );

        // Rotulo eixo x
        g.append("text")
            .attr("class", "x-axis-label")
            .attr("x", innerWidth / 2)
            .attr("y", innerHeight + margin.bottom - 10)
            .attr("text-anchor", "middle")
            .text("Ano");

        // Eixo y    
        g.append("g")
            .attr("id", "y-axis")
            .call(d3.axisLeft(yScale).tickFormat(d => monthNames[d - 1]));

        // Rotulo eixo y
        g.append("text")
            .attr("class", "y-axis-label")
            .attr("transform", "rotate(-90)")
            .attr("x", 0 - (innerHeight / 2))
            .attr("y", -(margin.left / 2) - 10)
            .attr("text-anchor", "middle")
            .text("Mês");

        // Células do grafico
        g.selectAll(".cell")
            .data(data)
            .enter()
            .append("rect")
            .attr("class", "cell")
            .attr("data-month", d => d.month - 1)
            .attr("data-year", d => d.year)
            .attr("data-temp", d => baseTemperature + d.variance) // Temperatura absoluta
            .attr("x", d => xScale(d.year))
            .attr("y", d => yScale(d.month))
            .attr("width", xScale.bandwidth())
            .attr("height", yScale.bandwidth())
            .style("fill", d => colorScale(d.variance))
            .on("mouseover", handleMouseOver)
            .on("mouseout", handleMouseOut);

        function handleMouseOver(event, d) {
            d3.select(event.currentTarget)
                .style("stroke", "black")
                .style("stroke-width", 2);

            tooltip.transition()
                .duration(200)
                .style("opacity", .9);
            tooltip.html(`Ano: ${d.year}<br/>Mês: ${monthNames[d.month - 1]}<br/>Variação: ${d.variance.toFixed(2)}°C<br/>Temp. Absoluta: ${(baseTemperature + d.variance).toFixed(2)}°C`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px")
                .attr("data-year", d.year); 
        }

        function handleMouseOut(event, d) {
            d3.select(event.currentTarget)
                .style("stroke", "transparent")
                .style("stroke-width", 0);
                
            tooltip.transition()
                .duration(500)
                .style("opacity", 0);
        }

        // Adicionar legenda de cor (essencial para heatmaps)
        const legendWidth = 300;
        const legendHeight = 20;

        const legendSvg = svg.append("g")
            .attr("id", "legend")
            .attr("transform", `translate(${margin.left}, ${height - margin.bottom + 40})`); // Posição abaixo do gráfico

        // Crie um array de valores para a legenda para distribuir as cores
        const numLegendSteps = 10;
        const legendValues = d3.range(minVariance, maxVariance, (maxVariance - minVariance) / numLegendSteps);

        const legendScale = d3.scaleLinear()
            .domain([minVariance, maxVariance])
            .range([0, legendWidth]);

        legendSvg.selectAll("rect")
            .data(legendValues)
            .enter()
            .append("rect")
            .attr("x", d => legendScale(d))
            .attr("y", 0)
            .attr("width", legendWidth / numLegendSteps)
            .attr("height", legendHeight)
            .style("fill", d => colorScale(d));

        const legendAxis = d3.axisBottom(legendScale)
            .tickValues(legendValues) // Usa os mesmos valores para os ticks
            .tickFormat(d3.format(".1f")); // Formato com uma casa decimal

        legendSvg.append("g")
            .attr("transform", `translate(0, ${legendHeight})`)
            .call(legendAxis);

    }, [data, baseTemperature, width, height]);

    return (
        <svg ref={svgRef}></svg>
    );
}

export default Heatmap;