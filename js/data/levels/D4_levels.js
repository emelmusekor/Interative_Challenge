window.D4_LEVELS = {
    generate: function (lvl) {
        // Informatics: Connectivity & Spanning Trees
        // Lvl 1: 3 Nodes, Line
        // Lvl 10: 5 Nodes, Scattered
        // Lvl 30: 8 Nodes, Dense

        const count = Math.min(20, 3 + Math.floor(lvl / 2.5)); // Up to 20 nodes
        const nodes = [];

        for (let i = 0; i < count; i++) {
            nodes.push({
                id: i,
                x: Math.random() * 500 + 50,
                y: Math.random() * 300 + 50
            });
        }

        nodes.forEach((n, i) => { for (let k = 0; k < 300 && nodes.slice(0, i).some(m => Math.hypot(m.x - n.x, m.y - n.y) < 48); k++) { n.x = Math.random() * 500 + 50; n.y = Math.random() * 300 + 50; } });
        return { nodes };
    }
};
