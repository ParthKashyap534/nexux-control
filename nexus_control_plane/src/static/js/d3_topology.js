// src/static/js/d3_topology.js

class TopologyGraph {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.width = this.container.clientWidth;
        this.height = this.container.clientHeight;
        
        this.nodesData = [
            { id: "API-Gateway", group: 1 }, { id: "Auth-Service", group: 2 },
            { id: "User-DB", group: 3 }, { id: "Payment-Engine", group: 2 },
            { id: "Cache-Layer", group: 3 }
        ];
        
        this.linksData = [
            { source: "API-Gateway", target: "Auth-Service" },
            { source: "API-Gateway", target: "Payment-Engine" },
            { source: "Auth-Service", target: "User-DB" },
            { source: "Payment-Engine", target: "Cache-Layer" },
            { source: "API-Gateway", target: "Cache-Layer" }
        ];

        this.initGraph();
    }

    initGraph() {
        this.svg = d3.select(this.container).append("svg")
            .attr("width", "100%").attr("height", "100%")
            .attr("viewBox", `0 0 ${this.width} ${this.height}`);

        this.simulation = d3.forceSimulation(this.nodesData)
            .force("link", d3.forceLink(this.linksData).id(d => d.id).distance(150))
            .force("charge", d3.forceManyBody().strength(-500))
            .force("center", d3.forceCenter(this.width / 2, this.height / 2));

        // Links
        this.link = this.svg.append("g").attr("class", "links")
            .selectAll("line").data(this.linksData).enter().append("line")
            .attr("stroke", "var(--glass-border)").attr("stroke-width", 2);

        // Nodes
        this.node = this.svg.append("g").attr("class", "nodes")
            .selectAll("g").data(this.nodesData).enter().append("g")
            .attr("id", d => `node-${d.id}`);

        // Node Glow Filter
        const defs = this.svg.append("defs");
        const filter = defs.append("filter").attr("id", "glow");
        filter.append("feGaussianBlur").attr("stdDeviation", "4").attr("result", "coloredBlur");
        const feMerge = filter.append("feMerge");
        feMerge.append("feMergeNode").attr("in", "coloredBlur");
        feMerge.append("feMergeNode").attr("in", "SourceGraphic");

        // Circles
        this.node.append("circle")
            .attr("r", 25)
            .attr("fill", "rgba(15, 23, 42, 0.9)")
            .attr("stroke", "var(--cyan)")
            .attr("stroke-width", 2)
            .style("filter", "url(#glow)");

        // Labels
        this.node.append("text")
            .text(d => d.id)
            .attr("fill", "var(--text-main)")
            .attr("font-size", "12px")
            .attr("font-family", "'Share Tech Mono', monospace")
            .attr("text-anchor", "middle")
            .attr("dy", 45);

        this.simulation.on("tick", () => {
            this.link
                .attr("x1", d => d.source.x).attr("y1", d => d.source.y)
                .attr("x2", d => d.target.x).attr("y2", d => d.target.y);
            this.node
                .attr("transform", d => `translate(${d.x},${d.y})`);
        });
    }

    triggerAnomaly(serviceId) {
        const target = d3.select(`#node-${serviceId}`).select("circle");
        
        // Pulse red
        target.transition().duration(150)
            .attr("stroke", "var(--red)")
            .attr("r", 35)
            .transition().duration(2000)
            .attr("stroke", "var(--cyan)")
            .attr("r", 25);
    }
    
    triggerNormal(serviceId) {
        const target = d3.select(`#node-${serviceId}`).select("circle");
        // Quick flash cyan
        target.transition().duration(100)
            .attr("stroke", "#ffffff")
            .transition().duration(500)
            .attr("stroke", "var(--cyan)");
    }
}
